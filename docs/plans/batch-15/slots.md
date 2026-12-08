# Batch 15, `slots`: item 131

Planned on 2026-12-03 from app head 88bf39b and module head e14ac92 (branch
claude/dazzling-dirac-m8cq54). The area touches the module and the app. Cited lines are at those
heads; a path under `scripts/`, `test/` or `PROTOCOL.md` is the module's, one under `src/` or
`e2e/` the app's, and dnd5e's are under the module's `.cache/dnd5e/release-5.3.3/module/`, unless
dnd5e 6.0.5 is named. dnd5e's items (`packs/_source/…`) aren't in those checkouts, which are
partial clones: they were read from GitHub at the pinned SHAs (`test/pins.env`), 5.3.3's 965ad2d
and 6.0.5's 3ee48de, the same at both.

## The items

- **Item 131, a feature's spell-slot way at a higher level** (app `ROADMAP.md:898-904`): a way of
  a feature that spends a spell slot, such as Wild Companion's "Summon with Spell Slot", spends from
  the app a slot of its own level only (Wild Companion's 1st): with none of that level left it's
  refused, though higher slots are left. And the sheet never names the slot such a way spends.
  Found planning item 127.
- **The owner:** set in batch 15 on 2026-12-03 (app `ROADMAP.md:502-506`); nothing more said of
  it. Standing answers that bound it: uses-Q2 A (a row leads with the first way that spends a
  counted use, so Wild Companion stays led by Wild Shape); uses-Q3 A (Use spends what the item
  names, with a Known limits note on how to fix the item); placement stays the Gamemaster's, from
  the card.
- **What rests on reading, and what can't be read here.** The item says "dnd5e's dialog would let
  it be used with one". dnd5e's dialog offers a higher slot for a feature only where the activity
  allows scaling and its spell-slot target scales by "Slot Level" (below).
  - **dnd5e's own Wild Companion does.** In
    `packs/_source/classes24/druid/class-features/wild-companion.yml`, "Summon with Spell Slot"
    (`:40-122`) has the target `{ type: spellSlots, value: '1', target: '1' }`, its `scaling`
    `{ mode: level }`, and `consumption.scaling` `{ allowed: true, max: '' }`: Foundry's own
    dialog offers it at any level from the 1st, with no most. "Summon with Wild Shape"
    (`:124-205`) doesn't scale.
  - **The module's and the e2e's copies dropped that** (`test/fvtt/summons.mjs:325-332`,
    `e2e/uses-e2e.mjs:394-406`): their target has no scaling, nor their activity. They're set
    right here.
  - **A second case, Font of Magic** (`classes24/sorcerer/class-features/font-of-magic.yml`):
    "Regain Sorcery Points" (`:92-116`) spends one slot of the 1st or higher, its most `'9'`, and
    "Regain Spell Slot" (`:33-56`) gives one back (value `'-1'`), its most `'5'` (slots-Q2).
  - **No smite spends one.** dnd5e's 2014 Divine Smite spends nothing (its targets are empty), the
    2024 Paladin's Smite has no activity, and Eldritch Smite spends pact magic as an attribute.
  - **What the table holds can't be read here.** The owner's Wild Companion is likely the Player's
    Handbook module's (`dnd-players-handbook`, premium), with dnd5e's id. To check at the table,
    item 1, says whether it scales as dnd5e's does; where an item doesn't, the app offers its own
    level only (slots-Q1 A).

## What happens now

### In dnd5e (read from its source; 6.0.5 alike where cited)

- **What a spell-slot target spends.** `consumeSpellSlots`
  (`data/activity/fields/consumption-targets-field.mjs:319-342`, 6.0.5 `:318-341`) spends
  `spell<N>`, N being `resolveLevel` held to 1 to 9. It refuses with a ConsumptionError where the
  character has no slots of that level (MissingSpellSlot), none left (None) or too few
  (NotEnough). It never spends pact slots. A cost below 0 gives slots back.
- **How the level scales.** `resolveLevel` (`:722-728`, 6.0.5 `:734-740`) adds the use's
  `scaling` only where the target's scaling mode is `"level"`, the one mode a spell-slot target
  has, "Slot Level" (`config.mjs:1145-1151`). `_resolveScaledRoll` (`:743-766`) steps by the
  target's scaling formula where it has one, else one level a step.
- **Which activities scale.** One on anything but a spell scales only where its
  `consumption.scaling.allowed` (`canScale`, `data/activity/base-activity.mjs:158-160`, 6.0.5
  `:187-189`). Otherwise `_prepareUsageConfig` sets `scaling` to `false`, and else to 0 where none
  is given (`documents/activity/mixin.mjs:452-467`, 6.0.5 `:482-497`). An item with
  `flags.dnd5e.spellLevel`, a scroll's fixed level, never scales (`mixin.mjs:443-449`).
- **What the dialog offers.** "Scaling Value" runs from 1 to `simplifyBonus(scaling.max)`, or
  without end, and only where scaling is allowed and the most is above 1
  (`applications/activity/activity-usage-dialog.mjs:434-445`, 6.0.5 `:433-444`). It always opens at
  1, the feature's own level, whatever is left (`:440`): it never moves to a higher slot itself.
  The use's `scaling` is that value less 1 (`:515-517`).
- **The card.** `_prepareUsageScaling` (`mixin.mjs:499-520`) puts `system.scaling` on the card,
  and on the item `flags.dnd5e.scaling`, which damage scales by (`canScaleDamage`,
  `base-activity.mjs:168-170`).
- **What it can't be.** A spell can't have a spell-slot target (`mixin.mjs:162`).
- **A feature's summoning.** Its creatures hang on its user's class or character level, never on
  the slot (`relevantLevel`, `base-activity.mjs:209-213`).

### In the module

- **The sheet never names the slot.** `consumedBy` (`scripts/sheet-rolls.mjs:948-971`) reads only
  item uses, activity uses and `resources.<id>.value` attributes, and drops a spell-slot target.
  So `spends` (`spendsOf`, `:973-979`; `describeUse`, `:1309-1334`) never names a slot, and
  nothing else on the activity does.
- **A use spends only its own level.** In `prepareUse` (`scripts/command-uses.mjs:201-329`),
  anything but a spell takes its slot from `slotFor` (`:452-457`). `eligibleSlots`
  (`scripts/sheet-links.mjs:1721`) is null without `requiresSpellSlot` (`slotChoice`, `:1733`), so
  the slot falls to `defaultSlot` (`:483-490`), which is null. The command's `slot` is ignored and
  `usage` has no `scaling`.
- **What it spends.** `_prepareUsageConfig` gives `scaling` 0, or false. `scaleAsUsed`
  (`:433-440`) scales spells and scrolls only. The cost check (`:314-323`) refuses `"consume"`
  with dnd5e's message where none of its own level are left (`test/fvtt/summons.mjs` U25,
  `:1488-1526`: "DND5E.CONSUMPTION.Warning.None 1st Level 1/0").
