# Batch 16, `imports`: items 69

Planned on 2026-12-08 (Eastern), from the module at 6ff963e (its main, module 0.59.0) and the app at
b3b1d5b, both on `claude/dazzling-dirac-m8cq54`. The module alone changes. Nothing a player or a
Gamemaster sees, sends or presses changes; it ships in module 0.60.0 with the batch. Every count
below was read at the module's head, not taken from the item: the module had 80 scripts when it was
written (2026-11-18, module 0.49.0) and has 92 now, with many exports more, and the head differs
from it in places, each said.

Some of what follows was tried in planning, on scratch copies of `scripts/` and of the guard, never
in the checkout: the guard's three changes, the seam's and `findLink`'s changes under the guard,
and loading `module.mjs` in Node with a few of Foundry's globals stubbed. The plan says where.

## The items

**Item 69, "Left over from the module's import cycle"** (app `ROADMAP.md:654-673`), found when item
24 untangled the module's import loop (module 0.48.0) by moving code without rewriting it. None of
it changes what the module does. In short:

- `summarizeCharacter` (`character-sync.mjs`) is called by nothing and could go.
- Twenty names are exported that nothing outside their script reads: eleven kinds' checks and
  `isKey`, `isOptional` and `isRolled` in `command-rolls.mjs`; `castFromItem`, `dnd5eEnchant`,
  `midiEnchantNow`, `workflowSettled`, `currentTargets` and `setTargets` in `command-uses.mjs`.
- `command-uses.mjs` imports two names it never uses, `DND5E_ACTIVITIES` and `ownDamageConfig`.
- Two things made to keep a script out of the loop no longer need to: `findLink`'s two `import()`
  in `command-links.mjs` could be plain imports, and the hello could read the open dice asks by a
  plain import in place of the slot `later-dice.mjs` fills (`registerDiceAsks`, `dice-plan.mjs`).
- The guard, `test/import-layers.mjs`, reads text, not syntax, and its header says what that
  costs: it reads only `.mjs` under `scripts/` and the import forms Node 22 reads (`import defer`
  and `import source` to be tried again when `.nvmrc` moves); it fails on some text that imports
  nothing (an import in a comment or JSDoc type, `import's` before a later apostrophe), answered
  by rewording; a failure can name the line of a comment above the import it means; its time grows
  as the square of the text in three ways, none near the module's scripts, one with a fix tried
  and not taken; and it doesn't check two of `CLAUDE.md`'s rules, kept by review alone: state
  written in one script, and nothing run as a script loads outside `module.mjs`.

**What the owner said of it:** only that it is in batch 16, set on 2026-11-30 among "the module's
tidy-ups" (app `ROADMAP.md:635-640`). The owner's file of words and answers says nothing more of it.

## What happens now

### At the table

