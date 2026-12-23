# Human TODO (do on the other machine)

Agents must not start a new MVP step while this file exists. Delete it when every box is ticked.

This batch: MVP-07 sim fixes and SHA-256 CI checkout. Game commit `33165c5`. Planning commit `39eed9b`.

1. [ ] Pull both repos. The game repo uses Git SHA-256; a normal `git pull` is enough.

   ```powershell
   git -C omurtag pull
   git -C "Pine Fig web page" pull
   ```

   If the folders are not siblings with those names, use the local paths or `$env:OMURTAG_REPO`.

2. [ ] From the website repo root, replicate setup:

   ```powershell
   node .agents/skills/machine-sync/scripts/replicate.mjs
   ```

   If it exits with code 2, run `neon login` once and rerun the script. Do not paste connection strings.

3. [ ] In the game repo, run `pnpm install`. If pnpm asks, run `pnpm approve-builds` and approve only packages you trust (`pixi.js`, `skills`).

4. [ ] From the kit folder, run:

   ```powershell
   powershell -ExecutionPolicy Bypass -File scripts\verify.ps1 -Build
   ```

   Expect `VERIFY OK` and 39 tests.

5. [ ] On GitHub, confirm CI is green for game commit `33165c5` (`Fix warehouse refunds, labour settlement, and SHA-256 CI checkout.`), including the DB tests on the `postgres:17` service.

   https://github.com/BrutalPowerBG/omurtag/actions

6. [ ] If this machine will push a change to `.github/workflows/`, the GitHub login must include the `workflow` scope:

   ```powershell
   gh auth status
   gh auth refresh -h github.com -s workflow
   ```

7. [ ] Optional: run `pnpm dev` and look at the web placeholder in a browser.

What the other machine should know:

- Cancel refunds now stop at warehouse capacity. The ledger records only the amount actually stored.
- `setLabour` settles production and writes ledger deltas.
- Game CI uses `actions/checkout@v7` and `GIT_DEFAULT_HASH=sha256`. `actions/checkout@v4` cannot fetch this SHA-256 repo.
- The planning repo `pine-fig-web-page` is still SHA-1. GitHub cannot change a repo's hash algorithm after creation.
- Pushing workflow files needs the GitHub `workflow` scope. `repo` alone is not enough.

Notes:

- The Neon dev database `omurtag` is already migrated to schema v0. Do not re-run destructive migrations.
- `.env` is secret. Recreate it with `replicate.mjs` or `neon connection-string`. Never commit it.
