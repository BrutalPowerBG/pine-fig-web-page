# Progress

RepoPath: ..\..\..\omurtag

`RepoPath` is relative to this kit folder, so it means "a folder named `omurtag` next to the website repo"
(for example `C:\Tests\omurtag` when the website repo is `C:\Tests\Test 1`). To use another location on one
machine without editing this file, set `$env:OMURTAG_REPO`.

Format: `- [ ] ID Title`. Scripts parse this file, so keep the format. Tick a step only after `verify.ps1` passes.

## Current status / handoff

Update this section at the end of every session.

- **Last updated by:** Copilot (this machine), MVP-08 committed locally.
- **Game repo:** https://github.com/BrutalPowerBG/omurtag (private, SHA-256). Pushed commit `5327807`
  (`Keep the skill pack in the repo only and stop copying it into user folders.`). Neon project
  `rough-base-93395388`. Databases `omurtag` (dev, migrated to v0) and `omurtag_test`.
- **Planning repo:** https://github.com/BrutalPowerBG/pine-fig-web-page (SHA-1). Pushed commit `695ffa1`
  (`Keep the skill pack in the repos only and always tick completed human actions.`).
- **State:** `replicate.mjs` succeeded. `.env` points at `omurtag` and `omurtag_test`. `pnpm dev` serves
  the web placeholder at http://localhost:5173/ with heading `Omurtag`. The server app still has no
  `src/main.ts`, so the API process exits; that is expected before MVP-08/MVP-10.
- **Skills:** canonical pack is `.agents/skills/` in the website and game repos only.
  Sync no longer copies `machine-sync` or the Neon skills into user folders such as
  `~/.cursor/skills`. On a new machine run
  `node .agents/skills/machine-sync/scripts/replicate.mjs`. See `MACHINE_HANDOFF.md`.
- **Handoff rule:** always tick completed human actions in `HUMAN_CHECKLIST.md` and `HUMAN_TODO.md`.
  Before the other machine continues, always update `HUMAN_TODO.md`, this section, and any
  other instruction file whose facts changed.
- **Waiting on the human:** push both repos from the other machine and run the review (see `HUMAN_TODO.md`).
  MVP-08 is committed locally as game `c8881d7` (not pushed). The dev DB `omurtag` is migrated to
  `0001_write_path` (the shared Neon DB, so no migration is needed on the other machine).
- **Next action for an agent:** start MVP-09 (fenced executor: world lease, loop, LISTEN,
  `/health/worker`). Read `IMPLEMENTATION_PLAN.md` MVP-09. MVP-08 code is in
  `apps/server/src/executor/` (`writePath.ts` = `runInWorld`, `events.ts`, `persist.ts`).
## MVP
- [x] MVP-01 Prerequisites and local repository
- [x] MVP-02 Monorepo bootstrap
- [x] MVP-03 Tooling and CI
- [x] MVP-04 Shared DTOs and content package
- [x] MVP-05 Database schema v0 and migrations
- [x] MVP-06 Sim: fixed-point maths, clock and RNG, accrual
- [x] MVP-07 Sim: towns, buildings, build queue (pure)
- [x] MVP-08 §4.3 write path and scheduled events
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
