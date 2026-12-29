# A held spell's later roll, and a number alone (items 203, 202 and 205)

Part of [batch 25](README.md). **203: yes,** in both projects, some 65 lines and their tests. **202:
yes,** in the app alone, some 80, half of them comments. **205: closed,** nothing to build.

Lines are the app's at 02ab76a and the module's (fvtt-sending-stone) at 706724f; `scripts/`, `test/`
and PROTOCOL.md are the module's. In the app, a folder named alone, such as `action-entry/`, is in
`src/features/sheet/components/`. Both designs were built as throwaways and run on 2026-12-27.

## 203. A held spell's later roll pressed just as its spell ends

**Today,** while a character concentrates on a leveled spell, its later parts say "no slot spent".
The module makes one free only if the spell is still held as the command's turn comes
(`scripts/command-uses.mjs:313`). If not, it casts the spell anew: a slot is spent, the ended
spell's concentration begun again, and **a newer spell's ended**. The page looks at its sheet as Use
is pressed (`character-pane/utils.ts:79`), but hears late: the module waits 250 ms
(`scripts/character-sync.mjs:78`) and posts, and the page asks each second, or at rest each three.

**Who meets it:** anyone who presses Use on such a part, or rolls its attack, in the one to three
seconds after the concentration ended in Foundry. Some 30 of dnd5e 5.3.3's own concentration spells
have one, and nearly 40 of 6.0.5's, such as Call Lightning, Detect Thoughts, Bestow Curse and Web.

**Instead,** nothing is used, spent, posted, begun or ended, and the tray and the row say, in words
that the app has (`src/utils/roll-reasons.ts:61`): "Not used at the table: that concentration has
already ended", or "Not made at the table: …" for an attack, its d20 still shown. A part that never
spends a slot, such as what a spell does as it ends, is still made.

Changed on 2026-12-28 to match the build: a refused attack says so in the tray alone, as a row's
line only ever tells of uses. And a later part of an at-will or an innate spell is turned down too
once its spell has ended, though dnd5e would cast it anew for no slot: the module asks only whether
the part itself is set to spend none, and cast anew it would have begun its concentration again and
ended a newer one. The words lost their "already", with which a toast on a phone 320 pixels wide had
no room for "ended".

**What is said:** `held: true`, new, on an `attack` or a `use` of a part with `heldAt`, only where
the hello says `features.rolls.heldUses: true`, new too. The refusal is `"concentration"`.

### The module

- `scripts/command-checks.mjs:35`, `ROLL_FIELDS`: `"held"` after `"slot"`, so that every kind that
  is no roll refuses it. `scripts/command-rolls.mjs:571`, `checkAttackCommand`, after the slot's:
  `if ( !isOptional(command.held, held => typeof held === "boolean") ) return "held";`
- `scripts/sheet-rolls.mjs:1402`: `neverSpendsSlot` is exported, for `prepareUse`
  (`scripts/command-uses.mjs:249`, called for an attack as for a use). There, after :313, so before
  anything is spent and before Midi-QOL's workflow is made:

```
const asHeld = (command.held === true) && !forward && !linked;
if ( asHeld && (held === null) && !neverSpendsSlot(item, activity) ) {
  return { refusal: "concentration" };
}
const keeps = asHeld || (held !== null);
```

- `keeps`, that no concentration is begun or ended, stands for `held !== null` at :393 and is
  returned in place of `held` (:419). The only two that read `use.held`, `midiConcentration` (:1562)
  and `refuseHeldConcentration` (:1583), ask `use.keeps` in place of `Number.isInteger(use.held)`.
  The level and the slot still go by `held`.
- `scripts/commands.mjs:277`, `rollFeatures`: `heldUses: true`, last in both objects (:284, :326).
- The comments of `ROLL_FIELDS` (:25), `prepareUse` (:217, :245), those two functions and
  `rollFeatures` (:266, where `areaCheck` is "last", and :275); and in the module's README.md:456,
  after "shows that level.": "Since 0.64.0 one that would then spend a slot, pressed just as that
  concentration ends, isn't made, where the app says that it counts on the spell being held."

### The app

- `src/utils/hello-features.ts:47`: `'heldUses'`, last of `HELLO_ROLL_FLAGS`, and in its comment;
  not in `ROLL_FEATURES`, as no page asks. It's an optional boolean at
  `src/schemas/sending-stone.ts:1877` and `src/types/sending-stone.ts:1817`.
