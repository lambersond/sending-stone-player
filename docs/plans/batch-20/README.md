# Batch 20: creatures, slots, spells cast as they are, areas (items 135, 139, 144, 150, 174 to 176)

Planned on 2026-12-15 (Eastern), that evening, from the app at c0b774e (batch 19's landing, on
`b20-plan`, not yet merged) and the module at 60b3af0 (v0.60.0's and v0.61.0's work, neither yet
tagged; its latest tag is v0.59.0, 6ff963e), read against dnd5e 5.3.3 and 6.0.5 (the module
harness's pinned checkouts in the module's `.cache/dnd5e/`, untouched). Read only: nothing was built
or run, no `.env` was opened, and no session or user row was read from any database. Midi-QOL's
source isn't in the tree: everything said here of Midi comes from the module's own handling of it
and its stand-in, `test/fvtt/midi-fake.mjs`. The design was settled with you that day, in four
rounds of fifteen questions; the six areas are planned from your answers against the code, and made
to agree here. Where an area plan and this file differ on a key, a field, a word, a count or an
order, this file wins. Code is cited as path:line in the repository its root names: `scripts/`,
`test/`, `PROTOCOL.md` and `module.json` are the module's (fvtt-sending-stone); `src/`, `e2e/`,
`docs/`, `ROADMAP.md` and `CHANGELOG.md` the app's (sending-stone-player); dnd5e's say so; a
README.md or CLAUDE.md says whose. ROADMAP.md's lines are cited as they stand at c0b774e, before
this plan's own records on its items. Changed on 2026-12-17 to match the build: batch 19 merged as
c2ce192 on 2026-12-16 (pull request #87), after its documents pass, and this plan's commit was
cherry-picked onto it as d2140e3. The cites here stay as they were at c0b774e and 60b3af0: batch
19's merge moved ROADMAP.md's lines by 36 from :670 to :1068, by 10 from :1097 to :1220 and by 13
from :1222 to :1334, and CHANGELOG.md's by 244 from :22; every cite of ROADMAP.md here falls in
those three ranges. The merge moved `e2e/regress.sh`'s lines by 2 from :98 to :218, by 7 from :223
to :338 and by 9 from :343, where this file's cites of its runs at :127-128, :273-275 and :392-397
fall, and left those at :72-77 where they were. Module v0.60.0 had been tagged at 60b3af0 and
released on 2026-12-10, at about 6:10 PM, five days before this plan: the module's latest tag is
v0.60.0, not v0.59.0, and the tags left are v0.61.0, if wanted, then v0.62.0. The lanes wrote
nothing into this file; what they wrote into the area plans as they built, each says at its top.
This line and the others that begin "Changed on 2026-12-17" are the documents pass's.
Changed on 2026-12-21 to match the release: batch 20 was tagged module v0.61.0 on 2026-12-19, with
batches 17 and 19 released under it, as until v1.0 there are no empty module releases (the owner's
word, 2026-12-21). This plan's text is kept: its 0.62.0 and v0.62 read as 0.61.0 and v0.61, and the
empty v0.61.0 it plans was not made.

**The items, as you set them:**

- On 2026-12-08, items 150 and 135 as batch 20, on your word, and items 144 and 139 as batch 21
  (ROADMAP.md:746-753); on 2026-12-14, batch 21 joined to 20, on your word, "so that the two batches
  that change the module share one module release and one round of checks" (ROADMAP.md:750-753,
  :756).
- On 2026-12-14, about 6:45 PM, item 174, asked as the Gamemaster, with a screenshot of a 2024
  Conjure Animals marked Used in Foundry with no Cast: "Regardless of whether it is "used in
  foundry," I should be able to cast it and send it to foundry otherwise the GM needs to open the
  character sheet, find the spell and use it from foundry. As the GM I don't want to have to do that
  I just want to have the actions from the spell on a chat card. This should be the same for any
  spell that is "used in foundry"", and about 6:50 PM: "put it in batch 20" (ROADMAP.md:1287-1300).
- On 2026-12-14, about 7:10 PM (already 2026-12-15 on your clock, as ROADMAP.md:754-755 dates it),
  item 175: a button on an area spell's card, cast from the app, for the Gamemaster to place the
  template and confirm the player's targets are inside it; asked your setup and whether it joins
  batch 20: "Yes and yes. We want to handle if Midi-QOL is not installed or if midi is installed and
  auto-target is off." and "yes" (ROADMAP.md:1304-1317). Your table runs Midi-QOL with Auto Target
  on.
- On 2026-12-15, item 176, found looking into item 175 (ROADMAP.md:1321-1333), joined on your word
  (Q11 below).
