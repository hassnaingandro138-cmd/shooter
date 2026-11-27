import React, { useEffect, useRef } from 'react';
import {
  Award,
  BookOpen,
  Coins,
  Gift,
  Map as MapIcon,
  Play,
  Settings,
  ShoppingBag,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ALL_BUBBLE_COLORS } from '../data/levels';
import { drawGlossyBubble } from '../engine/bubbleRenderer';
import { BubbleColor, PlayerProgress, SpecialBubbleType } from '../types/game';
import { canClaimDailyReward } from '../utils/storage';
import { MagicLogo } from './MagicLogo';
import { AVATAR_OPTIONS, getPlayerTitle, renderAvatarIcon } from './ProfileModal';

interface MainMenuProps {
  progress: PlayerProgress;
  onPlayNow: () => void;
  onOpenLevels: () => void;
  onOpenDailyRewards: () => void;
  onOpenShop: () => void;
  onOpenAchievements: () => void;
  onOpenHowToPlay: () => void;
  onOpenSettings: () => void;
  onOpenProfile: () => void;
  onToggleSound: () => void;
}

interface AmbientOrb {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  wobble: number;
  color: BubbleColor;
  special: SpecialBubbleType;
  alpha: number;
}

export const MainMenu: React.FC<MainMenuProps> = ({
  progress,
  onPlayNow,
  onOpenLevels,
  onOpenDailyRewards,
  onOpenShop,
  onOpenAchievements,
  onOpenHowToPlay,
  onOpenSettings,
  onOpenProfile,
  onToggleSound,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const soundOn = progress.settings.musicEnabled || progress.settings.sfxEnabled;
  const totalStars = Object.values(progress.levelStars).reduce((acc, s) => acc + s, 0);
  const dailyAvailable = canClaimDailyReward(progress);
  const avatarOpt =
    AVATAR_OPTIONS.find((a) => a.id === progress.profile.avatar) || AVATAR_OPTIONS[0];
  const rankTitle = getPlayerTitle(progress);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const specials: SpecialBubbleType[] = ['none', 'none', 'none', 'none', 'star', 'rainbow'];
    const orbs: AmbientOrb[] = Array.from({ length: 24 }, (_, i) => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: 14 + (i % 5) * 6,
      vy: -(14 + Math.random() * 20),
      vx: (Math.random() - 0.5) * 12,
      wobble: Math.random() * Math.PI * 2,
      color: ALL_BUBBLE_COLORS[i % ALL_BUBBLE_COLORS.length],
      special: specials[i % specials.length],
      alpha: 0.45 + Math.random() * 0.35,
    }));

    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const t = now / 1000;

      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      if (!progress.settings.reducedEffects) {
        for (const orb of orbs) {
          orb.y += orb.vy * dt;
          orb.x += (orb.vx + Math.sin(t * 1.1 + orb.wobble) * 14) * dt;

          if (orb.y < -orb.r * 2) {
            orb.y = window.innerHeight + orb.r * 2;
            orb.x = Math.random() * window.innerWidth;
          }
          if (orb.x < -orb.r * 2) orb.x = window.innerWidth + orb.r;
          if (orb.x > window.innerWidth + orb.r * 2) orb.x = -orb.r;

          drawGlossyBubble(ctx, orb.x, orb.y, orb.r, orb.color, orb.special, t, {
            alpha: orb.alpha,
          });
        }
      }

      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [progress.settings.reducedEffects]);

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden px-4 py-4 sm:px-8 sm:py-5">
      {/* Live floating 3D bubbles canvas */}
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 z-10 h-full w-full" />

      {/* Top Arcade Header: Player Profile + Coins & Best Score + Quick Sound/Settings */}
      <div className="relative z-20 flex w-full max-w-5xl flex-wrap items-center justify-between gap-3">
        {/* Player Profile Trigger */}
        <button
          onClick={onOpenProfile}
          className="flex items-center gap-3 rounded-2xl border border-white/25 bg-[#1e103c]/75 px-3 py-2 shadow-lg backdrop-blur-md transition hover:scale-[1.02] hover:bg-[#2a1752]/85 cursor-pointer"
        >
          <div
            className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${avatarOpt.gradient} shadow-inner`}
          >
            {renderAvatarIcon(progress.profile.avatar, 'h-5 w-5 text-white')}
          </div>
          <div className="text-left">
            <div className="font-display text-sm font-bold text-white leading-tight">
              {progress.profile.name}
            </div>
            <div className="text-[11px] font-semibold text-pink-200/80">
              {rankTitle} · <span className="font-mono-num text-yellow-300">{totalStars}/150 ★</span>
            </div>
          </div>
        </button>

        {/* Currency, High Score & Utility Controls */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          <button
            onClick={onOpenShop}
            className="flex min-h-[42px] items-center gap-1.5 rounded-2xl border border-amber-300/40 bg-[#1e103c]/75 px-3.5 py-2 shadow-lg backdrop-blur-md transition hover:bg-amber-500/25 cursor-pointer"
            title="Open Candy Shop"
          >
            <Coins className="h-4 w-4 text-amber-300 shrink-0" />
            <span className="font-mono-num text-sm font-bold text-amber-200">
              {progress.coins.toLocaleString()}
            </span>
          </button>

          <div className="hidden sm:flex min-h-[42px] items-center gap-1.5 rounded-2xl border border-white/20 bg-[#1e103c]/75 px-3.5 py-2 shadow-lg backdrop-blur-md">
            <Trophy className="h-4 w-4 text-pink-300 shrink-0" />
            <span className="text-xs font-semibold text-pink-100">Best</span>
            <span className="font-mono-num text-sm font-bold text-white">
              {progress.highScore.toLocaleString()}
            </span>
          </div>

          <button
            onClick={onToggleSound}
            aria-label={soundOn ? 'Mute sound' : 'Unmute sound'}
            className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/25 bg-[#1e103c]/75 text-white shadow-lg backdrop-blur-md transition hover:scale-105 hover:bg-pink-500/40 active:scale-95 cursor-pointer"
          >
            {soundOn ? (
              <Volume2 className="h-5 w-5 text-teal-200" />
            ) : (
              <VolumeX className="h-5 w-5 text-rose-300" />
            )}
          </button>

          <button
            onClick={onOpenSettings}
            aria-label="Settings"
            className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/25 bg-[#1e103c]/75 text-white shadow-lg backdrop-blur-md transition hover:scale-105 hover:bg-violet-500/40 active:scale-95 cursor-pointer"
          >
            <Settings className="h-5 w-5 text-pink-200" />
          </button>
        </div>
      </div>

      {/* Hero Centerpiece */}
      <div className="relative z-20 flex flex-col items-center text-center my-auto max-w-xl w-full">
        <div className="animate-float-slow">
          <MagicLogo />
        </div>

        <p className="mt-1.5 max-w-md text-xs sm:text-base font-medium text-white/95 drop-shadow-[0_2px_8px_rgba(30,10,60,0.75)]">
          Pop glossy 3D bubbles, unleash rainbow &amp; lightning combos, and conquer 50 enchanted candy levels!
        </p>

        {/* Primary Play & Map Row */}
        <div className="mt-5 flex flex-col items-center gap-3 w-full max-w-sm">
          <button
            onClick={onPlayNow}
            className="candy-btn-sheen group relative flex w-full min-h-[58px] items-center justify-center gap-3 rounded-2xl border-2 border-white/65 bg-gradient-to-b from-pink-400 via-pink-500 to-rose-600 px-8 py-3.5 font-display text-2xl font-bold tracking-wide text-white shadow-[0_12px_30px_rgba(236,72,153,0.55),inset_0_2px_4px_rgba(255,255,255,0.65)] transition duration-150 hover:scale-[1.03] hover:brightness-105 active:scale-[0.98] cursor-pointer whitespace-nowrap"
          >
            <Play className="h-6 w-6 fill-white transition-transform group-hover:translate-x-0.5 shrink-0" />
            <span>
              {progress.currentLevel > 1 ? `Play Level ${progress.currentLevel}` : 'Play Now'}
            </span>
          </button>

          {/* 4-Button Feature Dock */}
          <div className="grid grid-cols-4 gap-2 w-full">
            <button
              onClick={onOpenLevels}
              className="flex min-h-[60px] flex-col items-center justify-center gap-1 rounded-2xl border border-white/25 bg-[#241247]/80 px-2 py-2 text-[11px] sm:text-xs font-semibold text-white shadow-lg backdrop-blur-md transition hover:bg-violet-600/60 hover:scale-[1.03] active:scale-95 cursor-pointer whitespace-nowrap"
            >
              <MapIcon className="h-4 w-4 text-teal-300 shrink-0" />
              <span>Levels</span>
            </button>

            <button
              onClick={onOpenDailyRewards}
              className="relative flex min-h-[60px] flex-col items-center justify-center gap-1 rounded-2xl border border-white/25 bg-[#241247]/80 px-2 py-2 text-[11px] sm:text-xs font-semibold text-white shadow-lg backdrop-blur-md transition hover:bg-violet-600/60 hover:scale-[1.03] active:scale-95 cursor-pointer whitespace-nowrap"
            >
              {dailyAvailable && (
                <span className="absolute top-1.5 right-1.5 rounded-md bg-amber-400 px-1 text-[9px] font-extrabold text-[#2a1004]">
                  NEW
                </span>
              )}
              <Gift className="h-4 w-4 text-amber-300 shrink-0" />
              <span>Daily</span>
            </button>

            <button
              onClick={onOpenShop}
              className="flex min-h-[60px] flex-col items-center justify-center gap-1 rounded-2xl border border-white/25 bg-[#241247]/80 px-2 py-2 text-[11px] sm:text-xs font-semibold text-white shadow-lg backdrop-blur-md transition hover:bg-violet-600/60 hover:scale-[1.03] active:scale-95 cursor-pointer whitespace-nowrap"
            >
              <ShoppingBag className="h-4 w-4 text-pink-300 shrink-0" />
              <span>Shop</span>
            </button>

            <button
              onClick={onOpenAchievements}
              className="flex min-h-[60px] flex-col items-center justify-center gap-1 rounded-2xl border border-white/25 bg-[#241247]/80 px-2 py-2 text-[11px] sm:text-xs font-semibold text-white shadow-lg backdrop-blur-md transition hover:bg-violet-600/60 hover:scale-[1.03] active:scale-95 cursor-pointer whitespace-nowrap"
            >
              <Award className="h-4 w-4 text-yellow-300 shrink-0" />
              <span>Badges</span>
            </button>
          </div>

          <button
            onClick={onOpenHowToPlay}
            className="flex items-center gap-1.5 text-xs font-semibold text-pink-100/85 hover:text-white transition py-1 cursor-pointer"
          >
            <BookOpen className="h-3.5 w-3.5 text-amber-300" />
            <span>How to Play &amp; Power-Up Guide</span>
          </button>
        </div>
      </div>

      {/* Flat single-line control hint */}
      <div className="relative z-20 flex items-center gap-2 text-[11px] sm:text-xs font-medium text-white/80 drop-shadow">
        <Sparkles className="h-3.5 w-3.5 text-amber-300 shrink-0" />
        <span>Mouse or Touch Aim · Click / Release to Shoot · Space to Swap · Esc to Pause</span>
      </div>
    </div>
  );
};
