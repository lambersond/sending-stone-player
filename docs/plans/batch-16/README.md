# Batch 16: the module's tidy-ups and the checks' own flaws (items 69, 94, 99, 100, 102, 108, 118, 120, 125, 136, 149)

Planned on 2026-12-08 (Eastern), from the app at b3b1d5b ("docs: v0.59.0 released", one commit
beyond main) and the module at 6ff963e (its main, module 0.59.0), both on
`claude/dazzling-dirac-m8cq54`, moved forward onto each one's main once batch 15 (module 0.59.0)
was merged and released. Its five areas were planned at once, each plan reviewed and corrected, then
made to agree here.

**The items, as you set them:**

- On 2026-11-30, items 69, 99, 100 and 102, "the module's tidy-ups": what the module's import cycle
  left over; the checks of commands that aren't rolls letting other kinds' fields by; a
  description's hash missing labels changed in place; and the "a" or "an" of Wild Shape's lines in
  Foundry's chat. With them, items 94, 108, 118 and 120, "fixes to the harness and the e2e alone":
  the harness's wait for a druid's copy made late, alone part 17's first focus, the stand-ins
  finding no item for a chat card, and uses `MIDI=1`'s Fireball check counting below 0 HP.
- On 2026-12-03, "add 125, 136 to batch 16": the harness's later-dice rows that cross a minute, and
  the tidy-ups found building item 130 (Wild Shape's Beasts' guard, words capitalized by hand).
- On 2026-12-08, in the morning, item 149, on your word that new items slot into batches 16 to 18
  where they fit: one switch for the app's switches.
- On 2026-12-08, about 7:15 PM, after v0.59.0's release: "Start on batch 16".

**Your earlier answers stand.** None bears on these items: nothing here changes what a player or a
Gamemaster may do. The batch list changes only on your word, so the one item found planning it
(154, from `tidy`) goes in no batch. Pull requests are opened only on your word.

**What ships.** `imports` and `commands` change the module's scripts and `harness` its harness and
stand-ins, so the batch ships as module 0.60.0 with its app, under CHANGELOG's `## v0.60.0-rc`.
`e2e` and `tidy` are the app's alone and ship with it. `PROTOCOL_VERSION` stays 2. At the table,
only two things change: Wild Shape's lines in Foundry's chat say "a" or "an" as a form's name is
said, and every description is sent once under a new hash.

**The plans.** Each area's plan is beside this file: [imports.md](imports.md),
[commands.md](commands.md), [harness.md](harness.md), [e2e.md](e2e.md) and [tidy.md](tidy.md).
Where a plan names the order areas land in, it's this file's.

## The areas

| Area     | Items        | Repositories                | Size | Owner questions |
| -------- | ------------ | --------------------------- | ---- | --------------- |
| imports  | 69           | module                      | M    | imports-Q1      |
| commands | 99, 100, 102 | module                      | M    | none            |
| harness  | 94, 118, 125 | module's harness, app's e2e | M    | none            |
| e2e      | 108, 120     | app's e2e                   | S    | none            |
| tidy     | 136, 149     | app                         | S    | none            |

## Order of work

Every area runs the module harness or e2e suites, so every lane is heavy: two at once is the most.
Three steps, one after another:

1. **`e2e` and `harness`, at once.** They fix the checks' own flaws, so they go first: every later
   lane's runs of `alone`, `uses` and `midi`, and every later `npm test` with its `later-dice` and
   `wildshape` runs, are then free of the load races of items 94, 108 and 125 and item 120's
   miscount. And item 118's default is in the stand-ins before `commands`' and `tidy`'s suites run,
   so they carry it. `harness` lands its module commits before its app commits: the e2e reads the
   module checkout's stand-ins (`e2e/fvtt`), and the app's three patches and `midi`'s call go only
   once `dice-core.mjs` gives every message its item. The two share `e2e/midi-e2e.mjs`, at lines
   apart (`harness`: `:145`, `:201-203`; `e2e`: `:845-874`). The second to land merges the first in,
   and runs `uses` (plain, `MIDI=1`, `SKEW=042`) and `midi` (`MIDI=1`, `SKEW=026`) with both.
