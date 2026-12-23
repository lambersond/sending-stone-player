# Batch 22: held-damage, a held part's damage at the level held (item 184)

Part of [batch 22](README.md), which wins where the two differ. Module scripts are cited at cdc24f2,
where the rename lane moves no line; dnd5e's at its pinned 5.3.3 and 6.0.5 in the module's
`.cache/dnd5e/`.

Changed on 2026-12-23 to match the build: the module commit landed as 9959f5c and its paired e2e
commit as 0f40f10 (README.md). Two departures, from the reviews. A forward isn't given its target's
own damage: dnd5e casts a forward's spell at the level it would by default, the spell's own or a
Pact Magic spell's pact slots', so `forwardRolls` works out that level once and `activityRolls`
labels the damage at it, never at the level held, with no copy made where it's the spell's own:
Thorin's forward stays 2d6, and Wren's, by her pact slot, is 4d6. 9959f5c's message still says a
forward keeps its target's own. And a part that heals is at the level held as a damage part is: the
stand-in labels a heal activity's healing at its item's scaling too, and case 15 gains a fifth part,
a ward that heals 1d8 and a die a level, 3d8 held at the 3rd and 2d8 at the 2nd. A held part's
damage is taken from its own part of the copy, and is its own where the copy can't be had. `summons`
wants 81, 71, 80 and 63, and with the module at c8d6d62 fails at 41 of 81, the chip 3d8.

## The item

184 (`ROADMAP.md:1428`): while a character concentrates on a spell held at a higher level, its later
part's row shows its plain damage chip at the spell's own level, "3d10" for the 2024 Conjure
Animals' Save held at the 4th, where its damage on its own rolls 4d10 (item 181). The row's `damage`
is `damageOf(activity)` (`scripts/sheet-rolls.mjs:1866`), dnd5e's `labels.damage` of the activity as
prepared, at the spell's own level; its `tableDamage` is already planned at the level held, for
every app (`tableDamageOf`, `:498-503`, by `heldLevelOf`, `:1380`).

ROADMAP's "Display only: what is rolled is right" holds for what the game rolls. It doesn't for the
chip where the app rolls it itself. Where this device sends rolls to the game, the chip uses the
Save in the game with Damage on its own off (`chipsOf`,
`src/features/sheet/components/action-entry/utils.ts:141-157`), and with it on the game rolls the
row's `tableDamage`, already at the level held: both right. Where this device doesn't send rolls to
the game, or the game doesn't take uses, the chip has no use to make (`onUse`,
`src/features/sheet/components/character-pane/roll-actions.ts:122`, by `table.takes`,
`src/features/rolling/hooks/use-table-rolls.ts:836`): `damageTarget` builds the dice from the row's
`damage` (`action-entry/utils.ts:645-672`) and the chip rolls them here
(`use-damage-rolls.ts:75-77`), the spell's own level's.

## The design, by file

- **`scripts/sheet-rolls.mjs`, `activityRolls`** (`:441-472`): where `heldLevelOf(item, activity)`
  gives a level above the spell's own, for every app, `damage` is `damageOf` of the same activity on
  a clone of the item scaled to it,
  `item.clone({ "flags.dnd5e.scaling": held - level }, { keepId: true })`, as `stepCost` (`:1169`)
  and `forwardCount` (`:1670`) clone it, found by the activity's id; in a `try`, falling back to the
  activity's own where the clone or its activity can't be had. dnd5e prepares a clone's labels with
  its scaling: `scalingIncrease` reads `flags.dnd5e.scaling` (5.3.3
  `module/documents/item.mjs:405-406`, 6.0.5 `:418-419`), an item's roll data takes its `scaling`
  from it, and `prepareDamageLabel` (5.3.3 `module/data/activity/base-activity.mjs:648`, 6.0.5
  `:668`) builds each part through `getDamageConfig`, scaled by `rollData.scaling` (5.3.3 `:769`,
  6.0.5 `:904`). `heldLevelOf` is asked once, as `held` already is there; the `heldAt` field still
  waits on `tablingHeldAt`.
- **`forwardRolls`** (`:1555-1580`): a forward is never held, so it keeps its target's own `damage`:
  `damage: damageOf(target)` beside the `consumesSlot` and `heldAt` it already drops.
  Changed on 2026-12-23 to match the build: never held, but at the level it casts its spell at, not
  its target's own (above).