- **Scaling elsewhere.** `scaledActivity` (`:548-553`) scales spells only. `cardActivity`
  (`:817-826`) clones the card's item at the card's scaling for its later damage.
- **Midi-QOL.** Under Midi, `midiUsage` spreads `usage` (`:1170-1175`). Midi's own use hands
  `usage` on to dnd5e's (`super.use`, MidiActivityMixin.ts `:843`), so a `scaling` set in it
  holds; Midi sets `usage.spell.slot` from its own options for a spell alone (`:833-838`). That's
  read from Midi-QOL's source on GitHub in planning: it isn't on disk, and the stand-in
  (`test/fvtt/midi-fake.mjs:1192`) is the module's reading of it.
- **What the commands check.** A command's `slot` is any optional key
  (`scripts/command-rolls.mjs:560`).
- **Damage on its own.** It spends at scaling 0 (`scripts/command-alone.mjs:135-145`).
- **The stand-in.** Its `canScale` is a spell's alone (`test/fvtt/activity5e.mjs:605`), unlike
  dnd5e's, and `_prepareUsageConfig` reads it (`:764`). Its base consumption `scaling` has no
  `max` (`:582-587`). Its `@scaling` is the bare increase (`:419`), where dnd5e's is the increase
  and 1.

### In the app

- **Slots are a spell's alone.** `slotPools` (`src/utils/action-groups.ts:131-150`) returns null
  for anything but a spell; so do `outOfSlots` (`:159-167`) and `defaultPool` (`:175-194`).
- **The row says nothing of the slot.** `viewOf`
  (`src/features/sheet/components/action-entry/utils.ts:75-119`) works out `pools` and `spent`
  from them. Wild Companion is led by "Summon with Wild Shape"
  (`ledAction`, `:248-264`). "Summon with Spell Slot" is listed beneath it (`ActivityEntry`,
  `activity-entry.tsx:31-80`) with its own Use, saying nothing of a slot (`rowNotes`, `:391-405`).
- **What happens at none left.** With none left at its own level, its Use opens the picker (a
  summoning by Challenge Rating always does, item 130). The game then refuses: "there's nothing
  left to use it with" (`src/utils/roll-reasons.ts:40`).
- **The picker has no slot row for it.** `choicesOf`
  (`src/features/sheet/components/use-picker/utils.ts:131-155`) takes its pools from `slotPools`
  alone. The chip row is "Cast at" or "At level" (`choices.tsx:137-158`).
- **The rest.** The server's `checkSlot` (`src/utils/requests/checks.ts:592-613`) lets a feature
  through with no pools. A row's Facts has "Cast at" for a spell's pools alone
  (`action-info/facts.tsx:90`, from `action-entry/action-details.tsx:55`), and the dialog of an
  activity beneath its item (ⓘ, `action-info/action-info.tsx:133-137`) passes Facts no pools at
  all. Help says nothing of it (`src/features/help/constants.ts:49`). `tableUseHint`
  (`action-chips/utils.ts:46-64`), which names a spell's slot, is a check's menu's alone
  (`check-chip.tsx:80`): it isn't a feature's.

## The plan

### What the player and the Gamemaster see and press

**On a phone, in a list** (Actions, Features, a favorite):

- **The lead row.** Wild Companion's row stays led by "Summon with Wild Shape", its Use spending
  one of Wild Shape's uses (uses-Q2 A).
- **The way beneath it says its slot.** Opened, "Summon with Spell Slot" says what it spends,
  beside its activation: "1st-level slot or higher", as dnd5e's lets it spend a higher one. One
  whose item doesn't scale says "1st-level slot". With none left that it can spend, it adds "No
  slots left" and is faded, as a spell out of slots is. A way that spends two says "2 1st-level
  slots".
- **The picker.** Its Use opens the picker, as now. Where it may spend more than one level the
  character has slots of, the picker has a new "Spell slot" row of chips above the creature, one
  for each level: "1st · 0 left" (unavailable), "2nd · 3 left", "3rd · 2 left", and so on.
  - The row comes before Choose a creature. It's preset as a spell's slot is (`defaultPool`): to
    the feature's own level where enough are left, else to the lowest with enough. dnd5e's own
    dialog always opens at the feature's own level; where that's spent, Foundry refuses until the
    player raises it, and the app raises it for them.
  - A chip with fewer left than the way spends can't be chosen. With none to choose, none is
    preset, Use sends no slot, and the server refuses it: "you have no spell slots left for it"
    (`roll-reasons.ts:41`).
  - Nothing on the chip hangs on the creature: a feature's creatures don't change with the slot.
  - Use sends the slot chosen, and the game spends one of that level. The tray and the toast are
    as for any use; the card in Foundry is dnd5e's, at the scaling for that level.
