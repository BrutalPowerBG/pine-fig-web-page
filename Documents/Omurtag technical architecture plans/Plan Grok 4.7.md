# Omurtag technical architecture plan

Working engineering plan for a persistent browser MMO. Design source of truth is the Omurtag wiki. Numbers in the wiki that are still being tuned stay data, not code.

This revision assumes three constraints together:

- a team of one to three people, or an AI builder plus one owner
- a world that must keep running while players are offline
- the owner will do **dashboard setup only**: accounts, projects, keys, billing, DNS. The owner should not have to administer Linux, install Postgres, or patch a VPS

Launch cost should stay near zero until the game has more than 1000 players. After that, cost may rise on a planned path. Less human setup usually means a managed service. That trade is accepted here.

---

## 1. Requirements and load model

### 1.1 What the server must keep true

Omurtag is an asynchronous real-time strategy game. A session is a handful of decisions. The world is a calendar of timers.

The architecture has to support:

- Persistent capitals and colonies. A colony is a full town. Gold is one empire treasury. Wood, wine, marble, crystal, and sulphur sit in the town that holds them until a ship moves them.
- Shared landmasses with private towns. Players choose a hex. Settlement locks several rings of nearby hexes. City upgrades lock more. Distance to resources creates infrastructure, maintenance, reduced yield, and delayed town changes unless gold rushes the clock.
- Shared island mines and one luxury per island. Warehouses stay private.
- Gold against labour. Citizens pay tax or work, study, or pray.
- Timers for buildings, training, research, marches, loading, sailing, fifteen-minute battle rounds, miracles, occupation, blockade, and espionage.
- Visible sea logistics. Ships load, then travel a drawn route. Mixed groups move at the slowest member. Same-island marches walk. Fleet vision reveals other ships. Battleships pirate traders. Escorts make capture harder. Blockades close harbours.
- Land and harbour combat in formation lines and fifteen-minute rounds. Missions: pillage, occupation, blockade. Agents lead stacks.
- Hidden information, spies, alliances, treaties, miracles, governments, corruption, palace caps, double occupation upkeep.
- Player-authored rule blueprints: limited blocks, server-evaluated, logged, unable to break pillars.
- Server authority. The client draws. The server decides.

### 1.2 Player counts

Do not plan from “1000 players” as one number. Separate:

| Band | Meaning | Planning use |
| --- | --- | --- |
| Registered accounts | Ever created | Storage, auth, backups |
| Monthly active (MAU) | Logged in during 30 days | World size, support load |
| Daily active (DAU) | Logged in during 24 hours | Peak request rate |
| Concurrent online | Connected right now | Realtime connections, map queries |

Working assumptions for a first world:

| Stage | Registered | MAU | DAU | Concurrent |
| --- | --- | --- | --- | --- |
| Closed alpha | 20–50 | 20–40 | 10–30 | 5–15 |
| Launch, under 1000 | 400–1000 | 200–600 | 80–250 | 20–80 |
| After 1000 | 1000–5000 | 600–2500 | 250–1000 | 80–300 |

A Travian-like game is click-sparse. Most cost is not concurrent users. Most cost is **keeping the world honest while nobody is looking**: timer jobs, catch-up simulation, blueprint evaluation, backups, and logs.

### 1.3 What actually costs money

Under 1000 players, the expensive items are usually:

1. A backend that never sleeps.
2. Database size, reads, and writes.
3. Off-site backups.
4. Domain, TLS, and client bandwidth.
5. Time spent restoring a broken world.

Database *software* can be free. A database that stays awake, keeps backups, and does not pause is the real bill.

Writes that matter:

- Player actions: assign workers, queue a building, send a fleet, save a blueprint.
- Timer completions: building done, ships arrive, battle round resolves.
- Shared island updates: mine donation, hex lock, miracle faith.
- Blueprint runs and their logs.

Reads that matter:

- Town screen, island screen, empire overview.
- Map and visible ships.
- Reports, mail, alliance pages.

### 1.4 Hardest technical problems

