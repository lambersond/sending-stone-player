# Batch 22: toast-holds, what holds the toasts and what they follow (items 178, 179, 180)

Part of [batch 22](README.md), which wins where the two differ. The app's code is cited at e601969.
The app alone: nothing here needs the module, and it holds with any.

Changed on 2026-12-23 to match the build: the three fixes landed as 94c9de7, a6e9b32 and d2a556d,
and the e2e commit as 02f2ef4 (README.md). Beyond the plan, from the reviews: presses are kept by
their pointer, so a second finger's release ends no press of the first; a `contextmenu` ends every
press, where a menu takes the release; a lower start that came during a press, or with focus in the
card, is followed down as the press ends or focus leaves, only under the pointer, never up, and
noted; a resize places them through a hold by the frame's measure; `inToastArea` is shared from
`src/utils/toast-place.ts`; and the companion's pane hands up the row only while it's shown and not
ready, `NoSheet` told whether it's shown. `endturn` part 9 sends the move onto the card's words and
the press there together by the DevTools protocol, the 300 ms rest taken out. Proofs on scratch
builds: with commit 1's holds taken out, `toasts` fails at 28 of 161, and `endturn` at 36 of 87 in
five runs of five; with `orientationchange` and the resize's mark taken out, or the mark cleared at
its first frame rather than its second, `endturn` at 37 of 87; with commit 2's following taken out,
at 38 of 87.

## The items

- **178** (`ROADMAP.md:1371`): where the roll results have stepped below a control with keyboard
  focus (item 109), a mouse's press on a waiting result's Roll damage or × sends them back up before
  the button is let go, and the click is lost. The press is among what the step listens for
  (`MOVES`, `src/hooks/use-clear-of-focus.ts:45`); Chrome's press puts focus on the button, in the
  results' region, where no keyboard focus counts (`keyboardFocusUnder`,
  `src/utils/toast-place.ts:196-198`); and the next frame's measure (`use-clear-of-focus.ts:96-99`)
  sets their own start. The results have no hold
  (`src/features/rolling/components/roll-toasts/roll-toasts.tsx:83` passes `bar` alone). Where the
  turn's card has stepped too, the press sends it back, as the pointer isn't on it, and the results
  with it (`belowTurn`).
- **179** (`:1387`): while the pointer rests on the turn's card or focus is on Undo, the card keeps
  its whole place (its pause given as the hook's hold,
  `src/features/table/components/turn-toast/turn-toast.tsx:94-98`; `use-clear-of-focus.ts:88-99`),
  so what comes under it stays under it: the game's prompts under the tabs, the Wild Shape ribbon or
  a companion's switch moving the tabs down; a companion's tab chosen for the first time, whose pane
  hands nothing up until its sheet comes; a window resized or a phone turned. You ruled on
  2026-12-14 that focus inside the card never moves it.
- **180** (`:1398`): the card holds once it has drawn with the pointer on it: `onPointerEnter`
  (`turn-toast.tsx:129`) sets its pause, and the hook copies that into what its measure reads in a
  layout effect after the render (`holding.current = held`, `use-clear-of-focus.ts:83-87`). A press
  in the very instant the pointer comes onto a card stepped below keyboard focus, on its words,
  moves focus off the control before that render, and the next frame's measure, reading no hold yet,
  sends the card back. `e2e/endturn-e2e.mjs` part 9 rests the pointer 300 ms before its press for
  this (`:1027`).

## The design, by file

### Commit 1: holds read from the page (178, 180)

**`src/hooks/use-clear-of-focus.ts`** gains two holds of its own, read from the page, beside the
`held` it's given:

- **A press:** a `pointerdown` in the capture phase whose target is inside any `[data-toast-area]`
  (both regions carry it: `roll-toasts.tsx:108`, `turn-toast.tsx:114`) holds every toast where it's
  drawn, from that same task, until the press ends: `pointerup`, `pointercancel` or
  `lostpointercapture`, or the window's `blur` (a press dragged out of the window and let go there).
  It then measures once. A press elsewhere holds nothing, and the step follows focus as today. So a
  press on the card's words in the instant the pointer comes, inside the turn's region, holds before
  any render (180), with no change to how the pointer's rest is heard.
