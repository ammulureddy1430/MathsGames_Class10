import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BadgeCheck,
  Gem,
  Home,
  Map,
  Medal,
  Minus,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  RotateCw,
  ShieldCheck,
  Sparkles,
  Star,
  Target,
  Trophy,
  UserRound,
  Volume2,
  Zap
} from 'lucide-react';
import { type DragEvent, type FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { worlds, worldById } from './data/worlds';
import { conceptMasteryPercent, isCorrectAnswer } from './lib/mathEngine';
import { usePlayerStore } from './store/playerStore';
import type { Challenge, MathProblem, MiniGameType, Screen, WorldDefinition } from './types';

const reward = { coins: 60, xp: 90, gems: 1, stars: 0 };

type NumberGate = {
  value: string;
  x: number;
  y: number;
};

type SetStage = {
  title: string;
  operation: 'intersection' | 'union' | 'difference';
  a: string[];
  b: string[];
  bank: string[];
  correct: string[];
  targetLabel: string;
  hint: string;
};

type PolynomialStage = {
  title: string;
  expression: string;
  machineLabel: string;
  inputLabel: string;
  inputChip: string;
  choices: string[];
  correct: string;
  hint: string;
  explanation: string;
  workSteps: string[];
};

type EquationStage =
  {
    title: string;
    equationA: string;
    equationB: string;
    sumTarget: number;
    differenceTarget: number;
    start: { x: number; y: number };
    target: { x: number; y: number };
    hint: string;
    completion: string;
  };

type QuadraticStage = {
  title: string;
  question: string;
  equation: string;
  a: number;
  b: number;
  c: number;
  roots: number[];
  start: number;
  xMin: number;
  xMax: number;
  hint: string;
  completion: string;
};

type SequenceStage = {
  title: string;
  mode: 'next' | 'difference' | 'sum';
  sequence: number[];
  objective: string;
  target: number;
  startValue: number;
  valueLabel: string;
  hint: string;
  completion: string;
};

type CoordinateStage = {
  title: string;
  objective: string;
  start: { x: number; y: number };
  target: { x: number; y: number };
  markers: Array<{ x: number; y: number; label: string; color: string }>;
  targetVisible: boolean;
  hint: string;
  completion: string;
};

type TriangleStage = {
  title: string;
  sourceSide: number;
  targetSide: number;
  choices: string[];
  correct: string;
  objective: string;
  hint: string;
  completion: string;
};

type TangentStage = {
  title: string;
  objective: string;
  contactAngle: number;
  targetBeamAngle: number;
  initialBeamAngle: number;
  hint: string;
  completion: string;
};

type VolumeStage = {
  title: string;
  length: number;
  breadth: number;
  targetLayers: number;
  shape: string;
  objective: string;
  hint: string;
  completion: string;
};

type TrigStage = {
  title: string;
  targetAngle: number;
  run: number;
  rise: number;
  objective: string;
  hint: string;
  completion: string;
};

type SurveyStage = {
  title: string;
  height: number;
  startRange: number;
  objective: string;
  hint: string;
  completion: string;
};

type ProbabilityStage = {
  title: string;
  outcomes: string[];
  favorable: string[];
  question: string;
  choices: string[];
  answer: string;
  hint: string;
  completion: string;
};

type DataStage = {
  title: string;
  kind: 'mean' | 'median' | 'mode';
  values: string[];
  choices: string[];
  correct: string[];
  objective: string;
  hint: string;
  completion: string;
};

const worldOneGates: NumberGate[][] = [
  [
    { value: '3', x: 5, y: 1 },
    { value: '6', x: 7, y: 2 },
    { value: '9', x: 4, y: 4 },
    { value: '12', x: 8, y: 4 }
  ],
  [
    { value: '8', x: 4, y: 1 },
    { value: '10', x: 7, y: 1 },
    { value: '12', x: 8, y: 3 },
    { value: '24', x: 5, y: 4 }
  ],
  [
    { value: '3', x: 4, y: 1 },
    { value: '5', x: 8, y: 1 },
    { value: '10', x: 5, y: 4 },
    { value: '15', x: 8, y: 4 }
  ]
];

const worldOneWalls = new Set(['2,1', '2,2', '2,4', '6,0', '6,2', '6,4', '9,2']);

const worldTwoStages: SetStage[] = [
  {
    title: 'Intersection Bridge',
    operation: 'intersection',
    a: ['1', '2', '3'],
    b: ['2', '3', '4'],
    bank: ['1', '2', '3', '4'],
    correct: ['2', '3'],
    targetLabel: 'A intersection B',
    hint: 'Drag only numbers that are inside both A and B.'
  },
  {
    title: 'Union Garden',
    operation: 'union',
    a: ['1', '2'],
    b: ['2', '3'],
    bank: ['1', '2', '3'],
    correct: ['1', '2', '3'],
    targetLabel: 'A union B',
    hint: 'Drag every number from A or B, but use each number once.'
  },
  {
    title: 'Difference Gate',
    operation: 'difference',
    a: ['5', '6', '7'],
    b: ['6'],
    bank: ['5', '6', '7'],
    correct: ['5', '7'],
    targetLabel: 'A - B',
    hint: 'Drag numbers that are in A after removing numbers also in B.'
  }
];

const worldThreeStages: PolynomialStage[] = [
  {
    title: 'Substitution Machine',
    expression: 'p(x) = x + 3',
    machineLabel: 'Feed x = 2',
    inputLabel: 'Find p(2)',
    inputChip: 'x = 2',
    choices: ['2', '5', '6', '9'],
    correct: '5',
    hint: 'Replace x with 2. The machine becomes 2 + 3.',
    explanation: 'p(2) = 2 + 3 = 5.',
    workSteps: ['Load x = 2', 'Replace x in x + 3', 'Compute 2 + 3', 'Output 5']
  },
  {
    title: 'Zero Scanner',
    expression: 'p(x) = x - 4',
    machineLabel: 'Find x',
    inputLabel: 'Make p(x) = 0',
    inputChip: 'p(x) = 0',
    choices: ['0', '2', '4', '8'],
    correct: '4',
    hint: 'Choose the number that makes x - 4 equal 0.',
    explanation: 'If x = 4, then 4 - 4 = 0.',
    workSteps: ['Set x - 4 = 0', 'Move 4 to the other side', 'x = 4', 'Output 4']
  },
  {
    title: 'Power Press',
    expression: 'p(x) = x²',
    machineLabel: 'Feed x = 3',
    inputLabel: 'Find p(3)',
    inputChip: 'x = 3',
    choices: ['3', '6', '9', '12'],
    correct: '9',
    hint: 'Square means multiply the number by itself: 3 x 3.',
    explanation: 'p(3) = 3 x 3 = 9.',
    workSteps: ['Load x = 3', 'Replace x in x²', 'Compute 3 x 3', 'Output 9']
  }
];

const worldFourStages: EquationStage[] = [
  {
    title: 'Road Crossing 5',
    equationA: 'x + y = 5',
    equationB: 'x - y = 1',
    sumTarget: 5,
    differenceTarget: 1,
    start: { x: 1, y: 1 },
    target: { x: 3, y: 2 },
    hint: 'Move to the square touched by both colored roads.',
    completion: 'Crossing reached. The first route is clear.'
  },
  {
    title: 'Road Crossing 7',
    equationA: 'x + y = 7',
    equationB: 'x - y = 1',
    sumTarget: 7,
    differenceTarget: 1,
    start: { x: 2, y: 2 },
    target: { x: 4, y: 3 },
    hint: 'Follow the blue road and orange road until they meet.',
    completion: 'Second crossing reached. The road map is opening.'
  },
  {
    title: 'Final Crossing',
    equationA: 'x + y = 6',
    equationB: 'x - y = 2',
    sumTarget: 6,
    differenceTarget: 2,
    start: { x: 1, y: 3 },
    target: { x: 4, y: 2 },
    hint: 'The meeting square belongs to both roads.',
    completion: 'Final crossing reached. Equation Empire is complete.'
  }
];

const worldFiveStages: QuadraticStage[] = [
  {
    title: 'Square Puzzle',
    question: 'Find the two numbers whose square is 4.',
    equation: 'x² - 4 = 0',
    a: 1,
    b: 0,
    c: -4,
    roots: [-2, 2],
    start: 0,
    xMin: -3,
    xMax: 3,
    hint: 'Test a number by looking at the current value. A root makes the value 0.',
    completion: 'Great work. You found both numbers whose square is 4.'
  },
  {
    title: 'Factor Pair Puzzle',
    question: 'Find two numbers that add to 5 and multiply to 6.',
    equation: 'x² - 5x + 6 = 0',
    a: 1,
    b: -5,
    c: 6,
    roots: [2, 3],
    start: 0,
    xMin: -1,
    xMax: 6,
    hint: 'Look for a factor pair of 6 whose sum is 5.',
    completion: 'Great work. You found the factor pair.'
  },
  {
    title: 'Zero Product Puzzle',
    question: 'Find the two numbers that make x(x - 2) equal 0.',
    equation: 'x² - 2x = 0',
    a: 1,
    b: -2,
    c: 0,
    roots: [0, 2],
    start: -1,
    xMin: -1,
    xMax: 3,
    hint: 'For a product to be 0, at least one factor must be 0.',
    completion: 'Great work. You found both zero-product values.'
  }
];

const worldSixStages: SequenceStage[] = [
  {
    title: 'Next Number',
    mode: 'next',
    sequence: [2, 4, 6, 8],
    objective: 'What number comes next in 2, 4, 6, 8, __?',
    target: 10,
    startValue: 8,
    valueLabel: 'Blank Car',
    hint: 'Look at how much the numbers increase each time. Use Raise to make the blank car correct.',
    completion: 'Correct next number. Track 1 is clear.'
  },
  {
    title: 'Common Difference',
    mode: 'difference',
    sequence: [5, 8, 11, 14],
    objective: 'What is the common difference in 5, 8, 11, 14?',
    target: 3,
    startValue: 0,
    valueLabel: 'Jump Size',
    hint: 'Subtract one number from the next number. Use Raise to set the jump size.',
    completion: 'Correct common difference. Track 2 is clear.'
  },
  {
    title: 'Sum Of Terms',
    mode: 'sum',
    sequence: [1, 2, 3, 4],
    objective: 'Find the total of 1 + 2 + 3 + 4.',
    target: 10,
    startValue: 0,
    valueLabel: 'Total',
    hint: 'Tap each train car one time. The total box adds the numbers for you.',
    completion: 'Correct total. Sequence Runner is complete.'
  }
];

const worldSevenStages: CoordinateStage[] = [
  {
    title: 'Beacon Dock',
    objective: 'Start at the origin. Move 2 squares right and 3 squares up. Find the final point.',
    start: { x: 0, y: 0 },
    target: { x: 2, y: 3 },
    markers: [],
    targetVisible: false,
    hint: 'Move right when x needs to increase. Move up when y needs to increase.',
    completion: 'Beacon docked. The rover reached the correct coordinate.'
  },
  {
    title: 'Midpoint Relay',
    objective: 'Find the point exactly halfway between A and B.',
    start: { x: -2, y: 0 },
    target: { x: 0, y: 2 },
    markers: [
      { x: -2, y: 2, label: 'A', color: '#67e8f9' },
      { x: 2, y: 2, label: 'B', color: '#f472b6' }
    ],
    targetVisible: false,
    hint: 'Find the middle x-value and the middle y-value of A and B.',
    completion: 'Relay aligned. You found the point exactly between A and B.'
  },
  {
    title: 'Distance Drift',
    objective: 'Start at (-1, -1). Move 4 squares right and 3 squares up. Find the final point.',
    start: { x: -1, y: -1 },
    target: { x: 3, y: 2 },
    markers: [],
    targetVisible: false,
    hint: 'Read the x- and y-values on the grid, then move one square at a time.',
    completion: 'Rescue signal reached. Coordinate run complete.'
  }
];

const worldEightStages: TriangleStage[] = [
  {
    title: 'Scale Forge',
    sourceSide: 2,
    targetSide: 6,
    choices: ['x1', 'x2', 'x3', 'x4'],
    correct: 'x3',
    objective: 'Choose a scale rune that makes the small triangle fit the target frame.',
    hint: 'Compare one matching side in the small and target triangles.',
    completion: 'Forge aligned. The triangles now have the same scale.'
  },
  {
    title: 'Bridge Blueprint',
    sourceSide: 3,
    targetSide: 6,
    choices: ['x1', 'x2', 'x3', 'x4'],
    correct: 'x2',
    objective: 'Power the bridge by scaling the triangle to the blueprint frame.',
    hint: 'The same multiplier must work for every matching side.',
    completion: 'Bridge blueprint matched. The similarity link is stable.'
  },
  {
    title: 'Kingdom Seal',
    sourceSide: 2,
    targetSide: 8,
    choices: ['x2', 'x3', 'x4', 'x5'],
    correct: 'x4',
    objective: 'Set the final scale rune and seal the triangle kingdom.',
    hint: 'Start with the side lengths, then keep one multiplier for the whole shape.',
    completion: 'Kingdom seal complete. You matched the final similar triangle.'
  }
];

const worldNineStages: TangentStage[] = [
  {
    title: 'East Gate Beam',
    objective: 'Rotate the beam so it just touches the circle at the glowing point.',
    contactAngle: 0,
    targetBeamAngle: 90,
    initialBeamAngle: 45,
    hint: 'At the touching point, the beam must make a right angle with the radius.',
    completion: 'Perfect tangent. The east gate is powered.'
  },
  {
    title: 'Sky Port Beam',
    objective: 'Aim a tangent beam through the upper docking point.',
    contactAngle: -90,
    targetBeamAngle: 0,
    initialBeamAngle: 45,
    hint: 'First look at the direction of the radius, then turn the beam by one quarter turn.',
    completion: 'Sky port aligned. The beam touches without cutting the circle.'
  },
  {
    title: 'Orbit Lock',
    objective: 'Lock the final tangent beam onto the diagonal docking point.',
    contactAngle: 45,
    targetBeamAngle: 135,
    initialBeamAngle: 90,
    hint: 'A tangent is always perpendicular to the radius at exactly one point.',
    completion: 'Orbit lock secured. Every tangent gate is online.'
  }
];

const worldTenStages: VolumeStage[] = [
  {
    title: 'Cube Vault',
    length: 3,
    breadth: 3,
    targetLayers: 3,
    shape: 'Cube',
    objective: 'Stack block layers to match the vault blueprint.',
    hint: 'A cube uses the same measurement for length, breadth, and height.',
    completion: 'Vault built. Every layer fits the cube blueprint.'
  },
  {
    title: 'Cargo Pod',
    length: 2,
    breadth: 3,
    targetLayers: 4,
    shape: 'Cuboid',
    objective: 'Build the cargo pod by stacking the correct number of floor layers.',
    hint: 'Each new layer has the same length and breadth as the floor below it.',
    completion: 'Cargo pod locked. The cuboid blueprint is complete.'
  },
  {
    title: 'Tile Deck',
    length: 5,
    breadth: 6,
    targetLayers: 1,
    shape: 'Rectangle deck',
    objective: 'Lay one complete tile deck over the rectangular blueprint.',
    hint: 'A flat deck has one layer. Count the tiles in its rows and columns.',
    completion: 'Tile deck complete. The rectangular floor is ready.'
  }
];

const worldElevenStages: TrigStage[] = [
  {
    title: 'Equal Rise Shot',
    targetAngle: 45,
    run: 170,
    rise: 170,
    objective: 'Set the scope angle that matches the equal rise and run target path.',
    hint: 'When the vertical rise and horizontal run look equal, use the matching standard angle.',
    completion: 'Direct hit. The equal-rise target is cleared.'
  },
  {
    title: 'Low Ridge Shot',
    targetAngle: 30,
    run: 220,
    rise: 127,
    objective: 'Hit the target on the gentle ridge path.',
    hint: 'A gentle rise has a longer horizontal run than vertical rise.',
    completion: 'Low ridge target cleared. Your scope reads the shallow triangle.'
  },
  {
    title: 'High Peak Shot',
    targetAngle: 60,
    run: 120,
    rise: 208,
    objective: 'Set the scope for the steep peak path.',
    hint: 'A steep rise climbs more vertically than it travels horizontally.',
    completion: 'High peak target cleared. The trigonometry range is secure.'
  }
];

const worldTwelveStages: SurveyStage[] = [
  {
    title: 'Tower Beacon',
    height: 10,
    startRange: 6,
    objective: 'Drive the rover to the ground marker where its 45 degree rescue line reaches the beacon.',
    hint: 'At a 45 degree elevation, the horizontal distance and vertical height match.',
    completion: 'Beacon reached. The rescue line meets the tower platform.'
  },
  {
    title: 'Cliff Signal',
    height: 7,
    startRange: 10,
    objective: 'Set the rover range so the rescue line meets the cliff signal.',
    hint: 'Keep the 45 degree triangle balanced: the two short sides are equal.',
    completion: 'Cliff signal secured. The rover is at the correct range.'
  },
  {
    title: 'Sky Deck',
    height: 12,
    startRange: 8,
    objective: 'Position the rescue rover to connect with the sky-deck beacon.',
    hint: 'Use the tower height as your ground-distance guide at 45 degrees.',
    completion: 'Sky deck rescue complete. All survey routes are clear.'
  }
];

const worldThirteenStages: ProbabilityStage[] = [
  {
    title: 'Coin Toss',
    outcomes: ['Head', 'Tail'],
    favorable: ['Head'],
    question: 'A coin has two sides: Head and Tail. What is the chance of getting Head?',
    choices: ['1/2', '1/3', '1/4'],
    answer: '1/2',
    hint: 'There is 1 Head out of 2 sides.',
    completion: 'Correct. Head is 1 out of 2 sides.'
  },
  {
    title: 'Die Roll',
    outcomes: ['1', '2', '3', '4', '5', '6'],
    favorable: ['6'],
    question: 'A die has six numbers. What is the chance of rolling a 6?',
    choices: ['1/2', '1/4', '1/6'],
    answer: '1/6',
    hint: 'There is 1 six out of 6 numbers.',
    completion: 'Correct. A six is 1 out of 6 numbers.'
  },
  {
    title: 'Even Number Roll',
    outcomes: ['1', '2', '3', '4', '5', '6'],
    favorable: ['2', '4', '6'],
    question: 'A die has six numbers. What is the chance of getting an even number: 2, 4, or 6?',
    choices: ['1/3', '1/2', '2/3'],
    answer: '1/2',
    hint: 'There are 3 even numbers out of 6 numbers. 3/6 is the same as 1/2.',
    completion: 'Correct. 3 out of 6 is the same as 1/2.'
  }
];

const worldFourteenStages: DataStage[] = [
  {
    title: 'Number Balancer',
    kind: 'mean',
    values: ['2', '4', '6'],
    choices: ['3', '4', '5'],
    correct: ['4'],
    objective: 'Choose the number that makes the data balance.',
    hint: 'Add the numbers, then share the total equally.',
    completion: 'Balanced. You found the average value.'
  },
  {
    title: 'Sorting Rail',
    kind: 'median',
    values: ['9', '3', '7'],
    choices: ['9', '3', '7'],
    correct: ['3', '7', '9'],
    objective: 'Tap the numbers from smallest to biggest.',
    hint: 'Put the numbers in order. Then look at the middle one.',
    completion: 'Sorted. The middle value is now clear.'
  },
  {
    title: 'Repeat Scanner',
    kind: 'mode',
    values: ['5', '5', '8', '9'],
    choices: ['5', '8', '9'],
    correct: ['5'],
    objective: 'Tap the number that appears more than once.',
    hint: 'Look for the number that repeats.',
    completion: 'Repeat found. You found the mode.'
  }
];


function App() {
  const [screen, setScreen] = useState<Screen>('splash');
  const [activeWorldId, setActiveWorldId] = useState(1);
  const generateChallenges = usePlayerStore((state) => state.generateChallenges);

  useEffect(() => {
    generateChallenges();
  }, [generateChallenges]);

  const activeWorld = worldById(activeWorldId);

  return (
    <div className="min-h-screen bg-ink text-slate-100">
      <div className="fixed inset-0 bg-[radial-gradient(circle_at_20%_10%,rgba(34,211,238,0.16),transparent_30%),radial-gradient(circle_at_80%_0%,rgba(249,115,22,0.14),transparent_25%),linear-gradient(135deg,#07111f_0%,#102033_50%,#111827_100%)]" />
      <div className="relative z-10 flex min-h-screen flex-col">
        {screen !== 'splash' && <TopBar screen={screen} setScreen={setScreen} />}
        <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 py-5 sm:px-6 lg:px-8">
          <AnimatePresence mode="wait">
            {screen === 'splash' && (
              <SplashScreen
                onEnter={() => setScreen('home')}
                onEnterWorld={(worldId) => {
                  setActiveWorldId(worldId);
                  setScreen('play');
                }}
              />
            )}
            {screen === 'home' && <HomeScreen setScreen={setScreen} setActiveWorldId={setActiveWorldId} />}
            {screen === 'map' && <WorldMap setScreen={setScreen} setActiveWorldId={setActiveWorldId} />}
            {screen === 'play' && <PlayScreen world={activeWorld} setScreen={setScreen} />}
            {screen === 'profile' && <ProfileScreen />}
            {screen === 'challenges' && <ChallengesScreen setScreen={setScreen} setActiveWorldId={setActiveWorldId} />}
            {screen === 'leaderboard' && <LeaderboardScreen />}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}

function Panel({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={`border border-white/10 bg-slate-950/58 shadow-glow backdrop-blur ${className}`}>{children}</div>;
}

function HintReveal({ hint }: { hint: string }) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="mt-3">
      <button type="button" className="btn-secondary compact" onClick={() => setVisible((value) => !value)}>
        <Sparkles size={16} />
        {visible ? 'Hide Hint' : 'Hint'}
      </button>
      {visible && (
        <p className="mt-3 rounded border border-aqua/20 bg-aqua/10 p-3 text-sm leading-6 text-slate-100">
          <span className="font-black text-aqua">Hint:</span> {hint}
        </p>
      )}
    </div>
  );
}

function TopBar({ screen, setScreen }: { screen: Screen; setScreen: (screen: Screen) => void }) {
  const player = usePlayerStore();
  const nav = [
    { screen: 'home' as const, icon: Home, label: 'Home' },
    { screen: 'map' as const, icon: Map, label: 'Map' },
    { screen: 'challenges' as const, icon: Target, label: 'Challenges' },
    { screen: 'leaderboard' as const, icon: Trophy, label: 'Ranks' },
    { screen: 'profile' as const, icon: UserRound, label: 'Profile' }
  ];
  return (
    <header className="sticky top-0 z-20 border-b border-white/10 bg-ink/82 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <button onClick={() => setScreen('home')} className="flex min-w-0 items-center gap-3 text-left">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded bg-aqua text-ink">
            <Sparkles size={22} />
          </div>
          <div className="min-w-0">
            <div className="truncate text-sm font-black uppercase tracking-wide">Pehchaan Maths Adventure</div>
            <div className="truncate text-xs text-slate-400">Class 10</div>
          </div>
        </button>
        <div className="hidden items-center gap-1 rounded border border-white/10 bg-white/5 p-1 md:flex">
          {nav.map((item) => (
            <button
              key={item.screen}
              onClick={() => setScreen(item.screen)}
              className={`grid h-9 w-10 place-items-center rounded transition ${screen === item.screen ? 'bg-white text-ink' : 'text-slate-300 hover:bg-white/10'}`}
              title={item.label}
            >
              <item.icon size={18} />
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 text-xs font-bold">
          <StatPill icon={<Zap size={15} />} value={player.xp} label="XP" />
          <StatPill icon={<Star size={15} />} value={player.stars} label="Stars" />
          <StatPill icon={<Gem size={15} />} value={player.gems} label="Gems" />
        </div>
      </div>
      <div className="grid grid-cols-5 border-t border-white/10 md:hidden">
        {nav.map((item) => (
          <button
            key={item.screen}
            onClick={() => setScreen(item.screen)}
            className={`flex items-center justify-center gap-1 py-2 text-xs ${screen === item.screen ? 'bg-white text-ink' : 'text-slate-300'}`}
          >
            <item.icon size={15} />
            <span>{item.label}</span>
          </button>
        ))}
      </div>
    </header>
  );
}

function StatPill({ icon, value, label }: { icon: React.ReactNode; value: number; label: string }) {
  return (
    <div className="flex h-9 items-center gap-1 rounded border border-white/10 bg-white/8 px-2 text-slate-100">
      {icon}
      <span>{value.toLocaleString()}</span>
      <span className="hidden text-slate-400 sm:inline">{label}</span>
    </div>
  );
}

const galaxyLayout = [
  { id: 1, x: 13, y: 68 },
  { id: 2, x: 23, y: 52 },
  { id: 3, x: 36, y: 41 },
  { id: 4, x: 51, y: 34 },
  { id: 5, x: 66, y: 38 },
  { id: 6, x: 78, y: 51 },
  { id: 7, x: 78, y: 67 },
  { id: 8, x: 65, y: 78 },
  { id: 9, x: 49, y: 81 },
  { id: 10, x: 34, y: 72 },
  { id: 11, x: 31, y: 57 },
  { id: 12, x: 44, y: 51 },
  { id: 13, x: 57, y: 58 },
  { id: 14, x: 54, y: 69 }
];

function SplashScreen({ onEnter, onEnterWorld }: { onEnter: () => void; onEnterWorld: (worldId: number) => void }) {
  const player = usePlayerStore();
  const [busy, setBusy] = useState(false);
  const [featuredWorldId, setFeaturedWorldId] = useState(1);
  const featuredWorld = worldById(featuredWorldId);
  const selectedProgress = player.progress[featuredWorld.id];
  const selectedCleared = selectedProgress?.completedProblems.length ?? 0;
  const selectedStars = selectedProgress?.stars ?? 0;
  const unlockedCount = worlds.filter((world) => player.progress[world.id]?.unlocked).length || 1;
  const routePoints = galaxyLayout.map((node) => `${node.x},${node.y}`).join(' ');

  const enterGuest = async () => {
    setBusy(true);
    player.continueAsLocalGuest();
    setBusy(false);
    onEnterWorld(featuredWorld.id);
  };

  return (
    <motion.section
      key="splash"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -18 }}
      className="grid min-h-screen place-items-center py-6 lg:py-10"
    >
      <div className="grid w-full gap-5 xl:grid-cols-[320px_minmax(0,1fr)_330px] xl:items-stretch">
        <aside className="flex flex-col rounded-lg border border-white/10 bg-slate-950/35 p-5">
          <div className="inline-flex w-fit items-center gap-2 rounded border border-aqua/30 bg-aqua/10 px-3 py-2 text-sm font-bold text-aqua">
            <ShieldCheck size={18} />
            Mission Control
          </div>
          <h1 className="mt-6 text-4xl font-black leading-[1.04] text-white sm:text-5xl">
            Pehchaan Maths Adventure
          </h1>
          <p className="mt-4 text-base leading-7 text-slate-300">
            Travel through a galaxy of 14 Class 10 maths worlds. Pick a planet, clear three missions, and keep moving.
          </p>

          <div className="mt-6 border-y border-white/10 py-5">
            <p className="text-xs font-black uppercase tracking-wide text-aqua">Galaxy Status</p>
            <div className="mt-3 space-y-3">
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="text-slate-300">Unlocked route</span>
                <span className="font-black text-white">{unlockedCount} / 14</span>
              </div>
              <div className="h-2 overflow-hidden rounded bg-slate-800">
                <div className="h-full rounded bg-aqua" style={{ width: `${(unlockedCount / 14) * 100}%` }} />
              </div>
              <div className="flex items-center justify-between text-sm text-slate-400">
                <span>Selected</span>
                <span>World {featuredWorld.id}</span>
              </div>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-2 text-center">
            <div className="rounded border border-white/10 bg-white/5 px-2 py-3"><div className="text-2xl font-black text-aqua">14</div><div className="mt-1 text-xs text-slate-400">Worlds</div></div>
            <div className="rounded border border-white/10 bg-white/5 px-2 py-3"><div className="text-2xl font-black text-ember">42</div><div className="mt-1 text-xs text-slate-400">Missions</div></div>
            <div className="rounded border border-white/10 bg-white/5 px-2 py-3"><div className="text-2xl font-black text-leaf">Live</div><div className="mt-1 text-xs text-slate-400">Progress</div></div>
          </div>

          <div className="mt-6 grid gap-3">
            <button onClick={enterGuest} disabled={busy} className="btn-primary w-full justify-center">
              <Play size={19} />
              Launch World {featuredWorld.id}
            </button>
            <button onClick={onEnter} disabled={busy} className="btn-secondary w-full justify-center">
              <Map size={19} />
              Open Dashboard
            </button>
          </div>

          <p className="mt-auto pt-5 text-xs leading-5 text-slate-500">Tap any planet on the galaxy map to change the selected mission.</p>
        </aside>

        <section className="rounded-lg border border-white/10 bg-slate-950/35 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-black uppercase tracking-wide text-aqua">Galaxy Map</p>
              <h2 className="mt-1 text-2xl font-black text-white">All 14 worlds in one route</h2>
            </div>
            <div className="rounded border border-white/10 bg-white/5 px-3 py-2 text-sm font-bold text-slate-300">
              Selected: <span className="text-aqua">World {featuredWorld.id}</span>
            </div>
          </div>

          <div className="relative mt-4 min-h-[580px] overflow-hidden rounded-lg border border-aqua/20 bg-[radial-gradient(circle_at_50%_48%,rgba(34,211,238,0.16),transparent_28%),radial-gradient(circle_at_18%_82%,rgba(250,204,21,0.14),transparent_24%),linear-gradient(135deg,rgba(15,23,42,0.95),rgba(2,6,23,0.92))]">
            <div className="absolute left-1/2 top-1/2 h-[88%] w-[88%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10" />
            <div className="absolute left-1/2 top-1/2 h-[66%] w-[66%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-aqua/10" />
            <div className="absolute left-1/2 top-1/2 h-[42%] w-[42%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-ember/10" />
            <div className="absolute inset-0 opacity-35">
              {Array.from({ length: 34 }).map((_, index) => (
                <span
                  key={index}
                  className="absolute h-1 w-1 rounded-full bg-white"
                  style={{
                    left: `${(index * 37) % 100}%`,
                    top: `${(index * 59) % 100}%`,
                    opacity: 0.25 + (index % 4) * 0.14
                  }}
                />
              ))}
            </div>
            <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <polyline points={routePoints} fill="none" stroke="rgba(34,211,238,0.32)" strokeWidth="0.8" strokeLinecap="round" strokeLinejoin="round" />
              <polyline points={routePoints} fill="none" stroke="rgba(248,250,252,0.16)" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>

            {galaxyLayout.map((node) => {
              const world = worldById(node.id);
              const active = world.id === featuredWorld.id;
              const progress = player.progress[world.id];
              const unlocked = progress?.unlocked ?? world.id === 1;
              return (
                <button
                  key={world.id}
                  type="button"
                  onClick={() => setFeaturedWorldId(world.id)}
                  aria-label={`Select World ${world.id}: ${world.title}`}
                  className={`absolute z-10 grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 place-items-center text-center transition hover:scale-105 ${active ? 'scale-110' : ''}`}
                  style={{ left: `${node.x}%`, top: `${node.y}%` }}
                >
                  <span
                    className={`grid h-12 w-12 place-items-center rounded-full border-2 text-sm font-black ${active ? 'text-ink' : unlocked ? 'text-white' : 'text-slate-400'}`}
                    style={{
                      background: active ? world.palette.accent : `linear-gradient(135deg, ${world.palette.primary}, ${world.palette.secondary})`,
                      borderColor: active ? '#f8fafc' : unlocked ? 'rgba(248,250,252,0.55)' : 'rgba(148,163,184,0.35)',
                      boxShadow: active ? `0 0 0 8px ${world.palette.accent}24, 0 0 34px ${world.palette.accent}` : `0 0 20px ${world.palette.primary}42`
                    }}
                  >
                    {world.id}
                  </span>
                  <span className={`pointer-events-none absolute left-1/2 top-[calc(100%+0.5rem)] hidden w-max max-w-28 -translate-x-1/2 rounded border px-2 py-1 text-[10px] font-black uppercase leading-4 tracking-wide md:block ${active ? 'border-aqua/40 bg-slate-950 text-aqua' : 'border-white/10 bg-slate-950/72 text-slate-300'}`}>
                    {world.title}
                  </span>
                </button>
              );
            })}

          </div>
        </section>

        <aside className="rounded-lg border border-white/10 bg-slate-950/35 p-5">
          <p className="text-sm font-black uppercase tracking-wide text-aqua">Selected Briefing</p>
          <div className="mt-4 rounded-lg border border-white/10 bg-white/5 p-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-black uppercase tracking-wide text-slate-400">World {featuredWorld.id}</p>
                <h2 className="mt-1 text-2xl font-black text-white">{featuredWorld.title}</h2>
                <p className="mt-1 text-sm font-bold text-aqua">{featuredWorld.chapter}</p>
              </div>
              <div className="grid h-12 w-12 place-items-center rounded border border-aqua/40 bg-aqua/15 text-xl font-black text-aqua">
                {featuredWorld.id}
              </div>
            </div>
            <p className="mt-4 text-sm leading-6 text-slate-300">{featuredWorld.mission}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {featuredWorld.conceptTags.map((tag) => (
                <span key={tag} className="rounded border border-white/10 bg-slate-950/70 px-2 py-1 text-xs font-bold text-slate-300">{tag}</span>
              ))}
            </div>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            <div className="rounded border border-white/10 bg-white/5 px-2 py-3">
              <div className="text-xl font-black text-aqua">{selectedCleared}/3</div>
              <div className="mt-1 text-xs text-slate-400">Cleared</div>
            </div>
            <div className="rounded border border-white/10 bg-white/5 px-2 py-3">
              <div className="text-xl font-black text-yellow-300">{selectedStars}</div>
              <div className="mt-1 text-xs text-slate-400">Stars</div>
            </div>
            <div className="rounded border border-white/10 bg-white/5 px-2 py-3">
              <div className="text-xl font-black text-leaf">{featuredWorld.problems.length}</div>
              <div className="mt-1 text-xs text-slate-400">Missions</div>
            </div>
          </div>

          <button onClick={enterGuest} disabled={busy} className="btn-primary mt-5 w-full justify-center">
            <Target size={18} />
            Start Selected Mission
          </button>
        </aside>
      </div>
    </motion.section>
  );
}

function HomeScreen({ setScreen, setActiveWorldId }: { setScreen: (screen: Screen) => void; setActiveWorldId: (id: number) => void }) {
  const player = usePlayerStore();
  const nextWorld = worlds.find((world) => player.progress[world.id]?.unlocked && (player.progress[world.id]?.stars ?? 0) < 3) ?? worlds[0];
  const accuracy = player.telemetry.length ? Math.round((player.telemetry.filter((event) => event.correct).length / player.telemetry.length) * 100) : 0;
  const unlockedWorlds = worlds.filter((world) => player.progress[world.id]?.unlocked).length || 1;
  const clearedMissions = Object.values(player.progress).reduce((sum, entry) => sum + entry.completedProblems.length, 0);
  const totalMissions = worlds.length * 3;
  const routePercent = Math.round((unlockedWorlds / worlds.length) * 100);
  const nextWorldProgress = player.progress[nextWorld.id];
  const nextWorldCleared = nextWorldProgress?.completedProblems.length ?? 0;

  return (
    <motion.section key="home" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-5">
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_390px]">
        <Panel className="overflow-hidden rounded-lg">
          <div className="relative p-5 sm:p-6">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_16%_10%,rgba(34,211,238,0.14),transparent_28%),radial-gradient(circle_at_84%_14%,rgba(249,115,22,0.16),transparent_26%)]" />
            <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-3xl">
                <div className="inline-flex items-center gap-2 rounded border border-aqua/30 bg-aqua/10 px-3 py-2 text-xs font-black uppercase tracking-wide text-aqua">
                  <Sparkles size={16} />
                  Dashboard
                </div>
                <h2 className="mt-4 text-3xl font-black leading-tight text-white sm:text-4xl">
                  Welcome back, {player.displayName}
                </h2>
                <p className="mt-3 max-w-2xl text-base leading-7 text-slate-300">
                  Your next route is <span className="font-black text-aqua">{nextWorld.chapter}</span>. Clear short missions, earn stars, and unlock the next world.
                </p>
              </div>
              <button
                className="btn-primary shrink-0"
                onClick={() => {
                  setActiveWorldId(nextWorld.id);
                  setScreen('play');
                }}
              >
                <Play size={18} />
                Quick Launch
              </button>
            </div>

            <div className="relative mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <MetricCard icon={<Zap />} label="Total XP" value={player.xp} tint="text-aqua" note={`${clearedMissions}/${totalMissions} missions`} />
              <MetricCard icon={<Star />} label="Stars" value={player.stars} tint="text-yellow-300" note={`${unlockedWorlds} worlds open`} />
              <MetricCard icon={<BadgeCheck />} label="Accuracy" value={`${accuracy}%`} tint="text-leaf" note={`${player.telemetry.length} attempts`} />
              <MetricCard icon={<RefreshCw />} label="Daily Streak" value={player.streak} tint="text-ember" note="keep it alive" />
            </div>

            <div className="relative mt-5 grid gap-4 rounded-lg border border-white/10 bg-slate-950/42 p-4 md:grid-cols-[1fr_260px] md:items-center">
              <div>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="font-black uppercase tracking-wide text-slate-400">Overall Route</span>
                  <span className="font-black text-aqua">{routePercent}%</span>
                </div>
                <div className="mt-3 h-3 overflow-hidden rounded bg-slate-800">
                  <div className="h-full rounded bg-aqua" style={{ width: `${routePercent}%` }} />
                </div>
              </div>
              <div className="rounded border border-white/10 bg-white/5 p-3">
                <p className="text-xs font-black uppercase tracking-wide text-slate-400">Next Mission</p>
                <div className="mt-1 flex items-center justify-between gap-3">
                  <span className="font-black text-white">World {nextWorld.id}</span>
                  <span className="text-sm font-bold text-aqua">{nextWorldCleared}/3 clear</span>
                </div>
                <p className="mt-1 truncate text-sm text-slate-400">{nextWorld.title}</p>
              </div>
            </div>
          </div>
        </Panel>

        <Panel className="rounded-lg p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-black uppercase tracking-wide text-aqua">Live Tasks</p>
              <h3 className="mt-1 text-2xl font-black">Active Challenges</h3>
            </div>
            <div className="grid h-11 w-11 place-items-center rounded border border-aqua/30 bg-aqua/10 text-aqua">
              <Target size={22} />
            </div>
          </div>
          <div className="mt-5 space-y-3">
            {player.challenges.map((challenge) => (
              <ChallengeCard key={challenge.id} challenge={challenge} setScreen={setScreen} setActiveWorldId={setActiveWorldId} />
            ))}
          </div>
        </Panel>
      </div>

      <Panel className="rounded-lg p-5">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-black uppercase tracking-wide text-aqua">World Progress</p>
            <h3 className="mt-1 text-2xl font-black">Class 10 Route</h3>
          </div>
          <button className="btn-secondary compact" onClick={() => setScreen('map')}>
            <Map size={17} />
            Open Map
          </button>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {worlds.map((world) => (
            <WorldCard key={world.id} world={world} compact setScreen={setScreen} setActiveWorldId={setActiveWorldId} />
          ))}
        </div>
      </Panel>
    </motion.section>
  );
}

