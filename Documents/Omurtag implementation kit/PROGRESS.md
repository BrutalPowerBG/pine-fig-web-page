# Progress

RepoPath: ..\..\..\omurtag

`RepoPath` is relative to this kit folder, so it means "a folder named `omurtag` next to the website repo"
(for example `C:\Tests\omurtag` when the website repo is `C:\Tests\Test 1`). To use another location on one
machine without editing this file, set `$env:OMURTAG_REPO`.

Format: `- [ ] ID Title`. Scripts parse this file, so keep the format. Tick a step only after `verify.ps1` passes.

## Current status / handoff

Update this section at the end of every session.

- **Last updated by:** Copilot, 2026-12-29, GPT-6 Astra verification pass (MVP-09–MVP-14) and fixes (`ac01d69`).
- **Game repo:** https://github.com/BrutalPowerBG/omurtag (private, SHA-256). Local main is
  `ac01d69` (unpushed commits: `050ea4b` MVP-12, `1139902` MVP-13, `7aed064` MVP-14, and `ac01d69`
  GPT-6 Astra verification fixes); remote `origin/main` is `e6babb2` (MVP-11). No push performed.
  Neon project `rough-base-93395388`.
  Databases `omurtag` (dev, migrated through `0001_write_path` and seeded with world 1 via
  `pnpm db:seed`) and `omurtag_test`.
- **Planning repo:** https://github.com/BrutalPowerBG/pine-fig-web-page (SHA-1). Remote
  `origin/main` is `7a3d666` (unpushed local commits: `9a2337f` MVP-12 handoff, `3d87d22` MVP-13
  handoff, `0602384` MVP-14 handoff + this Astra-verification handoff). Push both repositories
  together when ready.
- **State:** **All MVP steps (MVP-01 through MVP-14) are implemented, verified, and audited by
  GPT-6 Astra.** `replicate.mjs` succeeded. `.env` points at `omurtag` and `omurtag_test` with
  `NODE_ENV=development`, `DEV_AUTH=1`, `COOKIE_SECRET` (43 chars), and `WORLD_SEED=1`. `pnpm dev`
  starts Fastify API + fenced ExecutorLoop (`http://127.0.0.1:3000`) and Vite
  (`http://localhost:5173`, proxying `/api` and `/health`) cleanly together. `runInWorld` accepts
  an optional injected `clock?: () => Date`, verified by a 7-day / 50-empire SQL ledger conservation
  simulation (`virtualClock.test.ts`, asserting all 50 accounts participate in `command_log`).
  Playwright (`@playwright/test` `1.66.1` + Chromium) runs an isolated E2E smoke test against
  throwaway schema `e2e_smoke` on `TEST_DATABASE_URL` (`pnpm test:e2e`). Initial JS bundle is
  `116.23 KB` gzipped (budget `< 250 KB`, verified by `pnpm bundle:check`).
- **Skills:** canonical pack is `.agents/skills/` in the website and game repos only.
  Sync no longer copies `machine-sync` or the Neon skills into user folders such as
  `~/.cursor/skills`. On a new machine run
  `node .agents/skills/machine-sync/scripts/replicate.mjs`. See `MACHINE_HANDOFF.md`.
- **Handoff rule:** always tick completed human actions in `HUMAN_CHECKLIST.md` and `HUMAN_TODO.md`.
  Before the other machine continues, always update `HUMAN_TODO.md`, this section, and any
  other instruction file whose facts changed.
- **Waiting on the human:**
  1. Push MVP-12, MVP-13, MVP-14, and the Astra verification fixes in both repos when ready.
  2. On the other machine after pulling, run `pnpm install` and
     `pnpm exec playwright install chromium` (new root devDependency `@playwright/test`), then verify
     with `scripts\verify.ps1 -Build -E2E` and `pnpm bundle:check`, and check GitHub Actions on the
     Node 24 CI runtime.
  3. The separate portable-sync line-ending issue remains open.
- **Next implementation step:** Full MVP (MVP-01–MVP-14) complete and GPT-6 Astra audited! Next up
  is human push/CI check, then Phase 2 / post-MVP planning.

### GPT-6 Astra verification pass (MVP-09–MVP-14) & fixes, 2026-12-29

- Audited `6185a18..7aed064` (MVP-09 through MVP-14, including dedicated MVP-11 dev-auth security
  review): **0 Critical/High issues and 0 dev-auth security vulnerabilities**.
