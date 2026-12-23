# Omurtag implementation kit

A step-by-step, model-agnostic build kit for **Omurtag**. It follows the architecture in
[Plan Synthesised.md](../Omurtag%20technical%20architecture%20plans/Plan%20Synthesised.md).

## How to use

1. Install the prerequisites. Run `scripts\check-prereqs.ps1` to see what is missing.
2. Give any coding model this prompt:

   > Read `Documents/Omurtag implementation kit/AGENT_INSTRUCTIONS.md` and **implement the next step**.

3. The model reads [PROGRESS.md](PROGRESS.md), runs `scripts\next-step.ps1`, implements that one step, runs `scripts\verify.ps1`, ticks the step and commits. You push.
4. Repeat. Some steps need you to do something first, such as creating an account or adding a secret. They are marked **HUMAN** and listed in [HUMAN_CHECKLIST.md](HUMAN_CHECKLIST.md).

## Layout

| Path | Purpose |
|---|---|
| [AGENT_INSTRUCTIONS.md](AGENT_INSTRUCTIONS.md) | Rules every implementing model must follow |
| [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md) | Every step: MVP first, then phases P2–P8 |
| [PROGRESS.md](PROGRESS.md) | Checkbox tracker, parsed by the scripts |
| [HUMAN_CHECKLIST.md](HUMAN_CHECKLIST.md) | Accounts, secrets and decisions only a human can provide |
| [DECISIONS.md](DECISIONS.md) | Default answers to the open questions (§11), which can be overridden |
| `templates\` | Starter files that `bootstrap-monorepo.ps1` copies into the game repo |
| `scripts\` | PowerShell 5.1-compatible helpers |
| `../../.agents/skills/` | Canonical agent skills, including `machine-sync` |
| `../../MACHINE_HANDOFF.md` | Portable setup record for the next machine |

## Scripts

| Script | What it does |
|---|---|
| `check-prereqs.ps1 [-RepoPath <dir>]` | Checks git, Node 24+, pnpm, Docker (optional) and `.env` |
| `bootstrap-monorepo.ps1 -RepoPath <dir>` | Creates the monorepo skeleton from `templates\` (never overwrites) |
| `next-step.ps1 [-List]` | Prints the full section for the next unchecked step |
| `mark-step-done.ps1 -StepId MVP-03` | Ticks a step in `PROGRESS.md` |
| `verify.ps1 [-RepoPath <dir>] [-Build] [-E2E]` | Runs lint, typecheck and test (plus build and e2e if asked) |

## Where the game code lives

The game is a **separate git repository**. `RepoPath:` in `PROGRESS.md` is `..\..\..\omurtag`, relative to this
kit folder, which means a folder named `omurtag` **next to** this website repo. Every script reads it from there.
To use a different location on one machine only, set `$env:OMURTAG_REPO` instead of editing the file.

## Continuing on another machine

Two repositories carry all the state: this website repo (the kit, `PROGRESS.md`, and the skill pack) and the game
repo (the code, `neon.ts`, and a copy of the skill pack). Both must be pushed to GitHub. Secrets stay on each machine.

1. Install git and Node.js 24 LTS if they are missing.
2. Clone both repos side by side:

   ```powershell
   git clone https://github.com/BrutalPowerBG/pine-fig-web-page.git "Pine Fig web page"
   git clone https://github.com/BrutalPowerBG/omurtag.git omurtag
   ```

   If you use other folder names, set `$env:OMURTAG_REPO` to the game repo path.
3. From the website repo root, let the agent replicate setup:

   ```powershell
   node .agents/skills/machine-sync/scripts/replicate.mjs
   ```

   If that exits with code 2, run `neon login` once and rerun the script. Do not copy `.env` through git.
4. Read [MACHINE_HANDOFF.md](../../MACHINE_HANDOFF.md), [HUMAN_TODO.md](HUMAN_TODO.md) if it exists, and the **Current status / handoff** section of [PROGRESS.md](PROGRESS.md), then run `scripts\check-prereqs.ps1` and `scripts\next-step.ps1`.

The coding machine must update `HUMAN_TODO.md`, `PROGRESS.md`, and any other instruction file whose facts changed before the other machine continues.
