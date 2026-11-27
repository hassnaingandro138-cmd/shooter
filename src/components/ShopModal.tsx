import React, { useState } from 'react';
import { Coins, ShoppingBag, Sparkles, X } from 'lucide-react';
import { PlayerProgress, PowerUpType } from '../types/game';
import { BubblePreviewIcon } from './BubblePreviewIcon';

export interface ShopItem {
  id: PowerUpType | 'bundle';
  name: string;
  description: string;
  price: number;
  badge?: string;
}

export const SHOP_ITEMS: ShopItem[] = [
  {
    id: 'rainbow',
    name: 'Rainbow Bubble',
    description: 'Matches and pops any connected color cluster.',
    price: 80,
  },
  {
    id: 'bomb',
    name: 'Bomb Bubble',
    description: 'Blasts away all surrounding bubbles in a 2-ring radius.',
    price: 90,
  },
  {
    id: 'fire',
    name: 'Fireball',
    description: 'Incinerates up to 6 bubbles straight along its path.',
    price: 100,
  },
  {
    id: 'lightning',
    name: 'Lightning Strike',
    description: 'Zaps and clears an entire horizontal row.',
    price: 110,
  },
  {
    id: 'extraShots',
    name: 'Extra Shots (+5)',
    description: 'Instantly adds 5 extra shots during any level.',
    price: 75,
  },
  {
    id: 'colorChanger',
    name: 'Color Changer',
    description: 'Switch your launcher bubble to any color on the board.',
    price: 60,
  },
  {
    id: 'bundle',
    name: 'Grand Magic Bundle',
    description: 'Includes +1 of every single power-up at 25% savings!',
    price: 380,
    badge: 'Best Value',
  },
];

interface ShopModalProps {
  progress: PlayerProgress;
  onBuy: (item: ShopItem) => void;
  onClose: () => void;
}

export const ShopModal: React.FC<ShopModalProps> = ({ progress, onBuy, onClose }) => {
  const [boughtNotice, setBoughtNotice] = useState<string | null>(null);

  const handlePurchase = (item: ShopItem) => {
    if (progress.coins < item.price) return;
    onBuy(item);
    setBoughtNotice(`Purchased ${item.name}!`);
    window.setTimeout(() => setBoughtNotice(null), 1800);
  };

  return (
    <div className="relative z-20 flex h-full w-full items-center justify-center p-4 sm:p-6">
      <div className="animate-pop-in flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-white/25 bg-[#1e103b]/94 shadow-2xl backdrop-blur-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/15 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-pink-400 to-rose-500 shadow">
              <ShoppingBag className="h-5 w-5 text-white" />
            </div>
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white leading-none">
                Candy Magic Shop
              </h2>
              <p className="text-xs text-pink-100/75 mt-1">
                Stock up on power-ups using coins earned in levels
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 rounded-2xl border border-amber-300/40 bg-amber-400/20 px-3.5 py-1.5">
              <Coins className="h-4 w-4 text-amber-300" />
              <span className="font-mono-num text-sm font-bold text-amber-200">
                {progress.coins.toLocaleString()}
              </span>
            </div>

            <button
              onClick={onClose}
              aria-label="Close Shop"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white transition hover:bg-rose-500/40 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Inventory & Items */}
        <div className="candy-scroll flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {boughtNotice && (
            <div className="animate-pop-in flex items-center gap-2 rounded-2xl border border-emerald-300/45 bg-emerald-500/20 px-4 py-2.5 text-sm font-bold text-emerald-100">
              <Sparkles className="h-4 w-4 text-amber-300" />
              <span>{boughtNotice}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {SHOP_ITEMS.map((item) => {
              const canAfford = progress.coins >= item.price;
              const owned =
                item.id === 'bundle'
                  ? null
                  : progress.powerUpInventory[item.id];
              const isBundle = item.id === 'bundle';

              return (
                <div
                  key={item.id}
                  className={`flex items-center justify-between gap-3 rounded-2xl border p-4 transition ${
                    isBundle
                      ? 'sm:col-span-2 border-amber-300/50 bg-gradient-to-r from-amber-500/18 via-pink-500/18 to-violet-500/18'
                      : 'border-white/15 bg-white/8'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <BubblePreviewIcon
                      special={item.id === 'bundle' ? 'rainbow' : item.id}
                      size={46}
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-display text-base font-bold text-white truncate">
                          {item.name}
                        </span>
                        {owned !== null && (
                          <span className="font-mono-num text-xs font-semibold text-teal-200">
                            · Owned {owned}
                          </span>
                        )}
                        {item.badge && (
                          <span className="text-xs font-bold text-amber-300">
                            · {item.badge}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-pink-100/80 mt-0.5 leading-snug">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  <button
                    disabled={!canAfford}
                    onClick={() => handlePurchase(item)}
                    className={`flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-xl px-4 py-2 text-xs sm:text-sm font-bold shadow transition whitespace-nowrap ${
                      canAfford
                        ? 'border border-white/40 bg-gradient-to-b from-amber-400 to-orange-500 text-white hover:scale-[1.03] active:scale-95 cursor-pointer'
                        : 'border border-white/10 bg-white/10 text-white/40 cursor-not-allowed'
                    }`}
                  >
                    <Coins className="h-3.5 w-3.5" />
                    <span className="font-mono-num">{item.price}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