- **One level only.** A way that may spend one level (an item whose activity doesn't scale) gets
  no row, only its note. At none left it's faded with "No slots left", and if used anyway, the
  server refuses it, "you have no spell slots left for it", before the game is asked.
- **Info (ⓘ).** The way's dialog gets a "Spell slot" row listing the levels and how many are left,
  as a spell's "Cast at" row does (`facts.tsx:90`, `CastAt` at `:107`). A row led by such a way
  shows it in its details alike.

**Wide** (the Table layout at 1280 px, a list at 1366 px and up):

- The same notes, in the row's and the activity's columns.
- The picker is the same dialog, wider.

**The Gamemaster:**

- **In the app.** The Gamemaster's page of a character draws the same pane (`character-pane.tsx`),
  so their rows, notes and picker are the player's. A use made from there goes the same way,
  checked the same way on the server.
- **In Foundry.** The card is dnd5e's, at the level spent, and placement stays theirs from the
  card's Summon. Nothing new is asked of them; nothing changes in Foundry's settings.

### The app, by file

1. **`src/types/sending-stone.ts`.**
   - New `SheetSlotSpend = { level: number; amount: number; levels?: number[] }`.
   - `SheetUse` (`:818-856`) gains `spellSlot?: SheetSlotSpend`, with its doc.
   - It's named `spellSlot`, not `slot`, to keep it apart from a command's `slot`.
2. **`src/schemas/sending-stone.ts`.**
   - `useSchema` (`:433-484`) gains `spellSlot: leftOut(slotSpendSchema)`.
   - `level` is a whole number from 1 to 9. `amount` is a whole number of 1 or more. `levels` is
     two or more such numbers, rising, one of them `level`.
   - Anything else drops the field and keeps the rest of the activity (`leftOut`,
     `src/schemas/utils.ts:9-11`).
3. **`src/constants/sending-stone.ts`** (beside `IN_FOUNDRY`, `:441`): `FEATURE_SLOTS = 1`, with
   its doc. **`src/constants/features.ts`** (`:89-115`): `featureSlots: FEATURE_SLOTS`, last, and a
   sentence in the doc above it.
4. **`src/utils/action-groups.ts`** (the pure rules, beside `slotPools`):
   - **`featureSlotPools(action, spellbook)`.** For anything but a spell whose `activity` has
     `spellSlot`: the spellbook's `spell<N>` sections for each N of `levels ?? [level]`, with any
     maximum, lowest first. Never pact magic's, as dnd5e never spends it. Null otherwise.
   - **`featureSlotsOut(action, pools)`.** Has no pool `amount` or more left, or none at all?
     dnd5e refuses alike (MissingSpellSlot, None, NotEnough).
   - **`featureDefaultPool(action, spellbook)`.** Its own level's where it has enough, else the
     lowest with enough, else null: no slot is sent, and the server refuses it `'slots'` (item 10).
   - **`slotRowLabel(action)`.** "Spell slot" for anything but a spell, else "Cast at": the one
     rule the picker's row and Facts read.
   - `slotPools`, `castAtLevel`, `defaultPool` and Damage on its own stay a spell's alone. So the
     levels a summoning's creatures are offered at and Damage on its own's levels don't move
     (Calls made in planning).
5. **`src/features/sheet/components/action-entry/utils.ts`.**
   - **`viewOf`** (`:84`, `:110`) takes `pools` from `slotPools`, or else `featureSlotPools`, and
     `spent` from `outOfSlots`, or else `featureSlotsOut`. So the activity's row fades as a spell's
     does (`activity-entry.tsx:61`, `action-entry.tsx:117`).
   - **New `slotNote(use)`**: "1st-level slot", "2 1st-level slots" or "1st-level slot or higher".
     It's said in `rowNotes` (`:391-405`) before `spent && 'No slots left'`, and so in
     `activityDetail` (`:413`) too.
6. **`src/features/sheet/components/use-picker/utils.ts`.**
   - **`choicesOf`** (`:131-155`) takes a feature's pools from `featureSlotPools` where
     `slotPools` gives none, and still only two or more. `asks` (`:268-327`) then opens the picker
     for them without change.
   - **`defaultSlot`** (`:635-646`) presets `featureDefaultPool`, or none. `optionsOf`
     (`:677-706`) sends `slot` as now, as there are pools.
   - **New `poolRow(action)`**: `{ label, least, levelled }`. A feature's is `slotRowLabel`'s
     "Spell slot", with its `amount` as the least that must be left and its creatures not asked
     about at the level. A spell's is "Cast at" or "At level", with 1 and `true`, as now.
7. **`src/features/sheet/components/use-picker/use-choices.ts`** (`:107-109`): `choosableAt` is
   asked only where `poolRow` says the creatures hang on the level. The chip's rule is the
   picker's `poolChips` (`picker.md`, which lands first), given the row's `least`: a chip with
   fewer left than that can't be chosen where it spends. One rule in one place, so no `poolOpen`.
   (A feature's `castAt` stays null, as `castAtLevel` is a spell's, so its creatures are listed as
   now.)
8. **`src/features/sheet/components/use-picker/choices.tsx`** (`:137-158`, the picker's pools
   `ChipRow` by then): the row's label from `poolRow`, its chips from `poolChips` with the row's
   `least`. The chip's words stay the pool's name and "· N left".
9. **Info (ⓘ).**
   - **`src/features/sheet/components/action-info/facts.tsx`** (`:90`): the pools row is labelled
     by `slotRowLabel`, "Spell slot" for a feature, for both its callers.
   - **`src/features/sheet/components/action-info/use-action-info.ts`** (`:15-32`) works out
     `featureSlotPools(info.action, spellbook)` with the spellbook it already has, and hands it to
     `ActionInfo`.
   - **`src/features/sheet/components/action-info/action-info.tsx`**: `ActionInfo` takes `pools`
     and `ActivityAbout` passes them to `Facts` (`:133-137`), which has none from there today.
10. **`src/utils/requests/checks.ts`** (`checkSlot`, `:592-613`), for a feature with `spellSlot`:
    - With no `slot`, it's refused `'slots'` where its own level's has fewer than `amount` left,
      as the game spends its own level unless told.
    - With one, it's refused `'slot'` unless that's one of its pools with `amount` or more left.
    - Anything else, and a module before 0.59.0, which sends no `spellSlot`, are checked as now.
11. **`src/features/help/constants.ts`.** In `:49`, after the Wild Companion sentence: "A way that
    spends a spell slot says which, and where Foundry lets it spend a higher one, Use asks which."
    And `:304` gains "a feature's spell slot (0.59.0)".
12. **`src/mocks/sending-stone.ts`** (`wildCompanionAction`, `:1712-1745`): the spell-slot way
    gains `spellSlot: { level: 1, amount: 1, levels: [1, 2, 3, 4, 5, 6, 7, 8, 9] }`, as dnd5e's.

Nothing else changes: no migration, no new route or table, nothing new in the tray, and no client
boundary moves. The new utils are pure, in the scopes that already hold their kin.

### The module, by file

1. **New `scripts/feature-slots.mjs`** (Ground, layer 1).
   - Which campaigns' apps read the spell slot a feature's use spends, from 0.59.0: a `readers`
     Set; `noteFeatureSlotFormat(campaignId, features)`, the one writer (`features.featureSlots`, a
     whole number, 1 or more); and `featureSlotReader(campaignId)`.
   - It imports nothing, as `in-foundry.mjs` (`:1-40`), whose shape and header it follows.
   - **`test/import-layers.mjs`:** listed in `LAYERS`' Ground after `'in-foundry.mjs'` (`:90`),
     with a comment: "imports nothing: which apps read the spell slot a feature spends, read from
     Sheets up". It's in the lowest layer, as it imports nothing, and it's read from layer 4 up.
   - **README.md's Layout**, a row after in-foundry's (`README.md:1428`):
     "| `scripts/feature-slots.mjs` | Which campaigns' apps read the spell slot a feature's way
     spends, from 0.59.0, and may choose a higher one where its activity scales. It imports
     nothing: the sheets name the slot for those apps, and the uses take the level chosen from
     them |".
   - **CLAUDE.md** §2, layer 1's words, gain "and which read the spell slot a feature spends".
2. **`scripts/sheet-rolls.mjs`.**
   - **A new `let tablingFeatureSlots`** beside `tablingInFoundry` (`:197`), set by
     `tablingSheet`'s new option `featureSlots=false` (`:218-241`), with its doc.
   - **New exported `slotSteps(item, activity)`**: `[{ level, scaling }]` or null.
     - It's null for a spell, a Cast or a forward, and for none or two or more spell-slot targets.
     - Otherwise it gives the levels dnd5e's dialog reaches. That's step 0 alone, unless
       `consumption.scaling.allowed`, the target's `scaling.mode` is `"level"` and the item has no
       `flags.dnd5e.spellLevel`.
     - Then it's steps 0 to `simplifyBonus(scaling.max) - 1` (`:859`), or on until 9th, each
       `target.resolveLevel({ config: { scaling } })` held to 1 to 9, with the first step of each
       level kept, lowest first.
     - A level that can't be worked out (a formula that throws dice, or throws) gives null.
     - It's beside `offeredLevels` (`:838-851`), the same rule for a Cast.
   - **New `spentSlotOf(item, activity)`**: `{ level, amount, levels? }` or null.
     - `level` is step 0's. `amount` is `scaledCost(target, 0)` (`:1000-1008`), a whole number of 1
       or more, else null; a formula, or a slot given back such as Font of Magic's Regain Spell
       Slot, is left out (slots-Q2 A).
     - `levels` is there where there are two or more, a use made as it is's too.
   - **`describeUse`** (`:1309-1334`) adds `spellSlot` after `inFoundry`, where
     `tablingFeatureSlots` and `spentSlotOf` gives one. `forwardRolls` (`:1186-1220`) drops it from
     the activity it's used through, as it replaces that activity's `spends`. A use's activity
     is described by it (`:561-562`); an attack's reads only its `targets` (`attackAreaOf`,
     `:1345`), so an attack never has `spellSlot`.
