# Batch 15, `focus`: items 109 and 110

Planned on 2026-12-03 from app head 88bf39b (docs only beyond main) and module head e14ac92. The
area touches the app alone. Cited lines are the app's at 88bf39b unless a path says otherwise.

## The items

- **Item 109, a toast over the control that has focus** (`ROADMAP.md:785`): the roll toasts lie
  centred on the window from just below the sheet's row of tabs, over whatever is there, for four
  seconds, or until an attack's damage is rolled. A control with focus there is under them while
  they show: at about 1296 to 1435 px wide, a roll made from the keyboard on the first favorite of
  the second list, or Prepare, Remove from favorites or Send to… chosen there; on a phone, a row
  just under the tabs. Its edges show as a rule, but one shorter than a toast, such as a damage
  chip, can be hidden whole. Item 104 left a favorite's own move's toast unseen; every other toast
  stays where it is. Read from the code and item 104's pictures, not measured.
- **Item 110, focus lost when a favorite's move isn't made** (`ROADMAP.md:794`): where the
  favorites lie in two lists (1366 px), Move down from the keyboard on the first list's last
  favorite puts it first in the second, focus on it (item 74). If its order isn't made (Sending
  Stone not reached, refused, or too slow), the favorite goes back to the first list and focus
  goes nowhere, no ring showing, while its toast says why. `useFavoriteList` gives focus to the
  move alone, never to the row put back. The Known limits list one such case. Seen in Chromium
  with Sending Stone not reached.
- **The owner:** both set in batch 15 on 2026-11-30 (`ROADMAP.md:502`), with item 119, as "focus
  and the picker"; nothing more said of either. Item 104's rule (v0.55.0) stands: a favorite's own
  move is said and not drawn, the list showing it, and drawn once its order isn't made.

## What happens now

### Where the toasts lie

- `RollToasts` (`src/features/rolling/components/roll-toasts/roll-toasts.tsx:34`) portals a fixed
  region as wide as the window (`:82`, `inset-x-0`, `z-[100001]`); its log is the screen's width
  less 16 px a side on a phone and 448 px from 640 px (`:88`, `sm:max-w-md`), centred on the
  window, not on the sheet.
- Its top is `useToastTop` (`:59`; `src/features/rolling/hooks/use-toast-top.ts:18`): 8 px
  (`TOAST_GAP`, `src/features/rolling/utils/roll-toasts.ts:27`) below the game's prompts, else the
  sheet's row of tabs, else the table's header (`toastTop`, `roll-toasts.ts:35`), and below the
  turn's toast while one shows (`belowTurn`, `roll-toasts.ts:53`; `roll-toasts.tsx:62`). It is
  measured again as the layout moves, never for focus: nothing in the toasts reads what has focus.
- The toasts take no focus and hold none but a waiting one's Roll damage and ×. A favorite's own
  move is said and not drawn (`sr-only`, `src/features/rolling/components/roll-toasts/toast.tsx:74`;
  `showsToast`, `roll-toasts.ts:89`), taking no room in the log.
- `CharacterPane` draws them on every tab
  (`src/features/sheet/components/character-pane/character-pane.tsx:431`), at the player's seat
  and the Gamemaster's page of a character alike: nothing differs by seat.

### What lies under them, by width

From 1024 px the sheet is the window less Combat and Chat's column, `clamp(320px, 40%, 500px)`
(`src/features/table/constants.ts:69`). The favorites have a column of their own from a sheet
936 px wide (`src/features/sheet/components/character-pane/use-favorites-layout.ts:19`, `:54`);
narrower, they sit at the top of Actions, Inventory, Spells and Effects, in two lists side by side
where their card is 720 px or wider
(`src/features/sheet/components/favorites/favorites-list.tsx:22`, `:61` to `:66`). Worked from
the classes, not measured:

- **Phone, 390 px:** the toasts span the screen from 8 px below the tabs, over the tab's first row,
  a favorite on Actions or a tile on Character, often the whole of it.
- **Tablet, 768 px:** 448 px wide and centred, over the middle of the first rows.
- **About 880 to 1023 px**, a window or a tablet turned sideways under 1024: the tabs are a 96 px
  rail at the right (`TABLE_NAV_BAR`, `src/features/table/constants.ts:58`; `md:flex-row`, `:18`),
  the sheet the rest, and the favorites' card, the sheet less `md:px-8`
  (`src/features/sheet/components/actions-tab/actions-tab.tsx:145`), 720 px or wider from about
  880: two lists, as at 1366. At 1000 the toasts, at 276 to 724 px, lie over the right of the
  first list's first rows and the left of the second's. Neither the item nor item 104 names it.
- **1280 px:** the sheet is 780 px and the favorites one list at the top of Actions; the toasts, at
  416 to 864 px, lie over the right half of its first rows, their chips and totals: a damage chip
  reached by Tab is hidden whole.
- **1296 to 1435 px, 1366 among them:** the sheet is 796 to 935 px and the favorites two lists; at
  1366 the toasts lie at 459 to 907 px, clear of the first list and over most of the second list's
  first rows. Enter on the first favorite of the second list rolls it, and its toast lands on the
  very button that has focus, ring and name.
- **1436 px and wider:** the favorites' column, at the left, is clear of them; the tab's first rows
  beside it, as the Actions list's chips, lie under them.

From 1024 to about 1447 px they also reach past the sheet, over the left edge of Combat and Chat's
column below its tabs, which are 48 px tall as the sheet's row is
(`src/features/sheet/constants.ts:13`): about 120 px of it at 1024, 85 at 1280 and 40 at 1366,
over its first rows. Where two lists start depends on the sheet's scrollbar: about 1284 px where
none takes room, a little more beside a classic one, hence "about 1296".

