import React, { useState } from 'react';
import { Award, Check, Coins, Crown, Gem, Moon, Sparkles, Star, Trophy, X } from 'lucide-react';
import { ACHIEVEMENTS } from '../data/achievements';
import { AvatarId, PlayerProfile, PlayerProgress } from '../types/game';

interface ProfileModalProps {
  progress: PlayerProgress;
  onSaveProfile: (profile: PlayerProfile) => void;
  onClose: () => void;
}

export const AVATAR_OPTIONS: Array<{
  id: AvatarId;
  label: string;
  gradient: string;
}> = [
  { id: 'star', label: 'Star', gradient: 'from-amber-400 to-orange-500' },
  { id: 'crown', label: 'Crown', gradient: 'from-pink-400 to-rose-600' },
  { id: 'gem', label: 'Gem', gradient: 'from-teal-400 to-cyan-600' },
  { id: 'moon', label: 'Moon', gradient: 'from-violet-400 to-indigo-600' },
  { id: 'strawberry', label: 'Candy', gradient: 'from-rose-400 to-pink-600' },
  { id: 'butterfly', label: 'Magic', gradient: 'from-fuchsia-400 to-purple-600' },
];

export function renderAvatarIcon(avatar: AvatarId, className = 'h-6 w-6 text-white') {
  switch (avatar) {
    case 'crown':
      return <Crown className={className} />;
    case 'gem':
      return <Gem className={className} />;
    case 'moon':
      return <Moon className={className} />;
    case 'strawberry':
      return <Sparkles className={className} />;
    case 'butterfly':
      return <Award className={className} />;
    default:
      return <Star className={`${className} fill-white`} />;
  }
}

export function getPlayerTitle(progress: PlayerProgress): string {
  const stars = Object.values(progress.levelStars).reduce((a, b) => a + b, 0);
  if (stars >= 110) return 'Rainbow Monarch';
  if (stars >= 65) return 'Citadel Archmage';
  if (stars >= 30) return 'Crystal Shooter';
  if (stars >= 10) return 'Candy Explorer';
  return 'Sugar Apprentice';
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  progress,
  onSaveProfile,
  onClose,
}) => {
  const [name, setName] = useState(progress.profile.name);
  const [avatar, setAvatar] = useState<AvatarId>(progress.profile.avatar);

  const totalStars = Object.values(progress.levelStars).reduce((a, b) => a + b, 0);
  const rankTitle = getPlayerTitle(progress);

  const handleSave = () => {
    onSaveProfile({
      name: name.trim() || 'Candy Star',
      avatar,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f0622]/80 p-4 backdrop-blur-sm">
      <div className="animate-pop-in w-full max-w-md overflow-hidden rounded-3xl border border-white/25 bg-[#1e103b]/96 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/15 px-6 py-4">
          <h2 className="font-display text-2xl font-bold text-white">Player Profile</h2>
          <button
            onClick={onClose}
            aria-label="Close Profile"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white hover:bg-rose-500/40 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Avatar Selection */}
          <div>
            <div className="text-xs font-semibold text-pink-200 mb-2">
              Choose Avatar · <span className="text-amber-300">{rankTitle}</span>
            </div>
            <div className="grid grid-cols-6 gap-2">
              {AVATAR_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => setAvatar(opt.id)}
                  title={opt.label}
                  className={`flex h-12 w-full items-center justify-center rounded-2xl bg-gradient-to-br ${opt.gradient} transition cursor-pointer ${
                    avatar === opt.id
                      ? 'ring-2 ring-white scale-108 shadow-lg'
                      : 'opacity-65 hover:opacity-100'
                  }`}
                >
                  {renderAvatarIcon(opt.id, 'h-5 w-5 text-white')}
                </button>
              ))}
            </div>
          </div>

          {/* Nickname Input */}
          <div>
            <label className="block text-xs font-semibold text-pink-200 mb-1.5">
              Player Name
            </label>
            <input
              type="text"
              maxLength={18}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Candy Star"
              className="w-full rounded-xl border border-white/20 bg-black/30 px-4 py-2.5 text-sm font-semibold text-white outline-none focus:border-pink-400"
            />
          </div>

          {/* Lifetime Stats */}
          <div className="grid grid-cols-2 gap-2.5 rounded-2xl border border-white/15 bg-white/6 p-3.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-white/70 flex items-center gap-1">
                <Trophy className="h-3.5 w-3.5 text-amber-300" /> Best
              </span>
              <span className="font-mono-num font-bold text-white">
                {progress.highScore.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-white/70 flex items-center gap-1">
                <Coins className="h-3.5 w-3.5 text-amber-300" /> Coins
              </span>
              <span className="font-mono-num font-bold text-amber-200">
                {progress.coins.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-white/70 flex items-center gap-1">
                <Star className="h-3.5 w-3.5 text-yellow-300" /> Stars
              </span>
              <span className="font-mono-num font-bold text-white">{totalStars}/150</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-white/70 flex items-center gap-1">
                <Award className="h-3.5 w-3.5 text-teal-300" /> Badges
              </span>
              <span className="font-mono-num font-bold text-white">
                {progress.unlockedAchievements.length}/{ACHIEVEMENTS.length}
              </span>
            </div>
            <div className="col-span-2 flex items-center justify-between border-t border-white/10 pt-2">
              <span className="text-white/70">Total Bubbles Popped</span>
              <span className="font-mono-num font-bold text-pink-200">
                {progress.totalPopped.toLocaleString()}
              </span>
            </div>
          </div>

          <button
            onClick={handleSave}
            className="candy-btn-sheen flex w-full min-h-[48px] items-center justify-center gap-2 rounded-2xl border border-white/45 bg-gradient-to-b from-pink-400 to-rose-600 font-display text-lg font-bold text-white shadow-lg transition hover:scale-[1.02] active:scale-95 cursor-pointer"
          >
            <Check className="h-5 w-5" />
            <span>Save Profile</span>
          </button>
        </div>
      </div>
    </div>
  );
};