1. **Time.** Production, happiness, research, upkeep, and population must stay correct if a town is untouched for two days.
2. **Exactly-once outcomes.** A fleet must not arrive twice. A pillage must not pay twice. A blueprint must not queue the same building twice.
3. **Shared island state.** Two players donating to the same mine, or founding on nearby hexes, must not corrupt locks or levels.
4. **Vision.** Other players’ ships are visible only inside fleet vision. The server must not leak hidden routes to the client.
5. **Blueprints.** Offline automation is a fairness feature and an abuse surface. It needs a sandbox, rate limits, and a log.
6. **Hex territory.** Lock rings, upgrades, razing, and infrastructure distance are concurrent map writes.
7. **Combat clock.** Fifteen-minute rounds must resolve even if both players are offline, including morale, reserves, and surrender.
8. **Managed free-tier traps.** A paused project, a database that scales to zero, or a host that cannot run scheduled jobs will freeze or lose the world.

Cheap implementation rule: if a player-facing rule can be derived from timestamps, derive it. Store events and due times. Do not simulate every town every second.

### 1.5 Who does the work

| Role | Does |
| --- | --- |
| AI | Repo, schema, migrations, simulation, jobs, client, tests, seed data, env template, deploy config, setup notes |
| Owner | Create accounts, click through service dashboards, copy keys, connect GitHub, add billing and budget alerts, point DNS, publish privacy/terms |

If a step needs SSH, package installs, or certificate files, it is the wrong launch step for this owner.

---

## 2. Architecture options

### 2.1 Monolith, modular monolith, microservices

| Option | Pros | Cons | Under 1000 | After 1000 | Dashboard-only owner |
| --- | --- | --- | --- | --- | --- |
| Single monolith, mixed code | Fastest to start | Becomes unmaintainable | Prototype only | Poor | Easy to generate, hard to keep |
| **Modular monolith** | One repo, clear module walls, AI can scaffold it | Needs discipline | **Best** | **Still best** | **Best** |
| Microservices | Independent scale | Auth, retries, partial failure | Too much ops | Only if one module is proven hot | Poor |

**Recommendation:** modular monolith. Split *functions* later (player commands vs timer worker) before splitting *products*.

### 2.2 Simulation: tick, event/timer, hybrid

| Option | Pros | Cons | Under 1000 | After 1000 |
| --- | --- | --- | --- | --- |
| Tick every town every second | Simple mental model | Wasteful, noisy, hard to catch up | Unnecessary | Harmful |
| Pure event/timer | Cheap, matches the design | Hourly rates need catch-up math | Good | Good |
| **Hybrid** | Lazy catch-up for rates; scheduled jobs for discrete events | Two mechanisms to test | **Best** | **Best** |

**Recommendation:** hybrid.

- Continuous values use `last_simulated_at` plus rates. On any read or write, the town is caught up to now.
- Discrete events live in a jobs table: building complete, training complete, fleet arrives, battle round, miracle ends, blueprint wait expires.
- Blueprints run when a relevant event fires, and on a coarse schedule for checks that are not event-tied.
- A managed cron wakes a worker every minute. The worker claims due jobs. The world does not need a machine the owner logs into.

Downtime rule: after a pause or failed deploy, the worker claims overdue jobs in due-time order and catch-up uses the real clock.

### 2.3 Database

| Option | Pros | Cons | Under 1000 | After 1000 | Dashboard-only owner |
| --- | --- | --- | --- | --- | --- |
| SQLite on a VPS | Almost no DB admin | Owner must run a server | Fine technically | Weak | **Poor fit** |
| Self-hosted PostgreSQL | Strong transactions, cheap VPS | Linux, backups, upgrades | Strong technically | Strong | **Poor fit** |
| **Supabase Postgres** | Real Postgres, Auth, dashboard, SQL migrations, backups on paid plan | Free projects pause after a week of low activity; Pro is about $25/month | **Best launch default** | Good until compute is the limit | **Best** |
| Neon Postgres | Real Postgres, branching, UI | Free compute scales to zero after 5 minutes and has a monthly hour cap; always-on needs a paid plan plus a separate API host | Good database, incomplete product | Good | Good if paired with a host |
| Firebase Firestore | Very AI-familiar, Auth + Hosting in one console | Document model is a weak fit for ledgers, hex locks, and reports; scheduled functions need Blaze billing; read quotas punish map/vision queries | Easy prototype | Cost and query pain | Easy, weaker game fit |
| Other document stores | Flexible JSON | Same integrity problems | Poor primary store | Poor | Mixed |

**Recommendation:**

- System of record: **PostgreSQL**, hosted by **Supabase**.
- Local development: Supabase local stack or a Postgres URL. The AI can generate this. The owner does not install Postgres by hand if the AI’s local path uses the hosted project or a one-command local stack.
- Do not use Firestore as the system of record for this game.
- Do not put the service-role key in the browser.