- **Focus:** while the focused element is inside any toast area (read at measure time from
  `document.activeElement`), the frame's measure (`use-clear-of-focus.ts:96-99`, heard on focus,
  keys, a press, a scroll and the log's size) sets no new start for any toast. So a result's Roll
  damage, focused by Chrome's press, keeps the results and the card where they stepped after the
  press too, until focus leaves. It holds that measure alone, not a change of `own`: the layout
  effect (`:88-92`) asks `held` and the press, not focus, so the results still follow the turn's
  card (`belowTurn`) and the game's prompts while focus is in a toast area (Q8). The card's own
  focus is in `held` already (`onFocus`, `turn-toast.tsx:129-136`), so focus inside it holds it
  whole, as you ruled.
- **The pointer on the card,** kept as built: `held`, the card's `resting` (`turn-toast.tsx:94-98`),
  set by its own `onPointerEnter`, `onPointerLeave`, `onFocus` and `onBlur` (`:129-136`) and copied
  in the hook's layout effect (`use-clear-of-focus.ts:83-87`). The press covers the one instant that
  copy comes too late for (180). The roll results pass no `held` (Q8).
- **A window resized or a phone turned** is measured through every hold (Q7): a card past the new
  floor or off a turned phone is worse than one that moves. Each `resize` or `orientationchange` of
  the window (which the hook comes to hear, as `useToastTop` does, `use-toast-top.ts:83-84`) marks
  the toasts resized afresh, a mark already set extended, until the second frame after the last of
  them; while marked, both the frame's measure and the layout effect for a change of `own` measure
  held or not. Two frames, not one, for the order the browser and React keep: the window's `resize`
  fires in a frame's rendering steps, before that frame's animation callbacks, so the hook's measure
  (`:96-99`, asked from `:108`) runs in that same frame by the old `own` (`wanted.current`, `:81`);
  `useToastTop` sets the new `own` from the same event (`:83-84`), an update React doesn't render in
  the event's task (react-dom 19.3.0 gives `resize` its continuous priority and `orientationchange`
  its default, `cjs/react-dom-client.development.js:26319-26327`), so it renders in a task after
  that frame, and the layout effect of that render, still marked, places the card by the new `own`.
  A mark cleared at the hook's first frame would leave that render skipped under the hold, the card
  where the old `own` put it; a mark not extended would end a turn's hold before the resize that
  follows it. A resize that crosses 64rem, where the sheet and its column come apart or together,
  renders the new `own` before that frame instead: the media query's change, heard by
  `useMediaQuery`'s store (`src/hooks/use-media-query.ts:17`; `SIDE_BY_SIDE`,
  `src/features/table/hooks/use-table-tabs.ts:6`, `:24`), fires in the same rendering steps before
  the frame's callbacks; React renders a store's change in a microtask (`forceStoreRerender`'s sync
  lane, `:8642-8644`, flushed at `:20519`), and `useToastTop`'s continuous update with it (sync
  lanes taken together, `:1151`). So does an open popover or tooltip: floating-ui's `autoUpdate`
  (`src/hooks/use-popover.ts:52`) hears the resize and sets its new place in a `flushSync`
  (`@floating-ui/react-dom` 2.1.9, `dist/floating-ui.react-dom.mjs:160-162`), in a microtask before
  the frame's callbacks, which renders `useToastTop`'s continuous update with it wherever the
  popover's listener came after `useToastTop`'s, as one opened since the page loaded does. There a
  first frame's mark would do; the second is for every resize or turn that crosses no such query
  with nothing floating open. A change the resize sets off later still (a companions'
  row wrapping anew at the new width, measured in a later render) isn't measured through the hold:
  under the pointer alone commit 2 follows it down, and otherwise it's set right as the hold ends
  (Q7). **The log's `ResizeObserver` isn't among them** (`:109-110`): it's heard as a toast comes,
  goes or changes size, and as the card's own words or Undo change, and it keeps asking every hold
  as today, so that neither a result arriving under a focused Roll damage nor Undo appearing under a
  resting pointer moves anything held.
- **Its return:** as `held` is let go, the layout effect measures at once, as today, unless a press
  still holds; as the last press ends or focus leaves a toast area, the next frame measures, so the
  card goes back within a frame of them.

### Commit 2: what a pointer-held card follows (179)

