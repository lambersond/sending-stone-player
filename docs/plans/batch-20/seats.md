# Batch 20, `seats`: items 150 and 135

Planned on 2026-12-15 (Eastern), that evening, from the app at c0b774e (`b20-plan`) and the module
at 60b3af0, read against dnd5e 5.3.3 and 6.0.5 in the module's pinned checkouts (`.cache/dnd5e/`,
untouched). Read only: nothing was built or run. Midi-QOL's source isn't in the tree: everything
said here of Midi comes from the module's own handling of it and its stand-in,
`test/fvtt/midi-fake.mjs`. Both repositories change; the batch ships as module 0.62.0
([README.md](README.md), "What ships"). Code is cited as path:line in the repository its root
names: `scripts/`, `test/` and `PROTOCOL.md` are the module's; `src/`, `e2e/` and `ROADMAP.md` the
app's. Where this plan and [README.md](README.md) differ, README.md wins. Changed on 2026-12-17 to
match the build: the lane wrote into this plan as it built, with module commit 2's paired app commit
(9d6f5d9): its proofs for the reviewer, said again as built, naming the cases each fails. This line
is the documents pass's.
Changed on 2026-12-21 to match the release: batch 20 was tagged module v0.61.0 on 2026-12-19, with
batches 17 and 19 released under it, as until v1.0 there are no empty module releases (the owner's
word, 2026-12-21). This plan's text is kept: its 0.62.0 reads as 0.61.0, and the 0.61.0 it names
before batch 20's was not made.

## The items

- **Item 150, the tray's words for a set creature chosen as a transformation's Form**
  (`ROADMAP.md:1100-1113`): "under dnd5e, the tray doesn't name it, where under Midi-QOL it does.
  `summons` part 11 casts its Shapes of the Pack as the Riding Horse at no one, and the tray reads
  "your Gamemaster transforms the targets from the card", without "into a Riding Horse"." The app
  can't tell a transformation into set creatures from one by Challenge Rating: the sheet's
  `transform` names no mode. "The module could send the mode, an addition to the protocol, for the
  tray to name a set creature, both where the picker asks (`transformPicks`) and where it asks
  nothing and the use is preset (`transformPresets`)." Found building item 132.
- **Item 135, a summoning's or a transformation's creature chosen at the Gamemaster's seat**
  (`ROADMAP.md:999-1010`): the Gamemaster casts a summoning by Challenge Rating with no creature to
  choose, "as listing a summoning's creatures (`summonCreatures`) is the player's alone"; a
  transformation by Challenge Rating likewise, and under Midi-QOL "it has no Cast there and is used
  in Foundry. The picker could list them at the Gamemaster's seat as it does at the player's. Its
  Creature row's "Let your Gamemaster choose" and "Your Gamemaster chooses in Foundry."
  (`summon-creature-row.tsx`) would then need the Gamemaster's own words". Found building items 130
  and 132.
- **Both put in batch 20 on your word** on 2026-12-08 (`ROADMAP.md:746-753`).

**Your answers this plan rests on** (the page "Batch 20 choices", README.md's table):

- **Q6 (`q6-135-words`), round 3, about 4:23 PM Eastern:** "On your page of a character you'll be
  able to choose the creature for a summoning or transformation by Challenge Rating, such as
  Conjure Animals or Polymorph, from a list, as the player does. What should the Creature line say
  before you choose, on its × button, and when no creature fits?" Your answer: **"Shorter
  words"**, as recorded: "Or leave it to Foundry.", the × "Clear", and "Nothing fits: choose in
  Foundry." at the Gamemaster's seat. It departs from the recommended "Player's words, in yours".
- **Q8 (`q8-135-companions`), round 2, about 2:15 PM Eastern:** "Should a companion's summoning or
  transformation (a familiar's or a sidekick's) also let the creature be chosen in the app?" Your
  answer: **"Not now (Recommended)"**. A companion's listing stays refused; the choice becomes
  ROADMAP item 177, in no batch yet, written with this plan.
- **The standing rule, from Q13:** "we don't want to keep track of every variant; we want to be as
  agnostic as possible so that people can use homebrew or third-party spells and not run into
  issues." Here: `set` follows dnd5e's transform mode, `form` any one creature every profile names,
  and the Gamemaster lists any summoning or transformation by Challenge Rating the player may, with
  no spell, creature or feature named.
- **Earlier answers that stand:** batch 15's summons-Q1 B (the player chooses from the campaign's
  "Summoned creatures come from"; placement stays the Gamemaster's, from the card) and
  transform-Q1 A, whose seat clause item 135 widens: a transformation by Challenge Rating that
  Midi-QOL makes as it's cast gets Cast at the Gamemaster's seat with the creature list (README.md,
  "Your earlier answers stand"; the CHANGELOG says so). Settled, not asked again: it came with item
  135 as shown on the questions page (planner's call 2, which said the plan and CHANGELOG would
  reverse that seat clause, shown in question 6), and you answered Q6 and Q1 on that design.

## What happens now

### The module (60b3af0)

- **The sheet's transformation** (`scripts/sheet-transform.mjs:300-306`, `describeTransform`) is
  `{ profiles, choosable?, atOnce? }`: `choosable` only for one by Challenge Rating on a character's
  own sheet, `atOnce` on Midi-QOL's own. Nothing says a transformation is into set creatures:
  dnd5e's mode, `""` for set creatures, `"cr"` by Challenge Rating (its default) and dnd5e 6's
  `"form"`, is read by `transformMode` (`:81-84`) and never sent. `describeUse` adds the block at
  `scripts/sheet-rolls.mjs:1490-1491`, never on a use marked `inFoundry` (`:1486`).
- **A transformation used as it is** (`usedAsIs`, `scripts/sheet-rolls.mjs:612-618`: dnd5e's own,
  mode `""`, one profile offered at its level, as Shape of the Wolf) is sent as
  `{ type: "transform", inFoundry: true }` with no creature named, though its card names it.
- **The readers** of `transforms` are a Set (`scripts/sheet-transform.mjs:46`), noted by
  `noteTransformFormat` (`:56-62`) as 1 or more, read by `transformReader` (`:69-71`) as a yes or
  no; `noteTransformReader` (`scripts/character-sync.mjs:302-306`) sends the sheets again only when
  that yes or no changes.
- **The Gamemaster's listing is refused:** `checkSummonCreaturesCommand`
  (`scripts/command-rolls.mjs:1067-1077`) returns `"by"` for `by` `"gm"` at `:1068`, its JSDoc
  (`:1056-1066`) saying "Only its player lists them from the app … the Gamemaster chooses in
  Foundry". A companion's is refused before it, `"of"`, through `COMPANION_UNTAKEN`
  (`scripts/constants.mjs:519-537`, read at `scripts/command-rolls.mjs:318`).
- **No other refusal of a Gamemaster's chosen creature**, read for this plan: a use's summoning
  creature (`summonChoice`, `scripts/command-summon.mjs:53`; `chosenCreature`, `:91`), the listing's
  run (`runSummonCreaturesCommand`, `:174-200`), a transformation's choice (`transformChoice`,
  `scripts/command-transform.mjs:41-59`) and the use's path (`transformable`,
  `scripts/command-uses.mjs:234-235`, choosable for any use but a companion's or a Cast's) read no
  `by`. The other `by === "gm"` refusals in `command-rolls.mjs` (`:606`, `:623`, `:712`, `:726`,
  `:899`, `:991`, `:1023`, `:1040`, `:1093`) are other kinds'. Item 135's module work is the one
  line and the hello.
