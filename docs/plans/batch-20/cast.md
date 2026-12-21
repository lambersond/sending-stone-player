# Batch 20, `cast`: item 174, with Q2

Planned on 2026-12-15 (Eastern), that evening, from the app at c0b774e (`b20-plan`) and the module
at 60b3af0, read against dnd5e 5.3.3 and 6.0.5 in the module's pinned checkouts (`.cache/dnd5e/`,
untouched). Read only: nothing was built or run, no `.env` was opened, and no session or user row
was read. Midi-QOL's source isn't in the tree: everything said here of Midi comes from the module's
own handling of it (`scripts/command-uses.mjs`, `scripts/midi-economy.mjs`) and its stand-ins,
`test/fvtt/midi-fake.mjs` and `test/fvtt/transform5e.mjs`'s `MidiTransformActivity`, whose headers
say what they model and what they only suppose. Both repositories change; the batch ships as the
module's 0.62.0 ([README.md](README.md)). Code is cited as path:line in the repository its root
names: `scripts/`, `test/` and `PROTOCOL.md` are the module's (`fvtt-sending-stone`); `src/`,
`e2e/` and `ROADMAP.md` the app's (`sending-stone-player`); dnd5e's say so. Where this plan and
[README.md](README.md) differ, README.md wins, and the difference is in the result's problems.
Changed on 2026-12-17 to match the build: the lanes wrote into this plan as they built. `cast`'s
module lane, with its paired app commit (c369a6a, 122 lines added and 40 taken out), wrote its
review fixes: `ACTION_KEYS` gaining `heldAt`, the preview none for a marked use,
`refuseHeldConcentration`'s hook on only for a held part that takes concentration, the harness's F
rows as built, the ten key-order lines, and the proofs that go with them. `cast`'s app lane (cbe0194
and 247861a) wrote the Targets section re-cited, `HELD_AT`'s place, a row's `heldAt` kept, its Jest
cases as built, and two risks found in review: a marked transformation refused at no one under
Midi-QOL, and damage on its own of a held part not rolled at the level held. The other lines that
begin "Changed on 2026-12-17" are the documents pass's.
Changed on 2026-12-21 to match the release: batch 20 was tagged module v0.61.0 on 2026-12-19, with
batches 17 and 19 released under it, as until v1.0 there are no empty module releases (the owner's
word, 2026-12-21). This plan's text is kept: its 0.62.0 and v0.62 read as 0.61.0 and v0.61.

## The items

- **Item 174, a spell the app can't use, cast from the app** (`ROADMAP.md:1287-1300`), asked for on
  2026-12-14 at about 6:45 PM and put in batch 20 at about 6:50 PM. Your words: "Regardless of
  whether it is "used in foundry," I should be able to cast it and send it to foundry otherwise the
  GM needs to open the character sheet, find the spell and use it from foundry. As the GM I don't
  want to have to do that I just want to have the actions from the spell on a chat card. This should
  be the same for any spell that is "used in foundry""
- **Q2, a held spell's later parts**, item 139's question, built here because it shares item 174's
  use path (README.md, "Q2, a concentration spell's later parts free").

**Your answers this plan rests on** (the page "Batch 20 choices",
https://claude.ai/artifact/LbQJKL7iKyuMCVHHo7ifBQ, 2026-12-15, Eastern):

- **Q2 (`q2-139-kept`), round 1, about 9:11 AM:** "While a character concentrates on a spell, what
  should its later rounds cost from the app: Moonbeam's damage each turn, or Conjure Animals' save
  while its animals fight? This matters most once the new switch greys spells with no slot left."
  Your answer: **"Later parts free (Recommended)"**.
- **Q13 (`q13-174-unread`), round 2, about 2:15 PM:** "A few spells are built with a kind of action
  that another module adds, which Sending Stone can't read. Should Cast post those too?" Your
  answer: **"Post them all, nothing chosen"**, departing from the recommended "Name them as found",
  with the rule: "Go with B. One rule we want to follow is that we don't want to keep track of every
  variant; we want to be as agnostic as possible so that people can use homebrew or third-party
  spells and not run into issues."
- **Q12 (`q12-174-words`), round 3, about 4:23 PM:** "Once a spell like Conjure Animals can be cast
  from the app and finished by you in Foundry, what should its row and picker say?" Your answer:
  **"Gamemaster finishes (Recommended)"**.

What follows from them, as README.md fixes it: at `inFoundry` format 2 any spell's activity the app
doesn't use itself is marked by structure alone and posted by dnd5e with nothing chosen; the
player's picks go with it where the hello says `asIsTargets`; every marked use but a transformation
reads "Gamemaster finishes"; and while a character concentrates on a spell, its parts after the
first are free, used at the level it was cast at.

## What happens now

### In dnd5e (5.3.3; 6.0.5 where it differs)

- **`activity.use(usage, { configure: false })`** skips the usage dialog
  (`module/documents/activity/mixin.mjs:225`; 6.0.5 `:260`). Where dnd5e would ask, it takes its
  first unasked: a transformation's profile,
  `config.transform.profile ??= this.availableProfiles[0]?._id` (`transform.mjs:62`), asked only
  where there's more than one (`:69-70`); an enchantment's, `this.availableEnchantments[0]?._id`
  (`enchant.mjs:66-73`, asked only for more than one, `:77-78`).
- **Concentration:** `_prepareUsageConfig` sets `concentration.begin ??= true` for an activity that
  requires it, and at the limit `end ??=` the matching effect or the first (`mixin.mjs:470-479`,
  under 6.0.5 `:502`). `use()` begins it with `item.actor.beginConcentrating(activity, …)`,
  handing it `{ "flags.dnd5e.scaling": usageConfig.scaling }` (`:243-252`, the call at `:244`,
  under 6.0.5 `:279`). The effect is made by `createConcentrationEffectData`
  (`module/documents/active-effect.mjs:693-723`) with `flags.dnd5e.item.id` and
  `flags.dnd5e.activity`; its `flags.dnd5e.spellLevel` is the item's own level (`:721`), since
  `use()` works on `this.item.clone({}, { keepId: true })` (`mixin.mjs:189`) and changes only the
  clone's `flags.dnd5e.scaling` (`:511-516`). So the level a spell is held at is its own level plus
  the effect's `flags.dnd5e.scaling`.
- **Scaling:** `_prepareUsageScaling` makes it the slot's level less the spell's
  (`mixin.mjs:500-509`; 6.0.5 `:529-536`); `consume.spellSlot ??=` true for a leveled spell
  (`:438`).
- **So today, a held spell's later part used from the app** (Conjure Animals' save, cast at the 4th)
  spends a slot, ends the summoning's concentration and begins another: the use is a fresh casting
  in dnd5e's eyes.

### In the module (60b3af0)

- **The mark.** `usedAsIs` (`scripts/sheet-rolls.mjs:612-618`) allows only `AS_IS_KINDS`
  (`:48`): a summoning whose creature isn't found, and a transformation into one set creature, not
  Midi's. `useOf` (`:592-596`) marks one with `describeUse(item, activity, { asIs: true })`
  (`:1467-1492`, `inFoundry: true` at `:1486`) for an app that reads `inFoundry` 1, kept by
  `scripts/in-foundry.mjs` as a Set (`:15`, `noteInFoundryFormat` `:25-31`, `inFoundryReader`
  `:38-40`). Any other activity the app doesn't use (`usedHere`, `:629-638`) is described with no
  use, and the app shows "Used in Foundry".
- **The forward.** `forwardRolls` (`:1335-1373`) describes a forward only where its target's kind
  is in `FORWARDED` (`:58`), and never one whose target is marked (`:1340-1341`); `forwardable`
  (`scripts/command-uses.mjs:379-383`) refuses the rest.
- **The use.** `prepareUse` (`scripts/command-uses.mjs:216-365`) takes a marked use
  (`asIs`, `:237`) but refuses picks on it (`:241-243`), refuses a check not made here (`:248`) and
  an enchantment not in play (`:251`), and a marked transformation with more than one form at its
  level (`:284-285`). `dnd5eUse` (`:782-808`) posts it with `configure: false` and stores it
  (`storeUse`, `:899-901`). Under Midi a Midi activity goes to `midiUse` (`:951-959`), held behind
  `midiQueued` (`:966-970`), refused with words by `midiRefusal` (`:996-1033`) where Requires
  Targets wants targets; `midiUseNow` (`:1193` on) takes Place Template off the card of an area
  Auto Target would retarget (`templateRetargets`, `:1256-1258`).
- **Q2's pieces exist apart.** The sheet says `consumesSlot: false` for an activity dnd5e builds to
  spend no slot (`spendsNoSlot`, `:1179-1184`, put on at `:414`); a sheet is resent as any
  ActiveEffect is made or deleted (`scripts/character-sync.mjs:326-331`); the use picks a slot by
  `slotFor` (`scripts/command-uses.mjs:488-493`) and spends it.
- **The hello** sends `transforms: true` last in both returns of `rollFeatures`
  (`scripts/commands.mjs:278`, `:317`); `noteListenerFeatures` (`:405-430`) notes the readers,
  `noteInFoundryReader` at `:423`.

### In the app (c0b774e)

- `IN_FOUNDRY = 1` (`src/constants/sending-stone.ts:441`), answered in `FEATURES`
  (`src/constants/features.ts:121`).
- The use schema takes eight kinds (`src/schemas/sending-stone.ts:512-521`) and drops any other;
  its transform (`:559-564`) reads a marked use.
- The row's note: `inFoundryNote` (`src/features/sheet/components/action-entry/utils.ts:189-196`)
  says "Gamemaster transforms" for a transformation and "No creature in Foundry" for anything else
  marked. The tray: `finishingOf` (`:204-213`) gives `'summon'` or `'transform'`, and
  `finishingWords` (`src/features/rolling/utils/tray-words.ts:528-538`) says " · its creature isn’t
  in Foundry: your Gamemaster places one by hand" (`seatWords(role).placesByHand`,
  `src/utils/seat-words.ts:11`, `:39`).
- The picker's line: `summonLine` (`use-picker/utils.ts:583-586`), drawn by `SummonGo` only for a
  summoning with a summon block (`choices.tsx:342`), which a marked summoning never has: a marked
  use today has no line above its Go.
- The checks: `checkUse` sends a marked use to `checkAsIs` (`src/utils/requests/checks.ts:372`,
  `:446-455`), which refuses any choice and any pick; `picksTargets`
  (`src/utils/uses.ts:66-72`) offers no tick list for one.
