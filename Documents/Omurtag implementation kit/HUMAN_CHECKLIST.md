# Human checklist

These are things only you can do. Tick an item once it is done. The agent checks this file before starting any step that needs an item.

**Always mark completed human actions.** At the start of a session, after setup, and whenever the human finishes a task, the agent must verify each open item and tick every box that is already done. Do not wait for the human to say "done".

## A. Before local development (needed for the MVP)
- [x] **A0** Install Node.js 24 LTS and enable pnpm. Needed by MVP-01 and MVP-02.
- [x] **A1** Create an empty GitHub repository for the game and add it as a remote. Needed by MVP-03 (CI).
- [x] **A2** Provide a Postgres 17 database and put its URLs in `<RepoPath>\.env`. Needed by MVP-05.

## B. Before a public URL exists (P5)
- [ ] **B1** Create a Render account, a web service from `render.yaml`, the production Postgres database, a payment method and a budget alert. Needed by P5-04.
- [ ] **B2** Create a Cloudflare account, a Pages project linked to the repository, an R2 bucket and an API token. Needed by P5-05 and P5-06.
- [ ] **B3** Add these GitHub Actions secrets: `DATABASE_URL_PROD`, `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`, `BACKUP_PASSPHRASE`. Needed by P3-05 and P5-06.
- [ ] **B4** Buy the domain, point its DNS at Cloudflare, and add the custom domains in Pages and Render. Needed by P5-05.
- [ ] **B5** Set up Resend: verify the domain with DNS records and add `RESEND_API_KEY`. Needed by P5-01.
- [ ] **B6** Set up Sentry (DSNs for server and web) and UptimeRobot or Better Stack monitors on `/health` and `/health/worker`. Needed by P5-03.
- [ ] **B7** Add the Cloudflare Turnstile site and secret keys. Needed by P5-01.

## C. Before real players and money (P7)
- [ ] **C1** Approve the legal pages drafted by the agent. Needed by P7-01.
- [ ] **C2** Optional: create Discord and Google OAuth apps. Needed by P7-03.
- [ ] **C3** Set up a Paddle account with verification, tax details and webhook secret. Needed by P7-02.
- [ ] **C4** Upgrade to the Render Pro workspace (PITR), then run the restore drill with the agent. Needed by P7-04.

## D. Optional later
- [ ] **D1** Redis provider and extra instances. Only when a P8 trigger fires.

## Decisions to confirm
Defaults are in [DECISIONS.md](DECISIONS.md). Edit that file if you disagree; the agent will follow it.