- Fixed all 5 reported issues (4 Medium, 1 Low) in game commit `ac01d69`:
  - `apps/web/src/map/HexMap.tsx`: added idempotent `disposePixi()` stopping the PixiJS ticker,
    destroying the application, and detaching listeners on `webglcontextlost`, init failure, and
    unmount.
  - `apps/web/src/ui/TownPage.tsx` & `apps/web/src/ui/ui.test.tsx`: surfaced a `role="alert"` error
    panel with `Retry` whenever `contentQuery` fails (even after `townQuery` succeeds), plus a
    focused SSR regression test.
  - `apps/server/src/e2eServer.ts`: validated and defaulted `COOKIE_SECRET` (not `DEV_AUTH_SECRET`)
    before resetting the `e2e_smoke` schema so E2E boots without a `.env` file.
  - `apps/server/src/executor/virtualClock.test.ts`: executed immediate mid-build cancel follow-ups
    inline without skipping scheduled empire turns, asserting all 50 accounts participate both in
    memory and via SQL `COUNT(DISTINCT account_id) = 50` on `command_log`.
  - `README.md`: added `cd ..\omurtag` before Docker/`pnpm` quick-start commands.
- Re-verified: `pnpm lint`, `pnpm typecheck`, `pnpm test` (**20 test files / 122 tests passed**,
  none skipped), `pnpm build`, `pnpm test:e2e` (**1/1 passed**), `pnpm content:check`, and
  `pnpm bundle:check` (**`116.23 KB` gzip** vs `250.00 KB` budget) all pass.

### MVP-14 — MVP hardening and local runbook, 2026-12-29

- Implemented in game commit `7aed064`:
  - `apps/server/src/executor/writePath.ts`: added optional `clock?: () => Date` to `RunOptions` so
    `runInWorld` supports deterministic virtual-clock simulation while preserving monotonic
    `greatest($2::timestamptz, c.watermark)` semantics.
  - `apps/server/src/executor/virtualClock.test.ts`: two real-Postgres integration tests — watermark
    monotonicity under clock regression, and a **7-day / 50-empire** random simulation through
    `executeCommand` / `runInWorld` (builds, mid-build cancel refunds, labour reallocations, and
    multi-day offline catch-up) asserting exact SQL ledger conservation
    (`town_resource.amount = COALESCE(SUM(ledger_entries.delta), 0)`), non-negative stock, zero
    overdue pending events, and full ledger reason coverage (`starting_grant`, `production`,
    `build:*`, `refund:*`).
  - `package.json` & `pnpm-lock.yaml`: added `@playwright/test` (`1.66.1`) to root devDependencies.
  - `apps/server/src/e2eServer.ts`, `playwright.config.ts`, `tests/tsconfig.json`,
    `tests/e2e/global-teardown.ts`, `tests/e2e/smoke.spec.ts`, `eslint.config.js`: isolated
    Playwright Chromium smoke test running Fastify (`127.0.0.1:3100`, throwaway `e2e_smoke` schema
    on `TEST_DATABASE_URL`) + Vite (`127.0.0.1:5174`) covering dev login, queueing `Sawmill` Lv. 1,
    active Build Queue (`1 / 3`), reload persistence, World Map navigation, zero `pageerror`s, and
    guaranteed `e2e_smoke` schema teardown.
  - `docs/RUNBOOK-local.md` & `README.md`: complete local runbook (prerequisites, `.env`, Docker/Neon,
    migrate/seed/reset, `pnpm dev` & split API/worker roles, unit/virtual-clock/E2E/bundle tests,
    troubleshooting) and updated project status & script table.
- Verified `pnpm dev` live: `http://127.0.0.1:3000/health`, `http://localhost:5173/health`,
  `http://localhost:5173/health/worker` (active fenced executor lease), and `http://localhost:5173/`
  all returned HTTP 200.
- `scripts\verify.ps1 -Build -E2E`: **VERIFY OK** — `pnpm lint`, `pnpm typecheck`, `pnpm test`
  (**20 test files / 121 tests passed**, none skipped), `pnpm build`, and `pnpm test:e2e`
  (**1/1 passed** in `12.8s`).
- `pnpm content:check` (`4 resources, 5 buildings, 2 units`) and `pnpm bundle:check`
  (**`116.15 KB` gzip** initial JS vs `250.00 KB` budget) both PASS.

### MVP-13 — PixiJS hex map (low tier) & art style guide, 2026-12-29

