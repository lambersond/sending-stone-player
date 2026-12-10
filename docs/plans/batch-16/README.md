# Batch 16: the module's tidy-ups and the checks' own flaws (items 69, 94, 99, 100, 102, 108, 118, 120, 125, 136, 149, 152, 153, 155 to 161, v1.x item 4)

Planned on 2026-12-08 (Eastern), from the app at b3b1d5b ("docs: v0.59.0 released", one commit
beyond main) and the module at 6ff963e (its main, module 0.59.0), both on
`claude/dazzling-dirac-m8cq54`, moved forward onto each one's main once batch 15 (module 0.59.0)
was merged and released. Its five areas were planned at once, each plan reviewed and corrected, then
made to agree here.

Two more areas, `module-tidy` and `app-tidy`, were planned on 2026-12-09 (Eastern), from the app at
9e634d1 and the module at 264d61f, with the `imports` area's worktree at c17ddad read where it
bears. Each plan was reviewed twice and corrected, and this file brought into step with them.

One more, `radios`, was planned on 2026-12-10 (Eastern), from the app at e3d99f2, once the other
seven areas had landed and the batch's documents were written, for item 153, which joined the batch
that morning. It was built, reviewed and landed alone, and this file brought into step with it.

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
- On 2026-12-09, after a read-only sweep of cleanup candidates, "Core plus the larger ones": every
  candidate the sweep recommended, nineteen, in two more areas, after `imports` lands and before
  the documents pass. They are items 152 and 155 to 161, v1.x item 4 and the echo listener's
  header, and the ROADMAP's two stale passages, which the documents pass takes (your decisions of
  2026-12-09, below).
- On 2026-12-10, about 10:10 AM, "Let's add 153 to batch 16": Show's All and Prepared, and the
  Actions layout, drawn as pressed buttons, found planning item 141, in a last area, `radios`.

