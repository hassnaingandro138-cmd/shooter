import React, { useState } from 'react';
import { ArrowLeft, Eye, Music, RotateCcw, Sparkles, Volume2, X } from 'lucide-react';
import { GameSettings } from '../types/game';

interface SettingsModalProps {
  settings: GameSettings;
  onUpdateSettings: (next: GameSettings) => void;
  onResetProgress: () => void;
  onClose: () => void;
  isModal?: boolean;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  onUpdateSettings,
  onResetProgress,
  onClose,
  isModal = false,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  const toggle = (key: keyof GameSettings) => {
    onUpdateSettings({
      ...settings,
      [key]: !settings[key],
    });
  };

  return (
    <div
      className={`${
        isModal
          ? 'fixed inset-0 z-50 flex items-center justify-center bg-[#100724]/80 p-4 backdrop-blur-sm'
          : 'relative z-20 flex h-full w-full flex-col items-center justify-center p-4 sm:p-8'
      }`}
    >
      <div className="animate-pop-in flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-3xl border border-white/25 bg-[#1e103b]/94 shadow-2xl backdrop-blur-xl">
        {/* Header */}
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
              Game Settings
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

        <div className="candy-scroll flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {/* Music Toggle + Volume */}
          <div className="rounded-2xl border border-white/15 bg-white/8 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Music className="h-5 w-5 text-pink-300" />
                <div>
                  <div className="font-semibold text-white text-sm">Background Music</div>
                  <div className="text-xs text-pink-100/70">Cheerful candy-world melody</div>
                </div>
              </div>
              <button
                onClick={() => toggle('musicEnabled')}
                className={`min-w-[68px] rounded-xl px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                  settings.musicEnabled
                    ? 'bg-emerald-500 text-white shadow-md'
                    : 'bg-white/15 text-white/70'
                }`}
              >
                {settings.musicEnabled ? 'ON' : 'OFF'}
              </button>
            </div>
            {settings.musicEnabled && (
              <div className="flex items-center gap-3 pt-1">
                <span className="text-xs text-white/75 w-14">Volume</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(settings.musicVolume * 100)}
                  onChange={(e) =>
                    onUpdateSettings({
                      ...settings,
                      musicVolume: Number(e.target.value) / 100,
                    })
                  }
                  className="flex-1 accent-pink-400 cursor-pointer"
                />
                <span className="font-mono-num text-xs text-pink-200 w-9 text-right">
                  {Math.round(settings.musicVolume * 100)}%
                </span>
              </div>
            )}
          </div>