- Implemented in game commit `1139902`:
  - `apps/web/src/map/hex.ts`: pointy-top axial hex math (`axialToPixel`, `pixelToAxial`,
    `axialRound`, `hexDistance`, `hexPolygonPoints`, 2.5D `hexSouthLipPoints`), 8×8 chunk grouping
    sorted top-to-bottom (`groupHexesIntoChunks`, `computeHexesWorldBounds`), viewport culling
    (`getViewportWorldRect`, `rectsIntersect`), camera centering & cursor/pinch-anchored zoom math,
    and `DEFAULT_WORLD_BBOX` (`0,0,39,39`).
  - `apps/web/src/map/quality.ts`: quality tier detection (`detectQualityTier` defaulting to
    `'low'` on mobile and `prefers-reduced-motion: reduce`), `getQualityProfile` (low tier =
    static water, `maxFps: 30`, `effectiveDpr <= 1.5`), `bindVisibilityPause` pausing PixiJS
    ticker when `document.hidden` is true, and `isWebGLAvailable`.
  - `apps/web/src/map/HexMap.tsx`: PixiJS v8 low-tier 2.5D flat-palette world map with dynamic
    `import('pixi.js')`, one `Graphics` per 8×8 chunk cached via `cacheAsTexture`, viewport chunk
    culling, drag-to-pan, wheel + 2-finger pinch zoom, HUD controls (`+`/`−`/Center/telemetry),
    clickable hex selection with `HexInfoPanel`, and automatic DOM town-list fallback
    (`MapFallbackList`) when WebGL is unavailable or fails.
  - `apps/web/src/lib/api.ts`, `apps/web/src/lib/queries.ts`, `apps/web/src/state/uiStore.ts`,
    `apps/web/src/ui/TownPage.tsx`: `fetchWorldMap`, `useWorldMapQuery`, `activeView` (`town` /
    `map`) & `selectedHexId` UI state, header view switcher, and `React.lazy` `HexMap` loading.
  - `apps/web/src/ui/Icons.tsx`, `ResourceBar.tsx`, `BuildingsPanel.tsx`: flat-duotone 24×24 SVG
    icons ("Sun-Baked Maritime Cartography") for resources (`wood`, `stone`, `food`, `gold`),
    buildings (`town_hall`, `sawmill`, `quarry`, `farm`, `warehouse`), terrain (`land`, `sea`),
    and navigation tabs.
  - `docs/ART_STYLE_AND_ICONS.md`: full art style, color token palette, UI element breakdown,
    icon/entity catalog, and modular Midjourney prompt templates with 5 alternative style presets
    and asset swap instructions.
  - `scripts/bundle-size.mjs`, `package.json` (`pnpm bundle:check`), `.github/workflows/ci.yml`:
    CI gate parsing `apps/web/dist/index.html` and enforcing `< 250 KB` gzip initial JS
    (Invariant 8).
  - `apps/web/src/map/{hex.test.ts,quality.test.ts,map.test.tsx}`: unit & SSR tests covering hex
    geometry, chunking/culling, anchor zoom, low-tier mobile/reduced-motion & DPR cap,
    `document.hidden` ticker pause/resume, `fetchWorldMap`, WebGL DOM fallback, and `HexInfoPanel`.
- `scripts\verify.ps1 -Build`: **VERIFY OK**, **19 test files / 119 tests passed**, none skipped;
  lint, typecheck, and every package build passed.
- `pnpm bundle:check`: **PASS** — Initial JS `391.40 KB` raw / **`116.15 KB` gzip** (budget
  `250.00 KB` gzip); PixiJS split into lazy chunks (`HexMap-*.js` + `lib-*.js`).
- No migration or dependency changes.

### MVP-12 — Web shell, 2026-12-29