- `consumesSlot: false` is carried (`src/utils/sheet-actions.ts:88`, `:259`;
  `src/utils/favorites.ts:369`; `src/utils/slim-sheet.ts:132`) and lets `checkSlot`
  (`checks.ts:616-645`) take any pool's level, whether any is left or not.

## The plan

### At the table

Thorin casts Conjure Animals from the app at the 4th. Its row reads "Gamemaster finishes" at
Alice's seat and "You finish" at yours; its picker says "Your Gamemaster finishes it in Foundry
from the card." above Cast; dnd5e's own card appears in Foundry, its first profile taken, its
Place Measured Template kept; the tray says "Cast at the table · your Gamemaster finishes it from
its card in Foundry". While Thorin concentrates on it, its save's picker says "As cast at the 4th
level · no slot spent" in place of the slot chips; sent, it spends nothing, his concentration
stays as it is, and its damage is the 4th level's. A homebrew spell, or one built with another
module's activity, gets Cast the same way, posted as dnd5e posts it.

### The module (0.62.0)

Each script stays in its layer (`test/import-layers.mjs:79` on), and each new import points down:
`sheet-rolls.mjs` (layer 4) and `command-uses.mjs` (layer 6) read `in-foundry.mjs` (layer 1);
`command-uses.mjs` reads `sheet-rolls.mjs`; `character-sync.mjs` and `creature-sync.mjs` (layer 5)
read `held-at.mjs` (layer 1); `commands.mjs` (layer 6) reads `character-sync.mjs`. No script
imports one above it, and none gains an `import()`.

#### `scripts/in-foundry.mjs` (layer 1, Ground)

- **The readers become a per-campaign Map of the format answered**, as `sheet-summon.mjs`'s are
  (`:30-77`): `readers = new Map()`; `noteInFoundryFormat` keeps `features.inFoundry` where it's an
  integer of 1 or more and returns the format before, 0 for none (today a boolean, `:25-31`).
- **`inFoundryReader(campaignId)`** stays, `inFoundryFormat(campaignId) >= 1`; a new
  **`inFoundryFormat(campaignId)`**, 0 for none.
- **`ANY_KIND = 2`**, exported: the format at which any spell's activity is marked, as
  `CHOOSE_FORMAT` is `sheet-summon.mjs`'s (`:35`) and `CHOOSE_TRANSFORM` `sheet-transform.mjs`'s
  (`:39`).
- The header (`:1-8`) gains: since 0.62.0, at format 2, any spell's activity the app doesn't use
  itself, by structure, not kind. It still imports nothing.

#### `scripts/held-at.mjs`, new (layer 1, Ground)

Which campaigns' apps read `heldAt`, as each such reader is a script of its own (README.md): a
header comment; `const readers = new Set()`; `noteHeldAtFormat(campaignId, features)`, the one
writer, keeping one whose `features.heldAt` is an integer of 1 or more and returning whether it
read it before; `heldAtReader(campaignId)`. It imports nothing. Its `LAYERS` row goes after
`feature-slots.mjs`'s (`test/import-layers.mjs:86-96`), on one line in their style: `'held-at.mjs',`
with the comment "imports nothing: which apps read the level a held spell's later parts are used
at, read from Sheets up".

#### `scripts/sheet-rolls.mjs` (layer 4, Sheets)

- **Imports** `ANY_KIND` from `in-foundry.mjs` (layer 1). It already imports `sheet-summon.mjs`
  and `sheet-transform.mjs` (layer 4) and `midi-economy.mjs`'s `isMidiActivity`.
- **`tablingInFoundry`** (`:200`) becomes the format, a number, 0 for none; `tablingSheet`
  (`:242-277`) takes `inFoundry=0` and a new `heldAt=false`, kept in a new `tablingHeldAt`, saved
  and restored as the others are.
- **`usableHere(item, activity, { summons, transforms })`**, exported, takes `usedHere`'s body
  (`:629-638`) with the formats given; `usedHere` calls it with the tabling ones. The Commands ask
  it the same of a use, so the sheet and the use agree on what is used here.
- **`usedAsIs(item, activity, format = 1, here = {})`** (`:612-618`): at `format >= ANY_KIND` and
  for a spell, the new `marksAnyKind`; else today's body, word for word, for format 1 and for
  features. `AS_IS_KINDS`' JSDoc (`:39-47`) says it now holds for format 1 and for features alone,
  and why: item 174 asks for spells.
- **`marksAnyKind(item, activity, here)`**, the structural rule, no list of kinds:

  ```
  function marksAnyKind(item, activity, here) {
    if ( !shownActivity(activity) || (activity.canUse === false) ) return false;
    if ( NOT_AS_IS.has(activity.type) ) return false;
    if ( isMidiActivity(activity) && (activity.type === "transform")
      && (activity.transform?.mode === "cr") ) return false;
    return !usableHere(item, activity, here);
  }
  ```

  with `const NOT_AS_IS = new Set(["attack", "cast", "forward"])`: an attack, which the app makes; a
  forward, marked where its target is (below); a Cast, the nested casting, which `activityRolls`
  hands to `castRolls` (`:796`) and `prepareUse` resolves to its spell's lead (`:227-230`) before
  either asks, so the entry is a guard for `usedAsIs` asked directly. A Cast whose spell's lead is
  marked carries that mark, as the staff's Cast does at format 1 (`test/fvtt/in-foundry.mjs:440`).
  These are structures, not kinds of spell: README.md's bounds. Midi's own transformation by
  Challenge Rating waits for a creature with the module's Midi queue held (`midiQueued`), so it
  stays in Foundry.

- **`useOf`** (`:592-596`) passes `usedAsIs` the tabling format and the tabling `summons` and
  `transforms`.
- **`forwardRolls`** (`:1335-1373`): at format 2 a target passes where its kind is in `FORWARDED`
  or it's marked (`usedAsIs` at the tabling format); `followUpCheck` and a forward that lets the
  level be chosen stay out (`:1336-1337`); the line that drops a marked target (`:1340-1341`) holds
  for format 1 alone. The forward's activity keeps `inFoundry: true`, its id the forward's, its
  targets at the forward's count, as any forward's are.
