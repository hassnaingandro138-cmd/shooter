import { GameSettings, PlayerProgress } from '../types/game';

const STORAGE_KEY = 'bubble_pop_magic_save_v2';
const LEGACY_STORAGE_KEY = 'bubble_pop_magic_save_v1';

export const DEFAULT_SETTINGS: GameSettings = {
  musicEnabled: true,
  sfxEnabled: true,
  musicVolume: 0.42,
  sfxVolume: 0.72,
  aimAssist: 'full',
  colorblindSymbols: false,
  reducedEffects: false,
};

export const DEFAULT_PROGRESS: PlayerProgress = {
  profile: {
    name: 'Candy Star',
    avatar: 'star',
  },
  coins: 250,
  highScore: 0,
  currentLevel: 1,
  unlockedLevel: 1,
  completedLevels: [],
  levelStars: {},
  levelBestScores: {},
  totalPopped: 0,
  powerUpInventory: {
    rainbow: 3,
    bomb: 3,
    fire: 2,
    lightning: 2,
    extraShots: 2,
    colorChanger: 3,
  },
  dailyRewards: {
    lastClaimDate: null,
    streak: 0,
    totalClaimed: 0,
  },
  unlockedAchievements: [],
  achievementStats: {
    maxCombo: 0,
    maxDropInShot: 0,
    bestSingleLevelScore: 0,
    rainbowsUsed: 0,
    threeStarLevels: 0,
    completedLevelsCount: 0,
  },
  settings: { ...DEFAULT_SETTINGS },
};

export function getTodayDateString(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function canClaimDailyReward(progress: PlayerProgress): boolean {
  return progress.dailyRewards.lastClaimDate !== getTodayDateString();
}

export function loadProgress(): PlayerProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_PROGRESS);
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;

    const levelStars =
      parsed.levelStars && typeof parsed.levelStars === 'object' ? parsed.levelStars : {};
    const completedFromStars = Object.keys(levelStars).map((k) => Number(k));
    const completedLevels = Array.isArray(parsed.completedLevels)
      ? Array.from(new Set([...parsed.completedLevels, ...completedFromStars]))
      : completedFromStars;

    const threeStarCount = Object.values(levelStars).filter((s) => s >= 3).length;

    return {
      profile: {
        name: parsed.profile?.name?.trim() || DEFAULT_PROGRESS.profile.name,
        avatar: parsed.profile?.avatar || DEFAULT_PROGRESS.profile.avatar,
      },
      coins: typeof parsed.coins === 'number' ? Math.max(0, parsed.coins) : DEFAULT_PROGRESS.coins,
      highScore: typeof parsed.highScore === 'number' ? parsed.highScore : 0,
      currentLevel:
        typeof parsed.currentLevel === 'number'
          ? Math.max(1, Math.min(50, parsed.currentLevel))
          : 1,
      unlockedLevel:
        typeof parsed.unlockedLevel === 'number'
          ? Math.max(1, Math.min(50, parsed.unlockedLevel))
          : 1,
      completedLevels,
      levelStars,
      levelBestScores:
        parsed.levelBestScores && typeof parsed.levelBestScores === 'object'
          ? parsed.levelBestScores
          : {},
      totalPopped: typeof parsed.totalPopped === 'number' ? parsed.totalPopped : 0,
      powerUpInventory: {
        rainbow: parsed.powerUpInventory?.rainbow ?? 3,
        bomb: parsed.powerUpInventory?.bomb ?? 3,
        fire: parsed.powerUpInventory?.fire ?? 2,
        lightning: parsed.powerUpInventory?.lightning ?? 2,
        extraShots: parsed.powerUpInventory?.extraShots ?? 2,
        colorChanger: parsed.powerUpInventory?.colorChanger ?? 3,
      },
      dailyRewards: {
        lastClaimDate: parsed.dailyRewards?.lastClaimDate ?? null,
        streak:
          typeof parsed.dailyRewards?.streak === 'number'
            ? Math.max(0, Math.min(7, parsed.dailyRewards.streak))
            : 0,
        totalClaimed:
          typeof parsed.dailyRewards?.totalClaimed === 'number'
            ? parsed.dailyRewards.totalClaimed
            : 0,
      },
      unlockedAchievements: Array.isArray(parsed.unlockedAchievements)
        ? parsed.unlockedAchievements
        : [],
      achievementStats: {
        maxCombo: parsed.achievementStats?.maxCombo ?? 0,
        maxDropInShot: parsed.achievementStats?.maxDropInShot ?? 0,
        bestSingleLevelScore: Math.max(
          parsed.achievementStats?.bestSingleLevelScore ?? 0,
          parsed.highScore ?? 0
        ),
        rainbowsUsed: parsed.achievementStats?.rainbowsUsed ?? 0,
        threeStarLevels: Math.max(
          parsed.achievementStats?.threeStarLevels ?? 0,
          threeStarCount
        ),
        completedLevelsCount: Math.max(
          parsed.achievementStats?.completedLevelsCount ?? 0,
          completedLevels.length
        ),
      },
      settings: {
        ...DEFAULT_SETTINGS,
        ...(parsed.settings || {}),
      },
    };
  } catch {
    return structuredClone(DEFAULT_PROGRESS);
  }
}

export function saveProgress(progress: PlayerProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function resetProgressStorage(): PlayerProgress {
  const fresh = structuredClone(DEFAULT_PROGRESS);
  saveProgress(fresh);
  return fresh;
}
