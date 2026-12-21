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

Two more found reading it, both today's behaviour under Midi-QOL, and both of Midi's own
transformations alone: `midiRefusal` is reached only through `midiUse` (`:1104-1105`), and
`runUseCommand` sends every activity that isn't Midi's (`isMidiActivity`,
`scripts/midi-economy.mjs:44-46`, those without its `setupTargets`) to dnd5e's own paths before
Midi is looked at (`:185-190`), so dnd5e's own transformation, where Midi's activities don't replace
dnd5e's, is posted at no one already, with Midi or without.

- **Midi's own of dnd5e 6's mode `"form"` is refused at no one,** as `midiNeedsTargets` asks the
  type alone, though dnd5e 6 puts that form on its user, whoever is targeted. Its form path
  (`_triggerSubsequentActions`, 6.0.5 `module/documents/activity/transform.mjs:151-161`, then
  `#transformToForm`, `:216-225`) takes the user's own tokens, not the targets: `getSceneTargets`
  given the actor reads the controlled tokens that are its own, else its own active tokens
  (`module/utils.mjs:801-807`). It adds the actor itself where it has none (`:221-222`), and
  applies the form to each that holds its own copy of the item (`:225`). (`:186-187`, which falls
  back to the user's character, is the card's Transform button for a creature, mode not `"form"`.)
  That's dnd5e's code; how Midi treats mode `"form"` isn't in the stand-in, and is a table check.
  Every mode `"form"` use from the app is a marked one: it's never transformable
  (`transformInPlay`, `scripts/sheet-transform.mjs:174`), and `"transform"` isn't among the kinds
  used directly (`USES`, `scripts/sheet-rolls.mjs:39`). One on its user alone is cast at their
  token by commit 1 (Q4), so Q3 asks only of those whose targets name others.
- **A marked one of Midi's on its user alone is refused at no one too:** prepareUse casts Midi's own
  on its user alone at their token only when it's chosen as it's cast (`atUser`,
  `command-uses.mjs:363`, `Boolean(transforming)`), and a marked one never is.

## The design, by file

### Module commit 1: which transformations need someone

- **`scripts/target-counts.mjs`** (Ground), beside `midiRequiresTargets` (`:98`) and
  `midiHoldsCount`: a new exported predicate, `midiTransformsTargets(activity)`, true for one of
  Midi's own (`isMidiActivity`), of type `"transform"`, whose mode isn't dnd5e 6's `"form"` (which
  dnd5e 6 puts on its user, whoever is targeted), read as `activity.transform?.mode` itself:
  `transformMode` is in `sheet-transform.mjs`, layer 4, which Ground may not import.
  `target-counts.mjs` already imports `midi-economy.mjs`; no import is added, and the guard's
  `LAYERS` don't change. Its header comment (what it holds: more targets than a count and Midi's
  counts) gains the transformations Midi makes only at their targets, as module CLAUDE.md §6 asks,
  and so does its comment in `LAYERS` (`test/import-layers.mjs:94`, "more targets than a count").
- **`scripts/command-uses.mjs`, `midiNeedsTargets`:** its first line asks
  `midiTransformsTargets(activity)` in place of `activity.type === "transform"`. It's reached only
  for Midi's own activities, so in effect only Midi's mode `"form"` is let through, to the general
  rule below it, which with `affects` `"self"` or no `affects` refuses nothing (Q3). The
  predicate's `isMidiActivity` arm asks nothing new here; it's there for `describeUse`'s mark, so
  that the refusal and the mark ask one predicate.
- **`prepareUse`'s `atUser`** (`:363`): also true for a marked use (`asIs`) of Midi's own
  transformation on its user alone (`mostTargets(activity) === 0`), asked by `isMidiActivity` as the
  unmarked arm asks it, so mode `"form"` too: it's cast at their token, not counted among those it
  takes, as an unmarked one has been since module 0.59.0 (Q4). So for a Midi transformation on its
  user alone, of any mode, the three agree: a target is drawn (the user), so the refusal isn't
  reached, and the mark is never sent (`self`).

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
- **`src/types/sending-stone.ts`,** the use's targets type, `SheetUseTargets` (`:1200`, beside
  `capped`): `someone?: true`. **`src/schemas/sending-stone.ts`,** the use's targets schema
  (`:565`): `someone: leftOut(z.literal(true))`. Not `attackArea`'s (`:788`), which the module
  never sends it on, and whose type, a `Pick` of `SheetUseTargets` (`:809-812`), takes nothing new.
- **`src/features/sheet/utils/transforms.ts`,** beside `atOnceOf`: `someoneOf(transform, targets)`,
  true where `atOnceOf(transform)` or `targets?.someone`; `use-choices.ts:173` passes it as
  `someone`. The picker's own handling of `someone` (`whomOfUse`,
  `src/features/sheet/components/use-picker/utils.ts:1285-1350`) is today's: no "No target" to tap,
  none ticked, and, with no one listed, no Cast; its words are today's for a use that must be made
  at someone (Q5).
