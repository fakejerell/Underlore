// dice.js — dice notation and coin flips, deterministic on a shared RNG.

import { RNG } from './rng.js';

const DICE_RE = /^(\d+)\s*d\s*(\d+)([+-]\d+)?$/i;

export function rollDice(rng, notation) {
  const m = DICE_RE.exec(String(notation).trim());
  if (!m) throw new Error(`dice: bad notation ${JSON.stringify(notation)}`);
  const count = parseInt(m[1], 10);
  const sides = parseInt(m[2], 10);
  const mod = m[3] ? parseInt(m[3], 10) : 0;
  if (count < 1 || count > 100) throw new Error(`dice: absurd count in ${notation}`);
  if (sides < 2 || sides > 1000) throw new Error(`dice: absurd sides in ${notation}`);
  let total = mod;
  for (let i = 0; i < count; i++) total += rng.int(1, sides);
  return total;
}

export function d(rng, sides) { return rng.int(1, sides); }

export function coinFlip(rng) { return rng.next() < 0.5; }

export { RNG };
