# Batch 20, `release`: module 0.62.0, its protocol and its documents

Planned on 2026-12-15 (Eastern), that evening, from the app at c0b774e (branch `b20-plan`) and the
module at 60b3af0 (v0.60.0's and v0.61.0's work, neither tagged; its latest tag is v0.59.0,
6ff963e). Read only: nothing was built or run, no `.env` was opened, and no session or user row was
read from any database. Cited lines are at those heads: `scripts/`, `test/`, `lang/`, `.github/`,
`PROTOCOL.md` and `module.json` are the module's (fvtt-sending-stone); `src/`, `e2e/`, `docs/`,
`ROADMAP.md` and `CHANGELOG.md` the app's (sending-stone-player); a README.md or CLAUDE.md says
whose. Midi-QOL's source isn't in the tree: what this plan says of Midi comes from the module's own
handling of it and its stand-in, `test/fvtt/midi-fake.mjs`. Every key, field, word, count, version
and order here is the batch's [README.md](README.md)'s; where this plan and README.md differ,
README.md wins and the difference is in the result's problems. Changed on 2026-12-17 to match the
build: batch 19 merged as c2ce192 on 2026-12-16 and this plan was cherry-picked onto it as d2140e3;
the cites stay as at those heads, batch 19's merge having left ROADMAP.md's lines before :670 where
they were and moved those from :670 to :1068 by 36, and CHANGELOG.md's by 244 from :22; no cite of
ROADMAP.md here falls past :1068. Module v0.60.0 had been tagged at 60b3af0 and released on
2026-12-10, at about 6:10 PM, five days before this plan: the module's latest tag is v0.60.0, not
v0.59.0, and the tags left are v0.61.0, if wanted, then v0.62.0. No lane wrote into this file. This
line and the others that begin "Changed on 2026-12-17" are the documents pass's.
Changed on 2026-12-21 to match the release: batch 20 was tagged module v0.61.0 on 2026-12-19, with
batches 17 and 19 released under it, as until v1.0 there are no empty module releases (the owner's
word, 2026-12-21). This plan's text is kept: its 0.62.0, v0.62 and `0.62` read as 0.61.0, v0.61 and
`0.61`, and neither the empty v0.61.0 it plans nor the 0.61.x it names before batch 20's was made.

This area writes no code. It gathers what the four module areas send and take into one list, says
how an older app and an older module meet each addition, and plans the documents and the release
that close the batch: the documents pass, the pull requests and the tags.

## What and why

- **One module release for the batch.** On 2026-12-14 the owner joined batch 21 to batch 20, "so
  that the two batches that change the module share one module release and one round of checks"
  (ROADMAP.md:750-753). Four areas change the module's scripts (`seats`, `slots`, `cast`, `area`),
  so the batch ships as **module 0.62.0** with its app, under CHANGELOG's `## v0.62.0-rc`, and the
  app's README.md release table gains a v0.62.0 row (README.md, "What ships").
- **Why 0.62.0.** Batch 16's 0.60.0 and batch 17's 0.61.0, which changes no module file, are built
  and not yet tagged (`CHANGELOG.md:22`, `:308`; `ROADMAP.md:580`, `:625-630`). Batch 19 ships with
  the app alone (`docs/plans/batch-19/README.md:44-46`); if it gets a module pair after all,
  every 0.62.0 here becomes 0.63.0 (README.md, "Open points"), changed everywhere at once by the
  documents pass (Risks); `e2e/skew.conf`, which lists older modules, is untouched by it. Changed on
  2026-12-17 to match the build: batch 19 shipped with no module release, so 0.62.0 stands; its cite
  is now `docs/plans/batch-19/README.md:48-50`. And of the two, only 0.61.0 is untagged: `v0.60.0`
  was tagged at 60b3af0 and released on 2026-12-10, before this plan.
- **`PROTOCOL_VERSION` stays 2** (`scripts/constants.mjs:16`): it "changes only for what a listener
  must adapt to" (module CLAUDE.md §9), and every change here is an addition an older listener
  ignores or is never sent. Item 176 changes what dnd5e 6's card in Foundry holds, which no listener
  reads (`scripts/chat-data.mjs:789-792` reads the flags first).
- **`module.json` is never edited by hand** (module CLAUDE.md §9): the release workflow stamps
  `version`, `manifest` and `download` from the tag (`.github/workflows/release.yml:17-30`; the
  module's README.md:1428-1444).
- **The rule every addition keeps:** "An older app is never sent, or fetched from for, what it
  doesn't know" (module CLAUDE.md §9). Each field below waits on the app's features answer, noted by
  `noteListenerFeatures` (`scripts/commands.mjs:405-430`), or the app waits on a hello key; but
  `consumesSlot: false` on a held part goes to every app, as every app already reads it and none is
  harmed by it (README.md, "Protocol and older versions").

**The owner's answers this release rests on,** word for word from README.md's table: Q2 "Later
parts free (Recommended)" (a held part's `consumesSlot: false` and `heldAt`); Q4 "Yes, full ones
marked (Recommended)" and Q5 "Costs shown, short greyed (Recommended)" (`slotBack`'s `levels` and
`costs`); Q8 "Not now (Recommended)" (a companion's listing stays refused, item 177); Q11 "Yes, in
item 175's lane (Recommended)" (item 176 ships here); Q12 "Gamemaster finishes (Recommended)" (the
words a marked summoning reads with module 0.58.0 or 0.59.0 too); and Q13's standing rule: "we
don't want to keep track of every variant; we want to be as agnostic as possible so that people can
use homebrew or third-party spells and not run into issues" (format 2 marks by structure, and no
gate below names a kind, spell or feature).

## The version and the tags

