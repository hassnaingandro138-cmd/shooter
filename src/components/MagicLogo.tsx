import React from 'react';

interface MagicLogoProps {
  compact?: boolean;
}

export const MagicLogo: React.FC<MagicLogoProps> = ({ compact = false }) => {
  return (
    <div className={`relative inline-flex flex-col items-center select-none ${compact ? 'scale-90' : ''}`}>
      {/* Soft luminous aura behind logo */}
      <div
        className="pointer-events-none absolute -inset-4 rounded-full blur-2xl opacity-65"
        style={{
          background:
            'radial-gradient(circle, rgba(244,114,182,0.5) 0%, rgba(168,85,247,0.35) 50%, transparent 75%)',
        }}
      />

      <svg
        viewBox="0 0 540 165"
        className={`relative z-10 drop-shadow-[0_10px_24px_rgba(45,12,86,0.6)] ${
          compact ? 'w-[280px] sm:w-[340px]' : 'w-[330px] sm:w-[460px] md:w-[510px]'
        } h-auto`}
        role="img"
        aria-label="Bubble Pop Magic"
      >
        <defs>
          <linearGradient id="bubblePinkGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fff7fb" />
            <stop offset="35%" stopColor="#ff94cf" />
            <stop offset="82%" stopColor="#ec4899" />
            <stop offset="100%" stopColor="#be185d" />
          </linearGradient>

          <linearGradient id="popMintGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#f0fdfa" />
            <stop offset="38%" stopColor="#5eead4" />
            <stop offset="84%" stopColor="#14b8a6" />
            <stop offset="100%" stopColor="#0f766e" />
          </linearGradient>

          <linearGradient id="magicGoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fffbeb" />
            <stop offset="35%" stopColor="#fde047" />
            <stop offset="78%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#b45309" />
          </linearGradient>

          <radialGradient id="decoOrbPink" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#ffe4f3" />
            <stop offset="45%" stopColor="#f472b6" />
            <stop offset="100%" stopColor="#9d174d" />
          </radialGradient>

          <radialGradient id="decoOrbCyan" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#e0f2fe" />
            <stop offset="45%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#1d4ed8" />
          </radialGradient>

          <radialGradient id="decoOrbGold" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#fef9c3" />
            <stop offset="45%" stopColor="#facc15" />
            <stop offset="100%" stopColor="#b45309" />
          </radialGradient>
        </defs>

        {/* Decorative glossy mini orbs */}
        <g>
          <circle cx="46" cy="52" r="14" fill="url(#decoOrbCyan)" />
          <ellipse cx="41" cy="47" rx="5" ry="2.5" transform="rotate(-35 41 47)" fill="rgba(255,255,255,0.85)" />

          <circle cx="492" cy="48" r="16" fill="url(#decoOrbPink)" />
          <ellipse cx="486" cy="42" rx="6" ry="2.8" transform="rotate(-35 486 42)" fill="rgba(255,255,255,0.85)" />

          <circle cx="72" cy="126" r="10" fill="url(#decoOrbGold)" />
          <ellipse cx="68.5" cy="122.5" rx="3.6" ry="1.8" transform="rotate(-35 68.5 122.5)" fill="rgba(255,255,255,0.85)" />
        </g>

        {/* Sparkle 4-point stars */}
        <path d="M460 105 L464 115 L474 119 L464 123 L460 133 L456 123 L446 119 L456 115 Z" fill="#fef08a" />
        <path d="M98 22 L101 29 L108 32 L101 35 L98 42 L95 35 L88 32 L95 29 Z" fill="#ffffff" opacity="0.92" />
        <path d="M432 18 L434.5 24 L440.5 26.5 L434.5 29 L432 35 L429.5 29 L423.5 26.5 L429.5 24 Z" fill="#fbcfe8" />

        {/* Top row: BUBBLE POP */}
        <g transform="translate(270, 74)">
          <text
            textAnchor="middle"
            fontFamily="Fredoka, system-ui, sans-serif"
            fontWeight="700"
            fontSize="60"
            letterSpacing="1.5"
            fill="#3b0764"
            stroke="#3b0764"
            strokeWidth="12"
            strokeLinejoin="round"
            dy="5"
          >
            BUBBLE POP
          </text>
          <text
            textAnchor="middle"
            fontFamily="Fredoka, system-ui, sans-serif"
            fontWeight="700"
            fontSize="60"
            letterSpacing="1.5"
            fill="url(#bubblePinkGrad)"
            stroke="#ffffff"
            strokeWidth="4.5"
            strokeLinejoin="round"
          >
            BUBBLE <tspan fill="url(#popMintGrad)">POP</tspan>
          </text>
        </g>

        {/* Bottom row: MAGIC */}
        <g transform="translate(270, 142)">
          <text
            textAnchor="middle"
            fontFamily="Fredoka, system-ui, sans-serif"
            fontWeight="700"
            fontSize="56"
            letterSpacing="4"
            fill="#451a03"
            stroke="#451a03"
            strokeWidth="12"
            strokeLinejoin="round"
            dy="4"
          >
            MAGIC
          </text>
          <text
            textAnchor="middle"
            fontFamily="Fredoka, system-ui, sans-serif"
            fontWeight="700"
            fontSize="56"
            letterSpacing="4"
            fill="url(#magicGoldGrad)"
            stroke="#fffbeb"
            strokeWidth="4"
            strokeLinejoin="round"
          >
            MAGIC
          </text>
        </g>
      </svg>
    </div>
  );
};
