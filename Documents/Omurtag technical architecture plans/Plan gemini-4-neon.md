# Omurtag — Technical Architecture Plan (`Plan gemini-4-neon`)

> **Scope:** Production-ready engineering and operations architecture for **Omurtag**, a persistent, asynchronous browser MMO city-strategy game. Designed to be built almost entirely by AI, operated near-zero cost below 1,000 players, maintained by 1–3 people, and set up by a non-ops owner via web dashboards only.
>
> **Source-of-Truth Note:** Per the brief, the Omurtag design wiki (`Omurtag wiki/data/documents/*.json`) takes precedence wherever it adds detail or conflicts with the summary prompt. Accordingly, this plan explicitly accounts for wiki-defined systems that significantly affect architecture: **Endless Space 2–style ship hull component fitting**, **15-minute interactive open-sea engagements** (pre-round tactic categories, escape rolls, bait-splitting, adjacent-tile pursuit), **distance-scaled 5x–15x march/sail upkeep**, **hex-distance infrastructure and delayed town-change timers (rushable with gold)**, **expanding multi-ring hex territory locks on city upgrade**, **persisted court agents with age overlays, random duty death, autonomous court intrigue, and punishment-reputation deterrence**, and **unified rule blueprints with typed parameter catalogues, mandatory audit logs, and parity between free and paid accounts**.

---

## 1. Requirements and Load Model

### 1.1 Player Funnel & Concurrency Assumptions

Browser strategy MMOs (Travian, OGame, Grepolis, Ikariam) have very high **registered-to-concurrent ratios** and bursty, timer-aligned sessions (checking morning/lunch/evening, or logging in 5 minutes before a raid/open-sea round resolves).

| Metric | Launch World (<1,000 Players) | Mature / Post-1,000 World (1,000–5,000 Players) | Notes / Behaviour Pattern |
| :--- | :--- | :--- | :--- |
| **Registered Accounts** | 100 – 1,000 | 1,000 – 5,000 (per world) | 30–50% churn in week 1; inactive towns still occupy hexes until abandoned/pruned. |
| **Monthly Active (MAU)** | 60 – 500 | 600 – 3,000 | ~50–60% of registered accounts active in a rolling 30-day window. |
| **Daily Active (DAU)** | 30 – 250 | 300 – 1,500 | 2–5 short sessions/day (5–15 min each), plus background blueprint runs while offline. |
| **Concurrent Online (Avg / Peak)** | 5 – 25 avg / **60 peak** | 40 – 180 avg / **400 peak** | Peaks occur during alliance ops, evening local prime time, or major siege/blockade windows. |
| **Active Towns / Colonies** | 150 – 2,000 | 2,000 – 15,000 | Avg ~2–3 towns/active empire mid-game; up to 8–12 late-game. |
| **In-Flight Convoys & Armies** | 20 – 200 simultaneous | 200 – 1,500 simultaneous | Most journeys last 15 min – 6 hours. |
| **Active Rule Blueprints** | 100 – 1,500 enabled | 1,500 – 15,000 enabled | Mix of event-driven triggers and scheduled checks (e.g., every 5–15 min). |

**Request Rate Estimate (Peak):**
- **<1,000 players (60 peak CCU):** ~5–15 player HTTP writes/sec peak, ~20–40 reads/sec, ~1–5 timer/event resolutions/sec, ~5–20 blueprint evaluations/sec. Easily handled by **1 single-core Node.js process + 1 small Postgres instance**.
- **5,000 players (400 peak CCU):** ~40–100 HTTP writes/sec peak, ~150–300 reads/sec, ~10–30 timer/event resolutions/sec, ~50–150 blueprint evaluations/sec. Still modest for a single well-indexed PostgreSQL database, provided map reads and ship movement are **not** polling-heavy.

### 1.2 What Actually Costs Money

In an async strategy MMO, raw compute for player clicks is cheap. Cost comes from five specific multipliers:

1. **Database Write Amplification (Biggest Risk):** Naive "tick every town every 1–60 seconds" designs turn 2,000 towns into 2.8M–172M writes/day. That blows through serverless DB quotas (Firestore, DynamoDB, Neon CU-hours) and bloats WAL/backups. **Fix:** Lazy continuous materialization + discrete event-driven timers.
2. **Blueprint Audit Logs & Event Feeds:** The wiki mandates that blueprints never fail silently—every run, failed check, or missing resource writes a readable log line. At 1,500 blueprints running every 10 minutes, that is **216,000 log rows/day** (~6.5M/month). Left unpruned, logs will dwarf game state and consume DB storage/IOPS. **Fix:** Strict per-player ring-buffer retention (e.g., keep last 200–500 entries per player or 7–14 days, prune nightly) and deduplicate unchanged "condition false" ticks.
3. **Always-On Background Execution:** Free PaaS tiers sleep after inactivity, and serverless DBs charge per active compute hour. Because Omurtag's world runs 24/7 while players sleep, a timer worker polling every 5 seconds prevents scale-to-zero databases from ever sleeping.
4. **Map & Vision Queries:** Recomputing pairwise ship-to-fleet visibility on every client poll is $O(N^2)$ and expensive. **Fix:** Precompute route-segment intersection events when voyages launch/change, and interpolate ship positions client-side.
5. **Backups, Storage & Bandwidth:** Static client assets (JS/CSS/map sprites) must sit on a zero-egress CDN (Cloudflare Pages). Chat history and combat reports grow linearly; compress/archive old reports and store off-site Postgres backups in zero-egress object storage (Cloudflare R2).

### 1.3 Hardest Technical Problems

1. **Authoritative Persistent Timers Without Constant Ticking:** Buildings, training, research bank accrual, distance-delayed town changes, wine consumption, population growth, 5x–15x distance-varying march upkeep, 15-minute combat/open-sea rounds, miracles, and cooldowns must stay exact across server restarts with zero double-execution.
2. **Shared Island Concurrency & Hex Territory Locks:** Multiple players simultaneously donating to a shared saw mill/luxury pit/miracle, or racing to settle/upgrade cities whose expanding multi-ring hex locks overlap, require atomic serializability to prevent overlapping claims or lost donations.
3. **Fog of War & Fleet Vision Without Leaking Hidden Data:** Players see their own convoys globally, enemy ships *only* inside friendly fleet vision radii, and enemy town internals *only* via paid espionage reports or active occupation. The server must filter all payloads and SSE streams strictly by visibility—never send full map state to the client.
4. **Safe, Expressive, Anti-Cheat-Compliant Rule Blueprints:** Blueprints read almost every major stat, support `When/If/Check/And/Or/Then/Else/Wait/Stop`, unify town/court/open-sea tactics, obey distance change-delay timers, respect manual overrides, log every failure, and must never cause infinite loops, CPU starvation, or race-condition exploits.
5. **Economy & Unit Conservation (Zero Duplication):** Transfers across warehouses, cargo loading at docks, pillage loading (15 units/min/ship), open-sea piracy, bait-splitting during escape, allied reinforcements, and empire-wide shared gold must conserve resources/units under retries, concurrent attacks, and server crashes.
6. **Expensive-to-Simulate Design Rules (and Cheaper Equivalents):**
   - *Distance-varying 5x–15x march upkeep:* Continuously integrating distance to the *nearest friendly city* every second is expensive. **Cheaper exact-feeling equivalent:** Compute piecewise-constant upkeep segments when a voyage launches, changes route (e.g., escape to adjacent sea tile), or when a friendly colony is founded/lost—evaluating exact distance at route waypoints (every ~15 min or tile boundary) and billing continuously via timestamp math.
   - *Continuous fleet vision over moving ships:* Checking all pairs every second doesn't scale. **Cheaper exact equivalent:** Every ship travels a known piecewise-linear route $P(t) = A + v \cdot (t - t_0)$. Two moving circles intersect on a closed-form quadratic interval $[t_{\text{enter}}, t_{\text{exit}}]$. Compute vision entry/exit timestamps analytically when a route is created or altered, insert scheduled `VISION_ENTER`/`VISION_EXIT` events into the timer queue, and fire blueprints/SSE pushes *only* at those exact moments.
   - *Autonomous court intrigue & random agent death:* Rolling RNG every minute per agent wastes CPU. **Cheaper equivalent:** Roll deterministic Poisson/exponential "next event time" when an agent enters a post or changes risk tier (or evaluate once per 6-hour/daily court cycle per empire).

---

## 2. Architecture Options

### 2.1 Application Topology: Monolith vs. Modular Monolith vs. Microservices

| Option | Pros for Omurtag | Cons for Omurtag | AI-Buildability & Human Setup |
| :--- | :--- | :--- | :--- |
| **Unstructured Monolith** | Fastest initial prototype; single deploy. | Economy, combat, map, and blueprints tangle quickly; designers cannot safely change rules without breaking UI/API. | Easy to start, decays fast as AI edits cross-cutting files. |
| **Modular Monolith** *(Single deployable repo with strict internal domain packages: `sim`, `economy`, `combat`, `map`, `blueprints`, `api`)* | Single DB transaction spans towns, fleets, mines, and gold; zero distributed-transaction bugs; zero network hops between sim and API; clean seams to split API and worker later. | Requires discipline to keep `packages/sim` pure and free of HTTP/DB imports. | **Best for AI & 1–3 devs.** Single TypeScript monorepo gives AI full type-checked context across client, API, and sim. Zero extra infra for human. |
| **Microservices** *(Separate services for Economy, Combat, Map, Blueprints, Auth)* | Independent scaling per subsystem. | Massive operational tax; cross-service transfers (gold + warehouse + fleet) need sagas/2PC; message bus ops; terrible fit for <5,000 players. | Poor for AI maintenance; high human setup (broker, service discovery, tracing). |