Why Postgres still wins under dashboard setup: hex locks, warehouse ledgers, and job claiming need transactions. Supabase gives that without a VPS.

### 2.4 Hosting and backend shape

| Option | Pros | Cons | Under 1000 | After 1000 | Dashboard-only owner |
| --- | --- | --- | --- | --- | --- |
| One cheap VPS | Always on, lowest cash | SSH, TLS, patches, deploys | Cheapest cash | Scale vertically | **Reject for this owner** |
| **Supabase + static host** | UI setup, Postgres, Auth, scheduled functions | Free-tier pause and size limits; Pro cost | **Best** | Good | **Best** |
| Firebase all-in | One console, AI knows it well | Firestore + Blaze + security rules | Easy, weaker data fit | Read costs grow | Easy |
| Neon + Cloudflare/Vercel | Strong pieces | More accounts, more keys, more glue | Workable | Workable | More setup |
| Sleeping free PaaS | Zero cash | World stops | Reject for production | Reject | Easy and unsafe |
| Kubernetes | Powerful | A second product | Reject | Reject | Reject |

**Recommendation:** Supabase for database, auth, server commands, and the minute worker. Cloudflare Pages or Firebase Hosting for the static client. GitHub holds the repo. The owner connects those dashboards. The AI writes the code.

A persistent MMO cannot honestly be $0 if it must stay online and backed up. Near-zero here means free or cheap managed tiers, not a self-run cluster.

### 2.5 Client transport

| Option | Pros | Cons | Under 1000 | After 1000 |
| --- | --- | --- | --- | --- |
| REST + polling | Simple | Wasteful if interval is short | Good at 5–15 s polls | Still fine for town screens |
| **HTTPS commands + poll or Realtime notices** | Fits managed backends | Need to avoid leaking hidden state through subscriptions | **Best launch** | Still fine |
| WebSockets everywhere | Live feel | More moving parts | Optional | Useful for chat |

**Recommendation:** the client calls server commands. It never writes game tables directly. Ship positions are **not** streamed. The client interpolates from `depart_at`, `arrive_at`, origin, and destination. Live notices can say “your fleet arrived” without broadcasting the ocean.

Supabase Realtime is optional. If used, subscribe only to rows the player is allowed to see.

### 2.6 Client technology

| Option | Pros | Cons |
| --- | --- | --- |
| Server-rendered HTML + a little JS | Simple town screens | Weak for a living hex/sea map |
| React or Svelte SPA | Fits town UI, advisors, blueprint editor | Needs a command API |
| Phaser / full game engine | Map tools | Heavy for forms and tables |
| **SPA for UI + Canvas for the map** | Right split | Two rendering styles |

**Recommendation:** TypeScript SPA. Svelte or React, pick one and stay. Map layer: Canvas 2D first. Town, research, court, and blueprints stay ordinary UI. This is a stack AI tools already generate well.

### 2.7 Server language

| Option | Pros | Cons |
| --- | --- | --- |
| **TypeScript** | One language with the client, JSON content, AI-friendly | Discipline around heavy loops |
| Go | Cheap concurrency | Second language, more owner friction |
| Python | Fast to prototype | Weaker default for a long-lived game server |

**Recommendation:** TypeScript everywhere. Supabase Edge Functions or a small TypeScript command layer. Revisit another runtime only if profiling demands it.

### 2.8 Direct client-to-database vs command API

| Option | Pros | Cons |
| --- | --- | --- |
| Browser writes tables with Row Level Security | Fast to scaffold | Easy to leak vision, skip timers, or duplicate goods |
| **Browser calls server commands; server uses privileged DB access** | Authority, ledgers, anti-cheat | A few more functions to write |

**Recommendation:** command API. RLS may still lock tables so a leaked anon key cannot read the world. Game rules live on the server.

---

## 3. Recommended stack

### 3.1 Launch stack (under 1000 players)