3. **`scripts/sheet.mjs`** (`:57-59`): `characterSheet`'s option `featureSlots`, passed to
   `tablingSheet`.
4. **`scripts/character-sync.mjs`.**
   - `noteFeatureSlotReader(campaignId, features, type)`, beside `noteInFoundryReader`
     (`:266-269`): a heartbeat's answer that turns it on or off sends the campaign's sheets again.
   - `seatSheet` (`:564-580`) passes `featureSlots: featureSlotReader(campaign.id)` to each
     `characterSheet`, a druid's form's too.
5. **`scripts/creature-sync.mjs`** (`:334-345`): the companion's sheet alike.
6. **`scripts/commands.mjs`** (`noteListenerFeatures`, `:397-425`): `noteFeatureSlotReader` after
   `noteInFoundryReader`.
7. **`scripts/command-uses.mjs`** (`prepareUse`, `:201-329`).
   - **A new option, `featureSlots=false`,** passed by `runUseCommand` (`:161-163`) as
     `featureSlots: featureSlotReader(campaign.id)`, as `inFoundry` is. A listener that doesn't
     answer `featureSlots` was never sent the levels, so its `slot` on a feature stays ignored, as
     in 0.58.0.
   - **A new `featureScaling(command, item, activity)`**, after the slot is worked out (`:253-256`),
     where `featureSlots` is on, for a use, not an attack, of an activity with `slotSteps`, used
     directly, not through a forward or a Cast:
     - no `slot`, or `null`, gives null: dnd5e's own, its own level;
     - a `slot` of `"spell<N>"`, N a step's level, gives that step's `scaling`;
     - anything else gives false, refused `"slot"`, nothing spent.
     - A use made as it is takes it alike, as a spell used as it is takes its slot (since 0.58.0).
   - **Then** `Object.assign` (`:300-309`) adds `scaling` where it's a number.
     `_prepareUsageConfig` keeps it, as it scales. The cost check (`:314-323`) spends that level,
     or refuses `"consume"` with dnd5e's own message. dnd5e's card carries it, and `cardActivity`
     reads it for the damage.
   - **Midi.** Its usage spreads it (`midiUsage`, `:1170`), and Midi's use hands it to dnd5e's.
   - **Anything else.** A `slot` on any other activity of anything but a spell stays ignored, as
     now. A spell is cast as now.
   - **No new command.** A use's `slot` is already a key `checkCommand` takes, so there's no new
     `check<Kind>Command`.

## Protocol and older versions

