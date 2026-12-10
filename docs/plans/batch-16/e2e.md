# Batch 16, `e2e`: items 108 and 120

Planned on 2026-12-08 (Eastern), from the app at b3b1d5b and the module at 6ff963e, both on
`claude/dazzling-dirac-m8cq54`. Two flaws of the e2e's own checks. Nothing in the app's source, the
module, its stand-ins or `PROTOCOL.md` changes, and nothing a player or a Gamemaster sees, sends or
presses changes: the area changes three suites (`alone`, `uses` and `midi`) and the e2e's
documents, and ships with the app's next deploy (with module 0.60.0's batch, as the other areas
change the module). Every name, path, line and count below was read at the head; where the head
differs from an item's words, it says so. Nothing was run in planning: what each fix rests on was
read, and the dice's odds were worked out exactly.

## The items

**Item 108, "e2e's first focus in alone part 17's picker, under load"** (`ROADMAP.md:909-919`).
Part 17 of `e2e/alone-e2e.mjs`, its deferred "as it opens, focus on the chip picked in its first
row", can find focus on the Spend switch. `openPicker` takes the picker as ready once a look at it
shows two levels, but the focus it reads was given as the picker opened, on the page's sheet from
before Thorin's 2nd-level slot reached it: one level, so no row of levels, and the switch takes
focus. Seen under load in the plain, `MIDI=1` and `DND5E6=1` runs, and listed in `e2e/README.md`'s
known load races; batch 10 saw it twice and passed it in four other load runs. The item's own fix:
close and reopen the picker once the sheet with both levels is in, before its first look.

**Item 120, "uses MIDI=1's Fireball check counts below 0 HP"** (`ROADMAP.md:951-967`).
`e2e/uses-e2e.mjs`'s "Midi has the goblins save, and applies the damage" wants the goblin at its
40 HP less all of Alice's nine d6 for Fireball at 4th level, with no floor, where the Midi-QOL
stand-in, like Foundry, stops at 0. So it fails whenever the dice come to 41 or more, 3.9% of runs,
loaded or not (batch 11's final pass with 41, batch 15's transform pass with 41 again); probes found
the hit points set 278–586 ms before the app marked the damage done, so no wait mends it. The item's
fix: expect `Math.max(0, gobBefore - fireTotal)`, and, to keep the amount exact at 0, check that
`midi.applied` since the cast is `fireTotal` for `tok-goblin` and half for `tok-hobgoblin`, naming
both hit points in the message. `e2e/midi-e2e.mjs`'s "saved with 19 + 1, Thorin takes half…" has
the same flaw for its 40-HP goblin shaman under Fireball's 8d6. Proof: with Fireball's d6 fixed at
sixes, the old check fails every time and the new one passes, with `RETRY=0` under load; then
runs with random dice. No product change.

**What the owner said of them:** both were set in batch 16 on 2026-11-30, among "fixes to the
harness and the e2e alone" (`ROADMAP.md:635-640`), and the owner's "Start on batch 16" after
v0.59.0's release begins it. The owner's file of words and answers says nothing more of either, and
no earlier answer bears on them.

## What happens now

### At the table

**Damage on its own's picker (item 108's subject).** With the cog's "Damage on its own" on, a
player taps a damage chip that has something to choose or spend, such as Burning Hands' "3d6, goes
to the table on its own", and the use picker opens titled with the action: its lead ("Its damage
goes to your Gamemaster's game on its own…"), an "At level" row of chips where the spell has two or
more levels with slots, the Spend switch, and Roll damage. As it opens, focus goes to the first row
of chips' one Tab stop, the level picked, or to the switch where there is no row
(`src/features/sheet/components/use-picker/alone-choices.tsx:56-63`, `:100-107`). The modal gives
that focus once, after the browser's own first focus, as it opens
(`src/components/modal/modal.tsx:36-39`, from `initialFocus`, `use-picker.tsx:99-101`, `:119`).
A row of levels is drawn only for two or more pools (`use-picker/utils.ts:213`, `:217`), each pool
read from the page's current sheet on every render (`use-alone-choices.ts:26`, from the row as the
sheet has it now, `character-pane/use-picking.ts:191-219`, whose comment names this very case: "a
slot the Gamemaster gives brings the plan of that level"), so a poll that brings a second level
while the picker is open draws the row there, and focus stays where it was given. That is right for
a player: nothing moves focus under them as the page reads the table every 3 seconds
(`src/constants/polling.ts:2`, `src/features/table/hooks/use-table-view.ts:36`). Jest pins the
focus a picker opened with the row gives (`use-picker.alone.test.tsx:361-367`) and with none
(`:300-301`). The Gamemaster's seat draws the same picker, in their words. Closed by Escape, the
picker gives focus back to the chip it was opened from (`use-picking.ts:65-74`, `:220-224`).