In the hook's layout effect for a change of `own` (`use-clear-of-focus.ts:88-92`), skipped today
while held: while the pointer alone holds (`held`, with no press and focus not inside the card's
wrapper, the hook's `log`), the start measured from the new `own` is taken if it's lower than where
the card is drawn, and a higher one isn't. A prompt coming under the tabs changes `own` through
`useToastTop` (`src/hooks/use-toast-top.ts:29-34`, `:57-63`) and fires no event the frame's measure
hears, nor a change of the log's size, so the layout effect is where it's seen. So a prompt coming
under the tabs, the Wild Shape ribbon, or a companion's switch moving the tabs down takes the card
down with it, its buttons in reach; it never comes up from under a resting pointer; and never during
a press, which the hold is for. Following down moves Undo from under the resting pointer, and what
came in (the prompt's Roll, say) takes its place: a press already begun holds the card, but one
aimed at Undo that lands as it moves can hit the prompt (Q6). Focus in it keeps its whole place, as
you ruled.

### Commit 3: a pane with no sheet yet hands up the companions' row (179)

**`src/features/table/components/creature-sheets/creature-sheets.tsx`** keeps the companions' row's
element (`CreatureSwitcher`,
`src/features/companions/components/creature-switcher/creature-switcher.tsx`, which gains a ref
prop for its outer element, `box` at `:72`, merged with the ref `useSwitcherLayout` gives it, as
React 19 takes a ref as a prop) and passes it to the character's pane with no sheet (`NoSheet`,
`src/features/table/components/no-sheet/no-sheet.tsx`) and to each companion's pane
(`src/features/companions/components/companion-pane/companion-pane.tsx`). `NoSheet` gains
`shown={selfShown}` (`creature-sheets.tsx:101`): it has no `shown` today (`no-sheet.tsx:35-46`) and
stays mounted while a companion's pane is shown (that pane is hidden by a class, `:120-127`;
`NoSheet` is rendered at `:149-160`), so without it the row would be handed up behind a shown
companion's pane, and which hand-up won would hang on the effects' order. Each, while shown with no
sheet (the character's with none, a companion's whose sheet hasn't come), hands it up as its tabs
through `useHandSheetPlace` (`src/hooks/use-toast-place.ts:29-41`, today called by
`character-pane.tsx:204` alone), so the card starts below the companions' row, not over it. Once a
companion's sheet comes, its own pane's tabs are handed up as today, and commit 2 takes the card
down to them under a resting pointer. Without companions there's no row, and nothing changes (Q9).

Changed on 2026-12-23 to match the build: `CreatureSwitcher` hands its outer element up through a
callback `ref` prop, called from a layout effect with the element as it's drawn and with `null` as
it goes (`creature-switcher.tsx:56-64` at cda727b), not a ref merged with the layout's: ESLint's
`react-hooks/immutability` forbids assigning to the ref `useSwitcherLayout` returns. So
`CreatureSheets` holds the row's element in state (`creature-sheets.tsx:102-103`) and passes it down
as `switcher`.

### Commit 4: the e2e

- **`e2e/toasts-e2e.mjs`, T10a** (`:905`), at 390 and 768: with the results stepped below a focused
  control, the mouse pressed on a waiting result's × and held: the results stay where they stepped
  until it's let go, and the result goes; the same for Roll damage, the roll asked. Its checks come
  while the button is held, when both of commit 1's holds are on (the press inside the results'
  area, and Chromium's focus on the pressed button there), so T10a proves that a held press holds
  the results in Chromium, by either hold, and fails only with both gone: with commit 1 reverted
  whole. The focus hold alone is proved by Jest's second 178 case; the press hold alone by part 9's
  press on the card's words, which take no focus, and by Jest's first.
  `e2e/regress.sh:114`'s want, 157, becomes about 159, set as built.
- **`e2e/endturn-e2e.mjs`, part 9:** the press on the card's words in the same instant the pointer
  comes (the 300 ms rest, `:1027`, taken out, as the check now holds without it); then a phone
  turned under a card held by focus on Undo, after that press check (`:1030-1031`) and before
  `undoFromToast` (`:1032`), so that the sheet's scroll and its marked control (`:907-939`), which
  `again` leans on, are done with: the window made a phone, 390 × 844, and let settle; the pointer
  moved off the card to a spot that opens nothing, the blank space of the table's header (the
  header `turnPlace` reads, checked by `elementFromPoint` to be no link, button or condition, as a
  condition's tip opens on a hover of 250 ms,
  `src/features/sheet/components/description-link/condition-tip.tsx:29-34`), and focus put on Undo,
  so that focus holds the card, not the pointer, which a card that moves can leave, and the hold
  with it; before the turn, a check that no `[role="tooltip"]` and no popover or menu is open (each
  a floating-ui `autoUpdate` that would render the new start before the hook's first frame, above);
  then the phone turned, 844 × 390: once the window settles, the card's top is where a phone turned
  sideways starts it, below the table's header (`cardStart`'s sideways rule,
  `src/utils/toast-place.ts:76-79`, `:101`), not below the tabs where it stood. Then Undo by its
  button at that size (`undoFromToast`), and the marker, the scroll and the viewport put back as
  `:1033-1037` put them. A turn, not part 9's 1280 narrowed to 390: that crosses 64rem, which
  renders the new start before the hook's first frame (above), so a mark cleared at that frame would
  pass it; the turn crosses no media query the table reads through React while part 9 runs (the dice
  entry's `(max-height: 30rem)`,
  `src/features/rolling/components/dice-entry/dice-entry-dialog.tsx:36`, `:139`, is read only while
  a roll's dice are typed in). The turn reaches the hook by its `resize` alone: endturn's laptop
  page isn't a mobile one (`seat(1280, 800)`; `browse`, `e2e/world-030.mjs:929`, makes a page mobile
  only where it's opened under 1024 wide), and Playwright emulates such a page's screen as landscape
  whatever its size (`playwright-core/lib/server/chromium/crPage.js:813`), so no `orientationchange`
  fires; the `orientationchange` listener rests on Jest's turn-then-resize row. And the game's save
  asked while the pointer rests on the card, the card moving below the prompt. The save is asked as
  the prompts suites ask it, by `W.cards.saveCard` (`e2e/companionsaves-e2e.mjs:75`, `:144`;
  `e2e/prompts-e2e.mjs:256`), which needs `prompts: true` on endturn's campaign (off today,
  `e2e/endturn-e2e.mjs:84`); what that does to other parts' counts is set as built. About two more
  in each run where part 9 runs (`e2e/regress.sh:242-244`), set as built; the comment above them
  says so.

