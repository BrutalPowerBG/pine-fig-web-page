# Omurtag: technical architecture plan (claude-opus-5-5)

Scope: the first architecture document for Omurtag, a persistent, asynchronous browser MMO city-strategy game. This document contains no implementation code. It follows the brief in [Prompt.md](./Prompt.md). Where the brief and the Omurtag design wiki disagree, the wiki (`Omurtag wiki/data/documents/*.json`) wins.

Reading guide: Sections 1–2 explain the reasoning. Section 3 names the stack. Section 4 covers how the simulation stays correct. Sections 5–8 cover what it costs, who clicks what, and in which order. Section 10 is the one-page answer.

---

## 1. Requirements and load model

### 1.1 Player population tiers

The tiers are deliberately conservative. Browser 4X games have low concurrency compared with registrations, because a session is "log in, make decisions, leave".

| Metric | Launch world (under 1,000 players) | Later (above 1,000, e.g. 2–3 worlds) | Notes |
|---|---|---|---|
| Registered accounts | 300–1,000 | 5,000–15,000 | Includes many dead sign-ups. Typically 40–60% never return after day 3. |
| Monthly active (MAU) | 150–500 | 2,000–6,000 | |
| Daily active (DAU) | 60–250 | 800–2,500 | The genre's DAU/MAU is high (35–50%) for players who stay, because timers pull them back. |
| Peak concurrent online (CCU) | 10–60 | 150–500 | Roughly 10–20% of DAU at the evening peak. |
| Sessions per DAU per day | 4–10 | same | Short "check-in" sessions of 2–10 minutes. |
| Towns per active player | 1–6 | same | Capital plus colonies, capped by palace level. |
| Live towns (including inactive) | 800–4,000 | 10,000–40,000 | Inactive towns still exist on the map and can be pillaged. |

Assumptions for the launch world:
- One world (one shard).
- One geography: a continent, several archipelagos and giant islands, and many small or typical islands. This means about 150–400 landmasses and about 2,000–6,000 city-capable hex sites.
- Game speed 1x.
- Blueprints enabled from closed beta, under strict budgets.

Assumptions for the later phase:
- Above 1,000 players, growth comes as **new worlds** (Travian/Tribal Wars model), not as one infinitely bigger world.
- A world fills, ages and closes. This is the single most useful scaling property of the genre, and the architecture must exploit it: **a world is the shard key**.

### 1.2 Traffic estimate (launch world, 250 DAU)

| Source | Volume estimate | Character |
|---|---|---|
| Human commands (build, assign, send, trade, research, attack) | 250 DAU × 40–80 = 10k–20k/day | Writes. Bursty in the evening. Under 2/s at peak. |
| Blueprint-issued actions | 1–4× human volume with budgets: 20k–60k/day | Writes. Spread evenly across the day. This is the biggest unknown. |
| Timer events resolved (building done, unit trained, arrival, loading done, battle round, miracle end, change countdown, agent event) | 2,000 towns × 10–30/day + battles × 96 rounds/day: 30k–80k/day | Writes. Arrive by schedule. |
| Read requests (town view, map viewport, reports) | 250 DAU × 6 sessions × 30 = 45k/day | Reads. The map viewport is the heaviest. |
| Push notifications (SSE invalidations) | Same order as the writes affecting online players | Small payloads. |
| Chat messages (alliance, global) | 1k–10k/day | Writes. Optional at launch. |

Conclusion: **total writes are under about 200k per day, about 2–3 per second on average and under 30 per second at peak.** A single small PostgreSQL instance handles this with an order of magnitude to spare. The constraint on cost is not throughput. It is:
- the always-on requirement (no sleeping),
- backups,
- not losing data.

### 1.3 What actually costs money

| Cost driver | Why it matters for Omurtag | Mitigation |
|---|---|---|
| An **always-on process** for timers | The world runs while everyone sleeps. Free tiers that sleep or scale to zero break this. | One small always-on container. Timers are resolved by due time, so a short outage delays processing but never changes outcomes (see 4.2). |
| **Database compute hours** | Serverless Postgres bills by active compute time. A timer engine that polls every second keeps the database awake 720 h/month. | Use a fixed-size database, or a serverless one with suspend disabled on a paid tier. Do not use scale-to-zero for the primary. |
| **Database storage and log growth** | Battle reports, blueprint run logs, event history and chat grow without limit. | Retention policies: blueprint logs 14 days, chat 30 days, raw events 30 days, reports 90 days. Summaries are kept longer. |
| **Backups off-site** | Must survive the host disappearing. | Nightly `pg_dump` to object storage with zero egress fees (Cloudflare R2 free tier: 10 GB). |
| **Bandwidth** | Map tiles and sprites are the biggest. API payloads are small. | Static assets on a CDN with free egress. The map is drawn client-side from compact JSON. |
| **Log ingestion** | Paid log services charge per GB. | Structured logs to the host's built-in log viewer. Errors only go to Sentry (free tier). |
| **Email** | Verification, password reset, "your town is under attack" digests. | Transactional email free tier (Resend / Postmark). No marketing email at launch. |
| **Realtime connections** | Managed realtime products charge per connection or message. | Self-hosted SSE from the game server: one HTTP stream per online tab, about 60 at peak. |

### 1.4 The hardest technical problems, ranked

1. **Persistent timers with ordered, exactly-once resolution.** Tens of thousands of future events across buildings, marches, loading, battle rounds, miracles, countdowns and agent rolls. They must fire in causal order, survive restarts, and never double-apply.
2. **Authoritative simulation without ticking.** Production, population growth, wine consumption, happiness, corruption and upkeep must be correct at any instant without updating every town every second.
3. **Vision and fog.** Other players' ships are visible only inside your fleets' vision radius. This must be enforced on the server: the client must never receive hidden ships, and piracy must check vision at order time.
4. **Player-authored automation.** Thousands of blueprints run on schedules and events. They need hard budgets, no infinite loops, no reading of hidden information, "manual always wins", and readable logs.
5. **Shared island state under concurrency.** Mine donations and levels, miracle faith and activation, priest share across towns, and hex territory locks. Several players write to the same island row.
6. **Economy integrity.** No duplicated goods, units or loot. Cargo must exist in exactly one place at a time: warehouse, ship hold or pillage haul.
7. **Combat resolution over long time spans.** Rounds every 15 minutes. Multiple attackers join the same battle. Morale, reserves, wall breach, and per-round tactic choices (including blueprint presets). Results must be reproducible for audits and disputes.
8. **Designer churn.** Numbers, units, research, map scale and the blueprint vocabulary will all change during development and between worlds.

---

## 2. Architecture options

Each comparison gives a verdict for three cases: **under 1,000 players**, **after 1,000 players**, and **dashboard-only owner**.

### 2.1 Code structure: monolith vs modular monolith vs microservices

| Option | Pros for Omurtag | Cons for Omurtag |
|---|---|---|
| Plain monolith | Fastest to start. One deploy. | Simulation rules leak into HTTP handlers. Blueprints and manual play drift apart. Hard to test the sim in isolation. |
| **Modular monolith** (one deployable, strict internal modules, a pure simulation package) | One deploy and one database transaction, with clear seams. The same command handlers serve UI and blueprints. The sim is unit-testable without a database. Easy for AI to extend module by module. | Needs lint-enforced boundaries, otherwise it decays into a plain monolith. |
| Microservices | Independent scaling. | Distributed transactions across economy, combat and travel are exactly the duplication bugs this game must not have. Needs a message bus, tracing and multiple deploys. Wrong for 1–3 people. |

- **Under 1,000:** modular monolith.
- **After 1,000:** still a modular monolith, deployed as two **process roles** from the same code (`api` and `worker`), plus one deployment per world. That is enough until about 50k players.
- **Dashboard-only:** modular monolith, because one service means one "connect repo" click.

### 2.2 Simulation model: ticks vs event/timer-driven vs hybrid

| Option | Pros | Cons |
|---|---|---|
| Global periodic tick (e.g. every second or minute, update all towns) | Simple mental model. | O(towns) writes per tick, even for towns nobody looks at. 4,000 towns at 1/min is 5.7M writes/day for nothing. Tick lag shifts outcomes. |
| Pure event-driven (only scheduled discrete events) | Writes only when something happens. | Continuous quantities (resources accumulating, wine draining, population growing) are not discrete events, so you would need artificial events. |
| **Hybrid: lazy continuous state plus a discrete event queue** | Continuous quantities are stored as a value at a point in time with a rate, and computed on demand. Discrete things are scheduled events. Writes are proportional to player actions and real events. | Must find when a continuous quantity crosses a threshold (wine runs out, warehouse full) and schedule that as an event. This is manageable (see 4.2). |

- **Under 1,000:** hybrid.
- **After 1,000:** hybrid. It scales linearly with activity, not with world size.
- **Dashboard-only:** hybrid. It needs only one always-on worker loop, with no cron infrastructure.

### 2.3 Database: relational vs document vs hybrid

