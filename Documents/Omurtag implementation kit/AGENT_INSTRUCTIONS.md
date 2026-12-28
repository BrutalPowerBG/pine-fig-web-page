# Instructions for the implementing model

You are implementing Omurtag, one step at a time. The source of truth is
[Plan Synthesised.md](../Omurtag%20technical%20architecture%20plans/Plan%20Synthesised.md).
If this kit and the plan disagree, follow the plan and point out the conflict.

## Workflow for "implement the next step"

0. Follow the `machine-sync` skill. Read `MACHINE_HANDOFF.md` at the website repo root and run `node .agents/skills/machine-sync/scripts/replicate.mjs` from that root so this machine matches the repo setup.
1. Always mark completed human actions. Read [HUMAN_CHECKLIST.md](HUMAN_CHECKLIST.md) and [HUMAN_TODO.md](HUMAN_TODO.md) if it exists. Verify each open item and tick every box that is already done. Do not wait for the human to say "done". If [HUMAN_TODO.md](HUMAN_TODO.md) still has an open required item, do not start a step. Delete that file only when every required box is ticked.
2. Read [PROGRESS.md](PROGRESS.md), especially **Current status / handoff**. `RepoPath` is relative to this kit folder (or comes from `$env:OMURTAG_REPO`). If the game repo is missing on this machine, clone it there (see "Continuing on another machine" in [README.md](README.md)) or ask the human for its URL.
3. Run `powershell -ExecutionPolicy Bypass -File scripts\next-step.ps1` from this kit folder. It prints exactly one step.
4. If the step has a **HUMAN** prerequisite that is not ticked in [HUMAN_CHECKLIST.md](HUMAN_CHECKLIST.md), stop. Tell the user exactly what to do, then wait.
5. Implement **only that step**, inside `RepoPath`. Don't start the next step and don't refactor code that isn't related to it.
6. Add or update the tests listed under *Acceptance*. Tests decide whether the step is done.
7. Run `scripts\verify.ps1`, plus `-Build` or `-E2E` if the step says so. Fix failures until it passes.
8. Run `scripts\mark-step-done.ps1 -StepId <ID>`.
9. Update the other-machine instruction files **before** finishing: rewrite [HUMAN_TODO.md](HUMAN_TODO.md), update **Current status / handoff** in `PROGRESS.md`, and update any other instruction file whose facts changed (`MACHINE_HANDOFF.md`, this file, kit `README.md`, `AGENTS.md`, `HUMAN_CHECKLIST.md`). Then make two commits, each with the message `<ID>: <title>` and this trailer:
   `Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>`
   - one in `RepoPath` for the code
   - one in the website repo for `PROGRESS.md`

   Do **not** push. The human pushes both repos, so another machine can continue.
10. Reply with:
   - what you changed
   - the verify output summary
   - any human actions now needed
   - the ID of the next step

If a step is too large for one session, finish a coherent part of it. Add a sub-bullet under the step in
`PROGRESS.md` (`  - partial: <what remains>`) and don't tick the step.

## Batch handoff rule (multi-machine)

The human works on more than one machine. A "batch" is one or more steps done in a single request. Usually one
machine does the coding and the **other machine does testing and human setup**. At the end of **every** batch:

1. **Committable state:** both repos are committed (or only trivially uncommitted). There are no half-applied edits,
   no machine-local absolute paths in tracked files, and no secrets. `pnpm-lock.yaml` matches every `package.json`,
   so `pnpm install --frozen-lockfile` works on a fresh clone. `.env.example` lists every variable the code reads.
2. **Other machine can continue:** after `git pull` on both repos plus
   `node .agents/skills/machine-sync/scripts/replicate.mjs`, the documented commands (`pnpm install`, `verify.ps1`,
   and any `pnpm db:*` the step introduced) must work. Run them here before finishing.
3. **Always update the todo lists and instruction files before passing work on.** Do this at the end of every
   batch, including bug fixes, CI fixes, and documentation, not only numbered MVP steps. First tick every
   human item that is already done in [HUMAN_CHECKLIST.md](HUMAN_CHECKLIST.md) and [HUMAN_TODO.md](HUMAN_TODO.md).
   Then rewrite [HUMAN_TODO.md](HUMAN_TODO.md) so it matches the current batch: remove stale machine paths and completed
   items, add the human-only actions that remain, and give copy-paste commands. Also update any other
   instruction file whose facts changed, including [PROGRESS.md](PROGRESS.md), [MACHINE_HANDOFF.md](../../MACHINE_HANDOFF.md),
   kit [README.md](README.md), `AGENTS.md`, and [HUMAN_CHECKLIST.md](HUMAN_CHECKLIST.md). The other machine
   must be able to continue from those files alone after `git pull`.
