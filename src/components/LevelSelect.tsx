import React, { useEffect, useRef } from 'react';
import { ArrowLeft, Coins, Compass, Lock, Play, Star } from 'lucide-react';
import { LEVELS, REALMS } from '../data/levels';
import { PlayerProgress } from '../types/game';

interface LevelSelectProps {
  progress: PlayerProgress;
  onSelectLevel: (levelId: number) => void;
  onBack: () => void;
}

export const LevelSelect: React.FC<LevelSelectProps> = ({
  progress,
  onSelectLevel,
  onBack,
}) => {
  const currentBtnRef = useRef<HTMLButtonElement | null>(null);
  const totalStars = Object.values(progress.levelStars).reduce((acc, s) => acc + s, 0);

  const jumpToCurrent = () => {
    currentBtnRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      currentBtnRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 120);
    return () => clearTimeout(timer);
  }, []);

  // Gentle winding horizontal offset percentages for mobile-game S-curve map feel
  const getHorizontalOffset = (indexInRealm: number): string => {
    const pattern = ['0%', '18%', '28%', '16%', '-6%', '-24%', '-28%', '-14%', '10%', '0%'];
    return pattern[indexInRealm % pattern.length];
  };

  return (
    <div className="relative z-20 flex h-full w-full flex-col items-center px-4 py-4 sm:px-8">
      {/* Header */}
      <div className="flex w-full max-w-4xl items-center justify-between gap-3 pb-3">
        <button
          onClick={onBack}
          className="flex min-h-[42px] items-center gap-2 rounded-2xl border border-white/25 bg-[#241246]/80 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white shadow-lg backdrop-blur-md transition hover:bg-pink-500/40 active:scale-95 cursor-pointer whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Menu</span>
        </button>

        <div className="text-center">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white drop-shadow">
            Adventure Map
          </h1>
          <p className="text-xs text-pink-100/85">
            {progress.unlockedLevel} of {LEVELS.length} Unlocked ·{' '}
            <span className="font-mono-num text-amber-300">{totalStars}/150</span> Stars
          </p>
        </div>

        <button
          onClick={jumpToCurrent}
          className="flex min-h-[42px] items-center gap-1.5 rounded-2xl border border-amber-300/40 bg-[#241246]/80 px-3.5 py-2 text-xs font-semibold text-amber-200 shadow-lg backdrop-blur-md transition hover:bg-amber-400/25 cursor-pointer whitespace-nowrap shrink-0"
          title="Jump to current level"
        >
          <Compass className="h-4 w-4 text-amber-300" />
          <span className="hidden sm:inline">Current ({progress.currentLevel})</span>
        </button>
      </div>

      {/* Winding 50-Level Scrollable Map */}
      <div className="candy-scroll w-full max-w-4xl flex-1 overflow-y-auto pr-1 pb-10 space-y-8">
        {REALMS.map((realm) => {
          const realmLevels = LEVELS.filter((l) => l.realm === realm.id);
          return (
            <section
              key={realm.id}
              className="relative overflow-hidden rounded-3xl border border-white/20 bg-[#1e103b]/76 p-5 sm:p-7 shadow-xl backdrop-blur-md"
            >
              {/* Realm Banner */}
              <div className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-white/12 pb-3">
                <div>
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
                    {realm.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-pink-100/75">{realm.subtitle}</p>
                </div>
                <div className="font-mono-num text-xs font-bold text-amber-200">
                  {realmLevels.filter((l) => (progress.levelStars[l.id] || 0) > 0).length}/
                  {realmLevels.length} Cleared
                </div>
              </div>

              {/* Winding Path Nodes */}
              <div className="relative flex flex-col items-center gap-6 py-2">
                {realmLevels.map((lvl, idx) => {
                  const unlocked = lvl.id <= progress.unlockedLevel;
                  const stars = progress.levelStars[lvl.id] || 0;
                  const completed = stars > 0;
                  const isCurrent = lvl.id === progress.currentLevel;
                  const shiftX = getHorizontalOffset(idx);

                  return (
                    <div
                      key={lvl.id}
                      className="relative flex w-full max-w-md flex-col items-center"
                      style={{ transform: `translateX(${shiftX})` }}
                    >
                      {/* Connector dotted trail to next node */}
                      {idx < realmLevels.length - 1 && (
                        <div
                          className={`pointer-events-none absolute top-14 h-9 w-1 rounded-full ${
                            unlocked ? 'bg-pink-300/45' : 'bg-white/12'
                          }`}
                        />
                      )}

                      <div className="flex items-center gap-3.5">
                        <button
                          ref={isCurrent ? currentBtnRef : undefined}
                          disabled={!unlocked}
                          onClick={() => onSelectLevel(lvl.id)}
                          className={`group relative flex h-16 w-16 sm:h-18 sm:w-18 flex-col items-center justify-center rounded-full border-[3px] shadow-xl transition duration-150 ${
                            unlocked
                              ? isCurrent
                                ? `border-amber-200 bg-gradient-to-b ${realm.nodeGradient} ring-4 ring-amber-300/40 scale-110 hover:scale-115 cursor-pointer`
                                : completed
                                ? `border-white/75 bg-gradient-to-b ${realm.nodeGradient} hover:scale-108 cursor-pointer`
                                : 'border-white/60 bg-gradient-to-b from-violet-400 to-indigo-700 hover:scale-108 cursor-pointer'
                              : 'border-white/15 bg-[#160b2c]/85 opacity-60 cursor-not-allowed'
                          }`}
                        >
                          {isCurrent && (
                            <span className="absolute -top-6 rounded-lg bg-amber-300 px-2 py-0.5 text-[10px] font-extrabold text-[#2a1204] shadow">
                              PLAY
                            </span>
                          )}

                          {unlocked ? (
                            <>
                              <span className="font-display text-xl sm:text-2xl font-bold text-white leading-none">
                                {lvl.id}
                              </span>
                              <div className="mt-0.5 flex items-center gap-0.5">
                                {[1, 2, 3].map((s) => (
                                  <Star
                                    key={s}
                                    className={`h-3 w-3 ${
                                      s <= stars
                                        ? 'fill-amber-300 text-amber-300'
                                        : 'text-white/30'
                                    }`}
                                  />
                                ))}
                              </div>
                            </>
                          ) : (
                            <Lock className="h-5 w-5 text-white/50" />
                          )}
                        </button>

                        {/* Clean side label for level name & coin reward */}
                        <div className="min-w-[120px] sm:min-w-[150px] text-left">
                          <div className="flex items-center gap-1.5">
                            <span className="font-display text-sm font-bold text-white leading-tight">
                              {lvl.name}
                            </span>
                            {unlocked && (
                              <Play className="h-3 w-3 fill-pink-300 text-pink-300 opacity-75" />
                            )}
                          </div>
                          <div className="flex items-center gap-1.5 text-[11px] text-pink-100/75 mt-0.5">
                            <Coins className="h-3 w-3 text-amber-300" />
                            <span className="font-mono-num">+{lvl.coinReward}</span>
                            {progress.levelBestScores[lvl.id] ? (
                              <span className="font-mono-num text-teal-200">
                                · Best {progress.levelBestScores[lvl.id].toLocaleString()}
                              </span>
                            ) : null}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
