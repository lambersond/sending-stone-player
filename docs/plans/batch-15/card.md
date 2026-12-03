# Batch 15, `card`: items 133

Planned on 2026-12-03 (Eastern), from the app at 88bf39b and the module at e14ac92, both on
`claude/dazzling-dirac-m8cq54`. The module changes and the app's code doesn't: the batch ships as
module 0.59.0 with its app.

## The items

- **Item 133, a spell's card from Wild Shape after the return** (`ROADMAP.md:911-915`): "a spell a
  druid casts as a beast and keeps up after Wild Shape ends (module 0.58.0) has a chat card that
  names the beast's copy of the spell, deleted with the form; its buttons from before the return, a
  later save or damage, find no spell. The module could point the card at the druid's own copy as it
  moves the concentration." Found planning item 76. Its Known limit (`ROADMAP.md:1298-1299`): "A
  spell cast as a beast goes on, but the buttons on its chat card from before the return don't find
  it: the Gamemaster rolls its later saves and damage by hand." The module's README says the same
  (module `README.md:1181-1182`).
- **The owner's words.** Item 133 was put in batch 15 on 2026-12-03 ("add 133 to batch 15 and begin
  planning batch 15"). Nothing else was said of it. Of the owner's answers to batch 14's plans,
  wildshape-Q2 **b** bears on it: at 0 hit points or Incapacitated every concentration on the form
  ends, so the spell's card then has nothing left to keep up; it is pointed at her all the same, as
  a card she made as herself would be.

## What happens now

### In Foundry, as dnd5e has it (read in the pinned checkouts, not tried)

- **A use's card names its item and activity by uuid.** Under dnd5e 5.3.3 in `flags.dnd5e.item`
  and `flags.dnd5e.activity`, each `{type, id, uuid}`
  (`release-5.3.3/module/documents/activity/mixin.mjs:136-142`, `:203`). Under 6.0.5 in
  `system.item` and `system.activity` alone, from the item's and the activity's card data
  (`release-6.0.5/module/documents/activity/mixin.mjs:776`,
  `data/abstract/item-data-model.mjs:208-245`, `data/activity/base-activity.mjs:762-771`): dnd5e 6
  writes no `flags.dnd5e.item`, and reads it only where `system` names no uuid, as on a card made
  under dnd5e 5. The item's `uuid` is a `DocumentUUIDField`
  (`data/chat-message/fields/source-reference-field.mjs:13`), a usage card's activity's a plain
  string (`data/chat-message/usage-message-data.mjs:30-33`). A roll made from the card, its damage,
  names the same (5.3.3 `mixin.mjs:895`; 6.0.5 `:884`, in `system`).
- **Cast as a beast, that uuid is the form's copy,** `Actor.<form>.Item.<id>`: dnd5e gives the form
  her spells with their own ids, which module 0.58.0's move of a concentration rests on
  (`scripts/wild-shape-effects.mjs:266-286`).
- **The form is deleted at the return,** with every earlier form of a chain
  (`release-5.3.3/module/documents/actor/actor.mjs:3231-3237`, 6.0.5 `:3310-3316`); a player's own
  return leaves it to the bridge (`scripts/wild-shape.mjs:1777-1790`).
- **Then the card finds no item.** 5.3.3's `getAssociatedItem` reads the uuid, else item data
  stored only where a use deleted its item (`documents/chat-message.mjs:987-994`);
  `getAssociatedActivity` reads the uuid, else that item's activity by id (`:960-964`). 6.0.5's do
  the same, `system` first (`:690-699`, `:719-728`).
- **So its buttons are dead.** 5.3.3 keeps them in the card's content, but their listeners come
  only through the activity (`data/chat-message/usage-message-data.mjs:99`): once the card is drawn
  again, as on a reload, Save, Damage and the template do nothing. Before that, a click still
  reaches the activity it was drawn with, the deleted form's copy as it was in memory
  (`documents/activity/mixin.mjs:940-943`, `:1009-1031`; not tried). 6.0.5 draws no buttons and no
  effects tray without the activity (`data/chat-message/usage-message-data.mjs:220-245`), and a
  click goes nowhere (`:318-321`).
- **The roll links in its description still roll.** Where one takes its formula from the item's
  activity, dnd5e writes that activity's uuid on the link, and the formula, ability and DC beside
  it (5.3.3 `enrichers.mjs:934-945`, `:706-708`): a save link rolls by its ability and DC alone
  (`:763-790`; 6.0.5 `:878`), and a damage link, the activity gone, by its formula, a plain roll
  tied to no spell (`:1020-1035`; 6.0.5 `:1160-1166`).