- **Q2, `heldLevelOf(item, activity)`**, exported:

  ```
  export function heldLevelOf(item, activity) {
    if ( (item?.type !== "spell") || castCopy(item) ) return null;
    const level = finite(item.system?.level) ?? 0;
    if ( (level < 1) || (visibleActivities(item)[0]?.id === activity?.id) ) return null;
    const itemOf = effect => effect.getFlag?.("dnd5e", "item") ?? effect.flags?.dnd5e?.item;
    const held = Array.from(item.actor?.concentration?.effects ?? [])
      .find(effect => itemOf(effect)?.id === item.id);
    if ( !held ) return null;
    const scaling = finite(held.getFlag?.("dnd5e", "scaling") ?? held.flags?.dnd5e?.scaling)
      ?? castScalingOf(held) ?? 0;
    return level + Math.max(0, scaling);
  }

  function castScalingOf(effect) {
    const card = game.messages?.contents?.findLast(message =>
      message.system?.concentration === effect.id);
    return finite(card?.system?.scaling);
  }
  ```

  The level held at is the spell's own plus the casting's scaling. dnd5e records it on the effect
  (`beginConcentrating(activity, { "flags.dnd5e.scaling": … })`, 5.3.3 `mixin.mjs:244`, 6.0.5
  `:279`); the effect's `spellLevel` is the spell's own level (dnd5e `active-effect.mjs:721`), so it
  isn't read. Where the effect has none, as under Midi-QOL, which begins concentration with no
  scaling given (`midi-fake.mjs:847`; `createConcentrationEffectData` reads scaling only from what
  it's given, 5.3.3 `active-effect.mjs:693-723`, 6.0.5 `:921-955`), it's read from the casting's own
  card: the newest message whose `system.concentration` names the effect, as dnd5e writes it (5.3.3
  `mixin.mjs:248`, 6.0.5 `:283`) and Midi does (`midi-fake.mjs:849`), and its `system.scaling`
  (5.3.3 `mixin.mjs:511-512`, 6.0.5 `:539`), absent at the spell's own level. It writes nothing and
  names no spell. "First" is the first activity the sheet lists (`visibleActivities`, `:84-96`).

- **`spendsNoSlot`** (`:1179-1184`) is true too where `heldLevelOf` gives a level: every app is sent
  `consumesSlot: false` on a held part, no gate. **`activityRolls`** (`:414`) adds
  `...(tablingHeldAt && held && { heldAt: held })` after `consumesSlot`; `castRolls` (`:804`) and
  `forwardRolls` (`:1339`) take `heldAt` out with `consumesSlot` where they destructure it, as
  neither is held (a forward is never a held part; its `consumesSlot` is its own). The rolls'
  JSDoc (`:295`) gains `heldAt`.

#### `scripts/sheet.mjs` and `scripts/sheet-slim.mjs` (layer 4)

- `characterSheet`'s terms (`scripts/sheet.mjs:44-69`) pass the numeric `inFoundry` and `heldAt`
  to `tablingSheet`.
- `ACTION_KEYS` (`scripts/sheet-slim.mjs:72`) gains `"heldAt"` after `"consumesSlot"`, listed beside
  it; it folds nothing today. A row is its item's first activity's, never held, so it has no
  `heldAt`, and an action a held part leads (one of its activities on a tab of its own) keeps its
  own through a slim sheet, as any key its row hasn't. `ACTION_KEYS`' JSDoc says so.

#### `scripts/character-sync.mjs` and `scripts/creature-sync.mjs` (layer 5)

- **`noteInFoundryReader`** (`scripts/character-sync.mjs:257-271`) compares formats:
  `was !== inFoundryFormat(campaignId)` sends the sheets again, so a heartbeat's answer that moves
  1 to 2 resends them. Its JSDoc says so.
- **`noteHeldAtReader(campaignId, features, type)`**, new and exported beside it, the same shape
  over `noteHeldAtFormat` and `heldAtReader`: a heartbeat's answer that changes it sends the sheets
  again; a hello's are sent after it anyway. An answer that changes both it and `inFoundry` sends
  them twice while a spell is held, once for each, as for any two readers that send them again.
- **`seatSheet`'s terms** (`:595-603`): `inFoundry: inFoundryFormat(campaign.id)` (`:600`) and a
  new `heldAt: heldAtReader(campaign.id)`.
- **`creature-sync.mjs`** (`:336-351`): a companion's terms the same (`inFoundry` at `:340`).
- No new hook: a concentration begun or ended already resends the sheet (`:326-331`), its held
  parts marked or not.

#### `scripts/command-uses.mjs` (layer 6, Commands)

- **Imports** `inFoundryFormat` and `ANY_KIND` from `in-foundry.mjs` (in place of
  `inFoundryReader`, `:31`), `summonFormat` from `sheet-summon.mjs` (`:23`), and `usableHere` and
  `heldLevelOf` from `sheet-rolls.mjs` (`:25-28`).
- **`runUseCommand`** (`:165-168`) passes `inFoundry: inFoundryFormat(campaign.id)` and a new
  `summonsFormat: summonFormat(campaign.id)`, which `prepareUse`'s options take as
  `summonsFormat=0` (`:216-218`). Not `summons`: `prepareUse` already declares `const summons`
  (`:304`), the boolean its summoning path reads, and an option of that name would be declared
  twice in one function, a `SyntaxError` as the script loads. Not `summonFormat` either, which
  would shadow the function imported by that name.
- **`prepareUse`** (`:216-365`):
  - `here = { summons: summonsFormat, transforms: shape }`, the keys `usableHere` reads, where
    `shape` is `transforms ? (choosable ? CHOOSE_TRANSFORM : 1) : 0` and `choosable` is
    `!linked && !given(command.of)`, as `transformable` already reads it (`:234-235`): the sheet
    and the use mark the same activity.
  - A forward at format 2: right after its target is found (`:225`), `forwardAsIs` asks
    `usedAsIs(named, cast, inFoundry, …)` of that target, with the formats `forwardRolls` asks it
    with on the sheet (never a choosable transformation's, as a forward's never is one);
    `forwardable` (`:379-383`, called where it is, `:226`) takes it as a fourth argument, which
    passes a target not in `FORWARDED`. A Cast is never marked (`NOT_AS_IS`), so a forward to one is
    refused there as today. `asIs` (`:237`) drops `!forward` and is `forwardAsIs` for a
    forward, `usedAsIs(item, activity, inFoundry, here)` for any other use.
  - **The picks refusal (`:241-243`) goes,** at every format: a use posted as it is takes the
    player's targets and self as any use does (`:296`, `:320-332`), written on the card.
  - The check refusal (`:248`) and the enchantment refusal (`:251`) skip a use marked so.
  - `enchants` (`:290`) is `activity.type === "enchant" && !asIs`: a marked enchantment is posted
    with nothing chosen, dnd5e taking its first, and an `enchant` choice sent with it is refused
    `invalid` as on any other kind.
  - The forms (`:284-285`): at format 2 a marked transformation is refused only where it offers
    none, and takes `forms[0]`, as dnd5e would unasked; at format 1, today's "exactly one".
  - **Q2:** `held = (!forward && !linked) ? heldLevelOf(item, activity) : null`; where held, the
    slot is `spell${held}` whatever the player sent (`:270-277`), `unslotted` is true (so
    `consume.spellSlot: false`, `:334-345`), and the usage gains
    `concentration: { begin: false, end: null }`. dnd5e then scales it from that slot
    (`_prepareUsageScaling`), spends none and begins nothing. At the concentration limit dnd5e fills
    `end` all the same, `begin` false or not (`_prepareUsageConfig`, dnd5e 5.3.3
    `mixin.mjs:470-479`, 6.0.5 `:498-507`; the stand-in, `test/fvtt/activity5e.mjs:786-794`), but
    `use()` reads it only inside `begin` (5.3.3 `mixin.mjs:243-253`, 6.0.5 `:278-289`), so nothing
    is ended on dnd5e's path. Midi-QOL's path is `midiUseNow`'s, below.
  - The result (`:361-364`) gains `asIs` and `held`.
- **`dnd5eUse`** (`:782-808`): a marked use stores `preview: null`, its card finished in Foundry
  with nothing from the app to follow, and `storeUse` (`:899-901`, JSDoc `:890-898`) gains
  `asIs: true` on it: the mark `area.md` reads to keep Place Measured Template and give no Place
  area.
- **`midiUseNow`** (`:1193` on): `templateRetargets` (`:1258-1259`) is false for `use.asIs`, so a
  marked card keeps Midi's Place Template, Auto Target on included; `storeUse` (`:1335-1339`) gains
  `asIs`; and the preview it stores (`:1332`) is none for a marked use, as `dnd5eUse`'s, asked of
  `!use.asIs` itself rather than left to `previewDamage`, which makes none for any kind but dnd5e's
  attack, save, damage and heal, none of which is marked today.
- **Q2 under Midi-QOL, a held part.** What follows is read from the module's own Midi handling and
  its stand-in, `test/fvtt/midi-fake.mjs`, not from Midi's source, which isn't in the tree. Midi
  puts concentration off for any activity that requires it, whatever the usage's `begin` says
  (`midi-fake.mjs:1246-1248`, `:1290`, its comment naming Midi's `MidiActivityMixin.ts:867-881`);
  once its checks pass it begins it itself, `actor.beginConcentrating(activity)` with no scaling
  given, and ends the usage's `end` where an effect was made (`WorkflowState_PreambleComplete`,
  `:839-853`). Its enchant activity does the same (its stand-in, `test/fvtt/enchant5e.mjs:520-527`).
  So a held use, and no other, gets two things, on both of the module's Midi paths, `midiUseNow`
  and `midiEnchantNow`:
  - The two concentration spreads, `midiUseNow`'s (`:1237-1238`) and `midiEnchantNow`'s
    (`:1404-1405`), send `concentration: { begin: false, end: null }`, never
    `prepared.concentration.end`, which dnd5e fills at the limit (above): nothing held is named to
    end. Any other use's spread is today's.
  - A `dnd5e.preBeginConcentrating` hook that answers `false` for the held spell's item on the
    use's actor, so that Midi's own call makes no effect: dnd5e asks the hook before it makes one
    (5.3.3 `module/documents/actor/actor.mjs:1039`, 6.0.5 `:1104`), and with none made Midi ends
    nothing (`midi-fake.mjs:848`). `refuseHeldConcentration(use, actor)`, the script's own, puts it
    on for a held use whose part takes concentration (`activity.requiresConcentration`), as only
    those Midi begins one for, and hands back what takes it off. Nothing for any other use, nor for
    a part that takes none: a hook on for the whole use would refuse the spell's concentration begun
    meanwhile, as the Gamemaster might cast it again in Foundry while the workflow waits. It answers
    `false` only for the held spell's item on the use's actor, any other concentration begun
    meanwhile made. Both ways off stay: it comes off at its first refusal, Midi's one beginning,
    before the saves the workflow may wait minutes on; and what it hands back, called as the use
    ends however it ends, takes it off where Midi began none, its use stopped before its checks
    pass. Both paths call it just before `activity.use`, inside
    `midiQueued`: `midiUseNow` (`:1292`), taking it off in that call's `.finally` (`:1295-1300`),
    as `noPlaceTemplate` is for one use alone; and `midiEnchantNow` (`:1410`), whose
    `await activity.use(…)` gains a `.finally` that takes it off. Whether Midi itself begins the
    concentration within `activity.use`'s promise, as its stand-in does (it runs the workflow's
    states before `use` returns, `midi-fake.mjs:1305`), and through `actor.beginConcentrating`, is
    a table check ("To check at the table").
- **A held enchantment,** on either path, begins nothing, so its card names no concentration and
  it's applied tied to none: `dnd5eEnchant` (`:836-839`) and `midiEnchantNow` (`:1429-1444`) hand
  `applyChosen` the concentration the card names, here none, and `midiEnchantNow`'s refusal of a
  card naming none (`:1432`) asks `prepared.concentration?.begin`, false for a held use. dnd5e
  does the same with `begin` false: its own self-enchantment ties only a concentration its use
  began (5.3.3 `module/documents/activity/enchant.mjs:129`, 6.0.5 `:130`). So the enchantment
  outlasts the held concentration; tying it to the held effect, which dnd5e has no path for, is
  left out.
- **Unchanged:** `midiRefusal` (`:996-1033`) refuses a marked Midi use at no one where Requires
  Targets wants some, with its words, as any; `midiQueued` holds the queue while a marked Midi use
  sets its picks as the Gamemaster's targets, as any. A marked activity of a kind Midi doesn't
  replace (`installMidi`, `test/fvtt/midi-fake.mjs:1584-1588`) goes to `dnd5eUse`, as the routing
  sends any non-Midi activity (`:174-180`).

#### `scripts/commands.mjs` (layer 6)

- **`rollFeatures`**: `asIsTargets: true` after `seats`' `gmCreatures`, in both returns (`:278`,
  `:317`), true whatever the rolls, as `summons` and `transforms` are; its JSDoc (`:208-262`) and
  return type (`:264-269`) gain it: "a use finished in Foundry takes the player's targets".
- **`noteListenerFeatures`** (`:405-430`) calls `noteHeldAtReader` after `noteInFoundryReader`
  (`:423`); its JSDoc (`:385-404`) names it.

#### The stand-in, `test/fvtt/activity5e.mjs`

`actor.beginConcentrating` (`:470-480`) takes `(activity, data = {})`, keeps `flags.dnd5e.scaling`
from `data`, as dnd5e merges it (`active-effect.mjs:693-723`), and first asks
`Hooks.call('dnd5e.preBeginConcentrating', actor, activity.item, data, activity)`, making nothing
where it answers `false`, as dnd5e does (5.3.3 `actor.mjs:1039`) and as
`test/fvtt/enchant5e.mjs:334` already models it; its other flags stay. Additive: the app's e2e
imports the stand-ins, nothing there reads the scaling, and no script, harness or suite hooks
`dnd5e.preBeginConcentrating` but `test/fvtt/enchant.mjs:707-709`, around one use of its own.
It holds no `homebrew` kind and gains none: the in-foundry harness and `uses-e2e` each register
their own on its exported `activityTypes` (`:184`) and `Activity` (`:540`).
`midi-fake.mjs`'s `WorkflowState_PreambleComplete` (`:839-853`) doesn't change: it already calls
`actor.beginConcentrating(activity)` with no scaling and ends nothing where no effect comes back,
which F23's and F24's MIDI rows read.