- Implemented in game commit `050ea4b`:
  - `packages/shared/src/dto.ts` & `packages/shared/src/index.test.ts`: added `ContentResourceView`,
    `ContentBuildingLevelView`, `ContentBuildingView`, and `WorldContentResponse` Zod DTOs +
    validation test so `apps/web` can display the world's pinned building/resource catalog while
    depending only on `@omurtag/shared`.
  - `apps/server/src/api/state.ts` & `apps/server/src/api/api.test.ts`: added authenticated
    `GET /api/world/:id/content` (`Cache-Control: private, max-age=300`) loading the world's pinned
    content revision from `content_revisions`, with 401/200/400/404 real-Postgres tests.
  - `apps/web/index.html`, `apps/web/vite.config.ts`, `apps/web/src/index.css`,
    `apps/web/src/main.tsx`: Vite dev proxy for `/api` and `/health` to `http://127.0.0.1:3000`,
    Tailwind v4 dark stone base theme, and `QueryClientProvider` root.
  - `apps/web/src/lib/interpolation.ts`: pure integer `BigInt` resource accrual matching
    `@omurtag/sim`'s `valueAt` floor semantics, build queue countdowns + overdue detection,
    milli-unit formatters, `evaluateBuildingAction`, `canCancelQueueItem`, and
    `humanizeCommandReason`.
  - `apps/web/src/lib/api.ts`: typed `ApiError` + fetch client (`fetchMe` mapping `401 -> null`,
    `devLogin`, `devLogout`, `fetchTown` recording `fetchedAtMs`, `fetchWorldContent`, and
    `submitCommand` generating a fresh `crypto.randomUUID()` `Idempotency-Key` and retrying once on
    network error with the exact same key; no retry on HTTP errors or `AbortError`).
  - `apps/web/src/state/uiStore.ts`: Zustand UI-only store (`selectedTownId`, `selectedBuildingId`,
    `notice`, `resetUi`).
  - `apps/web/src/lib/queries.ts`: TanStack Query hooks (`useMeQuery`, `useTownQuery` with 1 s
    polling only while a build is overdue, `useWorldContentQuery`, `useDevLoginMutation`,
    `useDevLogoutMutation`, and `executeCommandAndSync` / `useCommandMutation` invalidating
    `['town', townId]` on both `ok: true` and `ok: false`).
  - `apps/web/src/ui/{App,LoginPage,TownPage,ResourceBar,BuildQueuePanel,BuildingsPanel,LabourPanel}.tsx`:
    React 19 UI shell with 250 ms live interpolation tick, immediate refetch + `Completing…` state
    when an active build reaches `00:00`, cancel-order guard, labour allocation slider, and
    error/status notices.
  - `apps/web/src/{lib/interpolation.test.ts,lib/api.test.ts,state/uiStore.test.ts,ui/ui.test.tsx}`:
    unit and `renderToStaticMarkup` SSR component tests.
- Verified live end-to-end smoke flow through the Vite dev proxy (`http://127.0.0.1:5173`) against
  the real Fastify server + `omurtag_test` DB (`index.html`, `/health`, unauth `401`, dev login
  cookie, `/api/me`, `/api/world/1/content`, `/api/town/:id`, idempotent build + replay,
  `setLabour`, `cancelBuild`, logout).
- `scripts\verify.ps1 -Build`: **VERIFY OK**, **16 test files / 106 tests passed**, none skipped;
  lint, typecheck and every package build passed. Initial web JS bundle: `378.27 kB` raw /
  **`113.72 kB` gzipped** (well under the 250 kB Invariant 8 budget; `pixi.js` not yet imported).
- No migration or dependency changes.

### MVP-11 — Dev login and seed world, 2026-12-29