| Layer | Choice | Why |
| --- | --- | --- |
| Repo | GitHub | Hosts connect to it from a UI |
| Client | TypeScript SPA | Town UI, advisors, blueprint editor |
| Map | Canvas 2D | Hexes, locks, routes, interpolated ships |
| Client host | Cloudflare Pages, or Firebase Hosting | Connect repo, get HTTPS, no server admin |
| Commands / simulation | TypeScript server functions on Supabase | Server authority without a VPS |
| Timer worker | Scheduled function every minute | Claims due jobs, runs blueprints |
| Database | Supabase Postgres | Transactions, SQL, dashboard |
| Auth | Supabase Auth, email + password | Dashboard toggle, no custom login server |
| Jobs | Postgres jobs table | No extra broker |
| Cache | None at launch | Postgres is enough |
| Secrets | Dashboard env vars + local `.env` | Owner copies keys; AI writes the template |
| Backups | Supabase daily backups on Pro; manual export on Free | Persistent world needs a restore path |
| Logs | Supabase function logs + a simple admin event table | Enough until player count grows |
| Monitoring | Uptime check, job-lag check, billing alert | Watch the world clock and the bill |
| Content | Versioned JSON for buildings, units, research, map, blueprint blocks | Designers change numbers without rewriting UI |
| Local dev | AI-generated env template; hosted dev project or local Supabase | Owner pastes keys |

Optional at launch: Realtime, Redis, custom SMTP, a custom domain, object storage for portraits.

### 3.2 Cheaper fallback

Closed alpha can stay on **Supabase Free** if:

- the minute worker keeps the project active
- the database stays under the free size cap
- the owner accepts weaker backup guarantees
- the world can tolerate a pause if the worker stops for a week

Firebase is the other fallback if the owner already lives in that console. It is easier to click and worse for this economy. If chosen, game writes still go through Cloud Functions, never through open Firestore rules.

A VPS remains the cheapest cash option and the most human ops. Keep it as a later escape hatch, not the launch path.

### 3.3 Post-1000 stack

Keep the same application. Change quotas, not the design:

1. Supabase Pro, then larger compute if the dashboard shows CPU or disk pressure.
2. Split player commands and the timer worker if one function is slow.
3. Custom SMTP for auth mail.
4. Custom domain on the client host.
5. Object storage + CDN for art.
6. Realtime or a dedicated notice channel if polling is noisy.
7. Read replica only after map and report reads are proven hot.

Microservices stay off the table until one module has a measured, isolated scaling problem.

### 3.4 Why this stack is maintainable, robust, customizable, and AI-buildable

- **Maintainable:** one language, one repo, dashboards instead of servers.
- **Robust:** server authority, Postgres transactions, idempotent jobs, catch-up from timestamps, managed backups on the paid plan.
- **Customizable:** content files and blueprint block catalogue.
- **AI-buildable:** TypeScript, SQL migrations, and hosted functions are a common generation path.
- **Low owner setup:** accounts, keys, Git connect, billing, DNS.

---

## 4. Data and simulation design

### 4.1 Core entities

| Entity | Owns / notes |
| --- | --- |
| Account | Login, sessions, sanctions |
| Empire | Gold treasury, palace, research known, government, alliance |
| Town | Capital or colony, hex, buildings, warehouse, garrison, happiness, corruption |
| Landmass | Type, coordinates, luxury, mine levels, miracle, hex grid |
| Hex | Terrain, obstacle, occupant town, lock owner, lock radius source |
| Fleet / army | Units, cargo, mission, route, slowest speed, assigned agent |
| Job | Due time, type, payload, status, idempotency key |
| Battle | Participants, round, morale, tactics, reports |
| Blueprint | AST, enabled flag, owner, last run, log |
| Agent | Court roster, occupation, age, traits |
| Alliance / treaty | Membership, shared defence, cultural happiness |
| Report / event | What a player is allowed to know |

Gold ledger is empire-scoped. Material ledgers are town-scoped. Every transfer writes a ledger row. Current stock is a cached total that must match the ledger.

The browser receives **views**, not raw tables. A map view contains only what that player can see.

### 4.2 Time

Store UTC timestamps. Never store “minutes remaining” as the source of truth.

Town catch-up:

1. Load town, empire, island modifiers, active miracles, corruption.
2. Integrate production, tax, upkeep, research, happiness, and population from `last_simulated_at` to `now`.
3. Apply warehouse caps and safe amounts.
4. Write new stocks and `last_simulated_at`.

Do this inside a transaction whenever the catch-up is caused by a player action or a job.

Distance delay from hex placement is itself a job: the requested change is stored as pending, then applied when the countdown ends, unless gold rushed it.

### 4.3 Jobs and exactly-once

Each discrete event is a row:

- `id`
- `run_at`
- `type`
- `payload`
- `status` (`pending`, `running`, `done`, `failed`)
- `idempotency_key` unique

Worker loop, every minute:

1. Claim due jobs.
2. Run the handler in a transaction.
3. Mark done, or retry with backoff.
4. Write player-visible events.