- **The hello's rolls** end `… summons, moreTargets, transforms` in both returns of `rollFeatures`
  (`scripts/commands.mjs:278`, `:317`).

### The app (c0b774e)

- **The tray** names a transformation's creature from `LocalUse.transforming.into`
  (`transformingWords`, `src/features/rolling/utils/tray-words.ts:511-521`), filled from
  `picked.creature` (`transformingOf`,
  `src/features/sheet/components/character-pane/utils.ts:325-341`). `transformPicks`
  (`src/features/sheet/components/use-picker/utils.ts:486-497`) names the way's label only where
  the game transforms as it's cast (`atOnce`); `transformPresets` (`:463-477`) names nothing. A use
  marked `inFoundry` reads " · your Gamemaster transforms from its card in Foundry"
  (`finishingWords`, `tray-words.ts:528-538`, from `seatWords(role).transformsFromCard`,
  `src/utils/seat-words.ts:12`, `:40`).
- **Who lists:** `choosesCreatures` is `!creature && role === 'player'`
  (`src/features/sheet/components/character-pane/character-pane.tsx:101`); it gates
  `readCreatures` (`:173-176`) and `seatedSheet` (`:102-105`,
  `character-pane/utils.ts:387`), which drops a transformation that needs its creature
  (`needsCreature`, `src/features/sheet/utils/transforms.ts:89`) at a seat that doesn't list.
- **The gate:** a Gamemaster's roll of a kind in `GM_UNSENT`
  (`src/utils/requests/commands.ts:21-23`, the kinds whose `ROLL_KIND_INFO` entry has `gm`) is
  refused 409 (`src/utils/requests/gate.ts:35-40`) and left out of their seat's kinds
  (`src/utils/table-seat.ts:56`). `summonCreatures` has `gm: false`
  (`src/constants/roll-kinds.ts:54-61`).
- **The rolls a player is shown of the Gamemaster's** are every Gamemaster's request of the
  character (`gmRollsOf`, `src/db/table.ts:66-77`, read at `:165`, `:557` and
  `src/db/companions.ts:127`, `:200`).
- **The words:** the Creature row's "Your Gamemaster chooses in Foundry." and the ×'s
  `aria-label` "Let your Gamemaster choose", with no `title`
  (`src/features/sheet/components/use-picker/summon-creature-row.tsx:25`, `:62`);
  `transformCreatureWords` (`use-picker/utils.ts:605-613`) and `noCreatureWords` (`:621-626`) know
  no seat.
- **Help's Gamemaster paragraph** (`src/features/help/constants.ts:53`) ends "Under Midi-QOL the
  game transforms them as it’s cast, so one by Challenge Rating is used in Foundry: only your
  player chooses its creature here."

## The plan

### At the table

Alice casts Shapes of the Pack at the 3rd as the Riding Horse at no one: her tray reads "Cast at
the table · your Gamemaster transforms the targets into a Riding Horse from the card"; at Gorrak,
"… transforms Gorrak into a Riding Horse from the card". Thorin's Shape of the Wolf, used as it
is, reads "Used at the table · your Gamemaster transforms the targets into a Wolf from its card in
Foundry". On your page of Thorin, Conjure Animals' Creature row reads "Or leave it to Foundry."
with Choose…; you choose the Brown Bear, and its × ("Clear") lets Foundry choose again. Polymorph
under Midi-QOL has Cast on your page too, its creature chosen from the same list; where none fits,
the list says "Nothing fits: choose in Foundry." Alice's page never shows your listing among your
rolls.

### The module (0.62.0)

No new script, so `LAYERS` (`test/import-layers.mjs`) and README.md's Layout don't change. Each
script below stays in its layer and imports only what it imports today, or from its own layer or
lower; none imports back up (module CLAUDE.md §2, §3).

#### `scripts/sheet-transform.mjs` (layer 4, Sheets)

- **The readers become a Map** of the format each campaign's latest answer said, as
  `sheet-summon.mjs`'s are (`scripts/sheet-summon.mjs:30-78`): `readers` (`:46`) a
  `Map<string, number>`; `noteTransformFormat` (`:56-62`) its one writer (§4), keeping an integer
  of 1 or more and deleting anything else, and returning the format before, 0 for none;
  `transformReader` (`:69-71`) stays a yes or no, `transformFormat(campaignId) >= 1`; a new
  `transformFormat(campaignId)` returns the number, 0 for none.
- **A new constant, `SET_FORMAT = 2`,** beside `CHOOSE_TRANSFORM` (`:39`): the format of
  transformations an app reads at which it's told a transformation is into set creatures (`set`)
  and one used as it is names its creature (`form`), since 0.62.0. `CHOOSE_TRANSFORM` stays the
  tabling level of a character's own sheet; the two never mix.