- **The effects tray ties what it applies to the speaker's concentration,** read as it applies
  (5.3.3 `applications/components/effect-application.mjs:183`, 6.0.5 `:233-234`): the speaker's
  token's actor, else the world actor `speaker.actor` names (5.3.3 `chat-message.mjs:972-979`, and
  in 6.0.5 `:707-709` and `:758-761`). Both dnd5e's return and the module's put her tokens back in
  place, the same ids (`actor.mjs:3214-3229`; `scripts/wild-shape.mjs:880-901`), so a card spoken
  by a token finds her; one spoken with no token, as one used from the app while the Gamemaster's
  canvas shows another scene, names the form's id, which is gone.

### From the app (module 0.58.0)

- **The tray's Damage of a use made as the beast.** The use's card keeps `usage.actor`, the form's
  uuid (`scripts/command-uses.mjs:703-704`, `:742-743`, Midi-QOL's `:1267-1269`). After the return
  the player's Damage, within its 10 minutes (app `src/constants/sending-stone.ts:662`), is the
  character's own command (`scripts/creatures.mjs:491-497`), refused `"unknown"` as `usage.actor`
  isn't hers (`scripts/command-uses.mjs:1505-1507`): "your character in the game can’t make it"
  (app `src/utils/roll-reasons.ts:20`). Let through, `cardActivity` would find nothing
  (`scripts/command-uses.mjs:817-826`) and answer `"gone"`. While she is another beast after a
  change, the command is that form's (`activeForm`, `scripts/creatures.mjs:495`), refused so too.
- **The app's chat.** The card was sent as made: "Moonbeam" by `dnd5e.item.name`
  (`scripts/chat-data.mjs:903-949`; app `src/utils/table-view.ts:831`), on her side, as the form
  stands for her (`scripts/characters.mjs:64-69`). Nothing is sent at the return. An update of the
  card later would send `dnd5e.item.name` `null`, the item no longer found; and once the bridge is
  reloaded, a card spoken with no token is no one's, as the deleted forms it remembers are the
  session's (`scripts/characters.mjs:104-110`).

## The plan

### What a player and a Gamemaster will see and press

- Elowen, a Wolf, casts Moonbeam, from the app or in Foundry, and concentrates on it; its card is in
  chat. Her Wild Shape ends, whichever way: the app's Return, time, 0 hit points or Incapacitated,
  the Gamemaster's return from the sidebar, her player's own in Foundry, the form deleted by hand,
  or a change into another beast. As the form is deleted, the bridge writes the card once more, and
  every seat draws it again.
- **In Foundry** it reads as before, Moonbeam, said by the Wolf, but its buttons work as on a card
  she made as herself: Save rolls for the tokens selected, Damage rolls from her own Moonbeam at the
  level it was cast (the card's scaling), and the effects tray ties Moonlit to her concentration,
  which came back with its id. Under dnd5e 6 its buttons and tray come back.
- **In the app** it's the same card, Moonbeam, on her side, sent again as updated. The tray's Damage
  for a use she made as the beast, within its 10 minutes, rolls after the return, from her own
  copy, where it was refused "your character in the game can’t make it". Not while she is another
  beast: after a change, the Damage of a use made as the earlier one is refused as now until her
  return, the command being the new form's. Under Midi-QOL it's refused as before: Midi's workflow
  is the form's, whose actor is deleted. A save the card still asks of another player keeps its
  label, Moonbeam, where the bridge lists it again, as at a hello (`scripts/prompts.mjs:261-270`,
  which reads dnd5e 5's flags).
- Every card of one of her own items made in form is pointed so, not only a concentration's: a
  Cure Wounds' Healing, a summoning's Summon (placed from her copy), a feature of hers the form
  kept. The beast's own, as the Wolf's Bite, is left as it is: nothing of hers to point it at.

### The module (0.59.0)

- **A new script, `scripts/wild-shape-cards.mjs`,** in the Sheets layer, in `LAYERS` right after
  `wild-shape-effects.mjs` (`test/import-layers.mjs:135`), with the comment "a form's chat cards of
  the druid's own items, pointed at hers as the form goes; wild-shape.mjs calls it". Its header:
  what it holds, and that it is a script of its own as the one part of Wild Shape that writes chat
  messages. It imports `MODULE_ID` (`constants.mjs`), and `heldOf` and `hersIn`
  (`wild-shape-effects.mjs:195`, `:211`), `hersIn` now exported. Nothing in it runs as it loads.
  - **`cardChanges(message, form, original, held)`,** the rule, pure: the flat changes with the
    message's `_id`, or `null`. Only for a message whose dnd5e item uuid, `system.item.uuid` or
    else `flags.dnd5e.item.uuid`, as dnd5e reads them, names `Actor.<form.id>.Item.<id>` with
    `<id>` held by her. Each change only where the message has the field and it differs:
    - `system.item.uuid` and `system.activity.uuid` (dnd5e 6), `flags.dnd5e.item.uuid` and
      `flags.dnd5e.activity.uuid` (dnd5e 5, and a card made under it in a world now on 6), through
      `hersIn` with the chain `[form.id]`: what follows the item, as `.Activity.<id>`, kept.
    - `speaker.actor`, her id where it is the form's; `alias`, `token` and `scene` kept.
    - `flags.sending-stone.usage.actor`, her uuid where it is the form's, but where `usage.path`
      is `"midi"`.
  - **`pointCards(form, original)`,** the write: `heldOf(original)`, every message of
    `game.messages` through `cardChanges`, and those changed written in one
    `ChatMessage.implementation.updateDocuments`, none where none changed. Where that throws, each
    alone; one that fails is logged with `console.error`, "Could not point the card of" its item's
    name "at" hers, begun `${MODULE_ID} |`, with the error, and the rest written. It never throws.
- **`formDeleted`** (`scripts/wild-shape.mjs:1690-1702`), on the bridge, for a form dnd5e made of
  her: where `record.kind` is `"wildShape"`, `void pointCards(form, original)`, after its tokens and
  before its `hours` return. Every ending deletes the form there: the app's return, time, 0 hit
  points and Incapacitated (`endWildShape`, `:1551-1586`), the sidebar's, a player's through
  `leftover` (`:1777-1790`), by hand, a change (the active form ended first,
  `scripts/command-wildshape.mjs:185`), and dnd5e's deletion of a chain's forms together, each its
  own. Its comment says so, since module 0.59.0.
- **Nothing else.** No hook is added. `chat.mjs` sends the update as any
  (`scripts/chat.mjs:194-206`); the module's other hooks on an update leave it be: `commands.mjs`
  notes a message only for a Gamemaster's roll still being made (`scripts/commands.mjs:344-346`,
  `:1004-1008`), and `dish-card.mjs` only a dish's card (`scripts/dish-card.mjs:105`).
  `runDamageCommand` and `cardActivity` are unchanged: they find her copy through what was written.

### The app

- No code. Its docs, CHANGELOG and ROADMAP, and the Wild Shape e2e (below).

## Protocol and older versions

PROTOCOL.md gains, each "Since module 0.59.0":

- In "### Wild Shape", after "Since module 0.58.0 too" (`PROTOCOL.md:6025-6030`): "Since
  module 0.59.0, on the bridge, as a Wild Shape form is deleted, each chat message naming one of the
  form's items the character holds by its id is pointed at the character's own copy: dnd5e's item
  and activity uuids, in `flags.dnd5e` and in dnd5e 6's `system`, its speaker's actor where it is
  the form's, and the use's `flags["sending-stone"].usage.actor`, but a Midi-QOL workflow's. In one
  write; one that can't be written is logged by its item's name. Sent again as
  `chat.message.updated`, while Chat messages is ticked. A message of the form's own items is left
  as it is."
- The Chat message table's `character` row (`:1126`): such a card names the character's own actor
  once its form is deleted, and Foundry finds its speaker.
- "**The damage**" (`:3392-3399`): a use made in Wild Shape with one of the character's own items
  is rolled after the return, from the character's copy; never into a Midi workflow, which was the
  form's, nor while the character is another form.
- An entry under "Additions within protocol 2", after 0.58.0's (`:2910-2920`): "Module 0.59.0
  points a Wild Shape form's chat cards of the character's own items at the character's copy as the
  form is deleted, so their buttons work after the return, and a use's damage from the app rolls
  then but under Midi-QOL; sent again in `chat.message.updated`. Nothing new is sent or taken. A
  module before 0.59.0 leaves them naming the form."

`PROTOCOL_VERSION` stays, and no feature gates it: the app reads a `chat.message.updated` as it
always has (`PROTOCOL.md:1811-1820`).

- **An older app with module 0.59.0** reads the update as any, and its Damage after the return
  rolls: it sends the same command.
- **This app with module 0.58.0 or older:** as now, Damage refused "unknown" after the return; the
  Known limit says which module fixes it.

## Calls made in planning

- **At the form's deletion, on the bridge,** not as the concentration moves (`putGained`,
  `scripts/wild-shape.mjs:1274-1308`), as the item had it: only a Gamemaster may write every
  message, a player only those made in their name, and a player's own return moves it on her
  player's client (`carryBack`, `:1085`); a return refused leaves nothing to undo; and a form
  deleted any way passes `formDeleted`.
- **Every card of her own items made in form,** not only a moved concentration's: one rule, the same
  as a card she makes as herself; a Healing or a Summon gains too.
- **Always her own copy,** even across a change: hers outlives each form.
- **The speaker's alias is kept:** the card says who cast it then. `speaker.actor` is rewritten, so
  that a card spoken with no token ties the tray to her concentration, shows its buttons to a
  player of hers it wasn't made in the name of (the app's are made in her player's,
  `authorFor`, `scripts/command-rolls.mjs:2055-2060`), and stays hers after a reload.