Handlers must be safe to retry. Arrival of fleet `F` uses a unique key such as `fleet-arrive:F`. If the job runs twice, the second run sees the fleet already arrived and exits.

Combat rounds schedule the next round only after the current round commits.

A one-minute worker is coarse enough to be cheap and fine enough for a game whose battles already tick in fifteen-minute rounds. Building completion can appear up to a minute late. That is acceptable. Catch-up on the next player action still uses the true timestamp.

### 4.4 Shared mines and hex locks

Island mine level lives on the landmass, not on the town. Donation is a transaction: debit the donor, raise the mine, write an island event.

Hex settlement is a transaction:

1. Catch up the founding empire.
2. Lock the chosen hex and the lock ring for the current city size.
3. Fail if any hex in that ring is already locked or occupied.
4. Create the town.
5. Write territory rows.

City upgrade repeats the lock expansion in one transaction. Razing clears occupation and locks, then writes the report.

Use unique constraints on occupied hexes and a lock table keyed by `(landmass_id, q, r)`. Do not trust the client to know which hexes are free.

### 4.5 Ships, routes, vision

Store:

- origin, destination
- load start, depart, arrive
- cargo, escort ids, mission
- slowest speed

Position at time `t` is interpolation. The client draws the route. The server uses the same formula for vision and piracy.

Vision query, for one player:

1. Find that player’s fleets and their vision radii.
2. Find voyages whose interpolated position at `now` lies inside any of those radii.
3. Return only those voyages.

Never send the full ocean to the client and hide ships in CSS. Hidden information stays on the server.

Piracy is a command against a voyage the attacker currently sees. The server re-checks vision at command time.

### 4.6 Blueprints

Store blueprints as a JSON AST of allowed blocks. Do not store player JavaScript.

Interpreter rules:

- Typed parameters from a catalogue.
- Step limit, time limit, and action limit per run.
- Actions call the same command functions as the UI.
- Manual play wins: a player command can disable or override a blueprint.
- Dangerous actions need an explicit enable flag or a fire-rate cap.
- Every run writes a log: rule, check, result, action, failure reason.

Evaluation triggers:

- Domain events (building finished, fleet spotted, spy caught).
- Coarse schedule for standing checks.
- `Wait` blocks enqueue a job.

Blueprints cannot see hidden enemy stats the player cannot see. The parameter catalogue is also an anti-cheat boundary.

### 4.7 Economy integrity

- Catch-up and spending happen in one transaction.
- Warehouse overflow is explicit loss, logged.
- Pillage can take only goods above the safe amount.
- Trade removes goods at load start or at cast-off, and that choice must be one rule everywhere. Recommended: reserve at order, remove at cast-off, deliver at arrival.
- Combat results apply once, from a battle row, not from a client report.

### 4.8 Module boundaries

Suggested modules:

- `auth`
- `world` (map, hexes, islands)
- `empire` (towns, colonies, gold, corruption)
- `economy` (citizens, mines, warehouses, trade offers)
- `research`
- `military` (armies, fleets, travel, missions)
- `combat`
- `society` (agents, alliances, miracles, espionage, government)
- `automation`
- `jobs`
- `admin`

A module may call another module’s public commands. It may not write another module’s tables. The client may call only public commands.

---

## 5. Cost plan

Figures are ranges for late-2026 managed hosting. They are not quotes. Check the vendor pages before paying.

### 5.1 Near-zero launch topology

```
GitHub repo
  -> Cloudflare Pages or Firebase Hosting  (static client, HTTPS)
  -> Supabase
       Auth
       Postgres
       command functions
       scheduled worker every minute
Owner copies keys into host env vars and local .env
```

No VPS. No Kubernetes. No self-managed Postgres.

### 5.2 Free-tier traps

| Trap | What happens | Rule |
| --- | --- | --- |
| Supabase Free pause | Project sleeps after about a week of low database activity | The minute worker must keep running. Upgrade to Pro before a public world people rely on. |
| Supabase Free size | 500 MB database, shared CPU | Fine for alpha. Watch size before public launch. |
| Neon Free scale-to-zero | Compute sleeps after 5 minutes; monthly hour cap | A timer world would keep waking it and can exhaust the free hours. Poor launch default. |
| Firebase Spark | No Cloud Functions | Cannot run server jobs. Blaze needs a card, even if the bill stays near zero. |
| Firestore daily read/write caps | Map and vision queries burn reads | Another reason not to use Firestore as the world store. |
| Sleeping app hosts | Site works, world clock dies | The worker must live on a scheduler that stays enabled. |

