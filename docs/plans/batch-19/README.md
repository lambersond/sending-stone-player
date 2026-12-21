# Batch 19: the toasts and the layers (items 147 and 148)

Planned on 2026-12-14 (Eastern), that evening, from the app at d430645 (on
`claude/dazzling-dirac-m8cq54`, after batch 17's merge, pull request #86, and the roadmap commits
that moved batches 19 to 21 and put items 174 and 175 in batch 20) and the module at 60b3af0, which
the batch leaves untouched. Read only: nothing was built or run, no `.env` was opened, and no
session or user row was read from any database. The design was settled with you that evening, from
five questions asked with 94 screenshots of today's page and a prototype's; the three areas were
then planned from your answers against the code, and made to agree here. Changed on 2026-12-16 to
match the build: the lanes wrote four passages into this plan as they built: `layers`, C25's menu
case replaced, under "Files two areas change", and its bullet under "Jest"; `toasts`, the card's
hold over what comes under it among the items the documents pass adds, and the "No sheet" point's
last two sentences. The other lines that begin "Changed on 2026-12-16" are the documents pass's.
Changed on 2026-12-21 to match the release: batch 20 was tagged module v0.61.0 on 2026-12-19, with
this batch and batch 17 released under it, as until v1.0 there are no empty module releases (the
owner's word, 2026-12-21). This plan's text is kept: its v0.62 and `## v0.62.0-rc` read as v0.61 and
v0.61.0, and its v0.61.0-rc, batch 17's, is in that one release too.

**The items, as you set them:**

- On 2026-12-08, items 147 and 148 as batch 19, on your word (ROADMAP.md:744-745); on 2026-12-14,
  batches 19 to 21 moved ahead of 18, on your word (ROADMAP.md:676-680).
- On 2026-12-03, for item 148, you chose "to leave raising them to a later item"
  (ROADMAP.md:1092-1093): this is that item.
- On 2026-12-14, about 7:55 PM, five questions asked with the page "Toasts and menus"
  (https://claude.ai/artifact/JRpQQcuXZKxpFz4maVuMRf). You chose the recommended answer to each:
  - Q1 (147-place), "When a player ends their turn, where should the card that says "Your turn has
    ended", with its Undo button, come up?": "Below the tabs (Recommended)": "The card comes up just
    below the sheet's row of tabs (or the game's prompts under them), below the turn panel on a
    phone's or tablet's Combat tab, and below the header on Chat; roll results start there too, and
    a screen too short for the card and one result keeps both at the top, as now."
  - Q2 (148-layers), "When a player opens a menu or popover where a roll result or the turn's card
    is showing, which should be on top?": "Menu on top (Recommended)": "An open menu, popover or tip
    is drawn over the toasts and the dice, as the cog's settings and the Rolls list already are."
  - Q3 (147-stack), "On a wide screen with the combat column beside the sheet, should roll results
    keep to the sheet's side, in one column under the turn's card?": "One column (Recommended)":
    "Roll results keep to the sheet's side as the turn's card does: the card first, the results
    under it, neither over the combat column."
  - Q4 (147-focus), "If a keyboard player moves onto a control the turn's card is covering, should
    the card step down just below it, as roll results already do?": "Yes, step below (Recommended)":
    "The card moves to just below a focused control under it, and back when focus leaves. Focus on
    Undo, inside the card, never moves it. Where there's no room for the card and a result below the
    control, it stays."
  - Q5 (148-covered), "While a menu, or a window such as the party sheet, covers a roll result or
    the turn's card, should its time stand still?": "Keep counting (Recommended)": "As now: a toast
    goes when its time is up, seen or not."

**Your earlier answers stand.** Nothing here changes what the module sends, how a turn is ended or
taken back, the card's words or times, or the windows, which still open over everything. The batch
list changes only on your word, and pull requests are opened only on your word.

**What ships.** The app's change alone, with its next deploy, as app-only work does
(ROADMAP.md:3-6): no module release, and `PROTOCOL.md` doesn't change. At the table: the card with
Undo comes up below the sheet's tabs, or below the turn panel on a phone's or tablet's Combat tab,
wherever there's room for it and a result; roll results start there too and, from 1024 px, keep to
the sheet's side under it; the card steps clear of a control the keyboard reached, and holds still
while the pointer or focus is on it; and the seven menus, popovers and tips open over the toasts.

**The plans.** Each area's plan is beside this file: [toasts.md](toasts.md) (item 147),
[layers.md](layers.md) (item 148) and [e2e.md](e2e.md). Where a plan names the order areas land in,
it's this file's.

## The design as decided

`toasts.md`'s "At the table" holds the table of every place; in short:

- **Where the card starts:** 8 px (`TOAST_GAP`) below the first of these that is laid out and on the
  screen: the game's prompts under the sheet's tabs, the sheet's row of tabs (the character's or a
  companion's, any sheet tab), and below 1024 px the turn panel's sticky strip on Combat. Where none
  is (Chat, Combat with no encounter, a character with no sheet), below the header or the Also
  playing strip, as today.
- **The room rule, with its numbers:** that start counts only while it plus 158 px (the card with
  Undo, 65; the gap, 8; one roll result, 85; measured from the shots) is at most the floor: the top
  of the table's bar at a phone's foot, else the window's foot (the rail from 768 px and nothing
  from 1024 leave the window's foot). Otherwise both toasts keep today's place. The rule reads the
  first element shown and never falls through to the next, so a tall banner of prompts never sends
  the card up over their buttons, below the tabs above them. At 390 × 844 on Combat: the strip ends
  about 314, the card at about 322. At 844 × 390 on Combat: the strip ends about 282, and 290 + 158
  passes 390, so today's place. At 844 × 390 on Thorin's tab the tabs end about 174, and the card
  comes below them: the first Open point asks you about that. You chose today's place there on
  2026-12-15 (Eastern), under Owner questions. Changed on 2026-12-16 to match the build: at
  844 × 390 the strip ends at 231 on Thorin's turn and 283 on Brakka's, and 239 + 158 passes 390
  too; the sideways rule comes first in any case (Open points, Heights as constants).
- **Roll results** start as today below the prompts or the tabs; where neither shows, below the
  strip by the same rule, its 158 px whether a card shows or not, else the header; while the card
  shows, 8 px below it (`belowTurn`, as now).
- **The scroll listener:** the strip stays at the top of the Combat pane as it scrolls, so the start
  is measured again within a frame on any scroll heard in the capture phase while a strip is given,
  and as any box round the strip changes size. The prototype polled every 100 ms.
- **One column:** from 1024 px, with the column beside the sheet, both regions take the padding
  `lg:pr-[calc(clamp(320px,40%,500px)_+_max(1rem,env(safe-area-inset-right)))]`, in
  `src/constants/toasts.ts` as `TOASTS_BESIDE`: the card first, the results under it, both on the
  sheet's side.
- **The keyboard step:** the card steps 8 px below a control with keyboard focus that it would lie
  over, its ring counted, where it, a gap and one result fit above the floor; back as focus leaves.
  Focus in either toast area makes neither step (`data-toast-area`). While the pointer or focus is
  on the card, it holds where it is drawn, stepped or not, so Undo never moves under a press or from
  under focus (Q4: "focus inside the card never moves it"). The results' own step measures to the
  same floor.
- **Menus on top:** the seven menus, popovers and tips at `z-[100002]`, as the cog's settings and
  the Rolls list; the keyboard rule's menu case goes.
- **Timers unchanged:** 4 seconds for a result, 5 or 8 for the card, paused as now while the pointer
  or focus is on the card; a toast under a menu keeps counting.
- **Unchanged:** the windows (the party sheet, a roll's or a use's window, Help) over everything;
  the cog's settings and the Rolls list over the toasts; a menu from a toast's own Roll damage drawn
  inside it; the notes' Move and the use window's over-limit warning inside their windows; Help's
  words (`src/features/help/constants.ts:187`, `:218`); the card's look, words and region; the
  Gamemaster's seat, which shows no card, its roll toasts taking the new rules.

## The areas

| Area   | Items    | Repositories | Size | Owner questions      |
| ------ | -------- | ------------ | ---- | -------------------- |
| toasts | 147      | app          | M    | one, before commit 2 |
| layers | 148      | app          | S    | none                 |
| e2e    | 147, 148 | app's e2e    | M    | none                 |

- **`toasts`:** the placement rules and hooks moved to `src/utils` and `src/hooks`; the room rule,
  the strip and the bar handed to both toasts, the shown pane's tabs and prompts handed to the card;
  the scroll listener; one column; the card's keyboard step, and its hold while it's used; and a
  fifth commit, the suites that read the toasts' place made to follow them (`toasts`' T18,
  `favoriting` at 1280, `wildshape` part 24), so that every suite passes as it lands.
