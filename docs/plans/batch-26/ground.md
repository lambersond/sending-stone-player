# The module's own tests on dnd5e 6.1.2, and the module kept off an older dnd5e

Part of [batch 26](README.md): items 186, 209 and 231. Files are the module's (fvtt-sending-stone)
and lines v0.64.0's, unless a file is said to be new; "D6" is dnd5e 6.1.2's own `module/`. It was
built as a throwaway and run on 2026-12-29, and tried again that day by a second reader, whose
changes are in what follows. **Ran** is what was run, **read** what was read. Nothing changes in the
app.

## 1. What the table has once this is built

Nothing new at a table on dnd5e 6.1. A Gamemaster who updates Sending Stone before the game system
is told what to do each time the world loads, wherever Foundry loads the module there at all;
nothing half-works, and no player sees a thing. And whatever else this release mends has been tried
on the messages dnd5e 6.1.2 itself makes.

## 2. Each thing

### The guard: an older dnd5e

**Who meets it.** A Gamemaster whose world still runs dnd5e 5 or 6.0 and who presses _Update_ on
Sending Stone. Today `module.json` names no game system (read), so 0.65.0 would load there and
half-work, as the other parts read and write what only 6.1 has.

**Instead, twice over.**

- `module.json` names `dnd5e` in `relationships.systems`, with `minimum` "6.1.0". Foundry's pages
  say that such a package "will not function before this version" and "will only install if the
  `compatibility` of the dependency is met" (read). What The Forge's updater then leaves in place,
  and what a world does in which the module was already on, **only a real Foundry can show**.
  `compatibility.verified` becomes "14.371"; `minimum` stays "14".
- The module looks for itself too. A new script, `scripts/dnd5e-release.mjs` (30 lines, Ground), has
  `dnd5eTooOld()` and `tellDnd5eTooOld()`. In `scripts/module.mjs`, `init` and `ready` each begin by
  asking the first, and the nine `Hooks.on` lines (:91-:101) move into `init`. So there no setting,
  no window and no other hook is registered, and nothing is sent (ran, on 5.3.3 and 6.0.5); on 6.1.0
  all is as before (ran). **The nine go first in `init`,** right after it has asked: today they come
  before all it registers, some of which has the same names (`dnd5e.renderChatMessage`,
  `dnd5e.restCompleted`, the hello delivered). So each hook's order stays v0.64.0's (ran);
  registered last, those three would turn over.

**What the Gamemaster reads,** in a notice that stays until it's closed and in the console, each
time the world loads (`lang/en.json`, `SENDINGSTONE.Notify.OldDnd5e`, after `Problem`):

"Sending Stone needs D&D Fifth Edition 6.1 or later. This world has 5.3.3, so nothing is sent to the
app. Update the game system; or to stay on 5.3.3, install Sending Stone 0.64.0, the last version
that works with it."

A player reads nothing. The app shows the campaign as "Offline" (read).

**What must not change.** `module.mjs` still registers its five seams as it loads, before any hook.
The module's `version` is never edited by hand. Under another game system our own script says and
stops nothing, so a module loaded there works as today. But Foundry's page on module development says
that naming a system keeps a module off in worlds of any other: **only a real Foundry can show it**.

**PROTOCOL.md.** Nothing is sent or taken anew. In `bridge.hello`'s table `system` (:1538) becomes:
"`{ id, title, version }` of the game system. Since module 0.65.0 the module is for D&D Fifth
Edition 6.1 and later: under an older one it sends nothing." What it says of other systems stays.

**README.md.** Lines 7-8 become: "It is built for D&D Fifth Edition (dnd5e) 6.1 and later: roll
messages carry the kind of roll, advantage, and the item, activity and targets involved. Under an
older dnd5e it sends nothing, and tells the Gamemaster so: Sending Stone 0.64.0 is the last version
for dnd5e 5." So "Chat and combat events work under any system." goes. Where README.md says how to
install (:1518), it says how 0.64.0 is put back, for which the notice has no room: by its own
address, `…/releases/download/v0.64.0/module.json`, and then locked, as its manifest names the
latest. The Layout gets the new script's row.