- **`describeTransform(activity, { choosable, set })`** (`:300-306`): with `set` asked and
  `transformMode(activity) === ""`, `set: true`, after `choosable` and before `atOnce`. Left out
  otherwise, never `false`: by Challenge Rating, dnd5e 6's `"form"`, or `set` not asked. Whatever
  the spell, its source (a character's, a companion's, a Cast row's) or its creature, dnd5e's and
  Midi-QOL's own alike.
- **A new `setCreatureOf(activity)`:** the one creature a transformation into set creatures turns
  into whatever level it's cast at, by name: where its mode is `""`, every profile it has with an
  id names a `uuid`, all one and the same, and that uuid is found
  (`fromUuidSync(uuid, { strict: false })`, as `transformLabel` finds a creature's name at
  `:224-235`), its name, sliced to 200; else `null`, wrapped in a try as `usableTransforms` is
  (`:93-101`). Every profile, not only those offered at some level: a profile at any level that
  names another creature means no one name holds (README.md, "`form` names a creature only where
  every profile names the same one"). No list of spells or creatures.

#### `scripts/sheet-rolls.mjs` (layer 4, Sheets)

- **A new tabling term,** `let tablingNamedTransforms = false;` beside `tablingTransforms`
  (`:215`), with its one writer, `tablingSheet` (`:242-277`, §4): a new option
  `namedTransforms=false`, saved and put back as the others are, its JSDoc beside `transforms`
  (`:238-240`). It's never worked out from `tablingTransforms`: a companion's sheet (built at 1)
  and a Cast row are told `set` too.
- **`describeUse`** (`:1467-1492`): the transform block asks

  ```js
  describeTransform(activity, {
    choosable: tablingTransforms >= CHOOSE_TRANSFORM,
    set: tablingNamedTransforms,
  })
  ```

  and a transformation used as it is gains `form`, right after `inFoundry` (`:1486`), where
  `asIs && tablingNamedTransforms && (activity.type === "transform")` and `setCreatureOf(activity)`
  names one. The return type's JSDoc (`:1463-1466`) gains `form?: string`.

- **Its import** of `sheet-transform.mjs` (`:4`) gains `setCreatureOf`: layer 4 from layer 4, and
  `sheet-transform.mjs` imports nothing of `sheet-rolls.mjs`, so no loop.

#### `scripts/sheet.mjs` (layer 4, Sheets)

- `characterSheet` (`:44-69`) takes `namedTransforms=false` and passes it to `tablingSheet`, its
  JSDoc a line beside `transforms`.

#### `scripts/character-sync.mjs` and `scripts/creature-sync.mjs` (layer 5)

- **`noteTransformReader`** (`scripts/character-sync.mjs:302-306`) compares the format before with
  `transformFormat(campaignId)`, as `noteSummonReader` does (`:236-239`): an answer to a heartbeat
  that changes the number, 1 to 2 or back, sends the campaign's sheets and its companions' again
  (`sendSheetsAgain`); a hello's are sent after it anyway. Its JSDoc says so.
- **`seatSheet`'s terms** (`:594-612`) gain
  `namedTransforms: transformFormat(campaign.id) >= SET_FORMAT`; the import at `:8` gains
  `SET_FORMAT` and `transformFormat`.
- **A companion's terms** (`scripts/creature-sync.mjs:336-351`) gain the same
  `namedTransforms`, passed to `characterSheet` at `:350`; its import at `:8` likewise. Its
  `transforms` stays 1: a companion's is never `choosable` (Q8, item 177).

#### `scripts/command-rolls.mjs` (layer 6, Commands)

- **`:1068` goes:** `if ( command.by === "gm" ) return "by";`. A listing from the Gamemaster's seat
  is checked and answered as a player's, from the campaign's "Summoned creatures come from". Its
  JSDoc (`:1056-1066`) says instead: listed for its player or, since 0.62.0, the Gamemaster, each
  choosing the creature; a companion's is refused before, as one never takes it.
- **Nothing else in the module refuses a Gamemaster's chosen creature** ("What happens now"), so a
  use naming the creature chosen there is taken as a player's: placed from its card by U26's path
  for a summoning, and under Midi-QOL transformed as it's cast for Polymorph.

#### `scripts/constants.mjs` (layer 1) and `scripts/commands.mjs` (layer 6)

- **`COMPANION_UNTAKEN`'s JSDoc** (`scripts/constants.mjs:519-533`): "a summoning's creatures
  listed, which only a character's player chooses" becomes "a summoning's creatures listed, which
  are chosen for a character, not a companion (item 177)". The list itself doesn't change.
- **`rollFeatures`** (`scripts/commands.mjs:271-318`): `gmCreatures: true` after `transforms: true`
  in both returns (`:278`, `:317`), true whatever the rolls, as `summons` and `transforms` are. Its
  JSDoc (`:208-262`) gains "And since 0.62.0, last, `gmCreatures`, always true: the creatures of a
  summoning or transformation by Challenge Rating are listed for the Gamemaster's seat too, and the
  creature chosen there taken"; its return type (`:264-269`) gains `gmCreatures: boolean`. `cast`
  and `area` add `asIsTargets` and `areaCheck` after it, in that order (README.md, "Lanes").
- **A Gamemaster's listing's result** carries `messages: []`, as every Gamemaster's result does
  (`withMessages`, `scripts/commands.mjs:997-1000`): a listing makes no message. The app ignores it
  there; nothing changes for it.

#### What doesn't change in the module

- `command-uses.mjs:167` and `command-summon.mjs:184` read `transformReader` as a yes or no, as
  before: `set` and `form` change what the sheet says, not what a use takes.
- `prepareUse`'s use of a transformation, `transformChoice` and the card's flags: untouched.
- `PROTOCOL_VERSION` stays 2 (`scripts/constants.mjs:16`); `module.json` is never edited.

### The app

#### Types, schemas and constants

- **`TRANSFORMS` goes 1 to 2** (`src/constants/sending-stone.ts:458`), its JSDoc gaining "from
  module 0.62.0, at 2, a transformation into set creatures said (`set`) and the creature of one used
  as it is named (`form`)". `FEATURES` reads it (`src/constants/features.ts:123`).
- **`SheetTransform`** (`src/types/sending-stone.ts:1002-1006`) gains `set?: true`; **`SheetUse`**
  (`:818-871`) gains `form?: string` beside `inFoundry` (`:857`), each with its doc line.
- **`transformSchema`** (`src/schemas/sending-stone.ts:350-367`) gains
  `set: z.literal(true).optional().catch(undefined)`, as `choosable` and `atOnce`; **`useSchema`**
  (`:509-564`) gains `form: leftOut(z.string().trim().min(1).max(200))`, beside `inFoundry`: a
  malformed one is left out and the use reads as today.
- **The hello:** `HELLO_ROLL_FLAGS` (`src/utils/hello-features.ts:25-42`) gains `'gmCreatures'`
  after `'moreTargets'`, and the hello schema a line after `moreTargets` (`:1814`):
  `gmCreatures: z.boolean().optional().catch(false)`, commented "From module 0.62.0: whether the
  Gamemaster's seat lists a summoning's or transformation's creatures and the creature chosen there
  is taken". It lands in `Campaign.rollFeatures` (`:97-99`) with no migration. It isn't added to
  `ROLL_FEATURES` (`src/constants/sending-stone.ts:207`): nothing at the player's seat reads it.

#### Item 150: the picks and the tray

- **`transformPicks`** (`use-picker/utils.ts:486-497`): the tray's name is the creature chosen, else
  the way's label where `transform.set` or `atOnce`:
  `creature?.name ?? (transform.set || atOnceOf(transform) ? label : undefined)`. Its JSDoc says
  "or, where it transforms into set creatures (`set`, from module 0.62.0) or the game transforms its
  targets as it's cast, the way's, which is then one set creature's".
- **`transformPresets`** (`:463-477`): where `transform.set`, it returns `creature`, the label of
  the first way offered at the level, `transformLabelAt(profile, level)`
  (`src/features/sheet/utils/transforms.ts:40-46`); its return type widens to
  `Pick<Picked, 'slot' | 'transform' | 'creature'>`. `withPresets`
  (`src/features/sheet/components/character-pane/use-picking.ts:143-155`) merges it as today, so
  `transformingOf` names it (`character-pane/utils.ts:325-341`, unchanged).
- **`form` to the tray:** a new pure util beside `finishingOf`, `formOf(use)` in
  `src/features/sheet/components/action-entry/utils.ts` (after `:213`): `use.form` where the use is
  a transformation marked `inFoundry`, else `undefined`. `makeUse`
  (`use-picking.ts:93-112`) passes `creatureFor(action, picked) ?? formOf(action.activity)` as
  `logUse`'s `creature` (`src/features/rolling/hooks/use-sheet-roller.ts:563-583`, unchanged).
  `LocalUse.creature` (`src/types/roll.ts:987-991`) is read by the tray only with `placing` (a
  summoning's, `tray-words.ts:496-498`), which a transformation never has; its doc gains "or from
  module 0.62.0, the one creature a transformation used as it is turns into, such as "Wolf"".
- **`finishingWords(finishing, role, creature?)`** (`tray-words.ts:528-538`): for `'transform'`
  with a creature, it returns

  ```ts
  const into = `the targets into ${articled(creature)}`
  return ` · ${seatWords(role).transforms} ${into} from its card in Foundry`
  ```

  and without one, today's `transformsFromCard`. `usedAt` (`:481-503`) passes `roll.creature`.
  `articled` (`src/utils/wild-shape.ts:158-160`) is `articleOf` (`src/utils/articles.ts:22`) with
  the name, as the tray's "into a Wolf" already uses (`:515`). No new seat word:
  `seatWords(role).transforms` is "your Gamemaster transforms" or "you transform"
  (`src/utils/seat-words.ts:13`, `:41`).

- **Unchanged:** `transformingWords` (`:511-521`) already says " · your Gamemaster transforms
  Gorrak into a Riding Horse from the card" once `into` is filled; a transformation by Challenge
  Rating with none chosen, and any without `set`, `atOnce` or `form` (an older module), reads as
  today.

#### Item 135: who lists, the gate, and the rolls shown

- **The gate rule, in data.** `RollKindInfo` (`src/types/roll.ts:689-725`) gains
  `gmWith?: 'gmCreatures'`, "the hello's flag from which the Gamemaster sends it after all"; the
  `summonCreatures` entry (`src/constants/roll-kinds.ts:54-61`) gains `gmWith: 'gmCreatures'` and
  keeps `gm: false` (an older module refuses it), its comment saying "from module 0.62.0, the
  Gamemaster's too, where its hello says `gmCreatures`". So `GM_UNSENT` doesn't change, and the
  kind info stays in one place, as `RollKindInfo`'s doc asks (`src/types/roll.ts:680-688`).
- **One rule beside `GM_UNSENT`:** a new `gmSends(kind, rollFeatures)` in
  `src/utils/requests/commands.ts`, after `:23`: true for a kind not in `GM_UNSENT`; for one in it,
  true only where its `gmWith` is among the campaign's stored `rollFeatures`. `rollGate`
  (`src/utils/requests/gate.ts:36-37`) refuses a Gamemaster's roll where
  `!campaign?.rollFeatures.includes('gmRolls') || !gmSends(input.kind, campaign.rollFeatures)`,
  where the left side being false has narrowed `campaign` (`gate.ts:27` takes it `| null`);
  `seatRolls` (`src/utils/table-seat.ts:56`) keeps
  `kinds.filter(kind => gmSends(kind, campaign?.rollFeatures ?? []))`, as it takes `campaign`
  optional and nullable (`:40`) and `made` (`:51`), though it implies a campaign when it runs,
  narrows nothing for tsc. Both read the stored list, not `availableRollFeatures`, which filters by
  `ROLL_FEATURES`. Their comments (`gate.ts:31-34`, `table-seat.ts:30-36`) gain the exception.
- **In the same commit, `gmRollsOf`** (`src/db/table.ts:66-77`) adds
  `kind: { not: 'summonCreatures' }` to its filter, its JSDoc "but a listing of a summoning's
  creatures, which is no roll and is the Gamemaster's own to choose from (module 0.62.0)". All four
  readers (`table.ts:165`, `:557`; `companions.ts:127`, `:200`) take it; one query each, as today,
  and its rows are already few.
- **Who lists** (`character-pane.tsx:96-105`): `choosesCreatures` becomes
  `!creature && (role === 'player' || table.takes('summonCreatures'))`. At the Gamemaster's seat
  `table.takes('summonCreatures')` is true only where `seatRolls` kept the kind, that is where the
  hello said `gmCreatures`. Its comment says so. `readCreatures` (`:173-176`) and `seatedSheet`
  (`:102-105`) follow it unchanged, so under Midi-QOL a transformation by Challenge Rating keeps its
  Cast at the Gamemaster's seat with the list, and with an older module is used in Foundry there,
  as today. `transformUsableAt`'s JSDoc (`src/features/sheet/utils/transforms.ts:93-97`) drops
  "whose creature only its player chooses here" for "at a seat that lists no creatures".
- **The checks of the listing** (`checkSummonCreatures`, `src/utils/requests/checks.ts:419-439`)
  and of a creature chosen (`checkSummon`, `checkTransform`,
  `src/utils/requests/check-linked.ts:138-190`) read the sheet's `choosable`, not the seat, and the
  result's view (`src/utils/requests/views.ts:68-69`) any seat's: unchanged.

#### Q6's words, at the Gamemaster's seat only

Pure utils in `src/features/sheet/components/use-picker/utils.ts`, each taking the seat
(`SeatRole`), read through `useTableRole()` (`src/hooks/use-table-api.ts:22`), as `summon-go.tsx`
and `summon-creature-list.tsx` already read it:

- **A new `creatureRowWords(role)`**, beside `summonLine` (`:583-586`), returning
  `{ empty, drop }`: at the player's, today's "Your Gamemaster chooses in Foundry." and "Let your
  Gamemaster choose"; at the Gamemaster's, "Or leave it to Foundry." and "Clear".
- **`SummonCreatureRow`** (`summon-creature-row.tsx`, `'use client'`, one export): calls
  `useTableRole()`; its default `empty` (`:25`) and the ×'s `aria-label` (`:62`) come from
  `creatureRowWords(role)`. No `title` is added, as today's has none. `SummonChoices`
  (`summon-choices.tsx:59-65`) passes nothing new.
- **`transformCreatureWords(atOnce, choosing, role)`** (`:605-613`): a seat that can't list keeps
  "You choose in Foundry from the card."; as it's cast, "Choose the creature: the game transforms
  them as it’s cast." at both seats; otherwise `creatureRowWords(role).empty`. `TransformChoices`
  (`transform-choices.tsx:42`) calls `useTableRole()` and passes it.
- **`noCreatureWords(atOnce, role)`** (`:621-626`): at the Gamemaster's, "Nothing fits: choose in
  Foundry.", as it's cast or not; at the player's, today's two. `Choices`
  (`choices.tsx:241`) passes the `role` it has (`:130`).
- **The player's words don't change**, and no prop is added to a component.

#### Help

`src/features/help/constants.ts:53`, the Gamemaster's words, from its third sentence on, become the
player's form (`:52`) in the Gamemaster's words:

> A transformation such as Polymorph, where it has Cast, is cast from here too: choose its form
> and, by Challenge Rating, its creature (Sending Stone 0.62.0 or later; before it, in Foundry),
> and you transform them from the card, or under Midi-QOL the game as it’s cast.

The version in brackets, as Help's switches name theirs ("Sending Stone 0.32.0 or later",
`constants.ts:260`), keeps it true with an older module, since Help isn't told this one
(`helpSections`, `src/features/help/utils.ts:37-56`). The sentences before it are `cast`'s to
change (item 174); see "Overlaps".

#### Not changed by this area in the app

`transformLine`, `summonLine` and `creaturesFailedWords`. `inFoundryNote` and `seat-words.ts` are
`cast`'s to change (Q12's words, `finishes`, `placesByHand` dropped), and `seat-words.ts` `area`'s
too (`canCheck`); this area reads `seatWords(role).transforms` as it stands.

## The data flow

1. **The features answer.** The app answers `transforms: 2` (`FEATURES`). The module's
   `noteListenerFeatures` (`scripts/commands.mjs:421-425`) calls `noteTransformReader`, which keeps
   2 and, on a heartbeat whose number changed, sends the sheets again.
2. **The sheet.** `seatSheet` and the companions' build pass `namedTransforms: true` (format 2 or
   more); `describeUse` sends `transform.set: true` on a transformation into set creatures, and
   `form: "Wolf"` on one used as it is that turns into one creature only.
