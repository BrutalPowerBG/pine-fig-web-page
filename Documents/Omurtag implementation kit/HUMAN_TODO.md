# Human to-do: finish before the next agent session

The agent stopped here because these steps need you. When everything is done, tell the agent **"done"**.
It will delete this file and continue with MVP-01 and MVP-02.

The game repo already exists locally at `C:\Tests\omurtag` (sibling of this website repo) and is pushed to
<https://github.com/BrutalPowerBG/omurtag>.

## A0: Install Node.js 24 LTS and pnpm (HUMAN_CHECKLIST A0)

```powershell
winget install OpenJS.NodeJS.LTS
# Close and reopen the terminal (and VS Code), then:
node -v            # must print v24.x or newer
corepack enable pnpm
pnpm -v
```

If `corepack enable` fails with a permissions error, run `npm install -g pnpm` instead.

## A1: GitHub repo for the game (DONE)

Both repos are pushed: <https://github.com/BrutalPowerBG/omurtag> and the website repo. Nothing to do here.

## A2: Postgres 17 database (HUMAN_CHECKLIST A2)

Pick **one** option:

- **Neon (free, no Docker):** create a project at <https://neon.tech> with Postgres 17. Create two databases, `omurtag` and `omurtag_test`, and copy both connection strings.
- **Docker:** `cd C:\Tests\omurtag; docker compose up -d`. The URLs are already in `.env.example`.

The databases `omurtag` and `omurtag_test` already exist on Neon project `rough-base-93395388`.
`.env` is gitignored, so each machine recreates it with:

```powershell
node .agents/skills/machine-sync/scripts/replicate.mjs
```

If that exits with code 2, run `neon login` once and rerun the script.

## Check

```powershell
cd "C:\Tests\Test 1\Documents\Omurtag implementation kit"
powershell -ExecutionPolicy Bypass -File scripts\check-prereqs.ps1
```

It should report no `[FAIL]` lines. Tick A0–A2 in [HUMAN_CHECKLIST.md](HUMAN_CHECKLIST.md), or let the agent do it.

## On a different machine

Clone both repos side by side, as described in [README.md](README.md) under "Continuing on another machine".
Then run `node .agents/skills/machine-sync/scripts/replicate.mjs` from the website repo root.
If that script asks for Neon sign-in, run `neon login` once and rerun it. Do not paste connection strings.