Nothing of this shows. The hello's `diceAsks` (module `scripts/bridge.mjs:158`) lists a campaign's
open dice asks, and a link in a description rolls through `findLink`; both work. The guard runs
first in `npm test` (`package.json`'s `test`) and prints nothing when all is well.

### What item 69 named, read at the head

1. **`summarizeCharacter`** (`scripts/character-sync.mjs:542-550`) is still called by nothing, in
   the scripts, the harness or the e2e. Three more declarations are called by nothing at the head:
   `NOTE_KINDS` (`scripts/constants.mjs:503-510`, the note command's kinds, which no hello or check
   reads; `commands.mjs` runs `"note"` by name, `:1056`), `forgetWithheld`
   (`scripts/delivery-status.mjs:264-271`; a hello's delivery drops the withheld sheets itself,
   `:145`) and `settingsReader` (`scripts/foundry-settings.mjs:373-380`; the file reads its
   `readers` directly). What each uses stays used elsewhere (`rosterEntry` and `characterSheet` in
   `character-sync.mjs:561`, `:614`; `dropWithheld` at `delivery-status.mjs:145`).
2. **Exports.** Of the module's 909 named exports, 104 are read by no other script, no harness
   file (`test/`) and no e2e file (the app's `e2e/`, leaving out `e2e/.out`, the older modules), in
   40 scripts; 32 more are read only by the harness or the e2e, and stay. Of the item's twenty:
   - `command-rolls.mjs` exports 15 kinds' checks beside `checkCommand` (`:375` to `:1203`), four
     more than the item counted. 13 are read by nothing outside: `checkAskCommand :375`,
     `checkTextCommand :391`, `checkEndTurnCommand :707`, `checkUndoTurnCommand :720`,
     `checkTransferCommand :770`, `checkCoinsCommand :866`, `checkRemoveCommand :889`,
     `checkFavoriteCommand :915`, `checkDishCommand :1006`, `checkEffectCommand :1043`,
     `checkWildShapeCommand :1063`, `checkSummonCreaturesCommand :1103` and
     `checkPrepareCommand :1142`. `checkItemDamageCommand :1170` and `checkRechargeCommand :1203`
     are imported by the harness (`test/fvtt/summons.mjs:806`).
   - `isKey` (`:1283`) is now read: `command-summon.mjs:4` imports it. `isOptional :1302` and
     `isRolled :1331` are not.
   - `command-uses.mjs`'s six are all still unread (`castFromItem :428`, `dnd5eEnchant :821`,
     `midiEnchantNow :1380`, `workflowSettled :1491`, `currentTargets :1532`, `setTargets :1540`):
     the `setTargets` the harness calls are the stand-in canvas's and `midi-fake.mjs`'s own
     (`test/fvtt/later-dice.mjs:435`, `test/fvtt/midi-fake.mjs:291`). Five more there are unread
     too: `defaultAttackMode :578`, `defaultAmmunition :591`, `targetOf :631` (the e2e's
     `targetOf` is its own locator, `e2e/removals-e2e.mjs:209`), `legendaryRefusal :673` and
     `cardActivity :878`. So the item's two scripts hold 26 unread exports, where it counted 20.
   - The other 78 are in 38 scripts the item didn't count (the list is under "The plan").
3. **The two unused imports** are still there, and are the only ones in the module: read for every
   script, every name its import clauses bring in is used in its code but `DND5E_ACTIVITIES` and
   `ownDamageConfig` at `scripts/command-uses.mjs:21`. Both stay exported from `sheet-links.mjs`:
   `command-alone.mjs:16` and `sheet-texts.mjs:3` use them.
4. **`findLink`'s two `import()`** (`scripts/command-links.mjs:45-46`) load `sheet.mjs` and
   `sheet-texts.mjs` as it's called. They are still the module's only `import()`. The script's
   header (`:4-16`) says why: item 24 moved them unchanged out of `sheet-links.mjs`, where they had
   that script load the scripts that import it; from `command-links.mjs` (layer 6, Commands) they
   point down to layer 4 (Sheets). It is a script of its own for a second reason that stands: the
   harness wraps it to answer for descriptions it makes up (`test/fvtt/texts-hooks.mjs:8-29`).
5. **The open dice asks.** `dice-plan.mjs` (layer 1, Ground) holds a slot, the `let` named
   `diceAsksOf`, whose default answers `[]`, and `registerDiceAsks`, which fills it
   (`scripts/dice-plan.mjs:336-352`). `later-dice.mjs` (layer 6) fills it with its own
   `openDiceAsks` (`scripts/later-dice.mjs:8`, `:305`, `:1608-1613`) as `installLaterDice` sets
   up, on a Gamemaster's client under dnd5e 5 alone. Nothing in `dice-plan.mjs` reads
   `diceAsksOf`: its one reader is the hello, `bridge.mjs:20` and `:158`, in layer 7, which may
   import `later-dice.mjs` directly. Until it is filled, and under dnd5e 6, the slot answers `[]`;
   `openDiceAsks` answers `[]` there too, as no ask opens until `installLaterDice` has set up and
   its self-test passed (`asksNow`, `:1134-1139`, before `asks.set`, `:1176`), and a campaign
   whose app doesn't read asks gets none (`:1609`). `bridge.mjs` already loads `later-dice.mjs`,
   through `commands.mjs` (`:14`), so a plain import loads nothing that didn't load. Every other
   seam was checked and is still needed: `character-sync.mjs:150`, `combat-data.mjs:34`,
   `creature-sync.mjs:114-138`, `groups.mjs:28`, `wild-shape.mjs:124-143` and `dice-plan.mjs:200`
   (`registerLaterDice`) each stand below, or in a loop with, the script that hands the function
   over. So does `commands.mjs:899`'s `registerQueueSettled`, a list of listeners, not a seam,
   which `wild-shape-hooks.mjs` (layer 7) joins, as it imports `commands.mjs`.
6. **The guard** (`test/import-layers.mjs`, 548 lines) is as the item says, and its header already
   says each cost: what it reads and the four newer spellings it passes over (`:17-22`), the text
   that fails though it imports nothing (`:24-51`), the line a failure names (`:53-57`), and the
   three ways its time grows as the square of the text (`:232-241`). At the head it reads 92
   scripts (77 at item 24), 1.98 MB, and 608 imports between them, in about 0.02 seconds once Node
   has started (0.05 seconds with Node's start). `.nvmrc` still says 22 (this machine runs Node
   v22.23.5). Which square-time fix was "tried and not taken" isn't written anywhere that survives:
   the guard's commit 4c9bcec says only that two of the costs, a line of escaped quotes and the
   line count, were left as they were and said in the file.
   Tried in planning, on scratch copies:
   - **The comment's line.** A three-line import commented out with `//`, above a real braces
     import that reaches up, is read with the real one (`BRACES`, `:251`, takes the comment's `}`
     as part of a comment), so the failure names `scripts/config.mjs:2`, the comment, not the
     import at `:5-7`.
   - **The line counted from the top.** `lineOf` (`:316`) splits the text before each reading:
     10,000 `import("./constants.mjs")` in one script take 0.85 seconds.
   - **The newer spellings.** `import defer * as x from "./constants.mjs"`,
     `import source x from "./constants.mjs"`, `import.defer("./constants.mjs")` and
     `import.source(…)` are passed over: exit 0. Node 22 refuses all four as it parses, so none can
     be in a script that loads today.
   - **The two rules it doesn't check.** Neither is broken at the head. The only statements at a
     line's start in any script that aren't a declaration, an import or an export are
     `module.mjs`'s sixteen (`:40-44`, `:46`, `:74`, `:89-95`, `:98-99`); and loading
     `module.mjs` in Node with a stub `Hooks` records its 11 registrations and no other. The only
     exported state another script writes is `delivery-status.mjs`'s `status`, by `transport.mjs`
     (`:236`, `:566-583`), the exception `CLAUDE.md` §4 names; `endedForms`, `diceStatus`,
     `laterDiceStatus`, `midiPromptStatus` and `ending` are only read elsewhere.

### What the module's documents say of these now

- `CLAUDE.md:75-76`: "The module's only two, `findLink`'s in `command-links.mjs`, point down."
- `CLAUDE.md:81-82`: "Older ones are registered by the script that hands the function over, as
  it is set up, as `later-dice.mjs` calls `dice-plan.mjs`'s `registerDiceAsks`."
- `CLAUDE.md` §5 (`:93-100`) names neither: its "seam registrations" are `module.mjs`'s five, and
  `registerDiceAsks` was never one of them. It needs no change.
- `README.md:1497`, `command-links.mjs`'s row: "above the sheet and its texts, which it loads as
  it's called"; `README.md:1530`, `dice-plan.mjs`'s row, ends "and what lists a campaign's open
  dice asks for its hello, once `later-dice.mjs` registers it".
- `test/README.md:92`, the guard's row: true before and after.

## The plan

### At the table

Nothing changes. Every hello lists the same open dice asks, built by the same function; every link
rolls as before; nothing new is sent or taken.

### The module

The work is in three parts. The first two can be built at any time; the third is computed against
the module as the batch's other module work leaves it, so it comes last (see "Overlaps").

**1. What was made to keep scripts out of the loop, and what nothing calls**

- `scripts/command-links.mjs`: import `characterSheet` from `./sheet.mjs` and `hiddenDCsOf`,
  `linkActivitiesOf`, `SheetTexts` and `textOf` from `./sheet-texts.mjs` at the top, as any script
  does; drop the two `await import(…)` lines (`:45-46`); `findLink` stays `async` (it awaits
  `textOf`, `hiddenDCsOf` and `linkActivitiesOf`). The header (`:4-16`) is rewritten: `findLink` is
  in a script of its own, above `sheet-links.mjs`, `sheet.mjs` and `sheet-texts.mjs`, which it
  imports, because a description is found with the sheet and its texts, both built on
  `sheet-links.mjs`; and in none that calls it, as the harness wraps this script
  (`test/fvtt/texts-hooks.mjs`) and a caller beside it would go round the wrapper. It stays in
  LAYERS' Commands layer, where it is listed (`test/import-layers.mjs:165`): what it is for is a
  command's link.
- `scripts/bridge.mjs`: import `openDiceAsks` from `./later-dice.mjs`, after `./journals.mjs`'s
  line (`:24`), as the list runs by path, and drop the import of `dice-plan.mjs` (`:20`), which
  brought in `diceAsksOf` alone; build the hello's `diceAsks: openDiceAsks(campaign)` (`:158`).
- `scripts/dice-plan.mjs`: delete `diceAsksOf` and `registerDiceAsks` with their comments
  (`:336-352`).
- `scripts/later-dice.mjs`: drop `registerDiceAsks` from the import (`:8`) and its call (`:305`);
  `installLaterDice`'s comment (`:290-294`) no longer lists "the hello's list of open asks
  (dice-plan.mjs, which never imports this file)"; `openDiceAsks`'s comment (`:1603-1604`) says
  the hello (`bridge.mjs`) reads it. The header's "dice-plan.mjs … never imports this file, which
  registers itself there" (`:33-34`) stays true of `registerLaterDice`.
- `scripts/command-uses.mjs:21`: import `eligibleSlots`, `previewDamage` and `slotChoice` alone.
- Delete the four declarations nothing calls, each with its comment: `summarizeCharacter`
  (`character-sync.mjs:542-550`), `NOTE_KINDS` (`constants.mjs:503-510`), `forgetWithheld`
  (`delivery-status.mjs:264-271`) and `settingsReader` (`foundry-settings.mjs:373-380`).

Tried in planning on a scratch tree: with the `findLink`, seam and `command-uses.mjs` changes the
guard is silent, each changed script parses, and `module.mjs` links and loads in Node with
Foundry's few load-time globals stubbed. The guard's graph trades one import: `bridge.mjs` to
`dice-plan.mjs` (layer 7 to 1) goes, `bridge.mjs` to `later-dice.mjs` (layer 7 to 6) comes, and it
still holds 608; `command-links.mjs`'s two imports of layer 4 were already followed, as `import()`,
and are now `import`. No loop: nothing `later-dice.mjs` imports reaches `bridge.mjs`.

**2. The guard** (`test/import-layers.mjs`). Three changes, each one that makes a caveat of its
header go, and no other:

- **A failure names the line of the path.** The four patterns (`:256-260`) take the `d` flag, and
  `importsIn`'s `note` (`:285`) keeps the index of the `specifier` group
  (`match.indices.groups.specifier[0]`) in place of the word's. An `import(` it can't follow keeps
  its word's line, as now. A braces import over several lines is then named at its `from "…"`
  line, and the commented-out case at the real import's. Tried: the scratch tree above names
  `scripts/config.mjs:7`; at the head, 35 of the 608 imports, each written over several lines, are
  named at their path's line, not their word's, and no other changes.
- **A script's lines are counted once.** `lineOf` (`:316`) finds the line from the offsets of the
  script's line feeds, gathered once, by a binary search: the same count, by line feeds, as now.
  Tried: 10,000 readings in one script take 0.06 seconds, not 0.85, and the output is the same.
- **The four newer spellings fail.** A fifth pattern finds `import defer * as … from "…"`,
  `import source … from "…"`, `import.defer(` and `import.source(`, and each is refused, as an
  import it can't follow is: "has an import defer or import source, which Node 22 (.nvmrc) refuses
  and this doesn't follow: write a plain import. If this is prose, in a comment or a string, reword
  it, as this reads text". The path after `from` must be quoted, as the guard's other patterns
  want, so prose like "import source files from the pack" passes; and `import source from "…"`
  and `import defer, * as d from "…"`, a default import named `source` or `defer`, are read as
  plain imports, as now. Tried: the four fail, the two lookalikes and the prose pass, and the head
  is silent; a lookalike of a higher script still fails as one that reaches up, as it does now
  (`import source from "./bridge.mjs"` in `config.mjs`). When `.nvmrc` moves to a Node that reads
  them, someone teaches the guard to follow them; nothing needs remembering until then.

With all three, the guard's import graph of the head is the same, script for script (92 scripts,
608 imports, the same scripts imported and how), dumped from both copies and compared; only the
lines of the 35 written over several lines differ, as above.