- **Under Midi-QOL `usage.actor` is kept,** so the app's Damage after the return stays refused as
  now: a Midi workflow whose actor is deleted can't be rolled into. dnd5e's uuids are pointed all
  the same; what Midi's own buttons then do is a table check (C).
- **Left alone:** the beast's own items' cards; the roll links in a card's description (5.3.3's
  `content`, 6.0.5's `system.description`), which roll without the activity they name, as read
  above; Regions' dnd5e flags, no chat card, what they keep up tied by 0.58.0;
  `flags.dnd5e.targets`; a form of another kind, as a Polymorph, whose concentrations 0.58.0
  doesn't move either.
- **A script of its own,** not in `wild-shape.mjs`, already 1,843 lines, nor in
  `wild-shape-effects.mjs`, which is effects' and reads nothing of the module's.
- **No question for the owner:** the item says what to do, and nothing here changes what anyone
  presses but to make the card's buttons work.
- **The harness gives her Moonbeam a save activity with its damage in 11g alone,** not in the
  shared fixture (`test/fvtt/transform5e.mjs:1800-1811`), which the app's e2e imports.
- **11g finds a card's activity by a lookup of its own,** not by teaching `effects-core.mjs`'s
  `fromUuidSync` (`:427-443`) an `.Activity.` uuid: the module reads effects' origins through it
  (`scripts/sheet-effects.mjs:244`, `:310`, `scripts/sheet-effect-dice.mjs:505`), and an origin
  naming an activity, as 11f's row 1b writes one (`test/fvtt/wildshape.mjs:1742`), would start to
  resolve there, in other rows and in the app's e2e.
