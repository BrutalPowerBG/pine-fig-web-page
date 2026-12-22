# Omurtag: synthesised technical architecture plan

**Panel:** Claude Opus 5.5 (moderator), Gemini 4 Neon, GPT-6 Astra
**Inputs:** `Plan claude-opus-5-5.md`, `Plan gemini-4-neon.md`, `GPT-6 Astra.md`, `Plan Grok 4.7.md`, `Omurtag architecture plans comparison.xlsx`
**Date:** 2026-12-22
**Tie-break rule set by the owner:** when the panel disagrees, choose the **cheaper and simpler** option.

## Summary

Omurtag uses one TypeScript repo containing one deterministic simulation package. That package runs inside one Node service and stores everything in one managed PostgreSQL database with point-in-time recovery (PITR).

- **Time:** no tick loop. The world advances through stored deadlines (`scheduled_events`) and lazy accrual.
- **Serialisation:** every gameplay write for a world goes through one database-locked, fenced path, so events and commands always resolve in time order.
- **Client:** a static React app on Cloudflare Pages. A PixiJS v8 map renders the water, ships, weather and fog. Three.js loads lazily for optional 3D scenes.
- **Launch cost:** about **$14–30 per month**. The only additions are a managed database with PITR and free off-site backups.
- **Later scaling:** each scale-up step is reversible and triggered by a measured need, never by a player-count target.

---

## 0. How the panel decided

### 0.1 Process
1. The moderator re-read all four plans and the comparison workbook.
2. Gemini 4 Neon and GPT-6 Astra each wrote an independent position covering what to keep, what to cut and what to fix.
3. One rebuttal round covered the 4 remaining disputes.
4. The owner's rule (cheaper and simpler wins) settled anything still open.

### 0.2 Concessions made during discussion
| Model | Gave up | Reason |
|---|---|---|
| Gemini 4 Neon | Canvas 2D map and Railway-first hosting | Too weak for water, weather and fog effects, and no PITR at launch. |
| GPT-6 Astra | Separate API and worker services, the async command inbox, OpenAPI codegen, React Flow, and polling-first transport | Each one adds cost or code without a launch need. |
| Claude Opus 5.5 | Unfenced `SKIP LOCKED` worker, catch-up on the API side, and preloading ships before they are visible | These cause chronology races and leak hidden information. |
| Grok 4.7 (by panel) | Supabase-centred backend and 1-minute cron | Lock-in, PITR is an expensive add-on, and timers are too coarse. |

### 0.3 Disputes and resolutions
| # | Dispute | Gemini | Astra | **Resolution** (cheaper and simpler) |
|---|---|---|---|---|
| 1 | Command path | Synchronous ACID `executeCommand` | Persisted inbox, separate accepted and completed states | **Synchronous, serialised per world** (see §4.3). Both accepted this. No inbox unless benchmarks show it is needed. |
| 2 | Live balance changes | Audited numeric overrides | Immutable content revisions, never retroactive | **Immutable content revisions**, published from Git by CI with no server redeploy. An admin preview page comes later, not at launch. Both agreed. |
| 3 | Payments | Paddle (merchant of record) | Stripe Checkout | **Paddle** behind a small adapter. Paddle handles worldwide VAT and sales tax, which costs a 1–3 person team less overall than doing the tax work itself. Payments stay off until after beta. |
| 4 | Redis after 1,000 players | Allowed once there are more than one API instance | Only if measured | **No Redis.** Add it only when measured SSE fan-out needs it. Both agreed. |
| 5 | Cost bands | $13–30 / $15–30 / $65–160 | $15–30 / $20–45 / $45–150 | §5.2 uses the lower edge of the band where the work is the same. |
| 6 | Ultra-lean hosting tier | Railway with $0 preview | Not without PITR | **Not adopted as a production path.** A $0 preview is allowed for disposable demos only. |

---

## 1. Requirements and load model