2. **`commands` and `tidy`, at once.** `commands` builds on what `harness` leaves in two harnesses:
   in `test/fvtt/later-dice.mjs` its new rows of "Answers refused" run on the new clock with no
   fence, as today; in `test/fvtt/wildshape.mjs` its table of "a" and "an", by `:4227`, is a block
   apart from 12c, 11g and the Midi rows. Its new harness, `checks.mjs`, makes the counts 58
   harnesses and 144 runs. `tidy` is the app's alone and shares no file with any area. Its `alone`
   run carries `e2e`'s `openPicker`, and five of its seven suites carry item 118's default.
3. **`imports`, alone.** Its part 3, the sweep of the exports nothing imports, is computed against
   the module as `commands` and `harness` leave it: `articled` stays exported, as `commands`
   imports it into `wildshape.mjs`, and `namesOtherKinds`, `plainTextWords` and `FORM_GONE_SETTLE`
   are read. Parts 1 and 2 may be built earlier in the lane's worktree, but the lane lands once,
   after step 2, so that its proof is made once: every run of `npm test` the same, line for line,
   at its base and its head (144 runs). Those two runs want a quiet machine, so nothing runs
   beside it.

Then the documents pass, then the final checks. Within a step the two areas land one at a time, the
second on top of the first, merging it in where they meet. Each area builds in its own worktrees of
both repositories; an app-only area runs its e2e against the module's branch as landed.

**Item 118's rerun.** Item 118 asks for every harness and the whole e2e regress to be run again
once dnd5e's item is on every message. That is the batch's final checks, after the last lane: the
whole harness on a quiet machine and the whole e2e, 150 runs. So the `harness` lane's landing runs
the whole harness, as every module landing does, but not the whole e2e: only a pass of the suites
item 118 changes most (the fourteen that found no item, `damagecard`, `feedback` and `midi`, with
their skew runs), beside which its `later-dice` and `wildshape` runs are made under load
([harness.md](harness.md), Runs). The whole e2e is run once.

### Files two areas change

- **`scripts/command-rolls.mjs`:** `commands` first. Every check of a kind that isn't a roll asks
  `namesOtherKinds` where it asks `namesRollFields` or a list of its own now, the ask's and the end
  of an enchantment's too, and `PLAIN_UNTAKEN`, `NOT_TURN_FIELDS`, `namesOtherFields`,
  `COIN_OTHERS`, `LISTING_OTHERS` and `OTHERS` go. Then `imports`' part 3 takes `export` off the
  thirteen kinds' checks nothing outside reads, `isOptional` and `isRolled`, as recomputed then.
  `checkCommand`, `checkItemDamageCommand`, `checkRechargeCommand`, `isKey` and `markAppRoll`
  stay exported.
- **`scripts/command-checks.mjs`, `journals.mjs`, `sheet-links.mjs`, `command-wildshape.mjs` and
  `later-dice.mjs`:** `commands` first (`OWN_FIELDS` and `namesOtherKinds`; `checkNoteCommand`;
  `plainTextWords`; the article rule; `answerShaped` and its import at `:5`). Then `imports`: part
  1 in `scripts/later-dice.mjs` (its import at `:8`, the call at `:305` and three comments, lines
  apart from `commands`'), and part 3 where its sweep finds them (at the head `postLine` but not
  `articled`, `pageFormat` and `readJournal`, `LONGEST`, `DICE_ASK_WAIT` and `rollNow`).
  `scripts/sheet-texts.mjs` is `commands`' alone (`textFormat`, `TEXT_FORMAT` 10);
  `command-links.mjs`, `imports`' alone, imports four of its names, none renamed.
