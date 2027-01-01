# Items 196 and 197: dice whose number is worked out

Part of [batch 25](README.md). Both are the module's alone: today's app, an older one and a page
still open show and roll what a row's formula says, and nothing new is said, so nothing waits on
`features`. 196 is worth doing, and before v1.0: under dnd5e 6 such a number in **damage** takes the
dice out of a player's hands. 197 goes with it: 196 alone would offer a Sleep cast at the 2nd level
as 5d8, two dice too few, where today it can't be tapped.

"Module" is fvtt-sending-stone at 706724f, "app" sending-stone-player at 02ab76a, "dnd5e"
releases 5.3.3 and 6.0.5. What follows was built as a throwaway and run on 2026-12-27.

## 196. A number of dice that's worked out can't be rolled from the app

**Today,** the 2014 Sleep's row has `5d8 + (0 * 2)d8` in a chip that looks like any other and does
nothing when tapped; the 2014 Color Spray's `6d10 + (0 * 2)d10`; the 2024 Mirror Image's, with three
images, `(3)d6kh`; and so with homebrew such as `(@item.level)d6`.

- The module sends the formula with the character's numbers in, brackets and all (`formulaRoll`,
  module `scripts/dice-plan.mjs:1235`), and the app reads none (app `src/utils/formulas.ts:23`).
- The module would refuse it too, `"activity"`. Foundry keeps such a number on the die as a small
  roll of its own, `_number`, worked out only as the die is thrown, so `plannedDice` (`:977`) finds
  no whole number. And dnd5e builds the roll again from the formula as written, so the last check
  before the throw (`onRollConfiguration`, `:842`, by `takesAllDice`, `:911`) counts no dice there:
  with the sheet alone mended, Mirror Image's three d6 were refused `"dice"`.
- **Damage too, which ROADMAP.md doesn't say.** dnd5e 5.3.3 works such a number out for all damage
  (`damage-roll.mjs:170`), 6.0.5 for a critical hit alone (`:184`). So under dnd5e 6 the game throws
  every die of a plain hit under the 2024 True Strike, at any level, and of Flame Strike.

**To build:** in `scripts/dice-plan.mjs`, a function that puts the number in its place before anyone
counts. dnd5e's `simplify` does so for its labels (5.3.3 `basic-roll.mjs:417`, 6.0.5 `:500`), but
leaves `0d8` in, and doesn't say whether it changed anything. So:

```
export function workOutDice(roll, { drop=false }={}) {
  const { DiceTerm } = foundry.dice.terms;
  let changed = false;
  for ( const term of roll.terms ) {
    if ( !(term instanceof DiceTerm) ) continue;
    for ( const name of ["_number", "_faces"] ) {
      const sum = term[name];
      if ( !(sum instanceof foundry.dice.Roll) || !sum.isDeterministic ) continue;
      const total = sum.clone().evaluateSync().total;
      if ( !Number.isInteger(total) || (total < 0) ) continue;
      term[name] = total;
      if ( sum.terms[0]?.flavor ) term.options.flavor = sum.terms[0].flavor;
      changed = true;
    }
  }
  if ( drop && dropNone(roll.terms) ) changed = true;
  if ( changed ) roll.resetFormula();
  return changed;
}
```

A copy is worked out: a sum left in its place is still Foundry's to do. The flavor is a size's, as
in `1d(2 * 3)[fire]`. `dropNone`, beside it, leaves out each die whose `_number` is 0, as the app
can't read `+ 0d8`: with the sign before it, or the first with the `+` after it; never beside
another operator, nor the first before a `-`. It says whether it did. `workOutDice` has four places:

1. `formulaRoll` (`:1235`), dropping; null where no term is left. The sheet's `rollFormula`, the
   command's plan and its check (`command-rolls.mjs:1410`) all come from it.
2. `onRollConfiguration` (`:842`), dropping, on the roll dnd5e has built, before `takesPlayersDice`:
   its dice are then the sheet's, and the rest, `keepTypedRerolls` (`:699`) too, needs no change.
