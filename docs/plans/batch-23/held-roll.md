# Batch 23: held-roll, a held part's own roll at the level held (item 187)

It follows item 184's fix, `docs/plans/batch-22/held-damage.md`. Module scripts are cited at
2461072, the app at 6b99d9d, and dnd5e at its pinned 5.3.3 and 6.0.5 in the module's
`.cache/dnd5e/`.

## The item

187 (`ROADMAP.md:1467`): while a character concentrates on a spell held at a higher level, a later
part of it that is a utility with a roll of its own is sent with that roll at the spell's own level.
A 1st-level spell held at the 3rd, whose second part rolls `1d8 + @item.level`, shows a chip
"1d8 + 1", and the game rolls 1d8 + 1 for it. Item 184 put the same row's `damage` at the level
held, and item 181 its damage on its own; its own roll was left.

## What is true today

**dnd5e rolls it at the level held.** So the module's answer is the wrong one, and the item is real.

- dnd5e writes the level a use was made at on its card, as `system.scaling` (5.3.3
  `module/documents/activity/mixin.mjs:499-520`, 6.0.5 `:529-545`).
- The card's button rolls on a copy of the item with that scaling (5.3.3 `:1011-1014`, 6.0.5
  `:1014-1017`), and the utility's `rollFormula` reads the copy's roll data
  (`module/documents/activity/utility.mjs`, the same in both).
- On that copy `@item.level` is the spell's level and the scaling (5.3.3
  `module/data/item/spell.mjs:650-655`, 6.0.5 `:725-732`), and `@scaling` and `@scaling.increase`
  come of the scaling (5.3.3 `module/documents/item.mjs:865`, 6.0.5 `:895`).
- The module already uses a held part at the level held (item 174's `heldAt`), so the card it posts
  has the button that rolls 1d8 + 3, beside a chip that says 1d8 + 1.

**The app throws the dice and the game makes the roll with them.** The chip (`formula-chip.tsx`)
rolls the row's `rollFormula` as sent and, where the device sends rolls to the game, asks for a
`formula` (`use-sheet-roller.ts:484`), which the server checks against the sheet
(`checkFormula`, `src/utils/requests/checks.ts:777-789`). In the module, `activityRolls` sends
`formulaRoll(activity)` (`scripts/sheet-rolls.mjs:451`, `:470`), and `formulaActivity` plans and
`rollFormula` rolls the same activity (`scripts/command-rolls.mjs:1405-1417`, `:1743-1754`). Both
are at the spell's own level. Were the sheet alone put right, the app would say one total and the
game another, so both change together.

**No spell of dnd5e's own compendiums meets it.** A scan of `packs/_source` at both pins found 195
utilities with a roll in 5.3.3 and 190 in 6.0.5:

- The one later part whose roll reads the level is the 2014 Create or Destroy Water's "Gallons of
  Water Destroyed", `@item.level * 10`. That spell takes no concentration, so it's never held.
- The later parts of concentration spells that have a roll have a fixed one: Slow, Confusion,
  Control Water and Control Weather, and in 5.3.3 Web and Storm of Vengeance.

What meets it is a homebrew or third-party spell. The owner wants those to work as any other does,
with nothing decided by a spell's name, so it's built. The paid books' compendiums weren't looked
at.

## The design, by file

As built, in one module commit, 6e24ff5. `scripts/sheet-summon.mjs` isn't changed.

- **`scripts/sheet-rolls.mjs`, `activityRolls`:** the part is read once as it is at the level held,
  or at the level a forward casts it at (`castAt(activity, forwardLevel ?? held)`), and both its
  `damage` and its `rollFormula` come from that one copy. `castAt` (`scripts/sheet-summon.mjs:130`)
  does what item 184's `heldDamageOf` did, and falls back to the part itself where the copy can't be
  had, so `heldDamageOf` goes. No more copies are made than before. The roll's name stays the
  part's.
- **`scripts/sheet-rolls.mjs`, `atRollLevel(activity, forward)`,** new and exported: a part at the
  level its row's own roll is at, for the command. A held later part at the level held
  (`heldLevelOf`), one used through a forward at the level the forward casts at (`forwardLevelOf`,
  which `forwardRolls` now asks too), any other as it is. It asks the part's own item: a Cast among
  a held spell's parts casts another spell, whose copy is never held.
- **`scripts/command-rolls.mjs`, `formulaActivity`:** the activity it finds goes through
  `atRollLevel` before its dice are checked, so what's checked and what's rolled is one activity.
  dnd5e rolls it on the copy, as its card's button does, and the card still names the spell's own
  part, since a copy keeps its ids.
- **The app:** nothing. It shows, rolls and checks the row's `rollFormula` as sent.

## Left alone

- **The casting part's own roll,** such as the 2014 Sleep's `5d8 + (@scaling.increase * 2)d8`: sent
  at the spell's own level, though dnd5e's card rolls it at the slot's. It isn't held, and its level
  is known only once it's cast. A found item, below.
- **A number of dice that's worked out,** as in `(@item.level)d6`: it's sent as `(3)d6` where it was
  `(1)d6`, and the app shows it but can't roll it, as before (`formulaTerms`,
  `src/utils/formulas.ts:33`, reads no brackets). A found item, below.
