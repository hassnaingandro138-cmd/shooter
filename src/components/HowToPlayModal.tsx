import React from 'react';
import { ArrowLeft, MousePointerClick, Repeat, Sparkles, X } from 'lucide-react';
import { BubblePreviewIcon } from './BubblePreviewIcon';

interface HowToPlayModalProps {
  onClose: () => void;
  isModal?: boolean;
}

const POWER_UPS = [
  {
    special: 'rainbow' as const,
    name: 'Rainbow Bubble',
    desc: 'Matches and pops any color cluster it touches — perfect for tricky pockets!',
  },
  {
    special: 'bomb' as const,
    name: 'Bomb Bubble',
    desc: 'Detonates on impact, blasting away surrounding bubbles in a wide radius.',
  },
  {
    special: 'fire' as const,
    name: 'Fireball',
    desc: 'Blazes straight through up to 6 bubbles along its trajectory before vanishing.',
  },
  {
    special: 'lightning' as const,
    name: 'Lightning Strike',
    desc: 'Strikes horizontally across the board, zapping every bubble in that row.',
  },
  {
    special: 'extraShots' as const,
    name: 'Extra Shots (+5)',
    desc: 'Adds 5 extra shots immediately so you can finish tough levels.',
  },
  {
    special: 'colorChanger' as const,
    name: 'Color Changer',
    desc: 'Switch your current launcher bubble to any color remaining on the board.',
  },
  {
    special: 'star' as const,
    name: 'Star Bubble (On Board)',
    desc: 'Pop or drop Star bubbles inside levels for +500 bonus points and +2 shots!',
  },
];

export const HowToPlayModal: React.FC<HowToPlayModalProps> = ({ onClose, isModal = false }) => {
  return (
    <div
      className={`${
        isModal
          ? 'fixed inset-0 z-50 flex items-center justify-center bg-[#100724]/80 p-4 backdrop-blur-sm'
          : 'relative z-20 flex h-full w-full flex-col items-center justify-center p-4 sm:p-8'
      }`}
    >
      <div className="animate-pop-in flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-white/25 bg-[#1e103b]/94 shadow-2xl backdrop-blur-xl">
        <div className="flex items-center justify-between border-b border-white/15 px-6 py-4">
          <div className="flex items-center gap-3">
            {!isModal && (
              <button
                onClick={onClose}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white transition hover:bg-pink-500/40 cursor-pointer"
                aria-label="Back"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
            )}
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
              How to Play
            </h2>
          </div>

          <button
            onClick={onClose}
            aria-label="Close"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white transition hover:bg-rose-500/40 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="candy-scroll flex-1 overflow-y-auto px-6 py-5 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="rounded-2xl border border-white/15 bg-white/8 p-4">
              <div className="mb-2 flex items-center gap-2 text-pink-300 font-semibold text-sm">
                <MousePointerClick className="h-4 w-4 shrink-0" />
                <span>Aim &amp; Shoot</span>
              </div>
              <p className="text-xs sm:text-sm text-pink-100/85 leading-relaxed">
                Move your mouse or drag your finger to aim. Bounce shots off the left and right crystal walls to reach high pockets.
              </p>
            </div>

            <div className="rounded-2xl border border-white/15 bg-white/8 p-4">
              <div className="mb-2 flex items-center gap-2 text-teal-300 font-semibold text-sm">
                <Sparkles className="h-4 w-4 shrink-0" />
                <span>Match 3 &amp; Drop</span>
              </div>
              <p className="text-xs sm:text-sm text-pink-100/85 leading-relaxed">
                Connect 3 or more matching bubbles to pop them! Any cluster left floating drops naturally for huge combo &amp; coin bonuses.
              </p>
            </div>

            <div className="rounded-2xl border border-white/15 bg-white/8 p-4">
              <div className="mb-2 flex items-center gap-2 text-amber-300 font-semibold text-sm">
                <Repeat className="h-4 w-4 shrink-0" />
                <span>Swap, Coins &amp; Shop</span>
              </div>
              <p className="text-xs sm:text-sm text-pink-100/85 leading-relaxed">
                Click the Next Bubble cradle (or press Space) to swap. Earn coins from levels, daily rewards &amp; badges to stock up in the Shop!
              </p>
            </div>
          </div>

          <div>
            <h3 className="font-display text-xl font-bold text-white mb-3">
              Magical Power-Ups
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {POWER_UPS.map((p) => (
                <div
                  key={p.special}
                  className="flex items-center gap-3.5 rounded-2xl border border-white/15 bg-white/8 p-3.5"
                >
                  <BubblePreviewIcon special={p.special} color="yellow" size={44} />
                  <div>
                    <div className="font-display text-base font-bold text-white">
                      {p.name}
                    </div>
                    <p className="text-xs text-pink-100/80 leading-snug mt-0.5">
                      {p.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="border-t border-white/15 px-6 py-4 flex justify-end">
          <button
            onClick={onClose}
            className="candy-btn-sheen rounded-xl border border-white/40 bg-gradient-to-b from-pink-400 to-rose-600 px-6 py-2.5 font-display text-lg font-bold text-white shadow-lg transition hover:scale-[1.03] active:scale-95 cursor-pointer"
          >
            Got It!
          </button>
        </div>
      </div>
    </div>
  );
};
