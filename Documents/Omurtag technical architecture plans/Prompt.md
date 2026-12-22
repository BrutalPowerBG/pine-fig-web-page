# Omurtag architecture prompt

Paste the block below into each model. It is self-contained. Models do not need the wiki open.

```
You are a senior game-systems architect and technical lead. Produce a technical plan for building and operating Omurtag, a persistent browser MMO city-strategy game. Do not implement code. Do not pick a stack by fashion. Compare the most viable options, weigh pros and cons, then recommend one primary architecture with a cheaper fallback and a later scale-up path.

## Product constraints

- Platform: WEB. Desktop and mobile browsers. No native client required for launch.
- Genre: persistent, asynchronous, real-time MMO. No match clock. The world continues while players are offline.
- Audience: strategists, 4X players, real-time MMO players, automation seekers, people who cannot babysit the game.
- Target age 13–60+. Age rating 13+.
- Competitive references (for load and session patterns, not for cloning): Travian, Tribal Wars, OGame, Grepolis, Gladiatus, Forge of Empires.

## Business and operations constraints

- Until the game has **more than 1000 players**, operating cost should be **near zero or very low**, especially database hosting, backups, and day-to-day maintenance.
- After 1000 players, cost may rise, but only with a planned, reversible scale-up. Do not design a launch stack that only works if a paid managed cluster is assumed from day one.
- The system must be **easy to maintain** by a very small team (assume 1–3 people, not a live-ops department).
- It must be **robust**: persistent world, timers, economy, combat, and player-authored automation must not silently desync, duplicate, or lose state.
- It must be **customizable**: designers will keep changing numbers, rules, map scale, units, research, and automation blocks. Prefer data-driven content and isolated simulation rules over hard-coded UI logic.
- Prefer boring, well-understood technology over novel infrastructure. Avoid vendor lock-in unless the lock-in is cheap, documented, and replaceable.

## Who builds it, and what the human will do

The project should be **almost entirely buildable by AI**, with as little hands-on engineering setup from the owner as possible.

The owner **will** do setup that happens in a website UI, for example:
- creating accounts
- creating a Firebase, Supabase, Cloudflare, GitHub, or similar project
- copying API keys and URLs into a dashboard or a local `.env` file
- connecting a GitHub repo to a host
- adding a payment method and budget alerts
- pointing a domain’s DNS records

The owner should **not** be expected to:
- SSH into a Linux server
- install or patch Postgres, Node, nginx, or Docker on a VPS
- write deploy scripts by hand
- configure TLS certificates manually
- operate Kubernetes or a message bus

If a recommended stack still needs a VPS or command-line work, say so plainly, list every human step, and offer a managed alternative that stays inside dashboard setup.

The plan must include a **human setup checklist**: every outside account, click, key, billing step, domain step, and legal/ops chore the owner must do. Separate:
- required before the AI can run the project locally
- required before a public URL exists
- required before real players and money
- optional later

Also state what the AI is expected to generate: repo layout, schema, migrations, auth wiring, simulation, jobs, client, tests, seed data, env template, and deploy config.

## Game systems the architecture must support

Treat these as requirements, not suggestions.

1. **Persistent towns and colonies.** Each player starts with a capital and later founds colonies. A colony is a full town with its own buildings, workers, warehouse, and garrison. Gold is one empire treasury. Other goods sit in the town that holds them until a ship moves them.

2. **Shared land, private town.** Islands, giant islands, archipelagos, and a continent. Design capacities: small island up to 3 cities, typical island about 8, giant island up to 24 plus satellites, archipelago about 20, continent about 100. Players choose a hex, not a fixed slot. Settling locks nearby hexes; city upgrades lock more. Distance to resources requires infrastructure, maintenance, reduced yield if neglected, and delayed changes unless gold is paid to rush. Natural obstacles matter for defence and offence.

3. **Shared island economy.** Each landmass has a saw mill and exactly one luxury (wine, marble, crystal, or sulphur). Mine levels are shared; warehouses are not. Donating to the mine helps neighbours, including people who did not pay.

4. **Gold against labour.** Citizens pay tax or work, study, or pray. Happiness, tavern wine, museum exhibits, and population growth feed the assignment pool.

5. **Timers everywhere.** One building queue, unit training, research bank, marches, sail times, loading at the dock, fifteen-minute battle rounds, miracle windows, occupation, blockade, espionage. A session is a set of decisions with delayed results.

6. **Visible sea logistics.** Goods and troops leave as ships on drawn routes. Loading is visible. Mixed groups move at the slowest member. Same-island marches walk. Fleet vision reveals other players’ ships in that area. Battleships can pirate traders; escorts make capture harder. Blockades close harbours.

7. **Combat.** Land battles use formation lines and fifteen-minute rounds. Harbour battles exist. Missions include pillage, occupation, and blockade. Agents/generals lead stacks. Morale can end a fight.

8. **Information and politics.** Espionage is paid information. Alliances, cultural treaties, miracles funded by neighbours, governments/constitutions, corruption, palace caps, double occupation upkeep.

9. **Player-authored automation.** Rule blueprints: limited blocks, if/check/event/then, server-evaluated on schedule and on events, readable logs. Manual play always wins. Blueprints cannot break pillars or anti-cheat rules. Almost every major stat should be readable by a blueprint unless there is a hard anti-cheat reason not to.

10. **Anti-cheat and fairness.** Hidden information, fog/vision, timers, and offline automation create abuse surfaces. The server is authoritative.

## What the plan must contain

Write the plan so a small team, or an AI builder plus a non-ops owner, could use it as the first architecture document. Use this structure:

### 1. Requirements and load model
- Separate **registered accounts**, **monthly active**, **daily active**, and **concurrent online**.
- State assumptions for a launch world under 1000 players and for a later world above 1000.
- Estimate what actually costs money: writes, timer jobs, map queries, chat, backups, bandwidth, logs.
- Identify the hardest technical problems (persistent timers, authoritative simulation, vision, automation, shared mines, hex territory, economy integrity).

### 2. Architecture options
Compare at least these families, with pros and cons for Omurtag specifically:
- Monolith vs modular monolith vs microservices.
- Server-authoritative simulation with periodic ticks vs event/timer-driven simulation vs hybrid.
- Relational database vs document store vs hybrid; include SQLite, PostgreSQL, Firestore or another document store, and at least one hosted free/cheap option.
- Self-hosted VPS vs managed backend (for example Supabase, Firebase, Neon + a host) vs cheap PaaS vs serverless.
- REST/polling vs WebSockets/SSE/Realtime for a mostly asynchronous game that still shows ships moving.
- Client: plain web UI vs a game framework. Keep it browser-first.
- AI-buildability and human setup burden for each serious option.

For each comparison, say which option is best **under 1000 players** and which becomes better **after 1000**. Also say which option is best **if the owner will only do dashboard setup**.

### 3. Recommended stack
Name concrete technologies for:
- client
- API / game server
- simulation and timer engine
- database and migrations
- cache / queues if any
- auth
- file/static hosting
- backups
- logs and basic monitoring
- deployment
- local development
- content/data pipeline so designers can change numbers without code deploys if possible

Justify each choice against maintainability, robustness, customizability, cost, AI-buildability, and human setup burden. If a technology is optional at launch, say so.

Also recommend the **best AI models for developing this project**: the top 5 models, each from a **different company**. For each, give its strengths, its weaknesses, and the role it should play (for example lead architect and agentic coder, reviewer, long-context or multimodal work, cheap bulk tests and content, open-weights or self-hostable backup). Say how to split work between them, how to keep them from contradicting each other (one plan, one repo, tests as the referee), and how to cut costs. State the date your ranking is based on, and tell the owner to re-check it, because model rankings change every few months.

### 4. Data and simulation design
- Core entities and ownership (account, empire, town, hex, island, warehouse, fleet, army, battle, blueprint, alliance).
- How time is stored and advanced without ticking every town every second.
- How shared island mines and hex locks stay consistent under concurrent players.
- How ship positions and vision can be derived or stored cheaply.
- How blueprints are stored, sandboxed, rate-limited, and audited.
- How to prevent duplication of goods, units, and combat results.

### 5. Cost plan
- A near-zero-cost launch topology for under 1000 players.
- What is allowed to be free-tier, what must not depend on a free tier that can vanish or sleep.
- Monthly cost bands: 0–100, 100–1000, 1000–5000 players. Use ranges, not fake precision.
- The first paid upgrades, in order, and the trigger for each.
- Call out free-tier traps: paused projects, scale-to-zero databases, billing required for scheduled jobs, read/write quotas.

### 6. Maintainability and customization
- Module boundaries.
- How designers change balance, map generation, units, research, and blueprint blocks.
- Testing strategy for timers, economy, combat, and automation.
- Backup, restore, and “world rollback” policy.
- Admin tools needed before public launch.

### 7. Human setup and outside work
List every non-coding task the owner must do, in order. Include accounts, project creation, keys, auth providers, hosting connection, env vars, domain/DNS, billing, budget alerts, email sending, backups, privacy/terms pages, and age-rating chores. Mark which steps the AI can prepare files for, and which steps only a human can click.

### 8. Build sequence
Give general steps from empty repo to a closed beta, then to public launch, then to the post-1000 scale-up. Each step should have a done-condition. Split each step into “AI builds” and “human does”. Do not write a 200-item backlog.

### 9. Risks and rejected options
List the main technical risks and the options you rejected, with the reason. Include risks that come from managed free tiers and from letting the client talk to the database directly.

### 10. Decision summary
End with:
- recommended launch stack
- recommended post-1000 stack
- the three decisions that matter most
- the top 5 AI models (from 5 different companies) to build it with, and the role of each
- the human setup the owner must complete
- open questions the team must answer before coding

## Rules for your answer

- Be specific. Name technologies and why they fit this game.
- Weigh trade-offs. Do not present a single stack as obvious.
- Prefer maintainability, low ops, and AI-buildability over theoretical scale.
- Prefer dashboard-managed services when they preserve server authority, transactions, and an always-on world.
- Do not recommend a stack that requires the owner to administer Linux unless you also give a managed path and explain the cost difference.
- Assume a browser game with many timers and few concurrent clicks, not a twitch shooter.
- Call out anything in the design that is expensive to simulate, and propose a cheaper implementation that still preserves the player-facing rule.
- Do not assume a large studio, Kubernetes, or a dedicated SRE.
- Do not write marketing copy. Write an engineering plan.
- If you have access to the Omurtag design wiki, treat it as source of truth where it conflicts with this brief.
```
