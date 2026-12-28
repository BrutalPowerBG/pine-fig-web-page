# Agent notes

Any coding agent working in this repository should:

1. Read [MACHINE_HANDOFF.md](MACHINE_HANDOFF.md).
2. Follow the `machine-sync` skill in `.agents/skills/machine-sync/SKILL.md`.
3. Run `node .agents/skills/machine-sync/scripts/replicate.mjs` after clone or pull.
4. Keep secrets out of git.
5. Always mark completed human actions. Verify `HUMAN_CHECKLIST.md` and `HUMAN_TODO.md`, then tick every
   item that is already done. Do not wait for the human to say "done".
6. After every batch, leave both repos committable and pushable so the other machine can continue. Always
   update the kit's `HUMAN_TODO.md` and `PROGRESS.md`, and any other instruction file whose facts changed,
   before handing off. See "Batch handoff rule" in `AGENT_INSTRUCTIONS.md`.

Neon work uses the Neon skills in `.agents/skills/neon*`.
Game implementation uses `Documents/Omurtag implementation kit/AGENT_INSTRUCTIONS.md` in the companion planning repo (`pine-fig-web-page`).