- **`scripts/command-uses.mjs`:** `imports` alone: part 1's import (`:21`) and part 3's eleven
  exports. The other plans only read it.
- **The stand-ins** (`test/fvtt/`, which the app's e2e imports through `e2e/fvtt`): `harness` alone
  changes one, `dice-core.mjs`, which gives every message dnd5e's `getAssociatedItem`. 49 suites
  reach it. The harnesses two areas change follow.
- **`test/fvtt/wildshape.mjs`:** `harness` (step 1: the header, `holdSettle` and `letSettleGo` by
  the timer wrapper, `FORM_GONE_SETTLE`'s import, 12c, 11g's calls, the Midi rows), then
  `commands` (step 2: `articled` imported by `:4227`, its table after), which merges it in.
- **`test/fvtt/later-dice.mjs`:** `harness` (the header, the clock, `answerAt`, the four rows that
  cross a minute), then `commands` (rows in "Answers refused", `:1216-1241`, and a `label` on the
  answer at `:1246`). `imports` changes no line: its proof reads the hello rows (`:639`, `:689`,
  `:706`, `:746-748` at the head), wherever they stand by then.
- **`test/harness-all.sh` and the counts:** `commands` alone, with its run after `errors X=1`.
  test/README.md's `:4` and CLAUDE.md's `:140` read "58 harnesses, 144 runs" in its lane, as the
  module's CLAUDE.md §8 asks. No other area adds or drops a run.
- **PROTOCOL.md:** `commands` alone. Its lines go with its code, "Since module 0.60.0" where each
  thing is described and three entries under "Additions within protocol 2", after 0.59.0's; the
  documents pass makes it whole.
- **The module's CLAUDE.md:** §8's counts by `commands`, in its lane. §7 (`commands`'
  `OWN_FIELDS`), §2 and §3 (`imports`) and, on imports-Q1 A or C, §6 (`imports`), in the documents
  pass.
- **The module's README.md and test/README.md:** in the documents pass: the Layout rows for
  `command-checks.mjs` (`commands`), and `command-links.mjs` and `dice-plan.mjs` (`imports`), the
  first two on neighbouring lines; test/README.md's `dice-core.mjs` row (`harness`).
- **`e2e/uses-e2e.mjs`:** `e2e` alone changes it (`:619-639`); `harness`' default gives its cards
  their items. The second of step 1 runs it with both, as above.
- **`e2e/alone-e2e.mjs`:** `e2e` alone changes it (`openPicker`, `:385-400`). `tidy`'s `SwitchTrack`
  is drawn inside the labels its helpers read (`:324-384`), changing nothing they read. `tidy`, in
  step 2, runs `alone` with both.
- **`e2e/world-030.mjs`, `e2e/damagecard-e2e.mjs`, `e2e/feedback-e2e.mjs`:** `harness` alone.
- **The e2e's counts and wants:** none change. 63 suites, 150 runs, every want in `e2e/regress.sh`
  as it is; `e2e/regress.sh`, `e2e/lanes/lanes.conf` and `e2e/skew.conf` don't change.
- **`src/`:** `tidy` alone.

**The documents.** CHANGELOG.md, ROADMAP.md, the app's README.md and e2e/README.md, and the
module's PROTOCOL.md prose, README.md, CLAUDE.md and test/README.md are written in one documents
pass at the end, as in batches 14 and 15, from each plan's Documents section. A lane writes only
what its code needs beside it: `commands`' PROTOCOL.md lines and its counts. No area adds a
script, so LAYERS doesn't change. The pass merges what two plans draft for one entry: CHANGELOG's
"The module harness." (`harness`' items 94, 118 and 125, and `commands`' `checks.mjs` and rows) and
"End-to-end checks." (`harness`' item 118, `e2e`'s items 108 and 120); and ROADMAP's done lines
where they stand together (items 99 and 100 before item 101's line; 118 and 120 on either side of
119's; 108 beside 109 and 110's). e2e/README.md loses its known miscount and alone's known load
race and gains a "Moments" entry (`e2e`). The one new ROADMAP item, `tidy`'s, is 154, under a new
"Found while building Batch 16", in no batch.

## Protocol and older versions

Only `commands` changes what the module sends or takes. None of it is what a listener must adapt
to, so `PROTOCOL_VERSION` stays 2, no feature gates any of it, and the hello's `features` don't
change. Every addition is "Since module 0.60.0".

- **Item 99: a command that isn't a roll names its own fields.** Such a command, a `plainRoll` and
  a `dice` answer are refused, `"invalid"` with their kind's own `error`, if they name, as
  anything but left out or `null`, a field a roll or another kind names. A field no kind names,
  such as a `label`, is still ignored. Not gated: it refuses only what no listener sends.
  - An older app: there is one, the hosted v0.59.0, whose schemas refuse every such field first
    and whose payloads carry none. An app before 0.33.0 put `typed` on a move, now refused
    (`"transfer"`); none is deployed. A listener of another make that sends one is refused where
    it was ignored.
  - This app with module 0.59.0 or older: the checks as they were.
- **Item 100: descriptions in format 10.** The hash is also of the words plain text is read by:
  the names of the game's abilities, skills, damage types and conditions. Every description gets a
  new hash once and is sent again with the next hello, as with 0.52.0's and 0.53.0's formats, and
  the app drops the old rows at that hello. After that, a world that renames one gets new hashes at
  its reload, and a link tapped under an old hash is refused `"gone"`, never rolled as another. Not
  gated: no listener reads a hash's format.
  - An older app: the same, as it never reads the format.
  - This app with an older module: format 9, as now. After a world renames one, a link's number
    may move under the same hash until the description changes.
- **Item 102: Wild Shape's lines in Foundry's chat** put "a" or "an" before a form's name as it's
  said. Nothing sent or taken changes.
- **Nothing else.** `imports`: the hello's `diceAsks` comes from the same `openDiceAsks`, read
  directly, and `findLink` finds and refuses the same links, so every app and module gets what it
  got. `harness`, `e2e` and `tidy` change no module script. In the e2e's skew runs, which pair
  older modules with the current stand-ins (`e2e/skew.conf`), cards now find their items, as those
  modules would at the table: `uses SKEW=042`, `links SKEW=051`, `gmroll SKEW=1` and `SKEW=024`,
  `manualdice SKEW=031` (`midi SKEW=026` had it already). Their wants stay.

## Tests the batch adds

### The module harness

test/README.md's "57 harnesses, 143 runs" becomes "58 harnesses, 144 runs": `commands`' new run
alone.

- **`commands`:** new `test/fvtt/checks.mjs`, one run, `checks X=1`, after `errors X=1`: a valid
  command of each of the twenty-one kinds that aren't rolls, and a dice answer, each refused for
  every field of a roll's and of every other kind's, written out in the harness; about 23 oks.
  Rows in `later-dice.mjs`'s "Answers refused" (its three runs that reach them); in `links.mjs`'s
  hash and "finding a link" (format 10, five changes that move the hash and two that don't, and a
  link refused `"gone"`); in `groups.mjs` (format 10, both runs, changed on purpose); and a table
  of "a" and "an" in `wildshape.mjs` (one ok, in two of its three runs).
- **`harness`:** `wildshape.mjs`'s 12c, the Midi-QOL row of a copy made too late and the deletion
  by hand beside it hold the bridge's sweep until what it sweeps is there; `later-dice.mjs`'s clock
  stops at a fence a row sets, and four rows answer under it. Neither adds an ok. `dice-core.mjs`
  gives every message dnd5e's `getAssociatedItem`; `chat-rolls.mjs` and 11g no longer turn it on;
  `chat6.mjs` gains one ok, the Battleaxe's name sent, and none once it is deleted.
- **`imports`:** none. Its proofs are scratch trees of the guard and of `scripts/`, given in its
  commit messages, and the whole harness the same, line for line.
- **`e2e` and `tidy`:** none.

Every ok count a lane moves is set as built; the run-for-run comparisons (`harness`' against batch
15's last full log, `imports`' at its base and head) say which moved.

### The e2e

e2e/README.md's "63 suites, 150 runs" stays. No suite, run, skew run or want is added or changed.

- **`e2e`:** `alone`'s `openPicker` opens the picker once more once a look shows it ready (item
  108). `uses MIDI=1`'s and `midi`'s Fireball checks floor each target's hit points at 0 and read
  what Midi applied (item 120). Wants stay: `alone` 126, 133 and 126; `uses` 196, 194 and 141;
  `midi` 70 and 10.
