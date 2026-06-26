import type { MathProblem, WorldDefinition } from '../types';

const p = (
  id: string,
  kind: MathProblem['kind'],
  prompt: string,
  hint: string,
  answer: string,
  explanation: string,
  params: MathProblem['params']
): MathProblem => ({ id, kind, prompt, hint, answer, explanation, params });

export const worlds: WorldDefinition[] = [
  {
    id: 1,
    title: 'Number Universe',
    chapter: 'Real Numbers',
    genre: 'Adventure RPG',
    conceptTags: ['HCF', 'LCM', 'Factors', 'Multiples'],
    palette: { primary: '#0ea5e9', secondary: '#14b8a6', accent: '#facc15' },
    gameType: 'grid',
    mission: 'Open exactly 3 number gates: HCF, LCM, and HCF again.',
    activities: ['3-gate number path', 'Easy hints before every answer', 'No repeated question loop'],
    problems: [
      p('w1-hcf', 'hcf', 'Find the HCF of 12 and 18.', 'List common factors. The biggest common factor is the answer.', '6', 'Factors of 12: 1,2,3,4,6,12. Factors of 18: 1,2,3,6,9,18. Biggest common factor is 6.', { a: 12, b: 18 }),
      p('w1-lcm', 'lcm', 'Find the LCM of 4 and 6.', 'Write multiples of both numbers. Pick the first common multiple.', '12', 'Multiples of 4: 4,8,12. Multiples of 6: 6,12. First common multiple is 12.', { a: 4, b: 6 }),
      p('w1-hcf2', 'hcf', 'Find the HCF of 15 and 25.', 'Find the largest number that divides both 15 and 25.', '5', 'Both 15 and 25 are divisible by 5, and no bigger common factor works.', { a: 15, b: 25 })
    ]
  },
  {
    id: 2,
    title: 'Set Kingdom',
    chapter: 'Sets',
    genre: 'Logic Puzzle Adventure',
    conceptTags: ['Sets', 'Union', 'Intersection', 'Difference'],
    palette: { primary: '#22c55e', secondary: '#84cc16', accent: '#f97316' },
    gameType: 'venn',
    mission: 'Sort numbers into simple set regions.',
    activities: ['Venn canvas engine', 'Set membership checks', 'Union and difference puzzles'],
    problems: [
      p('w2-intersection', 'set', 'A = {1,2,3}, B = {2,3,4}. Find A intersection B.', 'Intersection means only the numbers found in both sets.', '2,3', '2 and 3 are present in both A and B.', { a: '1,2,3', b: '2,3,4', op: 'intersection' }),
      p('w2-union', 'set', 'A = {1,2}, B = {2,3}. Find A union B.', 'Union means put all numbers together, but do not repeat a number.', '1,2,3', 'All unique numbers are 1, 2, and 3.', { a: '1,2', b: '2,3', op: 'union' }),
      p('w2-diff', 'set', 'A = {5,6,7}, B = {6}. Find A - B.', 'A - B means keep numbers in A after removing numbers also in B.', '5,7', 'Remove 6 from A. The remaining numbers are 5 and 7.', { a: '5,6,7', b: '6', op: 'difference' })
    ]
  },
  {
    id: 3,
    title: 'Polynomial Factory',
    chapter: 'Polynomials',
    genre: 'Factory Builder',
    conceptTags: ['Substitution', 'Remainder', 'Zero'],
    palette: { primary: '#64748b', secondary: '#f59e0b', accent: '#38bdf8' },
    gameType: 'factory',
    mission: 'Run factory machines by choosing the correct polynomial output crates.',
    activities: ['Draggable output crates', 'Substitution machine', 'Zero scanner'],
    problems: [
      p('w3-value', 'polynomial', 'If p(x) = x + 3, find p(2).', 'Replace x with 2, then add 3.', '5', 'p(2) = 2 + 3 = 5.', { coefficients: [1, 3], x: 2 }),
      p('w3-zero', 'polynomial', 'For p(x) = x - 4, what value of x makes p(x)=0?', 'Think: what number minus 4 gives 0?', '4', 'If x = 4, then 4 - 4 = 0.', { coefficients: [1, -4] }),
      p('w3-square', 'polynomial', 'If p(x) = x^2, find p(3).', 'Square means multiply the number by itself.', '9', 'p(3) = 3 x 3 = 9.', { coefficients: [1, 0, 0], x: 3 })
    ]
  },
  {
    id: 4,
    title: 'Equation Empire',
    chapter: 'Pair of Linear Equations',
    genre: 'Strategy City Builder',
    conceptTags: ['Linear Equations', 'Elimination', 'Substitution'],
    palette: { primary: '#2563eb', secondary: '#7c3aed', accent: '#34d399' },
    gameType: 'graph',
    mission: 'Move a dot to where two colored equation roads cross.',
    activities: ['Arrow-button grid movement', 'Colored equation roads', 'Automatic crossing check'],
    problems: [
      p('w4-linear', 'linear', 'Move to the crossing of x + y = 5 and x - y = 1.', 'Find the square touched by both colored roads.', '3,2', 'The roads meet at (3,2).', { a1: 1, b1: 1, c1: 5, a2: 1, b2: -1, c2: 1 }),
      p('w4-linear2', 'linear', 'Move to the crossing of x + y = 7 and x - y = 1.', 'Follow the two colored roads to their meeting square.', '4,3', 'The roads meet at (4,3).', { a1: 1, b1: 1, c1: 7, a2: 1, b2: -1, c2: 1 }),
      p('w4-pair', 'linear', 'Move to the crossing of x + y = 6 and x - y = 2.', 'The crossing square is on both roads.', '4,2', 'The roads meet at (4,2).', { a1: 1, b1: 1, c1: 6, a2: 1, b2: -1, c2: 2 })
    ]
  },
  {
    id: 5,
    title: 'Quadratic Kingdom',
    chapter: 'Quadratic Equations',
    genre: 'Endless Runner',
    conceptTags: ['Roots', 'Value Zero', 'Number Line'],
    palette: { primary: '#dc2626', secondary: '#f97316', accent: '#fde047' },
    gameType: 'projectile',
    mission: 'Move on a number line and collect root gems where the quadratic value is 0.',
    activities: ['Number-line root run', 'Live equation value', 'Automatic root collection'],
    problems: [
      p('w5-square', 'quadratic', 'Find the two numbers whose square is 4.', 'Test a number: a root makes the equation value 0.', '-2,2', 'The two numbers are -2 and 2 because both squares equal 4.', { a: 1, b: 0, c: -4 }),
      p('w5-factor', 'quadratic', 'Find two numbers that add to 5 and multiply to 6.', 'Look for a factor pair of 6 whose sum is 5.', '2,3', '2 and 3 add to 5 and multiply to 6.', { a: 1, b: -5, c: 6 }),
      p('w5-zero-product', 'quadratic', 'Find the two numbers that make x(x - 2) equal 0.', 'For a product to be 0, at least one factor must be 0.', '0,2', 'x = 0 and x = 2 make the product 0.', { a: 1, b: -2, c: 0 })
    ]
  },
  {
    id: 6,
    title: 'Sequence Runner',
    chapter: 'Progressions',
    genre: 'Endless Runner',
    conceptTags: ['AP', 'Common Difference', 'Next Term', 'Sum'],
    palette: { primary: '#db2777', secondary: '#f43f5e', accent: '#67e8f9' },
    gameType: 'runner',
    mission: 'Build AP train tracks with simple plus, minus, and tap controls.',
    activities: ['Blank train car builder', 'Common jump meter', 'Tap-to-load total engine'],
    problems: [
      p('w6-next', 'ap', 'What number comes next in 2, 4, 6, 8, __?', 'Find how much the numbers increase each time.', '10', 'The numbers increase by 2 each time, so the next number is 10.', { a: 2, d: 2, n: 5 }),
      p('w6-d', 'ap', 'What is the common difference in 5, 8, 11, 14?', 'Subtract one number from the next number.', '3', '8 - 5 = 3, and the same difference continues.', { a: 5, d: 3 }),
      p('w6-sum', 'ap', 'Find the total of 1 + 2 + 3 + 4.', 'Add the numbers one by one.', '10', '1 + 2 + 3 + 4 = 10.', { a: 1, d: 1, n: 4, op: 'sum' })
    ]
  },
  {
    id: 7,
    title: 'Coordinate Navigator',
    chapter: 'Coordinate Geometry',
    genre: 'Space Exploration Adventure',
    conceptTags: ['Coordinates', 'Distance', 'Midpoint', 'Area'],
    palette: { primary: '#0891b2', secondary: '#312e81', accent: '#f472b6' },
    gameType: 'coordinates',
    mission: 'Move between points on a simple grid.',
    activities: ['Star map', 'Distance engine', 'Area validator'],
    problems: [
      p('w7-shift', 'coordinate', 'Start at the origin. Move 2 squares right and 3 squares up. Find the final point.', 'Move right to increase x and up to increase y.', '2,3', 'The final point is (2,3).', { startX: 0, startY: 0, right: 2, up: 3 }),
      p('w7-mid', 'coordinate', 'Find the point exactly halfway between A(-2,2) and B(2,2).', 'Average the x values and average the y values.', '0,2', 'The midpoint is (0,2).', { x1: -2, y1: 2, x2: 2, y2: 2 }),
      p('w7-shift-2', 'coordinate', 'Start at (-1,-1). Move 4 squares right and 3 squares up. Find the final point.', 'Move right to increase x and up to increase y.', '3,2', 'The final point is (3,2).', { startX: -1, startY: -1, right: 4, up: 3 })
    ]
  },
  {
    id: 8,
    title: 'Triangle Kingdom',
    chapter: 'Similar Triangles',
    genre: 'Kingdom Builder',
    conceptTags: ['Similarity', 'Scale Factor', 'Ratio'],
    palette: { primary: '#16a34a', secondary: '#0f766e', accent: '#fbbf24' },
    gameType: 'triangles',
    mission: 'Compare triangle sizes using simple ratios.',
    activities: ['Triangle workspace', 'Scale mechanic', 'Proof checker'],
    problems: [
      p('w8-scale', 'triangle', 'A side grows from 2 cm to 6 cm. Find scale factor.', 'Divide bigger side by smaller side.', '3', '6 divided by 2 is 3.', { small: 2, large: 6 }),
      p('w8-ratio', 'triangle', 'If two triangles are similar, side 4 matches side 8. What is the scale factor?', 'Ask: 4 multiplied by what gives 8?', '2', '4 x 2 = 8.', { small: 4, large: 8 }),
      p('w8-criteria', 'triangle', 'Two triangles have equal angles. Are they similar? Enter yes or no.', 'Same angles mean same shape.', 'yes', 'Triangles with equal corresponding angles are similar by AAA.', { criteria: 'aaa' })
    ]
  },
  {
    id: 9,
    title: 'Circle Universe',
    chapter: 'Tangents and Secants',
    genre: 'Space Puzzle Adventure',
    conceptTags: ['Circle', 'Radius', 'Tangent'],
    palette: { primary: '#4f46e5', secondary: '#06b6d4', accent: '#fb7185' },
    gameType: 'circle',
    mission: 'Aim simple tangent beams around circles.',
    activities: ['Circle vector system', 'Tangent alignment', 'Length checker'],
    problems: [
      p('w9-angle', 'circle', 'A radius meets a tangent. What angle is formed?', 'Radius and tangent are perpendicular.', '90', 'A tangent makes a 90 degree angle with the radius at the touching point.', { angle: 90 }),
      p('w9-equal', 'circle', 'Two tangents from the same outside point: one is 8 cm. What is the other?', 'Tangents from the same outside point are equal.', '8', 'Both tangent lengths are equal, so the other is 8 cm.', { tangent: 8 }),
      p('w9-count', 'circle', 'How many tangents can be drawn from a point outside a circle?', 'Draw from an outside point: one touches on each side.', '2', 'Exactly 2 tangents can be drawn.', { count: 2 })
    ]
  },
  {
    id: 10,
    title: 'Volume Architect',
    chapter: 'Mensuration',
    genre: 'Engineering Simulator',
    conceptTags: ['Area', 'Volume', 'Cuboid', 'Cylinder'],
    palette: { primary: '#475569', secondary: '#0284c7', accent: '#f59e0b' },
    gameType: 'blueprint',
    mission: 'Find easy areas and volumes for shapes.',
    activities: ['Blueprint module', 'Volume evaluator', 'Shape tracker'],
    problems: [
      p('w10-cube', 'mensuration', 'Find volume of a cube with side 3 cm.', 'Volume of cube = side x side x side.', '27', '3 x 3 x 3 = 27.', { shape: 'cube', side: 3 }),
      p('w10-cuboid', 'mensuration', 'Find volume of cuboid 2 x 3 x 4.', 'Multiply length, breadth, and height.', '24', '2 x 3 x 4 = 24.', { l: 2, b: 3, h: 4 }),
      p('w10-area', 'mensuration', 'Find area of rectangle 5 x 6.', 'Area of rectangle = length x breadth.', '30', '5 x 6 = 30.', { l: 5, b: 6 })
    ]
  },
  {
    id: 11,
    title: 'Trigonometry Sniper',
    chapter: 'Trigonometry',
    genre: 'Physics Puzzle Shooter',
    conceptTags: ['sin', 'cos', 'tan', 'Standard Angles'],
    palette: { primary: '#7c2d12', secondary: '#ea580c', accent: '#22d3ee' },
    gameType: 'trig',
    mission: 'Use easy standard trigonometry values.',
    activities: ['Angle raycast engine', 'Ratio selector', 'Identity lock'],
    problems: [
      p('w11-tan45', 'trig', 'tan 45 degrees = ?', 'This is a standard value. At 45 degrees, opposite and adjacent are equal.', '1', 'tan 45 degrees = 1.', { angle: 45, ratio: 'tan' }),
      p('w11-sin30', 'trig', 'sin 30 degrees = ?', 'Remember the small standard value for sin 30.', '1/2', 'sin 30 degrees = 1/2.', { angle: 30, ratio: 'sin' }),
      p('w11-id', 'trig', 'sin^2 A + cos^2 A = ?', 'This is the most important trigonometry identity.', '1', 'sin^2 A + cos^2 A is always 1.', { identity: 'pythagorean' })
    ]
  },
  {
    id: 12,
    title: 'Rescue Mission',
    chapter: 'Applications of Trigonometry',
    genre: 'Mission Adventure',
    conceptTags: ['Height', 'Distance', 'Elevation'],
    palette: { primary: '#0d9488', secondary: '#65a30d', accent: '#f43f5e' },
    gameType: 'survey',
    mission: 'Use simple 45 degree height and distance facts.',
    activities: ['Surveying system', 'Clinometer overlay', 'Range calculator'],
    problems: [
      p('w12-height', 'height', 'Distance is 10 m and angle is 45 degrees. Find height.', 'At 45 degrees, height equals distance.', '10', 'Height = 10 m.', { distance: 10, angle: 45 }),
      p('w12-distance', 'height', 'Height is 7 m and angle is 45 degrees. Find distance.', 'At 45 degrees, distance equals height.', '7', 'Distance = 7 m.', { height: 7, angle: 45 }),
      p('w12-ladder', 'height', 'A 10 m ladder has vertical height 5 m. What is sin angle?', 'sin angle = opposite side / hypotenuse.', '1/2', 'sin angle = 5/10 = 1/2.', { ladder: 10, height: 5 })
    ]
  },
  {
    id: 13,
    title: 'Probability Realm',
    chapter: 'Probability',
    genre: 'Strategy Adventure',
    conceptTags: ['Outcome', 'Sample Space', 'Probability'],
    palette: { primary: '#be123c', secondary: '#9333ea', accent: '#86efac' },
    gameType: 'probability',
    mission: 'Count possible outcomes and find simple probabilities.',
    activities: ['Sample-space matrix', 'Dice wheel', 'Complement puzzle'],
    problems: [
      p('w13-coin', 'probability', 'A coin is tossed. What is the chance of getting Head?', 'A coin has two possible results.', '1/2', 'Head is 1 favorable outcome out of 2 total outcomes.', { favorable: 1, total: 2 }),
      p('w13-die', 'probability', 'A die is rolled. What is the chance of getting 6?', 'A die has six possible results.', '1/6', 'Probability = 1/6.', { favorable: 1, total: 6 }),
      p('w13-even', 'probability', 'A die is rolled. What is the chance of getting an even number?', 'First find the even numbers on the die.', '1/2', 'There are 3 even outcomes out of 6 total outcomes, so 3/6 = 1/2.', { favorable: 3, total: 6 })
    ]
  },
  {
    id: 14,
    title: 'Data Detective',
    chapter: 'Statistics',
    genre: 'Mystery Investigation',
    conceptTags: ['Mean', 'Median', 'Mode'],
    palette: { primary: '#1e293b', secondary: '#b45309', accent: '#38bdf8' },
    gameType: 'statistics',
    mission: 'Find mean, median, and mode from small lists.',
    activities: ['Data ledger', 'Average calculator', 'Frequency board'],
    problems: [
      p('w14-mean', 'statistics', 'Find the average of 2, 4, and 6.', 'Add the numbers, then share the total equally.', '4', '2 + 4 + 6 = 12. There are 3 numbers. 12 / 3 = 4.', { values: [2, 4, 6] }),
      p('w14-median', 'statistics', 'Put 3, 7, and 9 in order. What is the middle number?', 'The middle number after sorting is the median.', '7', 'The numbers are already in order. The middle number is 7.', { values: [3, 7, 9] }),
      p('w14-mode', 'statistics', 'Which number repeats in 5, 5, 8, and 9?', 'The number that repeats the most is the mode.', '5', '5 appears two times. Other numbers appear once.', { values: [5, 5, 8, 9] })
    ]
  }
];

export const worldById = (id: number) => worlds.find((world) => world.id === id) ?? worlds[0];