- **The answer's features** (`PROTOCOL.md:24`). Since module 0.59.0, `features`' `featureSlots`
  says the listener reads the spell slot a feature's activity spends, and sends a higher one where
  it may. A heartbeat's answer that turns it on or off has the campaign's sheets, and its
  companions', sent again.
- **What an item rolls.** The activity's table (`:518-530`) gains a row after `inFoundry`:
  - `spellSlot` is there since module 0.59.0, to a listener that answers `"featureSlots": 1`, on a
    use of anything but a spell with one spell-slot consumption target, spending 1 or more.
  - It's `{ level, amount, levels? }`: the level it spends at by default and how many, and where
    its activity scales by the slot's level, the levels it may spend, two or more, rising.
  - It's left out otherwise, and for a forward.
- **`spends`** (`:679-687`) gains a sentence: a spell slot is never among them; since 0.59.0 a
  feature's is `spellSlot`.
- **The `use` command** (`:3452`, the `slot` row): "Since module 0.59.0, from a listener that
  answers `"featureSlots": 1`, for an activity with `spellSlot`: `spell<N>`, N its `level` or one
  of its `levels`, spent at that level; left out or `null` for its own; refused `"slot"`
  otherwise, nothing spent."
- **Additions within protocol 2,** two entries before "Changes from protocol 1" (`:2922`), worded
  as `inFoundry`'s are (`:2883-2897`):
  - "Module 0.59.0 names the spell slot an activity of a feature or an item spends, `spellSlot`,
    only in the sheets built for a listener that answers `"featureSlots": 1`: a character's, a
    form's and a companion's, sent again when a heartbeat's answer turns it on or off. A listener
    before 0.59.0 never answers it and is sent none, byte for byte as before; a module before it
    sends none."
  - "Module 0.59.0 takes a `use`'s `slot` for an activity with `spellSlot`, from a listener that
    answers `"featureSlots": 1`: one of its levels, spent at it, as dnd5e's usage dialog would.
    Refused `"slot"` for any other level. For a listener that doesn't answer it, and from a module
    before 0.59.0, it's ignored and the feature's own level spent."
- **The protocol's version.** `PROTOCOL_VERSION` doesn't change: nothing here is what a listener
  must adapt to. The hello's own `features` don't change either: the field is the module's word
  that it takes the slot, as `inFoundry` is.
- **An older app with this module.** It never answers `featureSlots`, so it's sent no
  `spellSlot`, and a `slot` it sent on a feature would be ignored. It sends none anyway
  (`slotPools` is a spell's alone), so it gets nothing it didn't get before.
- **This app with an older module.** No `spellSlot` comes, so there are no notes, no row and no
  server check: Wild Companion is as in v0.58.0. Jest covers that sheet; the e2e's SKEW=042 run
  stays as it is.

## Calls made in planning

- **`spellSlot` is kept out of `spends`.** So `ledAction` and `spendsCounted`
  (`action-entry/utils.ts:225-227`) still lead with Wild Shape (uses-Q2 A). A use restored from a
  row's menu (item 128) still gives back only what `spends` names. A slot spent comes back from
  the spellbook's dots, as a spell's does. Counters are untouched.
- **The module sends the levels dnd5e reaches, not the character's slots.** The app keeps those
  it has slots of, from the spellbook. So spending a slot changes no activity's bytes, only the
  spellbook's.
- **The take is gated as the sheet is,** on `featureSlotReader`, as 0.58.0 gates `inFoundry`'s
  take on its reader: an older app's `slot` stays ignored.
- **No pact slots,** as `consumeSpellSlots` spends `spell<N>` only.
- **The preset is the app's, not dnd5e's.** dnd5e's dialog opens at the feature's own level, spent
  or not; the picker presets the lowest level with enough left, as it does for a spell.
- **Words.**
  - "1st-level slot" follows the words `tableUseHint` gives a spell's slot
    (`action-chips/utils.ts:55-57`).
  - The row is "Spell slot", not "Cast at": a feature isn't cast.
  - The refusals' words stay. `'slots'` says "you have no spell slots left for it"
    (`roll-reasons.ts:41`) where none of its own level is left and none is chosen, before the
    game's "there's nothing left to use it with" (`:40`). `'slot'` says "that spell slot can't
    cast it" (`:42`) of a feature too; the picker never offers such a slot, so only a stale sheet
    meets it.
- **Not covered: a feature's attack that spends a slot.** Its sheet has no `spellSlot`, and an
  attack keeps `slot` a spell's; none is known.
- **A use made as it is** (`inFoundry`) gets `spellSlot` with its `levels`, and its `slot` is
  taken, as a spell used as it is has its slot chosen in 0.58.0.
- **Damage on its own stays at the feature's own level.** No dnd5e feature known rolls damage
  while spending a slot (the 2014 Divine Smite spends nothing, the 2024 Paladin's Smite has no
  activity), and a use's own damage already scales from its card. A Known limits line says so.
- **The stand-in is set right, not the module bent to it.** `test/fvtt/activity5e.mjs`'s
  `canScale` follows dnd5e's (`base-activity.mjs:158-160`), the spell's own part kept as the
  item's (`spell.mjs:193-195`). The base consumption keeps `scaling.max`. The two copies of Wild
  Companion are set as dnd5e has it.

## Questions for the owner

### slots-Q1: Higher slots

**Id:** slots-Q1

**Question:** Where a feature's way spends a spell slot but its activity in Foundry doesn't allow
scaling by the slot's level (dnd5e's own Wild Companion and Font of Magic do allow it), should the
app still offer the player higher slots?

**Options:**

- **As the item allows (Recommended):** the app offers higher slots only where the activity in
  Foundry allows scaling by the slot's level, as dnd5e's own dialog does, so dnd5e's Wild
  Companion offers them. Otherwise the row names its own level's slot and is refused with none
  left, as in Foundry. A Known limits line says how to set the item: on its Consumption tab, Allow
  Scaling, and the spell slot's Scaling at "Slot Level".
