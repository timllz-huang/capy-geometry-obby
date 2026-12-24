'use strict';
/* Capy's Geometry Obby: the obstacle-course engine.
   Logic (build, step, bot) is plain data + pure functions so it can be tested without a browser.
   Rendering and input live in create(). */
(function (G) {
  const H = 540, BASE = 410, WATER = 472, DT = 1 / 120;
  const PH = { g: 1900, jump: 660, run: 250, acc: 2400, bounce: 980, maxFall: 1100 };
  const PW = 48, FOOT = 18;
  const ST = { W: 716, FLAG: 40, DOOR0: 130, GAP: 132, GATE: 612, GATE_W: 24 };
  const INK = '#3E2A1C';
  const FOLLOW_GAP = 13; // frames between one follower and the next
  const DISPLAY = '"Mochiy Pop One","Baloo 2","Arial Rounded MT Bold","Trebuchet MS",sans-serif';
  const BODY = '"Fredoka","Nunito","Trebuchet MS",sans-serif';

  const SETS = [
    ['pads', 'stairs'],
    ['pads', 'stairs', 'raft'],
    ['stairs', 'raft', 'tiny', 'lift'],
    ['raft', 'crumble', 'lift', 'pads'],
    ['crumble', 'bounce', 'lift', 'tiny'],
    ['raft', 'crumble', 'bounce', 'lift', 'tiny', 'stairs']
  ];

  function rng(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- level building ---------- */
  function segment(t, x0, g, plats, fruit) {
    const add = (o) => { plats.push(Object.assign({ dx: 0, dy: 0, h: 16, st: 0, t: 0 }, o)); };
    let x = x0;
    if (t === 'pads' || t === 'stairs' || t === 'crumble') {
      const w = t === 'pads' ? 88 : t === 'stairs' ? 110 : 92;
      for (let k = 0; k < 3; k++) {
        x += g;
        const y = t === 'pads' ? WATER - 14 : t === 'stairs' ? BASE - (k === 1 ? 110 : 55) : BASE - 8;
        add({ kind: t === 'pads' ? 'pad' : t === 'stairs' ? 'plank' : 'crumble', x, y, w });
        if (k === 1) fruit.push({ x: x + w / 2, y: y - 62, got: false });
        x += w;
      }
      return x + g;
    }
    if (t === 'raft') {
      const span = 330;
      add({ kind: 'move', axis: 'x', x: x0 + 50, y: BASE, w: 120, a: x0 + 50, b: x0 + span - 170, speed: 85, dir: 1 });
      fruit.push({ x: x0 + span / 2, y: BASE - 70, got: false });
      return x0 + span;
    }
    if (t === 'lift') {
      add({ kind: 'move', axis: 'y', x: x0 + g, y: BASE, w: 110, a: BASE - 120, b: BASE, speed: 75, dir: -1 });
      add({ kind: 'plank', x: x0 + 2 * g + 110, y: BASE - 130, w: 150 });
      fruit.push({ x: x0 + 2 * g + 185, y: BASE - 192, got: false });
      return x0 + 3 * g + 260;
    }
    if (t === 'bounce') {
      const ix = x0 + g;
      plats.push({ kind: 'ground', x: ix, y: BASE, w: 120, h: 200, dx: 0, dy: 0, shroom: ix + 60 });
      add({ kind: 'plank', x: ix + 184, y: BASE - 200, w: 140 });
      fruit.push({ x: ix + 254, y: BASE - 262, got: false });
      const p2 = ix + 324 + g;
      add({ kind: 'plank', x: p2, y: BASE - 105, w: 110 });
      return p2 + 110 + g;
    }
    // tiny
    const gg = g - 8;
    for (let k = 0; k < 4; k++) {
      x += gg;
      const y = BASE - (k % 2 ? 58 : 24);
      add({ kind: 'plank', x, y, w: 66 });
      if (k === 2) fruit.push({ x: x + 33, y: y - 62, got: false });
      x += 66;
    }
    return x + gg;
  }

  function build(zone, nStations, seed) {
    const r = rng(seed || 1);
    const plats = [], stations = [], fruit = [];
    const g = Math.min(112, 74 + zone * 7);
    plats.push({ kind: 'ground', x: -400, y: BASE, w: 740, h: 200, dx: 0, dy: 0 });
    let x = 340, last = '';
    const set = SETS[zone];
    for (let i = 0; i < nStations; i++) {
      let t = (zone === 0 && i === 0) ? 'pads' : set[Math.floor(r() * set.length)];
      if (t === last && set.length > 1) t = set[(set.indexOf(t) + 1) % set.length];
      last = t;
      x = segment(t, x, g, plats, fruit);
      plats.push({ kind: 'ground', x, y: BASE, w: ST.W, h: 200, dx: 0, dy: 0, station: i });
      stations.push({ i, x, gi: plats.length - 1, reached: false, solved: false, locked: true, tries: 0, correct: -1, picked: -1, labels: null, open: 0, shake: 0 });
      x += ST.W;
    }
    x = segment(set[0], x, g, plats, fruit);
    plats.push({ kind: 'ground', x, y: BASE, w: 1400, h: 200, dx: 0, dy: 0, goal: true });
    return {
      zone, plats, stations, fruit, goal: { x: x + 280 }, width: x + 620, t: 0, cur: -1, near: -1, done: false, falls: 0, fruitGot: 0, sim: false,
      p: { x: 120, y: BASE, vx: 0, vy: 0, ground: true, on: 0, face: 1, coyote: 0, buffer: 0, jumping: false, dead: 0, boost: 0 },
      cp: { x: 120, y: BASE, on: 0 }
    };
  }

  /* Lantern Catch arena: one screen, a pier, three planks on two levels, six lantern spots in five columns. */
  const arenaCol = (W, i) => W * 0.52 + (i - 2) * Math.min(W * 0.18, 190);
  function arenaPlanks(W) {
    const mk = (cx, y, w) => ({ kind: 'plank', x: cx - w / 2, y, w, h: 16, dx: 0, dy: 0, st: 0, t: 0 });
    return [mk(arenaCol(W, 1), BASE - 95, 120), mk(arenaCol(W, 3), BASE - 95, 120), mk(arenaCol(W, 2), BASE - 190, 120)];
  }
  const arenaSlots = (W) => [[arenaCol(W, 0), BASE - 124], [arenaCol(W, 1), BASE - 177], [arenaCol(W, 2), BASE - 122], [arenaCol(W, 2), BASE - 272], [arenaCol(W, 3), BASE - 177], [arenaCol(W, 4), BASE - 124]];
  function buildArena(W, zone) {
    return {
      zone, arena: true, plats: [{ kind: 'ground', x: -400, y: BASE, w: W + 800, h: 200, dx: 0, dy: 0 }].concat(arenaPlanks(W)),
      stations: [], fruit: [], goal: { x: 1e9 }, width: W, minX: 30, maxX: W - 30, t: 0, cur: -1, near: -1, done: false, falls: 0, fruitGot: 0, sim: false,
      p: { x: 56, y: BASE, vx: 0, vy: 0, ground: true, on: 0, face: 1, coyote: 0, buffer: 0, jumping: false, dead: 0, boost: 0 },
      cp: { x: 56, y: BASE, on: 0 }
    };
  }

  function clone(L) {
    return Object.assign({}, L, {
      plats: L.plats.map((q) => Object.assign({}, q)),
      stations: L.stations.map((s) => Object.assign({}, s)),
      p: Object.assign({}, L.p), cp: Object.assign({}, L.cp)
    });
  }

  /* ---------- one physics step ---------- */
  function step(L, inp, dt, ev) {
    const p = L.p;
    L.t += dt;
    for (const q of L.plats) {
      q.dx = 0; q.dy = 0;
      if (q.kind === 'move') {
        const d = q.speed * q.dir * dt;
        if (q.axis === 'x') {
          let n = q.x + d;
          if (n > q.b) { n = q.b; q.dir = -1; } else if (n < q.a) { n = q.a; q.dir = 1; }
          q.dx = n - q.x; q.x = n;
        } else {
          let n = q.y + d;
          if (n > q.b) { n = q.b; q.dir = -1; } else if (n < q.a) { n = q.a; q.dir = 1; }
          q.dy = n - q.y; q.y = n;
        }
      } else if (q.kind === 'crumble' && q.st > 0) {
        q.t -= dt;
        if (q.t <= 0) { if (q.st === 1) { q.st = 2; q.t = 2.2; if (ev) ev.push({ t: 'crumble', x: q.x + q.w / 2, y: q.y }); } else { q.st = 0; q.t = 0; } }
      }
    }
    for (const s of L.stations) {
      if (s.solved && s.open < 1) s.open = Math.min(1, s.open + dt * 2.5);
      if (s.shake > 0) s.shake = Math.max(0, s.shake - dt);
    }
    if (L.done) { p.x += (L.goal.x + 56 - p.x) * Math.min(1, dt * 5); return; }
    if (p.dead > 0) {
      p.dead -= dt;
      if (p.dead <= 0) { p.x = L.cp.x; p.y = L.cp.y; p.vx = 0; p.vy = 0; p.ground = true; p.on = L.cp.on; p.face = 1; p.dead = 0; if (ev) ev.push({ t: 'respawn' }); }
      return;
    }
    if (p.ground && p.on >= 0) { const q = L.plats[p.on]; p.x += q.dx; p.y += q.dy; }
    if (p.boost > 0) p.boost = Math.max(0, p.boost - dt);

    const want = (inp.right ? 1 : 0) - (inp.left ? 1 : 0);
    const target = want * PH.run, a = PH.acc * dt * (p.ground ? 1 : 0.8);
    if (p.vx < target) p.vx = Math.min(target, p.vx + a); else if (p.vx > target) p.vx = Math.max(target, p.vx - a);
    if (want) p.face = want;

    p.buffer = inp.jumpEdge ? 0.12 : Math.max(0, p.buffer - dt);
    p.coyote = p.ground ? 0.1 : Math.max(0, p.coyote - dt);
    if (p.buffer > 0 && p.coyote > 0) {
      p.vy = -PH.jump * (p.boost > 0 ? 1.2 : 1); p.ground = false; p.on = -1; p.buffer = 0; p.coyote = 0; p.jumping = true;
      if (ev) ev.push({ t: 'jump' });
    }
    if (p.jumping && !inp.jump && p.vy < -240) p.vy = -240;
    if (p.vy >= 0) p.jumping = false;
    if (p.ground) p.vy = 60; else p.vy = Math.min(PH.maxFall, p.vy + PH.g * dt);

    // horizontal move, blocked by the sides of banks and by closed gates
    let nx = p.x + p.vx * dt;
    const half = PW / 2;
    for (const q of L.plats) {
      if (q.kind !== 'ground') continue;
      if (p.y > q.y + 12 && nx + half > q.x && nx - half < q.x + q.w) {
        nx = (p.x < q.x + q.w / 2) ? q.x - half : q.x + q.w + half;
        p.vx = 0;
      }
    }
    for (const s of L.stations) {
      if (s.solved) continue;
      const gx = s.x + ST.GATE;
      if (nx + half > gx && p.x < gx + ST.GATE_W && p.y > BASE - 320) { nx = gx - half; if (p.vx > 0) p.vx = 0; }
    }
    if (nx < -340) { nx = -340; p.vx = 0; }
    if (L.arena) { if (nx < L.minX) { nx = L.minX; p.vx = 0; } else if (nx > L.maxX) { nx = L.maxX; p.vx = 0; } }
    p.x = nx;

    // vertical move and landing
    const prevY = p.y, ny = p.y + p.vy * dt;
    let land = -1;
    if (p.vy >= 0) {
      for (let i = 0; i < L.plats.length; i++) {
        const q = L.plats[i];
        if (q.kind === 'crumble' && q.st === 2) continue;
        const slack = q.kind === 'ground' ? 12 : 1.5 + Math.abs(q.dy);
        if (p.x + FOOT > q.x && p.x - FOOT < q.x + q.w && prevY <= q.y + slack && ny >= q.y) {
          if (land < 0 || q.y < L.plats[land].y) land = i;
        }
      }
    }
    if (land >= 0) {
      const q = L.plats[land];
      if (!p.ground && ev) ev.push({ t: 'land' });
      p.y = q.y; p.vy = 0; p.ground = true; p.on = land;
      if (q.kind === 'crumble' && q.st === 0) { q.st = 1; q.t = 0.5; }
      if (q.shroom != null && Math.abs(p.x - q.shroom) < 28) {
        p.vy = -PH.bounce; p.ground = false; p.on = -1; p.jumping = false; p.coyote = 0;
        if (ev) ev.push({ t: 'boing', x: q.shroom, y: q.y });
      }
    } else { p.y = ny; p.ground = false; p.on = -1; }

    if (p.y > WATER + 26) {
      p.dead = 0.75; L.falls++;
      if (ev) ev.push({ t: 'splash', x: p.x, y: WATER });
      return;
    }
    if (L.sim) return;

    for (const f of L.fruit) {
      if (!f.got && Math.abs(f.x - p.x) < 30 && Math.abs(f.y - (p.y - 24)) < 34) { f.got = true; L.fruitGot++; if (ev) ev.push({ t: 'fruit', x: f.x, y: f.y }); }
    }

    L.cur = -1; L.near = -1;
    for (const s of L.stations) {
      if (p.x >= s.x && p.x <= s.x + ST.W && p.y <= BASE + 4) {
        L.cur = s.i;
        if (!s.reached && p.ground && p.x > s.x + 16) {
          s.reached = true; L.cp = { x: s.x + ST.FLAG + 34, y: BASE, on: s.gi };
          if (ev) ev.push({ t: 'station', i: s.i });
        }
        if (s.reached && !s.solved && !s.locked && p.ground) {
          for (let k = 0; k < 4; k++) if (Math.abs(p.x - (s.x + ST.DOOR0 + k * ST.GAP)) < 40) L.near = k;
          if (inp.pickEdge && L.near >= 0) {
            s.picked = L.near;
            if (L.near === s.correct) {
              s.solved = true;
              if (ev) ev.push({ t: 'correct', i: s.i, door: L.near, first: s.tries === 0 });
            } else {
              s.tries++; s.locked = true; s.shake = 0.5;
              p.x = L.cp.x; p.vx = 0; p.face = 1;
              if (ev) ev.push({ t: 'wrong', i: s.i, door: s.picked });
            }
            L.near = -1;
          }
        }
        break;
      }
    }
    if (p.ground && p.x > L.goal.x - 10 && L.stations.every((s) => s.solved)) {
      L.done = true; p.vx = 0;
      if (ev) ev.push({ t: 'goal' });
    }
  }

  /* ---------- test bot: plays a course by simulating ahead ---------- */
  const PLANS = [
    { jump: true, hold: 9, right: 9 }, { jump: true, hold: 9, right: 0.45 }, { jump: true, hold: 9, right: 0.3 },
    { jump: true, hold: 9, right: 0.18 }, { jump: true, hold: 0.05, right: 9 }, { jump: true, hold: 0.05, right: 0.15 },
    { jump: false, hold: 0, right: 9 }
  ];
  function simPlan(L, plan, air) {
    const S = clone(L); S.sim = true;
    const p = S.p, startOn = L.p.on, startX = L.p.x;
    const inp = { left: false, right: false, jump: false, jumpEdge: false, pickEdge: false };
    let t = 0, first = true, wasAir = air;
    while (t < 2.6) {
      inp.right = t < plan.right; inp.jump = plan.jump && t < plan.hold; inp.jumpEdge = first && plan.jump; first = false;
      step(S, inp, DT, null); t += DT;
      if (p.dead > 0) return false;
      if (!p.ground) wasAir = true;
      else if (wasAir) return air ? p.x > startX - 40 : (p.on !== startOn && p.x > startX + 24);
    }
    return false;
  }
  function simWalk(L) {
    const S = clone(L); S.sim = true;
    const inp = { left: false, right: true, jump: false, jumpEdge: false, pickEdge: false };
    for (let t = 0; t < 0.12; t += DT) step(S, inp, DT, null);
    return S.p.dead <= 0 && (S.p.ground || S.p.vy < 0);
  }
  function bot(L, mem) {
    const p = L.p, inp = { left: false, right: false, jump: false, jumpEdge: false, pickEdge: false };
    if (p.dead > 0 || L.done) { mem.plan = null; return inp; }
    const s = L.cur >= 0 ? L.stations[L.cur] : null;
    if (s && s.reached && !s.solved && p.ground) {
      mem.plan = null;
      if (s.locked) return inp;
      const dx = s.x + ST.DOOR0 + s.correct * ST.GAP - p.x;
      if (Math.abs(dx) < 16) { inp.pickEdge = true; return inp; }
      inp.right = dx > 0; inp.left = dx < 0; return inp;
    }
    if (mem.plan) {
      mem.t += DT;
      if (p.ground && mem.t > 0.08) mem.plan = null;
      else { inp.right = mem.t < mem.plan.right; inp.jump = mem.plan.jump && mem.t < mem.plan.hold; return inp; }
    }
    if (!p.ground) {
      for (const right of [9, 0.3, 0.15, 0]) {
        if (simPlan(L, { jump: false, hold: 0, right }, true)) { mem.plan = { jump: false, hold: 0, right }; mem.t = 0; inp.right = right > 0; return inp; }
      }
      inp.right = true; return inp;
    }
    mem.tick = (mem.tick || 0) + 1;
    if (mem.tick % 3 === 0) {
      for (const pl of PLANS) {
        if (simPlan(L, pl, false)) {
          if (pl.jump) { mem.plan = pl; mem.t = 0; inp.jump = true; inp.jumpEdge = true; }
          inp.right = pl.right > 0; return inp;
        }
      }
    }
    if (simWalk(L)) inp.right = true;
    return inp;
  }

  /* ---------- drawing ---------- */
  const THEMES = [
    { sky: ['#BDE8F0', '#FFF2D2'], sun: '#FFE08A', far: '#A9DCC0', near: '#79C79A', grass: '#86CF6E', dirt: '#C08A57', water: '#5EC6C8', deep: '#3AA6AE' },
    { sky: ['#8ED2E6', '#E4F8F2'], sun: '#FFFFFF', far: '#86BFCB', near: '#559FAB', grass: '#62BE8E', dirt: '#93867D', water: '#4DB6D8', deep: '#2F90BA' },
    { sky: ['#FFB3A6', '#FFE8B5'], sun: '#FFF3C4', far: '#EA9C9E', near: '#C97895', grass: '#A0CF6C', dirt: '#C48A56', water: '#70C8C2', deep: '#449E9E' },
    { sky: ['#B6A7E6', '#F8D7E6'], sun: '#FFF8DC', far: '#9A8CCD', near: '#7468AC', grass: '#7CC6A4', dirt: '#A07F67', water: '#93BBEC', deep: '#6C92D2' },
    { sky: ['#2C2652', '#51457F'], sun: '#8E86C9', far: '#3D356E', near: '#574D8F', grass: '#9A92D4', dirt: '#685E99', water: '#417FA8', deep: '#2C5E87' },
    { sky: ['#31416E', '#F4AFA6'], sun: '#FFE9C9', far: '#EDF2F9', near: '#BFCCE3', grass: '#F6F9FD', dirt: '#A2AEC5', water: '#5AB8C6', deep: '#3B92A5' }
  ];

  const SKINS = {
    capy: { body: '#C08A57', head: '#C99562', leg: '#9A6A40', nose: '#6B4428', blush: 'rgba(255,140,150,.6)' },
    mochi: { body: '#FBEFD9', head: '#FFF6E6', leg: '#E3CBA8', nose: '#B58B67', blush: 'rgba(255,125,150,.8)', mark: 'cheeks' },
    kuri: { body: '#7A4E32', head: '#87583A', leg: '#5C3A24', nose: '#3E2416', blush: 'rgba(255,150,140,.55)', mark: 'muzzle' },
    sakura: { body: '#F7B6C6', head: '#FAC4D1', leg: '#E293A9', nose: '#B8607A', blush: 'rgba(255,105,140,.6)', mark: 'petal' },
    matcha: { body: '#A9CF8A', head: '#B7D99A', leg: '#86B068', nose: '#5B7F44', blush: 'rgba(255,150,150,.65)', mark: 'sprout' },
    sora: { body: '#9CCBEA', head: '#AED6F0', leg: '#78AED2', nose: '#4F7FA3', blush: 'rgba(255,150,170,.65)', mark: 'cloud' },
    goldie: { body: '#F5C542', head: '#F9D262', leg: '#D9A31F', nose: '#9A6B0E', blush: 'rgba(255,125,115,.65)', mark: 'spark' },
    cosmo: { body: '#6C5BB5', head: '#7B6AC4', leg: '#51439A', nose: '#2F2666', blush: 'rgba(255,150,205,.7)', mark: 'stars' }
  };

  function rr(c, x, y, w, h, r) {
    c.beginPath();
    if (c.roundRect) c.roundRect(x, y, w, h, r);
    else { const q = Array.isArray(r) ? r[0] : r; c.moveTo(x + q, y); c.arcTo(x + w, y, x + w, y + h, q); c.arcTo(x + w, y + h, x, y + h, q); c.arcTo(x, y + h, x, y, q); c.arcTo(x, y, x + w, y, q); c.closePath(); }
  }
  function fs(c, fill, lw) { c.fillStyle = fill; c.fill(); c.lineWidth = lw || 3; c.strokeStyle = INK; c.stroke(); }

  function drawHat(c, hat) {
    c.lineWidth = 2.4; c.strokeStyle = INK; c.lineJoin = 'round';
    if (hat === 'yuzu') {
      c.beginPath(); c.arc(25, -70, 9.5, 0, 7); fs(c, '#FFC93C', 2.4);
      c.beginPath(); c.ellipse(31, -80, 6, 3.2, -0.6, 0, 7); fs(c, '#6DB35A', 2);
    } else if (hat === 'towel') {
      rr(c, 11, -69, 30, 10, 4); fs(c, '#FFFFFF', 2.4);
      c.beginPath(); c.moveTo(13, -64); c.lineTo(39, -64); c.strokeStyle = '#5EC6C8'; c.lineWidth = 2.4; c.stroke();
    } else if (hat === 'straw') {
      c.beginPath(); c.ellipse(25, -62, 25, 5.5, 0, 0, 7); fs(c, '#F3D58A', 2.4);
      c.beginPath(); c.moveTo(11, -63); c.quadraticCurveTo(25, -88, 39, -63); c.closePath(); fs(c, '#F3D58A', 2.4);
      c.beginPath(); c.moveTo(13, -66); c.lineTo(37, -66); c.strokeStyle = '#E5674F'; c.lineWidth = 3.4; c.stroke();
    } else if (hat === 'flower') {
      [[13, -63, '#FF9EB0'], [25, -67, '#FFFFFF'], [37, -63, '#FFC93C']].forEach((f) => {
        for (let i = 0; i < 5; i++) { const a = i * 1.2566; c.beginPath(); c.arc(f[0] + Math.cos(a) * 4, f[1] + Math.sin(a) * 4, 3.3, 0, 7); c.fillStyle = f[2]; c.fill(); c.lineWidth = 1.2; c.strokeStyle = INK; c.stroke(); }
        c.beginPath(); c.arc(f[0], f[1], 2.4, 0, 7); c.fillStyle = '#E58A2E'; c.fill();
      });
    } else if (hat === 'bow') {
      c.beginPath(); c.moveTo(18, -64); c.lineTo(4, -74); c.lineTo(4, -54); c.closePath(); fs(c, '#FF7F9C', 2.4);
      c.beginPath(); c.moveTo(18, -64); c.lineTo(32, -74); c.lineTo(32, -54); c.closePath(); fs(c, '#FF7F9C', 2.4);
      c.beginPath(); c.arc(18, -64, 4.4, 0, 7); fs(c, '#FFB3C4', 2.2);
    } else if (hat === 'crown') {
      c.beginPath(); c.moveTo(11, -62); c.lineTo(9, -80); c.lineTo(18, -71); c.lineTo(25, -84); c.lineTo(32, -71); c.lineTo(41, -80); c.lineTo(39, -62); c.closePath(); fs(c, '#FFC93C', 2.4);
      c.beginPath(); c.arc(25, -69, 2.6, 0, 7); c.fillStyle = '#E5674F'; c.fill();
    }
  }

  /* Capybara, origin at the feet, facing right. o: {face, hat, run, air, happy, sad, sit} */
  function drawCapy(c, x, y, s, o) {
    o = o || {};
    c.save(); c.translate(x, y); c.scale(s * (o.face || 1), s);
    c.lineJoin = 'round'; c.lineCap = 'round';
    const run = o.run || 0, air = o.air || 0, sk = o.skin || SKINS.capy;
    const squash = air ? 1.06 : 1 + Math.sin(run * 2) * 0.02;
    c.scale(1 / squash, squash);
    if (!o.sit) {
      [-24, -11, 9, 22].forEach((lx, i) => {
        const sw = air ? (i < 2 ? -3 : 3) : Math.sin(run + (i % 2 ? Math.PI : 0)) * 4.5;
        rr(c, lx - 5.5 + sw, -15, 11, 15, 5); fs(c, sk.leg, 2.6);
      });
    }
    c.beginPath(); c.ellipse(-2, -31, 37, 22, 0, 0, 7); fs(c, sk.body, 3);
    c.beginPath(); c.ellipse(-8, -24, 20, 10, 0, 0, 7); c.fillStyle = sk.mark === 'cloud' ? 'rgba(255,255,255,.85)' : 'rgba(255,240,215,.35)'; c.fill();
    if (sk.mark === 'cloud') { c.beginPath(); c.arc(-18, -30, 8, 0, 7); c.arc(-6, -34, 10, 0, 7); c.arc(6, -29, 7, 0, 7); c.fillStyle = 'rgba(255,255,255,.85)'; c.fill(); }
    else if (sk.mark === 'petal') {
      for (let i = 0; i < 5; i++) { const a = i * 1.2566 - 1.57; c.beginPath(); c.arc(-20 + Math.cos(a) * 5.5, -40 + Math.sin(a) * 5.5, 4, 0, 7); c.fillStyle = '#FFFFFF'; c.fill(); }
      c.beginPath(); c.arc(-20, -40, 3, 0, 7); c.fillStyle = '#FFC93C'; c.fill();
    } else if (sk.mark === 'sprout') {
      c.strokeStyle = INK; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-24, -51); c.lineTo(-24, -60); c.stroke();
      c.beginPath(); c.ellipse(-30, -63, 7, 3.6, 0.5, 0, 7); fs(c, '#5DAA4E', 2.2);
      c.beginPath(); c.ellipse(-18, -64, 7, 3.6, -0.5, 0, 7); fs(c, '#7CCB6E', 2.2);
    } else if (sk.mark === 'spark' || sk.mark === 'stars') {
      c.fillStyle = sk.mark === 'spark' ? '#FFFFFF' : '#FFD95C';
      [[-22, -40, 6], [-4, -24, 4.5], [-30, -24, 3.5]].forEach((d) => {
        c.beginPath(); c.moveTo(d[0], d[1] - d[2]); c.quadraticCurveTo(d[0], d[1], d[0] + d[2], d[1]); c.quadraticCurveTo(d[0], d[1], d[0], d[1] + d[2]); c.quadraticCurveTo(d[0], d[1], d[0] - d[2], d[1]); c.quadraticCurveTo(d[0], d[1], d[0], d[1] - d[2]); c.fill();
      });
    }
    rr(c, 6, -64, 42, 34, [15, 13, 13, 15]); fs(c, sk.head, 3);
    if (sk.mark === 'muzzle') { c.beginPath(); c.ellipse(40, -44, 8, 9, 0, 0, 7); c.fillStyle = '#B98D66'; c.fill(); }
    c.beginPath(); c.ellipse(13, -63, 5.5, 6.5, -0.3, 0, 7); fs(c, sk.leg, 2.4);
    c.beginPath(); c.ellipse(24, -42, sk.mark === 'cheeks' ? 6.5 : 5.5, sk.mark === 'cheeks' ? 4.6 : 3.2, 0, 0, 7); c.fillStyle = sk.blush; c.fill();
    c.strokeStyle = INK; c.lineWidth = 2.4;
    if (o.happy) { c.beginPath(); c.arc(29, -50, 3.6, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
    else if (o.sad) { c.beginPath(); c.moveTo(26, -52); c.lineTo(32, -49); c.moveTo(32, -52); c.lineTo(26, -49); c.stroke(); }
    else { c.beginPath(); c.arc(29, -50, 2.7, 0, 7); c.fillStyle = INK; c.fill(); c.beginPath(); c.arc(30, -51, 0.9, 0, 7); c.fillStyle = '#FFF'; c.fill(); }
    c.beginPath(); c.ellipse(44, -51, 2.2, 3, 0, 0, 7); c.fillStyle = sk.nose; c.fill();
    c.beginPath(); c.moveTo(39, -41); c.quadraticCurveTo(43, -38, 47, -41); c.lineWidth = 2; c.strokeStyle = INK; c.stroke();
    if (o.hat && o.hat !== 'none') drawHat(c, o.hat);
    c.restore();
  }

  function wrapLabel(c, text, maxW) {
    if (c.measureText(text).width <= maxW) return [text];
    const words = text.split(' ');
    let best = null;
    for (let i = 1; i < words.length; i++) {
      const a = words.slice(0, i).join(' '), b = words.slice(i).join(' ');
      const w = Math.max(c.measureText(a).width, c.measureText(b).width);
      if (!best || w < best.w) best = { w, lines: [a, b] };
    }
    return best ? best.lines : [text];
  }

  function hills(c, W, cam, par, baseY, amp, len, color) {
    c.beginPath(); c.moveTo(0, H);
    for (let sx = 0; sx <= W + 20; sx += 20) {
      const wx = sx + cam * par;
      c.lineTo(sx, baseY - amp * (0.6 * Math.sin(wx / len) + 0.4 * Math.sin(wx / (len * 0.37) + 1.7)));
    }
    c.lineTo(W + 20, H); c.closePath(); c.fillStyle = color; c.fill();
  }

  function backdrop(c, L, th, V) {
    const W = V.W, cam = V.cam, z = L.zone;
    const gr = c.createLinearGradient(0, 0, 0, WATER);
    gr.addColorStop(0, th.sky[0]); gr.addColorStop(1, th.sky[1]);
    c.fillStyle = gr; c.fillRect(0, 0, W, H);
    c.beginPath(); c.arc(W * 0.8, 150, z === 4 ? 0 : 44, 0, 7); c.fillStyle = th.sun; c.fill();
    if (z === 5 || z === 4) {
      c.fillStyle = z === 5 ? 'rgba(255,255,255,.8)' : 'rgba(190,180,255,.5)';
      for (let i = 0; i < 26; i++) { const sx = ((i * 137.5 - cam * 0.05) % W + W) % W, sy = (i * 71) % 250 + 150; c.beginPath(); c.arc(sx, sy, (i % 3) * 0.7 + 1, 0, 7); c.fill(); }
    }
    hills(c, W, cam, 0.12, 360, 70, 260, th.far);
    if (z === 1) {
      c.fillStyle = 'rgba(255,255,255,.55)';
      for (let i = 0; i < 8; i++) { const sx = ((i * 420 - cam * 0.2) % (W + 300) + W + 300) % (W + 300) - 150; c.fillRect(sx, 300, 34, 180); c.fillRect(sx + 44, 320, 12, 160); }
    }
    if (z === 4) {
      for (let i = 0; i < 14; i++) {
        const sx = ((i * 190 - cam * 0.3) % (W + 200) + W + 200) % (W + 200) - 100, hgt = 60 + (i * 53) % 90;
        c.beginPath(); c.moveTo(sx - 26, 0); c.lineTo(sx + 26, 0); c.lineTo(sx, hgt); c.closePath(); c.fillStyle = th.near; c.fill();
        c.beginPath(); c.moveTo(sx + 70, 430); c.lineTo(sx + 84, 372 - (i % 3) * 14); c.lineTo(sx + 98, 430); c.closePath(); c.fillStyle = i % 2 ? '#8FE3E8' : '#F2A8D8'; c.globalAlpha = 0.75; c.fill(); c.globalAlpha = 1;
      }
    }
    hills(c, W, cam, 0.25, 420, 46, 170, th.near);
    if (z !== 4) {
      c.fillStyle = 'rgba(255,255,255,.78)';
      for (let i = 0; i < 6; i++) {
        const sx = ((i * 330 - cam * 0.08 + V.time * 6) % (W + 260) + W + 260) % (W + 260) - 130, sy = 170 + (i * 47) % 90;
        c.beginPath(); c.ellipse(sx, sy, 46, 15, 0, 0, 7); c.ellipse(sx + 28, sy - 10, 28, 15, 0, 0, 7); c.ellipse(sx - 26, sy - 6, 24, 12, 0, 0, 7); c.fill();
      }
    }
    c.fillStyle = th.deep; c.fillRect(0, WATER, W, H - WATER);
  }

  function waterFront(c, th, V) {
    const W = V.W;
    c.beginPath(); c.moveTo(0, H);
    for (let sx = 0; sx <= W + 16; sx += 16) c.lineTo(sx, WATER + 3 * Math.sin((sx + V.cam) / 38 + V.time * 2));
    c.lineTo(W + 16, H); c.closePath();
    c.fillStyle = th.water; c.globalAlpha = 0.78; c.fill(); c.globalAlpha = 1;
    c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 3; c.beginPath();
    for (let sx = 0; sx <= W + 16; sx += 16) { const y = WATER + 3 * Math.sin((sx + V.cam) / 38 + V.time * 2); if (sx === 0) c.moveTo(sx, y); else c.lineTo(sx, y); }
    c.stroke();
  }

  function drawStation(c, L, s, V, th) {
    const ox = s.x - V.cam;
    // checkpoint flag
    c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(ox + ST.FLAG, BASE); c.lineTo(ox + ST.FLAG, BASE - 84); c.stroke();
    c.beginPath(); c.moveTo(ox + ST.FLAG + 2, BASE - 84); c.lineTo(ox + ST.FLAG + 38, BASE - 72); c.lineTo(ox + ST.FLAG + 2, BASE - 58); c.closePath(); fs(c, s.reached ? '#FFC93C' : '#D9D2C4', 3);
    // doors
    for (let k = 0; k < 4; k++) {
      let cx = ox + ST.DOOR0 + k * ST.GAP;
      const isPick = s.picked === k, right = s.solved && s.correct === k;
      if (isPick && s.shake > 0 && !s.solved) cx += Math.sin(s.shake * 50) * 5;
      c.globalAlpha = s.solved && !right ? 0.45 : 1;
      rr(c, cx - 40, BASE - 104, 80, 104, [34, 34, 4, 4]); fs(c, '#B5764A', 3);
      rr(c, cx - 28, BASE - 90, 56, 90, [26, 26, 0, 0]); fs(c, right ? '#FFF1B8' : '#4A3550', 2.6);
      if (!right) { c.beginPath(); c.arc(cx + 16, BASE - 42, 3.5, 0, 7); c.fillStyle = '#FFC93C'; c.fill(); }
      const near = L.near === k && !s.solved;
      rr(c, cx - 61, BASE - 172, 122, 56, 12); fs(c, right ? '#CFF0C4' : near ? '#FFE9A6' : '#FFFDF6', near ? 4 : 3);
      c.beginPath(); c.arc(cx - 57, BASE - 170, 13, 0, 7); fs(c, '#2FA39A', 2.6);
      c.fillStyle = '#FFF'; c.font = '14px ' + DISPLAY; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('ABCD'[k], cx - 57, BASE - 169);
      c.fillStyle = INK;
      const txt = s.labels ? s.labels[k] : '…';
      let size = txt.length <= 5 ? 22 : 15;
      c.font = '600 ' + size + 'px ' + BODY;
      let lines = wrapLabel(c, txt, 98);
      if (lines.length > 1 || lines.some((l) => c.measureText(l).width > 100)) { size = 14; c.font = '600 14px ' + BODY; lines = wrapLabel(c, txt, 98); }
      const lh = size + 3, y0 = BASE - 144 - (lines.length - 1) * lh / 2;
      lines.forEach((l, i) => c.fillText(l, cx + 5, y0 + i * lh));
      if (near) {
        const by = BASE - 196 + Math.sin(V.time * 6) * 3, label = V.touch ? 'Tap Pick' : 'Press E';
        c.font = '13px ' + DISPLAY;
        const bw = c.measureText(label).width + 22;
        rr(c, cx - bw / 2, by - 13, bw, 26, 13); fs(c, '#FFC93C', 2.6);
        c.fillStyle = INK; c.fillText(label, cx, by + 1);
      }
      c.globalAlpha = 1;
    }
    // bamboo gate
    const gx = ox + ST.GATE, lift = s.open * 150;
    c.globalAlpha = 1 - s.open;
    for (let i = 0; i < 3; i++) {
      rr(c, gx + i * 9 - 2, BASE - 156 - lift, 10, 156, 5); fs(c, '#9CCB6A', 2.6);
      c.beginPath(); c.moveTo(gx + i * 9 - 2, BASE - 100 - lift); c.lineTo(gx + i * 9 + 8, BASE - 100 - lift); c.moveTo(gx + i * 9 - 2, BASE - 50 - lift); c.lineTo(gx + i * 9 + 8, BASE - 50 - lift); c.lineWidth = 2; c.stroke();
    }
    c.globalAlpha = 1;
  }

  function render(c, L, V) {
    const th = THEMES[L.zone], W = V.W, cam = V.cam;
    backdrop(c, L, th, V);
    c.lineJoin = 'round'; c.lineCap = 'round';
    const vis = (x, w) => x - cam < W + 60 && x + w - cam > -60;
    // banks
    for (const q of L.plats) {
      if (q.kind !== 'ground' || !vis(q.x, q.w)) continue;
      const sx = q.x - cam;
      if (L.arena) {
        for (let px = 40; px < W; px += 150) { rr(c, px - 9, q.y + 14, 18, 140, 4); fs(c, '#A8743F', 3); }
        rr(c, -20, q.y - 3, W + 40, 24, 8); fs(c, '#DFA86C', 3);
        c.lineWidth = 2; c.globalAlpha = 0.35; c.beginPath();
        for (let px = 30; px < W; px += 60) { c.moveTo(px, q.y + 1); c.lineTo(px, q.y + 17); }
        c.stroke(); c.globalAlpha = 1;
        continue;
      }
      rr(c, sx, q.y + 6, q.w, 160, 12); fs(c, th.dirt, 3);
      rr(c, sx - 5, q.y - 3, q.w + 10, 22, 11); fs(c, th.grass, 3);
    }
    // hot spring at the goal
    const gx = L.goal.x - cam;
    if (gx < W + 200) {
      c.beginPath(); c.ellipse(gx + 60, BASE + 2, 124, 21, 0, 0, 7); fs(c, '#B9B4AE', 3);
      c.beginPath(); c.ellipse(gx + 60, BASE + 1, 108, 14, 0, 0, 7); fs(c, '#8FE0DC', 2.6);
      (V.friends || []).forEach((sk, i) => {
        drawCapy(c, gx + (i ? 132 : -12), BASE + 9 + Math.sin(V.time * 2 + i * 2) * 1.5, 0.66, { face: i ? -1 : 1, skin: sk, hat: 'towel', happy: true, sit: true });
      });
      for (let i = 0; i < 3; i++) {
        const t = (V.time * 0.5 + i * 0.33) % 1;
        c.beginPath(); c.ellipse(gx + 20 + i * 40 + Math.sin(t * 6 + i) * 8, BASE - 20 - t * 90, 12 + t * 8, 8 + t * 5, 0, 0, 7);
        c.fillStyle = 'rgba(255,255,255,' + (0.7 * (1 - t)).toFixed(2) + ')'; c.fill();
      }
      c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(gx - 60, BASE); c.lineTo(gx - 60, BASE - 70); c.stroke();
      rr(c, gx - 118, BASE - 112, 116, 44, 10); fs(c, '#FFFDF6', 3);
      c.fillStyle = INK; c.font = '15px ' + DISPLAY; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Hot spring', gx - 60, BASE - 89);
    }
    for (const s of L.stations) if (vis(s.x, ST.W)) drawStation(c, L, s, V, th);
    // mushrooms
    for (const q of L.plats) {
      if (q.shroom == null || !vis(q.x, q.w)) continue;
      const mx = q.shroom - cam;
      rr(c, mx - 9, BASE - 20, 18, 20, 6); fs(c, '#FFF4E0', 2.6);
      c.beginPath(); c.moveTo(mx - 30, BASE - 16); c.quadraticCurveTo(mx, BASE - 54, mx + 30, BASE - 16); c.closePath(); fs(c, '#F0705F', 3);
      c.fillStyle = '#FFF'; [[-12, -26, 5], [8, -32, 4], [16, -22, 3]].forEach((d) => { c.beginPath(); c.arc(mx + d[0], BASE + d[1], d[2], 0, 7); c.fill(); });
    }
    const pl = L.p, th2 = th;
    const drawPlayer = () => {
      if (pl.dead > 0) return;
      const sx = pl.x - cam;
      if (pl.ground) { c.beginPath(); c.ellipse(sx, pl.y + 3, 30, 5, 0, 0, 7); c.fillStyle = 'rgba(40,25,10,.18)'; c.fill(); }
      drawCapy(c, sx, pl.y + (L.done ? 10 : 0), 0.78, { face: pl.face, hat: V.hat, skin: V.skin, run: pl.ground && Math.abs(pl.vx) > 20 ? V.time * 16 : 0, air: !pl.ground, happy: L.done || V.cheer > 0, sad: V.ouch > 0, sit: L.done });
    };
    waterFront(c, th2, V);
    // floating platforms
    for (const q of L.plats) {
      if (q.kind === 'ground' || !vis(q.x, q.w)) continue;
      let sx = q.x - cam, y = q.y;
      if (q.kind === 'pad') {
        y += Math.sin(V.time * 2 + q.x) * 1.5;
        c.beginPath(); c.ellipse(sx + q.w / 2, y + 9, q.w / 2, 12, 0, 0.25, 6.6); c.lineTo(sx + q.w / 2, y + 9); c.closePath(); fs(c, '#7CCB6E', 3);
        c.beginPath(); c.ellipse(sx + q.w / 2 - 6, y + 7, q.w / 2 - 16, 5, 0, 0, 7); c.fillStyle = 'rgba(255,255,255,.25)'; c.fill();
      } else if (q.kind === 'crumble') {
        if (q.st === 2) { const f = 2.2 - q.t; if (f > 0.5) continue; y += f * f * 900; c.globalAlpha = Math.max(0, 1 - f * 2); }
        if (q.st === 1) sx += Math.sin(V.time * 70) * 2.5;
        rr(c, sx, y, q.w, 18, 9); fs(c, '#F4DDB0', 3);
        c.beginPath(); c.moveTo(sx + 22, y + 3); c.lineTo(sx + 30, y + 10); c.lineTo(sx + 24, y + 15); c.moveTo(sx + 60, y + 3); c.lineTo(sx + 54, y + 9); c.lineTo(sx + 62, y + 15); c.lineWidth = 2; c.stroke();
        c.globalAlpha = 1;
      } else {
        rr(c, sx, y, q.w, 18, 7); fs(c, q.kind === 'move' ? '#8FE0DC' : '#DFA86C', 3);
        c.lineWidth = 2; c.beginPath(); c.moveTo(sx + 12, y + 9); c.lineTo(sx + q.w - 12, y + 9); c.globalAlpha = 0.35; c.stroke(); c.globalAlpha = 1;
        if (q.kind === 'move') {
          c.fillStyle = INK; const mx = sx + q.w / 2, my = y + 30;
          c.beginPath();
          if (q.axis === 'x') { c.moveTo(mx - 16, my); c.lineTo(mx - 7, my - 5); c.lineTo(mx - 7, my + 5); c.moveTo(mx + 16, my); c.lineTo(mx + 7, my - 5); c.lineTo(mx + 7, my + 5); }
          else { c.moveTo(mx, my - 6); c.lineTo(mx - 6, my + 1); c.lineTo(mx + 6, my + 1); c.moveTo(mx, my + 14); c.lineTo(mx - 6, my + 7); c.lineTo(mx + 6, my + 7); }
          c.globalAlpha = 0.5; c.fill(); c.globalAlpha = 1;
        }
      }
    }
    for (const f of L.fruit) {
      if (f.got || !vis(f.x - 20, 40)) continue;
      const sx = f.x - cam, y = f.y + Math.sin(V.time * 3 + f.x) * 4;
      c.beginPath(); c.arc(sx, y, 11, 0, 7); fs(c, '#FFC93C', 2.6);
      c.beginPath(); c.ellipse(sx + 6, y - 12, 6, 3, -0.6, 0, 7); fs(c, '#6DB35A', 2);
    }
    for (const r of V.rain) {
      c.globalAlpha = r.rest > 5 ? Math.max(0, 6 - r.rest) : 1;
      c.beginPath(); c.arc(r.x - cam, r.y, 11, 0, 7); fs(c, '#FFC93C', 2.6);
      c.beginPath(); c.ellipse(r.x - cam + 6, r.y - 12, 6, 3, -0.6, 0, 7); fs(c, '#6DB35A', 2);
    }
    c.globalAlpha = 1;
    for (const l of V.lanterns) {
      const s = arenaSlots(V.W)[l.slot], lx = s[0] - cam, ly = s[1] + Math.sin(V.time * 2.2 + l.slot * 1.7) * 5, a = l.gone ? Math.max(0, 1 - l.gone * 4) : Math.min(1, l.age * 3);
      if (a <= 0) continue;
      c.globalAlpha = a;
      c.beginPath(); c.ellipse(lx, ly, 74, 40, 0, 0, 7); c.fillStyle = 'rgba(255,224,130,.26)'; c.fill();
      c.strokeStyle = INK; c.lineWidth = 2.6; c.beginPath(); c.moveTo(lx, ly - 30); c.lineTo(lx, ly - 41); c.stroke();
      rr(c, lx - 62, ly - 27, 124, 54, 18); fs(c, '#FFF6D8', 3);
      rr(c, lx - 24, ly - 33, 48, 9, 4); fs(c, '#E5674F', 2.4);
      rr(c, lx - 24, ly + 24, 48, 9, 4); fs(c, '#E5674F', 2.4);
      c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle';
      let size = l.label.length <= 5 ? 22 : 15; c.font = '600 ' + size + 'px ' + BODY;
      let lines = wrapLabel(c, l.label, 104);
      if (lines.length > 1) { size = 14; c.font = '600 14px ' + BODY; lines = wrapLabel(c, l.label, 104); }
      lines.forEach((t, i) => c.fillText(t, lx, ly + 1 + (i - (lines.length - 1) / 2) * (size + 3)));
      c.globalAlpha = 1;
    }
    if (pl.dead <= 0) {
      // friends walk in a line behind the runner, newest at the back; draw the back of the line first
      for (let i = V.followers.length - 1; i >= 0; i--) {
        const f = V.trail[V.trail.length - 1 - (i + 1) * FOLLOW_GAP];
        if (!f) continue;
        drawCapy(c, f.x - cam, f.y, 0.56, { face: f.face, skin: V.followers[i], hat: 'none', happy: true, run: f.run ? V.time * 16 + i : 0, air: f.air });
      }
    }
    drawPlayer();
    if (gx < W + 200) { c.beginPath(); c.ellipse(gx + 60, BASE + 6, 105, 9, 0, 0, Math.PI); c.fillStyle = 'rgba(143,224,220,.92)'; c.fill(); }
    for (const a of V.parts) {
      c.globalAlpha = Math.max(0, Math.min(1, a.life * 2));
      c.fillStyle = a.color; c.beginPath(); c.arc(a.x - cam, a.y, a.r, 0, 7); c.fill();
    }
    c.globalAlpha = 1;
    c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const f of V.floats) {
      c.globalAlpha = Math.max(0, Math.min(1, f.life * 2)); c.font = '20px ' + DISPLAY;
      c.lineWidth = 5; c.strokeStyle = '#FFFDF6'; c.strokeText(f.text, f.x - cam, f.y); c.fillStyle = f.color; c.fillText(f.text, f.x - cam, f.y);
    }
    c.globalAlpha = 1;
  }

  /* ---------- running game: loop, input, effects ---------- */
  function create(canvas, opts) {
    const c = canvas.getContext('2d');
    const arena = opts.mode === 'arena';
    let L = arena ? null : build(opts.zone, opts.stations, opts.seed);
    const V = { W: 960, cam: -60, hat: opts.hat || 'yuzu', skin: opts.skin || SKINS.capy, friends: opts.friends || [], lanterns: [], rain: [], trail: [], followers: [], parts: [], floats: [], time: 0, touch: !!opts.touch, cheer: 0, ouch: 0 };
    const inp = { left: false, right: false, jump: false, jumpEdge: false, pickEdge: false };
    let raf = 0, last = 0, acc = 0, paused = false, alive = true, k = 1, ox = 0, oy = 0, auto = null;

    function resize() {
      const r = canvas.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr);
      V.W = Math.max(720, Math.min(1400, Math.round(H * r.width / r.height)));
      k = Math.min(canvas.width / V.W, canvas.height / H);
      ox = (canvas.width - V.W * k) / 2; oy = canvas.height - H * k;
      if (arena) {
        if (!L) L = buildArena(V.W, opts.zone);
        else { L.plats = [L.plats[0]].concat(arenaPlanks(V.W)); L.plats[0].w = V.W + 800; L.maxX = V.W - 30; L.width = V.W; L.p.on = -1; L.p.ground = false; L.p.x = Math.min(L.p.x, L.maxX); }
      }
    }
    function burst(x, y, n, colors, up) {
      for (let i = 0; i < n; i++) V.parts.push({ x, y, vx: (Math.random() - 0.5) * 320, vy: -Math.random() * (up || 320) - 60, r: 3 + Math.random() * 4, life: 0.6 + Math.random() * 0.5, color: colors[i % colors.length] });
    }
    function handle(ev) {
      for (const e of ev) {
        if (e.t === 'respawn' || e.t === 'wrong') V.trail = [];
        if (e.t === 'splash') { burst(e.x, e.y, 16, ['#FFFFFF', '#BFEFF0', '#8FE0DC'], 380); V.ouch = 0.8; }
        else if (e.t === 'fruit') { burst(e.x, e.y, 8, ['#FFC93C', '#FFE58A'], 200); V.floats.push({ x: e.x, y: e.y - 10, text: '+1', color: '#C98A00', life: 0.9 }); }
        else if (e.t === 'correct') { const s = L.stations[e.i]; burst(s.x + ST.DOOR0 + e.door * ST.GAP, BASE - 120, 26, ['#FFC93C', '#FF9EB0', '#8FE0DC', '#86CF6E'], 460); V.cheer = 1.2; }
        else if (e.t === 'catch') burst(e.x, e.y, 14, ['#FFF6D8', '#FFC93C', '#E5674F'], 300);
        else if (e.t === 'wrong') { V.ouch = 1; burst(L.p.x, BASE - 30, 10, ['#FFFFFF', '#E9E4DA'], 160); }
        else if (e.t === 'boing') burst(e.x, e.y - 30, 8, ['#F0705F', '#FFFFFF'], 200);
        else if (e.t === 'crumble') burst(e.x, e.y, 8, ['#F4DDB0', '#E2C48C'], 120);
        else if (e.t === 'goal') { burst(L.goal.x + 60, BASE - 20, 40, ['#FFC93C', '#FF9EB0', '#8FE0DC', '#FFFFFF'], 520); V.cheer = 9; }
        if (opts.onEvent) opts.onEvent(e, L);
      }
    }
    function tick(dt) {
      acc += dt;
      while (acc >= DT) {
        const ev = [];
        const use = auto ? bot(L, auto) : inp;
        step(L, use, DT, ev);
        inp.jumpEdge = false; inp.pickEdge = false;
        handle(ev); acc -= DT;
      }
      V.time += dt; V.cheer = Math.max(0, V.cheer - dt); V.ouch = Math.max(0, V.ouch - dt);
      const pp = L.p, late = [];
      for (const l of V.lanterns) {
        if (l.gone) { l.gone += dt; continue; }
        l.age += dt;
        const s = arenaSlots(V.W)[l.slot];
        if (l.age > 0.6 && !l.hit && pp.dead <= 0 && Math.abs(pp.x - s[0]) < 82 && pp.y - 44 < s[1] + 26 && pp.y > s[1] - 26) { l.hit = true; late.push({ t: 'catch', k: l.k, x: s[0], y: s[1] }); }
      }
      V.lanterns = V.lanterns.filter((l) => !l.gone || l.gone < 0.3);
      for (const r of V.rain) {
        if (r.y < r.land) r.y = Math.min(r.land, r.y + 300 * dt); else r.rest += dt;
        if (!r.got && pp.dead <= 0 && Math.abs(r.x - pp.x) < 32 && Math.abs(r.y - (pp.y - 24)) < 36) { r.got = true; late.push({ t: 'fruit', x: r.x, y: r.y }); }
      }
      V.rain = V.rain.filter((r) => !r.got && r.rest < 6);
      V.trail.push({ x: pp.x - pp.face * 6, y: pp.y, face: pp.face, run: pp.ground && Math.abs(pp.vx) > 20, air: !pp.ground });
      if (V.trail.length > FOLLOW_GAP * 8 + 2) V.trail.shift();
      if (late.length) handle(late);
      for (const a of V.parts) { a.x += a.vx * dt; a.y += a.vy * dt; a.vy += 900 * dt; a.life -= dt; }
      V.parts = V.parts.filter((a) => a.life > 0);
      for (const f of V.floats) { f.y -= 40 * dt; f.life -= dt; }
      V.floats = V.floats.filter((f) => f.life > 0);
      const s = L.cur >= 0 ? L.stations[L.cur] : null;
      let target = (s && s.reached && !s.solved) ? s.x + ST.W / 2 - V.W / 2 - 10 : L.p.x - V.W * 0.38;
      target = Math.max(-80, Math.min(L.width - V.W, target));
      if (arena) V.cam = 0; else V.cam += (target - V.cam) * Math.min(1, dt * 5);
    }
    function draw() {
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.fillStyle = THEMES[L.zone].sky[0]; c.fillRect(0, 0, canvas.width, canvas.height);
      c.setTransform(k, 0, 0, k, ox, oy);
      c.save(); c.beginPath(); c.rect(0, 0, V.W, H); c.clip();
      render(c, L, V);
      c.restore();
    }
    function frame(ts) {
      if (!alive) return;
      raf = requestAnimationFrame(frame);
      if (!L) { resize(); return; }
      const dt = Math.min(0.05, (ts - last) / 1000 || 0); last = ts;
      if (!paused) tick(dt);
      draw();
    }
    const KEYS = { ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right', ' ': 'jump', ArrowUp: 'jump', w: 'jump', W: 'jump', e: 'pick', E: 'pick', Enter: 'pick', ArrowDown: 'pick', s: 'pick', S: 'pick' };
    function set(name, down) {
      if (name === 'jump') { if (down && !inp.jump) inp.jumpEdge = true; inp.jump = down; }
      else if (name === 'pick') { if (down) inp.pickEdge = true; }
      else inp[name] = down;
    }
    function onKey(e) {
      const n = KEYS[e.key];
      if (!n || paused) return;
      if (e.type === 'keydown' && e.repeat) { if (n === 'left' || n === 'right') inp[n] = true; e.preventDefault(); return; }
      set(n, e.type === 'keydown'); e.preventDefault();
    }
    function onTap(e) {
      const s = L.cur >= 0 ? L.stations[L.cur] : null;
      if (!s || L.near < 0) return;
      const r = canvas.getBoundingClientRect(), dpr = canvas.width / r.width;
      const wx = ((e.clientX - r.left) * dpr - ox) / k + V.cam, wy = ((e.clientY - r.top) * dpr - oy) / k;
      const cx = s.x + ST.DOOR0 + L.near * ST.GAP;
      if (Math.abs(wx - cx) < 62 && wy > BASE - 176 && wy < BASE + 6) inp.pickEdge = true;
    }
    function onBlur() { inp.left = inp.right = inp.jump = false; }
    window.addEventListener('keydown', onKey); window.addEventListener('keyup', onKey); window.addEventListener('blur', onBlur);
    window.addEventListener('resize', resize); canvas.addEventListener('pointerdown', onTap);
    resize(); if (arena) V.cam = 0; raf = requestAnimationFrame(frame);

    return {
      get L() { return L; }, V, set, resize,
      setLanterns(labels) {
        const slots = arenaSlots(V.W);
        let order = [0, 1, 2, 3, 4, 5].sort(() => Math.random() - 0.5);
        const far = order.filter((i) => Math.abs(slots[i][0] - L.p.x) > 170 || Math.abs(slots[i][1] - (L.p.y - 24)) > 120);
        order = far.concat(order.filter((i) => !far.includes(i)));
        V.lanterns = V.lanterns.filter((l) => l.gone).concat(labels.map((label, k) => ({ k, label, slot: order[k], age: 0, gone: 0, hit: false })));
      },
      popLantern(k) { V.lanterns.forEach((l) => { if (!l.gone && (k == null || l.k === k)) l.gone = 0.001; }); },
      cheer(sec) { V.cheer = sec; }, ouch(sec) { V.ouch = sec; },
      rain(n) {
        const s = L.cur >= 0 ? L.stations[L.cur] : null, lo = arena ? L.minX + 20 : s ? s.x + 30 : L.p.x - 150, hi = arena ? L.maxX - 20 : s ? s.x + ST.GATE - 30 : L.p.x + 150;
        for (let i = 0; i < n; i++) V.rain.push({ x: lo + Math.random() * (hi - lo), y: -30 - i * 46, land: BASE - 14, rest: 0, got: false });
      },
      boost(sec) { L.p.boost = sec; },
      follow(skin) { if (V.followers.length < 7) V.followers.push(skin); return V.followers.length; },
      setQuestion(i, labels, correct) { const s = L.stations[i]; s.labels = labels; s.correct = correct; s.locked = false; s.picked = -1; },
      pause(b) { paused = b; if (b) { inp.left = inp.right = inp.jump = false; } },
      setTouch(b) { V.touch = b; },
      autoplay(b) { auto = b ? {} : null; },
      advance(sec) { for (let t = 0; t < sec; t += 1 / 60) tick(1 / 60); draw(); },
      destroy() { alive = false; cancelAnimationFrame(raf); window.removeEventListener('keydown', onKey); window.removeEventListener('keyup', onKey); window.removeEventListener('blur', onBlur); window.removeEventListener('resize', resize); canvas.removeEventListener('pointerdown', onTap); }
    };
  }

  G.Obby = { H, BASE, WATER, DT, PH, ST, SETS, SKINS, build, buildArena, arenaSlots, step, clone, bot, drawCapy, create, THEMES };
})(typeof window !== 'undefined' ? window : globalThis);