### 1.1 Player tiers
| Metric | Launch world (<1,000) | Later world (1k–5k) |
|---|---|---|
| Registered accounts | ≤1,000 | 1,000–5,000 |
| Monthly active | 300–700 | 1,000–3,500 |
| Daily active | 100–350 | 400–1,500 |
| Peak concurrent | 20–80 | 100–400 |
| Player commands/s (peak) | <5 | 10–40 |
| Due timer events/s (peak) | <10, with bursts at round boundaries | 20–80 |

The game is asynchronous: many timers and few clicks. Capacity depends on how long each transaction runs and on automation bursts, not on the number of registrations.

### 1.2 What costs money
| Driver | Cost control |
|---|---|
| DB writes and timer jobs | Lazy accrual, one row per real deadline, no per-second ticks |
| Map and vision queries | Precomputed hex/island tables, analytical ship intervals, viewport queries |
| Realtime | SSE carries only small "something changed" deltas; the client refetches what it needs |
| Chat | Postgres table with a retention limit; no third-party chat service at launch |
| Backups | Provider PITR plus a free daily dump to R2 (zero egress fees) |
| Bandwidth | Static assets on the Cloudflare Pages CDN (free), with compressed texture atlases |
| Logs | Pino to stdout, provider log retention, Sentry Free for errors |

### 1.3 Hardest problems
1. **Persistent timers:** keeping time order correct across restarts and deploys.
2. **Authoritative simulation:** one rule engine used by the server, tests and replay.
3. **Vision and fog:** derive ship positions from routes rather than storing them, and send each client only what it is allowed to see.
4. **Player automation:** the blueprint language must be bounded, sandboxed, rate-limited and auditable.
5. **Shared mines and hex locks:** concurrent donations and settlement claims.
6. **Economy integrity:** no duplication of goods, units or battle results.

---

## 2. Architecture options (panel verdicts)

| Decision | Under 1,000 | After 1,000 | Dashboard-only owner | Chosen |
|---|---|---|---|---|
| Monolith / modular monolith / microservices | Modular monolith | Same app, run as separate roles (`SERVER_ROLE`) | Modular monolith | **Modular monolith, one process** |
| Tick / event-driven / hybrid | Event-driven + lazy accrual | Same, plus a 15-minute batch for battle rounds | Event-driven | **Event-driven with stored deadlines** |
| SQLite / PostgreSQL / Firestore / hybrid | PostgreSQL | PostgreSQL (bigger plan, then separate role processes) | Managed PostgreSQL | **PostgreSQL 17** |
| VPS / BaaS / PaaS / serverless | PaaS + managed Postgres | Same provider, bigger plans | PaaS | **Render + Cloudflare Pages** |
| REST-poll / WebSockets / SSE / Realtime | REST + SSE | REST + SSE (Redis fan-out only if measured) | REST + SSE | **REST commands + SSE + polling fallback** |
| Plain web UI / game framework | React DOM + PixiJS map | Same | Same | **React 19 + PixiJS v8, optional Three.js** |

Rejected families are listed in §9.2.

---

## 3. Recommended stack