- **Any higher slot, always:** every such way offers any level from its own up. Where the item
  doesn't scale, the module spends the chosen slot itself in place of dnd5e's target. That's the
  2024 rule's "a spell slot". But it differs from Foundry's dialog and from Midi-QOL's own
  check, adds a way of spending of the module's own, and dnd5e's card says nothing of the level.

**Recommended:** As the item allows. It's uses-Q3 A's rule, "as Foundry", for the same kind of
case. It keeps dnd5e, Midi-QOL and the card agreeing on the level spent, dnd5e's own items already
scale, and the Gamemaster can fix any other item once in Foundry. To check at the table, item 1,
says which way the table's Wild Companion goes.

**Answer:** As the item allows (A), on 2026-12-03.

### slots-Q2: Regain slot

**Id:** slots-Q2

**Question:** Should a feature's way that gives a spell slot back, such as Font of Magic's Regain
Spell Slot (Sorcery Points into a slot of the 1st to the 5th), also be named on the sheet and let
the player choose the slot's level from the app?

**Options:**

- **Spent slots only (Recommended):** only ways that spend a slot are named and offered higher
  levels. One that gives a slot back is used from the app at its own level, the 1st, as now; a
  Known limits line says to use it in Foundry for a higher one, and a ROADMAP item keeps it.
- **Regained slots too:** `amount` may be below 0, the row says "Regains a 1st-level slot or
  higher", and its chips need no slot left, only slots of that level. Its Sorcery Points' cost by
  level is shown nowhere yet, and Midi-QOL's handling isn't read. About a fifth more app work, and
  more harness cases.

**Recommended:** Spent slots only. The item is about spending a slot; giving one back is a kind of
its own, with its own chip rule and words, and no player has asked for it.

**Answer:** Spent slots only (A), on 2026-12-03.

## Tests

### Jest, by file

- **`src/schemas/sending-stone.test.ts`.**
  - `spellSlot` is read, `levels` 1 to 9 among it.
  - It's dropped with the rest of the activity kept for: a level of 0 or 10, an amount of 0,
    `levels` of one, falling, or of fractions, and `levels` without `level`.
  - With none, there's none.
- **`src/utils/action-groups.test.ts`** (one table):
  - `featureSlotPools`: its own level alone, levels with no maximum left out, pact magic never;
    null for a spell, and for none.
  - `featureSlotsOut`: amount 2 with 1 left is out.
  - `featureDefaultPool`: its own, else the lowest with enough, else null.
  - `slotRowLabel`: a feature's and a spell's.
- **`src/features/sheet/components/use-picker/utils.test.ts`.**
  - `choicesOf` gives a feature's pools, two or more only.
  - `defaultSlot` presets the lowest with enough, and none where none has enough.
  - `poolRow`'s labels, and `poolChips` with a `least` of 2: a level with one left can't be chosen.
- **`src/features/sheet/components/use-picker/use-picker.test.tsx`.**
  - A "Spell slot" row, a chip with too few unavailable, preset to the lowest with enough.
  - Use sends `slot: 'spell2'`, and the creature's choice doesn't hang on it.
  - One level gives no row.
- **`src/features/sheet/components/action-entry/utils.test.ts`.**
  - `slotNote`'s three wordings.
  - `viewOf`'s `spent` for a feature with none left.
- **`src/features/sheet/components/action-entry/action-entry.test.tsx`.**
  - Beneath Wild Companion, "1st-level slot or higher"; faded with "No slots left" at none.
  - The lead row is as before (uses-Q2 A), and the way's Info (ⓘ) has its "Spell slot" row.
- **`src/utils/requests/checks.test.ts`** (one table):
  - none named with its own short gives `'slots'`;
  - one not offered, or short, gives `'slot'`;
  - one offered with enough passes;
  - an activity without `spellSlot` (a module before 0.59.0) is as before.
- **`src/app/api/events/route.test.ts`** (`:109`): the features answer gains `featureSlots: 1`,
  last.
- **`src/__tests__/golden/routes.golden.test.ts`:** its snapshot pins both features bodies
  (`__snapshots__/routes.golden.test.ts.snap:15077`, `:15123`), which gain `"featureSlots":1`,
  last. The snapshot is rewritten and read by hand.
- **`src/features/help/constants.test.ts`:** the list's new entry.

### The module's harness

**New `test/fvtt/feature-slots.mjs`** (on `in-foundry.mjs`'s pattern, `:1-30`), with its own
fixtures:

- Wild Companion as dnd5e has it (scaling, no most), and an unscaled copy, as `summons.mjs` had it;
- copies whose spell-slot way has a most of `'2'`, or a scaling formula of `'2'`;
- one spending 2;
- one with two spell-slot targets;
- Font of Magic as dnd5e has it, its two ways;
- a damage feature whose slot way scales its damage, the suite's own and named so (no dnd5e
  feature is one);
- a summoning whose creature isn't in Foundry, used as it is, with a slot way that scales;
- a forward to one;
- a plain feature with uses.

Its cases:

- **S1.** To an app that doesn't answer `featureSlots`, every sheet is byte for byte the one built
  with the option off, as `in-foundry.mjs`'s F2 (`:363`) has it.
- **S2.** A reader's sheet:
  - Wild Companion's slot way has `{ level: 1, amount: 1, levels: [1 … 9] }`, and its Wild Shape
    way none; the unscaled copy `{ level: 1, amount: 1 }`;
  - the most of 2 gives `[1, 2]`; the formula `[1, 3, 5, 7, 9]`; the spender of 2 has `amount: 2`;
  - Font of Magic's Regain Sorcery Points has `levels` 1 to 9, its Regain Spell Slot none;
  - there's none for two targets, a spell, a forward or a Cast;
  - `spends` doesn't change;
  - a form's and a companion's sheets are alike, and slim sheets expand back (SLIM_CHECK).
- **S3.** A heartbeat's answer turning `featureSlots` on, then off, sends the sheets and the
  companions' again; the hello's answer doesn't.
- **S4.** A use with no `slot`, and with `'spell1'`, spends one 1st.
- **S5.** Wild Companion with `'spell3'` spends one 3rd and no 1st. Its card has
  `system.scaling` 2.
