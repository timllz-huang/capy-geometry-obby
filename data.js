'use strict';
/* Capy's Geometry Obby: zones, facts and question bank.
   Each fact has a rule (what to memorise), a tip (how to remember it)
   and question makers. A maker returns {q, a, w:[three wrong answers]}. */
(function (G) {
  const rnd = { f: Math.random };
  const int = (a, b) => a + Math.floor(rnd.f() * (b - a + 1));
  const step = (a, b, s) => a + s * int(0, Math.floor((b - a) / s));
  const pick = (arr) => arr[Math.floor(rnd.f() * arr.length)];
  const shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd.f() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  const deg = (n) => n + '°';
  const cm = (n) => n + ' cm';
  const plain = (n) => String(n);

  // Static question.
  const S = (q, a, w1, w2, w3) => () => ({ q, a, w: [w1, w2, w3] });
  // Numeric question: picks three distinct plausible wrong numbers.
  function N(q, correct, cands, fmt) {
    fmt = fmt || deg;
    const seen = new Set([correct]);
    const out = [];
    for (const c of cands) {
      if (Number.isFinite(c) && c > 0 && Math.round(c) === c && !seen.has(c)) { seen.add(c); out.push(c); }
    }
    const picked = shuffle(out).slice(0, 3);
    let d = 5;
    while (picked.length < 3) {
      for (const c of [correct + d, correct - d]) {
        if (picked.length < 3 && c > 0 && !seen.has(c)) { seen.add(c); picked.push(c); }
      }
      d += 5;
    }
    return { q, a: fmt(correct), w: picked.map(fmt) };
  }

  const ZONES = [
    { id: 'turns', name: 'Turn Meadow', sub: 'Turns and angle types' },
    { id: 'tri', name: 'Triangle Falls', sub: 'Angles inside triangles' },
    { id: 'poly', name: 'Polygon Bridge', sub: 'Shapes with four sides or more' },
    { id: 'sym', name: 'Mirror Lake', sub: 'Lines of symmetry' },
    { id: 'solid', name: 'Crystal Cave', sub: 'Faces, edges and vertices' },
    { id: 'boss', name: 'Steam Summit', sub: 'Boss course: everything mixed' }
  ];

  const POLY = [[4, 'quadrilateral', 'a quadrilateral'], [5, 'pentagon', 'a pentagon'], [6, 'hexagon', 'a hexagon'],
    [7, 'heptagon', 'a heptagon'], [8, 'octagon', 'an octagon'], [10, 'decagon', 'a decagon']];
  const cap = (s) => s[0].toUpperCase() + s.slice(1);
  const SOLIDS = [['cube', 6, 12, 8], ['triangular prism', 5, 9, 6], ['square pyramid', 5, 8, 5],
    ['triangular pyramid', 4, 6, 4], ['pentagonal prism', 7, 15, 10], ['hexagonal prism', 8, 18, 12]];
  const PAINT27 = 'A painted cube is cut into 27 small cubes (3 by 3 by 3). ';
  const PAINT64 = 'A painted cube is cut into 64 small cubes (4 by 4 by 4). ';
  const GLUE = 'Two identical cubes are glued together face to face. ';

  const FACTS = [
    /* ---------- Turn Meadow ---------- */
    { id: 't-full', zone: 'turns', title: 'Full turn', rule: 'A full turn is 360°.',
      tip: 'Spin all the way round and you face the same way again.',
      qs: [
        S('Capy spins one full turn on the spot. How many degrees is that?', '360°', '180°', '90°', '100°'),
        S('How many right angles fit into one full turn?', '4', '2', '3', '6'),
        S('Capy makes two half turns in a row. How far has she turned altogether?', '360°', '180°', '270°', '90°'),
        S('How many quarter turns make one full turn?', '4', '2', '3', '8')
      ] },
    { id: 't-half', zone: 'turns', title: 'Half turn', rule: 'A half turn is 180°. Angles on a straight line add to 180°.',
      tip: 'A half turn points you backwards, along a straight line.',
      qs: [
        S('How many degrees are in a half turn?', '180°', '90°', '360°', '270°'),
        S('Capy faces North, then makes a half turn. Which way does she face now?', 'South', 'East', 'West', 'North'),
        S('Two right angles placed side by side make…', 'A straight line', 'A full turn', 'An acute angle', 'A quarter turn'),
        () => { const a = step(25, 155, 5); return N(`Two angles sit side by side on a straight line. One is ${a}°. What is the other?`, 180 - a, [360 - a, 90 - a, 190 - a, 170 - a, a]); }
      ] },
    { id: 't-quarter', zone: 'turns', title: 'Quarter turn', rule: 'A quarter turn is 90°, a right angle. Three quarter turns make 270°.',
      tip: 'The corner of a book is a quarter turn.',
      qs: [
        S('How many degrees are in a quarter turn?', '90°', '45°', '180°', '25°'),
        S('Capy faces North and turns clockwise to face East. How far did she turn?', '90°', '180°', '270°', '45°'),
        S('Capy faces North and turns clockwise until she faces West. How far did she turn?', '270°', '90°', '180°', '360°'),
        S('How many degrees are in three quarter turns?', '270°', '180°', '300°', '75°'),
        S('Capy faces East and makes a quarter turn anticlockwise. Which way does she face?', 'North', 'South', 'West', 'East'),
        S('Capy faces South and makes a quarter turn clockwise. Which way does she face?', 'West', 'East', 'North', 'South')
      ] },
    { id: 't-types', zone: 'turns', title: 'Angle types', rule: 'Acute is less than 90°. Obtuse is between 90° and 180°. Reflex is more than 180°.',
      tip: 'A-cute angle is a cute little one.',
      qs: [
        () => {
          const kind = pick(['Acute', 'Obtuse', 'Reflex', 'Right']);
          const n = kind === 'Acute' ? step(10, 85, 5) : kind === 'Obtuse' ? step(95, 175, 5) : kind === 'Reflex' ? step(190, 350, 10) : 90;
          return { q: `What type of angle is ${n}°?`, a: kind, w: ['Acute', 'Obtuse', 'Reflex', 'Right'].filter((k) => k !== kind) };
        },
        S('Which of these angles is obtuse?', '120°', '60°', '90°', '200°'),
        S('Which of these angles is acute?', '75°', '95°', '180°', '270°'),
        S('Which of these angles is reflex?', '210°', '170°', '90°', '45°'),
        S('An angle is bigger than a right angle but smaller than a straight line. What type is it?', 'Obtuse', 'Acute', 'Reflex', 'Right')
      ] },
    { id: 't-clock', zone: 'turns', title: 'Clock angles', rule: 'Each hour on a clock face is 30°, because 360° ÷ 12 = 30°.',
      tip: 'Count the hours between the hands, then multiply by 30.',
      qs: [
        () => { const s = int(1, 12), k = int(1, 9), e = ((s + k - 1) % 12) + 1; return N(`The minute hand moves from the ${s} to the ${e} on a clock face. How many degrees does it turn?`, 30 * k, [15 * k, 10 * k, 60 * k, 30 * k + 30, 30 * k - 30, 5 * k]); },
        S('What angle do the hands of a clock make at 3 o\'clock?', '90°', '30°', '45°', '180°'),
        S('What angle do the hands of a clock make at 6 o\'clock?', '180°', '90°', '60°', '360°'),
        S('What is the smaller angle between the clock hands at 1 o\'clock?', '30°', '10°', '60°', '15°'),
        S('What is the smaller angle between the clock hands at 4 o\'clock?', '120°', '40°', '90°', '150°'),
        S('How many degrees does the minute hand turn in 15 minutes?', '90°', '15°', '45°', '60°')
      ] },
    { id: 't-point', zone: 'turns', title: 'Around a point', rule: 'Angles all the way around a point add to 360°.',
      tip: 'Around a point is one full turn.',
      qs: [
        S('Angles that meet all the way around a point add up to…', '360°', '180°', '90°', '540°'),
        S('Four equal angles meet at a point and fill the whole turn. How big is each one?', '90°', '60°', '45°', '180°'),
        S('Six equal angles fill a full turn around a point. How big is each one?', '60°', '30°', '90°', '45°'),
        () => { const a = step(80, 150, 5), b = step(70, 140, 5), c = 360 - a - b; return N(`Three angles meet around a point. Two of them are ${a}° and ${b}°. What is the third?`, c, [180 - (a + b - 180), c + 10, c - 10, 360 - a, 360 - b, c + 20]); }
      ] },

    /* ---------- Triangle Falls ---------- */
    { id: 'tri-sum', zone: 'tri', title: 'Triangle total', rule: 'The three angles of any triangle add to 180°.',
      tip: 'Tear off the three corners and they line up to make a straight line.',
      qs: [
        S('What do the three angles of any triangle add up to?', '180°', '360°', '90°', '270°'),
        S('Can a triangle have two right angles?', 'No, never', 'Yes, always', 'Only big ones', 'Only isosceles ones'),
        () => { const a = step(25, 95, 5), b = step(25, 150 - a, 5), c = 180 - a - b; return N(`A triangle has angles of ${a}° and ${b}°. What is the third angle?`, c, [360 - a - b, a + b, c + 10, c - 10, 90 - a, c + 20]); },
        () => { const a = step(35, 80, 5), b = step(30, 60, 5), c = 180 - a - b; return N(`Two angles of a triangle are ${a}° and ${b}°. How big is the last angle?`, c, [360 - a - b, a + b, c + 10, c - 10, c + 15]); }
      ] },
    { id: 'tri-equi', zone: 'tri', title: 'Equilateral triangle', rule: 'An equilateral triangle has 3 equal sides and 3 angles of 60°.',
      tip: 'Equi means equal: 180° shared 3 ways is 60°.',
      qs: [
        S('How big is each angle in an equilateral triangle?', '60°', '90°', '45°', '180°'),
        S('A triangle has three equal sides. What is it called?', 'Equilateral', 'Isosceles', 'Scalene', 'Right-angled'),
        S('All three angles of a triangle are equal. How big is each one?', '60°', '30°', '90°', '120°'),
        () => { const k = int(4, 15); return N(`An equilateral triangle has a perimeter of ${3 * k} cm. How long is each side?`, k, [k + 1, k - 1, 2 * k, 3 * k, k + 3], cm); }
      ] },
    { id: 'tri-iso', zone: 'tri', title: 'Isosceles triangle', rule: 'An isosceles triangle has 2 equal sides and 2 equal angles.',
      tip: 'Find the two matching angles first, then use 180°.',
      qs: [
        S('A triangle has exactly two equal sides. What is it called?', 'Isosceles', 'Equilateral', 'Scalene', 'Regular'),
        S('An isosceles triangle has exactly two equal sides. How many of its angles are equal?', '2', '0', '1', '3'),
        () => { let b; do { b = step(30, 80, 5); } while (b === 60); const t = 180 - 2 * b; return N(`An isosceles triangle has two equal angles of ${b}° each. What is the third angle?`, t, [180 - b, b, t + 10, t - 10, 90 - b, t + 20]); },
        () => { let a; do { a = step(20, 140, 10); } while (a === 60); const b = (180 - a) / 2; return N(`In an isosceles triangle, the angle between the two equal sides is ${a}°. How big is each of the other two angles?`, b, [180 - a, a, b + 10, b - 10, b + 5, b - 5]); }
      ] },
    { id: 'tri-right', zone: 'tri', title: 'Right-angled triangle', rule: 'A right-angled triangle has one 90° angle. Its other two angles add to 90°.',
      tip: '180° take away the right angle leaves 90° to share.',
      qs: [
        S('In a right-angled triangle, the two smaller angles always add to…', '90°', '180°', '60°', '45°'),
        S('A right-angled triangle also has two equal sides. How big are its two smaller angles?', '45° each', '30° each', '60° each', '90° each'),
        () => { let a; do { a = step(15, 75, 5); } while (a === 45); const b = 90 - a; return N(`A right-angled triangle has another angle of ${a}°. What is the third angle?`, b, [180 - a, a, b + 10, b - 10, b + 5, 100 - a]); }
      ] },
    { id: 'tri-scalene', zone: 'tri', title: 'Naming triangles', rule: 'Scalene: no equal sides. Isosceles: 2 equal sides. Equilateral: 3 equal sides.',
      tip: 'Count the matching sides or angles: 0, 2 or 3.',
      qs: [
        S('A triangle has sides of 5 cm, 7 cm and 9 cm. What is it called?', 'Scalene', 'Isosceles', 'Equilateral', 'Regular'),
        S('A triangle has angles of 50°, 60° and 70°. What is it called?', 'Scalene', 'Isosceles', 'Equilateral', 'Right-angled'),
        S('A triangle has sides of 6 cm, 6 cm and 4 cm. What is it called?', 'Isosceles', 'Scalene', 'Equilateral', 'Right-angled'),
        S('A triangle has angles of 40°, 40° and 100°. What is it called?', 'Isosceles', 'Scalene', 'Equilateral', 'Right-angled')
      ] },

    /* ---------- Polygon Bridge ---------- */
    { id: 'quad-sum', zone: 'poly', title: 'Quadrilateral total', rule: 'The four angles of any quadrilateral add to 360°.',
      tip: 'One diagonal cuts it into 2 triangles: 2 × 180° = 360°.',
      qs: [
        S('What do the four angles of any quadrilateral add up to?', '360°', '180°', '540°', '400°'),
        S('A rectangle has four equal angles. How big is each one?', '90°', '60°', '45°', '180°'),
        S('One diagonal cuts a quadrilateral into how many triangles?', '2', '3', '4', '1'),
        () => { const a = step(70, 110, 5), b = step(70, 110, 5), c = step(60, 100, 5), d = 360 - a - b - c; return N(`A quadrilateral has angles of ${a}°, ${b}° and ${c}°. What is the fourth angle?`, d, [540 - a - b - c, d + 10, d - 10, d + 20, 360 - a - b, 180 - c]); }
      ] },
    { id: 'poly-sum', zone: 'poly', title: 'Pentagon and hexagon totals', rule: 'Pentagon angles add to 540°. Hexagon angles add to 720°. Each extra side adds 180°.',
      tip: 'Triangle 180°, then keep adding 180°: 360°, 540°, 720°.',
      qs: [
        S('What do the five angles of a pentagon add up to?', '540°', '360°', '450°', '720°'),
        S('What do the six angles of a hexagon add up to?', '720°', '540°', '600°', '360°'),
        S('Each time a shape gains one more side, its angle total grows by…', '180°', '90°', '360°', '100°'),
        S('What do the angles of a 7-sided shape add up to?', '900°', '720°', '700°', '1080°'),
        () => { const a = step(95, 125, 5), b = step(95, 125, 5), c = step(95, 125, 5), d = step(95, 125, 5), e = 540 - a - b - c - d; return N(`A pentagon has angles of ${a}°, ${b}°, ${c}° and ${d}°. What is the fifth angle?`, e, [720 - a - b - c - d, e + 10, e - 10, e + 20, e - 20, e + 2]); }
      ] },
    { id: 'poly-names', zone: 'poly', title: 'Shape names', rule: '5 sides: pentagon. 6: hexagon. 7: heptagon. 8: octagon. 10: decagon.',
      tip: 'An octopus has 8 arms, an octagon has 8 sides.',
      qs: [
        () => { const p = pick(POLY); return { q: `How many sides does ${p[2]} have?`, a: String(p[0]), w: shuffle(POLY.filter((x) => x !== p)).slice(0, 3).map((x) => String(x[0])) }; },
        () => { const p = pick(POLY); return { q: `What is a shape with ${p[0]} straight sides called?`, a: cap(p[1]), w: shuffle(POLY.filter((x) => x !== p)).slice(0, 3).map((x) => cap(x[1])) }; },
        S('A stop sign has 8 sides. What shape is it?', 'Octagon', 'Hexagon', 'Pentagon', 'Decagon'),
        S('A honeycomb cell has 6 sides. What shape is it?', 'Hexagon', 'Pentagon', 'Octagon', 'Heptagon')
      ] },
    { id: 'quad-props', zone: 'poly', title: 'Special quadrilaterals', rule: 'Square: 4 equal sides and 4 right angles. Rectangle: 4 right angles. Rhombus: 4 equal sides. Parallelogram: 2 pairs of parallel sides. Trapezium: 1 pair.',
      tip: 'Check two things: equal sides, then right angles.',
      qs: [
        S('Which shape has 4 equal sides but no right angles?', 'Rhombus', 'Square', 'Rectangle', 'Trapezium'),
        S('Which shape has exactly one pair of parallel sides?', 'Trapezium', 'Parallelogram', 'Rhombus', 'Rectangle'),
        S('Which shape always has 4 right angles and 4 equal sides?', 'Square', 'Rectangle', 'Rhombus', 'Kite'),
        S('A shape has 4 right angles. Its opposite sides are equal, but not all four. What is it?', 'Rectangle', 'Square', 'Rhombus', 'Trapezium'),
        S('How many pairs of parallel sides does a parallelogram have?', '2', '1', '0', '4'),
        S('Which of these shapes is NOT a quadrilateral?', 'Pentagon', 'Rhombus', 'Trapezium', 'Kite'),
        S('How many right angles does a rectangle have?', '4', '2', '0', '1')
      ] },
    { id: 'poly-regular', zone: 'poly', title: 'Regular shapes', rule: 'A regular shape has all sides equal and all angles equal.',
      tip: 'Regular pentagon: 540° ÷ 5 = 108°. Regular hexagon: 720° ÷ 6 = 120°.',
      qs: [
        S('What makes a shape regular?', 'All sides and angles equal', 'It has 4 sides', 'It has a right angle', 'It has curved sides'),
        S('How big is each angle in a regular pentagon?', '108°', '90°', '120°', '72°'),
        S('How big is each angle in a regular hexagon?', '120°', '108°', '60°', '90°'),
        S('Which of these is a regular quadrilateral?', 'Square', 'Rectangle', 'Rhombus', 'Kite'),
        S('Which of these is a regular triangle?', 'Equilateral', 'Isosceles', 'Scalene', 'Right-angled'),
        () => { const p = pick([[5, 'pentagon'], [6, 'hexagon'], [8, 'octagon']]), s = int(3, 9); return N(`A regular ${p[1]} has sides of ${s} cm. What is its perimeter?`, p[0] * s, [(p[0] - 1) * s, (p[0] + 1) * s, p[0] + s, s * s, 4 * s], cm); }
      ] },

    /* ---------- Mirror Lake ---------- */
    { id: 'sym-line', zone: 'sym', title: 'Line of symmetry', rule: 'A line of symmetry folds a shape into two matching halves.',
      tip: 'Fold test: if the halves land exactly on top of each other, it is a line of symmetry.',
      qs: [
        S('A line of symmetry splits a shape into…', 'Two matching halves', 'Two different parts', 'Four corners', 'Three equal parts'),
        S('How many lines of symmetry does the capital letter A have?', '1', '0', '2', '3'),
        S('How many lines of symmetry does the capital letter H have?', '2', '1', '0', '4'),
        S('How many lines of symmetry does the capital letter Z have?', '0', '1', '2', '4'),
        S('Which capital letter has a line of symmetry?', 'M', 'F', 'G', 'R'),
        S('Which capital letter has NO line of symmetry?', 'N', 'T', 'E', 'W')
      ] },
    { id: 'sym-regular', zone: 'sym', title: 'Regular shapes', rule: 'A regular shape has as many lines of symmetry as it has sides.',
      tip: 'Equilateral triangle 3, square 4, regular pentagon 5, regular hexagon 6.',
      qs: [
        () => { const p = pick([[3, 'an equilateral triangle'], [4, 'a square'], [5, 'a regular pentagon'], [6, 'a regular hexagon'], [8, 'a regular octagon']]); return N(`How many lines of symmetry does ${p[1]} have?`, p[0], [p[0] - 1, p[0] + 1, p[0] * 2, 1, 2, p[0] - 2], plain); },
        S('A regular shape has 7 lines of symmetry. How many sides does it have?', '7', '14', '6', '8'),
        S('Which shape has exactly 3 lines of symmetry?', 'Equilateral triangle', 'Rectangle', 'Regular pentagon', 'Regular hexagon'),
        S('Which shape has exactly 6 lines of symmetry?', 'Regular hexagon', 'Rectangle', 'Square', 'Equilateral triangle')
      ] },
    { id: 'sym-rect', zone: 'sym', title: 'Rectangle and square', rule: 'A rectangle has 2 lines of symmetry. Its diagonals are NOT lines of symmetry. A square has 4.',
      tip: 'Fold a sheet of paper corner to corner: the halves do not match.',
      qs: [
        S('How many lines of symmetry does a rectangle (not a square) have?', '2', '4', '1', '0'),
        S('How many lines of symmetry does a square have?', '4', '2', '8', '1'),
        S('Is a diagonal of a rectangle (not a square) a line of symmetry?', 'No', 'Yes, both are', 'Only one of them', 'Only the longer one'),
        S('A square has more lines of symmetry than a rectangle. How many more?', '2', '4', '1', '0')
      ] },
    { id: 'sym-other', zone: 'sym', title: 'Other shapes', rule: 'Isosceles triangle: 1 line. Kite: 1. Rhombus: 2. Parallelogram: 0. Scalene triangle: 0.',
      tip: 'A parallelogram looks balanced, but no fold makes its halves match.',
      qs: [
        S('How many lines of symmetry does an isosceles triangle (not equilateral) have?', '1', '0', '2', '3'),
        S('How many lines of symmetry does a parallelogram (not a rectangle or rhombus) have?', '0', '2', '1', '4'),
        S('How many lines of symmetry does a rhombus (not a square) have?', '2', '4', '0', '1'),
        S('How many lines of symmetry does a kite have?', '1', '2', '0', '4'),
        S('How many lines of symmetry does a scalene triangle have?', '0', '1', '2', '3'),
        S('Which of these shapes has NO lines of symmetry?', 'Parallelogram', 'Rectangle', 'Kite', 'Rhombus')
      ] },
    { id: 'sym-circle', zone: 'sym', title: 'Circle', rule: 'A circle has endless lines of symmetry. Every line through the centre is one.',
      tip: 'However you fold a circle through its centre, the halves match.',
      qs: [
        S('How many lines of symmetry does a circle have?', 'Infinitely many', '1', '2', '360'),
        S('Which shape has the most lines of symmetry?', 'Circle', 'Square', 'Regular hexagon', 'Equilateral triangle'),
        S('Every line of symmetry of a circle passes through its…', 'Centre', 'Top', 'Left side', 'Edge only'),
        S('How many lines of symmetry does a semicircle have?', '1', '2', '0', 'Infinitely many')
      ] },

    /* ---------- Crystal Cave ---------- */
    { id: 'sol-words', zone: 'solid', title: 'Face, edge, vertex', rule: 'Face: a flat surface. Edge: where two faces meet. Vertex: a corner where edges meet.',
      tip: 'One vertex, two or more vertices.',
      qs: [
        S('What is a corner of a 3D solid called?', 'Vertex', 'Edge', 'Face', 'Base'),
        S('What do we call the line where two faces meet?', 'Edge', 'Vertex', 'Face', 'Net'),
        S('What do we call a flat surface of a solid?', 'Face', 'Edge', 'Vertex', 'Corner'),
        S('Capy counts the corners of a box. What is she counting?', 'Vertices', 'Edges', 'Faces', 'Nets')
      ] },
    { id: 'sol-cube', zone: 'solid', title: 'Cube and cuboid', rule: 'A cube and a cuboid each have 6 faces, 12 edges and 8 vertices.',
      tip: 'Say it like a chant: 6, 12, 8. A dice has 6 numbers on 6 faces.',
      qs: [
        S('How many faces does a cube have?', '6', '4', '8', '12'),
        S('How many edges does a cube have?', '12', '6', '8', '10'),
        S('How many vertices does a cube have?', '8', '6', '12', '4'),
        S('How many edges does a cuboid (a rectangular box) have?', '12', '8', '6', '10'),
        S('How many vertices does a shoebox have?', '8', '4', '6', '12'),
        S('A cuboid measures 5 cm by 6 cm by 8 cm. How many edges does it have altogether?', '12', '19', '8', '240'),
        S('What shape is every face of a cube?', 'Square', 'Rectangle', 'Triangle', 'Circle')
      ] },
    { id: 'sol-triprism', zone: 'solid', title: 'Triangular prism', rule: 'A triangular prism has 5 faces, 9 edges and 6 vertices.',
      tip: 'Picture a tent: 2 triangle ends and 3 rectangle sides.',
      qs: [
        S('How many faces does a triangular prism have?', '5', '3', '4', '6'),
        S('How many edges does a triangular prism have?', '9', '6', '8', '12'),
        S('How many vertices does a triangular prism have?', '6', '5', '8', '9'),
        S('A tent is shaped like a triangular prism. How many of its faces are rectangles?', '3', '2', '5', '4'),
        S('How many triangular faces does a triangular prism have?', '2', '3', '5', '1'),
        S('Add the faces, edges and vertices of a triangular prism. What is the total?', '20', '18', '26', '15')
      ] },
    { id: 'sol-pyr', zone: 'solid', title: 'Pyramids', rule: 'Square pyramid: 5 faces, 8 edges, 5 vertices. Triangular pyramid: 4 faces, 6 edges, 4 vertices.',
      tip: 'A pyramid has one base, and the other faces are triangles meeting at a point.',
      qs: [
        S('How many faces does a square pyramid have?', '5', '4', '6', '8'),
        S('How many edges does a square pyramid have?', '8', '5', '6', '12'),
        S('How many vertices does a square pyramid have?', '5', '4', '6', '8'),
        S('How many faces does a triangular pyramid have?', '4', '3', '5', '6'),
        S('How many edges does a triangular pyramid have?', '6', '4', '3', '8'),
        S('How many triangular faces does a square pyramid have?', '4', '5', '3', '8'),
        S('Which solid has exactly 4 faces, all of them triangles?', 'Triangular pyramid', 'Square pyramid', 'Triangular prism', 'Cube')
      ] },
    { id: 'sol-prism', zone: 'solid', title: 'Any prism', rule: 'For a prism with n-sided ends: faces = n + 2, vertices = 2 × n, edges = 3 × n.',
      tip: 'Hexagonal prism: 6 + 2 = 8 faces, 2 × 6 = 12 vertices, 3 × 6 = 18 edges.',
      qs: [
        () => {
          const p = pick([[5, 'pentagonal'], [6, 'hexagonal'], [8, 'octagonal']]), n = p[0], what = pick(['faces', 'edges', 'vertices']);
          const c = what === 'faces' ? n + 2 : what === 'edges' ? 3 * n : 2 * n;
          return N(`How many ${what} does a ${p[1]} prism have?`, c, [n, n + 1, n + 2, 2 * n, 3 * n, 2 * n + 2, 4 * n], plain);
        },
        S('A prism has ends shaped like hexagons. How many rectangular side faces does it have?', '6', '8', '12', '2'),
        S('A prism has 7 faces altogether. What shape are its two ends?', 'Pentagons', 'Hexagons', 'Triangles', 'Heptagons')
      ] },
    { id: 'sol-curved', zone: 'solid', title: 'Curved solids', rule: 'Cylinder: 2 flat circle faces and 1 curved surface. Cone: 1 flat face and 1 curved surface. Sphere: 1 curved surface.',
      tip: 'A tin can: top, bottom, and the label wrapped around.',
      qs: [
        S('How many flat faces does a cylinder have?', '2', '1', '3', '0'),
        S('How many curved surfaces does a cylinder have?', '1', '2', '0', '3'),
        S('How many vertices does a cylinder have?', '0', '1', '2', '4'),
        S('How many flat faces does a cone have?', '1', '2', '0', '3'),
        S('Which solid has no flat faces at all?', 'Sphere', 'Cone', 'Cylinder', 'Cube'),
        S('A tin of soup has flat and curved surfaces. How many surfaces does it have altogether?', '3', '2', '1', '4'),
        S('What shape are the flat faces of a cylinder?', 'Circles', 'Squares', 'Rectangles', 'Triangles')
      ] },
    { id: 'sol-euler', zone: 'solid', title: 'Counting check', rule: 'For solids with flat faces: Faces + Vertices − Edges = 2.',
      tip: 'Cube: 6 + 8 − 12 = 2. Use it to check your counting.',
      qs: [
        S('For a cube, what is Faces + Vertices − Edges?', '2', '0', '6', '26'),
        () => { const s = pick(SOLIDS); return N(`A solid with flat faces has ${s[1]} faces and ${s[3]} vertices. How many edges must it have?`, s[2], [s[1] + s[3], s[1] + s[3] + 2, s[1] + s[3] - 1, s[2] - 2, s[1] * 2, s[2] + 3], plain); },
        () => { const s = pick(SOLIDS); return N(`A solid with flat faces has ${s[1]} faces and ${s[2]} edges. How many vertices must it have?`, s[3], [s[2] - s[1], s[3] + 2, s[3] - 1, s[2] - 2, s[3] + 1, s[1] + 2], plain); }
      ] },

    /* ---------- Steam Summit (boss challenge facts) ---------- */
    { id: 'boss-paint', zone: 'boss', title: 'Painted cube', rule: 'A painted cube cut into small cubes: the 8 corner cubes have 3 painted faces, edge cubes have 2, face-centre cubes have 1, inside cubes have 0.',
      tip: 'Corners are always 8. For the hidden ones, peel one layer off every side.',
      qs: [
        S(PAINT27 + 'How many small cubes have 3 painted faces?', '8', '12', '6', '1'),
        S(PAINT27 + 'How many small cubes have exactly 2 painted faces?', '12', '8', '6', '9'),
        S(PAINT27 + 'How many small cubes have exactly 1 painted face?', '6', '8', '12', '9'),
        S(PAINT27 + 'How many small cubes have no paint at all?', '1', '0', '6', '3'),
        S(PAINT64 + 'How many small cubes have 3 painted faces?', '8', '16', '24', '4'),
        S(PAINT64 + 'How many small cubes have exactly 2 painted faces?', '24', '12', '8', '16'),
        S(PAINT64 + 'How many small cubes have exactly 1 painted face?', '24', '16', '6', '12'),
        S(PAINT64 + 'How many small cubes have no paint at all?', '8', '4', '16', '0')
      ] },
    { id: 'boss-join', zone: 'boss', title: 'Joined cubes', rule: 'Cubes glued face to face in a row make a cuboid: still 6 faces, 12 edges and 8 vertices.',
      tip: 'Picture the new solid as one long box, then count.',
      qs: [
        S(GLUE + 'How many faces does the new solid have?', '6', '12', '10', '11'),
        S(GLUE + 'How many vertices does the new solid have?', '8', '16', '12', '14'),
        S(GLUE + 'How many edges does the new solid have?', '12', '24', '20', '16'),
        S('Two cubes with 3 cm sides are glued face to face. How long is the new solid?', '6 cm', '3 cm', '9 cm', '12 cm'),
        S('Three identical cubes are glued in a straight row. How many faces does the new solid have?', '6', '18', '14', '16')
      ] },
    { id: 'boss-scale', zone: 'boss', title: 'Similar shapes', rule: 'Similar shapes: every side is multiplied by the same number.',
      tip: 'Find the multiplier from one pair of matching sides, then use it again.',
      qs: [
        () => { const k = int(2, 4), s = int(3, 9); return N(`Two similar triangles have matching sides in the ratio 1:${k}. A side of ${s} cm on the small triangle matches a side of…`, k * s, [s + k, s * k + k, s * (k + 1), s * (k - 1) + 1, s + 10], cm); },
        S('Two similar triangles have matching sides in the ratio 2:3. A side of 8 cm on the small one matches a side of…', '12 cm', '9 cm', '11 cm', '24 cm'),
        S('Two similar triangles have matching sides in the ratio 3:5. A side of 9 cm on the small one matches a side of…', '15 cm', '11 cm', '14 cm', '45 cm'),
        S('A photo is enlarged so every side is 3 times as long. A 4 cm side becomes…', '12 cm', '7 cm', '9 cm', '16 cm')
      ] }
  ];

  const FACT = {};
  FACTS.forEach((f) => { FACT[f.id] = f; });
  const lastAsked = {};

  /* Make a question for a fact: {fact, q, options[4], correct} with shuffled options. */
  function ask(factId) {
    const f = FACT[factId];
    let idx = Math.floor(rnd.f() * f.qs.length);
    if (f.qs.length > 1 && idx === lastAsked[factId]) idx = (idx + 1) % f.qs.length;
    lastAsked[factId] = idx;
    const made = f.qs[idx]();
    const options = shuffle([made.a].concat(made.w));
    return { fact: factId, q: made.q, options, correct: options.indexOf(made.a), answer: made.a };
  }

  G.CapyData = { ZONES, FACTS, FACT, ask, shuffle, _rnd: rnd };
})(typeof window !== 'undefined' ? window : globalThis);
