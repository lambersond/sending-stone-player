# Batch 22: roll-kinds, a roll's kind under dnd5e 6 (item 183)

Part of [batch 22](README.md), which wins where the two differ. Module scripts are cited at cdc24f2,
where the rename lane moves no line; dnd5e's at its pinned 6.0.5 in the module's `.cache/dnd5e/`.

Changed on 2026-12-23 to match the build: the module commit landed as c8d6d62 and its paired e2e
commit as ab7f710 (README.md). The design held, total cover a Miss as called, with three things the
reviews added, each held by a `chat6` case: a typed message's item and activity are its flags' only
where its `system` names none; a typed message whose flags name another kind is still told by its
type; and under Midi-QOL the module's own attack on an activity Midi hasn't taken over, which now
has its roll, is told as dnd5e's own attack is with Midi-QOL, by dnd5e's highlight of its d20 at one
target and at two not at all, unless players are told every result, as under dnd5e 5 with Midi-QOL.
With Midi's activities in dnd5e's place, as by default, the app's attack is Midi's own, its card
read by `midiHits` as before. So the check's "With Midi-QOL there too, the same" holds only for an
attack Midi hasn't taken over, at one target, and ROADMAP.md's check 5 says both. `chat6` goes from
8 checks to 13 and `area-check`'s two `DND5E6=1` runs from 15 and 20 to 16 and 21. `results
DND5E6=1` wants 13, and with the module at dffd17a fails at 2 of 13.

## The item

183 (`ROADMAP.md:1357`): under dnd5e 6, the module writes `flags.dnd5e` on a use's card and on its
attack and damage rolls (`scripts/command-uses.mjs:854`, `:875`, `:931`, `:1856`), with the player's
picks in `targets` and the card in `originatingMessage`. Its chat events read what a message is from
its dnd5e flags wherever they name `roll`, `messageType` or `targets` (`dnd5eSource`,
`scripts/chat-data.mjs:788-805`):

```js
const said =
  own && ['roll', 'messageType', 'targets'].some(key => own[key] !== undefined)
