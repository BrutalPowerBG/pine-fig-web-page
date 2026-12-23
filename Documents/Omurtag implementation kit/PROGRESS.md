# Progress

RepoPath: ..\..\..\omurtag

`RepoPath` is relative to this kit folder, so it means "a folder named `omurtag` next to the website repo"
(for example `C:\Tests\omurtag` when the website repo is `C:\Tests\Test 1`). To use another location on one
machine without editing this file, set `$env:OMURTAG_REPO`.

Format: `- [ ] ID Title`. Scripts parse this file, so keep the format. Tick a step only after `verify.ps1` passes.

## Current status / handoff

Update this section at the end of every session.

- **Last updated by:** Grok 4.7, 2026-12-23, machine-sync, Neon databases, and replicate script.
- **Kit state:** all templates are written, including `ci.yml`, `0000_init.sql`, `write-path.ts` and `_later\`.
  The scripts have been smoke-tested on Windows PowerShell 5.1.
- **Game repo:** pushed to https://github.com/BrutalPowerBG/omurtag (private, SHA-256). Neon project
  `rough-base-93395388` is linked. Databases are `omurtag` and `omurtag_test` on branch `production`.
- **Skills:** canonical pack is `.agents/skills/`. On a new machine run
  `node .agents/skills/machine-sync/scripts/replicate.mjs`. See `MACHINE_HANDOFF.md`.
- **Waiting on the human:** confirm `HUMAN_TODO.md` is done. A0 and A2 are done on the first machine;
  another machine reruns `replicate.mjs` and `neon login` if asked. Do not start a step while that file exists.
  Neon MCP still needs confirmation before any key is minted.
- **Next action for an agent:** once `HUMAN_TODO.md` is gone, re-run `check-prereqs.ps1` and tick MVP-01. Then finish
  MVP-02 from step 2 (`pnpm install`, dependencies, workspace wiring). The template files are already copied.

## MVP
- [ ] MVP-01 Prerequisites and local repository
  - partial: repo created and pushed (A1 done); waiting on HUMAN A0
- [ ] MVP-02 Monorepo bootstrap
  - partial: templates copied and committed; pnpm install + deps + workspace wiring remain
- [ ] MVP-03 Tooling and CI
- [ ] MVP-04 Shared DTOs and content package
- [ ] MVP-05 Database schema v0 and migrations
- [ ] MVP-06 Sim: fixed-point maths, clock and RNG, accrual
- [ ] MVP-07 Sim: towns, buildings, build queue (pure)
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
