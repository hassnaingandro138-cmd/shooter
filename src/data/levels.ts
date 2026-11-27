import { BubbleColor, LevelCellSeed, LevelConfig, RealmId, SpecialBubbleType } from '../types/game';

export const ALL_BUBBLE_COLORS: BubbleColor[] = [
  'pink',
  'turquoise',
  'yellow',
  'purple',
  'orange',
  'blue',
  'green',
];

export interface RealmInfo {
  id: RealmId;
  title: string;
  subtitle: string;
  accent: string;
  nodeGradient: string;
}

export const REALMS: RealmInfo[] = [
  {
    id: 'meadows',
    title: 'Cotton Candy Meadows',
    subtitle: 'Levels 1–10 · Pastel Morning Skies',
    accent: 'from-pink-400 to-rose-500',
    nodeGradient: 'from-pink-400 via-pink-500 to-rose-600',
  },
  {
    id: 'lagoon',
    title: 'Crystal Mint Lagoon',
    subtitle: 'Levels 11–20 · Shimmering Sugar Waves',
    accent: 'from-teal-400 to-cyan-500',
    nodeGradient: 'from-teal-400 via-cyan-500 to-blue-600',
  },
  {
    id: 'citadel',
    title: 'Starlight Candy Citadel',
    subtitle: 'Levels 21–30 · Floating Gem Towers',
    accent: 'from-violet-400 to-indigo-500',
    nodeGradient: 'from-violet-400 via-purple-500 to-indigo-600',
  },
  {
    id: 'nebula',
    title: 'Berry Nebula Gardens',
    subtitle: 'Levels 31–40 · Cosmic Sugar Blooms',
    accent: 'from-fuchsia-400 to-purple-600',
    nodeGradient: 'from-fuchsia-400 via-pink-500 to-purple-600',
  },
  {
    id: 'spire',
    title: 'Rainbow Crown Spire',
    subtitle: 'Levels 41–50 · Grand Royal Finale',
    accent: 'from-amber-400 to-orange-500',
    nodeGradient: 'from-amber-400 via-orange-500 to-rose-500',
  },
];

function pickColor(colors: BubbleColor[], index: number): BubbleColor {
  return colors[((index % colors.length) + colors.length) % colors.length];
}

function makeSeed(color: BubbleColor, special: SpecialBubbleType = 'none'): LevelCellSeed {
  return { color, special };
}

