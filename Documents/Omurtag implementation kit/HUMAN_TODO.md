# Human TODO (do on the other machine)

Agents must not start a new MVP step while this file exists. Delete it when every box is ticked.

1. [ ] On the machine that has the commits (`C:\Tests`), push both repos, or ask the agent to:
   - `git -C C:\Tests\omurtag push`
   - `git -C "C:\Tests\Test 1" push`
2. [ ] On the other machine, pull both repos, then in `omurtag` run `pnpm install`.
3. [ ] Run `pnpm approve-builds` and review the packages it lists (pixi.js, skills). Approve only what you trust.
4. [ ] Run `powershell -ExecutionPolicy Bypass -File scripts\verify.ps1` from the kit folder. Expect `VERIFY OK`.
5. [ ] On GitHub, confirm CI is green for the latest commit, including the DB tests on the `postgres:17` service.
6. [ ] Optional: run `pnpm dev` and look at the web placeholder in a browser.

Notes:
- The Neon dev database `omurtag` is already migrated to schema v0. Do not re-run destructive migrations.
- `.env` is secret. Copy it by hand or recreate it with `neon connection-string`. Never commit it.