- **`test/fvtt/activity5e.mjs`, the stand-in:** it copies the `labels` it's given and derives none
  (`this.labels = deepClone(data.labels ?? {})`, `:567`). An activity whose item's
  `flags.dnd5e.scaling` is above 0, with damage parts, labels each part in place of any given
  labels, as dnd5e's `prepareDamageLabel` does for any item at its `scalingIncrease`, in the fields
  `damageOf` reads (`scripts/sheet-rolls.mjs:1866-1877`): `formula`,
  `part.scaledFormula(increase)` (`:229`); `damageType`, the part's first type; and `label`,
  `"<formula> <Type>"`. The rule is the item's scaling, not whether it's a clone: the stand-in's
  `Item5e.clone` builds a new item from merged source (`:378-381`), as Foundry's does, and the use
  path's clone takes its scaling by `updateSource` later (`:904-921`). At scaling 0 the given
  `labels` stand, never derived. The one other sheet value that moves is `alone.mjs`'s Spell Scroll
  of Burning Hands (`test/fvtt/alone.mjs:196-198`: `flags.dnd5e.scaling` 2, a 3d6 part scaling 1,
  no `labels`), whose row's `damage` goes from `[]` to 5d6, of type fire, as dnd5e labels it; no
  assertion reads it today (`:615` and `:1042` read its `tableDamage` and roll), and the other
  fixtures with an item's scaling, `test/fvtt/uses.mjs:264` and `test/fvtt/feature-slots.mjs:183`,
  have no damage.
  Changed on 2026-12-23 to match the build: as `prepareDamageLabel` labels a part, `damageType` is
  its type only where it has one type alone, else `null`, and `label` the formula and the names of
  all its types, joined as a list (`scaledLabel`, `test/fvtt/activity5e.mjs:237-252` at 0a650d0); a
  heal activity's healing is labelled so too.
- **The app:** nothing. It shows and rolls the row's `damage` as sent ("Calls made").

## The commits, in order

1. **Module, `fix(sheet): a held part's damage at the level held (184)`:** the change above, the
   stand-in's labels, `alone.mjs` case 15's labels and rows and case 2's scroll row, the "Since
   module 0.62.0" sentence on `test/harness-all.sh`'s `alone` line (`:93`), PROTOCOL.md's rows and
   an entry. Case 15's Flame Pillar parts (`pillarParts`, `test/fvtt/alone.mjs:1203-1208`) have no
   `labels` today, so each row's `damage` is `[]`: each part is given
   `labels: { damage: [{ formula: '2d6', damageType: 'fire', label: '2d6 Fire' }] }`, as
   `e2e/summons-e2e.mjs:241-243`'s Conjure Animals save is for the same reason. Case 15's existing
   assertions read `tableDamage`, which `alonePlanOf` works out from the parts, not the labels
   (`tableDamageOf`, `scripts/sheet-rolls.mjs:491-510`), and don't move.
   Changed on 2026-12-23 to match the build: the "Since module 0.62.0" sentence is a comment line of
   its own in the block above the `companions` and `alone` runs (`test/harness-all.sh:92` at
   0a650d0), and says a forward's damage is at its cast's level too.
2. **App, paired, `test(e2e): summons 8b, the held save's chip at the level held (184)`:**
   `e2e/summons-e2e.mjs` part 8b, which already reads the held save's damage chip (`damageChip`,
   `:862`; its name, `:874`), checks that name holds 4d8 while the 2024 Conjure Animals (the
   suite's, 3d8 a level above the 3rd, `:241-243`) is held at the 4th; with module 0.58.0
   (`SKEW=058`), 3d8. About one more in each run where part 8b reads the chip,
   `e2e/regress.sh:432-434` and `:437`, set as built; the comment above them (`:425-430`) says so.
   Run with the module checkout at commit 1.

## Protocol

- **The actions cell, `damage`** (`PROTOCOL.md:477`): "its damage or healing as dnd5e labels it"
  gains "; since module 0.62.0, for a held spell's later part, to every listener, at the level held,
  as its `tableDamage` is".
- **`heldAt`'s row** (`:527`): its row's `damage` is at the level it gives; the activity row
  (`:529`) is unchanged.
- **Additions within protocol 2:** "Module 0.62.0 sends a held spell's later part's `damage` at the
  level held, to every listener, as its `tableDamage` already was; a forward to one keeps its own."

## Calls made

- **In the module, the row's `damage` itself,** not worked out in the app: since module 0.61.0 the
  module plans a held part's `tableDamage` at the level held, to every app (`tableDamageOf`,
  `:491-493`), and the row's `damage` follows it there. One place, every app right, nothing for an
  app to learn; worked out in the app from `tableDamage.normal` on a row with `heldAt`, an app that
  doesn't answer `heldAt` 1 would never be right. (The plan's first draft asked it as a question;
  0.61.0's `tableDamage` settles it.)