function MetricCard({ icon, label, value, tint, note }: { icon: React.ReactNode; label: string; value: string | number; tint: string; note: string }) {
  return (
    <div className="rounded-lg border border-white/10 bg-white/6 p-4 transition hover:border-white/20 hover:bg-white/8">
      <div className="flex items-start justify-between gap-3">
        <div className={`grid h-10 w-10 place-items-center rounded border border-white/10 bg-slate-950/55 ${tint}`}>{icon}</div>
        <span className="rounded border border-white/10 bg-white/5 px-2 py-1 text-[11px] font-bold uppercase tracking-wide text-slate-500">{label}</span>
      </div>
      <div className="mt-4 text-3xl font-black text-white">{typeof value === 'number' ? value.toLocaleString() : value}</div>
      <div className="mt-1 text-xs font-bold uppercase tracking-wide text-slate-400">{note}</div>
    </div>
  );
}

function ChallengeCard({ challenge, setScreen, setActiveWorldId }: { challenge: Challenge; setScreen: (screen: Screen) => void; setActiveWorldId: (id: number) => void }) {
  const challengeWorld = worldById(challenge.worldId);
  const progress = Math.min(100, Math.round((challenge.progress / challenge.target) * 100));

  return (
    <button
      className="group w-full rounded-lg border border-white/10 bg-white/5 p-4 text-left transition hover:-translate-y-0.5 hover:border-aqua/35 hover:bg-aqua/10"
      onClick={() => {
        setActiveWorldId(challenge.worldId);
        setScreen('play');
      }}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="rounded border border-ember/30 bg-ember/10 px-2 py-1 text-[11px] font-black uppercase tracking-wide text-ember">{challenge.type}</span>
          <h4 className="mt-3 text-base font-black leading-6 text-white">{challenge.label}</h4>
          <p className="mt-1 text-sm text-slate-400">World {challengeWorld.id}: {challengeWorld.chapter}</p>
        </div>
        <ArrowRight size={18} className="mt-1 shrink-0 text-slate-500 transition group-hover:text-aqua" />
      </div>
      <div className="mt-4 flex items-center justify-between text-xs font-black uppercase tracking-wide">
        <span className="text-slate-500">Progress</span>
        <span className="text-aqua">{challenge.progress}/{challenge.target}</span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded bg-slate-800">
        <div className="h-full rounded bg-aqua" style={{ width: `${progress}%` }} />
      </div>
    </button>
  );
}

function WorldMap({ setScreen, setActiveWorldId }: { setScreen: (screen: Screen) => void; setActiveWorldId: (id: number) => void }) {
  return (
    <motion.section key="map" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="space-y-5">
      <div>
        <p className="text-sm font-bold uppercase tracking-wide text-aqua">Chapter Navigation</p>
        <h2 className="mt-2 text-3xl font-black text-white">World Map</h2>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {worlds.map((world) => (
          <WorldCard key={world.id} world={world} setScreen={setScreen} setActiveWorldId={setActiveWorldId} />
        ))}
      </div>
    </motion.section>
  );
}

function WorldCard({
  world,
  setScreen,
  setActiveWorldId,
  compact = false
}: {
  world: WorldDefinition;
  setScreen: (screen: Screen) => void;
  setActiveWorldId: (id: number) => void;
  compact?: boolean;
}) {
  const progress = usePlayerStore((state) => state.progress[world.id]);
  const locked = !progress?.unlocked;
  const cleared = progress?.completedProblems.length ?? 0;
  const progressPercent = Math.min(100, (cleared / world.problems.length) * 100);
  return (
    <button
      disabled={locked}
      onClick={() => {
        setActiveWorldId(world.id);
        setScreen('play');
      }}
      className={`group relative min-h-44 overflow-hidden rounded-lg border p-4 text-left transition ${locked ? 'border-white/5 bg-slate-950/40 opacity-55' : 'border-white/10 bg-white/6 hover:-translate-y-1 hover:border-white/25 hover:bg-white/10'}`}
      style={{
        boxShadow: locked ? undefined : `inset 0 4px 0 ${world.palette.primary}`,
        background: locked ? undefined : `linear-gradient(135deg, ${world.palette.primary}12, rgba(255,255,255,0.04) 38%, rgba(2,6,23,0.38))`
      }}
    >
      <div className="pointer-events-none absolute right-0 top-0 h-24 w-24 translate-x-8 -translate-y-8 rounded-full opacity-20" style={{ background: world.palette.accent }} />
      <div className="flex items-start justify-between gap-3">
        <div className="grid h-11 w-11 place-items-center rounded border border-white/20 font-black text-ink" style={{ background: world.palette.accent }}>
          {world.id}
        </div>
        <div className="text-right">
          <div className="flex justify-end">
            {Array.from({ length: 3 }).map((_, index) => (
              <Star key={index} size={16} className={index < (progress?.stars ?? 0) ? 'fill-yellow-300 text-yellow-300' : 'text-slate-600'} />
            ))}
          </div>
          <div className={`mt-2 rounded border px-2 py-1 text-[11px] font-black uppercase tracking-wide ${locked ? 'border-white/10 bg-white/5 text-slate-500' : 'border-aqua/20 bg-aqua/10 text-aqua'}`}>
            {locked ? 'Locked' : `${cleared}/${world.problems.length} clear`}
          </div>
        </div>
      </div>
      <h3 className="mt-4 text-lg font-black leading-6 text-white">{world.title}</h3>
      <p className="mt-1 text-sm font-bold text-aqua">{world.chapter}</p>
      {!compact && <p className="mt-3 line-clamp-2 text-sm text-slate-300">{world.mission}</p>}
      <div className="mt-4 h-2 overflow-hidden rounded bg-slate-800">
        <div className="h-full rounded" style={{ width: `${progressPercent}%`, background: world.palette.accent }} />
      </div>
      <div className="mt-4 flex items-center justify-between gap-3 text-xs text-slate-400">
        <span className="truncate">{world.genre}</span>
        <span className="font-black text-slate-300">{locked ? 'Locked' : 'Play'}</span>
      </div>
    </button>
  );
}

function PlayScreen({ world, setScreen }: { world: WorldDefinition; setScreen: (screen: Screen) => void }) {
  if (world.id === 1) {
    return <WorldOneGameplay world={world} setScreen={setScreen} />;
  }
  if (world.id === 2) {
    return <WorldTwoGameplay world={world} setScreen={setScreen} />;
  }
  if (world.id === 3) {
    return <WorldThreeGameplay world={world} setScreen={setScreen} />;
  }
  if (world.id === 4) {
    return <WorldFourGameplay world={world} setScreen={setScreen} />;
  }
  if (world.id === 5) {
    return <WorldFiveGameplay world={world} setScreen={setScreen} />;
  }
  if (world.id === 6) {
    return <WorldSixGameplay world={world} setScreen={setScreen} />;
  }
  if (world.id === 7) {
    return <WorldSevenGameplay world={world} setScreen={setScreen} />;
  }
  if (world.id === 8) {
    return <WorldEightGameplay world={world} setScreen={setScreen} />;
  }
  if (world.id === 9) {
    return <WorldNineGameplay world={world} setScreen={setScreen} />;
  }
  if (world.id === 10) {
    return <WorldTenGameplay world={world} setScreen={setScreen} />;
  }
  if (world.id === 11) {
    return <WorldElevenGameplay world={world} setScreen={setScreen} />;
  }
  if (world.id === 12) {
    return <WorldTwelveGameplay world={world} setScreen={setScreen} />;
  }
  if (world.id === 13) {
    return <WorldThirteenGameplay world={world} setScreen={setScreen} />;
  }
  if (world.id === 14) {
    return <WorldFourteenGameplay world={world} setScreen={setScreen} />;
  }
  return <StandardPlayScreen world={world} setScreen={setScreen} />;
}

function WorldOneGameplay({ world, setScreen }: { world: WorldDefinition; setScreen: (screen: Screen) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gateResolvingRef = useRef(false);
  const [stageIndex, setStageIndex] = useState(0);
  const [player, setPlayer] = useState({ x: 0, y: 2 });
  const [energy, setEnergy] = useState(3);
  const [selectedGate, setSelectedGate] = useState<{ value: string; correct: boolean } | null>(null);
  const [feedback, setFeedback] = useState('Move to the correct number gate. Use arrow keys or the buttons.');
  const [startedAt, setStartedAt] = useState(performance.now());
  const completeProblem = usePlayerStore((state) => state.completeProblem);
  const progress = usePlayerStore((state) => state.progress[world.id]);
  const problem = world.problems[Math.min(stageIndex, world.problems.length - 1)];
  const complete = stageIndex >= world.problems.length;

  const resetRun = () => {
    setStageIndex(0);
    setPlayer({ x: 0, y: 2 });
    setEnergy(3);
    setSelectedGate(null);
    gateResolvingRef.current = false;
    setFeedback('Move to the correct number gate. Use arrow keys or the buttons.');
    setStartedAt(performance.now());
  };

  const recordAttempt = useCallback((correct: boolean, answer: string) => {
    completeProblem(
      {
        at: Date.now(),
        worldId: world.id,
        problemId: problem.id,
        correct,
        latencyMs: Math.round(performance.now() - startedAt),
        answer
      },
      reward
    );
    setStartedAt(performance.now());
  }, [completeProblem, problem.id, startedAt, world.id]);

  const chooseGate = useCallback((gate: NumberGate) => {
    if (complete || selectedGate || gateResolvingRef.current) {
      return;
    }
    gateResolvingRef.current = true;
    const correct = gate.value === problem.answer;
    setSelectedGate({ value: gate.value, correct });
    recordAttempt(correct, gate.value);
    if (correct) {
      setFeedback('Correct gate. Moving to the next stage...');
      window.setTimeout(() => {
        setSelectedGate(null);
        gateResolvingRef.current = false;
        if (stageIndex + 1 >= world.problems.length) {
          setStageIndex((value) => value + 1);
          setFeedback(`World complete. You cleared all ${world.problems.length} number gates.`);
        } else {
          setStageIndex((value) => value + 1);
          setPlayer({ x: 0, y: 2 });
          setFeedback('New question loaded. Find the correct number gate.');
        }
      }, 650);
      return;
    }
    const nextEnergy = energy - 1;
    setEnergy(nextEnergy);
    setFeedback(nextEnergy > 0 ? 'Wrong gate. Try a different number gate.' : 'Energy restored. Try the route again.');
    if (nextEnergy <= 0) {
      setEnergy(3);
      setPlayer({ x: 0, y: 2 });
    }
    window.setTimeout(() => {
      setSelectedGate(null);
      gateResolvingRef.current = false;
    }, 650);
  }, [complete, energy, problem, recordAttempt, selectedGate, stageIndex, world.problems.length]);

  const move = useCallback((dx: number, dy: number) => {
    if (complete || selectedGate) {
      return;
    }
    setPlayer((current) => {
      const next = {
        x: Math.max(0, Math.min(9, current.x + dx)),
        y: Math.max(0, Math.min(5, current.y + dy))
      };
      if (worldOneWalls.has(`${next.x},${next.y}`)) {
        setFeedback('Blocked path. Try another route.');
        return current;
      }
      const gate = worldOneGates[stageIndex]?.find((item) => item.x === next.x && item.y === next.y);
      if (gate) {
        window.setTimeout(() => chooseGate(gate), 0);
      }
      return next;
    });
  }, [chooseGate, complete, selectedGate, stageIndex]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const keyMoves: Record<string, [number, number]> = {
        ArrowUp: [0, -1],
        ArrowDown: [0, 1],
        ArrowLeft: [-1, 0],
        ArrowRight: [1, 0],
        w: [0, -1],
        s: [0, 1],
        a: [-1, 0],
        d: [1, 0]
      };
      const delta = keyMoves[event.key];
      if (delta) {
        event.preventDefault();
        move(delta[0], delta[1]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [complete, energy, move, problem, stageIndex, startedAt]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) {
      return undefined;
    }
    let frame = 0;
    let animation = 0;
    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      const ratio = window.devicePixelRatio || 1;
      canvas.width = Math.max(720, Math.floor(bounds.width * ratio));
      canvas.height = Math.floor(540 * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);
    const draw = () => {
      drawWorldOneMaze(context, canvas.clientWidth, 540, world, problem, player, stageIndex, energy, feedback, frame, complete, selectedGate);
      frame += 1;
      animation = window.requestAnimationFrame(draw);
    };
    draw();
    return () => {
      window.cancelAnimationFrame(animation);
      window.removeEventListener('resize', resize);
    };
  }, [complete, energy, feedback, player, problem, selectedGate, stageIndex, world]);

  return (
    <motion.section key="world-one-gameplay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid gap-5 xl:grid-cols-[1fr_360px]">
      <Panel className="overflow-hidden rounded-lg">
        <div className="border-b border-white/10 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold uppercase tracking-wide text-aqua">World 1 Gameplay</p>
              <h2 className="text-2xl font-black text-white">Number Gate Maze</h2>
            </div>
            <button className="btn-secondary compact" onClick={() => setScreen('map')}>
              <Map size={17} />
              Map
            </button>
          </div>
        </div>
        <canvas ref={canvasRef} className="block h-[540px] w-full" aria-label="World 1 Number Gate Maze" />
      </Panel>
      <aside className="space-y-5">
        <Panel className="rounded-lg p-5">
          <p className="text-sm font-bold text-aqua">Real Numbers</p>
          <h3 className="mt-1 text-lg font-black">Mission</h3>
          <p className="mt-3 text-sm leading-6 text-slate-300">
            Move through the maze and step on the correct number gate. No typing. Your movement is the answer.
          </p>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            <div className="rounded border border-white/10 bg-white/5 p-3">
              <div className="text-xl font-black text-aqua">{Math.min(stageIndex + 1, 3)}/3</div>
              <div className="text-xs text-slate-400">Stage</div>
            </div>
            <div className="rounded border border-white/10 bg-white/5 p-3">
              <div className="text-xl font-black text-ember">{energy}</div>
              <div className="text-xs text-slate-400">Energy</div>
            </div>
            <div className="rounded border border-white/10 bg-white/5 p-3">
              <div className="text-xl font-black text-yellow-300">{progress?.stars ?? 0}</div>
              <div className="text-xs text-slate-400">Stars</div>
            </div>
          </div>
        </Panel>
        <Panel className="rounded-lg p-5">
          <p className="text-xs font-bold uppercase tracking-wide text-ember">Current Objective</p>
          <h3 className="mt-2 text-lg font-black text-white">{complete ? 'World complete' : problem.prompt}</h3>
          {!complete && <HintReveal key={stageIndex} hint={problem.hint} />}
          <p className="mt-3 rounded border border-white/10 bg-white/5 p-3 text-sm leading-6 text-slate-200">{feedback}</p>
          {complete && (
            <button className="btn-primary mt-4 w-full" onClick={resetRun}>
              <RefreshCw size={17} />
              Practice Again
            </button>
          )}
        </Panel>
        <Panel className="rounded-lg p-5">
          <h3 className="text-lg font-black">Controls</h3>
          <div className="mt-4 grid grid-cols-3 gap-2">
            <div />
            <button className="btn-secondary compact" onClick={() => move(0, -1)}>Up</button>
            <div />
            <button className="btn-secondary compact" onClick={() => move(-1, 0)}>Left</button>
            <button className="btn-secondary compact" onClick={() => move(0, 1)}>Down</button>
            <button className="btn-secondary compact" onClick={() => move(1, 0)}>Right</button>
          </div>
        </Panel>
      </aside>
    </motion.section>
  );
}

function WorldTwoGameplay({ world, setScreen }: { world: WorldDefinition; setScreen: (screen: Screen) => void }) {
  const [stageIndex, setStageIndex] = useState(0);
  const [placed, setPlaced] = useState<string[]>([]);
  const [energy, setEnergy] = useState(3);
  const [feedback, setFeedback] = useState('Drag number tiles into the glowing set portal.');
  const [startedAt, setStartedAt] = useState(performance.now());
  const completeProblem = usePlayerStore((state) => state.completeProblem);
  const progress = usePlayerStore((state) => state.progress[world.id]);
  const stage = worldTwoStages[Math.min(stageIndex, worldTwoStages.length - 1)];
  const problem = world.problems[Math.min(stageIndex, world.problems.length - 1)];
  const complete = stageIndex >= worldTwoStages.length;

  const resetRun = () => {
    setStageIndex(0);
    setPlaced([]);
    setEnergy(3);
    setFeedback('Drag number tiles into the glowing set portal.');
    setStartedAt(performance.now());
  };

  const recordAttempt = useCallback((correct: boolean, answer: string) => {
    completeProblem(
      {
        at: Date.now(),
        worldId: world.id,
        problemId: problem.id,
        correct,
        latencyMs: Math.round(performance.now() - startedAt),
        answer
      },
      reward
    );
    setStartedAt(performance.now());
  }, [completeProblem, problem.id, startedAt, world.id]);

  const advanceStage = (nextPlaced: string[]) => {
    recordAttempt(true, [...nextPlaced].sort((a, b) => a.localeCompare(b)).join(','));
    if (stageIndex + 1 >= worldTwoStages.length) {
      setStageIndex((value) => value + 1);
      setFeedback(`World complete. You solved intersection, union, and difference.`);
      return;
    }
    setFeedback(`Correct. ${stage.targetLabel} = {${stage.correct.join(', ')}}`);
    window.setTimeout(() => {
      setPlaced([]);
      setStageIndex((value) => value + 1);
      setFeedback('New set portal opened. Drag the correct tiles.');
    }, 950);
  };

  const handleTileDrop = (tile: string) => {
    if (complete || placed.includes(tile)) {
      return;
    }
    if (stage.correct.includes(tile)) {
      const nextPlaced = [...placed, tile];
      setPlaced(nextPlaced);
      if (nextPlaced.length === stage.correct.length) {
        advanceStage(nextPlaced);
      } else {
        setFeedback(`Good. ${tile} belongs in ${stage.targetLabel}.`);
      }
      return;
    }
    recordAttempt(false, tile);
    const nextEnergy = energy - 1;
    setEnergy(nextEnergy);
    setFeedback(nextEnergy > 0 ? 'That tile does not belong here. Try another tile.' : 'Energy restored. Start the set again.');
    if (nextEnergy <= 0) {
      setEnergy(3);
      setPlaced([]);
    }
  };

  const onDropPortal = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const tile = event.dataTransfer.getData('text/plain');
    if (tile) {
      handleTileDrop(tile);
    }
  };

  const availableTiles = stage.bank.filter((tile) => !placed.includes(tile));

  return (
    <motion.section key="world-two-gameplay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid gap-5 xl:grid-cols-[1fr_360px]">
      <Panel className="overflow-hidden rounded-lg">
        <div className="border-b border-white/10 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold uppercase tracking-wide text-aqua">World 2 Gameplay</p>
              <h2 className="text-2xl font-black text-white">Set Sort Arena</h2>
            </div>
            <button className="btn-secondary compact" onClick={() => setScreen('map')}>
              <Map size={17} />
              Map
            </button>
          </div>
        </div>
        <div className="min-h-[540px] bg-[radial-gradient(circle_at_20%_20%,rgba(34,197,94,0.32),transparent_30%),linear-gradient(135deg,#12251f,#07111f_52%,#365314)] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-black uppercase tracking-wide text-leaf">Stage {Math.min(stageIndex + 1, 3)} of 3</p>
              <h3 className="mt-1 text-2xl font-black text-white">{complete ? 'Set Kingdom Complete' : stage.title}</h3>
            </div>
            <div className="rounded border border-white/10 bg-slate-950/60 px-3 py-2 text-sm font-black text-aqua">
              Energy: {'♥'.repeat(energy)}{'♡'.repeat(Math.max(0, 3 - energy))}
            </div>
          </div>
          <div className="mt-5 grid gap-4 lg:grid-cols-[1fr_280px]">
            <div className="grid min-h-[310px] content-center gap-4 rounded-lg border border-white/10 bg-slate-950/36 p-5">
              <p className="text-sm font-black uppercase tracking-wide text-slate-400">Sets</p>
              <div className="rounded border border-cyan-300/30 bg-cyan-300/10 p-5 text-lg font-black text-white">
                A = {'{'}{stage.a.join(', ')}{'}'}
              </div>
              <div className="rounded border border-orange-300/30 bg-orange-300/10 p-5 text-lg font-black text-white">
                B = {'{'}{stage.b.join(', ')}{'}'}
              </div>
            </div>
            <div
              onDragOver={(event) => event.preventDefault()}
              onDrop={onDropPortal}
              className="grid min-h-[310px] place-items-center rounded-lg border-2 border-dashed border-aqua/50 bg-aqua/10 p-5 text-center"
            >
              <div>
                <p className="text-sm font-black uppercase tracking-wide text-aqua">Drop Zone</p>
                <h3 className="mt-2 text-2xl font-black text-white">{stage.targetLabel}</h3>
                <div className="mt-5 flex min-h-16 flex-wrap justify-center gap-2">
                  {placed.length ? placed.map((tile) => <SetTile key={tile} tile={tile} locked />) : <span className="text-sm text-slate-300">Drop correct tiles here</span>}
                </div>
              </div>
            </div>
          </div>
          <div className="mt-5 rounded-lg border border-white/10 bg-slate-950/52 p-4">
            <p className="text-sm font-black uppercase tracking-wide text-slate-400">Number Tiles</p>
            <div className="mt-3 flex flex-wrap gap-3">
              {availableTiles.map((tile) => (
                <SetTile key={tile} tile={tile} onClick={() => handleTileDrop(tile)} />
              ))}
              {!availableTiles.length && !complete && <span className="text-sm text-slate-300">All tiles placed.</span>}
            </div>
          </div>
        </div>
      </Panel>
      <aside className="space-y-5">
        <Panel className="rounded-lg p-5">
          <p className="text-sm font-bold text-aqua">Sets</p>
          <h3 className="mt-1 text-lg font-black">Mission</h3>
          <p className="mt-3 text-sm leading-6 text-slate-300">
            Drag or tap number tiles into the correct set operation portal. No typing.
          </p>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            <div className="rounded border border-white/10 bg-white/5 p-3">
              <div className="text-xl font-black text-aqua">{Math.min(stageIndex + 1, 3)}/3</div>
              <div className="text-xs text-slate-400">Stage</div>
            </div>
            <div className="rounded border border-white/10 bg-white/5 p-3">
              <div className="text-xl font-black text-ember">{energy}</div>
              <div className="text-xs text-slate-400">Energy</div>
            </div>
            <div className="rounded border border-white/10 bg-white/5 p-3">
              <div className="text-xl font-black text-yellow-300">{progress?.stars ?? 0}</div>
              <div className="text-xs text-slate-400">Stars</div>
            </div>
          </div>
        </Panel>
        <Panel className="rounded-lg p-5">
          <p className="text-xs font-bold uppercase tracking-wide text-ember">Current Objective</p>
          <h3 className="mt-2 text-lg font-black text-white">{complete ? 'World complete' : `Build ${stage.targetLabel}`}</h3>
          {!complete && <HintReveal key={stageIndex} hint={stage.hint} />}
          <p className="mt-3 rounded border border-white/10 bg-white/5 p-3 text-sm leading-6 text-slate-200">{feedback}</p>
          {complete && (
            <button className="btn-primary mt-4 w-full" onClick={resetRun}>
              <RefreshCw size={17} />
              Practice Again
            </button>
          )}
        </Panel>
        <Panel className="rounded-lg p-5">
          <h3 className="text-lg font-black">Gameplay Rules</h3>
          <div className="mt-3 space-y-2 text-sm text-slate-300">
            <div className="flex gap-2"><BadgeCheck size={16} className="text-leaf" /> Drag or tap a tile.</div>
            <div className="flex gap-2"><BadgeCheck size={16} className="text-leaf" /> Correct tiles stay in the portal.</div>
            <div className="flex gap-2"><BadgeCheck size={16} className="text-leaf" /> Wrong tiles cost one energy.</div>
          </div>
        </Panel>
      </aside>
    </motion.section>
  );
}

