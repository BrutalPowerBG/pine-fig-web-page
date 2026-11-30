window.CodexFiles = {
  "data/catalog.json": [
    {
      "id": "red-knight",
      "name": "Red Knight",
      "epithet": "",
      "productionStateId": "state-concept",
      "tierId": "tier-2",
      "allegianceId": "",
      "roleIds": [],
      "tagIds": [],
      "stats": [
        {
          "id": "HP",
          "value": "20"
        },
        {
          "id": "HPR",
          "value": "2"
        },
        {
          "id": "AD",
          "value": "7"
        },
        {
          "id": "ATR",
          "value": "1"
        },
        {
          "id": "ARM",
          "value": "3"
        },
        {
          "id": "CRIT",
          "value": "10%"
        }
      ],
      "artwork": {
        "kind": "path",
        "value": "data/images/img-mvmf7tnwnw386p.jpg"
      },
      "updatedAt": "2026-10-24T13:15:12.205Z",
      "createdAt": "2026-10-24T13:02:00.000Z",
      "currentVersion": "0.3",
      "versionTenths": 3,
      "abilities": [
        {
          "id": "rk-a1",
          "name": "Stand Your Ground",
          "tagIds": [
            "tag-damage"
          ]
        },
        {
          "id": "rk-a2",
          "name": "Taunt",
          "tagIds": [
            "tag-control"
          ]
        }
      ],
      "related": []
    },
    {
      "id": "sample-hero-01",
      "name": "Sample Hero",
      "epithet": "Design Exemplar",
      "productionStateId": "state-draft",
      "tierId": "tier-3",
      "allegianceId": "",
      "roleIds": [
        "role-vanguard",
        "role-controller"
      ],
      "tagIds": [],
      "stats": [
        {
          "id": "HP",
          "value": "120"
        },
        {
          "id": "HPR",
          "value": "4"
        },
        {
          "id": "AD",
          "value": "18"
        },
        {
          "id": "ATR",
          "value": "2"
        },
        {
          "id": "ARM",
          "value": "12"
        },
        {
          "id": "CRIT",
          "value": "8%"
        }
      ],
      "artwork": {
        "kind": "path",
        "value": "data/images/img-mvmfde55y6cj7p.jpg"
      },
      "updatedAt": "2026-10-24T13:18:57.897Z",
      "createdAt": "2026-10-22T14:24:25.046Z",
      "currentVersion": "0.2",
      "versionTenths": 2,
      "abilities": [
        {
          "id": "a1",
          "name": "Unwritten Mark",
          "tagIds": [
            "tag-damage"
          ]
        },
        {
          "id": "a2",
          "name": "Gilded Arc",
          "tagIds": [
            "tag-damage",
            "tag-control"
          ]
        },
        {
          "id": "a3",
          "name": "Step Between",
          "tagIds": [
            "tag-movement"
          ]
        },
        {
          "id": "a4",
          "name": "Binding Halo",
          "tagIds": [
            "tag-control"
          ]
        }
      ],
      "related": [
        {
          "id": "link-mvjmtvbq7uitgw",
          "targetType": "external",
          "targetId": "",
          "name": "Sample Rival",
          "note": "Linked entity. No page yet — held until this layout is approved.",
          "type": "Hero"
        },
        {
          "id": "link-mvjmtvbqmjha7q",
          "targetType": "external",
          "targetId": "",
          "name": "Ember Phylactery",
          "note": "Sample item referenced by the ultimate. Not a real item.",
          "type": "Item"
        },
        {
          "id": "link-mvjmtvbqwbvxbh",
          "targetType": "external",
          "targetId": "",
          "name": "Choir Steps",
          "note": "Sample battlefield name used only to show a cross-link.",
          "type": "Map"
        }
      ]
    }
  ],
  "data/documents-index.json": [
    {
      "id": "one-page-gdd",
      "title": "One Page Game Design Document"
    },
    {
      "id": "ten-page-gdd",
      "title": "Ten Page Game Design Document"
    },
    {
      "id": "energy-system",
      "title": "Energy System"
    },
    {
      "id": "ux-principles",
      "title": "UX Principles"
    }
  ],
  "data/documents/energy-system.json": {
    "id": "energy-system",
    "kicker": "​ALLURE OF THE SUPERNAL",
    "title": "Energy System",
    "lede": "",
    "blocks": [
      {
        "id": "en-rule",
        "type": "title",
        "text": "Overview"
      },
      {
        "id": "b-mx3ikpnwh9hvin",
        "type": "paragraph",
        "text": "~~A short description that answers the following questions:~~"
      },
      {
        "id": "b-mx3ikpnw0zp47n",
        "type": "list",
        "ordered": false,
        "items": [
          "~~What is the feature?~~",
          "~~What does it add to the game?~~",
          "~~Why is the feature important?~~",
          "~~What flavor are we representing?~~",
          "~~What issue that the game currently has are we solving? (the answer can be “none”, but it has to be considered)~~",
          "~~How is the feature related to the game pillars for the project?~~"
        ]
      },
      {
        "id": "b-mx3ikpnwbdks5i",
        "type": "paragraph",
        "text": "The most fundamental system in the game. Energy determines how powerful the piece you move can be (depending on the tier of the unit), and how many pieces you can move at the same time."
      },
      {
        "id": "b-mx3ikpnw4wko41",
        "type": "paragraph",
        "text": "Moving a piece costs energy equal to its tier."
      },
      {
        "id": "b-mx3ikpnw9359q8",
        "type": "paragraph",
        "text": "**Example: **With 5 energy you can move 1 tier 5 piece, or 5 tier 1 pieces."
      },
      {
        "id": "b-mx3ikpnw2vnz04",
        "type": "paragraph",
        "text": "The unused energy cannot be accumulated through turns."
      },
      {
        "id": "b-mx3ikpnwzmo896",
        "type": "paragraph",
        "text": "All the max energy supply is regenerated at the beginning of each turn."
      },
      {
        "id": "b-mx3ikpnwiqr3aw",
        "type": "paragraph",
        "text": "**Note:** Certain units can break this rule and make you overload your energy for the next turn."
      },
      {
        "id": "b-mx3ikpnwpbx1p5",
        "type": "paragraph",
        "text": "**Note: **Some units can help you store and gain energy temporarily when certain conditions are met."
      },
      {
        "id": "en-choice",
        "type": "title",
        "text": "How players spend it"
      },
      {
        "id": "b-mx3ikpnw5uoe3k",
        "type": "paragraph",
        "text": "Players decide how much of their available energy to use on the board, and when. This allocation is crucial to each turn and to the entire strategy a player uses."
      },
      {
        "id": "en-open",
        "type": "title",
        "text": "Opening balance"
      },
      {
        "id": "b-mx3ikpnw2kz4ti",
        "type": "paragraph",
        "text": "Each player starts with 1 energy, so the game is balanced. Someone still has the first turn. The schedule does not simply add 1 energy on every later turn. It gives an advantage to each player in turn, and it keeps the balance."
      },
      {
        "id": "b-mx3ikpnw5b7j86",
        "type": "paragraph",
        "text": "The first player starts. The second player reaches 2 energy first. After that, the first player reaches 3 energy first. Each player gets the chance, and the incentive, to play with the unit of the corresponding tier."
      },
      {
        "id": "en-table",
        "type": "title",
        "text": "First seven turns"
      },
      {
        "id": "en-levels",
        "type": "table",
        "rows": [
          [
            "Turn",
            "Player 1",
            "Player 2"
          ],
          [
            "1",
            "1",
            "1"
          ],
          [
            "2",
            "1",
            "2"
          ],
          [
            "3",
            "2",
            "2"
          ],
          [
            "4",
            "3",
            "3"
          ],
          [
            "5",
            "3",
            "4"
          ],
          [
            "6",
            "4",
            "4"
          ],
          [
            "7",
            "5",
            "5"
          ]
        ]
      },
      {
        "id": "b-mx3ikpnw9us2y7",
        "type": "paragraph",
        "text": "Read each number as the energy that player has on that turn. On turn 1 both have 1, and player 1 acts first. On turn 2 player 2 already has 2, while player 1 still has 1. On turn 4 both reach 3, and player 1 acts with 3 first. On turn 5 player 2 reaches 4 first. On turn 7 both reach 5, and player 1 acts with 5 first."
      },
      {
        "id": "b-mx3ikpnw16svd2",
        "type": "paragraph",
        "text": "After both players gain 5 energy, the max available energy per turn remains the same throughout the game. **Note: **There is a faction that can break this general rule, when some units fulfill certain conditions."
      }
    ]
  },
  "data/documents/one-page-gdd.json": {
    "id": "one-page-gdd",
    "kicker": "ALLURE OF THE SUPERNAL",
    "title": "One Page Game Design Document",
    "lede": "Project overview.",
    "blocks": [
      {
        "id": "b-platform",
        "type": "fact",
        "label": "Platform",
        "text": "PC, Mac, Steam and Epic"
      },
      {
        "id": "b-age",
        "type": "fact",
        "label": "Target Age of Players",
        "text": "14-36"
      },
      {
        "id": "b-rating",
        "type": "fact",
        "label": "Intended Entertainment Software Rating Board",
        "text": "16, Teen"
      },
      {
        "id": "b-mx0qg1td33f5zw",
        "type": "fact",
        "label": "Player profile:",
        "text": "Fans of tactical strategy, chess, competitive board games, fantasy worlds and games with a high skill ceiling."
      },
      {
        "id": "b-summary",
        "type": "title",
        "text": "Game Summary"
      },
      {
        "id": "b-mx3pxad8gas845",
        "type": "paragraph",
        "text": "Across the boundless realms of the **Supernal**, beings of immeasurable power wage an eternal war for supremacy. The great supernals, wielders of extraordinary energies, summon the spirits of fallen warriors, beasts and ancient beings, restoring them to flesh in the likeness of their perfected forms. The  nature and might of each summoned entity are shaped by the power of its master, but even more by the strength of their spirit."
      },
      {
        "id": "b-mx3pxad8co00ql",
        "type": "paragraph",
        "text": "From forgotten battlefields to worlds beyond mortal comprehension, armies rise anew, champions clash and entire realms are caught in the struggle between the mighty. In this war beyond the stars, only those who master the forces of the Supernal shall endure."
      },
      {
        "id": "b-outline",
        "type": "title",
        "text": "Game Outline"
      },
      {
        "id": "b-mx3pxad83k4g8i",
        "type": "paragraph",
        "text": "This is a turn-based fantasy strategy game set across the boundless realms of the Supernal, an ancient and mysterious existence shaped by primordial forces, forgotten histories and powers beyond mortal comprehension. Players take the role of Supernals, immensely powerful beings capable of commanding legions of warriors, mythical beasts and supernatural entities."
      },
      {
        "id": "b-mx3pxad8wz475k",
        "type": "paragraph",
        "text": "Each entity belongs to a distinct Tier, representing its power and the amount of energy required to wield it. Every turn, players must decide how best to distribute their available energy among the pieces already on the battlefield: channel their power into several lower-tier entities to execute multiple actions, or concentrate their energy on a single high-tier champion to unleash its full potential. Every choice carries strategic consequences, making energy management, unit composition and tactical foresight essential to victory."
      },
      {
        "id": "b-mx3pxad8o2le0v",
        "type": "paragraph",
        "text": "**Master your dominion.** Harness primordial energies, uncover forgotten powers and command beings drawn from the deepest reaches of existence."
      },
      {
        "id": "b-mx3pxad8bcumct",
        "type": "paragraph",
        "text": "**Forge your strategy.** Direct numerous lower-tier warriors across the battlefield, or concentrate your energy on fewer, more formidable entities of higher Tiers."
      },
      {
        "id": "b-mx3pxad89x9owb",
        "type": "paragraph",
        "text": "**Command the extraordinary.** Lead an array of champions, mythical beasts and supernatural beings, each with distinct characteristics, abilities and battlefield roles."
      },
      {
        "id": "b-mx3pxad8tim1st",
        "type": "paragraph",
        "text": "**Foresee. Outwit. Overwhelm.** Read your enemy before they make their move. Anticipate their every intention, exploit their every weakness and punish their every mistake. Stay several moves ahead, command the battlefield and make your superiority absolute."
      },
      {
        "id": "b-mx3pxad9voaszm",
        "type": "paragraph",
        "text": "**Pursue supremacy.** Master ancient rituals, manage your energy and devise ingenious strategies to overcome even the mightiest of adversaries."
      },
      {
        "id": "b-mx3pxad9b4o63z",
        "type": "paragraph",
        "text": "**Remember —** true power is not measured by the strength of a single champion, but by how wisely you command the forces at your disposal."
      },
      {
        "id": "b-mx0qaxdxxamjod",
        "type": "title",
        "text": "Unique Selling Points"
      },
      {
        "id": "b-mx3pxad9rxyw1s",
        "type": "paragraph",
        "text": "**(ordered by priority)**"
      },
      {
        "id": "b-mx3pxad99y9agy",
        "type": "list",
        "ordered": false,
        "items": [
          "Turn-Based Tactical Strategy",
          "Tier-Based Units & Energy Management",
          "Foresight, Prediction & Mind Games",
          "Stealth & Concealed Actions",
          "Supernal Powers & Unique Abilities",
          "Diverse Champions, Beasts & Entities",
          "Strategic Positioning & Tactical Synergies",
          "Upgrades & Fusion",
          "Ancient Mystical World & Cosmic Fantasy",
          "Pursuit of Supremacy"
        ]
      },
      {
        "id": "b-competitors",
        "type": "title",
        "text": "Competitive Products"
      },
      {
        "id": "b-mx3pxad9jf9wov",
        "type": "list",
        "ordered": false,
        "items": [
          "Chess Evolved",
          "Heroes of Might and Magic III",
          "Chess Arena",
          "Duelyst",
          "Into the Breach",
          "Hero Academy",
          "Auto Chess",
          "Songs of Conquest",
          "The Last Spell"
        ]
      }
    ]
  },
  "data/documents/ten-page-gdd.json": {
    "id": "ten-page-gdd",
    "kicker": "ALLURE OF THE SUPERNAL",
    "title": "Ten Page Game Design Document",
    "lede": "**Work In Progress**",
    "blocks": [
      {
        "id": "t-platform",
        "type": "fact",
        "label": "Platform",
        "text": "PC, Mac, Steam and Epic"
      },
      {
        "id": "t-age",
        "type": "fact",
        "label": "Target Age of Players",
        "text": "14-36"
      },
      {
        "id": "t-rating",
        "type": "fact",
        "label": "Intended Entertainment Software Rating Board",
        "text": "16, Teen"
      },
      {
        "id": "t-profile",
        "type": "fact",
        "label": "Player profile",
        "text": "Fans of tactical strategy, chess, competitive board games, fantasy worlds and games with a high skill ceiling."
      },
      {
        "id": "t-outline",
        "type": "title",
        "text": "Game Outline"
      },
      {
        "id": "b-mx3frpworkiu3r",
        "type": "paragraph",
        "text": "This is a turn-based fantasy strategy game set across the boundless realms of the Supernal, an ancient and mysterious existence shaped by primordial forces, forgotten histories and powers beyond mortal comprehension. Players take the role of Supernals, immensely powerful beings capable of commanding legions of warriors, mythical beasts and supernatural entities."
      },
      {
        "id": "b-mx3frpwovbxucu",
        "type": "paragraph",
        "text": "Each entity belongs to a distinct Tier, representing its power and the amount of energy required to wield it. Every turn, players must decide how best to distribute their available energy among the pieces already on the battlefield: channel their power into several lower-tier entities to execute multiple actions, or concentrate their energy on a single high-tier champion to unleash its full potential."
      },
      {
        "id": "t-story",
        "type": "title",
        "text": "Game Story Summary"
      },
      {
        "id": "b-mx3frpwokyjqqj",
        "type": "paragraph",
        "text": "Across the boundless realms of the **Supernal**, beings of immeasurable power wage an eternal war for supremacy. The great supernals, wielders of extraordinary energies, summon the spirits of fallen warriors, beasts and ancient beings, restoring them to flesh in the likeness of their perfected forms. The nature and might of each summoned entity are shaped by the power of its master, but even more by the strength of their spirit."
      },
      {
        "id": "b-mx3frpwooxqfxx",
        "type": "paragraph",
        "text": "From forgotten battlefields to worlds beyond mortal comprehension, armies rise anew, champions clash and entire realms are caught in the struggle between the mighty. In this war beyond the stars, only those who master the forces of the Supernal shall endure."
      },
      {
        "id": "t-flow",
        "type": "title",
        "text": "Game Flow"
      },
      {
        "id": "b-mx3frpworas8k7",
        "type": "paragraph",
        "text": "A match is a series of turns. On each turn a Supernal spends energy to act with the entities already on the battlefield. Spreading that energy across several lower-tier pieces produces more actions. Spending it on one high-tier champion commits the turn to that champion's full potential. The turn ends when the energy is spent or the player passes."
      },
      {
        "id": "t-gameplay",
        "type": "title",
        "text": "Gameplay"
      },
      {
        "id": "b-mx3frpwok2umcw",
        "type": "paragraph",
        "text": "**Master your dominion.** Harness primordial energies, uncover forgotten powers and command beings drawn from the deepest reaches of existence."
      },
      {
        "id": "b-mx3frpwoscdt9g",
        "type": "paragraph",
        "text": "**Forge your strategy.** Direct numerous lower-tier warriors across the battlefield, or concentrate your energy on fewer, more formidable entities of higher Tiers."
      },
      {
        "id": "b-mx3frpwonhdcps",
        "type": "paragraph",
        "text": "**Command the extraordinary.** Lead an array of champions, mythical beasts and supernatural beings, each with distinct characteristics, abilities and battlefield roles."
      },
      {
        "id": "t-world",
        "type": "title",
        "text": "Game World"
      },
      {
        "id": "b-mx3frpwojma9m0",
        "type": "paragraph",
        "text": "The war is fought across the realms of the Supernal: forgotten battlefields and worlds beyond mortal comprehension, shaped by primordial forces, forgotten histories and powers that outlast any single army."
      },
      {
        "id": "t-experience",
        "type": "title",
        "text": "Game Experience"
      },
      {
        "id": "b-mx3frpwoy4raw7",
        "type": "paragraph",
        "text": "**Foresee. Outwit. Overwhelm.** Read the enemy before they move. Anticipate their intention, exploit the weakness, and punish the mistake. The intended feeling is staying several moves ahead, not reacting to the last blow."
      },
      {
        "id": "b-mx3frpwoguxj6p",
        "type": "paragraph",
        "text": "**Pursue supremacy.** Master ancient rituals, manage energy and devise strategies that overcome a stronger champion. Power is measured by how the host is commanded, not by one piece."
      },
      {
        "id": "t-mechanics",
        "type": "title",
        "text": "Gameplay Mechanics & Unique Selling Points"
      },
      {
        "id": "b-mx3frpwoexss6o",
        "type": "paragraph",
        "text": "**(ordered by priority)**"
      },
      {
        "id": "b-mx3frpwo0nrmoz",
        "type": "list",
        "ordered": true,
        "items": [
          "Turn-Based Tactical Strategy",
          "Tier-Based Units & Energy Management",
          "Foresight, Prediction & Mind Games",
          "Stealth & Concealed Actions",
          "Supernal Powers & Unique Abilities",
          "Diverse Champions, Beasts & Entities",
          "Strategic Positioning & Tactical Synergies",
          "Upgrades & Fusion",
          "Ancient Mystical World & Cosmic Fantasy",
          "Pursuit of Supremacy"
        ]
      },
      {
        "id": "t-factions",
        "type": "title",
        "text": "Factions"
      },
      {
        "id": "b-mx3frpwog2gp22",
        "type": "paragraph",
        "text": "Each player is a Supernal. Their host is summoned from fallen warriors, beasts and ancient beings, and is shaped by the master's power and by the strength of those spirits. Named factions are not set yet."
      },
      {
        "id": "t-money",
        "type": "title",
        "text": "Monetization"
      },
      {
        "id": "b-mx3frpwom78dh9",
        "type": "paragraph",
        "text": "Not set."
      }
    ]
  },
  "data/documents/ux-principles.json": {
    "id": "ux-principles",
    "kicker": "ALLURE OF THE SUPERNAL",
    "title": "UX Principles",
    "lede": "How the player is required to act. Add the next principle under this one.",
    "blocks": [
      {
        "id": "ux-1",
        "type": "title",
        "text": "1. Minimum input"
      },
      {
        "id": "b-mx3fpy958zm2q6",
        "type": "paragraph",
        "text": "The user should have the minimum amount of inputs required in game. If his strategy and direction and choices can be detected with a single click, then that should be reality. Vice verse the systems should be designed so that few inputs determine the player's will."
      },
      {
        "id": "b-mx3fpy9576amaf",
        "type": "paragraph",
        "text": "Do not add a second click, a confirm, or a separate aim when the intent is already known from the first click. One click carries the order."
      },
      {
        "id": "b-mx3fpy95e8mvct",
        "type": "paragraph",
        "text": "Abilities and systems should be designed in such a way that allows the user to play with minimum input/clicks."
      },
      {
        "id": "ux-2",
        "type": "title",
        "text": "2. Distinct sound"
      },
      {
        "id": "ux-2-body",
        "type": "paragraph",
        "text": "Each ability, movement, or action a player takes requires a memorable, suitable, and recognizable sound effect that corresponds to it. The sounds must not be so similar to the rest that the game becomes boring."
      },
      {
        "id": "ux-2-variation",
        "type": "paragraph",
        "text": "Even the same sound effect should have a slight variation, so the player feels the difference and the game feels more organic."
      }
    ]
  },
  "data/heroes/red-knight.json": {
    "id": "red-knight",
    "name": "Red Knight",
    "epithet": "",
    "code": "RK-01",
    "summary": "A close-range sentinel. Adjacent attackers take retaliation with on-hit effects. Taunt forces nearby enemies to strike him; if he lives, he restores to full health.",
    "phase": "",
    "contentStatus": "",
    "productionStateId": "state-concept",
    "tierId": "tier-2",
    "allegianceId": "",
    "roleIds": [],
    "tagIds": [],
    "artwork": {
      "kind": "path",
      "value": "data/images/img-mvmf7tnwnw386p.jpg"
    },
    "stats": [
      {
        "id": "HP",
        "value": "20"
      },
      {
        "id": "HPR",
        "value": "2"
      },
      {
        "id": "AD",
        "value": "7"
      },
      {
        "id": "ATR",
        "value": "1"
      },
      {
        "id": "ARM",
        "value": "3"
      },
      {
        "id": "CRIT",
        "value": "10%"
      }
    ],
    "movement": {
      "squares": [
        {
          "row": 1,
          "col": 3
        },
        {
          "row": 4,
          "col": 2
        },
        {
          "row": 2,
          "col": 2
        },
        {
          "row": 3,
          "col": 2
        },
        {
          "row": 2,
          "col": 3
        },
        {
          "row": 2,
          "col": 4
        },
        {
          "row": 3,
          "col": 4
        },
        {
          "row": 4,
          "col": 4
        },
        {
          "row": 4,
          "col": 3
        }
      ],
      "intermediateMustBeEmpty": true,
      "directions": [
        "orthogonal",
        "diagonal"
      ],
      "conditions": []
    },
    "abilities": [
      {
        "id": "rk-a1",
        "slot": "1",
        "name": "Stand Your Ground",
        "kind": "passive",
        "tagIds": [
          "tag-damage"
        ],
        "image": {
          "kind": "svg",
          "value": "\u003csvg viewBox=\"0 0 64 64\" fill=\"none\" aria-hidden=\"true\">\u003cpath d=\"M32 8l20 8v16c0 14-9 22-20 26C21 54 12 46 12 32V16z\" stroke=\"#f0c67a\" stroke-width=\"2.4\"/>\u003cpath d=\"M32 18v22\" stroke=\"#ff7340\" stroke-width=\"2.4\" stroke-linecap=\"round\"/>\u003cpath d=\"M22 32h20\" stroke=\"#f6f0e6\" stroke-width=\"2\" stroke-linecap=\"round\"/>\u003c/svg>"
        },
        "cooldown": "—",
        "cost": "None",
        "range": "Adjacent",
        "summary": "Whenever the Red Knight is attacked from an adjacent tile, the enemy receives retaliation, applying on-hit effects.",
        "lore": "",
        "effects": [
          "Triggers when the Red Knight is attacked from an adjacent tile.",
          "The attacker receives retaliation.",
          "Retaliation applies on-hit effects."
        ],
        "upgrades": [],
        "interactions": [],
        "damage": "",
        "healing": "",
        "scaling": "",
        "duration": "",
        "charges": "",
        "aoe": "",
        "statusEffects": [],
        "variants": [],
        "linkedEntryIds": []
      },
      {
        "id": "rk-a2",
        "slot": "2",
        "name": "Taunt",
        "kind": "active",
        "tagIds": [
          "tag-control"
        ],
        "image": {
          "kind": "svg",
          "value": "\u003csvg viewBox=\"0 0 64 64\" fill=\"none\" aria-hidden=\"true\">\u003ccircle cx=\"32\" cy=\"32\" r=\"10\" fill=\"#ff7340\"/>\u003cpath d=\"M32 8v6M32 50v6M8 32h6M50 32h6M14 14l5 5M45 45l5 5M14 50l5-5M45 19l5-5\" stroke=\"#f0c67a\" stroke-width=\"2.4\" stroke-linecap=\"round\"/>\u003c/svg>"
        },
        "cooldown": "8",
        "cost": "None",
        "range": "1 tile",
        "summary": "All enemy units within 1 range attack the Red Knight and are stunned for the next turn. After the attacks, if he survives, the knight restores his health to max.",
        "lore": "",
        "effects": [
          "All enemy units within 1 range are forced to attack the Red Knight.",
          "Those enemies are stunned for the next turn.",
          "If the Red Knight survives those attacks, his health is restored to max."
        ],
        "upgrades": [],
        "interactions": [],
        "damage": "",
        "healing": "",
        "scaling": "",
        "duration": "",
        "charges": "",
        "aoe": "",
        "statusEffects": [],
        "variants": [],
        "linkedEntryIds": []
      }
    ],
    "lore": [],
    "related": [],
    "versionTenths": 3,
    "currentVersion": "0.3",
    "createdAt": "2026-10-24T13:02:00.000Z",
    "updatedAt": "2026-10-24T13:15:12.205Z"
  },
  "data/heroes/sample-hero-01.json": {
    "id": "sample-hero-01",
    "name": "Sample Hero",
    "epithet": "Design Exemplar",
    "code": "SH-01",
    "summary": "Sample layout text. This page shows how a hero dossier should feel: cinematic art, a readable stat sheet, and ability cards large enough to scan at a distance. None of the numbers or names below are game design.",
    "phase": "Pre-production sample",
    "contentStatus": "sample",
    "productionStateId": "state-draft",
    "tierId": "tier-3",
    "allegianceId": "",
    "roleIds": [
      "role-vanguard",
      "role-controller"
    ],
    "tagIds": [],
    "artwork": {
      "kind": "path",
      "value": "data/images/img-mvmfde55y6cj7p.jpg"
    },
    "stats": [
      {
        "id": "HP",
        "value": "120"
      },
      {
        "id": "HPR",
        "value": "4"
      },
      {
        "id": "AD",
        "value": "18"
      },
      {
        "id": "ATR",
        "value": "2"
      },
      {
        "id": "ARM",
        "value": "12"
      },
      {
        "id": "CRIT",
        "value": "8%"
      }
    ],
    "movement": {
      "squares": [
        {
          "row": 0,
          "col": 0
        },
        {
          "row": 0,
          "col": 3
        },
        {
          "row": 0,
          "col": 6
        },
        {
          "row": 1,
          "col": 1
        },
        {
          "row": 1,
          "col": 3
        },
        {
          "row": 1,
          "col": 5
        },
        {
          "row": 2,
          "col": 2
        },
        {
          "row": 2,
          "col": 3
        },
        {
          "row": 2,
          "col": 4
        },
        {
          "row": 3,
          "col": 0
        },
        {
          "row": 3,
          "col": 1
        },
        {
          "row": 3,
          "col": 2
        },
        {
          "row": 3,
          "col": 4
        },
        {
          "row": 3,
          "col": 5
        },
        {
          "row": 3,
          "col": 6
        },
        {
          "row": 4,
          "col": 2
        },
        {
          "row": 4,
          "col": 3
        },
        {
          "row": 4,
          "col": 4
        },
        {
          "row": 5,
          "col": 1
        },
        {
          "row": 5,
          "col": 3
        },
        {
          "row": 5,
          "col": 5
        },
        {
          "row": 6,
          "col": 0
        },
        {
          "row": 6,
          "col": 3
        },
        {
          "row": 6,
          "col": 6
        }
      ],
      "intermediateMustBeEmpty": true,
      "directions": [
        "orthogonal",
        "diagonal"
      ],
      "conditions": []
    },
    "abilities": [
      {
        "id": "a1",
        "slot": "1",
        "name": "Unwritten Mark",
        "kind": "passive",
        "tagIds": [
          "tag-damage"
        ],
        "image": {
          "kind": "svg",
          "value": "\u003csvg viewBox=\"0 0 64 64\" fill=\"none\" aria-hidden=\"true\">\u003ccircle cx=\"32\" cy=\"32\" r=\"18\" stroke=\"#f0c67a\" stroke-width=\"2.4\"/>\u003ccircle cx=\"32\" cy=\"32\" r=\"6\" fill=\"#ff7340\"/>\u003cpath d=\"M32 8v8M32 48v8M8 32h8M48 32h8\" stroke=\"#f6f0e6\" stroke-width=\"2\" stroke-linecap=\"round\"/>\u003c/svg>"
        },
        "cooldown": "—",
        "cost": "None",
        "range": "—",
        "summary": "Sample. Damaging a hostile unit places a Mark for 4 seconds. Marked units take increased damage from this hero’s abilities.",
        "lore": "",
        "effects": [
          "Mark lasts 4 seconds (sample).",
          "Marked units take +8% damage from this hero (sample).",
          "No ranks. This passive is always on in the sample.",
          "Ability 4 consumes Mark to add a stun.",
          "Sample item Ember Phylactery does not affect this passive."
        ],
        "upgrades": [],
        "interactions": [],
        "damage": "",
        "healing": "",
        "scaling": "",
        "duration": "",
        "charges": "",
        "aoe": "",
        "statusEffects": [],
        "variants": [],
        "linkedEntryIds": []
      },
      {
        "id": "a2",
        "slot": "2",
        "name": "Gilded Arc",
        "kind": "active",
        "tagIds": [
          "tag-damage",
          "tag-control"
        ],
        "image": {
          "kind": "svg",
          "value": "\u003csvg viewBox=\"0 0 64 64\" fill=\"none\" aria-hidden=\"true\">\u003cpath d=\"M14 46c10-22 26-28 40-24\" stroke=\"#f0c67a\" stroke-width=\"3\" stroke-linecap=\"round\"/>\u003cpath d=\"M18 28l-8 6 8 2z\" fill=\"#ff7340\"/>\u003cpath d=\"M46 18l8-2-2 8z\" fill=\"#f6f0e6\"/>\u003c/svg>"
        },
        "cooldown": "9s",
        "cost": "40 Focus",
        "range": "3 tiles",
        "summary": "Sample. A sweeping arc in front of the hero. Units hit are slowed briefly.",
        "lore": "",
        "effects": [
          "Damage: 80 / 120 / 160 / 200 (sample).",
          "Slow: 20% for 1.5 seconds (sample).",
          "Later ranks shorten the cooldown (sample).",
          "Applies Unwritten Mark.",
          "Does not break the sample root from Binding Halo."
        ],
        "upgrades": [],
        "interactions": [],
        "damage": "",
        "healing": "",
        "scaling": "",
        "duration": "",
        "charges": "",
        "aoe": "",
        "statusEffects": [],
        "variants": [],
        "linkedEntryIds": []
      },
      {
        "id": "a3",
        "slot": "3",
        "name": "Step Between",
        "kind": "active",
        "tagIds": [
          "tag-movement"
        ],
        "image": {
          "kind": "svg",
          "value": "\u003csvg viewBox=\"0 0 64 64\" fill=\"none\" aria-hidden=\"true\">\u003cpath d=\"M18 22l14-8 14 8\" stroke=\"#f0c67a\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>\u003cpath d=\"M18 38l14-8 14 8\" stroke=\"#ff7340\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>\u003cpath d=\"M18 52l14-8 14 8\" stroke=\"#f6f0e6\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>\u003c/svg>"
        },
        "cooldown": "14s",
        "cost": "30 Focus",
        "range": "2 tiles",
        "summary": "Sample. The hero shifts a short distance and leaves an afterimage that draws attention for a moment.",
        "lore": "",
        "effects": [
          "Dash up to 2 tiles (sample).",
          "Afterimage taunts for 2 seconds (sample).",
          "A later rank lets the dash cross one blocking edge (sample).",
          "Can be cast during the sample slow from Gilded Arc."
        ],
        "upgrades": [],
        "interactions": [],
        "damage": "",
        "healing": "",
        "scaling": "",
        "duration": "",
        "charges": "",
        "aoe": "",
        "statusEffects": [],
        "variants": [],
        "linkedEntryIds": []
      },
      {
        "id": "a4",
        "slot": "4",
        "name": "Binding Halo",
        "kind": "active",
        "tagIds": [
          "tag-control"
        ],
        "image": {
          "kind": "svg",
          "value": "\u003csvg viewBox=\"0 0 64 64\" fill=\"none\" aria-hidden=\"true\">\u003ccircle cx=\"32\" cy=\"32\" r=\"16\" stroke=\"#f0c67a\" stroke-width=\"2.4\"/>\u003ccircle cx=\"32\" cy=\"32\" r=\"7\" stroke=\"#ff7340\" stroke-width=\"2.4\"/>\u003ccircle cx=\"32\" cy=\"32\" r=\"2.2\" fill=\"#f6f0e6\"/>\u003c/svg>"
        },
        "cooldown": "12s",
        "cost": "50 Focus",
        "range": "Self",
        "summary": "Sample. A ring expands around the hero. Hostile units that remain inside are rooted.",
        "lore": "",
        "effects": [
          "Ring radius: 2 tiles (sample).",
          "Root: 1.25 seconds after standing in the ring for 1 second (sample).",
          "A later rank increases the radius (sample).",
          "Marked units inside the ring take the bonus from Unwritten Mark."
        ],
        "upgrades": [],
        "interactions": [],
        "damage": "",
        "healing": "",
        "scaling": "",
        "duration": "",
        "charges": "",
        "aoe": "",
        "statusEffects": [],
        "variants": [],
        "linkedEntryIds": []
      }
    ],
    "lore": [
      "Sample. This paragraph exists so the lore column can be judged for measure, contrast, and pace. It is not backstory for Allure of the Supernal.",
      "Sample. A second paragraph shows how longer reading text sits beside the draft history. Replace both blocks with real writing after this layout is approved."
    ],
    "related": [
      {
        "id": "link-mvjmtvbq7uitgw",
        "targetType": "external",
        "targetId": "",
        "name": "Sample Rival",
        "note": "Linked entity. No page yet — held until this layout is approved.",
        "type": "Hero"
      },
      {
        "id": "link-mvjmtvbqmjha7q",
        "targetType": "external",
        "targetId": "",
        "name": "Ember Phylactery",
        "note": "Sample item referenced by the ultimate. Not a real item.",
        "type": "Item"
      },
      {
        "id": "link-mvjmtvbqwbvxbh",
        "targetType": "external",
        "targetId": "",
        "name": "Choir Steps",
        "note": "Sample battlefield name used only to show a cross-link.",
        "type": "Map"
      }
    ],
    "versionTenths": 2,
    "currentVersion": "0.2",
    "createdAt": "2026-10-22T14:24:25.046Z",
    "updatedAt": "2026-10-24T13:18:57.897Z"
  },
  "data/history/red-knight.json": [
    {
      "heroId": "red-knight",
      "versionTenths": 3,
      "versionLabel": "0.3",
      "timestamp": "2026-10-24T13:15:12.205Z",
      "productionStateId": "state-concept",
      "summary": "Stats Changed — Attack: 0 → 7",
      "summaryLines": [
        "Stats Changed — Attack: 0 → 7",
        "Movement Changed — squares added: (empty) → 2,2 · 3,2 · 2,3 · 2,4 · 3,4 · 4,4 · 4,3; squares removed: 1,1 · 5,5 → (empty)"
      ],
      "changeGroups": [
        {
          "type": "stats",
          "title": "Stats Changed",
          "changes": [
            {
              "field": "Attack",
              "prev": "0",
              "next": "7",
              "statId": "AD"
            }
          ]
        },
        {
          "type": "movement",
          "title": "Movement Changed",
          "changes": [
            {
              "field": "squares added",
              "prev": "",
              "next": "2,2 · 3,2 · 2,3 · 2,4 · 3,4 · 4,4 · 4,3",
              "squares": [
                "2,2",
                "3,2",
                "2,3",
                "2,4",
                "3,4",
                "4,4",
                "4,3"
              ]
            },
            {
              "field": "squares removed",
              "prev": "1,1 · 5,5",
              "next": "",
              "squares": [
                "1,1",
                "5,5"
              ]
            }
          ]
        }
      ]
    },
    {
      "heroId": "red-knight",
      "versionTenths": 2,
      "versionLabel": "0.2",
      "timestamp": "2026-10-24T13:14:38.022Z",
      "productionStateId": "state-concept",
      "summary": "Hero Information Changed — artwork: (none) → data/images/img-mvmf7tnwnw386p.jpg",
      "summaryLines": [
        "Hero Information Changed — artwork: (none) → data/images/img-mvmf7tnwnw386p.jpg",
        "Movement Changed — squares added: (empty) → 1,3 · 1,1 · 4,2 · 5,5"
      ],
      "changeGroups": [
        {
          "type": "heroInfo",
          "title": "Hero Information Changed",
          "changes": [
            {
              "field": "artwork",
              "prev": "(none)",
              "next": "data/images/img-mvmf7tnwnw386p.jpg",
              "prevImage": {
                "kind": "path",
                "value": ""
              },
              "nextImage": {
                "kind": "path",
                "value": "data/images/img-mvmf7tnwnw386p.jpg"
              }
            }
          ]
        },
        {
          "type": "movement",
          "title": "Movement Changed",
          "changes": [
            {
              "field": "squares added",
              "prev": "",
              "next": "1,3 · 1,1 · 4,2 · 5,5",
              "squares": [
                "1,3",
                "1,1",
                "4,2",
                "5,5"
              ]
            }
          ]
        }
      ]
    },
    {
      "heroId": "red-knight",
      "versionTenths": 1,
      "versionLabel": "0.1",
      "timestamp": "2026-10-24T13:02:00.000Z",
      "productionStateId": "state-concept",
      "summary": "Hero created.",
      "changeGroups": [
        {
          "type": "created",
          "title": "Hero Created",
          "changes": [
            {
              "field": "name",
              "prev": "",
              "next": "Red Knight"
            }
          ]
        }
      ]
    }
  ],
  "data/history/red-knight/1.json": {
    "heroId": "red-knight",
    "versionTenths": 1,
    "hero": {
      "id": "red-knight",
      "name": "Red Knight",
      "epithet": "",
      "code": "RK-01",
      "summary": "A close-range sentinel. Adjacent attackers take retaliation with on-hit effects. Taunt forces nearby enemies to strike him; if he lives, he restores to full health.",
      "phase": "",
      "contentStatus": "",
      "productionStateId": "state-concept",
      "tierId": "tier-2",
      "roleIds": [],
      "tagIds": [],
      "artwork": {
        "kind": "path",
        "value": ""
      },
      "stats": [
        {
          "id": "HP",
          "value": "20"
        },
        {
          "id": "HPR",
          "value": "2"
        },
        {
          "id": "AD",
          "value": "0"
        },
        {
          "id": "ATR",
          "value": "1"
        },
        {
          "id": "ARM",
          "value": "3"
        },
        {
          "id": "CRIT",
          "value": "10%"
        }
      ],
      "movement": {
        "squares": [],
        "intermediateMustBeEmpty": true,
        "directions": [
          "orthogonal",
          "diagonal"
        ],
        "conditions": []
      },
      "abilities": [
        {
          "id": "rk-a1",
          "slot": "1",
          "name": "Stand Your Ground",
          "kind": "passive",
          "tagIds": [
            "tag-damage"
          ],
          "image": {
            "kind": "svg",
            "value": "\u003csvg viewBox=\"0 0 64 64\" fill=\"none\" aria-hidden=\"true\">\u003cpath d=\"M32 8l20 8v16c0 14-9 22-20 26C21 54 12 46 12 32V16z\" stroke=\"#f0c67a\" stroke-width=\"2.4\"/>\u003cpath d=\"M32 18v22\" stroke=\"#ff7340\" stroke-width=\"2.4\" stroke-linecap=\"round\"/>\u003cpath d=\"M22 32h20\" stroke=\"#f6f0e6\" stroke-width=\"2\" stroke-linecap=\"round\"/>\u003c/svg>"
          },
          "cooldown": "—",
          "cost": "None",
          "range": "Adjacent",
          "summary": "Whenever the Red Knight is attacked from an adjacent tile, the enemy receives retaliation, applying on-hit effects.",
          "lore": "",
          "effects": [
            "Triggers when the Red Knight is attacked from an adjacent tile.",
            "The attacker receives retaliation.",
            "Retaliation applies on-hit effects."
          ],
          "upgrades": [],
          "interactions": [],
          "damage": "",
          "healing": "",
          "scaling": "",
          "duration": "",
          "charges": "",
          "aoe": "",
          "statusEffects": [],
          "variants": [],
          "linkedEntryIds": []
        },
        {
          "id": "rk-a2",
          "slot": "2",
          "name": "Taunt",
          "kind": "active",
          "tagIds": [
            "tag-control"
          ],
          "image": {
            "kind": "svg",
            "value": "\u003csvg viewBox=\"0 0 64 64\" fill=\"none\" aria-hidden=\"true\">\u003ccircle cx=\"32\" cy=\"32\" r=\"10\" fill=\"#ff7340\"/>\u003cpath d=\"M32 8v6M32 50v6M8 32h6M50 32h6M14 14l5 5M45 45l5 5M14 50l5-5M45 19l5-5\" stroke=\"#f0c67a\" stroke-width=\"2.4\" stroke-linecap=\"round\"/>\u003c/svg>"
          },
          "cooldown": "8",
          "cost": "None",
          "range": "1 tile",
          "summary": "All enemy units within 1 range attack the Red Knight and are stunned for the next turn. After the attacks, if he survives, the knight restores his health to max.",
          "lore": "",
          "effects": [
            "All enemy units within 1 range are forced to attack the Red Knight.",
            "Those enemies are stunned for the next turn.",
            "If the Red Knight survives those attacks, his health is restored to max."
          ],
          "upgrades": [],
          "interactions": [],
          "damage": "",
          "healing": "",
          "scaling": "",
          "duration": "",
          "charges": "",
          "aoe": "",
          "statusEffects": [],
          "variants": [],
          "linkedEntryIds": []
        }
      ],
      "lore": [],
      "related": [],
      "versionTenths": 1,
      "currentVersion": "0.1",
      "createdAt": "2026-10-24T13:02:00.000Z",
      "updatedAt": "2026-10-24T13:02:00.000Z",
      "allegianceId": ""
    }
  },
  "data/history/red-knight/2.json": {
    "heroId": "red-knight",
    "versionTenths": 2,
    "hero": {
      "id": "red-knight",
      "name": "Red Knight",
      "epithet": "",
      "code": "RK-01",
      "summary": "A close-range sentinel. Adjacent attackers take retaliation with on-hit effects. Taunt forces nearby enemies to strike him; if he lives, he restores to full health.",
      "phase": "",
      "contentStatus": "",
      "productionStateId": "state-concept",
      "tierId": "tier-2",
      "allegianceId": "",
      "roleIds": [],
      "tagIds": [],
      "artwork": {
        "kind": "path",
        "value": "data/images/img-mvmf7tnwnw386p.jpg"
      },
      "stats": [
        {
          "id": "HP",
          "value": "20"
        },
        {
          "id": "HPR",
          "value": "2"
        },
        {
          "id": "AD",
          "value": "0"
        },
        {
          "id": "ATR",
          "value": "1"
        },
        {
          "id": "ARM",
          "value": "3"
        },
        {
          "id": "CRIT",
          "value": "10%"
        }
      ],
      "movement": {
        "squares": [
          {
            "row": 1,
            "col": 3
          },
          {
            "row": 1,
            "col": 1
          },
          {
            "row": 4,
            "col": 2
          },
          {
            "row": 5,
            "col": 5
          }
        ],
        "intermediateMustBeEmpty": true,
        "directions": [
          "orthogonal",
          "diagonal"
        ],
        "conditions": []
      },
      "abilities": [
        {
          "id": "rk-a1",
          "slot": "1",
          "name": "Stand Your Ground",
          "kind": "passive",
          "tagIds": [
            "tag-damage"
          ],
          "image": {
            "kind": "svg",
            "value": "\u003csvg viewBox=\"0 0 64 64\" fill=\"none\" aria-hidden=\"true\">\u003cpath d=\"M32 8l20 8v16c0 14-9 22-20 26C21 54 12 46 12 32V16z\" stroke=\"#f0c67a\" stroke-width=\"2.4\"/>\u003cpath d=\"M32 18v22\" stroke=\"#ff7340\" stroke-width=\"2.4\" stroke-linecap=\"round\"/>\u003cpath d=\"M22 32h20\" stroke=\"#f6f0e6\" stroke-width=\"2\" stroke-linecap=\"round\"/>\u003c/svg>"
          },
          "cooldown": "—",
          "cost": "None",
          "range": "Adjacent",
          "summary": "Whenever the Red Knight is attacked from an adjacent tile, the enemy receives retaliation, applying on-hit effects.",
          "lore": "",
          "effects": [
            "Triggers when the Red Knight is attacked from an adjacent tile.",
            "The attacker receives retaliation.",
            "Retaliation applies on-hit effects."
          ],
          "upgrades": [],
          "interactions": [],
          "damage": "",
          "healing": "",
          "scaling": "",
          "duration": "",
          "charges": "",
          "aoe": "",
          "statusEffects": [],
          "variants": [],
          "linkedEntryIds": []
        },
        {
          "id": "rk-a2",
          "slot": "2",
          "name": "Taunt",
          "kind": "active",
          "tagIds": [
            "tag-control"
          ],
          "image": {
            "kind": "svg",
            "value": "\u003csvg viewBox=\"0 0 64 64\" fill=\"none\" aria-hidden=\"true\">\u003ccircle cx=\"32\" cy=\"32\" r=\"10\" fill=\"#ff7340\"/>\u003cpath d=\"M32 8v6M32 50v6M8 32h6M50 32h6M14 14l5 5M45 45l5 5M14 50l5-5M45 19l5-5\" stroke=\"#f0c67a\" stroke-width=\"2.4\" stroke-linecap=\"round\"/>\u003c/svg>"
          },
          "cooldown": "8",
          "cost": "None",
          "range": "1 tile",
          "summary": "All enemy units within 1 range attack the Red Knight and are stunned for the next turn. After the attacks, if he survives, the knight restores his health to max.",
          "lore": "",
          "effects": [
            "All enemy units within 1 range are forced to attack the Red Knight.",
            "Those enemies are stunned for the next turn.",
            "If the Red Knight survives those attacks, his health is restored to max."
          ],
          "upgrades": [],
          "interactions": [],
          "damage": "",
          "healing": "",
          "scaling": "",
          "duration": "",
          "charges": "",
          "aoe": "",
          "statusEffects": [],
          "variants": [],
          "linkedEntryIds": []
        }
      ],
      "lore": [],
      "related": [],
      "versionTenths": 2,
      "currentVersion": "0.2",
      "createdAt": "2026-10-24T13:02:00.000Z",
      "updatedAt": "2026-10-24T13:14:38.022Z"
    }
  },
  "data/history/red-knight/3.json": {
    "heroId": "red-knight",
    "versionTenths": 3,
    "hero": {
      "id": "red-knight",
      "name": "Red Knight",
      "epithet": "",
      "code": "RK-01",
      "summary": "A close-range sentinel. Adjacent attackers take retaliation with on-hit effects. Taunt forces nearby enemies to strike him; if he lives, he restores to full health.",
      "phase": "",
      "contentStatus": "",
      "productionStateId": "state-concept",
      "tierId": "tier-2",
      "allegianceId": "",
      "roleIds": [],
      "tagIds": [],
      "artwork": {
        "kind": "path",
        "value": "data/images/img-mvmf7tnwnw386p.jpg"
      },
      "stats": [
        {
          "id": "HP",
          "value": "20"
        },
        {
          "id": "HPR",
          "value": "2"
        },
        {
          "id": "AD",
          "value": "7"
        },
        {
          "id": "ATR",
          "value": "1"
        },
        {
          "id": "ARM",
          "value": "3"
        },
        {
          "id": "CRIT",
          "value": "10%"
        }
      ],
      "movement": {
        "squares": [
          {
            "row": 1,
            "col": 3
          },
          {
            "row": 4,
            "col": 2
          },
          {
            "row": 2,
            "col": 2
          },
          {
            "row": 3,
            "col": 2
          },
          {
            "row": 2,
            "col": 3
          },
          {
            "row": 2,
            "col": 4
          },
          {
            "row": 3,
            "col": 4
          },
          {
            "row": 4,
            "col": 4
          },
          {
            "row": 4,
            "col": 3
          }
        ],
        "intermediateMustBeEmpty": true,
        "directions": [
          "orthogonal",
          "diagonal"
        ],
        "conditions": []
      },
      "abilities": [
        {
          "id": "rk-a1",
          "slot": "1",
          "name": "Stand Your Ground",
          "kind": "passive",
          "tagIds": [
            "tag-damage"
          ],
          "image": {
            "kind": "svg",
            "value": "\u003csvg viewBox=\"0 0 64 64\" fill=\"none\" aria-hidden=\"true\">\u003cpath d=\"M32 8l20 8v16c0 14-9 22-20 26C21 54 12 46 12 32V16z\" stroke=\"#f0c67a\" stroke-width=\"2.4\"/>\u003cpath d=\"M32 18v22\" stroke=\"#ff7340\" stroke-width=\"2.4\" stroke-linecap=\"round\"/>\u003cpath d=\"M22 32h20\" stroke=\"#f6f0e6\" stroke-width=\"2\" stroke-linecap=\"round\"/>\u003c/svg>"
          },
          "cooldown": "—",
          "cost": "None",
          "range": "Adjacent",
          "summary": "Whenever the Red Knight is attacked from an adjacent tile, the enemy receives retaliation, applying on-hit effects.",
          "lore": "",
          "effects": [
            "Triggers when the Red Knight is attacked from an adjacent tile.",
            "The attacker receives retaliation.",
            "Retaliation applies on-hit effects."
          ],
          "upgrades": [],
          "interactions": [],
          "damage": "",
          "healing": "",
          "scaling": "",
          "duration": "",
          "charges": "",
          "aoe": "",
          "statusEffects": [],
          "variants": [],
          "linkedEntryIds": []
        },
        {
          "id": "rk-a2",
          "slot": "2",
          "name": "Taunt",
          "kind": "active",
          "tagIds": [
            "tag-control"
          ],
          "image": {
            "kind": "svg",
            "value": "\u003csvg viewBox=\"0 0 64 64\" fill=\"none\" aria-hidden=\"true\">\u003ccircle cx=\"32\" cy=\"32\" r=\"10\" fill=\"#ff7340\"/>\u003cpath d=\"M32 8v6M32 50v6M8 32h6M50 32h6M14 14l5 5M45 45l5 5M14 50l5-5M45 19l5-5\" stroke=\"#f0c67a\" stroke-width=\"2.4\" stroke-linecap=\"round\"/>\u003c/svg>"
          },
          "cooldown": "8",
          "cost": "None",
          "range": "1 tile",
          "summary": "All enemy units within 1 range attack the Red Knight and are stunned for the next turn. After the attacks, if he survives, the knight restores his health to max.",
          "lore": "",
          "effects": [
            "All enemy units within 1 range are forced to attack the Red Knight.",
            "Those enemies are stunned for the next turn.",
            "If the Red Knight survives those attacks, his health is restored to max."
          ],
          "upgrades": [],
          "interactions": [],
          "damage": "",
          "healing": "",
          "scaling": "",
          "duration": "",
          "charges": "",
          "aoe": "",
          "statusEffects": [],
          "variants": [],
          "linkedEntryIds": []
        }
      ],
      "lore": [],
      "related": [],
      "versionTenths": 3,
      "currentVersion": "0.3",
      "createdAt": "2026-10-24T13:02:00.000Z",
      "updatedAt": "2026-10-24T13:15:12.205Z"
    }
  },
  "data/history/sample-hero-01.json": [
    {
      "heroId": "sample-hero-01",
      "versionTenths": 2,
      "versionLabel": "0.2",
      "timestamp": "2026-10-24T13:18:57.897Z",
      "productionStateId": "state-draft",
      "summary": "Hero Information Changed — artwork: images/heroes/sample-hero-01.jpg → data/images/img-mvmfde55y6cj7p.jpg",
      "summaryLines": [
        "Hero Information Changed — artwork: images/heroes/sample-hero-01.jpg → data/images/img-mvmfde55y6cj7p.jpg"
      ],
      "changeGroups": [
        {
          "type": "heroInfo",
          "title": "Hero Information Changed",
          "changes": [
            {
              "field": "artwork",
              "prev": "images/heroes/sample-hero-01.jpg",
              "next": "data/images/img-mvmfde55y6cj7p.jpg",
              "prevImage": {
                "kind": "path",
                "value": "images/heroes/sample-hero-01.jpg"
              },
              "nextImage": {
                "kind": "path",
                "value": "data/images/img-mvmfde55y6cj7p.jpg"
              }
            }
          ]
        }
      ]
    },
    {
      "heroId": "sample-hero-01",
      "versionTenths": 1,
      "versionLabel": "0.1",
      "timestamp": "2026-10-22T14:24:25.058Z",
      "productionStateId": "state-draft",
      "summary": "Hero created.",
      "changeGroups": [
        {
          "type": "created",
          "title": "Hero Created",
          "changes": [
            {
              "field": "name",
              "prev": "",
              "next": "Sample Hero"
            }
          ]
        }
      ]
    }
  ],
  "data/history/sample-hero-01/1.json": {
    "heroId": "sample-hero-01",
    "versionTenths": 1,
    "hero": {
      "id": "sample-hero-01",
      "name": "Sample Hero",
      "epithet": "Design Exemplar",
      "code": "SH-01",
      "summary": "Sample layout text. This page shows how a hero dossier should feel: cinematic art, a readable stat sheet, and ability cards large enough to scan at a distance. None of the numbers or names below are game design.",
      "phase": "Pre-production sample",
      "contentStatus": "sample",
      "productionStateId": "state-draft",
      "tierId": "tier-3",
      "roleIds": [
        "role-vanguard",
        "role-controller"
      ],
      "tagIds": [],
      "artwork": {
        "kind": "path",
        "value": "images/heroes/sample-hero-01.jpg"
      },
      "stats": [
        {
          "id": "HP",
          "value": "120"
        },
        {
          "id": "HPR",
          "value": "4"
        },
        {
          "id": "AD",
          "value": "18"
        },
        {
          "id": "ATR",
          "value": "2"
        },
        {
          "id": "ARM",
          "value": "12"
        },
        {
          "id": "CRIT",
          "value": "8%"
        }
      ],
      "movement": {
        "squares": [
          {
            "row": 0,
            "col": 0
          },
          {
            "row": 0,
            "col": 3
          },
          {
            "row": 0,
            "col": 6
          },
          {
            "row": 1,
            "col": 1
          },
          {
            "row": 1,
            "col": 3
          },
          {
            "row": 1,
            "col": 5
          },
          {
            "row": 2,
            "col": 2
          },
          {
            "row": 2,
            "col": 3
          },
          {
            "row": 2,
            "col": 4
          },
          {
            "row": 3,
            "col": 0
          },
          {
            "row": 3,
            "col": 1
          },
          {
            "row": 3,
            "col": 2
          },
          {
            "row": 3,
            "col": 4
          },
          {
            "row": 3,
            "col": 5
          },
          {
            "row": 3,
            "col": 6
          },
          {
            "row": 4,
            "col": 2
          },
          {
            "row": 4,
            "col": 3
          },
          {
            "row": 4,
            "col": 4
          },
          {
            "row": 5,
            "col": 1
          },
          {
            "row": 5,
            "col": 3
          },
          {
            "row": 5,
            "col": 5
          },
          {
            "row": 6,
            "col": 0
          },
          {
            "row": 6,
            "col": 3
          },
          {
            "row": 6,
            "col": 6
          }
        ],
        "intermediateMustBeEmpty": true,
        "directions": [
          "orthogonal",
          "diagonal"
        ],
        "conditions": []
      },
      "abilities": [
        {
          "id": "a1",
          "slot": "1",
          "name": "Unwritten Mark",
          "kind": "passive",
          "tagIds": [
            "tag-damage"
          ],
          "image": {
            "kind": "svg",
            "value": "\u003csvg viewBox=\"0 0 64 64\" fill=\"none\" aria-hidden=\"true\">\u003ccircle cx=\"32\" cy=\"32\" r=\"18\" stroke=\"#f0c67a\" stroke-width=\"2.4\"/>\u003ccircle cx=\"32\" cy=\"32\" r=\"6\" fill=\"#ff7340\"/>\u003cpath d=\"M32 8v8M32 48v8M8 32h8M48 32h8\" stroke=\"#f6f0e6\" stroke-width=\"2\" stroke-linecap=\"round\"/>\u003c/svg>"
          },
          "cooldown": "—",
          "cost": "None",
          "range": "—",
          "summary": "Sample. Damaging a hostile unit places a Mark for 4 seconds. Marked units take increased damage from this hero’s abilities.",
          "lore": "",
          "effects": [
            "Mark lasts 4 seconds (sample).",
            "Marked units take +8% damage from this hero (sample).",
            "No ranks. This passive is always on in the sample.",
            "Ability 4 consumes Mark to add a stun.",
            "Sample item Ember Phylactery does not affect this passive."
          ],
          "upgrades": [],
          "interactions": [],
          "damage": "",
          "healing": "",
          "scaling": "",
          "duration": "",
          "charges": "",
          "aoe": "",
          "statusEffects": [],
          "variants": [],
          "linkedEntryIds": []
        },
        {
          "id": "a2",
          "slot": "2",
          "name": "Gilded Arc",
          "kind": "active",
          "tagIds": [
            "tag-damage",
            "tag-control"
          ],
          "image": {
            "kind": "svg",
            "value": "\u003csvg viewBox=\"0 0 64 64\" fill=\"none\" aria-hidden=\"true\">\u003cpath d=\"M14 46c10-22 26-28 40-24\" stroke=\"#f0c67a\" stroke-width=\"3\" stroke-linecap=\"round\"/>\u003cpath d=\"M18 28l-8 6 8 2z\" fill=\"#ff7340\"/>\u003cpath d=\"M46 18l8-2-2 8z\" fill=\"#f6f0e6\"/>\u003c/svg>"
          },
          "cooldown": "9s",
          "cost": "40 Focus",
          "range": "3 tiles",
          "summary": "Sample. A sweeping arc in front of the hero. Units hit are slowed briefly.",
          "lore": "",
          "effects": [
            "Damage: 80 / 120 / 160 / 200 (sample).",
            "Slow: 20% for 1.5 seconds (sample).",
            "Later ranks shorten the cooldown (sample).",
            "Applies Unwritten Mark.",
            "Does not break the sample root from Binding Halo."
          ],
          "upgrades": [],
          "interactions": [],
          "damage": "",
          "healing": "",
          "scaling": "",
          "duration": "",
          "charges": "",
          "aoe": "",
          "statusEffects": [],
          "variants": [],
          "linkedEntryIds": []
        },
        {
          "id": "a3",
          "slot": "3",
          "name": "Step Between",
          "kind": "active",
          "tagIds": [
            "tag-movement"
          ],
          "image": {
            "kind": "svg",
            "value": "\u003csvg viewBox=\"0 0 64 64\" fill=\"none\" aria-hidden=\"true\">\u003cpath d=\"M18 22l14-8 14 8\" stroke=\"#f0c67a\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>\u003cpath d=\"M18 38l14-8 14 8\" stroke=\"#ff7340\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>\u003cpath d=\"M18 52l14-8 14 8\" stroke=\"#f6f0e6\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>\u003c/svg>"
          },
          "cooldown": "14s",
          "cost": "30 Focus",
          "range": "2 tiles",
          "summary": "Sample. The hero shifts a short distance and leaves an afterimage that draws attention for a moment.",
          "lore": "",
          "effects": [
            "Dash up to 2 tiles (sample).",
            "Afterimage taunts for 2 seconds (sample).",
            "A later rank lets the dash cross one blocking edge (sample).",
            "Can be cast during the sample slow from Gilded Arc."
          ],
          "upgrades": [],
          "interactions": [],
          "damage": "",
          "healing": "",
          "scaling": "",
          "duration": "",
          "charges": "",
          "aoe": "",
          "statusEffects": [],
          "variants": [],
          "linkedEntryIds": []
        },
        {
          "id": "a4",
          "slot": "4",
          "name": "Binding Halo",
          "kind": "active",
          "tagIds": [
            "tag-control"
          ],
          "image": {
            "kind": "svg",
            "value": "\u003csvg viewBox=\"0 0 64 64\" fill=\"none\" aria-hidden=\"true\">\u003ccircle cx=\"32\" cy=\"32\" r=\"16\" stroke=\"#f0c67a\" stroke-width=\"2.4\"/>\u003ccircle cx=\"32\" cy=\"32\" r=\"7\" stroke=\"#ff7340\" stroke-width=\"2.4\"/>\u003ccircle cx=\"32\" cy=\"32\" r=\"2.2\" fill=\"#f6f0e6\"/>\u003c/svg>"
          },
          "cooldown": "12s",
          "cost": "50 Focus",
          "range": "Self",
          "summary": "Sample. A ring expands around the hero. Hostile units that remain inside are rooted.",
          "lore": "",
          "effects": [
            "Ring radius: 2 tiles (sample).",
            "Root: 1.25 seconds after standing in the ring for 1 second (sample).",
            "A later rank increases the radius (sample).",
            "Marked units inside the ring take the bonus from Unwritten Mark."
          ],
          "upgrades": [],
          "interactions": [],
          "damage": "",
          "healing": "",
          "scaling": "",
          "duration": "",
          "charges": "",
          "aoe": "",
          "statusEffects": [],
          "variants": [],
          "linkedEntryIds": []
        }
      ],
      "lore": [
        "Sample. This paragraph exists so the lore column can be judged for measure, contrast, and pace. It is not backstory for Allure of the Supernal.",
        "Sample. A second paragraph shows how longer reading text sits beside the draft history. Replace both blocks with real writing after this layout is approved."
      ],
      "related": [
        {
          "id": "link-mvjmtvbq7uitgw",
          "targetType": "external",
          "targetId": "",
          "name": "Sample Rival",
          "note": "Linked entity. No page yet — held until this layout is approved.",
          "type": "Hero"
        },
        {
          "id": "link-mvjmtvbqmjha7q",
          "targetType": "external",
          "targetId": "",
          "name": "Ember Phylactery",
          "note": "Sample item referenced by the ultimate. Not a real item.",
          "type": "Item"
        },
        {
          "id": "link-mvjmtvbqwbvxbh",
          "targetType": "external",
          "targetId": "",
          "name": "Choir Steps",
          "note": "Sample battlefield name used only to show a cross-link.",
          "type": "Map"
        }
      ],
      "versionTenths": 1,
      "currentVersion": "0.1",
      "createdAt": "2026-10-22T14:24:25.046Z",
      "updatedAt": "2026-10-22T14:24:25.058Z",
      "allegianceId": ""
    }
  },
  "data/history/sample-hero-01/2.json": {
    "heroId": "sample-hero-01",
    "versionTenths": 2,
    "hero": {
      "id": "sample-hero-01",
      "name": "Sample Hero",
      "epithet": "Design Exemplar",
      "code": "SH-01",
      "summary": "Sample layout text. This page shows how a hero dossier should feel: cinematic art, a readable stat sheet, and ability cards large enough to scan at a distance. None of the numbers or names below are game design.",
      "phase": "Pre-production sample",
      "contentStatus": "sample",
      "productionStateId": "state-draft",
      "tierId": "tier-3",
      "allegianceId": "",
      "roleIds": [
        "role-vanguard",
        "role-controller"
      ],
      "tagIds": [],
      "artwork": {
        "kind": "path",
        "value": "data/images/img-mvmfde55y6cj7p.jpg"
      },
      "stats": [
        {
          "id": "HP",
          "value": "120"
        },
        {
          "id": "HPR",
          "value": "4"
        },
        {
          "id": "AD",
          "value": "18"
        },
        {
          "id": "ATR",
          "value": "2"
        },
        {
          "id": "ARM",
          "value": "12"
        },
        {
          "id": "CRIT",
          "value": "8%"
        }
      ],
      "movement": {
        "squares": [
          {
            "row": 0,
            "col": 0
          },
          {
            "row": 0,
            "col": 3
          },
          {
            "row": 0,
            "col": 6
          },
          {
            "row": 1,
            "col": 1
          },
          {
            "row": 1,
            "col": 3
          },
          {
            "row": 1,
            "col": 5
          },
          {
            "row": 2,
            "col": 2
          },
          {
            "row": 2,
            "col": 3
          },
          {
            "row": 2,
            "col": 4
          },
          {
            "row": 3,
            "col": 0
          },
          {
            "row": 3,
            "col": 1
          },
          {
            "row": 3,
            "col": 2
          },
          {
            "row": 3,
            "col": 4
          },
          {
            "row": 3,
            "col": 5
          },
          {
            "row": 3,
            "col": 6
          },
          {
            "row": 4,
            "col": 2
          },
          {
            "row": 4,
            "col": 3
          },
          {
            "row": 4,
            "col": 4
          },
          {
            "row": 5,
            "col": 1
          },
          {
            "row": 5,
            "col": 3
          },
          {
            "row": 5,
            "col": 5
          },
          {
            "row": 6,
            "col": 0
          },
          {
            "row": 6,
            "col": 3
          },
          {
            "row": 6,
            "col": 6
          }
        ],
        "intermediateMustBeEmpty": true,
        "directions": [
          "orthogonal",
          "diagonal"
        ],
        "conditions": []
      },
      "abilities": [
        {
          "id": "a1",
          "slot": "1",
          "name": "Unwritten Mark",
          "kind": "passive",
          "tagIds": [
            "tag-damage"
          ],
          "image": {
            "kind": "svg",
            "value": "\u003csvg viewBox=\"0 0 64 64\" fill=\"none\" aria-hidden=\"true\">\u003ccircle cx=\"32\" cy=\"32\" r=\"18\" stroke=\"#f0c67a\" stroke-width=\"2.4\"/>\u003ccircle cx=\"32\" cy=\"32\" r=\"6\" fill=\"#ff7340\"/>\u003cpath d=\"M32 8v8M32 48v8M8 32h8M48 32h8\" stroke=\"#f6f0e6\" stroke-width=\"2\" stroke-linecap=\"round\"/>\u003c/svg>"
          },
          "cooldown": "—",
          "cost": "None",
          "range": "—",
          "summary": "Sample. Damaging a hostile unit places a Mark for 4 seconds. Marked units take increased damage from this hero’s abilities.",
          "lore": "",
          "effects": [
            "Mark lasts 4 seconds (sample).",
            "Marked units take +8% damage from this hero (sample).",
            "No ranks. This passive is always on in the sample.",
            "Ability 4 consumes Mark to add a stun.",
            "Sample item Ember Phylactery does not affect this passive."
          ],
          "upgrades": [],
          "interactions": [],
          "damage": "",
          "healing": "",
          "scaling": "",
          "duration": "",
          "charges": "",
          "aoe": "",
          "statusEffects": [],
          "variants": [],
          "linkedEntryIds": []
        },
        {
          "id": "a2",
          "slot": "2",
          "name": "Gilded Arc",
          "kind": "active",
          "tagIds": [
            "tag-damage",
            "tag-control"
          ],
          "image": {
            "kind": "svg",
            "value": "\u003csvg viewBox=\"0 0 64 64\" fill=\"none\" aria-hidden=\"true\">\u003cpath d=\"M14 46c10-22 26-28 40-24\" stroke=\"#f0c67a\" stroke-width=\"3\" stroke-linecap=\"round\"/>\u003cpath d=\"M18 28l-8 6 8 2z\" fill=\"#ff7340\"/>\u003cpath d=\"M46 18l8-2-2 8z\" fill=\"#f6f0e6\"/>\u003c/svg>"
          },
          "cooldown": "9s",
          "cost": "40 Focus",
          "range": "3 tiles",
          "summary": "Sample. A sweeping arc in front of the hero. Units hit are slowed briefly.",
          "lore": "",
          "effects": [
            "Damage: 80 / 120 / 160 / 200 (sample).",
            "Slow: 20% for 1.5 seconds (sample).",
            "Later ranks shorten the cooldown (sample).",
            "Applies Unwritten Mark.",
            "Does not break the sample root from Binding Halo."
          ],
          "upgrades": [],
          "interactions": [],
          "damage": "",
          "healing": "",
          "scaling": "",
          "duration": "",
          "charges": "",
          "aoe": "",
          "statusEffects": [],
          "variants": [],
          "linkedEntryIds": []
        },
        {
          "id": "a3",
          "slot": "3",
          "name": "Step Between",
          "kind": "active",
          "tagIds": [
            "tag-movement"
          ],
          "image": {
            "kind": "svg",
            "value": "\u003csvg viewBox=\"0 0 64 64\" fill=\"none\" aria-hidden=\"true\">\u003cpath d=\"M18 22l14-8 14 8\" stroke=\"#f0c67a\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>\u003cpath d=\"M18 38l14-8 14 8\" stroke=\"#ff7340\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>\u003cpath d=\"M18 52l14-8 14 8\" stroke=\"#f6f0e6\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>\u003c/svg>"
          },
          "cooldown": "14s",
          "cost": "30 Focus",
          "range": "2 tiles",
          "summary": "Sample. The hero shifts a short distance and leaves an afterimage that draws attention for a moment.",
          "lore": "",
          "effects": [
            "Dash up to 2 tiles (sample).",
            "Afterimage taunts for 2 seconds (sample).",
            "A later rank lets the dash cross one blocking edge (sample).",
            "Can be cast during the sample slow from Gilded Arc."
          ],
          "upgrades": [],
          "interactions": [],
          "damage": "",
          "healing": "",
          "scaling": "",
          "duration": "",
          "charges": "",
          "aoe": "",
          "statusEffects": [],
          "variants": [],
          "linkedEntryIds": []
        },
        {
          "id": "a4",
          "slot": "4",
          "name": "Binding Halo",
          "kind": "active",
          "tagIds": [
            "tag-control"
          ],
          "image": {
            "kind": "svg",
            "value": "\u003csvg viewBox=\"0 0 64 64\" fill=\"none\" aria-hidden=\"true\">\u003ccircle cx=\"32\" cy=\"32\" r=\"16\" stroke=\"#f0c67a\" stroke-width=\"2.4\"/>\u003ccircle cx=\"32\" cy=\"32\" r=\"7\" stroke=\"#ff7340\" stroke-width=\"2.4\"/>\u003ccircle cx=\"32\" cy=\"32\" r=\"2.2\" fill=\"#f6f0e6\"/>\u003c/svg>"
          },
          "cooldown": "12s",
          "cost": "50 Focus",
          "range": "Self",
          "summary": "Sample. A ring expands around the hero. Hostile units that remain inside are rooted.",
          "lore": "",
          "effects": [
            "Ring radius: 2 tiles (sample).",
            "Root: 1.25 seconds after standing in the ring for 1 second (sample).",
            "A later rank increases the radius (sample).",
            "Marked units inside the ring take the bonus from Unwritten Mark."
          ],
          "upgrades": [],
          "interactions": [],
          "damage": "",
          "healing": "",
          "scaling": "",
          "duration": "",
          "charges": "",
          "aoe": "",
          "statusEffects": [],
          "variants": [],
          "linkedEntryIds": []
        }
      ],
      "lore": [
        "Sample. This paragraph exists so the lore column can be judged for measure, contrast, and pace. It is not backstory for Allure of the Supernal.",
        "Sample. A second paragraph shows how longer reading text sits beside the draft history. Replace both blocks with real writing after this layout is approved."
      ],
      "related": [
        {
          "id": "link-mvjmtvbq7uitgw",
          "targetType": "external",
          "targetId": "",
          "name": "Sample Rival",
          "note": "Linked entity. No page yet — held until this layout is approved.",
          "type": "Hero"
        },
        {
          "id": "link-mvjmtvbqmjha7q",
          "targetType": "external",
          "targetId": "",
          "name": "Ember Phylactery",
          "note": "Sample item referenced by the ultimate. Not a real item.",
          "type": "Item"
        },
        {
          "id": "link-mvjmtvbqwbvxbh",
          "targetType": "external",
          "targetId": "",
          "name": "Choir Steps",
          "note": "Sample battlefield name used only to show a cross-link.",
          "type": "Map"
        }
      ],
      "versionTenths": 2,
      "currentVersion": "0.2",
      "createdAt": "2026-10-22T14:24:25.046Z",
      "updatedAt": "2026-10-24T13:18:57.897Z"
    }
  },
  "data/settings.json": {
    "seeded": {
      "version": 2
    }
  },
  "data/setup.json": {
    "board": {
      "label": "Movement",
      "note": "Squares marked + can be reached in one turn.",
      "size": 7,
      "origin": {
        "row": 3,
        "col": 3
      }
    },
    "stats": [
      {
        "id": "HP",
        "name": "Health",
        "description": "Hit points.",
        "defaultValue": "0"
      },
      {
        "id": "HPR",
        "name": "Regen",
        "description": "Health recovered each turn.",
        "defaultValue": "0"
      },
      {
        "id": "AD",
        "name": "Attack",
        "description": "Base attack damage.",
        "defaultValue": "0"
      },
      {
        "id": "ATR",
        "name": "Range",
        "description": "Attack reach in tiles.",
        "defaultValue": "0"
      },
      {
        "id": "ARM",
        "name": "Armor",
        "description": "Incoming damage reduction.",
        "defaultValue": "0"
      },
      {
        "id": "CRIT",
        "name": "Crit",
        "description": "Chance to deal a critical hit.",
        "defaultValue": "0%"
      }
    ],
    "themes": [
      {
        "id": "theme-default",
        "name": "Default",
        "accent": "#f0c67a",
        "accent2": "#ff7340",
        "match": {}
      }
    ]
  },
  "data/taxonomy.json": [
    {
      "id": "role-vanguard",
      "type": "role",
      "name": "Vanguard",
      "order": 1
    },
    {
      "id": "role-controller",
      "type": "role",
      "name": "Controller",
      "order": 2
    },
    {
      "id": "tag-damage",
      "type": "tag",
      "name": "Damage",
      "color": "damage",
      "order": 1
    },
    {
      "id": "tag-movement",
      "type": "tag",
      "name": "Movement",
      "color": "movement",
      "order": 2
    },
    {
      "id": "tag-control",
      "type": "tag",
      "name": "Control",
      "color": "control",
      "order": 3
    },
    {
      "id": "tier-1",
      "type": "tier",
      "name": "I",
      "value": 1,
      "order": 1
    },
    {
      "id": "tier-2",
      "type": "tier",
      "name": "II",
      "value": 2,
      "order": 2
    },
    {
      "id": "tier-3",
      "type": "tier",
      "name": "III",
      "value": 3,
      "order": 3
    },
    {
      "id": "tier-4",
      "type": "tier",
      "name": "IV",
      "value": 4,
      "order": 4
    },
    {
      "id": "tier-5",
      "type": "tier",
      "name": "V",
      "value": 5,
      "order": 5
    },
    {
      "id": "state-draft",
      "type": "productionState",
      "name": "Draft",
      "order": 1
    },
    {
      "id": "state-pre-production-sample",
      "type": "productionState",
      "name": "Pre-production sample",
      "order": 2
    },
    {
      "id": "state-concept",
      "type": "productionState",
      "name": "Concept",
      "order": 3
    },
    {
      "id": "state-design",
      "type": "productionState",
      "name": "Design",
      "order": 4
    },
    {
      "id": "state-prototype",
      "type": "productionState",
      "name": "Prototype",
      "order": 5
    },
    {
      "id": "state-in-development",
      "type": "productionState",
      "name": "In development",
      "order": 6
    },
    {
      "id": "state-playtesting",
      "type": "productionState",
      "name": "Playtesting",
      "order": 7
    },
    {
      "id": "state-approved",
      "type": "productionState",
      "name": "Approved",
      "order": 8
    },
    {
      "id": "state-deprecated",
      "type": "productionState",
      "name": "Deprecated",
      "order": 9
    }
  ]
};
