# Batch 16, `commands`: items 99, 100 and 102

Planned on 2026-12-08 (Eastern), from the app at b3b1d5b and the module at 6ff963e, both on
`claude/dazzling-dirac-m8cq54`. The module changes and the app's code doesn't: the three ship as
module 0.60.0 with its app.

## The items

- **Item 99, the checks of commands that aren't rolls let other kinds' fields by**
  (`ROADMAP.md:772-781`): "`prepare`, `hitPoints` and `coins`, whose own words say they name
  nothing else, let a roll's `use`, `types`, `modifiers`, `critical`, `combatId`, `denomination`,
  `hitDice`, `attackMode`, `ammunition` and `consume`, and a dice answer's `diceAsk`, by. The older
  checks refuse only the kinds that came before them: `effect`, `wildShape`, `favorite` and
  `remove` let most later kinds' fields by. `spellSlot`, `inspiration`, `endConcentration` and
  `spend` call only `namesRollFields` and let nearly every field by. The module makes the command
  and ignores them [...]. The app's request schemas refuse every one first, so no player meets it."
  Found planning item 83.
- **Item 100, a description's hash misses labels changed in place** (`ROADMAP.md:782-788`): "a
  description's hash holds the keys of the game's abilities, skills, tools, kinds of vehicle, and
  damage and healing types (`textFormat` [...]), never their labels. So a module that renames an
  ability, skill or damage type in place moves which plain English text is a link and renumbers
  every later link under the same hash. A condition type added or renamed changes which text is a
  condition, though no number moves: condition spans carry no `data-n`." Found planning item 97.
- **Item 102, the module's "a" or "an"** (`ROADMAP.md:793-798`): Wild Shape's lines in Foundry's
  chat "put "an" before every vowel and "a" before everything else (`articled` [...]), so a world's
  Unicorn form reads "becomes an Unicorn", and one named for Honor "a Honor". The app's rule
  (`articleOf`, `src/utils/articles.ts`) could be the module's too. Module only, small." Found
  building item 96.
- **The owner's words.** The three were put in batch 16 on 2026-11-30, on the owner's word, as "the
  module's tidy-ups" (`ROADMAP.md:635-640`); on 2026-12-08, about 7:15 PM, "Start on batch 16".
  Nothing else was said of them.

## What happens now

### Item 99: each kind's check keeps a list of its own

All read at the module's head; nothing run.

- **The order.** `checkCommand` (`scripts/command-rolls.mjs:302-351`) checks `by`, `of`,
  `effectDice` and `plainRoll` on every kind (`:303-307`) and sends a turn to its own check
  (`:308`). Then `checkItemCommand` (`:309-310`, `:361-367`) refuses an `item` or `activity`,
  `"item"`, on a kind of `KNOWN_KINDS` (`:76`) that names none: of the kinds that aren't rolls only
  the ask and the plain roll are among them, so on any other the two are left to the kind's own
  check. Then it asks each kind's own check (`:311-336`), the ask's after refusing `enchant`,
  `summon` and `transform` on any kind but a use (`:329-331`). A dice answer never reaches it:
  `commands.mjs:1057` sends kind `dice` to `runDiceAnswer` (`scripts/later-dice.mjs:1519-1535`),
  whose `answerShaped` (`:1554-1566`) checks its shape.
