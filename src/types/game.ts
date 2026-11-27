export type BubbleColor =
  | 'pink'
  | 'purple'
  | 'blue'
  | 'turquoise'
  | 'yellow'
  | 'orange'
  | 'green';

export type SpecialBubbleType =
  | 'none'
  | 'rainbow'
  | 'bomb'
  | 'fire'
  | 'lightning'
  | 'star';

export type PowerUpType =
  | 'rainbow'
  | 'bomb'
  | 'fire'
  | 'lightning'
  | 'extraShots'
  | 'colorChanger';

export interface PowerUpInventory {
  rainbow: number;
  bomb: number;
  fire: number;
  lightning: number;
  extraShots: number;
  colorChanger: number;
}

export interface BubbleCell {
  id: number;
  row: number;
  col: number;
  color: BubbleColor;
  special: SpecialBubbleType;
  wobblePhase: number;
  scale: number;
  flash: number;
}

export interface ProjectileBubble {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: BubbleColor;
  special: SpecialBubbleType;
  trail: Array<{ x: number; y: number; alpha: number }>;
}

export interface FallingBubble {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: BubbleColor;
  special: SpecialBubbleType;
  rotation: number;
  vr: number;
  alpha: number;
  scored: boolean;
}

export interface PopBurst {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  alpha: number;
  special: SpecialBubbleType;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  shape: 'circle' | 'star' | 'spark';
  rotation: number;
  vr: number;
}

export interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  subText?: string;
  color: string;
  alpha: number;
  scale: number;
  life: number;
  maxLife: number;
}

export interface LightningArc {
  points: Array<{ x: number; y: number }>;
  alpha: number;
  color: string;
}

export interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  color: string;
  rotation: number;
  vr: number;
  alpha: number;
}

export interface LevelCellSeed {
  color: BubbleColor;
  special: SpecialBubbleType;
}

export type RealmId = 'meadows' | 'lagoon' | 'citadel' | 'nebula' | 'spire';

export interface LevelConfig {
  id: number;
  realm: RealmId;
  name: string;
  subtitle: string;
  initialRows: number;
  colors: BubbleColor[];
  shotLimit: number;
  starThresholds: [number, number, number];
  ceilingDropEvery: number;
  specialChance: number;
  coinReward: number;
  pattern: (row: number, col: number, rowCols: number, colors: BubbleColor[]) => LevelCellSeed | null;
}

export interface GameSettings {
  musicEnabled: boolean;
  sfxEnabled: boolean;
  musicVolume: number;
  sfxVolume: number;
  aimAssist: 'short' | 'full';
  colorblindSymbols: boolean;
  reducedEffects: boolean;
}

export type AvatarId = 'star' | 'strawberry' | 'moon' | 'crown' | 'gem' | 'butterfly';

export interface PlayerProfile {
  name: string;
  avatar: AvatarId;
}

export interface AchievementStats {
  maxCombo: number;
  maxDropInShot: number;
  bestSingleLevelScore: number;
  rainbowsUsed: number;
  threeStarLevels: number;
  completedLevelsCount: number;
}

export interface PlayerProgress {
  profile: PlayerProfile;
  coins: number;
  highScore: number;
  currentLevel: number;
  unlockedLevel: number;
  completedLevels: number[];
  levelStars: Record<number, number>;
  levelBestScores: Record<number, number>;
  totalPopped: number;
  powerUpInventory: PowerUpInventory;
  dailyRewards: {
    lastClaimDate: string | null;
    streak: number; // 0..7
    totalClaimed: number;
  };
  unlockedAchievements: string[];
  achievementStats: AchievementStats;
  settings: GameSettings;
}

export type GameScreen =
  | 'SPLASH'
  | 'MENU'
  | 'LEVELS'
  | 'PLAYING'
  | 'HOW_TO_PLAY'
  | 'SETTINGS'
  | 'SHOP'
  | 'DAILY_REWARDS'
  | 'ACHIEVEMENTS';

export type PlayStatus = 'PLAYING' | 'PAUSED' | 'VICTORY' | 'GAME_OVER';

export interface HudSnapshot {
  levelId: number;
  levelName: string;
  score: number;
  bestScore: number;
  shotsLeft: number;
  totalShots: number;
  combo: number;
  maxComboInRun: number;
  magicCharge: number;
  bubblesRemaining: number;
  initialBubbles: number;
  nextColor: BubbleColor;
  nextSpecial: SpecialBubbleType;
  activeColor: BubbleColor;
  activeSpecial: SpecialBubbleType;
  ceilingCountdown: number;
  starsEarned: number;
  starThresholds: [number, number, number];
  bonusScore: number;
  coinsEarned: number;
  newHighScore: boolean;
}

export interface AchievementDefinition {
  id: string;
  title: string;
  description: string;
  rewardCoins: number;
  badgeColor: string;
  icon: 'pop' | 'master' | 'combo' | 'drop' | 'score' | 'explorer' | 'rainbow' | 'star' | 'crown';
  getProgress: (progress: PlayerProgress) => { current: number; target: number };
}