if (!said && systemTyped(message)) return systemSource(message)
```

dnd5e 6 writes no `flags.dnd5e.roll` and keeps a roll's kind in the message's own type and `system`
(`systemSource`, `:841-860`; `systemRollType`, `:877`). The module's `targets` are enough to make
`said` true, so such a message's `roll` and `messageType` read as none; `attackResults`
(`:1005-1008`) tells hit or miss only where `roll.type` is `"attack"`. So an attack from the app
under dnd5e 6 reaches the app's chat with no hit or miss.

**Shown in planning:** a block in `test/fvtt/chat6.mjs`, run `X=1 DND5E6=1`, posting the module's
own attack, damage and card as dnd5e 6 types them with the flags the module writes, fails at cdc24f2
(its first assertion: `messageType` none, `roll` null) and passes with the change below; with the
change, every `DND5E6=1` run of `test/harness-all.sh` passed, in a scratch copy since removed.
ROADMAP's "Not traced end to end, and no harness case reads it" is stale.

## The design, by file

- **`scripts/chat-data.mjs`, `dnd5eSource`:** where `systemTyped(message)`, the source is built from
  `systemSource(message)` whatever the flags say; from the flags, only `targets` where they're an
  array, and `item` and `activity` where `system` has none. The `said` line goes. An untyped
  message, every message under dnd5e 5.3.3 among them, is read from its flags as today:

```js
if (systemTyped(message)) {
  const src = systemSource(message)
  if (!own) return src
  return {
    ...src,
    item: src.item ?? own.item ?? null,
    activity: src.activity ?? own.activity ?? null,
    targets: Array.isArray(own.targets) ? own.targets : src.targets,
  }
}
```

- **The flags' `targets`, where they're an array.** On the module's own card, attack and damage
  (`:854`, `:931`, `:875`, and `:1856`, the damage's from its card's stored picks), they name the
  picks, and `sixthData` has written the same in `system` since module 0.61.0
  (`scripts/command-uses.mjs:810-818`). Flags and `system` can differ, and then the flags win: on
  Midi-QOL's use card the module writes `flags.dnd5e` only through `ownCard`, the picks
  (`:1433-1440`, hooked where a pick is off the canvas or the area is around its user, `:1451`),
  while `system` names only the targets the canvas draws, as dnd5e's own use writes the user's
  targets there, which the module has set to the drawn picks (`:1380`; in the stand-in,
  `test/fvtt/activity5e.mjs:674-677`, which Midi's mixin reaches through `super`;
  `test/fvtt/midi-fake.mjs:1352` writes them itself only for an emanation with no template; what
  real Midi writes is a table check): in `A4` under `MIDI=1 DND5E6=1`, the four picks in the flags,
  the three drawn in `system`, so the off-canvas Bandit is kept by the flags alone. Otherwise Midi's
  card is made with the module's own flags alone (`:1458-1462`), and real dnd5e 6, which writes no
  `flags.dnd5e` on a use's card (6.0.5 `module/documents/activity/mixin.mjs:239-243`), has it read
  from `system`, before the change and after. The harness can't show that path: under `DND5E6=1` the
  stand-in's use writes dnd5e 5's `flags.dnd5e` on 6's cards too (`test/fvtt/activity5e.mjs:676`),
  its `targets` `[]` where a harness doesn't turn on `port.targets` (`messageFlags`, `:638-644`), so
  there such a card is read from those flags, before the change and after (a found item, README.md).
  Where the module names none, `[]` (an enchantment's card, `:966`; Midi-QOL's enchantment card,
  `midiEnchantNow`, `:1629`; a utility's formula roll, `scripts/command-rolls.mjs:1746`), dnd5e 6
  fills `system.targets` with the Gamemaster's targets of the moment (6.0.5 `mixin.mjs:239-243`,
  `utility.mjs:91-95`), which the module's `[]` is there to override. So the flags win where they're
  an array, and `system`'s are read only where they aren't.
- **A hit die from the app** carries the module's `flags.dnd5e.roll` alone, `{ type: "hitDie" }`
  (`scripts/command-rolls.mjs:1644`), so it's read from its flags today: `messageType` none, its
  roll `"hitDie"`, no targets. dnd5e 6 types its message `"hitDie"` (6.0.5
  `module/documents/actor/actor.mjs:2047`), one of `SYSTEM_TYPES` (`scripts/chat-data.mjs:46-49`),
  with no targets of its own (`rollHitDie` names none in `system`), so with the change it's read
  from `system`: `messageType` `"hitDie"`, the same roll (`systemRollType`, `:877-879`), no
  targets. The app reads `messageType` only to tell a use's card (`src/utils/table-view.ts:395`),
  so it shows nothing new.
- **Total cover:** `coveredOutcome` (`:1025-1029`) already returns `"miss"` for a source `from`
  `"system"`; with the change, the module's own attack at a target under total cover is such a
  source, so it reads Miss, as dnd5e 6's card draws it and as the app judges an attack it makes
  itself. No change to `coveredOutcome` (a call, "Calls made").
- **No other script moves.** `chat-data.mjs` stays in its layer; no import is added.

## The commits, in order

1. **Module,
   `fix(chat): under dnd5e 6, the module's own attacks and damage told by their kind (183)`:** the
   change above; the harness cases below, in `chat6.mjs` and `area-check.mjs`; the "Since module
   0.62.0" sentence on `test/harness-all.sh`'s `chat6` line (`:63`) and `area-check` line (`:184`);
   PROTOCOL.md's `messageType`, `roll` and `targets` rows (`:1274-1275`, `:1277`) and an entry
   under "Additions within protocol 2", after 0.61.0's.
