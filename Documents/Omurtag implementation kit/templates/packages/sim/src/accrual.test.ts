import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { MS_PER_HOUR, rebase, valueAt } from './accrual.js';

describe('accrual', () => {
  it('computes linear growth', () => {
    expect(valueAt({ amount: 0, rate: 1000, since: 0 }, MS_PER_HOUR)).toBe(1000);
  });

  it('is never negative and monotonic for rate >= 0', () => {
    fc.assert(
      fc.property(fc.nat(1e9), fc.nat(1e6), fc.nat(1e9), fc.nat(1e9), (amount, rate, a, b) => {
        const acc = { amount, rate, since: 0 };
        const [t1, t2] = a <= b ? [a, b] : [b, a];
        const v1 = valueAt(acc, t1);
        expect(v1).toBeGreaterThanOrEqual(0);
        expect(valueAt(acc, t2)).toBeGreaterThanOrEqual(v1);
      }),
    );
  });

  // Rebasing loses at most 1 milli-unit per split due to floor; MVP-06 must decide:
  // either carry the remainder (exact) or accept the bound. This test documents the bound.
  it('rebasing at split points stays within the rounding bound', () => {
    fc.assert(
      fc.property(fc.nat(1e6), fc.nat(1e6), fc.array(fc.nat(1e8), { maxLength: 10 }), (amount, rate, splits) => {
        const points = [...splits].sort((x, y) => x - y);
        const end = (points.at(-1) ?? 0) + 1;
        let acc = { amount, rate, since: 0 };
        for (const p of points) acc = rebase(acc, p, rate);
        const direct = valueAt({ amount, rate, since: 0 }, end);
        const split = valueAt(acc, end);
        expect(direct - split).toBeGreaterThanOrEqual(0);
        expect(direct - split).toBeLessThanOrEqual(points.length);
      }),
    );
  });
});
