// engine.js — Underlore's deterministic core. No network, no clock, no DOM.
// Given a seed and a command string, the engine always produces the same
// outcome. The Chronicler (ai.js) decorates events; the engine decides facts.

import { RNG, randomSeed, hashString } from './rng.js';
import { generateMap, MAP_W, MAP_H, MapGenError } from './mapgen.js';
import { rollDice } from './dice.js';
import { TILE, TILE_GLYPH, FLOORS, MONSTERS, BOSS, ITEMS, monsterPoolFor, itemPoolFor } from './data.js';

export const VERSION = '0.1.0';
export const MAX_DEPTH = 5;
export { MAP_W, MAP_H };

export class EngineError extends Error {
  constructor(msg) { super(msg); this.name = 'EngineError'; }
}

// ——— helpers ———
const idx = (x, y) => y * MAP_W + x;
export const inBounds = (x, y) => x >= 0 && y >= 0 && x < MAP_W && y < MAP_H;
const dist = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
export function distB(a, b) { return Math.max(Math.abs(a.x - b.x), | Math.abs(a.y - b.y)); }
export function distC(a, b) { return Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)); }