**Midi-QOL's damage (item 120's subject).** Under Midi-QOL, a spell cast from the app at targets
who save has its damage follow with no tap, from Alice's dice; Midi applies it, all of it to a
target that failed its save and half to one that made it, and the tray says "At the table: N".
Hit points stop at 0: dnd5e's `applyDamage` clamps the change so the value never drops below 0
(the module's `.cache/dnd5e/release-5.3.3/module/documents/actor/actor.mjs:735`, and
`release-6.0.5/…:800`), read, not tried; Midi's own source isn't on disk, and its stand-in does
the same (`test/fvtt/midi-fake.mjs:1034`).

### Item 108 in the suite, read at the head

- Part 17 (`e2e/alone-e2e.mjs:1225-1608`, run where `CHOICES`, so in the plain, `MIDI=1` and
  `DND5E6=1` runs, not with modules 0.35.0 or 0.40.0) gives Thorin a 2nd-level slot in step 1
  (`:1248-1250`), then waits until the app's own table, read by the suite's `call()`, has Burning
  Hands' plan at 2nd (`:1252`). That is the server's view, not the page's: the page hears of it at
  its next poll.
- Step 2 opens the picker with `openPicker`, ready once a look finds two chips in the "At level"
  row (`look.rows['At level']?.length === 2`, `:1268`). `openPicker` (`:385-400`) clicks the chip,
  waits for the dialog, takes one look (`pickerLook`, `:350-376`), and returns at once if it's
  ready; if not, Escape, wait for it to close, wait 1 s, and again, for up to 20 s.
- Then `opened = await pickerLook(handsPicker)` (`:1270`), and a deferred check, "as it opens,
  focus on the chip picked in its first row", that `opened.focused` starts "1st Level" (`:1280`),
  counted with the other deferred checks at the end (`:1610-1614`).
- The race is as the item says. If the picker opens on the sheet from before the slot, with one
  level, focus goes to the switch; if the poll bringing the slot then lands before `openPicker`'s
  one look, the row is drawn in the open picker, the look is ready, and `opened.focused` is
  "switch Spend a 1st-level spell slot". Under load, Playwright's round trips widen the gap between
  the opening and the look.
- **Where the head differs from the item:** batch 15's item 123 made each chip row a radio group
  with one Tab stop (`use-picker/chip-row.tsx:33-62`, `chip.tsx:31-40`), and item 141 moved its
  arrow keys to `src/utils/arrows.ts`. Re-read against that, part 17 holds: `pickerLook` reads each
  fieldset's `[role=radio]` chips (`:357-361`), and the first row's stop is its chosen chip
  (`stopOf`, `src/utils/arrows.ts:37-39`), "1st Level, 2 slots left" in step 2, so the deferred
  check's `/^1st Level/` is still what the picker gives; no step of part 17 presses Tab or an
  arrow. `alone-e2e.mjs` itself didn't change in batch 15 (its last change, e5b4f29, is batch 10's),
  and all three runs met their wants in batch 15's final pass. The item's `openPicker`,
  "two levels" readiness and Spend switch are as it says.
- Step 3's `openPicker` (`:1315`) waits for "2nd Level, 0 slots left" and reads no first focus.
  wildshape's `openPicker` (`e2e/wildshape-e2e.mjs:392-398`) is another function and reads none.
  Step 5b's first focus (`:1387`, "focus on the mode picked") is on a weapon's modes, which the
  sheet has from the start: no poll changes them.

### Item 120 in the suites, read at the head