- On 2026-12-15, fifteen questions on the page "Batch 20 choices"
  (https://claude.ai/artifact/LbQJKL7iKyuMCVHHo7ifBQ), numbered by id, asked four at a time. Your
  answers, word for word from the record, with each round's time (Eastern):

| Q   | Id                  | Items    | The question                                                                                                                                                                                                                                                                                       | Your answer                                    | Round, answered  |
| --- | ------------------- | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- | ---------------- |
| Q1  | `q1-139-whose`      | 139      | "A new switch, "Turn off Cast with no slots left", would grey out Cast on a spell, or on a feature's way that spends a spell slot, once no slot is left for it. Who turns it on, and what happens on your own page of a player's character?"                                                       | "Each player, per device (Recommended)"        | 1, about 9:11 AM |
| Q2  | `q2-139-kept`       | 139, 174 | "While a character concentrates on a spell, what should its later rounds cost from the app: Moonbeam’s damage each turn, or Conjure Animals’ save while its animals fight? This matters most once the new switch greys spells with no slot left."                                                  | "Later parts free (Recommended)"               | 1, about 9:11 AM |
| Q3  | `q3-139-level`      | 139      | "A spell's own level has no slots left, but a higher level does: say Mirror Image, a 2nd-level spell, with only a 3rd-level slot left. Should the switch turn its Cast off?"                                                                                                                       | "A, but with a confirmation prompt"            | 3, about 4:23 PM |
| Q4  | `q4-144-full`       | 144      | "Font of Magic lets a sorcerer turn Sorcery Points into a spell slot of the 1st to the 5th level. Choosing the level from the app, may they get a slot back at a level that is already full?"                                                                                                      | "Yes, full ones marked (Recommended)"          | 2, about 2:15 PM |
| Q5  | `q5-144-cost`       | 144      | "In that picker, should each level show what it costs in Sorcery Points?"                                                                                                                                                                                                                          | "Costs shown, short greyed (Recommended)"      | 2, about 2:15 PM |
| Q6  | `q6-135-words`      | 135      | "On your page of a character you'll be able to choose the creature for a summoning or transformation by Challenge Rating, such as Conjure Animals or Polymorph, from a list, as the player does. What should the Creature line say before you choose, on its × button, and when no creature fits?" | "Shorter words"                                | 3, about 4:23 PM |
| Q7  | `q7-144-words`      | 144      | "Font of Magic's row in the app says nothing today about getting a spell slot back. What should it say?"                                                                                                                                                                                           | "Regains a spell slot (Recommended)"           | 4, about 4:45 PM |
| Q8  | `q8-135-companions` | 135      | "Should a companion's summoning or transformation (a familiar's or a sidekick's) also let the creature be chosen in the app?"                                                                                                                                                                      | "Not now (Recommended)"                        | 2, about 2:15 PM |
| Q9  | `q9-175-when`       | 175      | "When a player casts an area spell such as Fireball from the app, should its damage wait until you have checked the area in Foundry, or land on the player's picks at once, with your check after?"                                                                                                | "Check after, fix by hand (Recommended)"       | 1, about 9:11 AM |
| Q10 | `q10-175-buttons`   | 175      | "On a spell's card in Foundry, where should the new Place area button go, given the Place Measured Template button there today?"                                                                                                                                                                   | "Replace dnd5e's, beside Midi's (Recommended)" | 1, about 9:11 AM |
| Q11 | `q11-176-joins`     | 176      | "Should item 176, a fix to whose targets a card names under dnd5e 6, join this batch? It came up while looking into item 175, and only you change what a batch holds."                                                                                                                             | "Yes, in item 175's lane (Recommended)"        | 4, about 4:45 PM |
| Q12 | `q12-174-words`     | 174      | "Once a spell like Conjure Animals can be cast from the app and finished by you in Foundry, what should its row and picker say?"                                                                                                                                                                   | "Gamemaster finishes (Recommended)"            | 3, about 4:23 PM |
| Q13 | `q13-174-unread`    | 174      | "A few spells are built with a kind of action that another module adds, which Sending Stone can't read. Should Cast post those too?"                                                                                                                                                               | "Post them all, nothing chosen"                | 2, about 2:15 PM |
| Q14 | `q14-175-inside`    | 175      | "When you place an area, which creatures should count as inside it?"                                                                                                                                                                                                                               | "Any part of its space (Recommended)"          | 3, about 4:23 PM |
| Q15 | `q15-175-player`    | 175      | "What should the player see of your area check?"                                                                                                                                                                                                                                                   | "A line in the picker (Recommended)"           | 4, about 4:45 PM |

- **Q13, in your words:** "Go with B. One rule we want to follow is that we don't want to keep track
  of every variant; we want to be as agnostic as possible so that people can use homebrew or
  third-party spells and not run into issues."
- **Q6, as recorded:** "Or leave it to Foundry.", the × "Clear", and "Nothing fits: choose in
  Foundry." at the Gamemaster's seat.
- **Q3, in your words:** "A, but with a confirmation prompt". That is "No, cast it higher": only a
  spell with nothing left at its level or above is greyed, and Cast still opens with the higher slot
  chosen, but casting with a higher slot than the spell's own level, its own level being empty, asks
  first. This plan words the prompt and says where it shows ("The design as decided", item 139).
- **Q8:** the companions' choice becomes ROADMAP item 177, in no batch yet, written with this plan
  under "Found while planning Batch 20". This plan's commit, which writes it, lands before batch
  19's documents pass, so the items that pass finds start at 178. Changed on 2026-12-17 to match the
  build: it landed after that pass, as d2140e3, the pass having left 177 free and numbered its own
  from 178.
- **Q11:** item 176 joins batch 20, in item 175's lane. Its text is corrected as it lands: plain and
  alone rolls write `system.targets` only as an empty list (`scripts/command-plain.mjs:83`,
  `scripts/command-alone.mjs:176-180`), not the picks ("The stale claims", below). Q11's page also
  said the player's chat in the app shows the Gamemaster's targets (`scripts/chat-data.mjs:860`),
  but the app reads the picks from `flags.dnd5e` first (`scripts/chat-data.mjs:788-792`), so the
  fix covers Foundry's card alone; your answer stands.
- Changed on 2026-12-17 to match the build: **item 181**, damage on its own of a held spell's later
  part not rolled at the level held, found in review of `cast`'s app part (`cast.md`, Risks), joined
  batch 20 on your word on 2026-12-17, about 8:55 AM: "Fix it in batch 20". It was built in both
  repositories once `area`'s parts had landed, and ships in 0.62.0 with the rest.

**The standing rule, from your Q13 answer:** "we don't want to keep track of every variant; we want
to be as agnostic as possible so that people can use homebrew or third-party spells and not run into
issues." This plan and every area plan follow it: no list of spells, features, activity kinds or
creatures decides behaviour where a general rule read from the data will do. Where one stays, it
says why ("The agnostic rule, applied", below).

**Three departures from the recommendations:** Q13 ("Post them all, nothing chosen", where "Name
them as found (Recommended)" was recommended), Q6 ("Shorter words", where "Player's words, in yours"
was recommended) and Q3 (the recommended "No, cast it higher", with a confirmation prompt added).
Every other answer is the recommended one. Q13's page put B at "Cost: module, about half a day; no
app, protocol or migration."; as built it also touches the app, which accepts any activity `type`
up to 64 characters, in the use and in its result, and the protocol (`release.md`'s entries 5 and
6: marks of any kind at `inFoundry` 2, and a marked use's targets with `asIsTargets`), because the
agnostic rule needs the app to take a mark of a kind it doesn't know and the picks such a use
goes to. "The size" counts it.

**Still owed by you (item 174's three facts):** the Versions list at your table (module, dnd5e,
Midi-QOL); Conjure Animals' first activity type and summon profile in your world; and Midi-QOL's
Requires Targets setting. The plan goes ahead without them; "Owner questions" says where each would
change it.

**Your earlier answers stand.** The player chooses a summoning's creature from the campaign's
"Summoned creatures come from" (batch 15's summons-Q1 B, summons-Q3); placement stays the
Gamemaster's, from the card. A feature's row leads with the way that spends a counted use (uses-Q2
A), and Use spends what the item names (uses-Q3 A). Batch 15's slots-Q2 kept a slot given back out
of item 131; item 144 is that later item. One clause is widened, and said so in the CHANGELOG: under
transform-Q1 A a transformation by Challenge Rating that Midi-QOL makes as it's cast has no Cast at
the Gamemaster's seat (help, `src/features/help/constants.ts:53`); with item 135 the Gamemaster
lists and chooses its creature there too, as the player does. That came with item 135 as you were
shown it (the questions page's planner's call 2, shown in question 6), and you answered Q6 and Q1 on
that design, so it is settled, not asked again (`seats.md`).

**What ships.** Four areas change the module's scripts (`seats`, `slots`, `cast`, `area`), so the
batch ships as module 0.62.0 with its app, under CHANGELOG's `## v0.62.0-rc`, and the app's
README.md release table gains a v0.62.0 row. Batch 19 ships with the app alone, with no module
release (`docs/plans/batch-19/README.md:44-46`); if it gets a module pair after all, every 0.62.0
here becomes 0.63.0 (Open points). `PROTOCOL_VERSION` stays 2 (`scripts/constants.mjs:16`): every
change is an addition an older listener ignores or is never sent. `module.json`'s version is never
edited by hand: the release workflow stamps it from the `v0.62.0` tag. Changed on 2026-12-17 to
match the build: batch 19 shipped with no module release, under `## v0.62.0-rc` with this batch, so
module 0.62.0 stands; its cite is now `docs/plans/batch-19/README.md:48-50`.

**At the table.** Bob turns on "Turn off Cast with no slots left" on his phone. Vex is out of
2nd-level slots with one 3rd left: Mirror Image still opens with the 3rd chosen, and its Cast asks
"Cast with a 3rd-level spell slot?" first; once the 3rd is spent too, every spell of the 2nd level
or above greys, Moonbeam's save among them, using it again being a new casting, while its Damage
stays bright as long as Vex concentrates on it. Carol's Font of Magic reads "Regains a spell slot",
its picker each level's cost, the full ones marked. Alice casts Conjure Animals from the app: its
row reads "Gamemaster finishes", and its card is posted in Foundry for you, as is any spell the app
can't use itself, whoever built it; while Thorin concentrates on it, its Save reads "As cast at the
3rd level · no slot spent". On your page of Thorin, Polymorph's Creature line reads "Or leave it to
Foundry." until you choose. A Fireball from the app gets Place area on its card in Foundry; placed,
the card says which of the player's picks are inside it, and the player's picker said you can check.
Under dnd5e 6 without Midi-QOL, a card from the app names the player's picks, not your own targets.

**The plans.** Each area's plan is beside this file: [seats.md](seats.md) (items 150 and 135),
[slots.md](slots.md) (144 and 139), [cast.md](cast.md) (174), [area.md](area.md) (175 and 176),
[e2e.md](e2e.md) (the app's e2e suites) and [release.md](release.md) (the module release,
PROTOCOL.md, the hello, the features answer, older versions, counts and CHANGELOG). Each takes from
this file every protocol key and field, features key, hello order, word, count and the version;
where a plan names the order areas land in, it's this file's.

## The design as decided

The examples are the prototype's (`b20-proto`, read for behaviour only): Alice Adventurer plays
Thorin, Bob plays Vex, Carol plays Ember, a sorcerer, in Erebor. "The words" at the end of this
section lists every string the batch adds or changes, at each seat; the items below say when each
shows.

### Item 150: a set creature named in the tray (`seats`)

- **Module, the sheet.** `describeTransform`'s `transform` (`scripts/sheet-rolls.mjs:1490-1491`)
  gains `set: true` where the activity transforms into set creatures, dnd5e's mode `""` as
  `transformMode` reads it (`scripts/sheet-transform.mjs:76-84`), whatever its spell, source or
  creature, to an app whose latest answer says `transforms` 2 or more; left out otherwise, never
  `false`. By Challenge Rating (`"cr"`) it's left out.
- **Module, a use finished in Foundry.** A transformation marked `inFoundry` gains `form`, the name
  of the creature it turns into, where every profile it has with an id names one and the same
  creature, found (the general rule: no name where a level could turn it into another), to an app
  whose latest answer says `transforms` 2 or more; left out otherwise.
- **App.** `TRANSFORMS` goes 1 to 2 (`src/constants/sending-stone.ts:458`). The tray names the
  creature where `set` is true (`transformPicks` and `transformPresets` alike) or `form` is sent,
  with the article the tray already gives one chosen by Challenge Rating (`articleOf`,
  `src/utils/articles.ts`; `e2e/summons-e2e.mjs:963`'s "into a Wolf"). Without either, today's
  words.

### Item 135: the Gamemaster chooses the creature (`seats`)

- **Module.** `checkSummonCreaturesCommand`'s refusal of `by` `"gm"` goes
  (`scripts/command-rolls.mjs:1068`): a listing asked from the Gamemaster's seat is answered as a
  player's, from the campaign's "Summoned creatures come from", and the use naming the creature
  chosen there is taken as a player's: nothing else in the module refuses a Gamemaster's chosen
  creature (`seats.md`). A companion's listing stays refused (item 177). The hello says so:
  `gmCreatures: true` ("Protocol and older versions").
- **App, who lists.** `choosesCreatures`
  (`src/features/sheet/components/character-pane/character-pane.tsx:101`) widens to the Gamemaster's
  seat on a character's own sheet where the campaign's hello says `gmCreatures`. The gate keeps one
  rule beside `GM_UNSENT` (`src/utils/requests/gate.ts:36-37`, `src/utils/table-seat.ts:56`): a
  Gamemaster's `summonCreatures` goes only to a campaign whose hello says `gmCreatures`, read from
  the stored hello by a new `gmSends` (`src/utils/requests/commands.ts`) through a new field of the
  kind's entry, `gmWith: 'gmCreatures'` (`RollKindInfo`, `src/types/roll.ts:689-725`;
  `src/constants/roll-kinds.ts:54-61`), so that `GM_UNSENT` doesn't change. `gmCreatures` doesn't
  join `ROLL_FEATURES`: nothing at the player's seat reads it. In the same
  commit, `gmRollsOf` (`src/db/table.ts:66-77`) leaves out `kind` `summonCreatures`, so that a
  listing the Gamemaster asked is never shown to the player among the Gamemaster's rolls.
- **Midi-QOL, at the Gamemaster's seat.** A transformation by Challenge Rating that Midi makes as
  it's cast gets Cast at the Gamemaster's seat with the creature list, as at the player's; with an
  older module it's used in Foundry there, as today.
- **Words at the Gamemaster's seat (Q6):** "Or leave it to Foundry." where none is chosen (the
  summoning's Creature row, `src/features/sheet/components/use-picker/summon-creature-row.tsx:25`,
  and `transformCreatureWords`' line where the game doesn't transform as it's cast,
  `src/features/sheet/components/use-picker/utils.ts:605-613`); "Clear" as the × button's
  `aria-label`, with no `title`, as today's has none (`summon-creature-row.tsx:62`); and "Nothing
  fits: choose in Foundry." where no creature fits, as it's cast or not (`noCreatureWords`,
  `use-picker/utils.ts:621-626`). Where the game transforms as it's cast, the line before a choice
  stays "Choose the creature: the game transforms them as it’s cast." at both seats. A Gamemaster's
  seat that can't list (an older module) keeps "You choose in Foundry from the card.". The player's
  words don't change.
- **Help.** The Gamemaster's paragraph (`src/features/help/constants.ts:53`) no longer says "only
  your player chooses its creature here": `seats.md` rewords it from its third sentence on to the
  player's form, in the Gamemaster's words, with "(Sending Stone 0.62.0 or later; before it, in
  Foundry)", as Help's switches name their version (`constants.ts:260`), since Help isn't told the
  module's. "The words" has the paragraph whole.

### Item 144: a slot given back at a higher level (`slots`)