function SetTile({ tile, locked = false, onClick }: { tile: string; locked?: boolean; onClick?: () => void }) {
  return (
    <button
      draggable={!locked}
      onDragStart={(event) => event.dataTransfer.setData('text/plain', tile)}
      onClick={onClick}
      className={`grid h-14 w-14 place-items-center rounded border text-xl font-black transition ${locked ? 'border-leaf/60 bg-leaf text-ink' : 'border-white/10 bg-white text-ink hover:-translate-y-1'}`}
      type="button"
    >
      {tile}
    </button>
  );
}

function WorldThreeGameplay({ world, setScreen }: { world: WorldDefinition; setScreen: (screen: Screen) => void }) {
  const [stageIndex, setStageIndex] = useState(0);
  const [energy, setEnergy] = useState(3);
  const [accepted, setAccepted] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [running, setRunning] = useState(false);
  const [charge, setCharge] = useState(0);
  const [feedback, setFeedback] = useState('Load the input chip, run the machine, then choose the output crate.');
  const [startedAt, setStartedAt] = useState(performance.now());
  const completeProblem = usePlayerStore((state) => state.completeProblem);
  const progress = usePlayerStore((state) => state.progress[world.id]);
  const stage = worldThreeStages[Math.min(stageIndex, worldThreeStages.length - 1)];
  const problem = world.problems[Math.min(stageIndex, world.problems.length - 1)];
  const complete = stageIndex >= worldThreeStages.length;

  const resetRun = () => {
    setStageIndex(0);
    setEnergy(3);
    setAccepted([]);
    setLoaded(false);
    setRunning(false);
    setCharge(0);
    setFeedback('Load the input chip, run the machine, then choose the output crate.');
    setStartedAt(performance.now());
  };

  const recordAttempt = useCallback((correct: boolean, answer: string) => {
    completeProblem(
      {
        at: Date.now(),
        worldId: world.id,
        problemId: problem.id,
        correct,
        latencyMs: Math.round(performance.now() - startedAt),
        answer
      },
      reward
    );
    setStartedAt(performance.now());
  }, [completeProblem, problem.id, startedAt, world.id]);

  const processCrate = (value: string) => {
    if (complete) {
      return;
    }
    if (charge < 100) {
      setFeedback('Run the polynomial machine first. The scanner will unlock after charging.');
      return;
    }
    const correct = value === stage.correct;
    recordAttempt(correct, value);
    if (correct) {
      setAccepted((items) => [...items, value]);
      if (stageIndex + 1 >= worldThreeStages.length) {
        setStageIndex((index) => index + 1);
        setFeedback('Factory complete. All polynomial machines produced the right output.');
      } else {
        setFeedback(`Correct output. ${stage.explanation}`);
        window.setTimeout(() => {
          setStageIndex((index) => index + 1);
          setLoaded(false);
          setRunning(false);
          setCharge(0);
          setFeedback('Next machine is online. Pick the correct output crate.');
        }, 950);
      }
      return;
    }
    const nextEnergy = energy - 1;
    setEnergy(nextEnergy);
    setFeedback(nextEnergy > 0 ? 'Wrong crate. Try another output.' : 'Energy restored. Load the input and try again.');
    if (nextEnergy <= 0) {
      setEnergy(3);
      setLoaded(false);
      setRunning(false);
      setCharge(0);
    }
  };

  const loadInput = () => {
    if (complete) {
      return;
    }
    setLoaded(true);
    setFeedback(`${stage.inputChip} loaded. Start the machine.`);
  };

  const runMachine = () => {
    if (complete) {
      return;
    }
    if (!loaded) {
      setFeedback('Load the input chip first.');
      return;
    }
    setRunning(true);
    setFeedback('Machine running. Watch the belt charge.');
  };

  useEffect(() => {
    if (!running || charge >= 100) {
      return undefined;
    }
    const id = window.setInterval(() => {
      setCharge((value) => {
        const next = Math.min(100, value + 10);
        if (next >= 100) {
          setRunning(false);
          setFeedback('Output crates are ready. Send the correct crate to the scanner.');
        }
        return next;
      });
    }, 120);
    return () => window.clearInterval(id);
  }, [charge, running]);

  const onDropScanner = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const value = event.dataTransfer.getData('text/plain');
    if (value) {
      processCrate(value);
    }
  };

  return (
    <motion.section key="world-three-gameplay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid gap-5 xl:grid-cols-[1fr_360px]">
      <Panel className="overflow-hidden rounded-lg">
        <div className="border-b border-white/10 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold uppercase tracking-wide text-aqua">World 3 Gameplay</p>
              <h2 className="text-2xl font-black text-white">Polynomial Factory Lab</h2>
            </div>
            <button className="btn-secondary compact" onClick={() => setScreen('map')}>
              <Map size={17} />
              Map
            </button>
          </div>
        </div>
        <div className="min-h-[540px] bg-[radial-gradient(circle_at_20%_20%,rgba(56,189,248,0.24),transparent_30%),linear-gradient(135deg,#334155,#07111f_54%,#92400e)] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-black uppercase tracking-wide text-aqua">Stage {Math.min(stageIndex + 1, 3)} of 3</p>
              <h3 className="mt-1 text-2xl font-black text-white">{complete ? 'Polynomial Factory Complete' : stage.title}</h3>
            </div>
            <div className="rounded border border-white/10 bg-slate-950/60 px-3 py-2 text-sm font-black text-aqua">
              Energy: {'♥'.repeat(energy)}{'♡'.repeat(Math.max(0, 3 - energy))}
            </div>
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_290px]">
            <div className="rounded-lg border border-white/10 bg-slate-950/40 p-5">
              <div className="grid gap-4 md:grid-cols-3">
                <FactoryStation title="Input Cell" value={complete ? 'Done' : stage.machineLabel} color="bg-aqua" />
                <FactoryStation title="Polynomial Machine" value={complete ? 'All machines clear' : stage.expression} color="bg-ember" />
                <FactoryStation title="Task" value={complete ? 'Complete' : stage.inputLabel} color="bg-leaf" />
              </div>

              <div className="mt-6 grid gap-3 md:grid-cols-[170px_1fr_140px]">
                <button
                  type="button"
                  onClick={loadInput}
                  disabled={complete || loaded}
                  className={`rounded border p-4 text-left transition ${loaded ? 'border-leaf/50 bg-leaf/20' : 'border-aqua/40 bg-aqua/10 hover:bg-aqua/20'}`}
                >
                  <p className="text-xs font-black uppercase tracking-wide text-aqua">Input Chip</p>
                  <p className="mt-2 text-xl font-black text-white">{stage.inputChip}</p>
                </button>
                <div className="rounded border border-white/10 bg-white/5 p-4">
                  <div className="flex items-center justify-between gap-3 text-sm font-black">
                    <span>Machine Charge</span>
                    <span className="text-aqua">{charge}%</span>
                  </div>
                  <div className="mt-3 h-3 overflow-hidden rounded bg-slate-800">
                    <div className="h-full rounded bg-aqua transition-all" style={{ width: `${charge}%` }} />
                  </div>
                  <p className="mt-2 text-xs text-slate-400">{loaded ? 'Input loaded' : 'Waiting for input'} | {charge >= 100 ? 'Scanner unlocked' : running ? 'Processing' : 'Idle'}</p>
                </div>
                <button type="button" onClick={runMachine} disabled={complete || !loaded || running || charge >= 100} className="btn-primary h-full">
                  <Zap size={18} />
                  Run
                </button>
              </div>

              <div className="relative mt-6 h-24 overflow-hidden rounded border border-white/10 bg-slate-950/70">
                <div className="absolute left-0 right-0 top-1/2 h-3 -translate-y-1/2 bg-slate-500" />
                {Array.from({ length: 8 }).map((_, index) => (
                  <div
                    key={index}
                    className={`absolute top-1/2 h-10 w-10 -translate-y-1/2 rounded border border-white/20 ${charge >= 100 ? 'bg-aqua' : 'bg-white/10'}`}
                    style={{ left: `${(index * 14 + (running ? charge / 2 : stageIndex * 7)) % 100}%` }}
                  />
                ))}
              </div>

              <div className="mt-6">
                <p className="text-sm font-black uppercase tracking-wide text-slate-400">Output Crates</p>
                <div className="mt-3 flex flex-wrap gap-3">
                  {stage.choices.map((choice) => (
                    <PolynomialCrate key={choice} value={choice} disabled={charge < 100 || complete} onClick={() => processCrate(choice)} />
                  ))}
                </div>
              </div>

              <div className="mt-6 rounded border border-white/10 bg-white/6 p-4">
                <p className="text-sm font-black uppercase tracking-wide text-slate-400">Work Pad</p>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {stage.workSteps.map((step, index) => {
                    const active = charge >= (index + 1) * 25 || complete;
                    return (
                      <div key={step} className={`rounded border p-3 text-sm font-bold ${active ? 'border-leaf/40 bg-leaf/12 text-white' : 'border-white/10 bg-slate-950/40 text-slate-500'}`}>
                        {index + 1}. {step}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div
              onDragOver={(event) => event.preventDefault()}
              onDrop={onDropScanner}
              className="grid min-h-[350px] place-items-center rounded-lg border-2 border-dashed border-aqua/50 bg-aqua/10 p-5 text-center"
            >
              <div>
                <p className="text-sm font-black uppercase tracking-wide text-aqua">Output Scanner</p>
                <h3 className="mt-2 text-2xl font-black text-white">{complete ? 'Factory Clear' : 'Drop Correct Crate'}</h3>
                <p className="mt-3 text-sm leading-6 text-slate-300">
                  {complete ? 'All outputs accepted.' : charge >= 100 ? 'Scanner unlocked. Choose the matching output crate.' : 'Scanner locked until the machine reaches 100%.'}
                </p>
                <div className="mt-5 flex justify-center gap-2">
                  {accepted.map((item, index) => (
                    <span key={`${item}-${index}`} className="grid h-12 w-12 place-items-center rounded bg-leaf font-black text-ink">
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </Panel>
      <aside className="space-y-5">
        <Panel className="rounded-lg p-5">
          <p className="text-sm font-bold text-aqua">Polynomials</p>
          <h3 className="mt-1 text-lg font-black">Mission</h3>
          <p className="mt-3 text-sm leading-6 text-slate-300">
            Load the input chip, run the polynomial machine, then drag the correct output crate into the scanner. No typing.
          </p>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            <div className="rounded border border-white/10 bg-white/5 p-3">
              <div className="text-xl font-black text-aqua">{Math.min(stageIndex + 1, 3)}/3</div>
              <div className="text-xs text-slate-400">Stage</div>
            </div>
            <div className="rounded border border-white/10 bg-white/5 p-3">
              <div className="text-xl font-black text-ember">{energy}</div>
              <div className="text-xs text-slate-400">Energy</div>
            </div>
            <div className="rounded border border-white/10 bg-white/5 p-3">
              <div className="text-xl font-black text-yellow-300">{progress?.stars ?? 0}</div>
              <div className="text-xs text-slate-400">Stars</div>
            </div>
          </div>
        </Panel>
        <Panel className="rounded-lg p-5">
          <p className="text-xs font-bold uppercase tracking-wide text-ember">Current Machine</p>
          <h3 className="mt-2 text-lg font-black text-white">{complete ? 'World complete' : `${stage.expression} | ${stage.inputLabel}`}</h3>
          {!complete && <HintReveal key={stageIndex} hint={stage.hint} />}
          <p className="mt-3 rounded border border-white/10 bg-white/5 p-3 text-sm leading-6 text-slate-200">{feedback}</p>
          {complete && (
            <button className="btn-primary mt-4 w-full" onClick={resetRun}>
              <RefreshCw size={17} />
              Practice Again
            </button>
          )}
        </Panel>
        <Panel className="rounded-lg p-5">
          <h3 className="text-lg font-black">Gameplay Rules</h3>
          <div className="mt-3 space-y-2 text-sm text-slate-300">
            <div className="flex gap-2"><BadgeCheck size={16} className="text-leaf" /> Drag or tap one output crate.</div>
            <div className="flex gap-2"><BadgeCheck size={16} className="text-leaf" /> Correct output starts the next machine.</div>
            <div className="flex gap-2"><BadgeCheck size={16} className="text-leaf" /> Wrong output costs one energy.</div>
          </div>
        </Panel>
      </aside>
    </motion.section>
  );
}

function FactoryStation({ title, value, color }: { title: string; value: string; color: string }) {
  return (
    <div className="rounded border border-white/10 bg-white/8 p-4">
      <div className={`mb-3 h-2 rounded ${color}`} />
      <p className="text-xs font-black uppercase tracking-wide text-slate-400">{title}</p>
      <p className="mt-2 min-h-12 text-xl font-black text-white">{value}</p>
    </div>
  );
}

function PolynomialCrate({ value, disabled, onClick }: { value: string; disabled: boolean; onClick: () => void }) {
  return (
    <button
      draggable={!disabled}
      onDragStart={(event) => event.dataTransfer.setData('text/plain', value)}
      onClick={onClick}
      disabled={disabled}
      className={`grid h-16 w-20 place-items-center rounded border text-2xl font-black shadow-lg transition ${disabled ? 'border-white/10 bg-slate-700 text-slate-400' : 'border-white/15 bg-white text-ink hover:-translate-y-1'}`}
      type="button"
    >
      {value}
    </button>
  );
}

function WorldFourGameplay({ world, setScreen }: { world: WorldDefinition; setScreen: (screen: Screen) => void }) {
  const [stageIndex, setStageIndex] = useState(0);
  const [player, setPlayer] = useState(worldFourStages[0].start);
  const [moves, setMoves] = useState(0);
  const [locked, setLocked] = useState(false);
  const [feedback, setFeedback] = useState('Find the point where both equation roads meet.');
  const [startedAt, setStartedAt] = useState(performance.now());
  const timerRef = useRef<number | null>(null);
  const completeProblem = usePlayerStore((state) => state.completeProblem);
  const progress = usePlayerStore((state) => state.progress[world.id]);
  const stage = worldFourStages[Math.min(stageIndex, worldFourStages.length - 1)];
  const problem = world.problems[Math.min(stageIndex, world.problems.length - 1)];
  const complete = stageIndex >= worldFourStages.length;
  const atCrossing = player.x === stage.target.x && player.y === stage.target.y;

  const resetRun = () => {
    setStageIndex(0);
    setPlayer(worldFourStages[0].start);
    setMoves(0);
    setLocked(false);
    setFeedback('Find the point where both equation roads meet.');
    setStartedAt(performance.now());
  };

  const recordAttempt = useCallback((correct: boolean, answer: string) => {
    completeProblem(
      {
        at: Date.now(),
        worldId: world.id,
        problemId: problem.id,
        correct,
        latencyMs: Math.round(performance.now() - startedAt),
        answer
      },
      reward
    );
    setStartedAt(performance.now());
  }, [completeProblem, problem.id, startedAt, world.id]);

  const movePlayer = (dx: number, dy: number) => {
    if (complete || locked) {
      return;
    }
    setPlayer((current) => {
      const next = {
        x: Math.max(0, Math.min(6, current.x + dx)),
        y: Math.max(0, Math.min(6, current.y + dy))
      };
      if (next.x === current.x && next.y === current.y) {
        return current;
      }
      setMoves((count) => count + 1);
      return next;
    });
  };

  useEffect(() => {
    if (complete || locked || !atCrossing) {
      return;
    }
    setLocked(true);
    recordAttempt(true, `x=${player.x}, y=${player.y}`);
    setFeedback(stage.completion);
    timerRef.current = window.setTimeout(() => {
      if (stageIndex + 1 >= worldFourStages.length) {
        setStageIndex((index) => index + 1);
        setFeedback('Equation Empire complete. You reached every crossing point.');
        return;
      }
      const nextIndex = stageIndex + 1;
      setStageIndex(nextIndex);
      setPlayer(worldFourStages[nextIndex].start);
      setMoves(0);
      setLocked(false);
      setFeedback('New equation roads ready. Find their intersection.');
    }, 1000);
  }, [atCrossing, complete, locked, player.x, player.y, recordAttempt, stage.completion, stageIndex]);

  useEffect(() => () => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
    }
  }, []);

  return (
    <motion.section key="world-four-gameplay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid gap-5 xl:grid-cols-[1fr_360px]">
      <Panel className="overflow-hidden rounded-lg">
        <div className="border-b border-white/10 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold uppercase tracking-wide text-aqua">World 4 Gameplay</p>
              <h2 className="text-2xl font-black text-white">Intersection Runner</h2>
            </div>
            <button className="btn-secondary compact" onClick={() => setScreen('map')}>
              <Map size={17} />
              Map
            </button>
          </div>
        </div>
        <div className="min-h-[540px] bg-[radial-gradient(circle_at_20%_20%,rgba(37,99,235,0.34),transparent_30%),linear-gradient(135deg,#172554,#07111f_52%,#581c87)] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-black uppercase tracking-wide text-aqua">Stage {Math.min(stageIndex + 1, 3)} of 3</p>
              <h3 className="mt-1 text-2xl font-black text-white">{complete ? 'Equation Empire Complete' : stage.title}</h3>
            </div>
            <div className="rounded border border-white/10 bg-slate-950/60 px-3 py-2 text-sm font-black text-aqua">
              Moves: {moves}
            </div>
          </div>

          <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_260px]">
            <div className="rounded-lg border border-white/10 bg-slate-950/55 p-4">
              <div className="mb-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded border border-aqua/30 bg-aqua/10 p-3">
                  <p className="text-xs font-black uppercase tracking-wide text-aqua">Blue Road</p>
                  <p className="mt-1 text-2xl font-black text-white">{stage.equationA}</p>
                </div>
                <div className="rounded border border-ember/30 bg-ember/10 p-3">
                  <p className="text-xs font-black uppercase tracking-wide text-ember">Orange Road</p>
                  <p className="mt-1 text-2xl font-black text-white">{stage.equationB}</p>
                </div>
              </div>

              <div className="grid grid-cols-7 gap-2">
                {Array.from({ length: 49 }).map((_, index) => {
                  const x = index % 7;
                  const y = 6 - Math.floor(index / 7);
                  const occupied = x === player.x && y === player.y;
                  return (
                    <div
                      key={`${x}-${y}`}
                      className="relative aspect-square rounded border border-white/10 bg-white/5 text-xs font-black transition"
                    >
                      {occupied && (
                        <span className="absolute inset-1 grid place-items-center rounded-full border-2 border-white bg-aqua text-lg font-black text-ink shadow-[0_0_22px_rgba(34,211,238,0.45)]">
                          {atCrossing ? '✓' : '●'}
                        </span>
                      )}
                      <span className="absolute bottom-1 left-1 text-[10px] text-slate-500">{x},{y}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-4">
              <div className="rounded-lg border border-white/10 bg-slate-950/60 p-4">
                <p className="text-xs font-black uppercase tracking-wide text-slate-400">Player Point</p>
                <p className="mt-2 text-4xl font-black text-white">({player.x},{player.y})</p>
              </div>

              <div className="rounded-lg border border-white/10 bg-slate-950/60 p-4">
                <p className="text-xs font-black uppercase tracking-wide text-aqua">Move</p>
                <div className="mx-auto mt-3 grid max-w-40 grid-cols-3 gap-2">
                  <span />
                  <button className="btn-secondary compact justify-center" disabled={complete || locked} onClick={() => movePlayer(0, 1)}><ArrowUp size={17} /></button>
                  <span />
                  <button className="btn-secondary compact justify-center" disabled={complete || locked} onClick={() => movePlayer(-1, 0)}><ArrowLeft size={17} /></button>
                  <div className="grid place-items-center rounded border border-white/10 bg-white/5 text-xs font-black text-slate-400">GO</div>
                  <button className="btn-secondary compact justify-center" disabled={complete || locked} onClick={() => movePlayer(1, 0)}><ArrowRight size={17} /></button>
                  <span />
                  <button className="btn-secondary compact justify-center" disabled={complete || locked} onClick={() => movePlayer(0, -1)}><ArrowDown size={17} /></button>
                  <span />
                </div>
              </div>

              <div className="rounded-lg border border-white/10 bg-white/5 p-4 text-sm leading-6 text-slate-300">
                Solve the two equations, then move the dot to the coordinate you find.
              </div>
            </div>
          </div>
        </div>
      </Panel>
      <aside className="space-y-5">
        <Panel className="rounded-lg p-5">
          <p className="text-sm font-bold text-aqua">Pair of Linear Equations</p>
          <h3 className="mt-1 text-lg font-black">Mission</h3>
          <p className="mt-3 text-sm leading-6 text-slate-300">
            Solve both equations to find the coordinate where they meet.
          </p>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            <div className="rounded border border-white/10 bg-white/5 p-3">
              <div className="text-xl font-black text-aqua">{Math.min(stageIndex + 1, 3)}/3</div>
              <div className="text-xs text-slate-400">Stage</div>
            </div>
            <div className="rounded border border-white/10 bg-white/5 p-3">
              <div className="text-xl font-black text-ember">{moves}</div>
              <div className="text-xs text-slate-400">Moves</div>
            </div>
            <div className="rounded border border-white/10 bg-white/5 p-3">
              <div className="text-xl font-black text-yellow-300">{progress?.stars ?? 0}</div>
              <div className="text-xs text-slate-400">Stars</div>
            </div>
          </div>
        </Panel>
        <Panel className="rounded-lg p-5">
          <p className="text-xs font-bold uppercase tracking-wide text-ember">Current Objective</p>
          <h3 className="mt-2 text-lg font-black text-white">{complete ? 'World complete' : stage.title}</h3>
          <p className="mt-3 rounded border border-aqua/20 bg-aqua/10 p-3 text-sm leading-6 text-slate-100">
            <span className="font-black text-aqua">Goal:</span> {complete ? 'Practice again to replay the equations.' : 'Reach the coordinate that solves both equations.'}
          </p>
          <p className="mt-3 rounded border border-white/10 bg-white/5 p-3 text-sm leading-6 text-slate-200">{feedback}</p>
          {complete && (
            <button className="btn-primary mt-4 w-full" onClick={resetRun}>
              <RefreshCw size={17} />
              Practice Again
            </button>
          )}
        </Panel>
        <Panel className="rounded-lg p-5">
          <h3 className="text-lg font-black">Gameplay Rules</h3>
          <div className="mt-3 space-y-2 text-sm text-slate-300">
            <div className="flex gap-2"><BadgeCheck size={16} className="text-leaf" /> Use arrow buttons to move.</div>
            <div className="flex gap-2"><BadgeCheck size={16} className="text-leaf" /> Solve the equations before moving.</div>
            <div className="flex gap-2"><BadgeCheck size={16} className="text-leaf" /> Reach the correct coordinate to clear the stage.</div>
          </div>
        </Panel>
      </aside>
    </motion.section>
  );
}

function WorldFiveGameplay({ world, setScreen }: { world: WorldDefinition; setScreen: (screen: Screen) => void }) {
  const [stageIndex, setStageIndex] = useState(0);
  const [position, setPosition] = useState(worldFiveStages[0].start);
  const [moves, setMoves] = useState(0);
  const [collectedRoots, setCollectedRoots] = useState<number[]>([]);
  const [advancing, setAdvancing] = useState(false);
  const [feedback, setFeedback] = useState('Move left or right. Collect root gems where the equation value is 0.');
  const [startedAt, setStartedAt] = useState(performance.now());
  const timerRef = useRef<number | null>(null);
  const completeProblem = usePlayerStore((state) => state.completeProblem);
  const progress = usePlayerStore((state) => state.progress[world.id]);
  const stage = worldFiveStages[Math.min(stageIndex, worldFiveStages.length - 1)];
  const problem = world.problems[Math.min(stageIndex, world.problems.length - 1)];
  const complete = stageIndex >= worldFiveStages.length;
  const value = stage.a * position * position + stage.b * position + stage.c;
  const numbers = Array.from({ length: stage.xMax - stage.xMin + 1 }, (_, index) => stage.xMin + index);

  const resetRun = () => {
    setStageIndex(0);
    setPosition(worldFiveStages[0].start);
    setMoves(0);
    setCollectedRoots([]);
    setAdvancing(false);
    setFeedback('Move left or right. Collect root gems where the equation value is 0.');
    setStartedAt(performance.now());
  };

  const recordAttempt = useCallback((correct: boolean, answer: string) => {
    completeProblem(
      {
        at: Date.now(),
        worldId: world.id,
        problemId: problem.id,
        correct,
        latencyMs: Math.round(performance.now() - startedAt),
        answer
      },
      reward
    );
    setStartedAt(performance.now());
  }, [completeProblem, problem.id, startedAt, world.id]);

  const moveRunner = (delta: number) => {
    if (complete || advancing) {
      return;
    }
    setPosition((current) => {
      const next = Math.max(stage.xMin, Math.min(stage.xMax, current + delta));
      if (next !== current) {
        setMoves((count) => count + 1);
      }
      return next;
    });
  };

  useEffect(() => {
    if (complete || advancing || !stage.roots.includes(position) || collectedRoots.includes(position)) {
      return;
    }
    const nextCollected = [...collectedRoots, position];
    setCollectedRoots(nextCollected);
    if (nextCollected.length >= stage.roots.length) {
      setAdvancing(true);
      recordAttempt(true, stage.roots.join(','));
      setFeedback(stage.completion);
      timerRef.current = window.setTimeout(() => {
        if (stageIndex + 1 >= worldFiveStages.length) {
          setStageIndex((index) => index + 1);
          setFeedback('Quadratic Kingdom complete. You collected every root gem.');
          return;
        }
        const nextIndex = stageIndex + 1;
        setStageIndex(nextIndex);
        setPosition(worldFiveStages[nextIndex].start);
        setMoves(0);
        setCollectedRoots([]);
        setAdvancing(false);
        setFeedback('New number line ready. Collect the root gems.');
      }, 1000);
      return;
    }
    setFeedback(`Root ${position} collected. Find the other root gem.`);
  }, [advancing, collectedRoots, complete, position, recordAttempt, stage.completion, stage.roots, stageIndex]);

  useEffect(() => () => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
    }
  }, []);

  return (
    <motion.section key="world-five-gameplay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid gap-5 xl:grid-cols-[1fr_360px]">
      <Panel className="overflow-hidden rounded-lg">
        <div className="border-b border-white/10 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold uppercase tracking-wide text-aqua">World 5 Gameplay</p>
              <h2 className="text-2xl font-black text-white">Root Runner</h2>
            </div>
            <button className="btn-secondary compact" onClick={() => setScreen('map')}>
              <Map size={17} />
              Map
            </button>
          </div>
        </div>
        <div className="min-h-[540px] bg-[radial-gradient(circle_at_18%_22%,rgba(220,38,38,0.34),transparent_30%),radial-gradient(circle_at_82%_28%,rgba(253,224,71,0.16),transparent_24%),linear-gradient(135deg,#450a0a,#07111f_50%,#7c2d12)] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-black uppercase tracking-wide text-orange-300">Run {Math.min(stageIndex + 1, 3)} of 3</p>
              <h3 className="mt-1 text-2xl font-black text-white">{complete ? 'Root Run Complete' : stage.title}</h3>
            </div>
            <div className="rounded border border-white/10 bg-slate-950/60 px-3 py-2 text-sm font-black text-aqua">
              Moves: {moves}
            </div>
          </div>

          <div className="mt-5 grid gap-5">
            <div className="rounded-lg border border-white/10 bg-slate-950/48 p-5">
              <div className="grid gap-4 lg:grid-cols-[1fr_260px] lg:items-center">
                <div>
                  <p className="text-xs font-black uppercase tracking-wide text-orange-300">Equation</p>
                  <p className="mt-2 text-lg font-black text-white">{complete ? 'Every puzzle is complete.' : stage.question}</p>
                  <h3 className="mt-2 text-3xl font-black text-white">{complete ? 'All roots collected' : stage.equation}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-300">Move along the number line and use the equation value to find each root.</p>
                </div>
                <div className={`rounded-lg border p-4 text-center ${value === 0 ? 'border-leaf/50 bg-leaf/10' : 'border-white/10 bg-white/5'}`}>
                  <p className="text-xs font-black uppercase tracking-wide text-slate-400">Current Value</p>
                  <p className="mt-2 text-3xl font-black text-white">x = {position}</p>
                  <p className={`mt-2 text-2xl font-black ${value === 0 ? 'text-leaf' : 'text-yellow-200'}`}>Value = {value}</p>
                </div>
              </div>

              <div className="mt-6 grid gap-2" style={{ gridTemplateColumns: `repeat(${numbers.length}, minmax(0, 1fr))` }}>
                {numbers.map((number) => {
                  const collected = collectedRoots.includes(number);
                  const active = number === position;
                  return (
                    <div key={number} className="relative min-h-24">
                      <div className="absolute left-1/2 top-9 h-1 w-full -translate-x-1/2 bg-white/15" />
                      <div
                        className={`relative grid min-h-24 place-items-center rounded border p-2 text-center transition ${
                          active
                            ? 'border-aqua bg-aqua/15'
                            : collected
                              ? 'border-leaf/40 bg-leaf/12'
                              : 'border-white/10 bg-white/5'
                        }`}
                      >
                        {collected && <Gem size={20} className="fill-leaf text-leaf" />}
                        <div className={`mt-1 text-xl font-black ${active ? 'text-aqua' : 'text-white'}`}>{number}</div>
                        {active && <div className="mt-1 h-3 w-3 rounded-full bg-aqua shadow-[0_0_18px_rgba(34,211,238,0.8)]" />}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 grid gap-3 sm:grid-cols-[1fr_1fr_160px]">
                <button className="btn-secondary justify-center" disabled={complete || advancing || position <= stage.xMin} onClick={() => moveRunner(-1)}>
                  <ArrowLeft size={18} />
                  Left
                </button>
                <button className="btn-secondary justify-center" disabled={complete || advancing || position >= stage.xMax} onClick={() => moveRunner(1)}>
                  Right
                  <ArrowRight size={18} />
                </button>
                <div className="rounded border border-white/10 bg-white/5 px-3 py-2 text-center">
                  <div className="text-xs font-black uppercase tracking-wide text-slate-400">Roots Found</div>
                  <div className="text-lg font-black text-leaf">{collectedRoots.length}</div>
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-white/10 bg-slate-950/58 p-5">
              <p className="text-sm font-black uppercase tracking-wide text-aqua">How To Play</p>
              <div className="mt-3 grid gap-3 text-sm leading-6 text-slate-300 md:grid-cols-3">
                <div className="rounded border border-white/10 bg-white/5 p-3">1. Move left or right on the number line.</div>
                <div className="rounded border border-white/10 bg-white/5 p-3">2. Watch the value of the equation.</div>
                <div className="rounded border border-white/10 bg-white/5 p-3">3. Collect gems where the value is 0.</div>
              </div>
              <div className="mt-4 rounded border border-white/10 bg-white/5 p-3 text-sm font-bold text-slate-200">
                {feedback}
              </div>
              {complete && (
                <button className="btn-primary mt-4" onClick={resetRun}>
                  <RefreshCw size={17} />
                  Practice Again
                </button>
              )}
            </div>
          </div>
        </div>
      </Panel>
      <aside className="space-y-5">
        <Panel className="rounded-lg p-5">
          <p className="text-sm font-bold text-aqua">Quadratic Equations</p>
          <h3 className="mt-1 text-lg font-black">Mission</h3>
          <p className="mt-3 text-sm leading-6 text-slate-300">
            Find the roots by moving on the number line. When the value becomes 0, collect the gem.
          </p>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            <div className="rounded border border-white/10 bg-white/5 p-3">
              <div className="text-xl font-black text-aqua">{Math.min(stageIndex + 1, 3)}/3</div>
              <div className="text-xs text-slate-400">Run</div>
            </div>
            <div className="rounded border border-white/10 bg-white/5 p-3">
              <div className="text-xl font-black text-ember">{moves}</div>
              <div className="text-xs text-slate-400">Moves</div>
            </div>
            <div className="rounded border border-white/10 bg-white/5 p-3">
              <div className="text-xl font-black text-yellow-300">{progress?.stars ?? 0}</div>
              <div className="text-xs text-slate-400">Stars</div>
            </div>
          </div>
        </Panel>
        <Panel className="rounded-lg p-5">
          <p className="text-xs font-bold uppercase tracking-wide text-ember">Current Run</p>
          <h3 className="mt-2 text-lg font-black text-white">{complete ? 'World complete' : stage.title}</h3>
          {!complete && <HintReveal key={stageIndex} hint={stage.hint} />}
          <p className="mt-3 rounded border border-white/10 bg-white/5 p-3 text-sm leading-6 text-slate-200">{feedback}</p>
        </Panel>
        <Panel className="rounded-lg p-5">
          <h3 className="text-lg font-black">Gameplay Rules</h3>
          <div className="mt-3 space-y-2 text-sm text-slate-300">
            <div className="flex gap-2"><BadgeCheck size={16} className="text-leaf" /> Use left and right buttons.</div>
            <div className="flex gap-2"><BadgeCheck size={16} className="text-leaf" /> Value 0 means root.</div>
            <div className="flex gap-2"><BadgeCheck size={16} className="text-leaf" /> Collect all root gems.</div>
          </div>
        </Panel>
      </aside>
    </motion.section>
  );
}

function WorldSixGameplay({ world, setScreen }: { world: WorldDefinition; setScreen: (screen: Screen) => void }) {
  const [stageIndex, setStageIndex] = useState(0);
  const [currentValue, setCurrentValue] = useState(worldSixStages[0].startValue);
  const [loadedIndexes, setLoadedIndexes] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [advancing, setAdvancing] = useState(false);
  const [feedback, setFeedback] = useState('Build the sequence train using the simple controls.');
  const [startedAt, setStartedAt] = useState(performance.now());
  const timerRef = useRef<number | null>(null);
  const completeProblem = usePlayerStore((state) => state.completeProblem);
  const progress = usePlayerStore((state) => state.progress[world.id]);
  const stage = worldSixStages[Math.min(stageIndex, worldSixStages.length - 1)];
  const problem = world.problems[Math.min(stageIndex, world.problems.length - 1)];
  const complete = stageIndex >= worldSixStages.length;
  const isSumStage = stage.mode === 'sum';
  const targetReached = isSumStage
    ? loadedIndexes.length === stage.sequence.length && currentValue === stage.target
    : currentValue === stage.target;

  const resetRun = () => {
    setStageIndex(0);
    setCurrentValue(worldSixStages[0].startValue);
    setLoadedIndexes([]);
    setMoves(0);
    setAdvancing(false);
    setFeedback('Build the sequence train using the simple controls.');
    setStartedAt(performance.now());
  };

  const tuneValue = (delta: number) => {
    if (complete || advancing || isSumStage) {
      return;
    }
    setCurrentValue((value) => Math.max(0, Math.min(30, value + delta)));
    setMoves((count) => count + 1);
  };

  const loadCar = (index: number) => {
    if (complete || advancing || !isSumStage || loadedIndexes.includes(index)) {
      return;
    }
    setLoadedIndexes((items) => [...items, index]);
    setCurrentValue((value) => value + stage.sequence[index]);
    setMoves((count) => count + 1);
    setFeedback(`Loaded car ${index + 1}. Keep loading each car once.`);
  };

  useEffect(() => {
    if (!targetReached || advancing || complete) {
      return;
    }
    setAdvancing(true);
    completeProblem(
      {
        at: Date.now(),
        worldId: world.id,
        problemId: problem.id,
        correct: true,
        latencyMs: Math.round(performance.now() - startedAt),
        answer: String(stage.target)
      },
      reward
    );
    setStartedAt(performance.now());
    setFeedback(stage.completion);
    timerRef.current = window.setTimeout(() => {
      if (stageIndex + 1 >= worldSixStages.length) {
        setStageIndex((index) => index + 1);
        setFeedback('Sequence Train complete. You built all three tracks.');
        return;
      }
      const nextIndex = stageIndex + 1;
      setStageIndex(nextIndex);
      setCurrentValue(worldSixStages[nextIndex].startValue);
      setLoadedIndexes([]);
      setMoves(0);
      setAdvancing(false);
      setFeedback('New train track ready.');
    }, 950);
  }, [advancing, complete, completeProblem, problem.id, stage.completion, stage.target, stageIndex, startedAt, targetReached, world.id]);

  useEffect(() => () => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
    }
  }, []);

  return (
    <motion.section key="world-six-gameplay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid gap-5 xl:grid-cols-[1fr_360px]">
      <Panel className="overflow-hidden rounded-lg">
        <div className="border-b border-white/10 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold uppercase tracking-wide text-aqua">World 6 Gameplay</p>
              <h2 className="text-2xl font-black text-white">Sequence Train Builder</h2>
            </div>
            <button className="btn-secondary compact" onClick={() => setScreen('map')}>
              <Map size={17} />
              Map
            </button>
          </div>
        </div>
        <div className="min-h-[540px] bg-[radial-gradient(circle_at_18%_22%,rgba(219,39,119,0.38),transparent_30%),radial-gradient(circle_at_82%_30%,rgba(103,232,249,0.18),transparent_24%),linear-gradient(135deg,#831843,#07111f_50%,#be123c)] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-black uppercase tracking-wide text-cyan-200">Track {Math.min(stageIndex + 1, 3)} of 3</p>
              <h3 className="mt-1 text-2xl font-black text-white">{complete ? 'Sequence Train Complete' : stage.title}</h3>
            </div>
            <div className="rounded border border-white/10 bg-slate-950/60 px-3 py-2 text-sm font-black text-aqua">
              Moves: {moves}
            </div>
          </div>

          <div className="mt-5 rounded-lg border border-white/10 bg-slate-950/50 p-5">
            <div className="grid gap-4 lg:grid-cols-[1fr_220px] lg:items-center">
              <div>
                <p className="text-xs font-black uppercase tracking-wide text-aqua">Objective</p>
                <p className="mt-2 text-xl font-black text-white">{complete ? 'All tracks built.' : stage.objective}</p>
                {!complete && <HintReveal key={stageIndex} hint={stage.hint} />}
              </div>
              <div className={`rounded-lg border p-4 text-center ${targetReached ? 'border-leaf/50 bg-leaf/10' : 'border-white/10 bg-white/5'}`}>
                <p className="text-xs font-black uppercase tracking-wide text-slate-400">{stage.valueLabel}</p>
                <p className={`mt-2 text-4xl font-black ${targetReached ? 'text-leaf' : 'text-white'}`}>{currentValue}</p>
              </div>
            </div>

            <div className="mt-6 rounded-lg border border-white/10 bg-white/5 p-4">
              <div className="flex flex-wrap items-end gap-3">
                {stage.sequence.map((term, index) => {
                  const loaded = loadedIndexes.includes(index);
                  return (
                    <button
                      key={`${term}-${index}`}
                      type="button"
                      onClick={() => loadCar(index)}
                      disabled={complete || advancing || !isSumStage || loaded}
                      className={`min-h-24 min-w-24 rounded-lg border px-4 py-3 text-center transition ${
                        loaded
                          ? 'border-leaf/50 bg-leaf/20 text-leaf'
                          : isSumStage
                            ? 'border-white/20 bg-white text-ink hover:-translate-y-0.5'
                            : 'border-white/10 bg-white/10 text-white'
                      }`}
                    >
                      <div className="text-xs font-black uppercase tracking-wide opacity-70">{isSumStage ? (loaded ? 'Loaded' : 'Tap Car') : `Car ${index + 1}`}</div>
                      <div className="mt-2 text-3xl font-black">{term}</div>
                    </button>
                  );
                })}
                {stage.mode === 'next' && (
                  <div className={`grid min-h-24 min-w-24 place-items-center rounded-lg border border-dashed px-4 py-3 text-center ${targetReached ? 'border-leaf bg-leaf/20' : 'border-aqua/50 bg-aqua/10'}`}>
                    <div>
                      <div className="text-xs font-black uppercase tracking-wide text-aqua">Blank</div>
                      <div className="mt-2 text-3xl font-black text-white">{currentValue}</div>
                    </div>
                  </div>
                )}
              </div>

              {stage.mode === 'difference' && (
                <div className="mt-5 grid gap-2 sm:grid-cols-3">
                  {stage.sequence.slice(1).map((term, index) => (
                    <div key={`${term}-gap`} className="rounded border border-white/10 bg-slate-950/50 p-3 text-center">
                      <div className="text-xs font-black uppercase tracking-wide text-slate-400">Gap</div>
                      <div className="mt-1 text-lg font-black text-white">{stage.sequence[index]} to {term}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-5 grid gap-3 md:grid-cols-[1fr_1fr]">
              {isSumStage ? (
                <div className="rounded-lg border border-aqua/20 bg-aqua/10 p-4 text-sm font-bold text-slate-100 md:col-span-2">
                  Tap each train car once. The total engine fills as you load the cars.
                </div>
              ) : (
                <>
                  <button className="btn-secondary justify-center" disabled={complete || advancing || currentValue <= 0} onClick={() => tuneValue(-1)}>
                    <Minus size={18} />
                    Lower
                  </button>
                  <button className="btn-secondary justify-center" disabled={complete || advancing} onClick={() => tuneValue(1)}>
                    <Plus size={18} />
                    Raise
                  </button>
                </>
              )}
            </div>

            <div className="mt-5 rounded border border-white/10 bg-slate-950/60 p-4 text-sm font-bold leading-6 text-slate-200">
              {feedback}
            </div>
            {complete && (
              <button className="btn-primary mt-4" onClick={resetRun}>
                <RefreshCw size={17} />
                Practice Again
              </button>
            )}
          </div>

          <div className="mt-5 grid gap-3 text-sm leading-6 text-slate-300 md:grid-cols-3">
            <div className="rounded border border-white/10 bg-white/5 p-3">1. Read the train pattern.</div>
            <div className="rounded border border-white/10 bg-white/5 p-3">2. Use the simple controls.</div>
            <div className="rounded border border-white/10 bg-white/5 p-3">3. The track clears automatically.</div>
          </div>
        </div>
      </Panel>
      <aside className="space-y-5">
        <Panel className="rounded-lg p-5">
          <p className="text-sm font-bold text-aqua">Progressions</p>
          <h3 className="mt-1 text-lg font-black">Mission</h3>
          <p className="mt-3 text-sm leading-6 text-slate-300">
            Build simple AP train tracks. No answer cards, no typing, no energy penalty.
          </p>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            <div className="rounded border border-white/10 bg-white/5 p-3">
              <div className="text-xl font-black text-aqua">{Math.min(stageIndex + 1, 3)}/3</div>
              <div className="text-xs text-slate-400">Track</div>
            </div>
            <div className="rounded border border-white/10 bg-white/5 p-3">
              <div className="text-xl font-black text-ember">{moves}</div>
              <div className="text-xs text-slate-400">Moves</div>
            </div>
            <div className="rounded border border-white/10 bg-white/5 p-3">
              <div className="text-xl font-black text-yellow-300">{progress?.stars ?? 0}</div>
              <div className="text-xs text-slate-400">Stars</div>
            </div>
          </div>
        </Panel>
        <Panel className="rounded-lg p-5">
          <p className="text-xs font-bold uppercase tracking-wide text-ember">Current Task</p>
          <h3 className="mt-2 text-lg font-black text-white">{complete ? 'World complete' : stage.title}</h3>
          {!complete && <HintReveal key={stageIndex} hint={stage.hint} />}
          <p className="mt-3 rounded border border-white/10 bg-white/5 p-3 text-sm leading-6 text-slate-200">{feedback}</p>
        </Panel>
        <Panel className="rounded-lg p-5">
          <h3 className="text-lg font-black">Game Rules</h3>
          <div className="mt-3 space-y-2 text-sm text-slate-300">
            <div className="flex gap-2"><BadgeCheck size={16} className="text-leaf" /> Build the missing train value.</div>
            <div className="flex gap-2"><BadgeCheck size={16} className="text-leaf" /> Tap cars once in the total stage.</div>
            <div className="flex gap-2"><BadgeCheck size={16} className="text-leaf" /> Correct tracks clear by themselves.</div>
          </div>
        </Panel>
      </aside>
    </motion.section>
  );
}

function WorldSevenGameplay({ world, setScreen }: { world: WorldDefinition; setScreen: (screen: Screen) => void }) {
  const [stageIndex, setStageIndex] = useState(0);
  const [position, setPosition] = useState(worldSevenStages[0].start);
  const [moves, setMoves] = useState(0);
  const [cleared, setCleared] = useState<string[]>([]);
  const [feedback, setFeedback] = useState('Use the rover controls to begin your coordinate mission.');
  const [startedAt, setStartedAt] = useState(performance.now());
  const completeProblem = usePlayerStore((state) => state.completeProblem);
  const progress = usePlayerStore((state) => state.progress[world.id]);
  const stage = worldSevenStages[Math.min(stageIndex, worldSevenStages.length - 1)];
  const problem = world.problems[Math.min(stageIndex, world.problems.length - 1)];
  const complete = stageIndex >= worldSevenStages.length;
  const moveLimit = [14, 11, 12][Math.min(stageIndex, 2)];
  const fuel = Math.max(0, moveLimit - moves);

  const resetMission = () => {
    setStageIndex(0);
    setPosition(worldSevenStages[0].start);
    setMoves(0);
    setCleared([]);
    setFeedback('Use the rover controls to begin your coordinate mission.');
    setStartedAt(performance.now());
  };

  const advanceMission = useCallback(() => {
    completeProblem(
      {
        at: Date.now(),
        worldId: world.id,
        problemId: problem.id,
        correct: true,
        latencyMs: Math.round(performance.now() - startedAt),
        answer: `${stage.target.x},${stage.target.y}`
      },
      reward
    );
    setCleared((items) => [...items, stage.title]);
    setFeedback(stage.completion);
    setStartedAt(performance.now());
    if (stageIndex + 1 >= worldSevenStages.length) {
      setStageIndex((index) => index + 1);
      return;
    }
    window.setTimeout(() => {
      const nextStage = worldSevenStages[stageIndex + 1];
      setStageIndex((index) => index + 1);
      setPosition(nextStage.start);
      setMoves(0);
      setFeedback('New star map loaded. Read the mission, then steer the rover.');
    }, 850);
  }, [completeProblem, problem.id, stage, stageIndex, startedAt, world.id]);

  const moveRover = useCallback((dx: number, dy: number) => {
    if (complete) {
      return;
    }
    setPosition((current) => {
      const next = {
        x: Math.max(-5, Math.min(5, current.x + dx)),
        y: Math.max(-4, Math.min(4, current.y + dy))
      };
      if (next.x === current.x && next.y === current.y) {
        setFeedback('Map boundary reached. Choose another direction.');
        return current;
      }
      const nextMoves = moves + 1;
      setMoves(nextMoves);
      if (next.x === stage.target.x && next.y === stage.target.y) {
        window.setTimeout(advanceMission, 0);
        return next;
      }
      if (nextMoves >= moveLimit) {
        window.setTimeout(() => {
          setPosition(stage.start);
          setMoves(0);
          setFeedback('Fuel recharge complete. Try a shorter route from the launch point.');
        }, 0);
      } else {
        setFeedback(`Rover moved to (${next.x}, ${next.y}). Keep navigating.`);
      }
      return next;
    });
  }, [advanceMission, complete, moveLimit, moves, stage]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const movements: Record<string, [number, number]> = {
        ArrowUp: [0, 1],
        ArrowDown: [0, -1],
        ArrowLeft: [-1, 0],
        ArrowRight: [1, 0],
        w: [0, 1],
        s: [0, -1],
        a: [-1, 0],
        d: [1, 0]
      };
      const movement = movements[event.key];
      if (movement) {
        event.preventDefault();
        moveRover(movement[0], movement[1]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [moveRover]);

  return (
    <motion.section key="world-seven-gameplay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid gap-5 xl:grid-cols-[1fr_360px]">
      <Panel className="overflow-hidden rounded-lg">
        <div className="border-b border-white/10 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold uppercase tracking-wide text-aqua">World 7 Gameplay</p>
              <h2 className="text-2xl font-black text-white">Coordinate Navigator</h2>
            </div>
            <button className="btn-secondary compact" onClick={() => setScreen('map')}>
              <Map size={17} />
              Map
            </button>
          </div>
        </div>
        <div className="min-h-[590px] bg-[radial-gradient(circle_at_16%_18%,rgba(6,182,212,0.34),transparent_30%),radial-gradient(circle_at_86%_20%,rgba(244,114,182,0.22),transparent_28%),linear-gradient(135deg,#083344,#0b1026_52%,#312e81)] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-black uppercase tracking-wide text-cyan-200">Mission {Math.min(stageIndex + 1, 3)} of 3</p>
              <h3 className="mt-1 text-2xl font-black text-white">{complete ? 'Navigator Mission Complete' : stage.title}</h3>
            </div>
            <div className="flex items-center gap-2 text-sm font-black">
              <span className="rounded border border-white/10 bg-slate-950/60 px-3 py-2 text-leaf">Checkpoints: {cleared.length}/3</span>
              <span className="rounded border border-white/10 bg-slate-950/60 px-3 py-2 text-aqua">Fuel: {complete ? 'Ready' : `${fuel}/${moveLimit}`}</span>
            </div>
          </div>

          <div className="mt-5 rounded-lg border border-white/10 bg-slate-950/45 p-4">
            <CoordinateNavigatorCanvas stage={stage} position={position} complete={complete} />
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded border border-white/10 bg-white/5 p-3">
              <div>
                <p className="text-xs font-black uppercase tracking-wide text-slate-400">Rover position</p>
                <p className="mt-1 text-xl font-black text-white">({position.x}, {position.y})</p>
              </div>
              <p className="max-w-md text-sm leading-6 text-slate-200">{complete ? 'All coordinate missions cleared.' : stage.objective}</p>
            </div>

            <div className="mx-auto mt-4 grid w-[188px] grid-cols-3 gap-2">
              <div />
              <button className="btn-secondary compact justify-center" onClick={() => moveRover(0, 1)} disabled={complete} aria-label="Move rover up"><ArrowUp size={18} /></button>
              <div />
              <button className="btn-secondary compact justify-center" onClick={() => moveRover(-1, 0)} disabled={complete} aria-label="Move rover left"><ArrowLeft size={18} /></button>
              <button className="btn-secondary compact justify-center" onClick={() => moveRover(0, -1)} disabled={complete} aria-label="Move rover down"><ArrowDown size={18} /></button>
              <button className="btn-secondary compact justify-center" onClick={() => moveRover(1, 0)} disabled={complete} aria-label="Move rover right"><ArrowRight size={18} /></button>
            </div>
          </div>
        </div>
      </Panel>
      <aside className="space-y-5">
        <Panel className="rounded-lg p-5">
          <p className="text-sm font-bold text-aqua">Coordinate Geometry</p>
          <h3 className="mt-1 text-lg font-black">Mission Console</h3>
          <p className="mt-3 text-sm leading-6 text-slate-300">Steer the rover across a live coordinate grid. There are no typed answers: your destination is your answer.</p>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            <div className="rounded border border-white/10 bg-white/5 p-3"><div className="text-xl font-black text-aqua">{Math.min(stageIndex + 1, 3)}/3</div><div className="text-xs text-slate-400">Mission</div></div>
            <div className="rounded border border-white/10 bg-white/5 p-3"><div className="text-xl font-black text-ember">{fuel}</div><div className="text-xs text-slate-400">Fuel</div></div>
            <div className="rounded border border-white/10 bg-white/5 p-3"><div className="text-xl font-black text-yellow-300">{progress?.stars ?? 0}</div><div className="text-xs text-slate-400">Stars</div></div>
          </div>
        </Panel>
        <Panel className="rounded-lg p-5">
          <p className="text-xs font-bold uppercase tracking-wide text-ember">Current Mission</p>
          <h3 className="mt-2 text-lg font-black text-white">{complete ? 'World complete' : stage.objective}</h3>
          {!complete && <HintReveal key={stageIndex} hint={stage.hint} />}
          <p className="mt-3 rounded border border-white/10 bg-white/5 p-3 text-sm leading-6 text-slate-200">{feedback}</p>
          {complete && <button className="btn-primary mt-4 w-full" onClick={resetMission}><RefreshCw size={17} />Practice Again</button>}
        </Panel>
        <Panel className="rounded-lg p-5">
          <h3 className="text-lg font-black">Game Systems</h3>
          <div className="mt-3 space-y-2 text-sm text-slate-300">
            <div className="flex gap-2"><BadgeCheck size={16} className="text-leaf" /> Arrow keys or controls steer the rover.</div>
            <div className="flex gap-2"><BadgeCheck size={16} className="text-leaf" /> Coordinates update after every move.</div>
            <div className="flex gap-2"><BadgeCheck size={16} className="text-leaf" /> Shorter routes protect rover fuel.</div>
          </div>
        </Panel>
      </aside>
    </motion.section>
  );
}

function CoordinateNavigatorCanvas({ stage, position, complete }: { stage: CoordinateStage; position: { x: number; y: number }; complete: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) {
      return undefined;
    }
    let frame = 0;
    let animation = 0;
    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      const ratio = window.devicePixelRatio || 1;
      canvas.width = Math.max(620, Math.floor(bounds.width * ratio));
      canvas.height = Math.floor(360 * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);
    const draw = () => {
      drawCoordinateNavigator(ctx, canvas.clientWidth, 360, stage, position, complete, frame);
      frame += 1;
      animation = window.requestAnimationFrame(draw);
    };
    draw();
    return () => {
      window.cancelAnimationFrame(animation);
      window.removeEventListener('resize', resize);
    };
  }, [complete, position, stage]);

  return <canvas ref={ref} className="block h-[360px] w-full" aria-label="Coordinate navigation star map" />;
}

function drawCoordinateNavigator(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  stage: CoordinateStage,
  position: { x: number; y: number },
  complete: boolean,
  frame: number
) {
  ctx.clearRect(0, 0, width, height);
  const left = 56;
  const right = width - 38;
  const top = 34;
  const bottom = height - 38;
  const stepX = (right - left) / 10;
  const stepY = (bottom - top) / 8;
  const toPoint = (point: { x: number; y: number }) => ({ x: left + (point.x + 5) * stepX, y: bottom - (point.y + 4) * stepY });

  for (let x = -5; x <= 5; x += 1) {
    const px = left + (x + 5) * stepX;
    ctx.strokeStyle = x === 0 ? 'rgba(248,250,252,0.9)' : 'rgba(148,163,184,0.32)';
    ctx.lineWidth = x === 0 ? 2.5 : 1;
    ctx.beginPath();
    ctx.moveTo(px, top);
    ctx.lineTo(px, bottom);
    ctx.stroke();
    ctx.fillStyle = 'rgba(226,232,240,0.72)';
    ctx.font = '700 11px Inter, system-ui';
    ctx.textAlign = 'center';
    ctx.fillText(String(x), px, bottom + 21);
  }
  for (let y = -4; y <= 4; y += 1) {
    const py = bottom - (y + 4) * stepY;
    ctx.strokeStyle = y === 0 ? 'rgba(248,250,252,0.9)' : 'rgba(148,163,184,0.32)';
    ctx.lineWidth = y === 0 ? 2.5 : 1;
    ctx.beginPath();
    ctx.moveTo(left, py);
    ctx.lineTo(right, py);
    ctx.stroke();
    ctx.fillStyle = 'rgba(226,232,240,0.72)';
    ctx.font = '700 11px Inter, system-ui';
    ctx.textAlign = 'right';
    ctx.fillText(String(y), left - 12, py + 4);
  }

  stage.markers.forEach((marker) => {
    const point = toPoint(marker);
    const pulse = 6 + Math.sin((frame + marker.x * 11) / 18) * 2;
    ctx.strokeStyle = marker.color;
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(point.x, point.y, 15 + pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = marker.color;
    ctx.beginPath();
    ctx.arc(point.x, point.y, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f8fafc';
    ctx.font = '900 13px Inter, system-ui';
    ctx.textAlign = 'center';
    ctx.fillText(marker.label, point.x, point.y - 18);
  });

  if (stage.targetVisible || complete) {
    const target = toPoint(stage.target);
    const radius = 15 + Math.sin(frame / 10) * 3;
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(target.x, target.y, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(target.x, target.y, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  const rover = toPoint(position);
  ctx.fillStyle = '#67e8f9';
  ctx.beginPath();
  ctx.arc(rover.x, rover.y, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#07111f';
  ctx.beginPath();
  ctx.arc(rover.x + 4, rover.y - 3, 3, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f8fafc';
  ctx.font = '900 18px Inter, system-ui';
  ctx.textAlign = 'left';
  ctx.fillText(complete ? 'All star-map missions cleared' : stage.title, left, 22);
  if (!stage.targetVisible && !complete) {
    ctx.fillStyle = 'rgba(103,232,249,0.92)';
    ctx.font = '800 13px Inter, system-ui';
    ctx.fillText('Find the hidden relay point', left, height - 12);
  }
}

function WorldEightGameplay({ world, setScreen }: { world: WorldDefinition; setScreen: (screen: Screen) => void }) {
  const [stageIndex, setStageIndex] = useState(0);
  const [energy, setEnergy] = useState(3);
  const [selected, setSelected] = useState<string | null>(null);
  const [cleared, setCleared] = useState<string[]>([]);
  const [feedback, setFeedback] = useState('Pick a scale rune to test it in the triangle forge.');
  const [startedAt, setStartedAt] = useState(performance.now());
  const completeProblem = usePlayerStore((state) => state.completeProblem);
  const progress = usePlayerStore((state) => state.progress[world.id]);
  const stage = worldEightStages[Math.min(stageIndex, worldEightStages.length - 1)];
  const problem = world.problems[Math.min(stageIndex, world.problems.length - 1)];
  const complete = stageIndex >= worldEightStages.length;

  const resetForge = () => {
    setStageIndex(0);
    setEnergy(3);
    setSelected(null);
    setCleared([]);
    setFeedback('Pick a scale rune to test it in the triangle forge.');
    setStartedAt(performance.now());
  };

  const chooseRune = (choice: string) => {
    if (complete) {
      return;
    }
    setSelected(choice);
    const correct = choice === stage.correct;
    completeProblem(
      {
        at: Date.now(),
        worldId: world.id,
        problemId: problem.id,
        correct,
        latencyMs: Math.round(performance.now() - startedAt),
        answer: choice
      },
      reward
    );
    setStartedAt(performance.now());
    if (!correct) {
      const nextEnergy = energy - 1;
      setEnergy(nextEnergy <= 0 ? 3 : nextEnergy);
      setFeedback(nextEnergy <= 0 ? 'Forge reset and energy restored. Compare the matching side lengths once more.' : 'That rune does not fit the target frame. Try another multiplier.');
      return;
    }
    setCleared((items) => [...items, stage.title]);
    if (stageIndex + 1 >= worldEightStages.length) {
      setStageIndex((index) => index + 1);
      setFeedback('Triangle kingdom restored. Every target frame is aligned.');
      return;
    }
    setFeedback(stage.completion);
    window.setTimeout(() => {
      setStageIndex((index) => index + 1);
      setSelected(null);
      setFeedback('A new target frame is ready. Test a scale rune.');
    }, 900);
  };

  return (
    <motion.section key="world-eight-gameplay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid gap-5 xl:grid-cols-[1fr_360px]">
      <Panel className="overflow-hidden rounded-lg">
        <div className="border-b border-white/10 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold uppercase tracking-wide text-aqua">World 8 Gameplay</p>
              <h2 className="text-2xl font-black text-white">Triangle Kingdom Forge</h2>
            </div>
            <button className="btn-secondary compact" onClick={() => setScreen('map')}><Map size={17} />Map</button>
          </div>
        </div>
        <div className="min-h-[590px] bg-[radial-gradient(circle_at_14%_20%,rgba(34,197,94,0.36),transparent_28%),radial-gradient(circle_at_84%_22%,rgba(251,191,36,0.2),transparent_26%),linear-gradient(135deg,#14532d,#07111f_52%,#0f766e)] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-black uppercase tracking-wide text-emerald-200">Forge {Math.min(stageIndex + 1, 3)} of 3</p>
              <h3 className="mt-1 text-2xl font-black text-white">{complete ? 'Triangle Forge Complete' : stage.title}</h3>
            </div>
            <div className="flex gap-2 text-sm font-black">
              <span className="rounded border border-white/10 bg-slate-950/60 px-3 py-2 text-leaf">Seals: {cleared.length}/3</span>
              <span className="rounded border border-white/10 bg-slate-950/60 px-3 py-2 text-ember">Energy: {'♥'.repeat(energy)}{'♡'.repeat(Math.max(0, 3 - energy))}</span>
            </div>
          </div>
          <div className="mt-5 rounded-lg border border-white/10 bg-slate-950/45 p-4">
            <TriangleForgeCanvas stage={stage} selected={selected} complete={complete} />
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded border border-white/10 bg-white/5 p-3">
              <div>
                <p className="text-xs font-black uppercase tracking-wide text-slate-400">Forge objective</p>
                <p className="mt-1 max-w-xl text-sm leading-6 text-white">{complete ? 'The kingdom seal is secure.' : stage.objective}</p>
              </div>
              <div className="rounded border border-white/10 bg-slate-950/50 px-3 py-2 text-sm font-black text-aqua">Source side: {stage.sourceSide} cm</div>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-4">
              {stage.choices.map((choice) => {
                const picked = selected === choice;
                const correctPick = picked && choice === stage.correct;
                return (
                  <button
                    key={choice}
                    type="button"
                    disabled={complete}
                    onClick={() => chooseRune(choice)}
                    className={`min-h-16 rounded border px-3 py-2 text-xl font-black transition ${
                      correctPick ? 'border-leaf/70 bg-leaf text-ink' : picked ? 'border-red-300 bg-red-300 text-ink' : 'border-white/10 bg-white text-ink hover:-translate-y-0.5'
                    }`}
                  >
                    {choice}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </Panel>
      <aside className="space-y-5">
        <Panel className="rounded-lg p-5">
          <p className="text-sm font-bold text-aqua">Similar Triangles</p>
          <h3 className="mt-1 text-lg font-black">Mission Console</h3>
          <p className="mt-3 text-sm leading-6 text-slate-300">Test scale runes to resize a live triangle into its target frame. The matching shape unlocks each kingdom seal.</p>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            <div className="rounded border border-white/10 bg-white/5 p-3"><div className="text-xl font-black text-aqua">{Math.min(stageIndex + 1, 3)}/3</div><div className="text-xs text-slate-400">Forge</div></div>
            <div className="rounded border border-white/10 bg-white/5 p-3"><div className="text-xl font-black text-ember">{energy}</div><div className="text-xs text-slate-400">Energy</div></div>
            <div className="rounded border border-white/10 bg-white/5 p-3"><div className="text-xl font-black text-yellow-300">{progress?.stars ?? 0}</div><div className="text-xs text-slate-400">Stars</div></div>
          </div>
        </Panel>
        <Panel className="rounded-lg p-5">
          <p className="text-xs font-bold uppercase tracking-wide text-ember">Current Forge</p>
          <h3 className="mt-2 text-lg font-black text-white">{complete ? 'World complete' : stage.title}</h3>
          {!complete && <HintReveal key={stageIndex} hint={stage.hint} />}
          <p className="mt-3 rounded border border-white/10 bg-white/5 p-3 text-sm leading-6 text-slate-200">{feedback}</p>
          {complete && <button className="btn-primary mt-4 w-full" onClick={resetForge}><RefreshCw size={17} />Practice Again</button>}
        </Panel>
        <Panel className="rounded-lg p-5">
          <h3 className="text-lg font-black">Game Systems</h3>
          <div className="mt-3 space-y-2 text-sm text-slate-300">
            <div className="flex gap-2"><BadgeCheck size={16} className="text-leaf" /> Tap a scale rune to test it.</div>
            <div className="flex gap-2"><BadgeCheck size={16} className="text-leaf" /> The source triangle resizes live.</div>
            <div className="flex gap-2"><BadgeCheck size={16} className="text-leaf" /> Incorrect tests cost one energy.</div>
          </div>
        </Panel>
      </aside>
    </motion.section>
  );
}

function TriangleForgeCanvas({ stage, selected, complete }: { stage: TriangleStage; selected: string | null; complete: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) {
      return undefined;
    }
    let frame = 0;
    let animation = 0;
    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      const ratio = window.devicePixelRatio || 1;
      canvas.width = Math.max(620, Math.floor(bounds.width * ratio));
      canvas.height = Math.floor(390 * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);
    const draw = () => {
      drawTriangleForge(ctx, canvas.clientWidth, 330, stage, selected, complete, frame);
      frame += 1;
      animation = window.requestAnimationFrame(draw);
    };
    draw();
    return () => {
      window.cancelAnimationFrame(animation);
      window.removeEventListener('resize', resize);
    };
  }, [complete, selected, stage]);

  return <canvas ref={ref} className="block h-[330px] w-full" aria-label="Interactive triangle scale forge" />;
}

function drawTriangleForge(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  stage: TriangleStage,
  selected: string | null,
  complete: boolean,
  frame: number
) {
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = 'rgba(7,17,31,0.52)';
  ctx.fillRect(10, 10, width - 20, height - 20);
  const targetScale = stage.targetSide / stage.sourceSide;
  const selectedScale = selected ? Number(selected.replace('x', '')) : 1;
  const sourceScale = complete ? targetScale : selectedScale;
  const centerX = width * 0.5;
  const baseY = height - 46;
  const unit = Math.min(34, (height - 100) / targetScale / 2);
  const triangle = (scale: number) => [
    { x: centerX - unit * scale * 1.25, y: baseY },
    { x: centerX, y: baseY - unit * scale * 2.2 },
    { x: centerX + unit * scale * 1.25, y: baseY }
  ];
  const target = triangle(targetScale);
  const source = triangle(sourceScale);
  const pulse = 0.55 + Math.sin(frame / 18) * 0.12;

  ctx.setLineDash([8, 7]);
  ctx.lineWidth = 3;
  ctx.strokeStyle = `rgba(251,191,36,${pulse})`;
  ctx.beginPath();
  ctx.moveTo(target[0].x, target[0].y);
  ctx.lineTo(target[1].x, target[1].y);
  ctx.lineTo(target[2].x, target[2].y);
  ctx.closePath();
  ctx.stroke();
  ctx.setLineDash([]);

  const matches = sourceScale === targetScale;
  ctx.fillStyle = matches ? 'rgba(34,197,94,0.24)' : 'rgba(56,189,248,0.18)';
  ctx.strokeStyle = matches ? '#86efac' : '#38bdf8';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(source[0].x, source[0].y);
  ctx.lineTo(source[1].x, source[1].y);
  ctx.lineTo(source[2].x, source[2].y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f8fafc';
  ctx.font = '900 20px Inter, system-ui';
  ctx.textAlign = 'left';
  ctx.fillText('Target frame', 34, 43);
  ctx.fillStyle = '#fbbf24';
  ctx.font = '800 14px Inter, system-ui';
  ctx.fillText(`${stage.targetSide} cm matching side`, 34, 68);
  ctx.fillStyle = matches ? '#86efac' : '#67e8f9';
  ctx.textAlign = 'center';
  ctx.font = '900 18px Inter, system-ui';
  ctx.fillText(matches ? 'Frame matched' : 'Testing scale rune', centerX, height - 16);
}

function WorldNineGameplay({ world, setScreen }: { world: WorldDefinition; setScreen: (screen: Screen) => void }) {
  const [stageIndex, setStageIndex] = useState(0);
  const [beamAngle, setBeamAngle] = useState(worldNineStages[0].initialBeamAngle);
  const [energy, setEnergy] = useState(3);
  const [cleared, setCleared] = useState<string[]>([]);
  const [feedback, setFeedback] = useState('Rotate the beam, then fire when it is tangent to the circle.');
  const [shot, setShot] = useState<'idle' | 'hit' | 'miss'>('idle');
  const [startedAt, setStartedAt] = useState(performance.now());
  const completeProblem = usePlayerStore((state) => state.completeProblem);
  const progress = usePlayerStore((state) => state.progress[world.id]);
  const stage = worldNineStages[Math.min(stageIndex, worldNineStages.length - 1)];
  const problem = world.problems[Math.min(stageIndex, world.problems.length - 1)];
  const complete = stageIndex >= worldNineStages.length;

  const resetArena = () => {
    setStageIndex(0);
    setBeamAngle(worldNineStages[0].initialBeamAngle);
    setEnergy(3);
    setCleared([]);
    setShot('idle');
    setFeedback('Rotate the beam, then fire when it is tangent to the circle.');
    setStartedAt(performance.now());
  };

  const rotateBeam = (amount: number) => {
    if (complete) {
      return;
    }
    setShot('idle');
    setBeamAngle((angle) => (angle + amount + 360) % 360);
    setFeedback('Beam rotated. Check its angle against the radius before firing.');
  };

  const aimBeam = (angle: number) => {
    if (complete) {
      return;
    }
    setShot('idle');
    setBeamAngle(angle);
    setFeedback('Aim updated. Fire when the beam touches the circle at one point only.');
  };

  const fireBeam = () => {
    if (complete) {
      return;
    }
    const difference = Math.abs(((beamAngle - stage.targetBeamAngle + 540) % 360) - 180);
    const correct = difference < 1;
    setShot(correct ? 'hit' : 'miss');
    completeProblem(
      {
        at: Date.now(),
        worldId: world.id,
        problemId: problem.id,
        correct,
        latencyMs: Math.round(performance.now() - startedAt),
        answer: String(beamAngle)
      },
      reward
    );
    setStartedAt(performance.now());
    if (!correct) {
      const nextEnergy = energy - 1;
      setEnergy(nextEnergy <= 0 ? 3 : nextEnergy);
      setFeedback(nextEnergy <= 0 ? 'Beam core recharged. Recheck the right angle between the radius and beam.' : 'The beam crossed the circle. Rotate it until it is perpendicular to the radius.');
      return;
    }
    setCleared((items) => [...items, stage.title]);
    if (stageIndex + 1 >= worldNineStages.length) {
      setStageIndex((index) => index + 1);
      setFeedback('Circle universe stabilized. You cleared all tangent gates.');
      return;
    }
    setFeedback(stage.completion);
    window.setTimeout(() => {
      const nextStage = worldNineStages[stageIndex + 1];
      setStageIndex((index) => index + 1);
      setBeamAngle(nextStage.initialBeamAngle);
      setShot('idle');
      setFeedback('New tangent gate ready. Rotate the beam and fire.');
    }, 900);
  };

  return (
    <motion.section key="world-nine-gameplay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid gap-5 xl:grid-cols-[1fr_360px]">
      <Panel className="overflow-hidden rounded-lg">
        <div className="border-b border-white/10 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold uppercase tracking-wide text-aqua">World 9 Mini Game</p>
              <h2 className="text-2xl font-black text-white">Tangent Beam Arena</h2>
            </div>
            <button className="btn-secondary compact" onClick={() => setScreen('map')}><Map size={17} />Map</button>
          </div>
        </div>
        <div className="min-h-[590px] bg-[radial-gradient(circle_at_18%_20%,rgba(79,70,229,0.42),transparent_32%),radial-gradient(circle_at_82%_26%,rgba(6,182,212,0.28),transparent_28%),linear-gradient(135deg,#312e81,#07111f_54%,#0e7490)] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-black uppercase tracking-wide text-cyan-200">Gate {Math.min(stageIndex + 1, 3)} of 3</p>
              <h3 className="mt-1 text-2xl font-black text-white">{complete ? 'Tangent Arena Complete' : stage.title}</h3>
            </div>
            <div className="flex gap-2 text-sm font-black">
              <span className="rounded border border-white/10 bg-slate-950/60 px-3 py-2 text-leaf">Gates: {cleared.length}/3</span>
              <span className="rounded border border-white/10 bg-slate-950/60 px-3 py-2 text-ember">Energy: {'♥'.repeat(energy)}{'♡'.repeat(Math.max(0, 3 - energy))}</span>
            </div>
          </div>
          <div className="mt-5 rounded-lg border border-white/10 bg-slate-950/45 p-4">
            <TangentBeamCanvas stage={stage} beamAngle={beamAngle} shot={shot} complete={complete} />
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded border border-white/10 bg-white/5 p-3">
              <div>
                <p className="text-xs font-black uppercase tracking-wide text-slate-400">Beam mission</p>
                <p className="mt-1 max-w-xl text-sm leading-6 text-white">{complete ? 'All tangent gates are powered.' : stage.objective}</p>
              </div>
              <div className="rounded border border-white/10 bg-slate-950/50 px-3 py-2 text-sm font-black text-aqua">Rotation: {beamAngle} deg</div>
            </div>
            <div className="mt-4 grid gap-3 rounded border border-aqua/20 bg-slate-950/45 p-4">
              <div className="flex items-center justify-between gap-3"><span className="text-xs font-black uppercase tracking-wide text-slate-400">Aim dial</span><span className="text-lg font-black text-aqua">{beamAngle} deg</span></div>
              <input aria-label="Beam angle" type="range" min="0" max="345" step="15" value={beamAngle} onChange={(event) => aimBeam(Number(event.target.value))} disabled={complete} className="h-2 w-full cursor-pointer accent-cyan-400 disabled:cursor-not-allowed" />
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button className="btn-secondary compact" onClick={() => rotateBeam(-15)} disabled={complete} title="Rotate beam left"><RotateCcw size={18} />Left</button>
                <button className="btn-primary min-w-36 justify-center" onClick={fireBeam} disabled={complete}><Target size={18} />Fire Beam</button>
                <button className="btn-secondary compact" onClick={() => rotateBeam(15)} disabled={complete} title="Rotate beam right">Right<RotateCw size={18} /></button>
              </div>
            </div>
          </div>
        </div>
      </Panel>
      <aside className="space-y-5">
        <Panel className="rounded-lg p-5">
          <p className="text-sm font-bold text-aqua">Tangents and Secants</p>
          <h3 className="mt-1 text-lg font-black">Mission Console</h3>
          <p className="mt-3 text-sm leading-6 text-slate-300">Aim each beam so it touches the circle at one point only. A correct shot powers a tangent gate.</p>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            <div className="rounded border border-white/10 bg-white/5 p-3"><div className="text-xl font-black text-aqua">{Math.min(stageIndex + 1, 3)}/3</div><div className="text-xs text-slate-400">Gate</div></div>
            <div className="rounded border border-white/10 bg-white/5 p-3"><div className="text-xl font-black text-ember">{energy}</div><div className="text-xs text-slate-400">Energy</div></div>
            <div className="rounded border border-white/10 bg-white/5 p-3"><div className="text-xl font-black text-yellow-300">{progress?.stars ?? 0}</div><div className="text-xs text-slate-400">Stars</div></div>
          </div>
        </Panel>
        <Panel className="rounded-lg p-5">
          <p className="text-xs font-bold uppercase tracking-wide text-ember">Current Gate</p>
          <h3 className="mt-2 text-lg font-black text-white">{complete ? 'World complete' : stage.objective}</h3>
          {!complete && <HintReveal key={stageIndex} hint={stage.hint} />}
          <p className="mt-3 rounded border border-white/10 bg-white/5 p-3 text-sm leading-6 text-slate-200">{feedback}</p>
          {complete && <button className="btn-primary mt-4 w-full" onClick={resetArena}><RefreshCw size={17} />Practice Again</button>}
        </Panel>
        <Panel className="rounded-lg p-5">
          <h3 className="text-lg font-black">Game Systems</h3>
          <div className="mt-3 space-y-2 text-sm text-slate-300">
            <div className="flex gap-2"><BadgeCheck size={16} className="text-leaf" /> Rotate the beam in 15 degree steps.</div>
            <div className="flex gap-2"><BadgeCheck size={16} className="text-leaf" /> Fire only when the beam is tangent.</div>
            <div className="flex gap-2"><BadgeCheck size={16} className="text-leaf" /> A beam that cuts the circle costs energy.</div>
          </div>
        </Panel>
      </aside>
    </motion.section>
  );
}

function TangentBeamCanvas({ stage, beamAngle, shot, complete }: { stage: TangentStage; beamAngle: number; shot: 'idle' | 'hit' | 'miss'; complete: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) {
      return undefined;
    }
    let frame = 0;
    let animation = 0;
    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      const ratio = window.devicePixelRatio || 1;
      canvas.width = Math.max(620, Math.floor(bounds.width * ratio));
      canvas.height = Math.floor(330 * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);
    const draw = () => {
      drawTangentBeam(ctx, canvas.clientWidth, 390, stage, beamAngle, shot, complete, frame);
      frame += 1;
      animation = window.requestAnimationFrame(draw);
    };
    draw();
    return () => {
      window.cancelAnimationFrame(animation);
      window.removeEventListener('resize', resize);
    };
  }, [beamAngle, complete, shot, stage]);

  return <canvas ref={ref} className="block h-[390px] w-full" aria-label="Tangent beam aiming arena" />;
}

function drawTangentBeam(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  stage: TangentStage,
  beamAngle: number,
  shot: 'idle' | 'hit' | 'miss',
  complete: boolean,
  frame: number
) {
  ctx.clearRect(0, 0, width, height);
  const arena = { x: 14, y: 14, width: width - 28, height: height - 28 };
  ctx.fillStyle = '#061323';
  ctx.fillRect(arena.x, arena.y, arena.width, arena.height);
  const center = { x: width * 0.55, y: height * 0.54 };
  const radius = Math.min(124, height * 0.32);
  const contactRadians = (stage.contactAngle * Math.PI) / 180;
  const contact = { x: center.x + Math.cos(contactRadians) * radius, y: center.y + Math.sin(contactRadians) * radius };
  const beamRadians = (beamAngle * Math.PI) / 180;
  const beamVector = { x: Math.cos(beamRadians), y: Math.sin(beamRadians) };

  // Scanner grid and star field establish a readable arcade arena without revealing the tangent angle.
  for (let index = 0; index < 34; index += 1) {
    const x = arena.x + ((index * 71) % Math.floor(arena.width));
    const y = arena.y + ((index * 43) % Math.floor(arena.height));
    const alpha = 0.18 + ((index + Math.floor(frame / 30)) % 4) * 0.08;
    ctx.fillStyle = `rgba(148,163,184,${alpha})`;
    ctx.beginPath();
    ctx.arc(x, y, index % 5 === 0 ? 2 : 1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(34,211,238,0.08)';
  ctx.lineWidth = 1;
  for (let x = arena.x; x <= arena.x + arena.width; x += 42) {
    ctx.beginPath(); ctx.moveTo(x, arena.y); ctx.lineTo(x, arena.y + arena.height); ctx.stroke();
  }
  for (let y = arena.y; y <= arena.y + arena.height; y += 42) {
    ctx.beginPath(); ctx.moveTo(arena.x, y); ctx.lineTo(arena.x + arena.width, y); ctx.stroke();
  }

  const beamLength = Math.max(width, height) * 0.72;
  const emitter = { x: contact.x - beamVector.x * beamLength, y: contact.y - beamVector.y * beamLength };
  const beamEnd = { x: contact.x + beamVector.x * beamLength, y: contact.y + beamVector.y * beamLength };
  const beamColor = shot === 'hit' ? '#86efac' : shot === 'miss' ? '#fca5a5' : '#fb7185';
  ctx.strokeStyle = beamColor;
  ctx.globalAlpha = 0.16;
  ctx.lineWidth = 20;
  ctx.beginPath(); ctx.moveTo(emitter.x, emitter.y); ctx.lineTo(beamEnd.x, beamEnd.y); ctx.stroke();
  ctx.globalAlpha = 0.9;
  ctx.lineWidth = shot === 'idle' ? 4 : 7;
  ctx.beginPath(); ctx.moveTo(emitter.x, emitter.y); ctx.lineTo(beamEnd.x, beamEnd.y); ctx.stroke();
  ctx.globalAlpha = 1;

  ctx.fillStyle = 'rgba(30,41,59,0.78)';
  ctx.beginPath(); ctx.arc(center.x, center.y, radius, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(226,232,240,0.86)';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(center.x, center.y, radius, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(103,232,249,0.28)';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.arc(center.x, center.y, radius + 13, 0, Math.PI * 2); ctx.stroke();

  ctx.strokeStyle = '#67e8f9';
  ctx.lineWidth = 4;
  ctx.setLineDash([7, 6]);
  ctx.beginPath(); ctx.moveTo(center.x, center.y); ctx.lineTo(contact.x, contact.y); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#67e8f9';
  ctx.beginPath(); ctx.arc(center.x, center.y, 7, 0, Math.PI * 2); ctx.fill();

  const pulse = 13 + Math.sin(frame / 9) * 3;
  ctx.strokeStyle = shot === 'hit' ? '#86efac' : '#fbbf24';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(contact.x, contact.y, pulse, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = shot === 'hit' ? '#86efac' : '#fbbf24';
  ctx.beginPath(); ctx.arc(contact.x, contact.y, 5, 0, Math.PI * 2); ctx.fill();

  ctx.fillStyle = '#0f172a';
  ctx.strokeStyle = beamColor;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(emitter.x, emitter.y, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = beamColor;
  ctx.beginPath(); ctx.arc(emitter.x, emitter.y, 7 + Math.sin(frame / 8) * 1.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f8fafc';
  ctx.font = '900 17px Inter, system-ui';
  ctx.textAlign = 'left';
  ctx.fillText(complete ? 'All tangent gates online' : stage.title, 34, 46);
  ctx.font = '800 13px Inter, system-ui';
  ctx.fillStyle = '#67e8f9';
  ctx.fillText('Radius', center.x + 13, center.y - 12);
  ctx.fillStyle = shot === 'hit' ? '#86efac' : shot === 'miss' ? '#fca5a5' : 'rgba(248,250,252,0.76)';
  ctx.textAlign = 'center';
  ctx.fillText(shot === 'hit' ? 'Tangent locked: gate powered' : shot === 'miss' ? 'Beam crossed the circle: recalibrate' : 'Aim the emitter, then fire', center.x, height - 22);
}

function WorldTenGameplay({ world, setScreen }: { world: WorldDefinition; setScreen: (screen: Screen) => void }) {
  const [stageIndex, setStageIndex] = useState(0);
  const [layers, setLayers] = useState(0);
  const [energy, setEnergy] = useState(3);
  const [cleared, setCleared] = useState<string[]>([]);
  const [feedback, setFeedback] = useState('Add block layers until the construction matches the blueprint, then lock the build.');
  const [startedAt, setStartedAt] = useState(performance.now());
  const completeProblem = usePlayerStore((state) => state.completeProblem);
  const progress = usePlayerStore((state) => state.progress[world.id]);
  const stage = worldTenStages[Math.min(stageIndex, worldTenStages.length - 1)];
  const problem = world.problems[Math.min(stageIndex, world.problems.length - 1)];
  const complete = stageIndex >= worldTenStages.length;
  const blocksPerLayer = stage.length * stage.breadth;

  const resetBuilder = () => {
    setStageIndex(0);
    setLayers(0);
    setEnergy(3);
    setCleared([]);
    setFeedback('Add block layers until the construction matches the blueprint, then lock the build.');
    setStartedAt(performance.now());
  };

  const changeLayers = (amount: number) => {
    if (complete) {
      return;
    }
    setLayers((current) => Math.max(0, Math.min(6, current + amount)));
    setFeedback(amount > 0 ? 'Layer added. Inspect the blueprint before locking the build.' : 'Top layer removed. You can rebuild the stack.');
  };

  const lockBuild = () => {
    if (complete) {
      return;
    }
    const correct = layers === stage.targetLayers;
    completeProblem(
      {
        at: Date.now(),
        worldId: world.id,
        problemId: problem.id,
        correct,
        latencyMs: Math.round(performance.now() - startedAt),
        answer: String(layers * blocksPerLayer)
      },
      reward
    );
    setStartedAt(performance.now());
    if (!correct) {
      const nextEnergy = energy - 1;
      setEnergy(nextEnergy <= 0 ? 3 : nextEnergy);
      setFeedback(nextEnergy <= 0 ? 'Builder rebooted with full energy. Compare the height in the blueprint and try again.' : 'The stack does not match the blueprint height yet. Add or remove a layer.');
      return;
    }
    setCleared((items) => [...items, stage.title]);
    if (stageIndex + 1 >= worldTenStages.length) {
      setStageIndex((index) => index + 1);
      setFeedback('Architect mission complete. Every construction is locked and ready.');
      return;
    }
    setFeedback(stage.completion);
    window.setTimeout(() => {
      setStageIndex((index) => index + 1);
      setLayers(0);
      setFeedback('A new blueprint is on the table. Begin with the floor layer.');
    }, 900);
  };

  return (
    <motion.section key="world-ten-gameplay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid gap-5 xl:grid-cols-[1fr_360px]">
      <Panel className="overflow-hidden rounded-lg">
        <div className="border-b border-white/10 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold uppercase tracking-wide text-aqua">World 10 Mini Game</p>
              <h2 className="text-2xl font-black text-white">Volume Architect Build Lab</h2>
            </div>
            <button className="btn-secondary compact" onClick={() => setScreen('map')}><Map size={17} />Map</button>
          </div>
        </div>
        <div className="min-h-[590px] bg-[radial-gradient(circle_at_14%_20%,rgba(245,158,11,0.26),transparent_28%),radial-gradient(circle_at_86%_18%,rgba(14,165,233,0.27),transparent_28%),linear-gradient(135deg,#334155,#07111f_50%,#0369a1)] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-black uppercase tracking-wide text-sky-200">Build {Math.min(stageIndex + 1, 3)} of 3</p>
              <h3 className="mt-1 text-2xl font-black text-white">{complete ? 'Architect Mission Complete' : stage.title}</h3>
            </div>
            <div className="flex gap-2 text-sm font-black">
              <span className="rounded border border-white/10 bg-slate-950/60 px-3 py-2 text-leaf">Builds: {cleared.length}/3</span>
              <span className="rounded border border-white/10 bg-slate-950/60 px-3 py-2 text-ember">Energy: {'♥'.repeat(energy)}{'♡'.repeat(Math.max(0, 3 - energy))}</span>
            </div>
          </div>
          <div className="mt-5 rounded-lg border border-white/10 bg-slate-950/45 p-4">
            <VolumeBuilderCanvas stage={stage} layers={layers} complete={complete} />
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded border border-white/10 bg-white/5 p-3">
              <div>
                <p className="text-xs font-black uppercase tracking-wide text-slate-400">Blueprint</p>
                <p className="mt-1 text-sm font-black text-white">{stage.length} wide x {stage.breadth} deep x {stage.targetLayers} high</p>
              </div>
              <div className="rounded border border-white/10 bg-slate-950/50 px-3 py-2 text-sm font-black text-aqua">Layers built: {layers}</div>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
              <button className="btn-secondary compact" onClick={() => changeLayers(-1)} disabled={complete || layers === 0} title="Remove top layer"><Minus size={18} />Remove</button>
              <button className="btn-secondary compact" onClick={() => changeLayers(1)} disabled={complete || layers === 6} title="Add a block layer"><Plus size={18} />Add Layer</button>
              <button className="btn-primary min-w-36 justify-center" onClick={lockBuild} disabled={complete || layers === 0}><BadgeCheck size={18} />Lock Build</button>
            </div>
          </div>
        </div>
      </Panel>
      <aside className="space-y-5">
        <Panel className="rounded-lg p-5">
          <p className="text-sm font-bold text-aqua">Mensuration</p>
          <h3 className="mt-1 text-lg font-black">Mission Console</h3>
          <p className="mt-3 text-sm leading-6 text-slate-300">Build each blueprint one layer at a time. The visible blocks make length, breadth, height, area, and volume concrete.</p>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            <div className="rounded border border-white/10 bg-white/5 p-3"><div className="text-xl font-black text-aqua">{Math.min(stageIndex + 1, 3)}/3</div><div className="text-xs text-slate-400">Build</div></div>
            <div className="rounded border border-white/10 bg-white/5 p-3"><div className="text-xl font-black text-ember">{energy}</div><div className="text-xs text-slate-400">Energy</div></div>
            <div className="rounded border border-white/10 bg-white/5 p-3"><div className="text-xl font-black text-yellow-300">{progress?.stars ?? 0}</div><div className="text-xs text-slate-400">Stars</div></div>
          </div>
        </Panel>
        <Panel className="rounded-lg p-5">
          <p className="text-xs font-bold uppercase tracking-wide text-ember">Current Build</p>
          <h3 className="mt-2 text-lg font-black text-white">{complete ? 'World complete' : stage.objective}</h3>
          {!complete && <HintReveal key={stageIndex} hint={stage.hint} />}
          <p className="mt-3 rounded border border-white/10 bg-white/5 p-3 text-sm leading-6 text-slate-200">{feedback}</p>
          {complete && <button className="btn-primary mt-4 w-full" onClick={resetBuilder}><RefreshCw size={17} />Practice Again</button>}
        </Panel>
        <Panel className="rounded-lg p-5">
          <h3 className="text-lg font-black">Game Systems</h3>
          <div className="mt-3 space-y-2 text-sm text-slate-300">
            <div className="flex gap-2"><BadgeCheck size={16} className="text-leaf" /> Add or remove whole block layers.</div>
            <div className="flex gap-2"><BadgeCheck size={16} className="text-leaf" /> Compare the live stack with the blueprint.</div>
            <div className="flex gap-2"><BadgeCheck size={16} className="text-leaf" /> Lock only a shape with the correct height.</div>
          </div>
        </Panel>
      </aside>
    </motion.section>
  );
}

function VolumeBuilderCanvas({ stage, layers, complete }: { stage: VolumeStage; layers: number; complete: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) {
      return undefined;
    }
    let frame = 0;
    let animation = 0;
    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      const ratio = window.devicePixelRatio || 1;
      canvas.width = Math.max(620, Math.floor(bounds.width * ratio));
      canvas.height = Math.floor(330 * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);
    const draw = () => {
      drawVolumeBuilder(ctx, canvas.clientWidth, 330, stage, layers, complete, frame);
      frame += 1;
      animation = window.requestAnimationFrame(draw);
    };
    draw();
    return () => {
      window.cancelAnimationFrame(animation);
      window.removeEventListener('resize', resize);
    };
  }, [complete, layers, stage]);

  return <canvas ref={ref} className="block h-[330px] w-full" aria-label="Interactive isometric block construction" />;
}

function drawVolumeBuilder(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  stage: VolumeStage,
  layers: number,
  complete: boolean,
  frame: number
) {
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = 'rgba(7,17,31,0.52)';
  ctx.fillRect(10, 10, width - 20, height - 20);
  const tile = Math.min(30, (width - 140) / (stage.length + stage.breadth + 2));
  const halfW = tile * 0.5;
  const halfH = tile * 0.27;
  const blockH = tile * 0.72;
  const originX = width * 0.5;
  const originY = height - 32;
  const drawBlock = (column: number, row: number, layer: number) => {
    const x = originX + (column - row) * halfW;
    const y = originY - (column + row) * halfH - layer * blockH;
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(x, y - halfH);
    ctx.lineTo(x + halfW, y);
    ctx.lineTo(x, y + halfH);
    ctx.lineTo(x - halfW, y);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#0284c7';
    ctx.beginPath();
    ctx.moveTo(x - halfW, y);
    ctx.lineTo(x, y + halfH);
    ctx.lineTo(x, y + halfH + blockH);
    ctx.lineTo(x - halfW, y + blockH);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#0369a1';
    ctx.beginPath();
    ctx.moveTo(x + halfW, y);
    ctx.lineTo(x, y + halfH);
    ctx.lineTo(x, y + halfH + blockH);
    ctx.lineTo(x + halfW, y + blockH);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(248,250,252,0.28)';
    ctx.lineWidth = 1;
    ctx.stroke();
  };

  for (let layer = 0; layer < layers; layer += 1) {
    for (let row = stage.breadth - 1; row >= 0; row -= 1) {
      for (let column = 0; column < stage.length; column += 1) {
        drawBlock(column, row, layer);
      }
    }
  }
  if (layers === 0) {
    ctx.strokeStyle = 'rgba(251,191,36,0.65)';
    ctx.setLineDash([7, 6]);
    for (let row = 0; row <= stage.breadth; row += 1) {
      const startX = originX - row * halfW;
      const startY = originY - row * halfH;
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(startX + stage.length * halfW, startY - stage.length * halfH);
      ctx.stroke();
    }
    ctx.setLineDash([]);
  }
  const pulse = 0.7 + Math.sin(frame / 18) * 0.14;
  ctx.fillStyle = `rgba(251,191,36,${pulse})`;
  ctx.font = '900 18px Inter, system-ui';
  ctx.textAlign = 'left';
  ctx.fillText(complete ? 'All blueprints locked' : stage.title, 32, 42);
  ctx.font = '800 13px Inter, system-ui';
  ctx.fillStyle = '#bae6fd';
  ctx.fillText(`${stage.shape} construction`, 32, 66);
  ctx.textAlign = 'center';
  ctx.fillStyle = layers === stage.targetLayers ? '#86efac' : '#f8fafc';
  ctx.font = '900 15px Inter, system-ui';
  ctx.fillText(layers === 0 ? 'Blueprint floor ready' : layers === stage.targetLayers ? 'Blueprint height matched' : 'Stacking block layers', width * 0.5, height - 12);
}

function WorldElevenGameplay({ world, setScreen }: { world: WorldDefinition; setScreen: (screen: Screen) => void }) {
  const [stageIndex, setStageIndex] = useState(0);
  const [scopeAngle, setScopeAngle] = useState<number | null>(null);
  const [energy, setEnergy] = useState(3);
  const [cleared, setCleared] = useState<string[]>([]);
  const [feedback, setFeedback] = useState('Read the target path, set a scope angle, then launch the trajectory.');
  const [shot, setShot] = useState<'idle' | 'hit' | 'miss'>('idle');
  const [startedAt, setStartedAt] = useState(performance.now());
  const completeProblem = usePlayerStore((state) => state.completeProblem);
  const progress = usePlayerStore((state) => state.progress[world.id]);
  const stage = worldElevenStages[Math.min(stageIndex, worldElevenStages.length - 1)];
  const problem = world.problems[Math.min(stageIndex, world.problems.length - 1)];
  const complete = stageIndex >= worldElevenStages.length;

  const resetRange = () => {
    setStageIndex(0);
    setScopeAngle(null);
    setEnergy(3);
    setCleared([]);
    setShot('idle');
    setFeedback('Read the target path, set a scope angle, then launch the trajectory.');
    setStartedAt(performance.now());
  };

  const chooseAngle = (angle: number) => {
    if (complete) {
      return;
    }
    setScopeAngle(angle);
    setShot('idle');
    setFeedback('Scope set. Fire when the path matches the target triangle.');
  };

  const launch = () => {
    if (complete || scopeAngle === null) {
      setFeedback('Choose a scope angle before launching.');
      return;
    }
    const correct = scopeAngle === stage.targetAngle;
    setShot(correct ? 'hit' : 'miss');
    completeProblem(
      {
        at: Date.now(),
        worldId: world.id,
        problemId: problem.id,
        correct,
        latencyMs: Math.round(performance.now() - startedAt),
        answer: String(scopeAngle)
      },
      reward
    );
    setStartedAt(performance.now());
    if (!correct) {
      const nextEnergy = energy - 1;
      setEnergy(nextEnergy <= 0 ? 3 : nextEnergy);
      setFeedback(nextEnergy <= 0 ? 'Range power restored. Study whether the target path is gentle, equal, or steep.' : 'Missed target. Compare the rise and run shape before trying again.');
      return;
    }
    setCleared((items) => [...items, stage.title]);
    if (stageIndex + 1 >= worldElevenStages.length) {
      setStageIndex((index) => index + 1);
      setFeedback('Range complete. Every standard-angle trajectory landed cleanly.');
      return;
    }
    setFeedback(stage.completion);
    window.setTimeout(() => {
      setStageIndex((index) => index + 1);
      setScopeAngle(null);
      setShot('idle');
      setFeedback('New target profile loaded. Choose an angle and launch.');
    }, 900);
  };

  return (
    <motion.section key="world-eleven-gameplay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid gap-5 xl:grid-cols-[1fr_360px]">
      <Panel className="overflow-hidden rounded-lg">
        <div className="border-b border-white/10 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold uppercase tracking-wide text-aqua">World 11 Mini Game</p>
              <h2 className="text-2xl font-black text-white">Trig Target Range</h2>
            </div>
            <button className="btn-secondary compact" onClick={() => setScreen('map')}><Map size={17} />Map</button>
          </div>
        </div>
        <div className="min-h-[590px] bg-[radial-gradient(circle_at_14%_20%,rgba(234,88,12,0.32),transparent_30%),radial-gradient(circle_at_85%_24%,rgba(34,211,238,0.2),transparent_26%),linear-gradient(135deg,#7c2d12,#07111f_52%,#ea580c)] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-black uppercase tracking-wide text-orange-200">Target {Math.min(stageIndex + 1, 3)} of 3</p>
              <h3 className="mt-1 text-2xl font-black text-white">{complete ? 'Trig Range Complete' : stage.title}</h3>
            </div>
            <div className="flex gap-2 text-sm font-black">
              <span className="rounded border border-white/10 bg-slate-950/60 px-3 py-2 text-leaf">Hits: {cleared.length}/3</span>
              <span className="rounded border border-white/10 bg-slate-950/60 px-3 py-2 text-ember">Energy: {'♥'.repeat(energy)}{'♡'.repeat(Math.max(0, 3 - energy))}</span>
            </div>
          </div>
          <div className="mt-5 rounded-lg border border-white/10 bg-slate-950/45 p-4">
            <TrigTargetCanvas stage={stage} scopeAngle={scopeAngle} shot={shot} complete={complete} />
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded border border-white/10 bg-white/5 p-3">
              <div>
                <p className="text-xs font-black uppercase tracking-wide text-slate-400">Target profile</p>
                <p className="mt-1 max-w-xl text-sm leading-6 text-white">{complete ? 'All target profiles cleared.' : stage.objective}</p>
              </div>
              <div className="rounded border border-white/10 bg-slate-950/50 px-3 py-2 text-sm font-black text-aqua">Scope: {scopeAngle === null ? 'Unset' : `${scopeAngle} deg`}</div>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-4">
              {[30, 45, 60].map((angle) => (
                <button key={angle} className={`min-h-14 rounded border px-3 py-2 text-xl font-black transition ${scopeAngle === angle ? 'border-aqua bg-aqua text-ink' : 'border-white/10 bg-white text-ink hover:-translate-y-0.5'}`} onClick={() => chooseAngle(angle)} disabled={complete}>{angle} deg</button>
              ))}
              <button className="btn-primary justify-center" onClick={launch} disabled={complete || scopeAngle === null}><Target size={18} />Launch</button>
            </div>
          </div>
        </div>
      </Panel>
      <aside className="space-y-5">
        <Panel className="rounded-lg p-5">
          <p className="text-sm font-bold text-aqua">Trigonometry</p>
          <h3 className="mt-1 text-lg font-black">Mission Console</h3>
          <p className="mt-3 text-sm leading-6 text-slate-300">Match a standard angle to the visible rise-and-run target path, then launch a trajectory to hit the marker.</p>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            <div className="rounded border border-white/10 bg-white/5 p-3"><div className="text-xl font-black text-aqua">{Math.min(stageIndex + 1, 3)}/3</div><div className="text-xs text-slate-400">Target</div></div>
            <div className="rounded border border-white/10 bg-white/5 p-3"><div className="text-xl font-black text-ember">{energy}</div><div className="text-xs text-slate-400">Energy</div></div>
            <div className="rounded border border-white/10 bg-white/5 p-3"><div className="text-xl font-black text-yellow-300">{progress?.stars ?? 0}</div><div className="text-xs text-slate-400">Stars</div></div>
          </div>
        </Panel>
        <Panel className="rounded-lg p-5">
          <p className="text-xs font-bold uppercase tracking-wide text-ember">Current Target</p>
          <h3 className="mt-2 text-lg font-black text-white">{complete ? 'World complete' : stage.objective}</h3>
          {!complete && <HintReveal key={stageIndex} hint={stage.hint} />}
          <p className="mt-3 rounded border border-white/10 bg-white/5 p-3 text-sm leading-6 text-slate-200">{feedback}</p>
          {complete && <button className="btn-primary mt-4 w-full" onClick={resetRange}><RefreshCw size={17} />Practice Again</button>}
        </Panel>
        <Panel className="rounded-lg p-5">
          <h3 className="text-lg font-black">Game Systems</h3>
          <div className="mt-3 space-y-2 text-sm text-slate-300">
            <div className="flex gap-2"><BadgeCheck size={16} className="text-leaf" /> Read the triangle's rise and run.</div>
            <div className="flex gap-2"><BadgeCheck size={16} className="text-leaf" /> Select a standard angle on the scope.</div>
            <div className="flex gap-2"><BadgeCheck size={16} className="text-leaf" /> A missed trajectory costs one energy.</div>
          </div>
        </Panel>
      </aside>
    </motion.section>
  );
}

function TrigTargetCanvas({ stage, scopeAngle, shot, complete }: { stage: TrigStage; scopeAngle: number | null; shot: 'idle' | 'hit' | 'miss'; complete: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) {
      return undefined;
    }
    let frame = 0;
    let animation = 0;
    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      const ratio = window.devicePixelRatio || 1;
      canvas.width = Math.max(620, Math.floor(bounds.width * ratio));
      canvas.height = Math.floor(330 * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);
    const draw = () => {
      drawTrigTarget(ctx, canvas.clientWidth, 330, stage, scopeAngle, shot, complete, frame);
      frame += 1;
      animation = window.requestAnimationFrame(draw);
    };
    draw();
    return () => {
      window.cancelAnimationFrame(animation);
      window.removeEventListener('resize', resize);
    };
  }, [complete, scopeAngle, shot, stage]);

  return <canvas ref={ref} className="block h-[330px] w-full" aria-label="Trigonometry target range" />;
}

function drawTrigTarget(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  stage: TrigStage,
  scopeAngle: number | null,
  shot: 'idle' | 'hit' | 'miss',
  complete: boolean,
  frame: number
) {
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = 'rgba(7,17,31,0.52)';
  ctx.fillRect(10, 10, width - 20, height - 20);
  const launcher = { x: Math.max(90, width * 0.22), y: height - 56 };
  const target = { x: launcher.x + stage.run, y: launcher.y - stage.rise };
  const groundY = launcher.y;

  ctx.strokeStyle = 'rgba(226,232,240,0.28)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(32, groundY);
  ctx.lineTo(width - 32, groundY);
  ctx.stroke();
  ctx.setLineDash([7, 6]);
  ctx.strokeStyle = 'rgba(103,232,249,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(launcher.x, launcher.y);
  ctx.lineTo(target.x, target.y);
  ctx.lineTo(target.x, launcher.y);
  ctx.stroke();
  ctx.setLineDash([]);

  const pulse = 11 + Math.sin(frame / 10) * 3;
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(target.x, target.y, pulse, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.arc(target.x, target.y, 5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(launcher.x - 20, launcher.y - 18, 40, 18);
  ctx.fillStyle = '#67e8f9';
  ctx.beginPath();
  ctx.arc(launcher.x, launcher.y - 18, 8, 0, Math.PI * 2);
  ctx.fill();

  if (scopeAngle !== null) {
    const radians = (scopeAngle * Math.PI) / 180;
    const length = 250;
    const end = { x: launcher.x + Math.cos(radians) * length, y: launcher.y - Math.sin(radians) * length };
    ctx.strokeStyle = shot === 'hit' ? '#86efac' : shot === 'miss' ? '#fca5a5' : '#38bdf8';
    ctx.lineWidth = shot === 'idle' ? 4 : 6;
    ctx.beginPath();
    ctx.moveTo(launcher.x, launcher.y - 18);
    ctx.lineTo(end.x, end.y);
    ctx.stroke();
  }

  ctx.fillStyle = '#f8fafc';
  ctx.font = '900 18px Inter, system-ui';
  ctx.textAlign = 'left';
  ctx.fillText(complete ? 'All targets cleared' : stage.title, 32, 42);
  ctx.font = '800 13px Inter, system-ui';
  ctx.fillStyle = '#67e8f9';
  ctx.fillText('Read the rise and run triangle', 32, 66);
  ctx.textAlign = 'center';
  ctx.fillStyle = shot === 'hit' ? '#86efac' : shot === 'miss' ? '#fca5a5' : 'rgba(248,250,252,0.78)';
  ctx.fillText(shot === 'hit' ? 'Direct hit' : shot === 'miss' ? 'Trajectory missed' : 'Set a scope angle', width * 0.5, height - 18);
}

function WorldTwelveGameplay({ world, setScreen }: { world: WorldDefinition; setScreen: (screen: Screen) => void }) {
  const [stageIndex, setStageIndex] = useState(0);
  const [range, setRange] = useState(worldTwelveStages[0].startRange);
  const [energy, setEnergy] = useState(3);
  const [cleared, setCleared] = useState<string[]>([]);
  const [feedback, setFeedback] = useState('Drive the rover along the ground marker, then deploy the 45 degree rescue line.');
  const [deployment, setDeployment] = useState<'idle' | 'hit' | 'miss'>('idle');
  const [startedAt, setStartedAt] = useState(performance.now());
  const completeProblem = usePlayerStore((state) => state.completeProblem);
  const progress = usePlayerStore((state) => state.progress[world.id]);
  const stage = worldTwelveStages[Math.min(stageIndex, worldTwelveStages.length - 1)];
  const problem = world.problems[Math.min(stageIndex, world.problems.length - 1)];
  const complete = stageIndex >= worldTwelveStages.length;

  const resetSurvey = () => {
    setStageIndex(0);
    setRange(worldTwelveStages[0].startRange);
    setEnergy(3);
    setCleared([]);
    setDeployment('idle');
    setFeedback('Drive the rover along the ground marker, then deploy the 45 degree rescue line.');
    setStartedAt(performance.now());
  };

  const adjustRange = (amount: number) => {
    if (complete) {
      return;
    }
    setRange((current) => Math.max(1, Math.min(15, current + amount)));
    setDeployment('idle');
    setFeedback('Rover moved. Check whether the 45 degree rescue line will meet the beacon.');
  };

  const deployLine = () => {
    if (complete) {
      return;
    }
    const correct = range === stage.height;
    setDeployment(correct ? 'hit' : 'miss');
    completeProblem(
      {
        at: Date.now(),
        worldId: world.id,
        problemId: problem.id,
        correct,
        latencyMs: Math.round(performance.now() - startedAt),
        answer: String(range)
      },
      reward
    );
    setStartedAt(performance.now());
    if (!correct) {
      const nextEnergy = energy - 1;
      setEnergy(nextEnergy <= 0 ? 3 : nextEnergy);
      setFeedback(nextEnergy <= 0 ? 'Rover power restored. At 45 degrees, balance the ground distance with the tower height.' : 'The rescue line missed the beacon. Adjust the ground range and deploy again.');
      return;
    }
    setCleared((items) => [...items, stage.title]);
    if (stageIndex + 1 >= worldTwelveStages.length) {
      setStageIndex((index) => index + 1);
      setFeedback('Rescue mission complete. Every beacon has been reached.');
      return;
    }
    setFeedback(stage.completion);
    window.setTimeout(() => {
      const nextStage = worldTwelveStages[stageIndex + 1];
      setStageIndex((index) => index + 1);
      setRange(nextStage.startRange);
      setDeployment('idle');
      setFeedback('New rescue field loaded. Drive the rover and deploy the line.');
    }, 900);
  };

  return (
    <motion.section key="world-twelve-gameplay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid gap-5 xl:grid-cols-[1fr_360px]">
      <Panel className="overflow-hidden rounded-lg">
        <div className="border-b border-white/10 p-4"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm font-bold uppercase tracking-wide text-aqua">World 12 Mini Game</p><h2 className="text-2xl font-black text-white">Rescue Survey Field</h2></div><button className="btn-secondary compact" onClick={() => setScreen('map')}><Map size={17} />Map</button></div></div>
        <div className="min-h-[590px] bg-[radial-gradient(circle_at_14%_18%,rgba(13,148,136,0.38),transparent_30%),radial-gradient(circle_at_86%_22%,rgba(101,163,13,0.24),transparent_28%),linear-gradient(135deg,#115e59,#07111f_52%,#4d7c0f)] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm font-black uppercase tracking-wide text-teal-200">Rescue {Math.min(stageIndex + 1, 3)} of 3</p><h3 className="mt-1 text-2xl font-black text-white">{complete ? 'Rescue Mission Complete' : stage.title}</h3></div><div className="flex gap-2 text-sm font-black"><span className="rounded border border-white/10 bg-slate-950/60 px-3 py-2 text-leaf">Beacons: {cleared.length}/3</span><span className="rounded border border-white/10 bg-slate-950/60 px-3 py-2 text-ember">Energy: {'♥'.repeat(energy)}{'♡'.repeat(Math.max(0, 3 - energy))}</span></div></div>
          <div className="mt-5 rounded-lg border border-white/10 bg-slate-950/45 p-4">
            <SurveyFieldCanvas stage={stage} range={range} deployment={deployment} complete={complete} />
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded border border-white/10 bg-white/5 p-3"><div><p className="text-xs font-black uppercase tracking-wide text-slate-400">Clinometer lock</p><p className="mt-1 text-sm font-black text-white">Elevation angle: 45 degrees</p></div><div className="rounded border border-white/10 bg-slate-950/50 px-3 py-2 text-sm font-black text-aqua">Rover range: {range} m</div></div>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-3"><button className="btn-secondary compact" onClick={() => adjustRange(-1)} disabled={complete || range === 1}><Minus size={18} />Closer</button><button className="btn-secondary compact" onClick={() => adjustRange(1)} disabled={complete || range === 15}><Plus size={18} />Further</button><button className="btn-primary min-w-40 justify-center" onClick={deployLine} disabled={complete}><Target size={18} />Deploy Line</button></div>
          </div>
        </div>
      </Panel>
      <aside className="space-y-5">
        <Panel className="rounded-lg p-5"><p className="text-sm font-bold text-aqua">Applications of Trigonometry</p><h3 className="mt-1 text-lg font-black">Mission Console</h3><p className="mt-3 text-sm leading-6 text-slate-300">Drive the rover to a ground marker and deploy a 45 degree rescue line to the stranded beacon.</p><div className="mt-4 grid grid-cols-3 gap-2 text-center"><div className="rounded border border-white/10 bg-white/5 p-3"><div className="text-xl font-black text-aqua">{Math.min(stageIndex + 1, 3)}/3</div><div className="text-xs text-slate-400">Rescue</div></div><div className="rounded border border-white/10 bg-white/5 p-3"><div className="text-xl font-black text-ember">{energy}</div><div className="text-xs text-slate-400">Energy</div></div><div className="rounded border border-white/10 bg-white/5 p-3"><div className="text-xl font-black text-yellow-300">{progress?.stars ?? 0}</div><div className="text-xs text-slate-400">Stars</div></div></div></Panel>
        <Panel className="rounded-lg p-5"><p className="text-xs font-bold uppercase tracking-wide text-ember">Current Rescue</p><h3 className="mt-2 text-lg font-black text-white">{complete ? 'World complete' : stage.objective}</h3>{!complete && <HintReveal key={stageIndex} hint={stage.hint} />}<p className="mt-3 rounded border border-white/10 bg-white/5 p-3 text-sm leading-6 text-slate-200">{feedback}</p>{complete && <button className="btn-primary mt-4 w-full" onClick={resetSurvey}><RefreshCw size={17} />Practice Again</button>}</Panel>
        <Panel className="rounded-lg p-5"><h3 className="text-lg font-black">Game Systems</h3><div className="mt-3 space-y-2 text-sm text-slate-300"><div className="flex gap-2"><BadgeCheck size={16} className="text-leaf" /> Move the rover one metre at a time.</div><div className="flex gap-2"><BadgeCheck size={16} className="text-leaf" /> The rescue line stays at 45 degrees.</div><div className="flex gap-2"><BadgeCheck size={16} className="text-leaf" /> A missed deployment costs one energy.</div></div></Panel>
      </aside>
    </motion.section>
  );
}

function SurveyFieldCanvas({ stage, range, deployment, complete }: { stage: SurveyStage; range: number; deployment: 'idle' | 'hit' | 'miss'; complete: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return undefined;
    let frame = 0;
    let animation = 0;
    const resize = () => { const bounds = canvas.getBoundingClientRect(); const ratio = window.devicePixelRatio || 1; canvas.width = Math.max(620, Math.floor(bounds.width * ratio)); canvas.height = Math.floor(330 * ratio); ctx.setTransform(ratio, 0, 0, ratio, 0, 0); };
    resize(); window.addEventListener('resize', resize);
    const draw = () => { drawSurveyField(ctx, canvas.clientWidth, 330, stage, range, deployment, complete, frame); frame += 1; animation = window.requestAnimationFrame(draw); };
    draw(); return () => { window.cancelAnimationFrame(animation); window.removeEventListener('resize', resize); };
  }, [complete, deployment, range, stage]);
  return <canvas ref={ref} className="block h-[330px] w-full" aria-label="Rescue surveying field" />;
}

function drawSurveyField(ctx: CanvasRenderingContext2D, width: number, height: number, stage: SurveyStage, range: number, deployment: 'idle' | 'hit' | 'miss', complete: boolean, frame: number) {
  ctx.clearRect(0, 0, width, height); ctx.fillStyle = 'rgba(7,17,31,0.52)'; ctx.fillRect(10, 10, width - 20, height - 20);
  const groundY = height - 50; const scale = Math.min(18, (height - 105) / stage.height); const towerX = width * 0.68; const towerTop = groundY - stage.height * scale; const roverX = towerX - range * scale;
  ctx.strokeStyle = 'rgba(226,232,240,0.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(32, groundY); ctx.lineTo(width - 32, groundY); ctx.stroke();
  ctx.fillStyle = '#64748b'; ctx.fillRect(towerX - 16, towerTop, 32, groundY - towerTop); ctx.fillStyle = '#94a3b8'; ctx.fillRect(towerX - 23, towerTop - 9, 46, 10);
  const pulse = 9 + Math.sin(frame / 11) * 2; ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(towerX, towerTop - 16, pulse, 0, Math.PI * 2); ctx.stroke(); ctx.fillStyle = '#fbbf24'; ctx.beginPath(); ctx.arc(towerX, towerTop - 16, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#67e8f9'; ctx.fillRect(roverX - 24, groundY - 15, 48, 15); ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(roverX - 13, groundY + 2, 5, 0, Math.PI * 2); ctx.arc(roverX + 13, groundY + 2, 5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = deployment === 'hit' ? '#86efac' : deployment === 'miss' ? '#fca5a5' : '#f43f5e'; ctx.lineWidth = deployment === 'idle' ? 4 : 6; ctx.beginPath(); ctx.moveTo(roverX, groundY - 15); ctx.lineTo(roverX + range * scale, groundY - range * scale - 15); ctx.stroke();
  ctx.setLineDash([7, 6]); ctx.strokeStyle = 'rgba(103,232,249,0.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(roverX, groundY - 15); ctx.lineTo(towerX, towerTop - 16); ctx.lineTo(towerX, groundY - 15); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = '#f8fafc'; ctx.font = '900 18px Inter, system-ui'; ctx.textAlign = 'left'; ctx.fillText(complete ? 'All beacons rescued' : stage.title, 32, 42); ctx.font = '800 13px Inter, system-ui'; ctx.fillStyle = '#67e8f9'; ctx.fillText('45 degree clinometer locked', 32, 66); ctx.textAlign = 'center'; ctx.fillStyle = deployment === 'hit' ? '#86efac' : deployment === 'miss' ? '#fca5a5' : 'rgba(248,250,252,0.78)'; ctx.fillText(deployment === 'hit' ? 'Beacon reached' : deployment === 'miss' ? 'Rescue line missed' : 'Set rover range, then deploy', width * 0.5, height - 18);
}

function WorldThirteenGameplay({ world, setScreen }: { world: WorldDefinition; setScreen: (screen: Screen) => void }) {
  const [stageIndex, setStageIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [energy, setEnergy] = useState(3);
  const [cleared, setCleared] = useState<string[]>([]);
  const [feedback, setFeedback] = useState('Count the matching outcomes, then choose the correct fraction.');
  const [startedAt, setStartedAt] = useState(performance.now());
  const completeProblem = usePlayerStore((state) => state.completeProblem);
  const progress = usePlayerStore((state) => state.progress[world.id]);
  const stage = worldThirteenStages[Math.min(stageIndex, worldThirteenStages.length - 1)];
  const problem = world.problems[Math.min(stageIndex, world.problems.length - 1)];
  const complete = stageIndex >= worldThirteenStages.length;

  const resetCatcher = () => {
    setStageIndex(0); setSelectedAnswer(null); setEnergy(3); setCleared([]); setFeedback('Count the matching outcomes, then choose the correct fraction.'); setStartedAt(performance.now());
  };

  const chooseAnswer = (answer: string) => {
    if (complete || selectedAnswer) return;
    const correct = answer === stage.answer;
    setSelectedAnswer(answer);
    completeProblem({ at: Date.now(), worldId: world.id, problemId: problem.id, correct, latencyMs: Math.round(performance.now() - startedAt), answer }, reward);
    setStartedAt(performance.now());
    if (!correct) {
      const nextEnergy = energy - 1;
      setEnergy(nextEnergy <= 0 ? 3 : nextEnergy);
      setFeedback(nextEnergy <= 0 ? 'Try the next question carefully. Count the possible outcomes first.' : 'Not quite. Count the matching outcomes and the total outcomes.');
      window.setTimeout(() => setSelectedAnswer(null), 800);
      return;
    }
    setCleared((items) => [...items, stage.title]);
    if (stageIndex + 1 >= worldThirteenStages.length) {
      setStageIndex((index) => index + 1);
      setFeedback('Chance Lab complete. You solved every probability question.');
      return;
    }
    setFeedback(stage.completion);
    window.setTimeout(() => { setStageIndex((index) => index + 1); setSelectedAnswer(null); setFeedback('New question. Count the outcomes, then choose a fraction.'); }, 900);
  };

  return (
    <motion.section key="world-thirteen-gameplay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid gap-5 xl:grid-cols-[1fr_360px]">
      <Panel className="overflow-hidden rounded-lg">
        <div className="border-b border-white/10 p-4"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm font-bold uppercase tracking-wide text-aqua">World 13 Mini Game</p><h2 className="text-2xl font-black text-white">Probability Chance Lab</h2></div><button className="btn-secondary compact" onClick={() => setScreen('map')}><Map size={17} />Map</button></div></div>
        <div className="min-h-[590px] bg-[radial-gradient(circle_at_16%_20%,rgba(14,165,233,0.28),transparent_32%),radial-gradient(circle_at_84%_20%,rgba(250,204,21,0.2),transparent_28%),linear-gradient(135deg,#0c4a6e,#07111f_52%,#365314)] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm font-black uppercase tracking-wide text-sky-200">Question {Math.min(stageIndex + 1, 3)} of 3</p><h3 className="mt-1 text-2xl font-black text-white">{complete ? 'Chance Lab Complete' : stage.title}</h3></div><div className="flex gap-2 text-sm font-black"><span className="rounded border border-white/10 bg-slate-950/60 px-3 py-2 text-leaf">Solved: {cleared.length}/3</span><span className="rounded border border-white/10 bg-slate-950/60 px-3 py-2 text-ember">Energy: {'♥'.repeat(energy)}{'♡'.repeat(Math.max(0, 3 - energy))}</span></div></div>
          <div className="mt-5 rounded-lg border border-white/10 bg-slate-950/45 p-5">
            <p className="text-xs font-black uppercase tracking-wide text-sky-200">Possible outcomes</p>
            <div className={`mt-3 grid gap-3 ${stage.outcomes.length <= 2 ? 'sm:grid-cols-2' : 'grid-cols-3 sm:grid-cols-6'}`}>{stage.outcomes.map((outcome) => <div key={outcome} className="grid min-h-20 place-items-center rounded border border-white/10 bg-white/10 text-xl font-black text-white">{outcome}</div>)}</div>
            <div className="mt-6 rounded border border-white/10 bg-white/5 p-5"><p className="text-xs font-black uppercase tracking-wide text-slate-400">Question</p><h4 className="mt-2 text-2xl font-black text-white">{complete ? 'Every probability question is complete.' : stage.question}</h4><p className="mt-3 text-sm text-slate-300">Choose the fraction: number you want out of all the outcomes.</p></div>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">{stage.choices.map((choice) => { const chosen = selectedAnswer === choice; const isCorrect = chosen && choice === stage.answer; return <button key={choice} type="button" disabled={complete || selectedAnswer !== null} onClick={() => chooseAnswer(choice)} className={`min-h-20 rounded border text-2xl font-black transition ${chosen ? isCorrect ? 'border-leaf bg-leaf text-ink' : 'border-red-300 bg-red-300 text-ink' : 'border-white/20 bg-white text-ink hover:-translate-y-0.5'}`}>{choice}</button>; })}</div>
            <p className="mt-5 rounded border border-white/10 bg-slate-950/50 p-4 text-sm leading-6 text-slate-200">{feedback}</p>
          </div>
        </div>
      </Panel>
      <aside className="space-y-5">
        <Panel className="rounded-lg p-5"><p className="text-sm font-bold text-aqua">Probability</p><h3 className="mt-1 text-lg font-black">Chance Lab</h3><p className="mt-3 text-sm leading-6 text-slate-300">Count the outcomes you want, then put that number over all the outcomes.</p><div className="mt-4 grid grid-cols-3 gap-2 text-center"><div className="rounded border border-white/10 bg-white/5 p-3"><div className="text-xl font-black text-aqua">{Math.min(stageIndex + 1, 3)}/3</div><div className="text-xs text-slate-400">Question</div></div><div className="rounded border border-white/10 bg-white/5 p-3"><div className="text-xl font-black text-ember">{energy}</div><div className="text-xs text-slate-400">Energy</div></div><div className="rounded border border-white/10 bg-white/5 p-3"><div className="text-xl font-black text-yellow-300">{progress?.stars ?? 0}</div><div className="text-xs text-slate-400">Stars</div></div></div></Panel>
        <Panel className="rounded-lg p-5"><p className="text-xs font-bold uppercase tracking-wide text-ember">Current Question</p><h3 className="mt-2 text-lg font-black text-white">{complete ? 'World complete' : stage.question}</h3>{!complete && <HintReveal key={stageIndex} hint={stage.hint} />}{complete && <button className="btn-primary mt-4 w-full" onClick={resetCatcher}><RefreshCw size={17} />Practice Again</button>}</Panel>
        <Panel className="rounded-lg p-5"><h3 className="text-lg font-black">How To Solve</h3><div className="mt-3 space-y-2 text-sm text-slate-300"><div className="flex gap-2"><BadgeCheck size={16} className="text-leaf" /> Count all the outcomes.</div><div className="flex gap-2"><BadgeCheck size={16} className="text-leaf" /> Count the outcomes you want.</div><div className="flex gap-2"><BadgeCheck size={16} className="text-leaf" /> Put wanted outcomes over all outcomes.</div></div></Panel>
      </aside>
    </motion.section>
  );
}

function WorldFourteenGameplay({ world, setScreen }: { world: WorldDefinition; setScreen: (screen: Screen) => void }) {
  const [stageIndex, setStageIndex] = useState(0);
  const [selected, setSelected] = useState<string[]>([]);
  const [energy, setEnergy] = useState(3);
  const [cleared, setCleared] = useState<string[]>([]);
  const [feedback, setFeedback] = useState('Use the data lab station and tap the number chips to solve the task.');
  const [startedAt, setStartedAt] = useState(performance.now());
  const completeProblem = usePlayerStore((state) => state.completeProblem);
  const progress = usePlayerStore((state) => state.progress[world.id]);
  const stage = worldFourteenStages[Math.min(stageIndex, worldFourteenStages.length - 1)];
  const problem = world.problems[Math.min(stageIndex, world.problems.length - 1)];
  const complete = stageIndex >= worldFourteenStages.length;

  const resetCaseboard = () => { setStageIndex(0); setSelected([]); setEnergy(3); setCleared([]); setFeedback('Use the data lab station and tap the number chips to solve the task.'); setStartedAt(performance.now()); };

  const advanceCase = () => {
    setCleared((items) => [...items, stage.title]);
    if (stageIndex + 1 >= worldFourteenStages.length) {
      setStageIndex((index) => index + 1);
      setFeedback('Data lab complete. Every station is solved.');
      return;
    }
    setFeedback(stage.completion);
    window.setTimeout(() => { setStageIndex((index) => index + 1); setSelected([]); setFeedback('A new data station is ready. Read the task and tap the number chips.'); }, 900);
  };

  const loseEnergy = () => {
    const nextEnergy = energy - 1;
    setEnergy(nextEnergy <= 0 ? 3 : nextEnergy);
    setFeedback(nextEnergy <= 0 ? 'Lab station reset with full energy. Read the task and try again.' : 'That number does not fit the task. Try another chip.');
  };

  const chooseEvidence = (choice: string) => {
    if (complete || selected.includes(choice)) return;
    const expected = stage.correct[selected.length];
    const correct = choice === expected;
    completeProblem({ at: Date.now(), worldId: world.id, problemId: problem.id, correct, latencyMs: Math.round(performance.now() - startedAt), answer: choice }, reward);
    setStartedAt(performance.now());
    if (!correct) {
      if (stage.kind === 'median') setSelected([]);
      loseEnergy();
      return;
    }
    const nextSelected = [...selected, choice];
    setSelected(nextSelected);
    if (nextSelected.length === stage.correct.length) advanceCase();
    else setFeedback('Correct evidence. Keep tapping the numbers in order.');
  };

  return (
    <motion.section key="world-fourteen-gameplay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid gap-5 xl:grid-cols-[1fr_360px]">
      <Panel className="overflow-hidden rounded-lg">
        <div className="border-b border-white/10 p-4"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm font-bold uppercase tracking-wide text-aqua">World 14 Mini Game</p><h2 className="text-2xl font-black text-white">Data Lab Arcade</h2></div><button className="btn-secondary compact" onClick={() => setScreen('map')}><Map size={17} />Map</button></div></div>
        <div className="min-h-[590px] bg-[radial-gradient(circle_at_16%_18%,rgba(14,165,233,0.25),transparent_30%),radial-gradient(circle_at_84%_22%,rgba(180,83,9,0.28),transparent_28%),linear-gradient(135deg,#1e293b,#07111f_52%,#78350f)] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm font-black uppercase tracking-wide text-sky-200">Station {Math.min(stageIndex + 1, 3)} of 3</p><h3 className="mt-1 text-2xl font-black text-white">{complete ? 'Data Lab Complete' : stage.title}</h3></div><div className="flex gap-2 text-sm font-black"><span className="rounded border border-white/10 bg-slate-950/60 px-3 py-2 text-leaf">Stations: {cleared.length}/3</span><span className="rounded border border-white/10 bg-slate-950/60 px-3 py-2 text-ember">Energy: {'♥'.repeat(energy)}{'♡'.repeat(Math.max(0, 3 - energy))}</span></div></div>
          <div className="mt-5 rounded-lg border border-white/10 bg-slate-950/45 p-4">
            <DataCaseboardCanvas stage={stage} selected={selected} complete={complete} />
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded border border-white/10 bg-white/5 p-3"><div><p className="text-xs font-black uppercase tracking-wide text-slate-400">Simple task</p><p className="mt-1 max-w-xl text-sm leading-6 text-white">{complete ? 'All data lab stations are complete.' : stage.objective}</p></div><div className="rounded border border-white/10 bg-slate-950/50 px-3 py-2 text-sm font-black text-aqua">Chips tagged: {selected.length}</div></div>
            <div className={`mt-4 grid gap-3 ${stage.choices.length <= 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-4'}`}>{stage.choices.map((choice) => { const tagged = selected.includes(choice); return <button key={choice} disabled={complete || tagged} onClick={() => chooseEvidence(choice)} className={`min-h-16 rounded border px-3 text-xl font-black transition ${tagged ? 'border-leaf/70 bg-leaf text-ink' : 'border-white/10 bg-white text-ink hover:-translate-y-0.5'}`}>{tagged ? 'Tagged' : choice}</button>; })}</div>
          </div>
        </div>
      </Panel>
      <aside className="space-y-5">
        <Panel className="rounded-lg p-5"><p className="text-sm font-bold text-aqua">Statistics</p><h3 className="mt-1 text-lg font-black">Mission Console</h3><p className="mt-3 text-sm leading-6 text-slate-300">Use three quick lab games: balance numbers, sort numbers, and find the repeated number.</p><div className="mt-4 grid grid-cols-3 gap-2 text-center"><div className="rounded border border-white/10 bg-white/5 p-3"><div className="text-xl font-black text-aqua">{Math.min(stageIndex + 1, 3)}/3</div><div className="text-xs text-slate-400">Station</div></div><div className="rounded border border-white/10 bg-white/5 p-3"><div className="text-xl font-black text-ember">{energy}</div><div className="text-xs text-slate-400">Energy</div></div><div className="rounded border border-white/10 bg-white/5 p-3"><div className="text-xl font-black text-yellow-300">{progress?.stars ?? 0}</div><div className="text-xs text-slate-400">Stars</div></div></div></Panel>
        <Panel className="rounded-lg p-5"><p className="text-xs font-bold uppercase tracking-wide text-ember">Current Station</p><h3 className="mt-2 text-lg font-black text-white">{complete ? 'World complete' : stage.objective}</h3>{!complete && <HintReveal key={stageIndex} hint={stage.hint} />}<p className="mt-3 rounded border border-white/10 bg-white/5 p-3 text-sm leading-6 text-slate-200">{feedback}</p>{complete && <button className="btn-primary mt-4 w-full" onClick={resetCaseboard}><RefreshCw size={17} />Practice Again</button>}</Panel>
        <Panel className="rounded-lg p-5"><h3 className="text-lg font-black">Game Systems</h3><div className="mt-3 space-y-2 text-sm text-slate-300"><div className="flex gap-2"><BadgeCheck size={16} className="text-leaf" /> Tap a chip to tag the evidence.</div><div className="flex gap-2"><BadgeCheck size={16} className="text-leaf" /> Sorting case requires smallest to biggest.</div><div className="flex gap-2"><BadgeCheck size={16} className="text-leaf" /> A wrong tag costs one energy.</div></div></Panel>
      </aside>
    </motion.section>
  );
}

function DataCaseboardCanvas({ stage, selected, complete }: { stage: DataStage; selected: string[]; complete: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => { const canvas = ref.current; const ctx = canvas?.getContext('2d'); if (!canvas || !ctx) return undefined; let frame = 0; let animation = 0; const resize = () => { const bounds = canvas.getBoundingClientRect(); const ratio = window.devicePixelRatio || 1; canvas.width = Math.max(620, Math.floor(bounds.width * ratio)); canvas.height = Math.floor(300 * ratio); ctx.setTransform(ratio, 0, 0, ratio, 0, 0); }; resize(); window.addEventListener('resize', resize); const draw = () => { drawDataCaseboard(ctx, canvas.clientWidth, 300, stage, selected, complete, frame); frame += 1; animation = window.requestAnimationFrame(draw); }; draw(); return () => { window.cancelAnimationFrame(animation); window.removeEventListener('resize', resize); }; }, [complete, selected, stage]);
  return <canvas ref={ref} className="block h-[300px] w-full" aria-label="Interactive data lab station" />;
}

function drawDataCaseboard(ctx: CanvasRenderingContext2D, width: number, height: number, stage: DataStage, selected: string[], complete: boolean, frame: number) {
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = 'rgba(7,17,31,0.52)';
  ctx.fillRect(10, 10, width - 20, height - 20);
  const spacing = Math.min(112, (width - 150) / stage.values.length);
  const startX = width * 0.5 - ((stage.values.length - 1) * spacing) / 2;
  const chipY = stage.kind === 'mean' ? 150 : 174;

  if (stage.kind === 'mean') {
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(width * 0.22, 208); ctx.lineTo(width * 0.78, 208); ctx.stroke();
    ctx.fillStyle = '#f59e0b'; ctx.beginPath(); ctx.moveTo(width * 0.5, 208); ctx.lineTo(width * 0.45, 258); ctx.lineTo(width * 0.55, 258); ctx.closePath(); ctx.fill();
  } else if (stage.kind === 'median') {
    ctx.strokeStyle = 'rgba(125,211,252,0.72)'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(58, 208); ctx.lineTo(width - 58, 208); ctx.stroke();
    ctx.fillStyle = '#64748b'; [0, 1, 2, 3, 4].forEach((index) => ctx.fillRect(72 + index * ((width - 144) / 4), 198, 8, 20));
  } else {
    const pulse = 62 + Math.sin(frame / 12) * 4; ctx.strokeStyle = 'rgba(56,189,248,0.62)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(width * 0.5, 166, pulse, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.arc(width * 0.5, 166, pulse + 24, 0, Math.PI * 2); ctx.stroke();
  }

  stage.values.forEach((value, index) => {
    const x = startX + index * spacing;
    const y = chipY + Math.sin((frame + index * 12) / 20) * 3;
    ctx.fillStyle = selected.includes(value) ? '#86efac' : '#f8fafc';
    ctx.strokeStyle = selected.includes(value) ? '#bbf7d0' : 'rgba(148,163,184,0.7)';
    ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(x - 35, y - 35, 70, 70, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#0f172a'; ctx.font = '900 25px Inter, system-ui'; ctx.textAlign = 'center'; ctx.fillText(value, x, y + 9);
  });
  ctx.fillStyle = '#f8fafc'; ctx.font = '900 18px Inter, system-ui'; ctx.textAlign = 'left'; ctx.fillText(complete ? 'All stations solved' : stage.title, 32, 42);
  ctx.font = '800 13px Inter, system-ui'; ctx.fillStyle = '#7dd3fc'; ctx.fillText(stage.kind === 'mean' ? 'Number balance station' : stage.kind === 'median' ? 'Number sorting rail' : 'Repeat number scanner', 32, 66);
  ctx.textAlign = 'center'; ctx.fillStyle = selected.length === stage.correct.length ? '#86efac' : 'rgba(248,250,252,0.78)'; ctx.fillText(selected.length === stage.correct.length ? 'Station task complete' : 'Tap number chips below', width * 0.5, height - 18);
}

function StandardPlayScreen({ world, setScreen }: { world: WorldDefinition; setScreen: (screen: Screen) => void }) {
  const [problemIndex, setProblemIndex] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [solvedIds, setSolvedIds] = useState<string[]>([]);
  const [startedAt, setStartedAt] = useState(performance.now());
  const problem = world.problems[problemIndex];
  const completeProblem = usePlayerStore((state) => state.completeProblem);
  const progress = usePlayerStore((state) => state.progress[world.id]);
  const isWorldComplete = solvedIds.length >= world.problems.length;

  useEffect(() => {
    setProblemIndex(0);
    setSolvedIds([]);
    setFeedback('');
    setStartedAt(performance.now());
  }, [world.id]);

  const submit = (answer: string) => {
    if (isWorldComplete) {
      return;
    }
    const correct = isCorrectAnswer(problem, answer);
    completeProblem(
      {
        at: Date.now(),
        worldId: world.id,
        problemId: problem.id,
        correct,
        latencyMs: Math.round(performance.now() - startedAt),
        answer
      },
      reward
    );
    setStartedAt(performance.now());
    if (correct) {
      const nextSolved = Array.from(new Set([...solvedIds, problem.id]));
      setSolvedIds(nextSolved);
      if (nextSolved.length >= world.problems.length) {
        setFeedback(`World complete. You opened all ${world.problems.length} gates.`);
      } else {
        setFeedback(`Correct. ${problem.explanation}`);
        window.setTimeout(() => {
          setFeedback('');
          setProblemIndex((value) => Math.min(value + 1, world.problems.length - 1));
        }, 950);
      }
    } else {
      setFeedback('Not yet. Try another answer.');
    }
  };

  return (
    <motion.section key={`play-${world.id}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid gap-5 xl:grid-cols-[1fr_360px]">
      <Panel className="overflow-hidden rounded-lg">
        <div className="border-b border-white/10 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold uppercase tracking-wide text-aqua">World {world.id}</p>
              <h2 className="text-2xl font-black text-white">{world.title}</h2>
            </div>
            <button className="btn-secondary compact" onClick={() => setScreen('map')}>
              <Map size={17} />
              Map
            </button>
          </div>
        </div>
        <GameCanvas world={world} problem={problem} feedback={feedback} solvedCount={solvedIds.length} />
      </Panel>
      <aside className="space-y-5">
        <Panel className="rounded-lg p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-bold text-aqua">{world.chapter}</p>
              <h3 className="mt-1 text-lg font-black">Mission Console</h3>
            </div>
            <Volume2 className="text-slate-400" />
          </div>
          <p className="mt-3 text-sm leading-6 text-slate-300">{world.mission}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {world.conceptTags.map((tag) => (
              <span key={tag} className="rounded border border-white/10 bg-white/5 px-2 py-1 text-xs text-slate-300">
                {tag}
              </span>
            ))}
          </div>
        </Panel>
        <AnswerConsole
          key={problem.id}
          problem={problem}
          onSubmit={submit}
          feedback={feedback}
          index={problemIndex}
          total={world.problems.length}
          isComplete={isWorldComplete}
          onRestart={() => {
            setProblemIndex(0);
            setSolvedIds([]);
            setFeedback('');
            setStartedAt(performance.now());
          }}
        />
        <Panel className="rounded-lg p-5">
          <h3 className="text-lg font-black">Engine Modules</h3>
          <div className="mt-3 space-y-2">
            {world.activities.map((activity) => (
              <div key={activity} className="flex items-center gap-2 text-sm text-slate-300">
                <BadgeCheck size={16} className="text-leaf" />
                {activity}
              </div>
            ))}
          </div>
          <div className="mt-4 border-t border-white/10 pt-4 text-sm text-slate-300">
            Best score: <span className="font-black text-white">{progress?.bestScore ?? 0}</span> | Stars: <span className="font-black text-white">{progress?.stars ?? 0}</span>
          </div>
        </Panel>
      </aside>
    </motion.section>
  );
}

function AnswerConsole({
  problem,
  onSubmit,
  feedback,
  index,
  total,
  isComplete,
  onRestart
}: {
  problem: MathProblem;
  onSubmit: (answer: string) => void;
  feedback: string;
  index: number;
  total: number;
  isComplete: boolean;
  onRestart: () => void;
}) {
  const [answer, setAnswer] = useState('');
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (answer.trim() && !isComplete) {
      onSubmit(answer);
      setAnswer('');
    }
  };
  return (
    <Panel className="rounded-lg p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-bold uppercase tracking-wide text-ember">Live Encounter</p>
        <span className="rounded border border-white/10 bg-white/5 px-2 py-1 text-xs font-black text-aqua">
          Question {Math.min(index + 1, total)} of {total}
        </span>
      </div>
      <h3 className="mt-2 text-lg font-black text-white">{isComplete ? 'World complete. Great work.' : problem.prompt}</h3>
      {!isComplete && <HintReveal key={problem.id} hint={problem.hint} />}
      {isComplete ? (
        <button className="btn-primary mt-4 w-full" type="button" onClick={onRestart}>
          <RefreshCw size={17} />
          Practice Again
        </button>
      ) : (
        <form onSubmit={submit} className="mt-4 flex gap-2">
          <input
            value={answer}
            onChange={(event) => setAnswer(event.target.value)}
            className="min-w-0 flex-1 rounded border border-white/10 bg-slate-950 px-3 py-2 text-white outline-none ring-aqua/40 focus:ring-2"
            placeholder="Enter answer"
          />
          <button className="btn-primary compact" type="submit">
            <Target size={17} />
            Fire
          </button>
        </form>
      )}
      {feedback && <p className="mt-4 rounded border border-white/10 bg-white/5 p-3 text-sm leading-6 text-slate-200">{feedback}</p>}
    </Panel>
  );
}

function drawWorldOneMaze(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  world: WorldDefinition,
  problem: MathProblem,
  player: { x: number; y: number },
  stageIndex: number,
  energy: number,
  feedback: string,
  frame: number,
  complete: boolean,
  selectedGate: { value: string; correct: boolean } | null
) {
  drawBackground(ctx, width, height, world, frame);
  const cols = 10;
  const rows = 6;
  const cell = Math.min(74, Math.floor((width - 120) / cols), Math.floor((height - 190) / rows));
  const gridWidth = cols * cell;
  const startX = (width - gridWidth) / 2;
  const startY = 148;
  const gates = worldOneGates[Math.min(stageIndex, worldOneGates.length - 1)] ?? [];

  ctx.fillStyle = 'rgba(7,17,31,0.42)';
  ctx.fillRect(28, 28, width - 56, height - 56);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '900 26px Inter, system-ui';
  ctx.fillText('Number Gate Maze', 54, 68);
  ctx.font = '800 15px Inter, system-ui';
  ctx.fillStyle = '#22d3ee';
  ctx.fillText(complete ? 'All gates cleared' : `Stage ${stageIndex + 1} of 3: ${problem.kind.toUpperCase()}`, 54, 94);
  if (!complete) {
    ctx.font = '800 17px Inter, system-ui';
    ctx.fillStyle = '#f8fafc';
    wrapText(ctx, problem.prompt, 54, 120, width - 108, 21);
  }

  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      const px = startX + x * cell;
      const py = startY + y * cell;
      const wall = worldOneWalls.has(`${x},${y}`);
      ctx.fillStyle = wall ? 'rgba(15,23,42,0.92)' : (x + y) % 2 ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.08)';
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(px + 4, py + 4, cell - 8, cell - 8, 8);
      ctx.fill();
      ctx.stroke();
      if (wall) {
        ctx.fillStyle = 'rgba(34,211,238,0.18)';
        ctx.fillRect(px + cell * 0.24, py + cell * 0.24, cell * 0.52, cell * 0.52);
      }
    }
  }

  gates.forEach((gate) => {
    const px = startX + gate.x * cell;
    const py = startY + gate.y * cell;
    const result = selectedGate?.value === gate.value ? selectedGate : null;
    ctx.fillStyle = result ? (result.correct ? 'rgba(34,197,94,0.76)' : 'rgba(248,113,113,0.76)') : 'rgba(248,250,252,0.22)';
    ctx.strokeStyle = result ? (result.correct ? '#86efac' : '#fca5a5') : 'rgba(248,250,252,0.55)';
    ctx.lineWidth = result ? 4 : 2;
    ctx.beginPath();
    ctx.roundRect(px + 10, py + 10, cell - 20, cell - 20, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = result ? '#07111f' : '#f8fafc';
    ctx.font = '900 22px Inter, system-ui';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(gate.value, px + cell / 2, py + cell / 2);
  });

  const playerX = startX + player.x * cell + cell / 2;
  const playerY = startY + player.y * cell + cell / 2 + Math.sin(frame / 10) * 3;
  ctx.fillStyle = '#22d3ee';
  ctx.beginPath();
  ctx.arc(playerX, playerY, cell * 0.28, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#07111f';
  ctx.beginPath();
  ctx.arc(playerX + cell * 0.09, playerY - cell * 0.08, cell * 0.045, 0, Math.PI * 2);
  ctx.fill();

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = 'rgba(7,17,31,0.84)';
  ctx.fillRect(54, height - 86, width - 108, 54);
  ctx.fillStyle = '#f8fafc';
  ctx.font = '800 15px Inter, system-ui';
  wrapText(ctx, complete ? 'World complete. You cleared HCF, LCM, and HCF gates.' : feedback, 74, height - 55, width - 148, 21);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '900 15px Inter, system-ui';
  ctx.fillText(`Energy: ${'♥'.repeat(energy)}${'♡'.repeat(Math.max(0, 3 - energy))}`, width - 170, 68);
}

function GameCanvas({
  world,
  problem,
  feedback,
  solvedCount
}: {
  world: WorldDefinition;
  problem: MathProblem;
  feedback: string;
  solvedCount: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) {
      return undefined;
    }
    const context = canvas.getContext('2d');
    if (!context) {
      return undefined;
    }
    let frame = 0;
    let animation = 0;
    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      const ratio = window.devicePixelRatio || 1;
      canvas.width = Math.max(640, Math.floor(bounds.width * ratio));
      canvas.height = Math.floor(500 * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const draw = () => {
      const width = canvas.clientWidth;
      const height = 500;
      context.clearRect(0, 0, width, height);
      drawBackground(context, width, height, world, frame);
      drawGameByType(context, width, height, world.gameType, world, problem, frame, solvedCount);
      context.fillStyle = 'rgba(7,17,31,0.72)';
      context.fillRect(18, height - 82, width - 36, 56);
      context.fillStyle = '#f8fafc';
      context.font = '700 15px Inter, system-ui';
      wrapText(context, feedback || problem.prompt, 34, height - 54, width - 68, 22);
      frame += 1;
      animation = window.requestAnimationFrame(draw);
    };
    draw();
    return () => {
      window.cancelAnimationFrame(animation);
      window.removeEventListener('resize', resize);
    };
  }, [world, problem, feedback, solvedCount]);

  return <canvas ref={ref} className="block h-[500px] w-full cursor-crosshair" aria-label={`${world.title} game canvas`} />;
}

function drawBackground(ctx: CanvasRenderingContext2D, width: number, height: number, world: WorldDefinition, frame: number) {
  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, world.palette.primary);
  gradient.addColorStop(0.55, '#07111f');
  gradient.addColorStop(1, world.palette.secondary);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
  ctx.globalAlpha = 0.22;
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 48; i += 1) {
    const x = (i * 97 + frame * (0.3 + (i % 5) * 0.07)) % width;
    const y = (i * 53) % height;
    ctx.beginPath();
    ctx.arc(x, y, 1 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawGameByType(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  type: MiniGameType,
  world: WorldDefinition,
  problem: MathProblem,
  frame: number,
  solvedCount = 0
) {
  const centerX = width / 2;
  const centerY = height / 2 - 20;
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(255,255,255,0.74)';
  ctx.fillStyle = 'rgba(255,255,255,0.12)';

  if (world.id === 1) {
    drawNumberUniverse(ctx, width, height, world, problem, frame, solvedCount);
    return;
  }

  if (type === 'grid' || type === 'runner') {
    const tile = 52;
    for (let y = 0; y < 5; y += 1) {
      for (let x = 0; x < 9; x += 1) {
        const px = centerX - 235 + x * tile;
        const py = centerY - 130 + y * tile + (type === 'runner' ? Math.sin((frame + x * 14) / 20) * 6 : 0);
        ctx.fillStyle = (x + y) % 2 ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.07)';
        ctx.fillRect(px, py, tile - 6, tile - 6);
      }
    }
    ctx.fillStyle = world.palette.accent;
    ctx.fillRect(centerX - 220 + ((frame / 16) % 7) * tile, centerY - 118, 32, 32);
  }

  if (type === 'venn') {
    ctx.globalAlpha = 0.62;
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(centerX - 70, centerY, 115, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.arc(centerX + 70, centerY, 115, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    label(ctx, 'A', centerX - 135, centerY - 120);
    label(ctx, 'B', centerX + 120, centerY - 120);
  }

  if (type === 'factory' || type === 'blueprint') {
    for (let i = 0; i < 7; i += 1) {
      const x = centerX - 240 + i * 80;
      ctx.fillStyle = i % 2 ? world.palette.accent : 'rgba(255,255,255,0.18)';
      ctx.fillRect(x, centerY - 24, 58, 48);
      ctx.strokeRect(x, centerY - 24, 58, 48);
    }
    ctx.beginPath();
    ctx.moveTo(centerX - 270, centerY + 55);
    ctx.lineTo(centerX + 270, centerY + 55);
    ctx.stroke();
  }

  if (type === 'graph' || type === 'coordinates' || type === 'statistics') {
    drawAxes(ctx, centerX, centerY, 420, 260);
    ctx.strokeStyle = world.palette.accent;
    ctx.beginPath();
    for (let i = -180; i <= 180; i += 12) {
      const x = centerX + i;
      const y = centerY - Math.sin((i + frame) / 42) * 60 - i * 0.28;
      if (i === -180) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  if (type === 'projectile' || type === 'trig' || type === 'survey') {
    ctx.strokeStyle = world.palette.accent;
    ctx.beginPath();
    ctx.moveTo(centerX - 230, centerY + 110);
    for (let t = 0; t <= 1; t += 0.03) {
      const x = centerX - 230 + t * 460;
      const y = centerY + 110 - Math.sin(t * Math.PI) * 210;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(centerX - 255, centerY + 92, 46, 20);
    ctx.beginPath();
    ctx.moveTo(centerX - 232, centerY + 92);
    ctx.lineTo(centerX - 145, centerY + 34);
    ctx.stroke();
  }

  if (type === 'triangles') {
    triangle(ctx, centerX - 145, centerY + 105, 180, 160, world.palette.accent);
    triangle(ctx, centerX + 70, centerY + 105, 120, 106, '#38bdf8');
  }

  if (type === 'circle') {
    ctx.beginPath();
    ctx.arc(centerX, centerY, 120, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(centerX + 120, centerY);
    ctx.moveTo(centerX + 120, centerY - 170);
    ctx.lineTo(centerX + 120, centerY + 170);
    ctx.strokeStyle = world.palette.accent;
    ctx.stroke();
  }

  if (type === 'probability') {
    for (let i = 0; i < 6; i += 1) {
      const angle = (Math.PI * 2 * i) / 6 + frame / 80;
      const x = centerX + Math.cos(angle) * 135;
      const y = centerY + Math.sin(angle) * 135;
      ctx.fillStyle = i % 2 ? world.palette.accent : '#38bdf8';
      ctx.fillRect(x - 28, y - 28, 56, 56);
      label(ctx, String(i + 1), x - 7, y + 7);
    }
  }

  label(ctx, problem.kind.toUpperCase(), 28, 38);
}

function drawNumberUniverse(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  world: WorldDefinition,
  problem: MathProblem,
  frame: number,
  solvedCount: number
) {
  const centerX = width / 2;
  const pathY = height / 2 + 34;
  const gateGap = Math.min(230, width / 4.6);
  const startX = centerX - gateGap;
  const gates = [
    { label: 'Gate 1', topic: 'HCF', answer: '6' },
    { label: 'Gate 2', topic: 'LCM', answer: '12' },
    { label: 'Gate 3', topic: 'HCF', answer: '5' }
  ];

  ctx.fillStyle = 'rgba(7,17,31,0.28)';
  ctx.fillRect(42, 48, width - 84, height - 150);

  ctx.strokeStyle = 'rgba(255,255,255,0.32)';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(startX - 100, pathY);
  gates.forEach((_, index) => {
    const x = startX + index * gateGap;
    ctx.lineTo(x, pathY + Math.sin((frame + index * 30) / 35) * 8);
  });
  ctx.lineTo(startX + gateGap * 2 + 100, pathY);
  ctx.stroke();

  gates.forEach((gate, index) => {
    const x = startX + index * gateGap;
    const done = index < solvedCount;
    const active = index === Math.min(solvedCount, gates.length - 1);
    ctx.fillStyle = done ? '#22c55e' : active ? world.palette.accent : 'rgba(255,255,255,0.16)';
    ctx.strokeStyle = active ? '#f8fafc' : 'rgba(255,255,255,0.34)';
    ctx.lineWidth = active ? 4 : 2;
    ctx.beginPath();
    ctx.roundRect(x - 58, pathY - 90, 116, 150, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = done || active ? '#07111f' : '#f8fafc';
    ctx.font = '900 18px Inter, system-ui';
    ctx.textAlign = 'center';
    ctx.fillText(gate.topic, x, pathY - 42);
    ctx.font = '800 13px Inter, system-ui';
    ctx.fillText(gate.label, x, pathY - 16);
    ctx.font = '800 12px Inter, system-ui';
    ctx.fillText(`Answer: ${done ? gate.answer : '?'}`, x, pathY + 18);
  });

  const explorerX = startX + Math.min(solvedCount, gates.length - 1) * gateGap - 96 + Math.sin(frame / 12) * 5;
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.arc(explorerX, pathY + 2, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.arc(explorerX + 7, pathY - 5, 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.textAlign = 'left';
  label(ctx, problem.kind.toUpperCase(), 28, 38);
  ctx.fillStyle = '#f8fafc';
  ctx.font = '900 24px Inter, system-ui';
  ctx.fillText(`${solvedCount}/3 Gates Open`, 70, 88);
  ctx.font = '700 15px Inter, system-ui';
  ctx.fillStyle = 'rgba(248,250,252,0.82)';
  ctx.fillText('Answer one simple question to open each gate.', 70, 116);
}

function drawAxes(ctx: CanvasRenderingContext2D, cx: number, cy: number, width: number, height: number) {
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 1;
  for (let x = cx - width / 2; x <= cx + width / 2; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, cy - height / 2);
    ctx.lineTo(x, cy + height / 2);
    ctx.stroke();
  }
  for (let y = cy - height / 2; y <= cy + height / 2; y += 40) {
    ctx.beginPath();
    ctx.moveTo(cx - width / 2, y);
    ctx.lineTo(cx + width / 2, y);
    ctx.stroke();
  }
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - width / 2, cy);
  ctx.lineTo(cx + width / 2, cy);
  ctx.moveTo(cx, cy - height / 2);
  ctx.lineTo(cx, cy + height / 2);
  ctx.stroke();
}

function triangle(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, color: string) {
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.32;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + width, y);
  ctx.lineTo(x + width * 0.62, y - height);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = color;
  ctx.stroke();
}

function label(ctx: CanvasRenderingContext2D, text: string, x: number, y: number) {
  ctx.fillStyle = '#f8fafc';
  ctx.font = '800 18px Inter, system-ui';
  ctx.fillText(text, x, y);
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, lineHeight: number) {
  const words = text.split(' ');
  let line = '';
  let row = 0;
  for (const word of words) {
    const testLine = `${line}${word} `;
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, y + row * lineHeight);
      line = `${word} `;
      row += 1;
      if (row > 1) break;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line, x, y + row * lineHeight);
}

function ProfileScreen() {
  const player = usePlayerStore();
  const [name, setName] = useState(player.displayName);
  const skins = ['Aurora', 'Solar', 'Monsoon', 'Granite'];
  const outfits = ['Navigator Jacket', 'Equation Armor', 'Survey Vest', 'Detective Coat'];
  const companions = Array.from(new Set([...player.inventory.companions, 'Number Sprite', 'Graph Drone', 'Data Lens']));

  return (
    <motion.section key="profile" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid gap-5 lg:grid-cols-[360px_1fr]">
      <Panel className="rounded-lg p-5">
        <div className="mx-auto grid h-40 w-40 place-items-center rounded-lg border border-white/10 bg-white/10 text-center">
          <UserRound size={58} className="mx-auto text-aqua" />
          <span className="px-4 text-sm font-black">{player.avatar.skin}</span>
        </div>
        <input value={name} onChange={(event) => setName(event.target.value)} className="mt-5 w-full rounded border border-white/10 bg-slate-950 px-3 py-2 text-white outline-none focus:ring-2 focus:ring-aqua/40" />
        <button onClick={() => player.setDisplayName(name)} className="btn-primary mt-3 w-full">
          <BadgeCheck size={18} />
          Save Profile
        </button>
      </Panel>
      <div className="grid gap-5">
        <Panel className="rounded-lg p-5">
          <h2 className="text-2xl font-black">Avatar System</h2>
          <AvatarPicker title="Skin" values={skins} active={player.avatar.skin} onPick={(skin) => player.setAvatar({ ...player.avatar, skin })} />
          <AvatarPicker title="Outfit" values={outfits} active={player.avatar.outfit} onPick={(outfit) => player.setAvatar({ ...player.avatar, outfit })} />
          <AvatarPicker title="Companion" values={companions} active={player.avatar.companion} onPick={(companion) => player.setAvatar({ ...player.avatar, companion })} />
        </Panel>
        <Panel className="rounded-lg p-5">
          <h2 className="text-2xl font-black">Mastery Index</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {worlds.map((world) => {
              const mastery = player.mastery[`world-${world.id}`];
              return (
                <div key={world.id} className="rounded border border-white/10 bg-white/5 p-3">
                  <div className="flex justify-between gap-3 text-sm font-bold">
                    <span>{world.chapter}</span>
                    <span className="text-aqua">{conceptMasteryPercent(mastery)}%</span>
                  </div>
                  <div className="mt-2 h-2 rounded bg-slate-800">
                    <div className="h-full rounded bg-leaf" style={{ width: `${conceptMasteryPercent(mastery)}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </Panel>
      </div>
    </motion.section>
  );
}

function AvatarPicker({ title, values, active, onPick }: { title: string; values: string[]; active: string; onPick: (value: string) => void }) {
  return (
    <div className="mt-5">
      <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-slate-400">{title}</h3>
      <div className="flex flex-wrap gap-2">
        {values.map((value) => (
          <button key={value} onClick={() => onPick(value)} className={`rounded border px-3 py-2 text-sm font-bold ${active === value ? 'border-aqua bg-aqua text-ink' : 'border-white/10 bg-white/5 text-slate-200'}`}>
            {value}
          </button>
        ))}
      </div>
    </div>
  );
}

function ChallengesScreen({ setScreen, setActiveWorldId }: { setScreen: (screen: Screen) => void; setActiveWorldId: (id: number) => void }) {
  const challenges = usePlayerStore((state) => state.challenges);
  return (
    <motion.section key="challenges" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-5">
      <h2 className="text-3xl font-black">Daily and Weekly Challenges</h2>
      <div className="grid gap-4 md:grid-cols-2">
        {challenges.map((challenge) => (
          <Panel key={challenge.id} className="rounded-lg p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-bold uppercase tracking-wide text-aqua">{challenge.type}</p>
                <h3 className="mt-2 text-xl font-black">{challenge.label}</h3>
                <p className="mt-2 text-slate-300">World {challenge.worldId}: {worldById(challenge.worldId).title}</p>
              </div>
              <Target className="text-ember" />
            </div>
            <div className="mt-5 h-3 rounded bg-slate-800">
              <div className="h-full rounded bg-aqua" style={{ width: `${(challenge.progress / challenge.target) * 100}%` }} />
            </div>
            <div className="mt-4 flex items-center justify-between text-sm">
              <span>{challenge.progress}/{challenge.target} complete</span>
              <span>{challenge.reward.coins} coins | {challenge.reward.xp} XP</span>
            </div>
            <button
              className="btn-primary mt-5"
              onClick={() => {
                setActiveWorldId(challenge.worldId);
                setScreen('play');
              }}
            >
              <Play size={18} />
              Launch Challenge
            </button>
          </Panel>
        ))}
      </div>
    </motion.section>
  );
}

function LeaderboardScreen() {
  const player = usePlayerStore();
  const rows = useMemo(
    () =>
      [
        { name: player.displayName, xp: player.xp, stars: player.stars, badge: player.inventory.badges.at(-1) ?? 'Explorer' },
        { name: 'Aarav K', xp: 3840, stars: 34, badge: 'Coordinate Captain' },
        { name: 'Sana R', xp: 3410, stars: 31, badge: 'Data Detective' },
        { name: 'Dev P', xp: 2990, stars: 28, badge: 'Quadratic Solver' },
        { name: 'Meera S', xp: 2480, stars: 24, badge: 'Set Strategist' }
      ].sort((a, b) => b.xp - a.xp),
    [player.displayName, player.inventory.badges, player.stars, player.xp]
  );
  return (
    <motion.section key="leaderboard" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <Panel className="rounded-lg p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-aqua">Global Ranks</p>
            <h2 className="mt-2 text-3xl font-black">Leaderboard</h2>
          </div>
          <Medal className="text-yellow-300" size={34} />
        </div>
        <div className="mt-6 overflow-hidden rounded border border-white/10">
          {rows.map((row, index) => (
            <div key={row.name} className={`grid grid-cols-[56px_1fr_90px_90px] items-center gap-3 border-b border-white/10 p-4 last:border-b-0 ${row.name === player.displayName ? 'bg-aqua/12' : 'bg-white/4'}`}>
              <div className="text-xl font-black text-aqua">#{index + 1}</div>
              <div>
                <div className="font-black text-white">{row.name}</div>
                <div className="text-sm text-slate-400">{row.badge}</div>
              </div>
              <div className="text-right font-bold">{row.xp}</div>
              <div className="flex justify-end gap-1 font-bold text-yellow-300"><Star size={16} /> {row.stars}</div>
            </div>
          ))}
        </div>
      </Panel>
    </motion.section>
  );
}

export default App;