### 3.1 Stack by layer (with the plan each choice came from)
| Layer | Technology | Origin | Launch? |
|---|---|---|---|
| Repo | pnpm monorepo, TypeScript strict | All | Yes |
| Shared sim | `packages/sim`: pure, deterministic, integer/fixed-point maths, injected clock and RNG | Claude, Gemini | Yes |
| Content | `packages/content`: YAML/JSON validated by Zod, versioned revisions | Astra (revisions), Claude (Git) | Yes |
| Client UI | React 19, Vite, TanStack Query, Tailwind, semantic DOM; Zustand only for map/UI state | All | Yes |
| Map renderer | PixiJS v8 (WebGL2, with WebGPU where available) | Claude, Grok | Yes |
| 3D scenes | Three.js, lazy `import()` (plain Three.js; no R3F) | Panel | Optional |
| API / game server | Node 24 LTS, Fastify, Zod | Claude, Gemini | Yes |
| Timer engine | `scheduled_events` table + one fenced world executor; LISTEN/NOTIFY wake-up + reconciliation poll | Panel (Astra fencing) | Yes |
| Database | PostgreSQL 17 on Render, Drizzle ORM, checked-in SQL migrations | Astra (Render), all (PG) | Yes |
| Cache / queue | **None** | Panel | No |
| Auth | Better Auth, Postgres sessions, HTTP-only cookies, admin MFA, Turnstile on sign-up; Discord/Google optional | Claude, Gemini | Yes |
| Email | Resend behind an adapter | Gemini, Astra | Yes |
| Static hosting | Cloudflare Pages | Claude, Gemini | Yes |
| Backups | Render PITR + nightly encrypted `pg_dump` to Cloudflare R2 by GitHub Actions + weekly automated restore test | Astra + Claude | Yes |
| Logs / monitoring | Pino, Sentry Free, Better Stack or UptimeRobot on `/health` and `/health/worker` | All | Yes |
| Deploy | Git push → Render auto-deploy (migrations run as pre-deploy) and CF Pages auto-build; GitHub Actions CI | All | Yes |
| Local dev | pnpm + a Render or Neon dev database; optional `docker compose` (Postgres + Mailpit) for the AI | Panel | Yes |
| Payments | Paddle behind a `billing` adapter; signed, idempotent webhooks; separate billing ledger | Gemini | After beta |

### 3.2 Why this stack (scored against the brief)
- **Maintainability:** one language, one service and one database. Simulation code is isolated from HTTP and UI.
- **Robustness:** ACID transactions, `CHECK >= 0` constraints, an append-only ledger, a fenced serialised executor, PITR, and a tested off-site restore.
- **Customisability:** all numbers live in content revisions, and the blueprint blocks are data too.
- **Cost:** the client is $0; the service and the database are the only fixed costs.
- **AI-buildability:** mainstream libraries with large training corpora, a single repo, and tests as the referee.
- **Human burden:** dashboards only. No SSH, no Docker requirement, and TLS is automatic.

### 3.3 Cheaper fallback (pre-alpha only)
Cloudflare Pages plus a Render Starter service with the Render Basic-256MB database costs about $13 and is already the launch stack. If even that is too much during private development, use a **disposable $0 preview** (CF Pages + Supabase Free Postgres as a plain database, accessed only by the server). This is for demos only: it pauses, has no PITR, and must never hold a real world.

### 3.4 Scale-up path (each step reversible)
1. Bigger database plan when DB CPU stays above 60%, or storage passes 70%.
2. Bigger service instance when API p95 exceeds 300 ms, or event lag exceeds 5 s at peak.
3. Split into `SERVER_ROLE=api` ×N and `worker` ×1 when one process cannot keep both latency targets.
4. Add Redis pub/sub only when measured SSE fan-out across instances fails with NOTIFY and cursor resume.
5. One world per executor (shard by world) when lock-wait p99 on one world exceeds 50 ms.

### 3.5 Top 5 AI models for building it (ranking as of 2026-12-22; re-check every 3 months)
| Model | Company | Strengths | Weaknesses | Role |
|---|---|---|---|---|
| Claude Opus 5.5 | Anthropic | Long agentic coding sessions, careful refactors, plan adherence | Premium cost | Lead architect and main agentic coder |
| GPT-6 Astra | OpenAI | Rigorous invariant and concurrency review, edge-case hunting | Tends to over-engineer | Reviewer for sim, DB and security changes |
| Gemini 4 Neon | Google | Very long context, multimodal (map art, UI screenshots) | Can be loose with specifications | Whole-repo audits, UI/visual review, docs |
| Grok 4.6 | xAI | Fast and cheap, good at bulk generation | Shallower design depth | Bulk tests, seed data, content variants |
| DeepSeek V4.1 | DeepSeek | Open weights, very low cost, self-hostable | Weaker at long agentic tasks | Cheap backup coder, offline/self-hosted fallback |