const LEVEL_NAMES: Array<{ name: string; subtitle: string }> = [
  { name: 'Sugar Dew Dawn', subtitle: 'Match 3 or more to pop!' },
  { name: 'Pastel Archway', subtitle: 'Aim for the glowing arches' },
  { name: 'Twin Candy Towers', subtitle: 'Cut the top anchors to drop clusters' },
  { name: 'Strawberry Diamond', subtitle: 'Bounce shots off the crystal walls' },
  { name: 'Starlight Chevron', subtitle: 'Pop Star bubbles for bonus shots' },
  { name: 'Honeycomb Bloom', subtitle: 'Chain combos for Magic Charge' },
  { name: 'Caramel Cascade', subtitle: 'Diagonal ribbons await' },
  { name: 'Sugar Butterfly', subtitle: 'Symmetrical pastel wings' },
  { name: 'Marshmallow Bridge', subtitle: 'Clear the center span cleanly' },
  { name: 'Meadow Crown', subtitle: 'Realm Finale · Clear the royal crest' },

  { name: 'Mint Lagoon Gate', subtitle: 'Five sweet colors enter the fray' },
  { name: 'Tidal Ripple', subtitle: 'Surf the curved wave clusters' },
  { name: 'Sapphire Lanterns', subtitle: 'Use Bomb bubbles on tight clusters' },
  { name: 'Coral Labyrinth', subtitle: 'Thread shots between columns' },
  { name: 'Aurora Lattice', subtitle: 'Lightning clears entire rows' },
  { name: 'Crystal Hourglass', subtitle: 'Shatter the narrow waist' },
  { name: 'Mermaid Fountain', subtitle: 'Pop the hanging bubble plumes' },
  { name: 'Seafoam Spiral', subtitle: 'Bank shots around the rim' },
  { name: 'Pearl Grotto', subtitle: 'Crack open the crystal shell' },
  { name: 'Lagoon Empress', subtitle: 'Realm Finale · Watch the ceiling!' },

  { name: 'Twilight Ramparts', subtitle: 'Six colors shine in the citadel' },
  { name: 'Comet Tail', subtitle: 'Fireballs carve straight through' },
  { name: 'Velvet Hearts', subtitle: 'Twin hearts suspended in sky' },
  { name: 'Prism Honeycomb', subtitle: 'Rainbow orbs match any hue' },
  { name: 'Floating Pagoda', subtitle: 'Topple the tiered canopy' },
  { name: 'Nebula Spiral', subtitle: 'Bank shots around the core' },
  { name: 'Starfall Fortress', subtitle: 'Ceiling lowers every 7 shots' },
  { name: 'Moonbeam Pillars', subtitle: 'Slice through twin guard columns' },
  { name: 'Sapphire Crown', subtitle: 'Target the upper star anchors' },
  { name: 'Citadel Monarch', subtitle: 'Realm Finale · Master precision aim' },

  { name: 'Berry Blossom Gate', subtitle: 'Vibrant galactic candy blooms' },
  { name: 'Starlight Vines', subtitle: 'Weave shots through diagonal gaps' },
  { name: 'Cosmic Chalice', subtitle: 'Carve out the glowing goblet' },
  { name: 'Sugar Meteor', subtitle: 'Fast angles beat the descent' },
  { name: 'Amethyst Vault', subtitle: 'Bomb clusters unlock huge drops' },
  { name: 'Prism Mirage', subtitle: 'Color Changer helps finish pockets' },
  { name: 'Gummy Galaxy', subtitle: 'Layered rings orbit the center' },
  { name: 'Stardust Cascade', subtitle: 'Chain 3+ combos for bonus coins' },
  { name: 'Velvet Eclipse', subtitle: 'Break through the shaded core' },
  { name: 'Nebula Sovereign', subtitle: 'Realm Finale · Cosmic mastery' },

  { name: 'Prismatic Gate', subtitle: 'All seven candy colors unlocked!' },
  { name: 'Crown Jewels', subtitle: 'Treasure rings guard the stars' },
  { name: 'Dragonfly Spire', subtitle: 'Swift angles beat the descent' },
  { name: 'Royal Checkerboard', subtitle: 'Create chain-reaction drops' },
  { name: 'Celestial Lotus', subtitle: 'Peel back the glowing petals' },
  { name: 'Meteoric Vault', subtitle: 'Precision bounces through the gap' },
  { name: 'Diamond Bastion', subtitle: 'Shatter the royal fortress' },
  { name: 'Phoenix Plume', subtitle: 'Blaze through layered feathers' },
  { name: 'Infinity Prism', subtitle: 'The penultimate royal trial' },
  { name: 'Grand Rainbow Crown', subtitle: 'Final Level · Claim the Magic Crown!' },
];

