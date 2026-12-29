# Human TODO (do these on the other machine)

- [x] Previous batches pushed: game `c8881d7` and planning `b85b504`, verified 2026-12-29.
- [x] All three audit findings fixed in game commit `6185a18`: published/pinned content,
      partial-batch watermarks and transaction cleanup. Seven regression cases added.
- [x] Full verification passed: **50 tests / 9 files**, none skipped; lint, typecheck and build pass.
      No new dependencies, migrations, credentials or manual setup needed for these fixes.
- [ ] Push this batch from the coding checkout in **both** repos (`git push` in each), then pull
      both repos on the other machine. The game fix commit is `6185a18`; the planning commit contains
      this handoff. Neither was pushed by the agent.
- [ ] On the other machine, check GitHub Actions for game `6185a18`, using the Node 24 CI runtime.
      Remote CI remains unverified; the earlier GitHub tool request returned 404 for this private repo.
- [ ] On the other machine, rerun the commands below and confirm **VERIFY OK** with all 50 tests
      executed. Keep secrets local; do not paste connection strings.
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

Next implementation step: **MVP-09**, after these handoff checks. No MVP-09 code is included here.