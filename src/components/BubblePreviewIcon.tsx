import React from 'react';
import { BubbleColor, PowerUpType, SpecialBubbleType } from '../types/game';

interface BubblePreviewIconProps {
  special: SpecialBubbleType | PowerUpType;
  color?: BubbleColor;
  size?: number;
}

export const BubblePreviewIcon: React.FC<BubblePreviewIconProps> = ({
  special,
  color = 'pink',
  size = 40,
}) => {
  const uid = React.useId();

  const colorMap: Record<BubbleColor, [string, string, string]> = {
    pink: ['#ffd6ec', '#f45ba8', '#a81260'],
    purple: ['#edd9ff', '#a855f7', '#581c87'],
    blue: ['#d8eeff', '#3b82f6', '#1d4ed8'],
    turquoise: ['#d3fff9', '#14b8a6', '#0f766e'],
    yellow: ['#fffad1', '#facc15', '#b45309'],
    orange: ['#ffe8d1', '#fb923c', '#c2410c'],
    green: ['#dcfce7', '#22c55e', '#15803d'],
  };

  const [c0, c1, c2] = colorMap[color];

  return (
    <svg width={size} height={size} viewBox="0 0 48 48" className="shrink-0 drop-shadow-md">
      <defs>
        <radialGradient id={`g-${uid}`} cx="33%" cy="30%" r="72%">
          {special === 'rainbow' || special === 'colorChanger' ? (
            <>
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="30%" stopColor="#f472b6" />
              <stop offset="60%" stopColor="#38bdf8" />
              <stop offset="85%" stopColor="#facc15" />
              <stop offset="100%" stopColor="#a855f7" />
            </>
          ) : special === 'bomb' ? (
            <>
              <stop offset="0%" stopColor="#94a3b8" />
              <stop offset="35%" stopColor="#3b2d59" />
              <stop offset="85%" stopColor="#18102b" />
              <stop offset="100%" stopColor="#f43f5e" />
            </>
          ) : special === 'fire' ? (
            <>
              <stop offset="0%" stopColor="#fff7cc" />
              <stop offset="38%" stopColor="#fb923c" />
              <stop offset="80%" stopColor="#dc2626" />
              <stop offset="100%" stopColor="#fef08a" />
            </>
          ) : special === 'lightning' ? (
            <>
              <stop offset="0%" stopColor="#ecfeff" />
              <stop offset="35%" stopColor="#38bdf8" />
              <stop offset="82%" stopColor="#4338ca" />
              <stop offset="100%" stopColor="#a5f3fc" />
            </>
          ) : special === 'extraShots' ? (
            <>
              <stop offset="0%" stopColor="#ecfdf5" />
              <stop offset="38%" stopColor="#34d399" />
              <stop offset="85%" stopColor="#059669" />
              <stop offset="100%" stopColor="#a7f3d0" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor={c0} />
              <stop offset="40%" stopColor={c1} />
              <stop offset="92%" stopColor={c2} />
              <stop offset="100%" stopColor={c0} />
            </>
          )}
        </radialGradient>
      </defs>

      <circle
        cx="24"
        cy="24"
        r="20"
        fill={`url(#g-${uid})`}
        stroke="rgba(255,255,255,0.7)"
        strokeWidth="1.5"
      />

      {special === 'star' && (
        <polygon
          points="24,13 27,20 35,21 29,26 30.5,34 24,30 17.5,34 19,26 13,21 21,20"
          fill="#fef9c3"
        />
      )}
      {special === 'bomb' && (
        <polygon
          points="24,14 26.5,20.5 33,20.5 28,25 30,32 24,28 18,32 20,25 15,20.5 21.5,20.5"
          fill="#fde047"
        />
      )}
      {special === 'fire' && (
        <path
          d="M24 12 C32 20, 32 32, 24 35 C16 32, 16 20, 24 12 Z"
          fill="#fffbeb"
          opacity="0.92"
        />
      )}
      {special === 'lightning' && (
        <polygon points="27,12 18,25 24,25 21,36 30,22 24,22" fill="#fef08a" />
      )}
      {special === 'extraShots' && (
        <text
          x="24"
          y="29"
          textAnchor="middle"
          fontFamily="Fredoka, sans-serif"
          fontWeight="700"
          fontSize="16"
          fill="#ffffff"
          stroke="#065f46"
          strokeWidth="1.5"
        >
          +5
        </text>
      )}
      {special === 'colorChanger' && (
        <path
          d="M17 20 A8 8 0 0 1 31 20 M31 28 A8 8 0 0 1 17 28"
          fill="none"
          stroke="#ffffff"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      )}

      {/* Glossy top-left highlight */}
      <ellipse
        cx="17"
        cy="15"
        rx="6.5"
        ry="3.2"
        transform="rotate(-35 17 15)"
        fill="rgba(255,255,255,0.8)"
      />
      <circle cx="31" cy="31" r="2.2" fill="rgba(255,255,255,0.45)" />
    </svg>
  );
};