- **Module, the sheet.** A way whose activity gives a spell slot back gets `slotBack`, beside where
  `spellSlot` would be, never with it, to an app whose latest answer says `featureSlots` 2 or more.
  The rule is read from the activity, not from a list of features: a consumption target of type
  `spellSlots` whose value is negative (it restores), scaled by level, as dnd5e builds Font of
  Magic's Regain Spell Slot (an `itemUses` target `1 + @scaling + floor(@scaling / 3)` and a
  `spellSlots` target `-1` scaled by `level`, its scaling up to 5).
  - `slotBack.levels`: the levels it may give back, those the activity's scaling reaches that the
    character has slots of (most above 0), lowest first, as `levels` is for `spellSlot`.
  - `slotBack.costs`: beside `levels`, one per level, what the activity's one other scaled
    consumption target spends at that level (Font of Magic: 2, 3, 5, 6, 7), `null` where it isn't
    a plain number; left out where there is no other target, or two or more, or every level costs
    the same.
- **Module, the use.** Used at the level chosen (`slot`, as `spellSlot`'s ways send it), scaled to
  it as dnd5e's usage dialog would; a level outside `levels` refused (`"slot"`), and points short
  refused as dnd5e's consumption refuses them (`"consume"`, `scripts/command-uses.mjs:356`). The
  cost check runs on a clone scaled as dnd5e scales its own, for any feature's use scaled above 0,
  item 131's ways among them (`slots.md`).
- **App.** `FEATURE_SLOTS` goes 1 to 2 (`src/constants/sending-stone.ts:449`). The row says "Regains
  a spell slot" (Q7). The picker's chip row is labelled "Slot to regain", each chip "3rd · costs 5",
  a full one "1st · full · costs 2" and choosable (Q4), one whose cost is more than the points left
  greyed (Q5), and one with no cost (`null`) showing none; each chip's screen-reader label reads
  "3rd Level, costs 5" or "1st Level, full, costs 2", as `poolChips` labels the slot chips
  (`src/features/sheet/components/use-picker/utils.ts:830-849`). The points left are the activity's
  one `spends` counter; with none, or two or more, no chip greys and the module refuses points
  short. It opens on the lowest level with a slot used that can be paid for, else the lowest that
  can; where none can, none is chosen and Go stays disabled until one is. The app's server refuses
  a `slot` outside `levels` before Foundry is asked. Help's "No switch, but a recent module" line
  (`src/features/help/constants.ts:304`) gains it ("The words").

### Item 139: "Turn off Cast with no slots left" (`slots`)

- **Who and where (Q1).** Each player's own switch, per device, in the sheet's settings, a child
  under Send to the table, labelled "Turn off Cast with no slots left": off by default; while Send
  to the table is off, disabled, with "Turn on Send to the table first." (as Damage on its own,
  `aloneHint`). The Gamemaster's seat has its own switch on its own device, apart from the player's.
  Stored under `sending-stone:cast-off` and `sending-stone:cast-off:gm` (`on` or `off`, as
  `SEND_CHOICES`), in `src/features/sheet/constants.ts`, read by one hook,
  `src/features/sheet/hooks/use-cast-off.ts` (the lowest scope its readers share), every read and
  write in a try. Help's Settings part gains it after Damage on its own ("The words").
- **Its hint.** The player's: "Cast greys on a spell or feature with no spell slot left for it.
  Damage still goes to Foundry, and while you concentrate on a spell its later parts are free." The
  Gamemaster's: "Cast greys on Thorin’s spells and features with no spell slot left for them. Damage
  still goes to Foundry, and while Thorin concentrates on a spell its later parts are free." (the
  character's name).
- **What greys.** With the switch on, a use that spends a slot, with no slot left at its level or
  above (`outOfSlots`), or a feature's slot way with none (`featureSlotsOut`): its Cast, Save and
  check chips, in `PlainUseChip`'s greyed look, titled "No slots left", and every Go in its picker.
  A use marked `consumesSlot: false` never greys (a concentrating spell's later parts, below, and
  those dnd5e builds spending none); nor a slot given back (item 144).
- **What doesn't.** Its Damage goes as Damage on its own does, with nothing spent, for the
  Gamemaster to apply (the per-roll mark, `src/features/rolling/hooks/use-table-rolls.ts:258`); a
  concentration spell's Damage greys only once the character no longer concentrates on it. An attack
  chip isn't greyed: with no slot left it's rolled in the app, as with Send to the table off, rather
  than refused by the server.
- **Q2, a concentration spell's later parts free.** While a character concentrates on a spell, the
  module marks that spell's activities other than its first `consumesSlot: false` on the sheet
  (every app reads it, no gate), and, to an app whose latest answer says `heldAt` 1 or more,
  `heldAt`, the level the spell is held at. It makes such a use at the level held, with no slot
  spent, neither beginning concentration nor ending the one held, under dnd5e and Midi-QOL alike
  (under Midi, through dnd5e's `dnd5e.preBeginConcentrating`, `cast.md`), whatever the app. The
  level held is the casting's: the effect's scaling, or, where Midi left none there, its card's.
  Sheets are sent again as a concentration begins or ends (`scripts/character-sync.mjs:326-331`).
  The first activity, used again, is a new casting: it spends a slot and begins concentration anew,
  as dnd5e's use does. The picker shows "As cast at the 3rd level · no slot spent" in place of slot
  chips where `heldAt` is sent. Q2's module and app work is `cast.md`'s (it shares item 174's use
  path); the switch reads it.
- **Q3, the confirmation prompt.** Asked at the picker's Go, at both seats, only while that seat's
  switch is on, before a use that spends a slot is sent with a pool above the use's own level, where
  its own level has slots (most above 0) but none left, at any pool of its own level, a pact slot's
  included. A slot given back, a use marked `consumesSlot: false` and a warlock's lower spell with
  only pact slots (no pool of its own level) never ask. It covers a spell attack's picker with a
  slot chosen, a feature's slot way (for a way that spends two, "none left" is fewer than two, as
  `featureSlotsOut` counts it) and Damage on its own with Spend on.
  - Title: `${verb} with ${slotWords(pool)}?`, as `slotWords` words the pool chosen
    (`src/features/sheet/utils/slot-words.ts`): "Cast with a 3rd-level spell slot?", "Cast with a
    pact slot (3rd level)?", "Use with a 2nd-level spell slot?".
  - Body: "No 2nd-level spell slots are left for Mirror Image. 1 of 2 left, 0 once it’s spent." (its
    own level, the use's name, then the chosen pool's count, in `spell-slots.tsx`'s words,
    `src/features/sheet/components/spell-slots/spell-slots.tsx:124-125`).
  - Buttons: the verb ("Cast" or "Use") confirms and sends; "Back" (`cancelLabel`) closes the prompt
    and keeps the picker open with its choices. Focus starts on Back (`focusCancel`); Escape is
    Back.
  - The same words at both seats. Built as a local hook,
    `src/features/sheet/components/use-picker/use-slot-confirm.ts`, wrapping the picker's pick and
    returning the prompt's state and handlers; the picker renders the existing `ConfirmModal`
    (`src/components/modal/confirm-modal.tsx`) from them, inside its dialog.

### Item 174: a spell the app can't use, cast from the app (`cast`)

- **What is marked (Q13, the agnostic rule).** At `inFoundry` format 2, a spell's activity is marked
  `inFoundry` (used as it is) where it's shown, can be used (`canUse`), isn't one the app uses
  itself (`usedHere`), and isn't an attack, whatever its `type`: dnd5e's own kinds the app can't use
  and any kind another module adds alike. No list of kinds or spells decides it. `AS_IS_KINDS`
  (`scripts/sheet-rolls.mjs:48`) and the per-kind tests in `usedAsIs` (`:612-617`) stay for format 1
  alone.
- **What stays in Foundry, and why.** The bounds that remain are of structure, not of kind: an
  activity hidden or that can't be used; an attack, which the app makes; a Cast activity of an item
  (a nested cast); and Midi-QOL's own transformation by Challenge Rating, which would wait for a
  creature with the module's Midi queue held (`midiQueued`). Features keep today's rule
  (`AS_IS_KINDS`): item 174 asks for spells, and a feature's activity the app can't use is out of
  its scope, unless you say otherwise ("Owner questions", 4).
- **Forwards.** A forward is marked where the activity it forwards to would be marked (the general
  rule), in place of today's refusal (`forwardable`, `scripts/command-uses.mjs:379-383`).
- **How it's posted ("nothing chosen").** By dnd5e's own `activity.use` with `configure: false` on
  the Gamemaster's client, nothing chosen: where dnd5e would ask (a profile, an enchantment), it
  takes its first, as it does unasked, and no `_requiresConfigurationDialog` stands in the way. The
  per-kind refusals in `prepareUse` don't apply to it, and the transformation's "more than one form"
  refusal (`scripts/command-uses.mjs:284-285`) goes for a use marked so. Its stored use on the card
  (`storeUse`, `flags["sending-stone"].usage`, `:899-901`) gains `asIs: true`, with `preview: null`:
  the mark `area` reads.
- **Targets (`asIsTargets`).** Where the posted activity names creatures, the player's picks go with
  it: the module takes `targets` and `self` on such a use (today refused,
  `scripts/command-uses.mjs:240-242`), writes them on the card as on any use (and under dnd5e 6 in
  `system.targets`, item 176), and under Midi-QOL sets them as the Gamemaster's targets through
  `midiQueued` while it's used. The hello says so: `asIsTargets: true`, which joins `ROLL_FEATURES`
  after `moreTargets`, as the picker reads a flag only through it
  (`src/utils/requests/availability.ts:29-39`). The app sends picks on such a use only where it
  does (today refused, `src/utils/requests/checks.ts:446-455`, `src/utils/uses.ts:66-72`). A use at
  no one where Midi-QOL's Requires Targets wants some is
  refused with words, in the module (`midiRefusal`, `scripts/command-uses.mjs:996`).
- **Cards posted as they are keep Place Measured Template**, dnd5e's or Midi's, in every setup, Auto
  Target on included, and get no Place area (item 175): the card has no damage from the app for Midi
  to retarget, and its template is how the Gamemaster finishes it.
- **App.** `IN_FOUNDRY` goes 1 to 2 (`src/constants/sending-stone.ts:441`). A use marked `inFoundry`
  is accepted whatever its `type`, a string of 1 to 64 characters
  (`src/schemas/sending-stone.ts:512-521`), the result's use `type` raised from 32 to 64 with it
  (`:2283-2287`), and an `enchant` with no block isn't dropped when marked. Cast posts it at both
  seats (Q12's words, below). At any module, every marked use but a transformation reads Q12's
  words, a summoning whose creature isn't in Foundry included: the row's note (`inFoundryNote`,
  `src/features/sheet/components/action-entry/utils.ts:189-196`), a new line above the picker's
  button (`finishLine`, in `use-picker/utils.ts`) and the tray. `summonLine`
  (`use-picker/utils.ts:583-586`) stays for a summoning whose creatures are in Foundry ("{Places} it
  in Foundry from the card."); a transformation keeps "Gamemaster transforms" and its own line,
  seat-blind as today. "Used in Foundry" stays only for what has no use at all.

### Item 175: Place area, and who it catches (`area`)

- **Where (Q10).** "Place area" is drawn on the card of every use made from the app whose activity
  has a template type (an attack's and a feature's included, the general rule), on Gamemaster
  clients only, hidden where dnd5e's own button would be hidden; never on a card posted as it is
  (item 174: the stored use's `asIs`). Without Midi-QOL it replaces dnd5e's Place Template, which
  the module takes off the card as it's made (`withoutPlaceTemplate`,
  `scripts/command-uses.mjs:1104`, run by a `dnd5e.preCreateUsageMessage` hook for that use alone,
  as `midiUseNow` runs it), and places from the use's activity as the card has it (`cardActivity`,
  `:878`), through dnd5e's own template from an activity. Under Midi-QOL with Auto Target off it
  sits beside Midi's own, and places with no activity link, so that Midi takes no targets from it;
  as the two buttons draw the same area, a line beneath them on the card says which does what:
  "Place area checks who the area catches; Place Measured Template only draws it.", drawn where
  the module reads Auto Target off (`midiAutoTargetOf`, `:1119-1122`). Under Auto Target on it's
  drawn only once the use has settled: its damage is in (the card's `damage` flag), there's no
  damage to wait for (`preview` null), or, on the bridge alone, its workflow has ended there (no
  other client ever had it); and the Gamemaster's targets are put back afterwards through
  `midiQueued` (`:966`). An area Midi places itself around its user (a Self radius, as Spirit
  Guardians, `midiAreaAroundUser`, `:1083-1096`) gets no Place area and no line, whatever Auto
  Target: Midi has placed it already. Checking Midi's own placed area, as the study's "Check area"
  did, is left out: its uuid is known here only from the stand-in, and Q10 didn't offer it.
- **When (Q9).** The damage lands on the player's picks as soon as it's rolled, as today; the check
  comes after, and the Gamemaster fixes by hand what it shows.
- **Inside (Q14).** A creature counts as inside where any part of its space overlaps the area's
  shape: the token's footprint as Foundry gives it (on a square grid its box, on a hex grid its
  hexes, gridless its shape) tested against the shape as a polygon, not Foundry's test points, so
  that a clipped corner counts; touching only along an edge is outside, within a small tolerance.
- **What it says.** Placing adds a line to the card: "Area placed at 8:12 PM. In it: Goblin, Orc.
  Outside it: Wolf. Elsewhere: Bandit." Each name is one of the player's picks (`pickTokens`): "In
  it" those inside, "Outside it" those on the area's scene but not inside, "Elsewhere" those on
  another scene or none; a part with no one is left out; with no picks, it lists those the area
  catches ("Area placed at 8:12 PM. In it: Goblin, Orc."), as does a card from before 0.62.0, which
  stores no picks' tokens. The time is the Gamemaster's own clock. Two buttons follow: "Select
  those inside", which makes those inside the Gamemaster's targets, viewing the area's scene first
  where they view another; and "Place again", which places a new area and only then deletes the
  card's earlier one, so that a placing cancelled keeps both line and area. The line is a flag on
  the card (`card.setFlag`), drawn on Gamemaster clients alone and never sent to the app. Moving the
  area writes the check again, on the bridge alone (`isBridge`), hooked on `updateRegion` and on
  `updateMeasuredTemplate`, as dnd5e 5.3.3 asks Foundry for a template and whether v14 hands back a
  Region can't be read here; a token moving later isn't re-checked, Place again is.
- **The player (Q15).** Where the campaign's hello says `areaCheck`, an area use's picker says,
  above its tick list, "Your Gamemaster can check in Foundry who the area catches." (at the
  Gamemaster's seat "You can check in Foundry who the area catches."), and Help gains a paragraph,
  "Areas." ("The words"), read from the stored hello as Help's other parts are. The app can't read
  Midi's Auto Target, so the line on the card that tells the two buttons apart is the module's.
- **The new script.** `scripts/area-check.mjs`, in layer 6 (Commands), its row in `LAYERS`
  (`test/import-layers.mjs`) after `command-uses.mjs` and in the module's README.md Layout. It
  imports `constants.mjs`, `bridge-role.mjs`, `dnd5e-generation.mjs` and `command-uses.mjs`, which
  exports for it, each as it is, `cardActivity`, `midiQueued`, `currentTargets` and `setTargets`
  (`:1520-1531`), `midiAutoTargetOf` and `midiAreaAroundUser`, and a new `storedUseOf(card)`, the
  stored use's reader, which `runDamageCommand` reads through too; the stored use gains
  `pickTokens`, each pick's token uuid or `null`, in the picks' order. Its
  `registerAreaCheckHooks()` is called from `module.mjs`'s `init`, beside `registerSummonHooks` and
  `registerTransformHooks`. Nothing runs as it loads (module CLAUDE.md §5); it imports nothing above
  layer 6 (§2), and nothing imports it but `module.mjs`. Its strings are a new `SENDINGSTONE.Area`
  block in `lang/en.json`.

### Item 176: under dnd5e 6, the card names the player's picks (`area`)

- **Module.** Under dnd5e 6 without Midi-QOL, the module writes the player's picks into the card's
  own `system.targets` on a use (`dnd5eUse`, `scripts/command-uses.mjs:794`), an attack (`:727`,
  `:747`) and a damage roll (`dnd5eDamage`, `:1633`), where today dnd5e 6 fills it from the
  Gamemaster's targets of the moment (dnd5e 6.0.5 `module/documents/activity/mixin.mjs:239-243`);
  the flags stay as they are. A pick with no token goes as `token: null`, which dnd5e 6's targets
  field resolves to the actor's active token or the actor (dnd5e 6.0.5
  `module/data/chat-message/fields/targets-field.mjs`). Under Midi-QOL nothing changes: it already
  sets the Gamemaster's targets to the picks (`midiUseNow`). Plain and alone rolls keep their empty
  list, which dnd5e 6 keeps, as it merges what the caller passes and an array passed replaces its
  own (`mixin.mjs:239-245`, `:879-887`; `attack.mjs:84`, `:160-165`).
- **The stand-in.** Under DND5E6, `test/fvtt/activity5e.mjs`'s attack and damage rolls take
  `system.targets` from the Gamemaster's targets unless the message names them, as dnd5e 6's do,
  so that the harness can tell; the alone e2e's empty checks under `DND5E6=1` stand.
- **App.** Nothing: the app's chat already reads the picks from the flags
  (`scripts/chat-data.mjs:789-792`). The roll-type gap dnd5e 6's messages leave in `chat-data.mjs`,
  seen while planning, goes to the ROADMAP at the next free number after batch 19's found items,
  which start at 178 as item 177 lands first with this plan (the documents pass). Changed on
  2026-12-17 to match the build: it is item 183, under "Found while planning Batch 20", numbered
  after item 181, which joined the batch, and 182, found in review; not traced end to end, as no
  harness case reads it.

### The agnostic rule, applied

- **Item 174:** what Cast posts is decided by structure (shown, usable, not used here, not an
  attack), never by a list of kinds or spells; another module's kind is posted like dnd5e's own.
  `AS_IS_KINDS` survives only as format 1's rule and the features' rule, each said why.
- **Item 175:** Place area follows any template type on any use from the app, a spell's, a feature's
  or an attack's, with no list of area spells.
- **Item 144:** a slot given back is read from the activity's consumption (a negative `spellSlots`
  target), and its costs from the activity's own formula, with no list of features such as Font of
  Magic.
- **Item 150:** `set` follows dnd5e's transform mode, and `form` any one creature every profile
  names.
- **Item 139 and Q2:** what greys and what is free follow `consumesSlot` and the concentration the
  sheet already sends, with no list of concentration spells.
- **Item 135:** any summoning or transformation by Challenge Rating the player may list, with none
  named.
- **What stays a list, and why:** three. `AS_IS_KINDS`, for features and format 1 (above; features
  wait on your word, "Owner questions", 4). `NOT_AS_IS` (`cast.md`'s `marksAnyKind`), three kinds
  whose place is fixed by structure, not variants: an attack, which the app makes; a nested Cast,
  resolved to its spell's lead before anything asks; a forward, marked as its target is. And
  Midi-QOL's transformation by Challenge Rating, kept from Cast because it would hold the module's
  Midi queue, a fact of how Midi works, not a variant.

### The words

Every string the batch adds or changes. The player's seat names "your Gamemaster"; the Gamemaster's
seat says "you". Curly apostrophes as the app writes them.

| Item     | Where                                                                             | At the player's seat                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | At the Gamemaster's seat                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| -------- | --------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 150      | The tray, a set creature, at a target                                             | "your Gamemaster transforms Gorrak into a Riding Horse from the card"                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | "you transform Gorrak into a Riding Horse from the card"                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| 150      | The tray, a set creature, at no one                                               | "your Gamemaster transforms the targets into a Riding Horse from the card"                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | "you transform the targets into a Riding Horse from the card"                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| 150      | The tray, a transformation used as it is, with `form`                             | "your Gamemaster transforms the targets into a Wolf from its card in Foundry"                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | "you transform the targets into a Wolf from its card in Foundry"                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| 135      | Creature line, none chosen                                                        | unchanged                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | "Or leave it to Foundry."                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| 135      | The ×'s `aria-label`                                                              | unchanged ("Let your Gamemaster choose")                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | "Clear"                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| 135      | No creature fits                                                                  | unchanged                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | "Nothing fits: choose in Foundry."                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| 135      | Before a choice, where the game transforms as it's cast                           | unchanged                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | "Choose the creature: the game transforms them as it’s cast."                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| 135, 174 | Help, the paragraph at `src/features/help/constants.ts:52-53`                     | "Hold a spell’s, feature’s or item’s row or its button, such as Use or Cast, or right-click either, to restore a use it spent. A summoning whose creature isn’t in Foundry, a transformation into one creature, or any spell Sending Stone can’t use itself, such as one another module adds (Sending Stone 0.62.0 or later), has a button too: your Gamemaster finishes it in Foundry from its card. A transformation such as Polymorph, where it has Cast, is cast from here too: choose its form and, by Challenge Rating, its creature, and your Gamemaster transforms them from the card, or under Midi-QOL the game as it’s cast." | "Hold a spell’s, feature’s or item’s row or its button, such as Use or Cast, or right-click either, to restore a use it spent. A summoning whose creature isn’t in Foundry, a transformation into one creature, or any spell Sending Stone can’t use itself, such as one another module adds (Sending Stone 0.62.0 or later), has a button too: you finish it in Foundry from its card. A transformation such as Polymorph, where it has Cast, is cast from here too: choose its form and, by Challenge Rating, its creature (Sending Stone 0.62.0 or later; before it, in Foundry), and you transform them from the card, or under Midi-QOL the game as it’s cast." |
| 144      | The row                                                                           | "Regains a spell slot"                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | the same                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| 144      | The picker's chip row and chips                                                   | "Slot to regain"; "3rd · costs 5"; "1st · full · costs 2"                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | the same                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| 144      | The chips' screen-reader labels                                                   | "3rd Level, costs 5"; "1st Level, full, costs 2"                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | the same                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| 144      | Help, "No switch, but a recent module" (`constants.ts:304`)                       | its list ends "…, a feature’s spell slot (0.59.0), and a spell slot given back at the level you choose (0.62.0)."                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | the same                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| 139      | The switch                                                                        | "Turn off Cast with no slots left"                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | the same                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| 139      | Its hint                                                                          | "Cast greys on a spell or feature with no spell slot left for it. Damage still goes to Foundry, and while you concentrate on a spell its later parts are free."                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | "Cast greys on Thorin’s spells and features with no spell slot left for them. Damage still goes to Foundry, and while Thorin concentrates on a spell its later parts are free."                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| 139      | Its hint, Send to the table off                                                   | "Turn on Send to the table first."                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | the same                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| 139      | A greyed chip's title                                                             | "No slots left"                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | the same                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| 139      | Q3's prompt                                                                       | "Cast with a 3rd-level spell slot?" / "No 2nd-level spell slots are left for Mirror Image. 1 of 2 left, 0 once it’s spent." / "Cast", "Back"                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | the same                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| 139      | Help, Settings, after Damage on its own                                           | "Turn off Cast with no slots left.", then " Cast greys on a spell or feature with no spell slot left for it; its damage still goes, and a spell with only a higher slot left asks first. It needs Send to the table."                                                                                                                                                                                                                                                                                                                                                                                                                    | the same                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| Q2       | The picker, a later part held                                                     | "As cast at the 3rd level · no slot spent"                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | the same                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| 174      | The row's note                                                                    | "Gamemaster finishes"                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | "You finish"                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| 174      | The picker's line above its button                                                | "Your Gamemaster finishes it in Foundry from the card."                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | "You finish it in Foundry from the card."                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| 174      | The tray, after "Cast at the table"                                               | " · your Gamemaster finishes it from its card in Foundry"                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | " · you finish it from its card in Foundry"                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| 175      | The picker, above an area use's tick list                                         | "Your Gamemaster can check in Foundry who the area catches."                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | "You can check in Foundry who the area catches."                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| 175      | Help, "Areas.", after the paragraph at `:52-53`, where the hello says `areaCheck` | "Where your Gamemaster’s game makes a spell or feature with an area, such as Fireball, at those you tick, your Gamemaster can place the area in Foundry from its card and see which of them it catches. The damage goes to those you ticked; your Gamemaster puts right by hand anyone it shows was missed or caught by mistake."                                                                                                                                                                                                                                                                                                        | "Where your game makes a spell or feature with an area, such as Fireball, at those your player ticks, you can place the area in Foundry from its card and see which of them it catches. The damage goes to those they ticked; you put right by hand anyone it shows was missed or caught by mistake."                                                                                                                                                                                                                                                                                                                                                                |
| 175      | The card in Foundry (Gamemaster clients only)                                     | not shown                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | "Place area"; "Area placed at 8:12 PM. In it: Goblin, Orc. Outside it: Wolf. Elsewhere: Bandit."; "Select those inside"; "Place again"                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| 175      | The card, under Midi-QOL with Auto Target off (Gamemaster clients only)           | not shown                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | "Place area checks who the area catches; Place Measured Template only draws it."                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |

Item 174's words replace "No creature in Foundry" (`inFoundryNote`) and the tray's "its creature
isn't in Foundry: your Gamemaster places one by hand" for every marked use but a transformation,
with any module that marks them, and add the picker's line (`finishLine`); a summoning whose
creatures are in Foundry keeps "{Places} it in Foundry from the card." (`summonLine`). Help's
paragraph at `src/features/help/constants.ts:52-53` takes its second sentence from `cast.md` and,
at the Gamemaster's seat, its third from `seats.md`: `seats` lands first in lane 2 and `cast`
rebases its sentence onto it, so the paragraph ends as the table has it whole. The chips' labels
and Help's lines for items 139 and 144 are `slots.md`'s; the card's line under Auto Target off and
Help's "Areas." are `area.md`'s.

## The areas

| Area    | Items         | Repositories                  | Size | Owner questions it answers |
| ------- | ------------- | ----------------------------- | ---- | -------------------------- |
| seats   | 150, 135      | module and app                | M    | Q6, Q8                     |
| slots   | 144, 139      | module (144) and app          | M    | Q1, Q3, Q4, Q5, Q7         |
| cast    | 174 (with Q2) | module and app                | L    | Q2, Q12, Q13               |
| area    | 175, 176      | module and app                | L    | Q9, Q10, Q11, Q14, Q15     |
| e2e     | the app's e2e | app (stand-ins in the module) | M    | none                       |
| release | the release   | module and app documents      | S    | none                       |

- **`seats.md`:** item 150's `set` and `form`, `TRANSFORMS` 2 and the tray; item 135's lifted
  refusal, `gmCreatures`, the gate rule, `gmRollsOf`, `choosesCreatures`, Q6's words and Help's
  Gamemaster paragraph.
- **`slots.md`:** item 144's `slotBack`, its use and refusals, `FEATURE_SLOTS` 2, its row, chips and
  first choice; item 139's switch, keys, hook, hint, greying, the attack's and Damage's paths, and
  Q3's prompt and its hook.
- **`cast.md`:** item 174's `inFoundry` format 2 and its structural bounds, forwards, the posting
  with nothing chosen, `asIsTargets`, `IN_FOUNDRY` 2 and Q12's words; and Q2's later parts
  (`consumesSlot: false`, `heldAt`, `held-at.mjs`, `HELD_AT`), which item 139 reads.
- **`area.md`:** item 175's `area-check.mjs`, Place area in its three setups and the card's line
  under Auto Target off, the inside test, the line and its two buttons, `areaCheck`, Q15's line and
  Help's "Areas."; item 176's `system.targets` under dnd5e 6 and its stand-in.
- **`e2e.md`:** the app's e2e suites: the parts that flip, the new parts, the `uses SKEW=059` run
  and `skew.conf`'s 059 line, the stand-ins' default version, wants and counts.
- **`release.md`:** the module release 0.62.0 and its tag; PROTOCOL.md's additions in one list; the
  hello's keys and their order; the app's features answer; older apps and older modules; the harness
  counts; the app's README.md release row and the CHANGELOG lines.

## Lanes and order of work

Every area but `release` runs the harness or e2e suites, so each is heavy: two at once is the most.
Module work and app work run as two lanes side by side, each area's app part after its module part:

1. **Lane 1, the module's critical path:** `cast`'s module part (item 174 and Q2), then `area`'s
   module part (items 175 and 176). Both change `scripts/command-uses.mjs`'s use path, and `area`
   builds on `cast`'s marked uses (no Place area on them) and its exports from `command-uses.mjs`.
   It waits on nothing but batch 19's merge.
2. **Lane 2, alongside:** `seats` (module, then app), then `slots` (144's module part, then 144's
   and 139's app parts), then `cast`'s app part, once lane 1's `cast` module part has landed, then
   `area`'s app part, once lane 1's `area` module part has landed. `slots`' app part reads
   `consumesSlot: false` as the sheet sends it today; Q2's later parts come with `cast`'s module
   part, so the switch's greying of a concentrating spell is checked whole only once `cast` lands.
3. **Then `e2e`:** the e2e lane, once every area's module and app parts have landed (a change that
   breaks an existing e2e check lands with its area; the new parts, the flips and the
   `uses SKEW=059` run land here).
4. **Then the documents pass, final checks, pull requests and the module release** ("How the batch
   is built and checked").

What each waits on: `seats` and `cast`'s module part wait on nothing; `slots` on `seats` (lane
order: both touch the picker and `src/constants/sending-stone.ts`); `area`'s module part on
`cast`'s; `cast`'s app part on `cast`'s module part and `slots`' app part (the picker's Go, Q3's
hook); `area`'s app part on `area`'s module part and `cast`'s app part; `e2e` on all of them;
`release`'s documents on every landing. The batch builds after batch 19 is merged, from its merge,
with `e2e/regress.sh` and `e2e/lanes/lanes.conf` merged from it. Changed on 2026-12-17 to match the
build: the parts landed in the lanes' order, `cast`'s module part, `seats`' parts, `area`'s module
part, `slots`' parts, then `cast`'s app part and `area`'s, each paired e2e commit with its module
commit. Two app parts were built before what they waited on had landed: `cast`'s beside `slots`',
landed on `slots`' landing; and `area`'s on `slots`' landing, landed after `cast`'s. `cast`'s paired
commit was built on this plan's commit, b2ca075 on c0b774e, before batch 19's merge, and restacked
onto it as c369a6a. Item 181 came after `area`'s app part, a module commit and an app commit; then
the together lane, Jest cases where `slots`, `cast` and `area` meet and a JSDoc, and the e2e lane,
on top.

The hello's three keys are sent in this order after `transforms`, in both returns of `rollFeatures`
(`scripts/commands.mjs:278`, `:317`): `gmCreatures` (`seats`' module commit 2), `asIsTargets`
(`cast`'s module commit 2), `areaCheck` (`area`'s module commit 2), each put in its place in that
order whichever lands first, as lanes 1 and 2 run side by side. Each such module commit changes the
ten key-order harness lines with it, and is paired with an app commit that lands with it, in the
app's repository, putting the key in its place in the app's three e2e checks of the hello's own key
order, `e2e/summons-e2e.mjs:368-374`, `e2e/companionsaves-e2e.mjs:223-224` and
`e2e/laterdice-e2e.mjs:334-336`, with their messages and "Changed on purpose" lines: `e2e/env.sh`
runs the suites against the module checkout "at the commit that matches this one" (`:11-12`), so no
landing in either lane runs those three against a hello they don't expect. The lander of each pair
runs, with the module checkout at its module commit and the app at its paired commit, the eight runs
that read the hello's own key order, each at its want in `e2e/regress.sh`: `summons` plain, `MIDI=1`
and `DND5E6=1` (`:392-394`; part 1 reads it under `TRANSFORMS`, the current module,
`e2e/summons-e2e.mjs:73`), `companionsaves` plain, `MIDI=1` and `DND5E6=1`
(`e2e/regress.sh:273-275`; every run but `SKEW=040`'s, `e2e/companionsaves-e2e.mjs:181`), and
`laterdice` plain and `MIDI=1` (`e2e/regress.sh:127-128`; under `ASKS`, which `DND5E6=1` and
`SKEW=042` aren't, `e2e/laterdice-e2e.mjs:46`). Their `SKEW` runs read an older module's hello and
don't move. The four checks of the campaign's stored `rollFeatures`, `e2e/uses-e2e.mjs:507-508`,
`e2e/midi-e2e.mjs:331`, `e2e/prompts-e2e.mjs:181` and `:356`, move instead with the area's app
commit that adds the key to `HELLO_ROLL_FLAGS` (`seats`' app commit 2, `cast`'s and `area`'s app
commit 1), as the app keeps only those flags (`src/utils/hello-features.ts:97-99`); that commit
changes `HELLO_ROLL_FLAGS`' test too. Seven e2e checks in all: three with each module key, four with
each app flag ("Tests").

### Files areas share

| File                                                                                                       | Areas                        | How it's shared                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ---------------------------------------------------------------------------------------------------------- | ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `scripts/command-uses.mjs` (module)                                                                        | seats, slots, cast, area     | `prepareUse` (135's creature, 144's level, 174's bounds and targets, Q2's held use); 144's cost check on a scaled clone; `storeUse`'s `asIs` (174) and `pickTokens` (175); `area` exports `cardActivity`, `midiQueued`, `currentTargets`, `setTargets`, `midiAutoTargetOf`, `midiAreaAroundUser` and a new `storedUseOf`, takes dnd5e's Place Template off through a `dnd5e.preCreateUsageMessage` hook, and edits `dnd5eUse`, `dnd5eAttack`, `dnd5eDamage` (176). In lane order. |
| `scripts/sheet-rolls.mjs` (module)                                                                         | seats, slots, cast           | `describeUse` (150's `set` and `form`, 144's `slotBack`, 174's mark, Q2's `consumesSlot` and `heldAt`); `usedAsIs` (174).                                                                                                                                                                                                                                                                                                                                                         |
| `scripts/commands.mjs` (module)                                                                            | seats, slots, cast, area     | `rollFeatures`' three keys, in order; `noteListenerFeatures` for the readers that become format maps.                                                                                                                                                                                                                                                                                                                                                                             |
| `scripts/in-foundry.mjs`, `feature-slots.mjs` (module)                                                     | slots, cast                  | Their reader Sets become per-campaign format Maps (`slots` for `featureSlots`, `cast` for `inFoundry`).                                                                                                                                                                                                                                                                                                                                                                           |
| `PROTOCOL.md` (module)                                                                                     | seats, slots, cast, area     | Each area's entries in its module code commits (module CLAUDE.md §9); the documents pass reads the file whole.                                                                                                                                                                                                                                                                                                                                                                    |
| `test/import-layers.mjs`, README.md's Layout (module)                                                      | cast, area                   | `held-at.mjs` (layer 1) and `area-check.mjs` (layer 6), one row each.                                                                                                                                                                                                                                                                                                                                                                                                             |
| `test/harness-all.sh` (module)                                                                             | seats, slots, cast, area     | Each run's comment gains a "Since module 0.62.0" sentence with its area's cases (`summons` and `transforms`, seats; `feature-slots`, slots; `in-foundry`, cast; `targets`, area); `area` adds its four runs and the count.                                                                                                                                                                                                                                                        |
| `test/fvtt/*.mjs` key-order lines (module)                                                                 | seats, cast, area            | Ten lines, each landing adding its key.                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `test/fvtt/activity5e.mjs`, `midi-fake.mjs` (module)                                                       | cast, area, e2e              | `cast`: `beginConcentrating`'s scaling and its `dnd5e.preBeginConcentrating` call (the `homebrew` kind isn't the stand-in's: `in-foundry.mjs:130` and `uses-e2e` each register their own on its `activityTypes`); `area`: `port.placeTemplate`, dnd5e 6's attack and damage targets, Midi's retarget switch. The app's e2e imports them: a change to one can break it.                                                                                                            |
| `src/constants/sending-stone.ts`, `src/constants/features.ts` (app)                                        | seats, slots, cast, area     | `TRANSFORMS`, `FEATURE_SLOTS`, `IN_FOUNDRY` to 2; `HELD_AT` new, last in `FEATURES`; `ROLL_FEATURES` gains `asIsTargets` (cast) and `areaCheck` (area).                                                                                                                                                                                                                                                                                                                           |
| `src/utils/hello-features.ts` (app)                                                                        | seats, cast, area            | `HELLO_ROLL_FLAGS` gains the three keys, in order.                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `e2e/summons-e2e.mjs:368-374`, `e2e/companionsaves-e2e.mjs:223-224`, `e2e/laterdice-e2e.mjs:334-336` (app) | seats, cast, area            | The hello's own key order: each module commit that adds a key is paired with an app commit, landing with it, that puts the key in its place in all three.                                                                                                                                                                                                                                                                                                                         |
| `e2e/uses-e2e.mjs:507-508`, `e2e/midi-e2e.mjs:331`, `e2e/prompts-e2e.mjs:181`, `:356` (app)                | seats, cast, area            | The stored `rollFeatures`: each key with the area's app commit that adds it to `HELLO_ROLL_FLAGS`.                                                                                                                                                                                                                                                                                                                                                                                |
| `src/schemas/sending-stone.ts`, `src/types/sending-stone.ts` (app)                                         | seats, slots, cast, area     | The hello one line each beside `moreTargets` (`:1814`); `set`, `form`, `slotBack`, `heldAt`; the marked use's `type` and the result's use `type`, each up to 64 (174).                                                                                                                                                                                                                                                                                                            |
| `src/features/sheet/components/use-picker/` (app)                                                          | seats, slots, cast, area     | `utils.ts` (Q6, Q12's `finishLine`, Q2's `heldLine`, 144's chips, 175's `areaCheckLine`), `choices.tsx` (Q6's seat, the two lines, the tick list's note), `use-picker.tsx` (Q3's hook, `asIsTargets`, `areaCheck`), `tick-list.tsx` (175). In lane order.                                                                                                                                                                                                                         |
| `src/features/sheet/components/character-pane/character-pane.tsx` (app)                                    | seats, slots, cast, area     | `choosesCreatures` (135), the switch's reader (139), `asIsTargets` and `areaCheck` passed down.                                                                                                                                                                                                                                                                                                                                                                                   |
| `src/features/rolling/hooks/use-table-rolls.ts` (app)                                                      | slots, cast, area            | The free damage path (`:258`, 139), `asIsTargets` and `areaCheck` from the stored hello.                                                                                                                                                                                                                                                                                                                                                                                          |
| `src/features/sheet/components/action-entry/utils.ts` (app)                                                | seats, slots, cast           | `formOf` (150), `rowNotes` (144's row, Q12's note), the greyed chips.                                                                                                                                                                                                                                                                                                                                                                                                             |
| `src/utils/seat-words.ts`, `src/types/seats.ts` (app)                                                      | cast, area                   | `finishes` for the tray and the picker (174, `placesByHand` dropped), `canCheck` (175); `seats` reads `transforms` unchanged.                                                                                                                                                                                                                                                                                                                                                     |
| `src/db/table.ts`, `src/types/table.ts` (app)                                                              | seats, area                  | `gmRollsOf` leaves out `summonCreatures` (135); `helpModule` and `TableView` gain `areaCheck` (175).                                                                                                                                                                                                                                                                                                                                                                              |
| `src/features/help/` (app)                                                                                 | seats, slots, cast, area     | `constants.ts`: `:52-53` (135, 174), the Settings part and `:304` (139, 144), a new "Areas." (175), read through `types.ts`, `utils.ts` and `help-panel.tsx` (175's alone); `utils.test.ts` with them.                                                                                                                                                                                                                                                                            |
| `e2e/regress.sh`, `e2e/lanes/lanes.conf`, `e2e/skew.conf`, `e2e/README.md` (app)                           | e2e, with each area's breaks | Wants, the new run, the 059 line, the counts.                                                                                                                                                                                                                                                                                                                                                                                                                                     |

## Protocol and older versions

Each area writes its PROTOCOL.md entries with its module code, in the commit that changes what is
sent or taken (module CLAUDE.md §9): each "Since module 0.62.0" where the thing is described and an
entry under "Additions within protocol 2" after 0.60.0's (`PROTOCOL.md:1944`, `:2969-2980`).
`release.md` lists them all, sixteen places and nine entries, with the CHANGELOG's lines; the
documents pass reads PROTOCOL.md whole against the scripts as landed and fixes what a landing
missed. The slim sheet's key list (`PROTOCOL.md:763-767`), which gains `heldAt` after
`consumesSlot`, is `cast`'s. In short:

**The hello's rolls keys,** in both returns of `rollFeatures`, after `transforms`, in this order,
each `true` in both as `summons` and `transforms` are: `gmCreatures` (135: the module lists a
summoning's or transformation's creatures for the Gamemaster's seat and takes the creature chosen
there), `asIsTargets` (174: a use finished in Foundry takes the player's targets), `areaCheck` (175:
an area use's card gets Place area for the Gamemaster). The app's `HELLO_ROLL_FLAGS`
(`src/utils/hello-features.ts:25-42`) gains them in that order, each in the hello schema as
`z.boolean().optional().catch(false)`; no migration. Every flag a hello says `true` is stored
(`:97-99`), so every campaign's stored `rollFeatures` gains all three on its next hello, rolls on
or off. `ROLL_FEATURES` (`src/constants/sending-stone.ts:207-221`) gains `asIsTargets` and
`areaCheck`, which the picker reads; not `gmCreatures`, which the gate reads from the stored list.

**The app's features answer** (`FEATURES`, `src/constants/features.ts:96-124`): `inFoundry` 2 (174:
marks whatever its kind, and the module's readers keep the format), `featureSlots` 2 (144:
`slotBack`), `transforms` 2 (150: `set` and `form`), and a new `heldAt: 1` (`HELD_AT`, last in
`FEATURES`; Q2: a held part's level). The module's readers of the three changed keys become
per-campaign maps of the format answered; `heldAt`'s reader is `scripts/held-at.mjs`, a new Ground
script in layer 1, beside `in-foundry.mjs` and `feature-slots.mjs` in `LAYERS`, as each such reader
is a script of its own.

**Fields the module sends or takes:** `set` and `form` (150), `slotBack` (144),
`consumesSlot: false` on a held part (no gate) and `heldAt` (Q2), the `inFoundry` mark on any kind
and a marked use's `targets` and `self` (174), `summonCreatures` from the Gamemaster (135). Item 175
sends nothing to the app: its line is a flag on the card in Foundry, and the stored use's `asIs`
and `pickTokens` are the module's own, on the card. Item 176 changes what dnd5e 6's card holds, not
the protocol.

**An older app** (no format 2, no `heldAt`) is sent what it's sent today, but `consumesSlot: false`
on a held part, which every app reads and none is harmed by; its uses are made as today, a held
part's included, which the module makes free whatever the app. It sends no Gamemaster listing, no
picks on a marked use, and shows no Place area line: the module draws Place area for its uses all
the same, on the Gamemaster's client.

**An older module** (no `gmCreatures`, `asIsTargets` or `areaCheck`, refusing what it doesn't know):
the app keeps today's words and refusals; the Gamemaster's seat doesn't list; picks are not sent on
a marked use; no area line; and with a 0.58.0 or 0.59.0 module a marked summoning reads Q12's words,
as they're true of it too. With module 0.59.0 the e2e checks it (`uses SKEW=059`).

## Tests the batch adds and changes

### The module harness

- **A new harness, `test/fvtt/area-check.mjs`,** with four runs at the end of `test/harness-all.sh`,
  after `transforms`' (`:167`), as the file runs them by the module version that added them: "X=1
  SLIM_CHECK=1", "MIDI=1 SLIM_CHECK=1", "X=1 DND5E6=1 SLIM_CHECK=1", "MIDI=1 DND5E6=1". "58
  harnesses, 144 runs" becomes **"59 harnesses, 148 runs"** in `test/README.md:4` and the module's
  CLAUDE.md §8.
- **Cases in existing harnesses, under both dnd5e releases where they differ:** `transforms.mjs`
  (150's `set` and `form`), `summons.mjs` and `transforms.mjs` (135's Gamemaster listing),
  `feature-slots.mjs` (144's `slotBack` and its use), `in-foundry.mjs` (174's format 2, its bounds,
  forwards, targets; Q2's held parts), `targets.mjs`' DND5E6 runs (176), and the ten key-order
  lines: `rolls.mjs:209`, `:310`, `:311`, `:1282`; `companion-saves.mjs:324`; `later-dice.mjs:760`;
  `summons.mjs:518`; `targets.mjs:975`; `transforms.mjs:397`; `typed.mjs:888` (`alone.mjs:589`
  doesn't change). `import-layers.mjs`' `LAYERS` gains two rows. Each area plan names its cases.
- **`test/harness-all.sh`'s comments:** each existing run whose harness gains cases gets a "Since
  module 0.62.0" sentence with them, in the area's commit: `summons` and `transforms` (`seats`),
  `feature-slots` (`slots`), `in-foundry` (`cast`), `targets` (`area`). The count changes in
  `area`'s module commit 2 with the four runs, as module CLAUDE.md §8 has it change with
  `harness-all.sh`; the documents pass checks it.

### Jest

Colocated and nonredundant (the app's CLAUDE.md §8): utilities' branches in unit tests (the tray's
words, `slotBack`'s chips, the switch's greying and Q3's when, Q12's and Q6's words, the hello and
features schemas), the hooks' tests (`use-cast-off`, `use-slot-confirm`), `storage.golden` gaining
the two keys as an addition, and the integration files that pin today's words changing with them
(`src/features/sheet/__tests__/transforms.integration.test.tsx`'s Shape of the Wolf, Help's tests at
`src/features/help/utils.test.ts:389-429`). Shape of the Wolf's fixture there (`:162-176`) is a
transformation the app uses itself, with one profile; it gains `set: true` and reads "…transforms
the targets into a Wolf from the card", standing for the preset path (`transformPresets`), not
dnd5e's own Shape of the Wolf, which the module marks `inFoundry` and names by `form`. Each area
plan names its files and counts.

### The e2e

- **64 suites, 152 runs** as the batch leaves them (today 64 suites, 151 runs, `e2e/README.md:5`):
  no new suite; one new run, `uses SKEW=059`, with `e2e/skew.conf` gaining `059 v0.59.0 6ff963e…`
  after its 058 line.
- **The keys:** the three key-order lines (`e2e/summons-e2e.mjs:368-374`,
  `e2e/companionsaves-e2e.mjs:223-224`, `e2e/laterdice-e2e.mjs:334-336`) gain each key in the app
  commit paired with the module commit that adds it, landing with it; the four checks of the stored
  list (`e2e/uses-e2e.mjs:507-508`, `e2e/midi-e2e.mjs:331`, `e2e/prompts-e2e.mjs:181`, `:356`) in
  the area's app commit that adds it to `HELLO_ROLL_FLAGS` ("Lanes and order of work").
- **The flips, each with its area's app part:** `summons` part 8 (`:666-711`) reads 174's words in
  every `NEW` run, `SKEW=058` included, as Q12's words are true of module 0.58.0's marked summoning
  too (`cast`); part 9's Gamemaster's seat (`:861-871`) lists for 135 where `TRANSFORMS`,
  `SKEW=058` keeping today's check (`seats`); part 11's tray (`:1032-1033`) reads 150's "into a
  Riding Horse", a part `SKEW=058` doesn't run (`seats`); `uses-e2e.mjs:2314`, Shape of the
  Wolf's tray, reads 150's "into a Wolf" (`seats`), today's under `SKEW=059`. `SKEW=057`'s part 8
  ("Used in Foundry", `:705-711`) stays, module 0.57.0 marking nothing.
- **The stand-in's version:** `summons`' default (`e2e/summons-e2e.mjs:84`) goes from '0.59.0' to
  '0.62.0'; `e2e/guests-e2e.mjs:43` keeps '0.59.0', as it checks nothing the batch adds, and `uses`
  reads `module.json`'s.
- **New parts** in `uses` and `summons` for 144, 139, 174, 175's picker line and 135; wants set as
  built in `e2e/regress.sh` (today `uses` 196, 194 `MIDI=1`, 141 `SKEW=042` at `:72-77`; `summons`
  68, 59, 68, 6, 38, 57 at `:392-397`). `e2e.md` names every part and want.

## Owner questions

The three facts already owed for item 174, and one question (4). Each changes the plan only here:

1. **The Versions list** (module, dnd5e, Midi-QOL at your table): with a module before 0.58.0, your
   Conjure Animals may be a summoning whose creature isn't in your world, which 0.58.0 already casts
   from the app; with 0.58.0 or later it's one of the two cases below. It changes only the diagnosis
   `cast.md` records: both dnd5e releases are covered either way.
2. **Conjure Animals' first activity and summon profile:** a dnd5e summoning with no profile at its
   level, or an activity of another module's kind, is marked by format 2's rule alike, and reads
   Q12's words. Neither changes the build; it picks which harness case stands for your table.
3. **Midi-QOL's Requires Targets:** on, a marked use at no one is refused with words in the module,
   and picks sent under `asIsTargets` satisfy it; off, nothing is refused. It changes no code, only
   which refusal path "To check at the table" exercises.
4. **Should a feature's activities the app can't use follow the same rule now?** Today they keep
   "Used in Foundry" (`AS_IS_KINDS`, `scripts/sheet-rolls.mjs:48`), as item 174 and Q13 speak of
   spells. Your standing rule keeps a list only where no general rule will do, and here one would:
   widening is the same structural rule, a few lines in `usedAsIs`, with its harness rows. Until you
   say, the plan keeps features as they are.

## To check at the table (draft)

For v0.62's "To check at the table", which the documents pass writes: built and tested against
stand-ins only, with dnd5e 5.3.3 and 6.0.5, and Midi-QOL's stand-in. It holds every area plan's
checks at the table, its risks' included, so the documents pass writes it whole. Changed on
2026-12-17 to match the build: batch 19 had opened v0.62's section, so these went in after its six,
as checks 7 to 14, its opening rewritten and its "with dnd5e 5.3.3" widened to "6.0.5 or Midi-QOL
v14.0.x where a check says so"; a ninth, 15, is item 181's, the 2024 Conjure Animals' Save's damage
on its own at the level held. Check 1 casts at the 4th there, under Midi-QOL or not, and reads the
Save's line where its picker opens.

1. **Item 174, your Conjure Animals:** cast it from Thorin's sheet in the app; its row reads
   "Gamemaster finishes", and dnd5e's own summoning card appears in Foundry for you to finish. Its
   later Save, while Thorin concentrates, reads "As cast at the 3rd level · no slot spent" and
   spends nothing. With Midi-QOL (your table), cast it at the 4th, then its Save from the app:
   Thorin's concentration on it stays, as do the creatures, no second concentration appears, and
   the Save, opened straight after the cast, reads "As cast at the 4th level · no slot spent". It's
   the one real test of how Midi begins the concentration it puts off, which the module knows only
   from its stand-in (`cast.md`, "Risks").
2. **Item 174, a homebrew or another module's spell** marked Used in Foundry today: it gets Cast,
   and its card is posted as dnd5e would post it with nothing chosen. With Midi-QOL's Requires
   Targets on, such a spell at no one is refused with Midi's words; at a target, posted. Changed on
   2026-12-17 to match the build: it's refused before any card, as the module refuses a use Midi
   would need targets for (`midiNeedsTargets`), in the app's words, "a target can’t be picked, or
   there are too many", not Midi's; ROADMAP's check 8.
3. **Item 175, with Midi-QOL and Auto Target on (your table):** a Fireball from the app at three
   picks, one outside; once the damage is in, Place area shows; placed, the line names the one
   outside; Select those inside targets the other two.
4. **Item 175, with Auto Target off,** and without Midi-QOL in a test world: Place area beside
   Midi's button, with the card's line saying which does what, and in place of dnd5e's. Under
   dnd5e 5.3.3 a placed area, moved, is checked again; a token clipped at a corner counts, and on a
   hex grid a large token counts only where the area reaches one of its hexes.
5. **Item 139:** turn the switch on on a phone; a spell with no slot at its level or above greys;
   Mirror Image with only a higher slot asks first; Damage still goes. At your page of the
   character, the switch is off until turned on there, and its hint names the character.
6. **Item 144:** Font of Magic's picker shows each level's cost and marks the full ones; a level too
   dear is greyed; the slot comes back in Foundry. With Midi-QOL, the Sorcery Points spent are the
   level's cost, not 2.
7. **Item 135:** on your page of a character, Polymorph's creature chosen from the list.
8. **Item 176,** at a dnd5e 6 world without Midi-QOL: a use from the app names the player's picks on
   its card, whatever you had targeted.

## How the batch is built and checked

- **Before work:** batch 19 merged; each lane's worktree from its merge; the three owed facts read
  if they've come, none waited on. Changed on 2026-12-17 to match the build: `cast`'s lane began
  before it, its paired app commit on b2ca075, restacked as c369a6a ("Lanes and order of work").
- **Per area:** a builder per lane part (module, then app); an independent reviewer who breaks the
  code on purpose to prove each test catches what it claims (each plan names its proofs); up to
  three fix rounds, then a round for minor points.
- **Landing:** a lander puts the part on the branch and runs its checks. Module: the guard
  (`node test/import-layers.mjs`) per commit, then `npm test` at the head against the baseline. App:
  the whole Jest, typegen, `tsc`, ESLint and Prettier, each commit passing Jest, `tsc` and ESLint
  alone, and the e2e suites its plan names at their wants; for a module commit with a paired app
  commit, the eight runs "Lanes and order of work" names, at that module commit. An independent
  verifier checks the landing; each is pushed once verified.
- **The e2e lane:** `e2e.md`'s parts, flips and run, on a fresh build of the head, each suite at its
  want, under the machine's one lock.
- **The documents pass:** a writer, then checks, each finding fixed, until a check finds nothing
  blocking. The module's PROTOCOL.md read whole against the scripts as landed (each area wrote its
  entries with its code); README.md's Layout, its two new rows (`held-at.mjs`, `area-check.mjs`),
  six widened rows and the sentences the batch makes untrue, as `release.md` lists them;
  CLAUDE.md §2's words for layers 1 and 6; CLAUDE.md §8's count line and `test/README.md:4`
  checked, as `area`'s module commit 2 wrote them; the stand-ins' rows in `test/README.md`. The
  app's CHANGELOG `## v0.62.0-rc`, which is both projects', the module having none of its own
  (`CHANGELOG.md:3-6`), with transform-Q1's widened clause said; README.md's v0.62.0 row and its
  Tested line gaining module 0.59.0; ROADMAP.md's done record (below) and the dnd5e 6 roll-type
  item. Prettier on every document changed.
- **Final checks:** `npm test` in the module (59 harnesses, 148 runs); the whole e2e on a fresh
  build (64 suites, 152 runs, each at its want); the app's checks (Jest, typegen, `tsc`, ESLint,
  Prettier on the documents, `next build`).
- **Pull requests:** the module's first, then the app's, each opened on your word.
- **The module release:** once merged, on your word, tags `v0.60.0` and `v0.61.0` (untagged so far)
  first if not yet pushed, then `v0.62.0`, one at a time in version order, each pushed once the last
  one's release workflow has finished: the workflow creates each release with no `--latest`, and
  Foundry reads `releases/latest/download/module.json`, which must end at 0.62.0. The release
  workflow stamps `module.json`. Changed on 2026-12-17 to match the build: `v0.60.0` was tagged at
  60b3af0 and released on 2026-12-10, at about 6:10 PM, before this plan, so the tags left are
  `v0.61.0`, if wanted, then `v0.62.0`.

## Open points

- **Q3's prompt only while the switch is on.** Your answer ties it to Q3's question about the
  switch; with the switch off, casting higher stays as today, without asking. Say if it should ask
  always.
- **Q3's prompt never asks a caster with pact slots alone.** A warlock's lower spell with only pact
  slots has no pool of its own level, so casting it with a pact slot isn't "higher than its own
  level, its own level being empty", and nothing asks (`slots.md`, "Calls made in planning"). Say if
  it should ask there too.
- **The attack chip with the switch on** rolls in the app rather than greying, so a concentration
  spell's attack can still be rolled; say if it should grey.
- **The module's version** is 0.62.0 while batch 19 ships with no module release; 0.63.0 otherwise.
  Changed on 2026-12-17 to match the build: settled, batch 19 having shipped with none.
- **Hello order** follows the landing order (`seats`, `cast`, `area`); a lane that lands out of
  order still writes its key in this order.
- **`form`** names a creature only where every profile names the same one; a transformation into
  different set creatures at different levels names none in the tray.
- **The tray's two names for a set creature.** Where the picker or its presets fill it (`set`), the
  tray says the way's label, as the Form row does ("into a Horse Form" for a homebrew profile so
  named); where a use finished in Foundry sends `form`, the creature's own name. The two can
  differ for one transformation.
- **"Clear" alone** names the Gamemaster's × to a screen reader moving by buttons; the row's legend,
  "Creature", gives it its context. It's your word (Q6), kept.
- **Q2's first activity.** The parts free while a spell is held are its activities after the first
  the sheet lists, so an alternative listed second (Enlarge/Reduce's Reduce) is free while the
  spell is held: the rule follows the concentration, never a list. A spell whose first activity
  isn't its casting would charge the first; dnd5e's own put the casting first.
- **Under dnd5e 6 a spell's check activity is marked** `inFoundry` and posted, since none is made
  from the app there; its card's check buttons are rolled with Foundry's dice by whoever presses
  them.
- **Midi-QOL's emanation without a template, and its area around its user,** get the picker's line
  (the sheet's `area` is the template type alone, `scripts/sheet-rolls.mjs:1471`) but no Place
  area: the first has no shape, and Midi places the second itself (a Self radius, as Spirit
  Guardians). Telling them apart would need a protocol field.
- **`v0.61.0` for the module** changes no module file and names the same commit as `v0.60.0`
  unless you say otherwise; you may keep 0.61.0 the app's alone and skip the module's tag.

## The stale claims of the seven items

Read against c0b774e and 60b3af0:

- **Item 135** (ROADMAP.md:999-1010): holds. "Let your Gamemaster choose" is the × button's
  `aria-label` alone, with no `title` (`summon-creature-row.tsx:62`), so it's heard, not seen.
- **Item 139** (ROADMAP.md:1021-1042): holds ("No slots left",
  `src/features/sheet/components/action-entry/utils.ts:430`; the server's refusal, `checkSlot`,
  `src/utils/requests/checks.ts:616`, its words at `src/utils/roll-reasons.ts:34`); "Left to its
  planning: whose setting it is … and the Gamemaster's seat" is answered (Q1, Q3).
- **Item 144** (ROADMAP.md:1056-1063): holds (`spentSlotOf`, `scripts/sheet-rolls.mjs:987`);
  "Midi-QOL's handling of it isn't read" still holds (Midi's source isn't in the tree).
- **Item 150** (ROADMAP.md:1100-1113): holds (`e2e/summons-e2e.mjs:1032-1033`; Shape of the Wolf's
  words, `src/features/sheet/__tests__/transforms.integration.test.tsx:296`).
- **Item 174** (ROADMAP.md:1287-1300): "Used in Foundry" holds (`rowNotes`,
  `src/features/sheet/components/action-entry/utils.ts:432`); "any other comes with no activity, and
  the app sends nothing" holds at format 1; "Why Conjure Animals is one" waits on your two facts.
- **Item 175** (ROADMAP.md:1304-1317): holds (`withoutPlaceTemplate` under Auto Target,
  `scripts/command-uses.mjs:1261`).
- **Item 176** (ROADMAP.md:1321-1333): two claims are stale. "The module's plain rolls and a
  creature's own uses already write `system.targets` under dnd5e 6": they write it only as an empty
  list (`scripts/command-plain.mjs:83`, `scripts/command-alone.mjs:176-180`). "The targets the app's
  chat is told of (`chat-data.mjs`)" naming the Gamemaster's: the app's chat reads the picks from
  the flags (`scripts/chat-data.mjs:789-792`), so only the card in Foundry names the wrong
  creatures. Item 176's text is corrected with this plan, and its "In no batch yet" now says
  batch 20.

**The done record.** ROADMAP.md's documents pass puts each item as done items are put there
(ROADMAP.md:789): its text replaced by one line, "Item 150, the tray's words for a set creature
chosen as a transformation's Form, is done, in [CHANGELOG.md](CHANGELOG.md)'s v0.62.0.", under where
it came from (135 under "Found while building Batch 14", 139 under "Asked for on 2026-12-05", 144
and 150 under "Found while building Batch 15", 174 and 175 under their days, 176 under "Found while
looking into item 175"); the intro's batches done (ROADMAP.md:674) gain 20, and batch 20's entry in
the batch list is kept; item 21's pointer stays; the dnd5e 6 roll-type item is added at the next
free number after batch 19's found items. Item 177 and item 176's corrected text are written with
this plan, whose commit lands before batch 19's documents pass (its found items start at 178), as
are the records on items 135, 139, 144, 150, 174 and 175 that you settled their design on
2026-12-15, and item 176's joining batch 20 in the batch list and the intro. Changed on 2026-12-17
to match the build: each done line reads v0.62.0-rc, as the heading does until the tag. This plan's
commit landed after batch 19's documents pass, which left 177 free; the roll-type item is 183, under
"Found while planning Batch 20", and a new "Found while building Batch 20" holds item 181's done
line, 182 and 184.

## The size

Re-estimated with your answers in: about 11 to 16 working days in all, the earlier 10 to 15 plus
about half a day for Q13 (any kind posted, its bounds and forwards, and the app's accepting any
`type`) and about half a day for Q3's prompt and its hook; Q6's shorter words add nothing. By area:
`seats` M (2 to 3 days), `slots` M (2 to 3), `cast` L (3 to 4), `area` L (2.5 to 3.5), `e2e` M (1
to 1.5), `release` S (half a day to a day). The critical path, lane 1's `cast` and `area` module
parts and their app parts, is about 5.5 to 7.5 days.
