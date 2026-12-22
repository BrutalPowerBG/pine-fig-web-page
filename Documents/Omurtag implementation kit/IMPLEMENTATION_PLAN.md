# Omurtag implementation plan

The source of truth is [Plan Synthesised.md](../Omurtag%20technical%20architecture%20plans/Plan%20Synthesised.md), referred to below as "the plan".
Follow [AGENT_INSTRUCTIONS.md](AGENT_INSTRUCTIONS.md). Do **one step per request**.

Phases follow the build sequence in the plan's §8.2:

| Kit phase | Plan §8.2 | Done when |
|---|---|---|
| **MVP** | 1. Skeleton + 2. Core sim, plus a minimal map | One player can log in locally, see a hex map, build and upgrade buildings whose timers finish while offline, and all property and restart tests pass |
| **P3** | 3. World + map | A 30-day sim runs with no conservation violations |
| **P4** | 4. Logistics + combat | Fencing and vision-leak tests pass |
| **P5** | 5. Auth + deploy | The public URL works and the restore test passes |
| **P6** | 6. Closed beta | Lag p95 < 5 s and lock-wait p99 < 50 ms under k6 |
| **P7** | 7. Public launch | The PITR drill passes and budget alerts are live |
| **P8** | 8. Post-1,000 | Scale triggers are handled as they occur |

Each step uses this format: **Goal**, **Needs**, **Files**, **Do**, **Acceptance**, **Verify**, **Human**, **Review**.
`RepoPath` is the game repository, set in [PROGRESS.md](PROGRESS.md). All paths in the steps are relative to it.
Default answers to the open questions are in [DECISIONS.md](DECISIONS.md).

---

## Phase MVP: local playable vertical slice

### MVP-01 — Prerequisites and local repository

- **Goal:** A machine and an empty repository that the rest of the steps can run in.
- **Needs:** none.
- **Files:** `RepoPath` (new directory), `PROGRESS.md`.
- **Do:**
  1. Run `scripts\check-prereqs.ps1`.
  2. If Node 24+ or pnpm is missing, **stop**. Point the human to HUMAN_CHECKLIST A0.
  3. If `RepoPath` does not exist, create it and run `git init -b main`.
  4. Record `RepoPath` in `PROGRESS.md`.
- **Acceptance:** `check-prereqs.ps1` exits 0, except for the `.env` warning. `RepoPath` is a git repository.
- **Verify:** `scripts\check-prereqs.ps1 -RepoPath <RepoPath>`
- **Human:** A0 (Node 24 and pnpm), A1 (GitHub repository and remote).
- **Review:** none.

### MVP-02 — Monorepo bootstrap