**Your earlier answers stand.** One bears on these items: item 153 keeps your rule for item 123
(batch 15's picker-Q2, answered A on 2026-12-03), that a choice of one is a radio group, one Tab
stop, the arrows choosing as they move. Nothing here changes what a player or a Gamemaster may do;
items 152 and 153 change only which keys reach and make a choice, and item 153 what a screen reader
hears Show and the Actions layout as: radio groups, not pressed buttons. The batch list changes
only on your word, so the one item found planning it (154, from `tidy`) goes in no batch. Pull
requests are opened only on your word.

**Your decisions of 2026-12-09,** each as you chose it:

- **Scope,** "Core plus the larger ones": the nineteen the sweep recommended, in two lanes.
  `module-tidy` takes items 155, 157, 158 and 161 and the echo listener's header
  (`tools/echo-listener.mjs:3`), with one app commit, `e2e/env.sh`. `app-tidy` takes items 152,
  156, 159 and 160 and v1.x item 4. The documents pass takes the ROADMAP's two stale passages: the
  aim for the week of 2026-11-30, and v1.x item 6's baseline at the table on 2026-11-27, worded
  neutrally.
- **Packages,** "Drop them all": the app's twelve that nothing imports or runs
  (`react-hook-form`, `@hookform/resolvers`, `lodash`, `@types/lodash`, `@types/js-cookie`,
  `@vercel/analytics`, `@vercel/speed-insights`, `eslint-config-prettier`, `node-mocks-http`,
  `tailwind-scrollbar`, `ts-jest`, and `lint-staged` with its block), the `db:seed` and
  `vercel-build:seed` scripts, and `dev`'s `--turbopack` (item 160). `vercel-build` and
  `vercel-build:blank` stay as they are, as the Vercel project builds with `vercel-build`, and so
  does `ts-node`.
- **Item 154,** `tidy`'s, the switches' keys and names: filed in no batch.
- **The three small calls,** all in. default.env's note, which says 7 days where the code says 30,
  says 30 (v1.x item 4, moved into this batch and done by it). `module.zip` leaves out the module's
  `CLAUDE.md` (item 161). And the two lint suppressions in
  `src/features/rolling/hooks/use-sheet-roller.ts` (`:165`, `:390`) get true reasons (item 159),
  the rewrite they point at filed as a new item, 162, in no batch.
- **imports-Q1,** "A, add the rule" (Owner questions, below).
- **Not taken:** item 134 (and item 153, until your word of 2026-12-10), v1.x items 5 and 6, and the
  rest the sweep didn't recommend: the Spend switch's words; Jest's three real-clock sleeps;
  `wildshape.mjs`'s other fixed waits after a deletion; `toasts`' long-press, batch 19's;
  `conditions`' two waits on animations; `toasts`' T7 and `companions`' portrait count under
  `DND5E6=1`; roll commands taking other kinds' fields; a committed test of the import guard;
  `LoadingStone`'s removal; style sweeps; Prettier over the e2e's suites; `later-dice.mjs`'s timers
  and `unref`, and `prompts.mjs`' ten-minute card; and one reader for Midi-QOL's settings, with one
  `escapeHTML`.

**What ships.** `imports` and `commands` change the module's scripts, `harness` its harness and
stand-ins, and `module-tidy` scripts, harness files and the release workflow, so the batch ships as
module 0.60.0 with its app, under CHANGELOG's `## v0.60.0-rc`. `e2e`, `tidy`, `app-tidy` and
`radios` are the app's alone and ship with it, as does `module-tidy`'s one app commit.
`PROTOCOL_VERSION` stays 2. At the table, only four things change: Wild Shape's lines in Foundry's
chat say "a" or "an" as a form's name is said, every description is sent once under a new hash, an
arrow key held with Alt, Ctrl or Cmd on a choice or a row of tabs is left to the browser, and Show's
All and Prepared, and the Actions layout, are each one Tab stop, the arrow keys choosing.

**The plans.** Each area's plan is beside this file: [imports.md](imports.md),
[commands.md](commands.md), [harness.md](harness.md), [e2e.md](e2e.md), [tidy.md](tidy.md),
[module-tidy.md](module-tidy.md), [app-tidy.md](app-tidy.md) and [radios.md](radios.md). Where a
plan names the order areas land in, it's this file's.

## The areas

| Area        | Items                           | Repositories                | Size | Owner questions |
| ----------- | ------------------------------- | --------------------------- | ---- | --------------- |
| imports     | 69                              | module                      | M    | imports-Q1      |
| commands    | 99, 100, 102                    | module                      | M    | none            |
| harness     | 94, 118, 125                    | module's harness, app's e2e | M    | none            |
| e2e         | 108, 120                        | app's e2e                   | S    | none            |
| tidy        | 136, 149                        | app                         | S    | none            |
| module-tidy | 155, 157, 158, 161              | module, app's `e2e/env.sh`  | M    | none            |
| app-tidy    | 152, 156, 159, 160, v1.x item 4 | app                         | M    | none            |
| radios      | 153                             | app                         | S    | none            |

## Order of work

Every area runs the module harness or e2e suites, so every lane is heavy: two at once is the most.
Four steps, one after another, and a fifth once the batch's documents and final checks were done:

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
4. **`module-tidy` and `app-tidy`, at once, after `imports` lands.** They come after it for two
   reasons. `module-tidy`'s item 158 changes fourteen of the scripts `imports`' sweep changes, and
   is built on its head, where its three new exports stand under imports-Q1's rule; its other
   commits share no file with `imports`, but land after it all the same. And `imports`' proof,
   `npm test` run for run at its base and head, wants a quiet machine, which either lane's runs
   would load. What each needs of the machine:
   - `module-tidy`: `later-dice`, `wildshape` and the six other harnesses that ask whether the
     module fetches, three runs each while the machine is loaded, by `app-tidy`'s e2e or by busy
     loops. Its fault proofs, its mutations and its whole `npm test`, compared run for run with
     `imports`' head, run under the batch's lock for heavy runs, with no e2e and no loaded run
     beside them. It lands its four module commits and the six of its minor fixes, then its one app
     commit, `e2e/env.sh`, with `rolling`, `step2` and `links` run at their wants.
   - `app-tidy`: two `next build`s with its lanes down, before its e2e, for the class diff of
     Tailwind's sources; then twenty-four e2e runs at their wants, `RETRY=0`, in lanes; and Jest,
     tsc and ESLint. Its new lockfile wants `npm ci` in every app checkout once it lands.
   - Whichever lands second merges the first in, and runs its e2e with the other's changes in and,
     if `app-tidy` landed first, after `npm ci` for its lockfile.

Then the documents pass, then the final checks. Within a step the two areas land one at a time, the
second on top of the first, merging it in where they meet. Each area builds in its own worktrees of
both repositories; an app-only area runs its e2e against the module's branch as landed.

**The fifth step, `radios`, alone, after the documents pass and the final checks.** Item 153 joined
the batch on 2026-12-10, once both were done. Its lane was planned on the batch's head, e3d99f2,
then built, reviewed and landed with the fifteen runs of the six e2e suites it changes, at their
wants ([radios.md](radios.md)). The final checks are made again on its head, fbdb69d, as its own
documents pass is written, on the batch's own call, as that plan asks for those runs alone: the
whole e2e on a fresh build, the look at the built CSS, and the app's checks but Prettier, which that
pass runs on what it writes. The module's harness isn't run again, as nothing in the module but its
Markdown has changed since its `npm test` passed in them.

**Item 118's rerun.** Item 118 asks for every harness and the whole e2e regress to be run again
once dnd5e's item is on every message. That is the batch's final checks, after step 4's lanes: the
whole harness on a quiet machine and the whole e2e, 150 runs. So the `harness` lane's landing runs
the whole harness, as every module landing does, but not the whole e2e: only a pass of the suites
item 118 changes most (the fourteen that found no item, `damagecard`, `feedback` and `midi`, with
their skew runs), beside which its `later-dice` and `wildshape` runs are made under load
([harness.md](harness.md), Runs). The whole e2e is run at the final checks, and again when they
are made again after `radios`.

### Files two areas change

- **`scripts/command-rolls.mjs`:** `commands` first. Every check of a kind that isn't a roll asks
  `namesOtherKinds` where it asks `namesRollFields` or a list of its own now, the ask's and the end
  of an enchantment's too, and `PLAIN_UNTAKEN`, `NOT_TURN_FIELDS`, `namesOtherFields`,
  `COIN_OTHERS`, `LISTING_OTHERS` and `OTHERS` go. Then `imports`' part 3 takes `export` off the
  thirteen kinds' checks nothing outside reads, `isOptional` and `isRolled`, as recomputed then.
  `checkCommand`, `checkItemDamageCommand`, `checkRechargeCommand`, `isKey` and `markAppRoll`
  stay exported. Then `module-tidy`'s item 158 (below) adds `errorText` beside `failedResult`.
- **`scripts/command-checks.mjs`, `journals.mjs`, `sheet-links.mjs`, `command-wildshape.mjs` and
  `later-dice.mjs`:** `commands` first (`OWN_FIELDS` and `namesOtherKinds`; `checkNoteCommand`;
  `plainTextWords`; the article rule; `answerShaped` and its import at `:5`). Then `imports`: part
  1 in `scripts/later-dice.mjs` (its import at `:8`, the call at `:305` and three comments, lines
  apart from `commands`'), and part 3 where its sweep finds them (at the head `postLine` but not
  `articled`, `pageFormat` and `readJournal`, `LONGEST`, `DICE_ASK_WAIT` and `rollNow`).
  `scripts/sheet-texts.mjs` is `commands`' alone (`textFormat`, `TEXT_FORMAT` 10);
  `command-links.mjs`, `imports`' alone, imports four of its names, none renamed.
- **`scripts/command-uses.mjs`:** `imports`: part 1's import (`:21`) and part 3's eleven exports.
  Then `module-tidy`'s item 158, on its head: its own `midiAverages` goes for `later-dice.mjs`'
  (imported at `:14`), and its error's text (`:358`) calls `errorText`. The other plans only read
  it.
- **The scripts of item 158:** `module-tidy`, after `imports`, on its head. Fourteen are scripts
  `imports`' sweep changes too (`chat-data`, `command-rolls`, `command-summon`, `command-texts`,
  `command-transform`, `command-uses`, `command-wildshape`, `foundry-settings`, `journals`,
  `later-dice`, `sheet-effect-dice`, `sheet-rolls`, `tidy-journal` and `wild-shape`), and twelve
  `imports` leaves alone, one of them, `command-checks`, changed by `commands`. The item moves
  code: seven hand parses of dnd5e's version call `dnd5eGeneration`; `journals.mjs` and
  `tidy-journal.mjs` import `isObject` from `command-checks.mjs`; and `isCreature` is exported from
  `command-transform.mjs`, `midiAverages` from `later-dice.mjs` and a new `errorText` from
  `command-rolls.mjs`, for the scripts that kept a copy. Nothing it imports is among the names
  `imports` un-exports. No script moves, `LAYERS` doesn't change, and every new import points at
  its own layer or a lower one, which `imports`' guard reads as any other.