- Implemented in game commit `e6babb2`:
  - `packages/shared/src/dto.ts` & `packages/shared/src/index.test.ts`: Zod DTOs `DevLoginRequest`,
    `DevLoginResponse`, and `DevLogoutResponse` with username validation tests.
  - `apps/server/src/seed.ts`: deterministic 40×40 axial hex grid (`generateSeedMap`) with exactly
    3 connected land islands surrounded by sea driven by `WORLD_SEED` via `@omurtag/sim`'s
    `createRng`; idempotent `seedWorld` (advisory lock, `content_revisions` publish, world `1`
    `OVERRIDING SYSTEM VALUE` + identity sequence sync, `world_clock`, bulk `unnest` hex insert);
    race-safe `provisionDevAccount` (row-locked account upsert + `world_clock FOR UPDATE`,
    deterministic unclaimed land capital placement, `town_hall: 1`, `labour_permille: 500`,
    `starting_grant` ledger conservation, `hex_claims` for capital + `hexRadiusPerTown`); and
    `pnpm db:seed` CLI entrypoint.
  - `apps/server/src/auth/devAuth.ts`: strict `isDevAuthEnabled` (`NODE_ENV !== 'production'` and
    `DEV_AUTH === '1'`), `resolveDevAuthConfig` (requires `COOKIE_SECRET.length >= 32`),
    HMAC-SHA256 signed `HttpOnly; SameSite=Lax; Path=/` cookie (`omurtag_dev_session`) with
    `timingSafeEqual`, canonical base64url checks, expiry/clock-skew checks, fail-closed duplicate
    cookie rejection, DB-verified `createDevCookieResolver`, and `registerDevAuthRoutes`
    (`POST /api/dev/login`, `POST /api/dev/logout`, `Cache-Control: no-store`, defense-in-depth
    env assertion).
  - `apps/server/src/app.ts` & `apps/server/src/main.ts`: wired optional `devAuth` config for
    `role !== 'worker'` (disabled -> `/api/dev/login` returns `404` and auth remains fail-closed
    `401`; warns if `DEV_AUTH=1` is set under `NODE_ENV=production`).
  - `apps/server/src/auth/devAuth.test.ts`: 14 tests (unit tests for map determinism/3 islands,
    axial hex packing, `WORLD_SEED` parsing, env gating, cookie crypto/tampering/smuggling + 6
    real-Postgres `fastify.inject` suites covering production/disabled `404`, worker `404`,
    `503 world_not_seeded`, `seedWorld` idempotency, first/second login invariants & ledger
    conservation, full cookie session through `/api/me`, `/api/town/:id`, `/api/world/1/map`,
    `/api/commands`, logout & ghost-account `401`, and concurrent same-user + multi-user races).
- Smoke-tested `pnpm db:seed` twice against dev DB `omurtag` (`world 1 created` then `already
  exists`, `seed=1`, `hexes=1600`, `land=225`, `sea=1375`).
- `scripts\verify.ps1 -Build`: **VERIFY OK**, **12 test files / 82 tests passed**, none skipped;
  lint, typecheck and every package build passed. Real Postgres tests used disposable schemas.
- No migration or dependency changes. Game `README.md` documents `/api/dev/login`, `/api/dev/logout`,
  and `pnpm db:seed`.

### MVP-10 — HTTP API: health, state, commands, idempotency, 2026-12-29

- Implemented in game commit `35d35f4`:
  - `packages/shared/src/dto.ts` & `packages/shared/src/index.test.ts`: Zod schemas for `ServerRole`,
    positive-integer route params (`TownIdParam`, `WorldIdParam`), bounded `BBox`/`WorldMapQuery`
    (≤ 10,000 tiles), and response DTOs (`HealthResponse`, `MeResponse`, `TownStateResponse`,
    `WorldMapResponse`, `ApiErrorResponse`).
  - `apps/server/src/executor/loop.ts`: exported `createDbWorkerHealthSource` so `SERVER_ROLE=api`
    serves `/health/worker` directly from PostgreSQL without running an in-process executor.
  - `apps/server/src/executor/events.ts`: added `executeIdempotentCommand` (`IdempotencyConflictError`,
    `TownForbiddenError`) persisting state, `command_log`, `outbox`, and `idempotency` in one
    `runInWorld` transaction while preserving `executeCommand`'s signature and return shape.
  - `apps/server/src/api/{logger.ts,auth.ts,health.ts,state.ts,commands.ts}`, `apps/server/src/app.ts`,
    `apps/server/src/main.ts`: Fastify server with Pino auth/cookie redaction, fail-closed auth hook,
    `GET /health`, `GET /health/worker`, read-only snapshot routes `GET /api/me`, `GET /api/town/:id`
    (accrued resources computed at `serverNow` with no API-side catch-up writes), `GET /api/world/:id/map`,
    `POST /api/commands` (UUID `Idempotency-Key`, canonical SHA-256 payload hash, exact replay, 409 on
    mismatch, `503` + `Retry-After` on `WorldCatchingUp`/lock contention), `SERVER_ROLE=all|api|worker`,
    and graceful `SIGINT`/`SIGTERM` shutdown.
  - `apps/server/src/api/api.test.ts`: 9 tests (unit tests for Pino redaction and canonical hashing +
    7 real-Postgres `fastify.inject` route suites covering all 6 endpoints, `SERVER_ROLE` gating,
    fail-closed auth, resource accrual, bbox bounds, 400/401/403/404/409/503, exact replay including
    gameplay rejections, concurrent duplicate/conflict races, and `WorldCatchingUp` without burning
    idempotency keys).
- `scripts\verify.ps1 -Build`: **VERIFY OK**, **11 test files / 67 tests passed**, none skipped;
  lint, typecheck and every package build passed. Real Postgres tests used disposable schemas.
