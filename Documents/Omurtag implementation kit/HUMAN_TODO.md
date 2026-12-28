# Human TODO (do these on the other machine)

- [ ] Push both repos: game `omurtag` (MVP-08 `c8881d7`) and planning `pine-fig-web-page`
      (handoff commit), from whichever machine holds the commits.
- [ ] Check that GitHub Actions CI is green for the MVP-08 commit.
- [ ] Optional: ask for a GPT-6 Astra review of MVP-08 (`apps/server/src/executor/`).
- [ ] On the other machine: `git pull` both repos, run
      `node .agents/skills/machine-sync/scripts/replicate.mjs`, then `scripts\verify.ps1 -Build`
      and look for the VERIFY OK line.
- [ ] Tick these items, then delete this file once all are done.