| Option | Pros | Cons for Omurtag |
|---|---|---|
| **PostgreSQL** | ACID transactions across warehouse, shipment and ledger. Row locks and `SKIP LOCKED` give a job queue for free. `CHECK` constraints and unique indexes give hex locks for free. JSONB for blueprints and reports. Mature tooling (Drizzle, pg_dump). Many cheap hosts. Lowest lock-in. | Needs a host that is always on. Very large worlds eventually need a replica. |
| SQLite (incl. LibSQL/Turso, or SQLite on a volume) | Zero-cost, fast, simple. One file per world is elegant. | One writer. Backups are files on a volume, which a dashboard-only owner can't verify or restore easily. Turso/D1 remote SQLite changes transaction semantics (no interactive transactions on D1). Fine for local tests; risky as the source of truth for an economy. |
| Firestore / document store | Generous free tier, realtime listeners, dashboard setup. | No multi-document transactions at scale across arbitrary entities without contention limits. Per-read/write billing punishes timer engines and map queries. Pushes logic toward client-side rules, which conflicts with server authority. Strong lock-in. |
| MongoDB Atlas free | Flexible schema. | 512 MB free cluster. Transactions exist but are second-class. Same per-entity modelling pain for ledgers. |
| Hybrid (Postgres plus Redis or a document store) | Redis for leaderboards, pub/sub and rate limits. | A second system to run. Not needed under 1,000 players. |

Hosted Postgres options compared (prices are indicative for late 2026; verify them on the dashboards):

| Host | Free tier | Cheapest always-on paid | Traps |
|---|---|---|---|
| Supabase | 500 MB DB, 2 projects | Pro about $25/mo (includes daily backups, no pausing) | Free projects **pause after 7 days without API activity**. No backups on Free. It tempts you to let the client talk to the DB directly. |
| Neon | Small storage, limited compute hours | Launch tier about $5–20/mo usage-based | **Scale-to-zero** on Free cannot be disabled. An always-polling worker burns the compute hour allowance. Cold starts add latency. Branching is excellent for migrations. |
| Railway Postgres | No permanent free tier ($5 trial) | Hobby $5/mo including $5 of usage. A small DB plus app fits around $5–10. | Postgres runs as a container on a volume, not a managed HA service. You must add your own off-site backups. |
| Render Postgres | Free DB **expires after 30 days** | Basic about $6–7/mo | Free expiry is a hard trap. |
| Aiven / Crunchy / AWS RDS | Aiven has a small free plan | $15–50+/mo | Overkill at launch. Good for post-1,000. |

- **Under 1,000:** PostgreSQL on a fixed-size, always-on, cheap host (Railway), with off-site dumps.
- **After 1,000:** PostgreSQL on a managed service with point-in-time recovery (PITR): Neon paid with suspend disabled, Supabase Pro used as plain Postgres, or Railway Pro with volume backups plus PITR via dumps. Choose one database per world.
- **Dashboard-only:** PostgreSQL. All of the hosts above are dashboard-provisioned and give you a single connection string.

### 2.4 Hosting: VPS vs managed backend vs PaaS vs serverless

| Option | Pros | Cons |
|---|---|---|
| Self-hosted VPS (Hetzner, about €4–8/mo, with Coolify/Dokku) | Cheapest per unit of compute. Always on. | The owner must SSH, patch, secure and back up. **Violates the dashboard-only constraint** unless someone else administers it. Coolify reduces this but still needs initial SSH and OS patching. |
| Managed backend (Supabase / Firebase as the whole backend) | Auth, DB, storage and functions in one dashboard. | Game logic would have to live in Edge Functions plus Postgres functions, or in client-trusted rules. Timers need pg_cron or scheduled functions with limits. The free tier pauses. Mixing "DB is the API" with an authoritative sim invites shortcuts. |
| **Cheap PaaS with GitHub deploy (Railway, Render, Koyeb, Fly.io)** | Push-to-deploy, automatic TLS, env vars in the UI, always-on containers, Postgres in the same dashboard. No server administration. | Small monthly cost ($5–15). Fly.io needs CLI work for setup (reject for this owner). |
| Serverless (Cloudflare Workers, Vercel Functions, AWS Lambda) | Near-zero idle cost. Global. | No long-lived process for the timer loop. Cron granularity is about 1 minute. Connection pooling to Postgres needs extra pieces (Hyperdrive, poolers). SSE or WebSocket needs Durable Objects, which means more lock-in. |

- **Under 1,000:** a PaaS container (Railway) for the server, plus Cloudflare Pages for the static client.
- **After 1,000:** the same PaaS with more instances and a dedicated worker per world, or a migration to a managed-container host (Render or Google Cloud Run with min-instances=1) if Railway limits bite. The Docker image keeps this portable.
- **Dashboard-only:** PaaS. It is the only family that is always on, has no SSH, and runs ordinary Node.

### 2.5 Transport: REST/polling vs WebSockets vs SSE vs managed realtime

What moves in Omurtag is mostly **predictable**: a ship has an origin, a destination, a departure time and an arrival time, so the client interpolates its position locally. The server only needs to say "something changed". Examples: a new ship entered your vision, your building finished, a battle round resolved, a chat message arrived.

| Option | Pros | Cons |
|---|---|---|
| REST plus polling | Simplest. Works everywhere. | Wasted requests. Feels laggy for battle rounds and chat. |
| **REST commands plus SSE push** | One-way server push over plain HTTP. Auto-reconnect is built into `EventSource`. Works through PaaS proxies and CDNs. Trivial to scale with Postgres `LISTEN/NOTIFY`, then Redis pub/sub. | One-way only, but commands go over REST anyway. Some proxies buffer, so heartbeats are needed. |
| WebSockets | Bidirectional and low latency. | More state to manage. Reconnect and auth logic. Not needed for a turn-latency-tolerant game. |
| Managed realtime (Supabase Realtime, Pusher, Ably) | No server code. | Per-message or per-connection pricing. Supabase Realtime row broadcasts risk **leaking hidden state** (fog) unless channels are filtered server-side. |

- **Under 1,000:** REST plus SSE, with a 60 s polling fallback.
- **After 1,000:** REST plus SSE, with Redis pub/sub fan-out across API instances. Add WebSockets only if live chat grows into a major feature.
- **Dashboard-only:** REST plus SSE. No extra service.

### 2.6 Client: plain web UI vs game framework

The game is about 80% panels, lists, timers and forms (town, research, court, blueprint editor, reports) and about 20% map (hex islands, sea routes, ships, vision circles).

| Option | Pros | Cons |
|---|---|---|
| **React (DOM) for UI plus PixiJS (WebGL 2D renderer) for the map** | DOM is accessible, responsive and mobile-friendly for panels. PixiJS draws thousands of hex tiles and ship sprites smoothly on phones. It is a renderer, not an engine that wants to own the app. Both are very well known to AI coding tools. | Two rendering models to bridge (state store shared). |
| React plus Canvas 2D only | No extra library. | Pan, zoom and hit-testing on large continents take more hand-written code. Performance drops on mid-range phones with many sprites. |
| Phaser / full game framework | Scenes, input, tweens. | Owns the game loop and the DOM. UI-heavy screens become painful. Accessibility is poor. |
| Server-rendered HTML (htmx) | Very light. | The map and timers need rich client state anyway. The blueprint editor needs a real client component model. |
| Godot/Unity web export | Strong tooling. | Large downloads, weak mobile browsers, painful UI text and accessibility. Rejected. |

- **Under 1,000:** React plus PixiJS.
- **After 1,000:** the same. Add a PWA wrapper for "add to home screen" and Web Push.
- **Dashboard-only:** not relevant (static hosting).

### 2.7 AI-buildability and human setup burden, per serious option

| Candidate stack | AI-buildability | Human setup | Always-on and authoritative? | Verdict |
|---|---|---|---|---|
| **A. TS monorepo; Node/Fastify container on Railway; Railway Postgres; Cloudflare Pages client; R2 backups** | Very high. One language, mainstream libraries, Docker. | About 8 dashboard tasks. | Yes | **Primary for launch** |
| B. Same code; Supabase Free Postgres as a plain DB; server on Cloudflare Workers with Cron Triggers; lazy resolution | High, with more edge cases (Workers runtime, pooling) | About 8 dashboard tasks | Mostly (1-minute cron backstop; the DB pause risk is mitigated by the cron ping) | **$0 fallback for alpha only** |
| C. Supabase as the full backend (RLS, Edge Functions, pg_cron, Realtime) | Medium. Logic is split between SQL, Deno and the client. | Few tasks | Partial. Easy to accidentally trust the client. | Rejected as primary |
| D. Firebase (Firestore, Cloud Functions, Scheduler) | Medium | Few tasks, but billing is required for scheduled functions | Partial. Per-op pricing. | Rejected |
| E. Hetzner VPS with Coolify, Postgres and Node | High | Needs SSH, OS patching and firewall work | Yes | Rejected for this owner. About $5–10/mo cheaper only after 1,000 players, if someone technical joins. |
| F. Elixir/Phoenix or Go monolith | Medium. AI is good at both, but there are fewer ready examples for this domain. Smaller hiring pool. | Same as A | Yes | Technically strong (especially Elixir for timers) but loses on shared client/server types. |

---

## 3. Recommended stack

One sentence: **a TypeScript monorepo (pnpm workspaces) that builds one Docker image, run as an always-on Railway service in both `api` and `worker` roles, backed by Railway PostgreSQL, with the React/PixiJS client on Cloudflare Pages and nightly backups to Cloudflare R2.**

