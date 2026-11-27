import React, { useState } from 'react';
import { Calendar, Check, Coins, Gift, Sparkles, X } from 'lucide-react';
import { PlayerProgress } from '../types/game';
import { canClaimDailyReward } from '../utils/storage';
import { BubblePreviewIcon } from './BubblePreviewIcon';

export interface DailyRewardTier {
  day: number;
  coins: number;
  powerUp?: 'rainbow' | 'bomb' | 'fire' | 'lightning' | 'extraShots' | 'colorChanger';
  powerUpQty?: number;
  label: string;
}

export const DAILY_REWARD_TIERS: DailyRewardTier[] = [
  { day: 1, coins: 100, label: '100 Coins' },
  { day: 2, coins: 150, powerUp: 'rainbow', powerUpQty: 1, label: '150 Coins + Rainbow' },
  { day: 3, coins: 200, powerUp: 'bomb', powerUpQty: 1, label: '200 Coins + Bomb' },
  { day: 4, coins: 250, powerUp: 'fire', powerUpQty: 1, label: '250 Coins + Fireball' },
  { day: 5, coins: 300, powerUp: 'lightning', powerUpQty: 1, label: '300 Coins + Lightning' },
  { day: 6, coins: 400, powerUp: 'extraShots', powerUpQty: 2, label: '400 Coins + 2x Extra Shots' },
  { day: 7, coins: 750, powerUp: 'colorChanger', powerUpQty: 3, label: '750 Coins + Jackpot Pack' },
];

interface DailyRewardsModalProps {
  progress: PlayerProgress;
  onClaim: (tier: DailyRewardTier) => void;
  onClose: () => void;
}

export const DailyRewardsModal: React.FC<DailyRewardsModalProps> = ({
  progress,
  onClaim,
  onClose,
}) => {
  const claimable = canClaimDailyReward(progress);
  const currentDayIndex = (progress.dailyRewards.streak % 7) + 1;
  const [justClaimedTier, setJustClaimedTier] = useState<DailyRewardTier | null>(null);

  const handleClaim = () => {
    if (!claimable) return;
    const tier = DAILY_REWARD_TIERS[currentDayIndex - 1];
    setJustClaimedTier(tier);
    onClaim(tier);
  };

  return (
    <div className="relative z-20 flex h-full w-full items-center justify-center p-4 sm:p-6">
      <div className="animate-pop-in flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-white/25 bg-[#1e103b]/94 shadow-2xl backdrop-blur-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/15 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 shadow">
              <Gift className="h-5 w-5 text-white" />
            </div>
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white leading-none">
                Daily Rewards
              </h2>
              <p className="text-xs text-pink-100/75 mt-1">
                Streak Day <span className="font-mono-num text-amber-300 font-bold">{progress.dailyRewards.streak}</span> · Return every day for bigger magic!
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Close Daily Rewards"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white transition hover:bg-rose-500/40 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Rewards Grid */}
        <div className="candy-scroll flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {justClaimedTier && (
            <div className="animate-pop-in flex items-center justify-between rounded-2xl border border-emerald-300/50 bg-emerald-500/20 px-4 py-3 text-emerald-100">
              <div className="flex items-center gap-2.5">
                <Sparkles className="h-5 w-5 text-amber-300 shrink-0" />
                <span className="text-sm font-bold">
                  Claimed Day {justClaimedTier.day} Reward: {justClaimedTier.label}!
                </span>
              </div>
              <Check className="h-5 w-5 text-emerald-300 shrink-0" />
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {DAILY_REWARD_TIERS.map((tier) => {
              const isPast = !claimable
                ? tier.day <= progress.dailyRewards.streak
                : tier.day < currentDayIndex;
              const isToday = claimable && tier.day === currentDayIndex;
              const isJackpot = tier.day === 7;

              return (
                <div
                  key={tier.day}
                  className={`relative flex flex-col items-center justify-between rounded-2xl border p-3.5 text-center transition ${
                    isJackpot ? 'col-span-2 sm:col-span-2' : ''
                  } ${
                    isToday
                      ? 'border-amber-300 bg-gradient-to-b from-amber-400/25 to-pink-500/30 shadow-[0_0_24px_rgba(251,191,36,0.35)] scale-[1.02]'
                      : isPast
                      ? 'border-emerald-400/40 bg-emerald-500/15 opacity-80'
                      : 'border-white/15 bg-white/8'
                  }`}
                >
                  <div className="flex w-full items-center justify-between text-xs font-bold">
                    <span className={isToday ? 'text-amber-300' : 'text-pink-100/80'}>
                      Day {tier.day}
                    </span>
                    {isPast && <Check className="h-4 w-4 text-emerald-300" />}
                    {isToday && <Sparkles className="h-4 w-4 text-amber-300" />}
                  </div>

                  <div className="my-2.5 flex items-center justify-center gap-2">
                    <div className="flex items-center gap-1 rounded-xl bg-amber-400/20 px-2.5 py-1.5 border border-amber-300/30">
                      <Coins className="h-4 w-4 text-amber-300" />
                      <span className="font-mono-num text-sm font-bold text-amber-200">
                        +{tier.coins}
                      </span>
                    </div>
                    {tier.powerUp && (
                      <div className="flex items-center gap-1">
                        <BubblePreviewIcon special={tier.powerUp} size={34} />
                        {tier.powerUpQty && tier.powerUpQty > 1 && (
                          <span className="font-mono-num text-xs font-bold text-white">
                            x{tier.powerUpQty}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="text-[11px] font-semibold text-white/85">
                    {isJackpot ? 'Grand Day 7 Bonus · +2 All Boosters' : tier.label}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/15 px-6 py-4">
          <div className="flex items-center gap-2 text-xs text-pink-100/80">
            <Calendar className="h-4 w-4 text-teal-300" />
            <span>
              {claimable
                ? `Day ${currentDayIndex} gift is ready to claim!`
                : 'Today’s reward claimed. Come back tomorrow!'}
            </span>
          </div>

          <button
            disabled={!claimable}
            onClick={handleClaim}
            className={`candy-btn-sheen rounded-2xl px-7 py-3 font-display text-lg font-bold shadow-lg transition ${
              claimable
                ? 'border border-white/50 bg-gradient-to-b from-amber-400 to-orange-500 text-white hover:scale-[1.03] active:scale-95 cursor-pointer'
                : 'border border-white/15 bg-white/10 text-white/50 cursor-not-allowed'
            }`}
          >
            {claimable ? 'Claim Reward' : 'Claimed Today'}
          </button>
        </div>
      </div>
    </div>
  );
};
