# Human TODO (do these on the other machine)

- [x] Previous batches pushed: game `6185a18` and planning `dfd8b70`, verified on `origin/main` 2026-12-29.
- [x] MVP-09 (fenced executor) implemented in game commit `5d658fe`: `executor/{lease.ts,loop.ts}`,
      `/health/worker` route helper, `LISTEN omurtag_events` + next-`due_at` + 30 s reconcile wake-up,
      and 5 real-Postgres integration tests (including two-executor fencing and real-process `SIGKILL`
      restart mid-backlog).
- [x] Full verification passed: **55 tests / 10 files**, none skipped; lint, typecheck and build pass.
      No new dependencies, migrations, credentials or manual setup needed for MVP-09.
- [ ] Push this batch from the coding checkout in **both** repos (`git push` in each), then pull
      both repos on the other machine. The game commit is `5d658fe`; the planning commit contains
      this handoff and marks `MVP-09` done. Neither was pushed by the agent.
- [ ] On the other machine, check GitHub Actions for game `5d658fe`, using the Node 24 CI runtime.
      Remote CI remains unverified; the earlier GitHub tool request returned 404 for this private repo.
- [ ] On the other machine, rerun the commands below and confirm **VERIFY OK** with all 55 tests
      executed (including the two-executor and process-restart tests against real Postgres). Keep
      secrets local; do not paste connection strings.
- [ ] Run the required **GPT-6 Astra** review for MVP-09 before starting MVP-10.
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

Next implementation step: **MVP-10** (HTTP API: health, state, commands, idempotency), after these
handoff checks and review. No MVP-10 code is included here.