#### What doesn't change in the module

`PROTOCOL_VERSION` stays 2 (`scripts/constants.mjs:16`); `module.json` is never edited.
`AS_IS_KINDS` and the format 1 mark, word for word; features' marks; `midiRefusal`,
`midiNeedsTargets` (`:1162-1170`) and the Midi queue; `scaleAsUsed` (`:469-476`), which reads the
held slot as any; no new hook.

### The app (lane 2, after `cast`'s module part and `slots`' app part)

#### Constants, flags and schemas

- **`IN_FOUNDRY = 2`** (`src/constants/sending-stone.ts:441`), its JSDoc (`:436-440`) gaining "and
  from module 0.62.0, at 2, any spell's activity it can't use itself"; **`HELD_AT = 1`** beside it,
  with its JSDoc: "a held spell's later parts, the level they're used at (module 0.62.0)".
- **`FEATURES`** (`src/constants/features.ts:96-124`): `inFoundry: IN_FOUNDRY` stays at `:121`;
  `heldAt: HELD_AT` last; its JSDoc (`:78-94`) gains it. As built, `HELD_AT` sits after
  `TRANSFORMS` (`src/constants/sending-stone.ts:471`), not beside `IN_FOUNDRY`: the format
  constants, `HEALTH` to `HELD_AT` (`:387-471`), run in `FEATURES`' order, where `heldAt` is last.
- **`HELLO_ROLL_FLAGS`** (`src/utils/hello-features.ts:25-42`) gains `'asIsTargets'` after
  `seats`' `'gmCreatures'`; its JSDoc (`:20-24`) gains "and from module 0.62.0, take the player's
  targets on a use finished in Foundry".
- **`ROLL_FEATURES`** (`src/constants/sending-stone.ts:207-221`) gains `'asIsTargets'` after
  `'moreTargets'`, as `area.md` adds `'areaCheck'` after it: `checkUse` and the picker read a flag
  only through it (`src/utils/requests/availability.ts:29-39`).
- **The hello's schema** gains `asIsTargets: z.boolean().optional().catch(false)` after `seats`'
  line beside `moreTargets` (`src/schemas/sending-stone.ts:1814`), and its type a line; no
  migration.
- **The use's `type`** (`:512-521`) becomes `z.string().min(1).max(64)`, with the eight kinds kept
  as a local `USE_KINDS`; the transform (`:559-564`) reads a use of another kind only where it's
  marked `inFoundry`, and keeps a marked `enchant` with no `enchant` block. The result's use type
  (`:2283-2287`) goes from 32 to 64 with it, its `.catch` kept, so that a marked use of any kind the
  sheet reads has its result read too (README.md).
- **`heldAt: leftOut(z.int().min(1).max(9))`** beside `consumesSlot` (`:707-708`) and in
  `itemRollFields` (`:810`).

#### Types (`src/types/sending-stone.ts`)

- `SheetUse['type']` (`:828-836`) becomes `SheetUseKind`, two named types in the same file:
  `KnownUseKind`, the eight kinds as they are, and `SheetUseKind = KnownUseKind | (string & {})`;
  `inFoundry`'s JSDoc (`:851-857`) gains format 2. Its readers, named so the widening is read where
  it lands:
  - `src/utils/uses.ts:19` and `:87`, the two Sets: declared
    `const AT_NO_ONE: ReadonlySet<SheetUseKind> = new Set<KnownUseKind>(['enchant', 'summon'])`, and
    `AT_SELF` alike, so a misspelt member still fails tsc while `.has(use.type)` (`:70`, `:111-113`)
    still compiles; a homebrew kind is in neither, which is what they should answer.
  - The comparisons with one of the eight: `uses.ts:80-82`; `action-entry/utils.ts:96-103`, `:193`
    and `:211`; `src/utils/requests/checks.ts:407-408`. A homebrew kind never equals one, so each
    answers for it as for a kind it doesn't name, which is right in each (a marked use is read where
    `inFoundry` is, `:192`, `:210`). What the widening loses is tsc's no-overlap error for a
    misspelt literal there; each comparison is already exercised by its colocated Jest
    (`uses.test.ts`, `action-entry/utils.test.ts`, `checks.test.ts`), which would catch one.
  - `src/mocks/alone.ts:31`, `usedBy(id, type: SheetUse['type'])`: takes `KnownUseKind`, as a mock
    names only kinds the app knows.
- **`heldAt?: number`** after `consumesSlot` (`:674-679`): "The level a spell its character
  concentrates on is held at, for one of its activities after the first, used at it with no slot
  spent. Module 0.62.0, to an app that reads it; absent otherwise." The three Picks that name
  `'consumesSlot'` (`:1099`, `:1177`, `:1224`) gain `'heldAt'`.
- `LocalUse['finishing']` (`src/types/roll.ts:992-997`) becomes `'card' | 'transform'`: not stored,
  so no migration.
- `SeatWords` (`src/types/seats.ts:12-52`): `placesByHand` (`:25-29`) goes; `finishes` and
  `finishNote` come.

#### Carried as `consumesSlot` is