3. `criticalAsDnd5e` (`:1544`), for the app's own rolls (`ours`), critical or not: first thing, so
   that a die more, another size and the maximum count on plain numbers; and before its end, for
   critical damage so written. **Never dropping**: a critical hit's extra dice go to the first die.
4. `onRollConfiguration` in `later-dice.mjs:666` (dnd5e 5 alone), for Midi-QOL's rolls in a use,
   dropping where the purpose is `"formula"`: a player who types their dice is asked for them all.

**And a line in `plannedDice`:** a die whose number or size is still a roll of its own, as in
`(1d4)d6`, can't be planned, whatever Foundry says its total is. That, a number below 0 (or the app
would offer `-1d10` as a die taken away), one not whole or over the app's 20, a size no player has,
and dice inside brackets or a function stay unrolled, as today.

**Dice in descriptions stay text,** as today, such as Glyph of Warding's `(@item.level + 2)d8`. As
links they had two faults, both seen. A press names its link by a number, and a page keeps a text it
has opened, its browser for a day (app `src/lib/routes/http.ts:22`): from one opened before the
update, 2d6 fire was pressed and 2d6 cold was made. And no text's hash counts Mirror Image's images
(`rollNumbers`, `sheet-texts.mjs:450`): its own went on offering three dice with two left, or none.

**`TEXT_FORMAT`** (`sheet-texts.mjs:38`), a part of that hash, goes from 10 to 11 all the same. The
module numbers damage as a link only where its dice can be planned (`plannableDamage`,
`dice-plan.mjs:997`). So where Foundry says 0 of a sum it hasn't worked out yet, the line in
`plannedDice` takes the number from `(1d4)d8`, under dnd5e 6 from `(3 + 2)d8` too, and each link
after it gets another. All texts are sent again, and an open page's old link is refused, `"gone"`.

**Seen** with today's app: Sleep's chip reads `5d8`, and Mirror Image's `3d6kh`, then `2d6kh` as an
image falls (an effect taken off, which sends the sheet already); with none, no chip. Three dice
thrown as one falls: "Not made at the table: the dice weren’t those the game said". Nothing is
posted; the player rolls two. **A limit:** where the last falls between press and roll, they read
"it can’t be used from Sending Stone" (app `src/utils/roll-reasons.ts:28`), which isn't quite so.

**Tests.** The dice stand-in hides the fault, reading `(3)d6` as `3d6`
(`test/fvtt/dice-core.mjs:542`). No run is new, so "59 harnesses, 148 runs" stays:

- `dice-core.mjs` keeps a number or a size in brackets as a roll on `_number` or `_faces`, worked
  out only when asked or thrown (some 90 lines), its total until then undefined, or 0 where a case
  sets `core.zeroTotal`. `activity5e.mjs`: roll data's `scaling` is dnd5e's `Scaling`, whose
  `@scaling` is one more than its `increase`; `countOf` and `scaledFormula` go on reading that.
  `actor5e.mjs`: `flags` in the roll data. `step3.mjs`: `terms = [{}]` on its bare roll.
  `test/README.md:75` and `:79` follow. That alone fails `alone X=1 DND5E6=1`, at `alone.mjs:620`.
- Two formulas written for the stand-in's bare increase, and the comments above them, change to
  `1 + @scaling + min(@scaling, 3) - min(@scaling, 2)`, at the same costs: `feature-slots.mjs:154`,
  and the app's `e2e/uses-e2e.mjs:2977`, whose suites run on these stand-ins.
- Two kept tests and their comments hold the format number: `links.mjs:876-877`, which then asks for
  11's hash and not 10's, and `groups.mjs:255-271`, whose `format10` and titles become 11's.
- `alone.mjs`, after case 17 (`X=1`, `MIDI=1`, `X=1 DND5E6=1`), with `core.zeroTotal` off and on:
  the rows' own rolls, rolled and typed; Mirror Image's at 3, at 2 with three sent (`"dice"`,
  nothing posted), at none (`"activity"`); a table of formulas, those refused among them; damage at
  a level, critical, changed, used, and under True Strike at the 1st and 5th levels.
