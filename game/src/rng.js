// rng.js — deterministic seeded random numbers for the Sunrise Bakery.
// One job: every random choice in the game (grain specks, dust motes, brick
// tints, cat idle) comes from here, so a screenshot staged with ?shot=
// renders the same pixels on every run.

/** Mulberry32: a small fast seeded PRNG. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A tiny helper bag built on one seeded stream. */
export function makeRng(seed) {
  const next = mulberry32(seed);
  return {
    next,
    /** Float in [min, max). */
    range(min, max) { return min + next() * (max - min); },
    /** Integer in [min, max] inclusive. */
    int(min, max) { return min + Math.floor(next() * (max - min + 1)); },
    /** Pick one element of an array. */
    pick(arr) { return arr[Math.floor(next() * arr.length)]; },
    /** True with probability p. */
    chance(p) { return next() < p; },
  };
}

/** Shuffle a copy of an array with a seeded stream. */
export function shuffled(arr, rng) {
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng.next() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
