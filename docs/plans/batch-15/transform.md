# Batch 15, `transform`: items 132

Planned on 2026-12-03 (Eastern), from the app at 88bf39b and the module at e14ac92, both on
`claude/dazzling-dirac-m8cq54`. Both repositories change: the batch ships as module 0.59.0.

## The items

- **Item 132, transformations with a choice from the app** (`ROADMAP.md:905-910`): "a
  transformation by Challenge Rating, such as Polymorph, or into one of several creatures, is still
  used in Foundry, where dnd5e asks which in a window on the client that uses it; from module 0.58.0
  only one into one set creature is used from the app, as its card would otherwise carry dnd5e's
  first choice unasked. The picker could ask, as it asks a summoning's creature, type and size."
  Found planning item 129. Its Known limit (`ROADMAP.md:1165-1169`): "A transformation by Challenge
  Rating, among several creatures, Wild Shape's own, one of dnd5e 6's forms, or Midi-QOL's own
  (while its Replace dnd5e activities is on, as by default) is still used in Foundry", and "A
  spell's transformation into one creature, cast from the app at a level where it offers anything
  but that one, is turned down".
- **The owner's words.** Item 132 was put in batch 15 on 2026-12-03 ("add 123,131, 132 to batch
  15"). Nothing else was said of it. The owner's answers to batch 14's plans bear on it:
  - summons-Q1 **B**, "Placed as chosen": the card's button acts on the player's creature without
    dnd5e's compendium browser, and a Shift-click opens the browser to pick another.
  - summons-Q2, "Open the picker"; summons-Q3, "Its own list, both" (the setting **Summoned
    creatures come from**, Monsters (SRD) and Actors ticked).
  - uses-Q1 **A**: "a transformation into one set creature (not by Challenge Rating, not under
    Midi-QOL) gets Use". **Placement stays with the Gamemaster, from the card.**
- **Asked of this plan:** module 0.58.0 leaves every transformation under Midi-QOL to Foundry (the
  calls of lambersond/fvtt-sending-stone#63). Keep it or change it, and say why: transform-Q1.

## What happens now

### In Foundry, as dnd5e has it (read in the pinned checkouts, not tried)

- **The profiles.** A Transform activity's profiles are
  `{_id, cr, level {min, max}, movement, name, sizes, types, uuid}`, and its `transform` is
  `{customize, mode, preset}`
  (`release-5.3.3/module/data/activity/transform-data.mjs:39-41`; dnd5e 6 adds `formless`). The
  mode is `""` (a set creature, `profile.uuid`), `"cr"` (by Challenge Rating, the default) or, in
  dnd5e 6 alone, `"form"` (effects put on the user, no creature). `availableProfiles` keeps those
  whose levels hold `relevantLevel`, the spell's level as cast, else the class's or character's
  (`transform-data.mjs:61-63`).
- **The window.** With more than one profile offered, dnd5e asks which in its usage dialog on the
  client that uses it (`documents/activity/transform.mjs:69-71`), labelled by the profile's name,
  else "Challenge Rating of 4 or lower", else the creature's name
  (`applications/activity/transform-usage-dialog.mjs:61-72`). Without one it takes the first
  (`transform.mjs:59-64`), the first offered at the spell's own level: the usage config is
  prepared before the activity is scaled to the level cast (`documents/activity/mixin.mjs:192`,
  `:234`).
- **The creature.** As it's used, `_finalizeUsage` (`transform.mjs:108-118`) takes a set
  creature's uuid, or for `"cr"` calls `queryActor` (`:127-140`): dnd5e's compendium browser opens
  on the using client, locked to NPCs of the profile's Challenge Rating or lower (none where `cr` is
  `""`), of its sizes and types where it names any, and without any of its movement types (the
  NPC filter, `data/actor/npc.mjs:187-199`). The card is flagged `dnd5e.transform.{profile, uuid}`
  (`:76-81`, `:111-114`); with no uuid, the browser closed, no creature is flagged (`:112`).
- **The card's Transform** (`transform.mjs:153-175`) transforms the clicker's controlled tokens,
  else their own character's tokens on the scene (`getSceneTargets`, `utils.mjs:659-664`), else
  that character, into the flagged creature, or, with none flagged, asks the browser again; its
  profile is the flagged one, else the first of all (`:161-163`). It shows to whom
  `canTransform` (`:50-52`): Create New Actors, and the Gamemaster or **Allow Transformation**.
  The click is heard on the card's element (`mixin.mjs:940-945`) and run by `#onChatAction`
  (`:1009-1031`) on a clone of the item where the card spent anything or was scaled
  (`:1010-1014`). `#transformActor` is private: nothing outside dnd5e can call it.
- **dnd5e 6.0.5** is the same for creatures, but awaits the flag
  (`release-6.0.5/module/documents/activity/transform.mjs:113-125`, `:134-147`, `:176-207`). Its
  click is heard by the message's own listener (`data/abstract/chat-message-data-model.mjs:86-88`,
  `:162-179`), the left button alone (`data/chat-message/usage-message-data.mjs:318-321`), which
  calls the activity's public `onChatAction` (`mixin.mjs:1012-1033`). Its `"form"` mode puts the
  profile's effects on the user in `_triggerSubsequentActions` (`transform.mjs:152-163`) or from
  the card's button (`:177-184`).

### Under Midi-QOL (read in its source from GitHub on 2026-12-03, v14 and dnd5e 6; not tried)