| Layer | Choice | Why, against the constraints |
|---|---|---|
| Language | TypeScript everywhere (strict mode) | One language for client, server, sim, content validation and blueprint schema. The **same Zod schemas** validate UI forms, API payloads, blueprint parameters and content files. Most AI-buildable language today. |
| Monorepo layout | `packages/sim` (pure rules, no I/O), `packages/content` (data plus schemas), `packages/shared` (DTOs, ids), `apps/server`, `apps/client`, `apps/admin` (part of the client behind a role flag), `tools/` | Boundaries are visible in the folder tree and enforced by `eslint-plugin-boundaries`. `sim` cannot import the database or HTTP. |
| Client | React 19 + Vite + TanStack Query (server state) + Zustand (UI state) + PixiJS v8 (map) + Tailwind | Panels in DOM, map in WebGL. TanStack Query plus SSE invalidation gives correct, cached views with little code. Mobile-first layouts. |
| API server | Node 22 LTS + Fastify + Zod (via `fastify-type-provider-zod`) | Fast, typed, mainstream. One command endpoint style: `POST /cmd/{name}`. Reads: `GET /view/...`. |
| Command layer | One `executeCommand(actor, command)` function used by REST, blueprints, admin tools and tests | Guarantees **"blueprint actions are the same as UI actions"** (automation design rule). One place for validation, permission checks, rate limits and audit. |
| Simulation | `packages/sim`: pure functions `(state slice, command or event, now, rng) -> (new state slice, emitted events, scheduled events)` | Deterministic, unit-testable, replayable from the event log. |
| Timers / jobs | A Postgres `scheduled_event` table polled by the worker with `FOR UPDATE SKIP LOCKED`, plus `LISTEN/NOTIFY` wake-ups. Optionally use **graphile-worker** for non-game jobs (emails, backups trigger, cleanup). | No Redis, no extra service. Transactional: the job is scheduled in the same transaction as the state change that caused it, so it can never be lost or orphaned. |
| Database | PostgreSQL 16 | See 2.3. |
| ORM / migrations | Drizzle ORM + drizzle-kit migrations (SQL files committed) | Type-safe and close to SQL. Migrations are reviewable plain SQL and run automatically on deploy (`pre-deploy` command). |
| Cache | None at launch. In-process LRU for static content and map terrain. | Content is immutable per deploy. Map terrain is immutable per world. Under 1,000 players a cache server is a cost without a benefit. |
| Queue / pub-sub | Postgres (`scheduled_event` + `LISTEN/NOTIFY`) | Add Redis (Upstash or Railway) only when there is more than one API instance **and** NOTIFY fan-out becomes a bottleneck. |
| Realtime push | SSE endpoint `/stream` on the API. It sends small "invalidate X" or "event Y" messages, filtered per player by visibility. | See 2.5. |
| Auth | **Better Auth** library, self-hosted in the API: email + password, email verification, magic link, optional Google/Discord OAuth. Sessions in Postgres, HTTP-only cookies. | No per-user pricing, no third-party lock-in, data stays in our DB. Discord OAuth matters for this audience. Turnstile (Cloudflare, free) on sign-up to stop bots. |
| Email | Resend (free: 3k/month, 100/day) | Dashboard setup plus DNS records. Low volume: verification and resets only at launch. |
| Static hosting / CDN | Cloudflare Pages (client and art), free | Free egress, global CDN, preview URLs per branch, GitHub integration. |
| Server hosting | Railway: one project, services `server` (role `all` at launch, i.e. API plus worker in one process) and `postgres` | Always on, deploys from GitHub, env vars in the UI, private network to the DB, about $5–10/month. |
| Backups | (1) GitHub Actions nightly job: `pg_dump` -> gzip -> upload to Cloudflare R2 (keep 14 daily + 8 weekly). (2) Weekly automated **restore test** into a throwaway database, with row counts checked. (3) Railway volume snapshots as a second layer. | Independent of the database host. Restore is a documented, scripted path, not a hope. |
| Logs | Pino structured JSON logs -> Railway log viewer (7-day retention). Game audit and blueprint logs go **into Postgres**, because players and admins need to read them. | Free. Searchable enough at this scale. |
| Errors / monitoring | Sentry (free 5k errors/month) for client and server. UptimeRobot or Better Stack free monitor on `/health` and `/health/worker` (worker heartbeat age). | The worker heartbeat check is the alarm that catches "timers stopped". |
| Deployment | Push to `main` -> GitHub Actions runs typecheck, lint, tests and sim golden tests -> Railway auto-deploys the image and runs migrations -> Cloudflare Pages auto-builds the client. Pull requests get Pages previews. | No hand-written deploy scripts for the owner. Rollback is one click on Railway ("redeploy previous"). |
| Local development | `docker compose up` (Postgres + Mailpit) + `pnpm dev` (server and client with hot reload). `pnpm seed:world --preset small` creates a test world with bots. | One command each. Works the same on Windows/macOS/Linux. |
| Content pipeline | Balance data as **YAML in `packages/content/`** (units, buildings, research, ships, components, miracles, governments, traits, blueprint vocabulary, world presets). Validated by Zod in CI, compiled into a versioned `content.json`. Designers edit with a spreadsheet export/import tool, or directly in GitHub's web editor. | Data-driven. Reviewed through pull requests. Every world records the content version it started with, and world-scoped overrides make numbers tunable per world. |

### 3.1 Why not the alternatives, briefly

- **Not Supabase-as-backend:** it tempts direct client-to-DB writes and RLS-as-game-logic (see 9.2). It pauses on Free. Edge Functions are not a long-lived worker.
- **Not Cloudflare Workers as primary:** no long-lived process. Postgres pooling needs Hyperdrive. Durable Objects would be the "right" Cloudflare design but create deep lock-in and an unusual programming model for AI tools to maintain.
- **Not WebSockets/Socket.IO:** nothing in the design needs client-to-server streaming.
- **Not a VPS:** the owner cannot do SSH or patching.

### 3.2 Cheaper $0 fallback stack (only if even $5/month is impossible)

Same code, different deployment:
- Server on **Render Free** or **Koyeb Free** web service (they sleep).
- **Supabase Free** Postgres used only as a plain database through the pooler; the client never gets the anon key with write access.
- A **GitHub Actions cron every 5 minutes** plus **cron-job.org every minute** call `POST /internal/tick` (secret header). This wakes the server, and it resolves all due events.

This works because of lazy resolution (4.2): outcomes are computed by due time, so a late tick changes only *when the player sees* a result, not the result. Limits:
- Up to 1–5 minutes of visible lag.
- A cold start on the first request.
- Supabase Free pauses after 7 days of inactivity (prevented by the pings).
- No backups on Supabase Free (the GitHub Actions dump to R2 covers it).

Use this only for closed alpha. Move to the primary stack before an open beta.

### 3.3 Scale path after 1,000 players

1. Split the roles: `api` (1–3 instances) and `worker` (1 per world) from the same image. Cost moves to about $20–40.
2. Move the database to a managed plan with PITR: Railway Pro with backups, Neon paid with autosuspend off, or Supabase Pro. Add a read replica for map/leaderboard reads only if needed.
3. Add Redis (Upstash) for SSE fan-out across API instances, rate-limit counters and leaderboards.
4. **New worlds = new database schema or new database.** World-level isolation keeps every table small and every incident local.
5. Move heavy blueprint evaluation to its own worker role, with per-world concurrency limits.

### 3.4 Recommended AI models for developing Omurtag

**Ranking date: December 2026.** Model rankings change every 2–4 months. Before the project starts, and then every quarter, re-check the picks against current coding leaderboards: SWE-bench Verified/Multilingual, LMArena WebDev, Aider Polyglot and Terminal-Bench. The stack in §3 does not depend on any model. TypeScript, Postgres, Zod and plain SQL are well known to every frontier model, which is why §2.7 scored them high for AI-buildability.

Top 5, one model per company:

| # | Model (company) | Role in this project | Strengths | Watch-outs | Cost tier |
|---|---|---|---|---|---|
| 1 | **Claude Opus 5.5** (Anthropic) | **Lead architect and agentic coder.** Owns `sim/`, `rules/`, `commands/` and the blueprint engine, plus multi-file refactors. | Best at long agentic coding sessions in a real repo. Follows `AGENTS.md` and module boundaries closely. Writes careful transactional and concurrency code. Strong at code review. | Most expensive per token. Can over-engineer, so ask it for the smallest change that passes the tests. | High |
| 2 | **GPT-6 Astra** (OpenAI) | **Second implementer and main cross-reviewer** of #1's PRs. Writes property tests and economy simulations. | Strong reasoning and math, useful for combat formulas, upkeep bands, vision intervals and economy balance checks. Good at finding edge cases and writing tests. | Its style can drift from repo conventions, so enforce lint and format in CI. Sometimes rewrites more than was asked. | High |
| 3 | **Gemini 4 Neon** (Google) | **Long-context reader and UI/multimodal work.** Reads the whole wiki and repo at once. Checks that the rules match the design docs. Builds the PixiJS map and HUD from screenshots or mockups. | Largest usable context window, so the wiki, schema and code fit in one prompt. Strong at reading images (UI mockups, map art, screenshots of bugs). Fast. | Less reliable than #1 on long autonomous edit loops. Check that its claims about the wiki point to the exact document. | Medium |
| 4 | **Grok 4.6** (xAI) | **Independent third reviewer** for risky changes (migrations, the anti-dupe path, auth, payments), and for security and abuse reviews. | Different training lineage, so it catches different mistakes. Good at adversarial "how would a player exploit this?" thinking. | Smaller tool and IDE ecosystem. Use it for review rather than as the main coder. | Medium |
| 5 | **DeepSeek V4.1** (DeepSeek) | **Cheap bulk and open-weights backup.** Fixtures, golden tests, content YAML, i18n strings, docs, small fixes. | Very low price. Open weights, so it can be self-hosted if APIs get expensive or unavailable. Good enough for well-specified, test-checked tasks. | Weaker on large architectural changes. Keep it on tasks with clear tests. Check data-residency rules before sending private data to its hosted API (self-host if unsure). | Low |