- **The e2e checks the stored uuids:** its stand-in finds a card's activity by id on the speaker's
  actor (`test/fvtt/dice-core.mjs:727-733`), which finds hers whatever the uuid says.

## Questions for the owner

None.

## Tests

### The module harness

- **`test/fvtt/wildshape.mjs`, a new section 11g, "A spell's card from Wild Shape (module 0.59.0,
  item 133)",** after 11f (`:1286-1981`), in all three runs (`test/harness-all.sh:108`), with
  dice-core's `associateItems()` (`test/fvtt/dice-core.mjs:785`) on for its rows and off after, so
  that the app is sent the item's name:
  - **Row 1, every ending.** The seven of 11f's row 1 (`:1290-1318`), its table lifted out of 11f's
    block to be shared, with `writtenByHer`, which its entry sets. Before each, as the Wolf: two
    usage cards of her Moonbeam by the form, one by its token and one with no token (the way of
    `foundryLike`, `:4071-4080`), each with 5.3.3's flags, or under `DND5E6=1` `system` alone,
    as dnd5e 6.0.5 makes it, and `system.concentration` the one begun (`begunOn`, `:1231-1257`); a
    damage roll from one; a card of the Wolf's Bite; and Rowan's card of his own. After: the cards
    and the roll name her Moonbeam and its activity (`HER_MOONBEAM`, `HER_ACTIVITY`, `:1213-1214`);
    `speaker.actor` hers, its alias and token kept; the Bite's and Rowan's untouched; one write,
    from the bridge alone; the app sent `chat.message.updated` with `dnd5e.item`
    `{uuid: HER_MOONBEAM, name: 'Moonbeam'}` and `character` `'elowen'`; and the one with no token
    still hers with the Wolf's id taken out of `endedForms`, as a reload leaves it.
  - **Row 2, its buttons as dnd5e finds them.** A lookup local to 11g as dnd5e's, by uuid with no
    fallback on the speaker's actor, `system`'s first under `DND5E6=1`: the item by
    `fromUuidSync`, its activity by the id that ends the uuid. With the write stopped (row 4's
    fault), none, as module 0.58.0 leaves it; after it, her Moonbeam's; Save and Damage roll from
    hers (`test/fvtt/activity5e.mjs:1262`, `SaveActivity`).
  - **Row 3, the app's Damage.** The app's use as the Wolf, the app's return, then the tray's
    `damage`: done, from her Moonbeam; under `MIDI=1` refused `"unknown"` as before, `usage.actor`
    the form's, dnd5e's uuids hers. The stand-in's use card carries 5.3.3's flags under both
    releases (`test/fvtt/activity5e.mjs:650-652`): row 1 alone pins dnd5e 6's `system`.
  - **Row 4, a write that fails.** The batch throws, then one of two cards: logged once by its name;
    the other written; the return goes on.
  - **Row 5, a chain.** The Black Bear made in Foundry from the Wolf (row 8's way, `:1567`), a card
    from each, then the app's return: both pointed at her as dnd5e deletes both. And the app's
    change from the Wolf into the Black Bear: the Wolf's card pointed at her as the Wolf goes, the
    tray's Damage for its use refused `"unknown"` while she is the Bear, then done after the return.
  - **Row 6, nothing pointed:** under a Polymorph; a card she made as herself before; with no
    Moonbeam of hers (deleted meanwhile); and no write at all where none changed.
- **Its header** (`test/fvtt/wildshape.mjs:1-24`) names 11g.
- **Stand-in:** `test/fvtt/dice-core.mjs`: `ChatMessage.updateDocuments(updates)`, as Foundry's,
  each merged and its `updateChatMessage` fired, each batch counted, with a fault to throw a batch
  and one named message; `speakerActor` read again where `speaker` changes, as Foundry's getter
  would (`:832` sets it once, as made).
- **The import guard** checks `wild-shape-cards.mjs` in `LAYERS`. Counts stay: 55 harnesses, 135
  runs; each `wildshape` run's `oks` rises by six, one a row (batch 14's last run logged 45 for
  `X=1 SLIM_CHECK=1`, 52 for `MIDI=1` and 20 for `X=1 DND5E6=1`). `test/harness-all.sh`'s comment
  gains "Module 0.59.0: section 11g, a spell's card from Wild Shape pointed at her own copy", by
  its wildshape line.

