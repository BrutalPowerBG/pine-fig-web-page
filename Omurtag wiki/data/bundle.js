window.WikiDocsFiles = {
  "data/outline.json": {
    "sections": [
      {
        "id": "core",
        "label": "Core",
        "pages": [
          "one-page-gdd",
          "pillars",
          "automation",
          "ten-page-gdd"
        ]
      },
      {
        "id": "world",
        "label": "World",
        "pages": [
          "overview",
          "islands",
          "colonies"
        ]
      },
      {
        "id": "economy",
        "label": "Economy",
        "pages": [
          "resources",
          "citizens",
          "buildings",
          "research",
          "science-sharing-contracts",
          "trade"
        ]
      },
      {
        "id": "military",
        "label": "Military",
        "pages": [
          "ships",
          "armies",
          "travel",
          "land-battles",
          "fleets",
          "missions"
        ]
      },
      {
        "id": "society",
        "label": "Society",
        "pages": [
          "agents",
          "alliances",
          "espionage",
          "miracles",
          "government"
        ]
      }
    ]
  },
  "data/documents/agents.json": {
    "id": "agents",
    "section": "society",
    "kicker": "Society",
    "title": "Agents and the court",
    "lede": "Named leaders who age, scheme, and can die without warning. You can run the court by hand, automate it entirely, or mix policies with manual override. They are not citizens on the slider and not the Governor's Residence on a colony.",
    "blocks": [
      {
        "id": "b-6p",
        "type": "note",
        "text": "Characteristic names, trait tables, court-intrigue odds, and policy weights are not locked. Willpower is the worked example for shared stats; age bars, automation, and punishment reputation describe player-facing behaviour we are building toward."
      },
      {
        "id": "b-6q",
        "type": "title",
        "text": "Roster"
      },
      {
        "id": "b-6r",
        "type": "paragraph",
        "text": "Your empire keeps a **court**: a small roster of agents with names, portraits, and stats. Each agent holds **one occupation** at a time. You assign them when you send a stack, attach a fleet, open an espionage push, or lean on the miracle layer. An army without a general and a fleet without an admiral can still move and fight. They simply do not get the leadership bonuses a staffed court provides."
      },
      {
        "id": "b-6s",
        "type": "paragraph",
        "text": "Agents are persisted characters with an **age** and a **family name**. The palace and colony governor buildings govern **territory**. Agents govern **who leads** the forces and offices that territory pays for."
      },
      {
        "id": "b-6t",
        "type": "title",
        "text": "Occupations"
      },
      {
        "id": "b-6u",
        "type": "paragraph",
        "text": "An **occupation** is the job title an agent wears today. You may **reassign** an agent from one occupation to another when they are not locked to a mission, subject to whatever seat is free. A brilliant admiral can become a general next season. A spymaster recalled from a failed ring can be sent to hold a colony's garrison until you trust them again. The design intent is flexibility: characteristics are not class-locked, even when occupations favour different numbers."
      },
      {
        "id": "b-6v",
        "type": "table",
        "rows": [
          [
            "Occupation",
            "Leads",
            "Touched on"
          ],
          [
            "General",
            "A land army or garrison stack",
            "[Armies](#/military/armies), [Land battles](#/military/land-battles)"
          ],
          [
            "Admiral",
            "A fleet, blockade, or escort group",
            "[Fleets and sea battles](#/military/fleets), [Ships and routes](#/military/ships)"
          ],
          [
            "Arch-priest",
            "Miracle timing and faith-facing bonuses empire-wide",
            "[Miracles](#/society/miracles)"
          ],
          [
            "Master of spies",
            "Espionage missions and counter-intelligence",
            "[Espionage](#/society/espionage)"
          ]
        ]
      },
      {
        "id": "b-6w",
        "type": "paragraph",
        "text": "More occupations will appear as systems need a face: trade, diplomacy, the academy, occupation governorship, and others. They slot into the same rules: one agent, one post, characteristics feed the post, death empties the post until you refill it."
      },
      {
        "id": "b-6x",
        "type": "title",
        "text": "Risk, random death, and growth"
      },
      {
        "id": "b-6y",
        "type": "paragraph",
        "text": "Agents **can die at random**, not only when a battle report says someone fell. The game rolls death chance while they are on duty. The **more risk** you put on a post, the **higher** that chance: a general on a long overseas pillage dies more often than a general sitting in a friendly garrison, and a spymaster running loud missions dies more often than one on counter-intelligence at home."
      },
      {
        "id": "b-6z",
        "type": "paragraph",
        "text": "Risk is a trade. The same dangerous duty that raises death odds also raises the chance to **gain certain characteristics**: courage after a bloody win, cunning after a chase, scars that cut one stat and raise another. Safe posts age an agent slowly in story terms but do not grow them as fast. Aggressive play is how you mint veterans, and veterans are how you lose people you cared about."
      },
      {
        "id": "b-70",
        "type": "title",
        "text": "Age, family names, and succession"
      },
      {
        "id": "b-71",
        "type": "paragraph",
        "text": "Agents also die of **old age**. On a live server that is measured in **a long time**: months or years of play, not a handful of sessions. The design is that dynasties can form without the calendar forcing you to replace your court every week."
      },
      {
        "id": "b-72",
        "type": "paragraph",
        "text": "When agents have **children**, those children can eventually appear in the recruitment pool. The game does **not** show an official **family tree** UI. Lineage is **implied**: the same family name on two agents suggests parent and child, or uncle and niece, and flavour text can nod at it. **Most new agents are not children** of your old ones. Recruitment, promotions, gifts from allies, and random offers still fill the roster. Blood ties are colour, not the main spawn rule."
      },
      {
        "id": "b-73",
        "type": "title",
        "text": "Death and replacement"
      },
      {
        "id": "b-74",
        "type": "paragraph",
        "text": "Combat, espionage blowback, miracle politics, random duty rolls, and old age all empty a seat. When an agent dies, their occupation is **vacant** until you fill it. The army or fleet they led keeps operating under a deputy ruleset still being tuned, but it does not receive full leadership bonuses."
      },
      {
        "id": "b-75",
        "type": "paragraph",
        "text": "Replacements come from the pool above: promoted officers, port-trained admirals, purchased courtiers, event recruits, and occasionally a familiar surname. The player should feel the gap between a veteran stack and a green replacement."
      },
      {
        "id": "b-76",
        "type": "title",
        "text": "Characteristics and age on the sheet"
      },
      {
        "id": "b-77",
        "type": "paragraph",
        "text": "Each agent carries **characteristics**: shared stats that **rise or fall with events** and with risky work. They describe the person, not the hat. **Willpower** is the worked example: high willpower adds a bonus in **every** occupation, because nerve is not tied to deck or temple. A general with iron will holds morale longer. An admiral with the same trait keeps formation under fire. An arch-priest resists panic when faith dips. A spymaster runs a calmer network when detection pressure rises."
      },
      {
        "id": "b-78",
        "type": "paragraph",
        "text": "**Age** modifies those same stats on top of the base value. Young agents may run hot on physique and cold on authority. Old agents may be wise and brittle. In the UI each characteristic shows a **base bar** and a thin **age overlay**: **green** when age is helping that stat, **red** when age is dragging it down. The player reads total effect at a glance without a separate age screen."
      },
      {
        "id": "b-79",
        "type": "paragraph",
        "text": "Other characteristics are still to be named and wired. Likely families include intellect, cunning, authority, piety, and tact. Each should matter in more than one post, with occupations weighting them differently. Exact mapping is balance work."
      },
      {
        "id": "b-7a",
        "type": "title",
        "text": "Traits and random events"
      },
      {
        "id": "b-7b",
        "type": "paragraph",
        "text": "Beside characteristics, each agent has **traits**: tags that can **fire random events** while they work or while they are on a mission. Events land at **low** importance (flavour, a small buff or annoyance) or **medium** importance (a visible swing in stats, gold, morale, or spy exposure). They can be **positive or negative**. A superstitious arch-priest might calm the temple or start a rumour. A reckless admiral might catch a trader or run aground."
      },
      {
        "id": "b-7c",
        "type": "paragraph",
        "text": "The straightforward answer to a bad trait on a bad day is to **swap characters**: pull the agent off the post, assign someone calmer or younger, and let the trouble follow the person you removed. Risky posts plus volatile traits are why the court is not a fire-and-forget assignment unless you choose automation."
      },
      {
        "id": "b-7d",
        "type": "title",
        "text": "Agency and court intrigue"
      },
      {
        "id": "b-7e",
        "type": "paragraph",
        "text": "Agents are not only passive bonuses. High **cunning** and certain traits let an agent pursue **their own court tactics** while they hold a post or wait in the roster. They may lobby for a fleet, undermine a rival, **sabotage a mission** they dislike, or in extreme cases **kill another agent** to open a seat or remove a threat. Those acts serve the agent's goals, not a menu the player clicked. Reports should make the outcome legible even when the player was not watching."
      },
      {
        "id": "b-7f",
        "type": "paragraph",
        "text": "The same person can be **excellent on the right mission** and **poisonous in the wrong company**. A spymaster with very high cunning may run loud networks brilliantly yet arrange accidents in the capital when two arch-priests disagree. A general with towering tact may win land battles and still falsify supply orders to embarrass an admiral. The player who automates everything still lives with these personalities unless policies fence them in."
      },
      {
        "id": "b-7g",
        "type": "paragraph",
        "text": "Letting agents **assert themselves** is part of how characteristics **thrive**. Stunted courts that never clash produce fewer stat gains from risky work and fewer veterans forged under pressure. A tame roster is easier to schedule and slower to mint talent."
      },
      {
        "id": "b-7h",
        "type": "title",
        "text": "Court automation and policies"
      },
      {
        "id": "b-7i",
        "type": "paragraph",
        "text": "You may hand the **entire court** to automation: assignments, swaps when trait events fire, recruitment picks, and responses to intrigue. Simple **priority lists** are the onboarding path. Deeper players rewrite the same logic as [rule blueprints](#/core/automation): **if** an agent trait event is medium severity **and** cunning is above a threshold **then** swap occupation or **then** execute per your disloyalty policy. The automaton **runs what you authored**, including accepting higher risk if you ranked speed over safety. Manual override always remains."
      },
      {
        "id": "b-7j",
        "type": "paragraph",
        "text": "**Policies** are stronger than single priorities. They are standing doctrines the algorithm and the court culture both read. Example: **execute any agent caught sabotaging a mission**. Automation can apply that sentence without asking each time. The danger is **false positives and context**: the same high-stat schemer who derailed a rival's convoy may be the only master of spies who can run your next raid. One-click execution clears today's problem and deletes tomorrow's best asset."
      },
      {
        "id": "b-7k",
        "type": "paragraph",
        "text": "Repeat the same punishment and the court **learns your reputation**. If you kill or disinherit disloyal agents often enough, the **probability** that someone sabotages or betrays another agent **falls**: people fear severe punishment. That deterrence is real balance, not flavour. It also **selects against** the personalities you keep killing. After a purge you may have **fewer high-cunning agents** in the pool, which hurts [Espionage](#/society/espionage) directly. You may also have **fewer brilliant generals**, because the survivors are cautious and because you denied the court the infighting that used to raise their stats."
      },
      {
        "id": "b-7l",
        "type": "paragraph",
        "text": "The design tension is visible in policy, not hidden in a difficulty slider. A **lenient** court tolerates cunning, gains talent, and eats intrigue. A **severe** court buys quiet at the cost of specialists. A **mixed** player writes different rules per post: automate execution for saboteurs on trade routes, but manually keep the one volatile spymaster who wins wars. The wiki cannot pick the right doctrine for your server. It only states that **automate everything** is allowed, and **automate punishments** is allowed, and both have trades you should recognize."
      },
      {
        "id": "b-7m",
        "type": "title",
        "text": "Not the tactical advisor"
      },
      {
        "id": "b-7n",
        "type": "paragraph",
        "text": "Open-sea engagement uses an automated **advisor** that suggests tactics and runs presets. That advisor is interface and saved doctrine, not a member of the court. Named agents are the generals and admirals whose characteristics change what your stacks can bear. Both layers can sit in the same battle without being the same system."
      }
    ]
  },
  "data/documents/alliances.json": {
    "id": "alliances",
    "section": "society",
    "kicker": "Society",
    "title": "Alliances and treaties",
    "lede": "The alliance is the unit of war. A cultural treaty is a different contract, and it pays happiness instead of letting you share a garrison.",
    "blocks": [
      {
        "id": "b-7o",
        "type": "paragraph",
        "text": "An embassy is how a town joins that political layer. Allies can send armies and fleets to each other's towns, fight in the same land battle when they raid the same target, and stage from a town one of them occupies. Morale in a battle notices when one side has brought more players than the other. A lone city against three alliances' reinforcements is not the same fight as a lone city against one raid."
      },
      {
        "id": "b-7p",
        "type": "paragraph",
        "text": "A cultural-goods treaty is signed through museums, not through the embassy. Each exchange of exhibits adds happiness, and the number of such deals you may hold is capped by your museum levels. You can have a cultural treaty with someone who is not an ally, and you can be allied with someone who has never lent you an exhibit. Attacking a cultural partner is one of the acts that stirs corruption. The game treats the broken courtesy as a political cost, not only as a lost happiness icon."
      },
      {
        "id": "b-7q",
        "type": "paragraph",
        "text": "Diplomacy beyond that is mostly human. The software does not need a detailed peace conference. The tools that matter are the shared garrison, the shared occupation, and the blockade you can stack with another fleet. Everything else is chat and reputation on that server."
      }
    ]
  },
  "data/documents/armies.json": {
    "id": "armies",
    "section": "military",
    "kicker": "Military",
    "title": "Armies",
    "lede": "Units are trained over time, paid for in materials, and kept with gold. On the field they are not a single stack of hit points. They fill named lines.",
    "blocks": [
      {
        "id": "b-5b",
        "type": "table",
        "rows": [
          [
            "Line",
            "Examples",
            "Job"
          ],
          [
            "Front",
            "Hoplite, Steam Giant",
            "Hold the line. Steam Giants are the late, heavier front."
          ],
          [
            "Flank",
            "Spearman, Swordsman",
            "Guard the sides. If the flank breaks, ranged troops behind it are exposed."
          ],
          [
            "Long range",
            "Slinger, Archer, Sulphur Carabineer",
            "Shoot from behind the front. When the ammunition is gone they can be pushed into the front."
          ],
          [
            "Artillery",
            "Ram, Catapult, Mortar",
            "Break the wall. Without them a fortified town stays closed."
          ],
          [
            "Air",
            "Gyrocopter, Balloon-Bombardier",
            "Gyrocopters contest the air. Balloons bomb."
          ],
          [
            "Support",
            "Cook, Doctor",
            "Cooks hold morale. Doctors recover losses. They are not the line that has to die for the battle to end."
          ]
        ]
      },
      {
        "id": "b-5c",
        "type": "paragraph",
        "text": "The barracks trains them. A workshop, once researched, improves a unit rather than adding a new name to the list."
      },
      {
        "id": "b-5d",
        "type": "title",
        "text": "Upkeep"
      },
      {
        "id": "b-5e",
        "type": "paragraph",
        "text": "Gold upkeep uses one rate while the army is **stationed in a friendly town**, and another while it is **marching** on the island or **embarked on ships** that have not yet returned to a friendly harbour. The rule is the same for land stacks and for fleets. Full detail of the march multiplier is on [Travel](#/military/travel)."
      },
      {
        "id": "b-5f",
        "type": "paragraph",
        "text": "While occupying someone else's town, upkeep is doubled on top of whichever rate applies. An army you cannot feed is a gold decision, not only a combat one."
      },
      {
        "id": "b-5g",
        "type": "paragraph",
        "text": "A force that arrives without heavy infantry can scatter instead of fighting. The front line is not optional flavour. The game treats a raid of only archers or only artillery as a mob that will not stand."
      },
      {
        "id": "b-5h",
        "type": "paragraph",
        "text": "How many of each line can stand at once depends on the defender's town. A larger town hall opens a larger field. Everyone else is a reserve and replaces a casualty. Training three hundred hoplites does not mean three hundred fight in the first round."
      },
      {
        "id": "b-5i",
        "type": "paragraph",
        "text": "Assign a **general** from your court to the marching stack. Their characteristics feed combat and march decisions. When the general dies, the slot is empty until you promote or recruit a replacement. Full rules are on [Agents](#/society/agents)."
      }
    ]
  },
  "data/documents/automation.json": {
    "id": "automation",
    "section": "core",
    "kicker": "Core",
    "title": "Automation and rule blueprints",
    "lede": "Pillar 6 in practice. You compose small programs from fixed blocks so the empire keeps making decisions when you are not in the client.",
    "blocks": [
      {
        "id": "b-18",
        "type": "note",
        "text": "Block list, action catalogue, and blueprint limits are not locked. The intent is script-like power with a capped vocabulary so balance and support stay possible."
      },
      {
        "id": "b-19",
        "type": "title",
        "text": "Scope"
      },
      {
        "id": "b-1a",
        "type": "paragraph",
        "text": "Automation is not a single feature tucked into the court or the harbour. It is the **default answer** to repetition. Staffing sliders, spending research when the bank is full, launching escorts when a convoy enters danger, swapping an agent after a trait event, picking sea tactics, queueing the next building, and answering espionage reports should all be **delegable**. Some players will touch none of this. Others will run the empire almost entirely through blueprints. Both are in scope."
      },
      {
        "id": "b-1b",
        "type": "paragraph",
        "text": "Manual play always wins. A blueprint runs only when you enabled it and only within the rights the game already gives your account. It does not bypass [Pillars](#/core/pillars): it cannot invent a second luxury, hide a convoy from vision, or strip corruption without the buildings and governments that earn the relief."
      },
      {
        "id": "b-1c",
        "type": "title",
        "text": "Blueprint editor"
      },
      {
        "id": "b-1d",
        "type": "paragraph",
        "text": "A **rule blueprint** is a named script the server evaluates on a schedule and when events fire. The UI should feel **almost like programming**: branches, comparisons, and a readable event log when a rule runs or fails a check. It is **not** arbitrary code. You snap together **limited components** the designers expose, the way a visual language keeps one foot in balance and one foot in expressiveness."
      },
      {
        "id": "b-1e",
        "type": "title",
        "text": "Components"
      },
      {
        "id": "b-1f",
        "type": "paragraph",
        "text": "The vocabulary is small on purpose. Typical blocks:"
      },
      {
        "id": "b-1g",
        "type": "list",
        "ordered": false,
        "items": [
          "**When / On event** — start a run because something happened: building finished, fleet spotted, spy caught, agent trait fired, miracle cooled down, inbound raid timer started, blueprint timer ticked.",
          "**If** — choose a branch. Combine with checks below.",
          "**Check** — compare a **parameter** to a value or to another parameter: equals, greater than, between, is true, is in range.",
          "**And / Or** — group checks. Depth limits are tuning; the design target is enough for real strategies, not enough for obfuscated spaghetti.",
          "**Then / Else** — run **actions** on the success or failure side.",
          "**Wait** — defer until a time, a timer, or a condition becomes true.",
          "**Stop** — end this blueprint run without chaining further actions."
        ]
      },
      {
        "id": "b-1h",
        "type": "paragraph",
        "text": "More blocks will appear as systems ship. Each new block is reviewed so it cannot do work the UI cannot do."
      },
      {
        "id": "b-1i",
        "type": "title",
        "text": "Readable parameters"
      },
      {
        "id": "b-1j",
        "type": "paragraph",
        "text": "Checks pull from a shared **parameter catalogue**. Design target: **almost any major stat** in the sim can be referenced in a condition. Examples, not an exhaustive list:"
      },
      {
        "id": "b-1k",
        "type": "list",
        "ordered": false,
        "items": [
          "**Town and colony** — population cap headroom, happiness, corruption, gold in treasury, warehouse fill and safe amounts, building queue state, citizens assigned to tax, mine, academy, temple.",
          "**Island and world** — luxury type, miracle faith, coordinates, distance to another town, game time and server time where relevant.",
          "**Military** — army or fleet size by line, slowest speed in a stack, march or sail ETA, upkeep band, mission type, whether a harbour is blockaded, occupation state.",
          "**Agents** — occupation held, characteristic values, age modifiers, traits present, recent sabotage or intrigue flags, court policy reputation.",
          "**Economy and science** — research bank, known technologies, trade offers, convoy loading percent, escort assigned or not.",
          "**Events** — last event of a category, severity, which town or agent it touched."
        ]
      },
      {
        "id": "b-1l",
        "type": "paragraph",
        "text": "Parameters are typed. You cannot compare wine to a ship name. The editor suggests legal fields so broken blueprints fail at save time, not silently at three in the morning."
      },
      {
        "id": "b-1m",
        "type": "title",
        "text": "Actions"
      },
      {
        "id": "b-1n",
        "type": "paragraph",
        "text": "**Then** blocks call **actions** the player could have taken in the UI, bounded by the same gates. Assign workers, queue a building, spend research, send or recall a fleet, set escort doctrine, reassign an agent, enable a miracle, file a spy mission, execute court punishment policy, apply an open-sea tactic preset, and similar. If an action is too dangerous to automate without confirmation, the design can require a one-time player toggle on that blueprint or cap how often it may fire."
      },
      {
        "id": "b-1o",
        "type": "title",
        "text": "Where blueprints attach"
      },
      {
        "id": "b-1p",
        "type": "paragraph",
        "text": "System-specific automation is **the same engine**, not a dozen special cases. [Agents](#/society/agents) court policies are blueprints focused on roster logic. Open-sea [presets and the advisor](#/military/ships) are blueprints focused on tactical categories. Town advisors can surface the first simple rules; the full editor is for players who want one empire-wide program library."
      },
      {
        "id": "b-1q",
        "type": "paragraph",
        "text": "Blueprints can call other blueprints only if we add an explicit sub-rule block. The default is flat scripts per domain so debugging a misfire stays human-possible."
      },
      {
        "id": "b-1r",
        "type": "title",
        "text": "Failure and logging"
      },
      {
        "id": "b-1s",
        "type": "paragraph",
        "text": "When a check fails or an action cannot run, the run should leave a **log line**: which rule, which condition, which missing resource. Silent failure is unacceptable for a system players trust while offline. Players tune rules from the log the way they tune a city from advisors."
      }
    ]
  },
  "data/documents/buildings.json": {
    "id": "buildings",
    "section": "economy",
    "kicker": "Economy",
    "title": "Buildings",
    "lede": "A building is a timer paid in materials. Its level is a cap: housing, storage, garrison size, or how many scientists the town can hold.",
    "blocks": [
      {
        "id": "b-3v",
        "type": "paragraph",
        "text": "Each town upgrades one building at a time. The action occupies the town until the timer finishes. That single queue is the pace of the early game. A premium currency can open extra convenience, such as another builder, but the design assumes you pick one improvement and live with it."
      },
      {
        "id": "b-3w",
        "type": "title",
        "text": "What the levels actually limit"
      },
      {
        "id": "b-3x",
        "type": "list",
        "ordered": false,
        "items": [
          "Town hall: how many people the town can house.",
          "Warehouse: how much you can store, and how much a raid cannot take.",
          "Academy: how many scientists this town can employ.",
          "Barracks and shipyard: which units you can train, and how large a battle line the town can field.",
          "Trading port: how fast ships load, and, with the shipyard, how wide a sea battle is.",
          "Wall: a defender that must be breached before the field fully opens, and a garrison limit.",
          "Palace and Governor's Residence: how many colonies you may own, and how much corruption those colonies suffer.",
          "Tavern, museum, temple, embassy, hideout: happiness, faith, diplomacy, and spies."
        ]
      },
      {
        "id": "b-3y",
        "type": "paragraph",
        "text": "Later researches unlock workshops that reduce the material cost of construction or of units, one material at a time. They do not create resources. They make the resources you already shipped go further, which is why a high-level reducer is an economic building even though it sits next to the barracks."
      },
      {
        "id": "b-3z",
        "type": "paragraph",
        "text": "Military buildings also size the battlefield. A low town hall deploys fewer soldiers at once. A low port deploys fewer ships. The rest wait as reserves and step in when a slot dies. Upgrading the building is how you stop winning the first contact and then feeding a larger enemy from a short bench."
      }
    ]
  },
  "data/documents/citizens.json": {
    "id": "citizens",
    "section": "economy",
    "kicker": "Economy",
    "title": "Citizens, happiness, and gold",
    "lede": "Population is the fuel. Happiness decides whether it grows. The job you give a citizen decides whether they pay you or produce something else.",
    "blocks": [
      {
        "id": "b-3n",
        "type": "paragraph",
        "text": "A town's people are one pool. Left in town, they are citizens: they pay tax, and that tax is the main source of gold. Sent to a mine, they are workers. Sent to the academy, they are scientists. Sent to the temple, they are priests. The same person is not two of these at once. Hiring is how you turn gold income into wood, research, or faith."
      },
      {
        "id": "b-3o",
        "type": "title",
        "text": "Happiness"
      },
      {
        "id": "b-3p",
        "type": "paragraph",
        "text": "Every town has a happiness score. A new town starts from a base. Population itself is then subtracted, so a larger town is harder to keep cheerful. Positive happiness grows the population toward the town hall's housing cap. If happiness fails, growth stops and people can leave, including the workers you thought you had assigned."
      },
      {
        "id": "b-3q",
        "type": "paragraph",
        "text": "The tavern adds happiness for each level, and more again for each serving of wine you choose to pour. Wine is therefore not a building material first. It is the consumable that buys satisfaction. The museum adds happiness for each level, and a cultural-goods treaty with another player adds a further bonus. You cannot sign more treaties than the total levels of all your museums."
      },
      {
        "id": "b-3r",
        "type": "paragraph",
        "text": "Research and your form of government add or remove happiness on top. Corruption does not subtract a flat number. It discounts the positive bonuses, which is why pouring more wine into a corrupt colony is a weak fix compared with raising the Governor's Residence."
      },
      {
        "id": "b-3s",
        "type": "title",
        "text": "Gold"
      },
      {
        "id": "b-3t",
        "type": "paragraph",
        "text": "Gold is spent on upkeep, trade, and some actions, and it is earned by citizens who are not working plus by selling goods. Because the treasury is shared, a rich capital can fund a poor colony, and a colony full of workers can quietly drain an empire that looked profitable on one screen."
      },
      {
        "id": "b-3u",
        "type": "note",
        "text": "A fresh town starts near 196 happiness. Tavern, wine, and museum are the main levers. Exact bonuses per level are still being tuned."
      }
    ]
  },
  "data/documents/colonies.json": {
    "id": "colonies",
    "section": "world",
    "kicker": "World",
    "title": "Colonies",
    "lede": "One capital, then more towns, each bought so the empire can touch a luxury the capital's island does not have.",
    "blocks": [
      {
        "id": "b-37",
        "type": "paragraph",
        "text": "The first town is the capital. Further towns are colonies. A colony is a full town: its own buildings, workers, warehouse, and garrison. It is not a district of the capital. Gold is the exception. Gold is one treasury for the whole empire. Wood, wine, marble, crystal, and sulphur sit in the town that holds them until a ship moves them."
      },
      {
        "id": "b-38",
        "type": "paragraph",
        "text": "The Palace in the capital is the gate. Its level decides how many colonies you may found. Each colony needs a Governor's Residence. If that residence is below the number of colonies you own, the colony is corrupt, and corruption cuts what workers and scientists produce there. The rule is spelled out on [Corruption and government](#/society/government)."
      },
      {
        "id": "b-39",
        "type": "title",
        "text": "Why found another town"
      },
      {
        "id": "b-3a",
        "type": "list",
        "ordered": false,
        "items": [
          "To stand on an island whose luxury you cannot produce at home.",
          "To put another academy, barracks, or port into the empire.",
          "To stage troops closer to a rival, because travel time is the real range of an army.",
          "To claim a hex position you could not reach from the capital: better terrain, luxury proximity, or alliance geography on [Islands, land, and settlement](#/world/islands)."
        ]
      },
      {
        "id": "b-3b",
        "type": "paragraph",
        "text": "The cost of sprawl is corruption, more buildings to keep fed, and more ports that can be blockaded. A second town that cannot staff its mine is only a long walk for your existing workers' gold."
      }
    ]
  },
  "data/documents/espionage.json": {
    "id": "espionage",
    "section": "society",
    "kicker": "Society",
    "title": "Espionage",
    "lede": "The map shows towns. It does not show the garrison, the warehouse, or the research bank. Spies are how you buy a look, and being seen is the price.",
    "blocks": [
      {
        "id": "b-7r",
        "type": "paragraph",
        "text": "The hideout is the building, and Espionage on the science line is the gate. Spies are sent at a town the way a raid is sent at a town, but the payload is a report: what is stored, what is stationed, what the academy has spent. Without that report, a pillage is a guess about the wall and the warehouse, and a guess is how you lose the heavy infantry the scatter rule is there to punish."
      },
      {
        "id": "b-7s",
        "type": "paragraph",
        "text": "The defender's counterplay is detection. A caught spy is information in the other direction: someone is looking, which is often the real news, because the raid has not left port yet. Higher hideouts and the matching research shift the odds. The exact chance is server math. The design is that information has a failure mode, so scouting is not a free click."
      },
      {
        "id": "b-7t",
        "type": "paragraph",
        "text": "Espionage does not move goods and does not join the fifteen-minute rounds. It sits in front of [Travel](#/military/travel). You look, then you load the ships, then the defender still has the whole journey to answer."
      },
      {
        "id": "b-7u",
        "type": "paragraph",
        "text": "The empire's **master of spies** is a named agent, not a building level. Their characteristics shift detection odds, mission quality, and how much a caught spy costs either side. Death and reassignment follow the same court rules as a general or an admiral. See [Agents](#/society/agents)."
      },
      {
        "id": "b-7v",
        "type": "note",
        "text": "Detection odds and mission labels are still being tuned. The role of the system on this page is the design intent."
      }
    ]
  },
  "data/documents/fleets.json": {
    "id": "fleets",
    "section": "military",
    "kicker": "Military",
    "title": "Fleets and sea battles",
    "lede": "A fight for the harbour. Open-sea movement, vision, and piracy are on [Ships and routes](#/military/ships).",
    "blocks": [
      {
        "id": "b-66",
        "type": "table",
        "rows": [
          [
            "Class",
            "Examples",
            "Job"
          ],
          [
            "Heavy",
            "Steam Ram, Fire Ship",
            "The front. Steam Rams are the hull you build the line around."
          ],
          [
            "Light",
            "Ram-Ship",
            "A lighter front hull."
          ],
          [
            "Long range",
            "Ballista Ship, Catapult Ship, Mortar Ship",
            "Shoot from behind the heavies. Mortars are the serious version."
          ],
          [
            "First strike",
            "Diving Boat, Rocket Ship",
            "Act before the front line can answer."
          ],
          [
            "Carrier",
            "Balloon Carrier",
            "Puts balloons over the fight."
          ],
          [
            "Evasion",
            "Paddle Speedboat",
            "The answer to carriers. They shoot earlier than the carriers do."
          ],
          [
            "Support",
            "Tender",
            "The cook of the sea: morale, not a ram."
          ]
        ]
      },
      {
        "id": "b-67",
        "type": "paragraph",
        "text": "Warships and troop transports in a friendly harbour use stationary upkeep. Under way they use the same march multiplier as land armies: at least five times stationary, up to fifteen, by distance to the nearest friendly city. See [Travel](#/military/travel)."
      },
      {
        "id": "b-68",
        "type": "paragraph",
        "text": "The round is again fifteen minutes, and the battle ends on the same three conditions as on land: the enemy's fighting line is gone, someone surrenders, or morale fails. Trade ships are not this line. They carry goods and troops along a drawn route. Battleships leave this formation when you send them to pirate a trader or to escort your own. Those two jobs are fitted hulls on the open sea, not another slot in the harbour battle."
      },
      {
        "id": "b-69",
        "type": "paragraph",
        "text": "Firing order at sea is not the land order. Evasion craft shoot, then carriers, then first-strike hulls, then the flank, then long-range ships, then the front. The point of that order is that a diving boat can hit the front before the front hits back, and a speedboat can hit a carrier before the carrier drops its balloons. If a flank is breached, the flank's fire can also catch the enemy's long-range ships before those ships shoot."
      },
      {
        "id": "b-6a",
        "type": "paragraph",
        "text": "You do not get a sea battle by sailing past. You get one by contesting the port: blockading it, or freeing a harbour someone else has closed. A town's own newly built ships do not wander into a battle already sitting on their doorstep. Someone has to give the free-harbour order."
      },
      {
        "id": "b-6b",
        "type": "paragraph",
        "text": "An **admiral** assigned to the fleet adds the same kind of leadership bonuses an army gets from its general. Open-sea tactics and the automated battle **advisor** on [Ships and routes](#/military/ships) are separate: the advisor is doctrine and UI, not a named agent. See [Agents](#/society/agents)."
      }
    ]
  },
  "data/documents/government.json": {
    "id": "government",
    "section": "society",
    "kicker": "Society",
    "title": "Corruption and government",
    "lede": "Corruption is the tax on having more colonies than your governors can watch. A form of government is a second, voluntary version of that tax, taken in exchange for something else.",
    "blocks": [
      {
        "id": "b-83",
        "type": "title",
        "text": "Colonies"
      },
      {
        "id": "b-84",
        "type": "paragraph",
        "text": "Corruption belongs to colonies, not to the capital, until a government adds its own. A colony becomes corrupt when you own more colonies than that town's Governor's Residence has levels. Matching the residence to the colony count clears that source. Raising it is the first job of a new colony, because every other bonus is weaker until you do."
      },
      {
        "id": "b-85",
        "type": "paragraph",
        "text": "On goods and research, the cut is straight. Workers who would have cut one hundred wood an hour, under twenty percent corruption, cut eighty. Scientists lose points in the same proportion. Gold from citizens who are not working is not reduced. You still pay the opportunity cost of the workers. You just receive less material for it."
      },
      {
        "id": "b-86",
        "type": "paragraph",
        "text": "On happiness, corruption discounts the bonuses instead of subtracting a flat sadness. Wine, museum treaties, and research happiness all shrink. Spending more wine to outgrow a low residence is the expensive way to solve a building problem."
      },
      {
        "id": "b-87",
        "type": "title",
        "text": "Governments"
      },
      {
        "id": "b-88",
        "type": "paragraph",
        "text": "Government Formation opens a constitution. It applies to the empire, and several of them add or remove corruption even in the capital. Effects called out in this wiki:"
      },
      {
        "id": "b-89",
        "type": "list",
        "ordered": false,
        "items": [
          "Anarchy, the in-between while you switch, raises corruption in every town.",
          "Aristocracy and Oligarchy add a small corruption.",
          "Nomocracy removes a small corruption.",
          "Democracy adds research points for each cultural good you are showing. Technocracy adds a percentage to each scientist. Theocracy takes a percentage off each scientist.",
          "Xenocracy, where it appears, tends to grant half of the democracy-style cultural bonus."
        ]
      },
      {
        "id": "b-8a",
        "type": "paragraph",
        "text": "The rest of a constitution is happiness, military, and trade colour on top of those levers. Pick it the way you pick a worker slider: name which number you are willing to worsen, and which number has to rise to make the empire's plan possible."
      },
      {
        "id": "b-8b",
        "type": "note",
        "text": "Percentages here are the current design targets for corruption and government bonuses. They will move in tuning."
      }
    ]
  },
  "data/documents/islands.json": {
    "id": "islands",
    "section": "world",
    "kicker": "World",
    "title": "Islands, land, and settlement",
    "lede": "The map mixes small islands, giant islands with satellites, archipelagos, and a continent. You choose where your city sits on hexes, not on pre-assigned slots.",
    "blocks": [
      {
        "id": "b-2z",
        "type": "fact",
        "label": "Shared",
        "text": "Saw mill and one luxury per island"
      },
      {
        "id": "b-30",
        "type": "fact",
        "label": "Private",
        "text": "Each player's town, warehouse, and garrison"
      },
      {
        "id": "b-31",
        "type": "fact",
        "label": "Placement",
        "text": "Player-chosen hex, territory lock"
      },
      {
        "id": "b-is-scale-title",
        "type": "title",
        "text": "Scale of land"
      },
      {
        "id": "b-is-scale-p",
        "type": "paragraph",
        "text": "The world is not one island size. Small outcrops, typical islands, **giant islands** ringed by lesser rocks, **archipelagos** tied to a **continent**, and the mainland itself all share the same rules at different capacities. How many cities can thrive in a region is a design target, not a hard cap on every rock."
      },
      {
        "id": "b-is-scale-table",
        "type": "table",
        "rows": [
          [
            "Land type",
            "Cities that can thrive (design target)",
            "Role"
          ],
          [
            "Small island",
            "Up to 3",
            "Early fights over proximity and chokepoints"
          ],
          [
            "Typical island",
            "About 8 on average",
            "The default shared-mine puzzle"
          ],
          [
            "Giant island",
            "Up to 24",
            "Many smaller islands orbit it; room for alliances and feuds"
          ],
          [
            "Archipelago",
            "About 20",
            "Bridge between sea and mainland; strategic chains"
          ],
          [
            "Continent",
            "About 100",
            "Main land mass; archipelagos link into it"
          ]
        ]
      },
      {
        "id": "b-is-strat",
        "type": "paragraph",
        "text": "Where you put your capital and colonies is a **strategy** choice: distance to luxuries, defensible terrain, room to grow, alliance geography, and who you are willing to press against. Two empires on the same giant island are not interchangeable; they chose different hexes for different reasons."
      },
      {
        "id": "b-32",
        "type": "title",
        "text": "Shared island economy"
      },
      {
        "id": "b-32a",
        "type": "paragraph",
        "text": "Every island has a saw mill, so wood is available everywhere. Each island also has exactly one luxury deposit: vineyard, quarry, crystal mine, or sulphur pit. A town on that island can gather that luxury and no other, which is why trade and colonies exist."
      },
      {
        "id": "b-33",
        "type": "paragraph",
        "text": "Several players can hold towns on the same landmass. They do not share warehouses or armies. They do share the mine levels. Donating to raise the saw mill or the luxury pit helps every town on the island, including people who did not pay. That is the cooperation trap: a high mine is worth more, and a neighbour can harvest it."
      },
      {
        "id": "b-34",
        "type": "paragraph",
        "text": "An island also carries one miracle. Faith in it is a group project, described under [Miracles](#/society/miracles)."
      },
      {
        "id": "b-hex-title",
        "type": "title",
        "text": "Hex placement, not fixed slots"
      },
      {
        "id": "b-hex-p1",
        "type": "paragraph",
        "text": "There are **no dedicated settlement slots**. When you found or occupy a town, you **choose the hex** on that landmass, subject to what is still open. Natural obstacles, landmarks, luxury placement, and other players' territory all shape what a good site looks like. The city's life and character follow from that position: a port tucked behind cliffs, a capital on open ground near the mine, a colony marooned on a poor loop of coast."
      },
      {
        "id": "b-hex-p2",
        "type": "paragraph",
        "text": "When a hex is **settled or occupied** for a player's city, **nearby hexes lock immediately**. The lock is not only the six touching neighbours. **Several rings** of hexes in each direction become unavailable, so players cannot stack towns cheek by jowl and so expansion has a footprint from day one."
      },
      {
        "id": "b-hex-p3",
        "type": "paragraph",
        "text": "When a town **upgrades to a larger city**, its locked territory **grows again**. That pushes pressure outward: neighbours who were comfortable at arm's length may find themselves crowded, and **razing** a growing city becomes a rational alliance play before the lock zone swallows the resources they wanted."
      },
      {
        "id": "b-dist-title",
        "type": "title",
        "text": "Distance, infrastructure, and delays"
      },
      {
        "id": "b-dist-p1",
        "type": "paragraph",
        "text": "Settlement **farther from a resource** is legal but expensive. You build **more infrastructure** (roads, hauls, ports as the design requires) to reach wood, luxury, or shared facilities. That infrastructure has **maintenance** in gold or materials. Skip the build and you still hold the hex, but you **yield far less** from the distant deposit."
      },
      {
        "id": "b-dist-p2",
        "type": "paragraph",
        "text": "**Distance also slows change.** Worker assignments, building queues, and other town changes start a **countdown** before the new state takes effect; longer distance lengthens the wait. Pay **gold** to skip or shorten that countdown when you need the empire to react now. Automation and [rule blueprints](#/core/automation) must respect the same timers unless a blueprint explicitly spends gold to rush."
      },
      {
        "id": "b-obst-title",
        "type": "title",
        "text": "Obstacles and competition"
      },
      {
        "id": "b-obst-p1",
        "type": "paragraph",
        "text": "**Natural obstacles** are not only scenery. Cliffs, marshes, reefs, and similar tiles shape **defence and offence**: chokes for armies, awkward harbours for blockades, safe backwaters for warehouses. A player who ignored terrain when placing may still win; a player who read it spent fewer units doing so."
      },
      {
        "id": "b-obst-p2",
        "type": "paragraph",
        "text": "**Resource proximity** and **territory lock** together create tension between neighbours. The best hex near the luxury may already be locked. The second-best may require infrastructure your rival does not need. Giant islands and archipelagos magnify that race; small islands turn it into a knife fight in three towns."
      },
      {
        "id": "b-35",
        "type": "title",
        "text": "Coordinates and travel"
      },
      {
        "id": "b-35a",
        "type": "paragraph",
        "text": "The strategic map still uses **coordinates** between landmasses. Travel time between two islands is the straight-line distance between those coordinates. Two towns on the **same** landmass are not distance zero. The trip is treated as half an island-spacing, and the troops walk instead of boarding ships. Hex distance inside a town's own logistics is separate from that naval model. See [Travel](#/military/travel)."
      },
      {
        "id": "b-36",
        "type": "note",
        "text": "Ring counts for territory lock, infrastructure tiers, and rush-gold costs are balance work. The intent is positional strategy on a shared map, not a row of identical town slots."
      }
    ]
  },
  "data/documents/land-battles.json": {
    "id": "land-battles",
    "section": "military",
    "kicker": "Military",
    "title": "Land battles",
    "lede": "A land battle is a pillage or an occupation that found a garrison. It is fought in rounds of fifteen minutes, on a field sized by the town, and it can end by collapse of morale as well as by death.",
    "blocks": [
      {
        "id": "b-5y",
        "type": "paragraph",
        "text": "The fight does not really open while the wall is intact. Artillery breaks a breach. Until then the wall can hurt the attacker, and if the defender has more troops than the wall can garrison, the wall stays out of the way until the surplus is gone. Showing up without rams, catapults, or mortars against a walled town is how an army spends its rounds on a door."
      },
      {
        "id": "b-5z",
        "type": "title",
        "text": "Who shoots, and when"
      },
      {
        "id": "b-60",
        "type": "paragraph",
        "text": "Each round, the same lines on both sides act together. The order is air defence, then bombers, then artillery, then long-range weapons, then the front, then the flanks. A line that dies before its turn does not answer. Reserves fill empty slots for the next round. The battle ends when one side has lost its front, flank, and long-range troops, or when either side surrenders, or when morale breaks and the units run."
      },
      {
        "id": "b-61",
        "type": "paragraph",
        "text": "Artillery, air units, and support do not have to be wiped for that end condition. You can still have mortars on the field and have already lost, because the people who were holding the ground are gone."
      },
      {
        "id": "b-62",
        "type": "title",
        "text": "Morale"
      },
      {
        "id": "b-63",
        "type": "paragraph",
        "text": "Both sides start at full morale. It falls by about a tenth each round if nothing restores it, and it falls further when you are losing men, when you are outnumbered, or when you are outnumbered in allies. Cooks are the unit that pushes morale back up. Without them a battle has a hard cap of roughly ten rounds even if both fronts are still alive. That cap is why a defender does not need to kill every attacker. They need to last."
      },
      {
        "id": "b-64",
        "type": "paragraph",
        "text": "The general assigned to the stack supplies part of what morale and discipline mean on the field. Characteristics and death rules are on [Agents](#/society/agents)."
      },
      {
        "id": "b-65",
        "type": "paragraph",
        "text": "If two players raid the same town, their armies fight the garrison together. The report is shared. Occupation and pillage are the missions that cause this fight. What you are allowed to take afterward is on [Missions](#/military/missions)."
      }
    ]
  },
  "data/documents/miracles.json": {
    "id": "miracles",
    "section": "society",
    "kicker": "Society",
    "title": "Miracles",
    "lede": "Each island has one miracle. The neighbours fund it, priests power it, and the blessing hits every town you own, not only the town on that island.",
    "blocks": [
      {
        "id": "b-7w",
        "type": "paragraph",
        "text": "Faith has a handful of levels. To raise them, people on the island donate resources that the island itself does not produce. Wood on a marble island does not push the miracle. The gift has to be something the local mine cannot make, so funding a wonder is another reason to trade."
      },
      {
        "id": "b-7x",
        "type": "paragraph",
        "text": "Activating it needs a temple, and full strength needs the towns on the island to put a share of their citizens in as priests, on the order of a fifth of each town. Inactive towns and towns with no temple are left out of that sum. Corruption does not skim the priests. Once the blessing is on, it runs for a duration and then cools down. A second miracle of the same kind, on another island where you also have a temple, shortens the wait."
      },
      {
        "id": "b-7y",
        "type": "title",
        "text": "What they are for"
      },
      {
        "id": "b-7z",
        "type": "table",
        "rows": [
          [
            "Miracle",
            "Design role"
          ],
          [
            "Ares' Stronghold",
            "Pushes morale each round for armies in your cities, and it pushes the attacker's morale too."
          ],
          [
            "Colossus",
            "Drives off a share of enemy troops and ships and makes them stay scattered longer."
          ],
          [
            "Demeter's Gardens",
            "Adds population growth per hour, if housing and happiness still have room."
          ],
          [
            "Hades' Holy Grove",
            "Returns part of the material cost of units that die defending your own cities."
          ],
          [
            "Hephaistos' Forge",
            "Adds damage, and at higher faith armour, for your combat units."
          ],
          [
            "Athena's Parthenon",
            "Raises how much of the warehouse a pillage cannot touch."
          ],
          [
            "Temple of Hermes",
            "Speeds loading at your ports."
          ],
          [
            "Temple of Poseidon",
            "Speeds warships and transports that set out while the blessing is up."
          ]
        ]
      },
      {
        "id": "b-80",
        "type": "paragraph",
        "text": "Higher faith strengthens the same effect. It does not change which god you built. Level tables are balance work. The choice is which clock you want to bend: morale, loading, sail time, growth, or the warehouse safe."
      },
      {
        "id": "b-81",
        "type": "paragraph",
        "text": "The **arch-priest** who tends the miracle layer of your empire is an agent. Priests in the slider still fund faith on each island; the arch-priest is who you assign when you want the blessing timed and strengthened by a person's stats, not only by the temple count. See [Agents](#/society/agents)."
      },
      {
        "id": "b-82",
        "type": "note",
        "text": "UI may say Wonder for the island monument and Miracle for the blessing. One building, one timed effect."
      }
    ]
  },
  "data/documents/missions.json": {
    "id": "missions",
    "section": "military",
    "kicker": "Military",
    "title": "Pillage, occupation, and blockade",
    "lede": "The mission is chosen before anyone steps off. Piracy and escort happen on the open sea. Pillage, occupation, and blockade apply to towns and harbours.",
    "blocks": [
      {
        "id": "b-6c",
        "type": "title",
        "text": "Piracy"
      },
      {
        "id": "b-6d",
        "type": "paragraph",
        "text": "A battleship pirates a trade ship, not a town. You need the trader inside the vision of one of your fleets, which is how the sea reveals traffic between islands. Send the battleships onto that ship and they try to take the cargo. The full rules of vision and of the route are on [Ships and routes](#/military/ships)."
      },
      {
        "id": "b-6e",
        "type": "title",
        "text": "Escort"
      },
      {
        "id": "b-6f",
        "type": "paragraph",
        "text": "Assign battleships to travel with your own trade ships. They load with the convoy or join it, and they sail the same drawn route. A pirate who hits an escorted haul has to fight the escort. Capture becomes harder. It does not become impossible, and the escort can be lost."
      },
      {
        "id": "b-6g",
        "type": "title",
        "text": "Pillage"
      },
      {
        "id": "b-6h",
        "type": "paragraph",
        "text": "Pillage sends a land force to break the garrison and load whatever the warehouse is not protecting. Cargo ships have to come along or the loot has nowhere to sit. During the loading, each cargo ship takes on goods at a fixed pace, classically fifteen units a minute, no matter how high the port is. Extra ships mean a faster theft, not a bigger warehouse on the way home."
      },
      {
        "id": "b-6i",
        "type": "paragraph",
        "text": "You can pillage a neighbour on your own island even if their harbour is blockaded, because that raid walks. You cannot sail a pillage into a blockaded port. The ships turn around as if a fleet were already defending. If a sea raid arrives while a naval battle is still being fought there, it goes home. The harbour has to be yours before the army lands."
      },
      {
        "id": "b-6j",
        "type": "title",
        "text": "Occupation"
      },
      {
        "id": "b-6k",
        "type": "paragraph",
        "text": "Occupation stations your army in the town after the fight. There is no timer that sends them home. While they stay, upkeep is doubled. You can open that town's view, and your alliance can move troops there and use it as a bridgehead for the next order. You cannot pillage a town you are already occupying. The palace limits how many occupations you may hold at once, the same way it limits colonies: the level is the cap."
      },
      {
        "id": "b-6l",
        "type": "paragraph",
        "text": "The owner can still keep forces of their own in the town, and you can see those forces from the occupied view. Ending the occupation is two steps: send your army away, then cancel the occupation from the palace. Leaving the units there and only clicking cancel does not finish it."
      },
      {
        "id": "b-6m",
        "type": "title",
        "text": "Blockade"
      },
      {
        "id": "b-6n",
        "type": "paragraph",
        "text": "Blockade parks warships on a harbour. The town cannot trade, cannot send or receive goods, cannot attack overseas, and cannot found a colony. Cargo ships that run the cordon lose the cargo and scatter. More than one player can add a fleet to the same blockade. A later fleet does not steal the first player's right. It joins, and that player's own troops can pass only once their own blockade is in place."
      },
      {
        "id": "b-6o",
        "type": "paragraph",
        "text": "Breaking it is a mission of its own, free harbour, which starts the sea battle. Sitting in the town and building new ships does not throw those ships into the fight by itself."
      }
    ]
  },
  "data/documents/one-page-gdd.json": {
    "id": "one-page-gdd",
    "section": "core",
    "kicker": "Omurtag",
    "title": "One Page Game Design Document",
    "lede": "Project overview. The fundamentals the rest of the wiki is measured against.",
    "blocks": [
      {
        "id": "b-1",
        "type": "fact",
        "label": "Platform",
        "text": "WEB"
      },
      {
        "id": "b-2",
        "type": "fact",
        "label": "Target age of players",
        "text": "13-60+"
      },
      {
        "id": "b-3",
        "type": "fact",
        "label": "Age rating",
        "text": "13+"
      },
      {
        "id": "b-4",
        "type": "fact",
        "label": "Player profile",
        "text": "Strategists, 4X enjoyers, Real-time MMO, Automation seekers, People who don't have time to play too much time manually"
      },
      {
        "id": "b-5",
        "type": "note",
        "text": "Draft. Sea logistics and ship fitting are spelled out on [Ships and routes](#/military/ships)."
      },
      {
        "id": "b-6",
        "type": "title",
        "text": "Game Summary"
      },
      {
        "id": "b-mxohk60qbtldgs",
        "type": "paragraph",
        "text": "Omurtag is a persistent island strategy game. You rule a town on an island you share with other players. Citizens either pay gold or go to work. The island's wood and its one luxury are raised together and stored apart. When goods leave a town they leave as ships you can watch: loading at the dock, then crossing open water along a drawn route."
      },
      {
        "id": "b-8",
        "type": "title",
        "text": "Game Outline"
      },
      {
        "id": "b-mxohk60qw6d5qh",
        "type": "paragraph",
        "text": "There is no match clock and no scripted campaign. Progress is a set of timers: one building at a time, units in the barracks, research points in a bank, ships on the water. A session is the decisions that set those timers. The world continues after you leave."
      },
      {
        "id": "b-mxohk60qzt26fl",
        "type": "paragraph",
        "text": "**Choose labour or gold.** Every worker, scientist, and priest is a citizen who stops paying tax."
      },
      {
        "id": "b-mxohk60qiidcv1",
        "type": "paragraph",
        "text": "**Share the mine, keep the warehouse.** Neighbours raise the same saw mill and the same luxury pit. Only your town owns what you store and who you train."
      },
      {
        "id": "b-mxohk60qnvhl4f",
        "type": "paragraph",
        "text": "**Lack something on purpose.** Each island makes wood and one luxury. Trade, a colony, or a raid are three answers to the material you cannot cut at home."
      },
      {
        "id": "b-mxohk60q5zo84i",
        "type": "paragraph",
        "text": "**Let the journey be the opening of the fight.** A stack moves at its slowest member. Loading is visible at the dock. The route is drawn across the sea. A fleet gives vision, and inside that vision other players' ships are on the map. Battleships pirate trade ships. An escort makes the capture harder."
      },
      {
        "id": "b-mxohk60qe4n4mt",
        "type": "paragraph",
        "text": "**Govern what you take.** More colonies than your residences can watch, and the output is taxed. Occupied ground costs double upkeep. The palace caps how far either can go."
      },
      {
        "id": "b-mxohk60qpulmqa",
        "type": "paragraph",
        "text": "**Automate what you will not babysit.** Almost any recurring decision can run on player-written [rule blueprints](#/core/automation): workers, research, convoys, court policy, battle presets, and more."
      },
      {
        "id": "b-g",
        "type": "title",
        "text": "Unique Selling Points"
      },
      {
        "id": "b-mxohk60q0kqnjy",
        "type": "paragraph",
        "text": "**(ordered by priority)**"
      },
      {
        "id": "b-mxohk60q2pbx55",
        "type": "list",
        "ordered": true,
        "items": [
          "Gold against labour",
          "A shared island and a private town",
          "One luxury per island",
          "Travel time as the first phase of war, with the route drawn on the sea",
          "Corruption and caps on what you can hold",
          "Player-authored automation through rule blueprints"
        ]
      },
      {
        "id": "b-mxohk60qqupj4y",
        "type": "paragraph",
        "text": "The same six, written as design rules, are on [Pillars](#/core/pillars). Blueprint syntax is on [Automation and rule blueprints](#/core/automation)."
      },
      {
        "id": "b-k",
        "type": "title",
        "text": "Competitive Products"
      },
      {
        "id": "b-mxohk60qazigg5",
        "type": "list",
        "ordered": false,
        "items": [
          "Travian",
          "Tribal Wars",
          "OGame",
          "Grepolis",
          "Gladiatus",
          "Forge of Empires"
        ]
      }
    ]
  },
  "data/documents/overview.json": {
    "id": "overview",
    "section": "world",
    "kicker": "Omurtag",
    "title": "How Omurtag plays",
    "lede": "A persistent city strategy game on islands, archipelagos, and a continent. You choose hexes, share mines with neighbours, trade gold against labour, and armies move in real time before they fight.",
    "blocks": [
      {
        "id": "b-2r",
        "type": "note",
        "text": "Pages in this wiki are working design. Numbers and copy will move as implementation catches up. Sea movement is on [Ships and routes](#/military/ships)."
      },
      {
        "id": "b-2s",
        "type": "title",
        "text": "The loop"
      },
      {
        "id": "b-2t",
        "type": "paragraph",
        "text": "You found a town on an island in an archipelago. The town grows while you are away. Citizens pay gold, or you pull them off that tax roll and send them to cut wood, dig marble, or study. Buildings and units take real time. Goods that move between your towns do not vanish into a report. You see the ships load, and you see them travel the open sea."
      },
      {
        "id": "b-2u",
        "type": "paragraph",
        "text": "A session is a set of decisions with delayed results: assign workers, queue a building, spend banked research, load a fleet, answer an incoming raid. The game is not one battle. It is the calendar those battles sit on."
      },
      {
        "id": "b-2v",
        "type": "title",
        "text": "Four pressures"
      },
      {
        "id": "b-2w",
        "type": "list",
        "ordered": false,
        "items": [
          "Gold against labour. Every worker and scientist is a citizen who stops paying tax.",
          "The island is shared. Wood and the local luxury are raised by everyone who lives there, so neighbours are both partners and rivals.",
          "Distance is time. Hex placement sets infrastructure and change delays; fleets move at their slowest member and loading a ship is part of the journey.",
          "Information is hidden until you pay for it, with spies, or until an army arrives and the report tells you what was there."
        ]
      },
      {
        "id": "b-2x",
        "type": "title",
        "text": "Where to read next"
      },
      {
        "id": "b-2y",
        "type": "paragraph",
        "text": "The design argument is on [Pillars](#/core/pillars) and the [One Page Game Design Document](#/core/one-page-gdd). If you play mostly offline, read [Automation and rule blueprints](#/core/automation) next. The systems start with [Islands, land, and settlement](#/world/islands) and [Resources](#/economy/resources). Combat only makes sense after [Travel](#/military/travel): the fight is the last step of a trip you already committed to."
      }
    ]
  },
  "data/documents/pillars.json": {
    "id": "pillars",
    "section": "core",
    "kicker": "Core",
    "title": "Pillars",
    "lede": "Six rules the rest of the design is not allowed to break. If a system does not serve one of these, it is decoration.",
    "blocks": [
      {
        "id": "b-m",
        "type": "note",
        "text": "Ordered by how much of the game falls over when the rule is removed. Pillar 4 is implemented on the map as [Ships and routes](#/military/ships). Pillar 6 is implemented as [Automation and rule blueprints](#/core/automation)."
      },
      {
        "id": "b-n",
        "type": "title",
        "text": "1. Gold against labour"
      },
      {
        "id": "b-o",
        "type": "paragraph",
        "text": "A citizen pays tax, or they work, study, or pray. They do not do both. One worker is one material an hour and three gold an hour you will not collect. Scientists and priests are the same trade with a different product. Happiness only matters because it decides how many people you have to assign."
      },
      {
        "id": "b-p",
        "type": "paragraph",
        "text": "Remove this and production is free. The tavern, the academy, and the mine slider stop being decisions."
      },
      {
        "id": "b-q",
        "type": "title",
        "text": "2. A shared island and a private town"
      },
      {
        "id": "b-r",
        "type": "paragraph",
        "text": "The saw mill, the luxury pit, and the miracle belong to the island. The warehouse, the garrison, and the building queue belong to the town. Donating to the mine helps everyone on the rock, including the player who did not pay. That neighbour is the content. There is no separate PvE map that replaces them."
      },
      {
        "id": "b-s",
        "type": "paragraph",
        "text": "Remove this and the game becomes a solo city with a chat window."
      },
      {
        "id": "b-t",
        "type": "title",
        "text": "3. One luxury per island"
      },
      {
        "id": "b-u",
        "type": "paragraph",
        "text": "Wood is everywhere. Wine, marble, crystal, and sulphur are not. A town can gather only the luxury under its own island, and only after Wealth is known. Trade, colonies, and pillage are not three modes. They are three ways to get a good your mine will never produce."
      },
      {
        "id": "b-v",
        "type": "paragraph",
        "text": "Remove this and the port, the palace, and the raid are optional."
      },
      {
        "id": "b-w",
        "type": "title",
        "text": "4. Travel time is the first phase of war"
      },
      {
        "id": "b-x",
        "type": "paragraph",
        "text": "Nothing teleports. A mixed force moves at its slowest member. Leaving the island is a route you can see: the ships load at the dock, then they cross open water. Your own convoys are always on your map. Vision of everyone else comes from your fleets. Where a fleet of yours is, other players' ships passing between islands are drawn too. Battleships can pirate a trade ship in that vision. Escorting your own traders with battleships makes the capture harder, not impossible. Same-island raids still walk. A harbour fight still waits until the force arrives."
      },
      {
        "id": "b-y",
        "type": "paragraph",
        "text": "Remove this and combat becomes a click with no warning, and the wall, the cooks, and the allies' reinforcements have nothing to arrive in time for."
      },
      {
        "id": "b-z",
        "type": "title",
        "text": "5. You only fully receive what you can govern"
      },
      {
        "id": "b-10",
        "type": "paragraph",
        "text": "The palace limits colonies and occupations. A Governor's Residence below your colony count corrupts that town: workers and scientists yield less, and happiness bonuses are discounted. Gold from citizens who are not working is spared. Units sitting in someone else's town cost double upkeep. Growth without government is a leak, not a win."
      },
      {
        "id": "b-11",
        "type": "paragraph",
        "text": "Remove this and the correct number of towns is all of them."
      },
      {
        "id": "b-12",
        "type": "title",
        "text": "6. Automate what you will not babysit"
      },
      {
        "id": "b-13",
        "type": "paragraph",
        "text": "The player should be able to **automate almost any action or process** they do not want to click through, or cannot sit on the device to manage. Defaults and advisors are not enough. The product ships a **rule blueprint** editor: a small, script-like language made of **limited blocks**, not a full programming environment. You wire **if** branches, **check** conditions on live stats, reactions to **events**, and **then** actions the game is allowed to take on your behalf."
      },
      {
        "id": "b-14",
        "type": "paragraph",
        "text": "Every major meter in the sim should be readable inside a blueprint: town and colony numbers, warehouses and queues, armies and fleets on the map, march and sail timers, research banks, happiness and corruption, [agent](#/society/agents) characteristics and traits, world time, and the event feed when something happens you care about. If a stat matters to a human decision, it should be attachable to a condition unless there is a hard anti-cheat reason not to."
      },
      {
        "id": "b-15",
        "type": "paragraph",
        "text": "Remove this pillar and Omurtag becomes a game that punishes people who sleep. Timers keep running, but only the player who stares at the UI gets a fair court, a fair port, and a fair spy network. That profile is not the audience."
      },
      {
        "id": "b-16",
        "type": "title",
        "text": "What is not a pillar"
      },
      {
        "id": "b-17",
        "type": "paragraph",
        "text": "Unit names, miracle percentages, and the research price list change underneath these six. Espionage, agents, governments, the gods, and per-system presets are strong systems, and each one serves a pillar: spies buy the information the travel clock makes valuable, named leaders make a raid more than a stack of units, blueprints let you act on that information while offline, a constitution edits corruption and research, a miracle bends one clock for a while. None of them replace the six."
      }
    ]
  },
  "data/documents/research.json": {
    "id": "research",
    "section": "economy",
    "kicker": "Economy",
    "title": "Research",
    "lede": "Scientists mint points over time. You spend the bank on one technology when you have enough. Nothing is researched by clicking a building and waiting on that building alone.",
    "blocks": [
      {
        "id": "b-40",
        "type": "paragraph",
        "text": "An academy lets you assign citizens as scientists. One scientist produces one research point per hour before bonuses, and corruption in that town cuts the points the same way it cuts wood. Points accumulate for the empire. When the bank covers a technology, you choose to apply them. Until then the points just sit there, which means a player can save through a war and suddenly unlock a unit the defender did not plan for."
      },
      {
        "id": "b-41",
        "type": "title",
        "text": "Five lines"
      },
      {
        "id": "b-42",
        "type": "table",
        "rows": [
          [
            "Line",
            "What it opens"
          ],
          [
            "Seafaring",
            "Ships, ports, loading, charts, and the right to found across the sea"
          ],
          [
            "Economy",
            "Wealth so luxuries can be gathered, wine, trade, and happier towns"
          ],
          [
            "Science",
            "Paper and better laboratories, culture, espionage, and forms of government"
          ],
          [
            "Military",
            "Professional troops, siege, logistics, and powder"
          ],
          [
            "Mythology",
            "The divine line that supports miracles and a few unusual bonuses"
          ]
        ]
      },
      {
        "id": "b-43",
        "type": "paragraph",
        "text": "The science line is the one that changes the point rate itself. Paper, ink, and the mechanical pen each add a percentage on top of the one-point base, and later scientific futures add a smaller repeatable bump. Other lines do not make scientists smarter. They spend the points those scientists already earned."
      },
      {
        "id": "b-44",
        "type": "paragraph",
        "text": "A form of government can tilt the same rate. Democracy pays extra points for cultural goods on display. Technocracy adds a percentage per scientist. Theocracy takes a percentage away. The full trade is on [Corruption and government](#/society/government)."
      },
      {
        "id": "b-sharing",
        "type": "paragraph",
        "text": "Players can also sign **[science sharing contracts](#/economy/science-sharing-contracts)** with allies who already finished a technology: both pay gold per hour, the requester gets a large discount on that tech’s point cost, and the provider may dedicate scientists for a small extra bonus. It is a social pact, not a market purchase."
      },
      {
        "id": "b-45",
        "type": "note",
        "text": "Point costs run from a handful into the hundreds of thousands, and then into repeatable future levels. The full price list is balance data. The structure is a shared point bank and five gates."
      }
    ]
  },
  "data/documents/resources.json": {
    "id": "resources",
    "section": "economy",
    "kicker": "Economy",
    "title": "Resources",
    "lede": "Five materials, plus gold. Materials are local. Gold is imperial. Labour is the conversion between them.",
    "blocks": [
      {
        "id": "b-3c",
        "type": "fact",
        "label": "Wood",
        "text": "Every island"
      },
      {
        "id": "b-3d",
        "type": "fact",
        "label": "Luxury",
        "text": "One type per island"
      },
      {
        "id": "b-3e",
        "type": "fact",
        "label": "Gold",
        "text": "One treasury"
      },
      {
        "id": "b-3f",
        "type": "table",
        "rows": [
          [
            "Material",
            "Where it comes from",
            "What it is for"
          ],
          [
            "Wood",
            "Saw mill on every island",
            "Almost every building, ship, and colony"
          ],
          [
            "Wine",
            "Vineyard islands",
            "Tavern servings, and therefore happiness"
          ],
          [
            "Marble",
            "Quarry islands",
            "Masonry, walls, many civic buildings"
          ],
          [
            "Crystal",
            "Crystal islands",
            "Research buildings, glass, later units"
          ],
          [
            "Sulphur",
            "Sulphur islands",
            "Powder units, some ships, military industry"
          ]
        ]
      },
      {
        "id": "b-3g",
        "type": "title",
        "text": "The worker slider"
      },
      {
        "id": "b-3h",
        "type": "paragraph",
        "text": "On the island view you assign citizens of that town as workers at the saw mill and, after the Wealth research, at the luxury pit. The base bargain is simple: one worker yields one unit of that material per hour and removes three gold per hour from the town's tax income."
      },
      {
        "id": "b-3i",
        "type": "paragraph",
        "text": "Helping Hands lets a town send extra, less skilled workers, up to half again as many. Those extras produce about a quarter of a normal worker, so four of them yield one more unit per hour and still cost the full tax of four citizens. The research does not remove the gold tradeoff. It lets you buy a worse rate when the mine is the bottleneck."
      },
      {
        "id": "b-3j",
        "type": "paragraph",
        "text": "Corruption multiplies the yield down. It does not give the gold back. A corrupt colony can spend the tax and still receive only part of the wood."
      },
      {
        "id": "b-3k",
        "type": "title",
        "text": "Storage"
      },
      {
        "id": "b-3l",
        "type": "paragraph",
        "text": "Each town has a warehouse. It sets a capacity and a protected stash. Fill past the capacity and further deliveries are lost. Goods above the protected amount can be taken by a successful pillage. Goods inside the protected amount stay. The warehouse is therefore both a silo and a safe, and Athena's miracle temporarily deepens the safe."
      },
      {
        "id": "b-3m",
        "type": "note",
        "text": "The one-for-one worker rate and the three gold tax trade are the current design baseline. Corruption, reduction buildings, and boosts sit on top."
      }
    ]
  },
  "data/documents/science-sharing-contracts.json": {
    "id": "science-sharing-contracts",
    "section": "economy",
    "kicker": "Economy",
    "title": "Science sharing contracts",
    "lede": "A social research pact between two players—not a shop. One asks for help on a technology the other has already banked and spent; both pay gold per hour to keep the contract alive; only the requester gets cheaper research, but honor and reciprocity are how alliances and feuds grow on the server.",
    "blocks": [
      {
        "id": "b-goal",
        "type": "title",
        "text": "Design goal"
      },
      {
        "id": "b-goal-1",
        "type": "paragraph",
        "text": "The primary purpose is **socialization**: players seek each other out, negotiate, specialize in different technologies, and **share** what they learned so a partner can catch up at a fraction of the full point cost. There is **no requirement** that the requester match the provider’s overall science line—only that the provider **already finished** the technology being shared."
      },
      {
        "id": "b-goal-2",
        "type": "paragraph",
        "text": "This is **not a transaction** (no buyer or seller). It is a **contract**: both players participate, both pay **gold per hour** for as long as the contract stays active, and the provider may assign **scientists** at a small ongoing cost. **Only the player who requested the contract** receives the research discount on that technology—but they may **return the favor** later if they choose to honor the spirit of the agreement. See also [Research](#/economy/research) for how points and scientists work in town."
      },
      {
        "id": "b-goal-3",
        "type": "paragraph",
        "text": "Dishonorable behavior should **hurt reputation and diplomacy**, not bankrupt the wronged player. A provider who is stiffed takes **minimal economic damage**, yet remains **strongly incentivized** to act against a malevolent partner—creating **social tension**, player-driven stories, and the rise and fall of [alliances](#/society/alliances) and feuds."
      },
      {
        "id": "b-roles",
        "type": "title",
        "text": "Roles (not buyer / seller)"
      },
      {
        "id": "b-roles-list",
        "type": "list",
        "ordered": false,
        "items": [
          "**Requester** — Asks for a science sharing contract on a specific technology they do not yet have. Receives all research discounts below.",
          "**Provider** — Already completed that technology. Accepts the contract, pays their share of hourly gold, and may assign scientists. Does **not** gain the shared research discount on that tech from this contract.",
          "**Both parties** — Must agree to terms; either can cancel according to contract rules (see Honor, betrayal, and feud)."
        ]
      },
      {
        "id": "b-eligibility",
        "type": "title",
        "text": "Eligibility"
      },
      {
        "id": "b-eligibility-list",
        "type": "list",
        "ordered": false,
        "items": [
          "Provider has **fully researched** the chosen technology.",
          "Requester **does not** already have that technology (or has not finished it—define in implementation whether partial bank spend stacks).",
          "**No science-level parity** between empires. Friends far apart in overall tech can still use the system; social trust carries the risk.",
          "One active contract line per **pair + technology** unless design later allows bundles (default: **one tech per contract**)."
        ]
      },
      {
        "id": "b-benefit",
        "type": "title",
        "text": "What the requester gains"
      },
      {
        "id": "b-benefit-facts",
        "type": "fact",
        "label": "Contract upkeep (both pay gold / hour)",
        "text": "**50% reduction** in **research point cost** for the contracted technology while the contract is active."
      },
      {
        "id": "b-benefit-sci",
        "type": "fact",
        "label": "Provider scientists (optional)",
        "text": "**+1%** further reduction per scientist dedicated, applied to **point cost or time to finish** (chosen when signing), up to **50** scientists → **+50%** maximum from scientists."
      },
      {
        "id": "b-benefit-note",
        "type": "paragraph",
        "text": "**Example (cost mode):** upkeep only → the tech costs **50%** of normal points; provider assigns **10** scientists → **60%** total cost reduction; **50** scientists → **100%** point cost waived while the contract runs. **Example (time mode):** each scientist cuts **time** by **1%** (up to **50%** faster), while the **50%** point discount from upkeep still applies."
      },
      {
        "id": "b-provider-cost",
        "type": "title",
        "text": "What the provider pays"
      },
      {
        "id": "b-provider-1",
        "type": "paragraph",
        "text": "Assigning scientists is a **miniature cost**: each dedicated scientist is **unavailable** for the provider’s own academy for the contract duration. At **1%** benefit per scientist, even a large dedication (up to **50**) is cheap compared to the **value** delivered to the requester—by design, so providers are willing to help friends and allies."
      },
      {
        "id": "b-provider-2",
        "type": "paragraph",
        "text": "Both players pay **gold per hour** while the contract runs. Split can be negotiated (equal, or requester pays a higher share because they receive the research benefit). Gold is the **price of keeping the channel open**, not a lump-sum purchase of the tech."
      },
      {
        "id": "b-flow",
        "type": "title",
        "text": "Contract flow"
      },
      {
        "id": "b-flow-list",
        "type": "list",
        "ordered": true,
        "items": [
          "Requester proposes: technology, hourly gold split, scientist cap, cost vs time mode for scientist bonus.",
          "Provider accepts or counters (scientists they will assign, gold split, duration or open-ended until tech completes).",
          "Contract becomes **active**: hourly gold drains from both treasuries; requester’s spend on that tech uses discounted points/time.",
          "Contract **ends** when the requester finishes the technology, or is **broken** by cancellation, war, or treachery rules below.",
          "Requester **may** offer a reciprocal contract later—this is **voluntary honor**, not enforced by the ledger."
        ]
      },
      {
        "id": "b-coop",
        "type": "title",
        "text": "Cooperation pattern"
      },
      {
        "id": "b-coop-1",
        "type": "paragraph",
        "text": "At similar progression, two allies can **divide research**: one masters **Tech A**, the other **Tech B**, then each requests a contract from the other so both finish with roughly **half the point effort** on the shared topic—plus whatever scientist bonuses the provider offers."
      },
      {
        "id": "b-coop-2",
        "type": "paragraph",
        "text": "At **uneven** progression, a advanced ally can still pull a weaker friend forward on key techs; the weaker player’s **reputation and future reciprocity** (or lack of it) become the real currency."
      },
      {
        "id": "b-honor",
        "type": "title",
        "text": "Honor, betrayal, and feud"
      },
      {
        "id": "b-honor-list",
        "type": "list",
        "ordered": false,
        "items": [
          "Track **science sharing history** (who helped whom, who broke contracts early).",
          "Breaking a contract or refusing reciprocity without cause applies **diplomatic penalties** (trust, willingness of others to contract), not massive gold refunds.",
          "Wronged providers keep **light economic exposure** so punishing betrayal is about **story and retaliation**, not recovery from ruin.",
          "Surface hooks in UI: “Honored pact,” “Broken science oath,” optional player notes for alliance roleplay."
        ]
      },
      {
        "id": "b-guard",
        "type": "title",
        "text": "Balance guardrails (implementation)"
      },
      {
        "id": "b-guard-list",
        "type": "list",
        "ordered": false,
        "items": [
          "Cap **total** point discount from one contract at **100%** (50% upkeep + 50% scientists at max dedication). If free research is too strong in playtests, lower the per-scientist rate or the scientist cap—not the social contract frame.",
          "Cooldown on **new** contracts with the same pair after a broken oath (tunable).",
          "Scientists locked only while contract active; release on completion or break.",
          "War / embargo: pause or auto-dissolve contracts (design choice)."
        ]
      },
      {
        "id": "b-ui",
        "type": "title",
        "text": "UI touchpoints"
      },
      {
        "id": "b-ui-list",
        "type": "list",
        "ordered": false,
        "items": [
          "Technology panel: **Request science sharing** (lists allies who finished this tech).",
          "Diplomacy or embassy: **Science contracts** tab (pending, active, history).",
          "Active contract card: hourly gold, scientists assigned, discount preview (50% + N%), mode (cost vs time)."
        ]
      }
    ]
  },
  "data/documents/ships.json": {
    "id": "ships",
    "section": "military",
    "kicker": "Military",
    "title": "Ships and routes",
    "lede": "A shipment is not a number moving between warehouses. It is a ship on a route.",
    "blocks": [
      {
        "id": "b-4a",
        "type": "note",
        "text": "Slot counts and capture odds are design targets. Player-facing behaviour below is what we are building toward."
      },
      {
        "id": "b-4b",
        "type": "title",
        "text": "Loading, then the open sea"
      },
      {
        "id": "b-4c",
        "type": "paragraph",
        "text": "Send resources from one of your towns to another. At the origin you see the trade ships being loaded. When they are full they cast off, and the route is drawn across the open sea between the islands. The ships travel that line. You can move the map to where they are and watch them. Your own voyages stay visible to you for the whole trip."
      },
      {
        "id": "b-4d",
        "type": "paragraph",
        "text": "Troop ships use the same picture once they leave an island. Same-island marches still walk. They do not become a sea route."
      },
      {
        "id": "b-4e",
        "type": "title",
        "text": "Vision"
      },
      {
        "id": "b-4f",
        "type": "paragraph",
        "text": "You do not see every ship on the ocean. Vision comes from your fleets. Where one of your fleets is, you can see that part of the sea. Trade ships, escorts, and transports whose routes pass through that vision are drawn, including other players' ships moving between islands. A busy lane with none of your fleets nearby is blank on your map."
      },
      {
        "id": "b-4g",
        "type": "title",
        "text": "Piracy and escort"
      },
      {
        "id": "b-4h",
        "type": "paragraph",
        "text": "Battleships raid trade ships, and battleships can be sent against an enemy fleet you have in vision. Either contact begins an open-sea engagement on the route, not a blockade of a harbour and not a pillage of a town."
      },
      {
        "id": "b-4i",
        "type": "paragraph",
        "text": "For your own security, assign battleships as escort to your trade ships. They travel the same route. An escorted convoy is harder to capture. The escort can still lose, and a determined attacker can still take the cargo. The escort is a risk you choose to spend, not a lock."
      },
      {
        "id": "b-4j",
        "type": "paragraph",
        "text": "Every hull on the move pays march upkeep on [Travel](#/military/travel): at least five times the stationary rate in a friendly harbour, up to fifteen times depending on distance from the closest friendly city. Long escorts and long raids are paid twice, once in vulnerability and once in gold."
      },
      {
        "id": "b-4k",
        "type": "title",
        "text": "Open-sea engagement"
      },
      {
        "id": "b-4l",
        "type": "fact",
        "label": "Base round",
        "text": "Fifteen minutes"
      },
      {
        "id": "b-4m",
        "type": "fact",
        "label": "Scope",
        "text": "Fleets and traders on the route"
      },
      {
        "id": "b-4n",
        "type": "fact",
        "label": "Outcome",
        "text": "Fight, escape, or stalemate"
      },
      {
        "id": "b-4o",
        "type": "paragraph",
        "text": "Once attacker and target are committed, the chase resolves in rounds. The baseline wait per round is about fifteen minutes. That is the same rhythm as other battles in the game: time to read the situation, set tactics, and let the clock run. Several rounds can pass before guns settle it, before the defender slips away, or before both sides hold the same distance and try again next round."
      },
      {
        "id": "b-4p",
        "type": "paragraph",
        "text": "Before each round, both sides pick tactics. The model is one pre-battle decision in Endless Space 2, expanded here into **categories**. You still choose one option per category for that round, not a single button for everything."
      },
      {
        "id": "b-4q",
        "type": "title",
        "text": "Attacker approach"
      },
      {
        "id": "b-4r",
        "type": "paragraph",
        "text": "**Speed toward the enemy** sets how hard you close. **Full sails ahead** closes fast and strips defense: you arrive quicker but you are easier to hit and your formation suffers. A **controlled approach** keeps discipline and armor, and it eats more of the fifteen-minute round to close distance."
      },
      {
        "id": "b-4s",
        "type": "paragraph",
        "text": "**Formation** is the second category. A fast rush spreads the fleet. Ships arrive less bunched and a defender's fire can pick them off more easily. A slower, controlled line stays tighter: less easy to isolate, less ground gained this round."
      },
      {
        "id": "b-4t",
        "type": "paragraph",
        "text": "More tactic sets will slot into the same pattern. Each category offers a trade the advisor can name before you commit."
      },
      {
        "id": "b-4u",
        "type": "title",
        "text": "Defender response"
      },
      {
        "id": "b-4v",
        "type": "paragraph",
        "text": "The attacked fleet or convoy can **try to escape**. Fast hulls matter. Each round, quick defenders roll against the engagement: speed, crew, and the tactic chosen that round decide whether distance opens or closes."
      },
      {
        "id": "b-4w",
        "type": "paragraph",
        "text": "If the defender's speed is much higher than the attacker's, escape is almost certain. The gap widens until the attacker breaks off or loses vision. When speeds are closer, each round is a contest: roll for **engagement** or **disengagement**. Neither side fully commits; distance jitters until someone wins the roll or a stalemate holds."
      },
      {
        "id": "b-4x",
        "type": "paragraph",
        "text": "**Stalemate** means both fleets end the round at roughly the same range. Nothing decisive happens. The same fifteen-minute clock starts again, tactics are chosen again, and the chase continues."
      },
      {
        "id": "b-4y",
        "type": "title",
        "text": "Bait and break contact"
      },
      {
        "id": "b-4z",
        "type": "paragraph",
        "text": "A defender can split the fleet. Set a **percent of ships to leave behind** as bait while the rest run. The bait keeps the attacker busy or draws fire. The escaping portion tries to break contact and leave the fight."
      },
      {
        "id": "b-50",
        "type": "paragraph",
        "text": "The more hulls left as bait, the harder it is for the attacker to keep a clean fix on the fleeing group. Too small a bait and the main body is still chased. Too large a bait and the trader loses its cargo or its escort. The percent is a slider in the tactic panel for that round."
      },
      {
        "id": "b-51",
        "type": "title",
        "text": "Pursuit after escape"
      },
      {
        "id": "b-52",
        "type": "paragraph",
        "text": "When a fleet escapes, it does not vanish. It picks a destination from **several adjacent sea tiles** on the map and moves there along a new route. The attacker may guess which tile and pursue. Vision, speed, and whether the hunt was preset all decide if the chase starts another engagement."
      },
      {
        "id": "b-53",
        "type": "title",
        "text": "Presets and the advisor"
      },
      {
        "id": "b-54",
        "type": "paragraph",
        "text": "Every choice above can be played by hand or automated through [rule blueprints](#/core/automation). The common case is **presets**: if you have not configured a situation, defaults run. When contact opens, an **advisor** explains what is happening, suggests attacker or defender options, and can apply your saved doctrine unless you override."
      },
      {
        "id": "b-55",
        "type": "paragraph",
        "text": "Players who want control can step in each round. Players who live on timers should set once how to approach traders, how to run when raided, how much bait to leave, and how aggressively to pursue a fleeing fleet. Manual play stays available; the game is not meant to punish you for leaving sensible defaults on."
      },
      {
        "id": "b-56",
        "type": "title",
        "text": "Components"
      },
      {
        "id": "b-57",
        "type": "paragraph",
        "text": "Trade ships and battleships are fitted, not climbed as a single level. Each hull has slots. You add components, in the same spirit as a ship design in Endless Space 2: the hull is the frame, and the fit decides what this particular ship is good at. A component pushes one of these."
      },
      {
        "id": "b-58",
        "type": "list",
        "ordered": false,
        "items": [
          "Speed. The route takes less time.",
          "Toughness. The hull lasts longer when it is hit.",
          "Firepower. Battleships hit harder. A trade ship can carry some, and then it is less of a pure victim.",
          "Crew. The people aboard. A better crew sails and fights better than the same timber with an empty fit.",
          "Loading speed. How fast the ship takes cargo on at the dock, before the route starts."
        ]
      },
      {
        "id": "b-59",
        "type": "paragraph",
        "text": "Slots are the constraint. A fast, thin trader outruns a slow battleship and dies if it is caught. A tough, slow convoy with a heavy escort wins the fight and arrives late. The fit is the decision. Slot counts and component tiers are still being tuned."
      },
      {
        "id": "b-5a",
        "type": "paragraph",
        "text": "Fights tied to a harbour, formation lines, and blockades are on [Fleets and sea battles](#/military/fleets). Open-sea contact is what this page defines."
      }
    ]
  },
  "data/documents/ten-page-gdd.json": {
    "id": "ten-page-gdd",
    "section": "core",
    "kicker": "Omurtag",
    "title": "Ten Page Game Design Document",
    "lede": "The same fundamentals as the one-pager, written out by system.",
    "blocks": [
      {
        "id": "b-1t",
        "type": "fact",
        "label": "Platform",
        "text": "WEB"
      },
      {
        "id": "b-1u",
        "type": "fact",
        "label": "Target age of players",
        "text": "13-60+"
      },
      {
        "id": "b-1v",
        "type": "fact",
        "label": "Age rating",
        "text": "13+"
      },
      {
        "id": "b-1w",
        "type": "fact",
        "label": "Player profile",
        "text": "Strategists, 4X enjoyers, Real-time MMO, Automation seekers, People who don't have time to play too much time manually."
      },
      {
        "id": "b-profile-table",
        "type": "table",
        "rows": [
          [
            "Audience",
            "Study type",
            "Source"
          ],
          [
            "Strategists",
            "Mastermind",
            "[BrainHex](https://doi.org/10.1016/j.entcom.2013.06.002) (Nacke, Bateman, and Mandryk, 2014)"
          ],
          [
            "Strategists and system optimizers",
            "Manager",
            "[Demographic Game Design](https://dl.digra.org/index.php/dl/article/view/538) (Bateman, DGD1; discussed in Bateman, Lowenhaupt, and Nacke, 2011)"
          ],
          [
            "4X growth, resources, and power",
            "Achiever",
            "[Bartle (1996)](https://mud.co.uk/richard/hcds.htm); also [BrainHex](https://doi.org/10.1016/j.entcom.2013.06.002) Achiever"
          ],
          [
            "4X growth, resources, and power",
            "Power",
            "[Quantic Foundry Gamer Motivation Model](https://quanticfoundry.com/gamer-motivation-model/) (Yee)"
          ],
          [
            "Reading the rules and automating them",
            "Mechanics",
            "[Yee (2006)](https://doi.org/10.1089/cpb.2006.9.772), MMORPG motivations"
          ],
          [
            "Real-time MMO, other players",
            "Competition, Socializing, Teamwork",
            "[Yee (2006)](https://doi.org/10.1089/cpb.2006.9.772)"
          ],
          [
            "Real-time MMO, imposing on others",
            "Killer",
            "[Bartle (1996)](https://mud.co.uk/richard/hcds.htm)"
          ],
          [
            "Little time at the keyboard",
            "Casual mentality",
            "[Kallio, Mäyrä, and Kaipainen (2011)](https://doi.org/10.1177/1555412010391089)"
          ]
        ]
      },
      {
        "id": "b-1x",
        "type": "title",
        "text": "Game Outline"
      },
      {
        "id": "b-mxoif87261s1jq",
        "type": "paragraph",
        "text": "Omurtag is a massively multiplayer city strategy game on a map of islands, archipelagos, and a continent. Each player rules one capital and, later, colonies placed on chosen hexes. Other players occupy the same landmasses under their own territory locks. The session is asynchronous: you set workers, a building, a research spend, and a fleet, then you leave. Their timers finish whether you are looking or not."
      },
      {
        "id": "b-mxoif872zgqr9s",
        "type": "paragraph",
        "text": "The outline is the six pillars on [Pillars](#/core/pillars). Gold against labour. A shared island and a private town. One luxury per island. Travel time as the first phase of war. You only fully receive what you can govern. Automate what you will not babysit, through [rule blueprints](#/core/automation)."
      },
      {
        "id": "b-20",
        "type": "title",
        "text": "Game Story Summary"
      },
      {
        "id": "b-mxoif872quuf3e",
        "type": "paragraph",
        "text": "The fiction is a classical age of city states, not a campaign. You are the ruler of one polis among rivals on shared land and sea. The gods are not narrators. They are the island miracle: Ares, Athena, Poseidon, and the rest, funded by the neighbours and switched on for a few hours."
      },
      {
        "id": "b-mxoif872o7m26w",
        "type": "paragraph",
        "text": "The story that actually accumulates is the server's. Who paid for the saw mill. Who signed the cultural treaty. Who was still at sea when the harbour closed. There is no final chapter. A world ends when the server does, or when the towns on it go quiet."
      },
      {
        "id": "b-23",
        "type": "title",
        "text": "Game Flow"
      },
      {
        "id": "b-mxoif872uclqtd",
        "type": "paragraph",
        "text": "Open the town. Read the advisors: building done, research bank full, a raid on the clock. Then look at the map. Goods you sent are ships, first loading, then underway on a drawn route. Assign citizens between tax, the mine, the academy, and the temple. Queue the one building this town is allowed to work on. If the point bank covers a technology, spend it. If a convoy is about to sail into someone else's vision, decide whether it has an escort."
      },
      {
        "id": "b-mxoif872rft5oo",
        "type": "paragraph",
        "text": "Then leave. Growth, points, and sail time continue. The next session starts from whatever those clocks became, not from a save you paused. Players who prefer not to click every slider attach [rule blueprints](#/core/automation) so the same decisions happen under explicit if-check conditions while they are away."
      },
      {
        "id": "b-26",
        "type": "title",
        "text": "Gameplay"
      },
      {
        "id": "b-mxoif872atuzu6",
        "type": "paragraph",
        "text": "**Staff the town.** Happiness grows the population toward the town hall. The slider spends that population. Wine in the tavern and exhibits in the museum are how you buy the right to have more people to assign."
      },
      {
        "id": "b-mxoif87263eqk7",
        "type": "paragraph",
        "text": "**Move goods on purpose.** A colony on a marble island does not feed a capital that needed sulphur. The haul is a trade ship you can see load and then sail. A battleship escort is how you keep it. A pirate is how someone else takes it. Closing a harbour with a blockade is how you shut the port itself."
      },
      {
        "id": "b-mxoif872n2xefg",
        "type": "paragraph",
        "text": "**Commit the force before you see the result.** You pick pillage, occupation, or blockade at departure. The battle, if there is one, is fifteen-minute rounds on a field sized by the defender's buildings. Morale can end it before the last unit does."
      },
      {
        "id": "b-2a",
        "type": "title",
        "text": "Game World"
      },
      {
        "id": "b-mxoif872oyefse",
        "type": "paragraph",
        "text": "The world mixes small islands, typical islands, giant islands with satellites, archipelagos, and a continent. Full detail is on [Islands, land, and settlement](#/world/islands). Every island still has a saw mill, one luxury, and one miracle. Cities are placed on hexes with expanding territory locks, not on fixed slots. Distance to resources demands infrastructure and delays changes unless gold rushes the clock."
      },
      {
        "id": "b-mxoif8728sbbpu",
        "type": "paragraph",
        "text": "Nothing on the map is neutral wilderness you clear for loot. Locked hexes and other empires are the map. An empty-looking island is either young, poorly placed, abandoned, or full of people who have not logged in. Colonies are spelled out on [Colonies](#/world/colonies)."
      },
      {
        "id": "b-2d",
        "type": "title",
        "text": "Game Experience"
      },
      {
        "id": "b-mxoif872egb2rb",
        "type": "paragraph",
        "text": "**The slider should feel expensive.** Adding four weak workers for one more log is a visible bad rate. The player should feel the gold leave."
      },
      {
        "id": "b-mxoif872ezw5mt",
        "type": "paragraph",
        "text": "**The sea should be a place.** You should be able to point at your own convoy, watch it load, and watch it cross. Where your fleet has vision, other people's ships are in that place too. A timer in an advisor is not enough."
      },
      {
        "id": "b-mxoif8723fwjry",
        "type": "paragraph",
        "text": "**The neighbour should feel unavoidable.** You cannot raise your mine without also raising theirs. You cannot get their luxury without a deal, a new town, or a fight. The island is the social level of the game."
      },
      {
        "id": "b-2h",
        "type": "title",
        "text": "Gameplay Mechanics & Unique Selling Points"
      },
      {
        "id": "b-mxoif872c2kujx",
        "type": "paragraph",
        "text": "**(ordered by priority)**"
      },
      {
        "id": "b-mxoif872fgzupc",
        "type": "list",
        "ordered": true,
        "items": [
          "Gold against labour. Citizens, workers, scientists, and priests are one pool.",
          "A shared island and a private town. Mines and miracles are collective. Warehouses and garrisons are not.",
          "One luxury per island. Trade, colonies, and pillage answer the same shortage.",
          "Travel time as the first phase of war. The route is drawn. Fleets grant vision. Battleships pirate traders, and escorts answer them.",
          "You only fully receive what you can govern. Corruption, the palace cap, double occupation upkeep.",
          "Player-authored automation. Rule blueprints with events, checks, and actions on almost every major stat."
        ]
      },
      {
        "id": "b-mxoif872m84epn",
        "type": "paragraph",
        "text": "Under those, the mechanics that express them: the warehouse safe, the single building queue, the research bank, formation lines and fifteen-minute rounds, blockade versus a same-island walk, spies as paid information, [agents](#/society/agents) who lead armies and fleets, miracles as a temporary bend in one clock, and [automation](#/core/automation) that lets you script responses to all of the above. Each of those has its own page in Core, Economy, Military, and Society."
      },
      {
        "id": "b-2l",
        "type": "title",
        "text": "Factions"
      },
      {
        "id": "b-mxoif872sb3z0k",
        "type": "paragraph",
        "text": "There is one ruleset. Players are not offered a race with a different economy. What differs is the island you founded on, the research you spent the bank on, the constitution you adopted, and the alliance you can call."
      },
      {
        "id": "b-mxoif872x78vyf",
        "type": "paragraph",
        "text": "Alliances are the political factions: shared garrisons, stacked blockades, occupations used as bridgeheads. Cultural treaties are a separate contract and pay happiness, not troops. The miracles are the only sided powers, and they come from where you settled, then apply to your whole empire once priests can light them."
      },
      {
        "id": "b-2o",
        "type": "title",
        "text": "Monetization"
      },
      {
        "id": "b-mxoif872u4o94x",
        "type": "paragraph",
        "text": "Monetization is not locked. A likely shape is free to play with premium spent on convenience and on compressing timers. Whether a paid speed-up may touch a visible voyage is an open product question."
      },
      {
        "id": "b-mxoif8722b8grl",
        "type": "paragraph",
        "text": "Premium must not sell exceptions to the pillars. Paying does not give an island a second luxury, does not hide a convoy from a fleet that can see it, does not remove the need to govern a colony, and does not grant blueprint actions a free account cannot perform."
      }
    ]
  },
  "data/documents/trade.json": {
    "id": "trade",
    "section": "economy",
    "kicker": "Economy",
    "title": "Trade",
    "lede": "No town makes every luxury. A shipment is a ship. Between your own towns you always see it. On the open sea, other people see it only where their fleets are.",
    "blocks": [
      {
        "id": "b-46",
        "type": "paragraph",
        "text": "Send wood, wine, marble, crystal, or sulphur from one of your towns to another and the order is drawn. At the origin the trade ships sit and load. When they cast off, the route runs across the open sea and the hulls move along it. Arrival is the end of that picture, not a line in a report that replaces it."
      },
      {
        "id": "b-47",
        "type": "paragraph",
        "text": "The trading post still lists offers: a quantity, a price in gold, and a town that will send or receive it. Those offers also become ships once they leave. A higher port loads faster, and so does a hull fitted for loading. Hermes' miracle still spikes that speed for a few hours. The full fitting rules are on [Ships and routes](#/military/ships)."
      },
      {
        "id": "b-48",
        "type": "paragraph",
        "text": "Your own convoys are always visible to you. Other players' trade ships appear where one of your fleets has vision. In that patch of sea you see them passing between islands. Outside it, their routes are not on your map."
      },
      {
        "id": "b-49",
        "type": "paragraph",
        "text": "A trade ship with no escort is a prize. Battleships pirate cargo they can see. You answer by assigning battleships to sail with the traders, which makes the capture harder and does not make it impossible. A blockaded harbour cannot send or receive. See [Missions](#/military/missions)."
      }
    ]
  },
  "data/documents/travel.json": {
    "id": "travel",
    "section": "military",
    "kicker": "Military",
    "title": "Travel",
    "lede": "Movement is the weapon. The battle cannot start until the slowest soldier or the slowest ship in the order arrives, and the defender watches the countdown.",
    "blocks": [
      {
        "id": "b-5j",
        "type": "fact",
        "label": "Same island",
        "text": "The army walks"
      },
      {
        "id": "b-5k",
        "type": "fact",
        "label": "Another island",
        "text": "Cargo ships carry the troops"
      },
      {
        "id": "b-5l",
        "type": "fact",
        "label": "Speed",
        "text": "Always the slowest member"
      },
      {
        "id": "b-5m",
        "type": "title",
        "text": "March and sail upkeep"
      },
      {
        "id": "b-5n",
        "type": "paragraph",
        "text": "A land army or a fleet in a **friendly** town pays the **stationary** upkeep rate. The same units pay the **march** rate from the moment they are ordered to move until they are back in a friendly town or harbour, including loading at the dock and every tile of the open-sea route."
      },
      {
        "id": "b-5o",
        "type": "fact",
        "label": "Moving",
        "text": "At least five times stationary"
      },
      {
        "id": "b-5p",
        "type": "fact",
        "label": "Maximum",
        "text": "Fifteen times stationary"
      },
      {
        "id": "b-5q",
        "type": "fact",
        "label": "Distance",
        "text": "To the closest friendly city"
      },
      {
        "id": "b-5r",
        "type": "paragraph",
        "text": "March upkeep is never less than **five times** the stationary bill. It rises toward **fifteen times** as the force gets farther from the **closest friendly city** you own. Near your own harbours and coasts you still pay the minimum march multiplier. Deep on the map, or on a long raid with no town nearby, you pay toward the top of the band. Exact curve is balance work. The intent is that standing troops are affordable and roaming troops are a deliberate drain on gold."
      },
      {
        "id": "b-5s",
        "type": "paragraph",
        "text": "Fleets use the same multiplier while underway. Trade convoys and battle groups both count as moving. Ships tied up in a friendly harbour return to stationary upkeep even if they still hold cargo."
      },
      {
        "id": "b-5t",
        "type": "paragraph",
        "text": "Each unit and each hull has a speed, measured as how many island-spacings it can cover in twenty hours. A mixed group uses the lowest speed in the group. Putting one slow mortar into a fast raid makes the whole raid slow. That is the logistics tax on siege."
      },
      {
        "id": "b-5u",
        "type": "paragraph",
        "text": "Time in minutes is 1,200 divided by that speed, multiplied by the straight-line distance between the two islands' coordinates. 1,200 minutes is twenty hours, which is why the speed number is 'per twenty hours'. A trip between two towns on the same island uses a distance of one half, and the troops do not board ships. They step off immediately and walk."
      },
      {
        "id": "b-5v",
        "type": "paragraph",
        "text": "Leaving the island is a picture, not only a formula. Troops occupy cargo space the way goods do. You see the ships load at the port, then you see them on the route. A higher port, or a hull fitted to load faster, shortens the wait at the dock. Only then does the sea leg start. Recall and a new order are decisions about a force that is already on the water. You do not retarget a battle that has already joined."
      },
      {
        "id": "b-5w",
        "type": "paragraph",
        "text": "Your own voyages stay on your map. Someone else's voyage shows up when it enters the vision of one of your fleets. That is what makes piracy possible, and what makes an escort worth assigning. You cannot sail a pillage into a harbour someone else has blockaded. Interception on the route is [Ships and routes](#/military/ships)."
      },
      {
        "id": "b-5x",
        "type": "note",
        "text": "Same-island distance of 0.5 is a rule of the travel model between coordinate anchors, not the hex-by-hex walk inside a landmass. Territorial lock and infrastructure distance are on [Islands, land, and settlement](#/world/islands)."
      }
    ]
  }
};
