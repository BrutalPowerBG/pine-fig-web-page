# Decisions and defaults

These answer the open questions in the plan's §11. They are working assumptions, and the human can change them at any time.
When one changes, the agent updates the content YAML or the tests in the next step that touches the area.

| ID | Question | Default used by the kit | Needed by |
|---|---|---|---|
| D1 | Players per world, and number of worlds at launch | 1 world at launch, sized for about 2,000 players. `world_id` is on every table so sharding is possible later | MVP-05 |
| D2 | Same-time precedence | Events due at the same time resolve by phase: arrival (10), then battle round (20), then build or recruit complete (30), then production rate change (40), then upkeep (50). Ties within a phase resolve by `seq` (insertion order) | MVP-08, P4-05 |
| D3 | Blueprint limits | 50 nodes, depth 6, 5 actions per run, 60 runs per hour and 500 actions per day per empire. The same for paying and free players | P6-01 |
| D4 | Monetisation | Cosmetics plus a supporter badge only. No gameplay advantage, and no extra blueprint capacity | P7-02 |
| D5 | Negative gold | Gold can never go below 0. When upkeep can't be paid, the empire enters a scheduled "unrest" band that reduces production by 25%. Units are never deleted automatically in the MVP | P3-04 |
| D6 | Art direction | Stylised top-down 2.5D hexes with a flat palette. 3D scenes are optional and lazy-loaded | P3-06, P6-07 |
| D7 | Build queue size | 1 active item plus 2 queued per town. Cancelling refunds 80% | MVP-07 |
| D8 | Chat moderation (13+) | No free-text chat until P7. Then it gets a profanity filter, report and mute tools, and admin review | P7-05 |