### 5.3 What may be free, and what must not depend on a vanishing free tier

May be free:

- GitHub
- Cloudflare Pages or Firebase Hosting for the static client
- Let’s Encrypt / host TLS
- External uptime ping
- Closed-alpha use of Supabase Free, if the worker keeps it awake

Must not depend on a free tier that sleeps or expires:

- The timer worker
- The database that holds the world
- Backup destination
- DNS

### 5.4 Monthly cost bands

| Players | Likely cash cost | What you are paying for |
| --- | --- | --- |
| 0–100 | $0–25 | Domain optional. Supabase Free may be enough for alpha. Pro is the safer always-on choice. |
| 100–1000 | $25–40 | Supabase Pro for no pause and daily backups, plus domain. Client hosting can stay free. |
| 1000–5000 | $40–120 | Larger Supabase compute, custom SMTP, maybe paid client bandwidth or storage |

The VPS plan can be cheaper in cash and more expensive in owner time. This plan spends a little money to avoid server administration.

### 5.5 First paid upgrades, in order

| Trigger | Upgrade |
| --- | --- |
| Closed alpha is no longer disposable | Supabase Pro, daily backups |
| Auth mail lands in spam or hits free limits | Custom SMTP |
| Players need a real URL | Domain + DNS |
| Database size or CPU warnings | Larger compute |
| Function timeouts on the worker | Split worker batches |
| Art bandwidth | Object storage |
| Support cannot explain a desync | Better logs and an admin timeline, before more hardware |

Set a billing budget alert on day one of any paid plan.

---

## 6. Maintainability and customization

### 6.1 Content pipeline

Keep rules data in versioned files:

- buildings and level curves
- units, speeds, upkeep
- research
- map generation and landmass templates
- hex terrain and obstacles
- blueprint blocks, parameters, and actions
- miracle and government modifiers

The server loads a content version. A world records which content version it is on. Balance changes are a content bump plus a migration note, not a silent rewrite of live towns.

### 6.2 Testing

Minimum automated tests before public launch:

- Town catch-up over long gaps, including warehouse cap and corruption.
- Gold against labour: assigning a worker reduces tax and raises material.
- Shared mine donation visible to a neighbour.
- Hex lock conflict: two foundings on overlapping rings, one fails.
- Fleet travel time from slowest member and island distance.
- Same-island march uses the walk rule.
- Vision: a voyage outside fleet radius is absent from the payload.
- Job retry does not duplicate arrival or pillage.
- Battle round advances while both players are offline.
- Blueprint cannot call an action the UI would reject.
- Blueprint log records a failed check.
- Anon key cannot read hidden fleets or another player’s warehouse.

Add a deterministic simulation harness: given a seed, a content version, and a command log, the world ends in the same state.

The AI should generate and run these tests. The owner should not have to invent them.

### 6.3 Backup, restore, rollback

- On Pro: keep Supabase daily backups, and export a dump before risky migrations.
- On Free: export manually before any public test.
- Quarterly restore drill onto a spare Supabase project. A backup that has never been restored is a hope.
- World rollback is an emergency tool: pause commands, restore, publish an incident note.
- Content mistakes are fixed forward when possible.

### 6.4 Admin tools before public launch

- Find account, empire, town.
- Inspect jobs and force a retry.
- Inspect a blueprint and its log.
- Grant or remove a sanction.
- Read the gold and material ledger for a town.
- Pause new registrations.
- Announce downtime.
- Export a world snapshot.

These can be a simple admin page behind an allow-list of owner accounts. Without them, every support issue becomes a dashboard SQL session.

### 6.5 Customization path for designers

1. Change JSON.
2. Run content validation.
3. Run simulation tests.
4. Deploy to a staging Supabase project.
5. Deploy to live with a content version bump.

If a design change needs a code change, it is a new rule, not a number tweak.

---

## 7. Human setup and outside work

The AI prepares files and a checklist. The owner clicks.

### 7.1 Required before the AI can run anything locally

1. Create a **GitHub** account if none exists.
2. Create a **Supabase** account.
3. Create a Supabase project for development. Choose a region close to the players.
4. Copy into a local `.env` file, using the template the AI provides:
   - project URL
   - anon public key
   - service role key
5. In Supabase Auth, enable email/password. Turn off providers you do not want.
6. Optional but useful: install Node.js LTS if the AI’s local commands need it. This is the one local install that may remain. Prefer the AI using the hosted dev project if that avoids local database setup.