- **`asks`** (`use-picker/utils.ts:347-422`), which decides whether the picker opens at all: beside
  the `transformAsks` check, true where `someoneOf(transform, picking.action.activity?.targets)`
  holds. A marked use has no `transform` block, so `transformAsks` never opens it, and out of a
  fight its targets are none (`targetsFor`, `:131-150`): without this line a marked transformation
  with no levels, pools, ammunition or modes is sent at once at no one
  (`character-pane/use-picking.ts:77-92`), as today, and `someone` is never read.
- **`src/__tests__/golden/__snapshots__/routes.golden.test.ts.snap`:** the answer bodies at
  `:16014` and `:16060`, `"inFoundry":2` made 3, the snapshot rewritten, its diff only that value.
- **No Help words change** if Q5 is answered as recommended.

## The commits, in order

1. **Module, `fix(uses): which transformations Midi-QOL makes only at their targets (182)`:** the
   predicate, the refusal, `atUser`; `target-counts.mjs`'s header comment and its `LAYERS` comment
   (`test/import-layers.mjs:94`); harness rows; the "Since module 0.62.0" sentence on
   `test/harness-all.sh`'s `in-foundry` line (`:164`); PROTOCOL.md's "Uses finished in Foundry" and
   an entry.
2. **Module, `feat(sheet): a marked use that needs someone says so, at inFoundry 3 (182)`:** the
   format, the mark; harness rows; PROTOCOL.md's features cell, actions cell and "Uses finished in
   Foundry", and an entry.
3. **App, `feat(picker): a marked transformation that needs someone asks for one (182)`:** the
   constant, type, schema, util and its use in `use-choices` and `asks`; Jest, the golden routes
   snapshot among it; `e2e/summons-e2e.mjs`'s answer of `inFoundry` 3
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
  only at someone: under Midi-QOL, one of its own transformations, not on its user alone and not,
  under dnd5e 6, one of mode `"form"`, which dnd5e puts on its user; left out otherwise, never
  `false`, and always without Midi-QOL".
- **"Uses finished in Foundry"** (`:3989` on): under Midi-QOL, since module 0.62.0, one of Midi's
  own transformations is refused at no one (`"target"`) only where Midi makes it only at its targets
  (`midiTransformsTargets`): one of dnd5e 6's mode `"form"` is posted at no one as any use; one on
  its user alone, marked, is cast at their token; and the mark above. dnd5e's own transformation,
  where Midi's activities don't replace dnd5e's, was never refused so and isn't now.
- **Additions within protocol 2,** two entries, one for each module commit.

## Calls made

- **The name, `someone`,** the picker's own word for a use that must be made at someone
  (`src/features/sheet/components/use-picker/types.ts:92-93`), so that the app reads the mark
  exactly as it reads `atOnce`.
- **A format, not a feature key:** the mark is on uses finished in Foundry, which `inFoundry`
  governs; `inFoundry` 3 says an app reads it, and every older module reads 3 as at least what it
  knows (0.58.0 to 0.60.0 `>= 1`, `scripts/in-foundry.mjs:28`; 0.61.0 `>= ANY_KIND`).