function createPatternForLevel(levelId: number): LevelConfig['pattern'] {
  return (row, col, rowCols, colors) => {
    const center = (rowCols - 1) / 2;
    const distFromCenter = Math.abs(col - center);
    const variant = levelId % 12;

    if (levelId === 1) {
      if (row > 4) return null;
      return makeSeed(
        pickColor(colors, Math.floor(col / 2) + row),
        row === 2 && col === 5 ? 'star' : 'none'
      );
    }

    if (levelId === 50) {
      if (row > 8) return null;
      if (row === 0 && col % 2 === 1) return null;
      if (row >= 6 && distFromCenter > 3.2) return null;
      let special: SpecialBubbleType = 'none';
      if (row === 3 && col === Math.floor(center)) special = 'rainbow';
      else if (row === 5 && (col === 2 || col === rowCols - 3)) special = 'star';
      return makeSeed(pickColor(colors, Math.floor(col / 2) + row * 2), special);
    }

    switch (variant) {
      case 2: {
        // Archway
        if (row > 6) return null;
        if (row >= 3 && distFromCenter < 1.8) return null;
        return makeSeed(
          pickColor(colors, row + Math.floor(col / 2) + levelId),
          row === 2 && col === Math.floor(center) ? 'star' : 'none'
        );
      }
      case 3: {
        // Twin Towers
        if (row > 6) return null;
        if (distFromCenter < 1.3 && row >= 1) return null;
        return makeSeed(
          pickColor(colors, (col < center ? row : row + 2) + levelId),
          row === 4 && (col === 2 || col === rowCols - 3) ? 'star' : 'none'
        );
      }
      case 4: {
        // Diamond Crest
        if (row > 7) return null;
        if (row >= 3 && distFromCenter > 7 - row + 0.5) return null;
        return makeSeed(
          pickColor(colors, Math.round(distFromCenter) + row + levelId),
          row === 3 && col === Math.floor(center) ? 'bomb' : 'none'
        );
      }
      case 5: {
        // Chevron Wings
        if (row > 6) return null;
        const vEdge = Math.floor(distFromCenter);
        if (row > vEdge + 2) return null;
        return makeSeed(
          pickColor(colors, vEdge + levelId),
          row === 2 && col === Math.floor(center) ? 'rainbow' : 'none'
        );
      }
      case 6: {
        // Honeycomb Rings
        if (row > 6) return null;
        if ((row === 2 || row === 3) && (col === 2 || col === rowCols - 3)) return null;
        return makeSeed(pickColor(colors, (col + row * 2 + levelId) % colors.length));
      }
      case 7: {
        // Diagonal Ribbons
        if (row > 6) return null;
        if (row === 5 && col % 2 === 1) return null;
        return makeSeed(
          pickColor(colors, Math.floor((row + col) / 2) + levelId),
          row === 3 && col === 5 ? 'fire' : 'none'
        );
      }
      case 8: {
        // Butterfly Symmetry
        if (row > 6) return null;
        if (distFromCenter < 0.8 && (row === 0 || row === 5 || row === 6)) return null;
        if (row === 3 && distFromCenter > 3.6) return null;
        return makeSeed(
          pickColor(colors, Math.round(distFromCenter * 1.4) + row + levelId),
          row === 2 && col === 2 ? 'lightning' : 'none'
        );
      }
      case 9: {
        // Three Hanging Lanterns
        if (row > 7) return null;
        const inPod =
          row <= 1 ||
          Math.abs(col - 1.5) <= 1.2 ||
          Math.abs(col - center) <= 1.2 ||
          Math.abs(col - (rowCols - 2.5)) <= 1.2;
        if (!inPod) return null;
        return makeSeed(
          pickColor(colors, Math.floor(col / 3) + Math.floor(row / 2) + levelId),
          row === 4 && col === Math.floor(center) ? 'bomb' : 'none'
        );
      }
      case 10: {
        // Tidal Ripple Wave
        if (row > 7) return null;
        const wave = Math.sin(col * 0.75 + levelId * 0.4) * 1.3 + 5.2;
        if (row > wave) return null;
        return makeSeed(
          pickColor(colors, row + (col % 3 === 0 ? 1 : 0) + levelId),
          row === 2 && col === 3 ? 'lightning' : 'none'
        );
      }
      case 11: {
        // Hourglass Waist
        if (row > 7) return null;
        const waist = Math.abs(row - 3.5);
        if (distFromCenter > waist + 1.6) return null;
        return makeSeed(
          pickColor(colors, row + Math.floor(distFromCenter) + levelId),
          row === 3 && col === Math.floor(center) ? 'fire' : 'none'
        );
      }
      default: {
        // Lattice Fortress
        if (row > 7) return null;
        if (row >= 2 && (row + col) % 3 === 0) return null;
        return makeSeed(
          pickColor(colors, Math.floor((row * 2 + col) / 2) + levelId),
          row === 3 && col === Math.floor(center) ? 'star' : 'none'
        );
      }
    }
  };
}

export const LEVELS: LevelConfig[] = Array.from({ length: 50 }, (_, idx) => {
  const id = idx + 1;
  const realm: RealmId =
    id <= 10
      ? 'meadows'
      : id <= 20
      ? 'lagoon'
      : id <= 30
      ? 'citadel'
      : id <= 40
      ? 'nebula'
      : 'spire';

  const colorCount = id <= 10 ? 4 : id <= 22 ? 5 : id <= 38 ? 6 : 7;
  const colors = ALL_BUBBLE_COLORS.slice(0, colorCount);

  const initialRows = id <= 4 ? 5 : id <= 16 ? 6 : id <= 34 ? 7 : 8;
  const shotLimit = Math.max(24, 44 - Math.floor(id * 0.32) + (id % 10 === 0 ? 6 : 0));
  const ceilingDropEvery = id < 12 ? 0 : id < 24 ? 9 : id < 38 ? 7 : 6;
  const specialChance = id <= 4 ? 0.05 : id <= 20 ? 0.08 : 0.11;

  const baseTarget = 1200 + id * 260;
  const starThresholds: [number, number, number] = [
    Math.round(baseTarget * 0.65),
    Math.round(baseTarget * 1.1),
    Math.round(baseTarget * 1.55),
  ];

  const meta = LEVEL_NAMES[idx];

  return {
    id,
    realm,
    name: meta.name,
    subtitle: meta.subtitle,
    initialRows,
    colors,
    shotLimit,
    starThresholds,
    ceilingDropEvery,
    specialChance,
    coinReward: 45 + id * 5,
    pattern: createPatternForLevel(id),
  };
});

export function getLevelConfig(levelId: number): LevelConfig {
  return LEVELS[Math.max(0, Math.min(LEVELS.length - 1, levelId - 1))];
}