**Usage rules**
- One plan (this document) and one repo.
- One writer per change, reviewed by a model from a different company.
- CI tests, property tests and golden battles settle disagreements; argument does not.
- Route cheap work (tests, seed data, translations) to Grok or DeepSeek. Keep architecture and simulation changes on Opus with a review by Astra.
- Never paste production secrets or player data into prompts.

---

## 4. Data and simulation design

### 4.1 Core entities
`account` → `empire` (gold treasury, government) → `town` (capital/colony; buildings, workers, warehouse, garrison) → `hex` (owner, lock radius) → `island`/`landmass` (shared saw mill + one luxury mine). Also:
- `fleet`/`army` (units, route, cargo, mission)
- `battle` (rounds, pinned content revision)
- `blueprint` (AST, version, owner)
- `alliance`, `treaty`, `miracle`
- `scheduled_events`, `ledger_entries`, `command_log`, `content_revisions`, `outbox`

**Ownership rule:** a single row owns each resource, and goods exist only in a town warehouse or a fleet's cargo.

### 4.2 Time without ticking
- **Accrual:** stored as `(amount, rate, since)`. The current value is computed when read or written, and the base is updated whenever the rate changes.
- **Deadlines:** a row in `scheduled_events(world_id, due_at, seq, kind, payload, content_rev)` for each real completion: a building, a unit batch, an arrival, a battle round, a miracle window end, or an upkeep band crossing.
- **Executor:** sleeps until the next `due_at`. It is woken by LISTEN/NOTIFY when an earlier event is inserted, plus a reconciliation poll every 30 s.
- **Battles:** resolve in 15-minute rounds as a batch event per battle, never every second.

### 4.3 Single ordered write path per world (panel's final agreement)
Every gameplay mutation (player command, timer event, blueprint action, admin action) runs through the same steps:

1. `BEGIN`, then `SELECT … FROM world_clock WHERE world_id = $1 FOR UPDATE` (bounded lock wait, for example 2 s).
2. Compute the effective time **after** the lock is held, using `clock_timestamp()`, and keep it monotonic against the world watermark.
3. Resolve every `scheduled_events` row with `due_at <= effective_time`, in `(due_at, phase, seq)` order. This includes events generated during the catch-up itself. Catch-up is capped at, for example, 25 events or 150 ms. If the backlog is larger, return `503 world catching up` with `Retry-After` and let the executor drain in batches.
4. Revalidate and apply the command, then write state, ledger, new timers, the idempotency result, a `command_log` row and the `outbox` row **in the same transaction**.
5. `COMMIT` and return the result **synchronously**, so the player gets instant feedback.

**Further rules**
- The background executor holds a DB lease with a **fencing token**, so two instances during a deploy can never both write.
- A gameplay rejection still commits the catch-up work that came before it.
- No external I/O (email, HTTP) runs while the lock is held; it goes through the outbox.
- A command is admitted at the moment it is serialised, which defines fairness.
- If benchmarks later show lock contention, add a durable inbox. It is not built at launch.

### 4.4 Shared mines and hex locks
- **Mine donations** run as ledger transfers under the world lock: debit the donor's warehouse, credit the mine pool, and the level-up happens as a scheduled event.
- **Hex locks:** `UNIQUE(world_id, hex_id)` on `hex_claims`, filled within the radius at settle and upgrade time. A conflict is a clean rejection, never a double claim.

### 4.5 Ships and vision without storing positions
- A route is stored as `(origin, waypoints, depart_at, speed_of_slowest)`. The position at time *t* is computed on demand.
- **Vision** is computed analytically: when a fleet's route enters an observer's vision area, the server creates `vision_interval` rows and scheduled reveal/hide events.
- The server sends **only authorised observations** over SSE. No future rival routes are ever preloaded. Interception, piracy and blockade are scheduled at the computed intersection times.