## The commits, in order

1. **`fix(toasts): a press or focus in either toast area holds both until it ends (178, 180)`**,
   with its Jest.
2. **`fix(toasts): the turn's card follows a lower start under a resting pointer (179)`**, with its
   Jest.
3. **`fix(toasts): a pane with no sheet yet hands up the companions' row (179)`**, with its Jest.
4. **`test(e2e): toasts and endturn, a press held and a card that follows (178 to 180)`.**

Each passes Jest, `tsc` and ESLint alone. No assertion changes: `turn-toast.test.tsx:344-380`, the
card's return as Undo's focus and then the pointer leave, stays "at once", as `held` let go measures
at once and, Undo blurred, no toast area holds focus.

## Calls made

- **The holds in the hook,** not in each toast: the press and focus are the page's, and the same for
  both toasts; only the pointer's rest is the card's.
- **`held` kept,** heard by the card as today: the press holds in the instant before its render
  (180), so the pointer needn't be heard in the hook, and the card's pointer events and their tests
  stay as they are. (The plan's first draft moved the pointer into the hook; the press makes it
  needless.)
- **The return:** at once as `held` is let go, as today; within a frame as a press ends or focus
  leaves a toast area.
- **Focus holds the frame's measure, not `own`:** the results have no `held`, so a focus hold that
  stopped `own` too would leave a turn's card over the top result, or the results over the game's
  prompts, for as long as Chrome leaves focus on a clicked Undo or Roll damage (Q8).
- **Only the window's resize and a turn bypass the holds,** and only until the second frame after
  the last of them, long enough for React's render of the new start, which comes in a task after the
  frame the event came in (before it, where the resize crosses 64rem); each marks afresh, so a turn
  and the resize after it are both measured through. Not the log's `ResizeObserver`, which hears
  every toast that comes or goes and would undo every hold (Q7).
- **Follow down, not up,** under a resting pointer: up would move the card from under the pointer
  resting on it.

## Questions for the owner

**Answered on 2026-12-21, the owner's word: "Take all nine":** each below as recommended.

