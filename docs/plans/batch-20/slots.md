# Batch 20, `slots`: items 144 and 139

Planned on 2026-12-15 (Eastern) from app head c0b774e (branch b20-plan) and module head 60b3af0. The
area touches the module (item 144) and the app (items 144 and 139). Cited lines are at those heads.
A path under `scripts/`, `test/` or `PROTOCOL.md` is the module's (`fvtt-sending-stone`); one under
`src/`, `e2e/` or `ROADMAP.md` is the app's (`sending-stone-player`); dnd5e's are under the module's
`.cache/dnd5e/release-5.3.3/module/` unless 6.0.5 is named. dnd5e's items (`packs/_source/…`) aren't
in those partial clones: Font of Magic was read from GitHub at the pinned SHAs, 965ad2d and 3ee48de,
the same at both. Where the batch's [README.md](README.md) fixes a key, field, word, count or order,
this plan takes it from there; where the two differ, README.md wins and the difference is in the
result's problems. Changed on 2026-12-17 to match the build: the lane wrote into this plan as it
built (cdb2c37): a slot given back asked at one level too, after review (behaviour-r1-01); a free
roll's picker opened with `free` rather than `consumesSlot: false`; the integration file landing
with app commit 2; `alone-e2e.mjs`'s check of the cog's order, which moved with app commit 3, here
and in `e2e.md`; and S3's sheets sent again as built. The other lines that begin "Changed on
2026-12-17" are the documents pass's.
Changed on 2026-12-21 to match the release: batch 20 was tagged module v0.61.0 on 2026-12-19, with
batches 17 and 19 released under it, as until v1.0 there are no empty module releases (the owner's
word, 2026-12-21). This plan's text is kept: its 0.62.0 reads as 0.61.0, and the 0.61.x it names
before batch 20's was not made.

## The items

- **Item 144, a slot given back at a higher level** (`ROADMAP.md:1056-1063`): "a way that gives a
  spell slot back, such as Font of Magic's Regain Spell Slot (Sorcery Points into a slot of the 1st
  to the 5th), is used from the app at its own level, the 1st: the sheet names no slot for it
  (`spentSlotOf` …), and a use's slot is taken only where its activity spends one. Its row could
  say it regains a 1st-level slot or higher, and its picker ask the level, with no slot left
  needed, only slots of that level, and its Sorcery Points' cost by level shown". Found planning
  item 131; the owner chose, on 2026-12-03, spent slots only for batch 15.
- **Item 139, a setting that turns a spell's Cast off when no slot is left for it**
  (`ROADMAP.md:1021-1042`): "the ability for a user to enable a setting to disable the cast action
  when no spell slots at that level are available", the owner asked, but not so as to stop "damage
  from concentration spells where the player can apply damage on meeting a condition in later
  rounds". Asked for on 2026-12-05.

### The owner's answers this plan rests on

Recorded on 2026-12-15 (Eastern) on the questions page
(https://claude.ai/artifact/LbQJKL7iKyuMCVHHo7ifBQ), as README.md's table has them:

- **Q1** (`q1-139-whose`), round 1, about 9:11 AM: "A new switch, "Turn off Cast with no slots
  left", would grey out Cast on a spell, or on a feature's way that spends a spell slot, once no
  slot is left for it. Who turns it on, and what happens on your own page of a player's
  character?" Answer: **"Each player, per device (Recommended)"**.
- **Q2** (`q2-139-kept`), round 1, about 9:11 AM: "While a character concentrates on a spell, what
  should its later rounds cost from the app …?" Answer: **"Later parts free (Recommended)"**. Its
  work is `cast.md`'s (README.md, "Item 139", Q2); this area reads what it sends.
- **Q4** (`q4-144-full`), round 2, about 2:15 PM: "Font of Magic lets a sorcerer turn Sorcery
  Points into a spell slot of the 1st to the 5th level. Choosing the level from the app, may they
  get a slot back at a level that is already full?" Answer: **"Yes, full ones marked
  (Recommended)"**.
- **Q5** (`q5-144-cost`), round 2, about 2:15 PM: "In that picker, should each level show what it
  costs in Sorcery Points?" Answer: **"Costs shown, short greyed (Recommended)"**.
- **Q3** (`q3-139-level`), round 3, about 4:23 PM: "A spell's own level has no slots left, but a
  higher level does: say Mirror Image, a 2nd-level spell, with only a 3rd-level slot left. Should
  the switch turn its Cast off?" Answer: **"A, but with a confirmation prompt"**: the recommended
  "No, cast it higher", with a prompt added before a higher slot is spent.
- **Q7** (`q7-144-words`), round 4, about 4:45 PM: "Font of Magic's row in the app says nothing
  today about getting a spell slot back. What should it say?" Answer: **"Regains a spell slot
  (Recommended)"**.
- **The standing rule, from Q13** (round 2, about 2:15 PM): "we don't want to keep track of every
  variant; we want to be as agnostic as possible so that people can use homebrew or third-party
  spells and not run into issues." Item 144 reads a slot given back from the activity's
  consumption, with no list of features; item 139 greys by `consumesSlot` and the slots the sheet
  sends, with no list of spells (README.md, "The agnostic rule, applied").

## What happens now

### In dnd5e (5.3.3; 6.0.5 alike where cited)

- **Font of Magic's Regain Spell Slot** (the 2024 sorcerer's `phbscrFontOfMagi`, activity
  `rYDgagyWjp6f3jtO`): `consumption.scaling` `{ allowed: true, max: '5' }`; an `itemUses`
  target of the item's own uses, `value: 1 + @scaling + floor(@scaling / 3)`, scaling mode none;
  and a `spellSlots` target, `value: '-1'`, `target: '1'`, scaling mode `level`.
- **`@scaling` is the increase and 1** (`documents/scaling.mjs:21-33`). At the 1st to the 5th
  the points cost 2, 3, 5, 6, 7.
- **A use is scaled on a clone of its item.** `use()` clones the item
  (`documents/activity/mixin.mjs:189`, 6.0.5 `:229`); `_prepareUsageScaling` (`:499-518`, 6.0.5
  `:529-548`) writes `flags.dnd5e.scaling` on that clone before anything is spent, so the points'
  formula is worked out at the level chosen. The usage dialog does the same
  (`applications/activity/activity-usage-dialog.mjs:161`).
- **A slot given back.** `consumeSpellSlots`
  (`data/activity/fields/consumption-targets-field.mjs:318-341`, 6.0.5 `:318-340`) writes
  `Math.max(0, value - cost)` with no ceiling: a cost of -1 on a full 1st of 4 leaves 5 of 4. It
  refuses (MissingSpellSlot) a level whose `max` is 0.

### In the module

