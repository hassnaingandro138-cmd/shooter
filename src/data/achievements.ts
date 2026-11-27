import { AchievementDefinition, PlayerProgress } from '../types/game';

export const ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: 'first_pop',
    title: 'First Pop',
    description: 'Pop your very first bubble cluster.',
    rewardCoins: 50,
    badgeColor: 'from-pink-400 to-rose-500',
    icon: 'pop',
    getProgress: (p) => ({ current: Math.min(1, p.totalPopped), target: 1 }),
  },
  {
    id: 'bubble_master',
    title: 'Bubble Master',
    description: 'Pop 250 total bubbles across any levels.',
    rewardCoins: 150,
    badgeColor: 'from-teal-400 to-cyan-500',
    icon: 'master',
    getProgress: (p) => ({ current: Math.min(250, p.totalPopped), target: 250 }),
  },
  {
    id: 'candy_legend',
    title: 'Candy Legend',
    description: 'Pop 1,000 total bubbles in the kingdom.',
    rewardCoins: 400,
    badgeColor: 'from-violet-400 to-indigo-600',
    icon: 'master',
    getProgress: (p) => ({ current: Math.min(1000, p.totalPopped), target: 1000 }),
  },
  {
    id: 'combo_king',
    title: 'Combo King',
    description: 'Land a 4x consecutive pop combo.',
    rewardCoins: 120,
    badgeColor: 'from-amber-400 to-orange-500',
    icon: 'combo',
    getProgress: (p) => ({ current: Math.min(4, p.achievementStats.maxCombo), target: 4 }),
  },
  {
    id: 'cascade_drop',
    title: 'Sky Avalanche',
    description: 'Drop 8 or more disconnected bubbles in a single shot.',
    rewardCoins: 180,
    badgeColor: 'from-cyan-400 to-blue-500',
    icon: 'drop',
    getProgress: (p) => ({ current: Math.min(8, p.achievementStats.maxDropInShot), target: 8 }),
  },
  {
    id: 'score_1000',
    title: '1000 Points',
    description: 'Score 1,000+ points in a single level.',
    rewardCoins: 75,
    badgeColor: 'from-emerald-400 to-teal-500',
    icon: 'score',
    getProgress: (p) => ({
      current: Math.min(1000, p.achievementStats.bestSingleLevelScore),
      target: 1000,
    }),
  },
  {
    id: 'score_5000',
    title: 'Score Superstar',
    description: 'Score 5,000+ points in a single level.',
    rewardCoins: 250,
    badgeColor: 'from-yellow-400 to-amber-600',
    icon: 'score',
    getProgress: (p) => ({
      current: Math.min(5000, p.achievementStats.bestSingleLevelScore),
      target: 5000,
    }),
  },
  {
    id: 'perfect_shot',
    title: 'Perfect Shot',
    description: 'Earn a 3-Star rating on any level.',
    rewardCoins: 100,
    badgeColor: 'from-amber-300 to-yellow-500',
    icon: 'star',
    getProgress: (p) => ({
      current: Math.min(1, p.achievementStats.threeStarLevels),
      target: 1,
    }),
  },
  {
    id: 'rainbow_master',
    title: 'Rainbow Master',
    description: 'Launch 5 Rainbow power-up bubbles.',
    rewardCoins: 140,
    badgeColor: 'from-pink-400 via-amber-300 to-teal-400',
    icon: 'rainbow',
    getProgress: (p) => ({
      current: Math.min(5, p.achievementStats.rainbowsUsed),
      target: 5,
    }),
  },
  {
    id: 'level_explorer',
    title: 'Level Explorer',
    description: 'Unlock Level 10 in Cotton Candy Meadows.',
    rewardCoins: 150,
    badgeColor: 'from-rose-400 to-pink-600',
    icon: 'explorer',
    getProgress: (p) => ({ current: Math.min(10, p.unlockedLevel), target: 10 }),
  },
  {
    id: 'citadel_challenger',
    title: 'Citadel Challenger',
    description: 'Reach Level 25 in Starlight Candy Citadel.',
    rewardCoins: 300,
    badgeColor: 'from-purple-400 to-fuchsia-600',
    icon: 'explorer',
    getProgress: (p) => ({ current: Math.min(25, p.unlockedLevel), target: 25 }),
  },
  {
    id: 'grand_champion',
    title: 'Grand Crown Champion',
    description: 'Complete all 50 levels of Bubble Pop Magic.',
    rewardCoins: 1000,
    badgeColor: 'from-amber-300 via-orange-400 to-rose-500',
    icon: 'crown',
    getProgress: (p) => ({
      current: Math.min(50, p.completedLevels.length),
      target: 50,
    }),
  },
];

export function evaluateNewAchievements(
  progress: PlayerProgress
): { newlyUnlocked: AchievementDefinition[]; totalBonusCoins: number } {
  const already = new Set(progress.unlockedAchievements);
  const newlyUnlocked: AchievementDefinition[] = [];
  let totalBonusCoins = 0;

  for (const ach of ACHIEVEMENTS) {
    if (already.has(ach.id)) continue;
    const { current, target } = ach.getProgress(progress);
    if (current >= target) {
      newlyUnlocked.push(ach);
      totalBonusCoins += ach.rewardCoins;
    }
  }

  return { newlyUnlocked, totalBonusCoins };
}