A toast lies there for 4 s from the game's answer, or until its damage is rolled, three at most.

### How focus follows a favorite now

- The two lists are two `ul` keyed by place (`favorites-list.tsx:85`): a favorite that crosses from
  one to the other is unmounted and drawn anew, and the browser drops the focus it held, to the
  page's body.
- `useFavoriteList` (`src/features/sheet/components/favorites/use-favorite-list.ts:47`) notes a
  move from a row's own menu (`moved`, `:71`, set at `:85`) and, on the list's next commit, where
  it shows the order sent, gives the moved row's own control focus where focus was lost
  (`focusRowIfLost`, `:28`; `:72` to `:78`). The note goes at that commit whatever it shows
  (`:73`, `:74`), so no later commit gives focus.
- The order shows at once and while on its way
  (`src/features/sheet/components/favoriting/use-favorite-order.ts:64`). Once `waitingOf` says
  it no longer waits (`src/features/sheet/hooks/use-settle.ts:49`), the sheet's own order shows
  again: refused, as `"changed"` where Foundry's favorites moved meanwhile; failed or expired;
  refused `network` at once where Sending Stone isn't reached (`src/utils/lifecycle.ts:114`); or
  made but not on the sheet within 10 s (`FAVORITE_SETTLE`, `src/constants/sending-stone.ts:292`).
  The row goes back to the first list, drawn anew once more, and nothing gives it focus: focus is
  on the page, no ring. Its toast is drawn then, "Order not saved" and why (item 104).
- Within one list (below about 880 px, and from 1024 to about 1295), React moves a row's element
  rather than drawing it anew, and moving the focused element drops focus in Chromium too. React
  moves the element that falls behind: a Move down moves the favorite's own (its own commit gives
  focus back), a Move up the one it passes (focus stays); so a Move up put back moves the
  favorite's own row, and nothing gives focus back. (Read from React's keyed reconciliation, not
  tried.)
- The list itself is drawn anew where the sheet crosses 936 px (about 1436 px wide with Combat and
  Chat beside): `FavoritesStrip` and `FavoritesColumn` each hold their own `FavoritesList`
  (`character-pane.tsx:398` to `:403`), so a favorite with focus loses it there whatever any hook
  of the list notes.
- The Known limits list the other ways a favorite with focus crosses the lists and loses it
  (`ROADMAP.md:1276`): an order made in Foundry or on another device, a favorite added or removed,
  the window resized; and (`ROADMAP.md:1264`) a favorite drawn anew after Prepare, as a spell's row
  turned to an action's, "as after Remove from favorites among the favorites".

### Tests that pin it now

- Jest: `src/features/sheet/__tests__/favorites.integration.test.tsx:1500` and `:1524` (item 74,
  focus kept on the moved favorite, never on a row inside one open above it, nor on the row item 85
  hands focus to); `:1563` (never again once the move has shown, nor for a move held back); `:1582`
  (never from where focus is). `src/features/rolling/components/roll-toasts/roll-toasts.test.tsx`
  C22 (`:921`, where they start) and item 104's (`:1370`, said, then drawn once not made).
- e2e: `toasts` T4 and T10 (`e2e/toasts-e2e.mjs:700`, `:837`), the toasts 8 px below the row at
  390 and 768 with nothing in the row under them; `favoriting` part 14 at 1366
  (`e2e/favoriting-e2e.mjs:1300`), the step's toast said and not drawn over the Longsword's focused
  name, the toasts' place taken from Reorder's toast (`:1157`); `wildshape`, the toasts at or below
  the row; `attacks` (`e2e/attacks-e2e.mjs:804`) and `prompts` (`e2e/prompts-e2e.mjs:299`), their
  top set 8 px below the row, or the prompts. Nothing measures a toast against focus, nor a move
  that isn't made.

## The plan

### What a player and a Gamemaster will see and press

The Gamemaster's page of a character draws the same toasts and the same favorites, so item 109 is
the same at both seats. That page offers no Move up or Move down (favoriting part 14 pins it), so
item 110's own move is the player's alone; the rest of 110 holds wherever favorites show.

**Item 109**, as focus-Q1 A and focus-Q2 A recommend:

- A control reached or used from the keyboard, its focus ring showing, where a toast would lie:
  the toasts start 8 px below that control instead. Once focus moves to a control they wouldn't
  cover, or to the page, they're back 8 px below the tabs. A click or a tap moves nothing.
- **Phone, 390 px:** Tab to a row just under the tabs while a toast shows, or roll it with Enter:
  the toasts drop just below that row. A phone with no keyboard sees nothing new.
- **1280 px:** Tab to the damage chip at the right of a favorite's first row and press Enter: the
  damage's toast starts 8 px below the chip, the chip and its ring in sight.
- **1366 px:** Enter on the first favorite of the second list: its toast starts just below it,
  beside the first list. Prepare or Send to… chosen there from the keyboard alike, as a row's menu
  gives the row focus before it acts (`src/features/sheet/components/item-menu/item-menu.tsx:55`).
  Remove from favorites takes the row away: focus goes to the page, or, from an item's row with a
  move of its own, to the row beside it (item 85, `src/hooks/use-focus-handed-on.ts:28`), and the
  toasts step below that one where it's under them. Shift+Tab up to the tabs, or Tab past the
  toasts, and they're back under the tabs.
- **About 880 to 1023 px:** the same over either list's first rows.
- **1024 to about 1447 px:** the same for a control in Combat's or Chat's first rows under their
  left edge.
- **1436 px and wider:** the same for the tab's rows beside the favorites' column.
- Where there's no room below the control for the first toast, as on a phone turned sideways with
  focus low under them, they stay where they are. A favorite's own move stays said and not drawn
  (item 104), and the turn's toast is as it was.