- **Goal:** A pnpm workspace with every package folder in place and dependencies installed.
- **Needs:** MVP-01.
- **Files:** everything copied from `templates\` by `bootstrap-monorepo.ps1`.
- **Do:**
  1. Run `scripts\bootstrap-monorepo.ps1 -RepoPath <RepoPath>`. It never overwrites existing files.
  2. In `RepoPath`, run `pnpm install`.
  3. Add root dev dependencies with the latest stable versions:
     `pnpm add -Dw typescript @types/node vitest fast-check eslint @eslint/js typescript-eslint prettier tsx`
  4. Add these package dependencies:
     - `packages/shared`: `zod`
     - `packages/content`: `zod yaml`
     - `apps/server`: `fastify zod drizzle-orm pg pino dotenv`, and as dev dependencies `drizzle-kit @types/pg`
     - `apps/web`: `react react-dom @tanstack/react-query zustand pixi.js`, and as dev dependencies `vite @vitejs/plugin-react @types/react @types/react-dom tailwindcss @tailwindcss/vite`
  5. Wire the workspace dependencies with `workspace:*`:
     - `server` depends on `sim`, `content` and `shared`.
     - `web` depends on `shared`.
     - `sim` depends on `shared` only.
- **Acceptance:** `pnpm -r exec tsc --noEmit` passes. No package has an `any` type escape hatch.
- **Verify:** `scripts\verify.ps1`
- **Human:** none.
- **Review:** none.

### MVP-03 — Tooling and CI

- **Goal:** Lint, typecheck and test commands that pass both locally and in GitHub Actions.
- **Needs:** MVP-02.
- **Files:** `eslint.config.js`, `.prettierrc`, `vitest.workspace.ts` (or `projects` in `vitest.config.ts`), `.github/workflows/ci.yml`, root `package.json` scripts.
- **Do:**
  1. Make sure the root scripts `lint`, `typecheck`, `test` and `build` exist. The template already defines them.
  2. Add an ESLint flat config with typescript-eslint `strictTypeChecked`. Add a rule that bans `Date.now`, `Math.random` and `new Date()` inside `packages/sim/**` using `no-restricted-properties` and `no-restricted-syntax`.
  3. Add one trivial test per package.
  4. The CI workflow from the template runs on push and pull request, starts a Postgres 17 service, and runs `pnpm install --frozen-lockfile`, lint, typecheck, test and build.
- **Acceptance:** All commands are green locally. CI is green after the human pushes.
- **Verify:** `scripts\verify.ps1 -Build`
- **Human:** push (A1).
- **Review:** none.

### MVP-04 — Shared DTOs and content package

- **Goal:** Content is defined in YAML, validated by Zod, and hashed into an immutable revision.
- **Needs:** MVP-03.
- **Files:**
  - `packages/shared/src/{ids.ts,dto.ts,index.ts}`
  - `packages/content/src/{schema.ts,load.ts,index.ts}`
  - `packages/content/data/*.yaml`
- **Do:**
  1. Port the template `schema.ts` and the YAML files: resources, buildings, units, world.
  2. `loadContent(dir)` parses all the YAML files, validates them with Zod, checks cross-references (every building cost refers to a real resource), and returns `{ revisionHash, content }`. `revisionHash` is the sha256 of the canonical JSON (keys sorted).
  3. `packages/shared` exports branded ID types and the command DTO Zod schemas: `BuildCommand`, `CancelBuildCommand`, `SetLabourCommand`, and the `CommandEnvelope` with `idempotencyKey`.
  4. Add `src/check.ts` and a `check` script in `packages/content` (`tsx src/check.ts`). The root `pnpm content:check` already calls it.
- **Acceptance:**
  - Invalid YAML fails with a readable path, such as `buildings.sawmill.cost.wood`.
  - The same content gives the same hash no matter what order the keys are in.
  - Tests cover both points.
- **Verify:** `scripts\verify.ps1`
- **Human:** none.
- **Review:** Grok 4.6 for content and Opus for the schema.

### MVP-05 — Database schema v0 and migrations

- **Goal:** Postgres tables for the MVP, with integrity constraints, applied by a migration runner.
- **Needs:** MVP-03, and HUMAN A2 (a `DATABASE_URL` in `.env`).
- **Files:**
  - `apps/server/migrations/0000_init.sql` (from the template)
  - `apps/server/src/db/{schema.ts,client.ts,migrate.ts}`
  - `drizzle.config.ts`
- **Do:**
  1. Use the template SQL as the source of truth. Mirror it in the Drizzle `schema.ts` for typed queries.
  2. `migrate.ts` applies `migrations/*.sql` in order inside a transaction and records them in `schema_migrations`. Expose it as `pnpm db:migrate`. It must be safe to run twice.
  3. Add `pnpm db:reset` for dev only. It refuses to run when `NODE_ENV=production`.
  4. Add a test helper that creates a throwaway schema or database per test file, using `TEST_DATABASE_URL`.
- **Acceptance:**
  - Migrating twice is a no-op.
  - Constraint tests show that negative stock fails, a duplicate `hex_claims` row fails, and ledger UPDATE and DELETE are rejected by trigger.
- **Verify:** `scripts\verify.ps1`
- **Human:** A2.
- **Review:** GPT-6 Astra.

### MVP-06 — Sim: fixed-point maths, clock and RNG, accrual

- **Goal:** A pure accrual model, `(amount, rate, since)`.
- **Needs:** MVP-04.
- **Files:** `packages/sim/src/{fixed.ts,clock.ts,rng.ts,accrual.ts,index.ts}`
- **Do:**
  1. Use `bigint` or integer milli-units for stocks and units per hour scaled by 1000 for rates. Floats are never stored.
  2. Start from the bootstrapped `accrual.ts`, `rng.ts`, `context.ts` and `accrual.test.ts`; add `fixed.ts` and `clock.ts`.
  3. `valueAt(acc, t)` returns `amount + floor(rate * (t - since) / 3_600_000)`, capped at the warehouse capacity when one is given.
  4. `rebase(acc, t, newRate)` returns the new accrual with `amount = valueAt(acc, t)` and `since = t`.
  5. Add a seeded PRNG (mulberry32 or xoshiro128\*\*) with an explicit state.
- **Acceptance:** Property tests (fast-check) pass:
  - Rebasing at any split points gives the same value as one long interval (path independence), within 1 milli-unit per rebase because of `floor`. The template test `accrual.test.ts` checks this bound. If you carry the sub-milli remainder instead, tighten the test to exact equality.
  - The value is never negative.
  - The value is monotonic when the rate is ≥ 0.
- **Verify:** `scripts\verify.ps1`
- **Human:** none.
- **Review:** GPT-6 Astra.

### MVP-07 — Sim: towns, buildings, build queue (pure)

- **Goal:** Pure functions that validate and apply build commands and their completion events.
- **Needs:** MVP-06.
- **Files:** `packages/sim/src/{town.ts,commands.ts,events.ts}`
- **Do:**
  1. `TownState` holds:
     - resource accruals
     - building levels
     - the queue, with at most 1 active item and 2 queued (DECISIONS D7)
     - worker allocation (tax vs labour)
  2. `applyCommand(state, cmd, ctx)` takes a `ctx` of `{ now, content, rng }`. It returns either `{ ok: true, state, ledger[], newEvents[] }` or `{ ok: false, reason }`.
  3. `applyEvent(state, event, ctx)` handles `build_complete`. It raises the level, rebases the production rates and schedules the next queued item.
  4. Every stock change is emitted as a ledger delta, and the sum of deltas equals the change in stock.
- **Acceptance:**
  - Unit tests: insufficient resources are rejected; queue order is respected; cancelling refunds the configured percentage.
  - Property test: applying a random command sequence never makes stock negative, and the ledger sum equals the stock delta.
- **Verify:** `scripts\verify.ps1`
- **Human:** none.
- **Review:** GPT-6 Astra.

### MVP-08 — §4.3 write path and scheduled events

- **Goal:** One transactional function through which every mutation passes.
- **Needs:** MVP-05, MVP-07.
- **Files:** `apps/server/src/executor/{writePath.ts,persist.ts,events.ts}` (start from the template `write-path.ts`)
- **Do:** Implement `runInWorld(worldId, mutation)` exactly as in AGENT_INSTRUCTIONS invariant 2:
  1. Set the lock timeout to 2 s and take `FOR UPDATE` on `world_clock`.
  2. `now = greatest(clock_timestamp(), watermark)`.
  3. Catch up on due events in `(due_at, phase, seq)` order, including events added during the loop. The cap is 25 events or 150 ms. Over the cap, throw `WorldCatchingUp`; the route turns it into 503 with `Retry-After: 2`.
  4. Run the mutation.
  5. Persist the state, ledger, new events, `command_log` and `outbox`, and update the watermark, all in one transaction.
  - Event rows go from `pending` to `done` with `UPDATE ... WHERE status='pending'`. If 0 rows change, abort.
  - After inserting an event whose `due_at` is earlier than the current earliest due event, run `pg_notify('omurtag_events', worldId)`.
- **Acceptance:** Integration tests against real Postgres:
  - (a) A command after a missed timer sees the completed building.
  - (b) A gameplay rejection still commits the catch-up work.
  - (c) 20 parallel commands on one world serialise with no lost updates.
  - (d) A backlog of 100 events returns 503, then drains.
- **Verify:** `scripts\verify.ps1`
- **Human:** none.
- **Review:** GPT-6 Astra (required).

### MVP-09 — Fenced executor

- **Goal:** A background loop that resolves due events even when no player is online.
- **Needs:** MVP-08.
- **Files:** `apps/server/src/executor/{lease.ts,loop.ts}`
- **Do:**
  1. Use the table `executor_lease(name PK, holder, token bigint, expires_at)`.
  2. Acquire or renew with `UPDATE ... SET token = token + 1` when the lease is expired or already held, every 5 s with a 15 s TTL.
  3. Each world batch runs through `runInWorld` with `expectedToken`. The write path checks `SELECT token FROM executor_lease ... FOR SHARE` and aborts if the token has changed.
  4. Wake on `LISTEN omurtag_events`, or after a 30 s reconciliation poll, or at the next `due_at`, whichever comes first.
  5. Expose `/health/worker`, which reports the lease, the oldest pending lag and the last loop time.
- **Acceptance:**
  - Two-executor test: the old holder's writes fail after takeover.
  - Restart test: kill the process mid-backlog, restart it, and every event is applied exactly once.
- **Verify:** `scripts\verify.ps1`
- **Human:** none.
- **Review:** GPT-6 Astra (required).

### MVP-10 — HTTP API: health, state, commands, idempotency

- **Goal:** Fastify endpoints for the client.
- **Needs:** MVP-09.
- **Files:** `apps/server/src/{app.ts,main.ts,api/*.ts}`
- **Do:**
  1. Endpoints:
     - `GET /health`
     - `GET /health/worker`
     - `GET /api/me`
     - `GET /api/town/:id`, which returns the state computed at `now` with `serverNow` for client interpolation
     - `GET /api/world/:id/map?bbox=`
     - `POST /api/commands`
  2. Commands require an `Idempotency-Key` header. Store `(key, account_id, payload_hash, response)` in the same transaction. On a repeat with the same hash, return the stored response. On a different hash, return 409.
  3. Validate everything with Zod from `packages/shared`. Configure Pino with redaction.
  4. Set `SERVER_ROLE=all|api|worker`. The default is `all`, which runs the API and the executor in one process.
- **Acceptance:** Route tests with `fastify.inject` cover the happy path, 400 on a bad DTO, 409 on an idempotency mismatch, and a replay returning an identical response.
- **Verify:** `scripts\verify.ps1`
- **Human:** none.
- **Review:** GPT-6 Astra.

### MVP-11 — Dev login and seed world

- **Goal:** A local player account and a seeded world, without Better Auth yet.
- **Needs:** MVP-10.
- **Files:** `apps/server/src/auth/devAuth.ts`, `apps/server/src/seed.ts`
- **Do:**
  1. `POST /api/dev/login {name}` sets a signed HTTP-only cookie. It is **only** registered when `NODE_ENV !== 'production'` and `DEV_AUTH=1`.
  2. `pnpm db:seed` creates:
     - world 1, with a 40×40 axial hex grid made of land and sea
     - 3 islands
     - one empire and a capital town for each dev login on first use
  3. The seed is deterministic, from `WORLD_SEED`.
- **Acceptance:**
  - Logging in creates exactly one empire and one town, and a second login reuses them.
  - The dev route returns 404 when `DEV_AUTH` is unset.
- **Verify:** `scripts\verify.ps1`
- **Human:** none.
- **Review:** GPT-6 Astra (security).

### MVP-12 — Web shell

- **Goal:** A React app that shows a town and can issue build commands.
- **Needs:** MVP-11.
- **Files:** `apps/web/{index.html,vite.config.ts,src/main.tsx,src/ui/*}`
- **Do:**
  1. Vite with React and Tailwind. Proxy `/api` to the server port.
  2. Use TanStack Query for the server state. Zustand is for UI state only.
  3. Pages: login (dev), town (resources ticking locally from `rate` and `serverNow`, buildings, queue with countdowns, Build buttons).
  4. Commands send a `crypto.randomUUID()` idempotency key, are retried once on network error with the **same** key, and invalidate the town query on success.
- **Acceptance:**
  - You can build a level and see it complete.
  - Reloading the page shows correct values.
  - Turning the server off mid-build and on after `due_at` shows the build completed.
- **Verify:** `scripts\verify.ps1 -Build`
- **Human:** optional visual check.
- **Review:** Gemini 4 Neon.

### MVP-13 — PixiJS hex map (low tier)

- **Goal:** A world map with pan and zoom, showing towns and islands.
- **Needs:** MVP-12.
- **Files:** `apps/web/src/map/{HexMap.tsx,hex.ts,quality.ts}`
- **Do:**
  1. PixiJS v8 `Application`. Render one `Graphics` per chunk (cached as a texture) and cull chunks outside the viewport. Drag to pan; use the wheel or pinch to zoom.
  2. `quality.ts` detects the tier: low by default on mobile and when `prefers-reduced-motion` is set. Low tier means static water, a 30 fps cap and DPR ≤ 1.5.
  3. Pause the ticker while `document.hidden` is true.
  4. If WebGL init fails, fall back to a DOM list of towns.
  5. Clicking a hex shows its info panel.
- **Acceptance:**
  - The map renders the seeded world.
  - Hidden tabs use 0% CPU from the ticker.
  - The initial JS bundle is under 250 KB gzip. Add `scripts/bundle-size.mjs` to CI.
- **Verify:** `scripts\verify.ps1 -Build`
- **Human:** optional visual check.
- **Review:** Gemini 4 Neon.

### MVP-14 — MVP hardening and local runbook

- **Goal:** Lock in the MVP done condition.
- **Needs:** MVP-13.
- **Files:** `tests/`, `docs/RUNBOOK-local.md`, `README.md` in the repo
- **Do:**
  1. Virtual-clock test: simulate 7 days of play for 50 random empires through `runInWorld` with an injected clock. Run the ledger conservation SQL check at the end.
  2. Add `pnpm dev` (server and web together, using `concurrently` or `pnpm -r --parallel dev`).
  3. Write the runbook: install, `.env`, migrate, seed, dev, test.
  4. Add one Playwright smoke test: login → build → see the queue.
- **Acceptance:** The MVP done condition in the phase table holds, and every test is green.
- **Verify:** `scripts\verify.ps1 -Build -E2E`
- **Human:** push. Optionally play for 10 minutes.
- **Review:** GPT-6 Astra (sim and DB) and Gemini 4 Neon (UI audit).

---

## Phase P3: World and map

### P3-01 — Procedural world generator
Generate landmasses, islands and the sea from a seed, plus resource deposits: one luxury mine and one shared saw mill per island. Store the result in `hex` and `island`, with `content_rev` pinned. **Acceptance:** golden snapshot tests for seeds 1–3. **Review:** Grok 4.6.

### P3-02 — Settling colonies and hex claims
Add a `settle` command. It needs a colony ship (stubbed as a resource cost until P4) and claims hexes within a radius through `hex_claims UNIQUE(world_id, hex_id)`. A conflict is a clean rejection. **Acceptance:** a concurrency test where 2 empires settle the same hex leaves exactly 1 winner. **Review:** Astra.

### P3-03 — Shared mines and donations
Donations are ledger transfers from a warehouse to the mine pool. A level-up is a scheduled event. Production is shared by worker allocation. **Acceptance:** a conservation property test. **Review:** Astra.

### P3-04 — Tax vs labour and gold upkeep
Add the worker split, gold income and upkeep bands. An upkeep band crossing is a scheduled event, never a tick. **Acceptance:** a property test where gold changes only through the ledger, and a negative gold policy that follows DECISIONS D5.

### P3-05 — Content publishing pipeline
Add `pnpm content:publish`, which inserts an immutable `content_revisions` row with `effective_at`, and the `publish-content.yml` workflow (template). Rates switch at `effective_at`; accepted operations keep their pinned revision. **Acceptance:** a test showing a revision change mid-build does not alter that build. **Human:** add the `DATABASE_URL` Actions secret (B3) when deploying in P5. **Review:** Astra.

### P3-06 — Map medium tier
Add a water shader, wakes and light weather particles, ownership borders, and quality tier settings in the UI. **Acceptance:** median FPS ≥ 50 on a mid-range laptop (Gemini audit), and the low tier is unchanged. **Human:** review the art direction (DECISIONS D6). **Review:** Gemini 4 Neon.

### P3-07 — 30-day economy simulation in CI
A headless script runs 200 bot empires for 30 virtual days through the real write path, then checks conservation, non-negativity and the event-lag distribution. Run it nightly in CI. **Acceptance:** zero violations. **Review:** Astra.

---

## Phase P4: Logistics and combat

### P4-01 — Units and recruitment queues
Add unit content, recruitment batches as scheduled events, and garrison storage. **Review:** Grok 4.6 for content and Astra for the sim.

### P4-02 — Fleets and routes
`fleet` stores `(origin, waypoints, depart_at, speed_of_slowest)` and cargo. Positions are computed on demand and never stored. Add the arrival event. Cargo comes out of the warehouse through the ledger. **Acceptance:** a property test showing goods exist only in a warehouse or in cargo.

### P4-03 — Vision intervals and SSE
Compute when a route enters an observer's vision. Store the result in `vision_interval` and schedule reveal and hide events. Add `GET /api/stream` (SSE), which sends only authorised observations, using the outbox and `pg_notify` for fan-out within one process. **Acceptance:** a vision-leak test where a rival never receives a future or unseen route. **Review:** Astra (required).

### P4-04 — Battles
Battles resolve in 15-minute rounds as batch events. They are deterministic from `(seed, pinned rev, inputs)`. Add golden battle tests and a replay endpoint for admins. **Acceptance:** the golden tests are stable across runs. **Review:** Astra.

### P4-05 — Interception, piracy and blockade
Schedule these at the computed intersection times. Same-time precedence follows DECISIONS D2. **Acceptance:** precedence tests.

### P4-06 — Fencing and chaos tests
Kill the executor during a deploy, run two executors, and inject lock timeouts. **Acceptance:** fencing and vision-leak suites pass, which is the phase done condition.

---

## Phase P5: Auth and deploy

### P5-01 — Better Auth
Use email and password with Postgres sessions and HTTP-only, SameSite=Lax cookies. Add Turnstile on signup, email verification through a Resend adapter (console adapter in dev), and the 13+ age checkbox. Remove dev auth from production builds. **Human:** B5 (Resend) and B7 (Turnstile). **Review:** Astra (security).

### P5-02 — Admin console (minimum)
Admin role with MFA. Add:
- player lookup, ban and mute
- ledger and command-log viewer
- event-lag dashboard
- content revision republish
- blueprint kill switch (a flag for now)
- compensation with a required reason, written to the ledger

**Review:** Astra.

### P5-03 — Observability
Add Sentry (server and web) and Pino JSON logs. Report metrics at `/health/worker`: event lag p95, lock-wait p99 and catch-up 503 count. **Human:** B6.

### P5-04 — Render deployment
Write `render.yaml` (template): one web service plus Postgres 17, a pre-deploy `pnpm db:migrate`, and health checks. **Human:** B1 (create the service from the blueprint and set a budget alert).

### P5-05 — Cloudflare Pages frontend
Build `apps/web` on Pages. The API is served from the same site through a custom domain such as `api.` with CORS credentials, or proxied. **Human:** B2 and B4.

### P5-06 — Backups and restore test
Add `backup.yml`, a nightly encrypted `pg_dump` to R2, and `restore-test.yml`, a weekly restore into the CI Postgres plus the conservation check. **Human:** B3 (secrets). **Acceptance:** the first restore test passes, which is the phase done condition.

---

## Phase P6: Closed beta

### P6-01 — Blueprints: AST and validation
Add a bounded JSON AST (`if / check / event / then`) from content blocks, validated by Zod. Limits on nodes, depth and actions follow DECISIONS D3. Blueprints are versioned. **Review:** Astra.

### P6-02 — Blueprints: execution and logs
Blueprints run on schedule or on events through `runInWorld`. Manual play wins. Add per-empire rate limits, read scopes, run logs with retention, and a fuzz test. **Review:** Astra (required).

### P6-03 — Blueprint block-list editor
A structured, mobile-friendly editor (no React Flow). **Review:** Gemini.

### P6-04 — Alliances and treaties
Add alliances, invites, roles and treaties, with treaty effects applied through the write path. Shared vision follows the alliance rules.

### P6-05 — Espionage
Spy missions as scheduled events, and partial, time-stamped observation reports. **Acceptance:** leak tests.

### P6-06 — Miracles
Miracle windows as scheduled events, with ledger-backed costs.

### P6-07 — High-tier visuals
Full effects. Lazy-load a Three.js town or island scene with `import()` and dispose of it on exit. **Acceptance:** the initial bundle is still under 250 KB. **Review:** Gemini.

### P6-08 — k6 load test
Run 1,000 virtual users against staging. **Acceptance:** lag p95 < 5 s, lock-wait p99 < 50 ms and API p95 < 300 ms. **Human:** invite testers.

---

## Phase P7: Public launch

### P7-01 — Legal pages and the age gate
Draft the privacy policy, terms, cookie notice, 13+ wording and GDPR contact details. **Human:** C1 (approve them).

### P7-02 — Payments adapter (Paddle)
A provider-agnostic `billing` module with a Paddle implementation, signed webhooks and idempotent entitlements. The monetisation rules follow DECISIONS D4. **Human:** C3.

### P7-03 — Optional OAuth
Discord and Google through Better Auth. **Human:** C2.

### P7-04 — PITR and the restore drill
Move to the Render Pro workspace and run a point-in-time restore drill using the runbook. **Human:** C4.

### P7-05 — Launch checklist
Budget alerts, uptime monitors, status page, rate limits, chat moderation (DECISIONS D8), and incident runbooks.

---

## Phase P8: Post-1,000 players (only on triggers)

### P8-01 — Role split
Run `SERVER_ROLE=api` ×N and `worker` ×1, triggered when one process misses the p95 targets.

### P8-02 — Shard by world
Route each world to its own executor partition, triggered when lock-wait p99 is above 50 ms.

### P8-03 — Redis fan-out
Add Redis only when a measured SSE fan-out failure occurs. **Human:** D.