- **Q6, item 179's covering (open):** follow a lower start under a resting pointer, never during a
  press, and keep the whole place while focus is in the card (Recommended); keep the place as built;
  follow under focus too, which your 2026-12-14 ruling rules out; or let its time run again while
  what's under it waits. Following down moves Undo from under the resting pointer, and the prompt's
  button (a save's Roll, say) comes into its place: only a press already begun holds the card, and
  one aimed at Undo that lands as it moves can hit the prompt. That's why item 179 was accepted as
  built (`ROADMAP.md:1386-1388`). It's recommended all the same, as a card over the prompt's buttons
  can't be answered at all until the pointer leaves, and the card moves only as something new comes
  under it.
- **Q7, a window resized or a phone turned while held (open):** when the window is resized or a
  phone is turned, the card moves to its new place straight away, even while your pointer or focus
  is on it (Recommended), while a roll result coming or going, or the card's own words changing,
  still moves nothing held; or kept as built: the card moves only once you move off it. The first's
  cost: anything that shifts a moment after the resize (the companions' row re-wrapping at the new
  width) waits until you move off the card, or, if only the pointer rests on it, the card follows it
  down (Q6). (In the design, "straight away" lasts until the second frame after the last resize or
  turn, above.)
- **Q8, what holds the results (open):** a press in either toast area holds both until it's let go;
  focus in either keeps them where they're drawn against focus moving, keys and scrolls, while they
  still follow the turn's card and the game's prompts (Recommended): enough for 178, with no pause
  where none is wanted. Focus holding `own` too would leave a turn's card over the top result, or
  the results over the prompts, for as long as Chrome leaves focus on a clicked Undo or Roll damage.
  Also the pointer resting on them, as on the card; or a press alone, so that focus on Roll damage
  no longer holds them after the click.
- **Q9, a pane with no sheet yet (open):** hands up the companions' row, for the card to start
  below it (Recommended), as item 179 notes batch 19's "No sheet" open point would; or no, as batch
  19 left it, the card over the row (`docs/plans/batch-19/README.md:352-353`).

## Tests and proofs for the reviewer

### Jest, about a dozen cases

- **`src/hooks/use-clear-of-focus.test.ts`** (new, beside the hook): a press inside a toast area
  holds until `pointerup`, then one measure; `pointercancel`, `lostpointercapture` and the window's
  `blur` each end it (a table); a press outside holds nothing; focus inside either toast area holds
  both against the frame's measure; with focus in a toast area, a change of `own` is followed and a
  press holds through it; `held` let go while a press holds moves nothing until the press ends; in
  the browser's order, a window `resize` while held, a frame advanced (16 ms) with `own` unchanged,
  then `own` changed in a later `act`, places the toast by the new `own`, before a further frame and
  after one; a turn (`orientationchange`), a frame and `own` changed, then a `resize`, a frame and
  `own` changed again, places it by the turned `own` and then by the last; the log resized while
  held (the pointer, a press, focus) moves nothing, with `ResizeObserver` mocked callable as
  `roll-toasts.test.tsx`'s C25 mocks it (`resized()`; the shared mock, `jest.setup.ts:19-23`, never
  calls back); under the pointer alone a lower start is taken and a higher one isn't, and under a
  press or focus in the card neither.
- **`src/features/rolling/components/roll-toasts/roll-toasts.test.tsx`,** two 178 cases. jsdom's
  `pointerDown` moves no focus, and with focus still on the ringed control the results stay stepped
  today, so each takes away what would hold them without its hold: a press on a stepped result's ×
  with the control's ring taken away during it (C25's `rings`) or focus moved to the body (Safari's
  way) keeps the results where they stepped until it's let go, and the result goes; and with focus
  put on × or Roll damage by the press, as Chrome puts it, they stay stepped after the release until
  focus leaves.
- **`src/features/table/components/turn-toast/turn-toast.test.tsx`:** the pointer's arrival on a
  stepped card, a press on its words and the control's blur, with a frame advanced, all inside one
  `act`, keep the card stepped (180); a lower sheet place under a resting pointer moves the card
  down, with focus on Undo it doesn't (179). The return case (`:344-380`) is unchanged.