- **`layers`:** the seven raised, and the keyboard rule's menu case gone, with its two tests.
- **`e2e`:** new checks alone: the tops at 390, 768, 844 × 390 and 1280, the card's step and hold,
  and the card with a result on a sideways phone, in `endturn`; the strip followed as `encounters`'
  Combat pane scrolls; the menus over a toast in `toasts`' T10.

## Order of work

The lanes are the app's alone and light but for their e2e runs. Three steps:

1. **`toasts`' first commit, alone:** the move, which both areas then edit.
2. **`toasts`' other four commits and `layers`, at once.** `layers`' first commit (the seven)
   touches no file of `toasts`'; its second changes `keyboardFocusUnder`'s last line (`:117`) and
   its JSDoc (`:97-103`), where `toasts`' fourth changes its check at `:113`, the second, and the
   same JSDoc. The second to land rebases on the first and writes the JSDoc whole, as `toasts.md`'s
   commit 4 words it. Changed on 2026-12-16 to match the build: each lane built on commit 1 alone,
   and the landing put `layers`' two commits on `toasts`' five, writing the JSDoc whole there.
3. **`e2e`,** written alongside from step 1, run and landed last, once both are in: its checks are
   new, and read the build whole. Its proofs (a scratch build each, `e2e.md`) are made then.

