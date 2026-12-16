# Batch 19, `e2e`: the toasts' places and the menus' layer, in the real page (items 147 and 148)

Planned on 2026-12-14 (Eastern), from the app at d430645, read only, as README.md says: no suite was
run. Cited lines are the app's at d430645. The app's e2e alone: the module's stand-ins and harness
are unchanged, and every suite loads the module as it stands. No new suite and no new run:
e2e/README.md's "64 suites, 151 runs" (`e2e/README.md:5`) stays. Changed on 2026-12-16 to match the
build: the lane wrote its build into this plan as it went, in its commits and its two rounds, where
it says "as built" and elsewhere: the room rule's check at 390 × 520 in part 25, which no check
reached at 844 × 390 once the sideways rule came first; `encounters`' seat at 390 × 560; part 9's
seat at 1280 × 560, its step read where no late frame can move it, and its press a rested one on
the card's words; T10's rows where the tabs lay them out, nothing scrolled; the proofs and the
risks. The lines that begin "Changed on 2026-12-16" are the documents pass's.

## The item

Jest lays nothing out, so where the card and the results start, the room rule, the card's step and
hold, the strip followed as the Combat pane scrolls and the menus' layer are proved here, in
Chromium, at the widths you saw in the shots, 390 × 844, 768 × 1024, 844 × 390 and 1280 × 800, and
the room rule at 390 × 520, a phone too short for the card and a result below the strip, as at
844 × 390 the sideways rule puts the card below the header before the room rule is asked. This
area adds new checks alone, in three suites; the suites that broke as the toasts moved are mended in
`toasts`' commit 5 (`toasts.md`), which lands with `toasts`. This area lands last, once `toasts` and
`layers` are in, and runs again the four other suites that read the toasts' place.

## What happens now

- **`endturn`** (`e2e/endturn-e2e.mjs`, runs at `e2e/regress.sh:220-223`, wants 73, 77, 73 and 5,
  the comment above at `:217-219`) seats Alice at 390 × 844 (`:266`), a tablet at 768 × 1024
  (`:719`) and a laptop at 1280 × 800 (`:737`), each with toasts off (`seat`, `:253-264`), in
  world-030's world, where the goblin's AC is 12 (`:60`, an `npc` of `world-030.mjs:496`). Part 2
  (`:508-547`) ends the turn by a tap on End turn on the Combat tab (`:527`); part 5's second block
  (`:656-669`) by a hold from the Character tab, which stays there; part 8 (`:718`) at 768. Part 9
  (`:736-790`) checks the card with Undo after a hold clear of the column, and its 8 s with no
  pointer on it, in one check (`:785-788`) from the measure at `:779-784`, then takes the turn back
  by request (`:789`): sideways measures, not tops, which hold. Part 16 (`:1008-1037`) Tabs up to 80
  times to Undo (`:1024-1031`). Part 17 counts the polite, atomic fixed regions (`:1042-1062`).
  Part 25 (`:1317-1379`) checks no page scroll at four widths (`:1320`) and, in `if (SHOTS)`
  (`:1322`), takes the shots `endturn-panel`, `-sending`, `-ended` (the mouse on the card),
  `-takingback`, `-refused`, `-companion` and `-hold`. No check reads where the card starts.
