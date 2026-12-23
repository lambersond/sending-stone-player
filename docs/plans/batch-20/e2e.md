# Batch 20, `e2e`: the app's end-to-end suites (items 135, 139, 144, 150, 174, 175)

Planned on 2026-12-15 (Eastern), that evening, from the app at c0b774e and the module at 60b3af0,
read only, as README.md says: nothing was built or run, no suite, no `.env` opened, no session or
user row read. Cited lines are the app's at c0b774e (`e2e/`, `src/`) unless they name `scripts/` or
`test/`, the module's at 60b3af0. Midi-QOL's source isn't in the tree: what this says of Midi comes
from the module's own handling of it and its stand-in, `test/fvtt/midi-fake.mjs`, and the e2e's
Midi-QOL runs load that stand-in, not Midi-QOL. Every key, field, word, count and version here is
README.md's; where this plan found README.md's e2e paragraph ("The e2e") at odds with the suites as
they stand, it plans by the suites, and README.md now says the same (Calls made in planning).
Written while the areas are planned; built in the e2e lane (README.md's "Lanes and order of work",
step 3), once `seats`, `slots`, `cast` and `area` have each landed their module and app parts.
Changed on 2026-12-17 to match the build: the cites stay as at c0b774e, batch 19's merge having
moved `e2e/regress.sh`'s runs; the `slots` lane wrote one row into "Existing checks that move",
`alone-e2e.mjs`'s check of the cog's order (cdb2c37); and the e2e lane was built on the app at
b0de9d7, `area`'s app landing, and run against the module at a424e29, the four areas' landings with
their documents, both before item 181's; it lands on 65be245, item 181's app landing, where
`summons` part 8b gains item 181's check. This line is the documents pass's.
Changed on 2026-12-21 to match the release: batch 20 was tagged module v0.61.0 on 2026-12-19, with
batches 17 and 19 released under it, as until v1.0 there are no empty module releases (the owner's
word, 2026-12-21). This plan's text is kept: its 0.62.0 reads as 0.61.0, and the 0.61.0 it names
before batch 20's was not made.

## What and why

The batch's proof, end to end through the real module in the stand-in Foundry, that each item works
at both seats and that module 0.59.0 is still served. README.md sets the shape: "64 suites, 152
runs" as the batch leaves them, "no new suite; one new run, `uses SKEW=059`", and "a change that
breaks an existing e2e check lands with its area; the new parts, the flips and the `uses SKEW=059`
run land here" (README.md's "Lanes and order of work", step 3, and "The e2e").

The owner's answers the parts rest on, from the record, round and time Eastern on 2026-12-15:

- **Q1** (`q1-139-whose`), round 1, about 9:11 AM: "Each player, per device (Recommended)". The
  switch is checked on the phone's own settings, and the Gamemaster's hint on the Gamemaster's page.
- **Q2** (`q2-139-kept`), round 1: "Later parts free (Recommended)". The 2024 Conjure Animals' save,
  cast while Thorin concentrates on it, is used with no slot spent.
- **Q3** (`q3-139-level`), round 3, about 4:23 PM: "A, but with a confirmation prompt". The prompt
  is checked with the switch on, and its absence with the switch off.
- **Q4** (`q4-144-full`) and **Q5** (`q5-144-cost`), round 2, about 2:15 PM: "Yes, full ones marked
  (Recommended)" and "Costs shown, short greyed (Recommended)".
- **Q6** (`q6-135-words`), round 3: "Shorter words", recorded as "Or leave it to Foundry.", the ×
  "Clear", and "Nothing fits: choose in Foundry." at the Gamemaster's seat.
- **Q7** (`q7-144-words`), round 4, about 4:45 PM: "Regains a spell slot (Recommended)".
- **Q8** (`q8-135-companions`), round 2: "Not now (Recommended)". No part lists a companion's
  creature at the Gamemaster's seat (item 177).
- **Q12** (`q12-174-words`), round 3: "Gamemaster finishes (Recommended)".
- **Q13** (`q13-174-unread`), round 2: "Post them all, nothing chosen", with the standing rule: "we
  don't want to keep track of every variant; we want to be as agnostic as possible so that people
  can use homebrew or third-party spells and not run into issues." A spell built on a kind no dnd5e
  release has is cast from the app in `uses`.
- **Q15** (`q15-175-player`), round 4: "A line in the picker (Recommended)". The e2e reads the line;
  Q9, Q10 and Q14 are the card in Foundry, which the module's harness covers ("The e2e doesn't
  press Place area", area.md's e2e section).

## What happens now

- **The counts:** `e2e/README.md:5`, "64 suites, 151 runs (`regress.sh`)". `uses` runs three times
  (`e2e/regress.sh:72`, `:73`, `:77`: 196, 194 `MIDI=1`, 141 `SKEW=042`) in a world of its own,
  dnd5e 5 alone; `summons` six times (`:392-397`: 68, 59 `MIDI=1`, 68 `DND5E6=1`, 6 `SKEW=053`, 38
  `SKEW=057`, 57 `SKEW=058`) in `world-030.mjs`'s. `lanes/lanes.conf` gives `uses 637` and
  `summons 331` seconds, every run of each together.
