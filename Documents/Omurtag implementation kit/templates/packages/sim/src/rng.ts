// Deterministic PRNG (mulberry32). State is explicit so results replay exactly.
export interface Rng {
  next(): number; // uint32
  int(minInclusive: number, maxExclusive: number): number;
  readonly state: number;
}

export function createRng(seed: number): Rng {
  let s = seed >>> 0;
  const next = (): number => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return (t ^ (t >>> 14)) >>> 0;
  };
  return {
    next,
    int(min, max) {
      if (max <= min) throw new RangeError('int: empty range');
      return min + (next() % (max - min));
    },
    get state() {
      return s;
    },
  };
}
