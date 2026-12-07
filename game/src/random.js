// Small seeded PRNG (mulberry32) so painted texture is the same every run.
export function createRandom(seed) {
  let a = seed >>> 0;
  return function random() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Precompute `count` speckles inside a rectangle, for painted texture. */
export function speckles(random, x, y, w, h, count) {
  const out = [];
  for (let i = 0; i < count; i += 1) {
    out.push({ x: x + random() * w, y: y + random() * h, r: 0.6 + random() * 1.8, a: 0.05 + random() * 0.12 });
  }
  return out;
}
