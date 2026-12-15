// Deterministic seeded random number generator (mulberry32 style)
// Same seed always produces the same sequence — essential for reproducible levels.

export function createRNG(seed) {
  let state = seed >>> 0;
  if (state === 0) state = 0x9e3779b9;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle(arr, rng) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function pickFrom(arr, rng) {
  return arr[Math.floor(rng() * arr.length)];
}

// Small helpers for drawing code; every random-backed call keeps levels deterministic.
export function range(min, max, rng) {
  return min + rng() * (max - min);
}

export function randInt(min, max, rng) {
  return Math.floor(range(min, max + 1, rng));
}

export function chance(prob, rng) {
  return rng() < prob;
}