`heldAt` is carried where `consumesSlot` is: `src/utils/sheet-actions.ts:88`, `:259`;
`src/utils/favorites.ts:369`; `src/utils/slim-sheet.ts:132`; and `LEAD_ONLY`
(`action-entry/utils.ts:242-252`), as a row led by another drops it. `rollsOf`'s (`:259`) is kept
though no row is sent one (PROTOCOL.md: its spell's first activity is never held), as the schema
and `SheetRolls` let a row have it as they do `consumesSlot`, and the module's `ACTION_KEYS` lists
both; its comment says so, and `sheet-actions.test.ts` carries it from a row.

#### Words (`src/utils/seat-words.ts`, `src/utils/uses.ts`, the tray)

- **`WORDS`** (`src/utils/seat-words.ts:4-55`): `placesByHand` (`:11`, `:39`) goes, as nothing
  else reads it; new `finishes`, "your Gamemaster finishes" and "you finish", and `finishNote`,
  "Gamemaster finishes" and "You finish".
- **`finishedFromCard(use)`**, a new pure util in `src/utils/uses.ts`, the lowest scope its three
  readers share (the row, the picker, the tray's `finishingOf`): marked `inFoundry`, and not a
  transformation.
- **`finishingOf`** (`action-entry/utils.ts:204-213`) returns `'card'` where `finishedFromCard`,
  and `'transform'` as today.
- **`finishingWords`** (`tray-words.ts:528-538`): `'card'` gives
  `` ` · ${seatWords(role).finishes} it from its card in Foundry` ``; `'transform'` stays, with
  `seats`' creature (`finishingWords(finishing, role, creature?)`). Its JSDoc and `usedAt`'s
  (`:481-503`) say so.

#### The row (`action-entry/utils.ts`)

- **`inFoundryNote(use, role)`** (`:189-196`): a transformation keeps "Gamemaster transforms",
  seat-blind; anything else marked reads `seatWords(role).finishNote`. Its JSDoc says what's
  marked from module 0.62.0.
- `rowNotes` (`:418-434`), `activityDetail` (`:441-469`) and `entryDetail` (`:733-760`) take
  `role` in their options and pass it on; their callers, all client components, pass
  `useTableRole()` (`src/hooks/use-table-api.ts:22-24`): `action-entry.tsx:94`,
  `action-entry/activity-entry.tsx:49`, `actions-tab.tsx:468`, `:622`.
- **`viewOf`** (`:84-127`) gives a marked use no `damage` chip of its own, whatever its type: Cast
  shows, as for any use the app posts.
- "Used in Foundry" stays for an activity with no use at all: a feature's the app can't use, at
  any format, and anything to an app or module that marks nothing.

#### The picker (`src/features/sheet/components/use-picker/`)

- **`finishLine(role)`**, a new pure util in `utils.ts`: "Your Gamemaster finishes it in Foundry
  from the card." or "You finish it in Foundry from the card.", from `seatWords(role).finishes`
  capitalised.
- **`heldLine(level)`**, a new pure util in `utils.ts`: "As cast at the 3rd level · no slot
  spent", the level by `ordinal` (`src/utils/action-groups.ts:297-303`).
- **`choices.tsx`** draws `finishLine(role)` (`role`, `:130`) above `WhomChoice` (`:219-231`) where
  `finishedFromCard(action.activity)`, as the transformation's line is drawn (`:154-158`); and
  `heldLine(action.heldAt)` in place of the pools and levels `ChipRow`s (`:168-183`) where
  `action.heldAt`. No new component: two lines of text in the picker that holds them.
- **`choicesOf`** (`:173-197`) offers no pools or levels where `action.heldAt`; `castAtLevel`
  (`src/utils/casts.ts:103-113`) returns `action.heldAt` first, so the targets' count and the
  damage are the held level's.
- **`summonLine`, `SummonGo`, `transformLine`** (`:583-586`, `:593-596`) don't change: a summoning
  with creatures keeps "{Places} it in Foundry from the card.".

#### Targets (`asIsTargets`)

- Threaded as `moreTargets` is: `useTableRolls`
  (`src/features/rolling/hooks/use-table-rolls.ts:859-860`) gives `asIsTargets` where the stored
  hello says it; the pane (`character-pane.tsx:466`), `UsePicker` (`:54`, `:147`), `Choices`
  (`:79`, `:140`) and `useChoices` (`:50`, `:150`) pass it to `whomOf` and `whomOfUse`
  (`utils.ts:1047-1188`), and `usePicking` (`character-pane/use-picking.ts:86`) to `asks`.
- **`picksTargets(use, asIsTargets = false)`** (`src/utils/uses.ts:74-82`): a marked use picks where
  `asIsTargets`, as any use of its targets would. `offersSelf` (`:148-158`) takes the flag and
  hands it to `picksTargets`; `selfTarget` and `targetsFor` (`use-picker/utils.ts:99-111`,
  `:122-141`) take it, and `asks` (`:394`) and `whomOfUse` (`:1148`, `:1161`) pass it on.
  `selfDefault` (`uses.ts:132-139`) and `selfPick` (`use-picker/utils.ts:165-175`, from
  `whomOfUse` and `character-pane/roll-actions.ts:84`) don't take it, nor does `useChoices`' Self
  ticked at the start (`use-choices.ts:81-86`), which calls `selfTarget` without it: a use made at
  its user by default offers Self whatever the flag (`offersSelf`); a marked one used on its user
  alone (`targets.self`) goes at no one, `targets: []`, as before; and the kinds a range of Self
  makes at their user (`heal`, `utility`) the app uses itself, so the module never marks them
  (`usableHere`, `scripts/sheet-rolls.mjs:735-743`).
- **`checkUse`** (`src/utils/requests/checks.ts:372`): a marked use goes to
  `checkAsIs(input, takesPicks)`, `takesPicks` being `features.includes('asIsTargets')`. It refuses
  any choice (`unknown`) as today; with no picks it's taken; with picks or self, `target` unless
  `takesPicks`, else on to `checkSelf`, `tooMany` and `checkTargets` (`:387-396`), the per-kind
  branches skipped.
- **A held part's slot:** `checkSlot` (`:616-645`) already takes one sent with no slot where
  `consumesSlot: false` (`outOfSlots` is false for it, `action-groups.ts:160-168`).

#### Help (`src/features/help/constants.ts:52-53`)

The second sentence of each, `cast`'s; `seats` rewrites `:53` from its third sentence on. `seats`
lands first in lane 2 and this area rebases its sentence onto it; README.md's words table has both
paragraphs whole, as they end.

- **The player's (`:52`):** "A summoning whose creature isn’t in Foundry, a transformation into one
  creature, or any spell Sending Stone can’t use itself, such as one another module adds (Sending
  Stone 0.62.0 or later), has a button too: your Gamemaster finishes it in Foundry from its card."
- **The Gamemaster's (`:53`):** the same, ending "has a button too: you finish it in Foundry from
  its card."

The bracketed version is Help's own style (`constants.ts:260`), as `seats.md` uses it, because
`helpSections` isn't told the module's version (`src/features/help/utils.ts:37-56`).

#### Not changed in the app

`summonLine`, `SummonGo`, `transformLine`; a feature's "Used in Foundry"
(`e2e/activities-e2e.mjs:1246`, Fast Hands); the tray's `transformingWords`; `checkSlot`; the
result's schema but its use `type`'s bound.

## The data flow

1. The app answers a hello or heartbeat with `inFoundry: 2` and `heldAt: 1` (`FEATURES`); the
   module notes both (`noteListenerFeatures` → `noteInFoundryReader`, `noteHeldAtReader`) and, on a
   heartbeat whose answer changed either, sends the campaign's sheets again.
2. The sheet: for each spell activity not used here, `usedAsIs` at format 2 asks `marksAnyKind`;
   one marked is described `{ id, type, targets, inFoundry: true }` whatever its `type`; a forward
   to one is marked the same. While Thorin concentrates on a spell, its parts after the first are
   sent `consumesSlot: false`, and, to an app that reads it, `heldAt: 4`.
3. The app reads the marked use (any `type`, bounded), shows Cast, "Gamemaster finishes" and the
   finish line, and, where the hello says `asIsTargets`, a tick list. A held part's picker shows the
   held line and no slot chips.
4. The player sends `{ kind: "use", item, activity, targets?, self? }`; `checkUse` takes it
   through `checkAsIs`.
5. The module's `prepareUse` takes it as marked (`asIs`), with its picks; or, for a held part, at
   `spell4`, no slot spent, `concentration.begin: false`.
6. dnd5e's `activity.use` with `configure: false` posts the card, its first profile or enchantment
   taken, its picks in `flags.dnd5e.targets` (and under dnd5e 6 in `system.targets`, item 176's);
   under Midi through `midiUseNow` behind `midiQueued`. The card keeps Place Measured Template.
7. The stored use says `asIs: true`; the app's tray reads "Cast at the table · your Gamemaster
   finishes it from its card in Foundry".

## The words

As README.md's table has them, curly apostrophes as the app writes them:

| Where                               | At the player's seat                                      | At the Gamemaster's seat                    |
| ----------------------------------- | --------------------------------------------------------- | ------------------------------------------- |
| The row's note                      | "Gamemaster finishes"                                     | "You finish"                                |
| The picker's line above its button  | "Your Gamemaster finishes it in Foundry from the card."   | "You finish it in Foundry from the card."   |
| The tray, after "Cast at the table" | " · your Gamemaster finishes it from its card in Foundry" | " · you finish it from its card in Foundry" |
| The picker, a later part held       | "As cast at the 3rd level · no slot spent"                | the same                                    |
| Help, `:52-53`'s second sentence    | quoted under "Help", above                                | quoted under "Help", above                  |

They replace "No creature in Foundry" (`inFoundryNote`) and the tray's "its creature isn’t in
Foundry: your Gamemaster places one by hand" for every marked use but a transformation, with any
module that marks them (a 0.58.0 or 0.59.0 module's marked summoning included). A transformation
keeps "Gamemaster transforms" and its own line, seat-blind. "Used in Foundry" stays only for what
has no use.

## Protocol and older versions

[release.md](release.md) lists PROTOCOL.md's entries and holds the CHANGELOG's lines. This area
writes its entries with its module commits (module CLAUDE.md §9; "Commits", below), each "Since
module 0.62.0" where it's described and an entry under "Additions within protocol 2" after 0.60.0's
(`PROTOCOL.md:1944`, `:2969-2980`); the documents pass reads the file whole:

- **The answer's features** (`:24`): `inFoundry` at 2 or more, any spell's activity the app doesn't
  use itself marked; `heldAt` 1 or more, a held part's level sent.
- **The activity's `type`** (`:522`) and **`inFoundry`** (`:523`): at format 2, a marked use of any
  kind, another module's included; a marked `enchant` has no `enchant` block.
- **`consumesSlot`** (`:537`, `:549`, `:611`, `:620`): false too on a held spell's parts after the
  first; **`heldAt`** beside it, and in the slim sheet's key list (`:763-767`) after `consumesSlot`,
  as `scripts/sheet-slim.mjs`' `ACTION_KEYS` gains it, saying that a row never has one, so an
  action's goes as its own.
- **The hello's rolls** (`:1424`, `:1437`): `asIsTargets`, always true, after `gmCreatures`.
- **The use command** (`:3517`, `:3530-3532`): `targets` and `self` taken on a marked use; a held
  part's `slot` ignored, used at the held level, spending none and beginning no concentration.
- **"Uses finished in Foundry"** (`:3857-3895`): format 2's rule and bounds, the first profile or
  enchantment taken, Place Measured Template kept, picks on the card, the forward.

`PROTOCOL_VERSION` stays 2. **An older app** (no format 2, no `heldAt`) is sent today's sheet but
`consumesSlot: false` on a held part, which every app reads and none is harmed by (it shows the
pools, as for Spirit Guardians' save, and sends one, which the module ignores); its uses are made
as today, a held part's free. **An older module** (no `asIsTargets`): the app sends no picks on a
marked use, `checkAsIs` refusing them as today; with a 0.58.0 or 0.59.0 module a marked summoning
reads Q12's words, true of it too (`uses SKEW=059`, `e2e.md`'s).

## Calls made in planning

- **Mark by structure, ask `usableHere`.** The bounds are README.md's: hidden or unusable, attack,
  Cast, forward (marked by its target), Midi's own transformation by Challenge Rating. Splitting
  `usedHere` into an exported `usableHere` lets the use ask the same question of the same formats
  the sheet did, so an activity is never marked on the sheet and refused at the use.
- **`heldAt` beside `consumesSlot`,** on the activity's rolls, as the field it qualifies; the
  "first activity" is the first the sheet lists. An alternative mode listed second (Enlarge/Reduce's
  Reduce) is free while the spell is held: the rule follows the concentration, never a list.
- **`held-at.mjs` a Set,** as `in-foundry.mjs` was, since `heldAt` has one format; a Map waits for a
  second.
- **The picks refusal goes at every format:** an app that reads format 1 never sends picks on a
  marked use (`checkAsIs`), and one that does says `asIsTargets` in its hello.
- **A marked use's preview is null:** its card is finished in Foundry; the app's tray says no
  damage follows.
- **The held part ignores the player's slot,** an older app's included: the module makes it free
  whatever the app (README.md).

## Questions for the owner

One, README.md's fourth ("Owner questions"): should a feature's activities the app can't use follow
`marksAnyKind` now? Until you say, `usedAsIs` keeps today's body for features. The three facts
README.md says are owed change only this: the Versions list, the diagnosis this plan records;
Conjure Animals' first activity and profile, which harness case stands for your table (F19's
homebrew or F23's Conjure Animals); Midi-QOL's Requires Targets, which refusal path "To check at the
table" walks (F22).

## Tests

### The module harness: `test/fvtt/in-foundry.mjs`, under dnd5e 5.3.3 and 6.0.5

No new harness and no new run: the four runs at `test/harness-all.sh:156` carry the new cases, "X=1
SLIM_CHECK=1", "MIDI=1 SLIM_CHECK=1", "X=1 DND5E6=1 SLIM_CHECK=1" and "MIDI=1 DND5E6=1", and
`enchant`'s two at `:42` carry F24's enchantment row; the count stays "58 harnesses, 144 runs" until
`area`'s module commit 2 makes it 59 and 148. F1 to F15 stay as they are, Ashlands answering
`inFoundry: 1` until F16, but F10 (`:603-625`): its "at its user" row is made now, Call the Lost
posted with `self` taken, as on any use with targets (its activity takes any number), its user on
its card, so it leaves the refusals and joins F19; "at a target" is still refused `target`, by the
targets' own check (`:324-325`), and its words say so. F1 gains a table for `heldAt` beside its
`inFoundry` one, `noteHeldAtFormat` and `heldAtReader` on a probe campaign: 1 and 2 read; `true`,
`"1"`, 0, 1.5 and nothing not; an answer with no `features`, not.

**New fixtures on Thorin** (`:142-207`), each a spell: "Rite of Order" (an Order activity, at a
creature, count 1); "Hedge Charm" (a homebrew activity, at two creatures, and a forward, "Free
casting", to it, spending its own use); "Bless the Blade" (an enchantment with nothing to enchant
with); "Riddle of Stone" (a check, DC 13, made here under dnd5e 5); "Briar Lash" (an attack, then a
homebrew activity at one creature); and "Polymorph" (a transformation by Challenge Rating). The
activity classes exist (`:124-131`): another module's kind is the stand-in `homebrew`
(`HomebrewActivity`, which this harness already registers itself, on the `activityTypes` and
`Activity` it imports from `test/fvtt/activity5e.mjs`, `test/fvtt/in-foundry.mjs:130`), a name no
dnd5e release has; `e2e.md`'s Vine Lash has `uses-e2e` register its own the same way, as
`activity5e.mjs` holds no such kind and gains none. Under MIDI the module makes it through
`dnd5eUse`, as it makes any activity that isn't Midi's own (`isMidiActivity`,
`scripts/command-uses.mjs:173-176`). Under MIDI the transformation is `MidiTransformActivity`
(`test/fvtt/transform5e.mjs:571`, `installTransformActivity` `:610-616`).

- **F16, the answer:** a heartbeat's answer of `inFoundry: 2, heldAt: 1` for Ashlands, from format
  1 with no spell held, sends Thorin's sheet once (`inFoundryFormat` 2, `heldAtReader` true); the
  same again sends nothing; a hello's answer that sets them sends nothing of its own. With a spell
  held it is sent twice, as each reader sends the sheets again on its own: `noteInFoundryReader`'s
  without `heldAt`, then `noteHeldAtReader`'s with it. No row runs that; F16's others take
  `inFoundry` 2 and `heldAt` 1 one at a time, and F23 the `heldAt` answer with a spell held.
- **F17, format 2's marks:** Ashlands' sheet differs from its format 1 sheet only in the rows
  format 2 marks: Rite of Order, Hedge Charm, Bless the Blade, Briar Lash's second activity and
  Polymorph (X runs) are `{ type, inFoundry: true }`, their own `type` each, no `enchant` block;
  Briar Lash's attack keeps its `attackId` and no use; Shapes of the Pack (`packShapes00000`) is
  marked, Ashlands reading no transformations, under MIDI too (Midi's, by a set creature); Call the
  Lost (Gifted)'s free casting is marked (F18). Under MIDI Polymorph isn't (Midi's, by Challenge
  Rating). Riddle of Stone is used here under dnd5e 5 and marked under DND5E6, where no check is
  made here (`checksOffered`, `sheet-rolls.mjs:1208-1211`). Features (`orderly`, `homebrew`,
  `enchantLater`) stay as F6 has them. Mirkwood's sheet (no `inFoundry`) is unchanged.
- **F17 for a companion:** Brakka has Thorn Ward, a spell of another module's kind (`homebrew`).
  Renamed for the row and her sheets sent again, so both copies read are built after Ashlands reads
  format 2: Ashlands' marks it `{ type: "homebrew", inFoundry: true }`, Mirkwood's has the row with
  nothing marked. Its name is put back after. At format 1 nothing marks it, so F2 and F11 read her
  sheet as before.
- **F18, forwards:** Hedge Charm's Free casting and Call the Lost (Gifted)'s (`freeLost`, `flFree`)
  are marked as their targets are, each its id the forward's, at the forward's count, its charges
  its own; at format 1 none, as F7 (`:437-446`).
- **F19, posted with nothing chosen:** Rite of Order, Hedge Charm and Bless the Blade from the app:
  `dnd5eUse` once each, `configure: false`, the card posted, nothing applied, the use spent; the
  stored use `asIs: true`, `preview: null`; done, its use the activity's own `type`. Bless the Blade
  with an `enchant` choice: `invalid`. Call the Lost with `self`: made, its user on its card
  (`flags.dnd5e.targets`); Rite of Order made on its user alone for the row (`affects` self), with
  `self`: made, `self` ignored as on any use whose activity takes no one (`:296`), its user alone on
  its card all the same. Thorn Burst, a spell of a module's kind of damage made for the row
  (`thornBurst`, extending dnd5e's damage activity, Midi's under MIDI): marked, used at no one
  through `dnd5eUse`, or under MIDI through `midiUseNow`, stored `asIs: true` with `preview: null`
  and no `damage` in the result.
- **F20, the first form:** Shapes of the Pack at the 3rd, two forms: dnd5e's use takes `forms[0]`
  (the Wolf), flagged on the card. Under MIDI at no one: `target` (Midi transforms only its
  targets, `midiNeedsTargets`); at a pick, through `midiUseNow`, the card's Place Template kept.
  At format 2 a marked transformation offering none is refused: Shapes of the Pack's Riding Horse
  held to the 3rd for the row, so that at the 4th it offers no creature, sent at the Kobold, is
  refused `activity`, nothing spent or posted. That row is module commit 2's, as it sends at a pick.
- **F21, targets:** Hedge Charm at two picks: on the card's `flags.dnd5e.targets` (under DND5E6 in
  `system.targets` once item 176 lands; until then the flags alone); at three: `target`; with self:
  taken where it targets creatures.
- **F22, Midi's Requires Targets (MIDI runs):** with `midi.settings.requiresTargets` "always"
  (`midi-fake.mjs:418-423`), a marked Midi check at no one is refused with `midiRefusal`'s words;
  at a pick, taken. With Auto Target on, an area marked use's card keeps Place Template.
- **F23, Q2, the held level:** Conjure Animals (`conjureLost`) cast from the app at the 4th:
  concentration begun, its effect's scaling 1; Thorin's sheet sent again; its save `consumesSlot:
false` to both apps, `heldAt: 4` to Ashlands alone. Under MIDI, cast through `midiUseNow`: the
  effect Midi's stand-in begins has no scaling, and `heldAt` is 4 all the same, read from the
  casting card's `system.scaling`, 1 (`castScalingOf`). With that card deleted, in every run: under
  MIDI 3, the spell's own level; in the X runs 4 still, read from the effect. While it's held,
  Briar Lash's Tangle, a later activity of another spell, is neither free nor held on either app's
  sheet, and used from the app at the 2nd spends a 2nd-level slot, the 4th's untouched. The sheet
  sent again is the harness's doing: in Foundry the module's `createActiveEffect` and
  `deleteActiveEffect` hooks send it, but the stand-in's `beginConcentrating` calls no hook and its
  actor has no `documentName` to find it by, so F23 and F25 call `characterChanged(thorin)` by hand
  where those hooks would (`effectChanged`). The hooks' own path to it isn't run here.
- **F23 for a companion:** Brakka has Grasping Briars, a 2nd-level spell taking concentration, a
  utility then a save. While Ashlands reads `heldAt`, her concentration begun on it at the 3rd
  (scaling 1, as dnd5e gives it): its save `consumesSlot: false` to both apps and `heldAt: 3` to
  Ashlands alone; her concentration ended, neither. Both its activities are ones the app uses, so
  no format marks them, and F2, F11 and F17 read her sheet as before.
- **F23, an action the held part leads:** Conjure Animals put on the Actions tab (Tidy 5e's
  `action-filter-override`) and its save given a bonus action for the row: its Bonus Actions entry,
  led by the save, `consumesSlot: false` to both apps and `heldAt: 4` to Ashlands alone, under
  `SLIM_CHECK` through the slim sheet; its row, led by the summon, neither.
- **F24, Q2, the held use:** the save sent with `slot: "spell2"`: no slot spent, no concentration
  begun or ended, the usage's scaling 1, `consume.spellSlot: false`, `concentration` `{ begin:
false, end: null }`, Thorin being at his limit of one, where dnd5e fills `end`; under MIDI the
  same through `midiUseNow`: Midi's usage `{ begin: false, end: null }` (`midi.usages`), its
  stand-in's `actor.beginConcentrating` called and refused by the module's hook, Thorin's one
  concentration effect the same before and after, the summoned creatures still there, and no
  `dnd5e.preBeginConcentrating` hook left on after the use. Further MIDI rows: inside the held
  save's use, before Midi's own call, Brakka's concentration on Grasping Briars and Thorin's on
  Hedge Charm begun, both made, Midi's own refused after; the save made to take no concentration for
  the row (`duration.override`), no hook put on, and Conjure Animals' concentration begun inside the
  use made; after Midi's own is refused, the spell's concentration begun again inside the same use,
  made; a held use stopped before Midi's checks (a `dnd5e.preUseActivity` hook answering `false`)
  failed, no hook left on.
- **F24's enchantment row, in `test/fvtt/enchant.mjs`,** whose two runs carry it, `X=1 SLIM_CHECK=1`
  and `MIDI=1 SLIM_CHECK=1` (`test/harness-all.sh:42`), under dnd5e 5.3.3 alone, as that harness
  runs: only it installs Midi's enchant activity (`test/fvtt/enchant.mjs:103-104`), which
  `midiEnchantNow` makes. A new spell on Ari, "Spirit Edge", 2nd level, taking concentration: a
  utility first (`se-call`), then an enchantment on a weapon (`se-edge`), +1 to the 3rd level and +2
  from the 4th, its profiles made as Magic Weapon's are (`:129-138`). With Ari concentrating on
  nothing, `se-call` cast from the app at the 4th spends a 4th and begins her one concentration (her
  limit, `:140-141`); then `se-edge` on the longsword, sent with `slot: "spell2"` and the +2
  profile: done, no slot spent, the +2 applied (held at the 4th), Ari's one concentration effect the
  same before and after, the card's `system.concentration` none and the enchantment's `dependentOn`
  none. Under MIDI through `midiEnchantNow`: Midi's usage `{ begin: false, end: null }`
  (`midi.usages`), its stand-in's `actor.beginConcentrating` called and refused by the module's
  hook, and no `dnd5e.preBeginConcentrating` hook left on after the use, nor after a held use of
  `se-edge` stopped before Midi's checks, failed `midi`.
- **F25, Q2, a new casting:** the summoning used again spends a 3rd-level slot and begins
  concentration anew; with concentration ended, the sheet is sent again without the marks (by
  `effectChanged`, as in F23); a heartbeat answer dropping `heldAt` resends it without `heldAt`,
  `consumesSlot: false` kept.

**The ten key-order lines** each gain `asIsTargets` after `gmCreatures`, or right after `transforms`
where `seats`' module commit 2 hasn't landed, in the line's own shape: `test/fvtt/rolls.mjs:209`,
`:310`, `:311`, `:1282`; `companion-saves.mjs:324`; `later-dice.mjs:760`; `summons.mjs:518`;
`targets.mjs:975`; `transforms.mjs:397`; `typed.mjs:888`. `rolls.mjs`' four compare whole objects
(`assert.deepEqual`), blind to the order of their keys: they pin that `asIsTargets` is there and
true. The other six compare lists of keys, `Object.keys(…)` or a slice of it, and pin its place.
`import-layers.mjs`' `LAYERS` gains `held-at.mjs`'s row.

### Proofs for the reviewer

Each breaks the code on purpose and names the case that must fail:

- `marksAnyKind` without `NOT_AS_IS`: F17's Briar Lash attack row. Without the Midi CR
  bound: F17's MIDI Polymorph row. Without `!usableHere`: F19's Find Familiar row, its summon, a
  use the app makes itself, stored with no `asIs`.
- `usedAsIs` at format 2 for features: F17's features row.
- `forwardRolls` keeping the format 1 drop: F18. `forwardable` without `asIs`: F19's forward.
- The picks refusal kept: F21. The forms refusal kept: F20.
- `held` without `begin: false`: F24's concentration row. Without `spell${held}`: F24's scaling
  row. With the first activity held: F25's first row. The Midi spread's `begin: true` kept, or its
  `end` taken from `prepared`: F24's MIDI usage row. The `dnd5e.preBeginConcentrating` hook left
  out of `midiUseNow`: F24's MIDI row (a second concentration effect begun beside the held one;
  nothing ended, the spread's `end` being null). Left out of `midiEnchantNow`: F24's enchantment row
  under MIDI (two concentration effects on Ari, the enchantment tied to the second). Its spread's
  `begin: true` kept there: the same row's usage. `castScalingOf` left out: F23's MIDI row (3, not
  4).
- `heldAt` dropped from a slimmed action (`byReference` skipping it): F23's action row, in the
  three `SLIM_CHECK` runs, at the slim check's round trip; the harness without the row passes.
  `"heldAt"` taken out of `ACTION_KEYS` fails nothing, as it folds nothing.
- `refuseHeldConcentration` answering `false` for any actor's or item's concentration: F24's MIDI
  row with Brakka's and Hedge Charm's. Its hook put on for a part that takes none: the row whose
  save takes none. Its first refusal leaving it on: the row beginning the spell's again. The
  `.finally` left out of `midiUseNow`: the stopped use's row; out of `midiEnchantNow`: the
  enchantment row's stopped use.
- `midiUseNow`'s preview without `!use.asIs`, `previewDamage` widened to any kind: F19's Thorn Burst
  row under MIDI; `dnd5eUse`'s the same: that row in the X runs.
- `noteInFoundryReader` comparing booleans: F16 (1 to 2 sends nothing).
- `noteHeldAtFormat` reading any truthy value (C16f): F1's `heldAt` table.
- A companion's sheet capped at format 1 (C16h): F17's companion row. Its `inFoundry` taken as 2
  for every campaign once any reads format 2 (C16m): the same row's Mirkwood half, read from a copy
  sent after the rename. A companion given no `heldAt` (C16g): F23's companion row.
- The forms refusal's `!forms.length` taken out (C20z): F20's row offering none ("error", a
  `TypeError`, not `activity`).
- `heldLevelOf` matching any concentration effect, not the spell's own (C23i): F23's Tangle row.
  Reading the casting's card alone, not the effect first (C23f): F23's deleted-card row in the X
  runs.
- `heldAt` on every activity for a reader, `null` where not held, or `noteHeldAtReader` left out of
  `noteListenerFeatures`: F16's two at once (sent twice; `heldAtReader` false).
- `asIsTargets` false in rolls off's return: the key-order lines.
- An import of `character-sync.mjs` from `held-at.mjs`: the guard fails on the layer.

### Jest, colocated

- **`src/utils/hello-features.test.ts` (`:23-31`):** the flags end `'moreTargets'`,
  `'gmCreatures'`, `'asIsTargets'`.
- **`src/schemas/sending-stone.test.ts` (`:3712-3745`):** a marked use of another kind read with its
  `type`; one of another kind unmarked read as none; a marked `enchant` with no block kept; a `type`
  of 65 characters read as none, and a result's use `type` of 64 kept; `heldAt` kept from 1 to 9 and
  dropped otherwise; the hello's `asIsTargets` kept, anything but a boolean read as `false`.
- **`src/app/api/events/route.test.ts`:** `FEATURES` (`:47-116`) gains `heldAt: 1`; `inFoundry` 2
  (`:109`, `:1232`); each `slice` (`:871-1268`) shifts by one, "Changed on purpose (Q2): `heldAt`
  follows, last."; a new case, "says it reads a held spell's level, from module 0.62.0, last".
- **`src/utils/requests/availability.test.ts` (`:40-64`):** `asIsTargets` stored and offered after
  `moreTargets`, "Changed on purpose (item 174)".
- **`src/utils/uses.test.ts`:** a table for `finishedFromCard`; `picksTargets` of a marked use with
  and without `asIsTargets`.
- **`src/features/rolling/utils/tray-words.test.ts` (`:245`, `:251`):** `'card'` at both seats in
  Q12's words, in place of "places one by hand".
- **`action-entry/utils.test.ts` (`:222`, `:228`, `:272-280`):** `inFoundryNote` at both seats: a
  transformation "Gamemaster transforms" at each; a summoning and another kind "Gamemaster finishes"
  and "You finish"; `finishingOf` `'card'`; `viewOf` with no damage chip for a marked save-like
  kind.
- **`actions-tab.test.tsx` (`:3695-3720`):** the marked summoning's row reads "Gamemaster
  finishes", changed on purpose (item 174), and one of another kind beneath a row; and, at the
  Gamemaster's seat (`TableApiContext`), in a list and in a table, both read "You finish": `role`
  wired into each of the four rows, which the player's seat alone can't tell from its default.
- **`use-picker/utils.test.ts`:** `finishLine` at both seats; `heldLine(3)` and `heldLine(4)`;
  `choicesOf` with `heldAt` offering no pools; `whomOfUse` of a marked use with and without
  `asIsTargets`.
- **`use-picker.test.tsx`:** a marked homebrew use shows the finish line above Cast, at the
  player's seat and at the Gamemaster's ("You finish it in Foundry from the card."); a held save
  shows the held line and no slot chips.
- **`character-pane.integration.test.tsx`:** a marked use of another kind, at a creature, in a
  fight: where the hello says `asIsTargets`, the picker opens and the Goblin picked goes with it;
  where it doesn't, Use sends it at once, at no one, with no picker: the gate `useTableRolls` reads
  from the stored hello, which no table below it reaches.
- **`src/utils/requests/checks.test.ts` (`:3661`):** a marked use with picks: `target` without
  `asIsTargets`, taken with it, `target` over its count.
- **`src/utils/sheet-actions.test.ts`:** `heldAt` carried from an activity (`activityAction`) and
  from a row (`spellAction`), beside `consumesSlot: false`, and none where there's none.
- **`src/utils/casts.test.ts`:** `castAtLevel` returns `heldAt` first.
- **`src/features/help/utils.test.ts` (`:385-393`):** `HOW`'s second sentence at both seats, changed
  on purpose (item 174).

No case repeats another's: the utils' tables hold the branches; the picker and the tab the wiring
at each seat, the pane the hello's gate both ways, the route test once.

### The e2e

[e2e.md](e2e.md) owns the new parts and the `uses SKEW=059` run. What breaks with this area's app
part lands with it (README.md): `e2e/summons-e2e.mjs` part 8 (`:666`), run for the current module
and `SKEW=058` (`NEW`, `:71`): the row check (`:674-675`) reads "Gamemaster finishes"; the tray's
wait and check (`:690-691`) and the Gamemaster's (`:701-702`) wait on "finishes it" and read Q12's
words; the header (`:24-27`) and the part's comment (`:662-664`) say so. `SKEW=053` and `SKEW=057`
take the else branch (`:705-710`), unchanged. The builder runs `summons` for the current module and
`SKEW=058` at their wants.

## Commits, in order

**The module, lane 1, first** (README.md): after batch 19's merge, before `area`'s module part.
Each passes the guard (`node test/import-layers.mjs`) alone. Changed on 2026-12-17 to match the
build: its paired app commit was built on this plan's commit, b2ca075 on c0b774e, before batch 19's
merge, and restacked onto it as c369a6a.

1. `feat(in-foundry): any kind of spell posted as it is (item 174)`: `in-foundry.mjs`'s Map,
   `inFoundryFormat` and `ANY_KIND`; `sheet-rolls.mjs`'s `usableHere`, `usedAsIs` at format 2,
   `marksAnyKind`, `forwardRolls`; `sheet.mjs`; `character-sync.mjs` and `creature-sync.mjs`'s terms
   and `noteInFoundryReader`; `prepareUse`'s refusals, forms, `asIs` on forwards; `dnd5eUse`'s and
   `midiUseNow`'s `asIs`, preview and Place Template; the fixtures; F16 (its `inFoundry` half), F17
   to F20 (F17's companion row, F19's Thorn Burst), F22's template row; PROTOCOL.md's features row
   for `inFoundry` 2, the activity's `type` and `inFoundry`, "Uses finished in Foundry"; the comment
   above `in-foundry`'s run (`test/harness-all.sh:151-155`) gaining "Since module 0.62.0" with any
   kind.
2. `feat(uses): a marked use takes the player's targets (item 174)`: the picks refusal gone;
   `rollFeatures`' `asIsTargets`; F20's row offering none, F21, F22's refusal rows, F10's clause;
   the ten key-order lines; PROTOCOL.md's hello row and the use command's `targets` and `self`.
3. `feat(sheet): a held spell's later parts are free, heldAt (Q2)`: `held-at.mjs` and its `LAYERS`
   row; `heldLevelOf` and `castScalingOf`, `spendsNoSlot`, `activityRolls`' `heldAt`,
   `sheet-slim.mjs`; `noteHeldAtReader` and `noteListenerFeatures`; `prepareUse`'s held slot and
   concentration; `midiUseNow`'s and `midiEnchantNow`'s spreads; their `dnd5e.preBeginConcentrating`
   hook for a held use (`refuseHeldConcentration`, taken off in `midiUseNow`'s `.finally` and in the
   one `midiEnchantNow`'s `activity.use` gains); `activity5e.mjs`'s `beginConcentrating`; F1's
   `heldAt` table; F16's `heldAt` half and its two at once; F23 to F25 (F23's Tangle, deleted-card,
   action and companion rows, and F24's MIDI rows, with them), and F24's enchantment row in
   `enchant.mjs` with Spirit Edge; PROTOCOL.md's `heldAt` and `consumesSlot` places, the slim key
   list, the use's held `slot`; the run's comment gaining the held part.

**Paired with module commit 2, in the app,** landing with it (README.md, "Lanes and order of work"):
`test(e2e): the hello's asIsTargets, in its place (item 174)`: `e2e/summons-e2e.mjs:368-374`,
`e2e/companionsaves-e2e.mjs:223-224` and `e2e/laterdice-e2e.mjs:334-336` put `asIsTargets` after
`gmCreatures`, or right after `transforms` where `seats`' module commit 2 hasn't landed, with their
messages and "Changed on purpose" lines. Its lander runs the eight e2e runs README.md names there
(`summons` and `companionsaves` plain, `MIDI=1` and `DND5E6=1`, `laterdice` plain and `MIDI=1`),
with the module at commit 2.

**The app, lane 2, after `cast`'s module part and `slots`' app part.** Each passes Jest, `tsc` and
ESLint alone. Changed on 2026-12-17 to match the build: built beside `slots`' app part and landed on
its landing (cbe0194, 247861a). `finishLine` and `heldLine` are drawn by private components in
`choices.tsx`, `FinishLine` and `HeldLine`, where this plan says no new component, as `Choices` was
at ESLint's cognitive-complexity limit of 15. `checkUse` asks a private `checkWhom` for each kind's
checks, a marked use taking `checkAsIs` first; the golden routes snapshot's heartbeat answers moved
with each commit, `inFoundry` 2 then `heldAt` 1; and the marked use's tick list is pinned in
`character-pane.integration.test.tsx`, through the whole thread, rather than in
`use-picker.test.tsx`.

1. `feat(sheet): a spell the app can't use, cast from here (item 174)`: `IN_FOUNDRY` 2,
   `HELLO_ROLL_FLAGS`, `ROLL_FEATURES`, the hello's and use's schemas and types; `seat-words.ts`,
   `finishedFromCard`, `finishingOf`, `finishingWords`, `inFoundryNote` and its callers, `viewOf`;
   `finishLine` and `choices.tsx`; `asIsTargets` threaded, `picksTargets`, `checkAsIs`;
   `KnownUseKind` and `SheetUseKind` with their readers (`src/utils/uses.ts`'s two Sets,
   `src/mocks/alone.ts`); Help's sentences; their Jest; `summons-e2e.mjs` part 8; the four checks of
   the stored `rollFeatures` (`e2e/uses-e2e.mjs:507-508`, `e2e/midi-e2e.mjs:331`,
   `e2e/prompts-e2e.mjs:181` and `:356`), each gaining `asIsTargets` after `gmCreatures`.
2. `feat(sheet): a held spell's later parts, as cast (Q2)`: `HELD_AT` and `FEATURES`; `heldAt`'s
   schema, type and carriers; `heldLine`, `choicesOf`, `castAtLevel`; their Jest.

## To check at the table

README.md's first two: your Conjure Animals cast from Thorin's sheet, its row "Gamemaster
finishes", dnd5e's own card in Foundry for you to finish, and its later Save "As cast at the 3rd
level · no slot spent" spending nothing; and a homebrew or another module's spell marked Used in
Foundry today given Cast, its card posted as dnd5e posts it with nothing chosen. With Midi-QOL's
Requires Targets on, such a spell at no one is refused with Midi's words; at a target, posted.
Under Midi-QOL, Conjure Animals cast at the 4th, then its Save from the app: Thorin's concentration
on it stays, the creatures stay, no second concentration appears, and the Save, opened straight
after the cast, reads "As cast at the 4th level · no slot spent". That shows whether Midi begins a
deferred concentration through `actor.beginConcentrating` within the use, as the module's stand-in
has it, and names it on the card in time for the sheet (Risks). Changed on 2026-12-17 to match the
build: they are ROADMAP's v0.62 checks 7 and 8; 7 casts at the 4th, under Midi-QOL or not, and reads
the Save's line where its picker opens; in 8, such a spell at no one is refused before any card, as
the module refuses a use Midi would need targets for (`midiNeedsTargets`,
`scripts/command-uses.mjs:1178`), in the app's words, "a target can’t be picked, or there are too
many", not Midi's.

## Risks

- **More is posted than before:** at format 2 any spell's activity the app can't use is posted with
  nothing chosen, as you chose. A third-party kind that asks something only its dialog can give
  may post a card that does little; its Gamemaster finishes it or uses it in Foundry, as today.
- **Under dnd5e 6 a spell's check activity is marked,** since none is used from the app there: its
  card's check buttons are rolled with Foundry's dice by whoever presses them, the cost
  `AS_IS_KINDS`' JSDoc names.
- **The "first activity" rule:** a spell whose first activity isn't its casting (rare) would hold
  its casting free and charge the first. dnd5e's own builds put the casting first.
- **Concentration matched by item id:** a spell cast from a scroll or a Cast activity is a copy,
  left out (`castCopy`); an effect made by another module without `flags.dnd5e.item` is never
  matched, and its parts cost as today.
- **Midi's other waits:** only Midi's transformation by Challenge Rating is bounded; another Midi
  activity that waits for a choice with the queue held would hold it too. None is known.
- **Midi-QOL's concentration** is read from the module's handling and its stand-in alone: that
  Midi begins a deferred concentration through `actor.beginConcentrating`, within `activity.use`'s
  promise, and names it on the card's `system.concentration`. If it begins one another way, a held
  part under Midi could begin a concentration and end the held one, and its level read the spell's
  own; the table check above is its only real test.
- **Under Midi-QOL, `heldAt` relies on the card naming the effect within the 250 ms settle** before
  the sheet is sent (`SETTLE_AFTER`, `scripts/character-sync.mjs:74`, `:872-883`): the effect's
  making starts the settle, and a card that names it later sends nothing again, no chat message's
  change resending a sheet (`:326-331`). Midi's stand-in names it at once (`midi-fake.mjs:849`); if
  Midi names it later, the app shows the spell's own level until the sheet is next sent. The use
  itself is still made at the right level, as `prepareUse` asks `heldLevelOf` afresh. The table
  check above covers it.

- **Damage on its own of a held part isn't rolled at the level held** (found in review, not changed
  in this batch): the module's alone command (`scripts/command-alone.mjs:88-94`) never asks
  `heldLevelOf`, so with no slot named it's rolled at the spell's own level; its picks
  (`alonePicksOf`, `scripts/sheet-rolls.mjs:579-598`) offer each slot level above the spell's own,
  while `aloneSpendsOf` (`:610-613`) leaves `"slot"` out for it (`spendsNoSlot`); and the app's
  `aloneChoicesOf` (`use-picker/utils.ts:217-238`) offers those as chips, reading only the plan's
  `choices` and `spends`. The part used is at the level held, with no chips; its damage alone isn't.
  A ROADMAP item for both repositories, for the docs pass: the module rolls it at `heldLevelOf`
  and offers no levels for it, and the app shows none where `heldAt` is. Changed on 2026-12-17 to
  match the build: fixed in this batch as item 181, set in it on 2026-12-17 on the owner's word,
  "Fix it in batch 20": the module rolls it at `heldLevelOf` and offers it no levels, and the app's
  picker offers no slot where `heldAt` is (module 147571f, app 65be245). Its row's plain damage chip
  still shows the spell's own level's dice: ROADMAP item 184.
- **A marked transformation under Midi-QOL is refused at no one** (found in review, not changed in
  this batch): Midi transforms only its targets, so the module refuses any transformation with
  none drawn, `"target"` (`midiNeedsTargets`, `scripts/command-uses.mjs:1300-1302`, asked at
  `:1150`). A marked one is described with `inFoundry` and `form` alone, no `transform` block
  (`describeUse`, `scripts/sheet-rolls.mjs:1633-1661`), so the app's `atOnceOf` is false for it:
  `whomOfUse` sets no `someone`, the picker offers No target (`choices.tsx:333`), and out of a
  fight, with no one to pick, it goes at no one. The player learns why from the refusal, after it's
  sent; with a target picked it's posted. A ROADMAP item for both repositories, for the docs
  pass: the module saying of a marked transformation that the game needs someone for it under
  Midi-QOL, and the app reading that as it reads `atOnce`. Changed on 2026-12-17 to match the build:
  ROADMAP item 182, in no batch yet; at the module's head `midiNeedsTargets` is
  `scripts/command-uses.mjs:1328-1336`, asked at `:1178`, and `describeUse` is at
  `scripts/sheet-rolls.mjs:1708`.

## Overlaps with the other areas

- **`seats`:** the same `describeUse` and `prepareUse`; `character-sync.mjs`'s terms (seats'
  `transformFormat`, this area's `inFoundryFormat` and `heldAt`); `rollFeatures` (`gmCreatures`
  before `asIsTargets`); `seat-words.ts` (seats reads `transforms`, this area drops `placesByHand`,
  which `seats.md` leaves to this area) and `finishingWords(finishing, role, creature?)`; Help's
  `:52-53`, its second sentence this area's, its third on seats'. Seats lands first in lane 2.
- **`slots`:** `spendsNoSlot` and `consumesSlot: false`, which item 139's greying reads; the
  picker's Go (Q3's hook), which this area's held line sits beside; `FEATURES` (`featureSlots` 2,
  then `heldAt` last). Slots' app part lands before this one.