- **The older modules:** `e2e/skew.conf` ends with `058 v0.58.0 e14ac92…`; `skew.sh` extracts each
  by SHA into `.out/module-<version>`, which a run names as `MODULE`. A SKEW run loads the older
  module's scripts with today's stand-ins (`e2e/fvtt` is the module checkout's `test/fvtt`).
- **The stand-in's version:** `summons` sets it to `'0.59.0'` unless a SKEW run names another
  (`e2e/summons-e2e.mjs:84`); `uses` never loads `e2e/world-030.mjs`, which sets it from
  `module.json` (`:365`), so it keeps the module's stand-in's `'0.2.0'` (`test/fvtt/stub.mjs:109`).
  The app reads the version only through `atLeast` (`src/utils/module-version.ts`), for nothing
  batch 20 adds.
- **What the suites read that the batch moves:**
  - the hello's rolls keys in order: `summons-e2e.mjs:368-374` (part 1, ending `summons`,
    `moreTargets`, `transforms`, and the answer's `transforms === 1`),
    `companionsaves-e2e.mjs:223`, `laterdice-e2e.mjs:334` (under `ASKS`, `:46`);
  - the campaign's stored `rollFeatures`, whole: `uses-e2e.mjs:507-508`, `midi-e2e.mjs:331`,
    `prompts-e2e.mjs:181` and `:356` (each `HELLO_ROLL_FLAGS` flag a hello says `true` is kept,
    `src/utils/hello-features.ts:97-99`, so the three new keys, `true` in both returns of
    `rollFeatures`, are kept even with the rolls off);
  - a marked summoning: `summons-e2e.mjs:674-675` (row "No creature in Foundry"), `:690-691` and
    `:701-703` (the tray's "its creature isn’t in Foundry: your Gamemaster places one by hand", and
    "you place one by hand" at the Gamemaster's seat), in every run where `NEW` (`:71`: the current
    module, `MIDI=1`, `DND5E6=1` and `SKEW=058`);
  - the Gamemaster's seat with no Choose…: `summons-e2e.mjs:861-871` (part 9), `NEW` likewise;
  - a set creature's tray: `summons-e2e.mjs:1032-1033` (part 11, "your Gamemaster transforms the
    targets from the card"), the plain and `DND5E6=1` runs;
  - a transformation used as it is: `uses-e2e.mjs:2314` ("Used at the table · your Gamemaster
    transforms from its card in Foundry"), the plain run (`:2301`).
- **What the batch doesn't move:** the other readers of `rollFeatures` use `.includes()`;
  Help's paragraphs at `src/features/help/constants.ts:52-53` aren't read by `help-e2e.mjs`, whose
  check reads section names only (`:261`); Fast Hands' "Used in Foundry"
  (`activities-e2e.mjs:1246`) is a feature's, which keeps `AS_IS_KINDS`; the alone rolls'
  `system.targets` under `DND5E6=1` (`alone-e2e.mjs:241`, `:579`, `:643`, `:768`, `:1308`) stay
  empty, as item 176 leaves plain and alone rolls, and `area`'s change to the stand-in (under
  `DND5E6`, `test/fvtt/activity5e.mjs`'s attack and damage rolls take `system.targets` from the
  Gamemaster's targets unless the message names them) leaves them so, an alone roll naming its own
  as an empty list (`scripts/command-alone.mjs:176-180`); `uses`' Fireball places no template
  (`uses-e2e.mjs:634`), as area's `port.placeTemplate` is off by default; organize's Mirror Image
  with only a pact slot (`organize-e2e.mjs:504-506`) meets no prompt, the switch being off by
  default; `guests-e2e.mjs:43` keeps `'0.59.0'`, as it checks nothing the batch adds.

## The plan

The e2e's files alone: no component, hook, utility or type changes here, and no module script. The
stand-ins it leans on (`test/fvtt/activity5e.mjs`'s `beginConcentrating`, its Place Template
switch and its attack and damage targets under `DND5E6`, `midi-fake.mjs`'s retarget switch) are
`cast`'s and `area`'s, landed with them (README.md, "Files areas share"); the `homebrew` kind is
this lane's own, registered in `uses-e2e.mjs` (below), as `activity5e.mjs` holds none. No script's
layer moves, and nothing here imports a script but `module.mjs` and the stand-ins, as today. Every
word a check reads is README.md's ("The words"), quoted as it has them, curly apostrophes included.

### Existing checks that move, each with its area

Each lands in the area's app commit that changes what the check reads (seats.md's "the e2e checks it
breaks"), so that every landing passes the suites its plan names; the hello's own key order lands
instead in the app commit paired with the module commit that adds the key, landing with it, as
`e2e/env.sh` runs the suites against the module commit that matches the app's (README.md, "Lanes and
order of work"). Under a SKEW run each keeps today's check, but where the row says otherwise.

| Check                                                                     | Today                                                                                     | Becomes                                                                                                                                                                                                                                               | Runs                                                                        | Lands with                                                                                                                                           |
| ------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `summons-e2e.mjs:368-374`, part 1                                         | rolls end `summons`, `moreTargets`, `transforms`; `transforms === 1`                      | end `…transforms,gmCreatures`, then `asIsTargets`, then `areaCheck`; the answer's `transforms` 2 whichever module, and (e2e lane) `inFoundry` 2, `featureSlots` 2 and `heldAt` 1 in the same check                                                    | every `CASTS` run; the keys where `TRANSFORMS`                              | the keys with the app commit paired with each area's key (`seats`, `cast`, `area`); `transforms` 2 with `seats`' app commit 1; the e2e lane the rest |
| `companionsaves-e2e.mjs:223-224`, `laterdice-e2e.mjs:334-336`             | the keys end `…summons, moreTargets, transforms`                                          | the three keys appended, one per landing; their messages and "Changed on purpose" lines with them                                                                                                                                                     | their current-module runs                                                   | the app commit paired with each area's key commit: `seats`, `cast`, `area`                                                                           |
| `uses-e2e.mjs:507-508`, `midi-e2e.mjs:331`, `prompts-e2e.mjs:181`, `:356` | the stored `rollFeatures` whole                                                           | each ends `,gmCreatures,asIsTargets,areaCheck`, one per landing; `uses` keeps today's under `SKEW=042`, and (e2e lane) under `SKEW=059`; `midi`'s `SKEW=026` branch (`:324-326`) doesn't move                                                         | `uses` plain and `MIDI=1`; `midi` `MIDI=1`; `prompts` both                  | each area's app commit adding the key to `HELLO_ROLL_FLAGS`: `seats` 2, `cast` 1, `area` 1                                                           |
| `summons-e2e.mjs:861-871`, part 9's Gamemaster's seat                     | no Choose…, bands as its Creature row                                                     | where `TRANSFORMS`: the new part 9's seat below; `SKEW=058` keeps today's                                                                                                                                                                             | current, `MIDI=1`, `DND5E6=1`                                               | `seats` (the flip); the e2e lane (the listing's checks)                                                                                              |
| `summons-e2e.mjs:1032-1033`, part 11's tray                               | "your Gamemaster transforms the targets from the card"                                    | "Cast at the table · your Gamemaster transforms the targets into a Riding Horse from the card", `trayShows` waiting on "into a Riding Horse"                                                                                                          | plain, `DND5E6=1` (part 11 doesn't run under `SKEW=058`)                    | `seats` (item 150)                                                                                                                                   |
| `uses-e2e.mjs:2314`, Shape of the Wolf's tray                             | "Used at the table · your Gamemaster transforms from its card in Foundry"                 | "Used at the table · your Gamemaster transforms the targets into a Wolf from its card in Foundry"; today's under `SKEW=059` (module 0.59.0 sends no `form`)                                                                                           | plain                                                                       | `seats` (item 150's `form`); the `SKEW=059` branch in the e2e lane                                                                                   |
| `summons-e2e.mjs:674-675`, `:690-691`, `:701-703`, part 8                 | "No creature in Foundry"; "…your Gamemaster places one by hand"; "…you place one by hand" | the row "Gamemaster finishes"; the tray "Cast at the table · your Gamemaster finishes it from its card in Foundry", `trayShows` on "finishes it from its card"; at the Gamemaster's seat "Cast at the table · you finish it from its card in Foundry" | every `NEW` run, `SKEW=058` included (Q12's words at any module that marks) | `cast` (item 174)                                                                                                                                    |
| `alone-e2e.mjs:509-516`, part 1's cog                                     | "Damage on its own" right after "Send to the table", then "Enter dice results manually"   | then "Turn off Cast with no slots left", Send to the table's child too, before "Enter dice results manually"; "Changed on purpose (item 139)"; the count the same                                                                                     | plain, `MIDI=1`, `DND5E6=1` (the `SKEW` runs finish before part 1)          | `slots`' app commit 3 (item 139)                                                                                                                     |

`SKEW=057`'s part 8 (`summons-e2e.mjs:705-711`, "Used in Foundry", no Cast) doesn't move:
module 0.57.0 marks nothing, `inFoundry` being from 0.58.0.

### `e2e/summons-e2e.mjs`

Its header comments (`:1-56`) and each part's lead comment say what changes. Shots are taken in the
plain run alone (`PLAIN`, `:325`), in both themes (`shootBoth`, `world-030.mjs:1011`). Its default
version, `:84`, goes from `'0.59.0'` to `'0.62.0'`, its comment with it ("Changed on purpose
(batch 20)"). The parts:

| Part                                                     | What                                                                                                                    | Checks (each a `check`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | Runs                                                 |
| -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| 8, changed (item 174)                                    | The 2024 Conjure Animals, its creature found nowhere, cast at the 4th, then at its own level from the Gamemaster's seat | the moved checks above; and, new, the picker's line above its button "Your Gamemaster finishes it in Foundry from the card." with no "places it in Foundry"; at the Gamemaster's seat the row "You finish" and the line "You finish it in Foundry from the card."                                                                                                                                                                                                                                                                               | every `NEW` run                                      |
| 8b, new (Q2), within part 8 before the Gamemaster's cast | Its save while Thorin concentrates on it, cast at the 4th                                                               | its picker says "As cast at the 4th level · no slot spent" in place of the slot row; used at no one, `made.result.use.type === 'save'`, no slot spent (`slots()` as before), no concentration begun again (Thorin's concentration effects as before); in the plain run, the switch "Turn off Cast with no slots left" turned on in Alice's settings with every slot at 0, its chip still bright and its Go enabled, then the switch off and the slots back. Under `SKEW=058`, its picker's slot row and a slot spent, as module 0.58.0 makes it | current, `MIDI=1`, `DND5E6=1`; the `SKEW=058` branch |
| 9's Gamemaster's seat, new (item 135, Q6)                | Conjure Animals at the 3rd from the Gamemaster's page of Thorin, as the player's at `:730-859`                          | the Creature row "Or leave it to Foundry." with Choose…, legends `How many` and `Creature`; Choose… lists the six Beasts, one `summonCreatures` row asked from the Gamemaster's seat (`role` `gm`); Wolf chosen: the × named "Clear", none named "Let your Gamemaster choose"; Cast: the request's `summon` names the Wolf, `made.status === 'done'`, the tray "Cast at the table · you place 2 × Wolf in Foundry"; the player's table view (`GET /api/characters/sheet-thorin/table`) holds no `gmRolls` entry of kind `summonCreatures`       | current, `MIDI=1`, `DND5E6=1`                        |
| 10b, new (item 135, Q6)                                  | Polymorph from the Gamemaster's page, after part 10                                                                     | its Creature row "Or leave it to Foundry." with Choose…, which lists the seven Beasts of Challenge Rating 4 or lower; closed with nothing cast                                                                                                                                                                                                                                                                                                                                                                                                  | plain, `DND5E6=1`                                    |
| 12's Gamemaster's seat, new (item 135)                   | Polymorph under Midi-QOL's stand-in from the Gamemaster's page, after part 12                                           | Cast (today the seat uses it in Foundry), its Creature row "Choose the creature: the game transforms them as it’s cast.", Choose… listing the seven; closed with nothing cast, Gorrak being the Wolf already                                                                                                                                                                                                                                                                                                                                    | `MIDI=1`                                             |

"Nothing fits: choose in Foundry." isn't reached here: every band and level of the world's pack
lists a creature, and emptying the campaign's compendiums mid-suite would move parts 9 to 12. Its
branch is Jest's (`noCreatureWords`).

Part 8b reads Thorin's concentration on the spell at the level it was cast at. The world's own
`thorin.beginConcentrating` (`summons-e2e.mjs:234-238`) drops its second argument, the `{
'flags.dnd5e.scaling': … }` that dnd5e and the stand-in pass (`test/fvtt/activity5e.mjs:680`), and
asks no hook; it takes the argument now and writes it on the effect it makes, so that the module
reads the 4th as dnd5e's own concentration would give it, and first asks
`Hooks.call('dnd5e.preBeginConcentrating', thorin, activity.item, data, activity)`, making nothing
where it answers `false`, as dnd5e does (5.3.3 `module/documents/actor/actor.mjs:1039`) and as
`cast.md`'s stand-in change has `test/fvtt/activity5e.mjs` do. Under `MIDI=1`, Midi's stand-in
begins the concentration itself with no scaling (`test/fvtt/midi-fake.mjs:847`): `cast.md`'s
`heldLevelOf` then reads the 4th from the casting card's `system.scaling`, and the module's hook
keeps 8b's save from beginning a second concentration beside the held one, which 8b's "no
concentration begun again" reads under `MIDI=1` too. `heldLevelOf` reads the level so: the spell's
own level plus the effect's `flags.dnd5e.scaling`, or else the card's.

Wants, set as built: about 79 plain, 69 `MIDI=1`, 78 `DND5E6=1`, 61 `SKEW=058`; 6 `SKEW=053` and 38
`SKEW=057` unchanged.

### `e2e/uses-e2e.mjs`

**A new run and its flag.** `const SKEW059 = process.env.SKEW === '059'` beside `SKEW042` (`:69`),
and `OLDER = SKEW042 || SKEW059` for what the batch adds: each new section and check has an older
branch, and `SKEW042` skips the new sections whole, as module 0.42.0 spends no slot from the app.
`shoot` (`:81-85`) names a `-skew059` file as it does `-skew042`. The kept features (`:507`) end
`,moreTargets` under `SKEW=059` and `,moreTargets,gmCreatures,asIsTargets,areaCheck` for the current
module. Shape of the Wolf's tray (`:2314`) keeps today's words under `SKEW=059`. Any other check
module 0.59.0 doesn't pass, found on the first run, gets a `SKEW059` branch saying why (Risks).

**The Fireball part** (`:603-660`) gains one check (item 175, Q15): above its tick list the picker
says "Your Gamemaster can check in Foundry who the area catches.", the line before the first
checkbox in the dialog's order; under `OLDER`, no such line. `phone-fireball-picker` is retaken.

**New sections, at the end,** after "A table's rows say what a list's do" (`:2348-2398`) and before
`finish()`, so that no earlier check sees their items: the page back to 390 and the Actions layout
back to its list (the Settings radio, as `:2354-2359` set it to Table). Thorin's slots are set for
each by `thorin.update`, as `summons-e2e.mjs:1009` does, and set back after. Two items join
Thorin as `uses` adds Hex (`:1409-1421`: `thorin.items.set`, then `createItem`):

- **Font of Magic**, a feature with 5 Sorcery Points (its own uses), its Regain Spell Slot alone:
  `consumption.scaling` allowed to 5, an `itemUses` target
  `2 + @scaling + floor((@scaling + 1) / 3)` (dnd5e's formula as `slots.md` rewrites it for the
  stand-in's bare `@scaling`), and a `spellSlots` target `-1` scaled by level. Thorin has slots to
  the 4th, so it may give back the 1st to the 4th, at 2, 3, 5 and 6 points.
- **A spell of another module's kind**, "Vine Lash", 1st level, one activity whose `type` is
  `homebrew`, the stand-in kind `cast.md`'s harness uses for another module's (a name no dnd5e
  release has), which `uses-e2e.mjs` registers itself, as the module's harness does
  (`test/fvtt/in-foundry.mjs:130`), its import of `test/fvtt/activity5e.mjs`
  (`e2e/uses-e2e.mjs:210`) gaining the exported `activityTypes` and `Activity`
  (`activity5e.mjs:184`, `:540`); `affects: 'creature'`, count 1. Under `MIDI=1` it's used through
  `dnd5eUse`, as any activity that isn't Midi's own is (`isMidiActivity`,
  `scripts/command-uses.mjs:173-176`).

| Section                                                | What                                                                                            | Checks                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | Runs                                    |
| ------------------------------------------------------ | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- |
| Font of Magic's slot given back (item 144, Q4, Q5, Q7) | Slots 4 of 4, 2 of 3, 1 of 3, 0 of 1; 4 points left                                             | its row says "Regains a spell slot"; its Use opens the picker with the chip row "Slot to regain": "1st · full · costs 2", "2nd · costs 3", "3rd · costs 5", "4th · costs 6", the 3rd and 4th greyed, the 1st choosable, the 2nd chosen; Go: the request's `slot` `"spell2"`, done, the 2nd at 3 of 3 and 1 point left; opened again with 1 point, every chip greyed, none chosen, closed with nothing sent. Under `SKEW=059`: no "Regains a spell slot", no "Slot to regain"; used, a 1st back (5 of 4) for 2 points                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | plain, `MIDI=1`, `SKEW=059`             |
| Turn off Cast with no slots left (item 139, Q1, Q3)    | The phone's settings; then Bless, Fireball, Chromatic Orb and Spirit Guardians' save            | the switch "Turn off Cast with no slots left" under Send to the table, off, its hint "Cast greys on a spell or feature with no spell slot left for it. Damage still goes to Foundry, and while you concentrate on a spell its later parts are free."; Send off, the switch disabled and "Turn on Send to the table first."; with the switch off and the 1st at 0, Bless's Cast sends at the 2nd with no prompt; switch on, the slots set again (the 1st at 0, the 2nd at 3 of 3): Go asks "Cast with a 2nd-level spell slot?", "No 1st-level spell slots are left for Bless. 3 of 3 left, 2 once it’s spent.", Cast and Back, focus on Back; Escape keeps the picker and its choices, nothing sent; Cast sends `"spell2"`; every slot at 0: Bless's Cast and Fireball's save chip greyed, titled "No slots left", a tap sending nothing; Fireball's damage sent with Damage on its own off, nothing spent; Chromatic Orb's attack rolled on the phone, no request; Spirit Guardians' save each turn bright and sent; the switch off, Bless bright again | plain, `MIDI=1`, `SKEW=059` (app alone) |
| A spell of another module's kind (item 174, Q12, Q13)  | Vine Lash at the goblin                                                                         | its row has Cast and says "Gamemaster finishes", not "Used in Foundry"; its picker the slot row, the tick list and "Your Gamemaster finishes it in Foundry from the card."; Cast at the goblin: the request's `targets` the goblin and `slot` `"spell1"`, `made.result.use.type` `'homebrew'`, a 1st spent, its card posted with the goblin its target (dnd5e's flags, under `MIDI=1` too, as it goes through `dnd5eUse`); the tray "Cast at the table · your Gamemaster finishes it from its card in Foundry". Under `SKEW=059`: "Used in Foundry", no Cast, no request                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | plain, `MIDI=1`, `SKEW=059`             |
| The Gamemaster's page of Thorin (items 139, 174, 175)  | `/campaigns/<Ashlands' id>/characters/thorin` in the Gamemaster's context (`:156-159`), at 1280 | the settings' hint "Cast greys on Thorin’s spells and features with no spell slot left for them. Damage still goes to Foundry, and while Thorin concentrates on a spell its later parts are free."; Vine Lash's row "You finish" and its picker's "You finish it in Foundry from the card."; Fireball's picker "You can check in Foundry who the area catches." above its tick list; each closed with nothing sent. Under `SKEW=059`: the hint; Vine Lash "Used in Foundry"; no line                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | plain, `MIDI=1`, `SKEW=059`             |

Wants, set as built: about 219 plain, 217 `MIDI=1`, 142 `SKEW=042` (the Fireball part's one older
check), and about 210 `SKEW=059`.

### `uses SKEW=059`, what it proves

Module 0.59.0 (`v0.59.0`, `6ff963e7f7341f93994a8206eac0fcda4ef5a2d7`, tagged 2026-12-08 at 6:24 PM
Eastern) against this app, which answers `inFoundry` 2, `featureSlots` 2, `transforms` 2 and
`heldAt` 1. Its readers take any format of 1 or more (`scripts/in-foundry.mjs:28`,
`scripts/feature-slots.mjs:29`, `scripts/sheet-transform.mjs:59`, the same at the tag), so the run
shows that the answers' 2 turn nothing of 0.59.0's off: Wild Companion's slot way (item 131) and
Shape of the Wolf, a transformation used as it is, as in the plain run. It shows the app keeps the
older module's words and sends nothing it doesn't know: no listing at the Gamemaster's seat, no
picks on a marked use, no area line, Font of Magic's 1st given back as 0.59.0 gives it. And item
139's switch, the app's alone, works with it.

### `e2e/regress.sh`

The runs, today and as built (each want set from the e2e lane's own runs, at its fresh build):

| Line                                                                                          | Today  | As built (about)                             |
| --------------------------------------------------------------------------------------------- | ------ | -------------------------------------------- |
| `:72` `run uses … SHOTS=$O/shots-uses`                                                        | 196    | 219                                          |
| `:73` `run uses … MIDI=1 SHOTS=$O/shots-uses`                                                 | 194    | 217                                          |
| `:77` `run uses … SKEW=042 MODULE=$O/module-0.42.0 …`                                         | 141    | 142                                          |
| new, after `:77`: `run uses … SKEW=059 MODULE=$O/module-0.59.0 SHOTS=$O/shots-uses`           | none   | 210                                          |
| `:392` `run summons … SHOTS=$O/shots-summons`                                                 | 68     | 79                                           |
| `:393` `run summons … MIDI=1`                                                                 | 59     | 69                                           |
| `:394` `run summons … DND5E6=1`                                                               | 68     | 78                                           |
| `:395` `run summons … SKEW=053 …`                                                             | 6      | 6                                            |
| `:396` `run summons … SKEW=057 …`                                                             | 38     | 38                                           |
| `:397` `run summons … SKEW=058 …`                                                             | 57     | 61                                           |
| `companionsaves`, `laterdice`, `midi`, `prompts` (`:273-276`, `:127-130`, `:80-81`, `:78-79`) | as now | as now: their changed checks change no count |

The comment above `uses` (`:55-71`) gains a sentence for the batch, and one above the new line
(module 0.59.0: what it keeps and what it's never sent); the comment above `summons` (`:364-391`)
gains the Gamemaster's seat's listing, the finishing words, the held part and the stand-in's
version 0.62.0. `run()`'s variant pattern (`:15`) already names a `SKEW=059` log
(`uses.SKEW059.rolls-regress.out`), and its default 400 seconds suffices unless the first runs say
otherwise (Risks).

### `e2e/lanes/lanes.conf`, `e2e/skew.conf`, `e2e/README.md`

- **`skew.conf`:** `059 v0.59.0 6ff963e7f7341f93994a8206eac0fcda4ef5a2d7` after its 058 line, the
  SHA `git rev-parse v0.59.0^{commit}` gives in the module's checkout.
- **`lanes.conf`:** `uses` and `summons` take the sums of their runs in `.out/logs/times.tsv` from
  the e2e lane's whole pass on a fresh build (about 950 and 380 seconds, from 637 and 331); off the
  `solo` line, unless a timer trips with the new run beside two others (Risks).
- **`e2e/README.md`:** `:5` becomes "64 suites, 152 runs (`regress.sh`)". Its SKEW section
  (`:114-120`) names no module and stays; `:141`'s row of what `world-030.mjs` loads stays, as the
  world loads nothing new.

### Shots retaken and added

- **Retaken:** `summons-lost-picker` and `summons-lost-tray` (part 8: the finishing line and Q12's
  tray); `phone-fireball-picker`, `-midi` and `-skew042` (the area line, and none under `SKEW=042`),
  with a new `-skew059` (none).
- **Added, in `shots-summons`:** `summons-held-picker` (8b's "As cast at the 4th level · no slot
  spent"), `summons-gm-creature` and `summons-gm-chosen` (part 9's seat before and after the Wolf,
  "Or leave it to Foundry." and its Clear).
- **Added, in `shots-uses`, each with its `-midi` and `-skew059` copies:** `phone-font-of-magic`
  (the chips, full and greyed), `phone-cast-off-switch` (the switch and its hint),
  `phone-slot-confirm` (Q3's prompt over the picker), `phone-no-slots-left` (the greyed row),
  `phone-vine-lash-picker` and `phone-vine-lash-tray`, `gm-cast-off-hint` and `gm-area-line` (the
  Gamemaster's words at 1280).

The builder looks at every shot taken and retaken before the lane lands, in both themes where
`shootBoth` takes them, and says so in the landing's report.

### Data flow

Unchanged in shape: each suite's Foundry is the module checkout's own `scripts/module.mjs` (or, for
a SKEW run, skew.sh's extract named as `MODULE`) on today's stand-ins, posting to the app built and
served on its own database; the pages are Chromium's. A new part asks as a player or the Gamemaster
taps (the picker, the switch, the settings), reads the request row and its result in the database
(`sent`, `useCard`), the card the stand-in posted, and the words the page draws.

## Commits, in order

The e2e lane's own, on top of every area's landing (each area's app commit carries its breaks,
above). Each sets its suite's wants in `regress.sh` from its own runs on a fresh build of the head,
each suite at its want under the machine's lock (`flock -o e2e/.out/e2e.lock`), at most two lanes at
once.

1. `test(e2e): uses against module 0.59.0, its SKEW=059 run (batch 20)`: `skew.conf`'s 059 line;
   `SKEW059`, `OLDER`, `shoot`'s suffix, the kept features' and `:2314`'s branches, any other branch
   its first run calls for; the `regress.sh` line and comment; `e2e/README.md:5`.
2. `test(e2e): uses, Font of Magic's slot given back by level and cost (item 144)`.
3. `test(e2e): uses, Turn off Cast with no slots left, greyed and asked (item 139)`.
4. `test(e2e): uses, a spell of another module's kind cast and finished in Foundry (item 174)`.
5. `test(e2e): uses, the area check's line at both seats (item 175)`: the Fireball check and the
   Gamemaster's page's line.
6. `test(e2e): summons, the Gamemaster's seat lists and chooses the creature (item 135)`: part 9's
   seat, 10b, 12's seat, the stand-in's 0.62.0, part 1's answer formats.
7. `test(e2e): summons, the finishing line and a held part free (item 174)`: part 8's lines, 8b,
   `beginConcentrating`'s scaling.
8. `test(e2e): lanes.conf's seconds for uses and summons`: from the lane's whole pass.

Each ends with the batch's two attribution lines. The suites keep their own style
(`.prettierignore`). The Gamemaster's page section is begun in commit 3 (its hint) and grown in 4
(Vine Lash's words) and 5 (the area line), so that each commit's checks pass alone.

Changed on 2026-12-17 to match the build: the e2e lane's departures from this plan. `uses`: its
plain, `MIDI=1` and `SKEW=059` wants are a few above the figures in the table under
`e2e/regress.sh`, each set from its commit's own runs, and `SKEW=042`'s is as the table has it; Font
of Magic's section keeps Thorin's slots as it found them and sets them back at its end; Vine Lash's
section sets Thorin's slots itself and casts in a second combat, `vines`, of the goblin and Thorin,
with a one-round duration so that the Actions tab lists it, its goblin tapped in the picker, not
ticked, and under `SKEW=059` no Cast, so no tray shot, its picker shot showing the row opened.
`summons`: its wants, before item 181's check is added at landing, are as the table has them; a
ninth commit, folding into commit 7 at landing, gives the held save `duration: { override: false }`,
without which proof 8 passed, as the save took no concentration; part 8b opens the held save in a
fight of Thorin and Gorrak, the page reloaded, and takes a `summons-held-row` shot beside
`summons-held-picker`; and in part 9, just before the Gamemaster's seat, Thorin gets back his
3rd-level slots, outside `SKEW=058`; the seat then checks the one `summonCreatures` listing asked
from it, and that the player's table view holds the Gamemaster's cast among the Gamemaster's rolls
and no listing. Some proofs fail at a wait in the check's step, not at its FAIL line. Commit 8's
seconds come from two lanes passes, `uses` beside `companions` and `endturn` and `summons` beside
`laterdice` and `links`, not from the lane's whole pass; they stand until the final whole e2e pass
confirms them.

## Protocol and older versions

Nothing the e2e changes is sent or taken; it checks README.md's "Protocol and older versions" from
the app's side. The current module: the three hello keys in order, the four answers' formats, Q12's
words, the listing at the Gamemaster's seat, picks on a marked use, the area line. Module 0.59.0
(`uses SKEW=059`) and 0.58.0 (`summons SKEW=058`): today's words and refusals, but Q12's on a marked
summoning, which README.md says are "true of it too" ("Protocol and older versions"); no listing
from the Gamemaster's seat; no held part's line, a slot spent. Modules 0.53.0, 0.57.0 and 0.42.0
keep their runs' checks.

## Calls made in planning

- **README.md's part numbers, by the suite.** README.md's first draft said "`summons` parts 9 and 11
  flip for the current module (174's words; 150's "into a Riding Horse") and keep today's checks
  under `SKEW=058`; `SKEW=057`'s and `SKEW=058`'s summons checks of a marked summoning change on
  purpose to Q12's words". In the suite, 174's words are part 8's (`:666-711`), which flips in every
  `NEW` run, `SKEW=058` included, as README.md's older-module paragraph has it (`:521-524`); part 9
  flips for 135 where `TRANSFORMS` and keeps today's under `SKEW=058`; part 11 doesn't run under
  `SKEW=058`; and `SKEW=057`'s part 8 checks "Used in Foundry", which stays, as 0.57.0 marks
  nothing. The plan follows the suite, and README.md's "The e2e" now does too.
- **Four more checks of the stored features move,** `midi-e2e.mjs:331`, `prompts-e2e.mjs:181` and
  `:356`, and `uses-e2e.mjs:507`, beside the three key-order lines `seats.md` names: the keys are
  `true` in both returns, and the app keeps every flag a hello says `true`. Each moves with the
  area's app commit that adds its key to `HELLO_ROLL_FLAGS`, and the three key-order lines with the
  app commit paired with the module commit that adds the key; `seats.md` and README.md's "The e2e"
  now name them, with `uses-e2e.mjs:2314`.
- **No new suite and no new world:** the new parts sit where their fixtures are, `uses` for slots,
  Font of Magic, a spell of any kind and Fireball, `summons` for summonings, transformations and the
  Gamemaster's page.
- **The new `uses` sections at the end,** so that their items and slots touch no earlier check, the
  table layout's included.
- **The Gamemaster's page in `uses`** is opened in the Gamemaster's own context, by the campaign's
  id read from the database, as `summons` opens it (`summons-e2e.mjs:694`): the Gamemaster's words
  of 139, 174 and 175 are read there, not left to Jest.
- **Q3's prompt is checked with Bless,** a 1st-level spell with three slots of the 2nd, so that the
  body's counts are plain ("3 of 3 left, 2 once it’s spent"); Mirror Image isn't in this world.
- **"Nothing fits: choose in Foundry." is left to Jest:** no fixture lists nothing without moving
  parts 9 to 12.
- **Part 1 also reads the answer's `inFoundry` 2, `featureSlots` 2 and `heldAt` 1,** in its one
  check: the only e2e read of the features answer, and no count added.
- **The stand-in kind is `cast.md`'s `homebrew`,** so that the harness and the e2e post one kind.

## Questions for the owner

None beyond README.md's three facts for item 174, none of which changes a part here.

## Proofs (each made once, in a scratch build, then put back)

Each names the check that fails, its run, and is made on a scratch worktree of the head (module or
app), the suite run alone at its want under the lock, `RETRY` off.

- **`choosesCreatures` not widened** (`character-pane.tsx:101` as before): part 9's seat, "Or leave
  it to Foundry." with Choose…, fails; plain run.
- **The module's refusal of `by` `"gm"` put back** (`scripts/command-rolls.mjs:1068`): part 9's
  seat's listing of six fails, no creature listed; plain run.
- **`gmRollsOf` without its `summonCreatures` exclusion** (`src/db/table.ts:66-77`): part 9's seat's
  player's table view check fails.
- **The Gamemaster's × kept "Let your Gamemaster choose"** (`summon-creature-row.tsx:62`): part 9's
  "Clear" check fails.
- **Q12's line not drawn** (`summonLine` kept for a marked summoning): part 8's line check fails, in
  the plain and `SKEW=058` runs.
- **`heldAt` not answered** (`HELD_AT` out of `FEATURES`): 8b's "As cast at the 4th level · no slot
  spent" fails, the slot row shown.
- **A held part made with a slot** (the module's held use given `consume` as a first casting): 8b's
  "no slot spent" fails; and **concentration begun again**: its effects check fails.
- **`slotBack.costs` dropped by the app's schema:** Font of Magic's chip words fail; **the first
  choice the lowest payable level** in place of the lowest with a slot used: "the 2nd chosen" fails;
  **`featureScaling` as today** (`scripts/command-uses.mjs:507-513`, null for a slot given back):
  "the 2nd at 3 of 3 and 1 point left" fails, a 1st given back for 2.
- **Q3's hook not gated on the switch:** "with the switch off, Bless's Cast sends with no prompt"
  fails; **the hook bypassed:** the prompt's words fail; **focus on Cast:** "focus on Back" fails.
- **The greying not gated on `consumesSlot`:** Spirit Guardians' save greys, its check fails;
  **the attack greyed too:** Chromatic Orb's "rolled on the phone" fails; **the free path left out**
  (`src/features/rolling/hooks/use-table-rolls.ts:258-260` asking `sendsAlone` alone, as today):
  Fireball's damage isn't sent with Damage on its own off, its check fails.
- **The module marking only `AS_IS_KINDS` at format 2** (`scripts/sheet-rolls.mjs:48`, as at
  format 1 and before): Vine Lash's "Cast" check fails, "Used in Foundry" shown; **the app's
  server refusing picks on a marked use** (`src/utils/requests/checks.ts:446-455` as before): its
  request's `targets` check fails.
- **The area line drawn without `areaCheck`:** the `SKEW=059` run's "no such line" fails; **not
  drawn:** the plain run's line check fails.
- **`form` not sent** (seats' module part): `uses-e2e.mjs:2314`'s new words fail; under `SKEW=059`
  today's pass, proving the branch.

## Risks

- **Today's stand-ins under module 0.59.0.** A SKEW run loads the older scripts on today's
  `test/fvtt`, which have moved since the tag (item 118's chat messages, `test/fvtt/dice-core.mjs`;
  batch 20's kind, Place Template switch and retarget switch, off by default). The first
  `SKEW=059` run may meet a check that leans on module 0.60.0's or 0.61.0's work (items 99, 100,
  102, 158: `git log v0.59.0..60b3af0` in the module, 25 commits); each gets a `SKEW059` branch
  saying why, never a check dropped. The want is set once it passes.
- **The stand-in kind under `MIDI=1`.** Vine Lash goes through `dnd5eUse`, not Midi-QOL's
  stand-in, as the module routes any activity that isn't Midi's own; what Midi-QOL itself does with
  a kind it doesn't know can't be read here (its source isn't in the tree), and the table checks it.
- **Part 8b's level** rests on the fixture writing the effect's `flags.dnd5e.scaling` as dnd5e's
  own `beginConcentrating` does, which `cast.md`'s `heldLevelOf` reads; the stand-in passes it
  (`test/fvtt/activity5e.mjs:680`).
- **Thorin concentrates from part 8 on.** 8b leaves him concentrating on Conjure Animals at the
  4th, so a later part that opens its save reads the held line, not a slot row; part 9 casts its
  summoning, the spell's first activity, which is never held (`heldLevelOf`), and any later check
  of its save is written to the held line as built.
- **The suite's length:** `uses` gains a fourth run of about the plain one's length, about 950
  seconds in all, with every variant on one lane (`lanes.conf`'s rule). It may set the pass's tail;
  `regress.sh`'s 400 seconds a run holds today's runs, and a `TIMEOUT=` goes on the line only if a
  run's own time says so. If a timer trips beside two lanes, `uses` joins the `solo` line, as
  `toasts` and `quiet` are.
- **The switch's storage** is per device (`localStorage`); each page is a fresh context, so no part
  leans on another's switch. Part 8b turns Alice's off again before part 9.
- **A spell newly marked in a world** at format 2 gains Cast and Q12's row. None was found by
  reading (`activities`' enchantments, checks and forwards are used here; `uses`' and
  `world-030.mjs`' spells all are), but `cast`'s landing runs `activities`, `links`, `rolling`,
  `alone` and `organize` to see it.

## Overlaps with the other areas

- **`seats`, `cast`, `area`** each land their key in the seven lines above, in README.md's hello
  order (the three key-order lines in the app commit paired with the module commit that adds the
  key, the four stored lists in the app commit that adds it to `HELLO_ROLL_FLAGS`), and their flips;
  this lane adds the new parts and the `SKEW=059` branches after them.
- **`cast`'s stand-in `beginConcentrating`** (`test/fvtt/activity5e.mjs`), taking the data and
  asking `dnd5e.preBeginConcentrating`, and `heldLevelOf`'s reading, which 8b's fixture writes for.
  The `homebrew` kind asks nothing of `cast`: `uses-e2e` registers its own, by the name
  `in-foundry.mjs:130` uses.
- **`area`'s attack and damage targets under `DND5E6`** (`test/fvtt/activity5e.mjs`), which leave
  the alone e2e's empty `system.targets` checks as they are.
- **`area`'s `port.placeTemplate` and `midi-fake.mjs`'s switch,** off by default, which `uses`'
  Fireball (`:634`) and the `MIDI=1` runs must still pass.
- **`slots`** names no e2e break; its switch and prompt are checked here, their gate proved by the
  switch-off check.
- **Batch 19's e2e** (`endturn`, `encounters`, `toasts` T10) is merged into `regress.sh` and
  `lanes.conf` before this lane begins (README.md, "Lanes and order of work").

## Size

**M**, 1 to 1.5 days, as README.md has it: the seven moved checks with their areas, five new
`summons` parts or seats, four `uses` sections and a Fireball check, one new run with its branches,
about 23 new checks in `uses`' plain run and 11 in `summons`', the wants, two count lines and the
proofs.