- `MidiTransformActivity._finalizeUsage` (`src/module/activities/TransformActivity.ts:42-56`)
  flags the card as dnd5e does, through the same `queryActor`, then **transforms at once**, in
  `transformActor` (`:61-113`), the tokens in `midiOptions.targetsToUse`, else the workflow's
  targets; with none it warns "no token" and transforms nothing, the slot spent. The module always
  gives `targetsToUse`, empty too (`scripts/command-uses.mjs:1174`). With no creature flagged it
  calls `queryActor` again (`:70`). It reverts a creature already transformed first. Midi's `use`
  clones the item and runs dnd5e's own `use` on the clone, so dnd5e's
  `dnd5e.preCreateUsageMessage` hook and `_finalizeUsage` see the same activity. Its dnd5e 6
  branch leaves `"form"` to dnd5e and takes a target that isn't drawn by its document.
- `test/fvtt/midi-fake.mjs` and `test/fvtt/transform5e.mjs:505` stand in for Midi with an empty
  `MidiTransformActivity` (its header, `:369-370`, says its use isn't modelled): neither
  transforms at once today.

### From the app (module 0.58.0)

- **Sheet.** `usedAsIs` (`scripts/sheet-rolls.mjs:578-583`) marks `inFoundry` a transformation
  with mode `""`, not Wild Shape's preset, not Midi-QOL's own, and one profile at its level;
  `useOf` (`:560-564`) sends it only to an app that reads `inFoundry`. Every other transformation
  has no `activity`: the app's row says "Used in Foundry".
- **Command.** `prepareUse` (`scripts/command-uses.mjs:201-322`) takes such a use at no one
  (`:220-222`), its one profile named (`:257-261`, `:302`); a level offering two is refused
  `"activity"` (Shapes of the Pack at the 3rd, `test/fvtt/in-foundry.mjs:556-583`). A
  transformation isn't in `USES` (`scripts/sheet-rolls.mjs:34`): `prepareUse` takes one only as
  it is (`:216-217`).
- **Why Midi was left out** (lambersond/fvtt-sending-stone#63): an as-is use is made at no one,
  and Midi transforms only its targets: it would spend the slot and transform nothing.
- **App.** The row's "Gamemaster transforms" and the tray's "your Gamemaster transforms from its
  card in Foundry" (`action-entry/utils.ts:174-199`, `rolling/utils/tray-words.ts:472-515`,
  `src/utils/seat-words.ts:12`, `:39`); Help's sentence (`src/features/help/constants.ts:52-53`).

## The plan

### What a player and a Gamemaster will see and press

- **The player's Polymorph** has Cast, where it said "Used in Foundry". Its picker asks:
  - **Cast at**, as any spell.
  - **Form**, where it offers more than one profile at that level, labelled as dnd5e's window
    labels them ("Challenge Rating of 4 or lower", "Riding Horse").
  - **Creature**, for one by Challenge Rating, the summoning's own row: "Your Gamemaster chooses in
    Foundry." and Choose…, which turns the picker to "Choose a creature", the campaign's creatures
    that fit, strongest first, searchable; then the creature chosen, Change… and ×.
  - **Whom**, as any use: Polymorph's one creature among the encounter's, or Self where it's the
    user's own.
  - The line above Cast: "Your Gamemaster transforms them in Foundry from the card."
- **Cast** spends the slot and posts dnd5e's card, its targets in its tray and, before its
  buttons, "Chosen on Sending Stone: Wolf for Challenge Rating of 4 or lower". The tray reads "Cast
  at the table · your Gamemaster transforms Gorrak into a Wolf from the card".
- **The Gamemaster, in Foundry,** selects Gorrak's token and presses Transform: he becomes the
  Wolf, with no browser. "Shift-click Transform to pick another." follows the line for whoever may
  press Transform (`canTransform`); a Shift-click opens dnd5e's browser as before. With no
  creature chosen, Transform opens the browser, as now.
- **A transformation into one of several set creatures,** Shapes of the Pack (the Wolf at the 2nd,
  both at the 3rd, the Riding Horse at the 4th), has Cast at every level, Form asked where it
  offers two, and Whom, where 0.58.0 refused it at the 3rd; its card names the creature dnd5e
  flags.
- **At the Gamemaster's seat**, a character's picker has no Creature list, as a summoning's hasn't:
  "You choose in Foundry from the card." **A companion's** transformation and **a Cast row's** (an
  item that casts Polymorph) ask Form only, never the creature, as their summonings never offer
  one.
- **Under Midi-QOL, on transform-Q1 A:** the same picker; Midi transforms the targets as it's cast,
  on the Gamemaster's client, as it does when a player uses it in Foundry; the line says "The game
  transforms them as it's cast."; the tray "… · Gorrak transformed into a Wolf". One by
  Challenge Rating needs its creature: the Creature row says "Choose the creature: the game
  transforms them as it's cast.", has no ×, and Cast waits for it: neither a list's rows nor its
  Cast go until the creature is chosen. Any needs a target the Gamemaster's canvas draws, or Self
  with a token, so the picker asks for someone: a list to tap has no "No target", a list to tick
  holds Cast with none ticked, and where the picker lists no one, Cast is held with the picker's
  reason (item 119, `picker.md`) as its one line, not this line too, as the game would refuse it
  at no one. Midi's own transformation into one set creature (Shape of the Wolf) gets Use too.
  One by Challenge Rating where no creature can be chosen, a companion's, a Cast row's or any at
  the Gamemaster's seat, stays "Used in Foundry": Midi would stop the use to open the browser on
  the Gamemaster's client.
- **Unchanged:** a feature's transformation into one set creature, Shape of the Wolf (0.58.0's
  Use, `inFoundry`, the Gamemaster's from the card), but Midi-QOL's own on transform-Q1 A; Wild
  Shape's preset (its own tab); dnd5e 6's forms; and, on transform-Q1 B, every one under
  Midi-QOL.

### The module (0.59.0)

1. **A new feature, `transforms` 1,** answered by the app, kept by `noteTransformReader` beside
   `noteInFoundryReader` (`scripts/character-sync.mjs:266-269`) and called from
   `noteListenerFeatures` (`scripts/commands.mjs:397-420`); a heartbeat's answer that turns it on
   or off sends the campaign's sheets again. The hello's `rolls` says `transforms: true`
   (`rollFeatures`, `scripts/commands.mjs:268-312`), as it says `summons`.
2. **New `scripts/sheet-transform.mjs`** (Sheets; LAYERS beside `sheet-summon.mjs`,
   `test/import-layers.mjs:123`), as `sheet-summon.mjs` is for summonings:
   - `noteTransformFormat`, `transformReader` (its readers, with their one writer).
   - `transformInPlay(activity, { midi })`: a Transform activity, not Wild Shape's preset, not
     `"form"`, with a profile at some level it's used at (any level for a leveled spell), each set
     creature found (`fromUuidSync`): one by Challenge Rating (`"cr"`), or one into a set creature
     (`""`) that offers more than one at some level, as Shapes of the Pack does at the 3rd; and,
     for Midi-QOL's own, only where `midi` (transform-Q1), into one set creature too. `usedAsIs`
     is unchanged, for an app that doesn't read transforms: `useOf` asks `usedHere` first
     (`scripts/sheet-rolls.mjs:560-564`), so a transformation in play is never marked `inFoundry`.
   - `transformBandOf(activity, profile)`: the most Challenge Rating, as `queryActor` works it out,
     by `dnd5e.utils.simplifyBonus` with the activity's deterministic roll data; `null` where `cr`
     is `""` (no limit). A formula it can't work out comes to 0, as dnd5e's does
     (`release-5.3.3/module/utils.mjs:434-444`); `undefined` only where `simplifyBonus` isn't
     there, which leaves the profile unoffered.
   - `fitsTransform(entry, pack, profile, band)`: an index entry as dnd5e's browser filters it
     (above), its movement by `system.attributes.movement` and, under dnd5e 6, `.speeds` too
     (`release-6.0.5/module/data/actor/npc.mjs:192-207`), and not a made creature
     (`isMadeCreature`, `scripts/pack-creatures.mjs:41`).
   - `describeTransform(activity, { choosable, atOnce })`:
     `{profiles: [{id, name, min, max, higher: [{level, name}]}], choosable?, atOnce?}`, labelled
     as dnd5e's window at each level, as `summonProfiles` labels a summoning's
     (`scripts/sheet-summon.mjs:183-313`).
   - It imports `availableProfiles` and `castAt` from `sheet-summon.mjs` (`:87`, `:130`), which
     are any activity's, and nothing above Sheets.

3. **`scripts/sheet-rolls.mjs`:** `tablingSheet` (`:218-241`) takes `transforms`, 0 none, 1
   without `choosable`, 2 with it, as it takes `summons` (`:183`); `usedHere` (`:594-599`) takes a
   transformation where it's read and `transformInPlay`, before `USES` (`:34`), which holds none;
   `describeUse` (`:1309-1332`) adds `transform` (with `choosable` at 2, and `atOnce` for
   Midi-QOL's). `seatSheet` (`scripts/character-sync.mjs:564-577`) passes 2 where the app reads
   them, and the companions' build at most 1, as it caps `summons`
   (`scripts/creature-sync.mjs:330-345`, `:334`); `characterSheet` (`scripts/sheet.mjs:57-59`)
   takes `transforms` and hands it to `tablingSheet`, as `slots` has it pass `featureSlots`.
   `unchosen` (`:797-801`), which a Cast row's activity goes through (`:775`), takes
   `transform.choosable` off too. Under Midi-QOL, one by Challenge Rating without `choosable`
   isn't in play: it stays "Used in Foundry" (above).
4. **New `scripts/command-transform.mjs`** (Commands; LAYERS beside `command-summon.mjs`,
   `test/import-layers.mjs:168`), as `command-summon.mjs` is for summonings:
   - `transformChoice(command, activity, scaled, { campaign, through, midi })`: the profile
     offered at the level it's cast at, else `"creature"`; with none given, the first offered
     there, where dnd5e would take the first at the spell's own level (above). For one by
     Challenge Rating the creature checked again as `chosenCreature` checks a summoning's
     (`scripts/command-summon.mjs:87-97`), else `"creature"`; none through a forward or a Cast,
     whose player chooses none. Under Midi-QOL one by Challenge Rating with no creature is refused
     `"creature"`, and one with no target the Gamemaster's canvas draws `"target"`, or `"scene"`
     where its targets are off it, as `midiRefusal` refuses a use Midi would stop or make at no
     one (`scripts/command-uses.mjs:935-982`, `:964`), whatever _Requires Targets_ says.
   - `answerCreature(use)`: a `dnd5e.preCreateUsageMessage` hook, on for this use alone and
     acting only on the message flagged with its command's id (`flags["sending-stone"].use`), as
     `ownCard` does (`scripts/command-uses.mjs:1202-1203`), since one actor's command queue runs
     beside another's (`scripts/commands.mjs:848-867`). It gives the activity it's handed, the very
     one `_finalizeUsage` runs on next (`mixin.mjs:258-261`, `:809`; 6.0.5 `:293-296`, `:797`), a
     `queryActor` that answers once: the creature chosen; else `null` under dnd5e, so that no
     browser opens on the Gamemaster's screen as it's cast and the card's Transform asks. Under
     Midi-QOL there's always a creature (above), which Midi's `transformActor` then reads from the
     flag.
   - `transformFlag(use)`: the module's flag for the card's line,
     `{item, activity, profile, label, creature?}`.
   - `drawTransformChoice(message, html)` on `dnd5e.renderChatMessage`: the line, once, before the
     card's buttons; to whom `canTransform`, on a card that names the player's creature, the
     Shift-click sentence; and on its Transform button a listener that, for a Shift-click alone,
     stops dnd5e's own (on the message's element, which hears the click after the button), turns
     the button off while it runs, and does what dnd5e's does with the browser asked: the card's
     activity on a clone of its item with what it spent and its scaling, as dnd5e makes one
     (5.3.3 `mixin.mjs:1009-1015`, 6.0.5 `:1012-1018`), `queryActor(profile)` on it, then
     `transformInto(source, activity.settings)` for each of `getSceneTargets()`, else the
     clicker's character (5.3.3 `transform.mjs:153-175`, 6.0.5 `:186-206`). Every other click is
     dnd5e's.
   - `listTransformCreatures(campaign, scaled, profile)`, for the listing below.
   - `registerTransformHooks()`, called from `init` in `scripts/module.mjs` beside
     `registerSummonHooks` (`:62`).
5. **`scripts/command-uses.mjs`:** `runUseCommand` passes `transforms: transformReader(campaign.id)`
   to `prepareUse` (`:161-163`); `prepareUse` takes a transformation in play where that's on,
   asked before `usedAsIs` (`:216-217`), and `command.transform`, `{profile, creature?}`, beside
   `summonChoice` (`:280-285`), with the use's targets as any use's; a `transform` on anything
   else is refused `"invalid"`, as a `summon` is (`:281`). `usage.transform.profile` is the one
   chosen (`:302`); `dnd5eUse` (`:726-746`) and `midiUseNow` (`:1128-1309`) carry
   `transformFlag` and turn on `answerCreature` around `activity.use`. Under Midi-QOL the targets
   reach Midi as now, in `targetsToUse` (`:1174`); a transformation needs one whatever Midi's
   _Requires Targets_ says, which `midiNeedsTargets` (`:1099`) reads, as Midi transforms only what
   it's given. `command.result`'s `use` stays `{type: "transform"}`.
6. **The listing:** `runSummonCreaturesCommand` (`scripts/command-summon.mjs:210-235`) takes a
   transformation's ids too, for a campaign whose app reads transforms, and hands it to
   `listTransformCreatures`; for one with no limit its answer's `cr` is `null`. As
   `command-summon.mjs` then imports `command-transform.mjs`, which needs the pool, `summonPoolOf`,
   `creatureOf` and `creaturesFor`'s loop (`:130-200`) move down to `scripts/pack-creatures.mjs`
   as `summonPoolOf` and `creaturesIn(packs, fits)`, which both read, and no loop is made
   (`creatureOf` stays unexported there: `scripts/sheet-details.mjs:73` exports one). A move,
   which changes no assertion (`test/fvtt/summons.mjs:1328` imports only
   `runSummonCreaturesCommand`).
7. **Checks** (`scripts/command-rolls.mjs`): a use's `transform` is checked beside its `summon`
   (`:328`, `:566`) by `isTransform` beside `isSummon` (`:1254-1259`), and named where `summon`
   is: `ROLL_FIELDS` (`scripts/command-checks.mjs:30-32`), `NOT_ALONE` (`:1154`) and
   `NOT_RECHARGE` (`:1186-1189`). Not in `COIN_OTHERS`, `LISTING_OTHERS` or the `OTHERS` lists
   (`:848`, `:1084`, `:1119`, `scripts/command-checks.mjs:86`), which name other kinds' own fields
   and leave a roll's to `ROLL_FIELDS`. `checkSummonCreaturesCommand` (`:1099-1108`) is unchanged.
8. **Words** (`lang/en.json:405-407` beside the summon lines): `TransformChoice`,
   `TransformCreatureChoice`, `TransformCreatureShift`; the setting's label and hint per
   transform-Q2 (`:231-233`).

### The app

1. **Types** (`src/types/sending-stone.ts:817-857`, `:902-975`):
   `SheetUse.transform?: SheetTransform`, `SheetTransform` and `SheetTransformProfile`;
   `SummonCreatures.cr` becomes `number | null`. `src/types/roll.ts:89-133`:
   `UseSource.transform?: TransformChoice`, `{profile: string; creature?: string}`; `LocalUse`
   (`:956-985`) carries it for the tray, as `use-sheet-roller.ts` fills it
   (`src/features/rolling/hooks/use-sheet-roller.ts:569-577`); `SeatWords` (`src/types/seats.ts`)
   its new words.
2. **Schemas:** `useSchema` (`src/schemas/sending-stone.ts:433-484`) reads `transform`, keeping a
   transformation that has it or `inFoundry`; the listing's `cr` nullable (`:2352`);
   `src/schemas/roll-request.ts` takes a use's `transform`. In `src/utils/requests/checks.ts`,
   `checkUse` (`:352-393`) checks it against the sheet's block: a profile offered at the level
   cast at, a creature only where `choosable`, one needed under `atOnce` by Challenge Rating, and
   a target or Self under `atOnce`; `checkSummonCreatures` (`:401-422`) takes a transformation's
   ids; `checkAsIs` (`:427-432`) refuses a `transform` as it refuses a `summon`.
3. **Constants:** `TRANSFORMS = 1` in `src/constants/sending-stone.ts` (after `IN_FOUNDRY`,
   `:436-441`), told in `FEATURES` (`src/constants/features.ts:90-116`) with its line in the
   comment.
4. **Utils:** new `src/features/sheet/utils/transforms.ts`, beside `summons.ts`: `transformOf`,
   `offeredTransforms(transform, level)`, `transformLabels`, `transformChoiceOf`, and whether a
   seat may use it (under `atOnce`, one by Challenge Rating at the Gamemaster's seat may not). In
   the picker's `utils.ts`: `asks` (`:268-332`) asks of a transformation with a choice;
   `creatureListing` (`:419-433`) serves both; `transformLine(role, atOnce)` beside `summonLine`
   (`:452-455`).
5. **Picker:** new `transform-choices.tsx` (Form through `ProfileChoice`, Creature through
   `SummonCreatureRow`, × left out and its first line changed where `atOnce`,
   `summon-creature-row.tsx:66`) and `use-transform-choices.ts`, as `use-summon-choices.ts`;
   `choices.tsx` wires them and the list as a summoning's (`SummonCreatureList`,
   `useSummonCreatures`); `SummonGo` takes its line as a prop, and is held until a creature is
   chosen under `atOnce` by Challenge Rating. Under `atOnce` the whom asks for someone (above):
   no "No target" in a list to tap, a list to tick's Cast held at none ticked, the rows and Cast
   of either held until a creature by Challenge Rating is chosen, and with no one listed Cast held
   under the picker's `untargeted` reason alone. All of it on the picker's rows, `Whom` and
   `untargeted` (`picker.md`), which land before this area.
6. **Words:** the row's Cast or Use, not "Used in Foundry" (`action-entry/utils.ts:174-199`;
   `finishingOf` gives `'transform'` for a transformation with a choice, none under `atOnce`); the
   tray's (`tray-words.ts:472-515`), by seat (`src/utils/seat-words.ts:12`, `:39`), naming the
   creature and whom; Help's sentence (`help/constants.ts:52-53`).