3. **The app reads it** through `transformSchema` and `useSchema`. The picker's
   `transformPicks`, or with nothing asked `transformPresets`, put the way's label in
   `picked.creature`; `transformingOf` makes it `into`; `transformingWords` says "into a Riding
   Horse". A marked use's `form` goes through `formOf` to `LocalUse.creature`, and
   `finishingWords` says "into a Wolf from its card in Foundry".
4. **The hello.** The module's hello says `gmCreatures: true`; the app's hello schema keeps it, and
   `Campaign.rollFeatures` stores it.
5. **The Gamemaster's seat.** `seatRolls` keeps `summonCreatures` among its kinds (`gmSends`), so
   `table.takes('summonCreatures')` and `choosesCreatures` are true on a character's own pane; the
   picker lists through `readSummonCreatures`
   (`src/features/rolling/hooks/use-table-rolls.ts:663-688`) at the seat's API.
6. **The listing is sent.** `rollGate` lets it through (`gmSends`); the request is stored with
   `role: 'gm'`, which `toCommand` (`src/utils/requests/commands.ts:26-36`) sends `by: "gm"`.
   `gmRollsOf` leaves it out of what Alice is shown.
7. **The module answers it.** `checkCommand` takes `by: "gm"`
   (`scripts/command-rolls.mjs:316`); `checkSummonCreaturesCommand` no longer refuses it;
   `runSummonCreaturesCommand` lists from "Summoned creatures come from"; the result, with
   `messages: []`, goes back, and the picker shows the creatures.
