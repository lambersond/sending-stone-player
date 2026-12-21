# Batch 22: roll-kinds, a roll's kind under dnd5e 6 (item 183)

Part of [batch 22](README.md), which wins where the two differ. Module scripts are cited at cdc24f2,
where the rename lane moves no line; dnd5e's at its pinned 6.0.5 in the module's `.cache/dnd5e/`.

## The item

183 (`ROADMAP.md:1357`): under dnd5e 6, the module writes `flags.dnd5e` on a use's card and on its
attack and damage rolls (`scripts/command-uses.mjs:854`, `:875`, `:931`), with the player's picks in
`targets` and the card in `originatingMessage`. Its chat events read what a message is from its
dnd5e flags wherever they name `roll`, `messageType` or `targets` (`dnd5eSource`,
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
  array (the player's picks, which `system` holds only as the Gamemaster's of the moment), and
  `item` and `activity` where `system` has none. The `said` line goes. An untyped message, every
  message under dnd5e 5.3.3 among them, is read from its flags as today:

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

- **Total cover (Q6):** `coveredOutcome` (`:1025-1029`) already returns `"miss"` for a source `from`
  `"system"`; with the change, the module's own attack at a target under total cover is such a
  source, so it reads Miss, as dnd5e 6's card draws it. No change to `coveredOutcome`.
- **No other script moves.** `chat-data.mjs` stays in its layer; no import is added.

## The commits, in order

1. **Module,
   `fix(chat): under dnd5e 6, the module's own attacks and damage told by their kind (183)`:** the
   change above; the harness block below; the "Since module 0.62.0" sentence on
   `test/harness-all.sh`'s `chat6` line (`:63`); PROTOCOL.md's `messageType` and `roll` rows
   (`:1274-1275`) and an entry under "Additions within protocol 2", after 0.61.0's.
2. **App, paired,
   `test(e2e): results under dnd5e 6, an attack with the module's own flags hit or missed (183)`:**
   `e2e/results-e2e.mjs`'s `DND5E6` part (`:398`), which posts a typed attack and expects
   `['Goblin, Hit', 'Orc, Miss']`, gains the same attack with the module's own flags on it
   (`originatingMessage`, `targets`), expecting the same; `e2e/regress.sh:174`'s want, 12, becomes
   about 13, set as built. Run with the module checkout at commit 1.

## Protocol

- **`messageType` and `roll`** (`PROTOCOL.md:1274-1275`): "Since module 0.62.0, under dnd5e 6, read
  from the message's own type and data even where the module's own dnd5e flags are on it, as on its
  attacks, damage and cards from the app."
- **Additions within protocol 2:** "Module 0.62.0, under dnd5e 6, tells a chat message by its own
  type and data even where the module's own `flags.dnd5e` are on it, so an attack from the app has
  its hit or miss again, total cover a miss; its `targets` stay the player's picks."

Nothing a listener must adapt to: an older app reads the fields it always has.

## Calls made

- **Only `targets`, `item` and `activity` from the flags.** `originatingMessage` comes from
  `systemSource` as dnd5e 6 stores it; the flags' `messageType` and `roll` are never read on a typed
  message.
- **No harness run added:** the block goes in `chat6.mjs`, whose one run is the dnd5e 6 one.

## Questions for the owner

- **Q6, total cover (open):** under dnd5e 6, an attack from the app at a target under total cover:
  Miss (Recommended), as dnd5e 6's card draws it and as the app judges an attack it makes itself; or
  nothing, as the chat shows today. Nothing would need `coveredOutcome` to tell the module's own
  from a system attack, a branch for one case.

## Tests and proofs for the reviewer

- **Harness, `chat6.mjs`** (one new block, "The module's own attack, damage and use card (item
  183)"): the module's attack typed `"attack"` with `flags.dnd5e.targets` and `originatingMessage`:
  `messageType` `"attack"`, `roll` `{ type: "attack" }`, its `originatingMessage` the card; its
  targets hit, missed and, at total cover, missed, as `system` holds the roll; its damage
  `messageType` `"damage"`, its targets the picks, not `system`'s; its card `messageType` `"usage"`,
  `roll` null, its targets the picks.
- **Proofs:** with the `said` line put back, the block fails at its first assertion; with `targets`
  taken from `src` instead of the flags, the damage's targets assertion fails; with
  `coveredOutcome`'s `"system"` line taken out, the total cover assertion fails, so Q6's answer is
  held by a case.
- **e2e:** the paired check fails with module commit 1 reverted in the checkout (the run's own
  pairing proof).

## Documents

The module's README.md, `chat-data.mjs`'s Layout row, if its words go untrue; PROTOCOL.md as above.
The app's CHANGELOG under `## v0.62.0-rc`, Fixes; ROADMAP's done record for item 183.

## To check at the table

At a dnd5e 6 world: an attack from the app at two targets, one hit and one missed, shows Hit and
Miss on each in the app's chat; one at a target under total cover shows Miss; with Midi-QOL on too,
the same.

## Risks

- **Midi-QOL under dnd5e 6** is known from its stand-in alone. If Midi writes `flags.dnd5e.roll` of
  its own on a typed message that disagrees with its type, the module now reads the type. The
  `MIDI=1 DND5E6=1` runs of `in-foundry` and the other harnesses passed with the change.
- **A world module** that writes `flags.dnd5e.messageType` on a typed message is no longer believed;
  dnd5e 6's own type is.

## Overlaps

PROTOCOL.md's Additions with `held-damage` and `midi-someone` (landing order). `e2e/regress.sh` with
all areas, a different line.

## Size

S: about half a day to a day with its paired check, reviews and landing.