### 4.6 Blueprints
- **Storage:** a bounded JSON AST (`if / check / event / then`) built from content-defined blocks, validated by Zod and versioned.
- **Editor:** a structured block-list editor that works on mobile. React Flow is not used.
- **Execution:** evaluated on schedule or on events, inside the same §4.3 path as a manual command, with the same validation. Manual play always wins.
- **Limits:**
  - Per-run limits: node count, depth, action count.
  - Per-empire rate limits: runs per hour, actions per day.
  - Reads are limited to the empire's own data plus data it can legitimately see.
- **Audit:** every run writes a readable log row; old rows are trimmed by retention.

### 4.7 Anti-duplication
- `Idempotency-Key` on every command. Reusing a key with a different payload hash is rejected.
- `CHECK (amount >= 0)` on every stock column, and an append-only ledger with a nightly conservation check.
- Each event is applied once: a status transition inside the transaction, protected by the fencing token.
- Battle results are deterministic from `(seed, pinned content revision, inputs)`, so they can be replayed for disputes.

### 4.8 Content and live balance
- **Source:** Git YAML/JSON, Zod-validated in CI.
- **Publishing:** merging to `main` runs a CI job that publishes an **immutable `content_revisions` row** to the database, with no server redeploy.
- **Pinning:**
  - Accepted operations (queues, voyages, battles) keep their quoted revision.
  - Continuous rates switch at the revision's `effective_at`: old rates are integrated up to that point and new rates apply afterwards.
  - Nothing is retroactive.
- **Rollback:** publish the previous revision again.
- An in-admin draft/preview editor comes after launch.

---

## 5. Cost plan

### 5.1 Launch topology
Cloudflare Pages (client) → Render Starter web service (API + executor, one process, always on) → Render PostgreSQL (PITR) → nightly encrypted dump to Cloudflare R2. Errors go to Sentry Free, and uptime checks run on UptimeRobot or Better Stack Free.

**Free-tier policy**
- **Allowed on free tiers:** static hosting, CDN, R2 storage, error tracking, uptime pings, CI minutes, Turnstile, email (Resend free quota).
- **Never on a free tier:** the game server or the world database, because these must never sleep, pause or scale to zero.

### 5.2 Monthly cost bands (planning ranges, not quotes; re-verify before purchase)
| Players | Topology | Est. monthly | Backups / RPO |
|---|---|---|---|
| 0–100 | Render Starter ($7) + Render PG Basic-256MB (~$6–7) + free tiers | **$14–20** | PITR (3 days) ≈ minutes; R2 nightly ≈ 24 h if the provider is lost |
| 100–1,000 | Starter/Standard service + PG Basic-1GB (~$19) | **$20–45** | Same, plus a weekly restore test |
| 1,000–5,000 | Standard service(s), optional api/worker split, larger PG, Pro workspace for 7-day PITR | **$65–150** | PITR 7 days, R2 nightly, monthly PITR drill |

### 5.3 First paid upgrades, in order
1. DB plan step-up: DB CPU above 60% sustained, or storage above 70%.
2. Service instance step-up: API p95 above 300 ms, or event lag above 5 s.
3. Render Pro workspace (7-day PITR): at real payments or more than 1,000 players.
4. Role split, api ×N + worker ×1: when one process misses both targets.
5. Redis: only on measured fan-out failure.

### 5.4 Free-tier traps
- Supabase Free pauses after inactivity.
- Neon and other scale-to-zero databases have cold starts and compute-hour quotas.
- Render free web services sleep, and its free Postgres expires.
- Firebase scheduled functions need billing, and charges are per read and write.
- GitHub Actions cron jitter means it must not be used as a game timer.
- Keep-awake pings break providers' terms and are not a fix.

---

## 6. Maintainability and customisation