- **Which apps read a feature's slot** is a Set, `readers`, in `scripts/feature-slots.mjs:16-41`
  (Ground, layer 1, `test/import-layers.mjs:96`; it imports nothing), set by
  `noteFeatureSlotFormat` for `featureSlots` 1 or more.
- **`spentSlotOf`** (`scripts/sheet-rolls.mjs:987-998`) names a slot spent only: a cost below 1,
  "as a slot given back is, such as Font of Magic's Regain Spell Slot", gives null. `slotSteps`
  (`:935-962`) already works out Regain Spell Slot's five steps, 1st to 5th. `describeUse`
  (`:1467-1492`) adds `spellSlot` where `tablingFeatureSlots` (`:207`, `:251-270`) is on.
- **The use.** `featureScaling` (`scripts/command-uses.mjs:507-513`) is null unless
  `spentSlotOf` names a slot, so a `slot` on Regain Spell Slot is ignored and a 1st comes back
  (the harness's S10, `test/fvtt/feature-slots.mjs:583`).
- **The cost check runs on the unscaled activity** (`scripts/command-uses.mjs:350-358`): the
  points' formula would be worked out at `@scaling` 1, whatever level is asked. Harmless today, as
  nothing scales a feature's points; it would let a 3rd through on 3 points.

### In the app

- **A use with no slot left.** `outOfSlots` (`src/utils/action-groups.ts:160-168`) and
  `featureSlotsOut` (`:250-258`) make the row's `spent`
  (`src/features/sheet/components/action-entry/utils.ts:118`), which fades its button
  (`action-entry.tsx:117-121`) and adds "No slots left" (`utils.ts:430`). Its Cast, Save, check and
  damage chips stay pressable; the server refuses "slots" (`src/utils/requests/checks.ts:639`): "you
  have no spell slots left for it" (`src/utils/roll-reasons.ts:34`).
- **A higher slot** is preset where the own level is empty (`defaultPool`,
  `src/utils/action-groups.ts:176-197`), with no word said.
- **Font of Magic's Regain Spell Slot** has no note and opens no level choice.
- **The sheet's settings**: Send to the table, then Damage on its own as its child, disabled with
  "Turn on Send to the table first." while Send is off
  (`src/features/sheet/components/sheet-settings/sheet-settings.tsx:139-155`, `utils.ts:9-19`),
  built by `paneSettings` (`src/features/sheet/components/character-pane/utils.ts:195-244`); each
  switch kept under its own key, the Gamemaster's apart (`src/features/rolling/constants.ts:11-23`).
- **Damage on its own** goes only while its switch is on: `sendsAlone`
  (`src/features/rolling/hooks/use-table-rolls.ts:106`), checked again as it's sent (`:258`) and
  as the chip rolls (`src/features/sheet/components/action-entry/use-damage-rolls.ts:48-49`,
  `:70`).
- **`FEATURE_SLOTS` is 1** (`src/constants/sending-stone.ts:443-449`), answered as `featureSlots`
  (`src/constants/features.ts:122`), pinned at `src/app/api/events/route.test.ts:110-112`.

## The plan

### At the table

- **Ember's Font of Magic** (the app's mock sorcerer) reads "Regains a spell slot". Its Use opens
  the picker with "Slot to regain": "1st · full · costs 2", "2nd · costs 3", "3rd · costs 5", her
  levels only. With 4 points left, 3rd is greyed. It opens on the 2nd, her lowest with a slot used
  she can pay for. Go: dnd5e gives a 2nd back and spends 3 points; a full 1st, chosen, goes to 5
  of 4 as dnd5e's own use would.
- **A player turns on "Turn off Cast with no slots left"** on their phone, under Send to the
  table. Their wizard has no 2nd left and one 3rd. Mirror Image's Cast still opens the picker with
  the 3rd chosen; its Cast asks "Cast with a 3rd-level spell slot?" first. Back keeps the picker
  as it was.
- **Once the 3rd is spent too**, every Cast, Save and check chip of a spell of the 2nd or above
  greys, titled "No slots left", and its picker's Go with it. Damage still goes, on its own, with
  nothing spent; a concentration spell's Damage greys only once the wizard no longer concentrates
  on it. An attack chip isn't greyed: it rolls in the app.
- **At the Gamemaster's seat**, the switch is the Gamemaster's own, on their device, its hint
  naming the character.

### The module, by file (item 144)

Every script keeps its layer; `LAYERS` (`test/import-layers.mjs`) gains no row. Every new import
is of a lower layer or the same: `feature-slots.mjs` (1) is read from `sheet-rolls.mjs` (4),
`character-sync.mjs` and `creature-sync.mjs` (5) and `command-uses.mjs` (6), as now. Nothing runs
as a script loads (CLAUDE.md §5); the readers' state stays in `feature-slots.mjs` (§4).

1. **`scripts/feature-slots.mjs`** (Ground, layer 1; imports nothing).
   - `readers` becomes a `Map<string, number>` of the format answered, on `sheet-summon.mjs:30-78`'s
     pattern (CHOOSE_FORMAT). README.md, "Files areas share", gives this change to `slots`.
   - New exported `SLOT_BACK = 2`: the format at which an app reads a slot given back.
   - `noteFeatureSlotFormat(campaignId, features)` keeps the format (an integer, 1 or more), and
     returns the one before, 0 for none.
   - `featureSlotReader(campaignId)` stays (format 1 or more); new
     `featureSlotFormat(campaignId)` gives the number.
   - Its header says from 0.62.0 it also says which apps read a slot given back.
2. **`scripts/sheet-rolls.mjs`** (Sheets, layer 4).
   - `tablingFeatureSlots` (`:207`, `:251-270`) holds the format, 0 for none.
   - **New `slotBackOf(item, activity)`**, beside `spentSlotOf` (`:987-998`):
     `{ levels, costs? }` or null.
     - Null unless the activity, of anything but a spell, has exactly one `spellSlots` target
       whose value is a negative whole number (it restores), and `slotSteps` (`:935-962`) has its
       steps. So it reads Font of Magic's from the activity, and any homebrew built alike.
     - `levels`: the steps' levels the character has slots of
       (`actor.system.spells["spell<N>"].max` above 0), lowest first. Null where none is left.
     - `costs`: one per level, from the activity's one other consumption target, worked out on a
       clone scaled to that step (`item.clone({ "flags.dnd5e.scaling": step }, { keepId: true })`,
       as dnd5e scales its use) with the clone's roll data. A whole number where the formula
       throws no dice, else `null`, as `toolBonus` (`:1278-1292`) works one out. Left out where
       the activity has no other target, or two or more, or every level costs the same.
   - **`describeUse`** (`:1467-1492`): `spellSlot` where the format is 1 or more, as now; else
     `slotBack` where the format is `SLOT_BACK` or more and `slotBackOf` gives one. Never both:
     `spentSlotOf` is null for a cost below 1.
