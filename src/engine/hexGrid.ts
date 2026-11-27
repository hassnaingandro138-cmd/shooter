import { BubbleCell, BubbleColor, LevelConfig, SpecialBubbleType } from '../types/game';

export const BOARD_COLS = 11;
export const BUBBLE_RADIUS = 21;
export const ROW_HEIGHT = BUBBLE_RADIUS * Math.sqrt(3);
export const BOARD_WIDTH = BOARD_COLS * BUBBLE_RADIUS * 2; // 462
export const BOARD_HEIGHT = 680;
export const LAUNCHER_X = BOARD_WIDTH / 2; // 231
export const LAUNCHER_Y = BOARD_HEIGHT - 58; // 622
export const DANGER_LINE_Y = LAUNCHER_Y - 76; // 546
export const MAX_GRID_ROWS = 14;

export function getRowCols(row: number): number {
  return row % 2 === 0 ? BOARD_COLS : BOARD_COLS - 1;
}

export function getCellPosition(
  row: number,
  col: number,
  ceilingOffsetY: number
): { x: number; y: number } {
  const oddOffset = row % 2 === 1 ? BUBBLE_RADIUS : 0;
  return {
    x: BUBBLE_RADIUS + oddOffset + col * (BUBBLE_RADIUS * 2),
    y: ceilingOffsetY + BUBBLE_RADIUS + 10 + row * ROW_HEIGHT,
  };
}

export function getNeighbors(row: number, col: number): Array<{ row: number; col: number }> {
  const isEven = row % 2 === 0;
  const deltas = isEven
    ? [
        [0, -1],
        [0, 1],
        [-1, -1],
        [-1, 0],
        [1, -1],
        [1, 0],
      ]
    : [
        [0, -1],
        [0, 1],
        [-1, 0],
        [-1, 1],
        [1, 0],
        [1, 1],
      ];

  const out: Array<{ row: number; col: number }> = [];
  for (const [dr, dc] of deltas) {
    const nr = row + dr;
    const nc = col + dc;
    if (nr >= 0 && nr < MAX_GRID_ROWS && nc >= 0 && nc < getRowCols(nr)) {
      out.push({ row: nr, col: nc });
    }
  }
  return out;
}

export function cellKey(row: number, col: number): string {
  return `${row},${col}`;
}

export function buildLevelGrid(
  level: LevelConfig,
  nextIdRef: { current: number }
): Map<string, BubbleCell> {
  const grid = new Map<string, BubbleCell>();
  for (let row = 0; row < level.initialRows; row++) {
    const cols = getRowCols(row);
    for (let col = 0; col < cols; col++) {
      const seed = level.pattern(row, col, cols, level.colors);
      if (seed) {
        let special = seed.special;
        if (special === 'none' && Math.random() < level.specialChance * 0.45) {
          // Occasional natural star bubble in levels
          if (Math.random() < 0.65) {
            special = 'star';
          }
        }
        grid.set(cellKey(row, col), {
          id: nextIdRef.current++,
          row,
          col,
          color: seed.color,
          special,
          wobblePhase: (row * 0.7 + col * 0.5) % (Math.PI * 2),
          scale: 1,
          flash: 0,
        });
      }
    }
  }

  // Ensure at least one connected cluster exists at row 0
  let hasTopRow = false;
  for (let col = 0; col < getRowCols(0); col++) {
    if (grid.has(cellKey(0, col))) {
      hasTopRow = true;
      break;
    }
  }
  if (!hasTopRow) {
    grid.set(cellKey(0, 5), {
      id: nextIdRef.current++,
      row: 0,
      col: 5,
      color: level.colors[0],
      special: 'none',
      wobblePhase: 0,
      scale: 1,
      flash: 0,
    });
  }

  // Prune any initial floating bubbles so level starts cleanly anchored
  const anchored = findAnchoredKeys(grid);
  for (const key of Array.from(grid.keys())) {
    if (!anchored.has(key)) {
      grid.delete(key);
    }
  }

  return grid;
}