7. **`character-pane.tsx:162-177`:** `readCreatures` as now, for a transformation too.

## Protocol and older versions

PROTOCOL.md gains, each "Since module 0.59.0":

- The Transport table's answer `features` (`PROTOCOL.md:24`): `"transforms": 1`; the hello's
  `features.rolls.transforms` (`:1412`).
- What an item rolls: `type`'s `"transform"` to a listener that reads transforms (`:522`), and a
  `transform` row beside `inFoundry` and `choosable` (`:523`, `:672`).
- A new "#### Transformations" after "#### Uses finished in Foundry" (`:3763`): the block, the
  use's `transform`, its refusals (`"activity"` for a profile not offered at the level,
  `"creature"`, and under Midi-QOL `"creature"` for one with none, `"target"` and `"scene"`;
  `"invalid"` `"transform"` for a malformed one or one on anything else), the card's flag and
  line, Shift-click, and Midi-QOL's transforming at once. That section's own bullet
  (`:3773-3776`) says a transformation with a choice is no longer used as it is, to a listener
  that reads transforms.
- "#### Choosing the creature" (`:3715`): `"summonCreatures"` lists a transformation's too, `cr`
  `null` for no limit.
- One entry under "Additions within protocol 2" (`:1919`), after 0.58.0's.

`PROTOCOL_VERSION` stays: nothing a listener must adapt to.