8. **The use.** The Gamemaster's use names `summon.creature` or `transform.creature`, and is made
   as a player's: the card flagged and placed from it, or under Midi-QOL transformed as it's cast.

## The words

The Gamemaster's seat says "you"; the player's "your Gamemaster". Curly apostrophes as the app
writes them. As README.md's table has them:

| Item | Where                                                     | At the player's seat                                                          | At the Gamemaster's seat                                         |
| ---- | --------------------------------------------------------- | ----------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| 150  | The tray, a set creature, at a target                     | "your Gamemaster transforms Gorrak into a Riding Horse from the card"         | "you transform Gorrak into a Riding Horse from the card"         |
| 150  | The tray, a set creature, at no one                       | "your Gamemaster transforms the targets into a Riding Horse from the card"    | "you transform the targets into a Riding Horse from the card"    |
| 150  | The tray, a transformation used as it is, with `form`     | "your Gamemaster transforms the targets into a Wolf from its card in Foundry" | "you transform the targets into a Wolf from its card in Foundry" |
| 135  | Creature line, none chosen                                | unchanged ("Your Gamemaster chooses in Foundry.")                             | "Or leave it to Foundry."                                        |
| 135  | The ×'s `aria-label`, no `title`                          | unchanged ("Let your Gamemaster choose")                                      | "Clear"                                                          |
| 135  | No creature fits                                          | unchanged                                                                     | "Nothing fits: choose in Foundry."                               |
| 135  | Before a choice, where the game transforms as it's cast   | unchanged                                                                     | "Choose the creature: the game transforms them as it’s cast."    |
| 135  | A seat that can't list (an older module)                  | not shown                                                                     | "You choose in Foundry from the card." (unchanged)               |
| 135  | Help, the Gamemaster's paragraph, from its third sentence | unchanged                                                                     | the paragraph quoted under "Help", above                         |

Each tray line follows "Cast at the table" or "Used at the table", after " · ", as today.

## Protocol and older versions

`release.md` holds the whole list and the CHANGELOG lines. Seats' entries, each as "Since
module 0.62.0" where the thing is described, and as an entry under "Additions within protocol 2"
after the entry for 0.60.0 (`PROTOCOL.md:1944`, `:2969-2980`), are written with the code (module
CLAUDE.md §9):

- **`set`** in the transformation's table (`PROTOCOL.md:680-697`): `true` on one into set creatures,
  dnd5e's or Midi-QOL's own, to a listener that answers `"transforms": 2` or more; left out
  otherwise, never `false`.
- **`form`** in "Uses finished in Foundry" (`PROTOCOL.md:3857-3876`) and the activity's table
  (`:523`): the name of the one creature a transformation used as it is turns into, where every
  profile names the same one, to a listener that answers `"transforms": 2` or more.
- **`transforms` 2** in the features row (`PROTOCOL.md:24`): a heartbeat's answer that changes the
  number has the campaign's sheets, and its companions', sent again, as `summons`' does.
- **`gmCreatures`** in the hello's rolls row (`PROTOCOL.md:1437`), after `transforms`.
- **A listing from the Gamemaster** in "Choosing the creature" (`PROTOCOL.md:3797-3830`): `"by"`
  for the Gamemaster's goes from its refusals (`:3823-3824`); the Gamemaster's listing is answered
  as a player's, its result with `messages`, and their use's creature is taken; a companion's stays
  refused (`"of"`). The listing's kind row (`:3012`) says so.

**An older app** (no `transforms` 2, no `gmCreatures` in its flags) is sent no `set` and no
`form`, byte for byte as today, and sends no Gamemaster's listing: its gate refuses the kind and its
seat doesn't list. A heartbeat answer that turns 2 on or off resends the sheets.

**An older module** (no `gmCreatures`, refusing `by` `"gm"` with `"by"`): the app's Gamemaster
seat doesn't list (`gmSends` false, `choosesCreatures` false), keeps "You choose in Foundry from
the card." and, under Midi-QOL, uses such a transformation in Foundry; the tray, with no `set` or
`form`, reads as today. A module 0.62.0 answering an app that says `transforms: 1` sends neither.

