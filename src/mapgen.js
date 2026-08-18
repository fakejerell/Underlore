// mapgen.js — cellular-automata caves with guaranteed connectivity.
// The engine never sees a broken map: every interesting tile is reachable
// from the player start, or the generator throws.

import { TILE } from './data.js';

export const MAP_W = 48;
export const MAP_H = 27;

export function generateMap(rng, { width = MAP_W, height = MAP_H, density = 0.44 } = {}) {
  const w = width, h = height;
  const grid = new Array(w * h).fill(TILE.WALL);

  const idx = (x, y) => y * w + x;
  const inB = (x, y) => x >= 1 && y >= 1 && x < w - 1 && y < h - 1;

  // --- pass 1: seed random floor, then 5 smoothing passes of cave CA ---
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      grid[idx(x, y)] = rng.chance(density) ? TILE.FLOOR : TILE.WALL;
    }
  }
  const passes = 5;
  for (let p = 0; p < passes; p++) {
    const next = grid.slice();
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        // count walls in 3x3 neighborhood (skip center)
        let wallN = 0;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (dx === 0 && dy === 0) continue;
            const nx = x + dx, ny = y + dy;
            if (!inB(nx, ny) || grid[idx(nx, ny)] === TILE.WALL) wallN++;
          }
        }
        next[idx(x, y)] = wallN >= 5 ? TILE.WALL : TILE.FLOOR;
      }
    }
    // replace
    for (let i = 0; i < w * h; i++) grid[i] = next[i];
  }

  // --- flood from the largest floor region ---
  const labels = new Int32Array(w * h).fill(0);
  let region = 0;
  const regionSizes = [0];
  const queue = new Int32Array(w * h);
  for (let sy = 1; sy < h - 1; sy++) {
    for (let sx = 1; sx < w - 1; sx++) {
      if (grid[idx(sx, sy)] !== TILE.FLOOR || labels[idx(sx, sy)] !== 0) continue;
      region++;
      let head = 0, tail = 0;
      queue[tail++] = idx(sx, sy);
      labels[idx(sx, sy)] = region;
      let size = 0;
      while (head < tail) {
        const cur = queue[head++];
        size++;
        const cx = cur % w, cy = (cur / w) | 0;
        for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
          const nx = cx + dx, ny = cy + dy;
          if (!inB(nx, ny)) continue;
          const ni = idx(nx, ny);
          if (grid[ni] === TILE.FLOOR && labels[ni] === 0) {
            labels[ni] = region;
            queue[tail++] = ni;
  }
        }
      }
      regionSizes.push(size);
    }
  }
  // largest region id
  let mainRegion = 1;
  for (let r = 2; r < regionSizes.length; r++) {
    if (regionSizes[r] > regionSizes[mainRegion]) mainRegion = r;
  }
  // wall off every other region
  for (let i = 0; i < w * h; i++) {
    if (grid[i] === TILE.FLOOR && labels[i] !== mainRegion) grid[i] = TILE.WALL;
  }

  const floors = [];
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    if (grid[idx(x, y)] === TILE.FLOOR) floors.push([x, y]);
  }
  if (floors.length < 40) throw new MapGenError('caves too small after pruning');

  // --- features ---
  const start = pickFar(rng, floors, w, h);
  // stairs down: far from start
  let down = farthestFrom(rng, floors, start, w, h);
  grid[idx(down[0], down[1])] = TILE.STAIRS_DOWN;

  // fountain: random main-floor tile not near stairs
  const fountain = pickFar(rng, floors.filter(([x, y]) => Math.hypot(x - down[0], y - down[1]) > 6), w, h);
  if (fountain) grid[idx(fountain[0], fountain[1])] = TILE.FOUNTAIN;

  // one altar per floor, maybe
  if (rng.chance(0.55)) {
    const altar = pickFar(rng, floors.filter(([x, y]) => Math.hypot(x - start[0], y - start[1]) > 5), w, h);
    if (altar) grid[idx(altar[0], altar[1])] = TILE.ALTAR;
  }

  return { grid, width: w, height: h, start, stairs: down, fountain, floors };
}

// pick a "far-ish" tile: try 20 random tiles, keep the one farthest from center-ish
function pickFar(rng, floors, w, h) {
  if (!floors.length) return null;
  let best = null, bestD = -1;
  for (let t = 0; t < 20; t++) {
    const [x, y] = rng.pick(floors);
    const d = Math.hypot(x - w / 2, y - h / 2);
    if (d > bestD) { bestD = d; best = [x, y]; }
  }
  return best;
}

function farthestFrom(rng, floors, from, w, h) {
  // deterministic far pick: sample and take max distance from `from`
  let best = floors[0], bestD = -1;
  for (const [x, y] of floors) {
    const d = (x - from[0]) ** 2 + (y - from[1]) ** 2;
    if (d > bestD) { bestD = d; best = [x, y]; }
  }
  return best;
}

export class MapGenError extends Error {
  constructor(msg) { super(msg); this.name = 'MapGenError'; }
}

// Small carve used by the depth-5 cellar (behind the boss room).
export function carveRoom(grid, w, x0, y0, rw, rh) {
  for (let y = y0; y < y0 + rh; y++) {
    for (let x = x0; x < x0 + rw; x++) {
      grid[y * w + x] = TILE.FLOOR;
    }
  }
}