- **Best under 1,000 players:** **Modular Monolith** (single process serving API + SSE + timer worker).
- **Best after 1,000 players:** **Split Modular Monolith** (same codebase deployed as 2 processes: stateless `api` replicas + dedicated `worker` process, plus horizontal **multi-world sharding** if total players exceed one world's map capacity).
- **Best for dashboard-only owner:** **Modular Monolith**.

### 2.2 Simulation Model: Periodic Ticks vs. Event/Timer-Driven vs. Hybrid

| Option | Pros for Omurtag | Cons for Omurtag | AI-Buildability & Human Setup |
| :--- | :--- | :--- | :--- |
| **Pure Periodic Tick** *(e.g., 1s or 10s world loop)* | Simple mental model; easy to reason about continuous rates. | Massive wasted DB writes when towns are idle; poor fit for 15-min battle rounds and exact arrival timestamps; blows up free/cheap DB quotas. | Easy to write, hard to keep cheap and crash-safe. |
| **Pure Event/Timer-Driven** *(Only mutate on discrete scheduled jobs + lazy catch-up)* | Minimal DB writes; exact arrival/completion timestamps; trivially survives restarts; scales to thousands of offline towns at near-zero cost. | Purely lazy evaluation makes global queries (e.g., "when will my warehouse fill so a blueprint triggers?") require predicting threshold-crossing timestamps. | High AI-buildability once lazy-catchup helper is established. |
| **Hybrid (Lazy Continuous State + Discrete Event Queue + Slow Heartbeat)** | Lazy math for continuous flows (resources, gold, population, research, wine); exact Postgres-backed discrete timers for arrivals, builds, 15-min battle rounds, vision crossings, and change-delay timers; slow 5–15 min scheduled sweep for time-based blueprints and court cycles. | Slightly more initial design work to keep lazy math and event triggers consistent (must materialize town before any read/write). | **Best overall.** Pure TypeScript deterministic functions make AI-generated unit tests fast and reliable. |

- **Best under 1,000 players:** **Hybrid** (Lazy catch-up + Postgres `scheduled_events` queue polled every 2–5s + 5–15 min blueprint sweep).
- **Best after 1,000 players:** **Hybrid** (same simulation code, upgrading the job runner to Redis/BullMQ or Postgres `LISTEN/NOTIFY` + dedicated worker).
- **Best for dashboard-only owner:** **Hybrid** (zero separate simulation engine cluster required).

### 2.3 Database: Relational vs. Document vs. Hybrid

| Option | Pros for Omurtag | Cons for Omurtag | AI-Buildability & Human Setup |
| :--- | :--- | :--- | :--- |
| **PostgreSQL** *(Managed: Railway, Supabase, Neon)* | Gold-standard ACID transactions, `SELECT ... FOR UPDATE` row locks (critical for shared mines, hex claims, warehouse transfers), JSONB for flexible blueprint ASTs & fitted ship components, PostGIS or simple indexed `(q, r)` hex tables, boring and portable. | Free tiers have caveats (Supabase pauses after 7d idle; Neon caps CU-hours if polled 24/7). | **Best for AI** (Drizzle/SQL well-known); 1-click dashboard setup. |
| **SQLite / Turso (libSQL)** | Ultra-cheap, tiny footprint, great local dev. | Single-writer lock limits concurrent writes; no row-level `FOR UPDATE` locking; Turso HTTP replication complicates strict read-after-write consistency across multiple processes. | Good for AI, painful to migrate off once multi-process scaling starts. |
| **Firestore / MongoDB (Document Store)** | Real-time client listeners out of the box; generous free tier for tiny prototypes. | Weak/expensive multi-document transactions (Firestore caps transaction size & contention); per-read/per-write billing punishes shared-island and blueprint log patterns; **letting clients read/write DB directly via security rules is dangerous for fog-of-war, blueprints, and anti-cheat**; awkward relational queries (alliances, blockades, hex rings). | Moderate; complex security rules are notorious for subtle AI-generated permission leaks. |
| **Hybrid (Postgres + Redis)** | Postgres holds canonical truth; Redis handles ephemeral rate limits, SSE pub/sub, hot blueprint caches, and BullMQ queues. | Extra service to pay for and configure; unnecessary below 1,000 players. | Easy when added as a clean Phase 2 upgrade. |

- **Best under 1,000 players:** **PostgreSQL** alone (single source of truth; JSONB covers semi-structured blueprint trees and combat logs).
- **Best after 1,000 players:** **Hybrid (PostgreSQL + Redis)** for queues, SSE pub/sub, and rate limiting.
- **Best for dashboard-only owner:** **Managed PostgreSQL** (Railway Postgres or Supabase Postgres).

### 2.4 Hosting & Operations: Self-Hosted VPS vs. Managed PaaS vs. BaaS vs. Serverless

| Option | Pros for Omurtag | Cons for Omurtag | AI-Buildability & Human Setup |
| :--- | :--- | :--- | :--- |
| **Self-Hosted VPS** *(Hetzner €4.50/mo + Docker/Postgres/Caddy)* | Cheapest raw compute per dollar ($5/mo runs 5,000 players easily); zero vendor lock-in. | **Violates owner constraint:** requires Linux SSH, OS patching, Postgres backup cron, TLS/firewall hardening, Docker troubleshooting. | High human ops burden. *(Only consider if owner later hires a dev or uses Coolify—still not recommended for launch.)* |
| **Cheap Managed PaaS** *(Railway, Render, Fly.io)* | GitHub push-to-deploy; always-on Node.js container + managed Postgres in one dashboard; automatic TLS; zero SSH; easy vertical scale. | Costs ~$5–$10/mo from day one (Render Free sleeps, which breaks timers; Railway Hobby is $5/mo minimum). | **Best balance.** AI generates `Dockerfile`/config; owner clicks "Connect GitHub Repo" and pastes env vars. |
| **Managed BaaS** *(Supabase / Firebase)* | $0 launch tier; built-in Auth, Dashboard table viewer, Postgres (`pg_cron`). | Supabase Free pauses after 7 days idle & lacks PITR; Edge Functions have short execution timeouts and cold starts, making a persistent Node.js sim awkward unless paired with a PaaS host. Firebase locks you into Firestore. | Very easy dashboard setup, but pure BaaS strains under complex server-side simulation & blueprints. |
| **Pure Serverless** *(Cloudflare Workers + Durable Objects / Vercel Functions)* | Near-$0 at low traffic; global edge scale. | Vercel Functions have no long-lived SSE/background loops and suffer DB connection exhaustion; Cloudflare Durable Objects ($5/mo paid tier) force distributed actor choreography for cross-island trade/gold transfers. | Harder for AI to keep transactional integrity across distributed actors. |

- **Best under 1,000 players:** **Managed PaaS (Railway Hobby, ~$5/mo)** for the Node.js server + Postgres, paired with **Cloudflare Pages ($0)** for the static web client. *(Cheaper $0 closed-alpha fallback: Cloudflare Pages + Supabase Free + Cloudflare Workers Cron.)*
- **Best after 1,000 players:** **Managed PaaS (Railway Pro / Render) + Managed Postgres with PITR (Supabase Pro or Neon Scale) + Managed Redis (Upstash/Railway)**.
- **Best for dashboard-only owner:** **Cloudflare Pages + Railway** (or **Cloudflare Pages + Render + Supabase**).

### 2.5 Client–Server Transport: REST/Polling vs. SSE vs. WebSockets

| Option | Pros for Omurtag | Cons for Omurtag | AI-Buildability & Human Setup |
| :--- | :--- | :--- | :--- |
| **REST + Polling** | Trivial caching, stateless, works everywhere. | Either feels laggy (30s poll) or wastes requests (2s poll) when watching a convoy enter vision or a 15-min battle round finish. | Easiest, slightly clunky UX on live sea map. |
| **REST (Commands) + SSE (Server→Client Push)** | All mutations are normal authenticated HTTP POSTs (idempotency keys, clean error codes, standard rate limiting); SSE runs over plain HTTP/2, auto-reconnects natively, passes through mobile proxies cleanly, pushes live events (ship spotted, battle round resolved, building done, blueprint fired). | One-way push only (fine because Omurtag has no twitch controls—player actions are discrete REST commands). Requires Redis pub/sub only when running >1 API replica. | **Best for Omurtag.** Minimal boilerplate; zero Socket.IO state-sync bugs. |
| **WebSockets** | Full duplex, lowest latency. | Overkill for a game with 15-min battle rounds; stateful connections complicate load balancing, auth token refresh, and reconnect replays on flaky mobile networks. | More failure modes for AI to maintain without real benefit. |

- **Best under 1,000 players:** **REST + SSE** (with client-side route interpolation for smooth ship movement).
- **Best after 1,000 players:** **REST + SSE** (backed by Redis Pub/Sub across stateless API instances).
- **Best for dashboard-only owner:** **REST + SSE** (works out of the box on Railway/Render/Cloudflare).

### 2.6 Web Client: Plain Web UI vs. Hybrid UI + 2D Canvas vs. Full Game Engine

| Option | Pros for Omurtag | Cons for Omurtag | AI-Buildability & Human Setup |
| :--- | :--- | :--- | :--- |
| **Plain Web UI (React + HTML/CSS + SVG)** | Fast mobile responsiveness, accessible text/tables/forms, great for town sliders, reports, diplomacy, and visual blueprint editor. | SVG slows down when rendering hundreds of hexes + animated ships + vision rings on a giant island/continent on mid-range mobile browsers. | Highest AI-buildability. |
| **Hybrid: React UI + HTML5 Canvas 2D (or PixiJS 8) Map** | React handles 85% of the game (town view, court agents, ship fitting, blueprint block editor, battle reports, alliance chat); a dedicated Canvas 2D / PixiJS viewport renders the zoomable/pannable hex landmasses, terrain obstacles, territory lock rings, drawn sea routes, vision radii, and moving ship hulls smoothly at 60fps on desktop and mobile. | Clean state bridge needed between React HUD and Canvas map (easy via Zustand store). | **Best for Omurtag.** AI excels at React/Tailwind + Canvas 2D; zero binary engine toolchain. |
| **Full Game Engine (Unity WebGL / Godot / Phaser-only)** | Rich graphics/animations. | Heavy multi-megabyte downloads, poor mobile browser battery/text-input/accessibility, terrible for complex form/table/blueprint-editor UIs, slow AI iteration. | Poor fit for a browser strategy MMO. |

- **Best under 1,000 players:** **React + TypeScript + Vite + Tailwind CSS + HTML5 Canvas 2D** (upgradeable to PixiJS 8 if sprite count grows).
- **Best after 1,000 players:** **Same** (add Web Worker offscreen map-tile caching & sprite atlases if needed).
- **Best for dashboard-only owner:** **Same** (builds to static files deployed automatically on Cloudflare Pages).

---

## 3. Recommended Stack

Every component below is chosen for **single-language TypeScript coherence (maximum AI-buildability)**, **PostgreSQL ACID safety**, **dashboard-only setup**, and **boring, reversible operations**.

| Layer | Recommended Launch Choice (<1,000 Players) | Optional / Post-1,000 Upgrade | Why It Fits Omurtag |
| :--- | :--- | :--- | :--- |
| **Monorepo & Language** | **TypeScript 5 (strict)**, **pnpm** workspaces (`apps/web`, `apps/server`, `packages/sim`, `packages/shared`, `packages/game-data`) | Same | Sharing exact types, Zod schemas, and pure formulas (travel time, resource accrual, blueprint validation) between server and client eliminates client/server drift and maximizes AI accuracy. |
| **Web Client** | **React 19 + Vite + Tailwind CSS + Zustand + TanStack Query** + **HTML5 Canvas 2D** (for hex/sea map) | **PixiJS 8** for map canvas if visual effects expand | Instant mobile/desktop load (<300 KB gzipped); crisp UI for sliders, agent sheets, ship fitting, and drag/click blueprint builder; smooth 60fps hex & sea-route rendering. |
| **API & Game Server** | **Node.js 22 LTS + Fastify + Zod** (Modular Monolith) | Split into `api` (2+ replicas) + `worker` (1–2 replicas) | Fast, low-memory (~100–200 MB RAM), built-in schema validation, native SSE support, trivial Docker/Nixpacks deploy on Railway. |
| **Simulation & Timer Engine** | **Pure deterministic TS module (`packages/sim`)** + **Postgres `scheduled_events` table** (`FOR UPDATE SKIP LOCKED`, polled every 2s) + **cron sweep** (5–15 min) | **BullMQ on Managed Redis** for high-throughput job queues | Zero external queue infrastructure at launch; 100% crash-safe and transactional (inserting a ship voyage and its arrival timer happen in the *same* DB commit). |
| **Database & Migrations** | **PostgreSQL 16** (managed on **Railway**) + **Drizzle ORM** + versioned SQL migrations (`drizzle-kit`) | Dedicated **Managed Postgres with PITR** (Supabase Pro / Railway Pro / RDS) + Read Replica | Strict ACID guarantees for shared mines, hex territory locks, gold treasury, and cargo transfers; JSONB for blueprint ASTs and combat round snapshots; zero vendor lock-in. |
| **Cache / Queues** | **None (Optional at launch)** — in-process LRU cache for static game-data & Postgres-backed event queue | **Managed Redis** (Railway Redis or Upstash) for BullMQ, SSE pub/sub, rate limits | Eliminates one whole paid service and failure point below 1,000 players. |
| **Authentication** | **Better Auth** (TypeScript library backed by our Postgres DB: email/password + optional Google/Discord OAuth + signed HTTP-only session cookies) + **Resend Free** (transactional email) | Same (scales infinitely in Postgres with $0 per-MAU fees) | Zero external auth vendor lock-in, zero user-sync webhooks, zero per-MAU cliff; AI generates full wiring cleanly. *(Alternative if owner wants zero auth UI work: Clerk Free up to 10k MAU.)* |
| **Static / File Hosting** | **Cloudflare Pages** (client bundle + static sprites/icons) | **Cloudflare R2** (if player portraits/custom assets grow) | Free unlimited bandwidth, global CDN, automatic GitHub preview/prod deploys, free TLS and DNS. |
| **Backups** | **GitHub Actions scheduled `pg_dump`** (daily, gzipped + encrypted) uploaded to **Cloudflare R2 Free** (10 GB free) | **Managed Postgres Continuous PITR** (7–30 day point-in-time recovery) | Zero-cost off-site disaster recovery that survives even total PaaS account loss. |
| **Logs & Monitoring** | **Pino** structured JSON logs → Railway built-in log viewer + **Sentry Free** (error tracking) + **Better Stack / UptimeRobot Free** (`/health` ping + email alert) | **Axiom / Better Stack Paid** + OpenTelemetry metrics | Immediate visibility into crashed timers, slow queries, or API errors with $0 spend and dashboard-only setup. |
| **Deployment** | **GitHub** → **Cloudflare Pages** (auto-deploy `apps/web`) & **Railway** (auto-deploy `apps/server`, runs Drizzle migrations on release) | Add `staging` branch/environment on Railway | Owner never touches SSH, Linux, nginx, or TLS certs. Merging to `main` deploys cleanly. |
| **Local Development** | **Node.js 22 + pnpm + Docker Desktop** *(single `docker compose up` for local Postgres)* — **or** cloud dev DB branch (Neon/Supabase free dev project) if owner does not want Docker locally | Same | AI can run the full stack and test suite locally with one command (`pnpm dev` / `pnpm test`). |
| **Content / Data Pipeline** | Versioned **JSON/YAML balance tables** in `packages/game-data/` (units, ships, components, buildings, research, miracles, governments, map presets, blueprint block catalogue) validated by **Zod** + **Admin Balance Overrides** table (`game_data_versions`) in Postgres | Web-based **Designer Balance Editor** inside Admin Panel (exportable back to Git JSON) | Designers edit JSON numbers directly (or tweak live tuning overrides in Admin UI with audit history) and hot-reload without rewriting simulation code. |

### Cheaper $0/mo Launch Fallback (0–100 Players / Closed Alpha Only)

If the owner requires strictly **$0/month** before spending even $5/month:
- **Client:** Cloudflare Pages ($0).
- **Database + Auth:** Supabase Free ($0, 500 MB Postgres).
- **Serverless API + Cron:** Cloudflare Workers Free ($0) running the Fastify/Hono routes + a 1-minute Cron Trigger that invokes the timer processor against Supabase Postgres (via Supabase Transaction Pooler / Hyperdrive).
- **Trade-offs:** No SSE push (use 15–30s polling); 1-minute minimum timer granularity; Supabase Free pauses if idle 7 days and has no PITR; Cloudflare Workers CPU time limit (10ms on free tier) restricts complex battle/blueprint batch runs. **Upgrade to Railway Hobby ($5/mo) before opening to real players.**

### Recommended AI Models for Developing Omurtag (Top 5, Different Companies)

**Ranking date: December 2026.** Frontier coding rankings shift every 2–4 months. Re-verify these picks before writing code—and quarterly thereafter—against current public leaderboards (**SWE-bench Verified / Multilingual**, **LMArena WebDev**, **Aider Polyglot**, and **Terminal-Bench**). Because the stack above uses standard TypeScript 5, PostgreSQL, Drizzle, Zod, and React, swapping models later requires zero architectural changes.

| Rank | Model (Company) | Primary Role in This Project | Strengths | Weaknesses / Watch-Outs | Cost Tier |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1** | **Claude Opus 5.5** *(Anthropic)* | **Lead Architect & Agentic Coder** — Owns `packages/sim`, `apps/server`, Drizzle migrations, transactional command handlers, and the Rule Blueprint AST executor. | Best sustained multi-file coding coherence; adheres closely to `AGENTS.md`, strict TypeScript types, and module boundaries; careful with PostgreSQL ACID transactions (`FOR UPDATE`, idempotency). | Highest per-token price; can over-engineer abstractions unless explicitly told to make the smallest change that passes tests. | High |
| **2** | **GPT-6 Astra** *(OpenAI)* | **Co-Implementer, Math/Invariant Specialist & Primary Cross-Reviewer** — Reviews #1's PRs; verifies formulas (analytical ship vision, lazy accrual fixed-point math, 15-min combat rounds); writes Vitest property & concurrency tests. | Top-tier formal reasoning, algorithmic precision, and edge-case discovery; excels at turning game-economy rules into deterministic invariant tests. | High cost tier; occasionally drifts from local code style or touches out-of-scope files unless gated by Biome/ESLint and strict PR scoping. | High |
| **3** | **Gemini 4 Neon** *(Google)* | **Full-Context Auditor & Frontend / Multimodal Builder** — Ingests the entire Omurtag design wiki + repo at once to catch spec drift; builds `apps/web` (React 19 HUD, Tailwind, HTML5 Canvas 2D hex/sea map, Blueprint UI) from mockups & bug screenshots. | Largest practical context window (fits wiki + `packages/game-data` + `packages/sim` in one prompt); fast iteration; strong multimodal vision for UI/canvas layout bugs and art integration. | Less predictable than #1 on long autonomous multi-file backend loops without frequent test checkpoints; require exact wiki file citations during spec audits. | Medium |
| **4** | **Grok 4.6** *(xAI)* | **Independent Adversarial & Security Reviewer** — Third-opinion review on high-risk PRs: Better Auth, anti-duplication ledger paths, shared-mine/hex-lock races, Blueprint sandbox limits, and Paddle/Stripe webhooks. | Distinct training lineage from Anthropic/OpenAI/Google (reduces shared blind spots); strong adversarial mindset for spotting player exploits and blueprint abuse loops. | Smaller IDE/agent-tooling ecosystem than #1–#3; best used as a targeted PR/security reviewer rather than the primary day-to-day coder. | Medium |
| **5** | **DeepSeek V4.1** *(DeepSeek)* | **Cheap Bulk Generator & Open-Weights Backup** — Populates `packages/game-data/` JSON balance tables, golden test fixtures, seed worlds, i18n strings, docs, and small bug fixes. | Very low token cost; open weights allow self-hosting or switching inference providers if frontier APIs become costly or unavailable; strong on well-specified, schema-checked tasks. | Weaker on sprawling architectural refactors or subtle Postgres locking bugs; keep it strictly inside Zod-validated, test-gated boundaries, and use self-hosted or zero-retention endpoints if data residency matters. | Low |

*(Notable alternates to track on quarterly re-checks: **Kimi K3.1 Pro** [Moonshot AI] or **GLM-5.3** [Zhipu AI] for slots #4–#5, plus lighter same-company workhorses like **Claude Sonnet 5.5** and **Gemini 3.8 Flash** for routine edits.)*

**How to split work, prevent contradictions, and control AI spend:**
1. **Cross-company write/review rule:** Never let one model family both author and approve critical code. Pair **#1 writes → #2 reviews** (and vice versa), and add **#4** on any PR touching `packages/sim`, SQL migrations, auth, Blueprint execution, or billing.
2. **One source of truth + tests as the referee:** All models read from the exact same repo artifacts—this architecture plan, a short root `AGENTS.md` (conventions, module boundaries, non-negotiable invariants), the Drizzle schema, and Zod `packages/game-data` schemas—never from stale chat threads. Whenever two models disagree, **Vitest deterministic/property tests and strict `tsc` + lint in CI decide**, not model persuasion. Stamp the authoring model and version in every PR description (e.g., `model: claude-opus-5-5`).
3. **Cost routing & budget control:** Reserve frontier models (#1, #2) for architecture, core simulation, and tricky reviews; route routine UI tweaks, fixtures, JSON data tables, and doc updates to **#5** (or Flash/Sonnet tiers). Enable prompt caching on static context (`AGENTS.md`, schema files) and request minimal diffs rather than whole-file rewrites. Expect roughly **$40–$250/month** in AI coding spend during active build (completely separate from the §5 hosting budget), dropping near $0 once in maintenance.
4. **Secret isolation:** Never paste production API keys, database URLs, or Cloudflare/Railway tokens into any model prompt or chat; models only ever touch local/staging `.env.example` and mock credentials.

---

## 4. Data and Simulation Design

### 4.1 Core Entities and Ownership Model

Every mutable entity belongs to a single world (`world_id`) so future multi-world sharding is trivial. All integer resource/gold amounts are stored in **fixed-point integers** (e.g., thousandths or hundredths as `BIGINT`) to eliminate floating-point drift across lazy time accruals.

| Entity | Owner / Scope | Key Stored Fields | Critical Integrity Rules |
| :--- | :--- | :--- | :--- |
| **`accounts`** | Global user | `id`, `email`, `password_hash`, `role`, `age_confirmed`, `created_at` | Separated from in-world `empires` so one account can join future worlds. |
| **`worlds`** | Global | `id`, `name`, `status`, `speed_multiplier`, `config_version`, `created_at` | Pins the balance snapshot version & world speed. |
| **`empires`** | `account_id` + `world_id` | `id`, `name`, `gold_fp`, `research_points_fp`, `government_type`, `anarchy_until`, `court_reputation_score`, `alliance_id`, `last_materialized_at` | **Single shared empire treasury (`gold_fp`) and research bank (`research_points_fp`).** |
| **`landmasses`** (Islands / Archipelagos / Continent) | `world_id` | `id`, `land_type` (`small`/`typical`/`giant`/`archipelago`/`continent`), `coord_x`, `coord_y`, `luxury_type` (`wine`/`marble`/`crystal`/`sulphur`), `sawmill_level`, `sawmill_donated`, `luxury_level`, `luxury_donated`, `miracle_type`, `miracle_faith_level`, `miracle_donated` | **Shared island state:** mine levels and miracle faith belong to the landmass, never to one player. |
| **`hexes`** | `landmass_id` | `id`, `landmass_id`, `q`, `r` (axial coords), `terrain` (`plain`/`cliff`/`marsh`/`reef`/`coast`/`deposit_wood`/`deposit_luxury`/`wonder`), `occupying_town_id`, `locked_by_town_id`, `lock_ring_distance` | Unique index on `(landmass_id, q, r)`. Natural obstacles sit here; city locks reference `locked_by_town_id`. |
| **`towns`** (Capital & Colonies) | `empire_id` | `id`, `is_capital`, `landmass_id`, `hex_id`, `city_tier`, `population_fp`, `happiness_cached`, `wine_serving_rate`, `workers_wood`, `workers_luxury`, `workers_helping_hands`, `scientists`, `priests`, `wood_fp`, `wine_fp`, `marble_fp`, `crystal_fp`, `sulphur_fp`, `infra_level`, `occupied_by_empire_id`, `last_materialized_at` | **Private town state:** local warehouse goods, local citizen pool, local buildings. One capital per empire (`UNIQUE (empire_id) WHERE is_capital`). |
| **`town_buildings`** & **`building_queue`** | `town_id` | `building_type`, `level`; single active queue item `(town_id, building_type, target_level, completes_at)` | Enforces the **single building queue** per town via unique constraint on active queue slot. |
| **`pending_town_changes`** | `town_id` | `id`, `town_id`, `change_type` (`worker_assign`/`policy`/`queue_shift`), `payload_json`, `applies_at`, `rushed_with_gold` | Models the wiki's **distance-delayed town changes**; players or explicitly authorized blueprints can pay gold to resolve immediately. |
| **`ship_blueprints` & `ship_hulls`** | `empire_id` | Hull class (`trader`/`battleship`/warship types), fitted `components_json` (speed, toughness, firepower, crew, loading speed), `current_town_id` or `voyage_id`, `hp`, `status` | Supports Endless Space 2–style **fitted hulls** while allowing stackable identical hulls to stay compact in DB rows. |
| **`armies` & `voyages`** | `empire_id` | `id`, `mission_type` (`transport`/`trade`/`piracy`/`escort`/`pillage`/`occupy`/`blockade`/`free_harbour`/`return`/`retreat`), `origin_town_id`, `target_town_id`, `status` (`loading`/`sailing`/`marching`/`fighting`/`blockading`/`stationed`), `route_waypoints_json`, `departed_at`, `arrives_at`, `slowest_speed`, `cargo_json`, `units_json`, `assigned_agent_id`, `escort_group_id`, `upkeep_rate_band` | Moves as an atomic entity; goods and troops leave origin storage/garrison **immediately** upon order creation (escrow model). |
| **`battles`** & **`battle_rounds`** | `world_id` | `id`, `battle_type` (`land`/`harbour`/`open_sea`), `location_town_id` or `sea_coords`, `state` (`active`/`resolved`), `round_number`, `next_round_at`, `attacker_morale`, `defender_morale`, `tactics_json` (per-round open-sea speed/formation/escape/bait choices), `participants_json`, `round_log_json` | Supports multi-player allied land/harbour fights and 15-minute interactive open-sea chases with bait-splitting and adjacent-tile pursuit. |
| **`agents`** | `empire_id` | `id`, `first_name`, `family_name`, `portrait_seed`, `born_at`, `occupation` (`general`/`admiral`/`arch_priest`/`master_of_spies`/`idle`), `assigned_entity_id`, `stats_json` (Willpower, Intellect, Cunning, Authority, Piety, Tact), `traits_json`, `status` (`alive`/`dead`/`executed`), `next_duty_check_at` | Persisted court characters; age overlays computed deterministically from `(now - born_at)` against `packages/game-data/age_curves.json`. |
| **`espionage_missions` & `spy_reports`** | `empire_id` | `id`, `sender_empire_id`, `target_town_id`, `resolves_at`, `detected`, `snapshot_json` | Paid point-in-time intelligence; defender receives counter-intel alert on detection. |
| **`alliances`, `cultural_treaties`, `active_miracles`** | `world_id` / `empire_id` | Alliance membership/roles; museum-capped cultural treaties (`empire_a`, `empire_b`); active miracle `(empire_id, miracle_type, strength_level, expires_at, cooldown_until)` | Attacking a cultural treaty partner triggers a corruption penalty timer. |
| **`blueprints` & `blueprint_logs`** | `empire_id` | `id`, `name`, `domain` (`town`/`court`/`open_sea`/`fleet`/`empire`), `enabled`, `trigger_type` (`event`/`schedule`), `schedule_interval_min`, `ast_json`, `allow_dangerous_actions`, `rate_limit_state`, `waiting_until` | Unified automation engine; `blueprint_logs` stores bounded readable outcomes per run. |
| **`scheduled_events`** | `world_id` | `id`, `event_type`, `entity_id`, `run_at`, `idempotency_key`, `status`, `payload_json`, `attempts` | Canonical persistent timer table driving the entire asynchronous world. |

### 4.2 Advancing Time Without Ticking Every Town Every Second

Omurtag combines **lazy continuous materialization** with a **discrete persistent event queue**:

1. **Lazy Continuous Materialization (`materializeEmpire(tx, empireId, now)`):**
   - Nothing writes to the database while a town sits quietly.
   - Whenever *any* player read, player write, incoming raid, espionage snapshot, or blueprint evaluation touches an empire or town at time `now`, the server computes $\Delta t = \text{now} - \text{last\_materialized\_at}$ inside a transaction:
     - **Population & Happiness:** Computes exact net happiness (base ~196 − population + tavern + wine servings + museum + cultural treaties + research + government, with positive bonuses discounted by corruption). Integrates population growth (clamped at Town Hall cap) and consumes tavern wine proportionally; if wine hits zero mid-interval at $t_{\text{dry}}$, splits $\Delta t$ into $[t_0, t_{\text{dry}}]$ (with wine bonus) and $[t_{\text{dry}}, \text{now}]$ (without wine bonus) in closed form.
     - **Local Resources:** Adds wood and local luxury from assigned workers + Helping Hands (at 0.25x yield) × `(1 - corruption)` × infrastructure yield factor, clamped to Warehouse capacity.
     - **Research Bank:** Adds scientist points (1 pt/hr base × science tech % × government modifier × `(1 - corruption)`) to `empire.research_points_fp`.
     - **Imperial Gold & Upkeep:** Adds tax from unassigned citizens (+3 gold/hr base), subtracts infrastructure maintenance, stationary military upkeep, and **5x–15x distance-banded march/sail upkeep** (doubled again if occupying an enemy town). If gold goes negative mid-interval, triggers deterministic upkeep shortfall rules (e.g., unit desertion/recall event).
   - **Important:** Read-only UI views can run the pure TypeScript `computeProjectedState(dbState, now)` *in memory* without writing to Postgres, and the client runs the exact same shared formula from `packages/sim` to smoothly tick numbers on screen between API calls! Postgres is only updated when a **mutation** or **discrete event** occurs.

2. **Discrete Event Queue (`scheduled_events`):**
   - Every discrete transition inserts a row into `scheduled_events` with `run_at` inside the **same ACID transaction** that creates the order:
     - `BUILDING_COMPLETE`, `UNIT_TRAIN_COMPLETE`, `TOWN_CHANGE_APPLY` (distance-delayed slider/queue change),
     - `VOYAGE_LOAD_COMPLETE`, `VOYAGE_ARRIVE`, `VOYAGE_UPKEEP_BAND_SHIFT`,
     - `VISION_ENTER`, `VISION_EXIT`,
     - `BATTLE_ROUND_RESOLVE` (15-minute land, harbour, or open-sea round),
     - `MIRACLE_EXPIRE`, `ANARCHY_END`, `ESPIONAGE_RESOLVE`,
     - `AGENT_DUTY_CHECK` (next random death/trait/intrigue check),
     - `BLUEPRINT_WAIT_RESUME`.
   - The server's timer worker runs every **2 seconds**:
     ```sql
     SELECT * FROM scheduled_events
     WHERE status = 'pending' AND run_at <= NOW()
     ORDER BY run_at ASC
     LIMIT 50
     FOR UPDATE SKIP LOCKED;
     ```
   - Each event runs inside its own transaction, marks `status = 'done'` atomically with the game-state update, and schedules any follow-up event (e.g., `BATTLE_ROUND_RESOLVE` schedules round $N+1$ at `run_at + 15 minutes` if the fight continues).
   - **Crash safety:** If the server crashes mid-event, Postgres rolls back the uncommitted transaction; on restart, the event is immediately picked up and processed **at its original scheduled timestamp** (preserving chronological ordering).

### 4.3 Keeping Shared Island Mines, Miracles, and Hex Locks Consistent

- **Shared Saw Mill, Luxury Pit, and Miracle Donations:**
  - Donation handler locks rows in a **strict deterministic lock order** to prevent deadlocks: `town` row (`FOR UPDATE`) → `landmass` row (`FOR UPDATE`).
  - Verifies the player has sufficient resources (and for miracles, enforces that the donated resource is **neither wood nor the island's own luxury**).
  - Deducts from town warehouse, increments `landmass.sawmill_donated` / `luxury_donated` / `miracle_donated`, checks level-up threshold, and if crossed, increments level and emits an island-wide event (visible to neighbours and eligible to wake blueprints).
  - Because `FOR UPDATE` serializes concurrent donations on the same island, two neighbours donating at the exact same millisecond can never overwrite each other's contributions or double-trigger a level-up.
- **Hex Placement & Expanding Multi-Ring Territory Locks:**
  - Founding a town or upgrading a city tier locks the **`landmass` row** (`SELECT id FROM landmasses WHERE id = $1 FOR UPDATE`) before inspecting or updating `hexes`.
  - Why lock at the `landmass` level? Settling and city-tier upgrades happen infrequently (a few times per hour per island at most), so serializing spatial claims per landmass has **zero noticeable contention** while making overlapping hex claims mathematically impossible.
  - **Settlement check:** Computes all hexes within axial distance $R_{\text{found}}$ (e.g., 2–3 rings). Verifies center hex is buildable (not obstacle/deposit) and no hex in the founding radius is already occupied or locked by another town. Atomically marks `occupying_town_id` and `locked_by_town_id`.
  - **City-tier upgrade lock expansion:** When a town upgrades tier and its lock radius grows from $R_k \to R_{k+1}$, the server locks `landmass`, claims newly enclosed free hexes, and applies the game's territorial pressure rules (e.g., contesting/crowding boundary hexes per designer config) atomically. If a city is razed, all `hexes` with `locked_by_town_id = town.id` are released in one atomic `UPDATE`.

### 4.4 Deriving Ship Positions, Vision, and Open-Sea Combat Cheaply

- **Zero Position-Tick Writes:** Ship coordinates are **never** updated in Postgres every second. A voyage stores `(origin_x, origin_y)`, `(target_x, target_y)` (or piecewise waypoints), `loading_ends_at`, `departed_at`, `arrives_at`, and `slowest_speed`.
  - At any time $t \in [\text{departed\_at}, \text{arrives\_at}]$, exact position is:
    $$P(t) = A + \frac{t - t_{\text{dep}}}{t_{\text{arr}} - t_{\text{dep}}} (B - A)$$
  - The browser Canvas interpolates every visible ship smoothly at 60fps from these parameters.
- **Analytical Vision Intersections (Server-Authoritative Fog of War):**
  - Every friendly fleet (moving or stationed/blockading) has a vision radius $R_v$.
  - Whenever a voyage starts sailing, alters course (e.g., escapes to an adjacent sea tile), or is recalled, the server queries **only active voyages/fleets whose bounding boxes overlap** the route's bounding box expanded by $\max(R_v)$ (indexed via simple numeric `min_x, max_x, min_y, max_y` columns on `voyages` — fast B-tree filter, no heavy GIS needed).
  - For each candidate pair of moving segments $P_1(t)$ and $P_2(t)$ on their overlapping time window, solving $\|P_1(t) - P_2(t)\|^2 \le R_v^2$ is a **single quadratic inequality in $t$** (microseconds in TypeScript!).
  - The server writes exact `VISION_ENTER` and `VISION_EXIT` rows into `scheduled_events`.
  - When `VISION_ENTER` fires: the server pushes an SSE `ship_spotted` payload (containing **only** what the spotting player is permitted to see) to the spotting empire, and triggers any `On fleet spotted` blueprints. Enemy ships outside active vision windows are **never** returned by any REST endpoint or SSE channel.
- **Open-Sea Engagements (15-Minute Rounds):**
  - When an attacker commits battleships onto a spotted voyage, both voyages transition to `status = 'fighting'` and bind to a `battles` row (`battle_type = 'open_sea'`) with `next_round_at = now + 15 min`.
  - During the 15-minute window, either player (or their **open-sea tactical preset/blueprint** if no manual override is submitted before deadline) submits round tactics: attacker speed/formation; defender escape attempt + bait percentage slider (`0–100%`).
  - At `next_round_at`, the server evaluates the round deterministically: if defender splits bait, spawns a new child voyage for the escaping subset heading to a chosen adjacent sea tile (re-running analytical vision calculation!), leaves the bait subset engaged, resolves combat damage/morale/capture, and schedules the next 15-min round if unresolved.

### 4.5 Rule Blueprints: Storage, Sandboxing, Rate-Limiting, and Auditing

Blueprints are **never arbitrary JavaScript/Lua code**. They are stored as a **strictly typed, versioned JSON AST** validated by Zod against the designer-maintained Parameter & Action Catalogue (`packages/game-data/blueprints.json`).

- **AST Structure:**
  ```json
  {
    "version": 1,
    "trigger": { "type": "event", "event": "fleet_spotted" },
    "nodes": [
      {
        "op": "if",
        "condition": {
          "op": "and",
          "items": [
            { "op": "check", "param": "spotted_fleet.is_trader", "cmp": "eq", "value": true },
            { "op": "check", "param": "empire.gold", "cmp": "gte", "value": 5000 }
          ]
        },
        "then": [
          { "op": "action", "action": "launch_escort_or_intercept", "args": { "doctrine": "controlled" } }
        ],
        "else": [
          { "op": "stop" }
        ]
      }
    ]
  }
  ```
- **Save-Time Type Checking:** The API rejects invalid comparisons (e.g., comparing `town.wine` to a `ship_class` string), unknown parameters, or AST nesting deeper than the configured limit (e.g., max depth 4, max 20 blocks/blueprint, max 15–30 active blueprints/empire).
- **Sandboxing & Pillar Enforcement:**
  - The blueprint interpreter runs as a pure synchronous AST walker with a hard **step budget** (e.g., max 50 AST node evaluations per run) and **zero eval/network/I/O access**.
  - Every `Then` action invokes the **exact same Command Handler** that manual REST endpoints call (`commands.assignWorkers`, `commands.queueBuilding`, `commands.setSeaTactics`, `commands.executeAgent`). Therefore, a blueprint **cannot** bypass corruption, distance change-delay countdowns (unless explicitly configured with `rush_with_gold: true`), palace caps, vision fog, or any Pillar—and free accounts share the exact same action catalogue as paying accounts.
  - **Manual-Play Priority:** Each blueprint has an optional `manual_cooldown` (e.g., if the player manually edits a town's workers, town-economy blueprints pause on that town for $X$ minutes or until acknowledged, ensuring manual play never fights automation).
  - **Dangerous Actions:** Destructive or irreversible actions (executing a court agent, rushing with gold, launching a raid/piracy, abandoning a colony) require `allow_dangerous_actions = true` explicitly toggled by the player plus a configurable per-hour firing cap.
  - **`Wait` Block Implementation:** `Wait` never sleeps a thread or blocks a worker! It persists the resume cursor (`node_id`) and either schedules a `BLUEPRINT_WAIT_RESUME` event (for time/timer waits) or registers a lightweight condition subscription evaluated on the next matching empire event/sweep.
- **Rate-Limiting & Anti-DoS:**
  - Per-empire execution budget: e.g., max 60 blueprint runs/hour, minimum 5-minute interval for scheduled blueprints, max 1 cascade depth (an action taken by Blueprint A does **not** recursively trigger Blueprint B in the same tick—eliminating infinite loops by construction).
- **Readable Audit Logging (Bounded):**
  - Every blueprint run appends a concise structured log entry (`blueprint_id`, `trigger`, `outcome`: `executed` / `condition_false` / `action_blocked`, `reason_code`, `details_json`, `created_at`).
  - To prevent DB bloat, repeated identical `condition_false` runs on a scheduled blueprint update a `last_checked_at` + `consecutive_count` counter instead of inserting thousands of identical rows; nightly cleanup trims logs beyond the newest 300 entries per empire.

### 4.6 Preventing Duplication of Goods, Units, and Combat Results

1. **Double-Entry Escrow Movement (Never Create/Destroy Without Matching Debit/Credit):**
   - Launching a convoy or raid deducts goods/units from `towns`/`garrison` and writes them onto the new `voyages` row **inside a single Postgres ACID transaction**. Cancelling or returning reverses the move atomically. There is never a moment where goods exist in both the warehouse and the ship—or in neither.
2. **Idempotency Keys on Every Mutating API Request & Event:**
   - Every player `POST` command includes a client-generated `Idempotency-Key` (UUID) stored in an `idempotency_keys` table (24h TTL). Double-clicking "Send Fleet" or mobile network retries return the original response instead of spawning two fleets.
   - Every `scheduled_events` row has a unique `idempotency_key` (e.g., `battle:482:round:3`, `voyage:991:arrive`) and transitions `pending → done` inside the same transaction as the state change, guaranteeing **exactly-once combat resolution and resource delivery**.
3. **Deterministic Lock Ordering:**
   - Multi-entity transactions always acquire `SELECT ... FOR UPDATE` locks in ascending canonical order: `worlds` → `landmasses` → `empires (ORDER BY id ASC)` → `towns (ORDER BY id ASC)` → `voyages (ORDER BY id ASC)` → `battles`. This prevents deadlocks when two empires raid or trade with each other simultaneously.
4. **Database Check Constraints as a Last Line of Defense:**
   - `CHECK (wood_fp >= 0 AND wine_fp >= 0 AND marble_fp >= 0 AND crystal_fp >= 0 AND sulphur_fp >= 0)` on `towns` and cargo columns ensures even a logic bug cannot drive warehouse stocks negative to mint free resources.
5. **Reconcilable Economy Ledger (Audit Trail):**
   - High-value transfers (gold spends/rushes, ship piracy loot, pillage loot, trade settlements, premium currency if added later) append immutable rows to `economy_ledger` so admins can audit or trace any suspected exploit within seconds.

---

## 5. Cost Plan

### 5.1 Near-Zero-Cost Launch Topology (<1,000 Players)

```text
[Desktop & Mobile Browsers]
        │  HTTPS (Static React + Canvas Bundle — $0 unlimited bandwidth)
        ▼
[Cloudflare Pages + Cloudflare DNS/TLS] ($0/mo)
        │  HTTPS REST + SSE (api.omurtag.game)
        ▼
[Railway Hobby Project] ($5/mo base credit covers both services at <1,000 players)
  ├── omurtag-server (Node.js 22 Fastify Modular Monolith: API + SSE + Sim + Timer Worker)
  └── postgres-16    (Managed PostgreSQL 16 over Railway private network — <1ms latency)
        │
        ├── Transactional Email ──► Resend Free (3,000 emails/mo — $0)
        ├── Error Tracking      ──► Sentry Free (5k errors/mo — $0)
        ├── Uptime Alerts       ──► UptimeRobot / Better Stack Free ($0)
        └── Daily Off-Site Dump ──► GitHub Actions Cron ($0) ──► Cloudflare R2 Free (10 GB — $0)
```

- **Strict $0/mo Prototype Fallback (Closed Alpha, <100 players):** Replace Railway with **Supabase Free** + **Cloudflare Workers Free Cron** (see Section 3). Move to Railway Hobby ($5/mo) before inviting strangers or accepting payments.

### 5.2 Free-Tier Policy: What Can vs. Must Not Be Free-Tier

| Allowed on Free Tier at Launch | **Must NOT** Depend on a Fragile/Sleeping Free Tier Once Public |
| :--- | :--- |
| Static client hosting & CDN (**Cloudflare Pages**) | **The Game Server / Timer Loop** (must never spin down after 15 min idle like Render Free) |
| DNS, TLS, basic DDoS (**Cloudflare**) | **The Production Database** (must not auto-pause after 7 days like Supabase Free, and must not exhaust monthly CU-hours under 24/7 polling like Neon Free) |
| Daily off-site backup bucket (**Cloudflare R2** 10 GB free) & dump runner (**GitHub Actions**) | **Production Backups / PITR** once real players spend time or money (daily dumps alone risk losing up to 23h59m of world state; upgrade to continuous PITR when player base/revenue warrants) |
| Transactional auth emails (**Resend Free** — 3,000/mo) | **Email deliverability** if growth spikes past 100/day (upgrade Resend Pro $20/mo) |
| Error monitoring (**Sentry Free**) & uptime pings (**UptimeRobot Free**) | — |

### 5.3 Monthly Cost Bands (Realistic Ranges)

| Player Band (Registered / Active) | Estimated Monthly Total | Breakdown & Infrastructure Shape |
| :--- | :--- | :--- |
| **0 – 100 players** *(Closed Alpha / Dev)* | **$0 – $7 / mo** | **$0** on Cloudflare Pages + Supabase Free + CF Workers Cron (alpha caveats), OR **$5–$7/mo** on Railway Hobby (always-on Node + Postgres) + free Cloudflare/Resend/Sentry/R2. Domain ~$1/mo ($12/yr). |
| **100 – 1,000 players** *(Launch World)* | **$6 – $20 / mo** | Railway Hobby ($5 base + ~$1–$10 metered RAM/CPU/storage for 1 Node instance + 1 Postgres instance up to ~2–5 GB DB), Cloudflare Pages ($0), R2 backups ($0), Resend ($0), Sentry ($0), domain (~$1/mo). |
| **1,000 – 5,000 players** *(Scale-Up World)* | **$45 – $140 / mo** | Railway Pro ($20 seat/base + usage) or Render Standard: 2× stateless API containers + 1× dedicated sim worker ($20–$40), Dedicated Managed Postgres with continuous PITR & automated backups (Supabase Pro $25+ or Neon Scale / Railway HA Postgres $25–$60), Managed Redis ($0–$15 on Upstash/Railway), Resend Pro if email volume >3k/mo ($0–$20), Sentry/logs ($0–$25). |

*(Note: Beyond ~5,000 players in a single world, Omurtag's landmass capacities naturally motivate opening **World 2** rather than endlessly scaling one database—repeating the proven $45–$140/mo pod linearly with revenue.)*

### 5.4 First Paid Upgrades, In Order, With Exact Triggers

1. **Upgrade #1 — Always-On PaaS + Non-Sleeping Postgres (`~$5–$10/mo`, Railway Hobby)**
   - *Trigger:* Moving from private prototype to **closed beta with real testers** (when 15-minute combat rounds and 24/7 timers cannot tolerate cold starts or 7-day pauses).
2. **Upgrade #2 — Managed Postgres with Continuous PITR (`+$20–$30/mo`, e.g., Supabase Pro $25/mo or managed Postgres HA)**
   - *Trigger:* **Public launch with >200 active players OR turning on any real-money monetization.** Losing up to 24 hours of player raids/purchases to a nightly dump gap becomes unacceptable once money or serious player time is involved.
3. **Upgrade #3 — Dedicated Worker Split + Managed Redis (`+$15–$30/mo`)**
   - *Trigger:* **>800–1,000 active players**, OR P95 API latency exceeds **250 ms**, OR timer worker lag (`now - run_at`) consistently exceeds **5 seconds** during evening peaks. Split into `api` + `worker` processes (zero code rewrite—just a different start command!) and enable Redis for SSE pub/sub + BullMQ.
4. **Upgrade #4 — Paid Transactional Email & Log Retention (`+$20–$35/mo`)**
   - *Trigger:* Exceeding 100 signups/password resets per day (Resend free limit) or needing >7 days of searchable structured logs for anti-cheat/support investigations.
5. **Upgrade #5 — Read Replica or World #2 Pod (`+$40–$80/mo`)**
   - *Trigger:* Map approaches designed landmass density (~1,500–3,000 active empires on one world) or Postgres CPU stays >60% sustained during prime time.

### 5.5 Free-Tier Traps to Avoid

- **Trap 1: Neon Free CU-Hour Burn with Always-On Polling.** Neon's free tier scales to zero only if *no queries arrive for 5 minutes*. A timer loop polling Postgres every 2 seconds keeps compute awake 24/7 (~720 hours/month), exhausting free monthly CU-hours in days and shutting down your game mid-month. **Rule:** Never pair a 24/7 polling worker with a CU-hour-metered free DB; use a flat-rate/always-on Postgres instance (Railway Hobby) or event-driven external cron.
- **Trap 2: Supabase Free 7-Day Pause & Missing PITR.** Staging/dev Supabase projects auto-pause after 7 days of inactivity, and production free projects have **zero** Point-in-Time Recovery (only manual/daily dumps). Never rely on Supabase Free for a live paid world.
- **Trap 3: Render Free / Fly.io Auto-Stop Web Services.** Free web services sleep after 15 minutes without inbound HTTP traffic—stopping your in-process timer worker and freezing battles/ship arrivals until someone opens the site.
- **Trap 4: Scheduled Jobs Requiring Billing Cards.** Cloudflare Workers Cron Triggers work on the free tier, but Firebase Cloud Functions / Cloud Scheduler require upgrading to the Blaze (pay-as-you-go) billing plan before cron jobs even deploy.
- **Trap 5: Firestore / DynamoDB Per-Read & Per-Write Runaway Bills.** In a strategy game with shared islands, map panning, and blueprint audit logs, a buggy loop or an aggressive client refresh can trigger millions of document reads/writes overnight on pay-per-operation NoSQL databases. Fixed-capacity PostgreSQL has predictable, hard-capped costs with dashboard spending limits.

---

## 6. Maintainability and Customization

### 6.1 Module Boundaries and Repository Layout

A strict TypeScript monorepo keeps AI changes localized and prevents UI logic from leaking into simulation math:

```text
omurtag/
├── packages/
│   ├── game-data/        # Designer-owned JSON balance tables + Zod schemas (units, ships,
│   │                     # components, buildings, research, miracles, governments, map presets,
│   │                     # agent traits/age curves, blueprint parameter & action catalogue)
│   ├── shared/           # Shared TypeScript DTOs, Zod API request/response schemas, constants
│   └── sim/              # PURE deterministic simulation kernel (zero DB, zero HTTP, zero Date.now()):
│       ├── economy/      # Lazy accrual, happiness, corruption, wine, warehouse safe, upkeep bands
│       ├── world/        # Procedural landmass/hex generator, axial hex math, territory lock rings
│       ├── travel/       # Speed/ETA, loading times, analytical vision intersection solver
│       ├── combat/       # Land formation rounds, harbour battle rounds, open-sea chase/bait rounds
│       ├── society/      # Miracles, espionage odds, agent age overlays, court intrigue & reputation
│       └── blueprints/   # AST validator, typed parameter resolver, sandboxed step-budget interpreter
├── apps/
│   ├── server/           # Fastify Modular Monolith:
│   │   ├── db/           # Drizzle schema, SQL migrations, lock helpers, seed scripts
│   │   ├── auth/         # Better Auth wiring, session middleware, RBAC (player / admin)
│   │   ├── commands/     # Authoritative command handlers (used by BOTH REST API & Blueprints)
│   │   ├── queries/      # Fog-of-war-filtered read models
│   │   ├── worker/       # Scheduled event processor + blueprint scheduler + log pruner
│   │   ├── realtime/     # SSE connection hub (in-memory at launch; Redis pub/sub adapter later)
│   │   └── admin/        # Admin API endpoints & balance override loader
│   └── web/              # React + Vite + Tailwind + Zustand + HTML5 Canvas 2D map viewport
├── .github/workflows/    # CI (typecheck, unit/sim tests, build) + daily encrypted pg_dump to R2
├── docker-compose.yml    # One-command local PostgreSQL 16 for development & integration tests
└── .env.example          # Documented template for every required secret/URL
```

**Hard Architectural Rule:** `packages/sim` accepts explicit `nowMs`, `rngSeed`, and `gameData` arguments and returns pure state deltas. It never calls `Date.now()`, `Math.random()`, or the database. This guarantees deterministic replays, instant unit tests, and clean separation between balance data, rules, and persistence.

### 6.2 How Designers Change Content Without Code Deploys

1. **Data-Driven Tables (`packages/game-data/*.json`):** Building costs/caps, worker ratios, Helping Hands rates, unit line stats, hull slot counts and ship components, research tree prices, miracle durations/strengths, government modifiers, hex lock ring counts per city tier, distance change-delay curves, march upkeep multipliers (5x–15x), agent characteristic weights/age curves, and map generation ratios all live in JSON files validated by Zod schemas.
2. **Two-Tier Customization Workflow:**
   - **No-Code Live Tuning (Zero Redeploy):** An Admin UI screen edits numeric balance overrides stored in a versioned `game_data_overrides` Postgres table (validated against the exact same Zod schema before saving). Clicking **Publish Override** bumps a config version counter and hot-reloads the server's in-memory `gameData` snapshot within seconds, logging who changed what.
   - **Structural Content Changes (New Units, New Blueprint Blocks, New Map Archetypes):** Committed as JSON PRs to `packages/game-data/`. Because blueprint parameter/action catalogues are generated from `packages/game-data/blueprints.json`, adding a new stat or action automatically updates save-time validation, the interpreter registry, and the browser editor's dropdown suggestions.
3. **World-Pinned Rulesets:** Existing worlds can optionally stay pinned to a major ruleset version while newly launched worlds adopt a rebalanced map/tech tree.

### 6.3 Testing Strategy (Timers, Economy, Combat, Automation)

Because `packages/sim` is pure and deterministic, 80% of critical bugs are caught in milliseconds without spinning up browsers:

- **Deterministic Virtual-Clock Sim Tests (Vitest):**
  - *Economy & Lazy Accrual:* Verify conservation of resources and gold across arbitrary time splits (e.g., tavern wine running dry halfway through a 6-hour offline window, corruption discounting happiness bonuses, 5x–15x march upkeep transitions, Helping Hands 0.25x yield + full -3 gold tax).
  - *Combat Engine:* Golden-file tests for land formation firing order (air defence → bombers → artillery → ranged → front → flanks), wall breach & surplus garrison rules, heavy-infantry scatter rule, ~10-round morale collapse without cooks, harbour firing order, and open-sea bait-splitting + escape rolls using seeded RNG.
  - *Vision & Travel:* Property tests confirming analytical `[t_enter, t_exit]` quadratic vision intervals match brute-force 1-second sampled positions within <1 second tolerance.
  - *Rule Blueprints:* Test type-checker rejections, step-budget cutoff, cascade depth cap (no infinite loops), distance change-delay obedience, dangerous-action gating, and audit log generation on every failure path.
- **Database Concurrency & Idempotency Tests (Vitest + Test Postgres):**
  - Fire 10 simultaneous `Promise.all` requests for: (a) donating to the same island mine, (b) settling overlapping hex rings on the same island, (c) double-clicking "Launch Raid" with the same `Idempotency-Key`, and (d) concurrent worker instances claiming the same `scheduled_events` row. Assert zero negative resources, zero overlapping locks, and exactly-once execution.
- **Smoke E2E Tests (Playwright — Minimal, High-Value):**
  - 3–5 core flows run on CI before deploy: register → settle/open capital → assign workers & queue building → launch trade convoy & view on Canvas map → create/run a rule blueprint & verify log line.

### 6.4 Backup, Restore, and "World Rollback" Policy

- **Automated Backups:**
  - *Launch (<1,000 players):* Daily `pg_dump --format=custom` via GitHub Actions, encrypted (`age` or GPG symmetric key stored in GitHub Secrets), uploaded to Cloudflare R2 with 30-day retention + Railway daily volume snapshots.
  - *Post-1,000 / Monetized Launch:* Managed Postgres **Continuous PITR** (WAL archiving allowing recovery to any 1-second timestamp within the last 7–30 days).
- **Restore Drill:** Before public launch (and quarterly thereafter), restore the latest R2 dump into a temporary staging database and verify row counts + sim startup. Untested backups are not backups.
- **World Rollback Policy (Critical for Persistent MMOs):**
  - **Prefer Targeted Compensation Over Full Rollbacks:** Full world rollbacks destroy legitimate player raids and sleep-timed orders, causing rage-quits. Use `economy_ledger` and `battle_rounds` audit logs to fix isolated bugs or reverse exploit gains surgically.
  - **When a Full Rollback Is Unavoidable (severe DB corruption or economy-breaking duplication bug):**
    1. Toggle **Maintenance Mode** (`WORLD_PAUSED=true` env var or Admin button) — immediately freezes API writes and halts the `scheduled_events` worker.
    2. Restore Postgres to the last clean snapshot/PITR timestamp $T_{\text{restore}}$.
    3. Run the **Pause-Compensation Migration** (`shiftWorldClocks(deltaMs)`): shifts all future `run_at`, `arrives_at`, `completes_at`, `next_round_at`, `expires_at`, and `last_materialized_at` timestamps forward by the downtime duration so nobody's army starves or misses a 15-minute battle round while the server was offline.
    4. Post a transparent server banner explaining the restore window, then unpause.

### 6.5 Admin Tools Needed Before Public Launch

Build a lightweight role-gated `/admin` section inside `apps/web` (backed by `/api/admin/*`, visible only to `role = 'admin'`):

1. **World Control Panel:** Toggle Maintenance Mode / Pause Timers, trigger safe clock-shift after maintenance, view timer worker lag (`now - oldest_pending_event`) and dead-letter failed events (with 1-click retry).
2. **Player & Empire Inspector (Read + Safe Support Actions):** Search account/empire, inspect towns, active voyages, `economy_ledger`, recent `blueprint_logs`, ban/mute accounts, disable misbehaving blueprints, and issue audited compensation grants.
3. **Anti-Cheat / Multi-Account Monitor:** Basic dashboard flagging accounts sharing IP/device fingerprints that repeatedly transfer resources, donate to the same island mine, or feed pillage loot to each other.
4. **Live Balance Override Editor:** Edit/validate/publish JSON overrides for `packages/game-data` with version history and 1-click revert.
5. **World Seeder / Map Previewer:** Generate a new world map with configurable counts of small/typical/giant islands, archipelagos, and continent, inspect luxury distribution visually before opening registration.

---

## 7. Human Setup and Outside Work

### 7.1 What the AI Is Expected to Generate

The owner should **not** write application code, SQL, Dockerfiles, or deploy scripts. The AI generates and maintains:
- Full monorepo layout (`packages/sim`, `packages/game-data`, `packages/shared`, `apps/server`, `apps/web`).
- Drizzle database schema, versioned SQL migrations, `CHECK` constraints, indexes, and deterministic world seed data.
- Complete Better Auth wiring (email/password + OAuth hooks + session cookies + RBAC) and Resend email templates.
- Authoritative Fastify REST API, SSE push hub, fog-of-war read filters, and idempotency middleware.
- Pure simulation engine (lazy accrual, hex locks, travel/analytical vision, land/harbour/open-sea combat, court agents/intrigue, rule blueprint compiler/interpreter/logger).
- Responsive React + Canvas 2D web client (including visual blueprint builder, hull fitter, agent sheets, and `/admin` tools).
- Vitest unit/concurrency test suite and Playwright smoke tests.
- `.env.example`, `Dockerfile` / `railway.json`, `docker-compose.yml`, Cloudflare Pages build settings, and `.github/workflows/` (CI + automated R2 backup cron).
- Draft templates for Privacy Policy, Terms of Service, Cookie/Session notice, and age-gate copy (human reviews/publishes).

### 7.2 Human Setup Checklist (Strict Order, Dashboard-Only)

#### Phase A — Required Before the AI Can Run the Project Locally

| # | Task | Who Does It | AI Can Prepare? |
| :--- | :--- | :--- | :--- |
| A1 | Create a **GitHub** account and an empty private repository (e.g., `omurtag-game`). | Human (web UI) | No |
| A2 | Install **Node.js 22 LTS**, **pnpm**, **Git**, and **Docker Desktop** (or alternatively create a free **Supabase/Neon** dev project in a browser if you prefer not to run Docker locally). | Human (installer / web UI) | AI provides `docker-compose.yml` & `.env.example` |
| A3 | Copy `.env.example` to `.env` locally (and paste the dev DB URL if using a cloud dev DB; if using Docker Desktop, default values work as-is). | Human (or AI inside workspace) | AI generates `.env.example` with safe local defaults |

#### Phase B — Required Before a Public URL Exists (Closed Beta)

| # | Task | Who Does It | AI Can Prepare? |
| :--- | :--- | :--- | :--- |
| B1 | Create a **Cloudflare** account (free) and purchase/register a domain (e.g., `omurtag.game` via Cloudflare Registrar or another registrar pointed to Cloudflare DNS). | Human (web UI + card for ~$10–$15/yr domain) | No |
| B2 | Create a **Railway** account (Hobby plan, $5/mo), add a payment method, and set a **hard usage budget alert / spending cap** (e.g., $15/mo alert, $25/mo hard cap) in Railway Billing settings. | Human (web UI) | No |
| B3 | In Railway Dashboard: click **New Project → Deploy from GitHub repo** (select `apps/server`), and click **+ Add Service → Database → PostgreSQL**. | Human (web UI clicks) | AI generates `Dockerfile` & `railway.json` |
| B4 | In Railway Variables tab: copy/paste generated secrets (`AUTH_SECRET`, `APP_URL`, `RESEND_API_KEY`, `SENTRY_DSN`, `ADMIN_EMAILS`). Link `DATABASE_URL` via Railway's built-in variable reference (`${{Postgres.DATABASE_URL}}`). | Human (web UI) | AI provides exact variable list & secret-generation one-liner |
| B5 | In **Cloudflare Pages**: click **Connect to Git**, pick the repo, set build command (`pnpm --filter web build`) and output dir (`apps/web/dist`), set `VITE_API_URL=https://api.yourdomain.com`. | Human (web UI) | AI documents exact build settings |
| B6 | In **Cloudflare DNS**: add the CNAME records Railway and Cloudflare Pages display (`yourdomain.com` → Pages, `api.yourdomain.com` → Railway). TLS certificates issue automatically. | Human (web UI) | No |
| B7 | Create a **Resend** free account, verify your domain's DNS records (SPF/DKIM clicks in Cloudflare), and copy `RESEND_API_KEY` into Railway. | Human (web UI) | AI wires email templates |
| B8 | Create a **Sentry** free project and copy `SENTRY_DSN` into Railway + Cloudflare Pages env vars; create a free **UptimeRobot / Better Stack** monitor pointing to `https://api.yourdomain.com/health`. | Human (web UI) | AI implements `/health` & Sentry SDK |
| B9 | In **Cloudflare R2** (free 10 GB): create a private bucket `omurtag-backups`, generate an R2 API token, and paste `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_ENDPOINT`, `BACKUP_ENCRYPTION_KEY`, and `PROD_DATABASE_URL` into **GitHub Repo → Settings → Secrets → Actions**. | Human (web UI) | AI writes `.github/workflows/backup.yml` |

#### Phase C — Required Before Real Players and Money (Public Launch)

| # | Task | Who Does It | AI Can Prepare? |
| :--- | :--- | :--- | :--- |
| C1 | Review and publish **Privacy Policy**, **Terms of Service**, **Account Deletion flow** (GDPR/CCPA compliance), and **13+ Age Gate** confirmation at signup (note: target age is 13–60+, age rating 13+; no under-13 accounts without COPPA/GDPR-K parental consent—simplest legal path is enforcing 13+ / 16+ EU digital consent age at registration). | Human (legal review & sign-off) | AI drafts pages, builds self-service account deletion & age-gate UI |
| C2 | Complete web **age-rating self-assessment / disclosure** (e.g., IARC if distributed via web portals, or clear 13+ content descriptors on landing page covering fantasy combat, online player interaction, and in-game purchases if enabled). | Human | AI prepares feature summary |
| C3 | If enabling **monetization**: create a **Stripe** or **Paddle** (Merchant of Record—strongly recommended for a 1–3 person team because Paddle/Lemon Squeezy handles global VAT/sales tax automatically!) account, complete KYC/bank payout setup, add webhook URL & signing secret into Railway. | Human (web UI + business/tax ID) | AI implements webhook handler, ledger credit, and idempotent checkout |
| C4 | Upgrade Postgres to a **Continuous PITR** tier (e.g., Supabase Pro $25/mo or managed Postgres HA) and run one test restore before opening public registration or payments. | Human (dashboard click) | AI provides restore verification script |
| C5 | Set up a **community & support channel** (Discord server + `support@yourdomain.com` email forwarding via Cloudflare Email Routing — free). | Human (web UI) | No |

#### Phase D — Optional Later (Post-1,000 Players)

| # | Task | Who Does It | AI Can Prepare? |
| :--- | :--- | :--- | :--- |
| D1 | Add **Google / Discord OAuth** apps in Google Cloud Console / Discord Developer Portal and paste client ID/secret into Railway (Better Auth activates them automatically). | Human (web UI) | AI pre-wires OAuth routes |
| D2 | Provision **Managed Redis** (1-click in Railway or Upstash) and paste `REDIS_URL` into Railway; duplicate the server service in Railway with start command `pnpm --filter server start:worker`. | Human (web UI) | AI pre-builds Redis/BullMQ adapter & worker entrypoint |
| D3 | Create a **Staging environment** in Railway (branch `staging`) for testing major balance patches before deploying to `main`. | Human (web UI) | AI maintains branch CI |

---

## 8. Build Sequence

### Stage 1: Foundation & Vertical Slice (Empty Repo → Playable Local Loop)
- **Human does:** Complete Phase A (A1–A3).
- **AI builds:** Monorepo scaffold, Drizzle schema + migrations, `packages/game-data` initial JSON balance tables, deterministic world/hex generator (small/typical/giant islands, archipelagos, continent), Better Auth, lazy economy materialization (`gold`, `citizens`, `happiness`, `wine`, `workers`, `warehouse`, `corruption`), single building queue, distance change-delay timers, React town view + Canvas 2D hex map, and Vitest sim/concurrency tests.
- **Done-condition:** A player can register locally, choose a valid hex on a generated island, observe territory lock rings, assign workers/scientists/priests, donate to the shared saw mill, queue a building, reload the page after 5 minutes, and see exact accrued resources/gold with all unit & concurrency tests green.

### Stage 2: Logistics, Combat, Society & Blueprints (Playable Local → Closed Beta)
- **Human does:** Complete Phase B (B1–B9) to bring `yourdomain.com` and `api.yourdomain.com` live with daily R2 backups and Sentry alerts; invite 10–50 closed-beta testers.
- **AI builds:** Colonies & Palace/Governor corruption rules, Research 5-line bank, Hull fitting & ship components, Drawn sea routes with loading times & analytical fleet vision (`VISION_ENTER`/`VISION_EXIT` + SSE push), Land/Harbour/Open-Sea 15-minute round combat engines (including piracy, escorts, bait-splitting, blockades, occupations), Court agents (age overlays, traits, duty death, intrigue, court reputation policies), Miracles, Alliances/Cultural Treaties, Espionage, unified Rule Blueprint visual editor + sandboxed evaluator + audit logs, and basic `/admin` panel.
- **Done-condition:** Closed-beta testers run a 2-week live world on the public URL; convoys load, sail, get spotted/pirated/escorted; 15-min land/harbour/open-sea rounds resolve across server restarts without duplication; offline blueprints execute and log accurately; at least one R2 backup restore test succeeds.

### Stage 3: Hardening, Legal & Public Launch (Closed Beta → World 1 Public Launch)
- **Human does:** Complete Phase C (C1–C5: legal/age-gate sign-off, PITR DB upgrade, optional Paddle/Stripe onboarding, Discord/support email, budget alerts verified).
- **AI builds:** Rate limiting & anti-abuse guards, multi-account anomaly report in `/admin`, live balance override editor, mobile browser responsive polish (touch pan/zoom on Canvas map, compact blueprint editor), Playwright smoke CI suite, pause/clock-shift maintenance tooling, and optional Merchant-of-Record checkout (strictly convenience/cosmetics/timer rules that obey Pillars).
- **Done-condition:** Load test simulating 400 concurrent players & 1,500 active blueprints passes with P95 API <150 ms and timer lag <2s; maintenance-pause + PITR restore drill succeeds; public World 1 opens with automated monitoring and alerts active.

### Stage 4: Post-1,000 Scale-Up (1,000–5,000+ Players)
- **Human does:** Complete Phase D (D1–D3 as triggered by metrics in Section 5.4: click-add Managed Redis, split `api` and `worker` services in Railway, upgrade Postgres compute/read replica, or launch World 2).
- **AI builds:** Enable Redis adapter for SSE pub/sub and BullMQ job queue (already abstracted behind `packages/server` interfaces), tune slow SQL indexes from production `pg_stat_statements`, and add multi-world lobby/switcher UI.
- **Done-condition:** Multiple stateless `api` replicas + dedicated `worker` handle >400 concurrent users with zero SSE drops, sub-2s timer accuracy, and clean horizontal capacity to spin up World 2 in under an hour.

---

## 9. Risks and Rejected Options

### 9.1 Main Technical Risks & Mitigations

| Risk | Likelihood / Impact | Concrete Mitigation |
| :--- | :--- | :--- |
| **Resource / Unit Duplication Under Concurrency** | Medium / Catastrophic | Single-DB ACID escrow transactions, canonical `FOR UPDATE` lock ordering, `Idempotency-Key` table on all mutating POSTs, `CHECK (>= 0)` DB constraints, and automated concurrency test suite. |
| **Blueprint Runaway Load or Exploits** | High / High | Typed JSON AST (never arbitrary JS), strict block/depth/step limits, 1-level cascade cap (no rule-to-rule loops), per-empire hourly execution cap, same command handlers as manual UI, bounded deduplicated audit logs. |
| **Fog-of-War / Hidden State Leaks** | Medium / High | Server-side query projections only; client never receives raw DB tables, enemy coordinates outside vision windows, or enemy warehouse/garrison data except via signed `spy_reports` or active occupation. |
| **Free-Tier Sleep, Pause, or Quota Cutoff** | High / High | Never run the production world on sleeping PaaS (Render Free) or CU-hour-exhausting DBs (Neon Free with 24/7 polling). Use Railway Hobby ($5/mo) before public beta and set billing alerts. |
| **Balance Complexity Paralysis** | Medium / Medium | Isolate every formula in `packages/sim` and every constant in Zod-validated `packages/game-data` JSON with live `/admin` overrides so tuning takes minutes, not code refactors. |
| **Multi-Account Pushing / Collusion** | High / Medium | Server-side `economy_ledger` logging + `/admin` IP/fingerprint correlation flags; rate-limit asymmetric trades and one-sided pillage loops between linked accounts. |
| **Server Downtime Unfairly Killing Armies/Battles** | Medium / High | Maintenance pause mode + deterministic `shiftWorldClocks(deltaMs)` script so downtime freezes clocks cleanly instead of letting 15-min combat rounds or starvation tick unattended. |

### 9.2 Rejected Options (and Why)

1. **Direct Client-to-Database Access (Firebase Firestore / Supabase PostgREST + Row-Level Security from Browser):**
   - *Why rejected:* Letting the browser talk directly to the database is fundamentally unsafe for Omurtag. Fog-of-war fleet vision depends on dynamic moving-segment intersections, hidden spy odds, court intrigue rolls, and server-enforced blueprint/pillar rules. Encoding multi-table escrow transfers, 15-minute combat rounds, and expanding hex territory locks inside client-callable RLS policies or Firestore Rules is brittle, hard for AI to audit, and invites trivial cheating via modified browser requests. **All reads and writes must pass through the authoritative Fastify server.**
2. **Self-Hosted Linux VPS (Hetzner / DigitalOcean Droplet + Manual Docker/Nginx/Postgres):**
   - *Why rejected as primary:* While ~$5/mo cheaper at 1,000+ players, it directly violates the owner's no-Linux/no-SSH constraint (OS security patching, Postgres backup cron failures, TLS renewals, disk-full emergencies). *(If the team ever adds a Linux-comfortable engineer later, our `Dockerfile` + standard PostgreSQL stack migrates to a VPS in a single afternoon with zero code changes.)*
3. **Microservices + Message Bus (Kafka / RabbitMQ) + Kubernetes:**
   - *Why rejected:* Extreme over-engineering for 1–3 people and <5,000 players. Destroys ACID simplicity across shared mines, empire gold, and town warehouses, and explodes human ops overhead.
4. **Pure Periodic Tick Loop (1-second or 10-second global world tick):**
   - *Why rejected:* Massive unnecessary DB write load for an asynchronous game where 95% of towns are offline at any moment; breaks cheap DB tiers and inflates backup size.
5. **Cloudflare Durable Objects + D1 as Primary Engine:**
   - *Why rejected:* Requires the $5/mo paid tier anyway, forces distributed actor choreography across islands/empires (making cross-island trade, shared imperial gold, and alliance battles much harder to keep duplication-free than a single Postgres ACID transaction), and introduces Cloudflare-specific runtime lock-in.
6. **Full Game Engine Client (Unity WebGL / Godot Web):**
   - *Why rejected:* Slow initial downloads on mobile browsers, poor text/table/slider ergonomics for a strategy game with a visual blueprint editor, worse AI-buildability, and heavy battery drain.

---

## 10. Decision Summary

### Recommended Launch Stack (<1,000 Players — ~$6–$20/mo, Dashboard-Only)
- **Client:** React 19 + TypeScript + Vite + Tailwind CSS + HTML5 Canvas 2D hosted on **Cloudflare Pages ($0)**.
- **Server & Sim:** **Node.js 22 + Fastify + TypeScript Modular Monolith** (`packages/sim` + `packages/game-data` + `apps/server`) running API, SSE push, and Postgres-backed timer/blueprint worker on **Railway Hobby ($5/mo base)**.
- **Database & Auth:** **PostgreSQL 16** (Railway Managed) + **Drizzle ORM** + **Better Auth** + **Resend Free** (email).
- **Backups & Monitoring:** Daily encrypted `pg_dump` via **GitHub Actions → Cloudflare R2 Free**, **Sentry Free**, **UptimeRobot Free**.
- *(Strict $0 Closed-Alpha Fallback: Cloudflare Pages + Supabase Free + Cloudflare Workers Free 1-min Cron — upgrade to Railway before public players.)*

### Recommended Post-1,000 Stack (1,000–5,000 Players — ~$45–$140/mo, Reversible)
- Same TypeScript codebase split into **2+ stateless `api` replicas + 1 dedicated `worker`** on Railway Pro / Render.
- **Managed PostgreSQL with Continuous PITR** (Supabase Pro / Railway HA / RDS) + **Managed Redis** (Upstash / Railway Redis) for BullMQ queues & SSE pub/sub.
- Scale beyond ~3,000–5,000 players by launching **World 2** with the exact same architecture pod.

### The Three Decisions That Matter Most
1. **PostgreSQL ACID Transactions + Pure Deterministic `packages/sim`:** This single choice eliminates 90% of browser-MMO catastrophes (resource duplication, hex-claim races, shared-mine corruption, untestable combat/economy bugs) while keeping the codebase 100% portable and easy for AI to test.
2. **Hybrid Lazy Accrual + Discrete `scheduled_events` + Analytical Vision:** Avoids ticking every town/ship every second, keeping database writes, compute costs, and client bandwidth near zero while preserving exact real-time arrival clocks, drawn sea routes, and 15-minute battle rounds.
3. **Rule Blueprints as a Typed JSON AST Calling the Exact Same Command Handlers as Manual Play:** Guarantees sandbox safety, zero Pillar bypasses, free/paid action parity, automatic distance-delay compliance, and readable failure logs without maintaining two separate game engines.

### Top 5 AI Models for Building It (5 Companies — December 2026 Snapshot; Re-Check Quarterly)
1. **Claude Opus 5.5 (Anthropic):** Lead architect and agentic coder (`packages/sim`, `apps/server`, migrations, Blueprint engine).
2. **GPT-6 Astra (OpenAI):** Co-implementer, math/formula verifier, Vitest property-test author, and primary cross-reviewer.
3. **Gemini 4 Neon (Google):** Full-context wiki/repo consistency auditor and multimodal frontend builder (`apps/web`, Canvas 2D map, HUD).
4. **Grok 4.6 (xAI):** Independent adversarial/security reviewer for auth, anti-duplication, concurrency, and payments.
5. **DeepSeek V4.1 (DeepSeek):** Low-cost bulk generator (Zod-checked `packages/game-data` tables, fixtures, i18n, docs) and open-weights self-hostable backup.
- *Operating rule:* One company's model writes, another company's model reviews, `AGENTS.md` + schemas are the single source of truth, and automated CI tests are the final referee.

### Human Setup Summary (What the Owner Must Complete)
1. **Before local dev:** Create GitHub repo; install Node 22 + pnpm + Docker Desktop (or free dev Postgres).
2. **Before public beta URL:** Register domain on Cloudflare; create Railway Hobby account + budget cap; connect GitHub repo to Railway (`server` + Postgres) and Cloudflare Pages (`web`); paste env vars & DNS CNAMEs; set up free Resend, Sentry, UptimeRobot, and Cloudflare R2 backup secrets.
3. **Before public launch & money:** Sign off on Privacy/Terms/13+ age gate, upgrade DB to Continuous PITR, run one restore test, and onboard Paddle (recommended for automatic global tax) or Stripe if monetizing.

### Open Questions the Team Must Answer Before Coding
1. **Monetization & Paid Speed-Ups:** The wiki leaves open whether premium currency may shorten a **visible sea voyage** or **distance change-delay countdown**, or if it is strictly limited to non-combat convenience (e.g., extra building queue slot, cosmetic portraits/banners). Decide before designing the `voyages` and `building_queue` schemas.
2. **World Lifecycle & Inactivity Pruning:** When a player abandons the game for 30+ days, do their cities decay into ruins and release their locked hex rings so giant islands/continents do not permanently fossilize?
3. **City-Upgrade Territory Lock Collisions:** When City A upgrades its tier and its expanding hex lock ring reaches City B's existing locked hexes (or resource path), does the boundary split evenly, contest yield, or block the upgrade until City B is razed?
4. **Ship Hull Granularity vs. Stackability:** Should players design a small set of named **ship classes/templates** (e.g., "Fast Trader Mk2", "Heavy Escort") whose individual hulls stack cleanly in fleets and combat reports, or must every single ship carry unique per-hull persistent HP/XP? *(Recommendation: named hull templates with stackable counts—dramatically simpler DB schema, UI, and blueprint targeting while keeping full Endless Space 2–style fitting.)*
5. **World Geography Scale for World 1:** What exact starting count of landmasses (e.g., 1 continent + 2 archipelagos + 4 giant islands + 20 typical islands + 20 small islands) should World 1 generate so 100 launch players feel crowded enough to interact on shared islands without running out of hexes at 1,000 players? *(Consider dynamically opening outer archipelagos/rings as population grows.)*


