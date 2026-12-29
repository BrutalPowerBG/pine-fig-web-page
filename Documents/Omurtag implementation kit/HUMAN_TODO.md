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
- [x] Full verification passed: **106 tests / 16 files**, none skipped; lint, typecheck and build pass.
      No new dependencies, migrations, credentials or manual setup needed for MVP-12.
- [ ] Push MVP-12 from the coding checkout in **both** repos (`git push` in each) when ready.
      Unpushed game commit: `050ea4b` (MVP-12) ahead of `origin/main` `e6babb2`; unpushed planning
      commit: MVP-12 handoff ahead of `origin/main` `7a3d666`. Neither repo was pushed by the agent.
- [ ] Run the full **GPT-6 Astra** testing & verification pass on this machine once all MVP steps
      (through MVP-14) are complete (covering MVP-09 through MVP-14, including the MVP-11 security
      review on `DEV_AUTH`/`NODE_ENV` gating and HMAC cookie verification).
- [ ] On the other machine (after pushing), check GitHub Actions on the Node 24 CI runtime and
      rerun the commands below to confirm **VERIFY OK**. Keep secrets local; do not paste connection
      strings.
- [ ] Separate agent follow-up: fix CRLF/LF false positives in the portable setup check, then rerun
      `node .agents/skills/machine-sync/scripts/sync.mjs --check` from the planning repo.
- [ ] Tick these items, then delete this file once all are done.

From the **planning repo root on the other machine**, after both repos have been pushed:

```powershell
git pull --ff-only
git -C ..\omurtag pull --ff-only
node .agents/skills/machine-sync/scripts/replicate.mjs
Set-Location 'Documents\Omurtag implementation kit'
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\verify.ps1 -Build
```

Next implementation step: **MVP-13** (PixiJS hex map — low tier). No MVP-13 code is included here.