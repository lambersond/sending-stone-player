# The app's browser suites on dnd5e 6.1.2

Part of [batch 26](README.md). Files are the app's (`e2e/` unless a path says otherwise) and lines
06800db's; the module's (`scripts/`, `test/`) are v0.64.0's; "D6" is dnd5e 6.1.2's own `module/`.
The suites were turned and run on 2026-12-29, for the first time on dnd5e 6.1.2. **Ran** is what was
run, **read** what was read.

## 1. What the table has once this is built

Nothing new to see. What it gets is proof, made in a real browser: that a phone does what the module
says on the dnd5e they will play on, and that the new app still serves today's table (module 0.64.0
on dnd5e 5.3.3) from the hour it's merged until the world is moved.

**What the first whole pass on 6.1.2 found (ran):** all that the suites ask of a phone it does there
as on 5.3.3. What failed was a fault known already, a card the suite writes by hand, the trial's own
set-up, or a line that expects dnd5e 5. One limit, known since the app's v0.20.0, showed itself
again (section 3, _Powerful Critical_). **A second reader tried to break this and couldn't
(2026-12-29):** none of the failures put down to the suites hides a fault of the product.

## 2. Each thing

### One dnd5e, and it's 6.1.2, whoever asks

**Today (ran).** A suite that never heard of `DND5E6` runs on 5.3.3's dice, in a world that says
5.3.0 (the module's `test/fvtt/stub.mjs:108`), and passes. That is 51 of the 83 different runs.

**Instead** they follow [the module's own tests](ground.md), whose `paths.mjs` gives one root,
`DND5E`, and its version as that folder's own `system.json` says it, and whose world says that
version. So no suite can be on other dice than its world says, and none needs to ask. `env.sh` names
one folder, `DND5E_DIR` or the module's pin. In `world-030.mjs` `DND5E6`, `system` and `dice6` go,
and dnd5e's `createWithContents` comes by its name, not by line numbers (:589-597).

### The list: 153 runs become 83

They run as today, by `npm run e2e`, all on the one dnd5e that the module pins: 83 runs in about 70
minutes on three lanes, in place of 153 in 95 (planned so by the lanes' own script).

- The 48 runs with an older module go, with `skew.sh`, `skew.conf` and what calls them
  (`rerun.sh:20`, `checks-cycle.sh:15`, `lanes/lanes-up.sh:27`), and the switch `MODULE` or
  `MODULE_DIR` in `env.mjs:7-8`.
- The 22 runs with `DND5E6=1` go, each a twin of one that stays. 63 plain runs and 20 with the
  stand-in Midi-QOL are left, of 64 suites.
- **One plain suite needs an older module without saying so (ran): `notesoffline-e2e.mjs`** starts
  its world on module 0.33.0 and stops at once without it. Its part 10 (:151-175) becomes two notes
  made with Foundry open: 44 checks instead of 47, and all pass (ran).

### What asks which dnd5e, or which module, runs

13 suites hold blocks shut or opened by `DND5E6`: parts left out as "off on dnd5e 6" (help,
cookbook, laterdice and typed among them), and short twins of parts. With what [the rolls](rolls.md)
turn on, the parts run on 6.1.2 and the twins say the same twice. **Every part so opened passes**
but for the lines below (ran).

Then what can't run any more goes: about 1,550 of 55,800 lines, in 34 suites, by a script that takes
every `DND5E6` as true and every `SKEW` as false, with 96 names that nothing reads any more. **That
nothing else went with them is checked (ran):** each suite before and after, put through one
minifier with those names set, differs only in the lines changed on purpose.

### Lines that expect dnd5e 5

Nobody at a table meets these: dnd5e 6 keeps in a message's `system` what dnd5e 5 kept in its flags
and its HTML, so a line that reads the old place fails though the phone is right. **61 checks of 15
suites, of the 5,851 that the list asked for.** What they ask instead:

- **for a card's HTML,** the button in `system.buttons[]`, whose `dataset.dc` is a number;
- **for dnd5e's flags,** `message.type` for the kind of roll, `system.item`, `system.activity`,
  `system.targets[].actor`, and `system.origin?.id`, as `system.origin` gives the message itself. A
  roll's bonus is set where 6.1.2 reads it, such as `system.rolls.ability.save.bonus`;
- **what dnd5e 6 does otherwise:** damage rolled from a description names no item; a death save is
  one card, whose `system.outcome` says "revive"; total cover is a miss (results:247); a use at its
  own level has a `scaling` of 0; the settings list has "Summary Chat Cards" too;
- **what this batch turns on or takes away:** `ask` is among the kinds the app keeps, and a
  message's `system` is null but with Gamemaster-only details on ([asks](asks.md)).

13 worlds carry a stand-in `dnd5e.registry.messages`, in whose place the module's tests put dnd5e's
own, and 13 suites their own `globalThis.Item`, which breaks dnd5e's own activities: both go.

### Messages a suite makes by hand

feedback, gm, layout and results write some of dnd5e 5's messages. No 6.1.2 world makes one: dnd5e
turns the old ones into its own kinds as the world is moved. So they're written as 6.1.2's own
kinds, and Midi-QOL's cards as [its chapter](midi-qol.md) has them from Midi's own notes.

### The old pair: the new app with module 0.64.0 on dnd5e 5.3.3

Everyone is on it from the hour the app is merged until the world is moved, and again after a return
to a backup. **How it is held:** today's suites already say what 0.64.0 on 5.3.3 does. So they are
kept as they are at 06800db and laid over the new app; nothing of them is committed again:

```
git worktree add --detach ../old-pair <the app's commit> && cd ../old-pair
git checkout 06800db -- e2e && mkdir -p e2e/.out && npm ci
grep -v '^run .*\(SKEW=\|DND5E6=1\)' e2e/regress.sh > e2e/.out/runs.sh
export SENDING_STONE_MODULE=<the module at v0.64.0, its npm ci and test:setup done>
REGRESS=$PWD/e2e/.out/runs.sh flock -o e2e/.out/e2e.lock npm run e2e
```

The `grep` keeps the script's own lines, one of which names the same words: without it a suite's
plain run and its run with Midi write one log (tried).

**Before the merge the 14 runs that reach what the app changes** (help and cookbook, and plain and
with Midi laterdice, typed, results, prompts, companionsaves and feedback), 26 minutes on one slot,
and again for each release of the app until the world has moved; and all 83 once, 56 minutes, where
the machine has nothing else to do.

**Ran, all passing:** results and prompts, both ways, feedback plain, cookbook, and companionsaves
with Midi, over the joined app; help, and laterdice both ways, over an earlier one. Not run yet:
typed, both ways, companionsaves alone, and feedback with Midi.

## 3. What failed, and why

In the first pass, the lines above turned. Each was opened, in the code and in the log.

- **A feature's own roll pressed in the app** (Fey Omen's 1d4 + 3, uses:1216) is posted at whatever
  the Gamemaster has targeted at that moment. The module is wrong; [the rolls](rolls.md) mend it,
  and over the joined parts the line passes (ran).
- **Who saved on a Midi-QOL card isn't told** (feedback and results, with Midi). The suite's
  hand-written card of Midi 14.0; in the product it's what [Midi-QOL's chapter](midi-qol.md) mends.
  With the cards as that has them, all of both pass (ran).
- **A known limit** (links:1190-1212; the app's CHANGELOG.md says so at v0.20.0): with _Powerful
  Critical_ on, damage pressed in the **description** of a weapon whose critical hit adds dice
  (Savage Attacks, Brutal Critical, or a greataxe's own +1d6) offers no "Critical hit" on the phone;
  on 5.3.3 it threw `2d12 + 4 + 12 + 1d6`. dnd5e 6 adds the first dice's whole most once for each
  die more (D6 `dice/damage-roll.mjs:208-215`), for which the module has no word. The weapon's own
  Damage still makes the critical hit. Left as it is (item 233).
- **toasts:765, :843,** two checks that watch the clock, with other suites beside it. Run alone it
  passes, all 161 (ran).
- **Lines turned wrongly or not yet,** in ten suites: mended, and all pass (ran).

## 4. What was tried

- **The whole list once (ran): 82 of the 83 runs ended, 69 with every check passed,** 5,809 checks
  in all. With what was mended since, each of the 83 has passed on 6.1.2 at least once.
- **What this batch will be (ran):** the turned suites over all parts joined, the app's own and the
  module's. The whole list was begun over them on 2026-12-29. When this was written 60 of the 83
  runs had ended, 58 with every check passed. The two others are typed, plain and with Midi: the
  suite turned Elven Accuracy off in a place that 6.1.2 doesn't read. It's mended, and to be run
  again.
- **Which dnd5e it was (ran):** the second reader's own runs noted dnd5e's files as they were
  loaded, some 80 a run, none of another release. 13 suites whose game posts no card (campaigns,
  conditions, favorites, favres, gm, gmerr, late-setup, layout, organize, sheet, step1 to step3)
  load none of its dice: of 6.1.2 they show no more than the characters written by hand in them.
- **That first pass beside batch 25's on 5.3.3 (ran):** of 5,670 lines the checks say, 156 say
  another thing (a message's kind, `ask`, ids, times, dice), none of them a fault. Of 1,973 pictures
  39 are of another size, each explained. Of 1,109 commands 40 weren't made, each for the game's own
  reason (gone, changed, no slot), none for being on dnd5e 6.
- **On reading alone:** that nothing else in `e2e/` reads the older modules' files.

## 5. Left out

No suite is written anew: what the other parts mend is held by the module's own tests, and here by
uses:1216. Joining the suites' own worlds on `world-030.mjs` is a clean-up for v1.0, as is
`feedback-e2e.mjs`'s `OLDAPP`. **So are the characters 19 suites and `world-030.mjs` still write in
dnd5e 5's shape** (a list of conditions, speeds outside `movement.speeds`, a rarity in one word):
they pass since the module reads both, so of 6.1.2 they say nothing there. Two are turned, step2 and
conditions, and no fault came up. The rest go with the reading of the old shapes.

## 6. Order, size and time

1. **With [the module's own tests](ground.md), in the same change:** the suites as they stand in the
   joined trial, 65 files, 1,947 lines in and 3,977 out, over 1,000 of each only comments. All 64
   worlds must come up.
2. **The whole list on three lanes** over all parts joined, about 70 minutes; what fails is sorted
   and mended.
3. **After a later change,** the suites it touches; and the whole list once more on the commit that
   is to be merged, 70 minutes.
4. **The old pair,** its 14 runs, when the app's change is finished, 26 minutes; or all 83, 56.

What's left to build is small, 15 to 45 minutes, since the suites are turned and joined. The rest is
the machine's time: about three hours, two of them with nothing else running.

The suites say nothing of the real Midi-QOL 14.7, of Foundry's own chat, or of a world moved from
5.3.3: what to press there is in each part's own chapter.