- `src/schemas/roll-request.ts:711`: `held: z.literal(true).optional()`, which `castingRules` (:980)
  takes on an attack or a use alone. `src/types/roll.ts`: `held?: true` on `UseSource` (:102) and
  `RollRequestInput` (:408); an attack's source has it (:76), "never sent" until now.
- Every seat and companion says it: an attack in `toRollRequest`
  (`src/features/rolling/utils/request-bodies.ts:59`), a use in `makeUse`
  (`character-pane/use-picking.ts:152`, by `action.heldAt`) and `sendUse`
  (`src/features/rolling/hooks/use-table-rolls.ts:405`).
- `src/utils/requests/payloads.ts:27`, `rollPayload`, as an older module isn't told what it doesn't
  know: `if (!campaign.rollFeatures.includes('heldUses')) delete command.held`
- **The server looks too,** as it has the new sheet before the page does, so modules 0.61.0 to
  0.63.0 gain as well: `checkSlot` (`src/utils/requests/checks.ts:669`, asked for an attack and a
  use) begins `if (heldNoLonger(input, action)) return 'concentration'`, a function of its own:
  `input.held === true && action.consumesSlot !== false`.

### PROTOCOL.md

1. `features` (:1541): `heldUses` after `areaCheck` among the keys; "and, last, `areaCheck`" loses
   ", last,"; after "nothing more is sent or taken for it.": "And since module 0.64.0, last,
   `heldUses`, `true` whatever the rolls: an attack or a use may say, with `held`, that it counts on
   its spell being held ([Attacks](#attacks))."
2. `reason` (:1915), before "`null` when done.": "Since module 0.64.0, for an attack or a use that
   says `held`, also `"concentration"`: its spell is no longer held, and nothing was used, spent or
   posted; see [Attacks](#attacks)."
3. The fields that a roll names (:3313): `held`, after `slot`.
4. Attacks, after `slot` (:3674): "| `held` | Optional, since module 0.64.0, where the hello says
   `heldUses`: `true` for an activity with [`heldAt`](#what-an-item-rolls), which counts on its
   spell being held. Where the spell no longer is as the command's turn comes, one that would then
   spend a slot is refused (`"concentration"`), and nothing is used, spent, posted, begun or ended;
   one that never spends a slot is made at the slot named, else at its own level, beginning no
   concentration. Where the spell was cast again meanwhile, it's made at the level held now. Ignored
   for a forward and a Cast activity. Left out, `null` or `false`, the spell is cast anew where it
   isn't held, as before. Anything else is refused (`"invalid"`, `error` `"held"`). |"
5. Spells and features, after `slot` (:3813): "| `held` | Since module 0.64.0, as for an attack. |"
6. "Additions within protocol 2", at its end (:3255): "- Module 0.64.0 takes `held` on an
   [`attack`](#attacks) or a [`use`](#spells-and-features) of a held spell's later activity, and
   refuses it (`"concentration"`) where the spell is no longer held and it would spend a slot;
   `features.rolls.heldUses` says so. A module before 0.64.0 ignores the field and casts the spell
   anew, so a listener sends it only where the hello says `heldUses`."

### What must go on as it is

- **A good use is never turned down.** Just cast, the sheet late: the row has no `heldAt`, so
  nothing is said. Cast again at another level: made at the level held now. An item's spell, a
  cantrip, a forward, a spell held by an effect that isn't concentration: never `heldAt`.
- One refusal may surprise: a part for the moment a spell ends, whose own data spends a slot. It had
  spent one unsaid; now it's refused, and a second later its row names the cost.
- **Two limits, as today,** of a part that never spends a slot. Just after the end it's made at the
  spell's own level, not at the one its list showed. Once the page has heard, it says no `held`, so
  a part that takes its spell's concentration begins it again and ends a newer one, as those of
  three spells do in dnd5e 5.3.3, the 2014 Heroism among them, and of ten in 6.0.5.
- **Versions.** With modules 0.61.0 to 0.63.0, what's pressed within half a second to a second after
  the end, or just before, is still cast anew. That's worked out, not measured: a command waits up
  to 500 ms to be fetched (`src/constants/sending-stone.ts:744`), then for its turn
  (`scripts/commands.mjs:887`). Older modules, older apps and open pages go on as today. An app put
  back refuses `held` from a page of this version until it's reloaded; the module can go back alone.

### Tests

- **Module:** F28 in `test/fvtt/in-foundry.mjs`, in its four variants ("59 harnesses, 148 runs"
  stays). With `held`, a save is made for no slot while its spell is held; once it has ended,
  another held since, it's refused to the player, the Gamemaster and a companion, and nothing
  changes; one that never spends a slot is made; `'yes'` is refused. Without, it's cast anew. Its
  header and `test/harness-all.sh:178` say so; nine more harnesses list the new flag or field.
- **App, Jest:** `later-rolls.integration.test.tsx` (the bodies posted, both refusals' words),
  `checks`, `payloads`, `roll-request` and `hello-features`, one case or line each.
- **App, browser:** one check in `e2e/summons-e2e.mjs`, 8b, Use pressed as the spell has just ended
  in Foundry: `e2e/regress.sh:478-480` goes from 83, 73, 82 to 84, 74, 83. The flag goes last in the
  lists at `summons-e2e.mjs:420`, `companionsaves-e2e.mjs:226`, `laterdice-e2e.mjs:337`,
  `midi-e2e.mjs:334`, `prompts-e2e.mjs:184, :362` and `uses-e2e.mjs:569`, no count changed.

**Proved** under dnd5e 5.3.3 and 6.0.5, with and without the stand-in Midi-QOL, by the module's 148
runs, those six suites and Jest, the only run of the server's look. **Left out:** the level in place
of `true`, as it would matter only to a roll made after its spell has ended, and a number that the
module mostly ignores is harder to explain; and the same guard on damage on its own, as only a
homebrew part, with damage, uses of its own and a slot in its data, spends one unsaid there.

**CHANGELOG.md:95,** from "The second or so" on: "One pressed in the second or so before the page
has heard is turned down too: always with module 0.64.0 or newer, mostly with 0.61.0 to 0.63.0. (app
and module, item 203)". 203 leaves ROADMAP.md.

**At the table,** in step 11 of ROADMAP.md's list (:946): a player waits at Use on a later roll of
Conjure Animals or Call Lightning. The Gamemaster ends the concentration in Foundry and says "now";
the player presses at once. The tray says the words above, no slot is gone, and nothing is held.

## 202. A number alone, on its own

**Today** a number with no dice, which no attack or use waits for, is rolled in the app alone, and
the tray says nothing of the table. Yet two switches in Settings, each for one device, off until
turned on, say that damage goes to the game. "Damage on its own" says "Damage you roll goes to …"
(`sheet-settings/utils.ts:15`), but an Unarmed Strike's 1 + 3 doesn't. "Turn off Cast with no slots
left" says "Damage still goes to Foundry" (:35), and in Help "its damage still goes"
(`src/features/help/constants.ts:220`), but with no slot left Aid's 5 doesn't, even with both on.
The app sends only a held spell's (`src/utils/alone-choices.ts:33`); module 0.63.0 makes any.

**Instead,** the tray says "At the table: 4 · on its own, for your Gamemaster to apply" ("for you to
apply" at the Gamemaster's seat), and Foundry has a damage or healing card. With the first switch
on, one that costs a slot or a use opens the picker first, as dice do, where a tap had asked
nothing; its Spend is on the first time (`use-picker/constants.ts:5`). No word is new, and both
switches' are true, but for damage whose dice the game can't say, rolled in the app as today.

**The app goes by the module's version,** as for `laterDice` (`src/db/campaign-events.ts:413`),
since a flag would leave 0.63.0 out. The module's scripts and the database's columns don't change:

- `src/utils/alone-choices.ts`: `makesNumbersAlone(module)`, true from 0.63.0;
  `numberGoes(numbersAlone, held)`, that or today's sign, a held spell's `spendsSlot`; `madeAlone`
  and `mayGoAlone` take its answer, not `held`. **The second half of `numberGoes` stays for good:**
  a module run from a checkout reports 0.1.0, and `e2e/links-e2e.mjs:1834` passes only by it.
- `src/utils/hello-features.ts:77`: `helloCampaignData(features, module)` adds `'numbersAlone'` to
  `rollFeatures`; `campaign-events.ts:394` passes the module. `ROLL_FEATURES`
  (`src/constants/sending-stone.ts:209`) lists it, for both seats and a companion's pane.
- It goes from `use-table-rolls.ts:893` by `character-pane/roll-actions.ts:109`,
  `action-entry/types.ts:39, :129` and `action-entry/use-damage-rolls.ts:193` to `viewOf`
  (`action-entry/utils.ts:107`), which `againTarget` (:741) must hand its `damage` too. A row's
  `alone` says `numbers: true`, not `held` (`src/types/roll.ts:855`,
  `src/features/sheet/utils/damage-alone.ts:62`). The server asks the same (`checks.ts:579`).
- **In `viewOf`, item 216's part for a spell's menu ([small-ones.md](small-ones.md)) goes on top:**
  `const numbers = numberGoes(!!rolling?.numbersAlone, held?.get(action.id))` stays,
  `const { asksKind, verb } = owedOf(action, rolling)` follows it, and `const { activity } = action`
  goes. Its cognitive complexity is then 14 of the linter's 15: nothing more goes in. This item's
  three test cases of it then need `asksKind: () => false` and `owes: () => false` too.
- Comments on the old rule: `src/types/sending-stone.ts:377, :680`, `action-entry/utils.ts:173`,
  `damage-alone.ts:31`, `kept-rolls/utils.ts:267`, `checks.ts:542`. PROTOCOL.md:3254, after "which
  only such a module sends": ", and that any other's is, from the hello's `module.version`".

**Tests,** in Jest: `alone-choices`, `hello-features` (0.62.0 no, 0.63.0 yes), `availability`,
`checks`, `action-entry/utils`; the chip "Unarmed Strike damage, 1 + 3, goes to the table on its
own", `dice: []` posted and the tray's words, in `action-entry.alone.integration.test.tsx`; and
beside the case at `slots.integration.test.tsx:358`, with "Turn off Cast with no slots left" on,
"Damage on its own" off and no slot left, a number alone goes to the table where the game makes one,
and stays in the app where it doesn't. In the browser, one check in `e2e/alone-e2e.mjs`, whose
module then says 0.64.0 (:46) and whose Thorin gets an Unarmed Strike: its number goes to the table
with no dice, and Foundry's card has it. `e2e/regress.sh:252-254` goes from 126, 133, 126 to 127,
134, 127. **Proved** so, and with module 0.63.0; that the module makes these is its
`test/fvtt/alone.mjs`, case 18.

**Versions:** module 0.63.0 or newer, whatever dnd5e and Midi-QOL, from Foundry's first load after
the deploy; anything older, as today. 202 leaves ROADMAP.md. **CHANGELOG.md,** under Fixes:

> **A number alone goes to the game where a switch says that damage does.** An Unarmed Strike's 1 +
> Strength, or Aid's 5, was rolled in the app alone, though "Damage on its own" and "Turn off Cast
> with no slots left" both say that damage goes to the game. One that costs a slot or a use asks
> first whether to spend it, as dice do. With module 0.63.0 or newer, once Foundry has been loaded
> again. (app, item 202)

**At the table.** With "Damage on its own" on, tap an Unarmed Strike's number, no attack made: the
tray's words above, and a damage card of it in Foundry. With "Turn off Cast with no slots left" on
instead and no slot left, tap Aid's 5, at the 2nd level if asked: the same, and a healing card.

## 205. The two browser checks: closed

- **dnd5e's own copy as the constant companion** (`e2e/constant-e2e.mjs`): the app draws what the
  module lists as constant, and `test/fvtt/companions.mjs` (from :3748) holds which copy that is.
- **A held part's own roll** (`e2e/summons-e2e.mjs`, 8b): its Conjure Animals has none, only damage,
  whose 4d8 at the 4th is checked there. No spell of dnd5e's has one that reads the level, and the
  module's `test/fvtt/alone.mjs`, case 17, holds one that does. 205 leaves ROADMAP.md.

## The app's README.md

- **A row for v0.64.0,** above v0.63.0's (:49), for the whole batch: "Damage or healing rolled from
  its card in Foundry not rolled a second time from the app, without Midi-QOL; a held spell’s later
  roll turned down where its spell has just ended, before the page has heard; a roll whose number of
  dice is worked out, as the 2024 Mirror Image’s or the 2014 Sleep’s, rolled from the app, a
  casting’s at the level it was last used at; and under dnd5e 6, damage so written made with the
  player’s dice". With an older module: "Such damage is rolled again where the page isn’t told of
  the first; one pressed in that last moment casts the spell anew and spends a slot; such a number
  is shown and can’t be tapped; and under dnd5e 6 Foundry throws such damage’s dice".
- **v0.63.0's,** for 202, ends "and damage or healing that’s a number alone, as an Unarmed Strike’s
  or the 2024 Heroism’s temporary hit points, made on its own"; and, with an older module, "and a
  number alone is rolled in the app alone, with no Healing again".

## The order

203 in the module, then in the app (either may go live first, as nothing is sent before the hello
says so; the browser check needs both). Then 202 and, on top, 216's part of `viewOf`. In
`use-table-rolls.ts` item 214 calls its own state `own`, as `held` is 203's word there. If the
batch must shrink, 203's app part alone leaves half a second to a second of the fault.
