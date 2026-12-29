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
- [x] Full verification passed: **67 tests / 11 files**, none skipped; lint, typecheck and build pass.
      No new dependencies, migrations, credentials or manual setup needed for MVP-09 or MVP-10.
- [ ] Push this batch from the coding checkout in **both** repos (`git push` in each), then pull
      both repos on the other machine. Unpushed game commits: `5d658fe` (MVP-09) and `35d35f4`
      (MVP-10); unpushed planning commits: `0cee159` (MVP-09 handoff) and the MVP-10 handoff commit.
      Neither repo was pushed by the agent.
- [ ] On the other machine, check GitHub Actions for game `35d35f4`, using the Node 24 CI runtime.
      Remote CI remains unverified; the earlier GitHub tool request returned 404 for this private repo.
- [ ] On the other machine, rerun the commands below and confirm **VERIFY OK** with all 67 tests
      executed (including executor and HTTP API suites against real Postgres). Keep secrets local;
      do not paste connection strings.
- [ ] Run the required **GPT-6 Astra** review covering MVP-09 and MVP-10.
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

Next implementation step: **MVP-11** (Dev login and seed world). No MVP-11 code is included here.