- `later-dice.mjs` (`MIDI=1`), beside the Charm of Luck: `(1 + 1)d6kh` asked as `2d6kh`, and
  `1d8 + (0 * 2)d8` as `1d8`: never asked at all without the fourth place.

## 197. A casting part's own roll at the level it was cast at

**Today,** Sleep cast with a 2nd-level slot rolls 7d8 from its card in Foundry: the card keeps how
far the use was scaled (`system.scaling`), and its button rolls on a copy of the item so scaled. The
sheet's roll is at the spell's own level, or a later part's at the level held
(`scripts/sheet-rolls.mjs:462`, `:499`): with 196 alone it stays at 5d8, and seven dice are refused.

**To build:** the card already says the level, so the module reads it there: no field, no question,
and no choice in the app. In `scripts/sheet-rolls.mjs`, after `atRollLevel`:

```
function usedLevelOf(item, activity) {
  if ( (activity.type !== "utility") || !readsLevel(activity) ) return null;
  const cards = game.messages?.contents?.filter(message => ["usage", "rest"].includes(message.type)
    && (message.getAssociatedActor?.()?.uuid === item.actor?.uuid)) ?? [];
  const card = cards.sort((one, other) => one.timestamp - other.timestamp).at(-1);
  let used = null;
  try { used = card?.getAssociatedActivity?.(); } catch { return null; }
  if ( (used?.id !== activity.id) || (used.item?.id !== item.id) ) return null;
  return (finite(item.system?.level) ?? 0) + (finite(card.system?.scaling) ?? 0);
}
```

- **The newest card by its time,** as item 214 does, and dnd5e (5.3.3 `registry.mjs:293`, 6.0.5
  `:348`): the log's order, once the Gamemaster's page is loaded again, isn't known.
- **In a `try`, and ended by a rest.** dnd5e makes a used-up item again from what its card stored
  (5.3.3 `chat-message.mjs:987-994`, 6.0.5 `:719-728`), and a throw there would leave the character
  with no sheet; `chat-data.mjs:920-928` guards the same call. And dnd5e posts a card of type `rest`
  for each rest, spoken as the character (5.3.3 `actor.mjs:2379`, 6.0.5 `:2465`).
- `activityRolls` (`:462`) and `atRollLevel` (`:499`) take it where neither held nor a forward's, so
  that sheet and command agree. `readsLevel` (`sheet-links.mjs:1715`) tests `roll.formula` too.
- `registerCharacterHooks` (`character-sync.mjs:342`): a card of type `usage` or `rest` made or
  deleted is a change of `message.speakerActor` (`characterChanged`), as a held spell's card is
  since 0.63.0: a use that spends nothing changes nothing else. Only a changed sheet is sent.

