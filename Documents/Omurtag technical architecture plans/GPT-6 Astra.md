# Omurtag — technical architecture plan

**Decision date: 22 December 2026.** Browser-first, persistent asynchronous strategy MMO. Designed for an AI builder, a dashboard-only owner, and a team of one to three people. This is an architecture and operating plan, not an implementation.

## 1. Requirements and load model

### Source authority and product requirements

Source precedence: **local Omurtag wiki, architecture brief, explicitly labelled engineering proposals**. All 23 documents in `Omurtag wiki\data\outline.json` were read. References below identify documents in `Omurtag wiki\data\documents\`. Proposed budgets are starting points for measurement, not established game rules.

Closing a browser never pauses production, voyages, shared projects, blueprints or round resolution. Commands and consequences are server-authoritative and durable. Gold and research points belong to the empire; materials, population, buildings and garrison belong to individual towns. Colonies are full towns, not inventory tabs.

Important wiki details that refine or override a simplified reading of the brief:

| Wiki requirement | Architectural consequence |
|---|---|
| Land capacities are design targets, not fixed slots or universal hard caps (`islands`, `b-is-scale-p`). | Generate geography supporting roughly 3/8/24/20/100 cities for the specified land types. Enforce terrain and territory rules, not a hidden slot list. |
| Each island has wood, one luxury and a miracle; archipelagos contain islands. | Separate geographic grouping from resource-owning landmass. Mainland resource grouping needs a design decision. |
| Distance delays worker changes, building-queue changes and other town changes; gold can shorten those delays (`islands`). | Separate requested and effective state; add a logistics-delay stage. Blueprints respect the same delays and costs. |
| Same-island military distance is 0.5; inter-island travel uses coordinate distance (`travel`). | Do not replace strategic travel time with hex-path distance. Infrastructure distance and terrain modifiers are separate. |
| Moving forces/convoys cost 5–15× stationary upkeep, starting at order and including loading, based on distance to the closest owned friendly city (`travel`). Occupation doubles the applicable rate (`armies`). | Integrate a changing treasury expense. A 2× occupation modifier must not replace a 5–15× moving modifier. |
| Open-sea encounters have fifteen-minute rounds, tactical categories, escape, stalemate, group splitting, adjacent-tile escape routes and pursuit (`ships`). | A single instantaneous interception roll is insufficient. Implement a distinct open-sea state machine. |
| Hull component slots affect speed, toughness, firepower, crew and loading (`ships`). | Persist fit revisions and derive group stats from actual members. |
| Occupation has no automatic expiry; leaving requires withdrawing forces and palace cancellation (`missions`). | Persist occupation rights independently of troop location; do not invent an occupation-end countdown. |
| Blockades have multiple contributors; newly built ships need an explicit free-harbour order (`missions`, `fleets`). | Persist participants and passage rights; no automatic battle participation. |
| Corruption reduces materials/science and positive happiness bonuses, not idle-citizen tax or priests (`government`, `miracles`). | Typed modifier targets, not a universal income multiplier. |
| Agents have age, characteristics, traits, duty risk, recruitment and court policies (`agents`). | Character lifecycle events, not permanent stack bonuses. The tactical advisor is UI/doctrine, not an agent. |
| The buildings page permits a possible premium extra-builder convenience; baseline and brief specify one queue. Monetization remains undecided (`buildings`, `ten-page-gdd`). | Launch with one active building operation. Record extra builders as an unresolved monetization proposal, not a guaranteed feature or an irrevocable prohibition. |

Territory radii, expansion overlap, upkeep curves, infrastructure maintenance, agent tables, precise faith rules, hull slots, capture odds and monetization remain design work. Architecture must accommodate changes without inventing final rules.

### Population and load assumptions

**Registered accounts** are cumulative sign-ups; **MAU** act at least once in 30 days; **DAU** act that day; **CCU** have a foreground session now. None equals towns or enabled blueprints. Dormant empires can still impose work.

Use 1,000 registered accounts as the conservative business review point until the owner defines “players.” Do not change architecture automatically at account 1,001. Scale on measured resource use and service quality.

| Measure | Launch reference | Later reference |
|---|---:|---:|
| Registered accounts | 1,000 | 5,000 |
| MAU | 500 | 3,000 |
| DAU | 200 | 1,200 |
| Foreground time/DAU | 30 minutes/day | 30 minutes/day |
| Mean CCU from that assumption | About 4 | About 25 |
| Peak CCU to test | 50; burst 100 | 300; burst 600 |
| Persisted towns, including dormant | 2,000 | 15,000 |
| Human commands/DAU/day | 100 | 100 |
| Human commands/day | 20,000 | 120,000 |
| Busy-period moving groups | 100–500 | 1,000–3,000 |
| Concurrent encounters, stress case | 50 | 300 |
| Enabled blueprints, initial assumption | 5/account | 5/account |

These are synthetic sizing assumptions, not forecasts or tested service capacities. Measure colonies per empire, route density, event-trigger fan-out, automation frequency and coordinated alliance sessions.

### What costs money

At launch, 200 DAU × 1,800 foreground seconds ÷ 15-second polling gives **24,000 refreshes/day**; later it gives 144,000. Add commands, reconnects, map changes and chat. Fifty concurrent clients produce about 3.3 refreshes/second; 300 produce 20. At 5 KB compressed per refresh, that is roughly 3.6 GB/month and 21.6 GB/month, excluding assets and other traffic. Sending 100 KB map snapshots multiplies this by twenty.

Five blueprints/account checked every five minutes produce **1.44 million evaluations/day** at 1,000 accounts and **7.2 million/day** at 5,000. Fetching and logging every no-op is expensive even with few humans online. Dependency-triggered evaluation and calculated threshold wake times must be normal; periodic rules remain supported but budgeted.

Initial envelopes to validate:

- **State-changing transactions:** 30,000–150,000/day initially; 200,000–1,000,000/day later after coalescing and avoiding no-op writes. Each may modify several rows/indexes. These include automated actions and timer consequences.
- **Rounds:** 50 continuously active encounters at four rounds/hour would mean 4,800 round jobs/day; 300 means 28,800. Participant counts determine actual CPU cost.
- **Vision:** spatial candidate pairs and visibility-boundary events matter more than player count. Never compare all fleets globally against all other fleets.
- **Maps:** public chunks are cheap through a CDN; private overlays and permission-filtered spatial queries are not. Query viewport plus a bounded margin.
- **Chat:** fan-out, reconnect history, abuse handling and moderation are costs. Begin with bounded alliance/private channels, not unrestricted global chat.
- **Journals/backups:** 100,000 records/day × 500 bytes is about 1.5 GB/month before indexes and backups. Include export CPU, recovery history, retention and egress.
- **Logs:** a 300-byte record for every launch five-minute blueprint check approaches 13 GB/month. Do not send every check to a paid logging platform.
- **Maintenance:** managed infrastructure reduces patching, not query tuning, restore exercises, incident decisions or player support.

### Difficult problems and targets

The hardest problems are chronological timer ordering; inventory/unit conservation; empire-wide treasury integration; concurrent mine donations and hex claims; vision-based information control; and bounded, explainable automation.

Prototype targets: command acceptance p95 under 500 ms; ordinary event lag p95 under 2 seconds and p99 under 5 seconds; vision-entry processing normally within 2 seconds; no ordinary event over 30 seconds late without an alert. Fifteen-minute deadlines remain exact logical timestamps even if notifications arrive late. These are engineering targets, not vendor SLAs.

The initial world prioritizes recoverability over high availability. Never acknowledge an economy effect before its transaction commits. Section 6 defines recovery objectives and outage policy.

## 2. Architecture options

A registration threshold changes the budget discussion, not transaction requirements.

### Application structure

| Option | Benefits | Costs for Omurtag | Under 1,000 / after 1,000 / dashboard-only |
|---|---|---|---|
| Unstructured monolith | Few deployables; quick prototype. | Economy, routes, UI and automation develop hidden coupling; AI edits become hard to review. | Throwaway spike only. Deployment simplicity does not guarantee maintainable code. |
| **Modular monolith** | One transactional database, clear domain ownership, shared deterministic rules and one repo. API and worker can deploy separately. | Requires enforced boundaries; a single world writer eventually limits throughput. | **Best in both bands and for dashboard-only ownership.** Split processes before splitting databases. |
| Microservices | Independent teams and scaling where genuinely needed. | Distributed transfers, shared-mine coordination, more secrets, queues, traces and deployment failures. | Reject at launch and ordinarily after 1,000. Consider independent worlds or ancillary services later, not a service per entity. |

### Simulation timing

| Option | Benefits | Problems | Verdict |
|---|---|---|---|
| Full-world periodic tick | Simple ordering and mental model. | Rewrites unchanged towns, amplifies rounding and document billing, trades precision for wasted work. | Useful in test/reference simulators, not preferred production at either size. |
| Pure events | Efficient long timers and sparse decisions. | Population, depletion, upkeep and moving vision still require rate/boundary modelling; event storms remain possible. | Strong foundation, insufficient if it means ignoring continuous dependencies. |
| **Hybrid** | Analytical accrual between boundaries, durable exact deadlines, interpolation in client and spatial housekeeping for active movement. | Requires careful maths and virtual-clock tests. | **Best in both bands and on managed hosting.** Housekeeping repairs/indexes state; it does not replace authoritative deadlines. |

### Database families

| Choice | Advantages | Disadvantages | Scale and setup verdict |
|---|---|---|---|
| SQLite on persistent disk | Excellent transactions, almost no service fee; good offline/test tools. | Single writer, disk-bound deploy, careful consistent backups, harder failover. Ephemeral hosts lose the file. PostgreSQL migration is not just changing a connection string. | Cheapest technical experiment, not owner-friendly production default. Later migration likely. Dashboard disks do not eliminate operational ownership. |
| **PostgreSQL** | Atomic treasury/cargo/jobs/claims; constraints, locks, portable tools and mature recovery. | Always-on managed instance has a cost floor; schema/index care remains. | **Best below and above 1,000; managed PostgreSQL best for dashboard-only setup.** |
| Firestore | Managed ecosystem, convenient listeners and generous initial quotas for some apps. | Shared hot documents, retries, listener read costs, denormalization and cross-entity invariants fit poorly. | Dashboard ease is high, but not preferred in either band for this world. Server-side functions do not remove its economic/query trade-offs. |
| **PostgreSQL + JSONB + object storage** | Relational authoritative facts, flexible validated content/blueprints, cheap static maps/backups. | JSON needs schema validation; critical quantities must remain queryable/constrained. | Recommended hybrid in both bands, without a second authoritative database. |
| Supabase Free / Neon Free | Convenient hosted PostgreSQL for development and previews. | Pausing, scale-to-zero, compute/storage quotas and limited recovery. Continuous scheduler traffic removes idle savings. | Useful cheap dev options, not unconditional persistent-world production. Paid versions remain viable later. |

### Hosting families and human burden

| Family | Omurtag trade-off | AI-buildability and owner work | Verdict |
|---|---|---|---|
| Self-hosted VPS | Roughly $5–15/month before backups and labour; predictable hardware. Owner assumes OS, DB, TLS, patching and recovery. | AI generates configuration, but a named operator must secure/maintain it and respond to incidents. | Not recommended for this owner at either size. Managed alternative below avoids Linux administration. |
| **Render + paid Render PostgreSQL** | Low-entry always-on compute; managed TLS, deployment and database recovery; same-provider private networking. | AI generates deploy blueprint, commands and migrations. Owner connects repo, chooses plan, enters secrets and billing. | **Primary at both sizes and best dashboard-only fit.** |
| Supabase + PaaS | Integrated PostgreSQL/Auth/storage/dashboard; production starts around $25/month before app hosting; PITR is a substantial add-on. | Less auth plumbing, more cross-provider setup. Keep gameplay behind API. | Best alternative when integrated auth/admin tooling warrants the extra bill, in either band. |
| Neon + PaaS | PostgreSQL portability, useful dev branches and metered compute. | Owner sets compute ceilings, suspend and recovery policy. An always-active world gains little from idle compute pricing. | Viable in both bands; benchmark continuous cost, not a sleeping-app example. |
| Serverless functions + schedules | Cheap sporadic APIs and elastic ancillary tasks. | Cold starts, job lateness/quotas, execution limits, connection bursts, per-invocation costs; no durable in-memory loop. | Fine for email/payments/admin tasks, not the simplest world scheduler at either size. |
| Cloudflare Workers + Durable Objects / D1 | Attractive edge deployment; serialized object ownership can help. | Cross-object transfers, partition design, alarms and runtime/SQL differences add specialization and lock-in. D1 alone is not a scheduler. | Credible specialist alternative, not the boring default. Same objection remains after 1,000. |

A fully free, always-available, durable production world is not a credible promise. Small paid managed components are a deliberate compromise, not a failure to optimize.

### Transport

| Choice | Fit | Recommendation |
|---|---|---|
| **REST + conditional polling** | Easy retries, debugging and reconnects; wasteful only if oversampling large snapshots. | Start with commands by REST and foreground delta polls every 10–20 seconds. Slow background panels. Adequate beyond 1,000 if metrics agree; simplest dashboard deployment. |
| REST + SSE | One-way alerts suit completions, chat and visibility entry. Requires heartbeats, cursors, backpressure and filtered delivery. | Add before beta if notification latency needs it. Keep polling fallback; separate notifier later only if measured. |
| WebSockets | Useful bidirectional low-latency interaction. | Not needed just to animate ships. Add for a demonstrated interactive feature, not an account threshold. |
| Managed Realtime | Easy subscriptions. | Never publish raw authoritative rows or filter secrets in the browser. Per-recipient permissions and quotas still apply. |

Animation interpolates authorized observations; it does not require a database coordinate write per frame.

### Client

**React + TypeScript + Vite**, accessible DOM forms and responsive CSS, with a focused **PixiJS** map renderer if SVG/Canvas cannot meet the scene budget. Ordinary web UI is easiest to test and generate with AI. PixiJS supplies culling/sprites but needs DOM selection/details for accessibility. Phaser brings more game-loop machinery than required. Unity WebGL adds payload, mobile memory pressure and another ecosystem without solving authoritative persistence.

Best below and above 1,000, including dashboard-only ownership: web app plus a small replaceable map layer. Renderer scale and server load are different axes.

## 3. Recommended stack

### Primary architecture

One React static site, one paid Node API service, one paid Node simulation worker and one paid managed PostgreSQL instance on Render. Independent encrypted backups in Cloudflare R2. Maintained authentication library, not custom password/session cryptography. **No Redis, Kafka, Kubernetes or runtime LLM is required.**

```mermaid
flowchart LR
    B[Desktop or mobile browser] --> C[Static web app and public map CDN]
    B --> A[Render API: authentication and filtered commands/reads]
    A --> P[(Managed PostgreSQL)]
    W[Render simulation worker] --> P
    W --> O[Transactional outbox delivery]
    O --> A
    O --> E[Transactional email]
    P --> X[Scheduled encrypted export]
    X --> R[Independent R2 backup bucket]