### One dnd5e, and it says which (209)

**Today (ran).** 109 of the 148 runs are on 5.3.3. A harness that never asks for `DND5E6` says 5.3.0
(`test/fvtt/stub.mjs:108`), takes 5.3.3's dice (`test/fvtt/paths.mjs:20`), and passes even in a run
meant for 6.

**Instead.**

- `test/pins.env` has one tag and SHA, `release-6.1.2` and
  `75750bf1b8bd79f8448af40495c8bb5c99f49551`, and `DND5E_DIR` alone names a checkout of your own.
- `paths.mjs` gives `DND5E`, the one root, and `DND5E_VERSION`, read from that checkout's own
  `system.json`; `stub.mjs` makes it the world's. So no run can be on another dnd5e than it says,
  and `harness-all.sh` and `run.sh` say it once, first: "dnd5e 6.1.2: /…/release-6.1.2".
- dnd5e's methods that the tests cut out of its files by line numbers (`createWithContents`,
  `updateBloodied`) are cut by name, in a new `test/fvtt/dnd5e-source.mjs`.
- **111 runs in place of 148,** and 112 with the one that [Midi-QOL's cards](midi-qol.md) bring: the
  108 different ones, each once, and three for the guard: `old-dnd5e` with `OLD=5.3.3`, `OLD=6.0.5`
  and `X=1`. `later-dice OLD_APP=1` and `midi-prompts OLD_MIDI=1` stay.
- `DND5E6`, on 388 lines of 36 files, is folded away by a small script. **The fold sets two traps
  (ran).** A harness whose dnd5e 6 half was a short twin that ended the run loses all that follows
  it: `effects.mjs:259`, `wildshape.mjs:2957`, `dishes.mjs:308`, `later-dice.mjs:716`. And what was
  switched off under 6 is dropped, though the lanes switch it on again: `typed.mjs:774`, :937, :980
  and :1219, `wildshape.mjs:4486`, `companions.mjs:899` and :1491, `in-foundry.mjs:1131` and :1145.
  All of these run again. Whoever folds anew compares each run's `ok` lines with 0.64.0's on 5.3.3.

### Cards that are dnd5e's own (186)

**Today (ran).** What the tests take for dnd5e 6's messages isn't: 56 of the 108 runs fail on cards
that are true to 6.1.2.

**Two ways were open, and the second is taken, mixed with the first.** Hand-made cards that copy
6.1.2 (797 lines) and a guard on them (380); or dnd5e's own code making the message. The second is
less code (the tests are some 650 lines shorter in all), a new dnd5e shows its own changes, and it
found what the hand-made cards hid (section 4).

- **The message** is dnd5e's own `ChatMessage5e` with its own model of its type (D6
  `documents/chat-message.mjs`, `data/chat-message/`), on a stand-in for as much of Foundry's data
  fields as they need: `test/fvtt/foundry-data.mjs`, new, 223 lines.
- **The guard on it:** a field that dnd5e's model has no place for, or changes, is said as the run
  ends, "NOT KEPT by dnd5e's usage message: system.x", and the run fails. It catches the module's
  own mistakes, not only the tests'.
- **The steps:** `test/fvtt/activity-own.mjs`, new, 107 lines, lends the stand-in activities dnd5e's
  own `use`, card, buttons, `rollAttack`, `rollDamage` and the rest (D6 `documents/activity/`). One
  that dnd5e renames stops the run: "dnd5e's … has no … any more".