### 6.1 Module boundaries
`packages/sim` (rules, no I/O) · `packages/content` (schemas + data) · `packages/shared` (Zod DTOs) · `apps/server/{api,executor,auth,admin,billing,outbox}` · `apps/web/{ui,map,three}`. The server modules call `sim` only through `executeCommand` and `resolveEvent`.

### 6.2 Designer workflow
Edit the YAML, open a PR, and CI checks it: schema validation, simulation of a sample economy for 30 days, and golden battles. After merge, the revision is published. Map generation is a seeded generator in `content`, previewed in the admin page.

### 6.3 Testing
- **Unit:** Vitest with a virtual clock.
- **Properties:** fast-check for conservation (no goods created or lost), non-negativity, and idempotency.
- **Golden battles:** snapshot outcomes per content revision.
- **DB:** real Postgres tests for concurrency (parallel donations, hex claims), restarts during catch-up, and a two-executor fencing test.
- **Blueprints:** fuzzed ASTs to check limits and that no hidden data leaks.
- **E2E:** Playwright for mobile and desktop.
- **Load:** k6 before beta, measuring lock-wait p95/p99.

### 6.4 Backup, restore and world rollback
- PITR is used for incidents.
- Restoring from R2 is used if the provider is lost; the restore is tested weekly by CI.
- **World rollback** means restoring a whole world to a timestamp. It requires an admin decision and a player notice, and it **never** rolls back the separate billing ledger.

### 6.5 Admin tools before launch
- Player lookup, ban and mute.
- Ledger and command-log viewer.
- Event-lag dashboard.
- Content revision list with republish.
- Blueprint disable switch.
- Manual compensation, which writes ledger entries with a reason.
- MFA is required for all admin accounts.

---

## 7. Frontend visuals and 3D

| Option | Verdict |
|---|---|
| Canvas 2D (Gemini) | Too weak for water shaders, particles and fog masks |
| PixiJS v8 | **Chosen.** Lightweight, batched 2D/2.5D, custom filters/shaders, WebGPU-ready |
| Three.js (lazy) | **Chosen as optional** for battle dioramas, island vistas and ship previews |
| Babylon, Phaser, deck.gl, Unity/Godot web | Heavier, or unnecessary for this game |

### 7.1 Effects
Animated water shader, ship wakes, Bezier sea routes with loading animations, weather particles, day/night tint, fog-of-war mask, a battle-round replay animation, and building construction scaffolds. Three.js mounts on request in a separate canvas, and its GPU resources are released when it closes.

### 7.2 Quality tiers (auto-detected from `deviceMemory`, GPU tier and `prefers-reduced-motion`; the user can override)
| Tier | Features |
|---|---|
| Low | Static water, 30 fps cap, DPR ≤ 1.5, minimal particles |
| Medium | Water shader, wakes, light weather |
| High | Full effects plus on-demand 3D scenes |

### 7.3 Performance rules
- Viewport culling and texture atlases.
- Pause rendering in hidden tabs.
- DOM overview fallback if WebGL fails.
- Initial JavaScript under 250 KB gzip, with Three.js never in the initial bundle.
- Measure on real mid-range phones.

---

## 8. Human setup and build sequence

### 8.1 Human checklist
**A. Before the AI can run the project locally**
1. Create a GitHub account and an empty repo, and invite the AI agent.
2. Create a Render account and a dev Postgres database (or use the Neon free tier for dev only), then copy the URL into `.env`. The AI prepares `.env.example`.

**B. Before a public URL exists**
1. Create the Render web service from the repo and the production Postgres database. Add a payment method and a budget alert. The AI prepares `render.yaml`.
2. Create a Cloudflare account and a Pages project linked to the repo, plus an R2 bucket and API token.
3. Add the R2 and DB secrets to GitHub Actions secrets for backups.
4. Buy the domain, point DNS at Cloudflare, then add custom domains in Pages and Render. TLS is automatic.
5. Set up Resend: verify the domain (DNS records) and add the API key.
6. Set up Sentry (DSN) and UptimeRobot or Better Stack monitors.
7. Get a Turnstile site key.