**Alternates:** Kimi K3.1 Pro (Moonshot) or GLM-5.3 (Zhipu) can replace #4 or #5. Claude Sonnet 5.5 or Gemini 3.8 Flash are cheaper models from the same companies, for everyday small tasks.

**How to use them together:**

1. **One writer, one reviewer from a different company.** Every PR made by #1 is reviewed by #2, and every PR made by #2 is reviewed by #1. PRs that touch `sim/`, `commands/`, migrations, auth or payments also get #4. Models from different companies rarely share the same blind spot.
2. **Tests are the referee, not the models.** Determinism/golden tests, property tests and CI (§6.3) decide disagreements. A model can't override a red test without a written reason in the PR.
3. **One source of truth.** The models work from this plan, `AGENTS.md`, `docs/architecture.md` and the content schemas, never from chat memory. Record model and version in the PR template, for example `model: claude-opus-5-5`.
4. **Route by cost.** Use #5 or a "Flash/Sonnet" model for routine work, #1/#2 for core logic, and #3 for whole-repo audits once per milestone. Use prompt caching where the provider supports it. Expected AI spend during the build is about $50–300/month, depending on pace. This is separate from the hosting costs in §5.
5. **Never give a model production secrets.** Models work with local and staging `.env` only. The owner pastes production secrets into dashboards (§7).

---

## 4. Data and simulation design

### 4.1 Core entities

All tables carry `world_id` (the shard key). IDs are UUIDv7 (time-ordered) or bigint identity.

| Area | Entity | Key fields and notes |
|---|---|---|
| Identity | `account` | Email, auth links, flags (banned, admin role). Global across worlds. |
| | `player` | `account_id`, `world_id`, name, alliance, government, research bank (lazy value + rate), gold treasury (lazy value + rate), punishment reputation. One per account per world. |
| World | `world` | Content version, speed, start/end dates, settings overrides, status. |
| | `island` | Coordinates (for travel distance), size class, luxury type, terrain hex grid (JSONB, immutable), miracle type. |
| | `island_hex` | Per-site state: owner town, lock owner (territory rings), obstacle type. Unique `(island_id, q, r)`. |
| | `island_mine` | Shared saw mill and luxury pit: level, donation progress, upgrade-finish time. |
| | `island_miracle` | Faith level, donations, active-until, cooldown-until, activator. |
| Town | `town` | Owner, island, hex, capital flag, population (lazy), happiness inputs, worker/scientist/priest assignments, protected-stash level, version (optimistic lock). |
| | `town_building` | `(town_id, building_type)` -> level. One active construction per town (`town.construction_*` columns), as the design dictates. |
| | `town_stock` | `(town_id, material)` -> lazy value + rate + capacity. Gold is not here; it lives on `player`. |
| | `pending_town_change` | Distance-countdown changes waiting to take effect: `effective_at`, payload, `rushed_with_gold`. |
| Military | `unit_stack` | Owner, location (town, ship group or battle), unit type -> count. One row per (owner, location, type). |
| | `ship` / `ship_group` | Hull type, components (slot -> component id), group membership. A group is the unit of movement. |
| | `movement` | Group, mission (transport, trade, pillage, occupy, blockade, free-harbour, piracy, escort, colonize, return), origin, destination, phase (loading, sailing, battle, unloading, returning), `phase_started_at`, `phase_ends_at`, route geometry (polyline of waypoints), speed, cargo reference. |
| | `cargo` | Movement-owned materials. Materials exist in exactly one of `town_stock` or `cargo`. |
| | `battle` | Location (town or sea tile), type (land, harbour, open sea), round number, next-round-at, participants, state snapshot (JSONB: lines, reserves, morale, wall), RNG seed. |
| | `battle_round_log` | Per-round summary for reports and replay. |
| | `occupation`, `blockade` | Who holds what. Blockade has many contributing fleets. |
| Society | `agent` | Player, name, family, birth time, characteristics, traits, occupation, assignment target, `next_event_at`, `dies_at` (precomputed old-age death), status. |
| | `research_owned` | `(player_id, tech_id)`. |
| | `treaty` | Cultural treaties between towns. Capped by museum level. |
| | `alliance`, `alliance_member` | Roles, embassy requirements. |
| Automation | `blueprint` | Owner, domain (town, trade, fleet, court, sea-tactic), scope target, compiled rule JSON, enabled, budget class, version. |
| | `blueprint_trigger_index` | `(event_type, scope_id)` -> blueprint ids. Built at save time (see 4.6). |
| | `blueprint_run_log` | Run time, rule, condition result, action attempted, outcome, failure reason (e.g. "missing 120 marble"). 14-day retention. |
| Engine | `scheduled_event` | `id`, `world_id`, `due_at`, `kind`, `entity_ref`, `payload`, `status`, `attempts`, `dedupe_key` (unique). Index on `(world_id, status, due_at)`. |
| | `command_log` | Every accepted command: actor (player, blueprint id or admin), idempotency key, payload, result. Feeds audits and dispute resolution. |
| | `ledger_entry` | Append-only gold and material movements with a reason code (tax, upkeep, trade, loot, donation, rush, admin grant). Used for anti-dupe checks and support. |
| | `report` | Battle, spy, trade and event reports per recipient. 90-day retention. |
| | `notification_outbox` | Rows written in the transaction, then pushed to SSE or email by the worker. |

### 4.2 Time handling: lazy values, scheduled events, no global tick

**Rule 1: store a continuous quantity as `(value_at, at_time, rate_per_hour, cap)`.** Any reader computes `current = min(cap, value_at + rate × (now − at_time))`. Every write first "settles" the value to `now`, then changes the rate. This covers:
- materials,
- gold,
- research points,
- population growth,
- faith progress,
- wine consumption (a negative rate).

**Rule 2: thresholds become events.** When a rate changes, compute when the quantity will cross an important boundary, and schedule an event for it. Examples:
- the warehouse fills (deliveries beyond it are lost, so production must stop counting),
- wine runs out (the tavern bonus drops, so happiness and growth change),
- gold goes negative (an upkeep crisis).

Any newer rate change cancels or replaces the old event (`dedupe_key = 'wine_empty:town123'`).

**Rule 3: discrete happenings are `scheduled_event` rows**, inserted in the same transaction as the cause:
- construction done,
- unit trained,
- loading done,
- arrival,
- battle round,
- miracle end or cooldown,
- distance countdown takes effect,
- agent random event,
- agent old-age death,
- blueprint timer.

**Rule 4: resolve in due-time order, using the due time as "now".** The worker takes the oldest due events (`SELECT ... WHERE due_at <= now() ORDER BY due_at, id FOR UPDATE SKIP LOCKED LIMIT 100`). It applies each event with `now := event.due_at`, not the wall clock. Effects:
- A worker that was down for 10 minutes replays the backlog and reaches the **same** result as if it had never stopped.
- Ties are broken by `(due_at, kind priority, id)`.
- Before handling an event on entity X, the worker settles X to `due_at`.
- **Read-time settlement:** when a player opens a view and events for that player are overdue, the API resolves those events first (with the same function). The player therefore never sees stale state, even if the worker is behind.

**Rule 5: one wall clock.** Only the database server's `now()` is trusted. Clients receive `server_time` with every response and render countdowns from it.

### 4.3 Shared island resources and hex locks

**Mines and miracles.** Several players donate to the same `island_mine` row. Each donation is a short transaction:
1. Lock the island row (`SELECT ... FOR UPDATE`).
2. Debit the town's stock.
3. Credit the progress.
4. If the threshold is reached, start the upgrade timer.

Contention is low (about 8 towns per typical island, 100 on the continent), so row locks are fine. The worker re-validates miracle activation, which needs a temple and about a fifth of citizens as priests across eligible towns. It does this when the blessing starts and never continuously. The priest share is recomputed only when a priest assignment changes on that island (an event), and stored on the island row.

**Territory locks.** Settling a hex locks N rings around it; a city upgrade grows the lock. The steps:
1. When a town is founded or upgraded, compute the ring set in the sim, against the island's immutable terrain.
2. In one transaction, `INSERT INTO island_hex_lock (island_id, q, r, town_id) ... ON CONFLICT DO NOTHING`, then verify that every required hex was claimed by this town.
3. The unique index on `(island_id, q, r)` makes double claims impossible. Two players racing for the same site produce one winner and one clean error ("site taken").
4. A ring that overlaps an existing claim follows the design rule. Recommended: the upgrade claims only free hexes, and the yield or space penalty is computed from what is actually held. This needs a designer decision (see 10.5).

**Distant resources and infrastructure.** Each resource hex that a town works records `distance_to_town`. Maintenance cost and yield multiplier come from content curves. Yield changes only when infrastructure or its upkeep changes (events), so it is part of the lazy rate, never recomputed per tick.

**Distance countdowns.** A change to a far-off town writes a `pending_town_change` row and a scheduled event at `effective_at`. Rushing with gold sets `effective_at = now` and writes a ledger entry. Blueprints go through the same command, so they **cannot bypass the countdown** except through the explicit "spend gold to rush" action, which has its own budget.

### 4.4 Ship positions, routes and vision

**Ship position is never stored per tick.** A movement stores:
- the route polyline,
- the departure time,
- the speed.

From the travel rule, `duration_minutes = 1200 / speed × distance`, where a same-island trip has distance 0.5. The position at time *t* is interpolated along the polyline, both by the client for rendering and by the server for logic. A mixed group uses `min(speed)` of its members. Loading is its own phase, with `phase_ends_at` computed from cargo size, port level, loading components and miracles.