- **An older app with module 0.59.0** never answers `transforms`: no `transform`, so transformations
  are as in 0.58.0, and a transformation's ids in a listing are refused `"activity"`.
- **This app with module 0.58.0** gets no `transform`: rows as now ("Used in Foundry", or 0.58.0's
  Use); it never sends `transform`. A new `e2e/skew.conf` line, 058, pins it.
- **Older modules, back to 0.22.0:** no `inFoundry` before 0.58.0 either; the same rows as today.

## Calls made in planning

- **Under Midi-QOL, asked (transform-Q1),** with a recommendation to change 0.58.0's call: its
  reason, a use at no one, holds only for a use made as it is. A use with a choice goes at the
  targets picked, which the module already gives Midi.
- **The Gamemaster finishes it from the card under dnd5e,** as the owner keeps placement there:
  the module transforms nothing. The card's tray names whom; the Gamemaster selects them.
- **Under Midi-QOL a use the module can't give its creature stays in Foundry** (the Gamemaster's
  seat, a companion's, a Cast row's, by Challenge Rating): Midi would stop to open the browser on
  the Gamemaster's client as it's made, which the module refuses of any Midi use
  (`midiRefusal`, `scripts/command-uses.mjs:935-982`), and its queue would wait on the browser.
- **Shapes of the Pack moves from 0.58.0's refusal to Cast with Form,** as the item says "one of
  several creatures": `transformInPlay` takes a transformation into set creatures that offers
  more than one at some level, so the Wolf alone at the 2nd and the choice at the 3rd are one
  row. A feature into one set creature stays as it is.