export function findAnchoredKeys(grid: Map<string, BubbleCell>): Set<string> {
  const visited = new Set<string>();
  const queue: Array<{ row: number; col: number }> = [];

  for (let col = 0; col < getRowCols(0); col++) {
    const k = cellKey(0, col);
    if (grid.has(k)) {
      visited.add(k);
      queue.push({ row: 0, col });
    }
  }

  while (queue.length > 0) {
    const curr = queue.shift()!;
    for (const n of getNeighbors(curr.row, curr.col)) {
      const nk = cellKey(n.row, n.col);
      if (!visited.has(nk) && grid.has(nk)) {
        visited.add(nk);
        queue.push(n);
      }
    }
  }

  return visited;
}

export function findDisconnectedCells(grid: Map<string, BubbleCell>): BubbleCell[] {
  const anchored = findAnchoredKeys(grid);
  const detached: BubbleCell[] = [];
  for (const [k, cell] of grid.entries()) {
    if (!anchored.has(k)) {
      detached.push(cell);
    }
  }
  return detached;
}

export function findColorCluster(
  grid: Map<string, BubbleCell>,
  startRow: number,
  startCol: number,
  targetColor: BubbleColor
): BubbleCell[] {
  const startKey = cellKey(startRow, startCol);
  const startCell = grid.get(startKey);
  if (!startCell) return [];

  const visited = new Set<string>([startKey]);
  const queue: BubbleCell[] = [startCell];
  const cluster: BubbleCell[] = [];

  while (queue.length > 0) {
    const curr = queue.shift()!;
    cluster.push(curr);

    for (const n of getNeighbors(curr.row, curr.col)) {
      const nk = cellKey(n.row, n.col);
      if (visited.has(nk)) continue;
      const neighborCell = grid.get(nk);
      if (!neighborCell) continue;
      if (neighborCell.color === targetColor || neighborCell.special === 'rainbow') {
        visited.add(nk);
        queue.push(neighborCell);
      }
    }
  }

  return cluster;
}

export function getHexRadiusCells(
  grid: Map<string, BubbleCell>,
  centerRow: number,
  centerCol: number,
  radius: number
): BubbleCell[] {
  const visited = new Set<string>([cellKey(centerRow, centerCol)]);
  const queue: Array<{ row: number; col: number; dist: number }> = [
    { row: centerRow, col: centerCol, dist: 0 },
  ];
  const found: BubbleCell[] = [];

  while (queue.length > 0) {
    const curr = queue.shift()!;
    const cell = grid.get(cellKey(curr.row, curr.col));
    if (cell) found.push(cell);
    if (curr.dist >= radius) continue;

    for (const n of getNeighbors(curr.row, curr.col)) {
      const nk = cellKey(n.row, n.col);
      if (!visited.has(nk)) {
        visited.add(nk);
        queue.push({ row: n.row, col: n.col, dist: curr.dist + 1 });
      }
    }
  }

  return found;
}

export function findBestSnapSlot(
  grid: Map<string, BubbleCell>,
  x: number,
  y: number,
  ceilingOffsetY: number,
  hitCell?: BubbleCell
): { row: number; col: number } {
  const candidates: Array<{ row: number; col: number; distSq: number }> = [];

  if (hitCell) {
    for (const n of getNeighbors(hitCell.row, hitCell.col)) {
      if (!grid.has(cellKey(n.row, n.col))) {
        const pos = getCellPosition(n.row, n.col, ceilingOffsetY);
        const dx = pos.x - x;
        const dy = pos.y - y;
        candidates.push({ row: n.row, col: n.col, distSq: dx * dx + dy * dy });
      }
    }
  }

  if (candidates.length === 0) {
    const approxRow = Math.max(
      0,
      Math.min(MAX_GRID_ROWS - 1, Math.round((y - ceilingOffsetY - BUBBLE_RADIUS - 10) / ROW_HEIGHT))
    );
    for (let r = Math.max(0, approxRow - 2); r <= Math.min(MAX_GRID_ROWS - 1, approxRow + 2); r++) {
      const cols = getRowCols(r);
      for (let c = 0; c < cols; c++) {
        if (!grid.has(cellKey(r, c))) {
          const pos = getCellPosition(r, c, ceilingOffsetY);
          const dx = pos.x - x;
          const dy = pos.y - y;
          candidates.push({ row: r, col: c, distSq: dx * dx + dy * dy });
        }
      }
    }
  }

  candidates.sort((a, b) => a.distSq - b.distSq);
  return candidates[0] ? { row: candidates[0].row, col: candidates[0].col } : { row: 0, col: 5 };
}