```

API and worker are two entry points of one modular monolith, sharing domain code and one database. The world worker is the sole normal gameplay writer; API command acceptance writes an inbox. Authentication and narrowly scoped admin records have separate ownership.

| Concern | Concrete selection and rationale |
|---|---|
| Client | React, TypeScript, Vite, TanStack Query; semantic HTML and responsive CSS. PixiJS when the map needs it. Optional React Flow blueprint editor; canonical storage is a typed AST, not a graph-library object. Familiar tooling improves AI reliability and testability. |
| API | Node.js 24 LTS, Fastify, TypeScript, JSON-schema/Zod boundary validation and generated OpenAPI contracts. Pin a supported LTS/dependencies; review upgrades quarterly. Small surface, portable runtime. |
| Simulation | Pure TypeScript functions, integer/fixed-point quantities, injected clock and deterministic random streams. Node worker orchestrates inbox, jobs, ordering and outbox. A small game scheduler, not a general workflow platform. |
| Database | Managed PostgreSQL on a provider-supported stable major, such as PostgreSQL 17. Primary public configuration starts around 1 GB DB RAM and is measured. Same region/private network as API. Small explicit connection pools. |
| Migrations | Drizzle schema tooling plus checked-in SQL; explicit SQL for constraints, locks and hot queries. CI against real PostgreSQL. One migration job per deploy, not migration from every replica. |
| Cache/queues | PostgreSQL inbox/jobs/outbox, indexed deadlines, durable retries and fencing tokens. In-process LRU only for immutable content/public map chunks. Redis optional later for disposable cache or notification fan-out, never authoritative inventory or deadlines. |
| Auth | Better Auth with PostgreSQL-backed sessions, verified email/password initially, optional OIDC later. Use supported hashing/recovery/session controls. HttpOnly secure cookies, CSRF/Origin checks, MFA for administrators. No home-grown cryptography. |
| Static files | Render Static Site for minimal provider count, managed TLS/CDN. Cloudflare Pages is a replaceable bandwidth alternative. Cache only public data. |
| Object storage | Versioned immutable public assets/maps; independent R2 bucket for encrypted exports, separate credentials and lifecycle rules. No first-beta user uploads unless moderation/scanning are funded. |
| Backups | Paid Render PostgreSQL PITR plus daily consistent logical export to R2. Current documentation gives three days PITR on Hobby and seven on Pro. Keys are recoverable outside the game service. |
| Logs | Pino structured logs/correlation IDs, with secrets excluded. Sentry errors with sampling/PII scrubbing; free quota is optional, not the only diagnostic record. Player decision/audit journals are separate. |
| Monitoring | Provider metrics plus independent HTTPS/worker heartbeat monitoring, such as Better Stack. Alert on event lag, watermark, queue depth, backup age, disk growth and failed deliveries—not only HTTP status. |
| Email | Resend with an authenticated domain; SMTP/API adapter keeps replacement possible. Verify production approval and rate limits. Avoid SMS costs initially. |
| Deployment | AI-generated Render Blueprint, health endpoints, GitHub Actions CI and protected production approvals. Dockerfile where export tools are needed. Render runs the container; the owner does not administer Docker/Linux. |
| Development | pnpm workspace, Node LTS and dedicated hosted development PostgreSQL. AI runs commands. Dev Container/Codespaces provides browser-only setup; local Docker/PostgreSQL is optional, not an owner prerequisite. |
| Content | Validated JSON content packs, JSON Schema, designer draft/publish/rollback admin flow and immutable hashes. Compatible numbers can change without a code deploy; new rule operators require code/tests. |

**Cheaper fallback:** combine API and scheduler in one paid Render web service, using the smallest paid PostgreSQL tier that passes tests. Same durable tables, lease and rules; splitting the worker later is a deployment change. It sacrifices headroom and failure isolation, not transaction safety. Do not put SQLite on an ephemeral filesystem to shave the last few dollars.

**Managed alternative:** Supabase Pro database/auth plus Render API/worker. Select its auth before onboarding players, not as an impulsive later migration. Internal account IDs remain independent of identity-provider IDs. Integrated tooling may justify the extra cost, but not direct browser gameplay writes.

### Deployment and replacement contracts

- Prefer same-origin browser/API routing through a supported static-site proxy. Otherwise deliberately configure app/API subdomains, cookies, CORS and CSRF. Cross-site cookies cannot be assumed on mobile browsers.
- Secrets stay in dashboard secret stores or ignored environment files. Client configuration is public-only. Runtime database roles cannot change schema; migration credentials are not normal application credentials.
- Auth, email, object storage and transport have adapters. PostgreSQL exports and standard object storage are portability contracts.
- Rolling deploys enforce one valid world fencing token. Schema updates are expand/contract; incompatible workers cannot operate simultaneously. Jobs and encounters carry simulation/content revisions.
- Owner approves production deploys, paid changes and restores. AI prepares scripts and evidence, not consent to destructive operations.

### Five-company AI development recommendation

**Ranking date: 22 December 2026.** A role-weighted shortlist, not an independent benchmark. Current official catalogues/announcements were checked. Availability depends on the owner's provider; re-check every few months and before purchasing subscriptions. Preview models are development-tool risks and must not become live simulation dependencies.

| Rank / company | Model | Strengths and role | Weaknesses |
|---|---|---|---|
| 1 — OpenAI | **GPT-6.3 Astra** (`gpt-6.3-astra`) | Lead architecture, difficult consistency reasoning, migration planning and narrow high-risk reviews; agentic implementation of complex invariants. | Premium cost/latency. Explanations are not correctness evidence. Catalogue showed $8/input million and $40/output million tokens in its standard context band; recheck all pricing tiers. |
| 2 — Anthropic | **Claude Opus 5.6** (`claude-opus-5-6`) | Main bounded-module implementation partner; independent review of Astra-authored timer/transaction work. Catalogue positions it for long-running coding. | Newly released, limited project-specific evidence; can over-expand changes. Anthropic offers Fable for harder reasoning, but Opus is the practical everyday coding choice here. |
| 3 — Google | **Gemini 4 Carbon** (`gemini-4-carbon`) | Wiki/requirements reconciliation, visual/browser review, long-context document consistency and scenario discovery. Catalogue lists a one-million-token context. | Context length does not guarantee attention. Require source citations and small implementation batches; do not repeatedly upload the whole repo. |
| 4 — DeepSeek | **DeepSeek V4.1 Flash 1017** | Candidate for economical fixtures, schema/data transformations and alternative algorithms. Open weights provide supplier optionality. | Hosting catalogue labels it public preview. Benchmark price, latency and accepted-change quality. Large weights are not self-hostable on the tiny game server. |
| 5 — Mistral AI | **Mistral 5 Flash** | Open-weight backup, bulk content-schema work and isolated code tasks after evaluation. Distinct supplier/model family for cross-checking assumptions. | Public preview; specific Mistral Ecosystem Open Weight License, not an automatic permissive-license guarantee. Hundreds of billions of total parameters need substantial separate hardware. |

Use **one lead, one repo, one approved plan and tests as referee**. Two subscriptions suffice to start; five recommendations are not five required purchases. Supply each task with allowed files, wiki references, invariants and acceptance tests. Reviewers inspect risk-bearing changes rather than simultaneously rewriting the same module. Branches and protected merges prevent contradictory implementations. Record disagreements as architecture decisions.

Evaluate candidates on duplicate delivery, double settlement, backlog ordering, invisible-target queries, manual override and migration recovery. Measure accepted changes per dollar, not generated lines. Cheap models handle bounded data/tests; premium models address hard failures and review. Retrieve relevant files, reuse approved context where caching permits, cap output/tool budgets and avoid five full-repository reviews for every edit. Agents receive sanitized development data, never production credentials or player records. Live economy, tactics and blueprint evaluation are deterministic, not generative AI.

Model sources checked: [OpenAI](https://developers.openai.com/api/docs/models), [Anthropic overview](https://platform.claude.com/docs/en/about-claude/models/overview), [Anthropic announcements](https://www.anthropic.com/news), [Google](https://aistudio.google.com/docs/models), [DeepSeek hosting/specification](https://docs.mistral.ai/models/deepseek-v4-flash-1017), [Mistral](https://docs.mistral.ai/models/mistral-5-flash). Role assignments are engineering judgments, not measured Omurtag benchmark results.

## 4. Data and simulation design

### 4.1 Entities and ownership

Every gameplay key includes `world_id`. Identity and billing sit outside world-reset scope. Use opaque stable IDs, foreign keys and integer versions; display names are not identities.

| Aggregate | Owned state and constraints |
|---|---|
| Account | Identity links, security preferences, bans, terms version and status; provider IDs map to internal account IDs. |
| Empire | Account/world ownership, capital, shared treasury, research bank, technologies, constitution, court reputation and colony/occupation capacity. |
| Town | Owner, landmass/axial hex, population, effective/pending assignments, buildings, queue, happiness inputs, corruption and infrastructure. Occupation does not replace ownership. |
| Warehouse | Five material balances, reservations, capacity/protection and fractional accrual carry. Cargo cannot also remain available at origin. |
| Geography | Seed/generation revision, landmasses and groups, terrain/obstacles, coordinate anchors, resources and public map chunks. |
| Territory | Explicit hex claims/lock masks, owner/reason; unique `(world_id, hex_id)` for exclusive locks. Current claims and expansion reservations distinguished. |
| Shared mine | Landmass/resource, level, donation/project state and effective rate epochs. Exactly one wood facility and one luxury type per resource-owning island. |
| Wonder/miracle | Shared faith/contributions and eligibility; empire activation, effect windows and cooldowns. |
| Hull/force group | Hull identity or homogeneous batch, fit revision, units, cargo, reservations, leader, formation and mission. Split/merge conserves totals. |
| Route/mission | Mission, origin, legal destination, segments, loading/departure/arrival instants, movement revision, upkeep segments and interruption state. |
| Encounter | Land/harbour/open-sea type; participants, deadline/round, formations/reserves, morale, ammunition, tactics, randomness and rule revision. |
| Occupation/blockade | Owner/controller distinction, capacity reservations, participants, passage rights and explicit termination conditions. |
| Agent | Identity/family label, age origin, characteristics, traits, exclusive post/mission assignment and lifecycle events. No mandatory family-tree UI. |
| Alliance/treaty | Membership/permissions; cultural treaties separate, with museum-capacity reservations and happiness effects. |
| Intelligence | Viewer, target, observation/report, source, observation time and expiry. Private inventory/garrisons never become public map data. |
| Blueprint | Owner, typed AST, scope, schema/content revision, enablement, budgets, consent, dependencies and manual-override generation. |
| Runtime/control | Inbox, jobs, leases/fencing, world watermark/epoch, outbox, idempotency results, journals and content releases. |

Balances, ownership, deadlines and versions are ordinary columns. JSONB holds validated ASTs, immutable content and report details—not an enormous empire blob that bypasses relational constraints.

### 4.2 Command lifecycle and ordering

1. Authenticate, rate-limit and validate shape. Attach server receipt time, account/world, expected versions, content revision and idempotency key. Reject unauthorized IDs without exposing hidden existence.
2. Persist inbox entry; return **accepted/pending**, not completed. Same key/payload returns stored status; same key/different payload is rejected.
3. Worker holds a database lease with an increasing fencing token. Every gameplay commit verifies that token transactionally. An old worker that resumes after losing its lease cannot write.
4. Process a stable total order: effective timestamp, documented phase priority, stable sequence/ID. Earlier scheduled consequences precede later commands. Round cutoffs are exact: late tactics apply next round, not retrospectively.
5. Lock affected aggregates in stable key order, advance dependencies to the event time, revalidate gates/ownership, run the pure transition and atomically write state, journal, result, next jobs and outbox.
6. Commit before notification. Durable operation IDs and uniqueness prevent retrying the effect after a lost response.

Start with **one ordered gameplay executor per world**. This intentionally avoids parallel jobs corrupting chronology. `SKIP LOCKED` helps independent outbox deliveries or separate worlds; using it blindly for all world events allows later events to overtake earlier related work. Parallel gameplay needs proven dependency partitioning, not merely more workers.

Expose a simulation watermark with reads. The API must not independently mutate state into the future while the worker processes a backlog. Clients may extrapolate authorized rates as presentation, never as spendable authority. Excessive lag produces “processing” status and blocks timing-sensitive commands rather than creating a stale-state advantage. External API calls never occur inside economy transactions.

### 4.3 Time and lazy accrual

Store UTC instants using PostgreSQL `timestamptz`; calculate with integer elapsed milliseconds. Client time is untrusted. Use database-derived time and a monotonic logical watermark; clock corrections cannot reverse simulation.

Within a genuinely constant-rate interval:

$$
Q(t_1)=\operatorname{clamp}\left(Q(t_0)+r\frac{t_1-t_0}{3{,}600{,}000},0,C\right)
$$

Here $r$ is units/hour and $C$ is capacity. Use integer micro-units/rational carry and checked ranges. Do not round each UI read. Large integers cross JSON as decimal strings when beyond JavaScript's exact number range.

Boundaries include assignments, population changes, wine/gold exhaustion, maintenance, shared mine completion, government/research changes, miracles and movement upkeep transitions. Integrate to each boundary, apply it once, then establish the next interval. Predict depletion times and schedule them; discovering exhausted wine only on login would incorrectly reward absentee players.

Population is not indefinitely linear. Specify the growth/happiness formula in content; implement analytical/piecewise integration and predict the next citizen, housing cap or happiness threshold. If no safe closed form exists, use a documented deterministic bounded numerical method for affected aggregates only, tested against short-step reference simulation. Never calculate weeks offline as “last known hourly production × time.”

Materialize treasury contributions from all towns/forces before a spend or solvency check. Maintain empire rate epochs to avoid rescanning all history on every click. Preserve shared-mine histories until dependent towns have crossed their effective times. A mine change updates dependent projections in ordered bounded work; reads cannot use a new rate for an old interval. The designer must specify insolvency and assignment reduction when population shrinks; AI must not invent arbitrary priorities.

Persistent deadlines live in PostgreSQL. In-memory timers only wake the worker; they are never the durable schedule. The worker sleeps to the next deadline or bounded poll interval; it does not allocate a permanent timer per player. Wait blocks persist continuations or dependency subscriptions. Maintenance and cooldowns are ordinary jobs with idempotent transitions.

### 4.4 Shared mines, hexes and delayed orders

**Donation:** lock town inventory and mine/project; advance balances; validate material/quantity; move goods to project/contribution accounts; write a uniquely keyed contribution; schedule one upgrade if eligible. Concurrent donors see the updated project. Completion creates a rate epoch benefiting all eligible neighbours, including non-donors. Miracle donations separately enforce the wiki's nonlocal-material rule.

**Settlement:** calculate legal footprint from terrain/content; lock empire capacity and landmass; check eligibility and all hex claims; insert town and exclusive claims atomically. Unique constraints decide simultaneous conflicts even if both players saw a free preview.

**Expansion:** reserve extra rings at the moment the rules promise them. Proposed initial policy: reserve the footprint when an upgrade is accepted and reject conflicts before a non-refundable spend. Revalidate completion. The wiki does not resolve every overlap case; this proposal requires approval. Never silently evict an existing town or delete neighbours' rights.

**Occupation:** modifies control/access, not underlying town ownership or a duplicate settlement claim. Clarify whether the wiki's occupied-placement wording implies a distinct outpost mechanic. Claim release after abandonment/removal is a versioned transition, not a manual deletion.

**Infrastructure:** derive path cost on terrain, persist tiers/maintenance and yield multipliers, cache by map revision. No simulated cart per resource. Missed maintenance alters yield at a scheduled boundary. A queued building reserves the town's single operation while in logistics delay; otherwise several pending orders could become concurrent construction. Gold rush materializes treasury, charges once, revises deadline and invalidates the old job revision.

### 4.5 Sea logistics, upkeep and hidden information

Persist loading start/end, route segments, departure/arrival, slowest-member speed and movement revision. Own clients can receive the whole route. Normal inter-island duration is:

$$
T_{\text{minutes}}=\frac{1200d}{v_{\min}}
$$

Same-island military movement uses $d=0.5$, walks, and has no transport loading. Infrastructure distance is separate. Terrain can constrain harbour approach or tactical modifiers, but must not quietly replace the specified coordinate-distance travel formula. Escape segments need an explicit geometry in the same units.

Loading rate derives from port, fits and effects. Pillage loading is separate: wiki baseline fifteen units/minute per cargo ship, independent of normal port level. Visual progress interpolates; reservations/transfers occur transactionally at meaningful boundaries. Troops use cargo capacity. Closing a harbour during loading or arrival triggers an explicit mission transition.

Upkeep starts at order. Use a designer-approved curve clamped to 5–15× while moving, then the applicable occupation factor. A piecewise-linear distance curve permits integration across route/nearest-city boundaries. A banded curve is cheaper only if adopted as the actual game rule, not a hidden approximation. Qualifying-city or route changes recalculate future segments, never historical charges. Friendly-harbour ships return to stationary upkeep even with cargo aboard.

Use a spatial hash/grid over active route segments. Swept bounds find potential observer/target pairs; relative-motion calculations determine exact visibility entry/exit intervals. Both moving observers and targets must be represented. Version checks invalidate old crossing jobs. This avoids global quadratic comparison and prevents a fast ship crossing between coarse samples without being seen. Periodic spatial rebuilding repairs/reconciles the index; it is not the sole detection method.

Persist visibility events/observations, not every ship coordinate each second. Rival views receive current permitted observations and a bounded interpolation envelope, **not hidden destinations or full future routes**. Tracks expire when vision ends; last-known markers require explicit design approval and timestamps. Recheck visibility at command resolution. Blueprint parameter queries, rejected-command text, cached reports and notifications must obey identical grants.

Interception requires legal observation, reachability and compatible group states. Atomically bind groups to an encounter so separate jobs cannot double-assign hulls. Open-sea state includes range, category tactics, fit/crew stats, escape/stalemate and next fifteen-minute deadline. Splitting conserves hulls, units and cargo. Escape creates an actual adjacent-tile voyage, not disappearance; pursuit is another legal mission with observation checks.

### 4.6 Encounters, government and characters

Three rule modules share scheduling and journals: land, harbour and open sea. Land uses the wiki's ordered lines, simultaneous action within each opposing line, wall/field capacity, ammunition, reserves and morale. Harbour uses its distinct line order and explicit blockade/free-harbour missions. Open sea uses tactical categories and range/escape, not harbour rules pasted onto a route.

Persist encounter ID, round, deadline, input version, tactic cutoff, rule revision, random inputs/reference and result hash. Unique `(battle_id, round_number)` prevents duplicate results. Expensive pure calculation may run outside locks, but commit verifies unchanged inputs and fencing or recomputes. Participant adjustments, reports and next-round jobs commit together. Retry uses the same random stream; no reroll exploit.

Reserve palace capacity when the rules commit to a colony or occupation, and recheck at arrival. Government switches create explicit modifier/anarchy intervals. Treaty capacity is transactional against museums. Miracles combine island eligibility with empire-wide windows; Poseidon eligibility is captured at departure, not repeatedly toggled mid-voyage.

Agents have one assignment, mission locks, age modifiers, traits and replacement policies. Schedule statistically correct event/hazard times or explicitly designed duty intervals, not a roll per rendering frame. Persist draws/exposure so changing post, logout or restart cannot reset risk. Recruitment and court policy use versioned transitions and readable reports. Irreversible automated court decisions require explicit blueprint opt-in and an audit record.

### 4.7 Blueprint sandbox and manual priority

Canonical AST supports approved event, if/check, and/or, then/else, wait and stop nodes. No arbitrary JavaScript, Python, SQL, network calls, filesystem, `eval` or recursion. A shared parameter catalogue declares type, units, permission, freshness and dependencies. Actions call the same command validation as manual UI actions.

Proposed starting budgets: 64 nodes, depth 8, 100 condition steps and 10 action attempts/run, per-empire CPU/action quotas, and bounded pending waits. Tune with players; these are not wiki facts. Five-minute schedules are a baseline option; event-driven reactions use dependency indexes and fair queues. Budget exhaustion yields visible deferred/paused status, never silent failure.

Wake only subscribed predicates when relevant state changes. Compute monotonic threshold crossing times when possible. Coalesce dirty-state triggers only where semantics permit; distinct arrival/report events cannot disappear because they share a category. Run/event IDs and deduplicated continuations prevent repeats; causal-depth/action limits stop self-trigger loops. Sub-rule calls remain disabled until a designed block and cycle policy exist.

**Manual play wins prospectively:** a manual command bumps a scoped override generation, suppressing conflicting queued automation. Manual tactics override that round's preset before its cutoff. Committed automated actions are not retroactively undone; cancellation/refunds follow normal rules. Provide pause-all and scoped takeover with visible duration. Recheck the override generation immediately before every automated action.

Blueprints see the same authorized snapshot, spy reports and observation freshness as the player. They cannot query hidden inventory merely because it exists on the server. Failure messages and throttling cannot reveal forbidden target existence.

Run logs identify rule revision, trigger, authorized inputs, condition outcome, missing gate/resource, attempted command and result. Repeated equivalent failed checks can have exact counts and first/last timestamps plus a documented drill-down retention policy; never erase failure silently. Publish retention/export rules. No rival secrets or random seeds in player logs.

### 4.8 Conservation and external effects

Inventory accounts represent towns, cargo, escrow, projects and explicit source/sink categories. Transfers debit/credit atomically; production, consumption and overflow are labelled. Units occupy one authoritative location or binding, not simultaneous town, transport and battle inventories. Assert non-negative available balances, reservations, capacity and exclusive ownership in constraints and tests.

Warehouse delivery overflow is lost according to the wiki, recorded as an overflow sink and reported—not held in an unlimited invisible inventory. Trade offers reserve stock; acceptance reserves gold/escrow and schedules a real shipment. Designers must decide liability for blocked/lost cargo before market trading ships. Refunds follow that contract.

Jobs have at-least-once execution and exactly-once **transactional effects**, not exactly-once networking. Operation IDs deduplicate cargo, donations, grants and rounds. Outbox consumers deduplicate retries. Payment webhooks verify signatures and unique provider-event IDs; browser success redirects are not authoritative. Billing records remain outside world rollback scope.

A compact ordered command/event journal with rule hashes and deterministic random inputs or outcomes supports diagnosis and tested replay. PostgreSQL remains state authority. This is not a promise to build a general event-sourcing platform; recovery cannot depend on replay before equivalence tests pass.

## 5. Cost plan

### 5.1 Near-zero preview versus low-cost persistent launch

There is a real conflict between “zero bill,” “always-running shared world” and “no operator.” Resolve it openly: use free infrastructure for disposable previews, then a **small paid floor for authoritative persistence and reliable scheduling**. Spending a few tens of dollars is preferable to a free database disappearing during a world event.

- **Disposable preview, $0–10/month:** static CDN, free/sleeping API and separate free hosted PostgreSQL. Explicitly labelled resettable demonstration; no money, no world-availability promise and no competitive offline fairness claim. Sleeping workers cannot provide the real product.
- **Lowest-cost persistent topology, roughly $15–35/month:** paid Render web process containing API and worker, smallest viable paid Render PostgreSQL, free static site, small independent backup storage, basic email and monitoring allowances. This is the section 3 fallback. Validate 256 MB database constraints before choosing the minimum tier.
- **Recommended public topology, roughly $35–70/month initially:** separate paid API and worker, approximately 1 GB managed database, independent backups, domain/email and basic monitoring. A small subscription is the price of lower risk and dashboard-only operations.

The cheaper combined-process topology can serve a sub-1,000 world **only if its benchmark passes**. No plan claims that a particular $6 database supports every possible combination of 1,000 players and unrestricted automation.

### 5.2 Price anchors and bands

Prices checked on 22 December 2026; USD, before tax, regional differences and overages. Recheck checkout pricing and plan terms. These are operating allowances, not a guaranteed invoice or capacity benchmark.

Current reference anchors:

- [Render pricing](https://render.com/pricing): entry paid service/worker $7/month; 1 CPU/2 GB service $25; PostgreSQL 256 MB $6 and 1 GB $19; database storage separately listed at $0.30/GB. Hobby workspace has no workspace subscription; Pro adds $25/month. Allow for workspace/team features when needed.
- [Render free limitations](https://render.com/docs/free): free web services idle-sleep; free PostgreSQL expires after 30 days; ephemeral files disappear. Free is explicitly not recommended for production.
- [Render recovery](https://render.com/docs/postgresql-backups): paid PostgreSQL PITR, three-day Hobby or seven-day Pro recovery windows, and logical exports. Current UI cannot restore within the most recent ten minutes; do not promise zero-loss PITR.
- [Supabase pricing](https://supabase.com/pricing): Free 500 MB database and pause after a week of inactivity; Pro from $25 with one Micro instance through compute credits, 8 GB and daily backups; PITR listed as an additional $100/month per seven days of retention. Extra projects, transfer and compute are additional.
- [Neon pricing](https://neon.com/pricing): Free has mandatory five-minute scale-to-zero and 100 CU-hours/project; Launch permits disabling suspension and meters compute. A continuously active 0.25 CU workload consumes about 180 CU-hours in 30 days, exceeding that free allowance before workload bursts.

| Registered-player band | Reference usage | Monthly operating allowance | What it includes/assumes |
|---|---|---:|---|
| 0–100 | Small closed beta; roughly 10–30 DAU, peak 5–15 | **$15–35 lean; $35–70 recommended** | Always-on paid game/DB, basic exports, low-volume email/monitoring, amortized ordinary domain. $0 preview is not the durable beta promise. |
| 100–1,000 | Section 1 launch reference | **$35–100** | Separate worker when needed, 1–2 GB class DB, some bandwidth/log/storage growth and headroom. Upper end may include paid workspace or modest compute upgrade. |
| 1,000–5,000 | Up to section 1 later reference | **$100–450** | Larger DB/CPU, dedicated worker resources, notification capacity if needed, more backup/transfer/storage and possibly workspace plan. Bursty unlimited automation or large assets can exceed this. |

Example primary starting components: $7 API + $7 worker + $19 database = $33 before storage, exports, domain, email and overages. A combined $7 service + $6 database = $13 before those extras. These arithmetic anchors explain the bands without pretending the remaining costs are exactly known.

AI development subscriptions/API usage, artwork, legal advice, payment fees, taxes, staff labour and moderation are **not** included in game-hosting bands. Set a separate development-model budget; premium agent output can cost more than hosting. Keep staging small or temporary, but do not test releases on the public world. Recovery drills briefly provision a second database and must have a budget line.

### 5.3 What may be free and what cannot depend on it

Free static hosting, public-asset CDN, bounded error monitoring, limited email and disposable development databases are acceptable while quotas fit. Each has a replacement path. Outgrowing them should degrade convenience or increase cost, not erase state.

The authoritative database, durable timer storage, scheduler availability, recoverable backups and minimum incident alerts **must not depend on a free service staying awake indefinitely**. Paid does not imply highly available; it removes specific free-tier lifecycle traps. Independent backups remain necessary.

Do not keep a sleeping tier awake with synthetic traffic and describe that as a reliability plan. Do not use scheduled GitHub Actions as the world clock: scheduling is not an exact-time service. Some function/cron products require billing even when invocation volume is tiny; deployment may fail without an attached payment method.

### 5.4 Upgrade order and reversible triggers

| Order | Trigger | Upgrade | Reversibility |
|---|---|---|---|
| 0 | Before durable beta or real-value progression | Paid always-on database/process plus independent backup/restore proof. | The reliability floor is not removed while promising a persistent world. |
| 1 | Combined process has CPU contention, OOM, or event p99 over 5 seconds during representative bursts | Separate worker, retaining same tables and code. | Recombine after measured load falls; no data migration. |
| 2 | Sustained DB CPU around 60–70%, memory pressure, connection saturation, growing lock waits or disk above 70% | Fix queries/indexes/pools first, then DB memory/CPU/storage. | Compute often downsizes; storage shrink may require export/restore, so not every increase is instantly reversible. |
| 3 | Worker CPU saturation or catch-up cannot meet target | Increase worker CPU and optimize pure rules/candidate filtering. | Same deployment artifact and data. Do not add parallel world writers casually. |
| 4 | Foreground polling/connection load dominates API budget | SSE notifier and eventually disposable Redis fan-out, while retaining durable outbox/poll recovery. | Disable notifier/Redis and return to polling; no authority lost. |
| 5 | Public map bandwidth exceeds allowance | Move public immutable assets to a cheaper CDN/object host. | Update asset origin, retain content hashes. |
| 6 | One world's ordered execution remains saturated after optimization | Add independent worlds/realms with separate writers/databases. | Existing world stays intact. Merging worlds is a product/data migration, not an easy reversal. |

Notify at roughly 50%, 75% and 90% of budgets; review resource growth weekly. Configure provider spend controls where available, but **budget alerts are not universal hard caps**. Emergency controls should stop new sign-ups, uploads, excess chat or expensive nonessential automation before disabling backups or corrupting a running world. Any fair-play-affecting throttle must be visible, rule-bound and uniformly applied.

## 6. Maintainability and customization

### 6.1 Module and repository boundaries

Recommended generated repository shape:

| Path | Responsibility |
|---|---|
| `apps\web` | React screens, map, blueprint editor, accessibility and browser tests. No authoritative economy math. |
| `apps\api` | Auth, commands, filtered projections, admin endpoints and notification transport. |
| `apps\worker` | World lease, ordered execution, jobs/outbox and recovery controls. |
| `packages\domain` | Pure economy, population, logistics, territory, encounters, research, government, faith, agents and automation modules. |
| `packages\contracts` | Public API/event schemas and typed client contracts; excludes internal secret fields. |
| `packages\db` | SQL migrations, repositories, constraints and transaction orchestration. |
| `packages\content` | Content schemas, validated bundles and source-of-truth fixtures. |
| `tests` | Golden scenarios, property tests, PostgreSQL concurrency/recovery tests and load harness. |
| `ops` | Deploy configuration, backup/restore jobs, health checks and dashboard-oriented runbooks. |

Each domain owns its mutations. Cross-domain operations go through an application transaction service, not one module directly editing another's tables. Shared pure value types are allowed; a giant generic “game manager” is not. Avoid an event bus that makes synchronous economy dependencies invisible.

AI must generate repo layout, schema, forward migrations and migration checks, auth wiring, pure simulation, durable jobs, client, automated tests, deterministic seeds, environment template, deploy/CI configuration and operational tools. The human approves design, credentials, billing and production changes.

### 6.2 Designer workflow

Balance packs cover buildings, units, fits/slots, research prerequisites/costs, corruption/government modifiers, faith levels, infrastructure, territory radii and approved blueprint parameters/actions. Map generators have seeds and revisions. Rule formulas use a small reviewed expression/operator vocabulary, not arbitrary designer-uploaded executable code.

Workflow: edit draft in admin UI → validate types/references/ranges → preview representative scenarios and migration impact → review diff → publish an immutable revision at an explicit effective time. A failed validation cannot publish. Display exact changed values and affected populations.

Pure numbers and compatible definitions can publish without a code deploy. New mechanics, DB fields or formula operators require code, migrations and tests. Do not advertise “everything configurable” if changing a formation rule needs engineering.

Default version policy:

- Existing rounds/encounters retain their pinned rules unless an explicitly approved migration is necessary.
- Queued costs/durations are honoured under their accepted revision; a new balance pack is not a surprise retroactive charge.
- Continuous rate changes take effect at a scheduled boundary after old rates are integrated.
- Renamed/removed blueprint fields need migration or explicit disabled status with readable diagnostics.
- New terrain generation affects new worlds/regions. Do not regenerate occupied geography underneath claims.
- Rolling back a content pointer does not undo completed economic consequences. Corrective transitions or a controlled world restore handle those.

### 6.3 Testing and evidence

Use Vitest for domain tests, fast-check for properties, real PostgreSQL integration tests, Playwright for browser flows and k6 for a small reproducible load profile. No new testing framework for every module.

Required high-value evidence:

1. **Timers/restarts:** virtual-clock deadlines, simultaneous arrivals/cutoffs, crash before/after commit, expired lease, duplicate delivery, missed wakeups and long offline catch-up. Thousands of time jumps must match the short-step reference within the declared fixed-point tolerance.
2. **Economy:** citizens cannot earn tax and work simultaneously; assignments remain feasible; corruption spares tax/priests; fractional carry does not create resources; warehouse overflow is a sink; concurrent spending cannot overdraw treasury.
3. **Transfers/concurrency:** two donors crossing one threshold, two hex claims, overlapping expansions, colony-cap race, double trade acceptance, group split/merge, cargo delivery retry and multi-participant blockade rights.
4. **Encounters:** golden line-order/morale/formation scenarios, pinned rules, deterministic retries, manual tactics at the cutoff and conserved participants/cargo. No need to test every constant in isolation.
5. **Vision:** moving-observer crossings, brief fast transit, route revision invalidation, guessed target IDs, expired reports, permission revocation and subscriber reconnect. Assert forbidden fields are absent from serialized payloads, not merely hidden in UI.
6. **Blueprints:** AST save validation, stale observation, action gates, wait continuation, trigger cascade budgets, exact failure logs and manual override racing an automated action.
7. **Operations:** migration against populated snapshots, restore plus timer rebuild, outbox duplication, payment reconciliation and backward-compatible rolling deploy.
8. **Mobile:** low-end browser rendering, touch map control, reduced motion, keyboard/reader navigation, background throttling and reconnection after sleep.

Run focused tests per change, full critical invariant suite before merge, concurrency/recovery and load scenarios before releases affecting those paths. CI publishes timings, DB query counts and invariant failures. “AI says done” and a green UI build are not acceptance evidence.

### 6.4 Backup, restore and world rollback

Initial public targets: **RPO 15 minutes for provider-local database incidents, RTO two hours**, conditional on successful measured PITR drills. Render's documented latest-ten-minute restore exclusion means acknowledged progress can still be lost. **Provider/region-loss fallback: RPO 24 hours and RTO four to eight hours** from daily independent logical exports; verify these on a realistic data set before advertising them. If money or players require tighter objectives, pay for more frequent independent exports/replication and retest rather than quietly promising them.

Keep daily independent exports for 14 days, weekly for eight weeks and monthly for three months initially; adjust to storage costs and lawful retention. These are proposed operating policies. Encrypt exports, verify checksums/manifests and store content versions, world seed, schema version and simulation build reference with each. Use consistent PostgreSQL snapshots, not a live filesystem copy. Back up auth configuration references and key-recovery material securely; never dump secrets into a public artifact.

A monthly restore drill creates an isolated DB, disables email/payments/outbox dispatch, loads a backup, checks counts/invariants and reconstructs jobs/spatial indexes. Measure restore and catch-up duration. Delete drill resources afterward. Alert if no successful independent export exists within 26 hours.

**Incident/rollback procedure:**

1. Enter maintenance; stop gameplay writers, new commands and external-effect delivery. Record last acknowledged watermark and incident time.
2. Preserve the damaged database read-only where possible. Restore to a new database, never over the only evidence.
3. Validate schema/content versions and integrity. Replay only a verified surviving journal; do not manufacture missing post-backup actions.
4. For a game-only rollback, restore world state without rolling back identity, bans, account recovery or billing. Although schemas may share an instance, the restore tool must preserve/merge current non-world records before cutover. If current records are unavailable, reconcile within the documented disaster RPO and invalidate sessions as appropriate.
5. Payment ledger/provider records remain authoritative. Reconcile grants/refunds by unique payment IDs. Never charge again or resend old purchase emails merely because the game world was restored.
6. Increment world epoch and fencing, invalidate cached/client cursors and obsolete sessions as needed, reconcile outbox delivery and resume with an explicit player notice.

Short process outages normally catch up in logical time with deterministic offline policies; command intake is gated while backlog is material. A prolonged incident requires a pre-published, uniformly applied emergency pause policy: owner declares a single world-wide pause interval and shifts affected future deadlines consistently. It must not selectively help one battle or empire. Show the pause in game time and audit it. Rollback, catch-up and a declared pause are distinct tools; do not call a rollback “compensation.” Never restore one town from an old snapshot after it traded with others.

### 6.5 Admin tools required before public launch

World health/watermark and queue dashboard; entity/time inspector with authorized data; command/idempotency lookup; blueprint run explanation and disable controls; safe content publishing; account bans and session revocation; chat reports/mutes; audited compensation through normal ledger commands; pause/resume; backup status; isolated restore verification; payment reconciliation; and privacy export/deletion workflows.

No raw “set warehouse to any number” tool as the normal support path. Administrative changes require reason, actor, before/after summary, operation ID and audit. Require MFA and least privilege. High-impact production actions need explicit confirmation and a second reviewer when one is available. With a solo owner, use a delayed execution window and a clear cancel path instead of pretending two-person review exists.

## 7. Human setup and outside work

**Legend:** **Human** means account identity, consent, billing, legal judgment or dashboard approval that AI cannot own. **AI prepares** means files, instructions, validations and commands are generated and executed in the approved development environment. Dashboard labels may change; the deliverable includes a tested setup guide rather than assuming exact button wording forever.

### A. Required before the AI can run the project locally

1. **Human:** approve access to this repository/workspace and choose one dev account/provider; create a GitHub account and private repo if absent, enable MFA, save recovery codes. **AI prepares:** repository scaffold, ignore rules, contribution/agent instructions and secret scanning.
2. **Human:** authorize the coding assistant and its spend limit; approve the selected models/data policies. No need to open five model accounts. **AI prepares:** task contracts, budgets and evaluation harness.
3. **Human:** if no Node runtime exists locally, use its official GUI installer and approve any system permission prompt. No shell scripting is expected of the owner. Browser-only alternative: create a Codespace from the generated dev-container configuration and accept its billing/usage policy. **AI prepares/runs:** package install, scripts, tests and local launch. Codespaces runs development remotely, not on the physical PC; this distinction is explicit.
4. **Human:** create a separate development PostgreSQL project, for example Supabase Free or Neon Free; choose region, store the generated password and copy the connection URL into the ignored local environment file. Never reuse the future production database. **AI prepares:** `.env.example`, schema, migration/seed commands and connection checks. Local engineer-managed PostgreSQL is optional.
5. **Human:** approve the fixed local administrator/test identities and development-only auth mode. **AI prepares:** seeded world, fake/test email adapter, deterministic fixtures and a one-action run task. Public DNS, paid auth providers and payment accounts are not required for local development.

### B. Required before a public URL exists

6. **Human:** create Render account with MFA, connect only the intended GitHub repo, select region/workspace plan and attach a payment method for the persistent topology. **AI prepares:** deploy blueprint, pinned runtime, builds, health checks and migration job.
7. **Human:** approve paid PostgreSQL size/storage and same-region API/worker services; or explicitly select the combined cheaper topology. Confirm the DB is not a 30-day free instance. **AI prepares:** role creation/migrations and least-privilege connection configuration. Owner copies approved connection URLs/secrets to the dashboard, not to chat or Git.
8. **Human:** fill environment values: database runtime/migration URLs in their separate scopes; auth/session secret; public app/API origins; world ID; content release; email test mode; and enabled/disabled feature flags. **AI prepares:** validation that refuses to boot with missing/unsafe production settings. The owner does not manually invent deploy commands.
9. **Human:** deploy the static site and backend from the connected repo, approve generated migration/deployment actions and record provider URLs. **AI verifies:** HTTPS, login flow, health, worker heartbeat, durable restart and hidden-field filtering. A provider subdomain is enough for an initial URL; custom DNS is not yet mandatory.
10. **Human:** decide whether the URL is an invite-only preview or a persistent beta. **AI prepares:** invite gate, maintenance banner and sign-up limits. A public URL is not permission to enable payments or unrestricted registration.

### C. Required before real players and money

11. **Human:** register/renew a domain, enable registrar MFA/auto-renewal, point DNS to the generated app/API records and approve managed TLS validation. **AI prepares:** exact records and verifies the resulting certificate/origin setup. No manual certificate administration.
12. **Human:** open Resend or chosen transactional-email account, verify sending domain, publish SPF/DKIM and a suitable DMARC policy, supply a scoped API key, set sender/support/reply addresses and obtain sending approval. **AI prepares:** templates, adapters, bounce handling and test checklist. OAuth is optional; if enabled, the human creates the provider app, verifies ownership/consent and copies client ID/secret and exact callbacks.
13. **Human:** create Cloudflare/R2 account, accept storage billing, create a private backup bucket and scoped credentials, select retention and protect the encryption recovery key. **AI prepares:** export/encryption/upload job and restore tooling. Human confirms a successful independent restore, not just a green upload.
14. **Human:** create monitoring/error accounts if used, supply scoped keys, choose incident email/phone destination and test an alert. **AI prepares:** redaction, heartbeats and lag/backup alarms. The owner must actually be reachable during a launch.
15. **Human:** set billing alerts/limits for host, database, object storage, email and AI tools; check where caps are soft. Approve rollback/drill spend. **AI prepares:** estimated bill dashboard, quota alarms and safe degradation controls.
16. **Human:** accept privacy/terms/cookie/retention policies with competent jurisdiction-specific advice; identify controller/contact, subprocessors, data region, access/deletion process and breach contact. Decide age screening/parental-consent requirements. A “13+” label is not a substitute for child-privacy compliance. **AI prepares:** draft pages, consent/version records and data-subject workflows; human/legal approval remains necessary.
17. **Human:** review game content/age-rating declarations for distribution jurisdictions, asset/font licences, accessibility, community rules, moderation/reporting and appeals. Recruit a named moderator/support contact even if it is the owner. **AI prepares:** moderation tools, report queues and accessibility checks.
18. **Human:** approve monetization and fairness rules before enabling a store. Create payment-provider merchant account, complete identity/business/tax/payout checks and decide refunds, VAT/sales tax and chargeback handling. Supply separate test/live keys and dashboard webhook secret. **AI prepares:** hosted checkout integration, signature/idempotency checks, entitlement ledger, reconciliation and test-mode evidence. Keep payment-card data off the game servers.
19. **Human:** approve evidence from load, migration, hidden-information and recovery tests; rehearse maintenance/restore in a dashboard; appoint an incident owner and backup contact. **AI prepares:** release checklist and versioned runbook. No self-approval of production by the coding agent.

### D. Optional later

Paid workspace/team access, enhanced PITR/availability, second region, new OIDC providers, email volume upgrades, stronger observability, separate notification service, new worlds and an independent assurance review. AI supplies plans and configuration; human approves accounts, jurisdiction changes, billing and access grants.

**If choosing a VPS against this recommendation:** a human/operator must additionally create the server, arrange SSH/access recovery, configure firewall and privileged access, install/update OS/runtime/PostgreSQL/proxy, configure TLS renewal, secure disks/secrets, automate off-host backups, monitor capacity and test disaster replacement. That operator needs recurring responsibility, not a one-time AI script. The $15–70 managed launch paths above replace these tasks with dashboards; the extra cash is buying operations, not unnecessary scale.

## 8. Build sequence

Build vertical slices with real persistence and failure tests, not a convincing mock client followed by a rushed backend. The following are milestones, not a 200-item backlog or a promise that AI removes product ownership.

| Stage | AI builds | Human does | Done-condition |
|---|---|---|---|
| 1. Decisions and runnable foundation | Requirement-to-wiki map; architecture records; pnpm workspace; client/API/worker entry points; contracts; dev auth; PostgreSQL migrations; CI; seeded tiny world; env/deploy templates. | Approves core rule contracts and data region; creates dev/GitHub/model accounts and supplies dev credentials. | A clean checkout runs through the generated task; CI passes; one test account sees a seeded town; no production secrets in source. |
| 2. Durable economy/time vertical slice | Assignments, taxes/materials, treasury/research bank, population/wine boundaries, one building operation with distance delay/rush, inbox/jobs/journal, fencing and idempotency. | Approves rounding, growth, delay, insolvency and manual-priority rules; reviews explainable sample outcomes. | Queue an operation, disconnect, terminate/restart worker, advance time and retry command: exactly one effect; long/short simulation agree; no negative/resurrected resources. |
| 3. Shared world and actual logistics | Hex generation/claims, colonies, shared mines, infrastructure, trade escrow, hull fits, visible loading/routes, moving upkeep, observations and filtered map. | Chooses map/resource grouping, territory expansion policy, trade-loss liability and visibility rules. | Two users cannot claim the same footprint or double-spend donations; a shipment moves between real inventories; a rival sees it only in legal vision; brief crossings are detected. |
| 4. First-class automation | Typed catalogue/AST, basic visual editor, event/schedule/wait execution, quotas, explanations, manual override and saved advisor presets. | Tests common unattended workflows and decides limits/consent behaviour. | A multi-day virtual-time scenario continues while all clients are offline; manual takeover reliably suppresses conflicting pending automation; no unauthorized parameter is readable. |
| 5. Encounters and society integration | Land/harbour/open-sea state machines, tactics/pursuit/splitting, blockade/occupation rights, agents, research/government, alliances/treaties, espionage and miracles. | Approves unresolved numbers and rule semantics; playtests reports and information boundaries. | Golden wiki scenarios pass, round retry never duplicates results, all three encounter types work, and society modifiers apply to correct targets and times. No paid features required. |
| 6. Closed beta and operating tools | Persistent managed deploy, admin tools, alerts, independent backups, restore UI/workflow, minimal chat/reporting, mobile/assistive UX and reproducible load test. | Completes player-facing legal/email/domain/backup steps; invites roughly 20–50 testers and owns support. | At least a week of representative operation without unexplained state divergence; successful isolated restore and restart/catch-up drill; measured event and API budgets at reference load. |
| 7. Public launch, initially capped | Hardened auth/abuse limits; release/migration gates; privacy export/deletion; capacity dashboard; payment integration only if approved; cost controls and player notices. | Signs off evidence, moderation and incident rota; approves live merchant account/terms if needed; opens registrations in batches. | No unresolved duplication/hidden-information defects; no known critical release blockers; tested production-like restore meets published targets; spending and incident alerts reach a human. |
| 8. Post-1,000 measured growth | Worker/API separation if still combined; query/index improvements; compute upgrades; optional SSE/fan-out; partitioned retention; multi-world deployment support if warranted. | Reviews actual player/load definitions, bills and service objectives; approves upgrades and any new-world policy. | Twice the forecast peak passes with headroom; lag stays bounded; upgrade and downgrade/cutover procedures are tested; no forced rewrite at player 1,001. |

A limited beta may deliberately disable incomplete features, but must say so. The completed architecture and launch scope still support all required systems; deleting open-sea tactics or player-authored automation to claim completion would violate the product. Build these early enough to expose their scheduling and information constraints.

### Release mechanics

Every release records source commit, schema version, simulation build and content hash. CI builds an immutable artifact. Test the migration on an isolated recent sanitized snapshot; run invariant checks; approve a maintenance window when needed. Execute one locked migration job, deploy compatible API/worker, verify lease ownership and watermark, then reopen traffic.

Roll back application artifacts only while the schema/content remain compatible. Destructive migrations use expand/backfill/contract across releases and require a proven forward repair or restore path. Never assume reverting Git undoes a database migration or a published economy effect. After release, verify alerts, queue growth, auth, one harmless command and backup completion.

### Later scale-up without premature distribution

1. Keep one primary PostgreSQL database and one ordered world writer while they meet budgets. Increase instance resources before distributed consistency.
2. Scale read-only API replicas behind the host's routing with shared DB sessions and explicit pool caps. Notifications use a durable cursor/outbox; no sticky-memory authority.
3. Separate expensive pure calculations from database orchestration only with input-version validation. Partition or archive old journals, messages and completed jobs; preserve replay/recovery retention requirements.
4. Use a read replica only for stale-tolerant analytics or public summaries. Never authorize spending, vision, current capacity or a battle decision from replication-lagged state.
5. When one world reaches the measured ordered-writer ceiling, open another independent world with its own lease/database. Route accounts by world; share identity/billing carefully. Cross-world goods transfer is absent unless specifically designed.
6. Partition one existing world only after evidence justifies it. Geographic partitions still interact through voyages, empire treasuries and shared battles; they need durable transfer/ownership protocols. That is a separate architecture project, not a checkbox in the launch plan.

## 9. Risks and rejected options

| Risk | How it fails | Mitigation and release evidence |
|---|---|---|
| Timer lateness or wrong chronological ordering | New commands overtake old effects, or idle worlds never progress. | Durable deadlines, watermark, one ordered world writer, lag alerts and forced-restart/catch-up tests. No request-only simulation. |
| Duplicate goods, units or grants | Retries run a transition twice; split groups reuse cargo; webhooks repeat. | Atomic ledger changes, unique operation/round/event IDs, conservation properties and crash-between-steps tests. |
| Treasury integration error | Remote moving groups drain gold at the wrong rate, or corruption taxes the wrong outputs. | Explicit typed modifiers/rate epochs, depletion boundaries and wiki-derived golden scenarios. |
| Hidden-information leakage | Full routes, DB subscriptions, log text or stale reports expose rival state. | Server-filtered DTOs and subscriptions, common observation grants, no client DB access, serializer tests and authenticated caching isolation. |
| Blueprint runaway or unfair priority | Cascades monopolize worker; queued rules overwrite manual input; silent throttling punishes absence. | Deterministic budgets/fair queues, dependency subscriptions, generation-based override, readable logs and published limits. |
| Spatial workload explosion | Busy lanes create too many pair checks or long range queries. | Swept spatial index, bounded viewport/candidate instrumentation, measured hotspot tests and route revision invalidation. Optimize without secretly reducing visibility rules. |
| Shared hot rows | Donations, empire spending or large encounters cause lock contention. | Stable locking order, short transactions, aggregate rate projections, backoff and instrumentation. Keep the single writer until more complex concurrency is proven. |
| Cheap/free managed tiers | Pause, expiration, quotas, noisy neighbours, credit/card failure or transfer overage stops the world. | Paid persistence floor, alerts, tested independent exports, explicit capacity assumptions and documented provider replacement. |
| Single region/process availability | Provider incident or deploy halts play. | Honest recovery targets, independent backups and global outage policy; later pay for better availability. “Managed” does not mean multi-region failover. |
| Backup illusion | Upload succeeds but backup cannot restore or lacks content/key dependencies. | Consistent exports, manifest/checksum, protected keys, monthly isolated restore and measured RPO/RTO. |
| Bad content release | Rate change applies retroactively or breaks saved blueprints and encounters. | Validated immutable releases, effective times, pinned accepted operations and migration/rollback preview. |
| AI implementation drift | Different agents invent conflicting rules or accept their own weak tests. | Source-mapped tasks, one lead/plan, protected branches, independent reviews and behavioural acceptance evidence. Owner still decides unresolved rules. |
| Client/database direct access | Browser bypasses authority, queries hidden rows, abuses subscriptions or races writes even with UI disabled. | No gameplay database credentials/endpoints in browser. Internal DB roles deny public access. If Supabase is chosen, disable exposed gameplay access and apply deny-by-default RLS as defence in depth, not as the simulation engine. |
| Browser/XSS/session abuse | Script reads tokens or sends unauthorized commands; malicious chat becomes executable HTML. | HttpOnly sessions, CSRF/Origin validation, output escaping, CSP, bounded content and dependency updates. No trusted HTML from players. |
| Account farming/spam | Enabled offline rules and chat amplify cheap-account abuse. | Account/email verification, per-account/world quotas, graduated friction, anomaly flags and human appeals. Do not assume shared IP means cheating. |
| Data retention and minors | Indefinite chat/journals/backups conflict with privacy commitments. | Defined retention, pseudonymization/deletion workflow, access control and jurisdiction-specific approval. Age label alone is insufficient. |
| Monetization before recovery is ready | Rollback loses entitlements or retries charge twice. | Hosted checkout, external payment reconciliation, separate billing scope and store disabled until recovery tests pass. |

### Rejected as launch defaults

- **Per-second writes for every town/ship:** high write amplification and no player benefit over rate integration/interpolation.
- **In-memory-only timers:** process restarts would erase the schedule.
- **Client-authoritative economy or combat:** tampering and synchronization errors become fundamental design defects.
- **Client-side filtering of secret data:** data already delivered to a browser is not secret.
- **Unrestricted user scripts:** unnecessary execution, resource and fairness risks. The wiki explicitly asks for a bounded vocabulary.
- **Firestore listeners as the simulation architecture:** convenient UI binding does not solve shared transactional state or affordable offline automation.
- **SQLite on free/ephemeral PaaS storage:** eventual data loss is expected, not an exceptional incident.
- **Redis as the only timer/inventory store:** avoid a second durability problem when PostgreSQL already owns the effect.
- **Kubernetes, Kafka and per-domain microservices:** operational cost and distributed invariants exceed the team's needs.
- **Full event sourcing/CQRS everywhere:** retain a useful audit/replay journal, but do not require a generic event platform to change a building level.
- **All-purpose scheduled serverless ticks:** runtime/schedule quotas and per-check billing fight the persistent workload. Use functions for independent ancillary tasks instead.
- **A browser game-engine export by default:** high payload and tooling complexity for a mostly form/map-based experience.
- **Generative AI inside authoritative gameplay:** nondeterministic outcomes, latency and recurring inference cost are incompatible with reliable replay and transparent fairness.
- **“Free until exactly 1,000 players”:** provider charges follow compute/storage/traffic, not that product milestone. Measure and budget honestly.

## 10. Decision summary

### Recommended launch stack

**React + TypeScript + Vite, optional PixiJS map, Fastify on Node LTS, pure deterministic TypeScript rules, PostgreSQL durable inbox/jobs/outbox, Drizzle/SQL migrations, Better Auth, Render managed deployment and PostgreSQL, Resend email, independent encrypted R2 backups, and basic provider/error/heartbeat monitoring.** One modular monolith, normally deployed as static client + API + one ordered worker. Start public operation in the roughly **$35–70/month** band; optimize against measured load, not a blanket capacity promise.

**Cheaper fallback:** combine API and worker in one paid service with the smallest tested paid PostgreSQL plan, roughly **$15–35/month** including basic operating allowances. Free hosting remains for disposable previews/development. Supabase Pro plus Render is the managed alternative when integrated auth/tooling is worth the extra cost. No recommended path requires the owner to SSH or administer Linux.

### Recommended post-1,000 stack

Keep the same domain model, PostgreSQL transactions and modular monolith. Separate API/worker if still combined; improve indexes/pools and scale compute. Add SSE/notification fan-out only when necessary, partition old operational records and move public assets if bandwidth dictates. Budget roughly **$100–450/month** for the stated 1,000–5,000 registered-player envelope. Introduce independent worlds before distributing one world's economy. Do not switch stacks merely because registration crosses 1,000.

### The three decisions that matter most

1. **PostgreSQL plus durable, ordered, idempotent server authority.** Timers, conservation and information grants are the product's trust foundation; no browser or retry can bypass them.
2. **Hybrid simulation and first-class bounded automation.** Integrate between real boundaries, index only active movement and run player rules through the same permissions/actions as manual play. Never make being online the condition for a functioning empire.
3. **Accept a small managed reliability floor and prove recovery.** Prefer dashboard deployment, paid persistence and independent restore tests over a superficially free stack that sleeps or loses the world.

### Top five AI models and roles

As of **22 December 2026**, recheck every few months:

1. **OpenAI GPT-6.3 Astra:** lead architecture, hard consistency work and high-risk review.
2. **Anthropic Claude Opus 5.6:** primary bounded implementation and independent code review.
3. **Google Gemini 4 Carbon:** long-context wiki reconciliation, visual/browser review and scenario discovery.
4. **DeepSeek V4.1 Flash 1017:** evaluated cost-conscious fixtures, transformations and bounded routine coding.
5. **Mistral AI Mistral 5 Flash:** evaluated open-weight supplier backup and bulk schema/content work.

One plan, one repository, explicit task ownership, tests and protected merges settle disagreements. Start with the lead and one reviewer rather than buying all five. Never use model consensus as a substitute for a transaction or recovery test.

### Human setup that remains necessary

Approve product rules and budgets; create/protect GitHub and chosen AI accounts; provide local Node or browser development workspace and separate dev DB; connect Render and paid production PostgreSQL; enter scoped secrets; configure domain/DNS and authenticated email; create independent backup storage and preserve keys; activate/test alerts and restore; approve privacy, terms, age handling, licences and moderation; complete payment-provider identity/tax setup only if selling; approve production releases and own incident response. AI generates the repository, schema, migrations, simulation, jobs, auth wiring, client, tests, seeds, environment templates, deployment and operating tools. It cannot replace account ownership, legal judgment or operational accountability.

### Open questions before coding the affected contracts

**Blocking foundation decisions:**

- Does the business threshold mean registered accounts, MAU or another measure? What monthly floor is approved for real persistence?
- What are the world speed, time precision, population/growth formula, rounding rule and insolvency/assignment-reduction behaviour?
- What exact same-time event phases, command cutoffs and manual-override durations define fairness? What is the prolonged-outage pause policy?
- Which geography owns shared resources on the continent, satellites and archipelagos? What are initial/expanded territory radii and the conflict policy? Does occupied placement mean an existing town or a new outpost?
- What region, legal audience, retention and recovery objectives will actually be promised?

**Resolve before the relevant gameplay slice, without inventing silent defaults:**

- Which town changes incur distance delay; how is infrastructure maintenance/yield computed; and exactly what can gold rush?
- What defines “friendly” for stationary upkeep versus the nearest **owned** city distance rule? What is the 5–15× curve and how does occupation compose at each mission stage?
- Which fleet types grant vision; what radius, last-known retention and alliance-sharing rules apply; and what enemy speed/route details are visible?
- What interception eligibility, round tactics, stalemate duration, escape-tile choice, pursuit and fit-change rules apply? Define them without eliminating the wiki's open-sea system.
- How are trade gold escrow, cargo loss, blockade interruption, capacity overflow and buyer/seller liability settled?
- What colony/occupation reservation and refund policy applies when an arrival can no longer complete? How exactly does occupation cancellation interact with allied forces?
- What agent event distributions, trait/age tables, replacement policies and irreversible-action consents are approved?
- Which blueprints/parameters/actions ship first; what quotas are fair; how long are decision logs retained; and how is idle-account simulation handled without punishing ordinary offline play?
- Which faith/temple activity rules, cooldown stacking and government modifiers remain undefined numerically?
- Will premium add builders or alter any timers? May it affect a visible voyage? The wiki leaves this open. No launch architecture should quietly sell an exception to vision, governance, resource or automation pillars.
- Is the first world permanent, seasonal or eventually resettable; how will migration, abandonment and account deletion preserve other players' transactions?

**Closing decision:** build a small, managed, transactionally correct world first; make automation and visible logistics part of that foundation; pay a modest reliability floor; and scale the proven architecture only when real measurements require it.