- **Shift-click picks another, as Summon's** (summons-Q1 B), so the two cards answer alike. The
  card carries dnd5e's own flag, so a plain click is dnd5e's own; the module answers only a
  Shift-click, doing dnd5e's steps with its browser. Wrapping `queryActor` instead was weighed: it
  would rewrite dnd5e for every click.
- **The listing is `summonCreatures`, widened,** not a new kind: the same input and answer, so the
  app's fetch, request checks, views and lifecycle (about a dozen files) stay one. An older module
  is never asked one: only 0.59.0 sends a `transform`.
- **A transformation that only ever offers one set creature stays 0.58.0's Use,** as the owner
  answered uses-Q1: item 132 is the ones with a choice. Midi-QOL's own is the exception on
  transform-Q1 A, used at its targets as any of Midi's.
- **dnd5e 6's forms and Wild Shape's preset stay out:** a form isn't a creature, and Wild Shape has
  its own tab.
- **No creature list at the Gamemaster's seat, a companion's or a Cast row's,** as summonings:
  the goal was the player's choice.
- **A Challenge Rating of `""` lists every NPC that fits otherwise,** as dnd5e's browser does
  (`transform.mjs:129`), up to 200 with "more". One written as a formula dnd5e can't work out
  comes to 0, as in dnd5e's browser.