- **`harness`:** `world-030.mjs`'s, `damagecard`'s and `feedback`'s own patches and `midi`'s
  `associateItems()` go (item 118). No check changes.
- **`commands`, `imports` and `tidy`:** no suite changes. `commands` and `tidy` run the suites their
  plans name at their landings; `imports` leaves its suites to the final regress.

### Jest

Three new files, all `tidy`'s: `src/features/sheet/components/wild-shape/use-beasts.test.ts` (two
cases), `src/utils/capitals.test.ts` (five rows) and
`src/components/switch-track/switch-track.test.tsx` (three cases): three suites, ten tests. No
other test file changes, and no other area changes the app's `src/`.

## Owner questions

One, from `imports`; the other four areas ask none.

### imports-Q1: Export rule

Item 69's sweep leaves every exported name of the module's scripts one that another script, the
module harness or the app's e2e imports: about 100 names stop being exported, where the item
counted 20 and the module has grown since. Should the module's `CLAUDE.md` also make it a rule
that a contributor exports a name only once something outside its script imports it, and if so,
kept by review or by a check?

- **Add the rule (Recommended):** one line in `CLAUDE.md` §6, kept by review. An `export` then
  always means "read elsewhere", so a reader sees at a glance how far a change can reach, and the
  next tidy-up finds none to sweep. It costs a habit at review, as §4 and §5 are kept.