## Calls made in planning

- **`set` and `form` are gated on the app's `transforms` format, not on a new features key:**
  README.md fixes `transforms` 2 as their gate. The readers become a Map, as `summons`' did for its
  format 2.
- **A tabling term of its own** (`namedTransforms`), rather than reading `tablingTransforms`: that
  one is the seat's level (a companion's is built at 1), and `set` must reach companions and Cast
  rows alike.
- **`form` from every profile**, not only those offered at some level: simpler, and never names a
  creature a level could change. A transformation with a profile named for one creature and
  another for a second names none (README.md, Open points).
- **The tray names a set creature by the way's label**, as the Form row and Midi-QOL's `atOnce`
  already do (`transformPicks`), and `form` by the creature's name, as README.md says. They agree
  where a profile has no name of its own (`transformLabel`, `scripts/sheet-transform.mjs:224-235`).
- **`form` rides `LocalUse.creature`**, which a transformation never otherwise sets, rather than a
  new field: one fewer field, and the tray reads it only beside `placing` or `finishing`.
- **The gate's exception lives in `ROLL_KIND_INFO`** (`gmWith`), not as a kind named in
  `gmSends`, as `RollKindInfo` keeps what the app knows of a kind in one place.
- **`gmCreatures` stays out of `ROLL_FEATURES`:** only the gate and the seat read it, from the
  stored flags, as `gmRolls` is read there.
- **Help gets a version in brackets**, Help's own style, because `helpSections` isn't told the
  module's version for this; without it, the paragraph is untrue with modules 0.58.0 to 0.61.0.
- **Q6's words reach `SummonCreatureRow` through `useTableRole()`**, which the picker's leaves
  already call, rather than new props.

## Commits, in order

Lane 2, `seats` first, module then app (README.md, "Lanes and order of work"). Each module commit
passes the guard (`node test/import-layers.mjs`); each app commit passes Jest, `tsc` and ESLint
alone.

**The module:**

1. `feat(transforms): say a set creature, and name a used-as-is one's (item 150)`:
   `sheet-transform.mjs` (the Map, `transformFormat`, `SET_FORMAT`, `set`, `setCreatureOf`),
   `sheet-rolls.mjs`, `sheet.mjs`, `character-sync.mjs`, `creature-sync.mjs`; `transforms.mjs`'
   cases T1 and T2; PROTOCOL.md's `set`, `form` and `transforms` 2; `test/harness-all.sh`'s
   comment above `transforms`' run (`:162-166`) gaining "Since module 0.62.0" with `set` and
   `form`.
2. `feat(summons): the Gamemaster lists and chooses the creature (item 135)`:
   `command-rolls.mjs:1068` gone and its JSDoc, `COMPANION_UNTAKEN`'s JSDoc, `rollFeatures`'
   `gmCreatures`; `summons.mjs` U24's row and the new U29, `transforms.mjs` T3's row and the new
   T10; the ten key-order lines; PROTOCOL.md's `gmCreatures` and the Gamemaster's listing; the
   comments above `summons`' and `transforms`' runs (`test/harness-all.sh:140-145`, `:162-166`)
   gaining the Gamemaster's listing.

**Paired with module commit 2, in the app,** landing with it (README.md, "Lanes and order of work"):
`test(e2e): the hello's gmCreatures, in its place (item 135)`: `e2e/summons-e2e.mjs:368-374`,
`e2e/companionsaves-e2e.mjs:223-224` and `e2e/laterdice-e2e.mjs:334-336` put `gmCreatures` right
after `transforms`, where the module is the current one, with their messages and "Changed on
purpose" lines. Jest, `tsc` and ESLint don't move. Its lander runs the eight e2e runs README.md
names there (`summons` and `companionsaves` plain, `MIDI=1` and `DND5E6=1`, `laterdice` plain and
`MIDI=1`), with the module at commit 2.

**The app:**

1. `feat(transforms): the tray names a set creature, and one used as it is (item 150)`:
   `TRANSFORMS` 2; `set` and `form` in types and schemas; `transformPicks`, `transformPresets`,
   `formOf`, `makeUse`, `finishingWords`; their Jest; the features answer's pins; the e2e checks it
   breaks (below).
2. `feat(summons): the Gamemaster's seat chooses the creature (item 135)`: `HELLO_ROLL_FLAGS` and
   the hello schema; `gmWith`, `gmSends`, `rollGate`, `seatRolls` and `gmRollsOf` together;
   `choosesCreatures`; Q6's words; Help; their Jest; the e2e checks it breaks (below), the four
   checks of the stored `rollFeatures` among them.

Changed on 2026-12-17 to match the build: beyond what the lane wrote above. The module: T1 also
checks Brakka's companion sheet as each format changes, `set` at 2 and nothing at 1; T2 also checks
dnd5e's Wild Shape row's form, "Wolf", and Shape of the Lost, used in Foundry with no form under
dnd5e as its one creature isn't found, and with no row under Midi-QOL; T3 also checks that a
companion's listing sent by the Gamemaster is refused `"of"`; U29 sets Thorin's 3rd-level slots to 1
before its cast, as under Midi-QOL all of them are spent by the end of U26; and PROTOCOL.md's hello
row moved "last," from `transforms` to `gmCreatures`, which at landing went before cast's
`asIsTargets`, so "last," stayed with `asIsTargets` until area's `areaCheck` took it. The paired app
commit's `summons-e2e.mjs` checks `rolls.gmCreatures === true` too. The app: `BridgeFeatures.rolls`
gains `gmCreatures?: boolean` (`src/types/sending-stone.ts`), which `HELLO_ROLL_FLAGS` needs, as it
filters that type's keys; `use-picker.test.tsx` covers the Gamemaster's seat in two places, a
summoning case and a transformation `it.each`; and `summons-e2e.mjs` part 9's flipped check at the
Gamemaster's seat reads Choose…, the Creature row's words and the legends. There were three app
commits where two were planned: 4ba19fb updated six routes-golden snapshots that record
`gmRollsOf`'s new filter, and folded into app commit 2 at landing. A fix, ffa55ba, moved the set row
and the "a way neither set nor made as it's cast" row out of Polymorph's table in
`use-picker/utils.test.ts` to Shapes of the Pack's Wolf, with and without `set`, and folded into app
commit 1. Landed: the module's c7e5bd3 and 8f883eb, the paired app commit 9d6f5d9, and the app's
b7eb0b4 and b651b29.

## Tests

### The module harness, under dnd5e 5.3.3 and 6.0.5

