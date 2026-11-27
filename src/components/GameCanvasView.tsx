import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Coins,
  Flame,
  Pause,
  Repeat,
  RotateCcw,
  Settings,
  Sparkles,
  Star,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { getLevelConfig, LEVELS } from '../data/levels';
import {
  BOARD_HEIGHT,
  BOARD_WIDTH,
  BUBBLE_RADIUS,
  buildLevelGrid,
  cellKey,
  computeAimTrajectory,
  DANGER_LINE_Y,
  findBestSnapSlot,
  findColorCluster,
  findDisconnectedCells,
  getActiveBoardColors,
  getCellPosition,
  getHexRadiusCells,
  LAUNCHER_X,
  LAUNCHER_Y,
  ROW_HEIGHT,
  sampleNextBubble,
} from '../engine/hexGrid';
import {
  BUBBLE_PALETTES,
  drawAimLine,
  drawBoardFrameBackground,
  drawCuteLauncher,
  drawEffects,
  drawGlossyBubble,
} from '../engine/bubbleRenderer';
import {
  BubbleCell,
  BubbleColor,
  ConfettiPiece,
  FallingBubble,
  FloatingText,
  HudSnapshot,
  LightningArc,
  Particle,
  PlayerProgress,
  PlayStatus,
  PopBurst,
  PowerUpType,
  ProjectileBubble,
  SpecialBubbleType,
} from '../types/game';
import { soundEngine } from '../utils/audio';
import { BubblePreviewIcon } from './BubblePreviewIcon';
import { GameOverModal, PauseModal, VictoryModal } from './GameOverlays';

interface GameCanvasViewProps {
  levelId: number;
  progress: PlayerProgress;
  onLevelComplete: (result: {
    levelId: number;
    score: number;
    stars: number;
    poppedCount: number;
    maxCombo: number;
    coinsEarned: number;
  }) => void;
  onRecordGameplayStats: (stats: {
    poppedDelta?: number;
    combo?: number;
    dropCount?: number;
    rainbowUsed?: boolean;
    score?: number;
  }) => void;
  onConsumePowerUp: (type: PowerUpType) => void;
  onGrantRandomPowerUp: () => PowerUpType;
  onSelectLevel: (levelId: number) => void;
  onOpenLevels: () => void;
  onOpenSettings: () => void;
  onToggleSound: () => void;
  onMainMenu: () => void;
  isSettingsModalOpen: boolean;
}

interface EngineState {
  grid: Map<string, BubbleCell>;
  initialBubbles: number;
  nextId: number;
  aimAngle: number;
  recoil: number;
  shake: number;
  ceilingOffsetY: number;
  shotsUsedSinceDrop: number;

  activeColor: BubbleColor;
  activeSpecial: SpecialBubbleType;
  nextColor: BubbleColor;
  nextSpecial: SpecialBubbleType;

  projectile: ProjectileBubble | null;
  firePierceRemaining: number;
  fireHitKeys: Set<string>;

  falling: FallingBubble[];
  popBursts: PopBurst[];
  particles: Particle[];
  lightningArcs: LightningArc[];
  floatingTexts: FloatingText[];
  confetti: ConfettiPiece[];

  score: number;
  shotsLeft: number;
  combo: number;
  maxComboInRun: number;
  magicCharge: number;
  poppedTotal: number;
  status: PlayStatus;
  gameOverReason: string;
}

const MIN_AIM_ANGLE = -Math.PI + 0.22;
const MAX_AIM_ANGLE = -0.22;
const PROJECTILE_SPEED = 980;

const POWERUP_META: Array<{ id: PowerUpType; label: string }> = [
  { id: 'rainbow', label: 'Rainbow' },
  { id: 'bomb', label: 'Bomb' },
  { id: 'fire', label: 'Fireball' },
  { id: 'lightning', label: 'Lightning' },
  { id: 'extraShots', label: '+5 Shots' },
  { id: 'colorChanger', label: 'Recolor' },
];

