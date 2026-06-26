import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { worlds } from '../data/worlds';
import { buildMastery } from '../lib/mathEngine';
import type { Challenge, PlayerAvatar, PlayerState, RewardBundle, TelemetryEvent, WorldProgress } from '../types';

const todayISO = () => new Date().toISOString().slice(0, 10);

const initialProgress = (): Record<number, WorldProgress> =>
  worlds.reduce<Record<number, WorldProgress>>((acc, world) => {
    acc[world.id] = {
      unlocked: world.id === 1,
      stars: 0,
      bestScore: 0,
      completedProblems: []
    };
    return acc;
  }, {});

const initialAvatar: PlayerAvatar = {
  skin: 'Aurora',
  outfit: 'Navigator Jacket',
  companion: 'Number Sprite'
};

const defaultPlayer = (): PlayerState => ({
  uid: `guest-${crypto.randomUUID()}`,
  displayName: 'Pehchaan Explorer',
  isGuest: true,
  avatar: initialAvatar,
  coins: 120,
  xp: 0,
  gems: 4,
  stars: 0,
  streak: 1,
  lastPlayedISO: todayISO(),
  inventory: {
    companions: ['Number Sprite'],
    outfits: ['Navigator Jacket'],
    badges: ['First Login']
  },
  progress: initialProgress(),
  telemetry: [],
  mastery: {}
});

type PlayerStore = PlayerState & {
  challenges: Challenge[];
  continueAsLocalGuest: () => void;
  setDisplayName: (displayName: string) => void;
  setAvatar: (avatar: PlayerAvatar) => void;
  completeProblem: (event: TelemetryEvent, reward: RewardBundle) => void;
  unlockWorld: (worldId: number) => void;
  generateChallenges: () => void;
};

const toPlayerState = (state: PlayerStore): PlayerState => ({
  uid: state.uid,
  displayName: state.displayName,
  isGuest: state.isGuest,
  avatar: state.avatar,
  coins: state.coins,
  xp: state.xp,
  gems: state.gems,
  stars: state.stars,
  streak: state.streak,
  lastPlayedISO: state.lastPlayedISO,
  inventory: state.inventory,
  progress: state.progress,
  telemetry: state.telemetry,
  mastery: state.mastery
});

const createChallenges = (state: PlayerState): Challenge[] => {
  const seed = new Date().getDate();
  const dailyWorld = ((seed - 1) % worlds.length) + 1;
  const weeklyWorld = ((Math.ceil(seed / 7) * 3) % worlds.length) + 1;
  const dailyProgress = state.progress[dailyWorld]?.completedProblems.length ?? 0;
  const weeklyProgress = Object.values(state.progress).filter((entry) => entry.stars >= 2).length;
  return [
    {
      id: `daily-${todayISO()}`,
      label: `Clear ${worlds[dailyWorld - 1].chapter} encounters`,
      type: 'daily',
      worldId: dailyWorld,
      target: 2,
      progress: Math.min(2, dailyProgress),
      reward: { coins: 80, xp: 120, gems: 1, stars: 0 }
    },
    {
      id: `weekly-${new Date().getFullYear()}-${Math.ceil(seed / 7)}`,
      label: 'Earn two stars in five worlds',
      type: 'weekly',
      worldId: weeklyWorld,
      target: 5,
      progress: Math.min(5, weeklyProgress),
      reward: { coins: 250, xp: 500, gems: 4, stars: 1 }
    }
  ];
};

export const usePlayerStore = create<PlayerStore>()(
  persist(
    (set) => ({
      ...defaultPlayer(),
      challenges: [],
      continueAsLocalGuest: () => {
        set((state) => ({ ...state, isGuest: true, challenges: createChallenges(state) }));
      },
      setDisplayName: (displayName) => set({ displayName }),
      setAvatar: (avatar) => set({ avatar }),
      completeProblem: (event, reward) => {
        set((state) => {
          const progress = { ...state.progress };
          const current = progress[event.worldId] ?? { unlocked: true, stars: 0, bestScore: 0, completedProblems: [] };
          const completedProblems = current.completedProblems.includes(event.problemId)
            ? current.completedProblems
            : [...current.completedProblems, event.problemId];
          const correctScore = event.correct ? 100 : 20;
          const stars = Math.min(3, Math.max(current.stars, Math.ceil(completedProblems.length / 1.2)));
          progress[event.worldId] = {
            ...current,
            unlocked: true,
            stars,
            bestScore: Math.max(current.bestScore, correctScore),
            completedProblems
          };
          if (event.correct && event.worldId < worlds.length) {
            progress[event.worldId + 1] = { ...progress[event.worldId + 1], unlocked: true };
          }
          const telemetry = [...state.telemetry.slice(-199), event];
          const next: PlayerState = {
            ...state,
            coins: state.coins + (event.correct ? reward.coins : 10),
            xp: state.xp + (event.correct ? reward.xp : 25),
            gems: state.gems + (event.correct ? reward.gems : 0),
            stars: Object.values(progress).reduce((sum, item) => sum + item.stars, 0),
            streak: state.lastPlayedISO === todayISO() ? state.streak : state.streak + 1,
            lastPlayedISO: todayISO(),
            progress,
            telemetry,
            mastery: buildMastery(telemetry),
            inventory: {
              companions: event.correct ? Array.from(new Set([...state.inventory.companions, worlds[event.worldId - 1].title.split(' ')[0] + ' Guide'])) : state.inventory.companions,
              outfits: state.inventory.outfits,
              badges: event.correct ? Array.from(new Set([...state.inventory.badges, `${worlds[event.worldId - 1].chapter} Badge`])) : state.inventory.badges
            }
          };
          return { ...next, challenges: createChallenges(next) };
        });
      },
      unlockWorld: (worldId) =>
        set((state) => ({
          progress: {
            ...state.progress,
            [worldId]: { ...state.progress[worldId], unlocked: true }
          }
        })),
      generateChallenges: () => set((state) => ({ challenges: createChallenges(state) }))
    }),
    {
      name: 'pehchaan-player-v1',
      partialize: (state) => toPlayerState(state)
    }
  )
);