No new harness: "58 harnesses, 144 runs" (`test/README.md:4`) doesn't change for seats.
`transforms.mjs` runs four times (`test/harness-all.sh:167`: "X=1 SLIM_CHECK=1", "MIDI=1
SLIM_CHECK=1", "X=1 DND5E6=1 SLIM_CHECK=1", "MIDI=1 DND5E6=1"), and `summons.mjs` four
(`:146`, the same four). Every case below runs in all four but where it says MIDI; SLIM_CHECK
checks each sheet with `set` and `form` slims and expands back.

- **`transforms.mjs` T1 (`:385-419`):** a new answer, `SETS = { ...OLDER, transforms: 2 }`, beside
  `READS` (`:293`); Ashlands answers it. `noteTransformFormat` returns the format before (a 2
  after a 2). A heartbeat that turns Mirkwood from 1 to 2 resends Thorin's sheet, with Shapes of
  the Pack's `set` and, under dnd5e, Shape of the Wolf's `form: "Wolf"`; one from 2 to 1 resends
  it without either. The hello line (`:397`) says `gmCreatures`, true, last, from commit 2.
- **`transforms.mjs` T2 (`:423-454`):** at 2, Shapes of the Pack's transform and Beast Shapes'
  have `set: true` (dnd5e's own, and under MIDI Midi's own with `atOnce`); Polymorph's has none (by
  Challenge Rating), nor, under dnd5e, have Brakka's Polymorph and the staff's Cast row, both
  Polymorph's and both Foundry's under MIDI (`:448-452`). Brakka gains a Shapes of the Pack of his
  own, in his `gear` (`:233-236`, `packShapesItem({ id: 'brakkaPack00000' })`): his sheet, built
  at 1 (`choosable` false), still says `set`, so `namedTransforms` is never worked out from
  `tablingTransforms`. Under dnd5e, Shape of the Wolf, marked `inFoundry`, has `form: "Wolf"`.
  Two new fixtures of Thorin's, made inline from `packShapesItem` and `oneFormItem` as Shapes Kept
  is (`:201-204`), so `transform5e.mjs`, which the app's e2e imports, doesn't change:
  - **Shapes Apart,** the Wolf to the 2nd alone and the Riding Horse from the 3rd, so one creature
    at every level: under dnd5e, marked `inFoundry` (`usedAsIs`, `sheet-rolls.mjs:612-617`) and
    never `form`, as its two profiles name two creatures; under MIDI, a transform block with `set`
    and `atOnce`.
  - **Shape of the Lost,** one profile whose creature isn't in the compendium: under dnd5e, marked
    as today (`usedAsIs` counts dnd5e's profiles, not the ones found), and no `form`.
- **`transforms.mjs` T3 (`:458-489`):** the listing `by: 'gm'`, from Thorin: done, the same
  creatures as his player's at the 4th, with `messages: []`; Brakka's stays refused.
- **A new T10, the Gamemaster's transformation:** under dnd5e, Polymorph cast `by: 'gm'` with the
  Wolf at Gorrak: done, its card flagged with the profile and the Wolf, as T4's. Under MIDI (the
  runs "MIDI=1 SLIM_CHECK=1" and "MIDI=1 DND5E6=1"), Polymorph `by: 'gm'` with the Wolf transforms
  Gorrak as it's cast, as T7's (`:659-694`), its result with `messages`.
- **`summons.mjs` U24 (`:1400-1444`):** the Gamemaster's row, `{ by: 'gm' }` (`:1409`), leaves
  the refusals; its title and `ok` drop "the Gamemaster's (by)". The companion's row stays.
- **A new U29, the Gamemaster's summoning:** Conjure Animals listed `by: 'gm'` at the 3rd: done,
  the Beasts of U22, nothing written; then cast `by: 'gm'` with the Brown Bear: done, its card
  flagged with it and placed from it as U25 and U26 have the player's. Under MIDI too.
- **The ten key-order lines,** each gaining `gmCreatures` after `transforms`: `rolls.mjs:209`,
  `:310`, `:311`, `:1282`; `companion-saves.mjs:324`; `later-dice.mjs:760`; `summons.mjs:518`;
  `targets.mjs:975`; `transforms.mjs:397`; `typed.mjs:888`. `alone.mjs:589` doesn't change.