3. **`scripts/sheet.mjs`** (Sheets, layer 4): `characterSheet`'s `featureSlots` passes the number.
4. **`scripts/character-sync.mjs`** (layer 5): `noteFeatureSlotReader` (`:285-287`) sends the
   sheets again where the format changes (1 to 2 included), not on a hello; `seatSheet`
   (`:594-603`) passes `featureSlotFormat`'s number.
5. **`scripts/creature-sync.mjs`** (layer 5, `:342`): the companion's sheet alike.
6. **`scripts/commands.mjs`** (layer 6): `noteListenerFeatures` (`:424`) calls
   `noteFeatureSlotReader` as now; no change but its comment.
7. **`scripts/command-uses.mjs`** (Commands, layer 6).
   - `runUseCommand` (`:167`) passes `featureSlots: featureSlotFormat(campaign.id)`;
     `prepareUse`'s option becomes the number, its guard at `:279` `featureSlots >= 1`.
   - **`featureScaling`** (`:507-513`) takes the format: for a way with `spellSlot`, as now; for
     one with `slotBack`, at `SLOT_BACK` or more, `"spell<N>"` with N among `slotBack.levels`
     gives that step's scaling, any other `slot` false, refused `"slot"` with nothing spent; no
     `slot`, or `null`, its own level, as dnd5e's default.
   - **The cost check on a scaled clone.** Where `scaled` is a whole number above 0, the check
     (`:350-358`) runs `_prepareUsageConfig` and `_prepareUsageUpdates` on a clone scaled as dnd5e's
     `_prepareUsageScaling` scales its own, by a new private `scaledFeature(activity, scaling)`
     beside `scaledActivity` (`:604`). Points short are refused `"consume"` with dnd5e's message
     (`:356`), nothing spent or given. The use itself is dnd5e's, with `usage.scaling`, as now.
   - **Midi-QOL.** Its usage spreads `usage` (`midiUsage`, `:1235-1248`), `scaling` with it, as
     for item 131. That Midi hands it on to dnd5e's use is read from the module's own handling and
     from `test/fvtt/midi-fake.mjs`, not from Midi's source, which isn't in the tree.
   - No new command and no new field: a use's `slot` is a key `checkCommand` takes already
     (`scripts/command-checks.mjs:35`), so §7 asks for no new check.

### The app, by file

Placed by the app's CLAUDE.md: one component per `.tsx`, named types in `types.ts`, rules in pure
utils, React behaviour in local hooks, each at the lowest scope its readers share. Every import
flows from the pane and its tabs down to `src/utils`, `src/types` and `src/constants`; none goes
back up, and no cycle is made (`use-picker/utils.ts` already imports `verbOf` from
`action-entry/utils.ts`, `utils.ts:1`, and nothing there imports `use-picker`).

**Types, schemas, constants.**

- **`src/types/sending-stone.ts`**:
  `SheetSlotBack = { levels: number[]; costs?: (number | null)[] }` beside `SheetSlotSpend`
  (`:880-885`), and `slotBack?: SheetSlotBack` on `SheetUse` beside `spellSlot` (`:869`). Their docs
  say "module 0.62.0".
- **`src/schemas/sending-stone.ts`**: `slotBackSchema` beside `slotSpendSchema` (`:488-500`):
  `levels` of `slotLevelSchema` (`:481`), rising, at least one; `costs` whole numbers from 0 or
  null, kept only as long as `levels`. `useSchema` (`:509`) gains
  `slotBack: leftOut(slotBackSchema)` after `spellSlot` (`:551`), and drops it where `spellSlot`
  came too.
- **`src/constants/sending-stone.ts:443-449`**: `FEATURE_SLOTS = 2`, its doc: "from module 0.62.0,
  2: a way that gives a slot back, `slotBack`, too".
- **`src/types/roll.ts:825-834`**: `SheetDamageRoll.alone` gains `free?: true`: damage of a use
  whose Cast is turned off, sent on its own with nothing spent, whatever Damage on its own's
  switch says. `toAloneRequest` (`src/features/rolling/utils/request-bodies.ts:173-193`) names
  its fields, so `free` is never sent.
- **`src/features/sheet/constants.ts`**: `CAST_OFF_KEY = 'sending-stone:cast-off'` and
  `` GM_CAST_OFF_KEY = `${CAST_OFF_KEY}:gm` ``, read with `SEND_CHOICES`
  (`src/features/rolling/constants.ts:26`).
- **`src/features/sheet/components/use-picker/types.ts`**: the `alone` `Picking` (`:25-33`) gains
  `free?: true`.

**Utils** (pure, each with its colocated test).

- **`src/utils/action-groups.ts`**, where every slot-pool rule is:
  - `noSlotLeft(action, spellbook)`: `outOfSlots` over `slotPools`, or `featureSlotsOut` over
    `featureSlotPools`. `viewOf`, `rollActions` and the picker ask it, one rule for all three.
  - `slotBackPools(action, spellbook)`, beside `featureSlotPools` (`:230-243`): the spell-level
    sections whose level is among `slotBack.levels`, `max` above 0, never pact; undefined
    without `slotBack`.
  - `backDefaultPool(action, pools, left)`: the lowest with a slot used whose cost can be paid,
    else the lowest that can be paid, else none (README.md, item 144).
- **`src/features/sheet/components/action-entry/utils.ts`**:
  - `slotNote` (`:403-409`) returns "Regains a spell slot" for a use with `slotBack`.
  - `viewOf` (`:84-130`): `spent` is `noSlotLeft`. With `using.castOff` and `spent`, `off` is
    true: `uses.save`, `uses.chip` and `uses.damage` are undefined, and the view says `off`,
    which the chips grey by. Its damage target is marked `alone.free` where it goes on its own
    (`damageTarget`, `:565-594`). A concentration spell's damage (`action.concentration`) is
    greyed, `damageOff`, where no `sheet.concentration.effects[].item` is its item; where the
    sheet sends no concentration, it stays bright.
