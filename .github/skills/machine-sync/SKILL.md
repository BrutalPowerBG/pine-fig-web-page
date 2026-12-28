---
name: machine-sync
description: >-
  Keeps agent skills, machine setup, and project files consistent across
  computers by storing the portable state in git. Use when starting a session,
  cloning or pulling either repo, adding or updating a skill, changing Neon or
  toolchain setup, switching machines, or when the user asks to continue work
  on another computer.
---

# Machine sync

Portable state lives in the two git repos. Machine-local secrets stay on the
machine. Canonical skills live in `.agents/skills/`.

## Repos

| Repo | Role |
|---|---|
| Website / planning repo (`pine-fig-web-page`) | Kit, `PROGRESS.md`, skill pack source of truth, `MACHINE_HANDOFF.md` |
| Game repo (`omurtag`, sibling folder) | Game code, `neon.ts`, `.neon`, copied skill pack |

Read [MACHINE_HANDOFF.md](../../../MACHINE_HANDOFF.md) and
[setup/machine-state.json](../../../setup/machine-state.json) before changing setup.

## Start of every session

1. Read `MACHINE_HANDOFF.md`, `Documents/Omurtag implementation kit/PROGRESS.md`, and
   `Documents/Omurtag implementation kit/HUMAN_TODO.md` if it exists. Verify every open human
   item and tick the ones that are already done.
2. From the website repo root, replicate setup:

```bash
node .agents/skills/machine-sync/scripts/replicate.mjs
```

3. If that exits with code 2, ask the human to run `neon login` once, then rerun the script. Do not ask them to paste connection strings.
4. If `--check` would fail, run sync again, then re-check:

```bash
node .agents/skills/machine-sync/scripts/sync.mjs --check
```

5. Never copy secrets into git. MCP still needs the human's confirmation before any key is minted.

## When you add or change a skill

1. Write the skill only under `.agents/skills/<skill-name>/` in the website repo.
2. Run `node .agents/skills/machine-sync/scripts/sync.mjs`.
3. Update `setup/machine-state.json` skill list and `MACHINE_HANDOFF.md`.
4. Leave commits and pushes to the human unless they asked you to commit.

Keep this pack in the website and game repos only. Do not install these skills into user folders such as `~/.grok/skills` or `~/.cursor/skills`. Sync removes leftover user-level copies of the pack.

## What travels through git

- Skill pack and every agent mirror listed in the sync script
- `AGENTS.md`, `MACHINE_HANDOFF.md`, `setup/machine-state.json`
- Game `neon.ts`, `.neon` (project and org ids only), `package.json` Neon dependencies
- Kit progress, decisions, and human checklists

## What stays on the machine

- `.env`, `.env.local`, API keys, cookies, Neon CLI login, MCP bearer tokens

## Other machine

Follow the "Continuing on another machine" section of
`Documents/Omurtag implementation kit/README.md`. After both repos are cloned
side by side, run `replicate.mjs`. The human only signs in to Neon if the
script reports that login is missing.

## Before handing off to the other machine

Always mark completed human actions, then update the todo lists and instruction files before the other machine
continues. Rewrite `Documents/Omurtag implementation kit/HUMAN_TODO.md` for the
remaining human actions, update `PROGRESS.md` **Current status / handoff**, and
update any other instruction file whose facts changed (`MACHINE_HANDOFF.md`,
kit `README.md`, `AGENTS.md`, `AGENT_INSTRUCTIONS.md`, `HUMAN_CHECKLIST.md`).
Do this after every batch, including fixes that are not a numbered MVP step.
