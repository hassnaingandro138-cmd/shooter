import React, { useEffect, useState } from 'react';
import { MagicLogo } from './MagicLogo';

interface SplashScreenProps {
  onComplete: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(12);

  useEffect(() => {
    const start = performance.now();
    const duration = 1350;
    let rafId = 0;

    const tick = (now: number) => {
      const pct = Math.min(100, 12 + ((now - start) / duration) * 88);
      setProgress(pct);
      if (pct >= 100) {
        onComplete();
        return;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [onComplete]);

  return (
    <div
      onClick={onComplete}
      className="relative z-30 flex h-full w-full flex-col items-center justify-center px-6 text-center cursor-pointer"
    >
      <div className="animate-pop-in flex flex-col items-center">
        <div className="animate-float-slow">
          <MagicLogo />
        </div>

        <p className="mt-3 font-display text-lg sm:text-xl font-semibold text-pink-100 drop-shadow">
          Candy Kingdom Arcade
        </p>

        {/* Glossy Loading Progress Bar */}
        <div className="mt-8 w-64 sm:w-80">
          <div className="h-3.5 w-full overflow-hidden rounded-full border border-white/30 bg-[#1a0d36]/75 p-0.5 shadow-inner">
            <div
              className="h-full rounded-full bg-gradient-to-r from-pink-400 via-amber-300 to-teal-300 transition-[width] duration-75"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="mt-2.5 text-xs font-medium text-white/75">
            Polishing magic bubbles... Tap anywhere to enter
          </p>
        </div>
      </div>
    </div>
  );
};
