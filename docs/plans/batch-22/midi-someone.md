# Batch 22: midi-someone, a transformation under Midi-QOL that needs someone (item 182)

Part of [batch 22](README.md), which wins where the two differ. Module scripts are cited at cdc24f2,
where the rename lane moves no line; the app's at e601969. Midi-QOL's source isn't in the tree:
what's said of Midi is the module's own reading of it and its stand-in, `test/fvtt/midi-fake.mjs`.

## The item

182 (`ROADMAP.md:1417`): Midi-QOL transforms only its targets, so the module refuses a
transformation with none drawn, "target" (`midiNeedsTargets`, `scripts/command-uses.mjs:1328-1336`,
asked in `midiRefusal` at `:1178`), whatever Requires Targets says:

```js
// Since 0.59.0 a transformation, whatever Requires Targets says: Midi transforms only its targets.
if (activity.type === 'transform') return true
```

One marked to be finished in Foundry (item 174) is described with `inFoundry` and `form` alone, no
`transform` block (`describeUse`, `scripts/sheet-rolls.mjs:1708-1741`), so the app's `atOnceOf`
(`src/features/sheet/utils/transforms.ts:80`) is false for it and the picker's `someone`
(`src/features/sheet/components/use-picker/use-choices.ts:173`) with it: the picker offers No target
and, out of a fight with no one to pick, it goes at no one. The player learns why only from the
refusal, "a target can’t be picked, or there are too many", once it's sent.

Two more found reading it, both today's behaviour under Midi-QOL:

- **`midiRefusal` asks it of every transformation** while Midi is on, Midi's own or not
  (`isMidiActivity`, `scripts/midi-economy.mjs:44-46`, Midi's activities being those with its
  `setupTargets`). dnd5e's own transformation, where Midi's activities don't replace dnd5e's,
  transforms its scene targets or else the user's character, and of mode `"form"` its user (6.0.5
  `module/documents/activity/transform.mjs:186-187`, `:221-222`): it needs no one.
- **A marked one of Midi's on its user alone is refused at no one too:** prepareUse casts Midi's own
  on its user alone at their token only when it's chosen as it's cast (`atUser`,
  `command-uses.mjs:363`, `Boolean(transforming)`), and a marked one never is.

## The design, by file

### Module commit 1: which transformations need someone

- **`scripts/target-counts.mjs`** (Ground), beside `midiRequiresTargets` (`:98`) and
  `midiHoldsCount`: a new exported predicate, `midiTransformsTargets(activity)`, true for one of
  Midi's own (`isMidiActivity`), of type `"transform"`, whose mode isn't dnd5e 6's `"form"` (effects
  put on its user), read as `activity.transform?.mode` itself: `transformMode` is in
  `sheet-transform.mjs`, layer 4, which Ground may not import. `target-counts.mjs` already imports
  `midi-economy.mjs`; no import is added, and the guard's `LAYERS` don't change.
- **`scripts/command-uses.mjs`, `midiNeedsTargets`:** its first line asks
  `midiTransformsTargets(activity)` in place of `activity.type === "transform"`. A transformation it
  doesn't hold for falls to the general rule below it, which with `affects` `"self"` or no `affects`
  refuses nothing (Q3).
- **`prepareUse`'s `atUser`** (`:363`): also true for a marked use (`asIs`) of Midi's own
  transformation on its user alone (`mostTargets(activity) === 0`), so it's cast at their token, not
  counted among those it takes, as an unmarked one has been since module 0.59.0 (Q4).

### Module commit 2: the mark (gated by Q1)

- **`scripts/in-foundry.mjs`:** `TARGET_NEEDED = 3`, beside `ANY_KIND = 2` (`:16`), a format of
  `inFoundry`.
- **`scripts/sheet-rolls.mjs`, `describeUse`:** on a marked use (`asIs`) where
  `midiTransformsTargets(activity)` holds and it isn't on its user alone (`self`), for a campaign
  whose app answers `inFoundry` 3 or more, `targets.someone: true`; left out otherwise, never
  `false`, and always without Midi-QOL, as `capped` is. A heartbeat's answer that changes
  `inFoundry` already sends the sheets again; Midi's settings change no mark here (the predicate
  reads the activity alone).
- **The refusal and the mark agree:** both ask `midiTransformsTargets`; a harness row holds them
  together.

### The app commit (after module commit 2)

- **`src/constants/sending-stone.ts:446`:** `IN_FOUNDRY` 3.
- **`src/types/sending-stone.ts`,** the activity targets type (`:1200`, beside `capped`):
  `someone?: true`. **`src/schemas/sending-stone.ts`,** both activity targets schemas (`:565`,
  `:788`): `someone: leftOut(z.literal(true))`.