- **The creature is checked again as it's cast,** as a summoning's: a sheet out of date or a
  compendium unticked meanwhile is refused `"creature"`.
- **The one-shot `queryActor` is keyed on the command's id,** as `ownCard` is, not on the item
  and activity: two characters' uses run at once in their own queues.
- **No result change:** the tray's words come from what the app sent, as a summoning's "2 × Wolf".

## Questions for the owner

### transform-Q1: Midi-QOL

**Question:** Under Midi-QOL, module 0.58.0 leaves every transformation to Foundry, as Midi
transforms the targets as it's used and a use made as it is has none. A use with a choice goes at
the targets the player picks. Should transformations under Midi-QOL be used from the app?

**Options:**

- **From the app (Recommended).** Polymorph and the rest are cast from the app at the targets
  picked, the creature chosen there, and Midi transforms them as it's cast, as when a player uses
  it in Foundry. One by Challenge Rating needs its creature, so a companion's, a Cast row's and
  the Gamemaster's seat's stay in Foundry.
- **Leave in Foundry.** As 0.58.0: under Midi-QOL every transformation stays "Used in Foundry".
  Less work and no change at a Midi table; item 132 helps only tables without Midi.

**Recommendation:** From the app. 0.58.0's reason, a use at no one, doesn't hold for a use with
targets; the module already hands Midi the targets picked (`targetsToUse`), and Midi asks the
creature through the same `queryActor` (read in its source), which the module answers with the
player's, so no browser opens on the Gamemaster's screen; where none can be chosen it's refused
beforehand, as the module refuses any Midi-QOL use that would stop to ask them. It's what Midi
does in Foundry, so nothing at the table works otherwise.

**Answer:** pending

### transform-Q2: Compendiums

**Question:** The creatures a player picks for a transformation by Challenge Rating come from the
campaign's compendiums. Which list should they come from?

**Options:**

- **Summoned creatures' list (Recommended).** "Summoned creatures come from" (Monsters (SRD) and
  Actors ticked) serves both, renamed "Summoned and transformed creatures come from", its hint
  naming Polymorph. No new setting; one list to keep.
- **Its own list.** A new "Transformed creatures come from", Monsters (SRD) and Actors ticked,
  beside the other two. Kept apart from summonings; one more list to tick and a campaign field.
- **Wild Shape's Beasts list.** "Beasts come from" (Actors ticked) serves Wild Shape and
  transformations. Polymorph's beasts are there, but a transformation into any other kind isn't,
  nor the 2014 Monsters (SRD) by default.

**Recommendation:** The summoned creatures' list. Each profile already narrows by Challenge Rating,
type and size as dnd5e's browser does, and a compendium ticked for Conjure Animals is wanted for
Polymorph too. It leaves Wild Shape's list as the owner kept it.

**Answer:** pending

## Tests

### The module harness