- **S6.** With the 1st at 0, `'spell2'` spends a 2nd. No `slot` is refused `"consume"`, with
  dnd5e's message, nothing spent.
- **S7.** Refused `"slot"`, nothing spent: `'spell2'` on the unscaled copy, `'spell3'` past the
  most of 2, `'spell2'` with the formula, `'pact'`, `'spell0'` and `'spell10'`.
- **S8.** The damage feature at the 3rd: the card's Roll damage rolls the scaled dice
  (`cardActivity`).
- **S9.** The spender of 2: with one 2nd left it's refused `"consume"`; with two, both are spent.
- **S10.** Ignored, its own level spent, as before: a `slot` on a plain feature, and `'spell3'` on
  Wild Companion from an app that doesn't answer `featureSlots`.
- **S11.** Font of Magic's Regain Sorcery Points with `'spell3'` spends one 3rd; and the
  summoning used as it is has `levels`, and `'spell2'` spends a 2nd. The Sorcery Points it gives
  aren't compared: the stand-in's `@scaling` is the increase where dnd5e's is the increase and 1
  (`activity5e.mjs:419`).
- **Under MIDI=1,** Midi's usage carries the `scaling` (`midi.usages`) and the chosen level is
  spent. Each case is under 5.3.3 and, with DND5E6=1, 6.0.5. dnd5e 6's message for a refusal
  differs only in `_loc`; the case compares the slots spent, not the words.

**Its runs.** `test/harness-all.sh` gains, after `in-foundry`'s (`:148`), `for v in "X=1
SLIM_CHECK=1" "MIDI=1 SLIM_CHECK=1" "X=1 DND5E6=1 SLIM_CHECK=1" "MIDI=1 DND5E6=1"; do run
feature-slots $v; done`.

**`test/fvtt/activity5e.mjs`.**

- `canScale` follows dnd5e's (`:605`), and `requiresSpellSlot` (`:607`) with it. The base
  consumption keeps `scaling.max` (`:582-587`).
- Run again under both releases, before the new harness is written: the harnesses with
  `scaling.allowed` on anything but a spell through the stand-in, `activities.mjs:169` and `:318`;
  and the Casts of `attacks.mjs:138-148`, `targets.mjs:226` and `uses.mjs:212-261`, which
  `_prepareUsageConfig` reads through the spell's copy (`:764`), so they shouldn't move.
  `favorites.mjs:294` and `step3.mjs:733` build their own activities.
- The app's e2e imports the same stand-ins (`e2e/fvtt` is the module's `test/fvtt`, e2e
  `README.md:16`), its uses suite's Casts among them (`uses-e2e.mjs:347`, `:363`, `:380`).
- Any assertion that moves comes from setting the stand-in right, not from a change to the module,
  and the pull request says which. None is expected: their uses are at scaling 0, or Foundry's.

**`summons.mjs`.** Its Wild Companion (`:325-332`) is set as dnd5e has it. U25 (`:1488-1526`)
stays as it is: with no `slot` it spends its own 1st, and its app doesn't answer `featureSlots`.

**The counts.** `test/README.md:4`'s "55 harnesses, 135 runs" becomes "56 harnesses, 139 runs"
with this alone, and "57 harnesses, 143 runs" with `transform`'s `transforms.mjs`, which lands
after this area and writes those. The new harness gets its row in `test/README.md`.

### The e2e, `e2e/uses-e2e.mjs`

- **Wild Companion is set as dnd5e has it** (`:394-406`): its slot way's target scales by the
  slot's level, and its activity allows scaling, with no most. Its comment says so. The checks
  that use its Wild Shape way (`:2009-2045`, `:2207-2233`) don't move.
- **Its slot way.** Beneath the row it reads "1st-level slot or higher" (beside `:2036-2040`).
  - Its Use opens the picker with "Spell slot": Thorin's slots (`:248-250`) give "1st · 4 left",
    preset, to "4th · 1 left"; the levels he has none of aren't shown.
  - With his 1st-level slots set to 0, "1st · 0 left" is unavailable, and 2nd is preset.
  - Choose 3rd, then Use: the game spends one 3rd (2 to 1) and no 1st, and the card's
    `system.scaling` is 2. His slots are set back after.
  - Shots at a phone's width and at 1280 in the Table layout.
- **The wants.** `e2e/regress.sh:65-66`'s `uses 187` and `uses 185 MIDI=1`, 189 and 187 once the
  picker has landed, rise by the new checks, about 7 each; the exact numbers are set as they're
  built. SKEW=042's `uses 139` (`:70`), 141 once the picker has landed, doesn't change for this
  area: module 0.42.0 sends neither summons nor `spellSlot`. `e2e/lanes/lanes.conf:23`'s
  `uses 619` is measured again.
- **No new skew run.** A module before 0.59.0 sends no `spellSlot`, which SKEW=042 and Jest
  already cover. `transform`'s SKEW=058 runs the summons suite, not this one; a `uses SKEW=058`
  isn't proposed.
- **The counts.** `e2e/README.md:5`'s "63 suites, 149 runs" doesn't change for this area
  (`transform`'s SKEW=058 makes it 150).

## Documents

**The module:**

- **PROTOCOL.md:** the five places under "Protocol and older versions".
- **README.md:** under "Players' attacks and spells", after the summoning paragraph (`:453-473`),
  "Since 0.59.0, to an app that reads it, a feature's way that spends a spell slot, such as Wild
  Companion's, names the slot, and where its activity scales by the slot's level, the player may
  choose a higher one, spent as dnd5e's dialog spends it". And the Layout row.
- **CLAUDE.md** §2, layer 1.
- **`test/README.md`:** the counts, and the harness's row.

**The app:**

- **CHANGELOG.md:** `## v0.59.0-rc`, under Features: "A feature's spell slot: named, and a higher
  one where Foundry allows (item 131)".
