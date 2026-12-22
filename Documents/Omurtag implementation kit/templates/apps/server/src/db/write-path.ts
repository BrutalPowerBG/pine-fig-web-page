// Skeleton for MVP-08 (§4.3). Move to src/executor/writePath.ts and fill in the TODOs.
// Every state change in the game goes through runInWorld. Do no network I/O inside it.
import type { PoolClient } from 'pg';

export class WorldCatchingUp extends Error {
  readonly retryAfterSec = 2;
  constructor(readonly worldId: number) {
    super(`world ${worldId} is catching up`);
  }
}

export class FencingTokenChanged extends Error {}

export interface WriteContext {
  readonly client: PoolClient;
  readonly worldId: number;
  readonly now: Date; // max(clock_timestamp(), watermark)
}

export interface RunOptions {
  readonly expectedToken?: bigint; // set by the executor (MVP-09)
  readonly maxEvents?: number;
  readonly maxMs?: number;
}

export async function runInWorld<T>(
  client: PoolClient,
  worldId: number,
  mutation: (ctx: WriteContext) => Promise<T>,
  opts: RunOptions = {},
): Promise<T> {
  const maxEvents = opts.maxEvents ?? 25;
  const maxMs = opts.maxMs ?? 150;
  await client.query('BEGIN');
  try {
    await client.query("SET LOCAL lock_timeout = '2s'");
    if (opts.expectedToken !== undefined) {
      const lease = await client.query<{ token: string }>(
        "SELECT token FROM executor_lease WHERE name = 'main' FOR SHARE",
      );
      if (BigInt(lease.rows[0]?.token ?? -1) !== opts.expectedToken) throw new FencingTokenChanged();
    }
    const clock = await client.query<{ now: Date }>(
      'SELECT greatest(clock_timestamp(), watermark) AS now FROM world_clock WHERE world_id = $1 FOR UPDATE',
      [worldId],
    );
    const now = clock.rows[0]?.now;
    if (!now) throw new Error(`world ${worldId} not found`);

    const started = performance.now();
    let resolved = 0;
    for (;;) {
      const due = await client.query<{ id: string }>(
        `SELECT id FROM scheduled_events
          WHERE world_id = $1 AND status = 'pending' AND due_at <= $2
          ORDER BY due_at, phase, seq LIMIT 1`,
        [worldId, now],
      );
      const row = due.rows[0];
      if (!row) break;
      if (resolved >= maxEvents || performance.now() - started > maxMs) {
        await client.query('COMMIT'); // keep the progress made so far
        throw new WorldCatchingUp(worldId);
      }
      // TODO(MVP-08): load state, call sim applyEvent, persist state + ledger + new events.
      const upd = await client.query(
        "UPDATE scheduled_events SET status = 'done', resolved_at = $2 WHERE id = $1 AND status = 'pending'",
        [row.id, now],
      );
      if (upd.rowCount !== 1) throw new Error(`event ${row.id} already resolved`);
      resolved++;
    }

    const result = await mutation({ client, worldId, now });
    await client.query('UPDATE world_clock SET watermark = $2 WHERE world_id = $1', [worldId, now]);
    // TODO(MVP-08): pg_notify('omurtag_events', worldId) if a new event is earlier than the earliest pending one.
    await client.query('COMMIT');
    return result;
  } catch (err) {
    if (!(err instanceof WorldCatchingUp)) await client.query('ROLLBACK');
    throw err;
  }
}
