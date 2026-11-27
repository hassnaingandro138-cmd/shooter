import React from 'react';
import {
  Award,
  CheckCircle2,
  Coins,
  Compass,
  Crown,
  Flame,
  Sparkles,
  Star,
  Trophy,
  X,
  Zap,
} from 'lucide-react';
import { ACHIEVEMENTS } from '../data/achievements';
import { AchievementDefinition, PlayerProgress } from '../types/game';

interface AchievementsModalProps {
  progress: PlayerProgress;
  onClose: () => void;
}

function renderIcon(icon: AchievementDefinition['icon']) {
  switch (icon) {
    case 'pop':
      return <Sparkles className="h-5 w-5 text-white" />;
    case 'master':
      return <Award className="h-5 w-5 text-white" />;
    case 'combo':
      return <Flame className="h-5 w-5 text-white" />;
    case 'drop':
      return <Zap className="h-5 w-5 text-white" />;
    case 'score':
      return <Trophy className="h-5 w-5 text-white" />;
    case 'explorer':
      return <Compass className="h-5 w-5 text-white" />;
    case 'rainbow':
      return <Sparkles className="h-5 w-5 text-white" />;
    case 'star':
      return <Star className="h-5 w-5 text-white fill-white" />;
    case 'crown':
      return <Crown className="h-5 w-5 text-white" />;
  }
}

export const AchievementsModal: React.FC<AchievementsModalProps> = ({
  progress,
  onClose,
}) => {
  const unlockedSet = new Set(progress.unlockedAchievements);
  const unlockedCount = unlockedSet.size;

  return (
    <div className="relative z-20 flex h-full w-full items-center justify-center p-4 sm:p-6">
      <div className="animate-pop-in flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-white/25 bg-[#1e103b]/94 shadow-2xl backdrop-blur-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/15 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-400 to-indigo-600 shadow">
              <Award className="h-5 w-5 text-white" />
            </div>
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white leading-none">
                Achievements
              </h2>
              <p className="text-xs text-pink-100/75 mt-1">
                <span className="font-mono-num text-amber-300 font-bold">
                  {unlockedCount}/{ACHIEVEMENTS.length}
                </span>{' '}
                Unlocked · Earn coin rewards automatically!
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Close Achievements"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white transition hover:bg-rose-500/40 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Badge Grid */}
        <div className="candy-scroll flex-1 overflow-y-auto px-6 py-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {ACHIEVEMENTS.map((ach) => {
              const unlocked = unlockedSet.has(ach.id);
              const { current, target } = ach.getProgress(progress);
              const pct = Math.min(100, Math.round((current / target) * 100));

              return (
                <div
                  key={ach.id}
                  className={`flex items-start gap-3.5 rounded-2xl border p-4 transition ${
                    unlocked
                      ? 'border-amber-300/45 bg-gradient-to-br from-white/14 to-amber-400/10'
                      : 'border-white/12 bg-white/6 opacity-85'
                  }`}
                >
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${ach.badgeColor} shadow-md ${
                      unlocked ? '' : 'grayscale opacity-55'
                    }`}
                  >
                    {renderIcon(ach.icon)}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-base font-bold text-white truncate">
                        {ach.title}
                      </h3>
                      {unlocked ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-300 shrink-0" />
                      ) : (
                        <span className="flex items-center gap-1 font-mono-num text-xs font-bold text-amber-300 shrink-0">
                          <Coins className="h-3.5 w-3.5" />+{ach.rewardCoins}
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-pink-100/80 mt-0.5 leading-snug">
                      {ach.description}
                    </p>

                    <div className="mt-2.5 flex items-center gap-2">
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-black/30">
                        <div
                          className={`h-full rounded-full transition-all ${
                            unlocked
                              ? 'bg-emerald-400'
                              : 'bg-gradient-to-r from-pink-400 to-amber-300'
                          }`}
                          style={{ width: `${unlocked ? 100 : pct}%` }}
                        />
                      </div>
                      <span className="font-mono-num text-[11px] font-semibold text-white/75">
                        {unlocked ? 'Done' : `${current}/${target}`}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