- **`src/features/sheet/utils/transforms.ts`,** beside `atOnceOf`: `someoneOf(transform, targets)`,
  true where `atOnceOf(transform)` or `targets?.someone`; `use-choices.ts:173` passes it as
  `someone`. The picker's own handling of `someone` (`whomOfUse`,
  `src/features/sheet/components/use-picker/utils.ts:1285-1350`) is today's: no "No target" to tap,
  none ticked, and, with no one listed, no Cast; its words are today's for a use that must be made
  at someone (Q5).
- **No Help words change** if Q5 is answered as recommended.

## The commits, in order

1. **Module, `fix(uses): which transformations Midi-QOL makes only at their targets (182)`:** the
   predicate, the refusal, `atUser`; harness rows; the "Since module 0.62.0" sentence on
   `test/harness-all.sh`'s `in-foundry` line (`:164`); PROTOCOL.md's "Uses finished in Foundry" and
   an entry.
2. **Module, `feat(sheet): a marked use that needs someone says so, at inFoundry 3 (182)`:** the
   format, the mark; harness rows; PROTOCOL.md's features cell, actions cell and "Uses finished in
   Foundry", and an entry.
3. **App, `feat(picker): a marked transformation that needs someone asks for one (182)`:** the
   constant, type, schema, util and its use; Jest; `e2e/summons-e2e.mjs`'s answer of `inFoundry` 3
   (`:409-419`, and its header, `:8`) and the comment above `e2e/regress.sh:432`. No e2e part is
   added: no marked Midi transformation is in the suites (`e2e/uses-e2e.mjs`'s Shape of the Wolf,
   `:2344`, is Midi's own under `MIDI=1`, unmarked).

Commits 1 and 2 land in lane 1 after `roll-kinds` and `held-damage`; commit 3 in lane 2 after
`toast-holds`, with the module checkout at commit 2 for its e2e runs.

## Protocol

- **The features cell** (`PROTOCOL.md:24`): "Since module 0.62.0 too, `features`' `inFoundry` at 3
  or more says the listener reads `someone` on a use [finished in
  Foundry](#uses-finished-in-foundry) that needs someone; a heartbeat's answer that changes the
  number has the campaign's sheets, and its companions', sent again."
- **The actions cell's targets** (`:477`): after `capped`, "and since module 0.62.0, to a listener
  that answers `"inFoundry": 3`, `someone`, `true` on a use finished in Foundry that the game makes
  only at someone: under Midi-QOL, one of its own transformations, not on its user alone, but under
  dnd5e 6 one that puts effects on its user; left out otherwise, never `false`, and always without
  Midi-QOL".
- **"Uses finished in Foundry"** (`:3989` on): under Midi-QOL, since module 0.62.0, a transformation
  is refused at no one (`"target"`) only where Midi makes it (`midiTransformsTargets`): dnd5e 6's
  mode `"form"` and dnd5e's own where Midi's activities don't replace dnd5e's are posted at no one
  as any use; one of Midi's own on its user alone, marked, is cast at their token; and the mark
  above.
- **Additions within protocol 2,** two entries, one for each module commit.

## Calls made

- **The name, `someone`,** the picker's own word for a use that must be made at someone
  (`src/features/sheet/components/use-picker/types.ts:92-93`), so that the app reads the mark
  exactly as it reads `atOnce`.
- **A format, not a feature key:** the mark is on uses finished in Foundry, which `inFoundry`
  governs; `inFoundry` 3 says an app reads it, and every older module reads 3 as at least what it
  knows (0.58.0 to 0.60.0 `>= 1`, `scripts/in-foundry.mjs:28`; 0.61.0 `>= ANY_KIND`).
- **The predicate in Ground,** reading the mode itself, as said.
- **Transformations only.** Requires Targets' refusal of other uses at no one isn't marked (Q2);
  recorded as a found item.

## Questions for the owner

- **Q1, how the app learns it (open):** a new mark, `targets.someone`, sent to an app that answers
  `inFoundry` 3 (Recommended): the picker asks for someone before anything is sent, and an older app
  is sent nothing new; stop offering such spells under Midi, which takes a spell away that works in
  a fight; or leave it to the refusal after sending, as today. Gates commit 2 and the app commit,
  which wait for an answer.
- **Q2, the mark's scope (open):** transformations only now, with Requires Targets a new item
  (Recommended), as its "combat" and "tokens" hang on the fight and the scene as the use is made and
  the sheet can't say them beforehand; also under "always"; also under "combat" and "tokens".
- **Q3, a transformation Midi doesn't make only at its targets (open):** posted at no one as any use
  is (Recommended): under dnd5e 6 mode `"form"`, which puts effects on its user, and dnd5e's own
  where Midi's activities don't replace dnd5e's, which makes it at the user's character; keep
  refusing them at no one; or stop offering them under Midi. How Midi treats mode `"form"` isn't
  known from the module's code: a table check.
- **Q4, a marked one on its user alone (open):** cast at their token, as an unmarked one is since
  module 0.59.0, folded in here (Recommended); or a new item.
- **Q5, the picker's words (open):** today's words for a use that needs someone (Recommended), so
  nothing new is written; or, proposed, "The game needs someone to transform."; or, proposed,
  "Midi-QOL transforms only those you target." Words a player sees are yours.

## Tests and proofs for the reviewer

### Harness, `in-foundry.mjs`, in its four runs as they apply

- **Commit 1, under `MIDI=1` and `MIDI=1 DND5E6=1`:** F20 (`:964-1005`) kept: Shapes of the Pack,
  Midi's own, refused "target" at no one and posted at the Kobold. New rows: a mode `"form"`
  transformation (`MIDI=1 DND5E6=1`) posted at no one, its card in chat; the same at a creature, at
  the creature; a transformation without Midi's `setupTargets`, as dnd5e's own is where Midi's
  activities don't replace dnd5e's, posted at no one; a marked Midi transformation on its user alone
  cast at their token, its card naming them, not counted toward its count.
- **Commit 2:** under `MIDI=1`, a marked Midi transformation not on its user alone carries `someone`
  to an app that answers 3, not to one that answers 2; never in the `X=1` runs; never on one on its
  user alone; never on mode `"form"`; and over every marked transformation in the harness's sheets,
  `someone` is present exactly where the refusal at no one is "target".
- **Proofs:** with `midiNeedsTargets` back to `type === "transform"`, the mode `"form"` and
  dnd5e's-own rows fail; with the predicate's mode check taken out, the mode `"form"` row fails;
  with `atUser`'s `asIs` arm taken out, the Self row fails; with the mark sent at 2, the format row
  fails; with the mark's `self` check taken out, the Self row fails; with the predicate in
  `describeUse` replaced by `type === "transform"`, the agreement row fails.

### Jest, in the app

- **`transforms.test.ts`:** `someoneOf`, a table: `atOnce` alone, `someone` alone, both, neither, no
  transform.
- **`use-picker/utils.test.ts`:** `whomOf` rows with `someone` from the mark: no "No target", none
  ticked; with no one listed, nothing to cast.
- **The schema:** `someone: true` kept; `false`, a string, or absent left out.
- **`src/app/api/events/route.test.ts:110`:** the answer's `inFoundry` 3.
- **Proofs:** with `use-choices.ts` passing `atOnceOf(transform)` alone, the `whomOf` mark row
  through the hook fails; with the schema's `leftOut` dropped, the `false` row fails.

## Documents

The module's README.md, the Layout rows of `target-counts.mjs`, `in-foundry.mjs`, `command-uses.mjs`
and `sheet-rolls.mjs` where their words go untrue; PROTOCOL.md as above. The app's CHANGELOG under
`## v0.62.0-rc`; ROADMAP's done record for item 182 and the found item for Requires Targets.

## To check at the table

With Midi-QOL: a transformation Midi transforms only at its targets, marked Used in Foundry, out of
a fight: its picker offers no No target and says why, and nothing is sent; in a fight, at a target,
it's posted and Midi transforms the target. Under dnd5e 6, a mode `"form"` transformation goes at no
one and Midi puts its effects on the caster. A marked Midi transformation on its caster alone is
cast at the caster.

## Risks

- **Mode `"form"` under Midi-QOL** isn't in the stand-in: if Midi refuses it at no one after all,
  Midi's own refusal shows in Foundry and nothing is spent; the table check finds it, and Q3's other
  answers are one line each.
- **dnd5e's own transformation under Midi** is posted at no one where it was refused: dnd5e makes it
  at the user's character, as without Midi.
- **An app that answers `inFoundry` 3 with an older module** gets no `someone`; its picker is
  today's, as with any module before 0.62.0.

## Overlaps

`scripts/sheet-rolls.mjs` with `held-damage` (`activityRolls`, another function). PROTOCOL.md's
actions cell (`:477`) with `held-damage`'s `damage`, another sentence; its Additions in landing
order. `e2e/summons-e2e.mjs` and `e2e/regress.sh` with `held-damage`, other lines.

## Size

M: about one and a half days, the module's two commits and the app's, with reviews and landings.