**Vision is the expensive problem.** The naive approach checks every ship against every fleet's vision circle every few seconds, which is O(ships²) continuously. Cheaper implementation, same player-facing rule ("you see other ships only where your fleets are"):

1. **Vision sources are rarely moving and few.** Fleets sitting at a port or a sea tile are static circles. Moving fleets are a circle travelling along a segment.
2. **Compute visibility intervals at route-creation time.** When movement M is created, test its polyline against the vision areas of all *other* players' fleets that exist or will exist along its time window. Use a spatial grid index over sea tiles (about 1–5 km cells in map units), so only nearby fleets are tested. For each pair, solve the segment-against-circle (or moving-circle) intersection analytically. The result is a list of `(viewer_player, enter_at, exit_at)` intervals, stored in `movement_visibility`.
3. **Recompute only on change.** When any fleet starts, stops, recalls or is destroyed, recompute the intervals for movements near the affected grid cells. This happens at the rate of player actions, not per second.
4. **Serve views from intervals.** The map endpoint returns, for the viewport, your own movements plus others' movements for which `enter_at <= now < exit_at` (or that start within the next few minutes, for preloading). It sends only the route section inside your vision, so the client cannot reconstruct a hidden origin or destination.
5. **Schedule "enters vision" events** at `enter_at` so SSE can tell the client to show the ship, and so piracy blueprints keyed to "trader enters vision" can fire.
6. **Piracy validation** re-checks visibility at order time on the server, with the interval table as a fast path and an exact geometry check as the truth.

The same trick applies to **open-sea engagements**:
- The interception point is computed analytically, from the pursuing fleet's speed and the target route.
- A `battle` begins at that point and time.
- Rounds are 15-minute scheduled events.
- An escape roll that succeeds moves the fleet to one of the adjacent sea tiles (chosen by seeded RNG). This updates both movements, which triggers a local vision recompute.

**Blockades and harbour battles** are town-location state, checked at:
- order time (you cannot sail a pillage into a blockaded harbour),
- arrival time (the ships turn around).

### 4.5 March upkeep without per-minute charging

Design rule: marching or embarked units cost 5x–15x stationary upkeep, scaling with distance to the nearest friendly city. Charging per minute while tracking the distance continuously is wasteful. Cheaper equivalent:
- At movement creation, sample the route into a few **bands**: segments where "distance to the nearest friendly city" stays inside a multiplier band (e.g. ≤1, ≤3, ≤6 and more than 6 island spacings, mapped to 5x, 8x, 12x and 15x).
- Store these as a piecewise-constant upkeep schedule.
- The player's gold rate gets adjusted at each band boundary through a scheduled "upkeep band change" event. That is 2–4 events per movement instead of continuous recalculation.
- The player sees the cost up front in the send dialog, and on the movement card.
- If a new friendly city is founded or lost along the route, the affected movements recompute their bands. This is rare.
- Occupation doubles upkeep through a multiplier on the stationed stack's rate, set when the occupation starts and ends.

### 4.6 Blueprint engine: sandboxing, limits and audit

**What a blueprint is.** A blueprint is **data, not code**. The editor produces a JSON rule tree from a fixed vocabulary:
- When or On-event,
- If,
- Check,
- And/Or (nesting depth ≤ 3),
- Then/Else,
- Wait,
- Stop,
- typed parameters.

The server validates it against the Zod schema generated from `packages/content/blueprint-vocabulary.yaml`, then compiles it into a normalized form. **No user-supplied code is ever executed.** There is no `eval`, no JS sandbox and no expression language beyond typed comparisons. This removes the whole category of sandbox escapes.

**Triggers are indexed, not polled.**
- *Event triggers* (e.g. "trader enters vision", "construction done in town X", "agent caught sabotaging") are registered in `blueprint_trigger_index` by `(event_type, scope_id)`. When the engine emits an event, one index lookup finds the blueprints to run.
- *Time triggers* ("every 2 hours", "at 06:00") become `scheduled_event` rows. The minimum interval comes from content (e.g. 15 minutes).
- *Condition watches* ("when marble ≥ 5,000") are converted, where possible, into threshold events using lazy-value math (4.2). This means no polling. Otherwise they are evaluated at the minimum interval.

**Execution.**
- A blueprint run is a job on the worker.
- Each run reads a **player-scoped view** built by the same read functions as the UI, so it cannot see hidden information.
- Each action it issues goes through `executeCommand` with `actor = blueprint:{id}`, so it passes the same validation, costs, timers, countdowns and permissions as a human click.

**Budgets (from content, per player per world).**

| Limit | Example launch value | Reason |
|---|---|---|
| Active blueprints | 10 per domain, 40 total | Bounded storage and evaluation work |
| Rule tree size | 50 nodes, depth 3 | Readable rules, bounded evaluation cost |
| Runs per hour | 120 per player | Server cost cap |
| Actions per run | 5 | No floods |
| Actions per hour | 200 per player | Fairness against humans |
| Dangerous actions (attack, dismiss units, execute agent, sell below a price, rush with gold) | Require an explicit "allow" toggle and a per-day cap, e.g. 3/day | Safety. Matches the design's one-time toggle and frequency cap. |
| Wait blocks | Max 24 h, max 3 per rule | Prevents unbounded pending state |
| Chaining | A blueprint action cannot trigger the same blueprint within the same chain. Global chain depth ≤ 3. | No infinite loops, no runaway costs |

**Conflict rules.**
- **Manual always wins.** A human command on an entity puts that entity on a short lock (e.g. 5 minutes) against blueprint actions of the same domain.
- Among blueprints, priority is: domain order, then the user-set priority, then creation order.

**Audit and readability.**
- Every run writes a `blueprint_run_log` line: which rule, which condition, what it tried, and what was missing (e.g. "Rule *Feed the fleet*: could not ship 2,000 wood from Pliska, only 830 in stock").
- The UI shows the last 50 lines per blueprint, plus a red badge when a rule failed three times in a row.
- Court policies and sea-tactic presets are blueprints in their own domains, so there is one engine, one log and one budget model.

**Expensive-pattern guard.** A daily job reports the top blueprint CPU and DB consumers, so designers can see when a vocabulary item is too expensive and make it cheaper (e.g. replace "check every enemy fleet in range" with an event trigger).

### 4.7 Combat and agents: cost-aware rules

- **Battle rounds** are scheduled events every 15 minutes, per battle, not a global combat tick.
  - Resolution is a pure sim function over the battle snapshot: firing order by line, wall, reserves, morale decay, cooks, generals and the multi-attacker shared report.
  - The RNG seed is stored per battle, and each round derives `seed + round`. Results are reproducible for disputes and golden tests.
  - Tactic choices (approach, formation, escape roll, bait %, stalemate) are read from the fleet's chosen preset, the advisor default, or an explicit order received before the round's due time.
- **Agent random events.** The naive approach rolls a die for every agent every hour. Instead, when an agent's state changes (assigned, risk level of post, traits, age band), sample the **next event time** from an exponential distribution with the appropriate rate. Store `next_event_at` and schedule one event. When it fires, apply the event and sample the next one. Old-age death is precomputed as `dies_at` from the age curve and revised when characteristics change. The player-facing behaviour is identical (Poisson events); the cost is one event per actual happening.
- **Agent intrigue** (sabotage, assassination of other agents) uses the same next-event mechanism. Court policies ("execute saboteurs") are court-domain blueprints. Punishment reputation is a lazy value on `player` that decays over time.
- **Espionage** is a movement with mission `spy`. Its detection roll happens on arrival, with a stored seed. A caught spy produces a report for the defender.

### 4.8 Anti-duplication and economic integrity

1. **One transaction per command or event.** All state changes of a command or event happen inside a single Postgres transaction, together with its `scheduled_event` inserts, `ledger_entry` rows and `notification_outbox` rows.
2. **Conservation by construction.** Materials move only by "debit A + credit B in the same transaction" helpers (`transfer(stock -> cargo)`, `transfer(cargo -> stock)`, `transfer(stock -> loot cargo)`). `CHECK (amount >= 0)` constraints on stock and cargo make overdrafts fail at the database level.
3. **Idempotency.**
   - Every client command carries an `Idempotency-Key` stored in `command_log` with a unique index, so retries and double-clicks are harmless.
   - Every scheduled event has a status transition `pending -> done` inside the same transaction as its effects, so it is applied at most once.
   - `dedupe_key` uniqueness prevents duplicate scheduling.
4. **Optimistic locking.** `town.version` and `movement.version` columns are checked on update. Conflicts retry once and then fail cleanly.
5. **Deterministic ordering.** Events are processed in `(due_at, priority, id)` order per world. A per-entity "settle to time" step prevents applying an older event after a newer one has already settled the entity.
6. **Ledger reconciliation job.** Nightly, `sum(ledger) == current balances` is checked per player. Any mismatch alerts the admins and freezes the account's trading, not the game.
7. **Rate limits** on commands per account (token bucket in Postgres at launch, Redis later). Turnstile on sign-up. Multi-account detection signals (shared IP or device hash, trading patterns) are stored for admin review.
8. **No client-trusted numbers.** The client sends intent only: "send 500 wood from town A to town B with ships X". Every derived number (duration, cost, loot amount, battle result) is computed on the server.

---

## 5. Cost plan

Prices are indicative and must be re-checked on each vendor's pricing page at setup time.

### 5.1 Launch topology

