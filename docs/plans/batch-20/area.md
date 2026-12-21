# Batch 20, `area`: items 175 and 176

Planned on 2026-12-15 (Eastern), that evening, from the app at c0b774e (`b20-plan`) and the module
at 60b3af0, read against dnd5e 5.3.3 and 6.0.5 in the module's pinned checkouts (`.cache/dnd5e/`,
untouched). Read only: nothing was built or run, no `.env` was opened, and no session or user row
was read. Midi-QOL's source isn't in the tree: everything said here of Midi comes from the module's
own handling of it (`scripts/command-uses.mjs`) and its stand-in, `test/fvtt/midi-fake.mjs`, whose
header says what it models and what it only supposes. Foundry v14's core isn't in the tree either:
what is said of its Regions comes from dnd5e's code and the module's stand-in
(`test/fvtt/effects-core.mjs:367-372`). Both repositories change; the batch ships as module 0.62.0
([README.md](README.md), "What ships"). Code is cited as path:line in the repository its root
names: `scripts/`, `test/`, `lang/`, `styles/` and `PROTOCOL.md` are the module's; `src/`, `e2e/`
and `ROADMAP.md` the app's; dnd5e's say so. Where this plan and [README.md](README.md) differ,
README.md wins, and the difference is in the result's problems. Changed on 2026-12-17 to match the
build: the module lane wrote into this plan as it built, with its paired app commit (f18546d):
`area-check.mjs` as built, where its line and buttons go on the card, each preview placed in turn,
Auto Target read as Place area is pressed, Place again keeping the old area until the new one is
placed, each of an area's documents checked on its own, and v14's Regions as its API documentation
names them; the harness's rows A1 to A13 as built; and their proofs. The other lines that begin
"Changed on 2026-12-17" are the documents pass's.
Changed on 2026-12-21 to match the release: batch 20 was tagged module v0.61.0 on 2026-12-19, with
batches 17 and 19 released under it, as until v1.0 there are no empty module releases (the owner's
word, 2026-12-21). This plan's text is kept: its 0.62.0 reads as 0.61.0.

## The items

- **Item 175, an area cast from the app placed and checked by the Gamemaster**
  (`ROADMAP.md:1304-1317`): an area spell such as Fireball is used from the app "with no template
  placed, at the targets the player ticked", and "Nowhere does the card say whether the player's
  targets are inside the area." Your words: "For spells that have an Area of Effect, is there a way
  we can have a button to place the template for the DM if a player cast it from the app? This
  gives the DM the ability to place and confirm the targets that the player selected is within the
  aoe.", and on Auto Target: "Yes and yes. We want to handle if Midi-QOL is not installed or if midi
  is installed and auto-target is off." Your table runs Midi-QOL with Auto Target on. Asked for on
  2026-12-15 (2026-12-14, about 7:10 PM, by the session's clock), in batch 20.
- **Item 176, under dnd5e 6 without Midi-QOL a use's card names the Gamemaster's targets**
  (`ROADMAP.md:1321-1333`): the picks go only into `flags.dnd5e.targets`, which dnd5e 5 reads,
  while dnd5e 6 reads `system.targets`, "which its `activity.use` fills with the Gamemaster's own
  targets of the moment". Found looking into item 175, "whose check would read the card's
  targets". Its text holds two stale claims, corrected in ROADMAP.md with this plan (README.md,
  "The stale claims"):
  plain rolls and a creature's own uses write only an empty `system.targets`
  (`scripts/command-plain.mjs:83`, `scripts/command-alone.mjs:176-180`), and the app's chat reads
  the picks from the flags already (`scripts/chat-data.mjs:789-792`).

**Your answers this plan rests on** (the page "Batch 20 choices", README.md's table, Eastern):

- **Q9 (`q9-175-when`), round 1, about 9:11 AM:** "When a player casts an area spell such as
  Fireball from the app, should its damage wait until you have checked the area in Foundry, or land
  on the player's picks at once, with your check after?" Your answer: **"Check after, fix by hand
  (Recommended)"**. The damage lands on the picks as today; the check comes after.
- **Q10 (`q10-175-buttons`), round 1, about 9:11 AM:** "On a spell's card in Foundry, where should
  the new Place area button go, given the Place Measured Template button there today?" Your answer:
  **"Replace dnd5e's, beside Midi's (Recommended)"**.
- **Q14 (`q14-175-inside`), round 3, about 4:23 PM:** "When you place an area, which creatures
  should count as inside it?" Your answer: **"Any part of its space (Recommended)"**.
- **Q15 (`q15-175-player`), round 4, about 4:45 PM:** "What should the player see of your area
  check?" Your answer: **"A line in the picker (Recommended)"**.
- **Q11 (`q11-176-joins`), round 4, about 4:45 PM:** "Should item 176, a fix to whose targets a card
  names under dnd5e 6, join this batch? It came up while looking into item 175, and only you change
  what a batch holds." Your answer: **"Yes, in item 175's lane (Recommended)"**.
- **The standing rule, from Q13:** "we don't want to keep track of every variant; we want to be as
  agnostic as possible so that people can use homebrew or third-party spells and not run into
  issues." Here: Place area follows any template type dnd5e can draw, on any use from the app, a
  spell's, a feature's or an attack's, with no list of area spells; the area's shape is whatever
  dnd5e makes of the activity, and "inside" is read from the shape Foundry holds, never from a
  table of shapes the module keeps.

## What happens now

### In dnd5e (5.3.3; 6.0.5 where it differs)

- **Place Measured Template** is a usage card's button wherever the activity has a template type
  (`module/documents/activity/mixin.mjs:734-740`; 6.0.5 `:725-729`, in `system.buttons`), worded
  "Place Measured Template" (`lang/en.json:4459`; 6.0.5 `:5305`). It's hidden where the user can't
  create a Region (or, before v14, a template) or no scene is viewed (`shouldHideChatButton`,
  `:767-777`; 6.0.5 `:752-757`).
- **Pressed,** it places the activity's template unscaled (`#onChatAction`, `:1009-1031`, calling
  `#placeTemplate` at `:1024`; 6.0.5 `:1012-1032`): under 5.3.3 `AbilityTemplate.fromActivity`
  (`module/canvas/ability-template.mjs:52-133`) builds it, only for a type
  `CONFIG.DND5E.areaTargetTypes` gives a template (`:54-55`), with `flags.dnd5e` naming the item and
  its origin token (`:58-78`), and `drawPreview` resolves with the documents made
  (`:263-268`); under 6.0.5 `TemplatePlacement.fromActivity`
  (`module/canvas/template-placement.mjs:87-189`) makes a Region with `flags.dnd5e.activity`,
  `item` and `origin` (`:151-163`), from which dnd5e then makes the activity's behaviours on the
  active Gamemaster's client (`mixin.mjs:1136-1158`).
- **dnd5e 6's targets.** A use's card takes `system.targets` from the Gamemaster's targets unless
  the message names them (`mixin.mjs:239-245`), as an attack's roll does (`attack.mjs:84`, `:163`)
  and a damage roll (`mixin.mjs:879-887`), each merged with what the caller passes, so a passed
  `system.targets` stands. The field holds `{ac, actor, img, name, token}`
  (`module/data/chat-message/fields/targets-field.mjs:12-21`); `resolve` takes a descriptor with no
  token to the actor's active token on the viewed scene, or the actor alone (`:57-73`).

### In the module (60b3af0)

- **An area use from the app** is made with no template (`create.measuredTemplate: false`,
  `scripts/command-uses.mjs:335`), at the picks (`targetOf`, `:631-637`; `selfTarget`, `:649-661`,
  whose token may be `null`). `prepareUse` knows it as `area` (`:266`), by the template type alone.