The header changes with them: its list of imports it can't follow (`:11-13`) gains the four newer
spellings; `:20-22` says they fail, as imports it doesn't follow; `:53-57` becomes one sentence,
that a failure names the line of the path an import names, or of its word for an `import(` it
can't follow or a newer spelling; `:236-241` says "Two ways are known" and drops the third. And a
new paragraph after `:51` says what it doesn't check:
"It checks the imports alone. CLAUDE.md's other rules, among them state written in one script
(§4) and nothing run as a script loads outside module.mjs (§5), are kept by review: read as text,
each could be seen only in part, and this would pass what it couldn't see." The failures' closing
words (`:541-547`) are unchanged.

Kept as they are, and still in the header: reading text, not syntax (it needs nothing but Node,
and fails where it can't tell); the text that fails though it imports nothing, answered by
rewording; reading only `.mjs` under `scripts/` (an import of anything else already fails); and the
other two ways time can grow, which need a real lexer to undo and stand far from what the scripts
hold.

**3. Exports nothing imports.** At the end of the batch's module work, every name exported by a
script that is read by no other script, no file under `test/` and no file of the app's `e2e/`
(not `e2e/.out`) loses `export`; one its own script doesn't use either is deleted (none at the
head once part 1 is in: its four deletions were the only ones, read with comments left out). A
name is read when another script names it in an import clause of that script (or passes it on
with `export { … }`), or a harness or e2e file destructures it from an import of that script,
static or `await import(…)`, or reads it as `ns.name` off a namespace `await import(…)` bound to
that script. A plain text search misleads in nine places, names the harness or the e2e declare for
themselves:
`setTargets`, `targetOf`, `promptsOf`, `EFFECT_FIELDS`, `saveOf`, `HEALTH`, `ACTION_KEYS`,
`offByPlayer` (a flag's key) and `closeCompanionPrompts` (a comment,
`test/fvtt/companions.mjs:2795`).