- **No rule:** the sweep is made once and `CLAUDE.md` is unchanged. Unread exports may build up
  again, for a later tidy-up to find. Nothing else differs.
- **Rule and a check:** the line in §6, and a second check that `npm test` runs beside the guard,
  failing on an export no other script and no harness file imports. The app's e2e is in another
  repository, released apart, so the names only it imports are listed in the check by hand, a list
  to keep in step; and, reading text as the guard does, it has caveats of its own.

Recommended: **Add the rule**: the sweep is only lasting if something keeps it, and review is how
§4 and §5 are kept already. A check's list of the e2e's names, kept in the module, would fail the
module's tests when a suite began importing a name, and go stale unseen when one stopped. It
changes what contributors may write, which is why it is asked.

Answer: pending.

## To check at the table (draft)

For v0.60's "To check at the table", which the documents pass writes: built and tested against
stand-ins only, with dnd5e 5.3.3, and 6.0.5 where the harness runs it. Only `commands` changes
anything at the table (its checks A to C); the other four areas add none.

1. **Descriptions under new hashes** (item 100; what rests on dnd5e localizing its labels once, as
   the game loads, read in both pinned releases): after updating to module 0.60.0, every
   description comes under a new hash. A feature's description opens in the app, and a save in it
   rolls the save it says.
2. **"a" or "an"** (item 102): a druid's Wild Shape into a Wolf and into an Ape reads "becomes a
   Wolf" and "becomes an Ape" in Foundry's chat, as before; where the world has a form such as a
   Unicorn, "becomes a Unicorn".
3. **Nothing refused that was made** (item 99; what rests on the app sending none of the fields now
   refused, read in every builder of a command and driven by the e2e): a week's play with no
   command refused `"invalid"` that was made before: a move, a removal, a favorite, a note, coins,
   hit points, End Turn and its undo, a spell slot, Heroic Inspiration, a spend and a restore, a
   concentration or an enchantment ended, Wild Shape, a dish, a plain roll and a typed later die.