- **New `test/fvtt/transforms.mjs`**, four runs after `in-foundry` (`test/harness-all.sh:148`),
  as its: `X=1 SLIM_CHECK=1`, `MIDI=1 SLIM_CHECK=1`, `X=1 DND5E6=1 SLIM_CHECK=1`,
  `MIDI=1 DND5E6=1`. 56 harnesses, 139 runs (57 and 143 with `slots`' own). Cases:
  - T1: the hello's `transforms`; no `transform` to an app without it; sheets sent again as a
    heartbeat turns it on.
  - T2: the sheet: Polymorph by Challenge Rating, `choosable` on the character's own and not on a
    companion's or a Cast row's; Shapes of the Pack's profiles and labels at each level, the Wolf
    alone at the 2nd, two at the 3rd, no longer `inFoundry`; Shape of the Wolf still `inFoundry`;
    Wild Shape's and dnd5e 6's form none; under Midi-QOL `atOnce` (transform-Q1 A), Shape of the
    Wolf too, a companion's and a Cast row's by Challenge Rating none, or none at all (B).
  - T3: the listing: band, types, sizes, movement excluded under each release, made creatures out,
    `cr` `""` as no limit and `null`, a formula dnd5e can't work out as 0; a companion's, a
    forward's, a bad level, an older app's refused.
  - T4: a use with the creature: the card's two flags, the line, no browser noted, a slot spent,
    nothing transformed under dnd5e; with none, no browser at the cast and no `uuid` flag.
    Shapes of the Pack at the 3rd with the Riding Horse, and with none given the first offered
    there.
  - T5: the card's Transform clicked with a token controlled: the Wolf, no browser; with none
    controlled, the clicker's character; Shift-click: the browser, its answer used, the button
    off while it runs; a card the module didn't post left to dnd5e.
  - T6: refusals: a profile not offered at the level, a creature out of band or unticked, a
    `transform` on another kind, `"invalid"`; under Midi-QOL a creature missing `"creature"`, no
    target `"target"`, one off the Gamemaster's canvas `"scene"`, nothing spent or posted.
  - T7: under Midi-QOL: transformed at once at the picked target, reverted first where already,
    no browser noted.
  - T8: the Midi Replace switch off: dnd5e's own path.
  - T9: two characters' uses at once, each card flagged with its own creature.
- **Stand-ins:** `test/fvtt/transform5e.mjs` gains dnd5e's card's Transform action
  (`:153-175`), through `getSceneTargets` on `canvas.tokens.controlled`; a `queryActor` a harness
  can answer, as `activity5e.mjs`'s `screen.browserPick`, where `:493-496` answers none; Midi's
  `_finalizeUsage` and `transformActor` on `MidiTransformActivity` (`:505`), its second
  `queryActor` with them; a click on Transform with `shiftKey`, as `activity5e.mjs`'s
  `clickSummon` (`:1823-1842`); its header (`:366-371`), which says neither is ported; and a
  Polymorph fixture and a Shapes of the Pack one beside `oneFormItem` and `twoFormsItem`
  (`:1722-1748`). test/README.md's rows for it and `midi-fake.mjs` (`:79`, `:82`) say so. The app's
  e2e imports this file (`e2e/uses-e2e.mjs:227`, `e2e/summons-e2e.mjs:107`).
- `in-foundry.mjs` (F5, F8b) is unchanged: its app answers no `transforms`. `npm test`'s guard
  checks the two new scripts in LAYERS and the move to `pack-creatures.mjs`.
- Under transform-Q2 A, `test/fvtt/wildshape.mjs`'s U28 (`:4440-4476`), which pins the setting's
  label as "Summoned creatures come from", reads the new one (its hint is read from
  `lang/en.json`); under B or C, the case of the setting it then is alike. U28 is in all three
  `wildshape` runs, which `card` changes first (11g).

### Jest, colocated

- `src/features/sheet/utils/transforms.test.ts`: profiles by level, labels, the choice, the seat.
- `use-picker.test.tsx`: Form, Creature, the list, × gone and Go held under `atOnce` at a player's
  seat, the lines by seat; the Gamemaster's and a companion's without the list; under `atOnce` by
  Challenge Rating the Gamemaster's "Used in Foundry"; under `atOnce`, no "No target", Cast held
  at none ticked, and out of an encounter Cast held under the picker's reason alone.
- `src/schemas/sending-stone.test.ts`, `roll-request.test.ts`, `src/utils/requests/checks.test.ts`:
  the block, `cr` `null`, the use's `transform`, `checkAsIs` refusing one.
- The features answer: `src/app/api/events/route.test.ts` (`:109`) and the routes' golden snapshot
  (`src/__tests__/golden/__snapshots__/routes.golden.test.ts.snap`), changed on purpose.
- The row's and tray's words in their tests. No new integration test: the summonings' covers the
  shared fetch.

### The e2e

- **`e2e/summons-e2e.mjs`, parts 10 to 12:** Polymorph from the player, Choose…, Wolf, at Gorrak,
  the card's line, Transform by the Gamemaster with his token, Shift-click's browser; Shapes of the
  Pack's Form at the 3rd; under `MIDI=1`, transformed at once. The picker at 390 and 1280, and
  Form and Creature walked by keyboard. Its three runs' wants rise (`e2e/regress.sh:364-366`), and
  the `SKEW=053` and `SKEW=057` runs' (`:367-368`), which see "Used in Foundry". The module's
  version it stands in for (`:65`) reads 0.59.0 for the new parts.
- **A new run, `SKEW=058`** with `MODULE=module-0.58.0`: Polymorph "Used in Foundry", Shape of the
  Wolf 0.58.0's Use, and no `transform` sent. Its `e2e/skew.conf` line pins the `v0.58.0` tag's
  commit, looked up with `git ls-remote --tags` as it's written (only `v0.57.0` is fetched here).
  63 suites, 150 runs; the summons lane's time (`e2e/lanes/lanes.conf:74`) rises.
- **`e2e/uses-e2e.mjs`, under transform-Q1 A:** its `MIDI=1` checks that Shape of the Wolf is
  Foundry's, with no Use (`:2196-2202`, its list row; `:2219-2227`, the table's), turn: under
  Midi-QOL it has a Use, its row saying nothing of the Gamemaster. The same checks, so
  `uses 185 MIDI=1`'s want (`e2e/regress.sh:66`) moves only by what the build adds there, after
  the picker's and `slots`' changes to it; the plain and `SKEW=042` runs don't move for this area.
  Under transform-Q1 B nothing here changes.

## Documents