          {/* SFX Toggle + Volume */}
          <div className="rounded-2xl border border-white/15 bg-white/8 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Volume2 className="h-5 w-5 text-teal-300" />
                <div>
                  <div className="font-semibold text-white text-sm">Sound Effects</div>
                  <div className="text-xs text-pink-100/70">Bubble pops, bounces &amp; power-ups</div>
                </div>
              </div>
              <button
                onClick={() => toggle('sfxEnabled')}
                className={`min-w-[68px] rounded-xl px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                  settings.sfxEnabled
                    ? 'bg-emerald-500 text-white shadow-md'
                    : 'bg-white/15 text-white/70'
                }`}
              >
                {settings.sfxEnabled ? 'ON' : 'OFF'}
              </button>
            </div>
            {settings.sfxEnabled && (
              <div className="flex items-center gap-3 pt-1">
                <span className="text-xs text-white/75 w-14">Volume</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(settings.sfxVolume * 100)}
                  onChange={(e) =>
                    onUpdateSettings({
                      ...settings,
                      sfxVolume: Number(e.target.value) / 100,
                    })
                  }
                  className="flex-1 accent-teal-400 cursor-pointer"
                />
                <span className="font-mono-num text-xs text-teal-200 w-9 text-right">
                  {Math.round(settings.sfxVolume * 100)}%
                </span>
              </div>
            )}
          </div>

          {/* Aim Trajectory Length */}
          <div className="rounded-2xl border border-white/15 bg-white/8 p-4 flex items-center justify-between gap-3">
            <div>
              <div className="font-semibold text-white text-sm">Aim Trajectory Guide</div>
              <div className="text-xs text-pink-100/70">Choose full bounce preview or short guide</div>
            </div>
            <div className="flex items-center rounded-xl bg-black/30 p-1">
              <button
                onClick={() => onUpdateSettings({ ...settings, aimAssist: 'short' })}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  settings.aimAssist === 'short'
                    ? 'bg-pink-500 text-white'
                    : 'text-white/70 hover:text-white'
                }`}
              >
                Short
              </button>
              <button
                onClick={() => onUpdateSettings({ ...settings, aimAssist: 'full' })}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  settings.aimAssist === 'full'
                    ? 'bg-pink-500 text-white'
                    : 'text-white/70 hover:text-white'
                }`}
              >
                Full
              </button>
            </div>
          </div>

          {/* Accessibility & Visuals */}
          <div className="rounded-2xl border border-white/15 bg-white/8 p-4 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Eye className="h-5 w-5 text-amber-300" />
                <div>
                  <div className="font-semibold text-white text-sm">Colorblind Symbols</div>
                  <div className="text-xs text-pink-100/70">Draw distinct shapes inside each bubble</div>
                </div>
              </div>
              <button
                onClick={() => toggle('colorblindSymbols')}
                className={`min-w-[68px] rounded-xl px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                  settings.colorblindSymbols
                    ? 'bg-emerald-500 text-white'
                    : 'bg-white/15 text-white/70'
                }`}
              >
                {settings.colorblindSymbols ? 'ON' : 'OFF'}
              </button>
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-white/10 pt-3">
              <div className="flex items-center gap-2.5">
                <Sparkles className="h-5 w-5 text-violet-300" />
                <div>
                  <div className="font-semibold text-white text-sm">Reduced Motion</div>
                  <div className="text-xs text-pink-100/70">Minimize background orbs &amp; screen shake</div>
                </div>
              </div>
              <button
                onClick={() => toggle('reducedEffects')}
                className={`min-w-[68px] rounded-xl px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                  settings.reducedEffects
                    ? 'bg-emerald-500 text-white'
                    : 'bg-white/15 text-white/70'
                }`}
              >
                {settings.reducedEffects ? 'ON' : 'OFF'}
              </button>
            </div>
          </div>

          {/* Reset Saved Progress */}
          <div className="rounded-2xl border border-rose-400/25 bg-rose-500/10 p-4">
            {!confirmReset ? (
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="font-semibold text-rose-100 text-sm">Reset Saved Progress</div>
                  <div className="text-xs text-rose-200/75">Clears scores, stars &amp; unlocked levels</div>
                </div>
                <button
                  onClick={() => setConfirmReset(true)}
                  className="flex items-center gap-1.5 rounded-xl border border-rose-300/35 bg-rose-500/25 px-3.5 py-2 text-xs font-bold text-rose-100 transition hover:bg-rose-500/45 cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset</span>
                </button>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-semibold text-rose-100">
                  Erase all level stars and high scores?
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setConfirmReset(false)}
                    className="rounded-lg bg-white/15 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/25 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      onResetProgress();
                      setConfirmReset(false);
                    }}
                    className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-500 cursor-pointer"
                  >
                    Confirm Reset
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Done */}
        <div className="border-t border-white/15 px-6 py-4 flex justify-end">
          <button
            onClick={onClose}
            className="candy-btn-sheen rounded-xl border border-white/40 bg-gradient-to-b from-pink-400 to-rose-600 px-6 py-2.5 font-display text-lg font-bold text-white shadow-lg transition hover:scale-[1.03] active:scale-95 cursor-pointer"
          >
            Save &amp; Close
          </button>
        </div>
      </div>
    </div>
  );
};