- **`src/hooks/use-toast-place.test.tsx`** (or the panes' own): a shown pane with no sheet hands up
  the companions' row; a companion's waiting pane too, then its own tabs once its sheet comes; a
  hidden one, `NoSheet` behind a companion's shown pane, hands up nothing.
- **Proofs:** with the press guard taken out, the first 178 case and the 180 case fail; with the
  focus hold taken out, the second 178 case fails after the release; with the layout effect asking
  the focus hold, the case of `own` followed under focus fails; with the layout effect's measure no
  longer asking the press, the `held`-let-go row fails; with the layout effect skipping under the
  holds after a resize, the resize case places by the old `own` and fails, before any further frame;
  with the mark cleared at the hook's first frame, the same; with a mark not extended by a second
  event, the turn-then-resize row fails; with `orientationchange` not heard, the same row fails at
  its first place; with the log's observer on the always-measured path, the
  log-resized case fails; with "down only" made "any", the higher-start row fails; with the panes'
  hand-up taken out, its case fails; with `NoSheet` given no `shown`, the hidden one's case fails.

### The e2e

The T10a press checks fail with commit 1 reverted on a scratch build: they prove that a held press
holds the results in Chromium, by either of commit 1's holds, as Chromium focuses the pressed button
inside the results' area, so a build without the focus hold alone passes them; the focus hold alone
is Jest's second 178 case. Part 9's same-instant press on the card's words, which take no
focus, proves the press hold: it fails with commit 1 reverted and the rest taken out (item 180 as
found). That failure is a race, seen once (`ROADMAP.md:1397-1398`), so the proof is run five times
and the failures recorded; a proof that fails in none is said so, not counted. Part 9's turn check
fails with commit 1's resize path reverted; on a scratch build whose mark is cleared at the hook's
first frame it fails too, and not as a race, while no popover or tooltip is open, which part 9
checks before the turn: the turn crosses no media query the table reads through React, so the new
start renders in a task after that frame in every run (a narrowing from 1280 crosses 64rem, renders
it before that frame, and couldn't fail so; nor could a turn with a popover or tooltip open, as
floating-ui's `autoUpdate` sets its new place in a `flushSync` on the resize, and React renders the
continuous update with it). So that proof is run three times, each result recorded, and one that
passes is said so. The turn exercises the `resize` listener alone; `orientationchange` is Jest's.
Its save check fails with commit 2 reverted.

## Documents

The app's CHANGELOG under `## v0.62.0-rc`, Fixes; ROADMAP's done records for items 178, 179 and 180,
and v0.62's "To check at the table". No Help words change.

## To check at the table

On a laptop with Chrome: Tab onto a control under a waiting roll result so the results step below
it, then click its Roll damage, and another's ×: each click lands, and the results stay where they
stepped until the button is let go. With the turn's card stepped below a focused control, move the
mouse onto its words and click at once: it stays. With the pointer resting on the card, have the
game ask a save that comes under the tabs: the card moves below it, and Undo's place under the
pointer is the prompt's; with focus on Undo instead, it stays. A quick tap on the stepped card's
words on a tablet with a keyboard: the tap lands on the card, and the card doesn't move until the
finger lifts. Turn a phone with the card held: it's measured at once. Choose a companion's tab for
the first time while the card shows: it comes below the companions' row.

## Risks

- **A release never heard** (a press dragged out and let go elsewhere): `pointercancel`,
  `lostpointercapture` and the window's `blur` end the hold, each tested; at worst the toasts stay
  put until the next press or focus change.
  Changed on 2026-12-23 to match the build: a `contextmenu` ends every press too (d6d8732, folded
  into 94c9de7), where a menu takes the release; a change of focus ends none, so at worst the toasts
  stay put until that pointer's next release, the window's blur or a context menu, a resize or a
  turn still placing them.
- **Focus held in the results after a click** keeps them stepped until focus moves; the next Tab or
  click measures. They still follow the turn's card and the prompts meanwhile, so one may move from
  under the pointer as the card comes or goes. Q8's third answer drops the focus hold, if you'd
  rather.
- **The hook takes more on:** a few listeners more, removed with the others as it unmounts.
- **A start that settles late after a resize:** the mark covers React's render of the new start, two
  frames after the last resize or turn; a change that follows later (a companions' row wrapping anew
  at the new width) isn't measured through a hold, so under focus the card can sit off the new start
  until focus leaves, and under the pointer alone commit 2 follows it down, not up.

## Overlaps

`e2e/regress.sh` with the other areas, other lines. Lane 2's `midi-someone` app commit comes after
this area, touching none of its files.

## Size

M: about two to two and a half days, four commits, reviews breaking them, landings and the e2e runs,
with part 9's save asked by `saveCard` and its same-instant proof run five times.
