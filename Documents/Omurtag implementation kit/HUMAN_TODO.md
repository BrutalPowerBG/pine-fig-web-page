# Human TODO

Agents must not start a new MVP step while this file exists. Delete it when every box is ticked.

This batch: keep the `machine-sync` and Neon skill pack in the website and game repos only. User-level copies under the home directory were removed so other projects do not load them.

Game commit `5327807`. Planning commit `695ffa1`.

1. [x] Commit the uncommitted skill-pack and handoff files in both repos. Do not commit `.env`, `package-lock.json`, or secrets.

2. [x] Push both repos so the other machine can continue.

3. [ ] On the other machine, pull both repos, then from the website repo root run:

   ```powershell
   node .agents/skills/machine-sync/scripts/replicate.mjs
   ```

   If it exits with code 2, run `neon login` once and rerun the script. Do not paste connection strings.

What the other machine should know:

- Canonical skills stay in `.agents/skills/` and the project agent mirrors.
- `sync.mjs` and `replicate.mjs` remove leftover user-level copies of this pack.
- Opening an unrelated project should no longer load `machine-sync` or the Neon skills from `~/.cursor/skills`.
- CI for earlier game commit `33165c5` passed. After this push, wait for CI on `5327807` if you want a fresh green run.

Notes:

- `.env` is secret. Recreate it with `replicate.mjs` or `neon connection-string`. Never commit it.