- As focus-Q4 A recommends, a row's menu, and the sheet's other popovers, open over the toasts,
  however they're opened: a long-press on a row under a waiting toast on a phone shows its menu
  whole, every item tappable. Under focus-Q4 B, one opened from the keyboard where they lie moves
  the toasts below the whole menu, and one opened otherwise stays under them.

**Item 110**, as focus-Q3 A recommends:

- **1366 px**, and wherever there are two lists (about 880 to 1023 px too): Move down from the
  keyboard on the first list's last favorite, Sending Stone not reached: it shows first in the
  second list, focus on it, then goes back, last of the first, focus on its name there, its ring
  showing, while its toast says "Order not saved" and why. Refused, failed or too slow, the same,
  whenever it comes back.
- **Within one list** (a phone, 1280): Move up from the keyboard, not made: the favorite goes back
  down a place, its own element moved, focus on it again.
- **At any width:** a favorite with focus (from the keyboard, or left on it by a right-click's
  menu, as item 74 has it) keeps it wherever the list draws it anew: an order made in Foundry or on
  another device, a favorite added or removed, the window resized across the two lists' width, a
  Move up put back within one list, and among the favorites a spell turned to an action by
  Prepare. The sheet scrolls to it where it went out of sight, as item 74's move does. Not where
  the window crosses the favorites' column's width (about 1436 px): the list itself is drawn anew
  there, and focus goes to the page as now (a Known limit).
- Never where focus has gone elsewhere meanwhile, nor to the page by the player's own click.
- Put back in the second list (a Move up from its first favorite, not made), the favorite is under
  the toasts' place, and item 109 starts its toast below it.

### App