- No migration or dependency changes. Game `README.md` documents the HTTP API and `SERVER_ROLE`.

### MVP-09 — Fenced executor, 2026-12-29

- Implemented in game commit `5d658fe`:
  - `apps/server/src/executor/lease.ts`: atomic `acquireOrRenewLease` (`INSERT ... ON CONFLICT DO UPDATE`
    with monotonic `token = token + 1`, 5 s default renewal, 15 s default TTL), non-deleting
    `releaseLease` (expires lease while bumping token to preserve monotonicity), and `readLease`.
  - `apps/server/src/executor/loop.ts`: `ExecutorLoop` running lease renewal and `runInWorld(..., { expectedToken })`
    sequentially so a holder never self-fences; dedicated direct `LISTEN omurtag_events` connection
    with auto-reconnect and lost-wakeup protection; wakes on `NOTIFY`, next pending `due_at`, or 30 s
    reconciliation poll; `registerWorkerHealthRoute` for `GET /health/worker` (`lease`,
    `oldestPendingLagMs`, `lastLoopAt`); standalone CLI entrypoint for process-level workers.
  - `apps/server/src/executor/executor.test.ts`: 5 real-Postgres integration tests covering lease
    monotonicity/expiry/release, two-executor takeover & `FencingTokenChanged` rejection (both direct
    and live dual-loop), `LISTEN omurtag_events` & next-`due_at` wake-ups, `/health/worker` (200/503
    and overdue lag), and a real child-process `SIGKILL` mid-backlog restart verifying every event is
    applied exactly once.
- `scripts\verify.ps1 -Build`: **VERIFY OK**, **10 test files / 55 tests passed**, none skipped;
  lint, typecheck and every package build passed. Real Postgres tests used disposable schemas.
- No migration or dependency changes. Game `README.md` documents the fenced executor guarantees.

### Audit fixes, 2026-12-29

- All three findings below are **fixed** in game commit `6185a18`:
  - Published content is loaded from the database and validated with the existing content schemas
    and cross-checks. Per-transaction revision caching replaces the process-wide YAML fallback.
    Queue saves preserve each item's revision; completions and refunds use their pinned content,
    and successor events retain the successor item's revision even in mixed-revision queues.
  - Capped catch-up commits a monotonic watermark through the last processed event, not beyond
    pending work. A batch processing no events leaves the watermark unchanged.
  - Rollback depends on whether COMMIT actually succeeded, not the exception's class. A mutation
    throwing `WorldCatchingUp` rolls back and releases locks; intentional partial commits remain.
- Added seven regression cases. Before the fixes, the probes reproduced ignored published
  content, accepted invalid content, unchanged partial watermarks and an unrolled-back mutation.
  Permanent tests also cover mixed revision queues, pinned refunds, successor pins, future
  watermarks, zero-progress batches, catch-up retries, lock release and client reuse.
- `scripts\verify.ps1 -Build`: **VERIFY OK**, **9 test files / 50 tests passed**, none skipped;
  lint, typecheck and every package build passed. Real Postgres tests used disposable schemas.
- No migration or dependency changes. Game README documents the corrected write-path guarantees.
- Other machine: pull both repos after pushing, replicate the existing setup, then run the full
  verification on Node 24. Remote CI is still unverified. Portable CRLF/LF sync drift is separate
  from these fixes and was not changed in this batch.

### Original validation audit, 2026-12-29 (before the fixes above)

- `scripts\verify.ps1 -Build`: **VERIFY OK**, 9 test files / 43 tests passed, none skipped;
  lint, typecheck and all package builds passed. Real Postgres tests used disposable test schemas.
- `scripts\check-prereqs.ps1`: required prerequisites OK. Local Node is 26.12.1; CI targets Node 24,
  so this run does not certify the CI runtime. Docker and psql remain optional.
- `pnpm content:check`: passed (4 resources, 5 buildings, 2 units).
- Additional real-DB probe: three queued builds completed during one offline catch-up, including
  events inserted by earlier completions. All three events ended done, queue emptied, and resource
  changes exactly equalled summed ledger deltas.
- Built web JS: 68.24 kB gzip, below the 250 kB limit. Only the placeholder exists; HTTP API,
  worker health, login and gameplay/browser E2E remain later steps, not tested features.
