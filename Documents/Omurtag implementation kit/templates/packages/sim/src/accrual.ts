// Accrual = (amount, rate, since). Pure, integer-only. Never store floats.
// amount: milli-units (1 wood = 1000). rate: milli-units per hour. since: epoch ms.

export const MS_PER_HOUR = 3_600_000;

export interface Accrual {
  readonly amount: number;
  readonly rate: number;
  readonly since: number;
}

export function valueAt(acc: Accrual, t: number, cap?: number): number {
  if (t < acc.since) throw new RangeError(`valueAt: t (${t}) < since (${acc.since})`);
  const gained = Math.floor((acc.rate * (t - acc.since)) / MS_PER_HOUR);
  let v = acc.amount + gained;
  if (cap !== undefined && acc.rate > 0 && v > cap) v = Math.max(cap, acc.amount);
  return v < 0 ? 0 : v;
}

export function rebase(acc: Accrual, t: number, newRate: number, cap?: number): Accrual {
  return { amount: valueAt(acc, t, cap), rate: newRate, since: t };
}

export function applyDelta(acc: Accrual, t: number, delta: number, cap?: number): Accrual {
  const current = valueAt(acc, t, cap);
  const next = current + delta;
  if (next < 0) throw new RangeError(`applyDelta: insufficient (${current} + ${delta})`);
  return { amount: next, rate: acc.rate, since: t };
}

// When does a non-negative stock reach `target`? Used to schedule "warehouse full" events.
export function timeToReach(acc: Accrual, target: number): number | null {
  if (acc.amount >= target) return acc.since;
  if (acc.rate <= 0) return null;
  return acc.since + Math.ceil(((target - acc.amount) * MS_PER_HOUR) / acc.rate);
}
