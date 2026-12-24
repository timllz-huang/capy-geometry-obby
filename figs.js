'use strict';
/* Small diagrams for the fact cards. Each returns an SVG string (viewBox 120 x 84). */
(function (G) {
  const n1 = (v) => (Math.round(v * 10) / 10);
  const pts = (a) => a.map((p) => n1(p[0]) + ',' + n1(p[1])).join(' ');
  const poly = (a, cls) => `<polygon points="${pts(a)}" class="${cls || 'shape'}"/>`;
  const open = (a, cls) => `<polyline points="${pts(a)}" class="${cls || 'mark'}"/>`;
  const line = (x1, y1, x2, y2, cls) => `<line x1="${n1(x1)}" y1="${n1(y1)}" x2="${n1(x2)}" y2="${n1(y2)}" class="${cls || 'stroke'}"/>`;
  const text = (x, y, s, cls) => `<text x="${x}" y="${y}" class="${cls || 'lbl'}">${s}</text>`;
  const circ = (x, y, r, cls) => `<circle cx="${x}" cy="${y}" r="${r}" class="${cls || 'shape'}"/>`;
  const reg = (n, cx, cy, r, rot) => Array.from({ length: n }, (_, i) => {
    const a = ((rot == null ? -90 : rot) + i * 360 / n) * Math.PI / 180;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });
  const arc = (cx, cy, r, a0, a1, cls) => {
    const p = (a) => [cx + r * Math.cos(a * Math.PI / 180), cy + r * Math.sin(a * Math.PI / 180)];
    const s = p(a0), e = p(a1);
    return `<path d="M${n1(s[0])} ${n1(s[1])} A${r} ${r} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} 1 ${n1(e[0])} ${n1(e[1])}" class="${cls || 'mark'}"/>`;
  };
  const box = (x, y, w, h, d) =>
    poly([[x, y], [x + d, y - d], [x + w + d, y - d], [x + w, y]], 'shape2') +
    poly([[x + w, y], [x + w + d, y - d], [x + w + d, y + h - d], [x + w, y + h]], 'shape2') +
    poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];

  const F = {
    't-full': () => circ(60, 42, 28) + poly([[60, 9], [68, 14], [60, 19]], 'solid') + text(60, 47, '360°', 'big'),
    't-half': () => line(18, 58, 102, 58) + arc(60, 58, 26, 180, 360) + circ(60, 58, 3, 'solid') + text(60, 50, '180°'),
    't-quarter': () => line(38, 66, 38, 14) + line(38, 66, 98, 66) + open([[38, 52], [52, 52], [52, 66]]) + text(76, 44, '90°', 'big'),
    't-types': () => open([[48, 64], [12, 64], [42, 34]], 'stroke') + text(30, 79, 'acute', 'sm') + open([[110, 64], [80, 64], [62, 36]], 'stroke') + text(90, 79, 'obtuse', 'sm'),
    't-clock': () => circ(60, 42, 31) + reg(12, 60, 42, 26).map((p, i) => { const q = reg(12, 60, 42, 30)[i]; return line(p[0], p[1], q[0], q[1], 'thin'); }).join('') + line(60, 42, 60, 20) + line(60, 42, 71, 23) + circ(60, 42, 2.5, 'solid') + text(60, 62, '30°'),
    't-point': () => line(60, 44, 60, 12) + line(60, 44, 96, 64) + line(60, 44, 24, 64) + circ(60, 44, 12, 'ring') + circ(60, 44, 3, 'solid') + text(94, 26, '360°'),
    'tri-sum': () => poly([[16, 70], [104, 70], [44, 14]]) + arc(16, 70, 13, -63, 0) + arc(104, 70, 13, 180, 223) + arc(44, 14, 12, 43, 117) + text(56, 58, '180°'),
    'tri-equi': () => poly(reg(3, 60, 50, 36)) + text(60, 56, '60°', 'big'),
    'tri-iso': () => poly([[60, 10], [92, 72], [28, 72]]) + line(40, 38, 48, 44, 'mark') + line(80, 38, 72, 44, 'mark') + arc(28, 72, 12, -63, 0) + arc(92, 72, 12, 180, 243),
    'tri-right': () => poly([[28, 12], [28, 70], [100, 70]]) + open([[28, 57], [41, 57], [41, 70]]) + text(52, 52, '90°', 'sm'),
    'tri-scalene': () => poly([[14, 66], [106, 66], [80, 20]]) + text(60, 80, '9 cm', 'sm') + text(38, 38, '7 cm', 'sm') + text(104, 42, '5 cm', 'sm'),
    'quad-sum': () => poly([[18, 22], [86, 10], [104, 60], [28, 66]]) + line(18, 22, 104, 60, 'dash') + text(60, 81, '2 triangles = 360°', 'sm'),
    'poly-sum': () => poly(reg(5, 60, 45, 34)) + text(60, 51, '540°', 'big'),
    'poly-names': () => poly(reg(5, 22, 36, 17)) + poly(reg(6, 60, 36, 17, 0)) + poly(reg(8, 98, 36, 17, 22.5)) + text(22, 76, '5') + text(60, 76, '6') + text(98, 76, '8'),
    'quad-props': () => poly([[6, 22], [34, 22], [34, 50], [6, 50]]) + poly([[60, 14], [76, 36], [60, 58], [44, 36]]) + poly([[90, 24], [106, 24], [116, 50], [80, 50]]) + text(20, 72, 'square', 'xs') + text(60, 72, 'rhombus', 'xs') + text(98, 72, 'trapezium', 'xs'),
    'poly-regular': () => poly(reg(6, 60, 42, 34, 0)) + text(60, 48, '120°', 'big'),
    'sym-line': () => poly([[57, 42], [30, 12], [12, 28], [26, 44], [14, 62], [38, 72]]) + poly([[63, 42], [90, 12], [108, 28], [94, 44], [106, 62], [82, 72]]) + line(60, 4, 60, 80, 'dash'),
    'sym-regular': () => { const v = reg(5, 60, 45, 34); return poly(v) + v.map((p, i) => { const m = mid(v[(i + 2) % 5], v[(i + 3) % 5]); return line(p[0], p[1], m[0], m[1], 'dash'); }).join(''); },
    'sym-rect': () => poly([[18, 20], [102, 20], [102, 64], [18, 64]]) + line(60, 10, 60, 74, 'dash') + line(8, 42, 112, 42, 'dash'),
    'sym-other': () => poly([[32, 8], [50, 32], [32, 76], [14, 32]]) + line(32, 2, 32, 82, 'dash') + poly([[72, 24], [114, 24], [102, 60], [60, 60]]) + text(87, 47, '0'),
    'sym-circle': () => circ(60, 42, 31) + [0, 45, 90, 135].map((a) => { const r = a * Math.PI / 180; return line(60 - 37 * Math.cos(r), 42 - 37 * Math.sin(r), 60 + 37 * Math.cos(r), 42 + 37 * Math.sin(r), 'dash'); }).join(''),
    'sol-words': () => box(18, 30, 38, 38, 14) + line(70, 16, 70, 54, 'hot') + circ(70, 16, 4, 'solid') + text(37, 53, 'face', 'sm') + text(96, 19, 'vertex', 'sm') + text(92, 42, 'edge', 'sm'),
    'sol-cube': () => box(34, 30, 40, 40, 16),
    'sol-triprism': () => poly([[38, 34], [84, 20], [102, 52], [56, 66]], 'shape2') + poly([[20, 66], [56, 66], [38, 34]]),
    'sol-pyr': () => poly([[76, 64], [100, 48], [58, 10]], 'shape2') + poly([[20, 64], [76, 64], [58, 10]]),
    'sol-prism': () => {
      const t = [0, 60, 120, 180, 240, 300].map((a) => [60 + 32 * Math.cos(a * Math.PI / 180), 22 + 11 * Math.sin(a * Math.PI / 180)]), b = t.map((p) => [p[0], p[1] + 40]);
      return poly([t[0], b[0], b[1], b[2], b[3], t[3], t[2], t[1]]) + poly(t, 'shape2') + line(t[1][0], t[1][1], b[1][0], b[1][1]) + line(t[2][0], t[2][1], b[2][0], b[2][1]);
    },
    'sol-curved': () => '<path d="M32 22 L32 62 A28 10 0 0 0 88 62 L88 22 Z" class="shape"/><ellipse cx="60" cy="22" rx="28" ry="10" class="shape2"/>',
    'sol-euler': () => text(60, 38, 'F + V − E', 'big') + text(60, 62, '= 2', 'big'),
    'boss-paint': () => box(32, 30, 42, 42, 15) + line(46, 30, 46, 72, 'thin') + line(60, 30, 60, 72, 'thin') + line(32, 44, 74, 44, 'thin') + line(32, 58, 74, 58, 'thin') + line(46, 30, 61, 15, 'thin') + line(60, 30, 75, 15, 'thin') + line(37, 25, 79, 25, 'thin') + line(42, 20, 84, 20, 'thin') + line(74, 44, 89, 29, 'thin') + line(74, 58, 89, 43, 'thin') + line(79, 25, 79, 67, 'thin') + line(84, 20, 84, 62, 'thin'),
    'boss-join': () => box(12, 34, 76, 36, 14) + line(50, 34, 50, 70, 'dash') + line(50, 34, 64, 20, 'dash'),
    'boss-scale': () => poly([[8, 70], [38, 70], [16, 46]]) + poly([[50, 70], [110, 70], [66, 22]]) + text(34, 36, '× 2')
  };

  /* Number and word lands: a small card with the key idea written large. */
  const card = (big, small, size) => `<rect x="5" y="8" width="110" height="68" rx="13" class="shape2"/><text x="60" y="${small ? 43 : 50}" style="font-size:${size || 21}px">${big}</text>` + (small ? `<text x="60" y="63" style="font-size:10.5px">${small}</text>` : '');
  Object.assign(F, {
    'r-simplify': () => card('6:9 = 2:3', 'divide both by 3', 17), 'r-share': () => card('2 : 3', '5 equal parts'), 'r-equiv': () => card('1:2 = 4:8', 'times both by 4', 17),
    'r-part': () => card('2:3 → 2/5', 'part out of whole', 17), 'r-rate': () => card('1 → many', 'find one first', 18),
    'p-add': () => card('3, 7, 11, 15', 'gap of 4 each time', 16), 'p-mult': () => card('2, 6, 18, 54', 'times 3 each time', 16), 'p-square': () => card('1, 4, 9, 16', 'n × n', 17),
    'p-nth': () => card('10th term', '9 jumps from the start', 17), 'p-grow': () => card('1, 3, 6, 10', 'gaps: 2, 3, 4…', 17),
    'e-one': () => card('x + 5 = 12', 'undo: 12 − 5', 17), 'e-two': () => card('3x + 2 = 14', 'undo + first, then ×', 16), 'e-order': () => card('2 + 3 × 4', '× before +', 18),
    'e-word': () => card('? → 2x + 3', 'work backwards', 17), 'e-balance': () => card('= both sides', 'do the same to each', 17),
    'd-mean': () => card('total ÷ count', 'the fair share', 16), 'd-median': () => card('2, 5, 7, 8, 9', 'the middle one: 7', 16), 'd-mode': () => card('4, 6, 6, 6, 9', 'most often: 6', 16),
    'd-range': () => card('big − small', 'how spread out', 17), 'd-missing': () => card('mean × count', 'then take away', 16),
    'w-prefix': () => card('re + build', 'build again', 18), 'w-link': () => card('however', 'shows a contrast', 19), 'w-same': () => card('vast = huge', 'nearly the same', 17),
    'w-opposite': () => card('vast ≠ tiny', 'the opposite', 17), 'w-clue': () => card('The ___ cat', 'read the clues', 17)
  });

  G.CapyFig = (id) => `<svg viewBox="0 0 120 84" class="fig" aria-hidden="true" focusable="false">${F[id] ? F[id]() : ''}</svg>`;
})(typeof window !== 'undefined' ? window : globalThis);