Every harness and e2e file reaches the module's scripts by `await import(…)` (416 of them at the
heads, none static), and a name destructured from one that is no longer exported is `undefined`,
not refused: Node's link proves nothing for them. So the reading is what keeps a harness's or a
suite's name, and it is checked by a second: a plain word search of each name to drop over `test/`
and `e2e/` (not `e2e/.out`, nor `e2e/fvtt`, the link to the module's `test/fvtt`), every hit read
and accounted for, as the nine were. The two must agree before a word is taken away.

At the head, once part 1 is in (it makes `openDiceAsks` read and deletes four of the 104), that is
99 names in 37 scripts:

- `chat-data.mjs`: `dnd5eSource :787`.
- `check-abilities.mjs`: `SIX_ABILITIES :12`.
- `command-dishes.mjs`: `findDishCard :75`.
- `command-rolls.mjs` (15): the 13 checks above, `isOptional :1302`, `isRolled :1331`.
- `command-summon.mjs` (5): `fitsBand :140`, `drawSummonChoice :328`, `preselectSummon :378`,
  `placeChosenCreature :412`, `forgetSummonUse :445`.
- `command-texts.mjs`: `asksOffered :84`.
- `command-transform.mjs`: `drawTransformChoice :196`.
- `command-uses.mjs` (11): the six of the item and the five above.
- `command-wildshape.mjs` (2): `articled :368`, `postLine :383`. The `commands` plan imports
  `articled` into `test/fvtt/wildshape.mjs` for item 102's table, so it stays once that lands.
- `config.mjs`: `getCampaignSecrets :40`.
- `creature-health.mjs`: `HEALTH :14`.
- `creature-initiative.mjs`: `followCharacter :107`.
- `creature-sync.mjs` (3): `companionReader :197`, `sendCompanion :318`, `companionsWanted :382`.
- `creatures.mjs`: `findCompanion :428`.
- `delivery-status.mjs`: `TELL_AGAIN_AFTER :48`.
- `dice-plan.mjs` (3): `hitDieFormula :948`, `extrasFormula :968`, `uncriticalTerms :1811`.
- `dish-card.mjs` (2): `sendDishEvent :626`, `buildDishEvent :637`.
- `heartbeat.mjs`: `HEARTBEAT_AFTER :20`.
- `journals.mjs` (2): `pageFormat :673`, `readJournal :840`.
- `later-dice.mjs` (2): `DICE_ASK_WAIT :41`, `rollNow :1458`.
- `midi-economy.mjs`: `midiEnforces :83`.
- `midi-prompts.mjs` (2): `MIDI_PROMPT_WAIT :42`, `midiChallengeShown :626`.
- `prompts.mjs` (4): `companionPrompting :85`, `concentratesSince :182`, `promptsOf :215`,
  `closeCompanionPrompts :505`.
- `results.mjs` (4): `MIDI_OPTIONS :46`, `midiMarked :249`, `dnd5eReason :467`, `midiReason :492`.
- `sheet-effect-dice.mjs` (3): `EFFECT_FIELDS :84`, `fieldTerms :350`, `effectDieName :472`.
- `sheet-effects.mjs`: `offByPlayer :260`.
- `sheet-enchant.mjs` (4): `profileEffect :61`, `isEnchantEnchantment :106`,
  `endingConcentration :148`, `enchantProfiles :225`.
- `sheet-links.mjs`: `LONGEST :49`.
- `sheet-rolls.mjs` (5): `castCost :1048`, `forwardCost :1380`, `describeUse :1466`,
  `ammunitionOf :1557`, `saveOf :1601`.
- `sheet-slim.mjs`: `ACTION_KEYS :70`.
- `sheet-summon.mjs` (4): `usableProfiles :102`, `labelOf :183`, `summonProfiles :285`,
  `summonOptions :313`.
- `sheet-transform.mjs` (2): `usableTransforms :93`, `transformProfiles :266`.
- `tidy-journal.mjs` (3): `tidyReader :265`, `sendTidy :292`, `forgetTidy :386`.
- `transport.mjs` (2): `readRefusal :390`, `reasonFor :426`.
- `typed-dice.mjs`: `mayEnterDice :34`.
- `wild-shape-cards.mjs`: `cardChanges :73`.
- `wild-shape.mjs` (4): `poolOf :268`, `restoreTokens :881`, `correctHp :1404`,
  `correctSlots :1435`.

The list is recomputed when part 3 is built, and what it finds then is what changes: another lane
may by then import one of these into a harness case, or add an export of its own nothing reads.
Kept exported, as the harness or the e2e imports them: the 32 such names at the head, among them
`checkItemDamageCommand` and `checkRechargeCommand`, and the two names passed on for the harness
(`transport.mjs:105`'s `status`, `command-uses.mjs:131`'s `midiActivities`, which
`test/fvtt/wildshape.mjs:4861-4863` checks is still exported). A declaration keeps its `/** … */`
block. Nothing is renamed, so no harness or e2e import line changes.

If the owner answers imports-Q1 A or C, `CLAUDE.md` §6 gains the rule with part 3, and on C the
check with it (see "Documents").

### No new script

No script is added, split or moved; LAYERS is unchanged, and so is README.md's Layout but for the
two rows under "Documents".

## Protocol and older versions

Nothing is sent or taken that wasn't. The hello's `diceAsks` is built by the same `openDiceAsks`,
read by `bridge.mjs` directly where it was read through the slot: an app that reads dice asks gets
its campaign's open ones, as since module 0.44.0; any other app, and every app under dnd5e 6 or
another system, gets `[]`, as the slot's default gave it. `findLink` finds and refuses the same
links. So an older app, back to the oldest module `e2e/skew.conf` names (0.22.0) on this app's side,
gets from module 0.60.0 exactly what it got from 0.59.0 for this area, and this app does nothing new
with an older module. PROTOCOL.md doesn't change, and `PROTOCOL_VERSION` stays 2.

## Calls made in planning

- **All the head's unread exports, not only the item's twenty.** The item's rule is general ("names
  exported that nothing outside their own script reads"), and a sweep of two scripts would leave 73
  of the same in 35 others. Dropping `export` changes nothing the module does. Node refuses to link
  any script that still imports a dropped name, and `module.mjs` reaches all 92, so `npm test`'s
  first load proves it for the scripts; for the harness and the e2e, whose `await import(…)` gives
  `undefined` for a name not exported, the sweep's two readings do (part 3).
- **The four declarations nothing calls are deleted,** not kept unexported: the item says
  `summarizeCharacter` "could go", and the other three are the same case.
- **Never an export a harness or the e2e imports:** those 32 stay, even where only a harness reads
  one. The two kinds' checks the summons harness imports stay exported beside thirteen that don't.
- **The sweep comes last** of the module's work in the batch, recomputed then by the rule under
  "The plan" part 3, so that what another lane imports or adds is counted. `articled` and
  `postLine` (`command-wildshape.mjs`) are in it at the head, but item 102 (the `commands` area)
  rewrites `articled` and its plan imports it into `test/fvtt/wildshape.mjs`, so it stays, and
  the CHANGELOG's count falls to 98 unless that plan changes; whatever that lane leaves exported
  and unread is dropped then.
- **The hello imports `openDiceAsks`** (`bridge.mjs`, layer 7, from `later-dice.mjs`, layer 6), and
  the slot goes. Every other seam is still needed and stays (each listed under "What happens
  now").
- **`findLink` imports the sheet and its texts at the top,** and `command-links.mjs` stays a
  script of its own, for the harness's wrapper, in the Commands layer. Its lowest open layer is
  now Sheets, but LAYERS lists it by what it is for.
- **The guard keeps following `import()`,** though no script holds one now: CLAUDE.md still
  forbids one written to slip past it, and a lazy load may yet be wanted.
- **Three guard changes, the rest documented.** The line of the path, the line count and the newer
  spellings each make a caveat go at the cost of a few lines, and each fails safe. Reading text
  stays: a real parser would add a dependency to the one check that runs before everything, to
  fix false failures that are loud and answered by rewording. The other two square-time ways need
  a lexer to undo and stand far from what the scripts hold.
- **The guard checks neither of the two rules,** and says so, as `CLAUDE.md` §2 will. Read as text,
  §5 could be seen only at a line's start (a statement indented, or inside an initialiser, would
  pass) and §4 only as a write through the name it was imported by (one through a parameter or an
  alias would pass), and the guard fails where it can't tell rather than pass. A run-time load
  check could see §5's hooks but needs a stand-in for every global a script reads as it loads, and
  §4's writes happen at run time, not at load. Neither rule is broken at the head. Enforcing a rule
  already written changes nothing contributors may write, so this is not the owner's to decide.
- **No committed tests of the guard.** It has none today; its header says it was proved beside a
  real parser over many files. The proofs here are scratch trees, run as
  `node test/import-layers.mjs <dir>` against a copy of `scripts/`, with their commands and
  outputs in the commit message.
- **One commit per part,** in the order above, then the documents: each part can be read,
  reverted and proved alone.

## Questions for the owner

**imports-Q1. Export rule.** Item 69's sweep leaves every exported name of the module's scripts one
that another script, the module harness or the app's e2e imports: about 100 names stop being
exported, where the item counted 20 and the module has grown since. Should the module's
`CLAUDE.md` also make it a rule that a contributor exports a name only once something outside its
script imports it, and if so, kept by review or by a check?

- **A. Add the rule (Recommended).** One line in `CLAUDE.md` §6, kept by review. An `export` then
  always means "read elsewhere", so a reader sees at a glance how far a change can reach, and the
  next tidy-up finds none to sweep. It costs a habit at review, as §4 and §5 are kept.
- **B. No rule.** The sweep is made once and `CLAUDE.md` is unchanged. Unread exports may build
  up again, for a later tidy-up to find. Nothing else differs.
- **C. Rule and a check.** The line in §6, and a second check that `npm test` runs beside the
  guard, failing on an export no other script and no harness file imports. The app's e2e is in
  another repository, released apart, so the names only it imports are listed in the check by
  hand, a list to keep in step; and, reading text as the guard does, it has caveats of its own.

Recommended: A. The sweep is only lasting if something keeps it, and review is how §4 and §5 are
kept already; C's list of the e2e's names, kept in the module, would fail the module's tests when
a suite began importing a name, and go stale unseen when one stopped. It changes what contributors
may write, which is why it is asked.

Answer: pending

## Tests

**Jest:** none; the app doesn't change.

**The module harness:** no new case and no new run; no assertion changes. The proof that nothing
moved is that every run ends as it did: `npm test` at the lane's base and at its head, on a quiet
machine, each run's summary line (`name variables oks=N exit=C`, under dnd5e 5.3.3 and, in the
`DND5E6=1` runs, 6.0.5; 143 runs at the head, 144 once the `commands` area's `checks.mjs` is in)
the same, line for line, as item 24 proved its move; a run that fails one of the known load races
(items 94 and 125, until the `harness` lane lands) is run again alone. Beside it, each part's own
proof:

- **The open dice asks.** `later-dice`'s eight runs (`test/harness-all.sh:122`) pass as before; they
  pin the hello's list through the new import: `[]` under dnd5e 6 (`test/fvtt/later-dice.mjs:639`),
  `[]` with none open (`:689`) and for an app that doesn't read asks (`:706`), the one open ask
  listed and none for another campaign (`:746-748`). Proof it reads through the new path: with
  `diceAsks: []` put in `bridge.mjs:158` for a moment, `later-dice X=1` must fail at `:746`
  ("a hello listing it"); put back, it passes.
- **`findLink`.** `texts` (`X=1`, `MIDI=1`, the runs that wrap it, `test/harness-all.sh:34`),
  `crit-rules` (four runs, `:65`) and `links X=1` (`:26`) end as before, and the guard is silent.
- **The unused imports, the deletions and the sweep.** The guard and the full `npm test`: 55 of
  the 57 harnesses at the head load `module.mjs`, which reaches all 92 scripts by static imports
  (`dialog` and `links` load scripts by name, as the `commands` area's `checks.mjs` is planned
  to), and Node refuses to link a script that imports a name no longer exported, so each such
  run proves no script does. Proof the link is strict for the scripts:
  dropping `export` from `isKey` (read by `command-summon.mjs:4`), for a moment, must make every
  run that loads `module.mjs` fail as it loads ("does not provide an export named 'isKey'"); put
  back, they pass. The harness and the e2e prove nothing so: each destructures an
  `await import(…)`, which gives `undefined` for a name not exported (dropping `export` from
  `checkItemDamageCommand` makes `summons` fail only at `test/fvtt/summons.mjs:810`, "is not a
  function", and a constant read so could pass unseen). For them the proof is the sweep's two
  readings agreeing, the parse and the word search, before any word is taken away; and the parse,
  run on the head, must find exactly the 32 names the harness and the e2e alone read.
- **The guard.** Each change against a scratch copy of `scripts/`, the old guard beside the new:
  - the commented-out braces import above a real one that reaches up: the old names the comment's
    line (`scripts/config.mjs:2`), the new the path's (`:7`);
  - 10,000 `import("./constants.mjs")` in one script: the old 0.85 seconds, the new under 0.1, the
    same output, and the same output on the tree above;
  - the four newer spellings: the old exits 0, the new names each line and exits 1; a default
    import named `source`, one named `defer` with a namespace, and the prose pass; the same two
    lookalikes of `bridge.mjs` in `config.mjs` fail in both as reaching up, at the same line;
  - the head: both silent, and the import graph each reads, dumped, the same (92 scripts, 608
    imports, each the same script by the same spelling), the lines differing only for the 35
    imports written over several lines.

**The e2e:** no suite changes and no skew run is added. The suites that import the module's
scripts by name run in the batch's final regress, at their wants. Counts stay: the module's
`test/README.md` "57 harnesses, 143 runs", and `e2e/README.md` "63 suites, 150 runs", unless
another area changes them.

## Documents

- **CHANGELOG.md, `## v0.60.0-rc`, Maintenance** (counts as the sweep finds them when built):
  "**What the module's import cycle left over.** Four declarations nothing called are gone, and the
  99 names no other script, harness or e2e suite imports are no longer exported, 26 of them in
  `command-rolls.mjs` and `command-uses.mjs`, where item 69 counted 20; `command-uses.mjs` no
  longer imports two names it never used. `findLink` imports the sheet and its texts as any script
  does, where it loaded them as it was called, the module's last `import()`; and the hello reads a
  campaign's open dice asks from `later-dice.mjs`, where `dice-plan.mjs` held a slot for them. The
  import guard (`test/import-layers.mjs`) names a failure at the line of the path it imports, never
  a comment's above it; counts a script's lines once; and fails on `import defer` and
  `import source`, which Node 22 refuses and it doesn't follow. The module's `CLAUDE.md` says the
  guard checks imports alone. Nothing the module sends, takes or shows changes: every harness run
  ends as it did before this work, line for line. (module, item 69)"
- **ROADMAP.md:** item 69's entry (`:654-673`) becomes its done line under "Found while untangling
  the module's imports": "Item 69, what the module's import cycle left over, is done, in
  [CHANGELOG.md](CHANGELOG.md)'s v0.60.0." Batch 16's line (`:635-640`) is the documents pass's,
  with the other areas'. No Known limit: nothing here is a limit at the table.
- **The module's `CLAUDE.md`:**
  - §2, after the guard's bullets (`:60-63`), a bullet: "**It checks the imports alone.** §4's
    state and §5's load are kept by review: read as text, each could be seen only in part."
  - §3, `:75-76`: "**Never an import back up, and never an `import()` written to slip past the
    guard,** which follows those too. No script holds one."
  - §3, `:81-82`: "… as `later-dice.mjs` calls `dice-plan.mjs`'s `registerLaterDice`."
  - §5: unchanged (it names neither).
  - §6, with part 3 and only on imports-Q1 A or C, after "Exports are named, …" (`:110-111`):
    "**A name is exported only once another script, the harness or the app's e2e imports it;**
    the rest are the script's own." On C, a clause naming the check and its list of the e2e's
    names, the check itself, `npm test`'s line in `package.json`, and a row in `test/README.md`
    beside the guard's; this plan would then gain that check's own proofs.
- **The module's `README.md` Layout:** `command-links.mjs` (`:1497`): "Finding the link a player's
  command names in its character's descriptions, as the module sent them: above the sheet and its
  texts, which it imports, and apart from what calls it, as the harness wraps it"; `dice-plan.mjs`
  (`:1530`): its last clause, on the open dice asks, goes. `later-dice.mjs`'s "the hello's list"
  (`:1531`) stays true.
- **`test/README.md`:** unchanged; its guard row (`:92`) and counts stay true.
- **PROTOCOL.md, e2e/README.md, the app's README.md:** unchanged.

## To check at the table

None. Nothing a table can see changes, and the two paths that touch play, the hello's dice asks and
a description's links, are pinned by the harness and the e2e.

## Risks

- **A name dropped that something imports.** A harness case another lane adds may import a name on
  today's list. Recomputing the sweep last catches it. If missed in a script, Node refuses to link
  it, and `npm test` fails loudly at load. If missed in a harness or an e2e suite, its
  `await import(…)` gives `undefined`: a function fails where it is called, but a constant may pass
  unseen. Hence the sweep's two readings, the parse and the word search, which must agree.
- **Code outside the module importing a script by its URL,** as a world macro could
  (`/modules/sending-stone/scripts/…`). Nothing promises that: `module.json` loads `module.mjs`
  alone, and the README offers no API. None is known; one that did would lose those names.
- **Load order.** `command-links.mjs` now loads `sheet.mjs` and `sheet-texts.mjs` as it loads, not
  as `findLink` is first called. CLAUDE.md §5 makes the order scripts load in decide nothing, both
  are loaded long before through other scripts, and the harness's wrapper (`texts-hooks.mjs`)
  resolves the same files from the real `command-links.mjs?real`.
- **A guard change passing an import over.** The graph each version reads at the head is compared,
  script for script; the newer-spelling pattern only adds failures; the `d` flag changes no match.
- **Merge friction.** Part 3 touches 37 scripts, a word on each declaration's line, which the
  `commands` lane (`command-rolls.mjs`, `command-checks.mjs`, `command-wildshape.mjs`) may also
  edit; built last, it has nothing to merge in.

## Overlaps with the other areas

- **`commands` (items 99, 100, 102):** item 99 rewrites the kinds' checks and their other-fields
  lists in `command-rolls.mjs` (and hit points' in `command-checks.mjs`), which part 3 un-exports,
  and drops its private lists of other fields; its new `test/fvtt/checks.mjs` imports
  `checkCommand` alone, so the thirteen checks stay on part 3's list. It removes `namesRollFields`
  and adds `namesOtherKinds` (`command-checks.mjs`), read by scripts, and edits `later-dice.mjs`'s
  import of `command-checks.mjs` (`:5`) where part 1 edits its import of `dice-plan.mjs` (`:8`).
  Item 100 changes `sheet-texts.mjs`'s `textFormat` and adds `plainTextWords` to
  `sheet-links.mjs`, read by `sheet-texts.mjs` and `test/fvtt/links.mjs`; `command-links.mjs`
  will import four of `sheet-texts.mjs`'s names (`hiddenDCsOf`, `linkActivitiesOf`,
  `SheetTexts`, `textOf`), none renamed there. Item 102 rewrites `articled`
  (`command-wildshape.mjs:368`) and imports it into `test/fvtt/wildshape.mjs`, so it leaves
  part 3's list. Both areas edit the module's `CLAUDE.md`
  (§7 and §8's counts there; §2, §3 and §6 here) and `README.md`'s Layout (the `command-checks.mjs`
  row there, `:1496`, the line above this area's `command-links.mjs` row, `:1497`; `dice-plan.mjs`
  here), all of it prose the batch's one documents pass writes, so no lane writes it but for
  §8's counts, which the `commands` lane writes. Parts 1 and 2 may go before or after it; part 3
  goes after it.
- **`harness` (items 94, 118, 125):** edits `test/fvtt/wildshape.mjs`, the stand-ins and
  `test/fvtt/later-dice.mjs`, whose hello rows (`:639`, `:689`, `:706`, `:746-748`) prove the
  seam's removal: its new clock runs them as well, and they may move. `FORM_GONE_SETTLE`, which it
  newly imports, is `constants.mjs`'s and read by `wild-shape.mjs`, so never on the list; any
  other module name those cases newly import stays exported. Its counts in `test/README.md` and
  `CLAUDE.md` §8 are its own; this area changes none. Part 3 goes after it.
- **`e2e` (items 108, 120):** `e2e/alone-e2e.mjs`, `e2e/uses-e2e.mjs` and `e2e/midi-e2e.mjs`;
  its plan adds no import of a module script, so nothing is shared but part 3's reading of what
  the e2e imports, made after it lands.
- **`tidy` (items 136, 149):** the app alone; nothing shared.
- **Documents:** CHANGELOG's `v0.60.0-rc` Maintenance and the ROADMAP's batch line, written in one
  pass with the other areas'.

## Size

**M.** Nothing changes at the table, no harness case is written and nothing is sent differently,
which would make it S; its breadth makes it M. Part 3 touches 37 scripts and must be
recomputed against the batch's other module work, part 1 changes four scripts' wiring, and the
guard's three changes each want their scratch-tree proof and header words, before the full harness
is compared, run for run.