1. `src/features/rolling/utils/roll-toasts.ts`, beside `toastTop`:
   - `FOCUS_RING = 4`: how far past a control its focus ring may reach, in pixels: Chromium's own
     ring, the app's `ring-2`, and its `outline-2 outline-offset-2` at the most.
   - `keyboardFocusUnder(region: Element | null): Element | undefined`: the page's focused element
     where it shows keyboard focus (`matches(':focus-visible')`, in a `try`, none where a browser
     doesn't know it) and may lie under the toasts; or, under focus-Q4 B, where it's in a row's menu
     (`role="menu"`, `z-50`, `src/features/rolling/components/roll-menu/choice-menu.tsx:90`, under
     the toasts), that menu, so that they drop below the menu once rather than a step an item
     (under focus-Q4 A the menus are over the toasts, and the z-index rule leaves them out). None on
     the body, inside `region`, inside an open `dialog` (`closest('dialog[open]')`: the app's
     modals all open by `showModal`, into the top layer, `src/hooks/use-modal-dialog.ts:16`), or
     inside an element whose z-index is above the region's own, read from it (`getComputedStyle`),
     as the cog's settings and the Rolls popover, 100002, are: so the region's class stays the one
     place 100001 is written, with no constant to drift from it. No `:modal` or `:popover-open`:
     the app opens no popover, and a selector list one part of which a browser doesn't know
     (`:popover-open` before Safari 17) throws whole.
   - `clearOfFocus({ own, toasts, first, focus, height }): number | undefined`, pure: where the
     toasts start. `own` (from `belowTurn`) unless `focus`, the control's own box, grown by
     `FOCUS_RING` on every side, overlaps `toasts`, the log's box as it lies at `own`; then
     `Math.ceil(focus.bottom) + TOAST_GAP`, from the control's own bottom, its ring in the gap, but
     `own` again where that leaves less than `first`, the first drawn toast's height, above
     `height`, the window's. `own` undefined counts as `TOAST_GAP`, the region's own `0.5rem`. No
     focus, or a log 0 px tall (nothing drawn), gives `own`.
2. New `src/features/rolling/hooks/use-clear-of-focus.ts`, `useClearOfFocus(log, own, on)`:
   - Returns the top `clearOfFocus` gives, the log measured as it lies now and moved by `own` less
     the top last returned, so that the toasts are always tested where they'd lie unmoved and a
     move never undoes itself.
   - Measures again, within a frame (`requestAnimationFrame`): on `focusin`, `focusout`, `keydown`
     and `pointerdown` on the document, in the capture phase (`:focus-visible` can change with no
     focus moving); on `scroll` in the capture phase, passive, as the sheet scrolls in its pane; on
     `resize`; as the log changes size (`ResizeObserver`); and as `own` changes. While `on` is
     false it listens to nothing and returns `own`.
3. `src/features/rolling/components/roll-toasts/roll-toasts.tsx`: holds the log
   (`useState`, `ref={setLog}`) and sets the region's top to
   `useClearOfFocus(log, belowTurn(own, turnFoot), on && hydrated)`. Its header comment gains a
   sentence. No class changes and no slide: the top changes at once, as it does now when the
   prompts or the row move.
4. `src/features/sheet/components/favorites/utils.ts`: `focusRowIfLost(row)` moves here unchanged
   from `use-favorite-list.ts:28`, beside `capitalize`, for the two hooks that call it. Both are in
   this folder, their lowest common ancestor, so not `src/utils/` (the app's CLAUDE.md, §4); it
   imports `rowControlOf` from `src/utils/focus-beside.ts` as it does now.
5. New `src/features/sheet/components/favorites/use-row-focus.ts`, `useRowFocus(card, arranged)`:
   - Notes the favorite whose row focus is in, `{ key, row, at }`: on `focusin` in the card, the
     card's top row (`:scope > ul > li`) holding the target, its place among them, and the key at
     that place in `arranged` as last drawn (kept in a ref the layout effect sets first).
   - Forgets it on `focusout` where, a microtask later, focus isn't in the card: the player went
     elsewhere, or clicked the page. A row that goes with focus in it isn't forgotten so: the commit
     that drops it runs its layout effects before that microtask, whether or not the browser fires
     `focusout` as it goes.
   - After each commit (`useLayoutEffect`, no deps): where a favorite is noted, focus is lost (the
     body, none, or an element gone, as `focusRowIfLost` reads it), the favorite is still arranged
     and its row is another element or at another place than at the commit before, gives that
     row's own control focus (`focusRowIfLost`). Either way the note's `row` and `at` become this
     commit's. Compared with where focus was first noted instead, a Move up put back within one
     list would give none: the Move up moves the other favorite's element and leaves this one's
     place in the note stale, and the put back moves its own element back to that very place. A
     commit that leaves its row where the last one did gives none, so a blur and a commit in one
     task, as the tests make, can't pull focus back.
   - Forgets the note as the card changes, as Reorder takes its place.
   - Under focus-Q3 B, only on a commit that shows again the order a favorite was moved from by
     its own menu, while that move's order isn't made: its key and that order, kept from the
     menu's move until its order settles.
6. `src/features/sheet/components/favorites/use-favorite-list.ts`: imports `focusRowIfLost`; calls
   `useRowFocus(card, arranged)` after its own layout effect, so that item 74's move gives focus
   first; its header comment says so. The `moved` path stays. A row's own menu gives the row focus
   before it moves it (`item-menu.tsx:55`), which the note sees; but a skill's or a tool's roll
   menu closes and moves it with focus still on the menu's item
   (`src/features/rolling/components/roll-menu/roll-menu.tsx:45` to `:47`), portalled outside the
   card, its note forgotten as focus went there, so nothing is noted as that move commits.
7. `src/features/help/constants.ts:218`, Roll results: "Toasts pop up at the top for 4 seconds,
   below anything you've reached there with the keyboard, and one you need to act on stays; …".
   The cog's hint for Toasts stays as it is (toasts T1 pins it).
8. Under focus-Q4 A, `z-50` becomes `z-[100002]`, the cog's settings' class
   (`src/features/sheet/components/sheet-settings/sheet-settings.tsx:114`), on the eight popovers
   portalled to the page's body (`FloatingPortal`): `choice-menu.tsx:90`, and in
   `src/features/sheet/components/` `hit-dice/hit-dice-menu.tsx:100`,
   `wild-shape/return-popover.tsx:55`, `description-link/condition-tip.tsx:63`,
   `hit-points-editor/hit-points-menu.tsx:75`, `inventory-tab/holdings.tsx:142` and
   `uses-button/uses-menu.tsx:92`, and `src/features/notes/components/move-menu/move-menu.tsx:123`.
   Not `use-picker/over-limit.tsx:62`, drawn inside the picker's dialog, in the top layer already.
   Under focus-Q4 B, nothing here.

No new named type: the boxes are `DOMRectReadOnly`, and `clearOfFocus`'s argument is typed inline
for its one caller. No constants file: `FOCUS_RING` sits with the toasts' others, `TOAST_GAP`
among them.

### Module

None. No script, no layer in `LAYERS`, no README Layout row.

## Protocol and older versions

Nothing is sent or taken that wasn't. PROTOCOL.md gains nothing, and no feature is added either
way.

- An older app with module 0.59.0: as before; nothing here is the module's.
- This app with an older module, back to 0.22.0 (the oldest in `e2e/skew.conf`): the toasts are
  the app's own, and step aside the same with any module. Favorites show with every one of them
  (sent since module 0.9.0; favoriting's `SKEW=036` has Lucky among them); before 0.47.0 they're
  never put in order from the app (`SKEW=036`, `SKEW=046`), so item 110's own move can't happen,
  but under focus-Q3 A a favorite with focus keeps it as the window is resized across the two
  lists' width or one is added or removed in Foundry, or from 0.37.0 from the app. From 0.47.0,
  all of it.

## Calls made in planning

1. **Tested where the toasts would lie unmoved.** A control is "under the toasts" where it overlaps
   their place below the tabs, never where they've moved to, so a move below a control never
   brings them back over it, and they don't chase their own shadow.
2. **Any overlap counts, ring included.** WCAG 2.2's 2.4.11 asks only that a focused control isn't
   hidden whole (2.4.12, at AAA, that no part is), but the item names a ring half hidden too; 4 px
   past the control covers Chromium's ring, the app's `ring-2` and its `outline-offset-2`, and the
   8 px gap below the control is `TOAST_GAP`, as under the tabs.
3. **No room, no move.** Where the first toast wouldn't fit below the control, they stay: the
   tab's whole panel, which `placesBeside` may hand focus to (`src/utils/focus-beside.ts:42`;
   `tabIndex={-1}`, `sheet-panel.tsx:73`), or a phone turned sideways would otherwise send them off
   the screen.
4. **Layers over the toasts don't count.** Focus in the cog's settings, the Rolls popover (both
   z-index 100002, above the region's own), a modal dialog such as the use picker, or a waiting
   toast's own buttons is never under them. Under focus-Q4 A the row menus and the other popovers
   join them there; under focus-Q4 B they stay at `z-50`, under the toasts, and one opened from
   the keyboard in their place moves them below the whole menu at once.
5. **No slide.** Their top changes at once, as it does today when the prompts come or the row
   moves; a transition on the region would also slide those, and the e2e's `placeOf` waits only for
   the toasts' own animations.
6. **Measured on focus, keys, pointer, scroll, resize and the log's size**, within a frame, and
   only while toasts are on: cheap listeners, and no measuring while none is drawn beyond reading
   that the log is 0 px tall.
7. **The turn's toast stays as it is.** Item 109 names the roll toasts (4 s, damage to roll); the
   turn's toast under the header is another component (`turn-toast.tsx`) with its own place. Left
   out, and said under Risks.
8. **Item 104 stays.** A favorite's own move is still said and not drawn; the list shows it.
9. **Focus goes to the row's own control**, its name, summary or roll, as item 74 does, not to the
   chip inside the row that may have had it: one rule, and the row's menu opens from there.
10. **Noting by `focusin`, giving back after a commit.** Chromium's firing of `focusout` as a
    focused element is removed isn't relied on either way: the note is forgotten only a microtask
    after a `focusout`, after the layout effects of a commit that removed the row, and given back
    only where the row was drawn anew or moved since the commit before. Done in the list's own hook
    rather than in each kind of row, whose `li` is drawn seven ways (item 74's tests). Item 85's
    hand-off to the row beside (`src/hooks/use-focus-handed-on.ts:28`) waits a microtask too, and
    finds focus given back.
11. **Item 74's `moved` path stays.** A skill's or a tool's roll menu moves it with focus still in
    the portalled menu, which the new note can't see; a row's own menu hands the row focus first,
    which it can. Under focus-Q3 A `moved` could go, were the roll menu to give its row focus
    first too; kept, as built and pinned. The two share `focusRowIfLost`, moved to the favorites'
    `utils.ts`.
12. **Help says it; the cog's hint doesn't.** One clause in Help's Roll results; the hint in the
    settings stays short, as toasts T1 pins its words.
13. **e2e where the state already is.** The phone and tablet in `toasts`, after T10, while an
    attack's toast waits (it outlasts the 4 s timers that make the suite run alone); 1280 and 1366
    in `favoriting` part 14, which has the two lists, the keyboard moves and the toasts' place
    measured. A move not made by aborting the page's own POST to `/api/characters/…/rolls`
    (Sending Stone not reached, as the item saw), which the page refuses `network` at once (held a
    second first, so that the move shows before it goes back). The within-one-list put back is
    proved there too, at 1280, as jsdom may not drop focus on a moved element.

## Questions for the owner

### focus-Q1: Toast place

When a roll's toast would lie over the button or row that has keyboard focus (as, about 1296 to
1435 px wide, over the first favorite of the second list), where should the toasts go?

- **Just below it (Recommended):** they start 8 px below the focused control instead, and go back
  under the tabs once focus leaves it. The result stays beside what rolled it; as focus moves down
  through controls under them, they step down with it.
- **At the screen's foot:** they show at the bottom of the screen, above a phone's tab bar, until
  they've all gone. They move once, but far from what rolled them, and a waiting attack's Roll
  damage is then at the foot.
- **Not drawn over it:** a toast that would cover it isn't drawn while it would, but is still read
  out and kept in Your rolls. Nothing moves, but a roll made from the keyboard may show no toast at
  all.

Recommended: **Just below it**: it keeps every toast in sight and next to the control that made
it, and moves them the shortest way, only while a control under them has keyboard focus.

Answer: pending

### focus-Q2: Which focus

Should only keyboard focus (a control reached or used from the keyboard, its focus ring showing)
move the toasts out of the way, or a click or a tap on a control under them too?

- **Keyboard focus only (Recommended):** after a click or a tap they lie where they do now, over
  what was pressed, alike on every device. A mouse user at 1296 to 1435 px still has a click's
  toast over the first favorite of the second list for its 4 seconds, and a row's menu opened by a
  right-click or a long-press where they lie is still drawn under them.
- **Clicks and taps too:** any control the browser gives focus moves them. Chrome and Android
  focus what's clicked or tapped, but Safari on a Mac or an iPhone, and Firefox on a Mac, don't,
  so the same tap moves the toasts on one device and not on another.
- **The last control pressed:** whatever was last clicked, tapped or reached by the keyboard moves
  them, alike in every browser. More to build, and on a phone every tap near the top of the sheet
  sends the toasts lower.

Recommended: **Keyboard focus only**: the item is about focus that can be lost from sight, which
only keyboard users follow; it's the browser's own test of a focus ring, and taps stay as they are.

Answer: pending

### focus-Q3: Focus kept

Where a favorite has keyboard focus and the list draws it anew, should it keep focus whatever the
reason, or only when its own Move up or Move down isn't made (item 110)?

- **Wherever it's drawn anew (Recommended):** its own move put back, an order made in Foundry or on
  another device, a favorite added or removed, the window resized across the two lists' width, or
  a spell turned to an action by Prepare among the favorites: focus stays on it, and the sheet
  scrolls to it where it went out of sight. Closes that Known limit for the favorites; focus may
  follow a favorite someone else moved.
- **Its own move only:** only item 110's case, the favorite moved from its own menu whose order
  isn't made, gets focus back where it's put back. An order from elsewhere, a resize or a favorite
  added or removed still leave focus on the page, as the Known limits say.

Recommended: **Wherever it's drawn anew**: it's the same mechanism with one condition fewer, and a
keyboard player never loses their place in the favorites for something they didn't do.

Answer: pending

### focus-Q4: Menu layer

A row's menu, and the sheet's other popovers such as the uses' or hit points', are drawn under the
toasts, so one opened where a toast lies is partly under it, and a waiting toast's part can't be
tapped through. Should they be raised over the toasts in this batch, with item 109?

- **Over the toasts (Recommended):** eight popovers drawn over the toasts, as the cog's settings
  and the Rolls popover already are: however one opens, by a click, a long-press or the keyboard,
  nothing of it lies under a toast. A class name in each, and two e2e checks; menus then show over
  the dice as they tumble too.
- **Later, as a new item:** they stay under the toasts for now. One opened from the keyboard moves
  the toasts below it (item 109); one opened by a right-click or a long-press stays under a toast
  until it goes, or, for one that waits, until its × is pressed.

Recommended: **Over the toasts**: it's the rule the cog's settings already follow, it costs a class
name a popover, and it ends the case for every way a menu opens, which focus-Q2 A leaves open for
clicks and taps.

Answer: pending

## Tests

### Jest, colocated

- `src/features/rolling/utils/roll-toasts.test.ts` (U23 to U25 are taken there):
  - U26, `clearOfFocus`, table-driven: no focus; a control above, below and beside their place (at
    1366, left of a 448 px log); one overlapping by its box, and one by its ring alone; a log 0 px
    tall; no room below for the first toast; `own` undefined; and a control under their own place
    tested at their own place while they lie moved (stays moved, never flips back).
  - U27, `keyboardFocusUnder` (`:focus-visible` mocked, as jsdom may read it as plain focus, and
    z-indexes set inline, as jsdom has no Tailwind): the focused element where it shows a ring;
    none where it shows none, on the body, inside the toasts' region, inside an open `dialog`, or
    inside an element whose z-index is above the region's, a menu at 100002 under focus-Q4 A among
    them; under focus-Q4 B, a row menu's item at `z-50` gives its menu.
- `src/features/rolling/components/roll-toasts/roll-toasts.test.tsx`, C25 "below a control with
  keyboard focus that their place lies over" (rects and keyboard focus mocked, as C22 mocks the
  row's): 8 px below it, rounded up; back as focus leaves (`focusout`), on to the next under them
  (`focusin`), and again as the page scrolls, a key is pressed and the toasts change; the turn's
  toast still counted first; nothing while toasts are off.
- `src/features/sheet/components/favorites/utils.test.ts`, new: `focusRowIfLost` gives a row's
  own control focus only where focus is lost (the body, none, a detached element), never where
  it's elsewhere: one table-driven case, now that it's shared.
- `src/features/sheet/__tests__/favorites.integration.test.tsx`, in its describe of favorites
  put in order (module 0.47.0), with `Moving` showing the sheet's order again to put a move back:
  - "gives focus back to a favorite whose move isn't made, where it's put back (ROADMAP item 110)",
    an item from its own menu and a skill from its roll's, two rows of an `it.each`, at 720 px.
  - "…never where focus went elsewhere meanwhile, nor to the page" (the Elsewhere button, a blur).
  - Under focus-Q3 A, "keeps focus on a favorite the list draws anew (ROADMAP item 110)", an
    `it.each`: an order shown from elsewhere, the window narrowed to one list (the
    `ResizeObserver` report item 75's test uses), a favorite added before it, each moving it to the
    other list; and a spell redrawn as an action in its place. Under focus-Q3 B, one case instead:
    an order shown from elsewhere gives no focus.
  - The tests at `:1485`, `:1500`, `:1524`, `:1563` and `:1582` stand unchanged; `:1563` is why a
    commit that leaves the row where the last one did gives no focus, and `:1524` why item 85's
    hand-off must find focus given back first.
  - Not a Jest case: a Move up put back within one list, where the favorite's own element is moved
    and not drawn anew; jsdom may keep focus on it as it moves, so the case would pass with or
    without the hook. Pinned in the e2e at 1280, below.
- Not added: a test of `useClearOfFocus` alone, which C25 covers through the component, and of
  `useRowFocus` alone, which the integration tests cover as item 74's are.

### The module harness

None: the module doesn't change. `test/README.md` stays at 55 harnesses, 135 runs.

### e2e

- `toasts` (solo), T10a, after T10's check that the waiting toast starts below the row, at 390 and
  768 px: the first control in the Actions panel under the waiting toast, given keyboard focus
  (`focus()`, Tab, Shift+Tab), the toasts start 8 px below it, rounded up, every point of it its
  own (`elementFromPoint`), the check failing where none lies under the toast; Tab on until focus
  is past their place, and they start 8 px below the row again (`misplaced` empty). Then a blur, so
  that T10's taps go on as before. Two checks a width: `run toasts 149` becomes 153.
- Under focus-Q4 A, `toasts` T10b, after T10a: a row under the waiting toast, its menu opened by a
  long-press at 390 (the suite's `longPress`, `e2e/toasts-e2e.mjs:590`) and a right-click at 768,
  drawn over the toast, every item tappable at its centre (`elementFromPoint`), the check failing
  where the menu doesn't overlap the toast; then Escape and a blur, as Escape hands focus back to
  the row with a ring, which would move the toasts under T10's later checks. One check a width:
  155 in all, where focus-Q4 B leaves 153.
- `favoriting` part 14 (its plain and `DND5E6=1` runs both run it):
  - At 1366, after Move down on Stealth (`:1314`) leaves focus on its roll, first of the second
    list: Enter rolls it, and its toast starts 8 px below the roll, its name and ring in sight at
    every point, the roll lying under the place `drawnBox` measured (or the check fails); a click
    on the page's header, and the toasts are back 8 px below the row; once that toast has gone
    (`toastsGone`, as a click on a drawn toast takes it away rather than reaching the roll), the
    roll clicked with the mouse, and its toast lies at its place, over it (focus-Q2 A). Three
    checks.
  - At 1366, the page's POST to `**/api/characters/*/rolls` held a second and then aborted (POST
    alone), Move down from the keyboard on the first list's last favorite: first in the second
    list, then back last of the first, focus on its name there, its ring's points in sight, its
    toast drawn with "Order not saved", and no order stored; then unrouted. One check.
  - At 1366, under focus-Q3 A, beside the narrowing at `:1173`: keyboard focus on the first of the
    second list, narrowed to 1024 and widened again, focus on it in one list and back in the second.
    One check.
  - At 1280 (`big`), a favorite's damage chip under the toasts' place, reached by Tab and rolled
    by Enter: its toast starts 8 px below the chip, rounded up, the chip under the place or the
    check fails. One check.
  - At 1280 (`big`, one list), the POST held and aborted the same way, Move up from the keyboard on
    a favorite not first: one place up, then back, focus on its row's control there, its ring's
    points in sight. One check, under either answer to focus-Q3. Both 1280 checks go after the
    rolls' line check (`:944`), once `bigPosts`, which an aborted POST would join, has been read.
  - So `run favoriting 123` becomes 130 and `run favoriting 89 DND5E6=1` 96; `SKEW=036` (9) and
    `SKEW=046` (6) stay. Under focus-Q3 B, 129 and 95; focus-Q1 B or C and focus-Q2 B or C change
    the checks' words, not their count.
- No new suite, run or skew run: `e2e/README.md` stays at 63 suites, 149 runs. `e2e/regress.sh`'s
  comments on `toasts` and `favoriting` say what's added.

## Documents

- **CHANGELOG.md**, under `## v0.59.0-rc` (the batch's other areas change the module; were the
  batch the app's alone, its next deploy):
  - Fixes: "**Toasts keep clear of what has keyboard focus.** Where a roll's toast would lie over
    the control you've reached or used from the keyboard, as the first favorite of the second list
    on a laptop 1296 to 1435 px wide, or a row just under the tabs on a phone, the toasts start
    just below it instead, and go back once focus moves on. A click or a tap leaves them where
    they are. (app, item 109)"
  - Fixes: "**Focus stays on a favorite whose move isn't made.** Where your favorites lie in two
    lists, one moved from the keyboard to the other list whose order isn't saved, as when Sending
    Stone can't be reached, goes back with focus on it, where focus went to the page; and one moved
    up within a list, the same. And a favorite with keyboard focus keeps it as the list draws it
    anew for any other reason: an order made in Foundry or on another device, one added or
    removed, the window resized from one list to two or back, or a spell turned to an action by
    Prepare. (app, item 110)" (its last sentence only under focus-Q3 A)
  - Fixes, under focus-Q4 A: "**Menus and popovers open over the toasts.** A favorite's menu, and
    the uses', hit points', hit dice's and Wild Shape's Return among the sheet's other popovers,
    are drawn over a roll's toasts, as the cog's settings are, however they're opened. (app,
    item 109)"
  - Maintenance: the e2e checks and counts above, and the Jest tests, by file; `focusRowIfLost`
    moved to the favorites' `utils.ts`.
- **ROADMAP.md:** under "Found while building Batch 10", items 109 and 110 give way to "Items 109
  and 110, a toast over the control that has focus and focus lost when a favorite's move isn't
  made, are done, in [CHANGELOG.md](CHANGELOG.md)'s v0.59.0." Batch 15's line (`:502`) is marked
  done with the batch. Known limits:
  - `:1276` goes (focus-Q3 A); under focus-Q3 B it loses "its move refused because Foundry's sheet
    changed meanwhile" and reads "for any reason but its own Move up or Move down, made or not".
  - `:1264`: "as after Remove from favorites among the favorites" stays, but a favorite drawn
    anew there, as a spell turned to an action, keeps focus (focus-Q3 A).
  - New: "A roll's toast steps below the control with keyboard focus, but not below one clicked or
    tapped: at about 1296 to 1435 px a click's toast lies over the first favorite of the second
    list for its 4 seconds." (focus-Q2 A) And "On a screen too short for a toast below the control
    with keyboard focus, as a phone turned sideways, the toasts stay over it." And "The turn's
    toast, below the header, doesn't move for focus." And, under either answer to focus-Q3,
    "Where the window crosses the width at which the favorites take a column of their own (about
    1436 px with Combat and Chat beside), they're drawn anew, beside the tab or at its top, and
    keyboard focus on one goes to the page."
  - New items, in no batch, under "Found while planning Batch 15" (the heading the picker's plan
    starts; numbered from 139 in the order the areas land, as batch 14's merged pull requests
    name a 138, since folded into item 125): one, or two under focus-Q4 B.
    The first: "**The turn's
    toast over the sheet's row of tabs:** it starts 8 px below the header (`turn-toast.tsx`), so
    from 1024 px it lies over the sheet's row of tabs for its 5 seconds, or 8 with Undo, and over
    the top of a phone's Combat pane, where End turn's heading takes focus: a tab reached by the
    keyboard meanwhile is under it. Item 109 moves the roll toasts alone." The second, under
    focus-Q4 B alone: "**Menus
    and popovers under the toasts:** a row's menu and the app's popovers are drawn at `z-50`,
    under the toasts' 100001, so one opened by a right-click or a long-press where a toast lies is
    under it; item 109 moves the toasts only for one opened from the keyboard. The cog's settings
    and the Rolls popover are over them, at 100002."
- **Help** (`src/features/help/constants.ts:218`): the clause above.
- **README.md, PROTOCOL.md, the module's README and test/README.md:** nothing.

## To check at the table

None: nothing here rests on dnd5e, Foundry or Midi-QOL, and both dnd5e releases send favorites
alike. One look outside the table would help, as the e2e runs in Chromium alone: in Safari on a Mac
at about 1366 px wide, Option+Tab (or Tab, with Safari's "Press Tab to highlight each item on a
webpage" on) to the first favorite of the second list and press Enter; its toast should start below
it.

## Risks

- **Toasts that step with focus.** Tabbing down through rows under them moves them a row at a
  time; tested at their own place, they never flip back and forth, but they do move each Tab while
  under them. Question focus-Q1 offers the alternatives.
- **`:focus-visible` differs by browser.** Chromium shows it on focus given by script after a key
  (as a menu closed by Enter hands focus back) and not after a click; Safari doesn't focus a
  clicked button at all. The e2e proves Chromium alone; Safari rests on reading.
- **Other suites' toast checks.** A suite that leaves keyboard focus on a control under the toasts
  and then measures their place would now see them lower. Read: `toasts` hands focus back to the
  Rolls button or the cog after its Escapes (in the row, never under them); `wildshape` checks the
  toasts at or below the row, which a move keeps; part 14's `drawnBox` is measured with focus on
  Reorder, below them; `attacks` (`:804`) and `prompts` (`:299`) check the top set exactly, after
  taps and clicks, though `attacks` presses Escape earlier (`:422`, `:630`), which makes the next
  focus given by script show a ring in Chromium. Not run: the full regress will say.
- **Menus and popovers under the toasts.** A row's menu (`choice-menu.tsx:90`) and the app's
  other popovers, the uses', hit points', hit dice's and Wild Shape's Return among them, are `z-50`,
  under the toasts' 100001: one opened by a right-click or a long-press where the toasts lie is
  drawn under them, a tap on a toast over it taking the toast away. Under focus-Q2 A only one
  opened from the keyboard moves them. Raising them over the toasts, as the cog's settings and the
  Rolls popover are, ends it for every way they open: a class name in eight components, which
  focus-Q4 asks whether to take into item 109 (A, App step 8) or file as a new item (B,
  Documents). Under A an open menu covers a toast under it until the menu closes, as the cog's
  settings do now, and lies over the dice as they tumble (100000, `roll-toasts.tsx:73`).
- **Screen readers.** VoiceOver and TalkBack on a phone, and a desktop reader's browse cursor,
  move no DOM focus, so the toasts don't step for them; the log is read out, and the control is
  read whole whatever lies over it. It's a screen magnifier's user, or a sighted keyboard user,
  that the item serves.
- **A control moved without an event.** A sheet that arrives and grows a row above the control
  with focus moves it with no focus, key, pointer, scroll or resize event: the toasts are measured
  again only at the next one.
- **Focus taken back unasked** (focus-Q3 A): another device's order, or Foundry's, can move the
  favorite a keyboard player is on, and the sheet scrolls to it. Only where focus was on that row
  and was lost with it.
- **The note's timing rests on React's commit order** (layout effects before microtasks) and on a
  row's element changing or moving as it's drawn anew, read from React 19's reconciler, which
  moves the element that falls behind; the within-one-list case (a Move up put back) may not show
  in jsdom, which may keep focus on a moved node, and is pinned by the e2e at 1280 alone.
- **The turn's toast** starts 8 px below the header
  (`src/features/table/components/turn-toast/turn-toast.tsx:68`), so from 1024 px it lies over the
  sheet's row of tabs, kept to the sheet's side, and over the top of a phone's Combat pane, where
  End turn hands focus to the turn's heading (`src/features/table/hooks/use-turn-ending.ts:127`):
  a tab reached by the keyboard while it shows is under it. Whether the heading is, wasn't
  measured. Out of item 109, and filed as a new item (Documents).
- **Resized across the column's width**, the list is drawn anew and focus goes to the page, under
  either answer to focus-Q3 (a Known limit, Documents).

## Overlaps with the other areas

- `CHANGELOG.md` (`## v0.59.0-rc`) and `ROADMAP.md` (batch 15's line, the items, Known limits): all
  five areas.
- `e2e/regress.sh`: the wants of `toasts` and `favoriting` here; the other areas change other
  suites' wants in the same file (summons, wildshape, uses, alone, likely).
- `src/features/help/constants.ts`: the picker (119, who can't be ticked), slots (131) and transform
  (132) add Help text too (`:41`, `:49`, `:52`); the same file, other entries. Its test's "4
  seconds" for Roll results (`constants.test.ts:118`) still holds.
- `ROADMAP.md`'s "Found while planning Batch 15": the picker's plan starts the heading, and new
  items take numbers from 139 in the order they land; this area adds one (the turn's toast), or
  two under focus-Q4 B (menus and popovers under the toasts).
- The picker (119, 123) works on focus inside the use picker, a modal dialog over the toasts: no
  shared file, but the same e2e suites may hold both (`alone` part 17 is the picker's).
- `src/features/rolling/`: transform (132) and card (133) may add a toast's words
  (`brief.ts`, `tray-words.ts`), not where toasts lie; none expected in `roll-toasts.ts` or
  `roll-toasts.tsx`.
- `src/features/sheet/components/favorites/`: none expected elsewhere. The picker's plan names
  `focus-beside.ts` among this area's files; it's now read, not changed.
- `e2e/favoriting-e2e.mjs` part 14 and `e2e/toasts-e2e.mjs`: no other area's checks expected.
- `card` (133) adds checks to `e2e/wildshape-e2e.mjs`, whose Return popover focus-Q4 A raises over
  the toasts. This area lands after `card` (the batch's README), and its landing runs `wildshape`'s
  three runs again.
- `toasts` is a solo suite (`e2e/lanes/lanes.conf:11`): its runs here wait until the lane beside
  this one has no harness or e2e running.

## Size

**M.** App only, two small behaviours with no protocol: a pure placement rule and a hook for the
toasts, a hook for the favorites' focus, and under focus-Q4 A a class name in eight popovers. What
makes it more than S is proving them at five widths: Jest geometry with mocked rects, and e2e in
the solo `toasts` suite and in `favoriting` part 14 at 1280 and 1366, both runs, with a move made
to fail.