- **`toasts`** (`e2e/toasts-e2e.mjs`, `regress.sh:97`, want 153, the comment above at `:95-96`,
  `solo toasts quiet` in `e2e/lanes/lanes.conf:11`) runs at 390 and 768 (`:606-1425`) during the
  stub's fight on Thorin's turn (`:268-278`), whose combat has no `nextTurn`, so End turn can't be
  pressed there (the module's `test/fvtt/stub.mjs:170-178`; `scripts/command-turn.mjs:74` calls it).
  T4 (`:724-743`) checks the region at 100001, over the dice's 100000. T10's tail (`:937-986`) taps
  the row under three toasts and opens the Rolls popover and the cog over them, and ends on Actions
  (`:985`); T11 follows (`:987`). T12 opens the toast's own menu by a long-press below 768 and a
  right-click at 768 (`:1054-1055`). Its `placeOf`, `measurePlace`, `misplaced` and T18 are
  `toasts`' commit 5's.
- **`encounters`** (`e2e/encounters-e2e.mjs`, `regress.sh:340-341`, wants 37 and 37, the comment
  above at `:333-339`): two encounters; part 3 ends Pip's turn by a hold and clicks Undo on the card
  (`:231-246`); part 4 clicks Pip's encounter tab (`:248-280`); part 5 begins at `:281`. No seat is
  short enough for its Combat pane to scroll.
- **Read the toasts' place, run again here:** `favoriting` and `wildshape`, as `toasts`' commit 5
  leaves them; `attacks` (`attacks-e2e.mjs:795-812`) and `prompts` (`prompts-e2e.mjs:284-298`), each
  below the row or the prompts, which the build keeps.

## The plan

### Two readers each suite writes for itself

Each suite that measures gets the same two page functions, written in it as `placeOf` is (Calls):

- **`turnPlace(page)`:** the card's region (`body > [aria-live="polite"][aria-atomic="true"]`), its
  set `top`; the strip (`[data-turn-panel]`), the sheet's row
  (`[role=tablist][aria-label="Character sheet"]`'s parent), the prompts, the header and the table's
  bar (`nav[aria-label="Table"]`), each box or none; and the rule's `want`, worked out in the page
  as `cardStart` does it, with the floor the bar's top where it's wider than tall, else
  `innerHeight`. Measured with no card showing where it can be, as the region's `top` is set before
  one does.
- **`under(page, point)`:** what `document.elementFromPoint` finds at a point, and whether it is
  inside a given element, for "the heading isn't under the card" and "the menu is on top".

### `endturn` (item 147)

- **Part 2** (390, Combat, after the tap's card shows, `:533-544`): the card's region starts 8 px
  below the strip, and the heading's and "Next:"'s centres are their own, not the card's, as part 8
  reads "Next:": both lie in the strip, where a card at today's place would cover them, and the
  panel's own centre lies far below any card. One check.
- **Part 5's second block** (390, the hold from the Character tab that stays there, `:656-669`): the
  card's region starts 8 px below the sheet's row, or its prompts where it asks any. One check.
- **Part 8** (768): with the Combat pane shown, the card after the rail's hold starts 8 px below the
  strip, "Next:" and the panel under it uncovered. One check.
- **Part 9** (1280): on the card with Undo after the hold, from the measure at `:779-784`, a check
  of its own beside `:785-788`'s: its region starts 8 px below the sheet's row (or its prompts), on
  the sheet's side as now. That card's 8 s are checked with no pointer or focus on it, so the
  keyboard's checks take a second card, after `undoByRequest` (`:789`):
  `endByButton(laptop, 'Brakka’s turn', 'cbBrakka')` (`:454-464`), and Undo waited for. As built,
  at 1280 × 560 with the sheet scrolled: at 1280 × 800, the sheet at its top, no control of the
  header card meets the card's box (the first lies 4 px below its foot), and the Character tab
  doesn't scroll there; so the window is made 560 tall, as `favoriting` resizes its own, and the
  sheet scrolled until the first control across the card lies 10 px under its top (60 px), both put
  back after. Then:
  - **the step** (Q4): a control under the card found in the page (the first focusable whose box
    meets the card's, in the header card), focused with its ring as `favoriting` does (focus,
    Shift+Tab, Tab, `favoriting-e2e.mjs:1052-1054`), and the card's region 8 px below it, rounded
    up, within a frame. One check. Within a frame, read so that no late frame can move it: the page
    measures in the first frame after the key and React sets what it measured in a task after that
    frame, which a busy machine may run after the next frame begins; a keydown listener of the
    suite's, added after the page's, asks for a frame callback that runs just after the page's
    measure, and the region's set top is read in the task that callback posts, after React's.
    Shift+Tab's own measure is let finish first (the set top unchanged three frames running, thirty
    at most) before the listener is added and Tab pressed, so that a measure a frame late can't
    have Shift+Tab's land after Tab's focus move and pass.
  - **the hold on focus:** `undo.focus()`, and the region stays where it stepped, Undo inside it.
    One check.
  - **the hold on a press:** the control focused with its ring again, then the mouse brought onto
    the card's words, let rest there 300 ms, and pressed and held 100 ms
    (`mouse.click(…, { delay: 100 })`): the region still where it stepped as the button goes up,
    noted in the page by a `pointerup` listener, focus gone from the control to the page. The
    words, not Undo: a press on Undo focuses it, and focus's hold would keep the card whatever the
    pointer's did; the words take no focus, so the pointer's hold alone keeps it. One check, read
    before Undo is pressed, so that a miss says so. Then Undo by its button, the turn taken back to
    Thorin, and the mouse moved to (5, 600), as part 25 leaves it (`:1352`).
- **Part 25, a phone turned sideways** (844 × 390): a seat opened as `seat` does but with roll
  toasts on, added to the page-scroll check at `:1320` (one check), and outside `if (SHOTS)`, after
  its own `gmTurnTo('cbThorin')`:
  - on Thorin's tab, with his companions' row, once a card shows there (the turn ended by a hold of
    the rail's Combat tab, which stays on the tab, once the tab offers to end Thorin's turn, as the
    page hears of the Gamemaster's move by its own poll, and Undo waited for): the region 8 px below
    the sheet's row (about 174), with room; or at today's place, if you choose that before `toasts`'
    commit 2 (README.md, Open points). One check. Answered on 2026-12-15 (Eastern): today's place,
    so it asserts that. Read once the card shows, never straight after the tab is chosen: the row is
    in the page on every tab and laid out on its own only, so the page measures again a frame and a
    task after the tab shows, which a read at once can come before. Then Undo by its button.
  - **a card and a result:** on Actions, a Longsword attack at the goblin with the d20 forced to 15
    (a `forceD20` as `toasts-e2e.mjs:518` writes it; AC 12, so a hit, its result waiting for its
    damage); then Combat by the rail, and End turn by its button. Once Undo shows: the card's region
    at today's place, 8 px below the header, by the sideways rule (the strip, about 282, would
    leave no room either), one check, read once the card shows as on Thorin's tab; the results'
    region 8 px below the card's foot, the waiting result's foot within 390, and its Roll damage
    what `under` finds at its centre, one check. Then Undo by its button, and the result dismissed
    by its ×.
  - Its shots, where `SHOTS` is set: `endturn-sideways-sheet` (the card on Thorin's tab) and
    `endturn-sideways-combat` (the card and the result), light and dark, each as its card shows. The
    seat is closed after.
- **Part 25, the room rule** (390 × 520, not sideways): Alice's window made 390 × 520, as part 9
  makes the laptop's 560 tall; on Combat, End turn by its button, and once Undo shows, the card's
  region 8 px below the header, as the strip (about 314 on Brakka's turn) leaves no room for the
  card and one result above the bar (about 449). One check. Then Undo by its button, and the window
  put back to 390 × 844.
- **Part 25's shots retaken,** every one, as the card now lies below the strip on Combat; the mouse
  moved onto the card's box as now (`:1343-1344`).
- **Wants** (`regress.sh:220-222`): twelve checks, one each in parts 2, 5 and 8, four in part 9
  and five in part 25: 73 to 85, 77 to 89 (`MIDI=1`) and 73 to 85 (`DND5E6=1`); `SKEW=035`'s 5
  stays, as its block finishes before these parts (`:470-491`). The comment above the runs
  (`:217-219`) gains the card's place, its step and its hold, and the room rule. Set as built.

### `encounters` (item 147)

- **A new part, "the card follows the turn panel"**, between parts 4 and 5 (`:248-280`, `:281`),
  before parts 10 and 11 end the den: a seat at a phone short enough for the Combat pane to scroll
  with both encounters, 390 × 560 as built (the builder sets the height from the page: the pane's
  `scrollHeight` past its `clientHeight` first, or the part fails saying so, and the room rule
  holding at the strip's lowest; at the planned 390 × 640 the pane had 38 px to scroll, too few for
  the strip to stick). On Combat, the card's region 8 px below the strip, under the encounters'
  tabs, read once the strip shows and the page has set the region where the boxes say, or 3 s on,
  without failing there: the pane is mounted on every tab, so its tabs and strip are in the page
  before Combat is drawn, and the page sets the region a frame and a task after the pane is laid
  out. Then the pane scrolled by the tabs' height and more, the strip stuck at the pane's top, and
  the region 8 px below it within a frame, read as `endturn`'s step is (a scroll listener of the
  suite's, added after the page's, asks for the frame callback). Two checks, at no turn's end: the
  region's `top` is set with no card. The seat is closed after.
- **Pip's shots** (`shots('pip', seats)`, taken with `SHOTS` alone): as built, the pointer is moved
  off the card first, to the window's left edge, as `wildshape`'s part 24 moves it, and the card
  waited out after. Else part 5's card holds over the companions' row under the pointer still on
  Pip's tab, the case `toasts.md`'s Risks accept ("A companion's tab chosen for the first time"),
  and the shot reads as if Q1 weren't built. No check.
- **Wants** (`regress.sh:340-341`): 37 to 39 in both runs, the `SKEW=050` run reaching the part as
  the main run does; the comment above (`:333-339`) gains it. Set as built.

### `toasts` (item 148)

- **T10's tail**, after `:985`, before T11 (`:987`), Q2, with the waiting toast up. Each press is
  made at a point the toast leaves clear, found in the page by `document.elementFromPoint`, and
  placed so that what opens reaches under the toast. T10's `longPress` (`:614-622`) and a locator's
  right-click press the centre of the button's box: where that centre is under the toast, the finger
  lands on the toast, or Playwright refuses the click, and the check fails for the wrong reason.
  - **A row's own menu**, from its name (`action-entry.tsx:87`, `:108-133`), on the Features tab.
    As built, no tab is taller than the window, so nothing is scrolled: the rows lie where the tab
    lays them out. At 390 the toast spans the screen, and a finger's menu opens above the finger
    (`menu-points.ts:76`): the row across the toast's foot (Second Wind, Features' last) is held low
    on its name, 6 px above the row's foot and below the toast's, a touch held and lifted at that
    point by `Input.dispatchTouchEvent`, as `longPress` does at the centre. At 768 the log is 448 px
    wide and centred, 160 to 608, and a mouse's menu opens below and right of the pointer
    (`menu-points.ts:78`): the row level with the toast (Breath Weapon) is right-clicked at a point
    of its name left of 160, by `page.mouse.click(x, y, { button: 'right' })`, and the menu, 224 px
    wide at least (`min-w-56`, `choice-menu.tsx:90`), reaches under the toast.
  - **The hit points popover**, from its tile on the Character tab, whose header card alone holds it
    (`sheet-panel.tsx:76-89`). Nothing is scrolled here either: two checks (Strength, Dexterity) are
    rolled first, so that the waiting toast, the oldest of three, lies over the tile, its top a few
    px below the tile's (308 for 297 at 390, 313 for 311 at 768, in the runs). At 390 no point of
    the tile is then clear of the toasts, so at both widths it is opened by its own click sent to it
    (`dispatchEvent('click')`), as if the toast had come up while it was open; it hangs below the
    tile (`hit-points-menu.tsx:54`), over the toast's lower part. Then Actions again by its tab, as
    `:985` leaves it for T11.
  - At the overlap's centre `under` finds the menu or the popover, not the toast; each closed by
    Escape, the waiting toast is still there, still waiting, its Roll damage reachable once the menu
    is closed. Two checks at each width; shots `toasts-${width}-menu-over` and
    `toasts-${width}-hp-over`, light.
- **T4** (`:724-743`) unchanged: the region at 100001, the dice at 100000.
- **Want** (`regress.sh:97`): 153 to 157, two checks at each of the two widths; the comment above
  (`:95-96`) gains them. Set as built.

### `regress.sh`, `lanes.conf`, the README

- The wants above in `regress.sh` (`:97`, `:220-222`, `:340-341`), and the comment above each of
  those runs that names what it checks (`:95-96`, `:217-219`, `:333-339`). `favoriting`'s wants and
  comment are `toasts`' commit 5's.
- `lanes.conf`'s times for `endturn` (859 s, `:13`) and `encounters` (119 s, `:37`) from `times.tsv`
  once run. Changed on 2026-12-16 to match the build: `endturn` 859 to 955 s and `encounters` 119 to
  106, each its runs' sum in `times.tsv`, and `toasts`' solo time 484 to 511 (`:15`), its want 153
  to 157.
- `e2e/README.md`: no change. Its counts stay, and it lists no suite's checks: the comments in
  `regress.sh` do.

### Commits, in order

1. `test(e2e): the turn's card's place, its step and its hold, in endturn (item 147)`.
2. `test(e2e): the turn's card follows the Combat pane's strip, in encounters (item 147)`.
3. `test(e2e): menus and the hit points popover over a waiting roll result, in toasts (item 148)`.

Each carries its suite's wants and comment in `regress.sh`, its time in `lanes.conf` where it moves,
and the batch's two attribution lines.

## Protocol and older versions

None: no event or command changes, and every suite loads the module as it stands. The older modules'
runs: `endturn`'s `SKEW=035` finishes before the parts that change (`endturn-e2e.mjs:470-491`), its
5 unchanged; `encounters`' `SKEW=050` gains the new part's two checks, a module 0.50.0 drawing the
same strip; `favoriting`'s `SKEW=036` and `SKEW=046` finish before `toasts`' commit 5's checks,
their 9 and 6 unchanged.

## Calls made in planning

- **The rule's want worked out in the page,** in `turnPlace`, from the boxes, the room rule's 158
  and the floor, not read from the app: a check that asked the app where it meant the card to be
  would pass whatever it did.
- **No shared module for the readers:** each suite keeps its own measures, as `placeOf` is `toasts`'
  own; a module for two short page functions would tie three suites' measures together.
- **The card with a result on a sideways phone in `endturn`, not `toasts`:** the room rule is for
  the card and one result together, and only `endturn` can end a turn: `toasts`' fight is the
  stub's, whose combat has no `nextTurn`.
- **The keyboard's checks on a second card:** part 9's check of the card's 8 s needs no pointer or
  focus on it, either of which pauses it; the step and the hold need both.
- **A new seat, 390 × 560 as built (planned about 390 × 640), in `encounters`:** no seat today is
  short enough for the Combat pane to scroll with both encounters, and following the strip is the
  point.
- **Chat, 1024 px, and 1280 px without companions left to Jest:** each is a row of U30 or a case of
  `turn-toast.test.tsx` or the endturn integration file, and adds no layout the four widths here
  don't.
- **The suites that broke are `toasts`' commit 5,** so that `toasts` lands with every suite at its
  want; this area adds checks alone.

## Questions for the owner

None. README.md's first Open point, asked before `toasts`' commit 2, decides what part 25's check on
Thorin's tab asserts. It was answered on 2026-12-15 (Eastern): today's place.

## Proofs (each made once, in a scratch build, then put back)

Each in a scratch build of the branch with both areas in, the suite run once, its want missed by the
named checks:

- the room rule dropped (`toastTopWithRoom` keeping every start): `endturn` part 25's check at
  390 × 520 fails; at 844 × 390 the sideways rule keeps the card below the header without it;
- the sideways rule dropped (`turnedSideways` false): `endturn` part 25's check on Thorin's tab
  fails, its row leaving room; on Combat the room rule keeps the card below the header without it;
- the strip not handed to the card (`place.panel` always null in `useToastShare`): `endturn` part 2
  fails, and so does `encounters`' new part's first check, with its words;
- the scroll listener removed: `encounters`' new part fails its second check;
- `choice-menu.tsx` back at `z-50`: `toasts` T10's menu check fails;
- the card's `useClearOfFocus` given `on` false: `endturn` part 9's step check fails;
- the hold dropped (`held` unread): `endturn` part 9's two checks of the hold, on focus and on a
  press, fail;
- the pointer's hold dropped (the card resting only while focus is in it): `endturn` part 9's check
  of the press fails, the focus check passing;
- a measure a frame late (a second frame in `useClearOfFocus`'s `soon`): `endturn` part 9's step
  check fails. Changed on 2026-12-16 to match the build: the builder made the six the plan first
  named, all but the sideways rule's, the pointer's hold's and the frame-late measure's, in place in
  the lane's worktree, one at a time, each put back, and its break review made those again in
  scratch builds, with four of its own, among them the sideways rule's and the pointer's hold's.
  Three passed: the room rule dropped, as no check reached it at 844 × 390 once the sideways rule
  came first; the sideways rule dropped, as part 25's check on Thorin's tab read the region before
  the page had measured it again; and the pointer's hold dropped, as part 9's press was on Undo,
  whose focus held the card. The fix round added the check at 390 × 520 and read the sideways
  places once a card shows, and the round for minor points pressed the card's words, the pointer let
  rest there first, and made the frame-late measure's proof for the first time, in a scratch build.
  Each proof was made again in a scratch build and failed as named, the room rule's with `endturn`
  at 83 of its 85; and with a 150 ms busy task added to the page, the new checks still passed.

## Risks

- **Fonts and heights.** The room rule's 158 px is measured from the shots; the sideways checks
  assert today's place on Combat and on Thorin's tab, where the row, from the shots' 174, leaves
  room, and the strip, from their 282, doesn't. If the page measures otherwise, the builder reports
  the numbers rather than bend the check (README.md, Open points). The room rule's check at
  390 × 520 counts on the strip ending about 314 on Brakka's turn, as at 390 × 844, and the bar
  about 71 px tall: 322 and 158 pass 449 by 31 px. Changed on 2026-12-16 to match the build: at
  844 × 390 the row ends at 174, and the strip at 231 on Thorin's turn and 283 on Brakka's, so the
  sideways checks hold as asserted: 231, 8 and 158 make 397, past 390. The card measured 66 px, and
  a waiting attack's result 126.
- **The keyboard's checks at 1280** need a focusable control under the card. At 1280 × 800, the
  sheet at its top, none meets the card's box: the header card's first control lies 4 px below its
  foot. So, as built, the window is 1280 × 560 and the sheet scrolled 60 px, as part 9 says; if
  none meets it even so, the check fails saying so.
- **Part 16's Tab walk** passes controls under the card on its way to Undo; the card steps as it
  goes, and comes back as focus leaves each. It still reaches Undo (portalled last), where the card
  holds.
- **The press** is a mouse's, at 1280, on the card's words: a press on Undo would focus it, and the
  check would pass on focus's hold with the pointer's dropped. A tap on a phone takes the pointer's
  hold, by the pointer on the card, and isn't checked apart. The pointer rests on the words before
  it presses, as a hand's does: the page holds the card once it has rendered with the pointer on
  it, and a press in the instant the pointer comes moves focus, and the page measures, before then
  (as built, a move-and-press at once failed the check on a correct page).
- **`encounters` at 390 × 560** is a new seat in a suite that opens three; its time grows by one
  page's load.

## Overlaps with the other areas

- **`toasts`:** its commit 5 changes `toasts-e2e.mjs` (`placeOf`'s comment, `measurePlace`,
  `misplaced` and T18), `favoriting-e2e.mjs`, `wildshape-e2e.mjs` and `favoriting`'s lines in
  `regress.sh` (`:242-243`, `:246-247`); this area changes T10's tail in the same suite and other
  lines of `regress.sh`, and lands after, on top.
- **`layers`:** T10's checks read its seven raised, and its proof needs `layers`' commit 1 in.

## Size

M: about 200 lines across three suites, `regress.sh` and `lanes.conf`; about 30 shots retaken or
new. Changed on 2026-12-16 to match the build: 601 lines added and 33 taken out across those five
files, 347 of them added in `endturn`; eight new shots, `endturn-sideways-sheet` and `-combat`,
light and dark, and `toasts-${width}-menu-over` and `-hp-over` at 390 and 768, with part 25's and
Pip's retaken.
