import {
  BubbleColor,
  ConfettiPiece,
  FallingBubble,
  FloatingText,
  LightningArc,
  Particle,
  PopBurst,
  ProjectileBubble,
  SpecialBubbleType,
} from '../types/game';
import { BUBBLE_RADIUS, BOARD_WIDTH, LAUNCHER_X, LAUNCHER_Y } from './hexGrid';

export interface BubblePalette {
  core: string;
  mid: string;
  edge: string;
  rim: string;
  glow: string;
  label: string;
}

export const BUBBLE_PALETTES: Record<BubbleColor, BubblePalette> = {
  pink: {
    core: '#ffd6ec',
    mid: '#f45ba8',
    edge: '#a81260',
    rim: '#ff9cd2',
    glow: 'rgba(244, 91, 168, 0.55)',
    label: 'Strawberry Pink',
  },
  purple: {
    core: '#edd9ff',
    mid: '#a855f7',
    edge: '#581c87',
    rim: '#d8b4fe',
    glow: 'rgba(168, 85, 247, 0.55)',
    label: 'Grape Violet',
  },
  blue: {
    core: '#d8eeff',
    mid: '#3b82f6',
    edge: '#1d4ed8',
    rim: '#93c5fd',
    glow: 'rgba(59, 130, 246, 0.55)',
    label: 'Sky Sapphire',
  },
  turquoise: {
    core: '#d3fff9',
    mid: '#14b8a6',
    edge: '#0f766e',
    rim: '#5eead4',
    glow: 'rgba(20, 184, 166, 0.55)',
    label: 'Mint Lagoon',
  },
  yellow: {
    core: '#fffad1',
    mid: '#facc15',
    edge: '#b45309',
    rim: '#fef08a',
    glow: 'rgba(250, 204, 21, 0.55)',
    label: 'Lemon Gold',
  },
  orange: {
    core: '#ffe8d1',
    mid: '#fb923c',
    edge: '#c2410c',
    rim: '#fdba74',
    glow: 'rgba(251, 146, 60, 0.55)',
    label: 'Peach Tangerine',
  },
  green: {
    core: '#dcfce7',
    mid: '#22c55e',
    edge: '#15803d',
    rim: '#86efac',
    glow: 'rgba(34, 197, 94, 0.55)',
    label: 'Apple Mint',
  },
};