```mermaid
flowchart LR
  P[Player browser] -->|static assets| CF[Cloudflare Pages + CDN]
  P -->|REST + SSE, HTTPS| RS[Railway service: server<br/>role=all: API + worker]
  RS -->|private network| PG[(Railway PostgreSQL)]
  RS -->|email| RE[Resend]
  RS -->|errors| SE[Sentry]
  GH[GitHub Actions] -->|nightly pg_dump| R2[(Cloudflare R2 backups)]
  GH -->|CI + deploy trigger| RS
  UR[UptimeRobot] -->|/health, /health/worker| RS
```

### 5.2 Free-tier usage rules

| Service | Free allowance used | Rule to stay inside it |
|---|---|---|
| Cloudflare Pages | Unlimited static bandwidth, 500 builds/month | Do not build on every commit to every branch: previews only for pull requests. |
| Cloudflare R2 | 10 GB storage, free egress, 1M writes/month | Compressed dumps: about 5–50 MB each at launch. Keep 14 daily + 8 weekly. |
| Cloudflare Turnstile | Free | Sign-up and password-reset only. |
| Resend | 3,000/month, 100/day | Verification and reset only. Attack alerts go via in-game notifications and Web Push, not email. Daily digest is opt-in. |
| Sentry | 5k errors/month | Sample client errors at 20%. Drop known noisy browser errors. |
| UptimeRobot | 50 monitors, 5-minute interval | Two monitors. |
| GitHub Actions | 2,000 minutes/month (private repo) | CI about 4 min per run plus the nightly backup. Cache pnpm. |
| Railway Hobby | $5/month including $5 usage | One small service (0.5 vCPU / 512 MB typical usage) plus Postgres (about 0.25 vCPU / 256–512 MB + 1–5 GB volume). Set **usage limits** in the dashboard. |

### 5.3 Monthly cost bands

| Band | Topology | Expected monthly cost |
|---|---|---|
| **0–100 players** (development, closed alpha) | Either the $0 fallback (3.2) or Railway Hobby with one combined service plus Postgres | **$0–7** |
| **100–1,000 players** (open beta, first world) | Railway Hobby: `server` (role all) + Postgres. Cloudflare, R2, Resend, Sentry and UptimeRobot all free. Domain about $1/month amortised. | **$6–15** (+ $10–15/year domain) |
| **1,000–5,000 players** (2–4 worlds) | Railway Pro ($20 seat + usage): `api` ×2, `worker` per world, Postgres with more RAM (or a managed Postgres with PITR at $20–50), Upstash Redis free-to-$10, Resend $20 tier if email volume grows, Sentry Team optional ($26) | **$50–150** |

### 5.4 Upgrade triggers (measure, then pay)

| Signal (from Sentry, Railway metrics or `/admin/metrics`) | Action |
|---|---|
| Worker lag p95 (now − due_at of processed events) above 30 s over a day | Split the worker from the API, then give the worker more CPU |
| Postgres CPU above 60% sustained, or p95 query time above 100 ms | Increase the DB plan. Check the slow query log first: a missing index is cheaper than RAM. |
| DB storage above 70% of the plan | Tighten retention before upgrading |
| API p95 latency above 300 ms at peak | Add a second API instance (needs Redis for SSE fan-out) |
| More than 1 world live | One worker per world |
| Real money taken (premium currency) | Managed Postgres with PITR. Second admin with dashboard access. Paid Sentry for longer history. |
| Railway monthly bill above $40 for 2 months | Compare with Render, or with a managed VPS operated by a contractor |

### 5.5 Free-tier and pricing traps

| Trap | Effect on Omurtag | Mitigation |
|---|---|---|
| **Scale-to-zero / sleeping servers** (Render Free, Koyeb Free, Cloud Run min=0) | Timers stop. First request has a 30–60 s cold start. | Use only with the external-ping fallback. Never for production. |
| **Serverless Postgres compute hours** (Neon Free) | An always-on worker keeps compute running 720 h/month, so the allowance runs out mid-month and the DB suspends. | Do not put the worker on Neon Free. If Neon is used, use the paid plan with autosuspend off. |
| **Supabase Free pause after 7 inactive days** | The whole game goes offline during a quiet week in alpha. | Use cron pings or move to Pro. Don't rely on it for an open world. |
| **Render Free Postgres expires after 30 days** | Data deleted. | Never use it. |
| **Per-read/write pricing** (Firestore, DynamoDB on-demand) | Map views and timers cost money per document. A blueprint bug can create a bill spike. | Rejected. |
| **Egress fees** (S3, some DB hosts) | Backups and asset downloads cost money. | R2 (zero egress) and the Cloudflare CDN. |
| **Log ingestion pricing** (Datadog, Logtail paid) | Verbose logs cost more than the server. | Host logs plus Sentry errors only. Game logs in Postgres with retention. |
| **Usage-based PaaS without limits** | A runaway loop or a DDoS creates a surprise bill. | Set hard usage limits and budget alerts in Railway and Cloudflare. Use rate limiting. |
| **Auth vendors priced per MAU** (Auth0, Clerk beyond free tiers) | Cost scales with players. | Self-hosted Better Auth. |
| **Managed realtime per message** | Battle and chat traffic is metered. | Self-hosted SSE. |

---

## 6. Maintainability

### 6.1 Module boundaries

```mermaid
flowchart TB
  subgraph packages
    content[content<br/>YAML + Zod schemas] --> sim
    shared[shared<br/>ids, DTOs, command schemas] --> sim
    sim[sim<br/>pure rules, no I/O]
  end
  subgraph apps/server
    cmd[commands<br/>executeCommand] --> sim
    events[event handlers] --> sim
    repo[repositories<br/>Drizzle] 
    cmd --> repo
    events --> repo
    bp[blueprint engine] --> cmd
    http[http routes + SSE] --> cmd
    worker[worker loop] --> events
    worker --> bp
    admin[admin routes] --> cmd
  end
  client[apps/client] --> shared
```

Modules inside `sim` and `server`, each owning its tables and exposing a small API:
- `economy`: stocks, gold, workers, corruption, upkeep.
- `town`: buildings, construction queue, happiness, population.
- `island`: mines, miracles, hex locks, infrastructure.
- `travel`: movements, routes, loading, upkeep bands.
- `vision`: grids, visibility intervals.
- `combat`: land, harbour and open-sea battles.
- `missions`: pillage, occupation, blockade, piracy, escort, free harbour, spy.
- `research`.
- `government`.
- `agents`.
- `alliance`.
- `trade`: trading post offers.
- `automation`: blueprints, court policies, sea presets.
- `reports`.
- `chat`.
- `admin`.

Rules:
- Modules talk through function calls inside one transaction, never through another module's tables. Lint enforces this.
- `sim` modules are pure. Given the same input, they produce the same output. All randomness comes from a seeded RNG passed in.

### 6.2 Designer workflow

1. A designer edits YAML in `packages/content/` (or edits a Google Sheet, exports CSV, and runs `pnpm content:import`, which a GitHub Action can do on a button press).
2. They open a pull request (GitHub web UI is fine). CI runs:
   - schema validation (Zod),
   - cross-reference checks ("research X unlocks unit Y that exists"),
   - **balance smoke tests** (sim scenarios: "a fresh town reaches level 5 town hall in 18–30 h", "100 hoplites vs wall 5 without rams cannot breach"),
   - a generated diff summary comment ("Hoplite cost 40 -> 45 wood, affects 12 tests").
3. Merge. The content version is bumped automatically.
4. **Worlds pin content versions.** A running world gets a new version only when an admin applies it from the admin panel, with a preview of what changes. Hotfix overrides (`world.settings_overrides`) allow one number to be changed without a deploy.
5. Map presets (island counts, sizes, luxury distribution, spacing) are content too. A **world generator** tool produces a deterministic map from `(preset, seed)` and renders a preview PNG in CI.

### 6.3 Testing strategy

| Layer | What | Tooling |
|---|---|---|
| Sim unit tests | Each rule: production, corruption, happiness, travel time formula, loading time, upkeep bands, battle firing order, morale decay, wall/breach, agent event sampling | Vitest, pure functions, very fast |
| **Golden scenario tests** | Seeded full scenarios ("pillage with 3 cargo ships against a protected warehouse", "two attackers join one land battle", "escort vs pirate over 4 rounds with escape") compared with checked-in expected outputs | Vitest snapshot files. Any rule change shows a readable diff. |
| Property tests | Conservation of goods, never-negative stock, idempotent event handling, ordering independence of the backlog replay | fast-check |
| Integration tests | Commands and events against a real Postgres (Testcontainers or the CI Postgres service), including concurrency races (two settlers on one hex, double donation) | Vitest + pg |
| Blueprint tests | Schema validation, budget enforcement, loop prevention, "cannot read hidden data", "manual wins" | Vitest |
| API contract | Zod schemas shared with the client, so type errors appear at build time | tsc |
| End-to-end | Sign up, found a town, build, send a trade, see the ship move | Playwright, against a preview deployment, nightly |
| Load test | Simulated world: 1,000 bot players with blueprints, 7 days compressed at 100x speed | A custom bot script on the sim + k6 for HTTP |

### 6.4 Backup, restore and rollback

- **Backups:**
  - nightly `pg_dump` to R2 (GitHub Action), plus Railway volume snapshots,
  - an extra dump before each migration that drops or rewrites data (CI enforces a "destructive migration" label),
  - retention of 14 daily and 8 weekly.