- Three additional regression probes **failed** in
  [writePath.ts](../../../omurtag/apps/server/src/executor/writePath.ts):
  1. **Content pinning (high):** publish a valid content body with `cancelRefundPermille = 123`,
     point the world at that revision, then inspect `ctx.content` in `runInWorld`. Actual value is
     800 from local YAML, not 123. The global content cache ignores revision bodies; pending events'
     revisions are not selected either, and saving rewrites queue revisions to the world's revision.
     Resolve immutable content by revision and preserve queued operations' original pins.
  2. **Catch-up watermark (medium):** backdate the watermark an hour, insert two due events, and
     call with `{ maxEvents: 1, maxMs: 60_000 }`. One event commits and `WorldCatchingUp` is thrown,
     but the watermark is unchanged. Persist a safe processed watermark with partial catch-up work.
  3. **Transaction cleanup (medium):** inside a mutation, update labour to 321 and throw
     `WorldCatchingUp`. The same client still reads 321 instead of the original 0: no rollback ran,
     leaving the transaction and locks open. Track whether COMMIT actually completed instead of
     treating every error of this class as proof of commit.
- At audit completion, temporary probes were removed without changing game source. Probe schemas
  were dropped, the deliberately open transaction was rolled back, and the temporary preview
  server was stopped. The subsequent fix batch above adds permanent regression tests.
- `sync.mjs --check` **failed**. All reported game/canonical differences were verified as CRLF/LF
  only, including the machine-sync script tree and portable instruction files. Raw-byte hashing
  produces false drift reports after checkout. Fix consistent line-ending handling; do not treat
  this as missing credentials or perform a broad setup rewrite during a test-only review.
- GitHub Actions status is **unverified**: the GitHub tool returned 404 for this private repo.
  `git ls-remote` independently confirmed both prior commits are pushed. No push was performed here.

## MVP
- [x] MVP-01 Prerequisites and local repository
- [x] MVP-02 Monorepo bootstrap
- [x] MVP-03 Tooling and CI
- [x] MVP-04 Shared DTOs and content package
- [x] MVP-05 Database schema v0 and migrations
- [x] MVP-06 Sim: fixed-point maths, clock and RNG, accrual
- [x] MVP-07 Sim: towns, buildings, build queue (pure)
- [x] MVP-08 §4.3 write path and scheduled events
- [x] MVP-09 Fenced executor
- [x] MVP-10 HTTP API: health, state, commands, idempotency
- [x] MVP-11 Dev login and seed world
- [x] MVP-12 Web shell
- [x] MVP-13 PixiJS hex map (low tier)
- [x] MVP-14 MVP hardening and local runbook

## P3 World and map
- [ ] P3-01 Procedural world generator
- [ ] P3-02 Settling colonies and hex claims
- [ ] P3-03 Shared mines and donations
- [ ] P3-04 Tax vs labour and gold upkeep
- [ ] P3-05 Content publishing pipeline
- [ ] P3-06 Map medium tier
- [ ] P3-07 30-day economy simulation in CI

## P4 Logistics and combat
- [ ] P4-01 Units and recruitment queues
- [ ] P4-02 Fleets and routes
- [ ] P4-03 Vision intervals and SSE
- [ ] P4-04 Battles
- [ ] P4-05 Interception, piracy and blockade
- [ ] P4-06 Fencing and chaos tests

## P5 Auth and deploy
- [ ] P5-01 Better Auth
- [ ] P5-02 Admin console (minimum)
- [ ] P5-03 Observability
- [ ] P5-04 Render deployment
- [ ] P5-05 Cloudflare Pages frontend
- [ ] P5-06 Backups and restore test

## P6 Closed beta
- [ ] P6-01 Blueprints: AST and validation
- [ ] P6-02 Blueprints: execution and logs
- [ ] P6-03 Blueprint block-list editor
- [ ] P6-04 Alliances and treaties
- [ ] P6-05 Espionage
- [ ] P6-06 Miracles
- [ ] P6-07 High-tier visuals
- [ ] P6-08 k6 load test

## P7 Public launch
- [ ] P7-01 Legal pages and the age gate
- [ ] P7-02 Payments adapter (Paddle)
- [ ] P7-03 Optional OAuth
- [ ] P7-04 PITR and the restore drill
- [ ] P7-05 Launch checklist

## P8 Post-1,000 players
- [ ] P8-01 Role split
- [ ] P8-02 Shard by world
- [ ] P8-03 Redis fan-out
