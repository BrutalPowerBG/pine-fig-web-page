# Machine handoff

This file is the portable setup record. Git carries it to every machine. Secrets do not.

Read this together with `setup/machine-state.json` and the `machine-sync` skill.

## Repos

Clone both, side by side:

```powershell
git clone https://github.com/BrutalPowerBG/pine-fig-web-page.git "Pine Fig web page"
git clone https://github.com/BrutalPowerBG/omurtag.git omurtag
```

The game folder must be named `omurtag` and sit next to the website repo, unless `$env:OMURTAG_REPO` is set.

## Skills

Canonical pack: `.agents/skills/`.

After clone or pull, run:

```powershell
node .agents/skills/machine-sync/scripts/replicate.mjs
```

That copies the pack into every known agent project folder in both repos and removes leftover user-level copies of the pack.

## Neon (non-secret)

| Item | Value |
|---|---|
| Organisation | `org-red-cake-41263646` |
| Project | `rough-base-93395388` (`omurtag`) |
| Default branch | `production` |
| App database | `omurtag` on branch `production` |
| Test database | `omurtag_test` on branch `production` |
| Unused default DB | `neondb` (do not use for the game) |
| Extra Neon branch | `test` (expires; recreate if missing) |
| Config | `omurtag/neon.ts` and `omurtag/.neon` |

## Before handing off to the other machine

Always mark completed human actions, then update the todo lists and instruction files before the other machine continues.
Rewrite `Documents/Omurtag implementation kit/HUMAN_TODO.md`, update **Current status / handoff**
in `PROGRESS.md`, and update any other instruction file whose facts changed. Do this after every
batch, including fixes that are not a numbered MVP step. The other machine should be able to
continue from those files after `git pull` and `replicate.mjs`.

## Replicate on another machine

The agent on the other machine should do this. Do not paste connection strings.

1. Install git and Node.js 24+ if they are missing. The replicate script can install pnpm and the Neon CLI.
2. Clone both repos side by side, as above.
3. From the website repo root run:

   ```powershell
   node .agents/skills/machine-sync/scripts/replicate.mjs
   ```

4. If the script exits with code 2, run `neon login` once, then rerun the script.
5. The script pulls both repos, syncs skills, writes `.env` for databases `omurtag` and `omurtag_test`, and runs `pnpm install`.
6. Configure MCP only after you approve the command. MCP keys stay in user agent config, never in the repo.

`.env` is recreated on each machine. It is never committed.

## Tools

- Node.js 24 or newer
- pnpm
- git
- Neon CLI for database work

## Do not commit

`.env`, `.env.local`, API keys, cookies, MCP tokens, or Neon login state.