- **The shared list,** `ROLL_FIELDS` (`scripts/command-checks.mjs:30-32`), holds thirteen of a
  roll's fields: `enchant`, `summon`, `transform`, `item`, `activity`, `target`, `targets`, `self`,
  `slot`, `prompt`, `text`, `link`, `key`. `namesRollFields` (`:39-41`) asks it. The other ten a
  roll names (the app's schema, `src/schemas/roll-request.ts:697-821`) are in no shared list.
- **Each kind's own,** written as the kind came:

| Kind                                                                           | Its check                                                                      | Refuses, beside `ROLL_FIELDS`                                                                                                                                                 |
| ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ask`                                                                          | `command-rolls.mjs:375-379`                                                    | nothing: it doesn't ask `namesRollFields`; `checkCommand` refuses `item` and `activity` (`"item"`) and `enchant`, `summon` and `transform` before it (`:309-310`, `:329-331`) |
| `endEnchantment`                                                               | `command-rolls.mjs:596-604`                                                    | nothing: it doesn't ask `namesRollFields`                                                                                                                                     |
| `endConcentration`, `spend`, `restore`, `inspiration`, `spellSlot`, `transfer` | `:613-619`, `:628-633`, `:643-649`, `:657-660`, `:671-679`, `:770-792`         | nothing                                                                                                                                                                       |
| `endTurn`, `undoEndTurn`                                                       | `:707-711`, `:720-726`                                                         | `NOT_TURN_FIELDS` (`:692`): `combatId`, `use`, `types`, `modifiers`, `critical`, and `undo` on an `endTurn`                                                                   |
| `remove`                                                                       | `:889-898`                                                                     | `transfer`, `typed`                                                                                                                                                           |
| `favorite`, `note`                                                             | `:915-925`; `journals.mjs:217-244`                                             | `transfer`, `remove`, `typed`                                                                                                                                                 |
| `dish`                                                                         | `:1006-1033`                                                                   | those, `note`, `favorite`                                                                                                                                                     |
| `effect`                                                                       | `:1043-1052`                                                                   | those, `dish`                                                                                                                                                                 |
| `wildShape`                                                                    | `:1063-1081`                                                                   | those, `effect`                                                                                                                                                               |
| `summonCreatures`, `prepare`, `coins`                                          | `LISTING_OTHERS` `:1088-1091`, `OTHERS` `:1123-1126`, `COIN_OTHERS` `:852-855` | every other kind's own field, `typed`, `rerolls`; not `diceAsk`, nor the ten roll fields                                                                                      |
| `hitPoints`                                                                    | `command-checks.mjs:100-106`, its `OTHERS` `:86-89`                            | the same as `prepare`'s                                                                                                                                                       |
| `plainRoll`                                                                    | `command-rolls.mjs:491-501`, `PLAIN_UNTAKEN` `:479`                            | `combatId`, `denomination`, `hitDice`, `turn`, `critical`, `modifiers`, `types`; not `use`, `attackMode`, `ammunition`, `consume`, nor any other kind's field                 |
| `dice` (an answer)                                                             | `later-dice.mjs:1554-1566`                                                     | `effectDice`, `rerolls`; nothing else                                                                                                                                         |

- **What becomes of such a field:** nothing. Each kind's run reads only its own fields, so the
  command is made and the field ignored.
- **The app never sends one.** Its schema is strict, each kind's own fields refused on any other
  (`OWN_FIELDS`, `src/schemas/roll-request.ts:487-577`, and its rules, `namingRules` to
  `ownFieldRules`, `:890-1128`); a command's payload drops `label`, `typed` and `rerolls`
  (`commandPayload`, `src/utils/requests/payloads.ts:70-76`), a roll's drops `label` and puts
  `typed` back only on one with dice (`rollPayload`, `:16-47`), and a dice answer's is built field
  by field (`answerPayload`, `:54-64`), as are a dish's (`src/db/cookbook.ts:311-320`) and a note's
  (`src/utils/notes/commands.ts:63-105`). The e2e sends a skill naming a removal and is refused
  `400`, and a removal sent `typed` is made without it (`e2e/removals-e2e.mjs:655-669`). The oldest
  app on disk, c300a0e (2026-10-13), was already strict; `typed` stopped riding on moves and
  removals with app 0.33.0 (86a8549), when module 0.33.0 began refusing it on a `remove`.
- **PROTOCOL.md says less than the checks do:** `typed` "never refused" (`PROTOCOL.md:3119`) is
  refused on ten kinds, and `rerolls` "never refused" (`:3121`) on four and a dice answer
  (`:5332`).

### Item 100: the hash holds the keys, plain text reads the labels

- **The hash.** `textFormat` (`scripts/sheet-texts.mjs:384-396`) is the format (`TEXT_FORMAT`, 9,
  `:36`), the rules, the language, and the keys of the game's abilities, skills, tools and kinds of
  vehicle, and damage and healing types. Each `SheetTexts` reads it once (`:158`) into every hash
  it makes (`:163`).
- **Plain text.** `plainPatterns` (`scripts/sheet-links.mjs:816-867`) finds saving throws, checks
  and damage in English text by the labels of the abilities, skills and damage types
  (`labelsOf`, `:888-895`), and conditions by name in any language. Its own cache key (`:828`) is
  exactly what it reads: whether the game is in English, and those labels and names. None of it is
  in the hash.
- **dnd5e** localizes those labels once, as the game loads (`preLocalize`, read in both pinned
  checkouts: 5.3.3's `module/config.mjs:128`, `:301`, `:2324`, `:3774`; 6.0.5's `:132`, `:305`,
  `:2387`, `:3790`), so a label changes with a module that rewrites `CONFIG.DND5E` or with a
  translation's new words, the key staying (not tried: no such module is on disk).
- **So,** after the world's reload, the same hash names a description whose spans and `data-n`
  numbers have moved. The app's own copy is put right at that reload's hello, which sends every
  description again (`forgetSent`, `scripts/character-sync.mjs:491`), each upserted by its hash
  (`src/db/sheet-texts.ts:34-38`); but a browser keeps a text a day (`src/lib/routes/http.ts:22`),
  and a page open across the reload keeps what it has, so its player may see the old numbers. A
  link tapped by its old number is read again on the bridge from the description as it is now
  (`findLink`, `scripts/command-links.mjs:44-66`), and may roll another link. A condition's span
  has no `data-n` (`makeSpan`, `scripts/sheet-links.mjs:910-926`): only which words are a condition
  moves.
- **PROTOCOL.md says so,** as its one known limit (`PROTOCOL.md:833`, `:849-853`).

### Item 102: "a" or "an" by the first letter

- `articled` (`scripts/command-wildshape.mjs:363-371`) gives "an" before any vowel, "a" before
  anything else. It fills `{aForm}` in three lines (`lang/en.json:540-542`): Became and BecameAgain
  (`scripts/command-wildshape.mjs:251`) and Left (`:290`). It is exported; nothing outside reads
  it.
- The app's rule (`src/utils/articles.ts`) reads "a" for a vowel said as a consonant ("Unicorn",
  "European", "One-Eyed"), "an" for a silent h ("Honor", "hour", "heir", "honest") and a number
  said with a vowel (8, 11, 18), with 54 cases in one table and 13 of dnd5e's own names in a second
  (`src/utils/articles.test.ts`); the app's own `articled` uses it
  (`src/utils/wild-shape.ts:154-160`).
- Every form named in the harness and the e2e starts with a consonant said as one ("a Wolf", "a
  Grey Wolf", "a Black Bear", "a Panther": `test/fvtt/wildshape.mjs:2779`, `:3268`, `:3450`,
  `:3620`, `:4285`; `e2e/wildshape-e2e.mjs:664`, `:979`, `:1041`, `:1068`, `:1159`, `:1295`).

## The plan

### Item 99: one table of each kind's own fields (module 0.60.0)

In `scripts/command-checks.mjs`, which imports only `constants.mjs`, now and after:

- **`ROLL_FIELDS`** (`:30-32`) gains the roll's fields the lists named one by one: `use`, `types`,
  `modifiers`, `critical`, `combatId`, `denomination`, `hitDice`, `attackMode`, `ammunition`,
  `consume`; and `typed` and `rerolls`, which a roll of typed dice names. Its comment: the fields a
  roll names, some of them also the ask's own (`text`, `link`), the plain roll's (`typed`,
  `rerolls`) or a dice answer's (`typed`), as `OWN_FIELDS` has them.
- **`OWN_FIELDS`,** new: each kind's own fields, for every kind that isn't a roll, the plain roll
  and the dice answer:

| Kind                                                                                                                        | Its own fields                  |
| --------------------------------------------------------------------------------------------------------------------------- | ------------------------------- |
| `ask`                                                                                                                       | `text`, `link`                  |
| `endEnchantment`                                                                                                            | `enchantment`                   |
| `endConcentration`                                                                                                          | `concentration`                 |
| `spend`                                                                                                                     | `counter`, `count`              |
| `restore`                                                                                                                   | `counter`, `count`, `from`      |
| `inspiration`                                                                                                               | `inspiration`                   |
| `spellSlot`                                                                                                                 | `spellSlot`                     |
| `endTurn`                                                                                                                   | `turn`                          |
| `undoEndTurn`                                                                                                               | `turn`, `undo`                  |
| `transfer`, `remove`, `favorite`, `note`, `dish`, `effect`, `wildShape`, `summonCreatures`, `prepare`, `hitPoints`, `coins` | the one named as the kind       |
| `plainRoll`                                                                                                                 | `plainRoll`, `typed`, `rerolls` |
| `dice`                                                                                                                      | `diceAsk`, `typed`              |

- **`namesOtherKinds(command)`,** new and exported: does the command name, as anything but left
  out or `null`, a field of `ROLL_FIELDS` or of any kind's `OWN_FIELDS` that its own kind's list
  doesn't hold? The set of every such field is made as the script loads, from its own two
  constants (CLAUDE.md §5). A field no kind names, as a `label`, which the app keeps to itself
  (`src/utils/requests/payloads.ts:24`, `:72`), or one a later app adds, is none of them: ignored,
  as now. Never in it: `id`, `actorId`, `kind`, `mode`, `explicit`, `extras`, `dice`, `by`, `of`,
  which each check takes as now; and `effectDice`, which `checkCommand` takes or refuses for every
  kind (`command-rolls.mjs:306`).
- **`namesRollFields` goes,** with hit points' `OTHERS` (`:80-89`): every caller asks
  `namesOtherKinds` instead. The header (`:3-23`) says what the script now holds, and drops
  `OTHERS` from the names that kept hit points' check here: `FIELDS` alone still does.

Each check asks `namesOtherKinds(command)` where it asks `namesRollFields` and its list now, and
returns the error it returns now:

- `command-rolls.mjs`: `checkPlainRollCommand` (`:494-495`, `"plainRoll"`), `PLAIN_UNTAKEN`
  (`:474-479`) gone; `checkConcentrationCommand` (`:615`, `"concentration"`); `checkSpendCommand`
  and `checkRestoreCommand` (`:629`, `:644`, `"counter"`); `checkInspirationCommand` (`:658`);
  `checkSpellSlotCommand` (`:673`); `checkEndTurnCommand` and `checkUndoTurnCommand` (`:709`,
  `:722`, `"turn"`), `NOT_TURN_FIELDS` (`:687-692`) and `namesOtherFields` (`:728-737`) gone;
  `checkTransferCommand` (`:773`); `checkCoinsCommand` (`:869`), `COIN_OTHERS` (`:846-855`) gone;
  `checkRemoveCommand` (`:892`); `checkFavoriteCommand` (`:919-920`); `checkDishCommand`
  (`:1009-1011`); `checkEffectCommand` (`:1046-1048`); `checkWildShapeCommand` (`:1066-1068`);
  `checkSummonCreaturesCommand` (`:1106`), `LISTING_OTHERS` (`:1083-1091`) gone; and
  `checkPrepareCommand` (`:1146`), `OTHERS` (`:1114-1126`) gone. The import (`:11`) swaps the
  name.
- **`checkEnchantCommand`** (`:596-604`) gains it, after `by`: `"enchantment"`; and
  **`checkAskCommand`** (`:375-379`), first: `"text"`, the first of its own, as a spend's is
  `"counter"`.
- `journals.mjs`: `checkNoteCommand` (`:220`, `"note"`), its import (`:8`).
- `command-checks.mjs`: `checkHitPointsCommand` (`:103`, `"hitPoints"`).
- `later-dice.mjs`: `answerShaped` (`:1554-1566`) refuses a shape that `namesOtherKinds`, which
  covers `rerolls`; it keeps its own refusal of `effectDice`, as an answer never passes
  `checkCommand`. `"diceAsk"`, as now. Its import (`:5`) gains the name.
- Each check's comment says "nothing another kind names, as `OWN_FIELDS` has them" where it lists
  them now.

Rolls are left as they are (calls, below). No new script, no change to `LAYERS`: every reader of
`command-checks.mjs` is in its layer or above it.

### Item 100: the words plain text is read by, in the hash (module 0.60.0)

- `scripts/sheet-links.mjs`: **`plainTextWords()`,** new and exported, beside `plainPatterns`: its
  cache key, `plainPatterns().key`, the words plain text is read by. Not `plainWords`, the private
  function a link's configuration is read by there (`:648`): a script holds one of a name.
  `plainPatterns` stays as it is, and private.
- `scripts/sheet-texts.mjs`: `textFormat` (`:384-396`) adds
  `` `\nwords:${textHash(plainTextWords())}` ``, the words hashed to 14 characters so that each
  description's own hash reads no more than now; `TEXT_FORMAT` becomes 10 (`:36`), its history
  gaining "10: with the words plain text is read by in the hash, since 0.60.0: the names of the
  game's abilities, skills, damage types and conditions, so that one hash never numbers links two
  ways";
  `textFormat`'s comment (`:373-383`) the same. It already imports from `sheet-links.mjs`
  (`:2-5`), in the same layer.
- **Every description gets a new hash once,** under which the next hello sends it, as every hello
  sends every description (`forgetSent`, `scripts/character-sync.mjs:491`), and the app drops the
  old hashes at that hello (`keepOnlySheetTexts`, `src/db/sheet-texts.ts:44-60`), as with the
  formats of module 0.52.0 and 0.53.0. After that, a label renamed or a condition added gives
  every description a new hash at the world's next load; a link tapped under the old one is
  refused `"gone"` by `findLink`, which builds the hash afresh (`command-links.mjs:47`), never read
  as another. No app change: the app never reads a hash's format (`TEXT_HASH`,
  `src/schemas/sending-stone.ts:159`).

### Item 102: the app's rule, in the module (module 0.60.0)

- `scripts/command-wildshape.mjs`, beside `articled` (`:363-371`): `CONSONANT_START`, `SILENT_H`,
  `VOWEL_NUMBER` and a private `articleOf`, as the app's (`src/utils/articles.ts`) word for word
  but for its types, their comments saying they are the app's rule, kept the same. `articled`
  returns `` `${articleOf(text)} ${text}` ``; its comment, "as it's said".
- No new script and no new export.

## Protocol and older versions

PROTOCOL.md gains, each "Since module 0.60.0":

- **After the kinds table** (`PROTOCOL.md:2982-3017`), a paragraph: "**A command that isn't a roll
  names its own fields.** Since module 0.60.0 a command whose row above says "Not a roll", a
  `plainRoll` and a `dice` answer are refused (`"invalid"`) if they name, as anything but left out
  or `null`, a field a roll names (`key`, `combatId`, `denomination`, `hitDice`, `item`,
  `activity`, `target`, `targets`, `self`, `slot`, `consume`, `ammunition`, `attackMode`, `use`,
  `types`, `modifiers`, `critical`, `prompt`, `text`, `link`, `enchant`, `summon`, `transform`,
  `typed`, `rerolls`) or another kind's Names above. Beside its own it may name `id`, `actorId`,
  `kind`, `mode`, `explicit`, `extras`, `dice`, `by` and `of`, as its section says, a `plainRoll`
  also `typed` and `rerolls`, and a `dice` answer `typed`. Its `error` is its kind's own:
  `"enchantment"` for an `endEnchantment`, `"concentration"` for an `endConcentration`,
  `"counter"` for a `spend` or a `restore`, `"turn"` for either turn, `"text"` for an `ask`,
  `"diceAsk"` for a `dice` answer, and the kind's name for the rest; but, as before, `"item"` for
  an `item` or `activity` on an `ask` or a `plainRoll`, `"plainRoll"` for a `plainRoll` on another
  kind, and on an `ask` its `enchant`, `summon` or `transform` each its own name. A field no kind
  names is ignored."
- **Each kind's own list,** where its section says what it names none of, keeps its words and gains
  "and since module 0.60.0 none of another kind's fields, as
  [Rolls from the app](#rolls-from-the-app) has them", as CLAUDE.md §9 has a change written where
  the thing is described: concentration, charges, Heroic Inspiration and spell slots
  (`PROTOCOL.md:3913-3917`), preparing (`:4029-4034`), a move (`:4085-4087`), a removal
  (`:4298-4301`), coins (`:4399-4403`), a favorite (`:4560-4562`), a note (`:4789-4790`), a dish
  (`:5663-5666`), an effect (`:5813-5815`), Wild Shape (`:5973-5974`) and hit points
  (`:6264-6269`). A plain roll's (`:3329-3332`) gains `summon` and `transform` among what a roll
  names, refused as now, and "since module 0.60.0 `use`, `attackMode`, `ammunition`, `consume`
  and any other kind's field". The turns' rows (`:3015-3016`) and a summoning's creatures listed
  (`:3771`) already say "nothing else", and the ask's section lists none.
- **`typed`** (`:3119`): "never refused" becomes "never refused on a roll", and "Since module 0.33.0
  a `remove` with it [...] is refused" gains "and since module 0.60.0 every command that isn't a
  roll, as [above](#rolls-from-the-app), but a `plainRoll` and a `dice` answer, whose own it is;
  nine other kinds already refused it, as their own sections say". **`rerolls`** (`:3121`): the
  same, a `plainRoll`'s own alone, four kinds and a `dice` answer already refusing it.
- **Ending an enchantment** (`:3714-3716`): "or names another kind's field (`"enchantment"`, since
  module 0.60.0)".
- **A dice answer's refusals** (`:5332`): "or any `effectDice` or `rerolls`" becomes "or any
  `effectDice`, or since module 0.60.0 any other kind's field, `rerolls` among them".
- **Descriptions** (`:833-854`): the hash's list gains "and since module 0.60.0 the words plain text
  is read by: the names of the game's abilities, skills, damage types and conditions"; the known
  limit (`:849-853`) narrows to what moves no link: "a module that renames a tool, a kind of
  vehicle or a healing type in place, or points a condition at another page, may change a
  description's words, or which link to a page is a condition, under the same hash, though since
  module 0.60.0 never which text is a roll's link nor any link's number"; and the modules that
  "each send descriptions in a new format" gain module 0.60.0.
- **Wild Shape's chat lines** (`:6168-6172`): "With "a" or "an" as the form's name is said, since
  module 0.60.0: "a Unicorn", "an Owl", "an Honor Guard"; before it, by its first letter."
- **Three entries under "Additions within protocol 2",** after 0.59.0's (`:2942-2964`):
  - "Module 0.60.0 refuses, on a command that isn't a roll, a `plainRoll` and a `dice` answer, any
    field a roll or another kind names ([Rolls from the app](#rolls-from-the-app)), `"invalid"`
    with its kind's own `error`: a module before it refused only some, and made the command,
    ignoring the rest. The Sending Stone app sends none; one before its 0.33.0 put `typed` on a
    move."
  - "Module 0.60.0 sends descriptions in format 10 ([Descriptions](#descriptions)): their hash is
    also of the words plain text is read by, so a world that renames an ability, skill, damage
    type or condition, or adds a condition, has new hashes after its reload, and a link's number
    never moves under one hash. Every description gets a new hash and is sent again once, with the
    next hello. A listener needs no change: it never reads a hash's format."
  - "Module 0.60.0 puts "a" or "an" before a form's name in [Wild Shape's](#wild-shape) chat lines
    as it's said, as the Sending Stone app does. Nothing sent or accepted changes."

`PROTOCOL_VERSION` stays, and no feature gates any of the three: the first refuses only what no
listener sends, the second is a hash no listener reads, the third is a chat line's words.

- **An older app with module 0.60.0:** the app is one hosted deployment, v0.59.0 (b3b1d5b), which
  sends none of the fields now refused (above). An app before 0.33.0 put `typed` on a move, which
  module 0.60.0 refuses (`"transfer"`), but none such is deployed. A listener of another make that
  sends such a field is refused where it was ignored; most kinds' own words already said "nothing
  else". Its descriptions come again once, under new hashes, as with 0.53.0.
- **This app with module 0.59.0 or older:** as now: format 9, the checks as they were, "an
  Unicorn". Nothing in the app depends on the module's version for these.

## Calls made in planning

- **Other kinds' fields, not every field unknown:** the item asks for the first. A field no kind
  names is still ignored, so a listener's own additions, such as a `label` the app doesn't strip,
  never cost a command.
- **One table, in the script the checks share,** not twenty-one lists: a later kind adds one row,
  and every older check refuses its field at once. Each check keeps its own error, so the app's
  words for a refusal (`src/utils/roll-reasons.ts`) don't change.
- **The plain roll, the ask and the dice answer are in:** the plain roll's check already says it
  names nothing a check, initiative, hit dice, a turn or damage name; PROTOCOL.md's row for the ask
  says "Not a roll"; and the item names the dice answer's `diceAsk`. Their `typed` and `rerolls`
  are their own. An ask's dice are left as they are: PROTOCOL.md's own example of one names none
  (`PROTOCOL.md:5406`), and it never reads them.
- **Rolls are out:** the item is the commands that aren't rolls. Each roll kind takes a different
  set of fields, some tolerated for older apps (a `textRoll`'s `critical` `false`,
  `command-rolls.mjs:400`; an `attack`'s `self` `false`, `:573`); one naming another kind's field
  is made and the field ignored, as now, and the app refuses it first. Not raised as an item.
- **`ROLL_FIELDS` grows,** rather than a second list of a roll's fields: the ten the item names are
  as much a roll's as the thirteen there.
- **The words are `plainPatterns`' own key,** not the labels of every list the hash holds keys of:
  it is by its making exactly what decides which plain text is a link, so a label plain text never
  reads (a tool's, a kind of vehicle's, a healing type's) moves no hash, though dnd5e may write it
  into a link's words: PROTOCOL.md keeps that as its narrowed limit (above). The keys stay in the
  hash as 0.53.0 has them: they decide which links are links by key.
- **A condition's page stays out of the hash:** `markReferences`
  (`scripts/sheet-links.mjs:425-437`) makes a link to a condition's page a condition by
  `CONFIG.DND5E.conditionTypes`' `reference` (`conditionPages`, `:1237-1246`), which the words
  don't hold. A world that points a condition at another page changes which such link is a
  condition under one hash, as now; no number moves, as a condition's span has none. The item names
  labels, not pages; not raised as an item.
- **`TEXT_FORMAT` becomes 10** though the words alone would change every hash: the number says
  which format a hash is of, as before.
- **The article rule is copied, not shared:** the app and the module are released apart, and
  neither imports the other. `articleOf` stays private; the harness reads it through `articled`.

## Questions for the owner

None.

## Tests

### The module harness

- **`test/fvtt/checks.mjs`, new: "A command that isn't a roll names its own fields (module 0.60.0,
  item 99)".** One run, `run checks X=1`, after `run errors X=1` (`test/harness-all.sh:39`), with a
  `# Module 0.60.0:` line saying what it checks: the checks read nothing of dnd5e but
  `CONFIG.DND5E.currencies` (`isCoins`, `command-rolls.mjs:829-835`), which the harness sets, as
  `links.mjs`'s stand-in does, so one release does. It starts from `stub.mjs`, as test/README.md's
  "Adding a harness" says, and imports `checkCommand` from `command-rolls.mjs`, as `notes.mjs:248`
  and `summons.mjs:1421` do, and `runDiceAnswer` from `later-dice.mjs`.
  - A valid command of each of the twenty-one kinds `checkCommand` checks that aren't rolls, the
    `plainRoll` among them, each in the shape PROTOCOL.md's kinds table and its section give it,
    each checked `null` first; and a valid dice answer, run by `runDiceAnswer` with no ask open,
    refused `["diceAsk", "gone"]`, as shaped.
  - For each, every field of a roll's and of every other kind's, written out in the harness, not
    imported, so that a field dropped from `OWN_FIELDS` fails it: given `1`, refused with its
    kind's own error, an answer `["invalid", "diceAsk"]`; but `item` and `activity`, `"item"`, on
    the ask and the plain roll, `plainRoll`, `"plainRoll"`, and on the ask `enchant`, `summon` and
    `transform` their own names, refused before its check as now. Given `null`, as left out.
    `effectDice` isn't among them: `checkCommand` refuses it `"effectDice"` on every kind
    (`command-rolls.mjs:306`), and an answer's own check as now.
  - Fields no kind names, taken: `label` and `later`, each `null`.
  - One `ok` per kind, one for the answer and one for the fields ignored: about 23.
  - Proven by hand at the build: run against the module at 6ff963e (`MODULE_DIR`), it fails at the
    first field the old checks let by; with `namesOtherKinds` answering `false` it fails on the
    first kind; with a field taken out of one kind's row, that kind's valid command fails.
- **`test/fvtt/later-dice.mjs`,** "Answers refused" (`:1216-1241`), in the three of its eight runs
  that reach it, `X=1`, `MIDI=1` and `MIDI=1 LIBWRAPPER=1` (`test/harness-all.sh:122`; the others
  end at `:661`, `:677` and `:708`): rows for a `remove` and a `plainRoll` on an answer to an ask
  open, each `["invalid", "diceAsk"]`, the ask left open; and the answer taken first (`:1246`) sent
  with a `label`, taken all the same. Every other field is `checks.mjs`'s.
- **Unchanged, and passing as they are:** the lists of refusals in `coins.mjs:820-863`,
  `preparing.mjs:625-677`, `summons.mjs:1415-1438`, `hitpoints.mjs:339-340`, `removals.mjs:589`,
  `favoriting.mjs:629`, `notes.mjs:314` and `charges.mjs:610-622`: each field they send is refused
  with the error it has now. The builders of commands that aren't rolls in `test/fvtt/` spread
  only `plain`, `NO_DICE`, a test's own `fields`, `by` and fields of their own kind: none rides a
  roll's field on a command it expects made, which `npm test` settles at the build.
- **`test/fvtt/links.mjs`,** "the hash" (`:841-991`), in its one run (`test/harness-all.sh:26`):
  format 10 pinned (`:873`), its words from `plainTextWords()` imported from `sheet-links.mjs`;
  format 9 beside 8 as one it isn't (`:868-870`); after the 0.53.0 cases (`:892-898`), `changes()`
  for an ability's label renamed (`wis`, "Wits"), a skill's (`prc`, "Awareness"), a damage type's
  (`fire`, "Flame"), a condition added (`dazed`, "Dazed") and one renamed (`restrained`, "Held"),
  each `[true, true, true, true, true, true]`, on the harness's own dnd5e labels (`:20-58`); and a
  kind of vehicle's name changed, its key kept (`water`), and a healing type's label (`temphp`),
  each all `false`: plain text never reads them. Its `ok` (`:991`) gains "the words plain text is
  read by". In "finding a link" (`:993-1043`), a row: Vex's biography a plain "DC 12 Wisdom saving
  throw" before a `[[/r 1d4]]`, its hash taken, then Wisdom's label renamed ("Wits"), and
  `findLink` of that hash's link 0 refused `"gone"`, where `textFormat` as at 6ff963e reads the
  1d4 as link 0. Proven by hand at the build: with the words left out of `textFormat`, the five
  `changes()` rows and that one fail.
- **`test/fvtt/groups.mjs`** (`:255-267`), in both its runs (`:52`): `format9` (`:263`) becomes
  `format10`, with the words, its messages (`:259`, `:265`) and its `ok` (`:267`) saying format 10,
  and its comment "Changed on purpose (module 0.60.0): format 10".
- **`test/fvtt/wildshape.mjs`,** in the two of its three runs that reach `:4227`,
  `X=1 SLIM_CHECK=1` and `MIDI=1` (`test/harness-all.sh:109`; `X=1 DND5E6=1` ends at `:2950`):
  `articled` imported beside `runWildShapeCommand` (`:4227`), and a table after the app's
  (`src/utils/articles.test.ts`): "a" for Wolf, Grey Wolf, Hound, Hawk, Honey Badger, Unicorn,
  Uniform, Unique, Utahraptor, Uvula, European, One, One-Eyed, 1st, 3, 110 and 180; "an" for Ape,
  Owl, elk, Onyx, Umber Hulk, Undead, Unidentified, Usher, Honor, Honour, Honest Fool, hour, Heir,
  8, 11 and 18. One `ok`. The chat lines it pins already stay as they are.
- **The counts:** 58 harnesses and 144 runs, in test/README.md (`:4`) and CLAUDE.md (`:140`).

### Jest

None: the app's code doesn't change.

### The e2e

No check and no want changes. At the landing, the suites that send each kind that isn't a roll
through the real app and module run as they are: transfers, givetake, removals, favoriting, notes,
partynotes, notesorder, cookbook, effects, wildshape, endturn, coins, hitpoints, summons,
laterdice, typed, uses, activities, attacks, companionsaves, feedback, companions, gmroll, rolls
and dice; and links, for the descriptions sent in format 10.

## Documents

- **Module:** PROTOCOL.md (above). README.md's Layout row for `command-checks.mjs`
  (`README.md:1496`): "whether it names any field another kind names, from each kind's own"; the
  rows for `sheet-texts.mjs` and `sheet-links.mjs` (`:1469-1470`) stay true. CLAUDE.md §7
  (`:121-124`): "`FIELDS` and `ID` are taken there", and a new kind's own fields go in
  `OWN_FIELDS` (`command-checks.mjs`), its check asking `namesOtherKinds`; §8's counts (`:140`).
  test/README.md's counts (`:4`).
- **App:** CHANGELOG.md's `## v0.60.0-rc`: under Fixes, "**Wild Shape's lines in Foundry's chat
  say "a Unicorn" and "an Honor Guard".**" (module, item 102) and "**A description's links keep
  their numbers when a world renames an ability, skill, damage type or condition.**" (module,
  item 100: format 10, every description under a new hash once); under Maintenance, "The module's
  checks of commands that aren't rolls refuse every other kind's field" (item 99) and the harness's
  `checks.mjs`. The ROADMAP: items 99, 100 and 102 each "done, in CHANGELOG.md's v0.60.0", as
  `ROADMAP.md:763-764` has 96 and 97; the batch 16 entry (`:635-640`) as the batch lands; and
  v0.60's "To check at the table" gaining A to C below. README.md's v0.60.0 row, shared with the
  batch: "descriptions sent again as a world renames an ability, skill, damage type or condition;
  Wild Shape's chat lines say "a" or "an" as a form's name is said", and with an older module:
  "Wild Shape's chat lines read "an Unicorn"; after a world renames an ability, skill, damage type
  or condition, a description's links may roll other than they show until it changes". This plan
  as `docs/plans/batch-16/commands.md`. No Help change.