- **Restore test:** weekly, a GitHub Action restores the latest dump into a temporary Postgres container, runs integrity queries (row counts, ledger reconciliation), and posts the result. A failed restore test is treated as an outage.
- **Restore procedure (documented runbook, AI-prepared):** owner clicks "Run workflow -> restore" with a chosen dump. The workflow restores into a new Railway database. The owner switches the `DATABASE_URL` variable in the dashboard and redeploys. Expected time is under 30 minutes.
- **Code rollback:** Railway "Redeploy" on the previous deployment. Migrations are written **expand-then-contract** (add columns first, remove them in a later release), so the previous code still runs on the new schema.
- **Game rollback (exploit or bug):** prefer **targeted compensation** using `command_log` and `ledger_entry`: reverse specific transfers, refund losses. A full world restore is a last resort, announced to players.

### 6.5 Admin tools (built into the client, behind an admin role)

- Player lookup: towns, stocks, ledger history, command log, blueprint logs, linked accounts.
- Actions (all audited in `command_log` with `actor = admin:{id}` and a required reason):
  - grant or remove resources,
  - cancel a movement,
  - end a battle,
  - teleport a town (support),
  - ban or mute,
  - disable a player's blueprints,
  - rename.
- World controls:
  - pause the world (the worker stops; due events wait and replay in order when resumed),
  - apply a content version,
  - set overrides,
  - schedule the world end.
- Live metrics: worker lag, event backlog by kind, top blueprint consumers, active SSE connections, sign-ups, DAU.
- Report viewer: replay any battle round by round from its seed and snapshots.
- Moderation queue: chat reports, multi-account suspicions.

---

## 7. Human setup checklist

Legend:
- **[AI]**: the AI prepares everything: code, config files, scripts, exact instructions with screenshots-level steps.
- **[HUMAN]**: requires the owner's account, payment details, identity or a dashboard click.

Every [HUMAN] step has an AI-written checklist in `docs/setup/` with the exact values to paste.

### 7.1 Before the game runs locally

| # | Step | Who |
|---|---|---|
| 1 | Install Git, Node 22 LTS, pnpm (`corepack enable`) and Docker Desktop | [HUMAN] (one-time installers). [AI] writes `docs/setup/local.md`. |
| 2 | Create the monorepo, `docker-compose.yml` (Postgres 16, Mailpit), `.env.example`, seed scripts | [AI] |
| 3 | `pnpm install`, `docker compose up -d`, `pnpm db:migrate`, `pnpm seed:world --preset small`, `pnpm dev` | [HUMAN] runs 5 commands, or [AI] runs them in the IDE terminal |
| 4 | Confirm that `http://localhost:5173` shows the map and that sign-up emails appear in Mailpit | [HUMAN] looks |

### 7.2 Before a public URL

| # | Step | Who |
|---|---|---|
| 5 | Create a GitHub repo (or use the existing one), enable branch protection on `main` (CI required) | [HUMAN] clicks. [AI] writes the workflows. |
| 6 | Create a **Railway** account. Choose the Hobby plan, add a card. **Set a usage limit** (e.g. $20 hard cap, alert at $10). | [HUMAN] |
| 7 | In Railway: "New project -> Deploy from GitHub repo". Add a PostgreSQL plugin. Paste variables from `docs/setup/railway-vars.md`. | [HUMAN] clicks. [AI] prepares `railway.json` (build, pre-deploy migrate, start, healthcheck path). |
| 8 | Create a **Cloudflare** account. Pages -> connect the repo, build command `pnpm --filter client build`, output `apps/client/dist`. | [HUMAN] clicks. [AI] prepares the build config and `_headers`/`_redirects`. |
| 9 | Buy a domain (Cloudflare Registrar is at cost). Point `omurtag.example` to Pages and `api.omurtag.example` to Railway (CNAME). | [HUMAN] |
| 10 | Create a **Turnstile** site key and an **R2** bucket `omurtag-backups` with an API token limited to that bucket | [HUMAN] clicks. [AI] lists the exact permissions. |
| 11 | Add GitHub Actions secrets: `DATABASE_URL_BACKUP` (read-only role), `R2_*`, `RAILWAY_TOKEN` (optional) | [HUMAN] pastes. [AI] writes the backup and restore workflows and the SQL for the read-only role. |
| 12 | Create **UptimeRobot** monitors for `/health` and `/health/worker`, with alerts to the owner's email or phone | [HUMAN] |

### 7.3 Before real players or real money

| # | Step | Who |
|---|---|---|
| 13 | **Resend** account. Verify the sending domain (paste DNS records into Cloudflare). | [HUMAN]. [AI] provides the record list and the email templates. |
| 14 | **Discord and Google OAuth** apps. Set the redirect URLs, paste client IDs and secrets into Railway. | [HUMAN]. [AI] gives exact URLs. |
| 15 | **Sentry** project (client + server). Paste the DSNs. | [HUMAN]. [AI] wires the SDK and source-map upload. |
| 16 | Run the first restore drill from the GitHub Actions UI and confirm it passes | [HUMAN] clicks "Run workflow". [AI] wrote it. |
| 17 | Privacy policy, terms, cookie notice (EU players: GDPR). Data export and deletion endpoints. | [AI] drafts. [HUMAN] reviews (legal advice recommended). |
| 18 | Add a second person as Railway, Cloudflare and GitHub admin (bus factor) | [HUMAN] |
| 19 | **If selling premium currency:** Stripe or Paddle account (Paddle handles EU VAT as merchant of record), business identity, webhook endpoint, refund policy | [HUMAN] (identity and banking). [AI] implements the webhook with idempotency and ledger entries. |

### 7.4 Optional later

