# Progress

RepoPath: ..\..\..\omurtag

`RepoPath` is relative to this kit folder, so it means "a folder named `omurtag` next to the website repo"
(for example `C:\Tests\omurtag` when the website repo is `C:\Tests\Test 1`). To use another location on one
machine without editing this file, set `$env:OMURTAG_REPO`.

Format: `- [ ] ID Title`. Scripts parse this file, so keep the format. Tick a step only after `verify.ps1` passes.

## Current status / handoff

Update this section at the end of every session.

- **Last updated by:** Grok 4.7, 2026-12-23, MVP-07 sim fixes, SHA-256 CI checkout, and other-machine handoff files.
- **Game repo:** https://github.com/BrutalPowerBG/omurtag (private, SHA-256). Pushed commit `33165c5`:
  cancel refunds clamp to warehouse capacity, `setLabour` settles production, CI uses `actions/checkout@v7`
  with `GIT_DEFAULT_HASH=sha256`. Neon project `rough-base-93395388`. Databases `omurtag` (dev, migrated to v0)
  and `omurtag_test`.
- **Planning repo:** https://github.com/BrutalPowerBG/pine-fig-web-page (SHA-1). Pushed commit `39eed9b`
  with the matching kit CI templates. GitHub cannot change a repo's hash algorithm after creation.
- **State:** `verify.ps1 -Build` gives VERIFY OK (lint, typecheck, 39 tests, build). GitHub CI for `33165c5`
  is green. MVP-07 CI had failed because `actions/checkout@v4` inits SHA-1 and cannot fetch this SHA-256 repo.
  Pushing `.github/workflows/` needs the GitHub `workflow` scope.
- **Skills:** canonical pack is `.agents/skills/`. On a new machine run
  `node .agents/skills/machine-sync/scripts/replicate.mjs`. See `MACHINE_HANDOFF.md`.
- **Handoff rule:** before the other machine continues, always update `HUMAN_TODO.md`, this section, and any
  other instruction file whose facts changed.
- **Waiting on the human:** do the items in `HUMAN_TODO.md` on the other machine, then delete the file.
  Do not start a step while that file exists.
- **Next action for an agent:** after `HUMAN_TODO.md` is gone, pull both repos, run `verify.ps1`, then start
  MVP-08 (the §4.3 write path and scheduled events). Read `IMPLEMENTATION_PLAN.md` MVP-08 and
  `templates\write-path.ts`.
- **Other machine should test:** refunds do not exceed warehouse capacity; `setLabour` settles production;
  `verify.ps1 -Build` is VERIFY OK with 39 tests; GitHub CI is green on the SHA-256 checkout.

## MVP
- [x] MVP-01 Prerequisites and local repository
- [x] MVP-02 Monorepo bootstrap
- [x] MVP-03 Tooling and CI
- [x] MVP-04 Shared DTOs and content package
- [x] MVP-05 Database schema v0 and migrations
- [x] MVP-06 Sim: fixed-point maths, clock and RNG, accrual
- [x] MVP-07 Sim: towns, buildings, build queue (pure)
- [ ] MVP-08 §4.3 write path and scheduled events
- [ ] MVP-09 Fenced executor
- [ ] MVP-10 HTTP API: health, state, commands, idempotency
- [ ] MVP-11 Dev login and seed world
- [ ] MVP-12 Web shell
- [ ] MVP-13 PixiJS hex map (low tier)
- [ ] MVP-14 MVP hardening and local runbook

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