**C. Before real players and money**
1. Publish privacy policy, terms and cookie notice pages (the AI drafts them; a human approves). Complete the 13+ age gate and parental-consent wording, and GDPR contact details.
2. Create Discord/Google OAuth apps (optional).
3. Set up a Paddle account with business verification and tax details, and add webhook secrets.
4. Upgrade to the Render Pro workspace for 7-day PITR. Run the first restore drill with the AI.

**D. Optional later**
- A Redis provider and extra instances (only on triggers), and Pro plans for monitoring tools.

**The AI generates:** repo layout, schema and migrations, auth wiring, simulation, executor, client, map/visual layer, admin pages, tests, seed world, `.env.example`, `render.yaml`, CI and backup workflows, legal drafts, and runbooks.

### 8.2 Build sequence
| Step | AI builds | Human does | Done when |
|---|---|---|---|
| 1. Skeleton | Monorepo, CI, Fastify `/health`, React shell, Drizzle schema v0 | Checklist A | CI is green and the app runs locally |
| 2. Core sim | Accrual, buildings, queues, `scheduled_events`, fenced executor, §4.3 write path | — | Virtual-clock, property and restart tests pass |
| 3. World + map | Hex generator, islands, mines, hex claims, PixiJS map (low/medium tiers) | Review art direction | A 30-day sim runs with no conservation violations |
| 4. Logistics + combat | Fleets, routes, vision intervals, battles, golden tests | — | Fencing and vision-leak tests pass |
| 5. Auth + deploy | Better Auth, SSE, admin, backups, `render.yaml` | Checklist B | The public URL works and the weekly restore test passes |
| 6. Closed beta | Blueprints, alliances, espionage, high-tier visuals, k6 | Invite testers | Lag p95 < 5 s and lock-wait p99 < 50 ms under k6 |
| 7. Public launch | Legal pages, Paddle adapter, optional Three.js scenes | Checklist C | PITR drill passes and budget alerts are live |
| 8. Post-1,000 | Role split, shard by world, Redis only if measured | Approve plan upgrades | §3.4 triggers are met and handled |

---

## 9. Risks and rejected options

### 9.1 Main risks
| Risk | Mitigation |
|---|---|
| World lock contention at 1k–5k | Short transactions, no I/O under lock, catch-up cap, shard by world, inbox only if measured |
| Two writers during deploys | Lease + fencing token, tested in CI |
| Information leak (vision, blueprints, preloading) | Server-filtered observations, blueprint read scopes, leak tests |
| Content change breaking in-flight ops | Revision pinning, never retroactive |
| Provider outage or price change | Standard Postgres, nightly R2 dump, tested restore, no proprietary APIs in the sim |
| Mobile GPU performance | Quality tiers, DOM fallback, device testing |
| Direct client access to the database | **Forbidden.** Clients use the API only, with no RLS-as-security model |
| Managed free tiers sleeping or pausing | Never used for the server or database |

### 9.2 Rejected options
- Microservices, Kubernetes, Kafka, or a message bus.
- Redis, BullMQ or graphile-worker at launch.
- WebSockets, Socket.IO or managed realtime.
- Firestore or another document store as the primary database: weak for multi-row invariants and expensive per read.
- SQLite in production: single-writer file, awkward PITR on PaaS.
- Supabase Edge Functions as the backend, or client writes protected by RLS.
- A self-managed VPS: it needs Linux administration.
- Separate API and worker services at launch.
- An async command inbox at launch.
- OpenAPI codegen; React Flow.
- Canvas 2D, Babylon, Phaser, deck.gl, or Unity/Godot web.
- PostGIS or read replicas.
- Runtime LLMs in gameplay.
- Paid observability suites; keep-awake pings.

---

## 10. Improvements over the four source plans