**Proofs for the reviewer**, each failing the case named: put `:1068` back (U29, T3, the two that
send a listing `by: 'gm'`: U24 keeps no Gamemaster's row, and T10's use, its creature named, is
never asked of `checkSummonCreaturesCommand`); refuse `"by"` in `transformChoice` where a use
`by: 'gm'` names its creature (T10, which pins the Gamemaster's use with a creature instead); send
`set` at format 1, or whatever the format (T1's "at 1, no set and no form", as T2 runs at 2
alone), or for `"cr"` (T2); name `form` from the first profile alone (T2's Shapes Apart); compare
yes or no in `noteTransformReader` (T1's 1 to 2); leave `gmCreatures` out of one return (T1 and
the key-order lines).

### Jest, colocated

- **`src/schemas/sending-stone.test.ts`:** `set` kept, and anything but `true` dropped; `form`
  kept, trimmed, and an empty or over-long one left out with the use kept; the hello's
  `gmCreatures` kept, and anything but a boolean read as `false`.
- **`src/utils/hello-features.test.ts` (`:23-31`):** the flags' order ends `moreTargets`,
  `gmCreatures`.
- **`src/app/api/events/route.test.ts:115`** and the routes golden
  (`src/__tests__/golden/__snapshots__/routes.golden.test.ts.snap:15990`, `:16036`):
  `transforms: 2`, "Changed on purpose (item 150)".
- **`use-picker/utils.test.ts`:** `transformPicks` with `set` names the label, without `set`,
  `atOnce` or a creature names none; `transformPresets` with `set` names the first way's label at
  the level, without none; the `transformCreatureWords` table (`:297-300`) gains the seat, with the
  Gamemaster's "Or leave it to Foundry."; new tables for `creatureRowWords` and `noCreatureWords`
  at both seats.
- **`action-entry/utils.test.ts`:** `formOf` on a marked transformation with `form`, without, and
  on a marked summoning (none).
- **`src/features/rolling/utils/tray-words.test.ts` (`:245-265`, `:310-345`):** a marked
  transformation with a creature at both seats, "… the targets into a Wolf from its card in
  Foundry", and an Owl's "an"; the rows without one unchanged. The `set` path needs no new tray
  row: `transformingWords` with `into` is pinned at `:327`.
- **`use-picker.test.tsx`:** the Gamemaster's seat with the list (`seat: GM`, reading): "Or leave
  it to Foundry.", Choose…, a creature chosen, the × named "Clear", and none fits' "Nothing fits:
  choose in Foundry."; the case at `:3027-3041` (`reads: false`) stays as it is, an older module.
  The player's cases (`:2534`, `:2622`, `:2873`, `:2895`, `:2917`, `:2976-2995`, `:3066`) don't
  change.
- **`src/utils/requests/commands.test.ts`:** `gmSends` for a kind outside `GM_UNSENT`, for
  `summonCreatures` with and without `gmCreatures`, and for another `GM_UNSENT` kind with
  `gmCreatures` (still refused).
- **`src/utils/requests/gate.test.ts` (`:79-103`):** the listing at the Gamemaster's seat taken
  where `rollFeatures` holds `gmRolls` and `gmCreatures`, refused with `gmRolls` alone;
  "Changed on purpose (item 135)" on the title.
- **`src/utils/table-seat.test.ts`:** the Gamemaster's `rollsToTable` holds `summonCreatures` with
  `gmCreatures` stored, and not without.
- **`src/constants/roll-kinds.test.ts` (`:149-155`):** unchanged (`summonCreatures` keeps `gm`); a
  row for `gmWith`, `['summonCreatures']`.
- **`src/db/table.test.ts`** (`:1017+`, its `finds` at `:1010-1015` gaining `not`): the player is
  shown none of the Gamemaster's `summonCreatures`, and the filter asked holds
  `kind: { not: 'summonCreatures' }`.
- **`src/features/help/utils.test.ts` (`:384-432`):** the Gamemaster's part (`:429`) pinned anew,
  "Changed on purpose (item 135)".
- **`src/features/sheet/__tests__/transforms.integration.test.tsx`:** the seat table (`:72-98`)
  gains a row, the Gamemaster's without `summonCreatures` among the kinds, 0 Cast Polymorph, while
  the Gamemaster's with it now has 1, "Changed on purpose (item 135)"; Shape of the Wolf's fixture
  (`:162-176`) gains `set: true` and its words (`:296`) read "Used at the table · your Gamemaster
  transforms the targets into a Wolf from the card", "Changed on purpose (item 150)"; and one case
  of a marked Shape of the Wolf with `form`, "Used at the table · your Gamemaster transforms the
  targets into a Wolf from its card in Foundry".

**Proofs for the reviewer:** drop `gmWith` from `gmSends` (gate, commands, table-seat); drop the
`kind` filter (table); drop the Gamemaster's clause from `choosesCreatures` (integration); drop
`creature` from `transformPresets` (integration); drop `creature` from `finishingWords`
(tray-words); swap the seats in `creatureRowWords` (utils, use-picker).

### The e2e

`e2e.md` names every part, flip and want. A change that breaks an existing check lands with its area
(README.md, "Lanes"), so seats' commits change these, as `e2e.md` words them:

- **The module's `gmCreatures`** breaks the hello's own key order in `summons` part 1,
  `companionsaves` and `laterdice` (`e2e/summons-e2e.mjs:368-374`,
  `e2e/companionsaves-e2e.mjs:223-224` and `e2e/laterdice-e2e.mjs:334-336`), for the current module:
  those three gain it right after `transforms` in the app commit paired with module commit 2,
  landing with it. **The app's `HELLO_ROLL_FLAGS`** then keeps it, as the app keeps each of its
  flags a hello says `true` (`src/utils/hello-features.ts:97-99`), which breaks the four checks of
  the stored `rollFeatures`, whole (`e2e/uses-e2e.mjs:507-508`, `e2e/midi-e2e.mjs:331`,
  `e2e/prompts-e2e.mjs:181` and `:356`): each gains `gmCreatures` last, after `moreTargets` in
  `HELLO_ROLL_FLAGS`' order (the two in `prompts-e2e.mjs` end `companionPrompts` and
  `gmRollMessages`, with no `moreTargets`), in app commit 2. Seven checks in all; `cast` and
  `area` add their keys to the same seven the same way.
- **`TRANSFORMS` 2** breaks part 1's `answer.features?.transforms === 1` (`:373`).
- **Item 135** flips `summons` part 9's Gamemaster's seat (`:861-871`: today no Choose…) for the
  current module; `SKEW=058` keeps today's check.
- **Item 150** flips part 11's tray (`:1032-1033`) to "Cast at the table · your Gamemaster
  transforms the targets into a Riding Horse from the card"; part 11 doesn't run under `SKEW=058`.
- **Item 150's `form`** flips `uses`' Shape of the Wolf (`e2e/uses-e2e.mjs:2314`, the plain run) to
  "Used at the table · your Gamemaster transforms the targets into a Wolf from its card in
  Foundry"; the e2e lane gives it today's words under its new `SKEW=059` run.
- **New parts** for 135 (a listing and a choice at the Gamemaster's seat, under `MIDI=1` too) and
  150's `form` are `e2e.md`'s, with the wants in `e2e/regress.sh`.

## Risks

- **"Clear" alone names an icon-only button.** Beside "Change the creature, Wolf", it reads
  well in the row, but a screen reader moving by buttons hears only "Clear". It's your word (Q6),
  kept; the row's legend "Creature" gives it its context.
- **A set profile's own name is what the tray says.** A homebrew profile named "Horse Form" reads
  "into a Horse Form". The same label is the Form row's today, so the two agree.
- **The Gamemaster's listing in the player's view.** Missed in one of `gmRollsOf`'s four readers,
  a listing would show as "Creatures listed" among the Gamemaster's rolls; all four take it from
  the one function, and the db test pins the filter.
- **The readers' Map** must forget a campaign whose app stops answering `transforms`, as today's
  Set does; T1's `[undefined, false]` row pins it.
- **Help's bracketed version** goes stale if Help is later told the module's version; then the
  bracket should go.
- **`form` on a marked use is only words:** nothing the module takes reads it, so a wrong name
  changes the tray, not the game.
- **T2's three new fixtures** add rows to Thorin's and Brakka's sheets. `transforms.mjs` reads
  those sheets only by `activityOf` and by the "no transform block to Mirkwood" check (`:398-399`),
  which a marked use, with no block, keeps; no case there counts a sheet's rows. Under MIDI, Shapes
  Apart is one more transformation cast from the app, which no case counts either.

## Overlaps with the other areas

- **`cast`:** the same `describeUse` (`scripts/sheet-rolls.mjs:1467-1492`) for its mark on any
  kind and `consumesSlot`/`heldAt`; `finishingWords` (`tray-words.ts:528-538`), whose summoning
  line cast changes to Q12's words while seats adds the transformation's creature; Help's
  `constants.ts:52-53`, whose second sentence is cast's (item 174) and third the Gamemaster's
  (seats). Seats lands first in lane 2; cast's app part rebases on it. Cast's `asIsTargets` lets a
  marked transformation carry picks; README.md's words give its `form` line "the targets" only.
- **`slots`:** waits on seats (lane order); both touch `use-picker/utils.ts`, and
  `src/constants/sending-stone.ts` (`FEATURE_SLOTS`), and the features golden lines.
- **`area`:** `areaCheck` goes after `asIsTargets`, after seats' `gmCreatures`, in both returns and
  the ten key-order lines.
- **`e2e`:** the parts above; the stand-ins' default version is theirs.
- **`release`:** PROTOCOL.md's list, the CHANGELOG's widened transform-Q1 clause. Item 177's text is
  written with this plan.

## Size

M, 2 to 3 days (README.md): the module's sheet side and readers half a day, the lifted refusal and
the hello an hour, the harness cases in four runs half a day; the app's tray and schemas half a
day, the gate, `gmRollsOf` and the pane half a day, Q6's words and Help a few hours, Jest and the
e2e checks it breaks half a day.