export function getActiveBoardColors(
  grid: Map<string, BubbleCell>,
  fallbackColors: BubbleColor[]
): BubbleColor[] {
  const set = new Set<BubbleColor>();
  for (const cell of grid.values()) {
    set.add(cell.color);
  }
  return set.size > 0 ? Array.from(set) : fallbackColors;
}

export function sampleNextBubble(
  grid: Map<string, BubbleCell>,
  fallbackColors: BubbleColor[],
  specialChance: number
): { color: BubbleColor; special: SpecialBubbleType } {
  const active = getActiveBoardColors(grid, fallbackColors);
  const color = active[Math.floor(Math.random() * active.length)];

  let special: SpecialBubbleType = 'none';
  if (Math.random() < specialChance) {
    const roll = Math.random();
    if (roll < 0.28) special = 'rainbow';
    else if (roll < 0.54) special = 'bomb';
    else if (roll < 0.76) special = 'lightning';
    else special = 'fire';
  }

  return { color, special };
}

export interface AimSegment {
  points: Array<{ x: number; y: number }>;
  hitPoint: { x: number; y: number };
  hitCell: BubbleCell | null;
}

export function computeAimTrajectory(
  angleRad: number,
  grid: Map<string, BubbleCell>,
  ceilingOffsetY: number,
  maxSteps: number
): AimSegment {
  const points: Array<{ x: number; y: number }> = [{ x: LAUNCHER_X, y: LAUNCHER_Y }];
  let x = LAUNCHER_X;
  let y = LAUNCHER_Y;
  let vx = Math.cos(angleRad);
  let vy = Math.sin(angleRad);
  const step = 6;
  const hitRadiusSq = (BUBBLE_RADIUS * 1.85) ** 2;
  const topBoundary = ceilingOffsetY + BUBBLE_RADIUS + 10;

  let hitCell: BubbleCell | null = null;

  for (let i = 0; i < maxSteps; i++) {
    x += vx * step;
    y += vy * step;

    if (x <= BUBBLE_RADIUS) {
      x = BUBBLE_RADIUS + (BUBBLE_RADIUS - x);
      vx = -vx;
      points.push({ x, y });
    } else if (x >= BOARD_WIDTH - BUBBLE_RADIUS) {
      x = BOARD_WIDTH - BUBBLE_RADIUS - (x - (BOARD_WIDTH - BUBBLE_RADIUS));
      vx = -vx;
      points.push({ x, y });
    }

    if (y <= topBoundary) {
      points.push({ x, y: topBoundary });
      return { points, hitPoint: { x, y: topBoundary }, hitCell: null };
    }

    for (const cell of grid.values()) {
      const pos = getCellPosition(cell.row, cell.col, ceilingOffsetY);
      const dx = x - pos.x;
      const dy = y - pos.y;
      if (dx * dx + dy * dy <= hitRadiusSq) {
        hitCell = cell;
        points.push({ x, y });
        return { points, hitPoint: { x, y }, hitCell };
      }
    }

    if (i % 4 === 0) {
      points.push({ x, y });
    }
  }

  points.push({ x, y });
  return { points, hitPoint: { x, y }, hitCell };
}