So Sleep's chip reads `5d8 + 2d8` once it's cast with a 2nd-level slot: two groups, as dnd5e rolls
them. It stays so until the character uses anything else, an attack included (a roll on its own
isn't a use), or rests, or the card is deleted; then it's `5d8` again. By the rules these dice are
rolled once, as part of the casting, so it's right when it's needed; kept until the next casting, it
would be wrong from one session to the next. Case by case, all run:

- **Cast again,** or **by hand in Foundry:** the newest card's level. **A pact slot:** as far above
  the spell's own level as the card says. **An item scaled by charges:** as its last use was.
- **An item that casts it at a level of its own:** right already, as dnd5e scales that copy (5.3.3
  `spell.mjs:275`, 6.0.5 `:309`). **A held spell:** later parts keep the level held; its first is as
  any other. **Rolls that are numbers alone** follow too, such as an Ioun Stone's `@scaling`.
- **Its limits:** a roll pressed just before the new sheet comes is refused `"dice"`. Only the very
  activity used counts: a homebrew spell without concentration whose casting and dice are two
  activities stays at its own level, as on dnd5e's own card, and with 196 those dice can be tapped.
  And any newer use ends it, one that another module makes right after the casting too.

**Tests,** in `alone.mjs`, the same runs: these, the sheet sent again by itself, seven dice taken
and five or eight refused; and three more: a rest puts the number back; a card that can't be read
leaves the sheet whole, at the spell's own level; an older card last in the log does nothing.

Changed on 2026-12-28 to match the build: the code isn't quite what stands above. `workOutDice`
works each sum out in a `try` and returns nothing, as no caller asks. `dropNone` never leaves out a
roll's last term, as Foundry can't throw a roll with none: one with nothing but dice there are none
of has no `rollFormula`, a plain 0d6 among them. And `usedLevelOf` asks whose each card is from the
newest back, within its `try`, and none older than the character's own newest: one old card that
couldn't be read, as of a token since deleted, would have kept every casting at its own level. A
character's card is theirs by their id, so that one spoken through a token that isn't linked to them
counts; any other creature's is by its uuid. A Wild Shape made from the app posts no card of a use
or a rest, so it doesn't end the level. And `plannedDice` sees a die inside brackets whose size is
itself a sum, as in `1d6 + (1d(4 + 4))`, which it had missed, so that such a roll is left to the
game.

## The documents

- **`rollFormula`** (`PROTOCOL.md:596`), before "The app rolls its dice": "Since module 0.64.0 any
  other but a forward's that reads its spell's level, as the 2014 Sleep's, is at the level last
  used, `"5d8 + 2d8"` at the 2nd, or of anything but a spell as far as it was scaled, until the
  character uses anything else or rests, or the card is deleted. Since 0.64.0 too, a number of dice
  or a size written as a sum is worked out, and a die there are none of left out: `"3d6kh"` for the
  2024 Mirror Image with three images, no `rollFormula` with none. A sum with dice in it, as
  `(1d4)d6`, or one below 0 or not whole, stays as written."
- **`character.updated`** (`:1580`), after the held spell's card: "Since module 0.64.0 the card of
  any use or rest counts, as it's made or deleted: a utility's own roll is at the level of the
  newest use, until the character uses anything else or rests, or the card is deleted."
- **`rolls`** of a dice ask (`:2051`), after "is Foundry's": "; since module 0.64.0 one whose number
  is a sum, as `(1 + 1)d6`, is listed with it worked out". An attack's **`damage`** (`:3749`), on
  `plannable`: "Since module 0.64.0 a number of dice written as a sum is known under dnd5e 6 too."
- **A formula** (`:3586`), which both items reword: after "casts its spell at", ", and since
  module 0.64.0 any other's at the level last used, as its `rollFormula`"; after "inside parentheses
  or a function", ", or a number of dice that is itself rolled, as `(1d4)d6`".
- **Additions within protocol 2** (its end, `:3255`): "Module 0.64.0 works out a number of dice or a
  size written as a sum in a `rollFormula`, a dice ask's `rolls` and, under dnd5e 6, all damage, and
  takes its dice. Only values change: one before it sends such a formula with parentheses, refuses
  its dice, and under dnd5e 6 has such damage `plannable` `false`. Descriptions are sent once more,
  in format 11: damage whose number of dice is itself rolled is never a link." And: "Module 0.64.0
  has a `rollFormula` that reads its spell's level at the level last used, until the character uses
  anything else or rests, or the card is deleted, and sends the sheet again as a use's or a rest's
  card comes or goes. One before it has the spell's own level, or the one held."
- **The module's README.md:** a sentence for each in "Items with several activities" (`:457-458`),
  and the Layout rows of the scripts that grow (`:1575`, `:1587`, `:1639`). **Comments:** the lists
  of formats, `TEXT_FORMAT`'s (`sheet-texts.mjs:20-37`) and `PROTOCOL.md:884-886`; `readsLevel`'s,
  on damage and healing alone; `harness-all.sh:88-97`'s. **The app's:** ROADMAP.md loses both items
  (`:1613-1622`); README.md's row for v0.64.0 is in [`held-and-numbers.md`](held-and-numbers.md).
- **CHANGELOG.md,** under Fixes: "**Dice whose number is worked out can be rolled from the app.**
  The 2024 Mirror Image's, the 2014 Sleep's and Color Spray's, and a homebrew spell's d6 for each of
  its levels, were shown with their sum in brackets and did nothing when tapped. Now the number is
  worked out: Mirror Image's is 3d6 with three images, the highest kept, and 2d6 with two. In a
  description such dice are still text. Under dnd5e 6, damage so written, as the 2024 True Strike's,
  takes the player's dice too. With module 0.64.0 or newer. (module, item 196)" And: "**Sleep's dice
  follow the slot it was cast with.** Cast with a 2nd-level slot, its number is 5d8 + 2d8, as on its
  card in Foundry, until the character uses anything else or rests, or the card is deleted. With
  module 0.64.0 or newer. (module, item 197)"

## Order, risk, and what only a real Foundry can show

Two commits in the module: the stand-ins with 196, as alone they leave a run failing; then 197. The
app's one test line goes in with the first, as every browser suite runs on those stand-ins. They
judge 196 and are changed by it, so both projects are then run whole. On the throwaway all 148 of
the module's runs pass, those two tests mended, as do the app's `uses` and `alone` suites.

Changed on 2026-12-28 to match the build: 197 took more commits of its own, for what is said of old
cards above and for what the readers found. Should it have to come out, all of them do, with 196's
small test in `formulaRoll`: that is ready as one patch, and was run.

**That Foundry keeps such a number so** is in its public API documentation (foundryvtt.com/api,
version 14.371, read on 2026-12-27). The page DiceTerm has `_number` and `_faces` as
`number | Roll`, "or a Roll instance that will be evaluated to a number"; the page Roll has
`isDeterministic`, `clone` (a new Roll "that has not yet been evaluated"), `evaluateSync` and
`resetFormula`, which writes its formula anew from its terms; dnd5e's `simplify` does the same to
its labels. The pages leave one thing open: a die's `number` is undefined while the sum isn't worked
out, yet a Roll's `total` is typed as a number. By the line in `plannedDice` the build holds for
both, undefined and 0, and its cases are run both ways.

**What only the owner's Foundry can show** is that with Midi-QOL on, too, a use's card is of type
`usage` and names its character, its activity and how far above its own level a spell was cast:
`usedLevelOf` reads all four. Both are built; before the module is tagged the owner casts a
1st-level spell that rolls nothing, such as Shield, with a 2nd-level slot there, and then runs this
in Foundry's console, which only reads the newest message:

```
(m => [m.type, m.system.scaling, m.system.actor?.name, m.system.activity?.item.name])(
  game.messages.contents.at(-1))
```

It should print `usage`, 1, the character's name and the spell's. If it prints anything else twice,
197 comes out again, and a roll that reads its spell's level stays as today, or 196 alone would
offer that Sleep two dice short: `formulaRoll` then, by a test of its own, leaves a formula that
names `@item.level` or `@scaling` as it's written, and CHANGELOG.md's words for 196 name Mirror
Image alone. If it isn't run, the table's first check is that Sleep.

Changed on 2026-12-28: the line first put to the owner read the type of every card of Midi-QOL's in
the log. As a world is updated to dnd5e 5.3, dnd5e itself gives the cards of older uses the type
`usage` (`migrateMessageData`, its `module/migration.mjs`), so an old card could have answered for
the ones made now.

Changed on 2026-12-29: module 0.64.0 was tagged before the line's answer was written down here. The
line reads dnd5e's own card, so it prints the same with 0.64.0 in Foundry, and if it prints anything
else twice, 197 comes out again in a 0.64.1.

**At the table,** with Midi-QOL on: cast the 2014 Sleep with a 2nd-level slot. A second or so later
its chip says `5d8 + 2d8` and rolls seven d8, also once the Gamemaster's page is loaded again; after
any other use, or a rest, it says `5d8`. Then the 2024 Mirror Image with three images and with two;
with none, nothing to tap. Under dnd5e 6 both again, and a hit's damage under True Strike with the
player's own dice: in a copy of the world, as the update is for good, or with batch 26.