The service role key stays on the server and in local `.env`. It never goes into the client host as a public variable.

### 7.2 Required before a public URL exists

1. Create a **Cloudflare** account, or use Firebase Hosting if preferred.
2. Connect the GitHub repo to the client host in that dashboard.
3. Paste the public client env vars: Supabase URL and anon key only.
4. In Supabase, set the Auth site URL and redirect URLs to the public client URL.
5. Confirm the scheduled worker is enabled and succeeding in the Supabase dashboard.
6. Open the public URL, register a test account, found a town.

### 7.3 Required before real players

1. Buy a domain if the temporary host URL is not enough.
2. Add the DNS records the client host shows. Wait for HTTPS.
3. Upgrade Supabase to **Pro** before inviting people who would be harmed by a pause or a weak backup.
4. Add a payment method and a **budget alert**.
5. Send a test password-reset email. If mail is unreliable, configure custom SMTP in the dashboard.
6. Publish a privacy policy and terms page. The game is 13+, so say what account data is stored.
7. Create the owner admin account and confirm ordinary players cannot open admin tools.
8. Run one backup restore onto a spare project.
9. Decide closed-beta invite rules and whether that world will be wiped.

### 7.4 Optional later

- Google or Discord login
- Custom SMTP brand
- Object storage for portraits
- Status page
- Separate staging project
- Paid support

### 7.5 What the owner should not have to do

- Rent or SSH into a VPS
- Install Postgres, nginx, or Docker by hand
- Renew TLS certificates
- Write cron on a Linux box
- Open database ports to the internet

### 7.6 Legal and store chores outside the code

- Privacy policy, terms, cookie notice if used
- Age gate or 13+ statement
- Contact email for account deletion
- If premium appears later: payment provider account, tax settings, refund policy

The AI can draft the pages. The owner must publish them and own the legal text.

---

## 8. Build sequence

Each step has a done-condition. Each step is split into AI work and human work.

### Step 1. Skeleton

**AI builds:** repo, client shell, Supabase function stubs, env template, content folder, module folders, README with the click-path.

**Human does:** GitHub repo, Supabase project, paste keys.

**Done when:** the client loads and a health command reaches the database.

### Step 2. Accounts and one town

**AI builds:** Auth wiring, capital creation, town screen.

**Human does:** enable email auth, set local redirect URL.

**Done when:** two browsers can log in as different players and see only their own town.

### Step 3. Time and jobs

**AI builds:** catch-up production, building queue, jobs table, minute worker, restart recovery.

**Human does:** enable the schedule in the dashboard and confirm a job ran.

**Done when:** a building finishes after the worker has been idle, once, with the correct stock.

### Step 4. Island economy

**AI builds:** shared saw mill and luxury, worker slider, gold tax, warehouse cap and safe.

**Human does:** nothing beyond testing two accounts.

**Done when:** two towns on one island share mine level and keep private warehouses.

### Step 5. Map and hex settlement

**AI builds:** landmass seed, hex choice, lock rings, distance delay, infrastructure stub.

**Human does:** nothing beyond testing.

**Done when:** a second player cannot found inside a lock ring, and a delayed worker change applies when its countdown ends.

### Step 6. Colonies and government

**AI builds:** palace cap, Governor’s Residence, corruption, imperial gold.

**Done when:** a colony below residence level yields less material and still pays worker opportunity cost.

### Step 7. Travel and sea picture

**AI builds:** loading, routes, interpolation, same-island walk, march upkeep.

**Done when:** a convoy is visible to its owner for the whole trip, and arrival delivers cargo once.

### Step 8. Vision, piracy, escort, blockade

**AI builds:** filtered map payloads, piracy command, escort, harbour close.

**Done when:** a second player sees a foreign trader only inside fleet vision, and a blockaded harbour refuses send and receive.

### Step 9. Combat

**AI builds:** land rounds, harbour rounds, morale, reserves, pillage and occupation outcomes.

**Done when:** an offline defender still receives a correct report after the rounds resolve.

### Step 10. Society layer

**AI builds:** research, spies, agents, alliances, miracles. Pillars first; deepen later.

**Done when:** a spy report can change a raid decision, and a miracle bends one clock for a timed window.

### Step 11. Blueprints

**AI builds:** editor, AST save, interpreter, logs, rate limits, same command gates as the UI.

**Done when:** a blueprint assigns workers while the owner is offline, and a failed check writes a readable log line.