export function drawGlossyBubble(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  color: BubbleColor,
  special: SpecialBubbleType,
  time: number,
  options?: {
    colorblindSymbols?: boolean;
    flash?: number;
    alpha?: number;
    scale?: number;
  }
): void {
  const alpha = options?.alpha ?? 1;
  const scale = options?.scale ?? 1;
  const r = radius * scale;
  if (r <= 1 || alpha <= 0.01) return;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);

  // Soft 3D contact shadow underneath
  ctx.beginPath();
  ctx.arc(1.5, 3.2, r * 0.96, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(20, 10, 40, 0.34)';
  ctx.fill();

  const pal = BUBBLE_PALETTES[color];

  if (special === 'rainbow') {
    // Iridescent swirling rainbow orb
    const hueShift = (time * 90) % 360;
    const grad = ctx.createRadialGradient(-r * 0.32, -r * 0.32, r * 0.08, 0, 0, r);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.28, `hsl(${hueShift}, 95%, 72%)`);
    grad.addColorStop(0.62, `hsl(${(hueShift + 115) % 360}, 92%, 58%)`);
    grad.addColorStop(0.92, `hsl(${(hueShift + 230) % 360}, 88%, 45%)`);
    grad.addColorStop(1, `hsl(${(hueShift + 300) % 360}, 90%, 76%)`);

    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();

    // Subtle prism ring
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.stroke();
  } else if (special === 'bomb') {
    const grad = ctx.createRadialGradient(-r * 0.34, -r * 0.34, r * 0.08, 0, 0, r);
    grad.addColorStop(0, '#8b7fa8');
    grad.addColorStop(0.32, '#3b2d59');
    grad.addColorStop(0.82, '#18102b');
    grad.addColorStop(1, '#f43f5e');

    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.lineWidth = 1.8;
    ctx.strokeStyle = `rgba(251, 113, 133, ${0.55 + Math.sin(time * 8) * 0.35})`;
    ctx.stroke();

    // Glowing fuse star core
    drawMiniStar(ctx, 0, 1, r * 0.38, r * 0.17, 6, '#fde047', time * 2);
  } else if (special === 'fire') {
    const grad = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.08, 0, 0, r);
    grad.addColorStop(0, '#fff7cc');
    grad.addColorStop(0.35, '#fb923c');
    grad.addColorStop(0.75, '#dc2626');
    grad.addColorStop(1, '#fef08a');

    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.lineWidth = 1.8;
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.9)';
    ctx.stroke();

    // Flame inner emblem
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.48);
    ctx.quadraticCurveTo(r * 0.42, -r * 0.05, 0, r * 0.44);
    ctx.quadraticCurveTo(-r * 0.42, -r * 0.05, 0, -r * 0.48);
    ctx.fillStyle = 'rgba(255, 251, 204, 0.88)';
    ctx.fill();
  } else if (special === 'lightning') {
    const grad = ctx.createRadialGradient(-r * 0.32, -r * 0.32, r * 0.08, 0, 0, r);
    grad.addColorStop(0, '#ecfeff');
    grad.addColorStop(0.32, '#38bdf8');
    grad.addColorStop(0.78, '#4338ca');
    grad.addColorStop(1, '#a5f3fc');

    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.lineWidth = 1.8;
    ctx.strokeStyle = 'rgba(165, 243, 252, 0.92)';
    ctx.stroke();

    // Crisp lightning bolt icon inside
    ctx.beginPath();
    ctx.moveTo(r * 0.14, -r * 0.5);
    ctx.lineTo(-r * 0.22, r * 0.04);
    ctx.lineTo(r * 0.04, r * 0.04);
    ctx.lineTo(-r * 0.14, r * 0.5);
    ctx.lineTo(r * 0.26, -r * 0.04);
    ctx.lineTo(0, -r * 0.04);
    ctx.closePath();
    ctx.fillStyle = '#fef08a';
    ctx.fill();
  } else {
    // Classic 3D glossy candy bubble
    const grad = ctx.createRadialGradient(-r * 0.35, -r * 0.35, r * 0.06, 0, 0, r);
    grad.addColorStop(0, pal.core);
    grad.addColorStop(0.32, pal.mid);
    grad.addColorStop(0.84, pal.edge);
    grad.addColorStop(1, pal.rim);

    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();

    // Subtle inner rim highlight
    ctx.lineWidth = 1.1;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.36)';
    ctx.stroke();

    if (special === 'star') {
      // Golden rotating star emblem inside bubble
      drawMiniStar(ctx, 0, 0, r * 0.46, r * 0.21, 5, 'rgba(255, 252, 224, 0.95)', time * 1.4);
    } else if (options?.colorblindSymbols) {
      drawColorblindSymbol(ctx, color, r * 0.42);
    }
  }

  // Primary glossy top-left specular crescent reflection
  ctx.save();
  ctx.translate(-r * 0.33, -r * 0.36);
  ctx.rotate(-0.62);
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 0.34, r * 0.17, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
  ctx.fill();
  ctx.restore();

  // Secondary pinpoint specular dot
  ctx.beginPath();
  ctx.arc(r * 0.34, r * 0.36, r * 0.11, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.48)';
  ctx.fill();

  // Bottom bounce light arc
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.82, Math.PI * 0.18, Math.PI * 0.48);
  ctx.lineWidth = 2.1;
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.stroke();

  if (options?.flash && options.flash > 0) {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.85, options.flash)})`;
    ctx.fill();
  }

  ctx.restore();
}

function drawMiniStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  points: number,
  fill: string,
  rotation: number
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotation);
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const rad = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / points - Math.PI / 2;
    const px = Math.cos(angle) * rad;
    const py = Math.sin(angle) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();
}

function drawColorblindSymbol(
  ctx: CanvasRenderingContext2D,
  color: BubbleColor,
  s: number
): void {
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.lineWidth = 1.8;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  ctx.beginPath();
  switch (color) {
    case 'pink':
      // Heart
      ctx.moveTo(0, s * 0.65);
      ctx.bezierCurveTo(-s * 1.1, -s * 0.1, -s * 0.55, -s * 0.9, 0, -s * 0.25);
      ctx.bezierCurveTo(s * 0.55, -s * 0.9, s * 1.1, -s * 0.1, 0, s * 0.65);
      break;
    case 'purple':
      // Diamond
      ctx.moveTo(0, -s * 0.8);
      ctx.lineTo(s * 0.7, 0);
      ctx.lineTo(0, s * 0.8);
      ctx.lineTo(-s * 0.7, 0);
      ctx.closePath();
      break;
    case 'blue':
      // Triangle
      ctx.moveTo(0, -s * 0.75);
      ctx.lineTo(s * 0.72, s * 0.58);
      ctx.lineTo(-s * 0.72, s * 0.58);
      ctx.closePath();
      break;
    case 'turquoise':
      // Circle ring
      ctx.arc(0, 0, s * 0.6, 0, Math.PI * 2);
      break;
    case 'yellow':
      // Plus / Star cross
      ctx.moveTo(0, -s * 0.75);
      ctx.lineTo(0, s * 0.75);
      ctx.moveTo(-s * 0.75, 0);
      ctx.lineTo(s * 0.75, 0);
      break;
    case 'orange':
      // Square
      ctx.rect(-s * 0.55, -s * 0.55, s * 1.1, s * 1.1);
      break;
    case 'green':
      // Leaf / Moon arc
      ctx.moveTo(-s * 0.5, s * 0.5);
      ctx.quadraticCurveTo(-s * 0.4, -s * 0.6, s * 0.6, -s * 0.5);
      ctx.quadraticCurveTo(s * 0.4, s * 0.6, -s * 0.5, s * 0.5);
      break;
  }
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function drawCuteLauncher(
  ctx: CanvasRenderingContext2D,
  angle: number,
  recoil: number,
  activeColor: BubbleColor,
  activeSpecial: SpecialBubbleType,
  nextColor: BubbleColor,
  nextSpecial: SpecialBubbleType,
  time: number,
  colorblindSymbols: boolean
): void {
  // Fluffy pastel cloud cushion behind launcher
  ctx.save();
  const cloudY = LAUNCHER_Y + 34;
  const cloudPuffs = [
    { x: LAUNCHER_X - 68, y: cloudY + 4, r: 26 },
    { x: LAUNCHER_X - 36, y: cloudY - 4, r: 30 },
    { x: LAUNCHER_X, y: cloudY - 8, r: 34 },
    { x: LAUNCHER_X + 38, y: cloudY - 2, r: 29 },
    { x: LAUNCHER_X + 70, y: cloudY + 6, r: 24 },
  ];
  for (const p of cloudPuffs) {
    const cg = ctx.createRadialGradient(p.x - 6, p.y - 8, 4, p.x, p.y, p.r);
    cg.addColorStop(0, 'rgba(255, 250, 255, 0.96)');
    cg.addColorStop(0.7, 'rgba(249, 214, 245, 0.9)');
    cg.addColorStop(1, 'rgba(216, 180, 254, 0.72)');
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = cg;
    ctx.fill();
  }

  // Ornate glowing magic rune ring under cannon
  ctx.save();
  ctx.translate(LAUNCHER_X, LAUNCHER_Y);
  ctx.rotate(time * 0.35);
  ctx.beginPath();
  ctx.arc(0, 0, 34, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(253, 224, 71, 0.55)';
  ctx.lineWidth = 2;
  ctx.setLineDash([7, 7]);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Rotating pastel-gold candy cannon barrel
  ctx.save();
  ctx.translate(LAUNCHER_X, LAUNCHER_Y);
  ctx.rotate(angle + Math.PI / 2);
  const barrelOffset = recoil * 10;

  // Cannon barrel body
  const barrelGrad = ctx.createLinearGradient(-18, 0, 18, 0);
  barrelGrad.addColorStop(0, '#c084fc');
  barrelGrad.addColorStop(0.35, '#fdf2f8');
  barrelGrad.addColorStop(0.65, '#f9a8d4');
  barrelGrad.addColorStop(1, '#9333ea');

  ctx.beginPath();
  ctx.roundRect(-16, -48 + barrelOffset, 32, 46, 12);
  ctx.fillStyle = barrelGrad;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
  ctx.stroke();

  // Golden crown muzzle rim
  const rimGrad = ctx.createLinearGradient(-22, 0, 22, 0);
  rimGrad.addColorStop(0, '#f59e0b');
  rimGrad.addColorStop(0.5, '#fef08a');
  rimGrad.addColorStop(1, '#d97706');
  ctx.beginPath();
  ctx.roundRect(-21, -54 + barrelOffset, 42, 12, 6);
  ctx.fillStyle = rimGrad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();

  // Crystal pedestal base
  const baseGrad = ctx.createRadialGradient(LAUNCHER_X - 8, LAUNCHER_Y - 6, 4, LAUNCHER_X, LAUNCHER_Y, 30);
  baseGrad.addColorStop(0, '#ffffff');
  baseGrad.addColorStop(0.4, '#f472b6');
  baseGrad.addColorStop(1, '#7e22ce');
  ctx.beginPath();
  ctx.arc(LAUNCHER_X, LAUNCHER_Y, 27, 0, Math.PI * 2);
  ctx.fillStyle = baseGrad;
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = 'rgba(254, 240, 138, 0.9)';
  ctx.stroke();

  // Loaded bubble sitting inside launcher
  drawGlossyBubble(ctx, LAUNCHER_X, LAUNCHER_Y, BUBBLE_RADIUS * 0.96, activeColor, activeSpecial, time, {
    colorblindSymbols,
  });

  // Next Bubble Preview Cradle (bottom-left of launcher)
  const previewX = LAUNCHER_X - 86;
  const previewY = LAUNCHER_Y + 6;
  ctx.beginPath();
  ctx.arc(previewX, previewY, 24, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(30, 15, 62, 0.62)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(244, 180, 255, 0.72)';
  ctx.stroke();

  drawGlossyBubble(ctx, previewX, previewY, BUBBLE_RADIUS * 0.76, nextColor, nextSpecial, time, {
    colorblindSymbols,
  });

  // Subtle swap curved arrow cue between preview & launcher
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(LAUNCHER_X - 44, LAUNCHER_Y + 4, 14, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

export function drawAimLine(
  ctx: CanvasRenderingContext2D,
  points: Array<{ x: number; y: number }>,
  activeColor: BubbleColor,
  special: SpecialBubbleType,
  time: number
): void {
  if (points.length < 2) return;
  const pal = BUBBLE_PALETTES[activeColor];

  ctx.save();
  // Walk polyline and place glowing animated pearls every 18px
  let carry = (time * 48) % 18;
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const segLen = Math.hypot(dx, dy);
    if (segLen < 0.001) continue;
    const ux = dx / segLen;
    const uy = dy / segLen;

    let d = carry;
    while (d <= segLen) {
      const px = a.x + ux * d;
      const py = a.y + uy * d;
      ctx.beginPath();
      ctx.arc(px, py, 3.6, 0, Math.PI * 2);
      ctx.fillStyle = special === 'rainbow' ? '#ffffff' : pal.core;
      ctx.shadowColor = special === 'rainbow' ? '#f472b6' : pal.mid;
      ctx.shadowBlur = 8;
      ctx.fill();
      d += 18;
    }
    carry = d - segLen;
  }

  // Target reticle ring at impact point
  const end = points[points.length - 1];
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.arc(end.x, end.y, BUBBLE_RADIUS * 0.72, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 5]);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

export function drawEffects(
  ctx: CanvasRenderingContext2D,
  projectile: ProjectileBubble | null,
  falling: FallingBubble[],
  popBursts: PopBurst[],
  particles: Particle[],
  lightningArcs: LightningArc[],
  floatingTexts: FloatingText[],
  confetti: ConfettiPiece[],
  time: number,
  colorblindSymbols: boolean
): void {
  // Projectile trail & bubble
  if (projectile) {
    for (const t of projectile.trail) {
      ctx.beginPath();
      ctx.arc(t.x, t.y, BUBBLE_RADIUS * 0.45 * t.alpha, 0, Math.PI * 2);
      ctx.fillStyle =
        projectile.special === 'fire'
          ? `rgba(251, 146, 60, ${t.alpha * 0.55})`
          : `rgba(255, 255, 255, ${t.alpha * 0.35})`;
      ctx.fill();
    }
    drawGlossyBubble(
      ctx,
      projectile.x,
      projectile.y,
      BUBBLE_RADIUS,
      projectile.color,
      projectile.special,
      time,
      { colorblindSymbols }
    );
  }

  // Falling detached bubbles
  for (const fb of falling) {
    drawGlossyBubble(ctx, fb.x, fb.y, BUBBLE_RADIUS * 0.94, fb.color, fb.special, time, {
      alpha: fb.alpha,
      colorblindSymbols,
    });
  }

  // Pop shockwave rings
  for (const pb of popBursts) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(pb.x, pb.y, pb.radius, 0, Math.PI * 2);
    ctx.strokeStyle = pb.color;
    ctx.globalAlpha = pb.alpha;
    ctx.lineWidth = pb.special === 'bomb' ? 5 : 3;
    ctx.stroke();
    ctx.restore();
  }

  // Lightning arcs
  for (const arc of lightningArcs) {
    if (arc.points.length < 2) continue;
    ctx.save();
    ctx.globalAlpha = arc.alpha;
    ctx.strokeStyle = arc.color;
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 14;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    arc.points.forEach((p, idx) => {
      if (idx === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.stroke();
    ctx.restore();
  }

  // Particles
  for (const p of particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.alpha);
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);
    if (p.shape === 'star') {
      drawMiniStar(ctx, 0, 0, p.size * 1.4, p.size * 0.6, 4, p.color, 0);
    } else if (p.shape === 'spark') {
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size * 1.4, -p.size * 0.35, p.size * 2.8, p.size * 0.7);
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, p.size, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();
    }
    ctx.restore();
  }

  // Confetti
  for (const c of confetti) {
    ctx.save();
    ctx.globalAlpha = c.alpha;
    ctx.translate(c.x, c.y);
    ctx.rotate(c.rotation);
    ctx.fillStyle = c.color;
    ctx.fillRect(-c.width / 2, -c.height / 2, c.width, c.height);
    ctx.restore();
  }

  // Floating score & combo popups
  for (const ft of floatingTexts) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, ft.alpha);
    ctx.translate(ft.x, ft.y);
    ctx.scale(ft.scale, ft.scale);
    ctx.font = '700 20px Fredoka, sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(26, 12, 54, 0.85)';
    ctx.strokeText(ft.text, 0, 0);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, 0, 0);
    if (ft.subText) {
      ctx.font = '700 13px Plus Jakarta Sans, sans-serif';
      ctx.lineWidth = 3;
      ctx.strokeText(ft.subText, 0, 17);
      ctx.fillStyle = '#fef08a';
      ctx.fillText(ft.subText, 0, 17);
    }
    ctx.restore();
  }
}

export function drawBoardFrameBackground(
  ctx: CanvasRenderingContext2D,
  ceilingOffsetY: number,
  time: number
): void {
  // Translucent dark-lavender glass arena so glossy pastel bubbles pop with maximum contrast
  const bg = ctx.createLinearGradient(0, 0, 0, 680);
  bg.addColorStop(0, 'rgba(34, 18, 72, 0.78)');
  bg.addColorStop(0.55, 'rgba(46, 22, 88, 0.72)');
  bg.addColorStop(1, 'rgba(29, 15, 58, 0.84)');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, BOARD_WIDTH, 680);

  // Subtle ambient drifting sparkles inside playfield
  for (let i = 0; i < 16; i++) {
    const sx = ((i * 79 + Math.sin(time * 0.4 + i) * 18) % BOARD_WIDTH + BOARD_WIDTH) % BOARD_WIDTH;
    const sy = ((i * 97 + time * 10 * ((i % 3) + 1) * 0.35) % 640);
    const alpha = 0.14 + Math.sin(time * 2 + i * 1.7) * 0.12;
    ctx.beginPath();
    ctx.arc(sx, sy, (i % 2) + 1.2, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 240, 255, ${Math.max(0.05, alpha)})`;
    ctx.fill();
  }

  // Descending ceiling frost bar if ceilingOffsetY > 0
  if (ceilingOffsetY > 0) {
    const cGrad = ctx.createLinearGradient(0, 0, 0, ceilingOffsetY + 10);
    cGrad.addColorStop(0, 'rgba(139, 92, 246, 0.45)');
    cGrad.addColorStop(1, 'rgba(244, 114, 182, 0.25)');
    ctx.fillStyle = cGrad;
    ctx.fillRect(0, 0, BOARD_WIDTH, ceilingOffsetY + 10);
  }

  // Top crystal bar
  ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.fillRect(0, ceilingOffsetY + 6, BOARD_WIDTH, 3);
}