- **For every app,** as `tableDamage` is: an older app shows and rolls the right dice too, and
  nothing new is sent, only a truer value.
- **`damage` alone.** A held utility part's `rollFormula` (`formulaRoll`) is at the spell's own
  level the same way; it's recorded as a found item, not fixed here (README.md, "Found items to
  record").
- **One clone per held row** as a sheet is built: only rows of a spell its character concentrates
  on, a handful.
  Changed on 2026-12-23 to match the build: at least two clones per held row, as `rollsIfAny` reads
  an item's rows twice where it's given the sheet's descriptions, as the Features, Inventory and
  Spells tabs give them: once to see whether it rolls anything, then with the descriptions. Keeping
  one clone per item through a build was declined, as it would add state (held-damage-break-r1-04).

## Questions for the owner

None.

## Tests and proofs for the reviewer

- **Harness, `alone.mjs` case 15** (Flame Pillar, a 1st-level spell, its later part 2d6 and a d6 a
  level, `:1194`, its parts given their 2d6 labels as above), in all three of its runs (`X=1`,
  `MIDI=1`, `X=1 DND5E6=1`): the later part's row `damage` is 2d6 not held; 4d6 held at the 3rd;
  3d6 held at the 2nd; 2d6 held at its own level, no clone made, the part as it is; each part
  of type fire, as `damageOf` reads the label's `damageType`.
- **Harness, `alone.mjs` case 2, the scroll:** beside its plan's assertion (`:615`), the scroll's
  row `damage` is 5d6, of type fire, in all three runs: the stand-in labels it by its item's
  scaling, 2, as dnd5e does a scroll written at the 3rd, not by its being a clone.
- **Harness, a forward:** neither `alone.mjs` nor `in-foundry.mjs` has a forward to a held part
  (case 15's parts are `pillar-save`, `pillar-burn` and `pillar-flare`), so case 15 gains one on
  Flame Pillar, `pillar-fwd`, `{ type: 'forward', activity: { id: 'pillar-burn' } }`: held at the
  3rd, its row's `damage` is 2d6, its target's own, while `pillar-burn`'s is 4d6, in all three
  runs.
- **Proofs:** with `activityRolls`' `damage` back to the activity's own, the held rows fail; with
  `forwardRolls` not restoring its target's, the forward row fails; with the stand-in's scaled
  labels taken out, the held rows fail (the clone's label is then the given 2d6), so the stand-in
  carries the case and not the module alone; the scroll's row fails with them, its `damage` then
  `[]`.
- **e2e:** the paired check fails with module commit 1 reverted in the checkout.

## Documents

The module's `test/README.md` row for `activity5e.mjs`, its scaled labels; PROTOCOL.md as above. The
app's CHANGELOG under `## v0.62.0-rc`, Fixes; ROADMAP's done record for item 184, its stale "Display
only" corrected.

## To check at the table

Cast the 2024 Conjure Animals at the 4th and, while it's held, look at its Save's row: its damage
chip says 4d10, not 3d10. With this device not sending rolls to the game, tap the chip: it throws
4d10. Drop concentration: the chip says 3d10 again.

## Risks

- **A world whose dnd5e labels a clone's damage otherwise,** a module that overrides
  `prepareDamageLabel`: the clone's label is whatever dnd5e prepares, as the use would roll it, and
  a failure falls back to today's.
- **Midi-QOL notes no scaling on the concentration effect;** `heldLevelOf` reads it from the
  casting's card there (`castScalingOf`), as item 174's later parts already do.

## Overlaps

`scripts/sheet-rolls.mjs` with `midi-someone` (`describeUse`, another function). PROTOCOL.md's
actions cell (`:477`) with `midi-someone`'s `someone`, another sentence. `e2e/summons-e2e.mjs` with
`midi-someone`'s `inFoundry` 3 (`:409-419`).

## Size

S: about a day with its paired check, reviews and landing.