- **Its card without Midi-QOL** keeps dnd5e's Place Measured Template, which places the template
  and nothing more: the card names the picks in `flags.dnd5e.targets` (`dnd5eUse`, `:794`;
  `dnd5eAttack`, `:727` and the attack roll's `:747`; `dnd5eDamage`, `:1633`), in dnd5e 5's shape
  (`targetDescriptor`, `:692-695`). Under dnd5e 6 its `system.targets` is the Gamemaster's targets
  (item 176), but for a spell Midi targets by its user's surroundings (`ownCard`, `:1267-1275`).
- **Under Midi-QOL with Auto Target on,** an area Midi neither places nor targets itself has no
  Place Template (`templateRetargets`, `:1258-1262`, through `withoutPlaceTemplate`, `:1104-1110`),
  as item 116 took it off; with Auto Target off Midi's own button stays (README.md, item 175).
- **What a use keeps on its card:** `storeUse` (`:899-901`) writes `flags["sending-stone"].usage`:
  `{path, type, attackMode, ammunition, critical, targets, preview, actor}`, and on Midi's path the
  targets' `tokenIds`, their `sceneId` and `area` (`:1335-1339`). Nothing reads it but the damage
  (`runDamageCommand`, `:1552-1594`), which writes the card's `damage` flag once rolled (`:1587`),
  after Midi has gone past where it takes an area's targets (`midiDamage`, `:1683-1700`).
- **Not exported:** `cardActivity` (`:878-888`), `midiQueued` (`:966-970`), `currentTargets` and
  `setTargets` (`:1520-1531`), `midiAutoTargetOf` (`:1119-1122`). Nothing reads the stored use but
  `runDamageCommand`.
- **The card-drawing pattern** is `drawTransformChoice` (`scripts/command-transform.mjs:183-235`): a
  `dnd5e.renderChatMessage` hook, a `WeakSet` against a second listener, the line before the card's
  button row or at the end of `.chat-card`, its strings in `lang/en.json`'s `SENDINGSTONE.Roll`
  (`:399-411`), registered from `module.mjs`'s `init` (`registerTransformHooks`, `:299-301`;
  `scripts/module.mjs:63-64`).
- **A flag written on a card** reaches the app as one `chat.updated` (`scripts/chat.mjs:194-206`),
  whose message carries the module's `alone` flag alone (`serializeMessage`,
  `scripts/chat-data.mjs:117-153`, `:140`): the app's copy doesn't change.

### In the app (c0b774e)

- **The picker's tick list** (`TickStep`,
  `src/features/sheet/components/use-picker/choices.tsx:403`, drawing `TickList`,
  `tick-list.tsx:18-54`) leads with "Tick who is caught in the area." for an
  area (`leadFor`, `use-picker/utils.ts:720-726`); `whom` is `tick` with `area` for an area use
  (`utils.ts:1112`) or an area attack (`:1007-1018`). Nothing says the Gamemaster can check it.
- **The hello's flags** end `moreTargets` (`src/utils/hello-features.ts:25-42`), the schema's at
  `src/schemas/sending-stone.ts:1814`, the type's at `src/types/sending-stone.ts:1734`; the picker
  reads a flag only through `ROLL_FEATURES` (`src/constants/sending-stone.ts:207-221`), which
  `availableRollFeatures` filters by (`src/utils/requests/availability.ts:29-39`), then
  `useTableRolls` (`src/features/rolling/hooks/use-table-rolls.ts:842-855`, `areas` and
  `moreTargets`), then the pane (`character-pane.tsx:460-463`) and `UsePicker`
  (`use-picker.tsx:50-81`, `:138-141`) into `Choices`.
- **Help** shows a part by a flag the view says from the campaign's module
  (`src/features/help/utils.ts:37-56`; `types.ts:11-35`; `help-panel.tsx:27-35`), the view's from
  `helpModule` (`src/db/table.ts:520-534`, `:457`).

## The plan

### At the table

Ember casts Fireball from the app at the Goblin, the Orc and, by mistake, the Wolf. Above the tick
list her picker says "Your Gamemaster can check in Foundry who the area catches."; at your seat of
her sheet, "You can check in Foundry who the area catches." In Foundry the card names her three
picks and, for you alone, has Place area where dnd5e's Place Measured Template was. Her damage
lands on the three as it does today (Q9). You press Place area, set the sphere where she meant it,
and the card says "Area placed at 8:12 PM. In it: Goblin, Orc. Outside it: Wolf." with Select those
inside and Place again beneath. You put the Wolf's damage right by hand. At your table, with Midi's
Auto Target on, Place area shows once her damage is in; with it off, beside Midi's own button.
Under dnd5e 6 without Midi-QOL, her card names her picks, not whoever you had targeted (176).

### The module (0.62.0)

#### `scripts/area-check.mjs`, new (layer 6, Commands)

Its row in `LAYERS` (`test/import-layers.mjs:187`, the Commands list) goes right after
`'command-uses.mjs'`, commented "Place area on an area use's card, and who it catches"; its row in
the module's README.md Layout is the documents pass's (README.md). It imports `constants.mjs`
(`MODULE_ID`, layer 1), `dnd5e-generation.mjs` (layer 1), `bridge-role.mjs` (`isBridge`, layer 1)
and `command-uses.mjs` (layer 6); nothing imports it but `module.mjs` (layer 7). No import goes
back up, and none makes a loop: `command-uses.mjs` imports nothing of it. Nothing runs as it loads
(module CLAUDE.md §5); its state is one `WeakSet` of buttons listened to, as
`command-transform.mjs:183` has (§4). It opens with a header comment: what it holds, and that it's
a script of its own because it draws on any use's card after the use, apart from making it.