| Dimension | Claude | Gemini | Grok | Astra | **Synthesis** | What improved |
|---|---|---|---|---|---|---|
| Launch cost | $5–10 | $6–20 | $25–40 | $35–100 | **$14–20** | Within $10 of the cheapest while adding PITR; less than half of Astra's cost |
| Paid services at launch | 1 (Railway) | 1–2 | 1 (Supabase) | 3 | **2** (service + DB) | Astra's separate worker is folded into one process |
| Data protection / RPO | Dump only, ~24 h | Dump only, ~24 h | No off-site backup | PITR + dump | **PITR + R2 dump + weekly restore test** | Astra's robustness at near-Claude cost |
| Event ordering | Unfenced `SKIP LOCKED`, API-side catch-up | Unfenced polling | 1-minute cron | Fenced executor + inbox | **Fenced executor + synchronous serialised commands** | Correct time order without an inbox |
| Command UX | Synchronous | Synchronous | Synchronous via Edge Functions | Async accepted → completed | **Synchronous** | Instant feedback kept |
| Technology count | Medium | Medium (+Docker) | Medium (Supabase bundle) | High (OpenAPI, React Flow, 3 services) | **Lowest** | No Redis, Docker, OpenAPI, React Flow or extra services |
| Visual quality | PixiJS | Canvas 2D | PixiJS | Deferred | **PixiJS + lazy Three.js + tiers** | Adds 3D option and mobile-safe tiers |
| Info-leak safety | Ship preloading leak | OK | Partially specified | Strong | **Authorised observations only** | Claude's leak fixed |
| Live balance | Git only (redeploy) | Overrides (retroactive risk) | Partial | Immutable packs (heavy UI) | **Git → CI → immutable revision, no redeploy** | Live tuning without admin-editor build cost |
| Lock-in / options | Railway | Railway | High (Supabase) | Render | **Low** (standard PG + Node; swap host via dump) | Portable; any PaaS with Postgres works |
| Backend ease of change | Good | Good | Mixed SQL/Edge logic | Good but more code | **One `executeCommand` path for all writes** | One place to change rules |
| Owner setup | Dashboard | Docker friction | Dashboard | Dashboard (3 services) | **Dashboard only, Docker optional** | Least clicks for a robust stack |
| Spec completeness | High | High | Gaps (AI models, payments, tests) | High | **High + panel-resolved disputes** | Combines the strongest sections |

---

## 11. Decision summary

- **Launch stack:**
  - React 19 + Vite + PixiJS v8 on Cloudflare Pages.
  - A single Node 24 / Fastify service on Render Starter.
  - Render PostgreSQL 17 with PITR, accessed through Drizzle.
  - Better Auth, Resend, Sentry Free, and nightly R2 dumps.
  - About $14–20 per month.
- **Post-1,000 stack:**
  - The same code on bigger plans with the Render Pro workspace (7-day PITR).
  - Optional api ×N + worker ×1 split and shard by world.
  - Redis only if measured.
  - About $65–150 per month.
- **The three decisions that matter most:**
  1. Event-driven time with lazy accrual, no tick.
  2. One fenced, serialised write path per world in PostgreSQL.
  3. Content as immutable, pinned revisions.
- **AI models:**
  - Claude Opus 5.5 (lead coder)
  - GPT-6 Astra (reviewer)
  - Gemini 4 Neon (long-context and visual)
  - Grok 4.6 (bulk tests and content)
  - DeepSeek V4.1 (cheap, open-weights backup)
  - Re-check this ranking every 3 months.
- **Owner setup:** §8.1 A–C; all of it is dashboard work.
- **Open questions:**
  1. How many players are planned per world, and how many worlds at launch?
  2. What are the exact same-time precedence rules (for example: arrival before battle round before production)?
  3. What are the blueprint limits per empire tier, and can paying players get more automation?
  4. How should monetisation work (cosmetics vs convenience)? This affects the fairness rules.
  5. What is the art direction (stylised 2.5D vs painterly) and the asset budget for 3D scenes?
  6. What chat moderation is needed for players aged 13+?
