/* Capy's Geometry Obby: accounts API (Cloudflare Worker + D1).
   Email and password sign-in, one saved-progress record per account. No emails are sent. */
const enc = new TextEncoder();
const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const now = () => Math.floor(Date.now() / 1000);
const SESSION_DAYS = 60, MAX_BODY = 40000, MAX_PROGRESS = 20000, MAX_FAILS = 8, LOCK_SECONDS = 600;

async function hashPassword(password, saltB64) {
  const salt = saltB64 ? unb64(saltB64) : crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 100000 }, key, 256);
  return { hash: b64(bits), salt: b64(salt) };
}
function safeEqual(a, b) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
const sha256 = async (s) => b64(await crypto.subtle.digest('SHA-256', enc.encode(s)));

function cors(request, env) {
  const origin = request.headers.get('Origin') || '';
  const allowed = String(env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
  const h = { 'Vary': 'Origin', 'Cache-Control': 'no-store' };
  if (allowed.includes(origin)) {
    h['Access-Control-Allow-Origin'] = origin;
    h['Access-Control-Allow-Headers'] = 'Content-Type, Authorization, X-Admin-Key';
    h['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE, OPTIONS';
    h['Access-Control-Max-Age'] = '86400';
  }
  return h;
}
class Fail extends Error { constructor(status, message) { super(message); this.status = status; } }
async function readJson(request) {
  const text = await request.text();
  if (text.length > MAX_BODY) throw new Fail(413, 'That is too much data.');
  try { const v = JSON.parse(text || '{}'); if (v && typeof v === 'object') return v; } catch (e) { /* fall through */ }
  throw new Fail(400, 'The request was not understood.');
}
const cleanEmail = (v) => String(v || '').trim().toLowerCase();
function checkEmail(email) { if (email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) throw new Fail(400, 'Enter a full email address, like name@example.com.'); }
function checkPassword(p) { if (typeof p !== 'string' || p.length < 8 || p.length > 72) throw new Fail(400, 'Use a password of 8 to 72 characters.'); }
function cleanNick(v) {
  const n = String(v || '').replace(/[^\p{L}\p{N} _-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 20);
  if (!n) throw new Fail(400, 'Pick a nickname using letters or numbers.');
  return n;
}
function parseProgress(text) { try { return text ? JSON.parse(text) : null; } catch (e) { return null; } }

async function newSession(env, userId) {
  const token = b64(crypto.getRandomValues(new Uint8Array(32))).replace(/[+/=]/g, (c) => ({ '+': '-', '/': '_', '=': '' }[c]));
  await env.DB.batch([
    env.DB.prepare('DELETE FROM sessions WHERE expires_at < ?').bind(now()),
    env.DB.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)').bind(await sha256(token), userId, now() + SESSION_DAYS * 86400)
  ]);
  return token;
}
async function auth(request, env) {
  const m = /^Bearer (.+)$/.exec(request.headers.get('Authorization') || '');
  if (!m) throw new Fail(401, 'Sign in again.');
  const hash = await sha256(m[1]);
  const row = await env.DB.prepare('SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires_at > ?').bind(hash, now()).first();
  if (!row) throw new Fail(401, 'Sign in again.');
  return { user: row, tokenHash: hash };
}
const publicUser = (u) => ({ email: u.email, nickname: u.nickname, owner: !!u.is_owner });
const TOPICS = ['idea', 'problem', 'too-hard', 'too-easy', 'other'];
function needOwner(a) { if (!a.user.is_owner) throw new Fail(403, 'Only the game owner can open the feedback inbox.'); }

async function route(request, env) {
  const url = new URL(request.url), path = url.pathname.replace(/\/+$/, ''), method = request.method;
  if (path === '/api/health' && method === 'GET') return { ok: true };

  if (path === '/api/register' && method === 'POST') {
    const body = await readJson(request), email = cleanEmail(body.email);
    checkEmail(email); checkPassword(body.password);
    const nickname = cleanNick(body.nickname);
    const count = await env.DB.prepare('SELECT COUNT(*) AS n FROM users').first();
    if (count.n >= Number(env.MAX_USERS || 50)) throw new Fail(403, 'The friend list for this game is full. Ask the person who shared it to make room.');
    if (await env.DB.prepare('SELECT id FROM users WHERE email = ?').bind(email).first()) throw new Fail(409, 'That email already has an account. Sign in instead.');
    const pw = await hashPassword(body.password), t = now();
    const owner = count.n === 0 ? 1 : 0; // the first account made is the game owner
    const res = await env.DB.prepare('INSERT INTO users (email, nickname, pass_hash, pass_salt, created_at, updated_at, is_owner) VALUES (?, ?, ?, ?, ?, ?, ?)').bind(email, nickname, pw.hash, pw.salt, t, t, owner).run();
    return { status: 201, token: await newSession(env, res.meta.last_row_id), user: { email, nickname, owner: !!owner }, progress: null };
  }

  if (path === '/api/login' && method === 'POST') {
    const body = await readJson(request), email = cleanEmail(body.email), password = String(body.password || '');
    const u = await env.DB.prepare('SELECT * FROM users WHERE email = ?').bind(email).first();
    if (u && u.locked_until > now()) throw new Fail(429, 'Too many wrong tries. Wait 10 minutes, then try again.');
    const pw = await hashPassword(password.slice(0, 72), u ? u.pass_salt : 'AAAAAAAAAAAAAAAAAAAAAA==');
    if (!u || !safeEqual(pw.hash, u.pass_hash)) {
      if (u) {
        const fails = u.fails + 1;
        await env.DB.prepare('UPDATE users SET fails = ?, locked_until = ? WHERE id = ?').bind(fails >= MAX_FAILS ? 0 : fails, fails >= MAX_FAILS ? now() + LOCK_SECONDS : 0, u.id).run();
      }
      throw new Fail(401, 'That email or password is not right.');
    }
    if (u.fails) await env.DB.prepare('UPDATE users SET fails = 0 WHERE id = ?').bind(u.id).run();
    return { token: await newSession(env, u.id), user: publicUser(u), progress: parseProgress(u.progress) };
  }

  if (path === '/api/logout' && method === 'POST') {
    const a = await auth(request, env);
    await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(a.tokenHash).run();
    return { ok: true };
  }

  if (path === '/api/progress' && method === 'GET') {
    const a = await auth(request, env);
    return { user: publicUser(a.user), progress: parseProgress(a.user.progress), updatedAt: a.user.updated_at };
  }
  if (path === '/api/progress' && method === 'PUT') {
    const a = await auth(request, env), body = await readJson(request);
    if (!body.progress || typeof body.progress !== 'object' || Array.isArray(body.progress)) throw new Fail(400, 'No progress was sent.');
    const text = JSON.stringify(body.progress);
    if (text.length > MAX_PROGRESS) throw new Fail(413, 'That is too much data.');
    await env.DB.prepare('UPDATE users SET progress = ?, updated_at = ? WHERE id = ?').bind(text, now(), a.user.id).run();
    return { ok: true };
  }

  if (path === '/api/account' && method === 'DELETE') {
    const a = await auth(request, env), body = await readJson(request);
    const pw = await hashPassword(String(body.password || '').slice(0, 72), a.user.pass_salt);
    if (!safeEqual(pw.hash, a.user.pass_hash)) throw new Fail(401, 'That password is not right.');
    await env.DB.batch([
      env.DB.prepare('DELETE FROM sessions WHERE user_id = ?').bind(a.user.id),
      env.DB.prepare('DELETE FROM feedback WHERE user_id = ?').bind(a.user.id),
      env.DB.prepare('DELETE FROM users WHERE id = ?').bind(a.user.id)
    ]);
    return { ok: true };
  }

  // Feedback: any signed-in player can send it; only the owner can read and manage it.
  if (path === '/api/feedback' && method === 'POST') {
    const a = await auth(request, env), body = await readJson(request);
    const mood = Number(body.mood);
    if (![1, 2, 3].includes(mood)) throw new Fail(400, 'Pick a face first.');
    const topic = TOPICS.includes(body.topic) ? body.topic : 'other';
    const message = String(body.message || '').trim().slice(0, 500), place = String(body.place || '').trim().slice(0, 60);
    const recent = await env.DB.prepare('SELECT COUNT(*) AS n FROM feedback WHERE user_id = ? AND created_at > ?').bind(a.user.id, now() - 86400).first();
    if (recent.n >= 10) throw new Fail(429, 'That is a lot of feedback for one day. Send more tomorrow.');
    await env.DB.prepare('INSERT INTO feedback (user_id, nickname, mood, topic, message, place, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)').bind(a.user.id, a.user.nickname, mood, topic, message, place, now()).run();
    return { status: 201, ok: true };
  }
  if (path === '/api/feedback' && method === 'GET') {
    const a = await auth(request, env); needOwner(a);
    const rows = await env.DB.prepare('SELECT id, nickname, mood, topic, message, place, created_at AS at, done FROM feedback ORDER BY created_at DESC, id DESC LIMIT 300').all();
    return { items: rows.results };
  }
  if (path === '/api/feedback/done' && method === 'POST') {
    const a = await auth(request, env); needOwner(a);
    const body = await readJson(request);
    await env.DB.prepare('UPDATE feedback SET done = ? WHERE id = ?').bind(body.done ? 1 : 0, Number(body.id) || 0).run();
    return { ok: true };
  }
  if (path === '/api/feedback' && method === 'DELETE') {
    const a = await auth(request, env); needOwner(a);
    const body = await readJson(request);
    await env.DB.prepare('DELETE FROM feedback WHERE id = ?').bind(Number(body.id) || 0).run();
    return { ok: true };
  }

  // Owner-only password reset. Works only when an ADMIN_KEY secret is set on the Worker.
  if (path === '/api/admin/reset' && method === 'POST') {
    const key = request.headers.get('X-Admin-Key') || '';
    if (!env.ADMIN_KEY || !safeEqual(await sha256(key), await sha256(String(env.ADMIN_KEY)))) throw new Fail(403, 'Not allowed.');
    const body = await readJson(request), email = cleanEmail(body.email);
    checkPassword(body.newPassword);
    const u = await env.DB.prepare('SELECT id FROM users WHERE email = ?').bind(email).first();
    if (!u) throw new Fail(404, 'No account uses that email.');
    const pw = await hashPassword(body.newPassword);
    await env.DB.batch([
      env.DB.prepare('UPDATE users SET pass_hash = ?, pass_salt = ?, fails = 0, locked_until = 0 WHERE id = ?').bind(pw.hash, pw.salt, u.id),
      env.DB.prepare('DELETE FROM sessions WHERE user_id = ?').bind(u.id)
    ]);
    return { ok: true };
  }
  throw new Fail(404, 'Not found.');
}

export default {
  async fetch(request, env) {
    const headers = Object.assign({ 'Content-Type': 'application/json' }, cors(request, env));
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    try {
      const out = await route(request, env), status = out.status || 200;
      delete out.status;
      return new Response(JSON.stringify(out), { status, headers });
    } catch (e) {
      if (e instanceof Fail) return new Response(JSON.stringify({ error: e.message }), { status: e.status, headers });
      console.error(e && e.stack ? e.stack : e);
      return new Response(JSON.stringify({ error: 'The server had a problem. Try again in a moment.' }), { status: 500, headers });
    }
  }
};