- **The stand-ins** (`test/fvtt/`, which the app's e2e imports through `e2e/fvtt`): `harness` alone
  changes one, `dice-core.mjs`, which gives every message dnd5e's `getAssociatedItem`. 49 suites
  reach it. `module-tidy` changes `paths.mjs`, which 42 of the harness's scripts and 18 of the
  e2e's files import, to read dnd5e's tags from `test/pins.env` (item 157), its exports and their
  values as they are. The harnesses two areas change follow.
- **`test/fvtt/wildshape.mjs`:** `harness` (step 1: the header, `holdSettle` and `letSettleGo` by
  the timer wrapper, `FORM_GONE_SETTLE`'s import, 12c, 11g's calls, the Midi rows), then
  `commands` (step 2: `articled` imported by `:4227`, its table after), which merges it in. Then
  `module-tidy` (step 4, item 155, lines at the module's head 264d61f): its three deletions by hand
  (`:1009`, `everyEnding`'s at `:1352`, and `:1534`) wait for the ending the bridge's sweep notes,
  the header's item 94 sentence (`:25-27`) gains one, and beside its `polling` (`:3002`) a wait for
  the polls takes its three checks that want a fetch.
- **`test/fvtt/later-dice.mjs`:** `harness` (the header, the clock, `answerAt`, the four rows that
  cross a minute), then `commands` (rows in "Answers refused", `:1216-1241`, and a `label` on the
  answer at `:1246`). `imports` changes no line: its proof reads the hello rows (`:639`, `:689`,
  `:706`, `:746-748` at the head), wherever they stand by then. Then `module-tidy`, in step 4, for
  item 155 (lines at 264d61f): "Answers refused" (`:1295-1331`), with `commands`' rows in it, the
  "computer threw" loop (`:1242-1258`) and "never asked while a typed use waits" (`:1104-1149`)
  stop the clock, or run it at real time, while they wait on the module.
- **`test/fvtt/coins.mjs`, `effects.mjs`, `favoriting.mjs`, `hitpoints.mjs`, `removals.mjs` and
  `transfers.mjs`, `test/pins.env`, `.github/workflows/release.yml` and
  `tools/echo-listener.mjs`:** `module-tidy` alone.
- **`test/harness-all.sh` and the counts:** `commands` adds its run, after `errors X=1`; then
  `module-tidy` sources `test/pins.env` and reads dnd5e's tags from it (`:8-10`, item 157), lines
  apart, adding no run. test/README.md's `:4` and CLAUDE.md's `:140` read "58 harnesses, 144 runs"
  in `commands`' lane, as the module's CLAUDE.md §8 asks. No other area adds or drops a run.
- **PROTOCOL.md:** `commands` alone. Its lines go with its code, "Since module 0.60.0" where each
  thing is described and three entries under "Additions within protocol 2", after 0.59.0's; the
  documents pass makes it whole.
- **The module's CLAUDE.md:** §8's counts by `commands`, in its lane. §7 (`commands`'
  `OWN_FIELDS`), §2 and §3 (`imports`) and §6's line, imports-Q1 being answered A (`imports`), in
  the documents pass. `module-tidy` makes §8's "a pin moves in `test/pins.env` alone" true, and
  changes no line.
- **The module's README.md and test/README.md:** in the documents pass: the Layout rows for
  `command-checks.mjs` (`commands`), and `command-links.mjs` and `dice-plan.mjs` (`imports`), the
  first two on neighbouring lines; test/README.md's `dice-core.mjs` row (`harness`). And
  `module-tidy`'s: README.md's line on what the release archive leaves out (`:1437`) and
  `dnd5e-generation.mjs`' row (`:1502`), and test/README.md's `paths.mjs` row (`:90`) and "Moving
  a pin" (`:103-107`), none on a line another area changes.
- **`e2e/env.sh`:** `module-tidy` alone, its one app commit, landed after its module commits:
  `module_ready` (`:23`) reads dnd5e's tags from the module's `test/pins.env` (item 157).
- **`e2e/uses-e2e.mjs`:** `e2e` changes it (`:619-639`); `harness`' default gives its cards their
  items. The second of step 1 runs it with both, as above. In step 4 `app-tidy` moves its `same`
  (`:1241`) up beside `check` and `wait` (`:69-70`), and runs it plain. In step 5 `radios` reads
  Show and the Actions layout as radio groups, S1 walking Show as one Tab stop, at lines apart from
  theirs (`:33-40`, `:1694-1697`, `:1773-1793`, `:1936-1939`, `:1976` and `:2342` at e3d99f2).
- **`e2e/alone-e2e.mjs`:** `e2e` changes it (`openPicker`, `:385-400`). `tidy`'s `SwitchTrack` is
  drawn inside the labels its helpers read (`:324-384`), changing nothing they read. `tidy`, in
  step 2, runs `alone` with both. In step 4 `app-tidy` takes its `capital` (`:108`) from
  `world-030.mjs`, and runs it plain. In step 5 `radios` reads the Actions layout as a radio group
  (`:1215`).
- **`e2e/world-030.mjs`, `e2e/damagecard-e2e.mjs`, `e2e/feedback-e2e.mjs`:** `harness` alone.
- **Fifteen more suites,** `manualdice`, `transfers`, `sheet`, `favorites`, `attacks`, `links`,
  `rolling`, `step1`, `companions`, `constant`, `endturn`, `favoriting`, `laterdice`, `typed` and
  `quiet`: `app-tidy` (item 156), and then, in `favorites` (`:608`, `:666`) and `favoriting`
  (`:755`, `:776`), `radios`, reading the Actions layout as a radio group, at lines apart.
- **`e2e/phone-e2e.mjs` and `e2e/organize-e2e.mjs`:** `radios` alone.
- **The e2e's counts and wants:** none change. 63 suites, 150 runs, every want in `e2e/regress.sh`
  as it is; `e2e/regress.sh` gains only a comment line on `uses` (`radios`), and
  `e2e/lanes/lanes.conf` and `e2e/skew.conf` don't change.
- **`src/`:** `tidy` (step 2), then `app-tidy` (step 4), read at 9e634d1 with `tidy` in: both
  change `src/utils/wild-shape-words.ts`, `src/utils/table-view.ts` and the picker's
  `use-picker/utils.ts`, at lines apart. Then `radios` (step 5), on their head: in
  `src/utils/arrows.ts` three signatures around `app-tidy`'s `modifierHeld` line, and the header's
  last lines, which end with `app-tidy`'s sentence (item 152), rewrapped with a clause of its own
  before it; and in `sheet-settings.test.tsx`, where `app-tidy` added Roll results' case with a
  modifier held, the Actions layout's lookups and a case of its own. Its other files, the two
  pickers, `spells-tab.tsx` with a new `spells-tab/constants.ts`, and four more Jest files, are its
  alone.
- **`package.json`, `package-lock.json`, `.prettierignore` (new), `next.config.ts`,
  `tsconfig.json`, `src/app/globals.css` and `default.env`:** `app-tidy` alone (item 160 and v1.x
  item 4). Once it lands, `npm ci` in the app's main checkout and every app worktree.
- **`module-tidy` and `app-tidy`** share no file. The e2e reads the module's `test/fvtt` through
  `e2e/fvtt`, so whichever lands second runs its e2e on the other's.

**The documents.** CHANGELOG.md, ROADMAP.md, the app's README.md and e2e/README.md, and the
module's PROTOCOL.md prose, README.md, CLAUDE.md and test/README.md are written in one documents
pass at the end, as in batches 14 and 15, from each plan's Documents section. A lane writes only
what its code needs beside it: `commands`' PROTOCOL.md lines and its counts. No area adds a
script, so LAYERS doesn't change. The pass merges what two plans draft for one entry: CHANGELOG's
"The module harness." (`harness`' items 94, 118 and 125, `commands`' `checks.mjs` and rows, and
`module-tidy`'s items 155 and 157), "End-to-end checks." (`harness`' item 118, `e2e`'s items 108
and 120, and `app-tidy`'s item 156), "Refactors." (`tidy`'s items 136 and 149, `module-tidy`'s item
158 and `app-tidy`'s item 159) and "Jest tests." (`tidy`'s and `app-tidy`'s); and ROADMAP's done
lines where they stand together (items 99 and 100 before item 101's line; 118 and 120 on either
side of 119's; 108 beside 109 and 110's). e2e/README.md loses its known miscount and alone's known
load race and gains a "Moments" entry (`e2e`). The new ROADMAP items stand under a new "Found while
building Batch 16": `tidy`'s 154, in no batch; the added lanes' 155 to 161, in this batch; and
162, the roller's rewrite, in no batch. `radios`, which came after that pass, has one of its own,
from its plan's Documents section: item 153's lines added to what the pass wrote, and items 152 and
153 done under one ROADMAP line; and items 165 and 166, found building and reviewing it, under
"Found while building Batch 16", in no batch. Item 167, the e2e's tap on a creature's tab in
`companions`, lost as its page hydrates, seen in the final checks made again on fbdb69d, stands
there too, in no batch.

**The added lanes' own lines,** in the same pass, as their plans draft them:

- **CHANGELOG.md:** under Fixes, "Alt, Ctrl or Cmd with an arrow key is left to the browser"
  (item 152); under Maintenance, "The release archive." (item 161 and the echo listener's header),
  "Packages and config." (item 160, which asks for `npm ci` after pulling) and "default.env's
  session lifetime" (v1.x item 4); and "ROADMAP kept current", naming items 154 to 162.
- **ROADMAP.md:** item 152's text gives way to a done line under "Found while building Batch 15",
  and items 155 to 161 give way to one done line under "Found while building Batch 16", the two
  lanes' together, as batch 15's 141 to 143 have one, where 154 and 162 stay, in no batch. v1.x
  item 4 goes, done, and the v1.x list and the lines that name its items are numbered again.
  Batch 16's entry is marked done. The two stale passages, the aim for the week of 2026-11-30 and
  v1.x item 6's baseline of 2026-11-27, are worded neutrally.
- **e2e/README.md** (`app-tidy`): manualdice's known race keeps its row, its cause reworded as not
  known, with the log a timeout now prints; transfers' load race under `DND5E6=1` goes, leaving
  two; and a "Moments" entry for the long-press menus and the chat read.
- **The module's documents:** `module-tidy`'s lines in README.md and test/README.md (above); none
  in PROTOCOL.md or CLAUDE.md.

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
- **The added lanes** change nothing sent or taken. `module-tidy`'s item 158 moves code, and on one
  path asks whether Midi-QOL is active where that can't change an answer; its items 155, 157 and
  161 are the harness, its pins' readers and the release archive, which loses one Markdown file
  nothing reads. `app-tidy` is the app's own keys, checks, code and config, and the skew runs it
  makes (`manualdice SKEW=031`, `transfers SKEW=030`, `links SKEW=051`) keep their wants.
- **Nothing else.** `imports`: the hello's `diceAsks` comes from the same `openDiceAsks`, read
  directly, and `findLink` finds and refuses the same links, so every app and module gets what it
  got. `harness`, `e2e` and `tidy` change no module script. In the e2e's skew runs, which pair
  older modules with the current stand-ins (`e2e/skew.conf`), cards now find their items, as those
  modules would at the table: `uses SKEW=042`, `links SKEW=051`, `gmroll SKEW=1` and `SKEW=024`,
  `manualdice SKEW=031` (`midi SKEW=026` had it already). Their wants stay. `radios` keeps the
  choice of what Show lists and of the layout in the browser, as before, and no feature gates it:
  `uses SKEW=042`, which reads both, keeps its want.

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
- **`module-tidy`:** one ok, from its minor fixes: `uses MIDI=1 SLIM_CHECK=1`'s Magic Missile used
  through Midi-QOL, its damage averaged, none due (item 158); no other ok gained or lost. Item 155's
  rows wait on the module's own close of an ask, on the ending the bridge's sweep notes, or for the
  polls, where they waited a fixed real time. Each is proved by a fault in a scratch copy (fetches
  and asks made late, rolls slowed, the sweep slowed, polls left uncounted), the old row failing and
  the new passing, then by three runs each under load. Item 157 is proved by a pin moved to
  `release-5.3.9` in a scratch copy, which every reader then follows; item 158 by the whole harness,
  run for run against `imports`' head, and a mutation of each shared rule that fails a named row;
  item 161 by the archive's listing with and without the change.
- **`e2e`, `tidy`, `app-tidy` and `radios`:** none.

Every ok count a lane moves is set as built; the run-for-run comparisons (`harness`' against batch
15's last full log, `imports`' at its base and head, `module-tidy`'s against `imports`' head) say
which moved.

### The e2e

e2e/README.md's "63 suites, 150 runs" stays. No suite, run, skew run or want is added or changed.

- **`e2e`:** `alone`'s `openPicker` opens the picker once more once a look shows it ready
  (item 108). `uses MIDI=1`'s and `midi`'s Fireball checks floor each target's hit points at 0
  and read what Midi applied (item 120). Wants stay: `alone` 126, 133 and 126; `uses` 196, 194
  and 141; `midi` 70 and 10.
- **`harness`:** `world-030.mjs`'s, `damagecard`'s and `feedback`'s own patches and `midi`'s
  `associateItems()` go (item 118). No check changes.
- **`commands`, `imports` and `tidy`:** no suite changes. `commands` and `tidy` run the suites their
  plans name at their landings; `imports` leaves its suites to the final regress.
- **`module-tidy`:** no suite changes; `e2e/env.sh`'s `module_ready` reads dnd5e's tags from the
  module's `test/pins.env`. At its app commit, `rolling` (45, and 47 under `MIDI=1`), `step2` (69)
  and `links` (126), each at its want.
- **`app-tidy`:** seventeen suites change, and no check's words, want or count (item 156).
  `transfers` waits up to the 3 s its check names; `sheet`, `favorites`, `attacks`, `links` and
  `rolling` wait for a long-press's menu with the finger down, 5 s at most; `sheet` waits up to
  10 s for the chat read the click saves, and reads that one; `manualdice` logs what its wait saw
  when it times out; `step1`'s wait for nothing goes; and the suites that import `world-030.mjs`
  use its `capital` and `same`. Each check that changes is proved by a fault in a scratch copy,
  old against new; then twenty-four runs at their wants, `RETRY=0`.
- **`radios`:** six suites change, and no want or count (item 153). `uses` reads Show as a radio
  group, its first check of it saying All is chosen, not pressed, and S1 walks it as one Tab stop:
  Tab from the search to All, Right to Prepared and Left back to All, focus and the list going with
  each, then Tab on past Show. `alone`, `favorites`, `favoriting`, `organize`, `phone` and `uses`
  read the Actions layout as a radio group, `organize`'s counts of none on a phone among them.
  `e2e/regress.sh` gains a comment line on `uses`. S1 is proved by a build with Show's old keys, on
  which it fails; then the six suites' fifteen runs at their wants, `RETRY=0`.

### Jest

Three new files of `tidy`'s: `src/features/sheet/components/wild-shape/use-beasts.test.ts` (two
cases), `src/utils/capitals.test.ts` (five rows) and
`src/components/switch-track/switch-track.test.tsx` (three cases, five tests with its minor fixes):
three suites, twelve tests.

`app-tidy`'s: `src/utils/held-keys.test.ts` (five rows), `src/utils/word-lists.test.ts` (five) and
`src/utils/initials.test.ts`, which takes eleven rows from the chat log's and campaign-order's
tests; a case in each of the ten tests of a radio group or a row of tabs that took the arrows before
item 153 (item 152); `ordinal`'s rows past 10 and Engulf in Flames' track (item 159); and
`sheet-tiles/utils.test.ts` and `normalizeIds`' four rows gone. With its fixes,
`sheet-tiles/portrait.test.tsx`, new, a name with no letters and no image drawn as an empty box;
`ordinal`'s rows past 20; a form's attack with a negative to-hit; and the drag handle pressed with
each of Alt, Ctrl and Cmd held. Four suites more and one fewer, and eighteen tests more.

`radios`' (item 153): the five files that read Show or the Actions layout,
`storage.golden.test.tsx`, found by the build, among them, read radios where they read buttons, and
four of them a radio group where they read a group, three of those reading which is checked where
they read which was pressed; and ten tests in `actions-layout.test.tsx`, seven in
`spells-tab.test.tsx` and one in `sheet-settings.test.tsx` pin the one Tab stop and the arrows. No
suite more, and eighteen tests more.

No area but these three changes the app's `src/`, and no document counts Jest.

## Owner questions

One, from `imports`, answered on 2026-12-09; the other seven areas ask none.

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

Answer, on 2026-12-09: "A, add the rule". One line in the module's `CLAUDE.md` §6, written in the
documents pass and kept by review. No check is added, so `npm test`, test/README.md and the counts
are as `imports` planned them without one. `module-tidy`'s three new exports, `isCreature`,
`midiAverages` and `errorText`, are each imported by another script, as the rule asks.

## To check at the table (draft)

For v0.60's "To check at the table", which the documents pass writes: built and tested against
stand-ins only, with dnd5e 5.3.3, and 6.0.5 where the harness runs it. Only `commands` (its checks
A to C), `app-tidy` (one, the fourth) and `radios` (one, the fifth) change anything at the table;
the other five areas add none.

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
4. **An arrow with Alt, Ctrl or Cmd held** (item 152; what rests on Jest's keys, no browser tried):
   in Chrome on Windows or Linux, on a character's cog, focus Roll results' chosen choice and press
   Alt+Left: the browser goes Back, and the choice stays.
5. **Show's and the Actions layout's arrow keys** (item 153; what rests on Jest's page for the
   layout, and on Chromium alone for Show): on a character's Spells tab with five spells or more,
   one of them not prepared, Tab from the search reaches Show once, on the choice made; on All,
   Right chooses Prepared, the spells not prepared going at once, and Left brings them back; Tab
   goes on to the spells. On the Actions tab of a sheet wide enough for a table, in the cog, Tab
   reaches the Actions layout once, on the layout chosen; the arrows step through those offered,
   wrapping, the Actions tab laid out anew behind the cog at each step, the page not scrolling.

Outside the table (optional), as v0.59 has one for items 123 and 141: with VoiceOver or TalkBack,
Show and the Actions layout read as radio groups, All named with its count of spells (item 153).

## How the batch is built and checked

- **Before work:** your answer to imports-Q1, folded into the imports plan. It bears only on that
  lane's part 3 and the documents: A, given on 2026-12-09, is §6's line, with no second check.
- **Per area:** a builder; an independent reviewer who breaks the code on purpose to prove each
  test catches what it claims (each plan names its proofs: the guard's scratch trees, the checks
  run against module 6ff963e, the stand-ins slowed or made late, Fireball's dice fixed at sixes
  and the sheet's reads held, the Jest mutations; in the added lanes, a pin moved in a scratch
  copy, the shared rules' mutations, a long-press's menu made late, the chat read's write held and
  the built CSS's classes compared; in `radios`, S1 run on a build with Show's old keys, the build's
  thirteen faults in Jest, in the two pickers, the Spells tab, `arrows` and what the cog offers, and
  the review's twenty-one: nineteen caught, one that changes nothing in a group of two, `SHOWN`'s
  order reversed, and one, the cog given the first layout offered for the one kept, caught by
  `phone` and `organize` alone until its fix started the cog's case on Table kept, which catches it
  in Jest, with three of them made in e2e builds too, failing `uses`' S1, `phone` and `organize`);
  up to three fix rounds, then a round for minor points.
- **Landing:** a lander puts the area on the branch, the module's commits before the app's, and
  runs its checks: the whole harness for a module lane, the e2e suites its plan names, the app's
  commits folded so that each passes Jest and ESLint alone. An independent verifier checks the
  landing. Each landing is pushed once verified.
- **After `app-tidy` lands:** `npm ci` in the app's main checkout and in every app worktree, as its
  lockfile drops twelve packages: a `node_modules` that keeps them could let a test lean on one.
  The lander says so in its report, and every later run is made in a checkout that has had it.
- **The documents pass:** a writer, then checks, each finding fixed, until a check finds nothing
  blocking. Prettier on every document changed.
- **Final checks,** in checkouts given `npm ci` after `app-tidy`'s lockfile: the whole e2e (63
  suites, 150 runs, each at its want), which is item 118's whole regress; the app's checks (prisma
  generate, Jest, typegen, tsc, ESLint, Prettier on the documents, `next build`, with `tidy`'s look
  at the built CSS); the whole module harness on a quiet machine (`npm test`: the import guard
  silent, 144 runs, each exit 0), which is item 118's every harness. Made again once `radios` has
  landed, all but two: Prettier, which its documents pass runs, and the module harness, as the
  module has changed since only in its Markdown (Order of work).
- **Pull requests:** the module's first, each naming the other, opened on your word.

## Open points

- **Counts set as built:** the sweep's names (99 at the head once part 1 is in; 98 expected, as
  `articled` stays exported for `commands`' table), which CHANGELOG's entry says as found; the oks
  of `checks.mjs` (about 23) and of the rows `commands` adds. No e2e want moves. Of the added lanes,
  `module-tidy`'s minor fixes add one ok, to `uses MIDI=1 SLIM_CHECK=1`; neither adds or drops a
  harness, run, suite or want.
- **imports-Q1:** closed, answered A on 2026-12-09: §6's line, in the documents pass. No check, no
  hand-kept list and no row in test/README.md are added.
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
  - `module-tidy`: that nothing on the way between "never asked"'s two asks waits long on the
    module's clock, which runs at real time there (a wait of 10 s could fail the row, by name,
    never hang it); that `=== 6` answers as `startsWith("6")` did for every release dnd5e has made.
  - `app-tidy`: what a browser does with Alt+Left on a radio (check 4 above); Tailwind 4.3.3
    taking a glob in `@source not`, which the class diff of two builds shows; and manualdice's
    race's cause, which its new log shows the next time it fails.
  - `radios`: the Actions layout's keys in a browser, pinned on Jest's page alone, and Show's in
    browsers other than Chromium (check 5 above); what a screen reader says of either, left to an
    optional check outside the table.
- **Found, not raised:** `commands` raises no item for a roll that names another kind's field (made,
  the field ignored, the app refusing it first) or for a condition's page. `module-tidy` raises
  none for `wildshape.mjs`'s three other deletions by hand with a fixed wait (`:3924-3926`,
  `:4055-4056` and `:4776-4777`), outside item 155's three and among the sweep's not taken, and
  `app-tidy` none for the hit points field's Up and Down with a modifier held, no browser's
  shortcut, or for manualdice's reads of `character.updated` by `findLast`, no race known.
- **Item 154,** `tidy`'s, the switches' keys and names not alike: filed in no batch, on your word
  of 2026-12-09, under "Found while building Batch 16".
- **Item 162,** the roller's `roll` and `rollDamage` over the cognitive complexity allowed, the
  rewrite the two lint suppressions' old reason pointed at: filed in no batch, under the same
  heading. `app-tidy` rewords the suppressions to point at it and builds nothing of it.
- **Items 165 and 166,** from `radios`, both older than this batch, filed in no batch under the same
  heading, for you to place: the arrow rows' titles in the theme's, Roll results' and the chip row's
  tests, which say Left and Up choose the next, or run ", wrapping" into the words after it, where
  item 153's rows now say where each key goes (found reviewing it); and `uses`' world, which sets no
  enricher, so the module warns in each of `uses`' runs that it could not enrich Bardic
  Inspiration's description, and sends it as it's stored (seen building it).
- **Item 167,** seen in the final checks made again on fbdb69d, where 149 of the 150 runs met
  their wants and `companions` under `DND5E6=1` failed in part 16: filed in no batch under the same
  heading, for you to place. `choose()` clicks a creature's tab on a fresh page before it has
  hydrated, and where the row, drawn as tabs by the server, turns to avatars between the tap's
  press and its release, no click lands. Its smallest fix waits for Full screen before the click,
  in `companions`', `companionsaves`' and `constant`'s `choose()`. Older than this batch; the suite
  passed run again alone.
- **Known races left:** e2e/README.md's load races of `companions` under `DND5E6=1` and of
  `toasts`' T7, `manualdice`'s race, and item 167's, stay; none is in this batch. `app-tidy`'s
  item 156 takes `transfers`' under `DND5E6=1`, and has `manualdice`'s wait log what it saw when it
  times out, so that the race's cause shows.