- **`drawAreaCheck(message, html)`**, the `dnd5e.renderChatMessage` hook, on a Gamemaster's client
  only (`game.user?.isGM`). It draws where all of these hold, each read from the card:
  - the card is a use from the app (`flags["sending-stone"].use`) with a stored use
    (`storedUseOf`, below);
  - the use isn't one posted as it is: no `stored.asIs`, the mark `cast`'s `storeUse` writes on the
    stored use (`flags["sending-stone"].usage.asIs`, item 174);
  - its activity as the card has it (`cardActivity`) has a template type dnd5e gives a shape
    (`CONFIG.DND5E.areaTargetTypes[type]?.template`, as both releases' `fromActivity` test it): any
    area dnd5e or a module registering a type can draw, Midi's emanation without a template not
    among them, by dnd5e's own data and no list of ours;
  - dnd5e wouldn't hide its own button: `activity.shouldHideChatButton(PLACE, card)`, with
    `PLACE = { action: "placeTemplate", dataset: { action: "placeTemplate" } }`, which both
    releases read (`mixin.mjs:767-777`; 6.0.5 `:752-757`);
  - on Midi's path (`stored.path === "midi"`), not an area Midi places itself around its user:
    `midiAreaAroundUser(activity) !== "template"`, whatever Auto Target. A Self `radius` or
    `squareRadius`, such as Spirit Guardians, is placed by Midi as the use is made, and the module
    puts the player's picks back after it targets from it (`command-uses.mjs:1083-1096`,
    `:1280-1290`); a Place area beside it would have the Gamemaster place a second area over Midi's
    own. Checking Midi's own placed area instead, as the area-template study's "Check area" did, is
    left: its uuid is read here only from the stand-in (`workflow.templateUuids`,
    `midi-fake.mjs:559`, `:605`), and Q10's options never named it (Risks);
  - on Midi's path with Auto Target on (`midiAutoTargetOf(activity, settings) !== "none"`), only
    once the damage is in (the card's `damage` flag) or there's no damage to wait for
    (`stored.preview === null`); and, on the bridge alone (`isBridge()`), also once the use's
    workflow has ended there (`MidiQOL.Workflow.getWorkflow(card.uuid)` gone or past
    `WorkflowState_Completed`, `WorkflowState_RollFinished` or `WorkflowState_Cleanup`, as
    `workflowSettled` reads them, `command-uses.mjs:1477-1494`). Another Gamemaster's client never
    had the workflow, so "gone" there would open the gate at once; it reads the two card facts
    alone. The damage flag's write re-renders the card, so the button appears then.
  - on Midi's path, where the card keeps Midi's own Place Measured Template beside Place area (so
    never where no Place area is drawn, as for Midi's area around its user), a line beneath the
    buttons tells them apart (Q10's chosen option: "a help line on the card says which does
    what"): "Place area checks who the area catches; Place Measured Template only draws it.", in
    the class of the card's line, drawn once. Whether it keeps one is read from the card itself:
    `data-action="placeTemplate"` in its content (dnd5e 5) or that action in its `system.buttons`
    (dnd5e 6). Midi leaves the button where Auto Target was off as the use was made and takes it
    off where it was on (`templateRetargets`), so the line follows the card, not Auto Target as it
    is when the card is drawn.
- **What it draws:** a "Place area" button (`fa-solid fa-bullseye`, as dnd5e's), with its own class
  and no `data-action`, so dnd5e's card handler ignores it; its click stopped from going on
  (`event.stopPropagation()`), as `drawTransformChoice` does. It goes in the card's
  `.card-buttons` row, else at the end of `.chat-card`. Where the card holds a check
  (`flags["sending-stone"].areaCheck`), the line and then its two buttons go right after that row,
  else at the end of `.chat-card`, drawn once (a class of their own, as
  `.sending-stone-transform-choice`), the button among them and reading "Place again" in place of
  "Place area"; the line telling the buttons apart comes last. Nothing is drawn on a player's
  client.
- **`placeArea(card)`**, Place area's and Place again's click:
  1. Without Midi-QOL (`stored.path === "dnd5e"`), dnd5e's own template from the card's activity,
     scaled as cast (`cardActivity`): under dnd5e 5 `dnd5e.canvas.AbilityTemplate.fromActivity`,
     given the activity and `{ flags: { "sending-stone": { area: card.id } } }`, then each
     preview's `drawPreview()` in turn, one for each of the activity's templates
     (`target.template.count`), as dnd5e's own `#placeTemplate` draws them (5.3.3
     `mixin.mjs:1111-1126`); under dnd5e 6 `dnd5e.canvas.TemplatePlacement.fromActivity`, given the
     activity and `{ createData: { flags: { "sending-stone": { area: card.id } } } }`, which places
     each shape in turn. dnd5e's links stay, so its behaviours come as with its own button (6.0.5
     `mixin.mjs:1136-1158`).
  2. Under Midi-QOL, the same with no activity link, so that Midi takes no targets from it: a hook
     registered for this placing alone strips `item`, `origin` and `activity` from the data dnd5e
     hands it before the area is made (`dnd5e.preCreateActivityTemplate`, 5.3.3
     `ability-template.mjs:110`, the preview's `activity` and `item` unset after `fromActivity`;
     `dnd5e.createMeasuredTemplate`, 6.0.5 `template-placement.mjs:175`), and is taken off after.
     With no `flags.dnd5e.activity`, dnd5e 6 makes no behaviours for it either.
  3. Under Midi's Auto Target on, on Midi's path, steps 2 and 4 run through `midiQueued`, the
     Gamemaster's targets read before (`currentTargets`) and put back after (`setTargets`), as
     `midiDamage` does (`command-uses.mjs:1683-1700`): on the bridge no use from the app sets
     targets meanwhile, and whatever Midi targeted from the new area is undone. Auto Target is
     read as Place area is pressed, not as the card was made: Midi targets from an area as it's
     made by its setting then.
  4. Once made (dnd5e returns the documents), the check (`checkArea`, below) is written on the
     card: `card.setFlag("sending-stone", "areaCheck", check)`. On Place again, the card's earlier
     areas are deleted then, after the new ones are made; a placing cancelled before any area is
     made changes nothing, the earlier area and line kept. Under dnd5e 5, one cancelled at a later
     template keeps those placed before it, as dnd5e's loop does, and they are checked.
- **`checkArea(card, areas)`** gives
  `{at, areas, sceneId, inside, outside, elsewhere, insideTokens}`: `at` the time in milliseconds,
  drawn in each Gamemaster's own clock and locale
  (`toLocaleTimeString(game.i18n.lang, { hour: "numeric", minute: "2-digit" })`); `areas` the
  documents' uuids; `inside`, `outside` and `elsewhere` names; `insideTokens` the uuids of those
  inside. With picks (`stored.pickTokens`, below), each pick is placed by its token: in the area's
  scene and inside, "In it"; in the area's scene and not, "Outside it"; on another scene, gone or
  with no token, "Elsewhere"; its name is the pick's own (`stored.targets[i].name`). With no picks,
  or on a card from before 0.62.0 that has none stored, "In it" lists every token with an actor on
  the area's scene that it catches, in the scene's order. Each of the area's documents is checked
  on its own (`insideAnyArea`, below): under dnd5e 5 an area of two templates is two documents.
- **`insideArea(rings, footprint, slack)`**, pure and exported for the harness (module CLAUDE.md
  §6): `rings`, one document's polygons as point lists, holes among them; `footprint`, the token's
  space as Foundry gives it, a list of convex polygons; `slack`, `AREA_SLACK` (0.01) × the grid's
  size. Each polygon is shrunk by the slack toward its centre; the token is inside where a vertex of
  one lies in the area (even-odd over every ring, so a hole's inside is outside), a ring's vertex
  lies in one, or an edge of one crosses a ring's edge. So a clipped corner counts (Q14, "Any part
  of its space"), touching only along an edge doesn't, within the slack, and a token wholly in a
  ring's hole is outside. The rings are the area's own, as Foundry holds them for a Region made from
  dnd5e's shapes (`circle`, `cone`, `emanation`, `line`, `rectangle`, `ring`, 6.0.5
  `template-placement.mjs:52-73`), read from the document and never rebuilt from a list of shapes
  here. v14 names them `RegionDocument#polygons` (its API documentation, foundryvtt.com/api/v14).
- **`insideAnyArea(areas, footprint, slack)`**, beside it and exported for the harness too:
  `areas`, each document's rings; a token is caught where `insideArea` catches it in any of them.
  The rings of two documents are never read as one, even-odd: where dnd5e 5's two templates
  overlap, a token in both would be in two rings, taken for one in a hole. A Region's own shapes
  are one document, whose polygons v14 unions.
- **`footprintOf(token)`**, beside it, reads the space from Foundry, never a box where the grid
  says otherwise: on a square grid, the box (`x`, `y`, `width` × the grid's size, `height` × it),
  which is the squares it covers; on a hex grid, a hexagon for each space
  `token.document.getOccupiedGridSpaceOffsets()` names (the call dnd5e makes itself: 5.3.3
  `canvas/token.mjs:105`, 6.0.5 `:114` and `canvas/layers/tokens.mjs:136`), each from the grid's
  own vertices for that offset; gridless, the token's own shape as a polygon (an ellipse's is
  Foundry's polygon of it). Core isn't in the tree, so the builder confirms the grid's vertex call
  and the shape's name against v14, and `area-check.mjs`'s stand-in grid models what's confirmed.
- **"Select those inside"** sets the Gamemaster's targets to `insideTokens`, viewing the area's
  scene first where they view another (`scene.view()`); on Midi's path through `midiQueued`.
- **Moving the area** re-checks it, whichever document holds it. dnd5e 5.3.3 asks Foundry for a
  `MeasuredTemplate` (`canvas/ability-template.mjs:113`, `CONFIG.MeasuredTemplate.documentClass`,
  made at `_onConfirmPlacement`, `:266-271`); its own button's gate reads `REGION_CREATE` under v14
  (`documents/activity/mixin.mjs:772-773`) and the stand-in keeps that area as a Region
  (`test/fvtt/effects-core.mjs:366-368`), which suggests v14 hands back a Region, but core isn't in
  the tree. v14's API documentation (foundryvtt.com/api/v14) lists no MeasuredTemplate document or
  placeable, and lists `RegionDocument._migrateMeasuredTemplateData`, "Migrate MeasuredTemplate
  data to Region data"; so a template's rings, read from its placeable (`_computeShape`), are a
  hedge for where v14 still keeps one, shown only as the stand-in has it (A12). So `recheckArea` is
  hooked on both `updateRegion` and `updateMeasuredTemplate`, on the bridge only (`isBridge`): for a
  document whose `flags["sending-stone"].area` names a card holding a check among whose `areas` it
  is (a copy of the area carries the flag but isn't among them), where its shape changed (a
  Region's `shapes`; a template's `x`, `y`, `direction`, `distance`, `angle` or `width`), it writes
  the check again with the time of the move. The flag
  is passed in the creation data (`placeArea`, above), so it lands on whichever document Foundry
  makes and is read from there. A token moving later isn't re-checked; Place again is. Deleting the
  area leaves the line.
- **`registerAreaCheckHooks()`**, exported: `Hooks.on("dnd5e.renderChatMessage", drawAreaCheck)`,
  `Hooks.on("updateRegion", recheckArea)` and `Hooks.on("updateMeasuredTemplate", recheckArea)`.

#### `scripts/command-uses.mjs` (layer 6, Commands)

- **Exports for `area-check.mjs`:** `cardActivity` (`:878`), `midiQueued` (`:966`),
  `currentTargets` and `setTargets` (`:1520-1531`), `midiAutoTargetOf` (`:1119`),
  `midiAreaAroundUser` (`:1091`), each as it is, and a new `storedUseOf(card)`,
  `card.getFlag(MODULE_ID, "usage") ?? null`, which `runDamageCommand` reads through too: the
  put-back and Select those inside need `currentTargets` and `setTargets`, the gates
  `midiAutoTargetOf` and `midiAreaAroundUser` (README.md names all seven).
- **`pickTokens`,** a new field of the stored use: each pick's token uuid, or `null`, in the order
  of `use.targets`, which is the order of the stored `targets` wherever there are picks; `[]` with
  none. Written by `dnd5eUse` (`:802-805`), `dnd5eAttack` (`:758-761`) and `midiUseNow`
  (`:1335-1339`). `storeUse`'s JSDoc (`:890-898`) gains it.
- **dnd5e's Place Template taken off** an area use's card on dnd5e's path, as Q10 has it: in
  `dnd5eUse` and `dnd5eAttack`, where `use.area` and the use isn't posted as it is, a
  `dnd5e.preCreateUsageMessage` hook for this use alone runs `withoutPlaceTemplate` (`:1104`), as
  `midiUseNow`'s `noPlaceTemplate` does (`:1260-1262`, `:1286`, `:1298`). Under Midi nothing
  changes: Auto Target off keeps Midi's button, on already takes it off.

#### `scripts/command-uses.mjs` again: item 176

- **`sixthTargets(targets)`**, new, not exported: dnd5e 6's descriptors of the picks, in order: a
  pick with a token as dnd5e's `TargetsField.getDescriptors([token])` gives it (the field where
  `ownCard` finds it, `:1271`); any other, one without a token or one the field doesn't describe,
  `{ac, actor: actor.uuid, img: actor.img, name: actor.name, token: null}`, its `ac` as
  `targetDescriptor` reads it (`:693`). dnd5e 6's `resolve` takes a `null` token to the actor's
  active token or the actor.
- **On dnd5e's path, under `dnd5eGeneration() >= 6`** (`scripts/dnd5e-generation.mjs:14`, a new
  import, layer 1): `dnd5eUse` adds `system: { targets: sixthTargets(...) }` beside the flags
  (`:794`), of the same targets `cardTargets` names, so a use at its user alone names its user;
  `dnd5eAttack` adds it on the use card (`:727`) and the attack roll (`:747`); `dnd5eDamage`
  (`:1633`) passes the use card's own `system.targets` where the stored use has `pickTokens` (a
  card from 0.62.0), else nothing, as today. The flags stay as they are: `prompts.mjs:159` and
  `chat-data.mjs:791` read them. Midi's path doesn't change (`midiUseNow` already makes the
  Gamemaster's targets the picks, and `ownCard` writes `system.targets` where it must).

#### `scripts/commands.mjs` (layer 6), `scripts/module.mjs` (layer 7) and the rest

- **`rollFeatures`** (`scripts/commands.mjs:271-318`): `areaCheck: true` after `cast`'s
  `asIsTargets` in both returns (`:278`, `:317`), true whatever the rolls, as `summons` and
  `transforms` are; its JSDoc gains "And since 0.62.0, last, `areaCheck`, always true: an area use's
  card from the app gets Place area for the Gamemaster", and its return type `areaCheck: boolean`.
- **`module.mjs`'s `init`** (`:45-66`) calls `registerAreaCheckHooks()` after
  `registerTransformHooks()` (`:64`), its import with the others.
- **`lang/en.json`**, a new `SENDINGSTONE.Area` block after `Roll` (`:399-411`): `Place` "Place
  area", `Again` "Place again", `Select` "Select those inside", `Placed` "Area placed at {time}.",
  `In` "In it: {names}.", `Outside` "Outside it: {names}.", `Elsewhere` "Elsewhere: {names}.", the
  names joined by ", "; and `Which` "Place area checks who the area catches; Place Measured Template
  only draws it.".
- **`styles/sending-stone.css`**: the line as `.sending-stone-summon-choice` is drawn (`:978-986`).

#### What doesn't change in the module

- A use from the app is made as today, at the picks, with no template (Q9); its damage too.
- The line goes to no app: nothing new is sent or taken. `PROTOCOL_VERSION` stays 2
  (`scripts/constants.mjs:16`); `module.json` is never edited.

### The app

Lane 2, after `cast`'s app part (README.md). The line follows the hello's word alone. Changed on
2026-12-17 to match the build: built on `slots`' landing beside `cast`'s app part, and landed after
it (5682be3, b0de9d7). `areaCheckLine` takes the picking and tells a use posted as it is itself, as
`Choices` was at ESLint's cognitive-complexity limit; `WhomChoice` passes the line on to `TickStep`;
`useTableRolls`' `areaCheck` holds for an area attack too, as the module draws Place area on its
card; and Jest cases beyond the plan pin the pane's and Help's panel's wiring, Help's Rolling
counting 12 parts.

#### Types, schemas and constants

- **`HELLO_ROLL_FLAGS`** (`src/utils/hello-features.ts:25-42`) gains `'areaCheck'` after `cast`'s
  `'asIsTargets'`, last; its JSDoc gains "and from module 0.62.0, place an area use's area in
  Foundry from its card and say who it catches". It lands in `Campaign.rollFeatures` (`:97-99`) with
  no migration.
- **The hello schema** gains, after `cast`'s line beside `moreTargets` (`:1814`),
  `areaCheck: z.boolean().optional().catch(false)`, commented "From module 0.62.0: whether an area
  use's card in Foundry gets Place area for the Gamemaster". The hello's type
  (`src/types/sending-stone.ts:1734`) gains `areaCheck?: boolean` with the same line.
- **`ROLL_FEATURES`** (`src/constants/sending-stone.ts:207-221`) gains `'areaCheck'` last, its JSDoc
  "and from module 0.62.0, Place area on an area use's card (`areaCheck`)": the picker reads it
  (`RollFeature`, `src/types/roll.ts:43`, follows).
- **`SeatWords`** (`src/types/seats.ts:12-52`) gains `canCheck`, "Who can check in Foundry who an
  area catches, from module 0.62.0"; `seat-words.ts` (`:3-55`) gives the player's "your Gamemaster
  can check" and the Gamemaster's "you can check".

#### The picker's line

- **`areaCheckLine(whom, areaCheck, marked, role)`**, a new pure util in `use-picker/utils.ts`,
  beside `summonLine` (`:583-596`): the seat's `canCheck`, capitalized
  (`capitalized(seatWords(role).canCheck)`), then " in Foundry who the area catches.", where
  `areaCheck`, `whom.kind === 'tick'`, `whom.area`, and the use isn't marked `inFoundry`
  (`SheetUse`, `src/types/sending-stone.ts:857`: such a card keeps Place Measured Template, as
  item 174 has it); else `undefined`.
- **`useTableRolls`** (`use-table-rolls.ts:842-855`) gains
  `areaCheck: on && features.includes('areaCheck')`, documented "Whether an area use's or area
  attack's card gets Place area for the Gamemaster, from module 0.62.0, from this device now".
- **Threaded** as `moreTargets` is: `character-pane.tsx:463` passes `areaCheck={table.areaCheck}`;
  `UsePicker` (`use-picker.tsx:50-81`, `:138-141`) and `Choices` (`choices.tsx:60-93`) take
  `areaCheck` (default `false`); `Choices` works out the line with its `role` (`:130`) and passes it
  to `TickStep` (`:299`, `:403`), which hands it to `TickList`.
- **`TickList`** (`tick-list.tsx:18-54`) takes `note?: string`, drawn after its lead and before the
  rows, `<p className='mb-3 text-sm text-text-secondary'>`, as the lead is. One component per file,
  no new types file: the props stay inline, as the file's are.

#### Help

- **`TableView`** (`src/types/table.ts:519-524`) gains `areaCheck?: true`, "At either seat, for
  Help: whether the campaign's module draws Place area on an area use's card, from module 0.62.0,
  as its hello said last. Unset where it doesn't."; `helpModule` (`src/db/table.ts:520-534`) sets
  it from the campaign's stored `rollFeatures` (selected at `:135`), whatever its switches, as
  Help's other parts are, with no migration.
- **`HelpPart`** (`src/features/help/types.ts:11-25`) gains `area?: true`; `HelpShown` (`:28-35`)
  `areaCheck: boolean`; `helpSections` (`utils.ts:37-56`) keeps a part with `area` only where it's
  true; `help-panel.tsx:27-35` passes `areaCheck: facts.view.areaCheck === true`.
- **The paragraph** (`constants.ts`, the Rolling section, after the paragraph at `:51-55`, that is
  `:52-53`'s, and before "Hit dice."), lead "Areas.", `area: true`, a `gm` text beside its `text`:
  below, in "The words".

#### Not changed in the app

- Item 176: nothing (README.md); the chat reads the picks from the flags, which stay.
- The card's line and buttons: nothing is sent, so the chat shows nothing new.

## The data flow

1. The module's hello says `areaCheck: true`, last in both returns of `rollFeatures`.
2. The app's hello schema keeps it; `helloCampaignData` stores it in `Campaign.rollFeatures`.
3. `availableRollFeatures` passes it while the game takes rolls; `useTableRolls` gives
   `areaCheck` with Send to the table on; the pane, `UsePicker` and `Choices` hand it down.
4. `areaCheckLine` gives the seat's words for an area tick list not marked `inFoundry`; `TickList`
   draws them above the rows. Help shows its paragraph from the view's `areaCheck`.
5. The player sends the use; the module makes it at the picks, as today, and stores the use with
   `pickTokens`. Under dnd5e 6 on dnd5e's path, the card's `system.targets` names the picks (176).
6. On each Gamemaster's client, `drawAreaCheck` draws Place area where the card allows it (under
   Auto Target on, once the damage flag is written).
7. Pressed, dnd5e's own template is placed from the card's activity, linked to it without Midi and
   unlinked under Midi; under Auto Target on through `midiQueued`, the targets put back.
8. `checkArea` places each pick and writes `areaCheck` on the card; the card redraws with the line,
   Select those inside and Place again. One `chat.updated` goes to the app, its copy unchanged.
9. Moving the area has the bridge write the check again.

## The words

From README.md's words table; the line's parts as README.md gives them, each left out with no one:

| Where                                         | The player's seat                                            | The Gamemaster's seat                                                                                                                  |
| --------------------------------------------- | ------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| The picker, above an area use's tick list     | "Your Gamemaster can check in Foundry who the area catches." | "You can check in Foundry who the area catches."                                                                                       |
| The card in Foundry (Gamemaster clients only) | not shown                                                    | "Place area"; "Area placed at 8:12 PM. In it: Goblin, Orc. Outside it: Wolf. Elsewhere: Bandit."; "Select those inside"; "Place again" |
| The card, with no picks                       | not shown                                                    | "Area placed at 8:12 PM. In it: Goblin, Orc."                                                                                          |
| The card, under Midi-QOL with Auto Target off | not shown                                                    | "Place area checks who the area catches; Place Measured Template only draws it."                                                       |

**Help's paragraph**, "Areas.", as README.md's table has it, in the app's typographic apostrophes:

- The player's: "Where your Gamemaster’s game makes a spell or feature with an area, such as
  Fireball, at those you tick, your Gamemaster can place the area in Foundry from its card and see
  which of them it catches. The damage goes to those you ticked; your Gamemaster puts right by hand
  anyone it shows was missed or caught by mistake."
- The Gamemaster's (`gm`): "Where your game makes a spell or feature with an area, such as Fireball,
  at those your player ticks, you can place the area in Foundry from its card and see which of them
  it catches. The damage goes to those they ticked; you put right by hand anyone it shows was missed
  or caught by mistake."

It says nothing of Midi's Auto Target, which the app can't read (no hello key says it): the line
that tells Place area from Midi's own Place Measured Template is the card's, drawn by the module
where the card keeps that button, as it does where Auto Target was off as the use was made (Q10's
chosen option).

## Protocol and older versions

[release.md](release.md) lists PROTOCOL.md's entries and holds the CHANGELOG's lines. This area
writes its entries with its module commits (module CLAUDE.md §9; "Commits", below), and the
documents pass reads the file whole. What this area adds to the list, each "Since module 0.62.0":

- **The hello's rolls** (`PROTOCOL.md:1437`): `areaCheck`, always true, after `asIsTargets`: an
  area use's card from the app gets Place area for the Gamemaster in Foundry, and its check.
- **dnd5e's cards** (`:3544-3547`): under dnd5e 6, the card names the targets in its own
  `system.targets` too, a pick with no token as `token: null` (176).
- **Additions within protocol 2** (`:1944`), after 0.60.0's (`:2969-2980`): one entry for each.

Item 175 sends and takes nothing new: the line is a flag on the card in Foundry. Item 176 changes
what dnd5e 6's card holds, not what's sent: the app's chat reads the flags first
(`scripts/chat-data.mjs:791-792`).

- **An older app** reads no `areaCheck` and shows no line; the module draws Place area for its uses
  all the same, on the Gamemaster's client (README.md).
- **An older module** sends no `areaCheck`: the schema reads `false`, and neither the line nor
  Help's paragraph shows. With module 0.59.0 the e2e checks it (`uses SKEW=059`, e2e.md).

## Calls made in planning

- **Where Place area is drawn** is read from dnd5e: a template type with a shape in
  `CONFIG.DND5E.areaTargetTypes`, as `fromActivity` itself tests, and its own hide rule. Midi's
  emanation without a template has no shape and no button; a homebrew or another module's area
  type that registers one gets it.
- **dnd5e's Place Template goes at the card's making,** by the module's own `withoutPlaceTemplate`,
  not at its drawing, so every client's card agrees; Place area is drawn at render on Gamemaster
  clients alone.
- **"Its workflow has settled" (README.md)** is read as the damage flag written, no damage to wait
  for (`preview` null: a save with no damage, or Midi's averaged damage), or the workflow ended on
  this client. A save-only area at Auto Target on so gets Place area once the use is made.
- **`pickTokens` and names:** a pick's token uuid is what places it; its name is the stored
  target's, the token's name where it had one. A card from before 0.62.0 lists those caught, as
  one with no picks does: it says nothing false.
- **Place again keeps the old area until the new is placed,** so a placing cancelled before any
  area is made keeps both line and area.
- **Moving the area re-checks it, on the bridge;** a token moving doesn't. A Region keeps the card's
  id in its flag for it.
- **Select those inside views the area's scene first,** as targets are set on the viewed scene
  (`setTargets`, `command-uses.mjs:1527-1531`); no new words.
- **The slack is a hundredth of a grid square,** `AREA_SLACK`, so that a token edge-on to a square
  area isn't counted, and a token a pixel in is.
- **The app's line shows for an area tick list alone:** an area use taking one target is a tap list
  (`tapsOne`, `use-picker/utils.ts:752-761`) and has none; a marked use has none, as its card keeps
  Place Measured Template.
- **`areaCheck` joins `ROLL_FEATURES`** for the picker; Help reads the stored hello, as Help's other
  parts do, so its paragraph doesn't change with the switches.
- **Item 176's damage takes the use card's own `system.targets`,** which the module wrote, so the
  stored use needs no second copy; a card from before 0.62.0 is rolled as today.

## Questions for the owner

None. README.md's three owed facts are item 174's; none changes this area.

## Tests

### The module harness, under dnd5e 5.3.3 and 6.0.5

**A new harness, `test/fvtt/area-check.mjs`,** run four times at the end of `test/harness-all.sh`,
after `transforms`' (`:167`), under a comment "Module 0.62.0: Place area on an area use's card from
the app, its check and its line, and none where it mustn't be (dnd5e 5.3.3 and 6.0.5 stand-ins,
with and without Midi-QOL's)": "X=1 SLIM_CHECK=1", "MIDI=1 SLIM_CHECK=1", "X=1 DND5E6=1
SLIM_CHECK=1", "MIDI=1 DND5E6=1". "58 harnesses, 144 runs" becomes **"59 harnesses, 148 runs"**
in `test/README.md:4` and the module's CLAUDE.md §8, in the commit that adds the runs, as §8 has it
change with `harness-all.sh`; the documents pass checks it (README.md). It's built as
`transforms.mjs` is (`:1-30`): the real module, dnd5e's real dice classes, `activity5e.mjs`,
`token-core.mjs`, `effects-core.mjs`'s `regionOn` and, under MIDI, `midi-fake.mjs`. The case ids
below are this harness's.

- **A1, the hello:** `areaCheck: true` in both returns of `rollFeatures`, rolls on and off; with
  rolls off, its keys end `asIsTargets`, `areaCheck`, then `reason`.
- **A2, the card without Midi (X runs):** Ember's Fireball from the app at the Goblin and the Orc,
  in the area, and the Wolf, out of it, and a Bandit on another scene; with the stand-in's dnd5e
  Place Template on (`port.placeTemplate`, below), its card has none, in either release's shape;
  rendered on a Gamemaster's client it has one Place area, twice rendered still one; on a player's,
  none; without Midi under dnd5e 5.3.3, Place area in the card's row of buttons. In all four runs,
  no line telling the buttons apart (under MIDI, `midi.placeTemplateButton` off: Midi's card has no
  Place Measured Template). The same picks attacked with Acid Spray, an area attack
  (`dnd5eAttack`'s own hook): its card too has no Place Template (X runs) and one Place area.
- **A3, hidden as dnd5e hides it:** no `REGION_CREATE` for the user, or no scene viewed: none.
- **A4, placing without Midi:** the stand-in's `fromActivity` is given the card's activity as cast
  (an upcast Fireball's scaling), linked (5: `flags.dnd5e.item` and `origin`; 6:
  `flags.dnd5e.activity`), with `flags["sending-stone"].area` the card's id; the line, with a fixed
  clock and `en`, is "Area placed at 8:12 PM. In it: Goblin, Orc. Outside it: Wolf. Elsewhere:
  Bandit."; the app is sent one `chat.updated`, `["flags"]`, its message the same as before. Under
  dnd5e 5.3.3 the line and then its buttons come right after the card's row of buttons; with no
  row (dnd5e 6, or Midi's card), at the end of its content. Acid Spray's area placed alike: in it
  the Goblin and the Orc, outside it the Wolf, the Bandit elsewhere, from the picks the attack kept
  (`pickTokens`). The scene's slack: Sinking Mire's cube placed with the Goblin edge-on to it, the
  Orc a pixel in and the Wolf half a pixel in: the Orc inside, the Goblin and the Wolf outside.
- **A5, inside, pure (`insideArea`):** a table, each row named: a corner clipped by a circle between
  Foundry's test points, in; a circle across an edge between its corners, in; a box edge-on to a
  square area, out; the same a pixel in, in; within the slack, out; wholly in a ring's hole, out;
  across a ring, in; a box larger than the area round it, in; a cone's concave side, out; a line's
  far end, in; a thin bar across a token, no corner of either in the other, their edges crossing,
  in; the same bar beside the token, its ends past it, no edges crossing, out; on a hex grid, a
  large token whose box corner is in a circle but none of its hexes, out, and one hex clipped, in;
  gridless, an elliptical token whose box corner is in the area but not its shape, out, and the
  same token, at (300, 200), caught at its shape about its position, in. `footprintOf` under the
  stand-in's square, hex and gridless grids gives the box, the hexes and the shape about the
  token's position. `insideAnyArea`: a token where two areas overlap, in, and the same two areas'
  rings taken as one, out; in the second alone, in; in neither, out.
- **A6, Select those inside:** the Gamemaster targeting the Wolf first, outside the area, the
  targets become the Goblin and the Orc, the Wolf no longer; viewing another scene, the area's is
  viewed first; under MIDI, it waits for a use from the app in flight.
- **A7, Place again:** a new area, the earlier deleted after; cancelled (the stand-in's placing
  returns nothing), the earlier area and line kept.
- **A8, no picks:** a feature's area used at no one lists everyone it catches; a card stored with no
  `pickTokens` likewise, everyone with an actor (a Marker token in the area, its actor gone, not
  listed). Picks with no token by the time the area is placed, under Elsewhere by their stored
  names: one kept with none (`null`), and one whose token, in the area, was deleted before the
  placing; no token looked up for a pick that kept none.
- **A9, none where it mustn't be:** a card posted as it is (`stored.asIs`) keeps dnd5e's Place
  Template and gets no Place area; a use with no area; a card not from the app; under MIDI, Midi's
  emanation without a template; under MIDI, a Self radius Midi places around its user (Spirit
  Guardians' shape), Auto Target on and off: no Place area and no line, Midi's own area as today.
  Without Midi (X runs), Spirit Guardians' card has no Place Template and has Place area, as any
  area's, its area placed about the Goblin: `midiAreaAroundUser` is asked on Midi's path alone.
- **A10, Midi with Auto Target off (MIDI runs):** with `midi.placeTemplateButton` on, the card keeps
  Midi's Place Measured Template; Place area beside it (under dnd5e 5.3.3, in its row), and beneath
  them, once, the line "Place area checks who the area catches; Place Measured Template only draws
  it."; placed with no `item`, `origin` or `activity` (under dnd5e 5, the preview holding neither);
  the workflow's targets and `midi.templates` unchanged. A use from the app in flight, held as its
  saves are asked: Place again places at once, not after it, as Midi takes no targets from the area.
  Where the card has no Place Measured Template (A2, and A11's taken row), no such line.
- **A11, Midi with Auto Target on (MIDI runs):** rendered before the damage, no Place area; after
  `runDamageCommand`, one; a save-only area, one at once; the Gamemaster's targets, changed by the
  stand-in as Midi might on the area's making, put back after; a use from the app sent meanwhile
  made only after the placing; on another Gamemaster's client, where no workflow was ever made,
  rendered before the damage, no Place area, and after the damage flag, one. The line follows the
  card: a mire cast with Auto Target off (`midi.placeTemplateButton` on), Midi's Place Measured
  Template kept, drawn with Auto Target on: Place area and the line; one cast with it on, the
  button taken off (`templateRetargets`), drawn with it off: Place area and no line.
- **A12, moving the area:** an `updateRegion` with new shapes on the bridge rewrites the line (the
  Orc now outside); on another Gamemaster's client, nothing written; renamed on the bridge, its
  shapes not in the change, nothing written and the app told nothing; a copy of the area, its flag
  naming the card but not among the check's `areas`, moved on the bridge, nothing; a token's move,
  nothing. Under X (dnd5e 5.3.3), with the stand-in's placing making a `MeasuredTemplate` in place
  of a Region (a switch in the harness): its flag lands on the template, and an
  `updateMeasuredTemplate` moving it on the bridge rewrites the line; on another client, nothing;
  its colour changed on the bridge, nothing.
- **A13, an area of two templates** (all four runs): Twin Flares, two 10-foot spheres (its
  template's `count` 2), at the Goblin, the Orc and the Wolf, placed about the Goblin and about the
  Wolf: a step for each, none left; in them the Goblin and the Wolf, the Orc outside. Under dnd5e
  5.3.3 two previews drawn in turn, each holding the activity and its item, or under MIDI neither;
  two areas, and placed again with the second cancelled, the first kept and checked alone, the
  earlier two deleted, then placed again overlapping about the Orc, the Orc inside, the Goblin and
  the Wolf outside; then Place again cancelled at the first preview: one preview drawn, the second
  not, the check and its two areas as they were. Under DND5E6 one Region of two shapes, its overlap
  not tried, as v14 unions a Region's shapes and the stand-in's Region doesn't.

**The stand-ins,** which the app's e2e imports too (README.md, "Files areas share"; e2e.md):

- `activity5e.mjs`: `port.placeTemplate`, off by default, under which `_usageChatButtons`
  (`:911`, drawn at `:928`) lists dnd5e's Place Template where the activity has a template type, in
  each release's shape (5.3.3 `mixin.mjs:734-740`; 6.0.5 `:725-729`), and `shouldHideChatButton`
  as each has it; under DND5E6, the attack roll (`rollAttack`, `:1112`) and the damage roll
  (`rollDamage`, `:1004`, which the save's and the heal's call) take `system.targets` from the
  Gamemaster's targets unless the message names them, as dnd5e 6's do (176). The second changes
  DND5E6 cards in the e2e only where they're read. An activity's template there has a `count`, 1
  where it has a type and none is given, else none, as dnd5e 5.3.3's target field gives it
  (`data/shared/target-field.mjs:56-65`).
- In `area-check.mjs` itself: `dnd5e.canvas.AbilityTemplate` and `TemplatePlacement` with
  `fromActivity`, their hooks and a scripted placing of each template or shape in turn (or a
  cancel), making a Region by `regionOn` with point-list rings for a sphere, a cube, a cone, a line
  and a ring, or under A12's switch a `MeasuredTemplate`; `updateRegion` and
  `updateMeasuredTemplate`; a scene grid that is square, hex or gridless, with
  `getOccupiedGridSpaceOffsets`, the grid's vertices and the token's shape as the builder confirms
  their v14 names.
- `midi-fake.mjs`: none needed past a switch for A11's retargeting on an area's making, beside
  `retargetsTemplate` (`:217`), off by default.

**Item 176's cases, in `targets.mjs`' DND5E6 runs** ("X=1 DND5E6=1 SLIM_CHECK=1", "MIDI=1 DND5E6=1",
`test/harness-all.sh:150`):

- **T176a:** a use at the goblin and the ogre while the Gamemaster targets Vex: the card's
  `system.targets` is the two picks in dnd5e 6's shape (token, actor, `ac`, `img`, `name`); its
  `flags.dnd5e.targets` as before.
- **T176b:** an attack, hit and missed: the use card's and the roll's `system.targets` the pick; an
  area attack at two, both.
- **T176c:** the damage rolled later while the Gamemaster targets someone else: the damage roll's
  `system.targets` the picks; an attack's damage likewise; a card from before 0.62.0, with no
  `pickTokens`, rolled as before, at the Gamemaster's targets.
- **T176d:** a pick with no token (its user, `self`, unplaced): `token: null`, its actor's uuid.
- **T176e, MIDI=1 DND5E6=1:** unchanged; `:475`'s assertion stands.
- **T176f, X=1 (dnd5e 5):** no `system.targets` written.

**The ten key-order lines** each gain `areaCheck` after `asIsTargets`, in the line's own shape:
`rolls.mjs:209`, `:310`, `:311`, `:1282`; `companion-saves.mjs:324`; `later-dice.mjs:760`;
`summons.mjs:518`; `targets.mjs:975`; `transforms.mjs:397`; `typed.mjs:888` (`alone.mjs:589`
doesn't change). `import-layers.mjs`' `LAYERS` gains `area-check.mjs`'s row.

### Proofs for the reviewer

Each breaks the code on purpose and names the case that must fail:

- `insideArea` tests the box's centre alone: A5's clipped corner. No slack: A5's edge-on row.
  `footprintOf` giving the box on every grid: A5's hex and gridless rows.
- The slack none, half a square, or a hundredth of a pixel (G1, G2, G3): A4's slack row, all four
  runs. `insideArea`'s edge-crossing clause dropped (I3; M7 the same): A5's thin bar row, all four.
  `crosses` asking one segment's sides alone (X2; I3b the same): A4's slack row, all four (I3b,
  run X=1 and MIDI=1, both), and, with A5's rows run alone, its bar beside the token.
  `footprintOf`'s gridless shape left about its origin (G7), or moved across alone (G7b, X=1):
  A5's moved gridless row, all four.
- The around-user gate dropped: A9's Self radius rows. Asked off Midi's path too (P04b): A9's
  Spirit Guardians row without Midi, X=1 and X DND5E6.
- `drawAreaCheck` without `game.user?.isGM`: A2's player row. Without the hide rule: A3.
- `withoutPlaceTemplate` dropped on dnd5e's path: A2. Kept on a card posted as it is: A9.
  `dnd5eAttack`'s hook alone dropped (P07b; M1 the same): A2's Acid Spray row, X=1 and X DND5E6.
- `pickTokens` not stored by `dnd5eAttack` (PK1): A4's attack row, X=1 and X DND5E6, and `targets`'
  T176c attack damage row, X DND5E6.
- With rolls off, `areaCheck` before `asIsTargets` (P19c): A1's off keys, all four runs.
- Place area not put in dnd5e 5's row (D4b): A2's row of buttons row, X=1, and A10's beside-Midi's
  row, MIDI=1. The line and its buttons not after the row (D4): A4's placement row, X=1. Put at the
  end of the whole message, not its content (D4c): A4's in-the-content row, the other three runs.
- The activity link kept under Midi: A10. The buttons' line drawn whatever Auto Target: A11's and
  A2's no-line rows; not drawn: A10's line. The damage gate dropped: A11's first row. The put-back
  dropped: A11's targets row. `midiQueued` dropped: A11's last row and A6's MIDI row. The
  workflow read off the bridge too: A11's other-client row.
- The buttons' line drawn where Auto Target is off as the card is drawn (W1): A2's no-line row,
  both MIDI runs. Where the card keeps Midi's button and Auto Target is off (W2): A11's kept row,
  both MIDI runs. Where either holds (W3, A2's no-line row kept to the X runs as it was): A11's
  taken row, both MIDI runs. The card's button read in `system.buttons` alone (W4): A10's line,
  MIDI=1; in its content alone (W5): A10's line, MIDI DND5E6.
- Place again queued whatever Auto Target (R3), or where it's off (R3b): A10's held-use row, both
  MIDI runs (R3 rerun once A10's wait took the harness's own bound: timed out there).
- Select those inside adding to the Gamemaster's targets (S2): A6's Wolf row, all four runs.
- A pick with no token looked up all the same (C1b): A8's no-lookup row, all four runs. A pick with
  no token (C6), or with its token deleted (C7), left out of Elsewhere: A8's picks row, all four.
  Everyone the area catches listed with no actor asked (C2): A8's Marker row, all four.
- Place again deletes before placing: A7's cancel row.
- `checkArea` reads every document's rings as one: A13's overlapping row, under X.
- Only the first of dnd5e 5's previews drawn (B01a): A13's step row, X=1 and MIDI=1. A cancel at
  the second dropping the first (B01b): A13's second-cancelled row, X=1 and MIDI=1. Only the first
  unlinked under Midi (B01c): A13's previews row, MIDI=1. The second drawn after a cancel at the
  first (B01d): A13's first-cancel row, X=1 and MIDI=1.
- `updateRegion` written on every client: A12's other client row. No `updateMeasuredTemplate`
  hook: A12's dnd5e 5.3.3 row.
- A Region checked again whatever changed (P18c, the shapes test dropped; P18e, always shaped):
  A12's rename row, all four runs. A template checked again whatever changed (P18d): A12's colour
  row, X=1. A copy of the area checked for the card (G12, its `areas` not asked): A12's copy row,
  all four.
- `areaCheck` false in rolls off's return: A1, and the key-order lines.
- 176: `dnd5eDamage` passes nothing: T176c. Written under dnd5e 5: T176f. `token: undefined` in
  place of `null`: T176d.
- An import of `area-check.mjs` from `command-uses.mjs`: the guard fails on the loop.

### Jest, colocated

- **`src/utils/hello-features.test.ts` (`:23-31`):** the flags' order ends `'moreTargets'`,
  `'gmCreatures'`, `'asIsTargets'`, `'areaCheck'`.
- **`src/schemas/sending-stone.test.ts`:** the hello's `areaCheck` kept; anything but a boolean
  read as `false`.
- **`src/utils/requests/availability.test.ts:40-64`:** `areaCheck` stored and offered, last,
  "Changed on purpose (item 175)".
- **`use-picker/utils.test.ts`:** a table for `areaCheckLine`: both seats' words; none without
  `areaCheck`, for a tick list with no area, for a tap list, for a marked use.
- **`use-picker.test.tsx`:** one wiring case: Fireball with `areaCheck` shows the line between the
  lead and the rows; without, none.
- **`src/features/help/utils.test.ts` (`:389-429`):** the paragraph with `areaCheck`, its `gm` words
  at the Gamemaster's seat; none without.
- **`src/db/table.test.ts` (`:295`):** the view's `areaCheck` from the stored `rollFeatures`, and
  none without.
- `seat-words.ts` has no test of its own: `areaCheckLine`'s table, at both seats, covers `canCheck`.

No case repeats another's assertion: the util table holds the branches, the picker test the wiring.

### The e2e

[e2e.md](e2e.md) owns it: a `uses` part where the stand-in module's hello says `areaCheck`, the
Fireball picker's line at both seats, and none under `SKEW=059`; its wants. The e2e doesn't press
Place area: the harness covers the card.

## Commits, in order

**The module, lane 1, after `cast`'s module part** (README.md). Each passes the guard
(`node test/import-layers.mjs`) alone.

1. `feat(uses): under dnd5e 6 a card names the player's picks (item 176)`: `command-uses.mjs`'s
   `sixthTargets`, its import of `dnd5e-generation.mjs`, `dnd5eUse`, `dnd5eAttack`, `dnd5eDamage`;
   `activity5e.mjs`'s attack and damage targets under DND5E6; T176a to T176f; PROTOCOL.md's dnd5e
   cards place and its entry; the comment above `targets`' run (`test/harness-all.sh:147-149`)
   gaining "Since module 0.62.0" with dnd5e 6's card.
2. `feat(areas): Place area on an area use's card, and who it catches (item 175)`:
   `area-check.mjs`; `command-uses.mjs`'s exports, `storedUseOf`, `pickTokens` and dnd5e's Place
   Template taken off; `module.mjs`; `rollFeatures`' `areaCheck`; `lang/en.json`; the stylesheet;
   `LAYERS`; `activity5e.mjs`'s `port.placeTemplate` and `midi-fake.mjs`'s switch; the harness and
   its four runs, with their comment; `test/README.md:4` and the module's CLAUDE.md §8 counting 59
   harnesses and 148 runs; the ten key-order lines; PROTOCOL.md's hello row and its entry.

**Paired with module commit 2, in the app,** landing with it (README.md, "Lanes and order of work"):
`test(e2e): the hello's areaCheck, last (item 175)`: `e2e/summons-e2e.mjs:368-374`,
`e2e/companionsaves-e2e.mjs:223-224` and `e2e/laterdice-e2e.mjs:334-336` put `areaCheck` after
`asIsTargets`, with their messages and "Changed on purpose" lines. Its lander runs the eight e2e
runs README.md names there (`summons` and `companionsaves` plain, `MIDI=1` and `DND5E6=1`,
`laterdice` plain and `MIDI=1`), with the module at commit 2.

**The app, lane 2, after `cast`'s app part.** Each passes Jest, `tsc` and ESLint alone.

1. `feat(use-picker): the Gamemaster can check the area, said above the list (item 175)`:
   `HELLO_ROLL_FLAGS`, the hello's schema and type, `ROLL_FEATURES`, `canCheck`, `areaCheckLine`,
   `useTableRolls`, the pane, `UsePicker`, `Choices`, `TickList`; their Jest; the four checks of the
   stored `rollFeatures` (`e2e/uses-e2e.mjs:507-508`, `e2e/midi-e2e.mjs:331`,
   `e2e/prompts-e2e.mjs:181` and `:356`), each gaining `areaCheck` last.
2. `docs(help): Place area and who it catches (item 175)`: `TableView`'s `areaCheck`, `helpModule`,
   Help's types, `helpSections`, the panel, the paragraph; their Jest.

## To check at the table

From README.md's draft, this area's: item 3 (Auto Target on, your table: once the damage is in,
Place area shows; placed, the line names the one outside; Select those inside targets the other
two), item 4 (Auto Target off, and without Midi-QOL: beside Midi's button, in place of dnd5e's),
and item 8 (dnd5e 6 without Midi-QOL: the card names the player's picks, whatever you had
targeted). And for this plan's risks: a placed area in a dnd5e 5 world keeps its flag (the move's
re-check, by `updateRegion` or `updateMeasuredTemplate`); a token clipped at a corner counts, and
on a hex grid a large token counts only where the area reaches one of its hexes.

## Risks

- **Foundry v14's core isn't in the tree.** Four things rest on the stand-in: whether dnd5e
  5.3.3's `MeasuredTemplate` (`canvas/ability-template.mjs:113`) comes back as a Region or stays a
  template, which the re-check covers either way (both hooks); that its area's rings can be read;
  which property names a Region's rings; and the grid's vertex call and the token's shape that
  `footprintOf` reads. If the flag doesn't pass through, under dnd5e 5 only the move's re-check is
  lost; the line stands. The builder confirms the names against v14 and the stand-in models what's
  confirmed.
- **Midi's template hooks aren't in the tree.** That an area with no `item`, `origin` or `activity`
  is tied to no workflow is supposed from `midi-fake.mjs` (`processPlacedTemplates` by the card's
  own button, `:603-610`; Midi's `refreshMeasuredTemplate`, unmodelled, `:43-45`); the put-back
  under Auto Target on covers a Midi that targets from it all the same.
- **The bridge's queue waits while you place.** Under Auto Target on, a use from the app sent while
  the Gamemaster positions the area is made once it's placed or cancelled, as uses wait for one
  another now. Changed on 2026-12-17 to match the build: as planned, Place area under Midi-QOL with
  Auto Target on places through the queue that uses from the app wait in (`placeArea`,
  `scripts/area-check.mjs:235` and `:253` at 147571f). No document of either repository lists what
  waits in that queue; the module's pull request says it, under Worth knowing.
- **Elevation isn't read.** A token's footprint is its space on the grid as Foundry gives it (a
  box, its hexes, or its shape), but its elevation and the scene's levels aren't read: an area on
  one level catches a token below. Changed on 2026-12-17 to match the build: ROADMAP's known limits
  say so.
- **Midi's area around its user gets no check.** Spirit Guardians and its like keep Midi's own area
  and targeting, with no Place area and no line: checking the area Midi placed would need its
  uuid, read here only from the stand-in (`workflow.templateUuids`), and Q10 never offered it. The
  owner may ask for it later.
- **The app's line shows for Midi's emanation without a template, and for its area around its
  user,** which get no Place area: the sheet's `area` is the template type alone
  (`scripts/sheet-rolls.mjs:1471`), whatever path the table takes. Said in Help's terms, a rare
  case; telling them apart would need a protocol field. Changed on 2026-12-17 to match the build:
  ROADMAP's known limits say so, under Midi-QOL.
- **A player with Region rights** loses dnd5e's Place Measured Template on the app's area cards
  (Q10 replaces it); Place area is the Gamemaster's. Changed on 2026-12-17 to match the build: as
  planned, the card of an area use from the app is made without dnd5e's button (`placeTemplateOff`,
  `scripts/command-uses.mjs:1272` at 147571f), and Place area is drawn on a Gamemaster's client
  alone (`drawAreaCheck`, `scripts/area-check.mjs:72` there). The module's README.md says Place area
  takes dnd5e's place, for the Gamemaster; the module's pull request says what a player loses, under
  Worth knowing.
- **Each placing sends the app a `chat.updated`** that changes nothing it shows.

## Overlaps with the other areas

- **`cast`:** lane 1 before this area: its mark on a use posted as it is, the stored use's `asIs`
  (no Place area, and dnd5e's Place Template kept), is what `drawAreaCheck` and `dnd5eUse` read, and
  its exports from `command-uses.mjs` come first; `asIsTargets` sits before `areaCheck` in the hello
  and the ten lines. Its app part's reading of `inFoundry` in the picker is what `areaCheckLine`
  skips.
- **`seats`:** `gmCreatures` first in the hello's order; `SeatWords` gains `canCheck` after seats'
  changes to `seat-words.ts`.
- **`slots`:** the picker's files (`use-picker.tsx`, `choices.tsx`, `utils.ts`), in lane order.
- **`e2e`:** the stand-ins (`activity5e.mjs`'s switch and DND5E6 targets, `midi-fake.mjs`'s
  switch), the `uses` part for the line, `uses SKEW=059`.
- **`release`:** PROTOCOL.md's list, the CHANGELOG's lines, the Layout row; the counts are this
  area's module commit 2. Item 176's corrected text in ROADMAP.md is written with this plan.

## Size

L, 2.5 to 3.5 days (README.md): `area-check.mjs`, its placing in two releases and three setups, the
inside test and the line, a day and a half; the stand-ins and the harness's twelve cases in four
runs, a day; item 176 and its cases, half a day; the app's line and Help, with their Jest, half a
day.