2. **App, paired,
   `test(e2e): results under dnd5e 6, an attack with the module's own flags hit or missed (183)`:**
   `e2e/results-e2e.mjs`'s `DND5E6` part (`:398`), which posts a typed attack and expects
   `['Goblin, Hit', 'Orc, Miss']`, gains the same attack with the module's own flags on it
   (`originatingMessage`, `targets`), expecting the same; `e2e/regress.sh:174`'s want, 12, becomes
   about 13, set as built. Run with the module checkout at commit 1.

## Protocol

- **`messageType` and `roll`** (`PROTOCOL.md:1274-1275`): "Since module 0.62.0, under dnd5e 6, read
  from the message's own type and data even where the module's own dnd5e flags are on it, as on its
  attacks, damage and cards from the app; so its attacks and damage have their `roll` (`"attack"`,
  `"damage"` or `"healing"`), a card or roll on which it names no targets (an enchantment's card,
  Midi-QOL's enchantment card, a utility's formula roll) has `messageType` `"usage"` or `"generic"`,
  and a hit die from the app `"hitDie"`, where each had none."
- **`targets`** (`:1277`), whose "under dnd5e 6 from `system.targets`" hasn't been true where the
  module's flags name them since dnd5e 6 was first read (module 0.30.0, whose `said` rule read such
  a message from its flags, and whose cards and attacks carried `flags.dnd5e.targets`): corrected
  with no stamp, as what has always held, "under dnd5e 6, the module's own `flags.dnd5e.targets`
  where they're an array (on its cards, attacks and damage from the app: the player's picks, or `[]`
  where it names none), else `system.targets`, `uuid` their `actor`". The one case 0.62.0 changes,
  flags of the module's with no `targets` array, now `system.targets` where they were none, is the
  entry's: no message the module sends has targets in `system` there (a hit die from the app names a
  roll alone, and its `system` no targets).
- **Additions within protocol 2:** "Module 0.62.0, under dnd5e 6, tells a chat message by its own
  type and data even where the module's own `flags.dnd5e` are on it, so an attack from the app now
  has its `roll` and its hit or miss, total cover a miss, its damage its `roll`, a card or formula
  roll that names no targets has its `messageType`, and a hit die from the app its `"hitDie"`; its
  `targets` stay the module's where its flags hold a `targets` array, the player's picks or none,
  and are `system.targets` where they hold none, as on a hit die from the app, whose `system` names
  none either."

Nothing a listener must adapt to: an older app reads the fields it always has. The app tells a use's
card by `message.type` `'usage'` as well as by `messageType` (`src/utils/table-view.ts:394-396`), so
a card's new `messageType` changes nothing it shows. What it does show anew: its table view names a
row by `roll.type` (`combatAction`, `:370-388`; `attackOf`, `:462-484`; `rollLabel`, `:854-895`), so
under dnd5e 6 the module's own attacks, damage and healing from the app gain the action the view
gives them (attack, spell attack, damage or healing) and the item's name as their label, as under
dnd5e 5, where today their `roll` is none.

## Calls made

- **Only `targets`, `item` and `activity` from the flags.** `originatingMessage` comes from
  `systemSource` as dnd5e 6 stores it; the flags' `messageType` and `roll` are never read on a typed
  message.
- **Total cover reads Miss,** settled by `coveredOutcome` as it stands, not asked: dnd5e 6's card
  draws a miss, and the app judges its own attack so. Showing nothing, as the chat does today, would
  need `coveredOutcome` to tell the module's own attack from a system one, a branch for one case.
  (The plan's first draft asked it as a question; it's a call, and a harness case holds it.)
- **No harness run added:** the block goes in `chat6.mjs`, whose one run is the dnd5e 6 one, and the
  card's case in `area-check.mjs`'s A4, whose two `DND5E6=1` runs read it.

## Questions for the owner

None.

## Tests and proofs for the reviewer

