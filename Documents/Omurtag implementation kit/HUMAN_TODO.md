# Human TODO (do these on the other machine)

- [x] Previous batches pushed: game `6185a18` and planning `dfd8b70`, verified on `origin/main` 2026-12-29.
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
- [x] Full verification passed: **82 tests / 12 files**, none skipped; lint, typecheck and build pass.
      No new dependencies, migrations, credentials or manual setup needed for MVP-09, MVP-10, or MVP-11.
- [ ] Push this batch from the coding checkout in **both** repos (`git push` in each), then pull
      both repos on the other machine. Unpushed game commits: `35d35f4` (MVP-10) and `e6babb2`
      (MVP-11) ahead of `origin/main` `5d658fe`; unpushed planning commits: `421905e` (MVP-10
      handoff) and the MVP-11 handoff commit ahead of `origin/main` `0cee159`. Neither repo was
      pushed by the agent.
- [ ] On the other machine, check GitHub Actions for game `e6babb2`, using the Node 24 CI runtime.
      Remote CI remains unverified; the earlier GitHub tool request returned 404 for this private repo.
- [ ] On the other machine, rerun the commands below and confirm **VERIFY OK** with all 82 tests
      executed (including executor, HTTP API, and dev-auth/seed suites against real Postgres). Keep
      secrets local; do not paste connection strings.
- [ ] Run the required **GPT-6 Astra** review covering MVP-09, MVP-10, and MVP-11 (including the
      MVP-11 security review on `DEV_AUTH`/`NODE_ENV` gating and HMAC cookie verification).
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

Next implementation step: **MVP-12** (Web shell). No MVP-12 code is included here.