## To check at the table

- **A.** After updating to module 0.60.0: every description comes under a new hash; a feature's
  description opens in the app, and a save in it rolls the save it says.
- **B.** A druid's Wild Shape into a Wolf and into an Ape: the chat lines read "becomes a Wolf"
  and "becomes an Ape", as before; and where the world has a form such as a Unicorn, "becomes a
  Unicorn".
- **C.** A week's play with no command refused `"invalid"` that was made before: a move, a removal,
  a favorite, a note, coins, hit points, End Turn and its undo, a spell slot, Heroic Inspiration, a
  spend and a restore, a concentration or an enchantment ended, Wild Shape, a dish, a plain roll and
  a typed later die.

## Risks

- **A field the app sends that this misses** would have a kind refused for everyone. Read in every
  builder of a command in the app (above), and driven by the e2e suites at the landing; `null` is
  still taken everywhere.
- **Every description under a new hash once:** every hello sends every description already
  (`forgetSent`, `scripts/character-sync.mjs:491`), so the first after the update is no larger.
  What is new is the app's rows under the new hashes, the old pruned at that hello
  (`src/db/sheet-texts.ts:44-60`), and each browser fetching each description once more. A page
  open across the update keeps its old hashes until the sheet comes again: a link tapped in
  between is refused "it can't be found in the game any more" (`src/utils/roll-reasons.ts:51`).