### Files two areas change

- **`src/utils/toast-place.ts` and its test:** `toasts` (the move, the room rule, `clearOfFocus`'s
  floor and `after`, the toast-area skip at `:113` as moved, a row of U27's "nothing with" table)
  and `layers` (the menu case at `:117`, U27's menu case at `roll-toasts.test.ts:1208-1216`
  deleted). Both write `keyboardFocusUnder`'s JSDoc (`:97-103`): the second to land writes it whole,
  as `toasts.md`'s commit 4 words it.
- **`src/features/rolling/components/roll-toasts/roll-toasts.test.tsx`:** `toasts` (C8, C22 and C25
  cases) and `layers` (C25's menu case replaced, in its place).
- **`e2e/toasts-e2e.mjs`:** `toasts`' commit 5 (`placeOf`'s comment, `measurePlace`, `misplaced` and
  T18, for item 147) and `e2e` (T10's tail, for item 148).
- **`e2e/regress.sh`:** `toasts`' commit 5 (`favoriting`'s wants, `:246-247`, and the words for item
  109 at 1280 in the comment above them, `:242-243`) and `e2e` (`toasts`' run and comment, `:95-97`;
  `endturn`'s, `:217-222`; `encounters`', `:333-341`).

**The documents.** CHANGELOG.md and ROADMAP.md (items 147 and 148 done, the batch marked done) are
written, and e2e/README.md read for anything the batch makes untrue (it lists no suite's checks: the
comments above the runs in `regress.sh` name them, and change with the suites), in one documents
pass at the end, as in batches 14 to 17. Help needs no change. No module document changes. With this
plan, items 147 and 148 in ROADMAP.md each gain a sentence before "In batch 19." saying the design
was settled on 2026-12-14 and is planned here (`:1076-1081`, `:1093-1096`); nothing else there
changes.

## Protocol and older versions

None: the app alone. Where the app draws its own toasts, and which of its own layers is on top, are
the pages' alone: no event or command changes, nothing new is sent to the module or read from it,
the hello's `features` don't change and no feature gates any of it. The module needs no change
because it never sees the page: it sends a turn's moves and a roll's results as it does now, and the
card and the results are drawn from what the app already holds.

- **An older module:** gets exactly what it got, and its page draws the same places. `endturn`'s
  `SKEW=035` run stops before the parts that change; `encounters`' `SKEW=050` run gains the new
  part's checks as its main run does, a module 0.50.0 drawing the same strip.

## Tests the batch adds

### Jest

About 30 cases new or changed, colocated, each with its commit (`toasts.md` and `layers.md`):

- **`toasts`:** `src/utils/toast-place.test.ts` (moved, with U28 `floorOf`, U29 `toastTopWithRoom`
  and U30 the two starts as tables, and rows in U26 and U27); a new
  `src/hooks/use-toast-place.test.tsx` (the hand-up and its order); cases in `roll-toasts.test.tsx`
  and `turn-toast.test.tsx`, the card's hold among them; and the two integration files of
  `src/features/table/__tests__/`: `game-table.loans.integration.test.tsx:295` (`125px` to `169px`,
  the card below the row) and `game-table.endturn.integration.test.tsx` (the strip, the bar and one
  column wired through `GameTable`). A case that needs a window taller than jsdom's 768 px sets
  `globalThis.innerHeight` to 844 and puts it back after, as `use-keyboard-inset.test.ts:11` and
  `:38-43` do.
- **`layers`:** a class pin in each of the seven menus' tests; U27's menu case deleted; C25's
  replaced by focus in something under the toasts at a z-index of its own, the hook's wiring.
  Changed on 2026-12-16 to match the build: in all, 458 suites and 12,332 tests, where v0.61.0-rc
  had 456 and 12,293; `toasts` added a case this didn't list, in
  `game-table.companions.integration.test.tsx`: the card below the shown pane's row of tabs, not a
  hidden companion's, and below the game's prompts under it while it asks any.

Unchanged and checked: `src/features/help/constants.test.ts:128-132` and `:187-196`, Help's words.

### The e2e

`e2e/README.md`'s "64 suites, 151 runs" stays: no suite or run is added. Wants move as built, about:
with `toasts`' commit 5, `favoriting` 130 and 96 (`DND5E6=1`) to 131 and 97, its two module runs
unchanged, and `wildshape` waiting for the card to go before a click, its wants unchanged; with
`e2e`, `toasts` 153 to 157, `endturn` 73, 77 and 73 to 84, 88 and 84, `SKEW=035` 5 unchanged, and
`encounters` 37 and 37 to 39 and 39. `attacks` and `prompts` are run again unchanged. About 30 shots
retaken or new, among them the sideways phone's and the menus over a toast. The other suites' wide
shots aren't listed one by one, as many wide seats keep their toasts on: the final whole e2e retakes
every shot, and the reviewer looks at each at 1024 px or wider that shows a result or the card,
`favoriting`'s first. Changed on 2026-12-16 to match the build: `endturn` 73, 77 and 73 to 85, 89
and 85, with a check of the room rule at 390 × 520 in part 25, which no check reached at 844 × 390
once the sideways rule came first; and `lanes.conf`'s times with them, `endturn` 859 to 955 s,
`encounters` 119 to 106 and `toasts`' solo time 484 to 511. `favoriting`'s shots, all retaken, show
no result or card, as its one-column check at 1280 reads the log's place and takes no shot of it,
nor does `wildshape`'s part 24; at 1280 the e2e's builder and its break review looked at
`endturn`'s, the card on the sheet's side below its row of tabs.

### No module harness

Nothing in the module, its stand-ins or its harness changes, so no harness is added or run for the
batch: the module's test/README.md's "58 harnesses, 144 runs" stays. The suites load the module as
it stands, through the stand-ins as every suite does.

## Owner questions

One, before `toasts`' commit 2: the first Open point, a phone turned sideways on a sheet tab, where
the rule as chosen brings the card below the tabs and the results 73 px lower than today. With no
answer by then, the rule as chosen is built. Your five answers settle the rest; what the plans add
beyond them is listed as the planner's calls in each plan and under Open points, and none changes
what you chose.

Answered on 2026-12-15, about 8:20 AM Eastern (asked about 10:20 PM the evening before): "At the
top, as today". Wherever the window is wider than tall and under 500 px high, as on a phone turned
sideways, the card and the results keep today's place, the card at the top over the tabs for its 5
to 8 seconds; `toasts`' commit 2 builds it so, and `endturn` part 25 checks it on Thorin's tab.
Changed on 2026-12-16 to match the build: unless the keyboard's focus is on a tab under the card,
which it then steps below, as Q4 asks: the step doesn't ask whether the window is turned sideways
(U26's rows for the card at a floor of 390).

## To check at the table (draft)

For the release's "To check at the table", which the documents pass writes: built and tested in
Chromium against stand-ins only. Every check is the app's, with the module as it is.

1. **The card on a phone's Combat tab** (`toasts`): End turn on a phone; the card comes up below the
   turn panel, its heading and what it says next in sight; a roll made then comes up below the card.
   With two encounters, a scroll of the Combat pane: the card follows the panel up.
2. **The card on a tablet** (`toasts`): at 768 px on Combat, "Next:" and End turn clear of it.
3. **The card on a wide screen** (`toasts`): at 1280 px or wider, with companions, the card below
   the companion's or the character's tabs on the sheet's side; a roll made then comes up under it
   in one column, not over the combat column; the cog's settings and the Rolls list still over both.
4. **A phone turned sideways** (`toasts`): on Combat, the card at today's place under the header, a
   roll's result under it and wholly in sight; on the character's tab, below its tabs, or at today's
   place if you choose that (Open points). Changed on 2026-12-16 to match the build: at today's
   place on the character's tab too, as you chose (Owner questions), over the tabs for its 5 to 8
   seconds, unless the keyboard's focus is on a tab under it, which it steps below as Q4 asks; and
   on Combat a waiting result under it. ROADMAP.md's v0.62 section holds the six as built, with
   those and, in check 1, a waiting result, and the scroll where the Combat pane scrolls, as with
   two encounters on a small phone; in check 2, a companion next; in check 3, End turn by its
   button; and in check 5, at 1280 px, the window short enough for the sheet to scroll, as
   1280 × 560, and the sheet scrolled until the header card's first buttons lie under the card, and
   that it rests on Chromium alone.
5. **The keyboard** (`toasts`): within the card's 8 seconds, Tab onto a control under it; it steps
   just below, and comes back as focus leaves. Tab onto it again, then click Undo where the card
   stepped: the card stays put under the press, and the turn is taken back.
6. **Menus on top** (`layers`): where a roll result shows, a row's menu, the hit points popover and
   a condition's tip open over it; a result that doesn't wait goes at its time, covered or not; a
   waiting one is still there once the menu is closed, still waiting, its Roll damage in reach.

## How the batch is built and checked

- **Before `toasts`' commit 2:** the first Open point's answer, or the rule as chosen where none has
  come. It came on 2026-12-15 (Eastern): today's place on a phone turned sideways. Each lane
  builds in its own worktree of the app, on the branch's head as the order of work leaves it.
- **Per area:** a builder; an independent reviewer who breaks the code on purpose to prove each test
  catches what it claims (each plan names its proofs: `toasts`' rule, floor, hand-up, scroll,
  column, skip and hold, and its commit 5's two scratch builds; `layers`' seven pins; `e2e`'s six
  scratch builds); up to three fix rounds, then a round for minor points. Changed on 2026-12-16 to
  match the build: one fix round each: `toasts`' for three test gaps its reviewer found (nothing
  pinned the card to `cardStart` rather than `resultsStart`, nor the sideways rule's "wider than
  tall", and U28's row for a bar out of sight passed whatever `floorOf` did), its reviewer making 77
  Jest mutations and commit 5's two scratch builds; `layers`' for C25's case, replaced where it was
  to be deleted; `e2e`'s for a stale read, the room rule no check reached and a frame bound a busy
  machine could pass. Then a round for minor points each, `layers`' making `toasts.md`'s overlaps
  say C25's case is replaced. Each lane wrote its changes into its plan as it went. `e2e`'s builder
  made the six proofs its plan then named in place in the lane's worktree, one mutation per build,
  each put back; its reviewer made them again in scratch builds, with four of its own, and its
  rounds made them there too, the frame-late measure's for the first time (`e2e.md`, Proofs).
- **Landing:** a lander puts the area on the branch and runs its checks: the whole Jest, typegen,
  `tsc`, ESLint and Prettier on what it writes, each commit passing Jest, `tsc` and ESLint alone;
  and the e2e suites its plan names (`toasts`: `endturn`, `toasts`, `favoriting`, `wildshape`,
  `encounters`, `attacks` and `prompts`, at the wants it leaves, `favoriting` 131 and 97; `layers`:
  `toasts` and `phone`; `e2e`: `endturn`, `encounters` and `toasts` at their new wants, and
  `favoriting`, `wildshape`, `attacks` and `prompts` again). An independent verifier checks the
  landing. Each landing is pushed once verified. Changed on 2026-12-16 to match the build: two
  landings. `toasts` and `layers` landed together, seven commits on 40ab5ca, the JSDoc written whole
  as `toasts.md`'s commit 4 words it, each commit passing typegen, `tsc`, ESLint and its related
  Jest alone, and eight suites run at their wants on a fresh build, 19 runs: `attacks`, `prompts`,
  `phone`, `toasts`, `endturn`, `favoriting`, `wildshape` and `encounters`. Then `e2e`, its three
  commits each passing `node --check`, `bash -n` and Prettier, with seven suites, 18 runs, each at
  its want, `endturn`'s, `encounters`' and `toasts`' new.
- **The documents pass:** a writer, then checks, each finding fixed, until a check finds nothing
  blocking. Prettier on every document changed. It adds to ROADMAP.md, as items found in this
  batch, the roll results' missing hold: after item 109's step, a mouse's press on a waiting
  result's Roll damage or × is lost, as today, and after the card's step too; and the card's hold
  over what comes under it: prompts that come under the tabs while the mouse rests on the card stay
  under it, out of reach, until the mouse leaves (`toasts.md`, Risks). Changed on 2026-12-16 to
  match the build: three, items 178 to 180, numbered from 178 as batch 20's plan holds 177: the two
  above, and a press the moment the pointer reaches a stepped card, which can send it back, met in
  `e2e`'s part 9.
- **Final checks:** the whole e2e on a fresh build (64 suites, 151 runs, each at its want); the
  app's checks (Jest, typegen, `tsc`, ESLint, Prettier on the documents, `next build`). The module
  harness isn't run, as nothing in the module changes. Changed on 2026-12-16 to match the build: on
  011404a, 150 of the 151 runs at their wants, `companions` under `MIDI=1` stopping at 138 of 147 in
  part 16, item 167's race, and passing 147 of 147 run again alone; and the app's checks each clean,
  `prisma generate` and the migrations against the schema among them.
- **Pull requests:** the app's one, opened on your word.

## Open points

- **A phone turned sideways, on a sheet tab: asked of you before `toasts`' commit 2.** Q1's risks
  said "On a phone turned sideways it stays at the top, as today". The room rule you chose keeps
  today's place on Combat there (the strip ends about 282 of 390), but on Thorin's tab, with his
  companions' row, the tabs end about 174, and 182 + 158 is 340, within 390: the card comes below
  the tabs, at about 182 to 247. What that costs, from the shot `l-row-menu-844x390-today`: the
  results start at about 255, 73 px lower than today's 182, with 135 px to the screen's foot where
  today there are 208; a second result, from about 348, runs past the foot, where today it starts at
  about 276 with its Roll damage in sight (358 to 390). The other way: today's place wherever the
  window is wider than tall and under 500 px high, a few lines in `cardStart` and a row in U30. With
  no answer by then, the rule as chosen is built, and the build's shots `endturn-sideways-sheet`
  show it. Answered on 2026-12-15 (Eastern): "At the top, as today", the other way. Changed on
  2026-12-16 to match the build: the strip ends at 231 on Thorin's turn and 283 on Brakka's (Heights
  as constants).
- **Two widths in one column:** the card is at most 420 px and the results' log 448, both centred,
  14 px a side apart. Unchanged here; say if you want them one width.
- **Heights as constants:** 65 and 85 px are read from the shots, not the live page, as the card
  isn't drawn when the rule first decides. A taller result (an area attack naming many) scrolls in
  its region on a screen that only just fits, as now (C23). The e2e reports the page's numbers.
  Changed on 2026-12-16 to match the build: the e2e measured the card at 66 px, where `TURN_CARD` is
  65, and a check's result at about 85, so the 158 px fits the card and a check's result; a waiting
  attack's, its Roll damage in it, measured 126 (151 to 277 at 844 × 390), and with the card would
  want about 200, so it scrolls in its region where the room only just fits. At 844 × 390 the row
  ends at 174, and the strip at 231 on Thorin's turn and 283 on Brakka's, where "about 282" here was
  Brakka's; the checks hold either way, as 231, 8 and 158 make 397, past 390, and the sideways rule
  comes first.
- **Calls that depart from the write-up you chose from:** the placement rules and their two hooks
  move to `src/utils` and `src/hooks` first, as CLAUDE.md §4 and §7 ask of code two features share;
  the strip, the bar and the pane's tabs and prompts reach the toasts by a context in `src/hooks`,
  not props threaded through four components; the results keep today's start below the tabs, with no
  room check there; below the strip the results take the same 158 px of room whether a card shows or
  not, as your answer words it ("keeps both at today's place"), so on a sideways phone's Combat tab
  with no card, where 290 + 93 would fit, they keep today's start below the header; the strip's
  ancestors are watched rather than `CombatTracker`'s markup known; and the card holds while the
  pointer or focus is on it (`toasts.md`, Calls).
- **No sheet:** a character with no sheet keeps today's place, over its companions' row where it has
  one, as "wherever no sheet shows" says. Say if you'd rather the card come below the companions'
  row there; it's a fix round's few lines (the no-sheet pane handing up the row). The same lines
  would cover a moment it comes over the row with a sheet: a companion's tab chosen for the first
  time hands nothing up until its sheet comes, so a card that shows goes below the header, under the
  pointer that chose the tab, and holds there until the pointer moves (`toasts.md`, Risks). Changed
  on 2026-12-16 to match the build: built as said, and recorded in ROADMAP.md with the hold's other
  cases as item 179.
- **CHANGELOG's heading** is the documents pass's: today's top is `## v0.61.0-rc`, batch 17's
  (CHANGELOG.md:22). Changed on 2026-12-16 to match the build: `## v0.62.0-rc`, above v0.61.0-rc,
  which batch 20's entries are to join.

## Corrections to the write-up you chose from

The page's write-up cites 8b93c2f, whose app code is d430645's. Read against it:

- **Its tests a build would change:** `endturn-e2e.mjs:756-761` and `:779-788` check the card clear
  of the column sideways, not its top, and hold; of the loans test's three tops only `:295` moves
  (125 to 169), as `:302` and `:305` stand; "T11 (`:945-977`)" is T10's tail; T18 and
  `measurePlace`, `favoriting`'s item 109 checks at 1280 and 1366, and a new possible catch in
  `wildshape` part 24 (the card over the Owl's first rows) were missing (`toasts.md`, commit 5).
- **Its "As built"** threaded the panel through `creature-sheets.tsx` and `character-pane.tsx` but
  missed `OwnSheet` and `CompanionPane` between them; the context replaces it (`toasts.md`).

## The stale claims in items 147 and 148

Item 147 (ROADMAP.md:1069-1081) against d430645:

- "Starts just below the page's header (from v0.61, below the Also playing strip)", and "at 100001,
  as the roll toasts are": hold (`turn-toast.tsx:68`, `:95`; `game-table.tsx:124`, `:351`;
  `roll-toasts.tsx:86`).
- "From 1024 px it lies for its 5 seconds, or 8 with Undo": the times hold at every width, stand
  still while the pointer or focus is on the card (`use-turn-toast-card.ts:139-178`), and cards
  other than ended, sent, refused and kept, the holding card among them, have none
  (`turn-toast/utils.ts:59-63`).
- "Over the companions' row of tabs, each companion's tab under it": from 1024 px the card keeps to
  the sheet's side (`turn-toast.tsx:96-97`) and is at most 420 px (`:114`), so at 1280 the
  character's own tab, at the row's left, is clear of it, and at 1024 half covered.
- "On a phone, over the top of the Combat pane": on the Combat tab; after a hold of the bar's Combat
  tab it lies over the sheet's tabs, and with two encounters over their tabs.
- "Where End turn's heading takes focus and is half hidden": the heading takes focus only after End
  turn's own button (`use-turn-focus.ts:37-52`), not after a hold, and draws no ring
  (`turn-panel.tsx:83-93`).
- "At 768 px over 'Next:' and the top of End turn": where a companion is next, so End turn stays.
- "A tab reached by the keyboard meanwhile is under it" and "Item 109 moves the roll toasts alone":
  hold (`roll-toasts.tsx:67`, the one `useClearOfFocus`).

Item 148 (ROADMAP.md:1082-1096) against d430645:

- "Seven are drawn at `z-50`, under … 100001 and the dice's 100000": holds for those opened from the
  sheet; one opened in the party sheet is in the top layer, and one from a toast's own Roll damage
  inside the toast.
- "A condition's tip shown there on hover": on keyboard focus too (`condition-tip.tsx:30-36`).
- "Until its × is pressed": pressing × closes the menu too, as any press outside it does; and on a
  phone the menu can lie almost wholly under the toast.
- "Item 109 moves the toasts only for one opened from the keyboard": for focus that shows its ring
  (`roll-toasts.ts:89-95`), and the roll toasts only.
- "But below only the control with focus in … Return's and holdings' popovers": Return's focuses its
  Stay button on its last row (`return-popover.tsx:47`) and the holdings' opens above the button
  that keeps focus (`holdings.tsx:117`), so both are cleared anyway.
- "The owner chose, on 2026-12-03, to leave raising them to a later item": stays, as history.

**How the done record will put them.** The documents pass moves items 147 and 148 to CHANGELOG.md as
done and leaves in ROADMAP.md the one-line "done" note the list keeps for each, as for items 145,
146 and 149 (ROADMAP.md:1065-1067, `:1098`). The CHANGELOG entry says what the page did before in
the corrected words above, not the items' (the times at every width, the own tab clear at 1280, a
phone's three cases, the heading's focus only after the button; the tip on focus too, × closing the
menu, nearly all of it under on a phone), and then what it does now, as "The design as decided"
says.