### Jest

None: no app code changes.

### The e2e

- **`e2e/wildshape-e2e.mjs`:** `moonbeamBegunOn` (`:305-329`) also posts the card, by the form,
  with `saveCard` (`test/fvtt/dnd5e-cards.mjs:250-283`, already imported at `:53`), which
  writes dnd5e 5.3.3's flags under both runs. After each return, beside `begunKept` (`:651`,
  `:978`), two checks: Foundry's card names her Moonbeam, and the app's chat holds it once,
  Moonbeam, on her side, its stored item hers. Its header (`:1-26`) says so.
- **Wants** (`e2e/regress.sh:252-254`): `wildshape` 109 to 111, its `DND5E6=1` run 35 to 37,
  `SKEW=039` 8 as it is. Still 63 suites and 149 runs; the lanes as they are.

## Documents

- **Module:** PROTOCOL.md (above); README.md's behavior note (`README.md:1181-1182`): since 0.59.0
  the card's buttons work after the return, under Midi-QOL a table's check; its Layout, a row for
  `wild-shape-cards.mjs` after `wild-shape-effects.mjs`'s (`:1474`), and `wild-shape.mjs`'s
  (`:1475`) naming it; CLAUDE.md's Sheets layer (`CLAUDE.md:27-30`), "a druid's Wild Shape, its
  forms and the chat cards they leave"; test/README.md's row for `dice-core.mjs`
  (`test/README.md:71`).