## How the batch is built and checked

- **Before work:** your answer to imports-Q1, folded into the imports plan. It bears only on that
  lane's part 3 and the documents: on A, §6's line; on C, a second check with its own proofs.
- **Per area:** a builder; an independent reviewer who breaks the code on purpose to prove each
  test catches what it claims (each plan names its proofs: the guard's scratch trees, the checks
  run against module 6ff963e, the stand-ins slowed or made late, Fireball's dice fixed at sixes
  and the sheet's reads held, the Jest mutations); up to three fix rounds, then a round for minor
  points.
- **Landing:** a lander puts the area on the branch, the module's commits before the app's, and
  runs its checks: the whole harness for a module lane, the e2e suites its plan names, the app's
  commits folded so that each passes Jest and ESLint alone. An independent verifier checks the
  landing. Each landing is pushed once verified.
- **The documents pass:** a writer, then checks, each finding fixed, until a check finds nothing
  blocking. Prettier on every document changed.
- **Final checks:** the whole e2e (63 suites, 150 runs, each at its want), which is item 118's
  whole regress; the app's checks (prisma generate, Jest, typegen, tsc, ESLint, Prettier on the
  documents, `next build`, with `tidy`'s look at the built CSS); the whole module harness on a
  quiet machine (`npm test`: the import guard silent, 144 runs, each exit 0), which is item 118's
  every harness.
- **Pull requests:** the module's first, each naming the other, opened on your word.

## Open points

- **Counts set as built:** the sweep's names (99 at the head once part 1 is in; 98 expected, as
  `articled` stays exported for `commands`' table), which CHANGELOG's entry says as found; the oks
  of `checks.mjs` (about 23) and of the rows `commands` adds. No e2e want moves.
- **imports-Q1:** pending. On C, `imports` grows by a check `npm test` runs, its hand-kept list of
  the names only the e2e imports, its proofs and a row in test/README.md beside the guard's.
- **Item 118's suites read, not run:** the fourteen that found no item are run at the `harness`
  landing. The 32 that build their world with `foundryWorld()` change only where an item is found
  from the data a card stored; those `commands` and `tidy` don't run meet the default first at the
  final regress. A check that fails there is fixed in the `harness` area's code, as a fix round
  before the pull requests.
- **What rests on reading,** not on trying:
  - `commands`: dnd5e localizing its labels once, as the game loads (no module on disk renames
    one); a condition's page outside the hash, kept as PROTOCOL.md's narrowed known limit.
  - `harness`: the stand-ins' order of a return being dnd5e 5.3.3's, as ported; Midi-QOL deleting
    a caster's concentration as the last effect it keeps up goes (its hook, not on disk); dnd5e 6
    reading a deleted item's data from its card's `system.deltas.deleted` first, which no stand-in
    card carries. Not tried: whether anything else on the way to a die's next ask waits on the
    module's clock. If so, the first run shows it, every time.
  - `e2e`: dnd5e's `applyDamage` stopping hit points at 0 (both pinned releases); Midi-QOL rolling
    a spell's damage before it asks the saves, as its stand-in has it, and `midi-saves.mjs`' cover,
    which its proof leans on; the dialog's close heard before the reopen's click.
  - `tidy`: Tailwind 4's default spacing, so that `left-4.5` is Engulf in Flames' 18 pixels (the
    built CSS shows it); Enter in Modify damage submitting its form, which item 154 records.
- **Found, not raised:** `commands` raises no item for a roll that names another kind's field (made,
  the field ignored, the app refusing it first) or for a condition's page. `tidy`'s item 154, the
  switches' keys and names not alike, is the one new item.
- **Known races left:** e2e/README.md's load races of `transfers` and `companions` under
  `DND5E6=1` and of `toasts`' T7, and `manualdice`'s race, stay; none is in this batch.