- **A game not in English** gets a new hash when a label it doesn't read for links changes: one
  sending more, never a link misnumbered.
- **Two copies of one rule:** the app's `articleOf` and the module's. The module's comment names
  the app's (`src/utils/articles.ts`), whose code this leaves as it is, and the harness's table
  follows the app's test's.
- **A world module that changes labels after the game is ready:** the next sheet built hashes them,
  and a link tapped before it is refused `"gone"`, not read as another: better than now.

## Overlaps with the other areas

- **Item 69 (the import cycle's leftovers):** its part 3 un-exports the thirteen kinds' checks in
  `command-rolls.mjs` that nothing outside reads (the item counted eleven), twelve of which this
  rewrites the first lines of, and touches `command-checks.mjs`'s exports, of which this removes
  `namesRollFields` and adds `namesOtherKinds`. Part 3 comes last and is recomputed then, so it
  takes this area's lines, `plainTextWords` among the names read. Neither moves a script between
  layers.
- **Items 94, 118 and 125 (the harness):** `test/harness-all.sh` (this adds a run) and the counts in
  test/README.md and CLAUDE.md, 58 and 144 from this area alone; item 125 changes `later-dice.mjs`'s
  clock and the rows that cross a minute, where this adds rows to "Answers refused" (`:1216-1241`),
  another block; item 94 changes the waits in `wildshape.mjs` (`:1167`, `:1170`) and its Midi rows
  (`:2386-2403`), where this adds a table near `:4227`.
- **Items 108 and 120 (the e2e):** none in code; they run the suites this leans on.
- **Items 136 and 149 (the app's tidy-ups):** app only; 136's capitals don't touch `articles.ts`.
- **All:** PROTOCOL.md's Additions for 0.60.0, in build order; CHANGELOG.md's v0.60.0-rc; the
  ROADMAP; README.md's v0.60.0 row.

## Size

**M.** One table and one predicate in `command-checks.mjs`, twenty-one checks shortened and six
lists gone (fewer lines than now); two small changes to the hash; one ported rule of about fifteen
lines; a new harness of about 150 lines, rows in three others, a pin moved in two; and the docs. No
app code.