export const GameCanvasView: React.FC<GameCanvasViewProps> = ({
  levelId,
  progress,
  onLevelComplete,
  onRecordGameplayStats,
  onConsumePowerUp,
  onGrantRandomPowerUp,
  onSelectLevel,
  onOpenLevels,
  onOpenSettings,
  onToggleSound,
  onMainMenu,
  isSettingsModalOpen,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const levelConfig = getLevelConfig(levelId);

  const [playStatus, setPlayStatus] = useState<PlayStatus>('PLAYING');
  const [gameOverReason, setGameOverReason] = useState<string>('');
  const [colorPickerOpen, setColorPickerOpen] = useState(false);
  const [pickerColors, setPickerColors] = useState<BubbleColor[]>(levelConfig.colors);
  const [displayedScore, setDisplayedScore] = useState(0);

  const [hud, setHud] = useState<HudSnapshot>({
    levelId,
    levelName: levelConfig.name,
    score: 0,
    bestScore: progress.highScore,
    shotsLeft: levelConfig.shotLimit,
    totalShots: levelConfig.shotLimit,
    combo: 0,
    maxComboInRun: 0,
    magicCharge: 0,
    bubblesRemaining: 0,
    initialBubbles: 1,
    nextColor: levelConfig.colors[0],
    nextSpecial: 'none',
    activeColor: levelConfig.colors[0],
    activeSpecial: 'none',
    ceilingCountdown: levelConfig.ceilingDropEvery,
    starsEarned: 0,
    starThresholds: levelConfig.starThresholds,
    bonusScore: 0,
    coinsEarned: 0,
    newHighScore: false,
  });

  const settingsRef = useRef(progress.settings);
  settingsRef.current = progress.settings;

  const progressRef = useRef(progress);
  progressRef.current = progress;

  const isSettingsOpenRef = useRef(isSettingsModalOpen);
  isSettingsOpenRef.current = isSettingsModalOpen;

  const engineRef = useRef<EngineState | null>(null);
  const heldKeysRef = useRef<Set<string>>(new Set());
  const isPointerDownRef = useRef(false);

  // Smoothly roll up displayed score for arcade feel
  useEffect(() => {
    if (displayedScore === hud.score) return;
    const diff = hud.score - displayedScore;
    const step = Math.max(1, Math.ceil(Math.abs(diff) * 0.28));
    const timer = window.setTimeout(() => {
      setDisplayedScore((prev) => {
        if (Math.abs(hud.score - prev) <= step) return hud.score;
        return prev + Math.sign(diff) * step;
      });
    }, 22);
    return () => clearTimeout(timer);
  }, [displayedScore, hud.score]);

  const syncHud = useCallback(
    (bonusScore = 0, starsEarned = 0, newHighScore = false, coinsEarned = 0) => {
      const eng = engineRef.current;
      if (!eng) return;
      const cfg = getLevelConfig(levelId);
      setHud({
        levelId,
        levelName: cfg.name,
        score: eng.score,
        bestScore: Math.max(progressRef.current.highScore, eng.score),
        shotsLeft: eng.shotsLeft,
        totalShots: cfg.shotLimit,
        combo: eng.combo,
        maxComboInRun: eng.maxComboInRun,
        magicCharge: Math.min(100, Math.round(eng.magicCharge)),
        bubblesRemaining: eng.grid.size,
        initialBubbles: eng.initialBubbles,
        nextColor: eng.nextColor,
        nextSpecial: eng.nextSpecial,
        activeColor: eng.activeColor,
        activeSpecial: eng.activeSpecial,
        ceilingCountdown:
          cfg.ceilingDropEvery > 0
            ? cfg.ceilingDropEvery - eng.shotsUsedSinceDrop
            : 0,
        starsEarned,
        starThresholds: cfg.starThresholds,
        bonusScore,
        coinsEarned,
        newHighScore,
      });
    },
    [levelId]
  );

  const initLevel = useCallback(() => {
    const cfg = getLevelConfig(levelId);
    const idCounter = { current: 1 };
    const grid = buildLevelGrid(cfg, idCounter);
    const first = sampleNextBubble(grid, cfg.colors, 0);
    const second = sampleNextBubble(grid, cfg.colors, cfg.specialChance);

    engineRef.current = {
      grid,
      initialBubbles: Math.max(1, grid.size),
      nextId: idCounter.current,
      aimAngle: -Math.PI / 2,
      recoil: 0,
      shake: 0,
      ceilingOffsetY: 0,
      shotsUsedSinceDrop: 0,
      activeColor: first.color,
      activeSpecial: first.special,
      nextColor: second.color,
      nextSpecial: second.special,
      projectile: null,
      firePierceRemaining: 0,
      fireHitKeys: new Set(),
      falling: [],
      popBursts: [],
      particles: [],
      lightningArcs: [],
      floatingTexts: [],
      confetti: [],
      score: 0,
      shotsLeft: cfg.shotLimit,
      combo: 0,
      maxComboInRun: 0,
      magicCharge: 0,
      poppedTotal: 0,
      status: 'PLAYING',
      gameOverReason: '',
    };

    setDisplayedScore(0);
    setColorPickerOpen(false);
    setPlayStatus('PLAYING');
    setGameOverReason('');
    syncHud();
  }, [levelId, syncHud]);

  useEffect(() => {
    initLevel();
  }, [initLevel]);

  const spawnParticles = (
    x: number,
    y: number,
    colorHex: string,
    count: number,
    shape: Particle['shape'] = 'circle'
  ) => {
    const eng = engineRef.current;
    if (!eng) return;
    const actualCount = settingsRef.current.reducedEffects ? Math.ceil(count * 0.4) : count;
    for (let i = 0; i < actualCount; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 65 + Math.random() * 220;
      eng.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 40,
        size: 2.8 + Math.random() * 4.2,
        color: colorHex,
        alpha: 1,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.45,
        shape: i % 3 === 0 ? 'star' : shape,
        rotation: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 9,
      });
    }
  };

  const spawnFloatingText = (
    x: number,
    y: number,
    text: string,
    color = '#ffffff',
    subText?: string
  ) => {
    const eng = engineRef.current;
    if (!eng) return;
    eng.floatingTexts.push({
      x: Math.max(66, Math.min(BOARD_WIDTH - 66, x)),
      y: Math.max(40, y),
      vy: -48,
      text,
      subText,
      color,
      alpha: 1,
      scale: 1,
      life: 0,
      maxLife: 1.05,
    });
  };

  const spawnConfetti = () => {
    const eng = engineRef.current;
    if (!eng) return;
    const colors = ['#f472b6', '#38bdf8', '#facc15', '#a855f7', '#34d399', '#fb923c'];
    const count = settingsRef.current.reducedEffects ? 35 : 95;
    for (let i = 0; i < count; i++) {
      eng.confetti.push({
        x: Math.random() * BOARD_WIDTH,
        y: -20 - Math.random() * 240,
        vx: (Math.random() - 0.5) * 140,
        vy: 120 + Math.random() * 190,
        width: 6 + Math.random() * 6,
        height: 4 + Math.random() * 5,
        color: colors[i % colors.length],
        rotation: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 10,
        alpha: 1,
      });
    }
  };

  const popCellWithEffects = (cell: BubbleCell, multiplier = 1) => {
    const eng = engineRef.current;
    if (!eng) return;
    const key = cellKey(cell.row, cell.col);
    if (!eng.grid.has(key)) return;

    eng.grid.delete(key);
    eng.poppedTotal += 1;
    const pos = getCellPosition(cell.row, cell.col, eng.ceilingOffsetY);
    const pal = BUBBLE_PALETTES[cell.color];

    eng.popBursts.push({
      x: pos.x,
      y: pos.y,
      radius: BUBBLE_RADIUS * 0.5,
      maxRadius: BUBBLE_RADIUS * 2.1,
      color: cell.special === 'bomb' ? '#fb7185' : pal.core,
      alpha: 0.9,
      special: cell.special,
    });

    spawnParticles(pos.x, pos.y, pal.mid, 8, 'circle');

    let pts = 25 * multiplier;
    if (cell.special === 'star') {
      pts += 500;
      eng.shotsLeft += 2;
      spawnParticles(pos.x, pos.y, '#fef08a', 14, 'star');
      spawnFloatingText(pos.x, pos.y - 12, '+500 STAR!', '#fef08a', '+2 Extra Shots');
      soundEngine.playPowerUp('star');
    }
    eng.score += pts;
  };

  const checkEndConditions = useCallback(() => {
    const eng = engineRef.current;
    if (!eng || eng.status !== 'PLAYING') return;
    const cfg = getLevelConfig(levelId);

    if (eng.grid.size === 0) {
      eng.status = 'VICTORY';
      const bonus = eng.shotsLeft * 75;
      eng.score += bonus;

      let stars = 1;
      if (eng.score >= cfg.starThresholds[2]) stars = 3;
      else if (eng.score >= cfg.starThresholds[1]) stars = 2;

      const isNewHigh = eng.score > progressRef.current.highScore;
      const comboCoins = eng.maxComboInRun >= 2 ? eng.maxComboInRun * 10 : 0;
      const highScoreCoins = isNewHigh ? 50 : 0;
      const coinsEarned = cfg.coinReward + stars * 25 + comboCoins + highScoreCoins;

      spawnConfetti();
      soundEngine.playVictory();
      setPlayStatus('VICTORY');
      syncHud(bonus, stars, isNewHigh, coinsEarned);
      onLevelComplete({
        levelId,
        score: eng.score,
        stars,
        poppedCount: eng.poppedTotal,
        maxCombo: eng.maxComboInRun,
        coinsEarned,
      });
      return;
    }

    for (const cell of eng.grid.values()) {
      const pos = getCellPosition(cell.row, cell.col, eng.ceilingOffsetY);
      if (pos.y + BUBBLE_RADIUS >= DANGER_LINE_Y) {
        eng.status = 'GAME_OVER';
        eng.gameOverReason = 'The bubble cluster reached the magic launcher barrier!';
        soundEngine.playGameOver();
        setGameOverReason(eng.gameOverReason);
        setPlayStatus('GAME_OVER');
        syncHud();
        return;
      }
    }

    if (eng.shotsLeft <= 0 && !eng.projectile) {
      eng.status = 'GAME_OVER';
      eng.gameOverReason = 'You ran out of shots before clearing all bubbles!';
      soundEngine.playGameOver();
      setGameOverReason(eng.gameOverReason);
      setPlayStatus('GAME_OVER');
      syncHud();
    }
  }, [levelId, onLevelComplete, syncHud]);

  const handleDisconnectedDrops = (multiplier: number): number => {
    const eng = engineRef.current;
    if (!eng) return 0;

    const detached = findDisconnectedCells(eng.grid);
    if (detached.length === 0) return 0;

    for (const cell of detached) {
      eng.grid.delete(cellKey(cell.row, cell.col));
      eng.poppedTotal += 1;
      const pos = getCellPosition(cell.row, cell.col, eng.ceilingOffsetY);
      eng.falling.push({
        x: pos.x,
        y: pos.y,
        vx: (Math.random() - 0.5) * 90,
        vy: -50 - Math.random() * 60,
        color: cell.color,
        special: cell.special,
        rotation: 0,
        vr: (Math.random() - 0.5) * 6,
        alpha: 1,
        scored: false,
      });
      if (cell.special === 'star') {
        eng.score += 500;
        eng.shotsLeft += 2;
        spawnFloatingText(pos.x, pos.y, '+500 STAR DROP!', '#fef08a', '+2 Shots');
      }
    }

    const dropBonus = detached.length * 45 * multiplier;
    eng.score += dropBonus;
    soundEngine.playDrop(detached.length);
    const midCell = detached[Math.floor(detached.length / 2)];
    const midPos = getCellPosition(midCell.row, midCell.col, eng.ceilingOffsetY);
    spawnFloatingText(
      midPos.x,
      midPos.y + 10,
      `+${dropBonus}`,
      '#5eead4',
      `${detached.length} Bubble Drop!`
    );
    return detached.length;
  };

  const advanceQueueAfterShot = () => {
    const eng = engineRef.current;
    if (!eng) return;
    const cfg = getLevelConfig(levelId);

    if (cfg.ceilingDropEvery > 0 && eng.grid.size > 0) {
      eng.shotsUsedSinceDrop += 1;
      if (eng.shotsUsedSinceDrop >= cfg.ceilingDropEvery) {
        eng.shotsUsedSinceDrop = 0;
        eng.ceilingOffsetY += ROW_HEIGHT * 0.52;
        eng.shake = settingsRef.current.reducedEffects ? 0 : 4;
        spawnFloatingText(LAUNCHER_X, 90, 'Ceiling Lowered!', '#fbcfe8');
      }
    }

    eng.activeColor = eng.nextColor;
    eng.activeSpecial = eng.nextSpecial;
    const freshNext = sampleNextBubble(eng.grid, cfg.colors, cfg.specialChance);
    eng.nextColor = freshNext.color;
    eng.nextSpecial = freshNext.special;

    if (eng.activeSpecial === 'none' && eng.grid.size > 0) {
      const boardColors = new Set<BubbleColor>();
      for (const c of eng.grid.values()) boardColors.add(c.color);
      if (!boardColors.has(eng.activeColor)) {
        const arr = Array.from(boardColors);
        eng.activeColor = arr[Math.floor(Math.random() * arr.length)];
      }
    }
  };

  const resolveProjectileImpact = (
    proj: ProjectileBubble,
    hitCell?: BubbleCell
  ) => {
    const eng = engineRef.current;
    if (!eng) return;

    const slot = findBestSnapSlot(eng.grid, proj.x, proj.y, eng.ceilingOffsetY, hitCell);
    const snapPos = getCellPosition(slot.row, slot.col, eng.ceilingOffsetY);

    const newCell: BubbleCell = {
      id: eng.nextId++,
      row: slot.row,
      col: slot.col,
      color: proj.color,
      special: proj.special,
      wobblePhase: 0,
      scale: 1.18,
      flash: 0.4,
    };

    const prevPopped = eng.poppedTotal;
    let droppedThisShot = 0;
    let usedRainbow = false;

    if (proj.special === 'bomb') {
      eng.grid.set(cellKey(slot.row, slot.col), newCell);
      const targets = getHexRadiusCells(eng.grid, slot.row, slot.col, 2);
      eng.shake = settingsRef.current.reducedEffects ? 0 : 12;
      soundEngine.playPowerUp('bomb');
      eng.popBursts.push({
        x: snapPos.x,
        y: snapPos.y,
        radius: 14,
        maxRadius: BUBBLE_RADIUS * 5.2,
        color: '#fb7185',
        alpha: 1,
        special: 'bomb',
      });
      for (const t of targets) {
        popCellWithEffects(t, 2);
      }
      eng.combo += 1;
      eng.magicCharge = Math.min(100, eng.magicCharge + targets.length * 4);
      spawnFloatingText(snapPos.x, snapPos.y - 16, 'BOMB BLAST!', '#fda4af', `${targets.length} Popped`);
      droppedThisShot = handleDisconnectedDrops(2);
    } else if (proj.special === 'lightning') {
      eng.grid.set(cellKey(slot.row, slot.col), newCell);
      const rowCells = Array.from(eng.grid.values()).filter((c) => c.row === slot.row);
      eng.shake = settingsRef.current.reducedEffects ? 0 : 9;
      soundEngine.playPowerUp('lightning');

      const arcPts: Array<{ x: number; y: number }> = [];
      for (let lx = 0; lx <= BOARD_WIDTH; lx += 28) {
        arcPts.push({
          x: lx,
          y: snapPos.y + (Math.random() - 0.5) * 18,
        });
      }
      eng.lightningArcs.push({ points: arcPts, alpha: 1, color: '#a5f3fc' });

      for (const rc of rowCells) {
        popCellWithEffects(rc, 2);
      }
      eng.combo += 1;
      eng.magicCharge = Math.min(100, eng.magicCharge + rowCells.length * 4);
      spawnFloatingText(LAUNCHER_X, snapPos.y - 14, 'LIGHTNING STRIKE!', '#67e8f9', 'Row Cleared!');
      droppedThisShot = handleDisconnectedDrops(2);
    } else if (proj.special === 'rainbow') {
      usedRainbow = true;
      const neighborColors = new Map<BubbleColor, BubbleCell[]>();
      const placedPos = getCellPosition(slot.row, slot.col, eng.ceilingOffsetY);

      eng.grid.set(cellKey(slot.row, slot.col), newCell);
      const ring = getHexRadiusCells(eng.grid, slot.row, slot.col, 1).filter(
        (c) => !(c.row === slot.row && c.col === slot.col)
      );
      for (const rc of ring) {
        const cluster = findColorCluster(eng.grid, rc.row, rc.col, rc.color);
        const existing = neighborColors.get(rc.color);
        if (!existing || cluster.length > existing.length) {
          neighborColors.set(rc.color, cluster);
        }
      }

      let bestCluster: BubbleCell[] = [];
      for (const cluster of neighborColors.values()) {
        if (cluster.length > bestCluster.length) bestCluster = cluster;
      }

      soundEngine.playPowerUp('rainbow');
      const toPop = [newCell, ...bestCluster];
      const uniquePop = Array.from(new Map(toPop.map((c) => [c.id, c])).values());
      for (const pc of uniquePop) {
        popCellWithEffects(pc, 2);
      }
      eng.combo += 1;
      eng.magicCharge = Math.min(100, eng.magicCharge + uniquePop.length * 5);
      spawnFloatingText(placedPos.x, placedPos.y - 12, 'RAINBOW POP!', '#f9a8d4', `${uniquePop.length} Cleared`);
      droppedThisShot = handleDisconnectedDrops(2);
    } else {
      eng.grid.set(cellKey(slot.row, slot.col), newCell);
      const cluster = findColorCluster(eng.grid, slot.row, slot.col, newCell.color);

      if (cluster.length >= 3) {
        eng.combo += 1;
        const mult = Math.min(5, 1 + Math.floor((eng.combo - 1) / 2));
        const beforeScore = eng.score;
        for (const c of cluster) {
          popCellWithEffects(c, mult);
        }
        const gained = eng.score - beforeScore;
        eng.magicCharge = Math.min(100, eng.magicCharge + cluster.length * 7);
        soundEngine.playPop(eng.combo, cluster.length);
        if (eng.combo >= 2) soundEngine.playCombo(eng.combo);

        const pal = BUBBLE_PALETTES[newCell.color];
        spawnFloatingText(
          snapPos.x,
          snapPos.y - 10,
          `+${gained}`,
          pal.core,
          eng.combo >= 2 ? `COMBO x${eng.combo}!` : undefined
        );

        droppedThisShot = handleDisconnectedDrops(mult);
      } else {
        eng.combo = 0;
        soundEngine.playStick();
      }
    }

    if (eng.combo > eng.maxComboInRun) {
      eng.maxComboInRun = eng.combo;
    }

    const poppedDelta = eng.poppedTotal - prevPopped;
    if (poppedDelta > 0 || usedRainbow) {
      onRecordGameplayStats({
        poppedDelta,
        combo: eng.combo,
        dropCount: droppedThisShot,
        rainbowUsed: usedRainbow,
        score: eng.score,
      });
    }

    if (eng.magicCharge >= 100) {
      eng.magicCharge = 0;
      const awarded = onGrantRandomPowerUp();
      soundEngine.playPowerUp('star');
      spawnFloatingText(
        LAUNCHER_X,
        LAUNCHER_Y - 110,
        'MAGIC FULL!',
        '#fef08a',
        `+1 ${awarded.toUpperCase()} POWER-UP`
      );
    }

    eng.projectile = null;
    advanceQueueAfterShot();
    syncHud();
    checkEndConditions();
  };

  const fireBubble = useCallback(() => {
    const eng = engineRef.current;
    if (!eng || eng.status !== 'PLAYING' || eng.projectile || eng.shotsLeft <= 0) return;
    if (isSettingsOpenRef.current || colorPickerOpen) return;

    soundEngine.unlock();
    soundEngine.playShoot();

    eng.shotsLeft -= 1;
    eng.recoil = 1;
    eng.firePierceRemaining = eng.activeSpecial === 'fire' ? 6 : 0;
    eng.fireHitKeys = new Set();

    eng.projectile = {
      x: LAUNCHER_X + Math.cos(eng.aimAngle) * 32,
      y: LAUNCHER_Y + Math.sin(eng.aimAngle) * 32,
      vx: Math.cos(eng.aimAngle) * PROJECTILE_SPEED,
      vy: Math.sin(eng.aimAngle) * PROJECTILE_SPEED,
      color: eng.activeColor,
      special: eng.activeSpecial,
      trail: [],
    };

    syncHud();
  }, [colorPickerOpen, syncHud]);

  const swapBubbles = useCallback(() => {
    const eng = engineRef.current;
    if (!eng || eng.status !== 'PLAYING' || eng.projectile) return;
    soundEngine.unlock();
    soundEngine.playSwap();

    const tmpC = eng.activeColor;
    const tmpS = eng.activeSpecial;
    eng.activeColor = eng.nextColor;
    eng.activeSpecial = eng.nextSpecial;
    eng.nextColor = tmpC;
    eng.nextSpecial = tmpS;
    syncHud();
  }, [syncHud]);

  const handlePowerUpClick = (type: PowerUpType) => {
    const eng = engineRef.current;
    if (!eng || eng.status !== 'PLAYING' || eng.projectile) return;
    if (progressRef.current.powerUpInventory[type] <= 0) return;

    soundEngine.unlock();

    if (type === 'extraShots') {
      onConsumePowerUp('extraShots');
      soundEngine.playPowerUp('extraShots');
      eng.shotsLeft += 5;
      spawnParticles(LAUNCHER_X, LAUNCHER_Y - 20, '#34d399', 16, 'star');
      spawnFloatingText(LAUNCHER_X, LAUNCHER_Y - 75, '+5 SHOTS!', '#6ee7b7', 'Extra Magic');
      syncHud();
      return;
    }

    if (type === 'colorChanger') {
      soundEngine.playClick();
      const boardColors = getActiveBoardColors(eng.grid, levelConfig.colors);
      setPickerColors(boardColors);
      setColorPickerOpen((prev) => !prev);
      return;
    }

    if (eng.activeSpecial === type) return;
    soundEngine.playPowerUp(type);
    onConsumePowerUp(type);
    eng.activeSpecial = type;
    setColorPickerOpen(false);
    spawnParticles(LAUNCHER_X, LAUNCHER_Y, '#fef08a', 12, 'star');
    spawnFloatingText(LAUNCHER_X, LAUNCHER_Y - 60, `${type.toUpperCase()} READY!`, '#fef08a');
    syncHud();
  };

  const applyColorChoice = (chosenColor: BubbleColor) => {
    const eng = engineRef.current;
    if (!eng || eng.status !== 'PLAYING') return;
    if (progressRef.current.powerUpInventory.colorChanger <= 0) return;

    onConsumePowerUp('colorChanger');
    soundEngine.playPowerUp('colorChanger');
    eng.activeColor = chosenColor;
    eng.activeSpecial = 'none';
    setColorPickerOpen(false);
    spawnParticles(LAUNCHER_X, LAUNCHER_Y, BUBBLE_PALETTES[chosenColor].mid, 14, 'star');
    spawnFloatingText(
      LAUNCHER_X,
      LAUNCHER_Y - 65,
      BUBBLE_PALETTES[chosenColor].label.toUpperCase(),
      BUBBLE_PALETTES[chosenColor].core
    );
    syncHud();
  };

  const togglePause = useCallback(() => {
    const eng = engineRef.current;
    if (!eng) return;
    if (eng.status === 'PLAYING') {
      eng.status = 'PAUSED';
      setPlayStatus('PAUSED');
      soundEngine.playClick();
    } else if (eng.status === 'PAUSED') {
      eng.status = 'PLAYING';
      setPlayStatus('PLAYING');
      soundEngine.playClick();
    }
  }, []);

  // Keyboard bindings
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key.toLowerCase() === 'p') {
        if (colorPickerOpen) {
          setColorPickerOpen(false);
          return;
        }
        if (!isSettingsOpenRef.current) {
          e.preventDefault();
          togglePause();
        }
        return;
      }
      if (e.key.toLowerCase() === 'r' && engineRef.current?.status === 'PLAYING') {
        e.preventDefault();
        initLevel();
        return;
      }
      if (e.key === ' ' || e.key.toLowerCase() === 's') {
        if (engineRef.current?.status === 'PLAYING' && !isSettingsOpenRef.current) {
          e.preventDefault();
          swapBubbles();
        }
        return;
      }
      if (e.key === 'Enter') {
        if (engineRef.current?.status === 'PLAYING' && !isSettingsOpenRef.current) {
          e.preventDefault();
          fireBubble();
        }
        return;
      }
      heldKeysRef.current.add(e.key);
    };

    const onKeyUp = (e: KeyboardEvent) => {
      heldKeysRef.current.delete(e.key);
    };

    const onBlur = () => {
      heldKeysRef.current.clear();
      isPointerDownRef.current = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [colorPickerOpen, fireBubble, initLevel, swapBubbles, togglePause]);

  // Main 60fps Canvas Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = BOARD_WIDTH * dpr;
    canvas.height = BOARD_HEIGHT * dpr;

    let rafId = 0;
    let last = performance.now();

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const time = now / 1000;

      const eng = engineRef.current;
      if (eng) {
        if (eng.status === 'PLAYING' && !isSettingsOpenRef.current) {
          const held = heldKeysRef.current;
          if (held.has('ArrowLeft') || held.has('a') || held.has('A')) {
            eng.aimAngle = Math.max(MIN_AIM_ANGLE, eng.aimAngle - 1.9 * dt);
          }
          if (held.has('ArrowRight') || held.has('d') || held.has('D')) {
            eng.aimAngle = Math.min(MAX_AIM_ANGLE, eng.aimAngle + 1.9 * dt);
          }

          eng.recoil = Math.max(0, eng.recoil - 5.5 * dt);
          eng.shake = Math.max(0, eng.shake - 28 * dt);

          for (const cell of eng.grid.values()) {
            if (cell.scale > 1) cell.scale = Math.max(1, cell.scale - 2.2 * dt);
            if (cell.flash > 0) cell.flash = Math.max(0, cell.flash - 2.5 * dt);
          }

          if (eng.projectile) {
            const p = eng.projectile;
            const subSteps = 5;
            const subDt = dt / subSteps;
            const topBoundary = eng.ceilingOffsetY + BUBBLE_RADIUS + 10;
            const hitDistSq = (BUBBLE_RADIUS * 1.88) ** 2;
            let impacted = false;

            for (let s = 0; s < subSteps; s++) {
              p.x += p.vx * subDt;
              p.y += p.vy * subDt;

              if (p.x <= BUBBLE_RADIUS) {
                p.x = BUBBLE_RADIUS + (BUBBLE_RADIUS - p.x);
                p.vx = Math.abs(p.vx);
                soundEngine.playBounce();
                spawnParticles(p.x, p.y, '#fbcfe8', 4, 'spark');
              } else if (p.x >= BOARD_WIDTH - BUBBLE_RADIUS) {
                p.x = BOARD_WIDTH - BUBBLE_RADIUS - (p.x - (BOARD_WIDTH - BUBBLE_RADIUS));
                p.vx = -Math.abs(p.vx);
                soundEngine.playBounce();
                spawnParticles(p.x, p.y, '#fbcfe8', 4, 'spark');
              }

              if (p.y <= topBoundary) {
                p.y = topBoundary;
                if (p.special === 'fire') {
                  eng.projectile = null;
                  const dropped = handleDisconnectedDrops(2);
                  onRecordGameplayStats({ dropCount: dropped, score: eng.score });
                  advanceQueueAfterShot();
                  syncHud();
                  checkEndConditions();
                } else {
                  resolveProjectileImpact(p);
                }
                impacted = true;
                break;
              }

              for (const cell of eng.grid.values()) {
                const pos = getCellPosition(cell.row, cell.col, eng.ceilingOffsetY);
                const dx = p.x - pos.x;
                const dy = p.y - pos.y;
                if (dx * dx + dy * dy <= hitDistSq) {
                  if (p.special === 'fire' && eng.firePierceRemaining > 0) {
                    const ck = cellKey(cell.row, cell.col);
                    if (!eng.fireHitKeys.has(ck)) {
                      eng.fireHitKeys.add(ck);
                      eng.firePierceRemaining -= 1;
                      soundEngine.playPowerUp('fire');
                      popCellWithEffects(cell, 2);
                      eng.magicCharge = Math.min(100, eng.magicCharge + 5);
                      spawnParticles(pos.x, pos.y, '#fb923c', 10, 'spark');
                      onRecordGameplayStats({ poppedDelta: 1, score: eng.score });
                      if (eng.firePierceRemaining <= 0 || eng.grid.size === 0) {
                        eng.projectile = null;
                        const dropped = handleDisconnectedDrops(2);
                        onRecordGameplayStats({ dropCount: dropped, score: eng.score });
                        advanceQueueAfterShot();
                        syncHud();
                        checkEndConditions();
                        impacted = true;
                        break;
                      }
                    }
                  } else {
                    resolveProjectileImpact(p, cell);
                    impacted = true;
                    break;
                  }
                }
              }

              if (impacted) break;
            }

            if (eng.projectile) {
              p.trail.push({ x: p.x, y: p.y, alpha: 1 });
              if (p.trail.length > 10) p.trail.shift();
              for (const tr of p.trail) tr.alpha *= 0.85;
            }
          }
        }

        // Animate VFX & confetti
        for (let i = eng.falling.length - 1; i >= 0; i--) {
          const fb = eng.falling[i];
          fb.vy += 860 * dt;
          fb.x += fb.vx * dt;
          fb.y += fb.vy * dt;
          fb.rotation += fb.vr * dt;
          if (fb.y > BOARD_HEIGHT - 40) fb.alpha -= 3.2 * dt;
          if (fb.alpha <= 0 || fb.y > BOARD_HEIGHT + 40) eng.falling.splice(i, 1);
        }

        for (let i = eng.popBursts.length - 1; i >= 0; i--) {
          const pb = eng.popBursts[i];
          pb.radius += (pb.maxRadius - pb.radius) * 11 * dt;
          pb.alpha -= 2.8 * dt;
          if (pb.alpha <= 0) eng.popBursts.splice(i, 1);
        }

        for (let i = eng.lightningArcs.length - 1; i >= 0; i--) {
          eng.lightningArcs[i].alpha -= 2.6 * dt;
          if (eng.lightningArcs[i].alpha <= 0) eng.lightningArcs.splice(i, 1);
        }

        for (let i = eng.particles.length - 1; i >= 0; i--) {
          const pt = eng.particles[i];
          pt.life += dt;
          pt.vy += 260 * dt;
          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
          pt.rotation += pt.vr * dt;
          pt.alpha = 1 - pt.life / pt.maxLife;
          if (pt.life >= pt.maxLife) eng.particles.splice(i, 1);
        }

        for (let i = eng.floatingTexts.length - 1; i >= 0; i--) {
          const ft = eng.floatingTexts[i];
          ft.life += dt;
          ft.y += ft.vy * dt;
          ft.alpha = Math.min(1, (1 - ft.life / ft.maxLife) * 1.4);
          if (ft.life >= ft.maxLife) eng.floatingTexts.splice(i, 1);
        }

        for (let i = eng.confetti.length - 1; i >= 0; i--) {
          const cf = eng.confetti[i];
          cf.x += cf.vx * dt;
          cf.y += cf.vy * dt;
          cf.rotation += cf.vr * dt;
          if (cf.y > BOARD_HEIGHT + 30) {
            if (eng.status === 'VICTORY') {
              cf.y = -20;
              cf.x = Math.random() * BOARD_WIDTH;
            } else {
              eng.confetti.splice(i, 1);
            }
          }
        }

        // --- RENDER ---
        ctx.save();
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        if (eng.shake > 0.2) {
          ctx.translate((Math.random() - 0.5) * eng.shake, (Math.random() - 0.5) * eng.shake);
        }

        ctx.clearRect(0, 0, BOARD_WIDTH, BOARD_HEIGHT);
        drawBoardFrameBackground(ctx, eng.ceilingOffsetY, time);

        let nearDanger = false;
        for (const cell of eng.grid.values()) {
          const pos = getCellPosition(cell.row, cell.col, eng.ceilingOffsetY);
          if (pos.y + BUBBLE_RADIUS >= DANGER_LINE_Y - ROW_HEIGHT * 1.4) {
            nearDanger = true;
            break;
          }
        }
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(14, DANGER_LINE_Y);
        ctx.lineTo(BOARD_WIDTH - 14, DANGER_LINE_Y);
        ctx.setLineDash([8, 8]);
        ctx.lineWidth = nearDanger ? 2.5 : 1.5;
        ctx.strokeStyle = nearDanger
          ? `rgba(251, 113, 133, ${0.55 + Math.sin(time * 7) * 0.35})`
          : 'rgba(244, 180, 255, 0.26)';
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();

        if (eng.status === 'PLAYING' && !eng.projectile) {
          const steps = settingsRef.current.aimAssist === 'full' ? 140 : 42;
          const aim = computeAimTrajectory(eng.aimAngle, eng.grid, eng.ceilingOffsetY, steps);
          drawAimLine(ctx, aim.points, eng.activeColor, eng.activeSpecial, time);
        }

        for (const cell of eng.grid.values()) {
          const pos = getCellPosition(cell.row, cell.col, eng.ceilingOffsetY);
          const breathe = settingsRef.current.reducedEffects
            ? 0
            : Math.sin(time * 2.2 + cell.wobblePhase) * 1.1;
          drawGlossyBubble(
            ctx,
            pos.x,
            pos.y + breathe,
            BUBBLE_RADIUS,
            cell.color,
            cell.special,
            time,
            {
              colorblindSymbols: settingsRef.current.colorblindSymbols,
              scale: cell.scale,
              flash: cell.flash,
            }
          );
        }

        drawCuteLauncher(
          ctx,
          eng.aimAngle,
          eng.recoil,
          eng.activeColor,
          eng.activeSpecial,
          eng.nextColor,
          eng.nextSpecial,
          time,
          settingsRef.current.colorblindSymbols
        );

        drawEffects(
          ctx,
          eng.projectile,
          eng.falling,
          eng.popBursts,
          eng.particles,
          eng.lightningArcs,
          eng.floatingTexts,
          eng.confetti,
          time,
          settingsRef.current.colorblindSymbols
        );

        ctx.restore();
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [checkEndConditions, onRecordGameplayStats, syncHud]);

  const getBoardCoords = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * BOARD_WIDTH;
    const y = ((clientY - rect.top) / rect.height) * BOARD_HEIGHT;
    return { x, y };
  };

  const updateAimFromCoords = (x: number, y: number) => {
    const eng = engineRef.current;
    if (!eng || eng.status !== 'PLAYING') return;
    const dx = x - LAUNCHER_X;
    const dy = y - LAUNCHER_Y;
    if (dy > -12) return;
    const raw = Math.atan2(dy, dx);
    eng.aimAngle = Math.max(MIN_AIM_ANGLE, Math.min(MAX_AIM_ANGLE, raw));
  };

  const isTapOnSwapCradle = (x: number, y: number) => {
    const previewX = LAUNCHER_X - 86;
    const previewY = LAUNCHER_Y + 6;
    return Math.hypot(x - previewX, y - previewY) <= 32;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (colorPickerOpen) return;
    soundEngine.unlock();
    const coords = getBoardCoords(e.clientX, e.clientY);
    if (!coords) return;

    if (e.button === 2 || isTapOnSwapCradle(coords.x, coords.y)) {
      e.preventDefault();
      swapBubbles();
      return;
    }

    isPointerDownRef.current = true;
    updateAimFromCoords(coords.x, coords.y);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const coords = getBoardCoords(e.clientX, e.clientY);
    if (!coords) return;
    if (e.pointerType === 'mouse' || isPointerDownRef.current) {
      updateAimFromCoords(coords.x, coords.y);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isPointerDownRef.current) return;
    isPointerDownRef.current = false;
    const coords = getBoardCoords(e.clientX, e.clientY);
    if (coords) {
      if (isTapOnSwapCradle(coords.x, coords.y)) {
        swapBubbles();
        return;
      }
      updateAimFromCoords(coords.x, coords.y);
    }
    fireBubble();
  };

  const soundOn = progress.settings.musicEnabled || progress.settings.sfxEnabled;
  const inv = progress.powerUpInventory;
  const starMax = Math.max(1, hud.starThresholds[2]);
  const starProgressPct = Math.min(100, Math.round((hud.score / starMax) * 100));

  return (
    <div className="relative z-20 flex h-full w-full flex-col items-center justify-between overflow-hidden px-2 py-2 sm:px-6 sm:py-2.5">
      {/* Compact Premium Arcade Top HUD */}
      <header className="flex w-full max-w-4xl flex-col gap-1.5 rounded-2xl border border-white/20 bg-[#1a0d36]/82 px-3 py-2 shadow-lg backdrop-blur-md">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <div className="min-w-0">
              <div className="text-[10px] font-semibold text-pink-200/80 whitespace-nowrap">
                Level {hud.levelId}
              </div>
              <div className="font-display text-sm sm:text-base font-bold text-white truncate max-w-[105px] sm:max-w-[175px]">
                {hud.levelName}
              </div>
            </div>

            <div className="h-7 w-px bg-white/15 shrink-0" />

            <div className="flex items-center gap-3 sm:gap-4">
              <div>
                <div className="text-[10px] font-semibold text-teal-200/80 uppercase tracking-wide">
                  Score
                </div>
                <div className="font-mono-num text-sm sm:text-lg font-bold text-white leading-tight">
                  {displayedScore.toLocaleString()}
                </div>
              </div>

              <div className="hidden sm:block">
                <div className="text-[10px] font-semibold text-amber-200/80 uppercase tracking-wide">
                  Best
                </div>
                <div className="font-mono-num text-sm sm:text-lg font-bold text-amber-300 leading-tight">
                  {hud.bestScore.toLocaleString()}
                </div>
              </div>

              <div>
                <div className="text-[10px] font-semibold text-pink-200/80 uppercase tracking-wide">
                  Shots
                </div>
                <div
                  className={`font-mono-num text-sm sm:text-lg font-bold leading-tight ${
                    hud.shotsLeft <= 5 ? 'text-rose-400' : 'text-white'
                  }`}
                >
                  {hud.shotsLeft}
                </div>
              </div>

              <div className="hidden xs:flex sm:flex items-center gap-1 rounded-xl bg-amber-400/15 px-2 py-1 border border-amber-300/25">
                <Coins className="h-3.5 w-3.5 text-amber-300" />
                <span className="font-mono-num text-xs font-bold text-amber-200">
                  {progress.coins.toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={onToggleSound}
              aria-label={soundOn ? 'Mute sound' : 'Unmute sound'}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white transition hover:bg-white/20 cursor-pointer"
            >
              {soundOn ? (
                <Volume2 className="h-4 w-4 text-teal-200" />
              ) : (
                <VolumeX className="h-4 w-4 text-rose-300" />
              )}
            </button>

            <button
              onClick={initLevel}
              aria-label="Restart level"
              title="Restart (R)"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white transition hover:bg-white/20 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4 text-amber-200" />
            </button>

            <button
              onClick={onOpenSettings}
              aria-label="Settings"
              className="hidden sm:flex h-9 w-9 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white transition hover:bg-white/20 cursor-pointer"
            >
              <Settings className="h-4 w-4 text-pink-200" />
            </button>

            <button
              onClick={togglePause}
              aria-label="Pause game"
              title="Pause (Esc)"
              className="flex h-9 items-center gap-1.5 rounded-xl border border-white/25 bg-pink-500/45 px-3 text-xs font-bold text-white transition hover:bg-pink-500/70 cursor-pointer whitespace-nowrap"
            >
              <Pause className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Pause</span>
            </button>
          </div>
        </div>

        {/* Star Progress Bar & Live Combo Indicator */}
        <div className="flex items-center gap-3">
          <div className="relative h-2 flex-1 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-pink-400 via-amber-300 to-emerald-300 transition-all duration-300"
              style={{ width: `${starProgressPct}%` }}
            />
          </div>
          <div className="flex items-center gap-1 shrink-0">
            {hud.starThresholds.map((th, idx) => (
              <Star
                key={idx}
                className={`h-3.5 w-3.5 transition ${
                  hud.score >= th
                    ? 'fill-amber-300 text-amber-300 drop-shadow-[0_0_5px_rgba(252,211,77,0.85)]'
                    : 'text-white/25'
                }`}
              />
            ))}
          </div>
          {hud.combo >= 2 && (
            <div className="animate-pop-in flex items-center gap-1 rounded-lg bg-gradient-to-r from-amber-400 to-orange-500 px-2 py-0.5 text-[10px] font-extrabold text-[#2b0f04] shadow shrink-0">
              <Flame className="h-3 w-3" />
              <span className="font-mono-num">COMBO x{hud.combo}</span>
            </div>
          )}
        </div>
      </header>

      {/* Main Playfield + Side Power-Up Panel */}
      <div className="relative flex flex-1 w-full max-w-4xl items-center justify-center gap-4 min-h-0 py-1.5">
        <div className="relative flex h-full max-h-[680px] aspect-[462/680] items-center justify-center rounded-3xl border-[3px] border-white/35 shadow-[0_18px_50px_rgba(15,5,40,0.72),inset_0_0_24px_rgba(255,255,255,0.18)] overflow-hidden">
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onContextMenu={(e) => {
              e.preventDefault();
              swapBubbles();
            }}
            className="h-full w-full touch-none cursor-crosshair block"
          />

          {hud.ceilingCountdown > 0 && (
            <div className="pointer-events-none absolute top-2.5 right-3 rounded-xl bg-[#190c35]/75 px-2.5 py-1 text-[11px] font-semibold text-pink-100 border border-white/15">
              Drop in <span className="font-mono-num text-amber-300">{hud.ceilingCountdown}</span>
            </div>
          )}

          {/* Color Changer Quick-Pick Bar inside Playfield */}
          {colorPickerOpen && (
            <div className="animate-pop-in absolute bottom-20 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-2 rounded-2xl border border-white/35 bg-[#1b0d38]/95 px-4 py-3 shadow-2xl backdrop-blur-md">
              <div className="flex w-full items-center justify-between gap-4">
                <span className="text-xs font-bold text-amber-200">Pick Bubble Color</span>
                <button
                  onClick={() => setColorPickerOpen(false)}
                  className="text-white/60 hover:text-white cursor-pointer"
                  aria-label="Cancel Color Changer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="flex items-center gap-2">
                {pickerColors.map((col) => (
                  <button
                    key={col}
                    onClick={() => applyColorChoice(col)}
                    className="transition hover:scale-115 active:scale-95 cursor-pointer"
                    aria-label={`Change to ${col}`}
                  >
                    <BubblePreviewIcon special="none" color={col} size={36} />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Desktop Side Panel */}
        <aside className="hidden md:flex w-56 flex-col gap-3 rounded-3xl border border-white/20 bg-[#1a0d36]/80 p-4 shadow-xl backdrop-blur-md">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-pink-100 mb-1.5">
              <span className="flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                <span>Magic Charge</span>
              </span>
              <span className="font-mono-num text-amber-300">{hud.magicCharge}%</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-pink-400 via-amber-300 to-teal-300 transition-all duration-300"
                style={{ width: `${hud.magicCharge}%` }}
              />
            </div>
            <p className="mt-1 text-[11px] text-white/60">
              Fill 100% for a bonus power-up!
            </p>
          </div>

          <div className="h-px bg-white/12" />

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <BubblePreviewIcon special={hud.nextSpecial} color={hud.nextColor} size={38} />
              <div>
                <div className="text-[11px] text-white/65 font-semibold">Next Bubble</div>
                <div className="text-xs font-bold text-white capitalize">
                  {hud.nextSpecial !== 'none' ? hud.nextSpecial : hud.nextColor}
                </div>
              </div>
            </div>
            <button
              onClick={swapBubbles}
              title="Swap (Space)"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white transition hover:bg-pink-500/40 active:scale-95 cursor-pointer"
            >
              <Repeat className="h-4 w-4" />
            </button>
          </div>

          <div className="h-px bg-white/12" />

          <div>
            <div className="text-xs font-semibold text-pink-100 mb-2">
              Power-Ups
            </div>
            <div className="grid grid-cols-2 gap-2">
              {POWERUP_META.map((item) => {
                const count = inv[item.id];
                const isEquipped = hud.activeSpecial === item.id;
                return (
                  <button
                    key={item.id}
                    disabled={count <= 0 || isEquipped}
                    onClick={() => handlePowerUpClick(item.id)}
                    className={`flex flex-col items-center gap-1 rounded-2xl border p-2 transition ${
                      isEquipped || (item.id === 'colorChanger' && colorPickerOpen)
                        ? 'border-amber-300 bg-amber-400/25'
                        : count > 0
                        ? 'border-white/20 bg-white/10 hover:bg-white/20 active:scale-95 cursor-pointer'
                        : 'border-white/10 bg-black/25 opacity-45 cursor-not-allowed'
                    }`}
                  >
                    <BubblePreviewIcon special={item.id} size={28} />
                    <span className="text-[10px] font-bold text-white whitespace-nowrap">
                      {item.label}
                    </span>
                    <span className="font-mono-num text-[10px] font-bold text-amber-200">
                      x{count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>
      </div>

      {/* Mobile Compact Power-Up & Swap Bar */}
      <div className="flex md:hidden w-full max-w-md items-center justify-between gap-1.5 rounded-2xl border border-white/20 bg-[#1a0d36]/84 px-2.5 py-1.5 backdrop-blur-md">
        <button
          onClick={swapBubbles}
          className="flex h-10 items-center gap-1 rounded-xl border border-white/20 bg-white/10 px-2 text-xs font-bold text-white active:scale-95 cursor-pointer shrink-0"
        >
          <Repeat className="h-3.5 w-3.5 text-teal-300" />
          <span>Swap</span>
        </button>

        <div className="flex items-center gap-1 overflow-x-auto">
          {POWERUP_META.map((item) => {
            const count = inv[item.id];
            const isEquipped = hud.activeSpecial === item.id;
            return (
              <button
                key={item.id}
                disabled={count <= 0 || isEquipped}
                onClick={() => handlePowerUpClick(item.id)}
                className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition ${
                  isEquipped || (item.id === 'colorChanger' && colorPickerOpen)
                    ? 'border-amber-300 bg-amber-400/25'
                    : count > 0
                    ? 'border-white/20 bg-white/10 active:scale-95 cursor-pointer'
                    : 'border-white/10 bg-black/25 opacity-45'
                }`}
                aria-label={`Use ${item.label}`}
              >
                <BubblePreviewIcon special={item.id} size={25} />
                <span className="absolute -bottom-1 -right-1 rounded-full bg-[#1a0d36] px-1 font-mono-num text-[9px] font-bold text-amber-300 border border-white/20">
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Modals */}
      {playStatus === 'PAUSED' && !isSettingsModalOpen && (
        <PauseModal
          hud={hud}
          onResume={togglePause}
          onRestart={initLevel}
          onOpenSettings={onOpenSettings}
          onOpenLevels={onOpenLevels}
          onMainMenu={onMainMenu}
        />
      )}

      {playStatus === 'VICTORY' && (
        <VictoryModal
          hud={hud}
          hasNextLevel={levelId < LEVELS.length}
          onNextLevel={() => onSelectLevel(levelId + 1)}
          onReplay={initLevel}
          onOpenLevels={onOpenLevels}
          onMainMenu={onMainMenu}
        />
      )}

      {playStatus === 'GAME_OVER' && (
        <GameOverModal
          hud={hud}
          reason={gameOverReason}
          onRetry={initLevel}
          onOpenLevels={onOpenLevels}
          onMainMenu={onMainMenu}
        />
      )}
    </div>
  );
};