- **Module:** PROTOCOL.md (above); README.md's Layout rows for the two new scripts, and those of
  `sheet-summon.mjs`, `command-uses.mjs`, `command-summon.mjs` and `pack-creatures.mjs` widened or
  moved from (`README.md:1422`, `:1453`, `:1458`, `:1473`); test/README.md's counts (`:4`) and
  stand-in rows (`:79`, `:82`). CLAUDE.md §2: the Sheets layer's "the creatures its summonings
  offer" gains "and its transformations", and the Commands layer's player's choice of creature
  gains a transformation's, named on its card, with its Shift-click. Under transform-Q2 A, the
  setting's new name wherever the old one is written: the module's README, `test/fvtt/summons.mjs`'s
  comments (`:16`, `:1244`), and the ROADMAP's Known limits.
- **App:** CHANGELOG.md's `## v0.59.0-rc`, Features: "Choose a transformation's creature"; the
  ROADMAP's item 132 moved to it, the batch 15 entry, and the Known limits (`:1165-1169`)
  rewritten: forms and Wild Shape's still in Foundry; under Midi-QOL one by Challenge Rating at
  the Gamemaster's seat, a companion's or a Cast row's; the setting; and the line on a spell into
  one creature turned down at another level dropped, to an app with module 0.59.0. Item 135, in no
  batch, gains a transformation's creature at the Gamemaster's seat, the same gap. README.md's
  v0.59.0 row (`README.md:49`, shared with `slots` and `card`): "a transformation's creature or
  form chosen from the app", and with an older module, "a transformation with a choice used in
  Foundry". Help; e2e/README.md and `e2e/skew.conf`.

## To check at the table

- **A. Polymorph's activities.** The SRD's and the Player's Handbook module's data aren't on disk:
  which activities it has (a save, then a transformation?), which spends the slot, and its
  profile's `cr`, types, sizes and movement. In Foundry's console (a compendium's index entry
  holds no activities, so the document itself), with Polymorph's uuid for UUID, run:

  ```
  const acts = (await fromUuid("UUID")).system.activities.contents
  ```

  Then run:

  ```
  acts.map(a => [a.type, a.transform?.mode, a.profiles])
  ```

- **B.** Transform with the target's token selected becomes the chosen creature without the
  browser; Shift-click opens it.
- **C. Under Midi-QOL:** does Polymorph's save come first, or is the transformation made at once
  whatever the save? The same as in Foundry, but worth knowing. And where a save activity leads
  and Midi uses the transformation as its other activity, the app's use of the save reaches no
  `answerCreature`: the browser opens on the Gamemaster's client as in 0.58.0.
- **D.** The Wolf and the Gamemaster's Restore Transformation, after, at both seats.

## Risks

- **Midi-QOL skips a save** where the transformation is an activity of its own used directly, as
  in Foundry. A table check, and a line in Known limits if so.
- **A Challenge Rating formula from the target** (Polymorph's rule is the target's level or
  Challenge Rating) can't be worked out by dnd5e either: it comes to 0, as in dnd5e's browser, and
  a blank one lists every NPC.
- **The Shift-click handler copies dnd5e's twenty lines**; a dnd5e change breaks it. The harness
  runs it under both releases.
- **The one-shot `queryActor`** must catch only its use's message: one actor's queue runs beside
  another's, so the hook acts only on the message flagged with its command's id, as `ownCard`
  does, and is taken off as the use ends.
- `transform5e.mjs` and `midi-fake.mjs` change under the app's e2e.

## Overlaps with the other areas

- **`picker` (items 119, 123):** `ChipRow`, `Chip` and `ProfileChoice` become radio groups with a
  `chips` API. It lands before this area (the batch's README): this area builds the Form row on
  it, and the Creature row on `SummonCreatureRow` as it's grouped there. `whomOf` and `Whom` gain
  `untargeted`, which this area's hold under `atOnce` reads; `character-pane.tsx`, which the
  picker passes `targetless` through; `use-picker.test.tsx`; Help; the Known limits.
- **`slots` (item 131):** `utils.ts`'s `asks`, `choicesOf` and `defaultSlot`, and the Cast at row;
  in the module, a feature beside this one (`rollFeatures`, `noteListenerFeatures`), the sheet's
  readers through `tablingSheet`, `characterSheet` and `describeUse`, `prepareUse`, and the
  features answer's Jest tests. It lands before this area: this area builds on it, `transforms`
  after `featureSlots` wherever both are listed, and writes the counts, 57 and 143.
- **`focus` (items 109, 110):** none in code: it changes the toasts and the favorites, not
  `character-pane.tsx` or the tray's words.
- **`card` (item 133):** module 0.59.0 too: PROTOCOL's additions, README's Layout,
  `transform5e.mjs` and `activity5e.mjs`, `harness-all.sh` and test/README.md's counts, the hooks
  `module.mjs` registers from `init`, and the chat card hooks (`dnd5e.renderChatMessage`). It lands
  first; its 11g runs on this area's stand-ins, so this area's landing runs `wildshape`'s three
  harness runs and its e2e again, and changes U28 in the same file under transform-Q2 A.
- **All:** CHANGELOG.md's v0.59.0-rc, the ROADMAP, `e2e/regress.sh`'s wants and e2e/README.md's
  counts.

## Size

**L.** Two new module scripts, a code move, a new feature, the protocol, and Midi's at-once path;
the app's new block, picker rows, a hook, utils and words through about twenty files; a new
harness of four runs, stand-ins for dnd5e's card and Midi, three e2e parts and a skew run.