- **App:** CHANGELOG.md's `## v0.59.0-rc`, under Fixes: "**A spell's card from Wild Shape works
  after the return.**" (module, item 133); under Maintenance, the harness's 11g and the e2e's
  checks. The ROADMAP: item 133 moved out, the batch 15 entry, the release's "To check at the
  table" gaining A to E below, as v0.58's holds its five (`ROADMAP.md:409-454`), and the Known
  limit (`ROADMAP.md:1298-1299`) reworded: with module 0.59.0 the card's buttons work after the
  return; with an older one, by hand; the app's Damage for a use made as a beast is refused while
  she is another, until her return, and under Midi-QOL after it, Midi's buttons a table check.
  README.md's v0.59.0 row (shared), in its two columns (`README.md:49`): "a use's damage after Wild
  Shape's return", and with an older module "such damage is refused, and the card's buttons don't
  find its spell". No Help change.

## To check at the table

- **A.** Foundry takes the Gamemaster's write of a card's `speaker.actor` and dnd5e's uuids, and
  draws it again at every seat (Foundry's source isn't on disk). In the console, after a return:
  `game.messages.contents.at(-1).flags.dnd5e`, or under dnd5e 6 its `system.item`.
- **B.** Under dnd5e 5.3.3 and 6.0.5, Moonbeam cast as a Wolf, then each ending: Save with a token
  selected, Damage at the slot it was cast with, and Moonlit applied from the tray tied to her
  concentration (ending hers ends it). Once cast from the app while the Gamemaster views another
  scene, and checked again after a reload.
- **C.** Under Midi-QOL (its source isn't on disk; `test/fvtt/midi-fake.mjs` stands in): what its
  own buttons on the card do after the return, and that its update hooks leave the card be.
- **D.** Under the Player's Handbook module: the form's Moonbeam has her copy's id
  (`fromUuidSync(<card's item uuid>)` before the return).
- **E.** A long chat log: how long the bridge's scan takes at a return.

## Risks

- **Scanning every message** at each deletion of a Wild Shape form: a cheap test per message, on the
  bridge alone. Measured at the table (E).
- **A card sent again** that the app never had, as one from before the campaign was linked: an
  update is an upsert (app `src/db/campaign-events.ts:725-752`), but for one from before a clear,
  changed only where held (`:292`).
- **Midi-QOL's hooks** on a card's update are unknown here (C).
- **A failed batch** writes each alone, so one bad message never costs the rest; a form deleted
  where no client sends, with no app, is left as now.
- **The write isn't awaited by the ending:** a Damage the app sends straight after the return,
  read before Foundry has answered the write, is refused as now and may be tapped again within
  its ten minutes (not tried).
- **dnd5e 6's `DocumentUUIDField`** validates the new item uuid; it has the old one's shape.
- **The stand-in's change** reaches the app's e2e, which imports `dice-core.mjs`: its suites run
  before the batch is done.

## Overlaps with the other areas

- **`transform` (item 132):** module 0.59.0 too: PROTOCOL's additions (in build order), README's
  Layout and `LAYERS`' Sheets list (its `sheet-transform.mjs` there too), `harness-all.sh`'s
  comments and test/README.md. It changes `transform5e.mjs` and `midi-fake.mjs`, which 11g and the
  Wild Shape e2e run on: it lands after this area (the batch's README), and its landing runs the
  `wildshape` runs again; under its transform-Q2 A it also changes U28, in the same harness file
  as 11g, for the setting's new label. It changes
  `dnd5eUse` and `midiUse` (`scripts/command-uses.mjs:726-746`), which store `usage`: this reads
  only its `actor` and `path`.
- **`slots` (item 131):** reads `cardActivity` (`scripts/command-uses.mjs:817-826`), unchanged
  here, on a card this may point; `LAYERS` and README's Layout; CLAUDE.md §2, its layer 1's words
  beside this layer 4's. With `transform`, test/README.md's counts become 57 harnesses and 143
  runs; this area adds none.
- **`picker` (items 119, 123):** the Known limits list that holds Wild Shape's.
- **`focus` (items 109, 110):** none in code. It reads the `wildshape` e2e's toast checks and,
  under its focus-Q4 A, raises Wild Shape's Return popover over the toasts, in the suite this adds
  checks to: it lands after this area, and its landing runs `wildshape` again.
- **All:** CHANGELOG.md's v0.59.0-rc, the ROADMAP, README.md's v0.59.0 row and `e2e/regress.sh`'s
  wants.

## Size

**M.** One new module script of about 80 lines, one call in `formDeleted` and an export; one
stand-in addition; a harness section of six rows in three runs; two e2e checks at two returns; the
docs. No app code.