- **uses, `MIDI=1`.** The foes are made by `foe()` at 40 HP (`e2e/uses-e2e.mjs:449-455`); the
  hobgoblin makes its saves (`:464`). Fireball is cast at 4th at the goblin and the hobgoblin
  (`:615-620`), `gobBefore` read just before (`:619`); its nine d6 follow from Alice's page
  (`:630-634`). Under `MIDI=1` (`:635-642`) the check at `:638-639` wants
  `hp(goblin.actor) === gobBefore - fireTotal` and
  `hp(hobgoblin.actor) === 40 - Math.floor(fireTotal / 2)`. The stand-in applies the damage in
  `WorkflowState_AllRollsComplete` (`test/fvtt/midi-fake.mjs:1019-1039`):
  `hp.value = Math.max(0, hp.value - amount)` (`:1034`) and
  `midi.applied.push({ target: token.id, amount })` (`:1035`, the list declared at `:133-134`), the
  amount the whole total for a target that failed and half for one that saved. The chance that
  nine d6 come to 41 or more is 3.918%, as the item says. The hobgoblin takes at most 27, so it
  never reaches 0.
- **midi, `MIDI=1`.** Thorin, 44 HP (`e2e/midi-e2e.mjs:241-245`), with two 1st-level slots (none
  under `SKEW`) and two 3rd-level ones, none higher (`:251-254`), casts Fireball at 3rd, 8d6
  (`:255-258`), at the goblin shaman, 40 HP (`:297`), and at himself (`:840-849`). Midi rolls the
  damage before it asks the saves: the use returns once its workflow waits for its damage (the
  module's `scripts/command-uses.mjs:1491-1496`, `:1509-1511`), the app throws the eight d6 from
  Alice's page and sends them, and only once they are rolled does the workflow go on to its saves
  (`WorkflowState_WaitForDamageRoll` to `WorkflowState_WaitForSaves`,
  `test/fvtt/midi-fake.mjs:915-974`, after Midi's `Workflow.ts`; read, not tried). So the d6 are
  thrown before his save is asked (`:852`). Midi asks it on the phone, answered with a fixed 19
  (`:861-863`), and rolls the shaman's itself through `test/fvtt/midi-saves.mjs`, a d20 + 2 against
  DC 15, so it fails about three times in five (read, not tried). The check at `:873-874` wants
  `hp(goblin) === goblinBefore - (goblinSaved ? half : fireTotal)` with no floor. The chance that
  eight d6 come to 41 or more is 0.379%; with the save failed three times in five, the check fails
  about once in 440 runs. Thorin takes at most 24 of his 44, and nothing before hurts him or the
  shaman (the shaman's spells, `:371-376`, and the OverTime turns, `:783-833`, ask saves and
  checks alone; the Ember Axe's picker is opened and closed, `:577-585`): never 0. Its `SKEW=026`
  run ends inside `if (SKEW)` (`:489-512`, `process.exit(0)` at `:511`), before the Fireball.
- **Where the head differs from the item:** the hobgoblin's starting hit points are a literal 40
  in the check, not read before the cast as the goblin's are; `same` is declared in `uses-e2e.mjs`
  only at `:1234`, after the check, so the check can't call it (a `const` read before its line
  throws); and the midi check's odds, which the item doesn't give, are about 0.2% a run.
- **No other check has the flaw.** Every e2e check of hit points after damage was read: attacks'
  goblin, 30 HP less a d8 + 3 (`e2e/attacks-e2e.mjs:385`), rolling's goblin, 60 HP less at most 20
  (`e2e/rolling-e2e.mjs:485`), uses' ogre, 40 HP less Chromatic Orb's 3d8 (`uses-e2e.mjs:1066`),
  and constant's 3 (`e2e/constant-e2e.mjs:360-361`) can't reach 0. The stand-in marks no one
  defeated at 0 (`isDefeated` is a stub field, `test/fvtt/stub.mjs:189`), and no later check in
  either suite reads the goblin's hit points, so a goblin at 0 changes nothing after the Fireball.

### What the e2e's documents say now

`e2e/README.md:194-207` lists "a known miscount and a known race": uses `MIDI=1`'s, with its 3.9%,
and manualdice's. `:209-231` lists "four known load races", alone's last (`:226-231`, item 108).
`e2e/regress.sh` wants: alone 126, 133 under `MIDI=1`, 126 under `DND5E6=1`, 7 with module 0.35.0
and 7 with 0.40.0 (`:208-211`, `:215`); uses 196, 194 under `MIDI=1`, 141 with 0.42.0
(`:71-72`, `:76`); midi 70 under `MIDI=1`, 10 with 0.26.0 (`:79-80`). `e2e/README.md` counts 63
suites and 150 runs.

## The plan

### At the table

Nothing changes. No product code, no stand-in and no want changes.

### `e2e/alone-e2e.mjs` (item 108)

`openPicker` (`:385-400`) returns only a picker opened after a look at an earlier opening showed it
ready: once a look is ready, it closes the picker and opens it once more, with no wait, and returns
that opening if its look is ready too. The page's sheet never goes back, so the second opening is
drawn from a sheet that already has what `ready` wants, and every focus it gave as it opened was
given there. Its doc comment says so, naming item 108. In outline:

```js
async function openPicker(who, rowChip, title, ready = () => true) {
  const picker = pickerOf(who, title)
  const end = Date.now() + 20_000
  // Whether the last opening's look showed the page's sheet with what it's to show.
  let had = false
  for (;;) {
    await rowChip.click()
    await picker.waitFor({ timeout: 10_000 })
    const now = ready(await pickerLook(picker))
    if ((had && now) || Date.now() > end) return picker
    had = now
    await who.page.keyboard.press('Escape')
    await picker.waitFor({ state: 'hidden', timeout: 10_000 })
    if (!now) await wait(1000)
  }
}
```

- Both callers take it: step 2 (`:1268`), whose first focus it settles, and step 3 (`:1315`), which
  reads none and loses nothing by one more opening (its picks and switch start afresh each time it
  opens, and the switch is kept on the device).
- After 20 s it still returns what it has, as now, for the checks after it to say what they see.
- No check is added or removed, so alone's wants stay 126, 133 and 126.

### `e2e/uses-e2e.mjs` (item 120)

At the Fireball (`:619-639`):

- Beside `gobBefore` (`:619`), read `hobBefore = hp(hobgoblin.actor)` and
  `appliedFrom = MIDI ? midi.applied.length : 0`, as `effectsBefore` is read at `:922`.
- The check at `:638-639` becomes one check, its message opening with the same words, so that
  `e2e/README.md`'s and earlier logs' quote of it still finds it:
  - the goblin at `Math.max(0, gobBefore - fireTotal)` and the hobgoblin at
    `Math.max(0, hobBefore - half)`, with `half = Math.floor(fireTotal / 2)`: floored on both, so
    the check states Midi's rule, not this suite's numbers;
  - and `midi.applied.slice(appliedFrom)`, as `[target, amount]` pairs sorted, equal to
    `[[goblin.token.id, fireTotal], [hobgoblin.token.id, half]]`, compared by `JSON.stringify` as
    its neighbours compare (`:622`), not `same` (see above): the amount stays exact at 0, the
    order the stand-in walks its targets in doesn't matter, and no one else was hit;
  - the message: "Midi has the goblins save, and applies the damage: N to the goblin, which failed
    (`gobBefore` → its hit points now), half to the hobgoblin, which made it (`hobBefore` → its
    hit points now); applied […]", the applied pairs as read.
- "No one else is hurt" (`:640`) stays as it is. The plain run's branch (`:642-647`) is untouched.

### `e2e/midi-e2e.mjs` (item 120)

At Thorin's Fireball (`:845-874`):

- Beside `thorinBefore` and `goblinBefore` (`:845-846`), read `appliedFrom = midi.applied.length`
  (the suite always has Midi; `midi` is imported at `:186`).
- The check at `:873-874` keeps its opening words and becomes: Thorin saved; Thorin at
  `Math.max(0, thorinBefore - half)` and the shaman at `Math.max(0, goblinBefore - shamanTakes)`,
  `shamanTakes` being `half` where it saved and `fireTotal` where it failed; and
  `midi.applied.slice(appliedFrom)` as sorted pairs `same` as
  `[[tokens.goblin.id, shamanTakes], [tokens.thorin.id, half]]` (`same` is at `:59`). Its message
  names both hit points before and after, and what was applied.
- Its `SKEW=026` run ends before this (`:489-512`): untouched.

### `e2e/README.md`

- `:194-207`: "A known miscount and a known race" becomes "A known race", manualdice's alone, its
  words made singular ("not caused by the lanes; it failed once and passed when rerun"); the uses
  `MIDI=1` entry goes. "If a run fails only in lanes…" stays.
- `:209-231`: "Four known load races" becomes three; alone's entry (`:226-231`) goes.
- Under "Moments the suites had wrong under load", a new entry (v0.60.0, item 108): a focus a
  dialog gives as it opens is read from one opened once the page has the sheet the check wants;
  alone's `openPicker`, once a look shows the picker ready, closes it and opens it once more, since
  a poll that lands while it's open changes what it shows but not where it put focus.
- Counts unchanged: 63 suites, 150 runs.

### `e2e/regress.sh`, `e2e/lanes/lanes.conf`, `e2e/skew.conf`

No change. Every want stays: no check is added or removed. The reopen adds about a second to two
of alone's openings, well inside its 801 s in `lanes.conf`. No skew run is added: an older module
changes nothing either fix reads (the floor is the stand-in's, and part 17 runs only from 0.41.0).

### No new script, component, hook, type or constant

Nothing in `src/`, the module's `scripts/` or `test/fvtt/` changes, so no layer in
`test/import-layers.mjs`'s `LAYERS` and no README Layout row.

## Protocol and older versions

Nothing is sent or taken that wasn't. `PROTOCOL.md` gains nothing. An older app with module 0.60.0,
and this app with an older module, back to 0.22.0 in `e2e/skew.conf`, behave exactly as before;
the skew runs of the three suites (alone with modules 0.35.0 and 0.40.0, uses with module 0.42.0,
midi with module 0.26.0) reach neither changed check and keep their wants.

## Calls made in planning

1. **108 is fixed in the suite, not the product.** A picker gives focus once, as it opens, and a
   poll that adds a row while it's open leaves focus where it was. Moving focus to a row a poll
   draws would move it under a player mid-choice; and Jest already pins what the picker gives as it
   opens, with a row and without. The e2e must read the focus a picker gave with the rows there.
2. **The reopen lives in `openPicker`, for both its callers, not only in step 2.** One place says
   what "opened once the sheet is in" means; step 3's comment already tells of a picker opened on
   the sheet from before a change, so the same guarantee fits it. A reopen at step 2 alone would
   leave the helper's name promising less than its callers assume.
3. **Readiness is read from the picker, not from the app or another tab.** The suite's `call()`
   reads the server's table, which the page may not have yet; the Spells tab's slot counts would
   add a tab switch and its own wait. Only a look inside the page's own picker shows the page's
   sheet.
4. **No wait before the reopen, and the reopen's look must still be ready.** The sheet only moves
   forward, so the second opening is ready at once; requiring it keeps the helper honest if it ever
   isn't. The 1 s wait stays only between openings that weren't ready. The page hears the close in
   the dialog's `close` event (`modal.tsx:52-54`), which the browser queues as Escape closes it,
   so before `picker.waitFor({ state: 'hidden' })` can see it gone; Playwright's click then waits
   for the chip to hold still over two animation frames before it lands, and the queued event runs
   first (read, not tried; under Risks).
5. **120 keeps random dice in the committed suites; the fixed dice are for the proof alone.** The
   suites are built on Alice's dice reaching Foundry as thrown, and the item asks for runs with
   random dice after the proof. A committed `SIXES=1` knob would need a run of its own, a want and a
   count in `e2e/README.md` for a case the amended check now covers whatever the dice, as items 142,
   143 and 146 were proved by patches never committed.
6. **One amended check each, not a new one.** The hit points and what Midi applied are one fact,
   that Midi applied the damage as the rules say; one check keeps every want and the FAIL line's
   opening words, which `e2e/README.md` and older logs quote.
7. **The floor on every target, though only the 40-HP one that fails can reach 0.** The check then
   says how Midi applies damage, not what these numbers happen to allow, and holds if a foe's hit
   points change.
8. **`midi.applied` compared as sorted pairs, exactly two.** Its order is the order the stand-in
   walks its targets, which nothing promises; exactly two also says no one else was hit.
9. **`hobBefore` read like `gobBefore`.** The literal 40 would silently go wrong if an earlier part
   ever hurt the hobgoblin.
10. **midi's check is fixed though it fails about once in 440 runs.** It is the same flaw, the item
    names it, and the change is a few words.

## Questions for the owner

None. Both are flaws of the e2e's own checks, set by the owner in batch 16 as "fixes to the harness
and the e2e alone"; nothing a player or a Gamemaster sees or may do changes.

## Tests

### Jest

None: no app source changes. The picker's focus as it opens stays pinned where it is
(`use-picker.alone.test.tsx:300-301`, `:361-367`).

### The module harness

None: no module script or stand-in changes, and this area changes no count in `test/README.md`
or the module's `CLAUDE.md`. The batch does: the commands area's new harness makes them 58
harnesses and 144 runs (its plan), where they read 57 and 143 at the head.

### The e2e, by suite

- **alone**, its three runs with part 17: plain 126, `MIDI=1` 133, `DND5E6=1` 126; its `SKEW=035`
  and `SKEW=040` runs, 7 each, don't reach part 17. Wants unchanged.
- **uses**: plain 196, `MIDI=1` 194, `SKEW=042` 141. Only the `MIDI=1` branch's check changes.
  Wants unchanged.
- **midi**: `MIDI=1` 70, `SKEW=026` 10. Wants unchanged.
- `node --check` on the three edited suites before any run (ESLint ignores `e2e/**`,
  `eslint.config.mjs:477-478`).
- `e2e/README.md` keeps 63 suites and 150 runs.

### How each fix is proved

Each proof patch is made in the build's scratch worktree and never committed. Each is run with
the old check, then the new one, each time in a targeted lanes pass with `RETRY` unset (0), so the
three suites load the machine together: `ONLY=alone,uses,midi BUILD=0 flock -o e2e/.out/e2e.lock
npm run e2e`.

**Item 108, the sheet's second level held back.**

- The patch holds the page's reads of the table: before step 1's change (`:1248-1250`), Alice's
  page routes its `…/sheet-thorin/table?…` reads (the page's polls, `use-table-view.ts:36`; the
  suite's own `call()` reads, `e2e/world-030.mjs:1039-1045`, carry no query and pass) into a list,
  held. It matches them by a function of the URL (its path ends `/table` and it has a query), not a
  glob, so that no glob's reading of `?` decides what is held.
- In `openPicker`, between the first `picker.waitFor` and its first look, at step 2's call alone
  (step 3's runs unpatched), the patch notes that the picker opened with no "At level" row (the
  race set; if a poll beat the hold, it says so, and the run is repeated), lets the held reads
  through, and waits until the open picker shows both levels. The same patch sits at the same seam
  in the old and the new `openPicker`.
- Old check: `openPicker` returns at its first look, `opened.focused` is "switch Spend a
  1st-level spell slot", and "FAIL (deferred) - as it opens, focus on the chip picked in its first
  row" and "every check made at the end holds (1 not)" fail: 124, 131 and 124 of the three wants.
- New check: the look is ready, the picker is opened again, focus is on "1st Level, 2 slots left":
  126, 133 and 126, exit 0.

**Item 120, Fireball's d6 fixed at sixes.**

- **uses `MIDI=1`:** the patch, under `MIDI` alone, fixes Alice's page's dice at sixes from just
  before the cast (`:620`) until its damage has followed (`:630`):
  `page.evaluate(() => { globalThis.__random ??= Math.random; Math.random = () => 5.5 / 6 })`, then
  `unforce()`, as `forceD20` (`:559-560`) fixes a d20 (a die is `floor(random × faces) + 1`, as
  alone's `force(alice, 6, 4)` throwing `[4, 4, 4, 4]` shows, `alone-e2e.mjs:1289-1297`). Nine
  sixes, 54: the old check wants the goblin at −14 and finds 0, FAIL, 193 of 194; the new one wants
  0, 54 and 27 applied, and the hobgoblin at 13, 194 of 194. The plain and `SKEW=042` runs go
  with random dice, at 196 and 141.
- **midi `MIDI=1`:** the patch moves `forceD20(page, 19)` from `:861` to just before the cast's
  tap (`:849`), and `unforce(page)` from `:863` to just after the damage is read (`:867`). The
  eight d6 are thrown after the cast and before his save is asked (above, under "Item 120 in the
  suites"), so fixed dice begun at `:861` would come after them: they would fix his d20 alone, and
  the old check would pass the proof in most runs, proving nothing. The draw that makes a 19 on a
  d20, 0.925, makes a 6 on a d6, so the damage is 48 and his save still 19 + 1. And it has the
  shaman fail its save, with a cover of −30 to its Dexterity save
  (`midiSaves.cover.set(tokens.goblin.id, -30)` before the cast, read at
  `test/fvtt/midi-saves.mjs:504`; read, not tried: if the shaman still saves, the run says "half,
  saving" and is repeated without it, as it fails three times in five). The old check wants the
  shaman at −8 and finds 0, FAIL, 69 of 70; the new one wants 0, 48 applied to it and 24 to
  Thorin, at 20, 70 of 70. Each run's FAIL or ok line names 48, which shows the fixed dice took.

**Then with random dice.** With the patches gone, the same targeted pass twice, every run at its
want, with `RETRY` unset; then the batch's whole regression (`npm run e2e`, `RETRY` unset), 150 runs
at want. Item 108's race showed in two of batch 10's six load runs, so two clean passes are
evidence, not proof: the held-read patch is the proof. Item 120's failing case, 3.9% of runs, is
shown by the fixed one.

## Documents

- **CHANGELOG.md, `## v0.60.0-rc`, Maintenance, the end-to-end suites' entry:** "`alone`'s
  `openPicker` opens the picker once more after a look shows the page's sheet has what the step
  wants, so part 17's 'as it opens, focus on the chip picked in its first row' reads the focus the
  picker gave with Thorin's two levels there, never a focus given on the sheet from before his
  2nd-level slot reached the page, which put it on the Spend switch under load (item 108). `uses`'
  'Midi has the goblins save, and applies the damage' under `MIDI=1`, and `midi`'s 'saved with
  19 + 1, Thorin takes half…', want each target's hit points floored at 0, as Foundry and the Midi
  stand-in floor them, and Midi to have applied all of Fireball's damage to a target that failed
  and half to one that saved, naming each one's hit points before and after; where they wanted the
  goblin below 0 once the dice came to 41 or more, one run in 25 of `uses` (item 120). Their wants
  are as they were." And in the documents entry: `e2e/README.md` lists one known race, manualdice's,
  and three known load races (two as the batch landed, companions' and toasts', since `app-tidy`'s
  item 156 took transfers' away), and says how a first focus is read once the page has the sheet.
  Items 108 and 120 join its "(app, items …)" list.
- **README.md:** no row or limit: nothing at the table changes.
- **PROTOCOL.md, the module's `CLAUDE.md`, README.md and `test/README.md`:** no change from this
  area (their counts are the commands area's).
- **e2e/README.md:** as under "The plan".
- **ROADMAP.md:** under "Found while building Batch 10", item 108's text gives way to "Item 108,
  e2e's first focus in alone part 17's picker under load, is done, in
  [CHANGELOG.md](CHANGELOG.md)'s v0.60.0.", beside the line for items 109 and 110 (`:921`); under
  "Found while building Batch 11", item 120's to "Item 120, uses MIDI=1's Fireball check counting
  below 0 HP, is done, in [CHANGELOG.md](CHANGELOG.md)'s v0.60.0.", after item 119's line
  (`:948`), the documents pass merging these with the harness area's item 118 where they meet.
  Batch 16's entry (`:635-640`) reads as done in the documents pass. No Known limit changes, and
  the v0.60 section has nothing of this area to check at the table.

## To check at the table

None. Nothing at the table changes. That Foundry stops hit points at 0 rests on reading dnd5e's
`applyDamage` (both pinned releases) and on the stand-in; Midi-QOL's own damage code isn't on disk,
and no check here depends on more than the stand-in.

## Risks

- **A different cause of the focus failure.** If alone still finds focus elsewhere than the chip
  after the fix, that is another cause, such as a toast or the tray taking focus under load, not
  this race: its FAIL line says where focus was, and the held-read proof shows the switch case is
  closed.
- **The proof's hold may be beaten by a poll already on its way** when the route is set. The patch
  notes it (no row at the first opening is required), and the run is repeated.
- **`midi.applied` is the stand-in's.** A change to its shape in `test/fvtt/midi-fake.mjs` breaks
  both checks; the two lines that apply the damage read as they did at module 4c5d356
  (2026-10-21), where the harness came into the module (the clone's history is shallow, so what
  this rests on is the head's lines), and the module's stand-ins are kept in step with the app's
  branch (`e2e/README.md`, "What it needs").
- **The reopen with no wait.** If the page ever had the picker's close after the chip's tap, the
  tap would set a new picking while the dialog stays shut, and the close would then clear it: the
  reopen's `picker.waitFor` would throw at 10 s, a loud failure, not a wrong focus. Call 4 says why
  it can't (read, not tried); should it ever, a short wait before the reopen settles it.
- **`same` in uses.** Calling it at `:638` throws, as it is declared at `:1234`: the check compares
  with `JSON.stringify`, as its neighbours do.
- **The midi proof's cover of −30** rests on reading `midi-saves.mjs`; if the shaman's save doesn't
  go through `processTargetSaveResult` as read, the run is repeated until it fails its save.
- **The midi proof's fixed dice** rest on reading that Midi rolls the damage before it asks the
  saves (the stand-in's states and the module's `workflowSettled`). Held from before the cast until
  the damage is read, they cover the d6 whichever comes first, and the line naming 48 shows they
  did.
- **Fixed dice in the proof** stand for the whole page's `Math.random` while fixed, as alone's
  `force()` already does around its sends; the patch is never committed.

## Overlaps with the other areas

This area's lines are `alone-e2e.mjs:385-400`, `uses-e2e.mjs:619-639` and
`midi-e2e.mjs:845-874`, with `e2e/README.md:194-231` and a new entry under "Moments the suites
had wrong under load". No other area's plan changes any of them.

- **harness (item 118):** by its plan, `test/fvtt/dice-core.mjs` gives every message dnd5e's
  `getAssociatedItem`, which all three suites load (`./fvtt/dice-core.mjs`), so uses' cards find
  their items; it drops the e2e's own patches in `e2e/world-030.mjs`, `damagecard` and `feedback`,
  and `midi-e2e.mjs:145`'s import and `:201-203`; it changes no line of `uses-e2e.mjs` or
  `alone-e2e.mjs`, and no e2e want or count. Disjoint from this area's lines. Whichever of the two
  lands second reruns uses and midi (both plans say so); the harness area's landing pass, which
  runs both, does, if it is second.
- **harness (items 94 and 125):** `test/fvtt/wildshape.mjs` and `test/fvtt/later-dice.mjs` are
  harnesses, not stand-ins: no e2e suite imports either.
- **tidy (item 149):** by its plan, the switches share their track and knob alone
  (`spend-switch.tsx` among them), each keeping its label, words, classes and height, which its
  Risks name alone's reads of. alone reads them as a hidden `input[role=switch]` in a `label`, its
  hint by `aria-describedby`, its label's and block's classes and heights: the picker's Spend and
  the cog's Send to the table, Damage on its own and Enter dice results manually (`:293-295`;
  `flip` and `switchLook`, `:324-334`, read at `:505-519` among others; `setSpend`, `:378-384`;
  `pickerLook`'s `spend` and `focused`, `:362-374`), and part 17's failing case names "switch …".
  If its build moves any of that, alone's helpers change with it, in the tidy area. Its plan runs
  alone after both land.
- **commands (items 99, 100, 102):** its landing runs uses, among the suites that send a kind that
  isn't a roll, as it is; no shared line. Item 102's "a" or "an" is read by wildshape, and item
  136's capitals (tidy) by step1, step2 and gmroll: suites this area doesn't touch.
- **imports (item 69):** alone imports `markAppRoll` from `command-rolls.mjs`
  (`alone-e2e.mjs:246`), which `module.mjs` reads too (`scripts/module.mjs:6`), so it stays
  exported; uses and midi load the module through `module.mjs` alone (`uses-e2e.mjs:469`,
  `midi-e2e.mjs:313`). This area adds no import of a module script; the imports plan's part 3
  reads what the e2e imports after this lands, as its plan says.
- **Order:** this area can land first. Nothing it changes is another area's, and the later
  areas' runs (harness's landing pass, tidy's alone, commands' uses, the final regress) then
  carry its checks.
- **Every area:** `CHANGELOG.md`'s v0.60.0-rc, `ROADMAP.md`'s batch 16 entry and done lines, and
  `e2e/README.md`, written in the documents pass.

## Size

**S.** About twenty lines in three places, one in each of three suites, and a few paragraphs of
`e2e/README.md`; no product code, no stand-in, no want or count changes. Most of the time is the
proofs: three patches, one a suite, each run with the old check and the new in a targeted lanes
pass, then two passes with random dice and the batch's whole regression.