- **`area`:** lane 1 after this area: it reads the stored use's `asIs` (no Place area, dnd5e's
  Place Template kept) and builds on `prepareUse`; `areaCheck` after `asIsTargets` in the hello,
  `HELLO_ROLL_FLAGS` and `ROLL_FEATURES`; item 176's `system.targets` names a marked use's picks
  too.
- **`e2e`:** the new parts and the `uses SKEW=059` run; part 8's checks, changed with this area's
  app part for the current module and `SKEW=058` alike ("The e2e", above).
- **`release`:** PROTOCOL.md's entries above, the CHANGELOG's lines, `held-at.mjs`'s Layout row.

## Documents

The documents pass reads PROTOCOL.md whole, this area's entries written with its commits, and
writes, from this plan: README.md's Layout row
for `held-at.mjs` after `feature-slots.mjs`'s (`README.md:1480`), "which apps read the level a held
spell's later parts are used at"; `in-foundry.mjs`'s row (`:1479`) gaining format 2; the CHANGELOG's
lines for item 174 and Q2.

## Size

L, 3 to 4 days (README.md): the module's mark, forwards and posting, a day; targets and the Midi
paths, half a day; Q2's held level and use, half a day; the harness's ten cases in four runs and
the fixtures, a day; the app's words, picker, checks and Help with their Jest, a day.
