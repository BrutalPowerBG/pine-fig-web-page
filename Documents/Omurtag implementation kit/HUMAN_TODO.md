# Human TODO (do these on the other machine)

- [x] Previous batches pushed: game `e6babb2` (through MVP-11) and planning `7a3d666`, confirmed pushed by user.
- [x] MVP-09 (fenced executor) implemented in game commit `5d658fe`: `executor/{lease.ts,loop.ts}`,
      `/health/worker` route helper, `LISTEN omurtag_events` + next-`due_at` + 30 s reconcile wake-up,
      and 5 real-Postgres integration tests (including two-executor fencing and real-process `SIGKILL`
      restart mid-backlog).
- [x] MVP-10 (HTTP API: health, state, commands, idempotency) implemented in game commit `35d35f4`:
      Fastify `app.ts` / `main.ts` (`SERVER_ROLE=all|api|worker`), Pino header redaction, fail-closed
      auth hook, `/health`, `/health/worker`, `/api/me`, `/api/town/:id` (read-only accrued snapshot),
      `/api/world/:id/map`, `POST /api/commands` (single-tx idempotent execution + canonical payload hash
      + 409 mismatch + 503 `Retry-After` on catch-up/lock contention), shared Zod DTOs, and 9 tests
      (including 7 real-Postgres `fastify.inject` route suites).
- [x] MVP-11 (Dev login and seed world) implemented in game commit `e6babb2`:
      `apps/server/src/seed.ts` (deterministic 40×40 axial hex grid with 3 connected land islands,
      idempotent `pnpm db:seed`, race-safe `provisionDevAccount` with ledger conservation & hex claims),
      `apps/server/src/auth/devAuth.ts` (strict `NODE_ENV !== 'production' && DEV_AUTH === '1'` gating,
      HMAC-SHA256 `HttpOnly; SameSite=Lax` cookie, DB-verified resolver, `POST /api/dev/login` &
      `POST /api/dev/logout`), shared DTOs, and 14 tests (including 6 real-Postgres `fastify.inject`
      suites + concurrency tests). Dev DB `omurtag` seeded idempotently via `pnpm db:seed`.
- [x] MVP-12 (Web shell) implemented in game commit `050ea4b`:
      `WorldContentResponse` DTO + authenticated `GET /api/world/:id/content` route, Vite proxy to
      `127.0.0.1:3000`, React 19 + TanStack Query + Zustand web shell (`LoginPage`, `TownPage`,
      `ResourceBar`, `BuildQueuePanel`, `BuildingsPanel`, `LabourPanel`), 250 ms `BigInt` resource
      interpolation, overdue build auto-refetch, idempotent retry-once command client, and live Vite
      proxy smoke verification. Initial JS bundle: `113.72 kB` gzipped (< 250 kB budget).
- [x] MVP-13 (PixiJS hex map — low tier + art/icon style guide) implemented in game commit `1139902`:
      lazy-loaded PixiJS v8 2.5D hex map (`apps/web/src/map/{hex.ts,quality.ts,HexMap.tsx}`),
      8×8 cached-texture chunk rendering & viewport culling, drag pan + wheel/pinch zoom, low-tier
      detection (mobile & `prefers-reduced-motion`, static water, 30 fps cap, DPR ≤ 1.5),
      `document.hidden` ticker pause, WebGL DOM town-directory fallback, clickable `HexInfoPanel`,
      flat-duotone SVG icon set (`apps/web/src/ui/Icons.tsx`), Midjourney-ready visual & icon style
      guide (`docs/ART_STYLE_AND_ICONS.md`), and `scripts/bundle-size.mjs` wired into CI
      (`pnpm bundle:check`).
- [x] MVP-14 (MVP hardening and local runbook) implemented in game commit `7aed064`:
      optional `clock?: () => Date` in `runInWorld`, 7-day / 50-empire virtual-clock simulation with
      exact SQL ledger conservation (`apps/server/src/executor/virtualClock.test.ts`), isolated
      Playwright Chromium E2E smoke test against throwaway `e2e_smoke` schema on `TEST_DATABASE_URL`
      (`apps/server/src/e2eServer.ts`, `playwright.config.ts`, `tests/e2e/{smoke.spec.ts,global-teardown.ts}`),
      live `pnpm dev` verification, `docs/RUNBOOK-local.md`, and updated `README.md`.
- [x] Full verification passed: **`verify.ps1 -Build -E2E` VERIFY OK** — **121 tests / 20 files**
      (none skipped), Playwright E2E **1/1 passed**, `pnpm content:check` OK, lint, typecheck, build,
      and `pnpm bundle:check` (`116.15 KB` gzip initial JS < `250.00 KB` budget) all pass.
- [x] Full **GPT-6 Astra** testing & verification pass completed across MVP-09 through MVP-14
      (including the MVP-11 security review on `DEV_AUTH`/`NODE_ENV` gating and HMAC cookie
      verification): **0 Critical/High issues and 0 dev-auth security vulnerabilities**. All 5
      reported issues (4 Medium, 1 Low) were fixed in game commit `ac01d69` (`HexMap` Pixi teardown
      on `webglcontextlost`, `TownPage` error + `Retry` when world content fails + SSR test,
      `e2eServer` `COOKIE_SECRET` fallback before schema reset, `virtualClock.test` 50/50 distinct
      accounts + `command_log` SQL check, and `README.md` `cd ..\omurtag`), and full verification
      passed (**122 tests / 20 files**, Playwright E2E **1/1 passed**, `pnpm content:check` OK,
      lint, typecheck, build, and `pnpm bundle:check` at `116.23 KB` gzip < `250.00 KB` budget).
- [ ] Push MVP-12, MVP-13, MVP-14, and the Astra verification fixes from the coding checkout in
      **both** repos (`git push` in each) when ready. Unpushed game commits: `050ea4b` (MVP-12),
      `1139902` (MVP-13), `7aed064` (MVP-14), and `ac01d69` (Astra fixes) ahead of `origin/main`
      `e6babb2`; unpushed planning commits: `9a2337f` (MVP-12 handoff), `3d87d22` (MVP-13 handoff),
      `0602384` (MVP-14 handoff), + this Astra-verification handoff ahead of `origin/main` `7a3d666`.
      Neither repo was pushed by the agent.
- [ ] On the other machine (after pushing), install the new `@playwright/test` dependency and
      Chromium binary (`pnpm install` and `pnpm exec playwright install chromium` in `omurtag`),
      check GitHub Actions on the Node 24 CI runtime, and rerun the commands below to confirm
      **VERIFY OK**. Keep secrets local; do not paste connection strings.
- [ ] Separate agent follow-up: fix CRLF/LF false positives in the portable setup check, then rerun
      `node .agents/skills/machine-sync/scripts/sync.mjs --check` from the planning repo.
- [ ] Tick these items, then delete this file once all are done.

From the **planning repo root on the other machine**, after both repos have been pushed:

```powershell
git pull --ff-only
git -C ..\omurtag pull --ff-only
node .agents/skills/machine-sync/scripts/replicate.mjs
pnpm --dir ..\omurtag install
pnpm --dir ..\omurtag exec playwright install chromium
Set-Location 'Documents\Omurtag implementation kit'
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\verify.ps1 -Build -E2E
pnpm --dir ..\..\..\omurtag run bundle:check
```

All MVP steps (**MVP-01 through MVP-14**) are complete and GPT-6 Astra verified! Next up: push/CI
validation and Phase 2 / post-MVP planning.