- **What a use spends is dnd5e's own too** (ran): what a use is set to and what it spends
  (`_prepareUsageConfig`, `_prepareUsageUpdates`, a cost's `resolveCost`), which `activity5e.mjs`
  had by hand from 5.3.3's lines, are 170 lines fewer so. They show what the hand-made ones hid:
  dnd5e 6 works out a cost that may be nothing without throwing it (`hasZeroCost`), through the very
  wrapper by which [the rolls](rolls.md) turn the later dice on. No harm comes of it (ran).
- **"Visible to All" is on until someone turns it off,** on a save's and a check's button (D6
  `data/activity/save-data.mjs:38`, `check-data.mjs:29`), and so on the stand-ins': [asks](asks.md)
  tells the app of no other button. Of dnd5e's other switches that start on, none is left out
  (read).
- **Hand-made still:** actors, items and Midi-QOL. `Item5e` and `Actor5e` don't load without
  Foundry's canvas and sheets.
- **The browser suites use the same files,** by their link `e2e/fvtt`; a suite that builds its own
  `globalThis.Item` must stop doing so ([the browser suites](browser.md)).
- **For whoever adds a stand-in:** it never works out itself what dnd5e asks a method for. A mend
  tried on such a stand-in is not tried.

### What is kept of dnd5e 5: a moved world's old data, and other modules' cards

| What such a world still holds                                                                      | Where it is tried                                                                                                            |
| -------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| An effect with dnd5e 5's keys, such as `system.bonuses.abilities.save`                             | `typed.mjs`, every key by its old and its new name; the new alone on a form in `wildshape.mjs`                               |
| The three ways an effect names what it's from: a concentration, an item or its effect, an activity | `effects.mjs`, new                                                                                                           |
| A compendium's index in the old shape (`movement.walk`, `ac.calc`)                                 | `wildshape.mjs:3118` and :3136; the new shape in `summons.mjs`                                                               |
| A message of no dnd5e type, with `flags.dnd5e`                                                     | `outcomes.mjs:159`, `gmrolls.mjs:241`, `verdict.mjs:27`                                                                      |
| Another module's card with its buttons in its HTML                                                 | `outcomes.mjs:215`, `scenario.mjs:153`, `verdict.mjs:45`; Midi-QOL's own, with its Place Measured Template, `area-check.mjs` |

Nothing else of dnd5e 5 is tried any more: module 0.64.0 has its own 148 runs at its tag.

## 3. Tests

- `test/fvtt/old-dnd5e.mjs`, new, 52 lines, three runs. On 5.3.3 and 6.0.5: the notice word for
  word, once, `permanent`; no hook but `init` and `ready`, no setting, nothing posted when a message
  is made and a player connects; a player told nothing. On 6.1.0: the hello and a message are sent.
- `test/fvtt/effects.mjs`: the three ways an effect names what it's from. `test/pins-check.sh`: one
  moved tag, and that `paths.mjs` takes the version from the checkout. `test/import-layers.mjs`: the
  new script in Ground.
- **Turned over,** each only where 6.1.2 truly does otherwise: `scaling` is 0, not missing (uses,
  activities, in-foundry, feature-slots); `system.origin` is a message, not its id; Powerful
  Critical is `1d8 + 8 + 3` (attacks, outcomes); a card's buttons, targets and `concentration` are
  in `system` (activities, uses, enchant, targets, links, midi-prompts); a check's card sends `text`
  "" (activities); an ask can't hide its DC on dnd5e's own card (prompts:372); a death save's
  outcome is on its own card (rolls, typed); a condition is no effect (effects); every bonus has a
  new field (typed); the settings report has one row more, _Summary Chat Cards_
  (foundry-settings:81).
- **One not to turn:** Elven Accuracy's third d20, in `rolls.mjs`. The stand-in gives its flag where
  6.1.2 doesn't look (D6 `dice/d20-roll.mjs`); given in the roll's own options it's three dice, as
  before (ran).

## 4. What was tried

- **The whole list, one after another,** over the first tries' mends joined (ran): 110 of the 111
  pass, 3,034 cases, in about 20 minutes (the 148 took 27). The one that fails is area-check with
  Midi-QOL, which expects that a pick on another scene isn't on Midi's card; [the rolls](rolls.md)
  put it there and turn that line.
- **This part alone,** as a builder will have it: v0.64.0's scripts with the guard (ran). Of the 60
  plain runs 38 pass and 22 wait for another part. **This is the list that says it's right:**

| Part                                    | Harnesses that wait for it                                                                                                                  |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| [rolls](rolls.md)                       | rolls, uses, attacks, activities, typed, texts, crit-rules, dishes, later-dice, targets, in-foundry, dialog, transfers, effects, companions |
| [asks](asks.md)                         | prompts, concentration, companion-saves, hitpoints, chat6                                                                                   |
| [midi-qol](midi-qol.md), its small ones | summons (the armor classes in the lists of creatures), wildshape                                                                            |

- **The other 51, the runs with a switch** (ran): 17 pass and 34 wait, for the same parts. None of
  the 111 says `NOT KEPT`.
- **With the parts on top** (ran): every run of the list passes.
- **That a failure is seen (ran):** with `dnd5eTooOld` made to say no, `old-dnd5e` fails;
  `pins-check.sh` finds a pin written into `harness-all.sh`, and a `paths.mjs` that doesn't throw
  without its tag; a field mistyped in the module's own attack, a wrong key in a target or a button,
  text for a list, each fails its run. A type of message dnd5e doesn't have passes the guard, but no
  harness that reads the message.
- **A run that failed a busy machine:** later-dice with Midi-QOL and libWrapper gave an ask 50
  milliseconds to close. It gives 300 now, still far from the limits it tells apart (ran).
- **On reading alone:** all that Foundry and The Forge do by `module.json`; that `foundry-data.mjs`
  cleans data as Foundry does. `npm run test:setup` fetching 6.1.2 was not run.

## 5. Left out, and why

- dnd5e's own `Item5e` and `Actor5e`: they need Foundry's sheets and canvas.
- `transform5e.mjs`, `hp-core.mjs` and `enchant5e.mjs` stay ports by hand, so a new dnd5e shows
  nothing there; `test/README.md` says which of its files to read again when the pin moves. One rule
  had been left behind in this very move: which of a character's effects a form keeps goes by
  `system.origin` too since 6.0 (D6 `documents/actor/actor.mjs:3115`), so under Polymorph an effect
  of their own feat goes, where the port kept it (ran).
- Three runs at a time, for a third of the time: a slow machine then fails the runs that wait on a
  clock.
- dnd5e 5's branches in the module's scripts: the clean-up before 1.0.

## 6. Order, files, size and time

First and alone, as nearly every test file changes. A builder starts from the throwaway, which goes
on v0.64.0 as it lies, and the other parts' go on over it.

- **The browser suites' change goes in with this one,** in the same hour: from the new pins on no
  browser suite starts without it, as `e2e/env.sh:25` asks `pins.env` for the two old tags (ran).
- **Setting up:** `npm run test:setup` once in each checkout after the pin has moved, or `DND5E_DIR`
  for each run.

**Files:** `module.json`, `lang/en.json` (one line), `README.md`, `scripts/module.mjs`,
`scripts/dnd5e-release.mjs`; 65 scripts of `test/fvtt/`, five of them new; `test/import-layers.mjs`,
`harness-all.sh`, `dnd5e.sh`, `pins-check.sh`, `pins.env`, `test/README.md`; `CLAUDE.md` (sections
2, 5 and 8), `test/fvtt/THIRD-PARTY.md`, `.github/ISSUE_TEMPLATE/bug_report.yml:63`.

**Lines:** the module's scripts 45 in and 11 out, 30 of them the new one; tests some 2,600 in and
3,500 out; shell and pins 206 in and 221 out; the documents 73 in and 50 out. The app: none.

**Time:** an hour and a half before the other parts begin, the second reader and the browser suites'
change among it. The throwaway took an hour and twenty minutes.

## 7. What to look at in a real Foundry afterwards

- In the moved world: no notice, _Configure Settings_ has Sending Stone, and the app shows the
  campaign online.
- In a world still on 5.3.3, once 0.65.0 is out: does Foundry offer it there? Look, and don't press.
  Should it ever be in such a world, it says once, to the Gamemaster, what it needs, and sends
  nothing; the app says "Offline", and 0.64.0 is put back by its address ([the move](the-move.md),
  "Going back").