4. **Human setup goes to the other machine:** don't ask the human to do manual setup on the coding machine. Write
   any human-only action (accounts, secrets, visual checks, pushes, installs) into [HUMAN_TODO.md](HUMAN_TODO.md),
   addressed to "the other machine", with copy-paste commands. Do the work yourself if a tool can do it safely.
5. **Handoff:** update **Current status / handoff** in `PROGRESS.md` with the last step done, the next step ID, the
   verify result, and what the other machine should test.
6. In the reply, remind the human to push both repos.

## Non-negotiable invariants

1. **The sim is pure.** `packages/sim` does no I/O and uses no `Date.now()` or `Math.random()`. Time and RNG are injected. Use integer or fixed-point maths only; no floats in stored state.
2. **There is one write path** (§4.3). Every state change goes through `executeCommand` or `resolveEvent`, inside the following transaction:
   - `BEGIN`, then `SET LOCAL lock_timeout = '2s'`, then `SELECT ... FROM world_clock WHERE world_id=$1 FOR UPDATE`.
   - `now = max(clock_timestamp(), watermark)`.
   - Resolve due `scheduled_events` in `(due_at, phase, seq)` order, including events created during catch-up. Stop at 25 events or 150 ms and return 503 with `Retry-After`.
   - Revalidate and apply the command. Write state, ledger, timers, idempotency, `command_log` and `outbox` in the **same** transaction.
   - `COMMIT`.
   - Don't do network or other I/O while the lock is held.
   - If the command is a gameplay rejection, still commit the catch-up work.
3. **Commands are idempotent.** Every command has an `Idempotency-Key`. Reusing a key with a different payload hash returns 409.
4. **Resources are conserved.** All movements go to an append-only `ledger_entries` table. Stock columns have `CHECK (>= 0)`. Never update or delete ledger rows.
5. **The executor is fenced.** It holds a lease with a monotonically increasing fencing token. Every write checks the token.
6. **Content revisions are immutable.** Operations pin `content_rev`. Never edit a published revision.
7. **Never trust the client.** The server validates every DTO with Zod. Vision filtering happens on the server; never send data the player cannot see.
8. **The initial bundle stays small.** Three.js is loaded only through dynamic `import()`. The initial JS must stay under 250 KB gzip, and CI enforces this from P2 onward.

## Forbidden unless a step explicitly adds them

Redis, WebSockets, message queues and command inboxes, microservices, OpenAPI generators, React Flow, R3F,
GraphQL, ORMs other than Drizzle, required Docker (it is optional for local Postgres and Mailpit only),
Kubernetes, and any paid SaaS not listed in the plan.
If you think one is needed, write the reason and the measured trigger in `DECISIONS.md` and ask the human.

## Stack (do not change versions without a reason)

- Node 24 LTS, pnpm workspaces, TypeScript `strict`
- Fastify, Zod, Drizzle ORM, PostgreSQL 17, Pino
- Better Auth (from P5; MVP uses a dev-only login)
- React 19, Vite, TanStack Query, Zustand (UI and map state only), Tailwind, PixiJS v8, and Three.js (lazy-loaded)
- Vitest, fast-check, Playwright, and k6 (P6)

## Code style

- Small modules. Export types from `packages/shared`. No `any`.
- Add comments only where the logic isn't obvious.
- SQL migrations are checked-in `.sql` files. Never edit a migration that has already been applied; add a new one.
- Never put secrets in code, prompts or commits. Use `.env` (gitignored) and keep `.env.example` up to date.

## Review roles (from the plan)

| Change type | Writer | Reviewer (from a different company) |
|---|---|---|
| Sim, DB, write path, security | Opus 5.5 | GPT-6 Astra |
| UI, visuals, audits | Opus 5.5 or Gemini 4 Neon | the other one |
| Bulk tests, content YAML | Grok 4.6 | Opus 5.5 |
| Backup or any model | DeepSeek V4.1 | per the rows above |

Each step names its suggested reviewer. If a human asks for a review, run it before ticking the step.

## When you are blocked

- If a tool is missing, run `scripts\check-prereqs.ps1` and report what it prints.
- If you need an account, a secret or a decision, point to the matching item in `HUMAN_CHECKLIST.md` or `DECISIONS.md` and stop.
- If tests fail for reasons outside the current step, report them and don't hide them by skipping tests.