- **Harness, `chat6.mjs`** (one new block, "The module's own attack, damage and use card (item
  183)"), each message's `system.targets` written as `sixthData` writes it, the picks: the module's
  attack typed `"attack"` with `flags.dnd5e.targets` and `originatingMessage`: `messageType`
  `"attack"`, `roll` `{ type: "attack" }`, its `originatingMessage` the card; its targets hit,
  missed and, at total cover, missed, as `system` holds the roll; its damage `messageType`
  `"damage"`, its targets the picks, as both `system` and the flags name them; its card
  `messageType` `"usage"`, `roll` null, its targets the picks. And a card typed `"usage"` with
  `flags.dnd5e.targets` `[]` and `system.targets` naming the Gamemaster's own target, as an
  enchantment's card or Midi's enchantment card is: `messageType` `"usage"`, `roll` null, its
  targets `[]`. And a hit die typed `"hitDie"` with the module's `flags.dnd5e.roll`
  `{ type: "hitDie" }` alone, as `rollHitDie` writes it: `messageType` `"hitDie"`, `roll`
  `{ type: "hitDie" }`, no targets.
- **Harness, `area-check.mjs`, A4** (`:596-630`): under both `DND5E6=1` runs, the Fireball's card as
  the app was told it before the area is placed (`before`, `:598`) has `messageType` `"usage"` and
  `roll` null (both null at cdc24f2, as the second critique's run of A4 there printed them), and its
  targets the four picks, Goblin, Orc, Wolf and Bandit. Under `MIDI=1 DND5E6=1` those are the flags'
  that `ownCard` writes on Midi's use card (`scripts/command-uses.mjs:1435`), while its `system`
  names only the three drawn (the Bandit is on another scene, `test/fvtt/area-check.mjs:452`, and
  `offCanvasTargets` is on under Midi, `:538`): so the case shows the flags winning, the Bandit
  kept. Under `X=1 DND5E6=1` flags and `system` both name the four.
- **Proofs:** with the `said` line put back, the `chat6.mjs` block fails at its first assertion,
  the hit die's `messageType` with it, and A4's case in both `DND5E6=1` runs (`messageType` null);
  with `targets` taken from `src` instead of the flags, the `[]` card's targets assertion fails, and
  A4's case under `MIDI=1 DND5E6=1` loses the Bandit; with `coveredOutcome`'s `"system"` line taken
  out, the total cover assertion fails, so the call is held by a case.
- **e2e:** the paired check fails with module commit 1 reverted in the checkout (the run's own
  pairing proof).

## Documents

The module's README.md, `chat-data.mjs`'s Layout row, if its words go untrue; PROTOCOL.md as above.
The app's CHANGELOG under `## v0.62.0-rc`, Fixes, its line naming both what the chat now shows (Hit
and Miss on the module's own attacks under dnd5e 6, which it never showed there) and what the table
view gains (those attacks' and their damage's action and item, as under dnd5e 5); ROADMAP's done
record for item 183.

## To check at the table

At a dnd5e 6 world: an attack from the app at two targets, one hit and one missed, shows Hit and
Miss on each in the app's chat; one at a target under total cover shows Miss; the app's table view
shows the attack's row and its damage's with their action and the item's name, as at a dnd5e 5
world; with Midi-QOL on too, the same.

## Risks

- **Midi-QOL under dnd5e 6** is known from its stand-in alone. If Midi writes `flags.dnd5e.roll` of
  its own on a typed message that disagrees with its type, the module now reads the type. The
  stand-in puts its rolls on its card as they are (`test/fvtt/midi-fake.mjs:759`), read as the card
  is; A4's new case reads Midi's use card under `MIDI=1 DND5E6=1`. What real Midi writes under
  dnd5e 6 is known only from the table's check.
- **A world module** that writes `flags.dnd5e.messageType` on a typed message is no longer believed;
  dnd5e 6's own type is.

## Overlaps

PROTOCOL.md's Additions with `held-damage` and `midi-someone` (landing order). `e2e/regress.sh` with
all areas, a different line.

## Size

S: about half a day to a day with its paired check, reviews and landing.
