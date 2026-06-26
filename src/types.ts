export type Screen = 'splash' | 'home' | 'map' | 'play' | 'profile' | 'challenges' | 'leaderboard';

export type RewardBundle = {
  coins: number;
  xp: number;
  gems: number;
  stars: number;
};

export type PlayerAvatar = {
  skin: string;
  outfit: string;
  companion: string;
};

export type WorldGenre =
  | 'Adventure RPG'
  | 'Logic Puzzle Adventure'
  | 'Factory Builder'
  | 'Strategy City Builder'
  | 'Escape Room Puzzle'
  | 'Endless Runner'
  | 'Space Exploration Adventure'
  | 'Kingdom Builder'
  | 'Space Puzzle Adventure'
  | 'Engineering Simulator'
  | 'Physics Puzzle Shooter'
  | 'Mission Adventure'
  | 'Strategy Adventure'
  | 'Mystery Investigation';

export type MiniGameType =
  | 'grid'
  | 'venn'
  | 'factory'
  | 'graph'
  | 'projectile'
  | 'runner'
  | 'coordinates'
  | 'triangles'
  | 'circle'
  | 'blueprint'
  | 'trig'
  | 'survey'
  | 'probability'
  | 'statistics';

export type WorldDefinition = {
  id: number;
  title: string;
  chapter: string;
  genre: WorldGenre;
  conceptTags: string[];
  palette: {
    primary: string;
    secondary: string;
    accent: string;
  };
  gameType: MiniGameType;
  mission: string;
  activities: string[];
  problems: MathProblem[];
};

export type ProblemKind =
  | 'hcf'
  | 'lcm'
  | 'set'
  | 'polynomial'
  | 'linear'
  | 'quadratic'
  | 'ap'
  | 'coordinate'
  | 'triangle'
  | 'circle'
  | 'mensuration'
  | 'trig'
  | 'height'
  | 'probability'
  | 'statistics';

export type MathProblem = {
  id: string;
  kind: ProblemKind;
  prompt: string;
  hint: string;
  answer: string;
  explanation: string;
  params: Record<string, number | string | number[]>;
};

export type Challenge = {
  id: string;
  label: string;
  type: 'daily' | 'weekly';
  worldId: number;
  target: number;
  reward: RewardBundle;
  progress: number;
};

export type TelemetryEvent = {
  at: number;
  worldId: number;
  problemId: string;
  correct: boolean;
  latencyMs: number;
  answer: string;
};

export type MasteryIndex = Record<string, { attempts: number; correct: number; averageLatencyMs: number }>;

export type WorldProgress = {
  unlocked: boolean;
  stars: number;
  bestScore: number;
  completedProblems: string[];
};

export type PlayerState = {
  uid: string;
  displayName: string;
  isGuest: boolean;
  avatar: PlayerAvatar;
  coins: number;
  xp: number;
  gems: number;
  stars: number;
  streak: number;
  lastPlayedISO: string;
  inventory: {
    companions: string[];
    outfits: string[];
    badges: string[];
  };
  progress: Record<number, WorldProgress>;
  telemetry: TelemetryEvent[];
  mastery: MasteryIndex;
};
