import type { Rng } from './rng.js';

// Everything impure is injected. packages/sim must never read Date.now / Math.random.
export interface SimContext<TContent = unknown> {
  readonly now: number; // epoch ms, from the write path (max(clock_timestamp, watermark))
  readonly rng: Rng;
  readonly content: TContent; // pinned content revision
  readonly contentRev: string;
}

export interface LedgerDelta {
  readonly resource: string;
  readonly delta: number; // milli-units, signed
  readonly reason: string; // e.g. 'build:sawmill:2', 'refund', 'production'
}

export interface NewEvent {
  readonly dueAt: number;
  readonly phase: number; // DECISIONS D2
  readonly kind: string;
  readonly payload: unknown;
}

export type SimResult<S> =
  | { readonly ok: true; readonly state: S; readonly ledger: readonly LedgerDelta[]; readonly newEvents: readonly NewEvent[] }
  | { readonly ok: false; readonly reason: string };

export const PHASE = {
  arrival: 10,
  battleRound: 20,
  buildComplete: 30,
  rateChange: 40,
  upkeep: 50,
} as const;
