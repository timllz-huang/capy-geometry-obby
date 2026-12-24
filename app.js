'use strict';
/* Capy's Geometry Obby: screens, progress, rewards and saving. */
(function () {
  const D = window.CapyData, O = window.Obby, fig = window.CapyFig;
  const $ = (s) => document.querySelector(s);
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

  const ICON = {
    yuzu: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13.5" r="8" fill="#FFC93C" stroke="#3E2A1C" stroke-width="2.4"/><ellipse cx="16.5" cy="5.5" rx="4.2" ry="2.3" transform="rotate(-30 16.5 5.5)" fill="#6DB35A" stroke="#3E2A1C" stroke-width="2"/></svg>',
    flame: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5c3.2 4 6.5 6.6 6.5 11a6.5 6.5 0 0 1-13 0C5.500 9.900 8.800 7.300 12 2.500z" fill="#E5674F" stroke="#3E2A1C" stroke-width="2.4" stroke-linejoin="round"/></svg>',
    lock: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="#3E2A1C" stroke-width="2.6"/><rect x="5" y="11" width="14" height="10" rx="3" fill="#FFFDF6" stroke="#3E2A1C" stroke-width="2.4"/></svg>',
    heart: (on) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5C4.5 15 2.5 11.5 2.5 8.300A4.800 4.800 0 0 1 12 6.500a4.800 4.800 0 0 1 9.500 1.800c0 3.200-2 6.700-9.500 12.200z" fill="${on ? '#E5674F' : '#E9E4DA'}" stroke="#3E2A1C" stroke-width="2.4" stroke-linejoin="round"/></svg>`,
    star: (on) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.9 6.4.9-4.6 4.500 1.100 6.400L12 17.400l-5.700 3.100 1.100-6.400-4.600-4.500 6.400-.9z" fill="${on ? '#FFC93C' : '#FFFFFF'}" stroke="#3E2A1C" stroke-width="2.2" stroke-linejoin="round"/></svg>`
  };
  const stars = (n) => [0, 1, 2].map((i) => ICON.star(i < n)).join('');

  const HATS = [
    { id: 'yuzu', name: 'Yuzu', cost: 0 }, { id: 'towel', name: 'Onsen towel', cost: 40 }, { id: 'straw', name: 'Straw hat', cost: 80 },
    { id: 'flower', name: 'Flower crown', cost: 120 }, { id: 'bow', name: 'Big bow', cost: 160 }, { id: 'crown', name: 'Gold crown', cost: 300 },
    { id: 'none', name: 'No hat', cost: 0 }
  ];
  const HAT = {}; HATS.forEach((h) => { HAT[h.id] = h; });
  /* Runners: Capy is ready from the start; each friend joins when a course is cleared. */
  const CHARS = [
    { id: 'capy', name: 'Capy', line: 'Calm, steady and always hungry.' },
    { id: 'mochi', name: 'Mochi', line: 'Hops about in a bunny hood.', zone: 0 },
    { id: 'kuri', name: 'Kuri', line: 'Wears an acorn cap, rain or shine.', zone: 1 },
    { id: 'sakura', name: 'Sakura', line: 'Dressed for the blossom festival.', zone: 2 },
    { id: 'matcha', name: 'Matcha', line: 'Makes tea in a leafy apron.', zone: 3 },
    { id: 'sora', name: 'Sora', line: 'A pilot with goggles and a sky-blue scarf.', zone: 4 },
    { id: 'goldie', name: 'Goldie', line: 'Proud of that summit medal.', zone: 5 },
    { id: 'cosmo', name: 'Cosmo', line: 'An astronaut who collected every star.', stars: 18 },
    { id: 'tora', name: 'Tora', line: 'Roars softly in a tiger hood.', stars: 6 },
    { id: 'kai', name: 'Kai', line: 'Never leaves without the swim ring.', stars: 9 },
    { id: 'ember', name: 'Ember', line: 'A tiny dragon with tiny wings.', stars: 12 },
    { id: 'luna', name: 'Luna', line: 'Ready for bed in a moon cap.', stars: 15 },
    { id: 'bamboo', name: 'Bamboo', line: 'Naps in a panda hood.', mastered: 5 },
    { id: 'minty', name: 'Minty', line: 'Balances a mint scoop on top.', mastered: 10 },
    { id: 'fern', name: 'Fern', line: 'A forest ranger in a leafy hood.', mastered: 15 },
    { id: 'bolt', name: 'Bolt', line: 'Built a robot suit from boxes.', mastered: 20 },
    { id: 'iris', name: 'Iris', line: 'Wears a rainbow from head to toe.', mastered: 40 },
    { id: 'momo', name: 'Momo', line: 'Wears a peach and never misses a day.', streak: 3 },
    { id: 'yuki', name: 'Yuki', line: 'Snug in a beanie and scarf.', streak: 7 },
    { id: 'shinobi', name: 'Shinobi', line: 'A ninja who never skips practice.', streak: 14 },
    { id: 'moo', name: 'Moo', line: 'Cosy in a cow hood.', right: 50 },
    { id: 'bizzy', name: 'Bizzy', line: 'Buzzes about angles in a bee suit.', right: 150 },
    { id: 'zigzag', name: 'Zigzag', line: 'A wizard with a zigzag hat.', right: 300 },
    { id: 'berry', name: 'Berry', line: 'Sweet under a strawberry cap.', cost: 100 },
    { id: 'lila', name: 'Lila', line: 'A fairy with a star wand.', cost: 150 },
    { id: 'smore', name: 'Smore', line: 'The chef who toasts the marshmallows.', cost: 200 },
    { id: 'lovey', name: 'Lovey', line: 'Heart glasses and the best hugs.', cost: 250 },
    { id: 'boo', name: 'Boo', line: 'A friendly ghost under a sheet.', cost: 400 }
  ];
  const CHAR = {}; CHARS.forEach((c) => { CHAR[c.id] = c; });
  const QUEST = { courses: 2, secs: 25 * 60 };

  /* ---------- dates ---------- */
  const dayStr = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const today = () => dayStr(new Date());
  const addDays = (s, n) => { const a = s.split('-').map(Number); return dayStr(new Date(a[0], a[1] - 1, a[2] + n)); };
  const isDay = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);

  /* ---------- progress state ---------- */
  const KEY = 'capy-geometry-obby-v1', DOC = 'progress/main';
  const num = (v, max) => { v = Math.floor(Number(v)); return Number.isFinite(v) && v > 0 ? Math.min(v, max || 1e9) : 0; };
  const fresh = () => ({ v: 1, earned: 0, spent: 0, hats: ['yuzu', 'none'], hat: 'yuzu', char: 'capy', pals: [], facts: {}, stars: {}, clears: {}, streak: { n: 0, last: '' }, day: { d: '', review: 0, courses: 0, secs: 0, bonus: 0 }, savedAt: 0 });
  function clean(s) {
    const f = fresh();
    if (!s || typeof s !== 'object') return f;
    f.earned = num(s.earned); f.spent = Math.min(num(s.spent), f.earned);
    if (Array.isArray(s.hats)) s.hats.forEach((h) => { if (HAT[h] && !f.hats.includes(h)) f.hats.push(h); });
    f.hat = HAT[s.hat] && f.hats.includes(s.hat) ? s.hat : 'yuzu';
    f.char = CHAR[s.char] ? s.char : 'capy';
    if (Array.isArray(s.pals)) s.pals.forEach((p) => { if (CHAR[p] && !f.pals.includes(p)) f.pals.push(p); });
    if (s.facts && typeof s.facts === 'object') {
      D.FACTS.forEach((x) => {
        const r = s.facts[x.id];
        if (r && typeof r === 'object') f.facts[x.id] = { box: num(r.box, 4), due: isDay(r.due) ? r.due : '', up: isDay(r.up) ? r.up : '', t: num(r.t, 1e14), ok: num(r.ok), no: num(r.no) };
      });
    }
    D.ZONES.forEach((z) => {
      if (s.stars && s.stars[z.id]) f.stars[z.id] = num(s.stars[z.id], 3);
      if (s.clears && s.clears[z.id]) f.clears[z.id] = num(s.clears[z.id]);
    });
    if (s.streak && isDay(s.streak.last)) f.streak = { n: num(s.streak.n), last: s.streak.last };
    if (s.day && isDay(s.day.d)) f.day = { d: s.day.d, review: num(s.day.review, 1), courses: num(s.day.courses), secs: num(s.day.secs, 86400), bonus: num(s.day.bonus, 1) };
    f.savedAt = num(s.savedAt, 1e14);
    return f;
  }
  function merge(a, b) {
    const m = fresh(), newer = a.savedAt >= b.savedAt ? a : b;
    m.earned = Math.max(a.earned, b.earned); m.spent = Math.min(Math.max(a.spent, b.spent), m.earned);
    a.hats.concat(b.hats).forEach((h) => { if (!m.hats.includes(h)) m.hats.push(h); });
    m.hat = m.hats.includes(newer.hat) ? newer.hat : 'yuzu'; m.char = newer.char;
    a.pals.concat(b.pals).forEach((p) => { if (!m.pals.includes(p)) m.pals.push(p); });
    D.FACTS.forEach((x) => { const p = a.facts[x.id], q = b.facts[x.id]; const r = p && q ? (p.t >= q.t ? p : q) : (p || q); if (r) m.facts[x.id] = Object.assign({}, r); });
    D.ZONES.forEach((z) => {
      const st = Math.max(a.stars[z.id] || 0, b.stars[z.id] || 0), cl = Math.max(a.clears[z.id] || 0, b.clears[z.id] || 0);
      if (st) m.stars[z.id] = st; if (cl) m.clears[z.id] = cl;
    });
    m.streak = a.streak.last === b.streak.last ? { n: Math.max(a.streak.n, b.streak.n), last: a.streak.last } : Object.assign({}, a.streak.last > b.streak.last ? a.streak : b.streak);
    if (a.day.d === b.day.d) m.day = { d: a.day.d, review: Math.max(a.day.review, b.day.review), courses: Math.max(a.day.courses, b.day.courses), secs: Math.max(a.day.secs, b.day.secs), bonus: Math.max(a.day.bonus, b.day.bonus) };
    else m.day = Object.assign({}, a.day.d > b.day.d ? a.day : b.day);
    m.savedAt = Math.max(a.savedAt, b.savedAt);
    return m;
  }
  let state = fresh();
  try { const raw = localStorage.getItem(KEY); if (raw) state = clean(JSON.parse(raw)); } catch (e) { /* storage unavailable: play without it */ }
  const balance = () => state.earned - state.spent;
  function rollDay() { if (state.day.d !== today()) state.day = { d: today(), review: 0, courses: 0, secs: 0, bonus: 0 }; }
  rollDay();

  /* Friend accounts: used on the GitHub site when config.js names the accounts API. */
  const API = (!window.claude && typeof window.CAPY_API === 'string') ? window.CAPY_API.replace(/\/+$/, '') : '';
  const SKEY = 'capy-session';
  let session = null, cloudTimer = 0, cloudBusy = false, cloudDirty = false;
  if (API) { try { session = JSON.parse(localStorage.getItem(SKEY) || 'null'); } catch (e) { session = null; } }
  if (session && !(session.token && session.email)) session = null;
  async function api(path, method, body) {
    const headers = { 'Content-Type': 'application/json' };
    if (session) headers.Authorization = 'Bearer ' + session.token;
    let r;
    try { r = await fetch(API + path, { method: method || 'GET', headers, body: body ? JSON.stringify(body) : undefined, keepalive: method === 'PUT' }); }
    catch (e) { throw new Error('Could not reach the game server. Check the internet connection and try again.'); }
    let data = {};
    try { data = await r.json(); } catch (e) { /* empty reply */ }
    if (!r.ok) { const err = new Error(data.error || 'Something went wrong. Try again.'); err.status = r.status; throw err; }
    return data;
  }
  function cloudLater() { cloudDirty = true; if (!cloudTimer) cloudTimer = setTimeout(() => { cloudTimer = 0; cloudPush(); }, 4000); }
  async function cloudPush() {
    if (!session || cloudBusy || !cloudDirty) return;
    cloudBusy = true; cloudDirty = false;
    try { await api('/api/progress', 'PUT', { progress: state }); }
    catch (e) { if (e.status === 401) dropSession('Your sign-in ran out. Sign in again to keep saving.'); else cloudDirty = true; }
    cloudBusy = false;
  }
  function dropSession(msg) {
    session = null; cloudDirty = false;
    try { localStorage.removeItem(SKEY); } catch (e) { /* ignore */ }
    renderAcct(); if (msg) toast(msg);
  }
  function localSave() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore */ } }
  function adopt(data) {
    session = { token: data.token, email: data.user.email, nickname: data.user.nickname, owner: !!data.user.owner };
    try { localStorage.setItem(SKEY, JSON.stringify(session)); } catch (e) { /* ignore */ }
    if (data.progress) state = merge(state, clean(data.progress));
    rollDay(); state.savedAt = Date.now(); localSave(); cloudDirty = true; cloudPush();
  }
  async function cloudPull() {
    if (!session) return;
    try {
      const d = await api('/api/progress');
      if (d.user && !!d.user.owner !== !!session.owner) { session.owner = !!d.user.owner; try { localStorage.setItem(SKEY, JSON.stringify(session)); } catch (e) { /* ignore */ } renderAcct(); }
      if (d.progress) { state = merge(state, clean(d.progress)); rollDay(); localSave(); if (screen === 'home') renderHome(); }
      cloudDirty = true; cloudPush();
    } catch (e) { if (e.status === 401) dropSession('Your sign-in ran out. Sign in again to keep saving.'); }
  }
  function wipeLocal() { state = fresh(); rollDay(); localSave(); }

  let db = null, remoteOk = false, dirty = false, busy = false, pushTimer = 0;
  function save() {
    earnPals();
    if (palNews.length && !(cur && cur.game)) { toast('New friend: ' + palNews.join(', ') + '. Find them in Friends and hats.'); palNews = []; }
    state.savedAt = Date.now();
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
    dirty = true;
    if (remoteOk && !pushTimer) pushTimer = setTimeout(() => { pushTimer = 0; push(); }, 5000);
    if (session) cloudLater();
  }
  async function push() {
    if (!remoteOk || busy || !dirty) return;
    busy = true; dirty = false;
    try { await db.doc(DOC).set(JSON.parse(JSON.stringify(state))); } catch (e) { dirty = true; }
    busy = false;
  }
  async function pull(attempt) {
    try {
      const snap = await db.doc(DOC).get();
      const fromCache = !!(snap && snap.metadata && snap.metadata.fromCache);
      if (snap && snap.exists) {
        const remote = clean(snap.data()), before = JSON.stringify(state);
        state = merge(state, remote); rollDay();
        if (JSON.stringify(state) !== before) { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore */ } if (screen === 'home') renderHome(); }
        if (!fromCache) { remoteOk = true; dirty = JSON.stringify(state) !== JSON.stringify(remote); push(); }
      } else if (snap && !fromCache) { remoteOk = true; if (state.earned > 0 || Object.keys(state.facts).length) { dirty = true; push(); } }
      if (!remoteOk && attempt < 5) setTimeout(() => pull(attempt + 1), 4000);
    } catch (e) { if (attempt < 3) setTimeout(() => pull(attempt + 1), 6000); }
  }
  (async function initRemote() {
    try { if (!(window.claude && window.claude.use)) return; db = await window.claude.use('db'); if (db) pull(0); } catch (e) { /* no saved-progress service here */ }
  })();
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { save(); push(); cloudPush(); } });

  /* ---------- mastery ---------- */
  const STEP = [1, 2, 4, 7];
  function record(id, ok) {
    const f = state.facts[id] || (state.facts[id] = { box: 0, due: '', up: '', t: 0, ok: 0, no: 0 });
    if (ok) { f.ok++; if (f.up !== today()) { f.box = Math.min(4, f.box + 1); f.up = today(); } f.due = addDays(today(), STEP[Math.max(0, f.box - 1)]); }
    else { f.no++; f.box = 0; f.up = ''; f.due = today(); }
    f.t = Date.now();
  }
  const weakness = (id) => { const f = state.facts[id]; return f ? f.box * 10 - Math.min(9, f.no) + (f.due && f.due <= today() ? -5 : 0) : -20; };
  const byWeak = (ids) => D.shuffle(ids).sort((a, b) => weakness(a) - weakness(b));
  const zoneFacts = (zid) => D.FACTS.filter((f) => f.zone === zid).map((f) => f.id);
  const totalStars = () => D.ZONES.reduce((n, z) => n + (state.stars[z.id] || 0), 0);
  const masteredCount = () => Object.keys(state.facts).filter((k) => state.facts[k].box >= 3).length;
  const rightCount = () => Object.keys(state.facts).reduce((n, k) => n + state.facts[k].ok, 0);
  /* A friend joins when their goal is met (or they are bought) and then stays for good. */
  function charMet(c) {
    if (c.zone != null) return !!state.clears[D.ZONES[c.zone].id];
    if (c.stars) return totalStars() >= c.stars;
    if (c.mastered) return masteredCount() >= c.mastered;
    if (c.streak) return state.streak.n >= c.streak;
    if (c.right) return rightCount() >= c.right;
    return !c.cost;
  }
  const charOpen = (c) => state.pals.includes(c.id) || charMet(c);
  function charGoal(c) {
    if (c.zone != null) return 'Joins when you clear ' + D.ZONES[c.zone].name;
    if (c.stars) return 'Joins at ' + c.stars + ' stars (you have ' + totalStars() + ')';
    if (c.mastered) return 'Joins at ' + c.mastered + ' rules mastered (' + masteredCount() + ' so far)';
    if (c.streak) return 'Joins at a ' + c.streak + '-day quest streak';
    if (c.right) return 'Joins after ' + c.right + ' first-try answers (' + rightCount() + ' so far)';
    return '';
  }
  let palNews = [];
  function earnPals() { CHARS.forEach((c) => { if (!c.cost && c.id !== 'capy' && !state.pals.includes(c.id) && charMet(c)) { state.pals.push(c.id); palNews.push(c.name); } }); }
  const runner = () => (CHAR[state.char] && charOpen(CHAR[state.char]) ? CHAR[state.char] : CHAR.capy);
  /* Two trails: geometry (lands 1 to 6) and numbers and words (lands 7 on). Each trail's first land is open from the start. */
  const TRAIL2 = 6;
  const unlocked = (i) => i === 0 || i === TRAIL2 || (i === 5 ? [0, 1, 2, 3, 4].every((k) => state.clears[D.ZONES[k].id]) : !!state.clears[D.ZONES[i - 1].id]);
  function planFor(zi) {
    const own = zoneFacts(D.ZONES[zi].id);
    if (zi === 5) return D.shuffle(own.concat(byWeak(D.FACTS.filter((f) => f.zone !== 'boss').map((f) => f.id)).slice(0, 7)));
    return own.concat(byWeak(own).slice(0, Math.max(0, 8 - own.length))).slice(0, 8);
  }
  function reviewPlan() {
    const seen = byWeak(Object.keys(state.facts));
    const fill = D.FACTS.filter((f, i) => !state.facts[f.id] && unlocked(D.ZONES.findIndex((z) => z.id === f.zone))).map((f) => f.id);
    let plan = seen.concat(fill).slice(0, 10);
    for (let i = 0; plan.length < 10; i++) plan.push(plan[i % plan.length]);
    return plan;
  }

  /* ---------- sound ---------- */
  /* audio setting: 2 = music and sound effects, 1 = sound effects only, 0 = silent */
  let ac = null, audio = 2;
  try { const v = localStorage.getItem('capy-audio'); if (v === '0' || v === '1' || v === '2') audio = Number(v); } catch (e) { /* ignore */ }
  const AUDIO_LABEL = ['Sound off', 'Music off', 'Music on'], AUDIO_TIP = ['Everything is silent', 'Sound effects only', 'Music and sound effects are on'];
  function wake() { try { if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) { ac = null; } }
  function tone(f0, dur, type, vol, f1, delay) {
    if (audio === 0 || !ac) return;
    try {
      const t = ac.currentTime + (delay || 0), o = ac.createOscillator(), g = ac.createGain();
      o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
      g.gain.setValueAtTime(vol || 0.07, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + dur + 0.02);
    } catch (e) { /* ignore */ }
  }
  const SFX = {
    jump: () => tone(380, 0.11, 'square', 0.03, 620), land: () => {}, fruit: () => tone(990, 0.09, 'sine', 0.07, 1320),
    correct: () => { tone(660, 0.12, 'triangle', 0.09); tone(880, 0.12, 'triangle', 0.09, 0, 0.1); tone(1320, 0.2, 'triangle', 0.09, 0, 0.2); },
    wrong: () => tone(220, 0.3, 'sawtooth', 0.05, 110), splash: () => tone(420, 0.35, 'sine', 0.08, 70),
    boing: () => tone(180, 0.22, 'square', 0.04, 560), goal: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.22, 'triangle', 0.09, 0, i * 0.11))
  };

  /* ---------- music: an original happy loop, made with the browser's sound generator ---------- */
  const TUNE = (() => {
    const H = -1, R = null; // H holds the note before it, R is a rest; numbers are MIDI notes, 8 steps per bar
    const A1 = [76, 79, 84, 79, 76, 79, 81, 79], A2 = [77, 81, 84, 81, 79, 76, 74, H], A3 = [76, 79, 84, 79, 81, 84, 83, 81], A4 = [79, 76, 74, 76, 72, H, H, R], A5 = [79, 76, 74, 71, 72, H, 84, R];
    const B1 = [81, 81, 79, 76, 77, 77, 76, 72], B2 = [74, 76, 77, 81, 79, H, 76, H], B3 = [81, 81, 79, 76, 77, 79, 81, 84], B4 = [83, 81, 79, 77, 79, H, H, R];
    const a1 = [48, 55, 48, 55], a2 = [53, 53, 55, 55], a3 = [48, 55, 57, 52], a4 = [55, 50, 48, 48], b1 = [57, 52, 53, 48], b2 = [50, 57, 55, 50], b3 = [57, 52, 53, 53], b4 = [55, 50, 55, 43];
    return { mel: [].concat(A1, A2, A3, A4, A1, A2, A3, A5, B1, B2, B3, B4, A1, A2, A3, A4), bass: [].concat(a1, a2, a3, a4, a1, a2, a3, a4, b1, b2, b3, b4, a1, a2, a3, a4) };
  })();
  const KEYSHIFT = [0, 2, -3, 5, -5, 3, 2, -2, 4, -4, 1]; // each zone plays the tune in its own key
  const mus = { on: false, timer: 0, step: 0, next: 0, shift: 0, eighth: 0.227, gain: null, noise: null };
  function musNote(midi, t, dur, type, vol) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.value = 440 * Math.pow(2, (midi - 69) / 12);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(mus.gain); o.start(t); o.stop(t + dur + 0.03);
  }
  function musTick() {
    if (!mus.on || !ac) return;
    if (mus.next < ac.currentTime - 0.2) mus.next = ac.currentTime + 0.05;
    try {
      while (mus.next < ac.currentTime + 0.35) {
        const n = TUNE.mel.length, i = mus.step % n, m = TUNE.mel[i], t = mus.next;
        if (m != null && m !== -1) {
          let hold = 1;
          while (TUNE.mel[(i + hold) % n] === -1 && hold < 4) hold++;
          musNote(m + mus.shift, t, mus.eighth * hold * 0.9, 'triangle', 0.17);
          musNote(m + mus.shift + 12, t, mus.eighth * 0.5, 'sine', 0.03);
        }
        if (i % 2 === 0) musNote(TUNE.bass[i / 2] + mus.shift, t, mus.eighth * 1.7, 'triangle', 0.14);
        else {
          const s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter();
          s.buffer = mus.noise; f.type = 'highpass'; f.frequency.value = 6000;
          g.gain.setValueAtTime(0.05, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
          s.connect(f); f.connect(g); g.connect(mus.gain); s.start(t); s.stop(t + 0.06);
        }
        mus.step++; mus.next += mus.eighth;
      }
    } catch (e) { musicStop(); }
  }
  function musicStart(c) {
    musicStop();
    if (audio !== 2 || !ac) return;
    try {
      if (!mus.noise) { mus.noise = ac.createBuffer(1, Math.floor(ac.sampleRate * 0.06), ac.sampleRate); const d = mus.noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
      mus.gain = ac.createGain(); mus.gain.gain.value = 0.5; mus.gain.connect(ac.destination);
      mus.shift = KEYSHIFT[c.zi] || 0; mus.eighth = 30 / (c.mode === 'catch' ? 126 : c.zi === 5 ? 144 : 132);
      mus.step = 0; mus.next = ac.currentTime + 0.15; mus.on = true;
      mus.timer = setInterval(musTick, 90); musTick();
    } catch (e) { mus.on = false; }
  }
  function musicStop() {
    if (!mus.on) return;
    mus.on = false; clearInterval(mus.timer);
    const g = mus.gain;
    try { g.gain.setTargetAtTime(0, ac.currentTime, 0.04); } catch (e) { /* ignore */ }
    setTimeout(() => { try { g.disconnect(); } catch (e) { /* ignore */ } }, 500);
  }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') musicStop();
    else if (screen === 'play' && cur && audio === 2) musicStart(cur);
  });

  /* ---------- small helpers ---------- */
  function capy(canvas, o) {
    const c = canvas.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, canvas.width, canvas.height);
    const d = Object.assign({ hat: state.hat, skin: O.SKINS[runner().id] }, o || {});
    O.drawCapy(c, canvas.width * 0.5, canvas.height * 0.96, canvas.height / Math.max(126, CapyArt.tall(d.skin.costume, d.hat) + 12), d);
  }
  let toastTimer = 0;
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 3600); }
  function earn(n) { state.earned += n; if (cur) cur.earned += n; }
  function questDone() { return state.day.review >= 1 && state.day.courses >= QUEST.courses && state.day.secs >= QUEST.secs; }
  function checkQuest() {
    if (!questDone() || state.day.bonus) return;
    state.day.bonus = 1; state.earned += 10;
    state.streak = { n: state.streak.last === addDays(today(), -1) ? state.streak.n + 1 : 1, last: today() };
    save(); toast('Quest done! 10 bonus yuzu. Capy is ready for a soak.');
  }
  const streakNow = () => (state.streak.last === today() || state.streak.last === addDays(today(), -1)) ? state.streak.n : 0;

  /* ---------- screens ---------- */
  let screen = 'home', cur = null, pendingZone = 0;
  function show(id) {
    if (cur && cur.game && id !== 'play') { cur.game.destroy(); clearInterval(cur.poll); cur = null; }
    if (id !== 'play') musicStop();
    document.querySelectorAll('.screen').forEach((s) => { s.hidden = s.id !== id; });
    $('#miss').hidden = true; $('#done').hidden = true; $('#lucky').hidden = true; $('#fb').hidden = true; $('#timeup').hidden = true; $('#lost').hidden = true;
    screen = id; window.scrollTo(0, 0);
    if (id === 'home') renderHome(); else if (id === 'book') renderBook(); else if (id === 'closet') renderCloset(); else if (id === 'inbox') loadInbox();
  }
  document.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => show(b.dataset.go)));

  function renderHome() {
    rollDay();
    $('#st-yuzu').innerHTML = ICON.yuzu + balance() + ' yuzu';
    const sn = streakNow();
    $('#st-streak').innerHTML = ICON.flame + sn + ' day streak';
    const total = totalStars();
    $('#st-stars').innerHTML = ICON.star(true) + total + ' / ' + D.ZONES.length * 3;
    renderAudio(); renderTimer();
    renderAcct();
    capy($('#home-capy'), { happy: questDone() });
    const d = state.day, mins = Math.floor(d.secs / 60), due = Object.keys(state.facts).filter((k) => state.facts[k].due && state.facts[k].due <= today()).length;
    let say;
    if (!Object.keys(state.facts).length) say = 'Hi, I\'m ' + runner().name + '! Start at Turn Meadow and help me reach the hot spring.';
    else if (!d.review) say = due ? due + (due === 1 ? ' rule is' : ' rules are') + ' ready for review. Start with Lantern Catch.' : 'Warm up with Lantern Catch, then pick a course.';
    else if (d.courses < QUEST.courses) say = 'Nice warm-up. Now clear ' + (QUEST.courses - d.courses === 1 ? 'one more course.' : 'two courses.');
    else if (d.secs < QUEST.secs) say = (25 - mins) + ' minutes to go. Replay a course and chase three stars.';
    else say = 'Quest done. Time for a soak. See you tomorrow!';
    $('#speech').textContent = say;
    const items = [
      ['Lantern Catch warm-up', d.review >= 1, d.review ? 'Done' : '0 of 1', d.review],
      ['Clear 2 courses', d.courses >= QUEST.courses, Math.min(d.courses, QUEST.courses) + ' of 2', Math.min(1, d.courses / QUEST.courses)],
      ['Play 25 minutes', d.secs >= QUEST.secs, Math.min(25, mins) + ' of 25 min', Math.min(1, d.secs / QUEST.secs)]
    ];
    $('#quest').innerHTML = items.map((it) => `<li class="${it[1] ? 'done' : ''}"><span class="tick"></span><span>${it[0]}</span><span class="count">${it[2]}</span><span class="bar">${it[3] > 0 ? `<i style="width:${Math.max(4, Math.round(it[3] * 100))}%"></i>` : ''}</span></li>`).join('');
    $('#btn-review').textContent = d.review ? 'Play Lantern Catch again' : 'Play Lantern Catch';
    renderMap();
  }
  const NODES = [[10, 37], [26, 15], [42, 37], [58, 15], [74, 37], [90, 15], [12, 87], [31, 65], [50, 87], [69, 65], [88, 87]], MAP_H = 660;
  function renderMap() {
    const map = $('#map');
    let dpath = '';
    NODES.forEach((p, i) => {
      const x = p[0] * 10, y = p[1] * MAP_H / 100 - 22;
      if (!i || i === TRAIL2) dpath += `M${x} ${y}`; else { const q = NODES[i - 1], qx = q[0] * 10, qy = q[1] * MAP_H / 100 - 22; dpath += ` C${qx + 70} ${qy} ${x - 70} ${y} ${x} ${y}`; }
    });
    let html = `<svg viewBox="0 0 1000 ${MAP_H}" preserveAspectRatio="none" aria-hidden="true"><path class="trail" d="${dpath}"/></svg>`
      + '<span class="trail-tag" style="top:0">Geometry trail</span><span class="trail-tag" style="top:50%">Number and word trail</span>';
    const next = D.ZONES.findIndex((z, i) => unlocked(i) && !state.stars[z.id]);
    D.ZONES.forEach((z, i) => {
      const open = unlocked(i), th = O.THEMES[i];
      if (i === TRAIL2) html += '<span class="trail-break"></span>';
      html += `<button type="button" class="node${open ? '' : ' locked'}${i === next ? ' next' : ''}" data-zone="${i}" style="left:${NODES[i][0]}%;top:${NODES[i][1]}%" aria-label="${z.name}: ${z.sub}${open ? '' : ' (locked)'}">`
        + `<span class="isle" style="background:linear-gradient(${th.sky[0]} 45%,${th.grass} 45% 62%,${th.water} 62%)">${open ? '<b>' + (i + 1) + '</b>' : ICON.lock}</span>`
        + `<span class="nname">${z.name}</span><span class="stars">${stars(state.stars[z.id] || 0)}</span></button>`;
    });
    map.innerHTML = html;
    map.querySelectorAll('.node').forEach((b) => b.addEventListener('click', () => {
      const i = Number(b.dataset.zone);
      if (!unlocked(i)) { toast(i === 5 ? 'Clear the first five courses to open Steam Summit.' : 'Clear ' + D.ZONES[i - 1].name + ' first.'); return; }
      openScroll(i);
    }));
  }

  function factCard(f, withMastery) {
    const r = state.facts[f.id];
    let html = fig(f.id) + `<h3>${f.title}</h3><p class="rule">${f.rule}</p><p class="tip"><b>Remember:</b> ${f.tip}</p>`;
    if (withMastery) {
      const box = r ? r.box : 0;
      html += `<div class="mast"><span class="pips" aria-label="Mastery ${box} of 4">${[0, 1, 2, 3].map((i) => `<i class="${i < box ? 'on' : ''}"></i>`).join('')}</span><span>${r ? 'Right ' + r.ok + ', missed ' + r.no : 'Not tried yet'}</span></div>`;
    }
    return el('article', 'sticker fact', html);
  }
  function openScroll(zi) {
    pendingZone = zi;
    const z = D.ZONES[zi];
    $('#scroll-title').textContent = z.name + ' scroll';
    const box = $('#scroll-cards'); box.innerHTML = '';
    const ids = zi === 5 ? zoneFacts('boss') : zoneFacts(z.id);
    ids.forEach((id) => box.appendChild(factCard(D.FACT[id], false)));
    show('scroll');
  }
  $('#scroll-start').addEventListener('click', () => startCourse(pendingZone));

  function renderBook() {
    const recs = D.FACTS.map((f) => state.facts[f.id]).filter(Boolean);
    const mastered = recs.filter((r) => r.box >= 3).length, ok = recs.reduce((a, r) => a + r.ok, 0), no = recs.reduce((a, r) => a + r.no, 0);
    const due = recs.filter((r) => r.due && r.due <= today()).length;
    $('#book-chip').innerHTML = ICON.star(true) + mastered + ' of ' + D.FACTS.length + ' mastered';
    $('#book-summary').innerHTML = [[mastered + ' of ' + D.FACTS.length, 'rules mastered (3 dots or more)'], [ok, 'right on the first try'], [no, 'misses so far'], [due, 'rules ready for review today']]
      .map((x) => `<div><b>${x[0]}</b><span>${x[1]}</span></div>`).join('');
    const body = $('#book-body'); body.innerHTML = '';
    D.ZONES.forEach((z) => {
      body.appendChild(el('div', 'zone-head', `<h2>${z.name}</h2><span>${z.id === 'boss' ? 'Boss challenge rules' : z.sub}</span>`));
      const grid = el('div', 'cards');
      zoneFacts(z.id).forEach((id) => grid.appendChild(factCard(D.FACT[id], true)));
      body.appendChild(grid);
    });
  }

  function renderCloset() {
    $('#closet-yuzu').innerHTML = ICON.yuzu + balance() + ' yuzu';
    const team = $('#chars'); team.innerHTML = '';
    const me = runner().id;
    CHARS.forEach((ch) => {
      const open = charOpen(ch), on = me === ch.id, short = (ch.cost || 0) - balance(), buy = !open && !!ch.cost;
      const card = el('article', 'sticker hat' + (on ? ' worn' : '') + (open || (buy && short <= 0) ? '' : ' shut'));
      const cv = el('canvas'); cv.width = 260; cv.height = 228; card.appendChild(cv); capy(cv, { skin: O.SKINS[ch.id], hat: on ? state.hat : 'none', happy: on });
      card.appendChild(el('h3', '', ch.name));
      card.appendChild(el('p', 'price', open ? ch.line : buy ? ICON.yuzu + ch.cost + ' yuzu' : charGoal(ch)));
      const b = el('button', 'btn' + (on || (!open && !buy) || (buy && short > 0) ? ' alt' : ''), on ? 'Running now' : open ? 'Run as ' + ch.name : buy ? (short > 0 ? 'Need ' + short + ' more' : 'Buy for ' + ch.cost) : 'Not here yet');
      b.type = 'button'; b.disabled = on || (!open && !buy) || (buy && short > 0);
      b.addEventListener('click', () => {
        if (buy) { state.spent += ch.cost; state.pals.push(ch.id); }
        state.char = ch.id; save(); renderCloset(); toast(buy ? ch.name + ' joined your friends.' : ch.name + ' is ready to run.');
      });
      card.appendChild(b); team.appendChild(card);
    });
    const box = $('#hats'); box.innerHTML = '';
    HATS.forEach((h) => {
      const owned = state.hats.includes(h.id), worn = state.hat === h.id;
      const card = el('article', 'sticker hat' + (worn ? ' worn' : ''));
      const cv = el('canvas'); cv.width = 260; cv.height = 228; card.appendChild(cv); capy(cv, { hat: h.id, happy: worn });
      card.appendChild(el('h3', '', h.name));
      card.appendChild(el('p', 'price', owned ? (worn ? 'Wearing now' : 'In the closet') : ICON.yuzu + h.cost + ' yuzu'));
      const short = h.cost - balance();
      const b = el('button', 'btn' + (owned ? ' alt' : ''), worn ? 'Wearing' : owned ? 'Wear ' + h.name.toLowerCase() : short > 0 ? 'Need ' + short + ' more' : 'Buy for ' + h.cost);
      b.type = 'button'; b.disabled = worn || (!owned && short > 0);
      b.addEventListener('click', () => {
        if (!owned) { state.spent += h.cost; state.hats.push(h.id); toast(h.name + ' added to the closet.'); }
        state.hat = h.id; save(); renderCloset();
      });
      card.appendChild(b); box.appendChild(card);
    });
  }

  $('#btn-review').addEventListener('click', () => startCatch());
  $('#btn-book').addEventListener('click', () => show('book'));
  $('#btn-closet').addEventListener('click', () => show('closet'));
  function renderAudio() { ['#mute', '#hud-audio'].forEach((s) => { const b = $(s); b.textContent = AUDIO_LABEL[audio]; b.title = AUDIO_TIP[audio]; }); }
  function cycleAudio() {
    audio = (audio + 2) % 3; // Music on -> Music off -> Sound off -> Music on
    try { localStorage.setItem('capy-audio', String(audio)); } catch (e) { /* ignore */ }
    wake(); renderAudio();
    if (audio === 1) tone(880, 0.1, 'sine', 0.06);
    if (audio === 2 && screen === 'play' && cur) musicStart(cur); else musicStop();
  }
  $('#mute').addEventListener('click', cycleAudio);
  $('#hud-audio').addEventListener('click', cycleAudio);

  /* ---------- play screen: obby courses and Lantern Catch ---------- */
  let touch = false;
  try { touch = window.matchMedia('(pointer: coarse)').matches; } catch (e) { /* ignore */ }
  window.addEventListener('touchstart', () => { if (!touch) { touch = true; if (cur && cur.game) { cur.game.setTouch(true); $('#pad').hidden = false; $('#keys').hidden = true; } } }, { passive: true });

  const HEARTS = 3, BOSS_HP = 3;
  function beginPlay(mode, zi, plan, name, n) {
    wake();
    lastPlace = name;
    cur = { mode, zi, plan, N: n == null ? plan.length : n, stage: 0, lives: HEARTS, lost: false, qs: [], missed: plan.map(() => 0), solved: plan.map(() => false), earned: 0, game: null, poll: 0, shown: -1, i: 0, corner: false, double: 0, friends: [], buffs: '' };
    cur.had = CHARS.filter(charOpen).map((c) => c.id);
    show('play');
    $('#hud-zone').textContent = name;
    $('#quit').textContent = mode === 'catch' ? 'Leave game' : 'Leave course';
    $('#qbanner').hidden = true; $('#qcorner').hidden = true; $('#buffs').innerHTML = '';
    $('#pad').hidden = !touch; $('#pad-pick').hidden = true; $('#keys').hidden = touch;
    $('#keys').textContent = mode === 'catch' ? 'Arrow keys or A and D to move, Space to jump into the right lantern. A wrong lantern costs a heart.' : 'Arrow keys or A and D to move, Space to jump. A wrong door or a splash costs a heart.';
    const me = runner().id, base = { zone: zi, hat: state.hat, skin: O.SKINS[me], touch, onEvent: onGame };
    cur.game = O.create($('#cv'), mode === 'catch' ? Object.assign(base, { mode: 'arena' })
      : Object.assign(base, { stations: cur.N, boss: plan.length - cur.N, seed: Math.floor(Math.random() * 1e9) + 1, friends: D.shuffle(CHARS.filter((c) => c.id !== me && charOpen(c))).slice(0, 2).map((c) => O.SKINS[c.id]) }));
    updateHud(); renderAudio(); musicStart(cur);
    cur.poll = setInterval(pollGame, 100);
  }
  /* A course is its checkpoints plus a boss fight: three more questions, re-asking what was missed on the way. */
  function startCourse(zi) { const plan = planFor(zi); beginPlay('course', zi, plan.concat(D.shuffle(plan.slice()).slice(0, BOSS_HP)), D.ZONES[zi].name, plan.length); }
  function startCatch() { beginPlay('catch', [3, 2, 0, 1, 5][new Date().getDay() % 5], reviewPlan().slice(0, 8), 'Lantern Catch'); nextCatch(); }

  function setQuestion(i) {
    const q = D.ask(cur.plan[i]), si = Math.min(i, cur.N), boss = i >= cur.N; cur.qs[i] = q;
    cur.game.setQuestion(si, q.options, q.correct);
    $('#qtext').textContent = q.q;
    $('#qopts').innerHTML = q.options.map((o, k) => `<li><b>${'ABCD'[k]}</b><span></span></li>`).join('');
    document.querySelectorAll('#qopts span').forEach((s, k) => { s.textContent = q.options[k]; });
    const left = cur.plan.length - i;
    $('#qhint').textContent = boss ? 'Boss fight! ' + left + (left === 1 ? ' more right answer sends' : ' more right answers send') + ' the Crab King packing.' : touch ? 'Walk Capy to a door, then tap Pick to go through.' : 'Walk Capy to a door, then press E to go through.';
    $('#qbanner').classList.toggle('boss', boss);
    cur.shown = si;
  }
  function nextCatch() {
    if (!cur || !cur.game) return;
    const i = cur.i, n = cur.plan.length;
    if (i >= n) { cur.game.cheer(9); SFX.goal(); setTimeout(finishCatch, 900); return; }
    const q = D.ask(cur.plan[i]); cur.qs[i] = q;
    cur.game.setLanterns(q.options);
    $('#qcorner').classList.remove('out');
    $('#qc-count').textContent = 'Question ' + (i + 1) + ' of ' + n;
    $('#qc-text').textContent = q.q;
    $('#qc-left').innerHTML = cur.plan.slice(i + 1).map(() => '<i></i>').join('');
    cur.shown = i; cur.corner = true;
  }
  function updateHud() {
    if (!cur) return;
    $('#hud-yuzu').innerHTML = ICON.yuzu + balance();
    $('#hud-dots').innerHTML = cur.plan.map((id, i) => `<i class="${(i >= cur.N ? 'boss ' : '') + (cur.solved[i] ? (cur.missed[i] ? 'miss' : 'ok') : '')}"></i>`).join('');
    $('#hud-lives').innerHTML = [0, 1, 2].map((i) => ICON.heart(i < cur.lives)).join('');
    $('#hud-lives').setAttribute('aria-label', cur.lives + ' of ' + HEARTS + ' hearts left');
  }
  function pollGame() {
    if (!cur || !cur.game || !cur.game.L) return;
    const L = cur.game.L, quiet = $('#miss').hidden && $('#done').hidden && $('#lost').hidden;
    if (cur.mode === 'catch') {
      $('#qcorner').hidden = !(cur.corner && quiet);
      if (cur.i > 0) $('#keys').hidden = true;
    } else {
      const s = L.cur >= 0 ? L.stations[L.cur] : null;
      const on = !!(s && s.reached && !s.solved && cur.shown === s.i && quiet);
      $('#qbanner').hidden = !on;
      if (on) document.querySelectorAll('#qopts li').forEach((li, k) => li.classList.toggle('near', k === L.near));
      $('#pad-pick').hidden = !(touch && L.near >= 0);
      if (L.stations[0].reached) $('#keys').hidden = true;
    }
    const chips = (cur.double > 0 ? `<span class="chip">Double yuzu: ${cur.double} left</span>` : '') + (L.p.boost > 0 ? `<span class="chip">Super jump: ${Math.ceil(L.p.boost)} s</span>` : '') + (cur.friends.length === 1 ? `<span class="chip">${cur.friends[0]} tags along</span>` : cur.friends.length ? `<span class="chip">${cur.friends.length} friends in your line</span>` : '');
    if (chips !== cur.buffs) { cur.buffs = chips; $('#buffs').innerHTML = chips; }
  }
  function answerRight(i, first, then, quick) {
    const q = cur.qs[i];
    if (first) record(q.fact, true);
    const mult = cur.double > 0 ? 2 : 1;
    if (cur.double > 0) cur.double--;
    earn((first ? 3 : 1) * mult); cur.solved[i] = true; SFX.correct(); save(); updateHud();
    if (first && !quick) openLucky(then); else if (then) setTimeout(() => { if (cur && !cur.lost) then(); }, quick ? 700 : 500);
  }
  /* Three hearts a game: a wrong answer or a fall in the water costs one, and none left ends the game. */
  function loseHeart() {
    if (cur.lost) return;
    cur.lives = Math.max(0, cur.lives - 1); updateHud();
    const h = $('#hud-lives'); h.classList.remove('hurt'); void h.offsetWidth; h.classList.add('hurt');
    if (cur.lives === 0) cur.lost = true;
  }
  function answerWrong(i, retry) {
    const q = cur.qs[i];
    if (!cur.missed[i]) record(q.fact, false);
    cur.missed[i]++; SFX.wrong(); loseHeart(); save();
    cur.game.pause(true); openMiss(q, retry);
  }
  function showLost() {
    if (!cur || !cur.game) return;
    cur.game.pause(true); musicStop();
    const missed = cur.plan.map((id, i) => ({ id, m: cur.missed[i] })).filter((r) => r.m > 0).map((r) => r.id).filter((id, i, all) => all.indexOf(id) === i);
    $('#lost-earn').innerHTML = `<span class="chip">${ICON.yuzu}${cur.earned} yuzu kept</span><span class="chip">${cur.solved.filter(Boolean).length} of ${cur.plan.length} answered</span>`;
    $('#lost-tally').innerHTML = missed.map((id) => `<li class="miss">${D.FACT[id].title}<span>Review it</span></li>`).join('');
    $('#lost-tally').hidden = !missed.length;
    $('#lost-again').textContent = cur.mode === 'catch' ? 'Play again' : 'Try the course again';
    capy($('#lost-capy'), { sad: true });
    $('#lost').hidden = false; $('#lost-again').focus();
  }
  const qIndex = (si) => (si < cur.N ? si : cur.N + cur.stage);
  function onGame(e) {
    if (!cur) return;
    if (e.t === 'station') {
      if (e.i === cur.N && cur.plan.length > cur.N) {
        // the boss re-asks whatever was missed on the way here
        const again = cur.plan.slice(0, cur.N).filter((id, i) => cur.missed[i] > 0).filter((id, i, all) => all.indexOf(id) === i);
        again.slice(0, cur.plan.length - cur.N).forEach((id, k) => { cur.plan[cur.N + k] = id; });
        toast('Boss fight! The Crab King blocks the hot spring.');
      }
      setQuestion(qIndex(e.i)); SFX.fruit();
    }
    else if (e.t === 'bosshit') { const i = qIndex(e.i); cur.stage++; answerRight(i, !cur.missed[i], () => setQuestion(cur.N + cur.stage), true); }
    else if (e.t === 'correct') {
      const i = qIndex(e.i), boss = e.i >= cur.N;
      answerRight(i, !cur.missed[i], null, boss);
      if (boss) { earn(5); updateHud(); toast('The Crab King scuttles away. Run for the hot spring!'); }
    }
    else if (e.t === 'wrong') { const i = qIndex(e.i); answerWrong(i, () => setQuestion(i)); }
    else if (e.t === 'splash') { SFX.splash(); loseHeart(); if (cur.lost) setTimeout(() => { if (cur && cur.lost) { SFX.wrong(); showLost(); } }, 900); }
    else if (e.t === 'catch') {
      const i = cur.i, q = cur.qs[i];
      if (!q || cur.shown !== i) return;
      if (e.k === q.correct) {
        cur.game.popLantern(); cur.game.cheer(1.2);
        cur.shown = -1; cur.i++; $('#qcorner').classList.add('out');
        setTimeout(() => { if (cur && cur.shown === -1) cur.corner = false; }, 240);
        answerRight(i, !cur.missed[i], nextCatch);
      } else {
        cur.game.popLantern(e.k); cur.game.ouch(1);
        answerWrong(i, () => { const nq = D.ask(cur.plan[i]); cur.qs[i] = nq; cur.game.setLanterns(nq.options); $('#qc-text').textContent = nq.q; });
      }
    } else if (e.t === 'fruit') { earn(1); SFX.fruit(); updateHud(); }
    else if (e.t === 'goal') { SFX.goal(); setTimeout(finishCourse, 1600); }
    else if (SFX[e.t]) SFX[e.t]();
  }
  function openMiss(q, retry) {
    const f = D.FACT[q.fact];
    $('#miss-title').textContent = cur.mode === 'catch' ? 'Not that lantern' : 'Not that door';
    $('#miss-answer').innerHTML = 'The right answer was <b></b>.'; $('#miss-answer b').textContent = q.answer;
    $('#miss-fig').innerHTML = fig(f.id); $('#miss-rule').textContent = f.rule; $('#miss-tip').innerHTML = '<b>Remember:</b> ' + f.tip;
    capy($('#miss-capy'), { sad: true });
    const ok = $('#miss-ok'); ok.disabled = true;
    $('#miss').hidden = false;
    setTimeout(() => { ok.disabled = false; ok.focus(); }, 900);
    ok.onclick = () => { if (!cur) return; $('#miss').hidden = true; if (cur.lost) { showLost(); return; } retry(); cur.game.pause(false); };
  }

  /* Lucky basket: after a first-try right answer, pick one of three surprises. */
  const BASKET = '<svg viewBox="0 0 64 56" aria-hidden="true"><path d="M14 24C14 6 50 6 50 24" fill="none" stroke="#3E2A1C" stroke-width="4" stroke-linecap="round"/><path d="M6 24h52l-6 26H12z" fill="#DFA86C" stroke="#3E2A1C" stroke-width="3.5" stroke-linejoin="round"/><path d="M10 34h44M13 43h38M22 25l3 24M32 25v24M42 25l-3 24" stroke="#3E2A1C" stroke-width="2" opacity=".45"/><circle cx="32" cy="20" r="8" fill="#FFC93C" stroke="#3E2A1C" stroke-width="3"/></svg>';
  const PRIZES = [
    { w: 3, text: '3 yuzu', run: () => earn(3) }, { w: 3, text: '5 yuzu', run: () => earn(5) }, { w: 2, text: '8 yuzu', run: () => earn(8) },
    { w: 1, text: 'Jackpot! 15 yuzu', run: () => earn(15) },
    { w: 2, text: 'Yuzu rain', note: 'Catch the falling yuzu before they roll away.', run: () => cur.game.rain(7) },
    { w: 2, text: 'Double yuzu', note: 'Your next 2 right answers pay double.', run: () => { cur.double = 2; } },
    { w: 2, text: 'Super jump', note: 'Capy jumps higher for 20 seconds.', run: () => cur.game.boost(20) },
    { w: 3, text: 'A heart back', note: 'One heart is full again.', ok: () => cur.lives < HEARTS, run: () => { cur.lives++; } },
    { w: 2, text: 'A friend joins your line', note: 'A new friend joins the back of your line for the rest of this run.', ok: () => freeFriends().length > 0, run: () => { const f = D.shuffle(freeFriends())[0]; cur.friends.push(f.name); cur.game.follow(O.SKINS[f.id]); } }
  ];
  const freeFriends = () => CHARS.filter((c) => c.id !== runner().id && !cur.friends.includes(c.name));
  function openLucky(then) {
    if (!cur || !cur.game) return;
    cur.game.pause(true);
    const pool = PRIZES.filter((p) => !p.ok || p.ok()), picks = [];
    while (picks.length < 3) {
      let r = Math.random() * pool.reduce((a, p) => a + p.w, 0), k = 0;
      while (r > pool[k].w) { r -= pool[k].w; k++; }
      picks.push(pool.splice(k, 1)[0]);
    }
    const box = $('#baskets'); box.innerHTML = '';
    $('#lucky-note').textContent = 'Each basket hides a different surprise.';
    let chosen = false, queued = -1;
    const close = () => {
      $('#lucky').hidden = true; window.removeEventListener('keydown', onKey, true);
      if (cur && cur.game) { cur.game.pause(false); if (then) then(); }
    };
    const choose = (k) => {
      if (chosen || !cur || box.children[k].disabled) return;
      chosen = true; picks[k].run(); SFX.goal(); save(); updateHud();
      Array.from(box.children).forEach((b, j) => { b.disabled = true; b.classList.add(j === k ? 'picked' : 'other'); b.querySelector('span').textContent = picks[j].text; const kb = b.querySelector('kbd'); if (kb) kb.remove(); });
      $('#lucky-note').textContent = picks[k].note || 'Added to your yuzu.';
      setTimeout(close, 1500);
    };
    // Number keys pick a basket: top-row digits or the number pad (with or without Num Lock).
    // A press that arrives while the baskets are still appearing is kept and used as soon as they are ready.
    const onKey = (e) => {
      const m = /^(?:Digit|Numpad)([123])$/.exec(e.code || '');
      const d = m ? Number(m[1]) : (e.key === '1' || e.key === '2' || e.key === '3') ? Number(e.key) : 0;
      if (!d) return;
      e.preventDefault(); e.stopPropagation();
      if (chosen) return;
      if (box.children[d - 1].disabled) queued = d - 1; else choose(d - 1);
    };
    picks.forEach((p, k) => {
      const b = el('button', 'basket', BASKET + '<span>Basket ' + (k + 1) + '</span>' + (touch ? '' : '<kbd>Click, or press ' + (k + 1) + '</kbd>'));
      b.type = 'button'; b.disabled = true; b.addEventListener('click', () => choose(k)); box.appendChild(b);
    });
    window.addEventListener('keydown', onKey, true);
    $('#lucky').hidden = false;
    $('#lucky .dialog').focus();
    setTimeout(() => { if (chosen) return; Array.from(box.children).forEach((b) => { b.disabled = false; }); if (queued >= 0) choose(queued); }, 300);
  }

  function showDone(title, st, chips, n) {
    $('#done-title').textContent = title;
    $('#done-stars').innerHTML = stars(st);
    $('#done-earn').innerHTML = chips.join('');
    $('#done-tally').innerHTML = cur.plan.map((id, i) => ({ id, m: cur.missed[i] })).sort((x, y) => (y.m > 0) - (x.m > 0))
      .map((r) => `<li class="${r.m ? 'miss' : 'ok'}">${D.FACT[r.id].title}<span>${r.m ? 'Missed, review it' : 'First try'}</span></li>`).join('');
    $('#done-again').textContent = cur.mode === 'catch' ? 'Play again' : 'Run it again';
    capy($('#done-capy'), { happy: true });
    cur.game.pause(true);
    $('#done').hidden = false; $('#done-map').focus();
  }
  function newFriendChips() { palNews = []; return CHARS.filter((c) => charOpen(c) && !cur.had.includes(c.id)).map((c) => `<span class="chip new">New friend: ${c.name}</span>`); }
  const starsFor = (misses) => (misses === 0 ? 3 : misses <= 2 ? 2 : 1);
  function finishCourse() {
    if (!cur || screen !== 'play' || cur.mode !== 'course') return;
    const z = D.ZONES[cur.zi], n = cur.plan.length, misses = cur.missed.filter((m) => m > 0).length, st = starsFor(misses);
    earn(5 + (st === 3 ? 5 : 0));
    const first = !state.clears[z.id], nextWasOpen = cur.zi + 1 < D.ZONES.length && unlocked(cur.zi + 1);
    state.stars[z.id] = Math.max(state.stars[z.id] || 0, st); state.clears[z.id] = (state.clears[z.id] || 0) + 1;
    rollDay(); state.day.courses++; save(); checkQuest();
    const nextZone = D.ZONES[cur.zi + 1];
    showDone(z.name + ' clear!', st, [`<span class="chip">${ICON.yuzu}${cur.earned} yuzu earned</span>`, `<span class="chip">${n - misses} of ${n} answers first try</span>`, '<span class="chip">Crab King beaten</span>']
      .concat(first && nextZone && !nextWasOpen && unlocked(cur.zi + 1) ? [`<span class="chip">${nextZone.name} is open</span>`] : [])
      .concat(newFriendChips()));
  }
  function finishCatch() {
    if (!cur || screen !== 'play' || cur.mode !== 'catch') return;
    const n = cur.plan.length, misses = cur.missed.filter((m) => m > 0).length, st = starsFor(misses);
    earn(5 + (st === 3 ? 5 : 0));
    rollDay(); state.day.review = 1; save(); checkQuest();
    showDone('Lantern Catch clear!', st, [`<span class="chip">${ICON.yuzu}${cur.earned} yuzu earned</span>`, `<span class="chip">${n - misses} of ${n} lanterns first try</span>`].concat(newFriendChips()));
  }
  $('#done-map').addEventListener('click', () => show('home'));
  function playAgain() {
    const mode = cur ? cur.mode : 'course', zi = cur ? cur.zi : pendingZone;
    show('scroll');
    if (mode === 'catch') startCatch(); else startCourse(zi);
  }
  $('#done-again').addEventListener('click', playAgain);
  $('#lost-map').addEventListener('click', () => show('home'));
  $('#lost-again').addEventListener('click', playAgain);
  $('#quit').addEventListener('click', () => show('home'));

  document.querySelectorAll('#pad button').forEach((b) => {
    const k = b.dataset.k;
    const down = (e) => { e.preventDefault(); if (cur && cur.game) cur.game.set(k, true); b.classList.add('on'); try { b.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ } };
    const up = () => { if (cur && cur.game) cur.game.set(k, false); b.classList.remove('on'); };
    b.addEventListener('pointerdown', down); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('lostpointercapture', up);
    b.addEventListener('contextmenu', (e) => e.preventDefault());
  });

  /* ---------- account dialog ---------- */
  let acctMode = 'in';
  function renderAcct() {
    const b = $('#acct'); b.hidden = !API;
    b.textContent = session ? session.nickname : 'Sign in';
    b.title = session ? 'Signed in as ' + session.email : 'Sign in to save progress on any device';
    $('#btn-feedback').hidden = !API; $('#btn-inbox').hidden = !(API && session && session.owner);
  }
  function setAcctMode(m) {
    acctMode = m;
    $('#tab-in').classList.toggle('on', m === 'in'); $('#tab-up').classList.toggle('on', m === 'up');
    $('#lab-nick').hidden = m === 'in';
    $('#acct-go').textContent = m === 'in' ? 'Sign in' : 'Create account';
    $('#acct-pass').autocomplete = m === 'in' ? 'current-password' : 'new-password';
    $('#acct-err').textContent = '';
  }
  function openAccount() {
    $('#acct-title').textContent = session ? 'Your account' : 'Save your progress';
    $('#acct-out').hidden = !!session; $('#acct-in').hidden = !session;
    if (session) $('#acct-who').textContent = 'Signed in as ' + session.nickname + ' (' + session.email + ')';
    else setAcctMode(acctMode);
    $('#acct-pass').value = ''; $('#acct-delpass').value = ''; $('#acct-delerr').textContent = '';
    $('#account').hidden = false;
    (session ? $('#acct-signout') : $('#acct-email')).focus();
  }
  const closeAccount = () => { $('#account').hidden = true; };
  $('#acct').addEventListener('click', openAccount);
  $('#acct-close').addEventListener('click', closeAccount);
  $('#tab-in').addEventListener('click', () => setAcctMode('in'));
  $('#tab-up').addEventListener('click', () => setAcctMode('up'));
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('#account').hidden) closeAccount(); });
  $('#acct-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = $('#acct-email').value.trim(), password = $('#acct-pass').value, nickname = $('#acct-nick').value.trim(), err = $('#acct-err'), go = $('#acct-go');
    if (acctMode === 'up' && !nickname) { err.textContent = 'Pick a nickname.'; $('#acct-nick').focus(); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { err.textContent = 'Enter a full email address, like name@example.com.'; $('#acct-email').focus(); return; }
    if (password.length < 8) { err.textContent = 'Use a password of 8 or more characters.'; $('#acct-pass').focus(); return; }
    err.textContent = ''; go.disabled = true; go.textContent = acctMode === 'in' ? 'Signing in…' : 'Creating account…';
    try {
      const data = await api(acctMode === 'in' ? '/api/login' : '/api/register', 'POST', { email, password, nickname });
      adopt(data); $('#acct-pass').value = ''; acctMode = 'in'; closeAccount(); renderHome();
      toast('Signed in as ' + session.nickname + '. Progress now saves to this account.');
    } catch (x) { err.textContent = x.message; }
    go.disabled = false; go.textContent = acctMode === 'in' ? 'Sign in' : 'Create account';
  });
  $('#acct-signout').addEventListener('click', async () => {
    const b = $('#acct-signout'); b.disabled = true;
    cloudDirty = true; await cloudPush();
    if (session) { try { await api('/api/logout', 'POST'); } catch (e) { /* signing out locally anyway */ } }
    dropSession(); wipeLocal(); b.disabled = false; closeAccount(); renderHome();
    toast('Signed out. This browser is ready for the next player.');
  });
  $('#acct-delete').addEventListener('click', async () => {
    const err = $('#acct-delerr'), password = $('#acct-delpass').value;
    if (!password) { err.textContent = 'Type the password to delete the account.'; return; }
    try { await api('/api/account', 'DELETE', { password }); }
    catch (x) { err.textContent = x.message; return; }
    dropSession(); wipeLocal(); closeAccount(); renderHome(); toast('Account deleted.');
  });
  if (session) cloudPull();

  /* ---------- feedback: players send it, the owner reviews it ---------- */
  const MOODS = [[3, 'Love it', { happy: true }], [2, 'It is OK', {}], [1, 'Not fun', { sad: true }]];
  const TOPICS = [['idea', 'I have an idea'], ['problem', 'Something is broken'], ['too-hard', 'Too hard'], ['too-easy', 'Too easy'], ['other', 'Something else']];
  const TOPIC = {}; TOPICS.forEach((t) => { TOPIC[t[0]] = t[1]; });
  let fbMood = 0, fbTopic = 'idea', lastPlace = '';
  function face(mood, size) {
    const cv = el('canvas'); cv.width = size * 2; cv.height = Math.round(size * 1.74);
    const c = cv.getContext('2d');
    O.drawCapy(c, cv.width * 0.5, cv.height * 0.96, cv.height / 126, Object.assign({ hat: 'yuzu', skin: O.SKINS.capy }, (MOODS.find((m) => m[0] === mood) || MOODS[1])[2]));
    return cv;
  }
  function openFeedback() {
    $('#fb-guest').hidden = !!session; $('#fb-form').hidden = !session;
    fbMood = 0; fbTopic = 'idea'; $('#fb-msg').value = ''; $('#fb-err').textContent = '';
    const moods = $('#fb-moods'); moods.innerHTML = '';
    MOODS.forEach((m) => {
      const b = el('button', 'mood'); b.type = 'button'; b.setAttribute('aria-pressed', 'false');
      b.appendChild(face(m[0], 78)); b.appendChild(el('span', '', m[1]));
      b.addEventListener('click', () => { fbMood = m[0]; moods.querySelectorAll('.mood').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); $('#fb-err').textContent = ''; });
      moods.appendChild(b);
    });
    const topics = $('#fb-topics'); topics.innerHTML = '';
    TOPICS.forEach((t) => {
      const b = el('button', 'topic' + (t[0] === fbTopic ? ' on' : '')); b.type = 'button'; b.textContent = t[1];
      b.addEventListener('click', () => { fbTopic = t[0]; topics.querySelectorAll('.topic').forEach((x) => x.classList.toggle('on', x === b)); });
      topics.appendChild(b);
    });
    $('#fb').hidden = false;
  }
  $('#btn-feedback').addEventListener('click', openFeedback);
  $('#fb-close').addEventListener('click', () => { $('#fb').hidden = true; });
  $('#fb-signin').addEventListener('click', () => { $('#fb').hidden = true; openAccount(); });
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('#fb').hidden) $('#fb').hidden = true; });
  $('#fb-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const err = $('#fb-err'), go = $('#fb-send');
    if (!fbMood) { err.textContent = 'Pick a face first.'; return; }
    go.disabled = true; go.textContent = 'Sending…';
    try {
      await api('/api/feedback', 'POST', { mood: fbMood, topic: fbTopic, message: $('#fb-msg').value, place: lastPlace });
      $('#fb').hidden = true; toast('Thank you! Your feedback was sent.');
    } catch (x) { if (x.status === 401) { dropSession(); $('#fb').hidden = true; openAccount(); } else err.textContent = x.message; }
    go.disabled = false; go.textContent = 'Send feedback';
  });

  let notes = [], noteFilter = 'todo';
  $('#btn-inbox').addEventListener('click', () => show('inbox'));
  document.querySelectorAll('#inbox-tabs .tab').forEach((t) => t.addEventListener('click', () => {
    noteFilter = t.dataset.f;
    document.querySelectorAll('#inbox-tabs .tab').forEach((x) => x.classList.toggle('on', x === t));
    renderInbox();
  }));
  async function loadInbox() {
    $('#inbox-list').innerHTML = ''; $('#inbox-list').appendChild(el('p', 'sticker empty', 'Loading feedback…'));
    $('#inbox-summary').innerHTML = ''; $('#inbox-chip').textContent = '';
    try { notes = (await api('/api/feedback')).items || []; renderInbox(); }
    catch (x) { $('#inbox-list').innerHTML = ''; $('#inbox-list').appendChild(el('p', 'sticker empty', x.status === 403 || x.status === 401 ? 'Only the game owner can open the feedback inbox.' : x.message)); }
  }
  function renderInbox() {
    const todo = notes.filter((n) => !n.done).length, count = (m) => notes.filter((n) => n.mood === m).length;
    $('#inbox-chip').textContent = todo + ' to do';
    $('#inbox-summary').innerHTML = [[notes.length, 'notes altogether'], [count(3), 'love it'], [count(2), 'it is OK'], [count(1), 'not fun'], [notes.filter((n) => n.topic === 'problem').length, 'something broken']]
      .map((x) => `<div><b>${x[0]}</b><span>${x[1]}</span></div>`).join('');
    const list = $('#inbox-list'); list.innerHTML = '';
    const shown = notes.filter((n) => noteFilter === 'all' || (noteFilter === 'done') === !!n.done);
    if (!shown.length) { list.appendChild(el('p', 'sticker empty', noteFilter === 'todo' ? 'Nothing waiting. Ask your friends to press Send feedback.' : noteFilter === 'done' ? 'No notes marked done yet.' : 'No feedback yet.')); return; }
    shown.forEach((n) => {
      const card = el('article', 'sticker note' + (n.done ? ' done' : ''));
      card.appendChild(face(n.mood, 78));
      const who = el('div', 'who'), name = el('b'), feel = el('span', 'tag feel'), tag = el('span', 'tag'), when = el('time');
      name.textContent = n.nickname; tag.textContent = TOPIC[n.topic] || TOPIC.other; feel.textContent = (MOODS.find((m) => m[0] === n.mood) || MOODS[1])[1];
      when.textContent = new Date(n.at * 1000).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) + (n.place ? ', after ' + n.place : '');
      who.appendChild(name); who.appendChild(feel); who.appendChild(tag); who.appendChild(when); card.appendChild(who);
      const msg = el('p', 'msg' + (n.message ? '' : ' none')); msg.textContent = n.message || 'No message, just the face.'; card.appendChild(msg);
      const acts = el('div', 'acts'), tick = el('button', 'btn' + (n.done ? ' alt' : '')), del = el('button', 'btn alt');
      tick.type = 'button'; tick.textContent = n.done ? 'Move back to to do' : 'Mark done';
      tick.addEventListener('click', async () => { tick.disabled = true; try { await api('/api/feedback/done', 'POST', { id: n.id, done: !n.done }); n.done = n.done ? 0 : 1; } catch (x) { toast(x.message); } renderInbox(); });
      del.type = 'button'; del.textContent = 'Delete';
      let armed = 0;
      del.addEventListener('click', async () => {
        if (Date.now() - armed > 4000) { armed = Date.now(); del.textContent = 'Press again to delete'; setTimeout(() => { if (del.isConnected) del.textContent = 'Delete'; }, 4000); return; }
        del.disabled = true;
        try { await api('/api/feedback', 'DELETE', { id: n.id }); notes = notes.filter((x) => x !== n); } catch (x) { toast(x.message); }
        renderInbox();
      });
      acts.appendChild(tick); acts.appendChild(del); card.appendChild(acts);
      list.appendChild(card);
    });
  }

  /* ---------- 10-minute timer: an optional countdown the player starts from the map ---------- */
  const TIMER_SECS = 600;
  let timer = null;
  const answersNow = () => Object.keys(state.facts).reduce((t, k) => { t.ok += state.facts[k].ok; t.no += state.facts[k].no; return t; }, { ok: 0, no: 0 });
  const clock = (s) => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  const dialogOpen = () => ['#miss', '#lucky', '#done', '#lost', '#account', '#fb', '#timeup'].some((s) => !$(s).hidden);
  function renderTimer() {
    $('#btn-timer').textContent = timer ? 'Stop timer (' + clock(timer.left) + ' left)' : 'Start 10-minute timer';
    const chip = $('#hud-timer'); chip.hidden = !timer;
    if (timer) { chip.textContent = clock(timer.left); chip.classList.toggle('low', timer.left <= 60); }
  }
  function startTimer() {
    wake();
    const n = answersNow();
    timer = { left: TIMER_SECS, earned0: state.earned, ok0: n.ok, no0: n.no };
    renderTimer(); toast('10 minutes on the clock. How many can you get right?');
  }
  function timeUp() {
    const n = answersNow(), t = timer;
    timer = null; renderTimer();
    if (cur && cur.game) cur.game.pause(true);
    SFX.goal();
    $('#timeup-stats').innerHTML = `<span class="chip">${ICON.yuzu}${state.earned - t.earned0} yuzu earned</span><span class="chip">${n.ok - t.ok0} right first try</span><span class="chip">${n.no - t.no0} to review</span>`;
    capy($('#timeup-capy'), { happy: true });
    $('#timeup').hidden = false; $('#timeup-keep').focus();
  }
  function closeTimeUp(again) {
    $('#timeup').hidden = true;
    if (cur && cur.game && !dialogOpen()) cur.game.pause(false);
    if (again) startTimer();
  }
  $('#btn-timer').addEventListener('click', () => { if (timer) { timer = null; renderTimer(); toast('Timer stopped.'); } else startTimer(); });
  $('#timeup-keep').addEventListener('click', () => closeTimeUp(false));
  $('#timeup-again').addEventListener('click', () => closeTimeUp(true));
  setInterval(() => {
    if (!timer || document.visibilityState !== 'visible') return;
    if (!$('#miss').hidden) return; // reading a rule does not use up the clock
    if (timer.left > 0) { timer.left--; renderTimer(); }
    if (timer.left <= 0 && !dialogOpen()) timeUp();
  }, 1000);

  /* ---------- play-time clock (counts only while someone is playing) ---------- */
  let lastInput = Date.now(), told = false;
  ['pointerdown', 'keydown'].forEach((n) => window.addEventListener(n, () => { lastInput = Date.now(); }, true));
  setInterval(() => {
    if (document.visibilityState !== 'visible' || Date.now() - lastInput > 60000) return;
    rollDay(); state.day.secs++;
    if (state.day.secs % 15 === 0) { save(); if (screen === 'home') renderHome(); }
    if (state.day.secs >= QUEST.secs && !told) { told = true; save(); checkQuest(); if (!questDone()) toast('25 minutes played today. Finish the quest list to keep your streak.'); if (screen === 'home') renderHome(); }
  }, 1000);

  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (screen === 'home') renderHome(); });
  renderHome();
  window.__capy = { get timer() { return timer; }, get music() { return { on: mus.on, step: mus.step, gain: mus.gain, ctx: ac, audio }; }, get state() { return state; }, set state(s) { state = clean(s); }, get cur() { return cur; }, startCourse, startCatch, openScroll, show, finishCourse, finishCatch, save, renderHome };
})();