- **A held row's other numbers,** such as a save's DC written with `@item.level`: at the spell's own
  level, as before. No part of the item.

## Protocol and older versions

No field is new and `PROTOCOL_VERSION` stays; only values change, for every app, as item 184's did.

- **PROTOCOL.md:** `heldAt`'s row, `rollFormula`'s row, the forwards' paragraph and "A formula" each
  gain a "Since module 0.63.0", and "Additions within protocol 2" an entry.
- **An older app** shows and rolls the right level too, since it reads the same field.
- **An older module** sends and rolls the spell's own level, the two agreeing, as today.
- **A sheet a moment old:** the command is rolled at the level held as it's made, so one asked for
  just as concentration ends is rolled at the spell's own level, its dice still the player's.

## Tests and proofs

`test/fvtt/alone.mjs` case 17, in all three of its runs (`X=1`, `MIDI=1`, `X=1 DND5E6=1`). The two
releases give the same answers. Shifting Sands is a 1st-level concentration spell whose parts each
roll `1d8 + @item.level`: the one that casts it, a later one, a forward to the later one, and a Cast
of another spell. Each part is read on its row and rolled from the app.

- Not held, held at its own level, and no longer held: 1d8 + 1 for all.
- Held at the 3rd: the later part 1d8 + 3, the others 1d8 + 1; the same to an app that reads no
  `heldAt`. No slot is spent, the concentration is the same one, and the card names the spell's own
  part.
- The copy can't be had: 1d8 + 1 for all, the sheet still built.
- Wren, whose slots are Pact Magic's at the 3rd: her forward 1d8 + 3, held at the spell's own level
  or not held.

Each proof is a copy of the module with one thing taken out, run under both releases. Case 17 fails
with the whole fix out; with the sheet's part out; with the command's part out; with a forward's
roll at the spell's own level, on the sheet or in the command; with the command rolling a forward at
the level held; and with the command taking the Cast's spell as held. A sheet with a forward's roll
at the level held fails sooner, at case 15's count of copies. Case 15, item 184's, also fails with
`damage` back at the spell's own level, so that fix is still held to.

The harness's `@scaling` is a plain number, the increase, where dnd5e's is one more than that. So
the case is written with `@item.level`, which the harness has as dnd5e does.

**e2e:** no check reads a held part's own roll, so none changes. The utilities with a roll in
`e2e/` are a feature (`uses-e2e.mjs`'s Fey Omen) and cantrips (`typed-e2e.mjs`'s Light and Wild
Sparks, `laterdice-e2e.mjs`'s Wild Sparks), none of which can be held. `summons-e2e.mjs` part 8b,
which holds Conjure Animals at the 4th, is where one would go.

## At the table

1. In Foundry, make a 1st-level spell with the Concentration property and two activities: a Utility
   that spends the slot, then a Utility with the formula `1d8 + @item.level`. Give it to a character
   with a 3rd-level slot.
2. In the app, its second part's chip says "1d8 + 1". Cast it with the 3rd-level slot: the chip says
   "1d8 + 3". Tap it: Foundry's card rolls 1d8 + 3, with the die the player threw.
3. End the concentration: the chip says "1d8 + 1" again.

## Found items to record

- **A number of dice that's worked out can't be rolled from the app.** Such are the 2024 Mirror
  Image's `(@flags.dnd-players-handbook.mirrorImages)d6kh`, the 2014 Sleep's and Color Spray's, in
  both releases, and a homebrew `(@item.level)d6`. The app reads no brackets, and the module refuses
  a formula while a number of its dice isn't known (`plannedDice`, `scripts/dice-plan.mjs:970`).
  dnd5e has a `simplify()` that it gives its damage labels (5.3.3
  `module/data/activity/base-activity.mjs:664`, 6.0.5 `:684`) and not a utility's roll. What Foundry
  itself makes of such a die before it's rolled wasn't confirmed: the harness's stand-in takes it as
  a plain number, and says so.
- **A casting part's own roll at the level it was cast at.** dnd5e's card rolls 7d8 in all for the
  2014 Sleep cast at the 2nd; the sheet's `rollFormula` stays the spell's own, 5d8.
