import React from 'react';
import { ArrowRight, Coins, Grid, Home, Play, RotateCcw, Settings, Star, Trophy } from 'lucide-react';
import { HudSnapshot } from '../types/game';

interface PauseModalProps {
  hud: HudSnapshot;
  onResume: () => void;
  onRestart: () => void;
  onOpenSettings: () => void;
  onOpenLevels: () => void;
  onMainMenu: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  hud,
  onResume,
  onRestart,
  onOpenSettings,
  onOpenLevels,
  onMainMenu,
}) => {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#0f0622]/78 p-4 backdrop-blur-sm">
      <div className="animate-pop-in w-full max-w-sm rounded-3xl border border-white/25 bg-[#211142]/95 p-6 text-center shadow-2xl">
        <p className="text-xs font-semibold text-pink-200/80">
          Level {hud.levelId} · {hud.levelName}
        </p>
        <h2 className="mt-1 font-display text-3xl font-bold text-white">Game Paused</h2>

        <div className="mt-5 space-y-2.5">
          <button
            onClick={onResume}
            className="candy-btn-sheen flex w-full min-h-[48px] items-center justify-center gap-2 rounded-2xl border border-white/50 bg-gradient-to-b from-pink-400 to-rose-600 font-display text-xl font-bold text-white shadow-lg transition hover:scale-[1.02] active:scale-95 cursor-pointer"
          >
            <Play className="h-5 w-5 fill-white" />
            <span>Resume</span>
          </button>

          <button
            onClick={onRestart}
            className="flex w-full min-h-[44px] items-center justify-center gap-2 rounded-2xl border border-white/20 bg-white/10 font-semibold text-white transition hover:bg-white/20 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4 text-teal-300" />
            <span>Restart Level</span>
          </button>

          <button
            onClick={onOpenSettings}
            className="flex w-full min-h-[44px] items-center justify-center gap-2 rounded-2xl border border-white/20 bg-white/10 font-semibold text-white transition hover:bg-white/20 cursor-pointer"
          >
            <Settings className="h-4 w-4 text-amber-300" />
            <span>Settings</span>
          </button>

          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              onClick={onOpenLevels}
              className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl border border-white/20 bg-white/10 text-sm font-semibold text-white transition hover:bg-white/20 cursor-pointer"
            >
              <Grid className="h-4 w-4 text-pink-300" />
              <span>Levels</span>
            </button>
            <button
              onClick={onMainMenu}
              className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl border border-white/20 bg-white/10 text-sm font-semibold text-white transition hover:bg-white/20 cursor-pointer"
            >
              <Home className="h-4 w-4 text-violet-300" />
              <span>Menu</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface VictoryModalProps {
  hud: HudSnapshot;
  hasNextLevel: boolean;
  onNextLevel: () => void;
  onReplay: () => void;
  onOpenLevels: () => void;
  onMainMenu: () => void;
}

export const VictoryModal: React.FC<VictoryModalProps> = ({
  hud,
  hasNextLevel,
  onNextLevel,
  onReplay,
  onOpenLevels,
  onMainMenu,
}) => {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#0f0622]/75 p-4 backdrop-blur-sm">
      <div className="animate-pop-in w-full max-w-md rounded-3xl border-2 border-amber-300/60 bg-gradient-to-b from-[#2b1557]/96 to-[#1b0d38]/96 p-6 text-center shadow-[0_0_50px_rgba(244,114,182,0.45)]">
        <p className="text-xs font-semibold text-amber-200">
          Level {hud.levelId} Complete · {hud.levelName}
        </p>
        <h2 className="mt-1 font-display text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-b from-amber-200 via-yellow-300 to-amber-500 drop-shadow">
          Sweet Victory!
        </h2>

        {/* Animated Stars */}
        <div className="my-5 flex items-center justify-center gap-3">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`transition-transform duration-300 ${
                s === 2 ? '-translate-y-2 scale-115' : ''
              }`}
            >
              <Star
                className={`h-12 w-12 ${
                  s <= hud.starsEarned
                    ? 'fill-amber-300 text-amber-300 drop-shadow-[0_0_14px_rgba(252,211,77,0.85)]'
                    : 'text-white/20'
                }`}
              />
            </div>
          ))}
        </div>

        {/* Score & Coin Reward Breakdown */}
        <div className="rounded-2xl border border-white/15 bg-black/25 p-4 space-y-2 text-sm">
          <div className="flex items-center justify-between text-pink-100/85">
            <span>Total Score</span>
            <span className="font-mono-num text-xl font-bold text-white">
              {hud.score.toLocaleString()}
            </span>
          </div>
          {hud.bonusScore > 0 && (
            <div className="flex items-center justify-between text-xs text-teal-200">
              <span>Unused Shots Bonus ({hud.shotsLeft} left)</span>
              <span className="font-mono-num font-bold">+{hud.bonusScore.toLocaleString()}</span>
            </div>
          )}
          <div className="flex items-center justify-between text-xs text-amber-300">
            <span className="flex items-center gap-1.5 font-semibold">
              <Coins className="h-3.5 w-3.5" />
              <span>Coins Earned</span>
            </span>
            <span className="font-mono-num font-bold">+{hud.coinsEarned} Coins</span>
          </div>
          <div className="flex items-center justify-between border-t border-white/10 pt-2 text-xs text-pink-100/80">
            <span className="flex items-center gap-1.5">
              <Trophy className="h-3.5 w-3.5 text-amber-300" />
              <span>{hud.newHighScore ? 'New High Score!' : 'All-Time Best'}</span>
            </span>
            <span className="font-mono-num font-bold">{hud.bestScore.toLocaleString()}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-5 space-y-2.5">
          {hasNextLevel ? (
            <button
              onClick={onNextLevel}
              className="candy-btn-sheen flex w-full min-h-[52px] items-center justify-center gap-2 rounded-2xl border-2 border-white/55 bg-gradient-to-b from-emerald-400 to-teal-600 font-display text-xl font-bold text-white shadow-lg transition hover:scale-[1.02] active:scale-95 cursor-pointer"
            >
              <span>Next Level</span>
              <ArrowRight className="h-5 w-5" />
            </button>
          ) : (
            <button
              onClick={onOpenLevels}
              className="candy-btn-sheen flex w-full min-h-[52px] items-center justify-center gap-2 rounded-2xl border-2 border-white/55 bg-gradient-to-b from-amber-400 to-orange-600 font-display text-xl font-bold text-white shadow-lg transition hover:scale-[1.02] active:scale-95 cursor-pointer"
            >
              <Trophy className="h-5 w-5" />
              <span>All 50 Levels Complete!</span>
            </button>
          )}

          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={onReplay}
              className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-white/20 bg-white/10 text-xs sm:text-sm font-semibold text-white hover:bg-white/20 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Replay</span>
            </button>
            <button
              onClick={onOpenLevels}
              className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-white/20 bg-white/10 text-xs sm:text-sm font-semibold text-white hover:bg-white/20 cursor-pointer"
            >
              <Grid className="h-3.5 w-3.5" />
              <span>Levels</span>
            </button>
            <button
              onClick={onMainMenu}
              className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-white/20 bg-white/10 text-xs sm:text-sm font-semibold text-white hover:bg-white/20 cursor-pointer"
            >
              <Home className="h-3.5 w-3.5" />
              <span>Menu</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface GameOverModalProps {
  hud: HudSnapshot;
  reason: string;
  onRetry: () => void;
  onOpenLevels: () => void;
  onMainMenu: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  hud,
  reason,
  onRetry,
  onOpenLevels,
  onMainMenu,
}) => {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#0f0622]/80 p-4 backdrop-blur-sm">
      <div className="animate-pop-in w-full max-w-sm rounded-3xl border border-rose-300/40 bg-[#211142]/96 p-6 text-center shadow-2xl">
        <p className="text-xs font-semibold text-rose-200/85">
          Level {hud.levelId} · {hud.levelName}
        </p>
        <h2 className="mt-1 font-display text-3xl font-bold text-white">Out of Magic!</h2>
        <p className="mt-1.5 text-xs sm:text-sm text-pink-100/80">{reason}</p>

        <div className="my-5 rounded-2xl border border-white/15 bg-black/25 p-4 space-y-1.5 text-sm">
          <div className="flex justify-between text-pink-100/85">
            <span>Score</span>
            <span className="font-mono-num font-bold text-white">{hud.score.toLocaleString()}</span>
          </div>
          <div className="flex justify-between text-amber-200 text-xs">
            <span>Best Score</span>
            <span className="font-mono-num font-bold">{hud.bestScore.toLocaleString()}</span>
          </div>
        </div>

        <div className="space-y-2.5">
          <button
            onClick={onRetry}
            className="candy-btn-sheen flex w-full min-h-[48px] items-center justify-center gap-2 rounded-2xl border border-white/50 bg-gradient-to-b from-pink-400 to-rose-600 font-display text-xl font-bold text-white shadow-lg transition hover:scale-[1.02] active:scale-95 cursor-pointer"
          >
            <RotateCcw className="h-5 w-5" />
            <span>Try Again</span>
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              onClick={onOpenLevels}
              className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl border border-white/20 bg-white/10 text-sm font-semibold text-white hover:bg-white/20 cursor-pointer"
            >
              <Grid className="h-4 w-4" />
              <span>Levels</span>
            </button>
            <button
              onClick={onMainMenu}
              className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl border border-white/20 bg-white/10 text-sm font-semibold text-white hover:bg-white/20 cursor-pointer"
            >
              <Home className="h-4 w-4" />
              <span>Menu</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
