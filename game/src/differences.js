// Difference selection: seeded pick of N slots from a scene's pool, deterministic per seed.
import { createRNG, shuffle } from './rng.js';

export function pickDifferences(slots, count, seed) {
  const rng = createRNG(seed * 7919 + 104729);
  const shuffled = shuffle(slots, rng);
  return shuffled.slice(0, count);
}

// Build the "diffs" object passed to scene draw functions.
// Left panel gets {}, right gets {slotId: true} for each chosen difference.
export function buildDiffMaps(chosen) {
  const left = {};
  const right = {};
  for (const slot of chosen) {
    right[slot.id] = true;
  }
  return { left, right };
}

export function distance(ax, ay, bx, by) {
  const dx = ax - bx;
  const dy = ay - by;
  return Math.sqrt(dx * dx + dy * dy);
}

export function hitTest(chosen, foundIds, nx, ny) {
  for (const slot of chosen) {
    if (foundIds.has(slot.id)) continue;
    const d = distance(nx, ny, slot.x, slot.y);
    if (d <= slot.r) return slot;
  }
  return null;
}