- **The predicate in Ground, in `target-counts.mjs`,** reading the mode itself, as said: beside
  `midiRequiresTargets`, Midi's other rule of a use that needs targets, which `midiRefusal` asks
  beside it. Not `midi-economy.mjs`, also Ground and the home of `isMidiActivity`, whose header is
  Midi's economy and which activities are Midi's, not whom Midi needs. Either way a header comment
  grows; this one keeps Midi's targets rules together.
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
- **Q3, Midi's own transformation of mode `"form"` (open):** a Midi-QOL transformation that turns
  its caster into a form (dnd5e 6's `"form"` mode) but can be aimed at others: with no one picked it
  goes ahead (Recommended), as dnd5e itself would turn the caster (6.0.5 `transform.mjs:221-222`;
  dnd5e puts the form on the caster whoever is picked) and as any use goes where Requires Targets
  doesn't refuse it; or keep refusing it; or stop offering it. One aimed only at the caster is cast
  at the caster, as in Q4. How Midi treats mode `"form"` isn't known from the module's code: a table
  check. (dnd5e's own transformation, where Midi's activities don't replace dnd5e's, is posted at no
  one already, as it never reaches Midi's refusal.)
- **Q4, a marked one on its user alone (open):** cast at their token, as an unmarked one is since
  module 0.59.0, folded in here (Recommended); or a new item.
- **Q5, the picker's words (open):** today's words for a use that needs someone (Recommended), so
  nothing new is written; or, proposed, "The game needs someone to transform."; or, proposed,
  "Midi-QOL transforms only those you target." Words a player sees are yours.

## Tests and proofs for the reviewer

### Harness, `in-foundry.mjs`, in its four runs as they apply

- **Commit 1, under `MIDI=1` and `MIDI=1 DND5E6=1`:** F20 (`:964-1005`) kept: Shapes of the Pack,
  Midi's own, refused "target" at no one and posted at the Kobold. New rows: a mode `"form"`
  transformation of Midi's (`MIDI=1 DND5E6=1`) posted at no one, its card in chat; the same at a
  creature, at the creature; a marked Midi transformation on its user alone cast at their token,
  its card naming them, not counted toward its count; and a marked one of mode `"form"` on its user
  alone (`MIDI=1 DND5E6=1`), cast at their token too. One regression row, which passes before and
  after: a transformation without Midi's `setupTargets`, as dnd5e's own is where Midi's activities
  don't replace dnd5e's, posted at no one by dnd5e's own path.
- **Commit 2:** under `MIDI=1`, a marked Midi transformation not on its user alone carries `someone`
  to an app that answers 3, not to one that answers 2; never in the `X=1` runs; never on one on its
  user alone; never on mode `"form"`; and over every marked transformation in the harness's sheets,
  `someone` is present exactly where the refusal at no one is "target".
- **Proofs:** with `midiNeedsTargets` back to `type === "transform"`, the mode `"form"` row at no
  one fails; with the predicate's mode check taken out, the same; with `atUser`'s `asIs` arm taken
  out, both Self rows fail; with that arm asking `midiTransformsTargets` in place of
  `isMidiActivity`, the mode `"form"` Self row fails; with the mark sent at 2, the format row fails;
  with the mark's `self` check taken out, the Self row fails; with the predicate in `describeUse`
  replaced by `type === "transform"`, the agreement row fails. The regression row isn't a proof.

### Jest, in the app

- **`transforms.test.ts`:** `someoneOf`, a table: `atOnce` alone, `someone` alone, both, neither, no
  transform.
- **`use-picker/utils.test.ts`:** `whomOf` rows with `someone` from the mark: no "No target", none
  ticked; with no one listed, nothing to cast.
- **The schema:** `someone: true` kept; `false`, a string, or absent left out.
- **`use-picker/utils.test.ts`, `asks`:** a marked use with `targets.someone`, no combat, no levels
  or pools: true; the same without the mark: false.
- **`src/features/sheet/__tests__/transforms.integration.test.tsx`:** a marked transformation with
  `someone`, out of a fight, opens the picker, offers no "No target" and no Cast, and sends nothing.
- **`src/app/api/events/route.test.ts:110`:** the answer's `inFoundry` 3; and the golden routes
  snapshot (`routes.golden.test.ts.snap:16014`, `:16060`), rewritten, its diff only that value.
- **Proofs:** with `use-choices.ts` passing `atOnceOf(transform)` alone, the `whomOf` mark row
  through the hook fails; with the new `asks` line taken out, the `asks` row and the integration
  case fail; with the schema's `leftOut` dropped, the `false` row fails.

## Documents

The module's README.md, the Layout rows of `target-counts.mjs`, `in-foundry.mjs`, `command-uses.mjs`
and `sheet-rolls.mjs` where their words go untrue; `target-counts.mjs`'s header comment and its
comment in `test/import-layers.mjs`'s `LAYERS` (`:94`), in commit 1; PROTOCOL.md as above. The app's
CHANGELOG under `## v0.62.0-rc`; ROADMAP's done record for item 182 and the found item for Requires
Targets.

## To check at the table

With Midi-QOL: a transformation Midi transforms only at its targets, marked Used in Foundry, out of
a fight: its picker offers no No target and says why, and nothing is sent; in a fight, at a target,
it's posted and Midi transforms the target. Under dnd5e 6, a mode `"form"` transformation of Midi's
that can be aimed at others goes with no one picked, and the caster takes the form, as dnd5e 6
would turn them. A marked Midi transformation on its caster alone, as Wild Shape is, is cast at the
caster.

## Risks

- **Mode `"form"` under Midi-QOL** isn't in the stand-in: if Midi refuses it at no one after all,
  Midi's own refusal shows in Foundry and nothing is spent; the table check finds it, and Q3's other
  answers are one line each.
- **An app that answers `inFoundry` 3 with an older module** gets no `someone`; its picker is
  today's, as with any module before 0.62.0.

## Overlaps

`scripts/sheet-rolls.mjs` with `held-damage` (`activityRolls`, another function). PROTOCOL.md's
actions cell (`:477`) with `held-damage`'s `damage`, another sentence; its Additions in landing
order. `e2e/summons-e2e.mjs` and `e2e/regress.sh` with `held-damage`, other lines.

## Size

M: about one and a half days, the module's two commits and the app's, with reviews and landings.