### Step 12. Closed beta

**AI builds:** admin tools, seed world, backup notes, content validation.

**Human does:** Pro upgrade if the world now matters, invite testers, restore drill, privacy page.

**Done when:** the owner can restore yesterday’s world from the dashboard or an export, and one economy incident can be explained from logs.

### Step 13. Public launch under 1000 players

**AI builds:** registration flow, basic moderation flags, status text.

**Human does:** domain, DNS, budget alert, support email, public legal pages.

**Done when:** a new player can found, produce, trade, and survive a first raid without staff editing the database.

### Step 14. After 1000 players

**AI builds:** metrics for job lag, function errors, and slow queries.

**Human does:** approve the next paid compute or SMTP upgrade when a metric trips.

**Done when:** the first scale-up is a response to a dashboard number, not a guess.

---

## 9. Risks and rejected options

### 9.1 Main risks

| Risk | Why it matters | Mitigation |
| --- | --- | --- |
| Timer drift or double resolution | Economy and combat become unfair | Idempotent jobs, transactions, restart tests |
| Client-trusted state | Cheating and leaked vision | Command API, filtered payloads, locked tables |
| Blueprint abuse | Offline automation becomes a bot platform | Limited AST, caps, logs, same gates as UI |
| Hex lock races | Two towns occupy one ring | Unique constraints, one transaction |
| Shared mine grief and bugs | Island politics is the social game | Ledger + island events |
| Free project pause | World clock stops | Minute worker, then Pro before public reliance |
| Service role key in the client | Total compromise | Env split, review, never prefix it as public |
| Backup never tested | One bad migration ends the world | Restore drill |
| Scope | Agents, miracles, fitting, and blueprints can delay a playable loop | Build sequence above; pillars first |
| Premature distribution | Tiny team drowns in ops | Modular monolith on managed Postgres |

### 9.2 Rejected options

| Option | Reason |
| --- | --- |
| VPS as the launch path | Cheapest cash, but the owner would have to administer Linux |
| Microservices at launch | Ops cost exceeds any scale benefit under 1000 players |
| Per-second world tick | Wastes CPU and complicates catch-up |
| Firestore as system of record | Economy, hex locks, and vision queries fit Postgres better |
| Browser writes to game tables | Hidden information and ledgers will leak or desync |
| Serverless with no scheduler | Timers need a clock that stays enabled |
| Kubernetes | A second product |
| Client-side simulation | Breaks fairness and hidden information |
| Player JavaScript blueprints | Unsandboxable, unsupportable, anti-cheat failure |
| Streaming every ship position | Unnecessary writes; interpolation is enough |
| Neon Free as the live world DB | Scale-to-zero and hour caps fight a persistent clock |
| Sleeping free app hosts for the worker | A persistent world must stay awake |

---

## 10. Decision summary

### Recommended launch stack

- GitHub repo
- TypeScript SPA on Cloudflare Pages or Firebase Hosting
- Supabase Auth, Postgres, command functions, and a minute worker
- Hybrid simulation: lazy town catch-up + jobs table
- Canvas map with timestamp interpolation
- JSON content files
- Dashboard keys, budget alerts, and Pro backups before a public world

### Recommended post-1000 stack

Same application. Supabase Pro, then larger compute, custom SMTP, custom domain, then storage/CDN if measurements ask for them.

### Three decisions that matter most

1. **Hybrid time model.** Catch up rates from timestamps; schedule discrete events.
2. **Managed Postgres with a command API.** Integrity without a VPS, and no direct client writes.
3. **Blueprints as a limited server AST.** Pillar 6 stays a feature, not an exploit.

### Human setup the owner must complete

GitHub, Supabase project and keys, email auth, client host connected to the repo, public env vars, worker schedule check, then later domain/DNS, Pro billing, budget alert, mail test, privacy/terms, and one restore drill.

### Open questions before coding

1. One world at launch, or several smaller worlds?
2. Is premium allowed to rush a visible voyage, or only town timers?
3. Exact hex lock radius at founding and after each city upgrade?
4. Are goods reserved at trade order, or only removed at cast-off?
5. How many blueprint runs per hour per account?
6. Closed beta size, and whether that beta world is wiped?
7. Cloudflare Pages or Firebase Hosting for the client?
8. Stay on Supabase Free for closed alpha, or start Pro immediately?
9. Custom domain at closed beta, or only at public launch?
10. Who holds the Supabase owner login and the backup export?

Answer those, then start Step 1.