| # | Step | Who |
|---|---|---|
| 20 | Railway Pro, split `api` and `worker` services | [HUMAN] upgrade click. [AI] changes `SERVER_ROLE` config. |
| 21 | Upstash Redis for multi-instance SSE and rate limits | [HUMAN] creates it, pastes the URL. [AI] code is already behind a flag. |
| 22 | Managed Postgres with PITR | [HUMAN]. [AI] writes the migration runbook. |
| 23 | Web Push (VAPID keys) for attack alerts | [AI] generates the keys and code. [HUMAN] pastes the secret. |
| 24 | Status page (e.g. UptimeRobot's free status page) | [HUMAN] |

---

## 8. Build sequence

Each step ends with a **done-condition** that the owner can verify without reading code. Durations assume 1–2 developers with AI assistance.

| # | Step | AI builds | Human does | Done when |
|---|---|---|---|---|
| 0 | **Foundations** (week 1) | Monorepo, lint boundaries, CI, docker-compose, Drizzle setup, `executeCommand` skeleton, `scheduled_event` worker loop with SKIP LOCKED, health endpoints, seed script | Local install (7.1) | `pnpm dev` runs. A test command schedules an event that fires and appears in the log after a 10-second timer, even across a server restart. |
| 1 | **Content pipeline** (week 1–2) | YAML schemas for buildings, units, ships, research, materials and world presets. Compiler, CI validation, diff comments. World generator with a preview PNG. | Reviews one PR changing a number | Changing a number in YAML through the GitHub web UI produces a green CI with a readable diff comment. |
| 2 | **Accounts and worlds** (week 2) | Better Auth (email + magic link), Turnstile, player-per-world, world join | — | Sign up locally, verify the email in Mailpit, join a world, see an assigned starting town. |
| 3 | **Town economy** (weeks 3–4) | Lazy stocks and gold, workers, warehouse caps, construction queue, happiness and population, wine threshold events, corruption | — | A town grows unattended over 24 h of accelerated time (world speed ×100) with the expected numbers from golden tests. |
| 4 | **Public alpha deploy** (week 4) | `railway.json`, Pages config, backup and restore workflows, Sentry wiring | Steps 5–12 and 15–16 of section 7 | Friends can play at the public URL. A nightly backup appears in R2. The restore drill is green. UptimeRobot is green. |
| 5 | **Islands and colonies** (weeks 5–6) | Shared mines and donations, hex locks and rings, colonization movement, distance countdowns, infrastructure and distant resources, miracles | — | Two test accounts racing for one hex get one winner. Donations from both raise the mine. A miracle activates and cools down. |
| 6 | **Map and movement** (weeks 6–8) | PixiJS world and island maps, route polylines, interpolated ships, loading phases, transport and trade missions, SSE updates, vision intervals | — | A shipment visibly sails at the formula speed and arrives. Another account sees the ship only while inside its fleet's vision. |
| 7 | **Combat** (weeks 8–11) | Land and harbour battles (lines, wall, morale, cooks, reserves), pillage with loading, occupation, blockade, free harbour, open-sea battles with tactics and escape, battle reports and replay | Plays test battles, judges the reports | Golden battle scenarios pass. A 3-player pillage, blockade and free-harbour sequence completes, and its reports read clearly. |
| 8 | **Research, government, alliances, trade, chat** (weeks 11–13) | Research trees, government effects, alliances and embassies, trading post offers, chat with moderation | — | A research unlock changes a build option. Alliance chat works. A trade offer is accepted between players. |
| 9 | **Agents** (weeks 13–15) | Families, traits, aging, next-event sampling, assignments (general, admiral, arch-priest, spymaster), espionage missions, intrigue, punishment reputation | — | An agent ages, has random events at the expected rate over accelerated weeks, and dies of old age. A spy mission produces reports on both sides. |
| 10 | **Blueprints** (weeks 15–18) | Vocabulary schema, visual editor, compiler, trigger index, budgets, run logs, court policies, sea presets, dangerous-action toggles | Writes 5 blueprints as a player would | A "keep the fleet supplied" blueprint runs for 3 accelerated days within budget, and its log explains each failure in plain language. |
| 11 | **Admin and launch hardening** (weeks 18–20) | Admin panel, metrics, rate limits, ledger reconciliation, load test with 1,000 bots, legal pages, OAuth, Resend | Steps 13–14, 17–18. Reviews legal text. | Load test: worker lag p95 under 5 s, API p95 under 200 ms on the Hobby topology. Reconciliation shows zero mismatches. |
| 12 | **Open beta** | Bug fixes, balance passes through content PRs | Announces, moderates | 100+ players for 2 weeks with no data-loss incidents, and the monthly bill stays inside the 5.3 band. |

---

## 9. Risks and rejected options

### 9.1 Risk register

| # | Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|---|
| R1 | **Worker stops** (crash, deploy, host incident). Timers don't fire. | Medium | High | Due-time replay (4.2). Read-time settlement. `/health/worker` heartbeat alert. Railway restart policy. |
| R2 | **Free-tier pause, sleep or expiry** (Supabase 7-day pause, Neon compute hours, Render Free sleep or Postgres expiry) | High if a free tier is used for production | High | Production on Railway paid Hobby. The $0 fallback only for development or alpha, with documented limits and pings. |
| R3 | **Client talks directly to the database** (Supabase client SDK, Firebase) | Tempting for speed | Critical: players can read hidden fleets, forge resources, bypass timers. RLS can't express "visible only while inside vision interval" cheaply or safely. | **Rejected.** The browser talks only to our API. The DB is on a private network. Even with Supabase as the DB, the anon key and auto REST API are disabled. |
| R4 | Vision or blueprint cost explodes at scale | Medium | Medium | Interval-based vision and indexed triggers (4.4, 4.6). Budgets in content. Daily top-consumer report. Load test before beta. |
| R5 | Economic exploit or item duplication | Medium | High | Transactions, CHECK constraints, idempotency, ledger reconciliation (4.8). Targeted compensation tooling. |
| R6 | Data loss | Low | Critical | Nightly off-site dumps to R2, weekly automated restore drill, pre-migration dumps, expand/contract migrations. |
| R7 | Vendor price change or shutdown (Railway, Cloudflare) | Low–medium | Medium | Standard Docker image + plain Postgres. Moving to Render, Fly or a VPS is a dashboard job plus a `DATABASE_URL` change (documented in `docs/runbooks/migrate-host.md`). |
| R8 | Owner can't operate the system alone | Medium | High | Every operation is a dashboard click or a "Run workflow" button with a runbook. Second admin added before real money. |
| R9 | Rule complexity outpaces the team (agents, blueprints, 3 battle types) | High | Medium | Build sequence ships the economy and map first. Agents and blueprints come late and are feature-flagged. Golden tests make rule changes safe. |
| R10 | Surprise bill (runaway loop, DDoS, bot sign-ups) | Low–medium | Medium | Railway usage cap, Cloudflare in front of the API (proxy + rate limits), Turnstile, per-account command budgets. |
| R11 | Cheating through multi-accounts and bots | High | Medium | Turnstile, device/IP signals, trade-pattern flags, admin review queue. Blueprints reduce the incentive for external bots. |
| R12 | Long-lived SSE connections hit host limits | Low under 1k CCU | Low | Heartbeats, reconnect with `Last-Event-ID`, polling fallback. Redis fan-out when the API is split. |
| R13 | Legal (GDPR, consumer law, VAT on purchases) | Medium once public | High | Data export/deletion endpoints, privacy policy, a merchant-of-record payment provider (Paddle) if selling. |

### 9.2 Rejected options

| Option | Why rejected |
|---|---|
| **Global game tick** (every N seconds, advance all towns) | Costs CPU in proportion to world size even when nobody plays. Our wait-based design (hours-long timers) needs exact-time events, not ticks. |
| **Client-direct DB (Supabase/Firebase SDK + RLS)** | Not server-authoritative. Hidden information leaks. See R3. |
| **Serverless functions as the game server** (Vercel/Netlify/Cloudflare Workers only) | No long-running worker for timers. Cold starts. Per-invocation cost for blueprint evaluation. Workers + Durable Objects is viable but proprietary and harder for a small team to debug. |
| **Firestore / DynamoDB** | Per-operation pricing. Weak multi-row transactions for donations, transfers and battles. Relational queries (reports, rankings, alliances) are awkward. |
| **Neon Free as the production DB** | Compute-hour allowance runs out with an always-on worker. Autosuspend adds latency. Fine for preview branches. |
| **Microservices / Kubernetes** | Operational load far beyond a 1–3 person team and a dashboard-only owner. A modular monolith gives the same boundaries. |
| **WebSockets + game-server framework (Colyseus, Nakama)** | Built for real-time rooms. Omurtag is mostly request/response with server pushes. SSE is simpler, works through proxies and CDNs, and needs no sticky sessions. |
| **Redis as the source of truth or job queue at launch** | Another service to pay for and back up. Postgres SKIP LOCKED handles thousands of events per second, far above our need (under 30 writes/s). |
| **Kafka / event sourcing for everything** | Powerful but heavy. We keep an append-only `command_log` and `ledger_entry` for audits, which covers the useful part. |
| **User scripting in a sandboxed language (Lua/JS) for blueprints** | Sandbox escape and resource-exhaustion risks, hard to explain to players, hard to budget. A fixed visual vocabulary is safer and matches the design docs. |
| **Self-managed VPS (Hetzner etc.) at launch** | Cheapest per CPU, but needs OS patching, firewalls, backups and TLS. Not dashboard-only. Revisit after 5k players with a contractor. |
| **Unity/Godot WebGL client** | Large downloads, slow first load, accessibility and SEO issues. The game is UI-heavy, which suits React with a PixiJS map canvas. |

---

## 10. Decision summary

### 10.1 Launch stack (under 1,000 players)

- **One TypeScript monorepo.** `sim` holds the pure rules. `content` holds YAML plus Zod. The server is Fastify. The client is React 19 with PixiJS v8.
- **One Railway service** (API and worker in one process) and **one Railway PostgreSQL**. Cost is about **$6–15/month**.
- **Timers** live in a Postgres `scheduled_event` table, polled with SKIP LOCKED and replayed in due-time order. Continuous quantities are lazy values. There is **no global tick**.
- **Transport** is REST commands plus SSE pushes.
- **Static client** on **Cloudflare Pages**. **Backups** to **R2** with a weekly automated restore drill.
- **Accounts and monitoring:** Better Auth, Turnstile, Resend, Sentry, UptimeRobot, all on free tiers.
- **$0 fallback** for development or closed alpha: Render/Koyeb Free plus Supabase Free (used only as a plain Postgres), with external pings. Not for open worlds.

### 10.2 Stack after 1,000 players

- Same code. Railway Pro with **separate `api` (×2) and `worker` (one per world) services**.
- **Upstash Redis** for SSE fan-out and rate limits.
- A larger Postgres, or **managed Postgres with PITR**.
- **Worlds as shards**, so a new world means a new schema or database plus a worker.
- Expected cost **$50–150/month** at 1k–5k players.

### 10.2a AI models to build it with (snapshot from December 2026, re-check each quarter; see §3.4)

1. **Claude Opus 5.5** (Anthropic): lead architect and agentic coder.
2. **GPT-6 Astra** (OpenAI): second implementer and cross-reviewer.
3. **Gemini 4 Neon** (Google): long-context wiki and repo audits, UI and multimodal work.
4. **Grok 4.6** (xAI): independent reviewer for risky and security-sensitive changes.
5. **DeepSeek V4.1** (DeepSeek): cheap bulk tasks and open-weights backup.

Rule: a model from one company writes, a model from a different company reviews, and CI tests decide.

### 10.3 Three most important technical decisions

1. **Event-scheduled simulation with lazy values and due-time replay, instead of a tick.** This keeps the server cost near zero when players are idle, makes outages self-healing, and makes results deterministic and testable.
2. **One command path for everything.** UI, blueprints, admin and tests all call `executeCommand`, inside one Postgres transaction. This gives server authority, anti-duplication, audit logs and blueprint safety, with one implementation.
3. **Expensive mechanics redesigned as math at change-time.** Vision intervals, march upkeep bands, sampled agent event times, threshold events and indexed blueprint triggers. Players see the same rules, at a fraction of the cost.

### 10.4 What the owner must do (dashboard work only)

1. Install the local tools and run 5 commands (or let the AI run them).
2. Create the accounts: GitHub, Railway (card + usage cap), Cloudflare (Pages, R2, Turnstile, domain), UptimeRobot, Sentry, Resend, Discord/Google OAuth.
3. Paste the prepared variables and secrets from `docs/setup/*.md`.
4. Click "Run workflow" for the first restore drill, and once a month after that.
5. Before taking money: review the legal pages, add a second admin, and set up Paddle or Stripe.

### 10.5 Open questions for the design owner

1. **Territory ring overlap:** when a city upgrade's new ring overlaps another player's claimed hexes, does the upgrade fail, claim only free hexes, or push a penalty? (Affects 4.3.)
2. **Vision radius values** per fleet type and component, and whether towns and watchtowers grant vision (affects the vision cost model).
3. **World length and reset:** fixed-length seasons, or persistent worlds? This affects shard planning and retention.
4. **Blueprint launch scope:** which domains ship in the first open beta? Recommended: town and trade first; fleet, court and sea tactics later.
5. **Monetisation model** (cosmetic, convenience such as "rush with gold" via premium, or none), which decides when payments and legal work are needed.
6. **Offline protection:** is there beginner protection or vacation mode? These change scheduling and combat validation rules.
7. **Expected world size** (players per world, islands per world), which tunes the vision grid and the first DB plan.
8. **Target languages** at launch (i18n from day one is cheap; adding it later is expensive).

