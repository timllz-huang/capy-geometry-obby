'use strict';
/* Capy's Geometry Obby: character art.
   One round, front-facing capybara; every friend is the same capybara in a different costume.
   Drawn with canvas paths. Origin is between the feet, y goes up as negative numbers. */
(function (G) {
  const INK = '#3E2A1C', FUR = '#C08A57', FUR_D = '#9A6A40', MUZ = '#E6C297', NOSE = '#6B4428';

  function rr(c, x, y, w, h, r) {
    c.beginPath();
    if (c.roundRect) c.roundRect(x, y, w, h, r);
    else { const q = Array.isArray(r) ? r[0] : r; c.moveTo(x + q, y); c.arcTo(x + w, y, x + w, y + h, q); c.arcTo(x + w, y + h, x, y + h, q); c.arcTo(x, y + h, x, y, q); c.arcTo(x, y, x + w, y, q); c.closePath(); }
  }
  function fs(c, fill, lw) { c.fillStyle = fill; c.fill(); c.lineWidth = lw || 2.6; c.strokeStyle = INK; c.stroke(); }
  const dot = (c, x, y, r, fill) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = fill; c.fill(); };
  const oval = (c, x, y, rx, ry, rot) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, 7); };
  function star(c, x, y, r, fill) {
    c.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
    c.closePath(); fs(c, fill, 2);
  }
  function flower(c, x, y, r, petal, mid) {
    for (let i = 0; i < 5; i++) { const a = i * 1.2566 - 1.57; dot(c, x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.78, petal); c.lineWidth = 1.2; c.strokeStyle = INK; c.stroke(); }
    dot(c, x, y, r * 0.6, mid);
  }
  function heart(c, x, y, s, fill) {
    c.beginPath(); c.moveTo(x, y + s * 0.9); c.bezierCurveTo(x - s * 1.5, y - s * 0.2, x - s * 0.6, y - s * 1.2, x, y - s * 0.35); c.bezierCurveTo(x + s * 0.6, y - s * 1.2, x + s * 1.5, y - s * 0.2, x, y + s * 0.9); c.closePath(); fs(c, fill, 2);
  }

  function bodyPath(c) {
    c.beginPath(); c.moveTo(-34, -30);
    c.bezierCurveTo(-36, -62, -24, -78, 0, -78); c.bezierCurveTo(24, -78, 36, -62, 34, -30);
    c.bezierCurveTo(36, -12, 26, -4, 0, -4); c.bezierCurveTo(-26, -4, -36, -12, -34, -30); c.closePath();
  }
  /* Paint something only inside the body outline, then redraw the outline. */
  function onBody(c, fn) { c.save(); bodyPath(c); c.clip(); fn(); c.restore(); bodyPath(c); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); }
  const shirt = (c, color, top, extra) => onBody(c, () => { c.fillStyle = color; c.fillRect(-40, top, 80, 90); if (extra) extra(); });
  function scarf(c, color, stripe) {
    rr(c, 9, -31, 12, 19, 4); fs(c, color);
    rr(c, -30, -37, 60, 11, 5.5); fs(c, color);
    if (stripe) { c.strokeStyle = stripe; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-18, -35); c.lineTo(-18, -28); c.moveTo(-4, -35); c.lineTo(-4, -28); c.moveTo(12, -19); c.lineTo(18, -19); c.stroke(); }
  }
  function hood(c, color, ears) {
    if (ears) ears();
    c.beginPath(); c.moveTo(-36, -33); c.bezierCurveTo(-40, -66, -26, -83, 0, -83); c.bezierCurveTo(26, -83, 40, -66, 36, -33); c.quadraticCurveTo(0, -25, -36, -33); c.closePath(); fs(c, color, 3);
    oval(c, 3, -47, 24, 19); fs(c, FUR, 2.6);
  }
  function capePath(c) { c.beginPath(); c.moveTo(-24, -42); c.quadraticCurveTo(-54, -22, -45, -2); c.lineTo(45, -2); c.quadraticCurveTo(54, -22, 24, -42); c.closePath(); }
  const cape = (c, color) => { capePath(c); fs(c, color, 3); };
  function wings(c, color) { [-1, 1].forEach((s) => { oval(c, s * 38, -46, 13, 20, s * 0.55); fs(c, color, 2.4); }); }
  function dome(c, w, base, peak, color) { c.beginPath(); c.moveTo(-w, base); c.bezierCurveTo(-w, peak, w, peak, w, base); c.quadraticCurveTo(0, base + 7, -w, base); c.closePath(); fs(c, color, 3); }

  /* Costumes. back: behind the body. wear: on the body, under the face. face: over the face. top: headgear (replaces a hat). */
  const COSTUMES = {
    capy: {},
    mochi: { wear: (c) => hood(c, '#FFFFFF', () => { [-1, 1].forEach((s) => { oval(c, s * 15, -94, 7.5, 17, s * 0.16); fs(c, '#FFFFFF', 3); oval(c, s * 15, -93, 3.2, 11, s * 0.16); c.fillStyle = '#FFB3C4'; c.fill(); }); }) },
    kuri: { top: (c) => { dome(c, 30, -64, -108, '#8A5A33'); c.strokeStyle = 'rgba(62,42,28,.45)'; c.lineWidth = 2; c.beginPath(); for (let i = -2; i <= 2; i++) { c.moveTo(i * 11 - 6, -70); c.lineTo(i * 11, -90); } c.stroke(); rr(c, -3, -103, 6, 10, 3); fs(c, '#6B4428', 2.4); } },
    sakura: { wear: (c) => { shirt(c, '#F7A8C0', -34, () => { c.strokeStyle = '#FFFFFF'; c.lineWidth = 4; c.beginPath(); c.moveTo(-12, -35); c.lineTo(2, -18); c.lineTo(16, -35); c.stroke(); }); flower(c, -18, -18, 4.5, '#FFFFFF', '#FFC93C'); }, face: (c) => flower(c, -23, -66, 5, '#FFB3C4', '#FFC93C') },
    matcha: { wear: (c) => { c.strokeStyle = INK; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-14, -36); c.lineTo(-20, -46); c.moveTo(14, -36); c.lineTo(22, -46); c.stroke(); rr(c, -18, -38, 36, 28, 7); fs(c, '#7DB56A'); oval(c, 0, -24, 8, 4.5, -0.5); fs(c, '#CFF0C4', 2); } },
    sora: { wear: (c) => scarf(c, '#8CCBF5', '#FFFFFF'), top: (c) => { dome(c, 33, -60, -104, '#8A5A33'); [-1, 1].forEach((s) => { rr(c, s * 34 - 6, -64, 12, 22, 6); fs(c, '#8A5A33'); }); rr(c, -24, -78, 50, 6, 3); fs(c, '#5C3A24', 2); [-9, 13].forEach((x) => { dot(c, x, -75, 9, '#BDEBFF'); c.lineWidth = 2.6; c.strokeStyle = INK; c.stroke(); dot(c, x - 3, -78, 2.2, '#FFFFFF'); }); } },
    goldie: { wear: (c) => { c.strokeStyle = '#E5674F'; c.lineWidth = 5; c.beginPath(); c.moveTo(-15, -38); c.lineTo(2, -20); c.lineTo(19, -38); c.stroke(); dot(c, 2, -15, 9, '#FFC93C'); c.lineWidth = 2.6; c.strokeStyle = INK; c.stroke(); star(c, 2, -15, 5, '#FFF3B8'); } },
    cosmo: { wear: (c) => { shirt(c, '#EEF2F8', -32, () => { c.fillStyle = '#8CCBF5'; c.fillRect(-40, -32, 80, 5); }); star(c, -15, -18, 5.5, '#FFC93C'); }, top: (c) => { dot(c, 2, -52, 38, 'rgba(190,228,255,.16)'); c.lineWidth = 4; c.strokeStyle = '#FFFFFF'; c.stroke(); c.lineWidth = 1.6; c.strokeStyle = INK; c.beginPath(); c.arc(2, -52, 40, 0, 7); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 3; c.beginPath(); c.arc(2, -52, 31, 3.5, 4.3); c.stroke(); } },
    tora: { wear: (c) => { hood(c, '#F29A3F', () => { [-1, 1].forEach((s) => { dot(c, s * 25, -78, 9, '#F29A3F'); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); dot(c, s * 25, -78, 4, '#5A3214'); }); }); c.strokeStyle = '#5A3214'; c.lineWidth = 4; c.beginPath(); [-11, 2, 15].forEach((x) => { c.moveTo(x, -80); c.lineTo(x, -71); }); c.moveTo(-32, -52); c.lineTo(-25, -50); c.moveTo(33, -52); c.lineTo(28, -50); c.stroke(); } },
    kai: { wear: (c) => { rr(c, -43, -31, 86, 20, 10); c.save(); c.clip(); c.fillStyle = '#5EC6C8'; c.fillRect(-44, -32, 88, 22); c.fillStyle = '#FFFFFF'; [-34, -10, 14, 38].forEach((x) => c.fillRect(x - 6, -32, 12, 22)); c.restore(); rr(c, -43, -31, 86, 20, 10); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); } },
    ember: { back: (c) => { [-1, 1].forEach((s) => { c.beginPath(); c.moveTo(s * 26, -44); c.lineTo(s * 52, -62); c.lineTo(s * 48, -44); c.lineTo(s * 54, -30); c.lineTo(s * 28, -30); c.closePath(); fs(c, '#F4925A', 3); }); }, wear: (c) => hood(c, '#E5503A', () => { [-1, 1].forEach((s) => { c.beginPath(); c.moveTo(s * 10, -80); c.lineTo(s * 17, -98); c.lineTo(s * 24, -78); c.closePath(); fs(c, '#FFF1C9', 3); }); }) },
    luna: { top: (c) => { c.beginPath(); c.moveTo(-27, -72); c.bezierCurveTo(-24, -104, 10, -112, 30, -86); c.quadraticCurveTo(38, -78, 36, -68); c.quadraticCurveTo(20, -84, 27, -72); c.closePath(); fs(c, '#3A4680', 3); rr(c, -30, -79, 60, 11, 5.5); fs(c, '#FFFFFF'); dot(c, 36, -64, 6.5, '#FFE58A'); c.lineWidth = 2.4; c.strokeStyle = INK; c.stroke(); dot(c, -4, -92, 1.8, '#FFE58A'); dot(c, 12, -96, 1.4, '#FFE58A'); } },
    bamboo: { wear: (c) => hood(c, '#FFFFFF', () => { [-1, 1].forEach((s) => { dot(c, s * 26, -79, 10, '#3B3B3F'); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); }); }) },
    minty: { top: (c) => { rr(c, -17, -84, 34, 10, 5); fs(c, '#A8E6CF'); dot(c, 0, -92, 15, '#A8E6CF'); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); [[-6, -96], [5, -89], [-2, -86], [8, -99]].forEach((d) => dot(c, d[0], d[1], 2, '#6B4428')); c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(3, -108); c.quadraticCurveTo(8, -116, 13, -114); c.stroke(); dot(c, 2, -108, 4.5, '#E5503A'); c.lineWidth = 2; c.strokeStyle = INK; c.stroke(); } },
    fern: { wear: (c) => { hood(c, '#5DAA69', () => { oval(c, -7, -90, 11, 6, 0.6); fs(c, '#86CF6E', 2.6); oval(c, 9, -90, 11, 6, -0.6); fs(c, '#86CF6E', 2.6); }); c.strokeStyle = '#3B7A46'; c.lineWidth = 2; c.beginPath(); c.moveTo(-13, -94); c.lineTo(-2, -86); c.moveTo(15, -94); c.lineTo(4, -86); c.stroke(); } },
    bolt: { wear: (c) => { rr(c, -22, -40, 44, 31, 6); fs(c, '#C7CFD8', 3); rr(c, -16, -35, 20, 10, 3); fs(c, '#8FE0DC', 2); dot(c, 12, -30, 3.4, '#E5503A'); dot(c, -11, -17, 3, '#FFC93C'); dot(c, -1, -17, 3, '#86CF6E'); dot(c, 9, -17, 3, '#8CCBF5'); }, top: (c) => { c.strokeStyle = INK; c.lineWidth = 2.6; [-1, 1].forEach((s) => { c.beginPath(); c.moveTo(s * 9, -78); c.lineTo(s * 14, -96); c.stroke(); dot(c, s * 14, -98, 4.4, '#E5503A'); c.lineWidth = 2.2; c.strokeStyle = INK; c.stroke(); c.lineWidth = 2.6; }); rr(c, -16, -82, 32, 7, 3.5); fs(c, '#C7CFD8'); } },
    iris: { wear: (c) => { onBody(c, () => { ['#FF8A8A', '#FFC078', '#FFE873', '#9BE29A', '#8CCBF5', '#C3A6F0'].forEach((col, i) => { c.fillStyle = col; c.fillRect(-40, -35 + i * 5.4, 80, 5.6); }); }); }, top: (c) => { c.lineWidth = 5; ['#FF8A8A', '#FFE873', '#8CCBF5'].forEach((col, i) => { c.strokeStyle = col; c.beginPath(); c.arc(0, -78, 22 - i * 5, Math.PI, 0); c.stroke(); }); c.lineWidth = 2; c.strokeStyle = INK; c.beginPath(); c.arc(0, -78, 24.5, Math.PI, 0); c.stroke(); c.beginPath(); c.arc(0, -78, 9.5, Math.PI, 0); c.stroke(); [-1, 1].forEach((sd) => { dot(c, sd * 17, -77, 7, '#FFFFFF'); c.lineWidth = 2; c.strokeStyle = INK; c.stroke(); dot(c, sd * 25, -76, 5, '#FFFFFF'); c.stroke(); }); } },
    momo: { top: (c) => { dot(c, 0, -89, 13, '#FFB59A'); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); c.lineWidth = 2; c.beginPath(); c.moveTo(0, -101); c.quadraticCurveTo(-5, -90, 0, -78); c.stroke(); oval(c, 9, -102, 7, 3.6, -0.5); fs(c, '#6DB35A', 2); } },
    yuki: { wear: (c) => scarf(c, '#FFFFFF', '#6FA8DC'), top: (c) => { dome(c, 30, -68, -112, '#6FA8DC'); rr(c, -32, -76, 64, 12, 6); fs(c, '#FFFFFF'); dot(c, 0, -102, 7.5, '#FFFFFF'); c.lineWidth = 2.6; c.strokeStyle = INK; c.stroke(); } },
    shinobi: { wear: (c) => shirt(c, '#4A4A55', -35, () => { c.fillStyle = '#E5503A'; c.fillRect(-40, -22, 80, 6); }), face: (c) => { [[-38, -70, -50, -78], [-38, -66, -52, -64]].forEach((d) => { c.beginPath(); c.moveTo(-30, -68); c.lineTo(d[2], d[3]); c.lineTo(d[2] + 3, d[3] + 7); c.closePath(); fs(c, '#E5503A', 2.2); }); rr(c, -32, -71, 64, 8, 4); fs(c, '#E5503A'); } },
    moo: { wear: (c) => { hood(c, '#FFFFFF', () => { [-1, 1].forEach((s) => { c.beginPath(); c.moveTo(s * 9, -80); c.quadraticCurveTo(s * 12, -94, s * 20, -94); c.quadraticCurveTo(s * 18, -84, s * 22, -78); c.closePath(); fs(c, '#FFF1C9'); oval(c, s * 35, -66, 9, 5.5, s * 0.5); fs(c, '#FFB3C4'); }); }); oval(c, -19, -74, 8, 5, -0.4); c.fillStyle = '#3B3B3F'; c.fill(); oval(c, 25, -66, 5, 7, 0.3); c.fill(); } },
    bizzy: { back: (c) => wings(c, 'rgba(255,255,255,.9)'), wear: (c) => shirt(c, '#FFD23F', -36, () => { c.fillStyle = '#5A3D14'; c.fillRect(-40, -28, 80, 7); c.fillRect(-40, -14, 80, 7); }), top: (c) => { c.strokeStyle = INK; c.lineWidth = 2.6; [-1, 1].forEach((s) => { c.beginPath(); c.moveTo(s * 8, -77); c.quadraticCurveTo(s * 8, -92, s * 17, -95); c.stroke(); dot(c, s * 18, -96, 4, '#5A3D14'); }); } },
    zigzag: { back: (c) => cape(c, '#7B5BC4'), top: (c) => { c.beginPath(); c.moveTo(-21, -74); c.lineTo(5, -120); c.lineTo(23, -74); c.closePath(); fs(c, '#7B5BC4', 3); oval(c, 0, -74, 35, 7); fs(c, '#7B5BC4', 3); c.strokeStyle = '#FFC93C'; c.lineWidth = 3; c.beginPath(); c.moveTo(-17, -82); [[-11, -88], [-5, -82], [1, -88], [7, -82], [13, -88], [19, -82]].forEach((p) => c.lineTo(p[0], p[1])); c.stroke(); star(c, 4, -100, 5, '#FFC93C'); } },
    berry: { top: (c) => { dome(c, 31, -62, -110, '#EE4B5A'); [[-16, -72], [0, -78], [16, -72], [-8, -88], [9, -88], [-22, -84], [23, -84]].forEach((d) => { oval(c, d[0], d[1], 1.8, 2.6); c.fillStyle = '#FFE58A'; c.fill(); }); [-1.1, -0.35, 0.35, 1.1].forEach((a) => { oval(c, Math.sin(a) * 9, -97 + Math.abs(a) * 2, 9, 4.2, a + 1.57); fs(c, '#6DB35A', 2); }); rr(c, -2, -106, 4, 8, 2); fs(c, '#4E9A44', 2); } },
    lila: { back: (c) => { [-1, 1].forEach((s) => { oval(c, s * 40, -52, 14, 19, s * 0.6); fs(c, 'rgba(213,197,246,.92)', 2.4); oval(c, s * 38, -26, 10, 13, s * -0.5); fs(c, 'rgba(213,197,246,.92)', 2.4); }); }, wear: (c) => { c.strokeStyle = INK; c.lineWidth = 2.6; c.beginPath(); c.moveTo(32, -30); c.lineTo(45, -60); c.stroke(); star(c, 46, -64, 7.5, '#FFC93C'); } },
    smore: { wear: (c) => { c.beginPath(); c.moveTo(-15, -38); c.lineTo(19, -38); c.lineTo(2, -20); c.closePath(); fs(c, '#E5503A'); }, top: (c) => { c.beginPath(); c.arc(-15, -96, 12, 2.2, 5.2); c.arc(0, -103, 14, 3.6, 5.9); c.arc(15, -96, 12, 4.2, 0.95); c.closePath(); fs(c, '#FFFFFF', 3); rr(c, -21, -90, 42, 14, 3); fs(c, '#FFFFFF', 3); } },
    lovey: { wear: (c) => { [-1, 1].forEach((s) => { c.beginPath(); c.moveTo(3, -31); c.lineTo(3 + s * 13, -38); c.lineTo(3 + s * 13, -24); c.closePath(); fs(c, '#FF7F9C'); }); dot(c, 3, -31, 3.6, '#FFB3C4'); c.lineWidth = 2; c.strokeStyle = INK; c.stroke(); }, face: (c) => { c.strokeStyle = INK; c.lineWidth = 2.2; c.beginPath(); c.moveTo(-1, -53); c.lineTo(7, -53); c.stroke(); heart(c, -8, -53, 7, 'rgba(255,127,156,.92)'); heart(c, 16, -53, 7, 'rgba(255,127,156,.92)'); } },
    boo: { wear: (c) => { c.beginPath(); c.moveTo(-40, -8); c.bezierCurveTo(-44, -70, -26, -86, 0, -86); c.bezierCurveTo(26, -86, 44, -70, 40, -8); [[30, -16], [20, -8], [10, -16], [0, -8], [-10, -16], [-20, -8], [-30, -16], [-40, -8]].forEach((p, i, a) => { const q = i ? a[i - 1] : [40, -8]; c.quadraticCurveTo((q[0] + p[0]) / 2, i % 2 ? p[1] - 4 : p[1] + 4, p[0], p[1]); }); c.closePath(); fs(c, '#FFFFFF', 3); oval(c, 3, -47, 24, 19); fs(c, FUR, 2.6); }, noArms: true }
  };

  function drawHat(c, hat) {
    c.lineJoin = 'round';
    if (hat === 'yuzu') { dot(c, 0, -87, 10.5, '#FFC93C'); c.lineWidth = 2.6; c.strokeStyle = INK; c.stroke(); oval(c, 7, -98, 6.5, 3.4, -0.6); fs(c, '#6DB35A', 2); }
    else if (hat === 'towel') { rr(c, -17, -86, 34, 11, 4.5); fs(c, '#FFFFFF'); c.strokeStyle = '#5EC6C8'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-14, -80); c.lineTo(14, -80); c.stroke(); }
    else if (hat === 'straw') { oval(c, 0, -76, 31, 6.5); fs(c, '#F3D58A'); c.beginPath(); c.moveTo(-17, -77); c.bezierCurveTo(-16, -104, 16, -104, 17, -77); c.closePath(); fs(c, '#F3D58A'); c.strokeStyle = '#E5674F'; c.lineWidth = 4; c.beginPath(); c.moveTo(-15, -81); c.lineTo(15, -81); c.stroke(); }
    else if (hat === 'flower') { flower(c, -15, -78, 4.6, '#FF9EB0', '#E58A2E'); flower(c, 0, -83, 4.6, '#FFFFFF', '#E58A2E'); flower(c, 15, -78, 4.6, '#FFC93C', '#E58A2E'); }
    else if (hat === 'bow') { [-1, 1].forEach((s) => { c.beginPath(); c.moveTo(0, -84); c.lineTo(s * 17, -95); c.lineTo(s * 17, -73); c.closePath(); fs(c, '#FF7F9C'); }); dot(c, 0, -84, 5, '#FFB3C4'); c.lineWidth = 2.2; c.strokeStyle = INK; c.stroke(); }
    else if (hat === 'crown') { c.beginPath(); c.moveTo(-17, -76); c.lineTo(-19, -96); c.lineTo(-9, -86); c.lineTo(0, -101); c.lineTo(9, -86); c.lineTo(19, -96); c.lineTo(17, -76); c.closePath(); fs(c, '#FFC93C'); dot(c, 0, -83, 3, '#E5674F'); }
  }

  /* o: {face: 1|-1, costume, hat, run (phase), air, happy, sad, sit} */
  function draw(c, x, y, s, o) {
    o = o || {};
    const cos = COSTUMES[o.costume] || COSTUMES.capy, t = o.run || 0, air = !!o.air;
    c.save(); c.translate(x, y); c.scale(s * (o.face || 1), s);
    c.lineJoin = 'round'; c.lineCap = 'round';
    if (t && !air) { c.translate(0, -Math.abs(Math.sin(t)) * 2.5); c.rotate(Math.sin(t) * 0.06); }
    if (air) c.scale(0.96, 1.04);
    if (cos.back) cos.back(c, o);
    if (!o.sit) [-1, 1].forEach((sd) => { const lift = air ? 3 : t ? Math.max(0, Math.sin(t + (sd > 0 ? Math.PI : 0))) * 4 : 0; oval(c, sd * 15, -3 - lift, 11, 6.5); fs(c, FUR_D); });
    [-1, 1].forEach((sd) => { dot(c, sd * 22, -74, 8, FUR); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); dot(c, sd * 22, -74, 3.8, FUR_D); });
    bodyPath(c); fs(c, FUR, 3);
    oval(c, 2, -22, 19, 14); c.fillStyle = 'rgba(255,236,208,.3)'; c.fill();
    if (!cos.noArms) [-1, 1].forEach((sd) => { if (air) oval(c, sd * 33, -46, 6, 10, sd * 0.6); else oval(c, sd * 32, -29, 6, 10, sd * -0.3 + (t ? Math.sin(t + sd) * 0.25 : 0)); fs(c, FUR); });
    if (cos.wear) cos.wear(c, o);
    // face, nudged toward the way the capybara is facing
    oval(c, 4, -41, 13, 9.5); c.fillStyle = MUZ; c.fill();
    oval(c, 4, -46, 4.4, 2.9); c.fillStyle = NOSE; c.fill();
    c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(4, -43); c.lineTo(4, -40.5); c.moveTo(-1.5, -38.5); c.quadraticCurveTo(1.5, -36.5, 4, -40.5); c.quadraticCurveTo(6.5, -36.5, 9.5, -38.5); c.stroke();
    oval(c, -16, -42, 5, 3.2); c.fillStyle = 'rgba(255,125,140,.6)'; c.fill(); oval(c, 24, -42, 5, 3.2); c.fill();
    c.strokeStyle = INK; c.lineWidth = 2.4;
    [-8, 16].forEach((ex) => {
      if (o.happy) { c.beginPath(); c.arc(ex, -51, 3.6, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
      else if (o.sad) { const d = ex < 0 ? 1 : -1; c.beginPath(); c.moveTo(ex - 3 * d, -55); c.lineTo(ex + 3 * d, -52); c.lineTo(ex - 3 * d, -49); c.stroke(); }
      else { dot(c, ex, -52, 2.9, INK); dot(c, ex + 1, -53, 1, '#FFFFFF'); }
    });
    if (cos.face) cos.face(c, o);
    if (cos.top) cos.top(c, o); else if (o.hat && o.hat !== 'none') drawHat(c, o.hat);
    c.restore();
  }

  G.CapyArt = { draw, COSTUMES, hatShows: (id) => !(COSTUMES[id] && COSTUMES[id].top) };
})(typeof window !== 'undefined' ? window : globalThis);
