# Human to-do: finish before the next agent session

The agent stopped here because these steps need you. When everything is done, tell the agent **"done"**.
It will delete this file and continue with MVP-01 and MVP-02.

The game repo already exists locally at `C:\Tests\omurtag` (sibling of this website repo). It has one commit: the
bootstrapped templates.

## A0: Install Node.js 24 LTS and pnpm (HUMAN_CHECKLIST A0)

```powershell
winget install OpenJS.NodeJS.LTS
# Close and reopen the terminal (and VS Code), then:
node -v            # must print v24.x or newer
corepack enable pnpm
pnpm -v
```

If `corepack enable` fails with a permissions error, run `npm install -g pnpm` instead.

## A1: Put the game repo on GitHub (HUMAN_CHECKLIST A1)

1. On GitHub, create an **empty** repository, for example `BrutalPowerBG/omurtag`. Make it private, and don't add a README, `.gitignore` or licence.
2. Push the local repo:

   ```powershell
   cd C:\Tests\omurtag
   git remote add origin https://github.com/BrutalPowerBG/omurtag.git
   git push -u origin main
   ```

3. Push the website repo too, so that the kit and `PROGRESS.md` reach the other machine:

   ```powershell
   cd "C:\Tests\Test 1"
   git push
   ```

## A2: Postgres 17 database (HUMAN_CHECKLIST A2)

Pick **one** option:

- **Neon (free, no Docker):** create a project at <https://neon.tech> with Postgres 17. Create two databases, `omurtag` and `omurtag_test`, and copy both connection strings.
- **Docker:** `cd C:\Tests\omurtag; docker compose up -d`. The URLs are already in `.env.example`.

Then create the env file. It is gitignored, so you must repeat this on every machine:

```powershell
cd C:\Tests\omurtag
Copy-Item .env.example .env
notepad .env   # set DATABASE_URL and TEST_DATABASE_URL
```

## Check

```powershell
cd "C:\Tests\Test 1\Documents\Omurtag implementation kit"
powershell -ExecutionPolicy Bypass -File scripts\check-prereqs.ps1
```

It should report no `[FAIL]` lines. Tick A0–A2 in [HUMAN_CHECKLIST.md](HUMAN_CHECKLIST.md), or let the agent do it.

## On a different machine

Do A0. Clone both repos side by side, as described in [README.md](README.md) under "Continuing on another machine".
Then do the `.env` part of A2.