- **ROADMAP.md:**
  - item 131 done in batch 15's line once it ships;
  - Known limits (`:1070`) gains the Q1 line (how to let an item scale), a line for Damage on its
    own at a feature's own level, and the Q2 line (a slot given back, used at its own level);
  - a new item, in no batch, under "Found while planning Batch 15", for a slot given back (Font of
    Magic's Regain Spell Slot at a higher level), numbered from 141 in landing order (140 is
    `device`'s, asked for on 2026-12-07), after the picker's;
  - "To check at the table" for v0.59.
- **Help:** `src/features/help/constants.ts:49` and `:304`.
- **README.md:** the v0.59.0 row of the module's releases (`README.md:49`, shared with `transform`
  and `card`): "a feature's way that spends a spell slot named, and a higher slot chosen where its
  activity scales", and with an older module, "such a way spends a slot of its own level only".

## To check at the table

The check can't be made here: the table's Wild Companion is likely the Player's Handbook module's,
which isn't on disk.

1. **Does the table's Wild Companion scale as dnd5e's does?** In the Gamemaster's console (F12),
   with the druid's name for NAME, run:

   ```
   const acts = game.actors.getName("NAME").items.getName("Wild Companion").system.activities
   ```

   Then run:

   ```
   acts.map(a => [a.name, a.consumption.scaling,
     a.consumption.targets.map(t => [t.type, t.target, t.value, t.scaling?.mode])])
   ```

   As dnd5e has it, "Summon with Spell Slot" reads `{ allowed: true, max: "" }` and
   `["spellSlots", "1", "1", "level"]`. Note what it reads. In Foundry, using that way shows
   "Scaling Value" in dnd5e's dialog only where both allow it.

2. **In the app,** under dnd5e 5.3.3, with and without Midi-QOL:
   - Opened, Wild Companion's row says "Summon with Spell Slot · 1st-level slot or higher", or
     "1st-level slot" where item 1 found it doesn't scale.
   - Where higher: its Use's picker has "Spell slot". Choose 2nd, choose or leave the creature,
     and Use. One 2nd-level slot is spent and no 1st, and the card's Summon places the creature
     (the Gamemaster).
   - With the 1st-level slots at 0, the picker presets the lowest level left; a way without higher
     says "No slots left", faded.
   - Again under 6.0.5.

3. **The Gamemaster's page** of the druid shows the same notes. A phone's width and the Table
   layout at 1280 read without truncating the note.

## Risks

- **The table's Wild Companion may not scale,** where its module's copy differs from dnd5e's.
  Then, under slots-Q1 A, the table sees only the naming half until the item is set to scale.
  The Known limits line says how.
- **Setting the stand-in's `canScale` right** may move an assertion in a harness that uses
  `scaling.allowed` on anything but a spell, or in the e2e. They're named above, to be run first.
- **Midi-QOL's own use carrying `usage.scaling`** rests on reading its source on GitHub
  (MidiActivityMixin.ts `:843`) and the stand-in; it's a table check under Midi.
- **A spell-slot target written as a formula** (such as `@scale.…`) is worked out when the sheet
  is built, as dnd5e works it out when the dialog opens. One that throws dice, or throws, gives no
  `spellSlot`: the row is as now.
- **Ways that scale on without a most** list levels to 9th, as dnd5e's Wild Companion does. The
  app shows only those the character has slots of, so a low-level druid sees two or three chips.
- **A feature's summoning whose creature hangs on `@scaling`** (a profile's Challenge Rating or
  count written with it) would be offered as at its own level. None is known: Wild Companion's is
  `'0'`.
- **dnd5e 6's refusal message** (`_loc`) differs from 5.3.3's. The tray shows dnd5e's as it comes;
  the harness compares slots spent, not words.

## Overlaps with the other areas

- **picker (items 119 and 123).** It makes `choices.tsx`'s rows `ChipRow`s fed by a new
  `poolChips(pools, spends, choosable?)` in `use-picker/utils.ts` (its plan, `picker.md:192`,
  `:230`, `:566-572`). The picker lands first (the batch's README): its `poolChips` takes the
  row's `least`, the one rule, and the "Spell slot" row takes its arrow keys and its `radiogroup`
  lookups with no more work. The two share `use-picker/utils.ts`, `use-choices.ts` and their
  tests.
- **transform (item 132).**
  - Both add a `features` answer (`src/constants/features.ts`, last; the golden snapshot's two
    bodies; `PROTOCOL.md:24`; "Additions within protocol 2"): take them in build order.
  - Its reader is in its Sheets script, `sheet-transform.mjs`, not Ground; both add a reader
    beside `noteInFoundryReader`, an option to `tablingSheet`, `characterSheet` and `seatSheet`,
    and a call in `noteListenerFeatures`.
  - It touches `describeUse` and `usedAsIs` in `sheet-rolls.mjs` and `prepareUse` in
    `command-uses.mjs`, as this does. This area lands first (the batch's README), and `transform`
    builds on it: `featureSlots` before `transforms`, wherever both are listed.
  - It also touches `choicesOf`, `asks`, `defaultSlot` and the pool row, and shares the counts:
    `test/README.md` (57 harnesses, 143 runs with both) and `regress.sh`. Its SKEW=058 is the
    summons suite's.
- **card (item 133).** It leaves `cardActivity` (`command-uses.mjs:817-826`) unchanged
  (`card.md:144`), which this area's damage at the level spent reads. Little else.
- **focus (items 109 and 110).** None in code; it shares only Help's `constants.ts` (its `:218`,
  this area's `:49` and `:304`).
- **Shared by all:** CHANGELOG's v0.59.0-rc entry, ROADMAP's batch line and Known limits, Help's
  `constants.ts`, PROTOCOL.md's additions order, and the e2e wants.

## Size

**M.**

- **The module:** one Ground script of about 40 lines, about 130 lines in `sheet-rolls.mjs` and
  `command-uses.mjs`, and the readers' wiring in four scripts. A new harness of 11 cases, four
  runs, the stand-in set right, and Wild Companion's two copies set as dnd5e has it.
- **The app:** a type, a schema field and a constant; five utils; small changes to `choices.tsx`,
  `facts.tsx`, `action-info.tsx`, `use-action-info.ts` and the server's check; about ten Jest
  files and the golden snapshot; and about seven e2e checks a run.
- **The pull requests:** two, the module's first.