| Version | Module work                        | Tag today | CHANGELOG heading (app)           | ROADMAP section (app)                             |
| ------- | ---------------------------------- | --------- | --------------------------------- | ------------------------------------------------- |
| 0.60.0  | batch 16, merged at 60b3af0        | none      | `## v0.60.0-rc` (`:308`)          | `## v0.60 (release candidate)` (`:580`)           |
| 0.61.0  | none (batch 17 is the app's)       | none      | `## v0.61.0-rc` (`:22`)           | `## v0.61 (release candidate)` (`:625`)           |
| 0.62.0  | batch 20: seats, slots, cast, area | none      | `## v0.62.0-rc`, new, above `:22` | `## v0.62 (release candidate)`, new, after `:668` |

Changed on 2026-12-17 to match the build: neither heading is new. Batch 19's documents pass opened
`## v0.62.0-rc` and `## v0.62 (release candidate)`, and batch 20 extends them, its entries beside
batch 19's in each section of the CHANGELOG and its checks after batch 19's six in the ROADMAP. Nor
is 0.60.0's tag none: `v0.60.0` names 60b3af0, released on 2026-12-10 at about 6:10 PM, before this
plan, so the tags left are `v0.61.0`, if wanted, then `v0.62.0`, and the order below starts at
`v0.61.0`.

- **Order, on the owner's word, once both pull requests are merged** (README.md, "How the batch is
  built and checked"): `v0.60.0` and `v0.61.0` first, if not yet pushed, then `v0.62.0`. `v0.60.0`
  names 60b3af0; `v0.61.0`, which changes no module file, names it too unless the owner names
  another commit before batch 20's merge; `v0.62.0` names batch 20's module merge.
- **One at a time:** each tag pushed alone (`git tag v0.60.0 60b3af0 && git push origin v0.60.0`,
  the module's README.md:1433-1435), its workflow seen to finish before the next. The manifest
  every Foundry reads is `releases/latest/download/module.json` (`release.yml:26`), and the workflow
  creates each release with no `--latest` (`release.yml:68-70`), so the last one created must be
  the release of 0.62.0 (Risks).
- **Once tagged,** the release commit dates the three headings and sections as v0.59.0's was
  (app `b3b1d5b`, "docs: v0.59.0 released"): `## v0.62.0 — <date>`, `## v0.61.0 — <date>`,
  `## v0.60.0 — <date>`; ROADMAP.md's "Released:" line (`:12-13`) names v0.62.0 first, with v0.61.0
  and v0.60.0 after it; each of the three sections reads "(released, to check at the table)", its
  "Built, not yet tagged" sentence "Released on <date>"; and every pointer to a `-rc` heading
  follows it.

## The hello's rolls keys, in order

`rollFeatures` (`scripts/commands.mjs:271-318`) gains three keys after `transforms` in both returns,
off (`:273-279`, `transforms: true` at `:278`) and on (`:280-318`, at `:317`), each `true` whatever
the rolls, as `summons` and `transforms` are:

| Order | Key           | Item | Says                                                                                                                       | Lands with               |
| ----- | ------------- | ---- | -------------------------------------------------------------------------------------------------------------------------- | ------------------------ |
| 1     | `gmCreatures` | 135  | the module lists a summoning's or transformation's creatures for the Gamemaster's seat and takes the creature chosen there | `seats`' module commit 2 |
| 2     | `asIsTargets` | 174  | a use finished in Foundry takes the player's targets                                                                       | `cast`'s module commit 2 |
| 3     | `areaCheck`   | 175  | an area use's card gets Place area for the Gamemaster                                                                      | `area`'s module commit 2 |

- **The JSDoc** (`:208-262`) gains, after "And since 0.59.0, last, `transforms`…", one sentence per
  key in that order, each worded in its area's plan ("And since 0.62.0, last, `gmCreatures`, always
  true: …"), each landing moving "last" to its own; the return type (`:264-269`) gains
  `gmCreatures: boolean`, `asIsTargets: boolean` and `areaCheck: boolean`.
- **The order holds whatever order the lanes land in** (README.md, "Open points"): a lane that lands
  out of turn writes its key in this order and the key-order lines with it, and its paired app
  commit the app's three e2e checks of the order (README.md, "Lanes and order of work").
- **The ten key-order harness lines** gain each key as it lands, in the line's own shape:
  `test/fvtt/rolls.mjs:209`, `:310`, `:311`, `:1282`; `companion-saves.mjs:324`;
  `later-dice.mjs:760`; `summons.mjs:518`; `targets.mjs:975`; `transforms.mjs:397`;
  `typed.mjs:888`. `alone.mjs:589` doesn't change.
- **PROTOCOL.md** (`:1437`, the hello's `features` row): the shape's list gains `gmCreatures`,
  `asIsTargets` and `areaCheck` after `transforms`, and the row's last sentence on `transforms` is
  followed by "Since module 0.62.0, after it, `gmCreatures`, `asIsTargets` and `areaCheck`, each
  `true` whatever the rolls", each with what it says and a link to where it's described.
- **The app** (`src/utils/hello-features.ts:25-42`): `HELLO_ROLL_FLAGS` gains `'gmCreatures'`,
  `'asIsTargets'` and `'areaCheck'` after `'moreTargets'`, in that order, and its JSDoc (`:11-24`)
  one clause each ("and from module 0.62.0, …"). The hello schema gains one line each after
  `moreTargets` (`src/schemas/sending-stone.ts:1814`), `z.boolean().optional().catch(false)` with a
  "From module 0.62.0" comment. `ROLL_FEATURES` (`src/constants/sending-stone.ts:207-221`) gains
  `'asIsTargets'` (cast) and `'areaCheck'` (area) after `'moreTargets'`, but not `gmCreatures`,
  which `seats` keeps out. No migration: `rollFeatures` is a list of names, replaced whole on every
  hello, keeping every flag the hello says `true` (`src/utils/hello-features.ts:97-99`), so every
  campaign's stored list gains all three keys on its next hello, rolls on or off (both returns of
  `rollFeatures` say them). `src/utils/hello-features.test.ts:23-31` keeps the stored order against
  the flags, and the four e2e checks of the stored list (`e2e/uses-e2e.mjs:507-508`,
  `e2e/midi-e2e.mjs:331`, `e2e/prompts-e2e.mjs:181`, `:356`) move with each key's landing
  (`e2e.md`).

## The app's features answer

`FEATURES` (`src/constants/features.ts:96-124`), as the app answers a hello and a heartbeat:

| Key            | Today | 0.62.0 | Constant (app)                                         | Item | The module's reader                                                                               |
| -------------- | ----- | ------ | ------------------------------------------------------ | ---- | ------------------------------------------------------------------------------------------------- |
| `inFoundry`    | 1     | 2      | `IN_FOUNDRY`, `src/constants/sending-stone.ts:436-441` | 174  | `scripts/in-foundry.mjs`: a Map of the format, `inFoundryFormat`, `ANY_KIND = 2` (`cast`)         |
| `featureSlots` | 1     | 2      | `FEATURE_SLOTS`, `:443-449`                            | 144  | `scripts/feature-slots.mjs`: a Map of the format, `featureSlotFormat`, `SLOT_BACK = 2` (`slots`)  |
| `transforms`   | 1     | 2      | `TRANSFORMS`, `:451-458`                               | 150  | `scripts/sheet-transform.mjs`: a Map of the format, `transformFormat`, `SET_FORMAT = 2` (`seats`) |
| `heldAt`       | none  | 1      | `HELD_AT`, new, last in `FEATURES`                     | Q2   | `scripts/held-at.mjs`, new: a Set, `noteHeldAtFormat`, `heldAtReader` (`cast`)                    |

- **Each constant's JSDoc** gains its format 2 ("from module 0.62.0, …"), `FEATURES`' JSDoc
  (`src/constants/features.ts:78-94`) the new key; each area plan words its own.
- **The pins move on purpose:** `src/app/api/events/route.test.ts:109`, `:112`, `:115` (each with a
  "Changed on purpose (item N): from module 0.62.0, …" comment, as today's say) and a new
  `heldAt: 1` pin, with the golden routes snapshot; each in the app commit that changes its
  constant (`seats` 1, `slots` 1, `cast` 1 and 2).
- **The module's readers of the three changed keys become per-campaign Maps** of the format
  answered, as `sheet-summon.mjs`'s are (`scripts/sheet-summon.mjs:30-78`); each keeps its yes or no
  reader, `format >= 1`, and a heartbeat's answer that changes the number has the campaign's sheets
  and its companions' sent again. `noteListenerFeatures` calls `noteHeldAtReader` after
  `noteInFoundryReader` (`scripts/commands.mjs:423`), before `noteFeatureSlotReader` (`:424`).
- **Today's readers already read 2 as a reader** (`scripts/in-foundry.mjs:25-31`,
  `scripts/feature-slots.mjs:26-32`, `scripts/sheet-transform.mjs:56-62`: an integer of 1 or more),
  so a 0.58.0 to 0.61.x module reads the app's 2 as its 1, and none refuses it.

## PROTOCOL.md's additions, in one list

Each is written "Since module 0.62.0" where the thing is described, and as an entry under
"Additions within protocol 2" (`PROTOCOL.md:1944`), after 0.60.0's (`:2969-2979`) and before
"## Changes from protocol 1" (`:2981`); there are no 0.61.0 entries. Module CLAUDE.md §9 has a
change to what is sent or accepted go into PROTOCOL.md with it, so each lands in the code commit
named; the documents pass then reads PROTOCOL.md whole against the scripts.

| #   | The addition                                                                                                        | Item | Where it's described (PROTOCOL.md)                                                                                        | In the commit    |
| --- | ------------------------------------------------------------------------------------------------------------------- | ---- | ------------------------------------------------------------------------------------------------------------------------- | ---------------- |
| 1   | `transforms` 2 in the answer's features                                                                             | 150  | `:24`                                                                                                                     | `seats` module 1 |
| 2   | `set: true` in a transformation's `transform`, into set creatures                                                   | 150  | the transformation's table, `:680-697`                                                                                    | `seats` module 1 |
| 3   | `form`, the one creature a transformation used as it is becomes                                                     | 150  | the activity's table (`:523`); "Uses finished in Foundry" (`:3857-3876`)                                                  | `seats` module 1 |
| 4   | `gmCreatures` in the hello's rolls                                                                                  | 135  | `:1437`                                                                                                                   | `seats` module 2 |
| 5   | A listing from the Gamemaster's seat answered, its creature taken; `"by"` gone, a companion's still `"of"`          | 135  | "Choosing the creature" (`:3797-3830`, refusals `:3822-3827`); the kind's row (`:3012`)                                   | `seats` module 2 |
| 6   | `featureSlots` 2 in the answer's features                                                                           | 144  | `:24`                                                                                                                     | `slots` module 1 |
| 7   | `slotBack`, `{ levels, costs? }`, never with `spellSlot`                                                            | 144  | a row after `spellSlot` (`:524`)                                                                                          | `slots` module 1 |
| 8   | A use's `slot` on a way with `slotBack`: given back at that level, costs scaled; `"slot"`, `"consume"`              | 144  | the use's table (`:3531`)                                                                                                 | `slots` module 2 |
| 9   | `inFoundry` 2 in the answer's features                                                                              | 174  | `:24`                                                                                                                     | `cast` module 1  |
| 10  | Any spell's activity the app doesn't use itself marked, by structure; a marked `enchant` with no `enchant` block    | 174  | `type` (`:522`), `inFoundry` (`:523`); "Uses finished in Foundry" (`:3857-3895`), its `"activity"` refusal (`:3890-3892`) | `cast` module 1  |
| 11  | A marked use's `targets` and `self` taken; `asIsTargets` in the hello                                               | 174  | the use's table (`:3530`, `:3532`); "Uses finished in Foundry"'s `"target"` refusal (`:3893`); `:1437`                    | `cast` module 2  |
| 12  | `consumesSlot: false` on a held spell's parts after its first, to every listener                                    | Q2   | the roll-fields row (`:526`), `:537`, Cast (`:549`), forwards (`:611`, `:620`)                                            | `cast` module 3  |
| 13  | `heldAt` in the answer's features and on a held part, beside `consumesSlot`; kept in a slim sheet                   | Q2   | `:24`; `:537`; the slim sheet's keys (`:763-767`)                                                                         | `cast` module 3  |
| 14  | A held part's `slot` ignored: used at the held level, spending none, beginning or ending no concentration           | Q2   | the use's table (`:3531`)                                                                                                 | `cast` module 3  |
| 15  | `areaCheck` in the hello's rolls; Place area on the card in Foundry, nothing sent                                   | 175  | `:1437`                                                                                                                   | `area` module 2  |
| 16  | Under dnd5e 6 without Midi-QOL, the card's own `system.targets` names the picks, `token: null` for a pick with none | 176  | "dnd5e's cards" (`:3544-3547`)                                                                                            | `area` module 1  |

### The entries under "Additions within protocol 2"

Nine entries, in this order, in the voice of 0.59.0's (`PROTOCOL.md:2946-2968`), each worded as
landed; links as the section's are:

- Module 0.62.0 says, only in the sheets built for a listener that answers `"transforms": 2`, which
  [transformations](#transformations) are into set creatures, `set: true` in their `transform`, and
  which one creature a transformation used as it is ([Uses finished in
  Foundry](#uses-finished-in-foundry)) becomes, `form`, where every profile names the same one; sent
  again when a heartbeat's answer changes the number. A listener that answers 1 is sent neither,
  byte for byte as before; a module before 0.62.0 sends neither, and reads 2 as 1.
- Module 0.62.0 lists a summoning's or a transformation's creatures for the Gamemaster ([Choosing
  the creature](#choosing-the-creature)): a `"summonCreatures"` with `by` `"gm"` is answered as a
  player's, its result with `messages`, and a `use`'s creature chosen there is taken. A companion's
  is still refused `"of"`. The hello's `features.rolls` gains `gmCreatures`, `true`, after
  `transforms`. A listener that lists nothing from the Gamemaster needs no change; a module
  before 0.62.0 has no `gmCreatures` and refuses such a listing `"by"`.
- Module 0.62.0 names the levels an activity of anything but a spell gives a spell slot back at,
  `slotBack`, `{ levels, costs? }`, never with `spellSlot`, only in the sheets built for a listener
  that answers `"featureSlots": 2`, sent again when a heartbeat's answer changes the number. A
  listener that answers 1 is sent `spellSlot` as before and no `slotBack`; a module before 0.62.0
  sends none.
- Module 0.62.0 takes a `use`'s `slot` for an activity with `slotBack`, from a listener that answers
  `"featureSlots": 2`: one of its `levels`, the slot given back at it and its other costs scaled.
  Refused `"slot"` for any other level, and `"consume"` where what it spends is short. From any
  other listener, and from a module before 0.62.0, it's ignored and the slot given back at its own
  level.
- Module 0.62.0 marks, to a listener that answers `"inFoundry": 2`, any spell's activity that
  listener can't use itself, of any `type`, another module's among them, by its structure (shown,
  usable, not an attack, a Cast or a forward, not Midi-QOL's own transformation by Challenge
  Rating), with no list of kinds; a marked `enchant` has no `enchant` block. Such a use is posted as
  dnd5e posts it with nothing chosen, its first profile or enchantment, with Place Measured Template
  kept; a forward to one is marked as its target is. A listener that answers 1 is marked only
  what 0.58.0 marks; a module before 0.62.0 reads 2 as 1.
- Module 0.62.0 takes a marked use's `targets` and `self` ([Spells and
  features](#spells-and-features)), written on its card, where a module before it refused them
  `"target"`. The hello's `features.rolls` gains `asIsTargets`, `true`, after `gmCreatures`. A
  listener that sends none needs no change; a module before 0.62.0 has no `asIsTargets` and refuses
  them.
- Module 0.62.0 sends `consumesSlot: false` on each part of a spell its character concentrates on
  after the part it was cast with, to every listener, and the level it was cast at, `heldAt`, beside
  it, only to a listener that answers `"heldAt": 1`, sent again when a heartbeat's answer turns it
  on or off; a slim sheet keeps `heldAt`. Such a part's use is made at the level held, its `slot`
  ignored, spending none, beginning no concentration and ending none, from any listener. A listener
  needs no change: it reads `consumesSlot` as before. A module before 0.62.0 sends `consumesSlot` as
  the part has it and no `heldAt`.
- Module 0.62.0 draws Place area on the card of a use from the app whose activity has an area, for
  the Gamemaster in Foundry, and the card's line of which of the player's targets the area catches.
  Nothing is sent or accepted: the line is a flag on the card. The hello's `features.rolls` ends
  with `areaCheck`, `true`, after `asIsTargets`, for a listener to say so. A module before 0.62.0
  has no `areaCheck` and draws none.
- Module 0.62.0, under dnd5e 6 without Midi-QOL, names the player's targets in a use's, an attack's
  and a damage roll's card's own `system.targets` too, a target with no token as `token: null`,
  where dnd5e 6 put the Gamemaster's targets of the moment there ([dnd5e's
  cards](#spells-and-features)). Nothing sent or accepted changes: `flags.dnd5e.targets` is as
  before.

## Older apps and older modules, at each addition

"An older app" is a listener that doesn't answer the format or key (an app before v0.62.0, or one
that answers 1); "an older module" is one before 0.62.0, by version where it matters. The e2e checks
module 0.59.0 (`uses SKEW=059`) and 0.58.0 (`summons SKEW=058`); 0.42.0, 0.53.0 and 0.57.0 keep
their runs (`e2e.md`).

| Addition                                      | With an older app (module 0.62.0)                                                                                               | With an older module (app v0.62.0)                                                                                                                                                         |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `set`, `form`, `transforms` 2 (150)           | Sent neither, byte for byte as today; an answer that turns 2 on or off resends the sheets.                                      | 0.59.0 to 0.61.x read 2 as 1 and send neither; 0.58.0 doesn't know the key. The tray reads as today.                                                                                       |
| `gmCreatures`, the Gamemaster's listing (135) | Its gate refuses the kind and its seat doesn't list; nothing is fetched from it.                                                | No listing at the Gamemaster's seat: "You choose in Foundry from the card.", and under Midi-QOL a transformation by Challenge Rating used in Foundry there, as batch 15 left it.           |
| `slotBack`, `featureSlots` 2 (144)            | Sent `spellSlot` as today, never `slotBack`; a `slot` on such a way is ignored and its own level given back.                    | 0.59.0 to 0.61.x read 2 as 1 and send `spellSlot`, never `slotBack`: Font of Magic's row says nothing, as today. Item 139's switch is the app's and works with any module that takes uses. |
| `inFoundry` 2, any kind marked (174)          | Marked only what 0.58.0 marks; any other spell keeps "Used in Foundry", nothing sent.                                           | 0.58.0 to 0.61.x read 2 as 1; other spells keep "Used in Foundry". With 0.58.0 or 0.59.0 a marked summoning reads Q12's words, true of it too (`uses SKEW=059`).                           |
| `asIsTargets`, a marked use's picks (174)     | Sends no picks on a marked use, as today; the module would take them.                                                           | Picks aren't sent on a marked use: `checkAsIs` refuses them, as today.                                                                                                                     |
| `consumesSlot: false` on a held part (Q2)     | Sent it, no gate: it shows the pools, as for Spirit Guardians' save, and the module makes the part free whatever the app sends. | The part has `consumesSlot` as today and spends a slot; with the switch on, its Cast greys with none left.                                                                                 |
| `heldAt` (Q2)                                 | Not sent.                                                                                                                       | Not sent: no "As cast at the 3rd level · no slot spent" line.                                                                                                                              |
| `areaCheck`, Place area (175)                 | Ignores the key and shows no line; the module draws Place area for its uses all the same, on the Gamemaster's client.           | The schema reads `false`: no picker line, no Help paragraph; and no Place area in Foundry.                                                                                                 |
| dnd5e 6's `system.targets` (176)              | No app reads it: under dnd5e 6 without Midi-QOL the card names the picks, whatever the app.                                     | Under dnd5e 6 without Midi-QOL the card names the Gamemaster's targets of the moment, as today.                                                                                            |

## The counts

| Count                           | Today                                         | After batch 20                                                  | Written in                                                      | In the commit                       |
| ------------------------------- | --------------------------------------------- | --------------------------------------------------------------- | --------------------------------------------------------------- | ----------------------------------- |
| The module's harnesses and runs | "58 harnesses, 144 runs" (`test/README.md:4`) | **"59 harnesses, 148 runs"**                                    | `test/README.md:4`; the module's CLAUDE.md §8 (its line 150)    | `area` module 2, with the four runs |
| `test/harness-all.sh`           | 168 lines, `exit $fail` at `:168`             | four `area-check` runs after `transforms`' (`:167`)             | `test/harness-all.sh`                                           | `area` module 2                     |
| The module's scripts            | 92 today, in seven layers                     | 94: `held-at.mjs` (layer 1), `area-check.mjs` (layer 6)         | `LAYERS`, `test/import-layers.mjs`; the CHANGELOG's Maintenance | `cast` module 3; `area` module 2    |
| The app's e2e                   | "64 suites, 151 runs" (`e2e/README.md:5`)     | **"64 suites, 152 runs"**                                       | `e2e/README.md:5`                                               | `e2e` 1, with `uses SKEW=059`       |
| `e2e/skew.conf`                 | its last line, `058 v0.58.0 e14ac92…` (`:31`) | `059 v0.59.0 6ff963e7f7341f93994a8206eac0fcda4ef5a2d7` after it | `e2e/skew.conf`                                                 | `e2e` 1                             |

- **The four runs,** under the comment `area.md` words ("Module 0.62.0: Place area on an area use's
  card from the app, its check and its line, and none where it mustn't be (dnd5e 5.3.3 and 6.0.5
  stand-ins, with and without Midi-QOL's)"): "X=1 SLIM_CHECK=1", "MIDI=1 SLIM_CHECK=1", "X=1
  DND5E6=1 SLIM_CHECK=1", "MIDI=1 DND5E6=1".
- **The counts change in the commit that adds the runs:** module CLAUDE.md §8 has "58 harnesses,
  144 runs" change "with `harness-all.sh`". So `area`'s module commit 2, which adds the runs,
  writes `test/README.md:4` and CLAUDE.md §8's line (README.md, "The module harness"); the
  documents pass checks they read 59 and 148, and writes them only where a landing left them.

## The module's documents

### PROTOCOL.md

The sixteen places and nine entries above, each with its code (module CLAUDE.md §9). The documents
pass reads the file whole against the scripts as landed, as batch 15's did, and fixes what a
landing missed. The slim sheet's key list (`:763-767`), which gains `heldAt` after `consumesSlot`
with `scripts/sheet-slim.mjs`' `ACTION_KEYS`, is `cast`'s module commit 3's.

### README.md's Layout (`README.md:1445-1548`)

Two new rows, each where its neighbours are:

| Path                     | Purpose (as the row reads)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | Goes                                  |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------- |
| `scripts/held-at.mjs`    | Which campaigns' apps read the level a held spell's later parts are used at, from 0.62.0: while a character concentrates on a spell, each part after the one it was cast with is sent `heldAt`, the level held, beside the `consumesSlot: false` every app is sent. It imports nothing: the sheets name the level for those apps                                                                                                                                                                                                                                                                     | after `feature-slots.mjs`'s (`:1480`) |
| `scripts/area-check.mjs` | From 0.62.0, Place area on the card of a use from the app whose activity has an area, on a Gamemaster's client: in place of dnd5e's Place Template, beside Midi-QOL's where its Auto Target is off, with a line saying which does what, and once the use has settled where it's on; the card's line of which of the player's targets the area catches, any part of a token's space counting, with Select those inside and Place again; and the line written again as the area moves, by the client that posts. A script of its own as it draws on any use's card after the use, apart from making it | after `command-uses.mjs`'s (`:1505`)  |

Rows that widen, each a clause added "from 0.62.0" in the row's own order:

- **`scripts/in-foundry.mjs`** (`:1479`): "and from 0.62.0, for an app that reads 2, any spell's
  activity the app doesn't use itself, by its structure, whatever its kind".
- **`scripts/feature-slots.mjs`** (`:1480`): "from 0.62.0 in which format: for an app that reads 2,
  the levels a way gives a slot back at and their costs, such as Font of Magic's".
- **`scripts/sheet-transform.mjs`** (`:1473`): "and from 0.62.0 in which format: for an app that
  reads 2, whether a transformation is into set creatures, and the one creature one used as it is
  becomes".
- **`scripts/sheet-rolls.mjs`** (`:1474`): "from 0.62.0, a transformation's `set` and `form`, a
  way's `slotBack`, any spell's activity marked by its structure, and a held spell's later parts
  free, at the level held".
- **`scripts/command-uses.mjs`** (`:1505`): "from 0.62.0 a marked use of any kind at the player's
  targets, a slot given back at the level chosen, a held spell's later part at the level held,
  spending none, and under dnd5e 6 the picks in a card's own targets; and, for `area-check.mjs`, the
  card's activity, Midi-QOL's queue and the stored use".
- **`scripts/command-summon.mjs`** (`:1510`): "listed for its player or, from 0.62.0, the
  Gamemaster".
- **`scripts/commands.mjs`** (`:1498`) and **`scripts/module.mjs`** (`:1449`): unchanged; neither
  row lists hello keys or the hooks it registers one by one.

And the sentences the batch makes untrue or incomplete, each with "Since 0.62.0":

- **"Areas are picked, not placed."** (`README.md:363-369`): the card's Place area, the line, Select
  those inside, Place again, and that the damage still lands on the picks (Q9); under Midi-QOL with
  its Auto Target off, the card's line telling Place area from Midi's Place Measured Template (Q10).
- **"Without Midi-QOL"** (`:338-341`): under dnd5e 6 the card's own targets name the picks (176).
- **"Spell slots."** (`:370`): a held spell's later parts free (Q2); and, under the same heading or
  the feature-slot sentence `slots.md` names, a slot given back at the level chosen (144).
- **"Summoning."** (`:458-477`): the Gamemaster chooses the creature at their seat too (135).
- **"Finished in Foundry."** (`:478-491`): any spell's activity the app can't use, of any kind,
  posted with nothing chosen, at the player's targets (174).
- **"Transformations."** (`:493` on): a set creature named in the app, and the Gamemaster's choice
  (150, 135).

### CLAUDE.md

- **§2, layer 1 (Ground, lines 18-23):** "and which read the spell slot a feature spends" becomes
  "and which read the spell slot a feature spends or gives back, and the level a held spell's later
  parts are used at" (`feature-slots.mjs`, `held-at.mjs`).
- **§2, layer 6 (Commands, lines 38-45):** "the player's choice of creature" becomes "the player's
  or the Gamemaster's choice of creature", and the list gains, after "a Shift-click on its card's
  Transform, which opens dnd5e's browser for another;": "Place area on an area use's card, and who
  it catches;" (`area-check.mjs`).
- **§8 (line 150):** "58 harnesses, 144 runs" becomes "59 harnesses, 148 runs" (above).
- Nothing else: §3 to §7 and §9 hold as written; no seam is added (`registerAreaCheckHooks` is a
  `register…Hooks` that `module.mjs`'s `init` calls, §5).

### test/README.md and harness-all.sh

- **`test/README.md:4`:** the count (above).
- **The stand-ins' rows** gain a "Since module 0.62.0" sentence where they change: `activity5e.mjs`
  (`:79`: `port.placeTemplate`, dnd5e 6's attack and damage targets, `beginConcentrating`'s
  scaling), `midi-fake.mjs` (`:86`: the switch beside `retargetsTemplate`), and `effects-core.mjs`
  (`:82`) where `area.md`'s `regionOn` changes it. The app's e2e imports them.
- **The comments above existing runs** gain a "Since module 0.62.0" sentence with the cases their
  area adds: `summons` (`:140-145`, the Gamemaster's listing), `targets` (`:147-149`, dnd5e 6's
  card), `in-foundry` (`:151-155`, any kind and a held part), `feature-slots` (`:157-160`, whose "a
  slot given back never named" holds at format 1 alone) and `transforms` (`:162-166`, `set`, `form`
  and the Gamemaster's listing). Each lands with its cases, the comment being the run's.

Changed on 2026-12-17 to match the build: the module's documents went in as above but for these.
`held-at.mjs`' row and README.md's sentence for Q2 say that each of a leveled spell's activities
after its first, not one an item casts, is used at the level held, as `sheet-rolls.mjs`'
`heldLevelOf` has it, not each part after the one it was cast with; that sentence went under
README.md's "Items with several activities", where the claim it changes stands, not "Spell slots";
`command-uses.mjs`' clause for a slot given back went in with `docs(slots)`, as item 144's, not
`docs(cast)`; `effects-core.mjs`' row stands as it was, the stand-in being unchanged;
`area-check.mjs`' row stands as `area`'s module landing wrote it, not in the words above; and
PROTOCOL.md has ten entries, not nine, the tenth item 181's, and marks the sixteen additions and
item 181 "Since module 0.62.0" in 38 places.

## The app's documents

### CHANGELOG.md: `## v0.62.0-rc`, above `## v0.61.0-rc` (`:22`)

The lines, as the documents pass writes them out in the voice of v0.59.0's (`CHANGELOG.md:589-958`):
each entry a bold lead, what changes at the table in README.md's words, "Needs Sending Stone 0.62.0
in Foundry; with an older one, …", and where it lives with its item (`CHANGELOG.md:17-20`). Changed
on 2026-12-17 to match the build: batch 19's documents pass had opened `## v0.62.0-rc` already, as
it had ROADMAP.md's `## v0.62 (release candidate)`, so neither is new, as the line under the table
above says: batch 20's entries went into it beside batch 19's, section by section.

**Features**

- **Any spell the app can't use itself, cast from here.** (app and module, item 174) Its row reads
  "Gamemaster finishes" ("You finish" at the Gamemaster's seat), its picker "Your Gamemaster
  finishes it in Foundry from the card.", and its card is posted in Foundry as dnd5e posts it with
  nothing chosen, at the player's targets, whoever built the spell, another module's kind of
  activity included; "No creature in Foundry" and the summoning's lines give way to these words.
  Help says so. With an older module, such a spell keeps "Used in Foundry", and a summoning
  whose creature isn't in Foundry reads the new words with module 0.58.0 or 0.59.0.
- **A concentration spell's later parts, free.** (app and module, items 139 and 174) While a
  character concentrates on a spell, each part after the one it was cast with is used at the level
  held, spending no slot: "As cast at the 2nd level · no slot spent". With an older module a later
  part spends a slot, as before.
- **Place area, and who it catches.** (app and module, item 175) A use from the app with an area
  gets "Place area" on its card in Foundry for the Gamemaster, in place of dnd5e's Place Template,
  beside Midi-QOL's where its Auto Target is off; placed, the card says "Area placed at 8:12 PM. In
  it: Goblin, Orc. Outside it: Wolf. Elsewhere: Bandit.", with "Select those inside" and "Place
  again". The damage still lands on the player's targets as it's rolled. The picker says "Your
  Gamemaster can check in Foundry who the area catches.", and Help says so. With an older module,
  none of it.
- **A slot given back at the level chosen.** (app and module, item 144) Font of Magic's row reads
  "Regains a spell slot"; its picker's "Slot to regain" lists each level with its cost, "3rd · costs
  5", a full one marked, "1st · full · costs 2", and one it can't afford greyed. With an older
  module, the slot comes back at its own level, as before.
- **Turn off Cast with no slots left.** (app, item 139) A switch for each player on each device:
  Cast greys on a spell or feature with no spell slot left for it, at its level or above; one with
  only a higher slot left asks first, "Cast with a 3rd-level spell slot?". Damage still goes to
  Foundry. With any module that takes uses.
- **The Gamemaster chooses the creature.** (app and module, item 135) On the Gamemaster's page of a
  character, a summoning's or transformation's Creature line lists the creatures that fit, as the
  player's does: "Or leave it to Foundry." until one is chosen, its × "Clear", and "Nothing fits:
  choose in Foundry." where none fits. A transformation by Challenge Rating that Midi-QOL makes as
  it's cast, used in Foundry at that seat until now (batch 15's transform-Q1), is listed there too.
  A companion's stays chosen in Foundry (item 177). With an older module, "You choose in Foundry
  from the card.", as before.

**Fixes**

- **Under dnd5e 6, a card from the app names the player's targets.** (module, item 176) Without
  Midi-QOL, a use's, an attack's and a damage roll's card in Foundry listed the Gamemaster's targets
  of the moment; it now lists the player's, a target with no token by its actor. Needs Sending
  Stone 0.62.0 in Foundry; under dnd5e 5 and with Midi-QOL nothing changes.

**Enhancements**

- **The tray names a set creature.** (app and module, item 150) A transformation into one set
  creature says it in the tray: "your Gamemaster transforms Gorrak into a Riding Horse from the
  card", and one used as it is "… into a Wolf from its card in Foundry". With an older module the
  tray reads as before.

**Maintenance**

- **End-to-end checks.** (app, items 135, 139, 144, 174 and 175) `e2e.md`'s parts and flips; the
  new run `uses SKEW=059` against module 0.59.0, `e2e/skew.conf` gaining it; the stand-in's default
  version 0.62.0; `e2e/README.md` counting 64 suites and 152 runs, where it counted 151.
- **The module's harness.** (module, items 135, 144, 150, 174, 175 and 176) `area-check.mjs`, a new
  harness, in four runs; the cases each area adds in `transforms`, `summons`, `feature-slots`,
  `in-foundry` and `targets`; the hello's key order ending with `areaCheck`; `test/README.md` and
  `CLAUDE.md` counting 59 harnesses and 148 runs, where they counted 58 and 144; and the import
  guard placing `held-at.mjs` in the Ground layer and `area-check.mjs` in the Commands layer: the
  module's 94 scripts, 92 in v0.61.0, still stand in seven layers with no loop among their imports.
- **Docs for v0.62.** (app and module, items 135, 139, 144, 150, 174, 175 and 176) README.md's
  v0.62.0 row, and its Tested line gaining module 0.59.0; Help's paragraphs; the module's
  `PROTOCOL.md` with nine "Module 0.62.0" entries; its `README.md`'s rows for `held-at.mjs` and
  `area-check.mjs` and the sentences above; its `CLAUDE.md`'s layers and count; its
  `test/README.md`'s stand-in rows. Changed on 2026-12-17 to match the build: ten, item 181 adding
  one.
- **ROADMAP kept current.** (app) A v0.62 section, the release candidate, with its checks to make at
  the table before module v0.62.0 is tagged; items 135, 139, 144, 150, 174, 175 and 176 done; item
  177, written with the batch's plan, and the dnd5e 6 roll-type item added; batch 20 done. Changed
  on 2026-12-17 to match the build: the v0.62 section was batch 19's, extended to fifteen checks;
  the roll-type item is 183, and items 181, done, 182 and 184 were found building the batch.

The module has no CHANGELOG of its own: CHANGELOG.md is both projects' (`CHANGELOG.md:3-6`), the
module's part of it the entries that say "module", and its own record of what it sends is
PROTOCOL.md's "Additions within protocol 2".

### README.md: the v0.62.0 row and the Tested line

A row above v0.61.0's (`README.md:49`), in the table at `:47`:

| Release | What the app uses this module for                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | With an older module                                                                                                                                                                                                                                                   |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| v0.62.0 | Any spell the app can't use itself cast from the app, of any kind, its card posted for the Gamemaster to finish at the player's targets; a concentration spell's later parts at the level held, spending no slot; Place area on an area use's card in Foundry, saying which of the player's targets it catches; a slot given back at the level chosen, such as Font of Magic's, each level's cost shown; the creature of a summoning or transformation by Challenge Rating chosen at the Gamemaster's seat; a transformation's set creature named; and under dnd5e 6 a card naming the player's targets | Such a spell keeps "Used in Foundry"; a later part spends a slot; there's no Place area; the slot comes back at its own level; the Gamemaster chooses the creature in Foundry; the tray names no set creature; and under dnd5e 6 a card names the Gamemaster's targets |

The Tested line (`README.md:20-23`) gains 0.59.0: "… 0.53.0, 0.57.0, 0.58.0 and 0.59.0, each from
just before a feature", as `e2e/skew.conf` lists it once `e2e`'s first commit lands.

### ROADMAP.md

README.md's "The done record" says what the documents pass writes; for the release, a new
`## v0.62 (release candidate)` after v0.61's (`ROADMAP.md:625-668`), before "## Before v1.0"
(`:670`), in v0.61's shape: "Built, not yet tagged: what it holds is in CHANGELOG.md's v0.62.0-rc
entry.", then "**To check at the table before module v0.62.0 is tagged** (built and tested against
stand-ins only), with dnd5e 5.3.3 and 6.0.5 and Midi-QOL's stand-in", and README.md's eight checks,
as drafted ("To check at the table (draft)"). Changed on 2026-12-17 to match the build: batch 19 had
opened that section, so batch 20's checks went in after its six as 7 to 15, item 181's last; its "To
check" line reads "with dnd5e 5.3.3, and 6.0.5 or Midi-QOL v14.0.x where a check says so"; and its
opening, which said the version changes none of the module's files, was rewritten.

## Data flow

1. The module's hello (`bridge.hello`) carries `features.rolls` with the three keys after
   `transforms`; the app stores them in `rollFeatures` in `HELLO_ROLL_FLAGS`' order.
2. The app answers a hello or a heartbeat with `FEATURES`: `inFoundry` 2, `featureSlots` 2,
   `transforms` 2, `heldAt` 1. `noteListenerFeatures` notes each per campaign, the three Maps and
   the new Set; a number that changes on a heartbeat resends the campaign's sheets and companions'.
3. Each sheet is built at the campaign's formats (`seatSheet`, a companion's terms): `set`, `form`,
   `slotBack`, the format 2 marks and `heldAt` only where answered; `consumesSlot: false` on a held
   part for every campaign.
4. The app's uses and listings go back only as the hello and the sheet allow: a Gamemaster's listing
   with `gmCreatures`, picks on a marked use with `asIsTargets`, a `slot` among `slotBack`'s levels.
5. In Foundry, a use's card from the app gets Place area on a Gamemaster's client; its line is a
   card flag, never sent. Under dnd5e 6 without Midi-QOL, the card's `system.targets` names the
   picks; the app's chat reads the flags, as before.
6. At release, the tag stamps `module.json`; Foundry and The Forge offer 0.62.0 through
   `releases/latest/download/module.json`.

## Layers and imports

This area adds no script and no import. What it writes down of the two new scripts is the areas':

- **`scripts/held-at.mjs`, layer 1 (Ground):** imports nothing; its `LAYERS` row after
  `'feature-slots.mjs'` (`test/import-layers.mjs:96`), "imports nothing: which apps read the level a
  held spell's later parts are used at, read from Sheets up". Read from layers 4 to 6
  (`sheet-rolls.mjs`, `character-sync.mjs`, `creature-sync.mjs`, `commands.mjs`), never above
  itself: nothing goes back up.
- **`scripts/area-check.mjs`, layer 6 (Commands):** its `LAYERS` row right after
  `'command-uses.mjs'` (`:187`); it imports `constants.mjs`, `dnd5e-generation.mjs` and
  `bridge-role.mjs` (layer 1) and `command-uses.mjs` (layer 6), which imports nothing of it; only
  `module.mjs` (layer 7) imports it, calling `registerAreaCheckHooks()` from `init` after
  `registerTransformHooks()` (`scripts/module.mjs:64`). No loop, nothing above layer 6, nothing run
  as it loads (module CLAUDE.md §2, §5).
- **The guard** (`node test/import-layers.mjs`, the first step of `npm test`) proves both at each
  landing; the documents pass's Layout rows and CLAUDE.md §2 words follow `LAYERS` as landed.

## Tests

This area adds no test. What proves the release, each in its area's plan:

- **The module:** `npm test`, the guard then every run in `test/harness-all.sh`, 59 harnesses and
  148 runs, under dnd5e 5.3.3 and, in the `DND5E6=1` runs, 6.0.5, with and without Midi-QOL's
  stand-in. The cases that stand for each addition: `transforms.mjs` (`set`, `form`, the
  Gamemaster's listing; its four runs), `summons.mjs` (the Gamemaster's listing; U24's row and U29),
  `feature-slots.mjs` (`slotBack` and its use; S13 to S16), `in-foundry.mjs` (format 2, its bounds,
  forwards, targets, the held parts; F16 to F25), `area-check.mjs` (A1 to A12, in "X=1
  SLIM_CHECK=1", "MIDI=1 SLIM_CHECK=1", "X=1 DND5E6=1 SLIM_CHECK=1" and "MIDI=1 DND5E6=1"),
  `targets.mjs`' DND5E6 runs (T176a to T176f, "MIDI=1 DND5E6=1" unchanged, "X=1 SLIM_CHECK=1"
  writing none), and the ten key-order lines, each landing's. Midi-QOL's behaviour in them is its
  stand-in's.
- **The app:** Jest colocated, as each area plans it; for the release's keys,
  `src/utils/hello-features.test.ts:23-31` (the stored order), the hello schema's tests (each key
  `false` when left out or not a boolean), `src/app/api/events/route.test.ts:109-115` and its new
  `heldAt` pin, and the golden routes snapshot. Typegen, `tsc`, ESLint, Prettier and `next build` at
  the head.
- **The e2e** is `e2e.md`'s: 64 suites and 152 runs at their wants on a fresh build, `uses SKEW=059`
  among them, checking the older-module column above from the app's side.
- **The documents:** Prettier on every document changed, prose wrapped at 100 columns, no wrapped
  line starting with a number then "." or ")", and every path:line in them read against the tree as
  landed.

## Commits, in order

The areas' commits carry the protocol, the keys and the counts, as above; this area's are the
documents pass's and the release's. Each passes its repository's checks alone (the module's guard;
the app's Prettier on what it changes) and ends with the batch's two attribution lines.

**The module,** on top of the four areas' landings, before its pull request:

1. `docs(seats): set, form, transforms 2 and the Gamemaster's listing, as landed (items 135, 150)`:
   README.md's Summoning and Transformations sentences, `sheet-transform.mjs`'s,
   `sheet-rolls.mjs`' and `command-summon.mjs`' rows; CLAUDE.md §2's layer 6 words for the
   Gamemaster's choice; PROTOCOL.md's places 1 to 5 read whole.
2. `docs(slots): slotBack and featureSlots 2, as landed (item 144)`: `feature-slots.mjs`'s row, the
   Spell slots sentence, CLAUDE.md §2's layer 1 "or gives back"; places 6 to 8.
3. `docs(cast): any spell posted as it is, its targets, a held part free, as landed (item 174)`:
   `held-at.mjs`'s new row, `in-foundry.mjs`'s and `command-uses.mjs`' rows, Finished
   in Foundry and Spell slots, CLAUDE.md §2's layer 1 words for `held-at.mjs`; places 9 to 14, the
   slim sheet's `heldAt` among them; `activity5e.mjs`' row in `test/README.md`.
4. `docs(area): Place area and dnd5e 6's targets, as landed (items 175, 176)`: `area-check.mjs`'s
   new row, Areas are picked and Without Midi-QOL, CLAUDE.md §2's layer 6 words for the area check
   and §8's count checked; places 15 and 16; `midi-fake.mjs`' and `effects-core.mjs`' rows. Changed
   on 2026-12-17 to match the build: after these four, b28046b, 8b9bc2b, 17674ca and a424e29, the
   fix for item 181, 147571f, carried its own PROTOCOL.md entry and places and its README.md
   sentences and `command-alone.mjs`' row; and the documents' last read and its reviews made three
   more on it before the pull request, named here by their subjects, as each gets a new hash as it
   lands: "docs: a spell an item casts is never held"; "docs: a forward through an activity used as
   it is, taken since 0.62.0"; and "docs: a held spell's later part, the 2024 Conjure Animals' save,
   not Moonbeam's damage".

**The app,** on top of every landing and `e2e`'s:

1. `docs: items 135, 139, 144, 150, 174, 175 and 176 in CHANGELOG v0.62.0-rc`: the entries above,
   transform-Q1's widened clause said in item 135's.
2. `docs: README.md's v0.62.0 row and Tested line`: the row; 0.59.0 in the Tested line.
3. `docs: ROADMAP v0.62, the items done and the dnd5e 6 roll-type item`: the section and its eight
   checks; README.md's done record; the roll-type item at the next free number after batch 19's
   found items, which start at 178 (item 177, Q8's, is written with this plan, whose commit lands
   before batch 19's documents pass, as are the records on the batch's items);
   batch 20 done in the intro (`ROADMAP.md:674`). Changed on 2026-12-17 to match the build: the plan
   landed after batch 19's documents pass, which left 177 free and numbered its found items from
   178; the roll-type item is 183. The app's documents went in as two commits of comments, then
   CHANGELOG.md, README.md and ROADMAP.md, one correcting how CHANGELOG.md and ROADMAP.md word a
   known limit, and these plans.
4. `docs: batch 20's documents read whole`: what the checks find, each fixed, until a check finds
   nothing blocking (README.md, "How the batch is built and checked"). Changed on 2026-12-17 to
   match the build: no such commit is made. Each check's fixes are commits of their own, each saying
   which writing commit it folds into, and they land folded into those.

**After the merges and the tags, on the owner's word:** `docs: v0.60.0, v0.61.0 and v0.62.0
released` (the app): the three headings dated, ROADMAP.md's Released line and the three sections,
each pointer to a `-rc` heading followed.

## Risks

- **The manifest's latest.** `gh release create` is run with no `--latest` (`release.yml:68-70`),
  so which release GitHub calls latest follows its own rule. Tagging `v0.60.0` or `v0.61.0` after
  `v0.62.0` could leave Foundry's manifest naming an older module. Mitigation: push the tags in
  version order, each after the last one's workflow has finished, and read
  `releases/latest/download/module.json`'s `version` after the last: 0.62.0.
- **Two versions on one commit.** `v0.60.0` and `v0.61.0` may name the same tree, 0.61.0 changing
  no module file; Foundry offers each as its own release. The owner may skip `v0.61.0` for the
  module and keep it the app's version; this plan doesn't decide it.
- **Batch 19 gets a module pair.** Every 0.62.0 becomes 0.63.0: the CHANGELOG heading, nine
  PROTOCOL.md entries, sixteen "Since module 0.62.0" places, the Layout rows, the app's "From
  module 0.62.0" comments and pins, the stand-in's default version, and Help where it names the
  version. A grep for `0.62` across both repositories before the pull requests finds them all.
  Changed on 2026-12-17 to match the build: it didn't; 0.62.0 stands.
- **Hello order out of turn.** A lane that lands out of order and adds its key last breaks the ten
  key-order lines and `hello-features.test.ts`; the order above is the fix, not the landing order.
- **A count left stale.** If `area`'s module commit 2 leaves `test/README.md:4` or CLAUDE.md §8 at
  58 and 144, the module's CLAUDE.md §8 is broken from that commit to the documents pass; the
  lander checks it.
- **PROTOCOL.md entries missed.** Each of the four areas writes its places and entries with its
  module commits; a place a landing misses, or writes twice where two lanes touch one row (the
  hello's rolls row), is caught by the documents pass's read of the whole file against the sixteen
  places.
- **`consumesSlot: false` to older apps.** It's the one field sent with no gate; an app before
  v0.62.0 shows such a part's pools and sends a use, which the module makes free (README.md). If a
  harness case shows an older app's use refused instead, the gate question goes to the owner.

## Size

S, half a day to a day (README.md, "The size"): the module's four documents commits, a couple of
hours; the CHANGELOG, README.md and ROADMAP.md, a couple of hours; the read whole and its rounds,
the rest. The tags and the release commit, once the owner says, under an hour.
