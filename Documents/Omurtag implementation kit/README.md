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

## Scripts

| Script | What it does |
|---|---|
| `check-prereqs.ps1 [-RepoPath <dir>]` | Checks git, Node 24+, pnpm, Docker (optional) and `.env` |
| `bootstrap-monorepo.ps1 -RepoPath <dir>` | Creates the monorepo skeleton from `templates\` (never overwrites) |
| `next-step.ps1 [-List]` | Prints the full section for the next unchecked step |
| `mark-step-done.ps1 -StepId MVP-03` | Ticks a step in `PROGRESS.md` |
| `verify.ps1 [-RepoPath <dir>] [-Build] [-E2E]` | Runs lint, typecheck and test (plus build and e2e if asked) |

## Where the game code lives

By default, the game is a **separate repository** (recommended), for example `C:\Tests\omurtag`.
Set it once in `PROGRESS.md` under `RepoPath:`. Every script reads it from there.