- **`src/features/sheet/components/use-picker/utils.ts`**:
  - `poolRow` (`:813-829`): "Slot to regain" for `slotBack`, `least` 0, not levelled.
  - New `backChips(pools, slotBack, left)`, beside `poolChips` (`:836-849`): `name` the ordinal;
    `note` "costs 5", "full · costs 2", "full", or none for a null cost; `disabled` where the
    cost is more than `left`; full where `value` is `max` or more. Its screen reader `label`:
    "3rd Level, costs 5", "1st Level, full, costs 2".
  - New `backPoints(action, counters)`: the points left, from the activity's one `spends` counter
    (`SheetSpend`, `src/types/sending-stone.ts:873`) looked up in `counters`; undefined where it
    has none or more than one, and then no chip greys.
  - `choicesOf` (`:173-206`), `asks` (`:315-394`) and `defaultSlot` (`:901`): a `slotBack` way's
    row and its first choice (`backDefaultPool`). As built after review (behaviour-r1-01), its row
    shows, and it asks, at one level too, saying what that costs and whether it's full, greyed
    where the points don't pay (Q4, Q5); every other row still needs two levels or more.
  - New `raisedSlot(action, pools, slot)`, Q3's rule: the chosen pool, where the use spends a slot
    (not `consumesSlot: false`, not `slotBack`), the chosen pool's level is above the use's own,
    its own level has a pool with `max` above 0, and no pool of its own level (pact included) has
    any left (for a feature's way, fewer than it spends). Undefined otherwise: a warlock's lower
    spell with only pact slots has no pool of its own level, so never asks.
  - New `raisedWords(action, pool)`: title `${verbOf(action)} with ${slotWords(pool)}?` and body "No
    2nd-level spell slots are left for Mirror Image. 1 of 2 left, 0 once it’s spent.", with
    `slotWords` from `src/features/sheet/utils/slot-words.ts:23` and the count in
    `spell-slots/spell-slots.tsx:124-125`'s words. The picker's own `slotWords` (`utils.ts:296`)
    stays for its own lines.
- **`src/features/sheet/components/sheet-settings/utils.ts`**: `castOffHint(gm, name, disabled)`
  beside `aloneHint` (`:9-19`): "Turn on Send to the table first." while disabled; else the
  player's or the Gamemaster's hint, with the character's name.
- **`src/utils/requests/checks.ts`**: `checkSlot` (`:616-644`) asks a new
  `checkSlotBack(slot, slotBack)` for a way with `slotBack`: none, or `"spell<N>"` with N among
  `levels`, passes; any other is refused `"slot"` (`roll-reasons.ts`: "that spell slot can’t cast
  it"). Fullness and points aren't checked: a full level may be chosen (Q4), and the module refuses
  points short.

**Hooks.**

- **`src/features/sheet/hooks/use-cast-off.ts`** (new): `useCastOff(gm)`, the switch on this
  device, on `useSendChoice`'s pattern (`src/features/rolling/hooks/use-send-choice.ts`):
  `useStoredChoice(gm ? GM_CAST_OFF_KEY : CAST_OFF_KEY, SEND_CHOICES, 'off')`, whose every read
  and write is in a try (`src/hooks/use-stored.ts:16-31`). Returns `{ on, setOn, greys }`, `greys`
  being on while Send to the table is on. Its readers are the pane (settings, attacks, picker) and
  `useActionRows`, both under `src/features/sheet/`, so `src/features/sheet/hooks/` is their
  lowest shared scope, as README.md places it.
- **`src/features/sheet/components/use-picker/use-slot-confirm.ts`** (new):
  `useSlotConfirm({ picking, spellbook, castOff, onPick })` returns state and handlers, no JSX (a
  `.ts` hook can't hold any, and CLAUDE.md §2 keeps it out of a `.tsx` beside the component):
  `{ pick, open, words, verb, onConfirm, onBack }`. `pick(picked)` sends at once unless the seat's
  switch greys and `raisedSlot` gives a pool; then it holds `picked` and sets `open`. `words` is
  `raisedWords`' `{ title, body }` for the held pick, `verb` "Cast" or "Use"; `onConfirm`, async as
  `Asked` asks (`src/components/modal/types.ts:47`), sends the held pick; `onBack` closes the
  prompt and keeps the picker with its choices.
- **`src/features/sheet/components/use-picker/use-alone-choices.ts`**: for a `free` picking, the
  Spend switch is neither read nor shown, and nothing is consumed.
- **`src/features/sheet/components/action-entry/use-action-rows.ts:70`**: `use` gains
  `castOff: useCastOff(role === 'gm').greys`, `role` from `useTableRole()`.
- **`src/features/sheet/components/action-entry/use-damage-rolls.ts`**: `goesAlone` (`:48-49`)
  and `roll` (`:70`) send on its own where `table.sendsAlone`, or the target's `alone.free` and
  `table.takesAlone`; a free roll's picker (`:80-84`) is opened with `free: true` on the picking
  and the action as it is, which `use-alone-choices.ts` reads (as built; planned as the action
  passed as `consumesSlot: false`): the Spend switch neither read nor shown, so no slot chip greys,
  its "At level" chips any level choosable, its own preset. The same result.
- **`src/features/rolling/hooks/use-table-rolls.ts`**: `takesAlone` (Send on and `itemDamage`
  taken) beside `sendsAlone` (`:106`), returned and kept in `latest`; `sendDamage` (`:258`) lets a
  `free` roll through while `takesAlone`, never with `consume`.

**Components.**

- **`src/features/sheet/components/sheet-settings/sheet-settings.tsx`**: after Damage on its own
  (`:146-155`), a `SwitchSetting` child "Turn off Cast with no slots left", `hint` from
  `castOffHint`. `types.ts` gains `castOff?: { on; onChange; disabled; name }`.
- **`src/features/sheet/components/character-pane/character-pane.tsx`**:
  `useCastOff(role === 'gm')`; `paneSettings` (`utils.ts:195-244`) gains `castOff` (offered with
  `send`, disabled while Send is off, the character's name at the Gamemaster's seat). The pane
  passes `castOff` to `rollActions` and to `UsePicker`, with `counters`, `spendableCounters(sheet)`
  memoised (`src/utils/sheet-counters.ts:76`), as `belongings` is (`:201`).
- **`src/features/sheet/components/character-pane/roll-actions.ts`**: an attack whose action
  `noSlotLeft` while `castOff` is rolled here (`:68`), not asked of the table. `tableDamage`
  (`:91-101`) gains `takesAlone`; `action-entry/types.ts` gains it on `TableDamage` (`:74`) and
  `castOff` on `UseActions` (`:63`).
- **`src/features/sheet/components/action-chips/`**: `PlainUseChip` (`plain-use-chip.tsx:34-55`)
  takes `turnedOff`: its greyed look, `aria-disabled`, titled "No slots left", a tap doing nothing.
  `SaveChip` (`save-chip.tsx:36`), `CheckChip` (`check-chip.tsx:115`, its own menu's ask item
  blocked "No slots left", `:81`) and `DamageChip` (`damage-chip.tsx:59`, for `damageOff`) show
  the same look and title; `action-chips.tsx:49-57` and `using-chip.tsx` pass `view.off`.
- **`src/features/sheet/components/use-picker/use-picker.tsx`**: `castOff` and `counters` props;
  `useSlotConfirm` wraps `onPick` for `AloneChoices` and `Choices` (`:122-145`), and the component
  renders the existing `ConfirmModal` (`src/components/modal/confirm-modal.tsx`) from what it
  returns, inside the picker's `Modal`: `open`, `onClose={onBack}`, `title={words.title}`,
  `confirmLabel={verb}`, `cancelLabel="Back"`, `focusCancel` and `onConfirm`, `words.body` its
  child, as `spell-slots.tsx` renders its own from its state (`spell-slots.tsx:113-127`). Escape
  closes it through `onClose`, so it is Back. `Choices` takes `turnedOff`
  (`castOff && noSlotLeft(action)`), which disables every Go (`choices.tsx:362`, `:376-378`,
  `summon-go.tsx:20`, `enchant-what.tsx:33`, `:53`, `:76`). `AloneChoices` hides the Spend switch
  for a `free` picking (`alone-choices.tsx:101`).
- **`src/features/sheet/components/action-info/facts.tsx:117-126`**: a `slotBack` way's levels
  are listed with no ruby for one with none left, as none is spent.
- **`src/mocks/sending-stone.ts`**: Ember (`chargingSheet`, `:1993-2101`) gains a 2024 Font of
  Magic whose Regain Spell Slot has `slotBack { levels: [1, 2, 3], costs: [2, 3, 5] }`, its points
  her Sorcery Points (8 of 20).

### Data flow

**Item 144.** The app answers `featureSlots: 2` → `noteListenerFeatures` → `noteFeatureSlotFormat`
keeps 2 → a heartbeat's change sends the sheets again → `seatSheet` → `characterSheet` →
`tablingSheet` → `describeUse` → `slotBackOf` → the sheet's `slotBack` → the app's `useSchema` → the
row's "Regains a spell slot" → Use → `asks` opens the picker → `backChips` with `backPoints` from
the pane's `counters` → Go → `slot: "spell2"` → `checkSlotBack` on the server → the command queue →
`runUseCommand` → `featureScaling` gives step 1 → the cost check on the scaled clone → dnd5e's
`use()` with `usage.scaling` (or Midi's, its usage carrying it) → a 2nd given back, 3 points spent →
the sheet sent again.

**Item 139.** The cog's switch → `useCastOff` → localStorage → `greys` (with Send on) → the pane's
`rollActions` (attacks rolled here) and `UsePicker` (Go greyed, Q3's prompt), and `useActionRows`'
`use.castOff` → `viewOf`'s `off` → the chips greyed; the damage target's `alone.free` →
`useDamageRolls` → `sendDamage`, with no `consume` → `toAloneRequest` → an `itemDamage` command,
as Damage on its own sends one. Q2's `consumesSlot: false` on a held part comes from `cast`'s
module part; `outOfSlots` already never greys such a use (`src/utils/action-groups.ts:161`).

### The words

All from README.md's words table, the same at both seats but the hint:

| Where                       | The player's seat                                                                                                                                               | The Gamemaster's seat                                                                                                                                                           |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 144: the row                | "Regains a spell slot"                                                                                                                                          | the same                                                                                                                                                                        |
| 144: the chip row and chips | "Slot to regain"; "3rd · costs 5"; "1st · full · costs 2"                                                                                                       | the same                                                                                                                                                                        |
| 139: the switch             | "Turn off Cast with no slots left"                                                                                                                              | the same                                                                                                                                                                        |
| 139: its hint               | "Cast greys on a spell or feature with no spell slot left for it. Damage still goes to Foundry, and while you concentrate on a spell its later parts are free." | "Cast greys on Thorin’s spells and features with no spell slot left for them. Damage still goes to Foundry, and while Thorin concentrates on a spell its later parts are free." |
| 139: its hint, Send off     | "Turn on Send to the table first."                                                                                                                              | the same                                                                                                                                                                        |
| 139: a greyed chip's title  | "No slots left"                                                                                                                                                 | the same                                                                                                                                                                        |
| 139: Q3's prompt            | "Cast with a 3rd-level spell slot?" / "No 2nd-level spell slots are left for Mirror Image. 1 of 2 left, 0 once it’s spent." / "Cast", "Back"                    | the same                                                                                                                                                                        |

README.md's table also has this plan's other words: the chips' screen reader labels, "3rd Level,
costs 5" and "1st Level, full, costs 2", as `poolChips` labels the slot chips
(`use-picker/utils.ts:830-849`); and Help's, below. Q3's other titles are README.md's: "Cast with a
pact slot (3rd level)?" and "Use with a 2nd-level spell slot?".

**Help** (`src/features/help/constants.ts`, its Settings part, after Damage on its own at
`:209-210`): lead "Turn off Cast with no slots left.", text " Cast greys on a spell or feature with
no spell slot left for it; its damage still goes, and a spell with only a higher slot left asks
first. It needs Send to the table." And the module line (`:304`) ends "…, a feature’s spell slot
(0.59.0), and a spell slot given back at the level you choose (0.62.0)." Both are in README.md's
table, and Help's file is shared by all four areas (README.md, "Files areas share").

### Commits, in order

Lane 2, after `seats` (README.md, "Lanes and order of work"). Each module commit passes the guard
alone; each app commit passes Jest, `tsc` and ESLint alone.

**The module:**

1. `feat(sheet): slotBack, the levels a way gives a slot back at and their costs (item 144)`:
   `feature-slots.mjs`'s format map and `SLOT_BACK`, `sheet-rolls.mjs`, `sheet.mjs`,
   `character-sync.mjs`, `creature-sync.mjs`, and the harness's S0, S1, S3 and new S13.
2. `feat(uses): a slot given back at the level chosen, its cost checked as scaled (item 144)`:
   `command-uses.mjs`, and the harness's S10 and new S14 to S16.

Each writes its PROTOCOL.md entries (below) with its code, as module CLAUDE.md §9 asks: commit 1
the features answer's `featureSlots` 2 and `slotBack`, commit 2 the use's `slot`, each with its
entry under "Additions within protocol 2". Commit 1 also gives the comment above `feature-slots`'
run (`test/harness-all.sh:157-160`) a "Since module 0.62.0" sentence: a slot given back is named
at format 2, its "never named" holding at format 1 alone.

**The app:**

1. `feat(sheet): read slotBack and answer featureSlots 2 (item 144)`: the type, schema and
   constant; the route test and the golden routes snapshot; the schema's tests.
2. `feat(use-picker): Font of Magic's row, its levels' costs and first choice (item 144)`:
   `action-groups.ts`, `slotNote`, `poolRow`, `backChips`, `backPoints`, `choicesOf`, `asks`,
   `defaultSlot`, the picker's `counters`, `checkSlotBack`, `facts.tsx`, Ember's mock, their tests;
   as built, the integration file too, new, with Ember's Font of Magic workflows.
3. `feat(sheet): Turn off Cast with no slots left, the switch and its hook (item 139)`: the keys,
   `use-cast-off.ts`, the settings' switch and hint, `paneSettings`, `storage.golden`'s new case;
   as built, `alone-e2e.mjs`'s check of the cog's order with them (below, "The e2e").
4. `feat(sheet): a use with no slot left greys while the switch is on (item 139)`: `noSlotLeft`,
   `viewOf`, the chips, the Go's, `rollActions`' attacks, `useActionRows`, the free damage path
   (`roll.ts`, `use-damage-rolls.ts`, `use-table-rolls.ts`, `use-alone-choices.ts`), the
   integration file's item 139 workflows (the file itself lands with commit 2).
5. `feat(use-picker): casting with a higher slot asks first while the switch is on (item 139)`:
   `raisedSlot`, `raisedWords`, `use-slot-confirm.ts`, `use-picker.tsx`, their tests.
6. `docs(help): the switch and a slot given back (items 139, 144)`: the Settings part and the
   module line, in README.md's words; Help's tests.

Changed on 2026-12-17 to match the build: beyond what the lane wrote above. A slot given back: the
cost rule is `backCost` and `canPayBack` in `src/utils/action-groups.ts`, beside `backDefaultPool`;
where the points left pay for no level, nothing is preset and Use is held; the sheet's counters
reach the picker through a `counters` prop, from the pane to `useChoices`; Info lists the levels in
a folded way's dialog too (`use-action-info.ts`), and `facts.tsx` never shows an empty one in ruby;
`viewOf` counts the spending pools alone, so such a way never greys as out of slots; a `costs` that
can't be read is dropped whole, `slotBack` kept; and the tests' Ember has Font of Magic in a new
Bonus Actions section, last. The switch: it's offered wherever the table is, its hint saying to turn
on Send to the table while that's off; `viewOf`'s `off` is `{ save, chip, damage }`; Go is held
through the picker's `held`, No target held with it; `NO_SLOTS_LEFT` is shared from
`src/features/sheet/constants.ts`; an attack with no slot left is rolled with its source dropped, so
not even its roll goes to the table; and the prompt's choice of pools and Spend rule are a
`raisedPick` util beside `raisedSlot` and `raisedWords`, the hook holding only state. Jest cases
beyond the plan pin `paneSettings`, `askBlocked` and the alone path's prompt
(`use-picker.alone.test.tsx`); Help's part count changed at about
`src/features/help/utils.test.ts:323`, not `:389-429`.

## Protocol and older versions

[release.md](release.md) lists PROTOCOL.md's entries and holds the CHANGELOG's lines; this area's
are written with its module commits (above), and the documents pass reads the file whole. What this
area adds to that list, each "Since module 0.62.0":

- **The answer's features** (`PROTOCOL.md:24`): `featureSlots` at 2 or more says the listener reads
  a slot given back, `slotBack`, and sends the level it's given back at; a heartbeat's answer that
  changes the number has the sheets and the companions' sent again.
- **What an item rolls** (`:524`), a row after `spellSlot`: `slotBack`, to a listener that answers
  `"featureSlots": 2`, on a use of anything but a spell whose one spell-slot target gives one
  back: `{ levels, costs? }`, never with `spellSlot`.
- **A use's `slot`** (`:3531`): for an activity with `slotBack`, from such a listener,
  `"spell<N>"`, N among its `levels`, given back at that level and its other costs scaled; left
  out or `null` for its own; refused `"slot"` otherwise, and `"consume"` for points short.
- **Additions within protocol 2** (`:1944`), after 0.60.0's (`:2969-2980`): one entry for each.

`PROTOCOL_VERSION` stays 2 (`scripts/constants.mjs:16`): an older app is never sent `slotBack`.

- **An older app** (no `featureSlots` 2) gets no `slotBack`; a `slot` on such a way is ignored and
  its own level given back, as today (S10). Its Cast chips never grey: the switch is the app's.
- **An older module** (0.59.0 to 0.61.x) reads `featureSlots` 2 as a reader (`format >= 1`,
  `scripts/feature-slots.mjs:26-32`) and sends `spellSlot` as now, never `slotBack`: Font of Magic's
  row says nothing, as today. Item 139 is the app's alone and works with any module that takes uses;
  its free damage needs a game that takes `itemDamage`, and rolls in the app without it.

## Calls made in planning

- **Costs come from the one other target.** Font of Magic has one; with none, or two or more, or
  the same cost at every level (README.md's words), `costs` is left out.
- **The levels are filtered twice.** The module sends only levels the character has slots of
  (README.md); the app's `slotBackPools` keeps those with `max` above 0 on the sheet it holds.
- **A way with one level left** still gets `slotBack` and its note; with one level only, the
  picker isn't opened for it; a character with none gets no `slotBack`. Changed after review
  (behaviour-r1-01): the picker opens at one level too, for Q4's full and Q5's cost and greying.
- **No level can be paid for:** nothing is preset and Go stays disabled until a chip is chosen;
  README.md names no case for it.
- **Full is `value` at `max` or more**, as dnd5e leaves 5 of 4.
- **The points left** are the activity's one `spends` counter, read from the sheet as its rows show
  it (`spendableCounters`); with no single counter no chip greys and the module refuses.
- **The switch sits after Damage on its own**, both children of Send to the table.
- **Free damage's picker** keeps its slot chips as "At level", any choosable, the own level preset
  (`src/utils/alone-choices.ts`): nothing is spent, and the level still scales the dice. Changed on
  2026-12-17 to match the build: a held spell's later part is the exception since item 181; its
  damage on its own offers no slot and rolls at the level held (`cast.md`, Risks).
- **Q3 covers an attack's picker too** (a spell attack with a slot chosen), as it covers a use's, a
  feature's slot way and Damage on its own with Spend on; for a way spending two, "none left" is
  fewer than two, as `featureSlotsOut` and `featureDefaultPool` count it
  (`src/utils/action-groups.ts:250-272`).
- **Q3's prompt never asks a caster with pact slots alone.** A warlock's lower spell with only pact
  slots has no pool of its own level (`raisedSlot`, above), so casting it with a pact slot isn't
  "higher than its own level, its own level being empty", Q3's words, and nothing asks; warlock
  greying was a named risk among Q3's options, and this is the planner's reading of "A, but with a
  confirmation prompt" for it. README.md's open points say so, and the owner can ask for it.
- **One switch reader in two places.** `useCastOff` is called by the pane and by `useActionRows`
  rather than threading a prop through five tabs (`features-tab.tsx:54`, `spells-tab.tsx:81`,
  `inventory-tab.tsx:62`, `favorites-list.tsx:43`, `actions-tab.tsx:113`); both read one key.

## Questions for the owner

None beyond README.md's. Its open points cover this area's three: Q3's prompt only while the
switch is on, never for a caster with pact slots alone, and the attack chip rolling in the app
rather than greying.

## Tests

### Jest, by file (colocated, nonredundant, per the app's CLAUDE.md §8)

- `src/utils/action-groups.test.ts`: `noSlotLeft` picks a spell's pools and a feature's (two rows;
  `outOfSlots`' own branches stay where they are tested); `slotBackPools` (levels kept, `max` 0
  left out, never pact); `backDefaultPool` (lowest used and payable, else lowest payable, else
  none), table-driven.
- `src/schemas/sending-stone.test.ts`: `slotBack` read; falling levels, none, or level 10 left
  out; `costs` of another length dropped; dropped beside `spellSlot`.
- `src/features/sheet/components/action-entry/utils.test.ts`: `slotNote`'s "Regains a spell
  slot"; `viewOf` with `castOff` greys a spent use's chips, not one marked `consumesSlot: false`
  nor a `slotBack` way; marks its damage `free`; greys a concentration spell's damage only where
  the character doesn't concentrate on it.
- `src/features/sheet/components/use-picker/utils.test.ts`: `backChips` (cost, full, full and
  cost, null cost, too dear greyed, no points known), `backPoints`, `poolRow`'s "Slot to regain",
  `defaultSlot` for `slotBack`; `raisedSlot` as a table (own level empty with a higher left asks;
  own level with one left doesn't; pact only doesn't; pact at its own level empty with a higher
  spell slot asks; `consumesSlot: false` and `slotBack` don't; a way spending two with one left
  asks); `raisedWords`' three titles and its body.
- `src/features/sheet/hooks/use-cast-off.test.ts` (new): off by default; the player's and the
  Gamemaster's keys apart; `greys` only while Send is on; a store that throws keeps the choice for
  the page.
- `src/features/sheet/components/use-picker/use-slot-confirm.test.ts` (new), the hook alone: not
  `open` with the switch off, the pick sent at once; `open` with it on and `raisedSlot`, nothing
  sent, `words` and `verb` for the held pick; `onConfirm` sends the same pick; `onBack` sends
  nothing and closes. The rendered prompt is the picker's, in the next file.
- `src/features/sheet/components/use-picker/use-picker.test.tsx`: the wiring, once: with the switch
  on and the spell's own level empty, a higher level's Go opens the prompt with its title, body,
  "Cast" and "Back", focus on Back; Back, and Escape, close it with the picker's choices kept and
  nothing sent; "Cast" sends the pick once.
- `src/features/sheet/components/sheet-settings/sheet-settings.test.tsx`: the switch shows with
  `castOff`, after Damage on its own, a child; disabled with its hint while Send is off; both
  hints, the Gamemaster's naming the character.
- `src/features/sheet/components/use-picker/use-picker.alone.test.tsx`: a free roll's picker shows
  no Spend switch and sends no `consume`.
- `src/features/rolling/hooks/use-table-rolls.test.tsx`: a `free` roll goes with Damage on its own
  off, while Send is on and `itemDamage` taken, never with `consume`; held while Send is off.
- `src/utils/requests/checks.test.ts`: `checkSlotBack`: none and a level of `levels` pass, a full
  one too; another, `"pact"` and `"spell0"` refused `"slot"`.
- `src/app/api/events/route.test.ts:110-112`: `featureSlots: 2`, "Changed on purpose (item 144)";
  the golden routes snapshot's features bodies with it.
- `src/__tests__/golden/storage.golden.test.tsx`: a new case, "the switch to turn off Cast, at each
  seat", its own snapshot: an addition, as its header (`:47-48`) freezes the ones it has.
- `src/features/sheet/__tests__/slots.integration.test.tsx` (new, with app commit 2), three
  workflows: Ember's Font of Magic from row to sent `slot`; the switch on, Mirror Image's prompt,
  Back, then Cast sending `spell3`; a spell with none at or above greyed, its Damage sent on its
  own with nothing spent.
- Help's tests (`src/features/help/utils.test.ts:389-429`) change with Help's parts (commit 6).

### The module's harness, `test/fvtt/feature-slots.mjs`

Its four runs stay as they are (`test/harness-all.sh:161`): "X=1 SLIM_CHECK=1", "MIDI=1
SLIM_CHECK=1", "X=1 DND5E6=1 SLIM_CHECK=1" and "MIDI=1 DND5E6=1", so dnd5e 5.3.3 and 6.0.5 each
with and without Midi-QOL's stand-in. No run is added: README.md's "59 harnesses, 148 runs" is
`area`'s alone. Every case below is under all four.

- **Fixtures.** Font of Magic's Regain Spell Slot (`:146-156`) gains dnd5e's formula rewritten for
  the stand-in, whose `@scaling` is the bare increase (`test/fvtt/activity5e.mjs:419`):
  `2 + @scaling + floor((@scaling + 1) / 3)`, giving dnd5e's 2, 3, 5, 6, 7. New copies: points a
  fixed `'2'`; points `'1d4 + @scaling'`; a restore not allowed to scale; and a sorcerer with
  slots to the 3rd only.
- **S0** reads `featureSlots` as a format: 1 and 2 kept as numbers, 3 too.
- **S1** adds: to an app at format 1, the sheet is byte for byte as now, no `slotBack`.
- **S3** adds: a heartbeat's answer from 1 to 2 sends again, once, only the sheets and companions
  whose words change (as built: Thorin's and Brakka's, each giving a slot back, and not Elowen's,
  the same at both formats); one from 2 to 1, theirs again, once.
- **S13 (new), the sheet at format 2:** Regain Spell Slot has
  `slotBack { levels: [1, 2, 3, 4, 5], costs: [2, 3, 5, 6, 7] }` and no `spellSlot`; the 3rd-only
  sorcerer `{ [1, 2, 3], [2, 3, 5] }`; the fixed copy no `costs`; the dice copy `costs` all `null`;
  the unscaled restore `levels: [1]`; a character with no slots none; Regain Sorcery Points
  `spellSlot` as before; slim sheets expand back (SLIM_CHECK).
- **S10** keeps its words for format 1 ("Regain Spell Slot at "spell3" gives a 1st back").
- **S14 (new), the use at format 2:** at `"spell3"` a 3rd comes back and 5 points are spent, the
  card's `system.scaling` 2; at a full `"spell1"` 5 of 4 and 2 points; under MIDI=1, Midi's
  usage carries the scaling (`midi.usages`, from `test/fvtt/midi-fake.mjs`).
- **S15 (new), refused, nothing spent or given:** `"spell6"`, `"spell4"` for the 3rd-only sorcerer,
  `"pact"`, `"spell0"` refused `"slot"`; at `"spell3"` with 4 points `"consume"`, the case comparing
  what's spent and the reason, not dnd5e's words.
- **S16 (new):** no `slot`, or `null`, gives a 1st back for 2 points, as dnd5e's own.
- **S4 to S9, S11 and S12 don't move:** they guard that the cost check on a scaled clone gives
  item 131's ways, which spend a slot, the same result as before.

Changed on 2026-12-17 to match the build: the module lane's departures, beyond S3's above. The
stand-in's rolls take no `floor()`, as the Risk below foresaw, so the fixture's formula is
`2 + @scaling + min(@scaling, 2) - min(@scaling, 1)` (`test/fvtt/feature-slots.mjs:154` at module
147571f), giving the same 2, 3, 5, 6, 7. The app at format 2 is a third campaign, Cragmoor
(`camp-c`), answering `featureSlots` 2 (`:277-283`, `:330`), with Thorin, Ember, the sorcerer with
slots to her 3rd alone, and Brom, with none; Ashlands keeps 1, and Mirkwood none. `made()` and
`refused()` read the slots of the character a use's `actorId` names, Thorin by default (`:552-568`),
so S15 refuses Ember's own 4th, and checks too that no Sorcery Points go. Commit 2 extends the
sentence commit 1 gave `harness-all.sh`'s comment: used from the app at the level chosen, what else
it spends worked out there, or refused. And `slotBackOf` is exported only with commit 2, for
`command-uses.mjs`.

### The e2e

[e2e.md](e2e.md) owns the parts and wants: the `uses` parts for 144 (the chips, the level given
back) and 139 (the switch, Mirror Image's prompt, a greyed chip, Damage still going), set as built
in `e2e/regress.sh`. No existing check should move: the switch is off by default, so no suite meets
the prompt or a greyed chip (organize's Mirror Image with only a pact slot left,
`e2e/organize-e2e.mjs:503-506`, among them); and no suite opens Font of Magic. `featureSlots`
appears in no e2e file. As built, one did move, with app commit 3: `alone-e2e.mjs`'s part 1 check
of the cog's order (`:509-516`), as the new switch sits between Damage on its own and "Enter dice
results manually", "Changed on purpose (item 139)", its count the same; e2e.md's "Existing checks
that move" lists it.

### Proofs for the reviewer (README.md, "How the batch is built and checked")

- Take out the `slotBack` branch of `describeUse`: S13 fails. Run the cost check on the unscaled
  activity again: S15's `"consume"` at the 3rd fails (3 points pass).
- Let `featureScaling` take a level outside `levels`: S15 fails.
- `viewOf` without `castOff`'s greying: the action-entry utils test and the integration file fail.
- `raisedSlot` counting pact pools as none of its own level: the pact row fails.
- `sendDamage` gating a `free` roll on `sendsAlone`: the table-rolls test fails.
- `backChips` greying at the cost equal to the points: the too-dear row fails.

## Documents

PROTOCOL.md's four places above are written with the code; the documents pass reads them with the
whole file. It writes, from release.md's list (README.md):

- **The module:** README.md's Layout row for `feature-slots.mjs`
  (it holds the format now, and a slot given back), and a sentence under "Players' attacks and
  spells" for Font of Magic; CLAUDE.md §2's layer-1 words, "and which read the spell slot a
  feature spends" gaining "or gives back".
- **The app:** CHANGELOG `## v0.62.0-rc`, Features: "A slot given back at the level chosen, its
  cost shown (item 144)" and "Turn off Cast with no slots left (item 139)"; ROADMAP's done records
  for 139 and 144 (README.md, "The done record"). Help is this area's commit 6.

## To check at the table

From README.md's draft, items 5 and 6, under dnd5e 5.3.3 with and without Midi-QOL, then 6.0.5:

1. **Item 139:** turn the switch on on a phone; a spell with no slot at its level or above greys;
   Mirror Image with only a higher slot asks first; Damage still goes. At the Gamemaster's page of
   the character, the switch is off until turned on there, and its hint names the character.
2. **Item 144:** Font of Magic's picker shows each level's cost and marks the full ones; a level
   too dear is greyed; the slot comes back in Foundry. With Midi-QOL, the Sorcery Points spent are
   the level's cost, not 2: the one place Midi's handling of `scaling` shows.

## Risks

- **Midi-QOL's handing on of `scaling`** rests on the module's handling and the stand-in; the
  table check above is its only real test.
- **The stand-in's `@scaling`** is the bare increase; the fixture's formula is written for it. A
  builder who sets the stand-in right instead moves every harness that reads `@scaling`
  (`activities.mjs:169`, `:278`), which this plan doesn't ask.
- **The stand-in's `floor(…)`.** The harness's Roll has a function term
  (`test/fvtt/dice-core.mjs:206`); if it can't take `floor`, the fixture's formula is rewritten
  without it.
- **A full level given back to 5 of 4** is dnd5e's behaviour; the stand-in must do the same
  (S14), checked against `consumption-targets-field.mjs:318-341` before the case is written.
- **The free damage path** reaches `sendDamage` past Damage on its own's switch; a mistake there
  could send damage the player meant to keep. The table-rolls test pins both ways.
- **Q2's greying is checked whole only once `cast` lands** (README.md, lane 2): until then a
  concentrating spell's later parts that spend a slot under dnd5e grey with the switch on, their
  Damage still going.

## Overlaps with the other areas

- **`seats`** lands first (lane 2): both touch `use-picker/utils.ts`, `choices.tsx`,
  `src/constants/sending-stone.ts` (`TRANSFORMS` 2, then `FEATURE_SLOTS` 2) and
  `src/types/sending-stone.ts`.
- **`cast`** (Q2) sends `consumesSlot: false` and `heldAt` on a held part; this area greys by
  `consumesSlot` as the sheet sends it today. Its picker line replaces slot chips where `heldAt`
  is sent; its app part lands after this one (the picker's Go, Q3's hook). Both touch
  `describeUse`, `prepareUse` and `noteListenerFeatures`, and turn a reader Set into a format
  Map (`in-foundry.mjs` theirs, `feature-slots.mjs` this one's).
- **`area`** shares `command-uses.mjs` and the picker; its harness's runs make the counts.
- **`e2e`** owns every e2e part; **`release`** the protocol, CHANGELOG and counts.

## Size

**M, 2 to 3 days** (README.md).

- **The module:** about 30 lines in `feature-slots.mjs`, 60 in `sheet-rolls.mjs`, 30 in
  `command-uses.mjs`, the readers' wiring in three scripts; four new cases and three widened in
  one harness, no new run.
- **The app:** a type, a schema, two constants and a key pair; seven utils; two hooks; small
  changes to six chips and Go's, the settings, the pane and the server's check; about twelve Jest
  files, one of them a new integration file, and the golden snapshots.
- **The pull requests:** the module's first, then the app's, with the batch's.
