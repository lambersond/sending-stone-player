# Batch 19, `toasts`: the turn's card below the tabs, one column, clear of focus (item 147)

Planned on 2026-12-14 (Eastern), from the app at d430645, read only, as README.md says: nothing was
built or run, no `.env` was opened and no session or user row was read from any database. Cited
lines are the app's at d430645. The app's alone: nothing in the module, its stand-ins, its harness
or `PROTOCOL.md` changes.

## The item

- **Item 147, the turn's toast over the sheet's row of tabs** (ROADMAP.md:1069-1081): the card that
  says "Your turn has ended", with Undo, starts below the page's header or the Also playing strip,
  so it lies for its 5 or 8 seconds over the companions' row or the sheet's tabs, over the top of
  the turn panel on a phone's Combat tab, over "Next:" and End turn at 768 px, and over a tab the
  keyboard reached meanwhile.
- **Your answers** (README.md, "The items, as you set them"): Q1 "Below the tabs", with its room
  rule; Q3 "One column"; Q4 "Yes, step below". This plan makes them exact.
- **The item's words against the head** are in README.md, "The stale claims": the card's times hold
  at every width, at 1280 the character's own tab is clear of it, on a phone after a hold it lies
  over the sheet's tabs, and with two encounters over their tabs.

## What happens now

- **The card** (`src/features/table/components/turn-toast/turn-toast.tsx:43-130`) is a fixed region
  portalled to the body (`:90-129`), `z-[100001]`, padded to the sheet's side from 1024 px while the
  sheet is beside the column (`:94-98`), its `top` set inline (`:99`) from
  `useToastTop(true, undefined, header)` (`:68`). `header` is `above = strip ?? header`
  (`src/features/table/components/game-table/game-table.tsx:122-124`, `:351`). The card, keyed by
  its serial (`:101-126`), is `w-full max-w-[420px]` (`:114`), with Undo (`:124`).
- **Where the card ends** goes to the roll toasts: `useToastFoot`
  (`src/features/table/components/turn-toast/use-toast-foot.ts:10-47`) measures the region's top,
  the card's `offsetTop` and `offsetHeight` (`:26-29`), not its drawn box, which its entry moves;
  `GameTable` holds it (`game-table.tsx:126`, `:353`) and hands it down by `TurnToastContext`
  (`:315`; `src/hooks/use-turn-toast-foot.ts:7-12`).
- **The roll results** (`src/features/rolling/components/roll-toasts/roll-toasts.tsx`) start at
  `useToastTop(on, tabs, header, prompts)` (`:62`), below the card while one shows (`belowTurn`,
  `:64-67`), stepped below keyboard focus by `useClearOfFocus` (`:67`, item 109). The region is
  `fixed … bottom-0 z-[100001] -mt-2 … pt-2 …` (`:86`); the log is `w-full sm:max-w-md`, 448 px
  (`:89-94`).
- **The rules** are in `src/features/rolling/utils/roll-toasts.ts`: `TOAST_GAP` 8 (`:27`);
  `toastTop` (`:35-47`), 8 px below the first element of its list that is laid out and on the
  screen, so that one list serves every tab, a hidden pane's elements having no box (`:41-43`);
  `belowTurn` (`:53-58`); `keyboardFocusUnder` (`:106-118`); and `clearOfFocus` (`:133-155`), whose
  no-room fallback measures to the window's foot (`:154`).
- **`useToastTop`** (`src/features/rolling/hooks/use-toast-top.ts:18-65`) measures in a layout
  effect and again on resize, turning, and a `ResizeObserver` on the prompts, the tabs, their pane
  and the header, with a `MutationObserver` for what comes above the tabs. It hears no scrolling.
- **`useClearOfFocus`** (`src/features/rolling/hooks/use-clear-of-focus.ts:55-100`) reads the
  window's height as its floor (`:36`) and hears `focusin`, `focusout`, `keydown`, `pointerdown` and
  `scroll` in the capture phase (`:41`, `:84-86`), within a frame.
- **The sheet's place** is the pane's own: `CharacterPane` holds its row of tabs and its prompts as
  state (`src/features/sheet/components/character-pane/character-pane.tsx:190-195`) and passes them
  to its `RollToasts` (`:441-450`), on while toasts are on and the pane is shown (`:84`, `:160`).
  `CreatureSheets` mounts the character's pane and each companion's at once, one shown
  (`src/features/table/components/creature-sheets/creature-sheets.tsx:101-177`).
- **The turn panel** sits in a sticky strip, `sticky top-0 z-10 bg-page px-4 pt-4 pb-3`
  (`src/features/table/components/combat-tracker/combat-tracker.tsx:112`), inside the Combat pane's
  `Scroller` (`src/features/table/components/aside-column/aside-column.tsx:135-145`;
  `src/components/scroller/scroller.tsx`), below the encounters' tabs where two or more are under
  way (`combat-tracker.tsx:95-103`). With no combat it isn't drawn (`:70-84`).
- **The table's tabs** (`src/features/table/components/table-nav/table-nav.tsx:43`, `TABLE_NAV_BAR`
  at `src/features/table/constants.ts:68-70`) are a bar at the foot below 768 px, a rail beside the
  page from 768 (a phone turned sideways, 844 px wide, has the rail), and gone from 1024 px on.
- **The column beside the sheet** is `lg:w-[clamp(320px,40%,500px)]` (`ASIDE_BESIDE`,
  `constants.ts:79-81`); `beside = paneShown` (`game-table.tsx:171`, `:188`), and `paneShown` is
  true wherever a `CharacterPane` is mounted (`game-table/utils.ts:48-60`).
- **The Gamemaster's seat shows no card:** End turn and its Undo aren't the Gamemaster's
  (`src/constants/roll-kinds.ts:63-74`, `src/utils/table-seat.ts:56`). `TurnToast` is mounted there
  all the same, empty.
- **A cross-feature import:** `turn-toast.tsx:9` imports `useToastTop` from the rolling feature's
  own hooks, which CLAUDE.md §4 and §7 send to the lowest shared scope. The first commit moves it.

## The plan

### At the table

- **Where the card starts:** 8 px below the game's prompts under the sheet's row of tabs while it
  asks any, else below the row, on the character's tab or a companion's, on any sheet tab. On a
  phone's or tablet's Combat tab (below 1024 px), with an encounter under way, 8 px below the turn
  panel's strip, which stays at the top of the Combat pane as it scrolls, so the card follows it up
  past the encounters' tabs. On Chat, on Combat with no encounter, or where no sheet shows (a
  character with no sheet, whose companions' row it still covers, as you chose "wherever no sheet
  shows"), below the header or the Also playing strip, as today.
- **The room rule:** the card takes that place only while its start, the card (65 px), a gap (8 px)
  and one roll result (85 px), 158 px in all, fit above the floor: the top of the bottom bar on a
  phone, else the window's foot. Otherwise it keeps today's place below the header or the strip. The
  rule reads only the first of the prompts, the tabs and the panel that is laid out and on the
  screen; it never falls through from a tall banner of prompts to the tabs above it, which would
  bring the card up over the prompts' buttons.
- **Roll results** start where they do today, below the prompts or the tabs, with no room check.
  Where neither is shown, below the turn panel on a phone's or tablet's Combat tab, by the same room
  rule, its 158 px whether a card shows or not, else below the header. While the card shows they
  start below it, as now.
- **One column:** from 1024 px, with the column beside the sheet, the results' region takes the
  card's padding, so both keep to the sheet's side, the card first and the results under it, neither
  over the column.
- **Keyboard focus:** the card steps to 8 px below a control with keyboard focus that it would lie
  over, its ring counted, as the results do (item 109), and the results follow it; back as focus
  leaves. Focus inside either toast area, on Undo or on a result's ×, makes neither step; and while
  the pointer or focus is on the card, it holds where it is drawn, stepped or not, so Undo never
  moves under a press or from under focus (Q4: "focus inside the card never moves it"). The card
  steps only where it, a gap and one result fit above the floor; the results only where their first
  toast does, as now; both measured to the phone's bar.
- **Unchanged:** the times (4 seconds for a result, 5 or 8 for the card, paused while the pointer or
  focus is on the card); the region empty before any card, polite and read whole; the card's look;
  the windows over everything.

| Where                                                     | The card starts                    | The results start                                   |
| --------------------------------------------------------- | ---------------------------------- | --------------------------------------------------- |
| A sheet tab, prompts or not, any width                    | below the prompts or tabs, by room | below the prompts or tabs, as today; under the card |
| From 1024 px, sheet beside the column                     | the same, on the sheet's side      | the same, on the sheet's side, under the card       |
| Combat below 1024 px, an encounter under way              | below the panel's strip, by room   | below the panel's strip, by room; under the card    |
| Chat, Combat with no encounter, no sheet                  | below the header or strip (today)  | below the header or strip (today)                   |
| No room: start + 158 px past the floor                    | below the header or strip (today)  | today's: below the prompts or tabs, else the header |
| A control with keyboard focus under the card, room for it | 8 px below the control             | under the card                                      |
| Focus in the card, or the pointer on it                   | where it is drawn, held            | under the card                                      |

What the rule gives, from the shots: at 390 × 844 on Combat the panel's strip ends at about 314 px,
so the card starts at about 322 (p4-ended-combat-390x844-147-below-tabs), 480 against the bar's top
at about 784. At 844 × 390 on Combat the strip ends at about 282: 290 + 158 passes 390, so the card
and the results keep today's place (p-sideways-ended-844x390-today). At 844 × 390 on Thorin's tab,
with his companions' row, the tabs end at about 174: 182 + 158 is 340, within 390, so the card does
come below the tabs there, which README.md's first Open point asks you about before commit 2. One
result measures 85 px (p-sideways-rolls-844x390-today, Perception), the card with Undo 65.

### Commit 1, move only: the placement code to the shared scope

The card and the results share these rules across two features, so they go to their lowest common
scope (CLAUDE.md §4, §7), before anything changes:

- `src/features/rolling/utils/roll-toasts.ts:26-155` (`TOAST_GAP`, `toastTop`, `belowTurn`,
  `FOCUS_RING`, `zIndexOf`, `overToasts`, `showsRing`, `keyboardFocusUnder`, `clearOfFocus`) to a
  new `src/utils/toast-place.ts`, as they are. The rest of `roll-toasts.ts`, the toasts' own
  bookkeeping, stays.
- Their tests, `roll-toasts.test.ts`'s "where the toasts start" (`:997-1105`) and "what has keyboard
  focus under the toasts" (`:1107-1217`), with the three helpers only they read (`laid` `:81-87`,
  `box` `:89-95`, `element` `:98-102`), to a new `src/utils/toast-place.test.ts`; the import at
  `:1-15` loses the moved names.
- `src/features/rolling/hooks/use-toast-top.ts` and `use-clear-of-focus.ts` to `src/hooks/`.
- Import lines only: `roll-toasts.tsx:7`, `:9`, `:11` and `turn-toast.tsx:9`. No assertion changes.
  No cycle: `toast-place.ts` imports nothing of the app; the two hooks import it and React.

### Commit 2: the room rule, and the card's place

**`src/types/toasts.ts`** (new), the shapes the rule and the table share:

```ts
/** What the toasts start below, and stop above: each element as the page holds it, or none. */
export interface ToastPlace {
  prompts?: Element | null // the game's prompts under the sheet's tabs, while it asks any
  tabs?: Element | null // the sheet's row of tabs
  panel?: Element | null // the turn panel's sticky strip, below 1024 px only
  header?: Element | null // the table's header, or the Also playing strip under it
  bar?: Element | null // the table's tabs: a bar at a phone's foot, else a rail or nothing
}
/** The shown pane's row of tabs and its prompts, as it hands them to the table. */
export interface SheetPlace {
  tabs: HTMLElement | null
  prompts: HTMLElement | null
}
```

**`src/hooks/types.ts`**, beside `Follow`: `ToastPlaceShare`, `{ panel: HTMLElement | null; bar:
HTMLElement | null; setSheet: Dispatch<SetStateAction<SheetPlace | undefined>> }`. Changed on
2026-12-16 to match the build: `ToastPlace`, `SheetPlace` and `ToastPlaceShare` are `type` aliases,
where this shows `interface`s for the first two, and each of `ToastPlace`'s fields has a JSDoc line
of its own above it, not a comment after it.

**`src/utils/toast-place.ts`**, beside the moved code, each with its JSDoc:

- `TURN_CARD = 65` and `ONE_RESULT = 85`, CSS pixels, measured from the shots (the card with Undo;
  one Perception result), and `TOAST_ROOM = TURN_CARD + TOAST_GAP + ONE_RESULT`, 158.
- `floorOf(bar)`: the bar's top where it is a bar along the foot (laid out, wider than tall, its top
  within the window), else `globalThis.innerHeight`: the rail from 768 px and nothing from 1024
  leave the window's foot.
- `toastTopWithRoom(under, floor)`: `toastTop(under)`, the first laid out and on screen, kept only
  where it plus `TOAST_ROOM` is at most `floor`; else none. It never tries the next element.
- `cardStart(place)`:
  `toastTopWithRoom([prompts, tabs, panel], floorOf(bar)) ?? toastTop([header])`.
- `resultsStart(place)`:
  `toastTop([prompts, tabs]) ?? toastTopWithRoom([panel], floorOf(bar)) ?? toastTop([header])`.
  Changed on 2026-12-16 to match the build: each asks `startWithRoom(under, bar)` where this asks
  `toastTopWithRoom(under, floorOf(bar))`, the same but on a phone turned sideways
  (`turnedSideways`: wider than tall and under 500 px high), where it gives none: the owner's answer
  (Questions for the owner), in the one place both rules take the room from.
- `belowTurn`'s comment (`roll-toasts.ts:49-52` as moved) no longer says the card "sits under the
  table's header": it sits where `cardStart` puts it. Two named rules, not one with a flag
  (CLAUDE.md §2's "excessive boolean flags").

**`src/hooks/use-toast-top.ts`:** `useToastTop(on, place, start)`, `start` one of the two rules,
measured as now, and also:

- the panel, and each of its ancestors up to the body, under the same `ResizeObserver`: what moves
  the strip without changing its size is its pane scrolling, heard below, or a box around it
  changing size, as the Combat pane's column grows when an encounter's tabs come above it, or its
  `Scroller` shrinks when a note comes above the table; and the bar, for its top;
- while a panel is given, `scroll` heard on the document in the capture phase, as
  `use-clear-of-focus.ts:41` hears it, passive, measured within a frame (`requestAnimationFrame`,
  one at a time), so the start follows a scrolled Combat pane. The prototype polled every 100 ms;
  this hears only what moves it. Its cleanup is `use-clear-of-focus.ts:90-97`'s:
  `cancelAnimationFrame`, `removeEventListener('scroll', …, { capture: true })` and the observer's
  `disconnect`, the effect running again as the panel or the bar comes, changes or goes;
- a value equal to the last sets nothing; the effect's dependencies are `on`, `start` and the five
  elements, not the `place` object, which is new at each render.

C22's pin of what is watched (`roll-toasts.test.tsx:997`) stands, as nothing more is observed where
no panel or bar is given.

**`src/hooks/use-toast-place.ts`** (new), beside `use-turn-toast-foot.ts` and in its pattern:

- `ToastPlaceContext`, default `{ panel: null, bar: null, setSheet: () => {} }`, so a pane rendered
  alone, as in its tests, hands up nothing and measures as now;
- `useToastPlace()`, which reads it;
- `useHandSheetPlace(shown, tabs, prompts)`: while `shown`, in a layout effect, `setSheet(own)` with
  `own = { tabs, prompts }`; on cleanup, `setSheet(now => (now === own ? undefined : now))`, so a
  pane hidden as another is shown never clears the other's.

**`src/features/table/components/game-table/use-toast-share.ts`** (new, beside `game-table.tsx`):
`useToastShare(above, sideBySide)` holds the panel, the bar and the shown pane's place as state and
returns `{ share, place, setPanel, setBar }`: `share`, memoised, is
`{ panel: sideBySide ? null : panel, bar, setSheet }`; `place` is the card's `ToastPlace`,
`{ header: above, tabs, prompts, panel: sideBySide ? null : panel, bar }`. From 1024 px the panel is
beside the sheet, so neither toast starts below it.

**`game-table.tsx`:** `useToastShare(above, tabs.sideBySide)`; `<ToastPlaceContext value={share}>`
inside `TurnToastContext` round `{table}` (`:315`); `panelRef={setPanel}` on `CombatTracker`
(`:243-255`); `ref={setBar}` on `TableNav` (`:319-329`); `place={place}` on `TurnToast` in place of
`header={above}` (`:351`). `CreatureSheets` keeps `header={above}` (`:198`), unchanged.

**`combat-tracker.tsx`:** a prop `panelRef?: Ref<HTMLDivElement>`, with its `@param`, put on the
sticky strip at `:112` with `data-turn-panel`, which the e2e reads.

**`table-nav.tsx`:** `ref?: Ref<HTMLElement>` on the `nav` (`:43`), as React 19 passes a ref as a
prop, as `AlsoPlaying` takes `setStrip` (`game-table.tsx:296`).

**`character-pane.tsx`:** `useHandSheetPlace(paneShown, tabRow, diceBanner ?? promptBanner)` beside
the state at `:190-195`: one line and its import. Its props, `CreatureSheets`, `OwnSheet`,
`CompanionPane` and `character-pane/types.ts` don't change.

**`roll-toasts.tsx`:** `const { panel, bar } = useToastPlace()`;
`useToastTop(on, { prompts, tabs, panel, header, bar }, resultsStart)` at `:62`. Its JSDoc
(`:19-36`) says where they start, by the table.

**`turn-toast.tsx`:** `place?: ToastPlace` in place of `header` (`:51`, `:62`, its `@param` at
`:36`); `useToastTop(true, place ?? {}, cardStart)` at `:68`, still measured with no card, so the
region's `top` is there before one shows; the JSDoc's "at the top of the screen below the page's
header" (`:17`) says where it starts now.

### Commit 3: one column

- **`src/constants/toasts.ts`** (new): `TOASTS_BESIDE`, the class
  `lg:pr-[calc(clamp(320px,40%,500px)_+_max(1rem,env(safe-area-inset-right)))]` at
  `turn-toast.tsx:97` today, its comment saying it reads the column's clamp in `ASIDE_BESIDE`
  (`src/features/table/constants.ts:79-81`) and must change with it. A literal, as Tailwind
  generates only classes it finds written whole; `src/` is scanned.
- **`turn-toast.tsx:96-97`:** `beside && TOASTS_BESIDE`.
- **`roll-toasts.tsx:86`:** the region's class string becomes `clsx(…, TOASTS_BESIDE)`, with `clsx`
  imported as `turn-toast.tsx:3` imports it (`roll-toasts.tsx` doesn't today; `package.json` has
  `clsx` ^2.1.1), always: a `CharacterPane` mounts only where the sheet is beside the column from
  1024 px (`paneShown`), so the class holds wherever the region is. The comment at `:77-83` says so.
- The card stays `max-w-[420px]` and the log `sm:max-w-md`, 448 px: 14 px a side apart, centred on
  one line (Open points in README.md).

### Commit 4: the card steps below keyboard focus

- **`src/utils/toast-place.ts`:**
  - `clearOfFocus` takes `floor` in place of `height`, and `after = 0`, the room needed below its
    first toast: `below + first + after > floor ? own : below` (`:154` as moved). Its JSDoc's "above
    the window's foot" says "above the floor".
  - `keyboardFocusUnder`: none also where focus is in either toast area,
    `region.contains(active) || active.closest('[data-toast-area]')` at `:113` as moved, so the card
    never steps below a result's × and the results never below Undo, and neither chases the other.
    Its JSDoc (`:97-103`) says so; `layers`' commit 2 changes it too, and the second to land writes
    it whole, to read: "What has keyboard focus that the toasts may lie over (ROADMAP item 109): the
    page's focused element where it shows its ring, as after a key. None where focus is on the
    page's body, in the toasts' own region or either toast area (`data-toast-area`), in an open
    dialog (each of the app's opens in the top layer, over them), or in something drawn over them,
    as the cog's settings and the menus are; nor where it was given by a click or a tap, which shows
    no ring."
- **`src/hooks/use-clear-of-focus.ts`:** `useClearOfFocus(log, own, on, { bar, after, held } = {})`,
  the three that are optional in one object; `startOf` passes `floor: floorOf(bar ?? null)` and
  `after ?? 0` (`:36`). While `held`, neither the layout effect at `:70-72` nor `measure` (`:76-79`)
  sets a start, so the toasts stay where they are drawn, stepped or not, through a resize too
  (Risks); `held` joins that effect's dependencies, so the start is measured at once as it turns
  false, and `measure` reads it through a ref, as it reads `own` through `wanted` (`:65`, `:68`).
  The results pass `{ bar }`, the bar from `useToastPlace()`, and never `held`, as today; the card
  passes `{ bar: place?.bar, after: TOAST_GAP + ONE_RESULT, held: resting }`, 93 below it, its own
  height being the first measured. `firstDrawn` (`:9-16`) and the `TOAST_GAP` fallback (`:30`) hold
  for the card as for the log: the card's region has no padding, so with no `top` the card lies at
  the region's own 8 px, as the log does inside its `pt-2`.
- **`turn-toast.tsx`:** the card inside a wrapper drawn only while a card shows,
  `<div ref={setLog} className='w-full max-w-[420px]'>` round the keyed card, so the region stays
  empty with none, and the overlap is tested against the card's width, not the region's (the
  prototype's wrapper was the region's width);
  `const [log, setLog] = useState<HTMLDivElement | null>(null)`;
  `const top = useClearOfFocus(log, own, hydrated, options)`, `options` being
  `{ bar: place?.bar, after: TOAST_GAP + ONE_RESULT, held: resting }` and `resting` from
  `useTurnToastCard`, which now returns it beside `card`, `rest` and `takeBack`
  (`use-turn-toast-card.ts:145-148`, `:186`): true while the pointer is on the card or focus in it,
  as its pause reads them (`:139-158`, fed by `turn-toast.tsx:106-113`); the region's `style` and
  `useToastFoot(onFoot, top)` take the stepped `top`. `useToastFoot`'s sum
  (`use-toast-foot.ts:26-29`) holds: the card's parent is the wrapper, whose top is the region's,
  and its `offsetTop` is from the region, the nearest positioned ancestor.
- **Both regions** get `data-toast-area`: `roll-toasts.tsx:85-88` and `turn-toast.tsx:91-99`.
- **Help** needs no change: `src/features/help/constants.ts:218` already says the toasts come "below
  anything you’ve reached there with the keyboard", and `:187` that Undo stays 8 seconds.

### Commit 5: the suites that read the toasts' place follow them

Commits 2 and 3 move what three suites read, so this plan carries their changes, and `toasts`'
landing runs pass at their wants. No check is added but `favoriting`'s one; `e2e`'s new checks come
after (`e2e.md`).

- **`e2e/toasts-e2e.mjs`:** `measurePlace` (`:458-480`) learns the strip: `under` is the row where
  it's shown, else the strip (`[data-turn-panel]`) where it's shown and the room rule holds (its
  foot, 8 and 158 within the floor: the table's bar's top where it's wider than tall, else
  `innerHeight`), else the header; `placeOf`'s comment (`:443-448`) says so; `misplaced` takes
  `'panel'`. T18 (`:1287-1314`): on Combat during the fight the results start 8 px below the strip,
  not the header, at 390 and 768 (`misplaced(place, 'panel')` in place of `'header'` at `:1305`);
  its title and words say so, and the header's back link is still tappable. Its shot
  `toasts-${width}-combat` retaken. No count change. Changed on 2026-12-16 to match the build:
  beside `'panel'`, `misplaced` also reports a card over the row or the strip its place starts
  below, by the `edge` that place now carries.
- **`e2e/favoriting-e2e.mjs` at 1280** (`:1036-1066`): one column puts the log at about 166 to 614
  px, centred near 390, so the Longsword's damage chip at the rows' right no longer lies under it.
  The part scrolls the Longsword's own roll, at the row's left, under the log's place instead, and
  the check reads as before (`under`, `startsAt`); its words name the roll. One check more: the
  log's right edge left of the column's, its centre within 1 px of the sheet's side's centre (one
  column). Both are in `putInOrder()` (`:839-1616`), which the main run (`:1963`) and the `DND5E6=1`
  run (`:1645-1649`) reach, and the two module runs don't (`:377-404`, `:406-440`): wants 130 to 131
  and 96 to 97 (`regress.sh:246-247`), and the comment above them says "at 1280 the Longsword's roll
  under their place, rolled by Enter, the same, the log in one column" (`:242-243`). Changed on
  2026-12-16 to match the build: the part scrolls Stealth's roll, among Thorin's favorites, its
  row's whole width from the left, under the log's place, where this says the Longsword's own roll,
  and reaches it by Tab and rolls it by Enter as before; `regress.sh`'s comment says "at 1280
  Stealth's roll under their place, rolled by Enter, the same, the log in one column (item 147)".
  The wants are 131 and 97, as here.
- **`favoriting` at 1366** (`:1318`, `:1431`, `:1457`): the drawn box is read live, so the checks
  hold as written; the log, at about 209 to 657, now lies over the first list (16 to 440) too, and
  the builder reads each check against that before the run, changing a target only where it no
  longer lies under the box.
- **`e2e/wildshape-e2e.mjs`, part 24** (`:792-815`): before the click on the Owl's Perception
  (`:814`), wait until no `[data-turn-toast]` is drawn, as the card may now lie below the Owl's row
  of tabs over its first rows. The wait has a 15 s timeout, as `endturn` waits for its card with
  Undo to go (`endturn-e2e.mjs:785`): the card lasts 8 s from when the page shows the turn moved, a
  poll or more after part 23's click on End turn (`:785`), so a wait bound to 8 s from the click
  could end with the card still drawn. No count change. Changed on 2026-12-16 to match the build:
  the pointer is first moved to the window's foot, (0, 799): the Owl's pane, chosen for the first
  time, hands nothing up until its sheet comes, so the card can go below the header, under the
  pointer still on the Owl's tab, and hold there until the pointer moves (Risks). The click on End
  turn at `:785` is part 5's, "in form", not part 23's.

### Commits, in order

1. `refactor(toasts): placement rules and hooks to the shared scope` (move only).
2. `feat(toasts): the turn's card below the tabs or the turn panel, with room for a result`.
3. `feat(toasts): roll results in one column with the turn's card beside the combat column`.
4. `feat(toasts): the turn's card steps below keyboard focus, and holds while it's used`.
5. `test(e2e): the suites that read the toasts' place follow them`.

Each passes Jest, `tsc` and ESLint alone; each commit's Jest is in it. Commit 5 changes no app code;
the e2e is run once, at the landing, on all five.

## Data flow

- `GameTable` → `useToastShare(above, sideBySide)` → the strip (`CombatTracker`'s `panelRef`) and
  the bar (`TableNav`'s `ref`) as state; `ToastPlaceContext` carries `{ panel, bar, setSheet }` down
  to every pane.
- The shown `CharacterPane` → `useHandSheetPlace` → `setSheet({ tabs, prompts })` → `GameTable`'s
  `place` → `TurnToast` → `useToastTop(true, place, cardStart)` →
  `useClearOfFocus(…, { after: 93, held: resting })` → the region's `top` → `useToastFoot` →
  `onFoot` → `TurnToastContext`.
- Each `CharacterPane`'s `RollToasts` → `useToastPlace()` for the panel and bar, its own tabs and
  prompts → `useToastTop(on, …, resultsStart)` → `belowTurn(own, turnFoot)` →
  `useClearOfFocus(…, { bar })` → its region's `top`.

## Protocol and older versions

None: where the toasts are drawn is the app's own. Nothing is sent or read differently, and any
module the app takes draws the same.

## Calls made in planning

- **A context up and down, not props threaded.** questions.md's "As built" threads the panel down
  through `CreatureSheets` (`creature-sheets.tsx:46`), `OwnSheet` (`:135`, `:194`), `CompanionPane`
  (`companion-pane.tsx:57`, `:157`), `CharacterPane` (`:68`) and its `types.ts` (`:110-113`), as
  `header` goes, and the tab row and prompts back up the same way: a dozen lines of plumbing in five
  files, and it missed `OwnSheet` and `CompanionPane`. One context in `src/hooks`, as
  `TurnToastContext` is, reaches every pane with one line in `CharacterPane`. Its tests render the
  pane bare and are untouched.
- **Results with no room check below the tabs.** Your answer has the results "start there too"; they
  already start below the tabs, and the room rule decides only whether to leave today's place. So
  below the tabs they keep today's start, and the rule acts on the card there, and on both below the
  panel, where neither is today.
- **The panel only below 1024 px.** "Below the turn panel on a phone's or tablet's Combat tab": from
  1024 px the panel is in the column beside the sheet, and the card keeps to the sheet's side.
- **Constants from the shots.** The card's and one result's heights are measured, not read live: the
  card isn't drawn when the rule first decides, and the results' first toast may not be either. A
  taller result (an area attack's names) scrolls in its region (C23) on a screen that just fits.
- **Ancestors observed.** What moves the strip is its pane's scrolling and any box around it; its
  ancestors are a handful of elements, each cheap to observe, and need no knowledge of
  `CombatTracker`'s markup.
- **The move first.** questions.md's "As built" leaves the rules in the rolling feature and the card
  importing its hook (`turn-toast.tsx:9`); CLAUDE.md §4 and §7 send code two features share to their
  lowest common scope, so commit 1 moves them to `src/utils` and `src/hooks`, a move alone, before
  anything changes.
- **The room below the strip is always 158 px.** Your answer has "a screen too short for the card, a
  gap and one result keeps both at today's place", so the results below the strip take the same room
  whether a card shows or not: on a sideways phone's Combat tab with no card, 290 + 93 would fit,
  but they keep today's start below the header there, as with a card. One rule for both toasts, not
  a second for the results alone.
- **The card holds while it's used.** Q4's words, "focus inside the card never moves it", and the
  pause the card already takes while the pointer or focus is on it
  (`use-turn-toast-card.ts:139-158`): while either is, `useClearOfFocus` sets no new start. Without
  it, a click on Undo where the card has stepped moves focus off the control as it's pressed, the
  card goes back to its own start before the release, and the click is lost; and focus reaching Undo
  while it's stepped would send the card, Undo with it, from under focus. The results' own step,
  item 109's, has no such hold (Risks).
- **The room's numbers beside the rules, not in a constants file.** `TURN_CARD`, `ONE_RESULT` and
  `TOAST_ROOM` sit in `src/utils/toast-place.ts` beside `TOAST_GAP` and `FOCUS_RING`, as those sit
  in `roll-toasts.ts` today (`:27`, `:64`): `TOAST_ROOM` is summed from `TOAST_GAP`, so a constants
  file would import a util, and `src/utils` is already the shared scope. `TOASTS_BESIDE` is a class
  that no rule reads, so it goes to `src/constants/toasts.ts`, as `ASIDE_BESIDE` and `TABLE_NAV_BAR`
  are constants in `src/features/table/constants.ts`.

## Questions for the owner

One, before commit 2: a phone turned sideways, on a sheet tab (README.md's first Open point). As
chosen, the card comes below the tabs where the room rule holds (182 + 158 within 390), so the
results start 73 px lower, at about 255, and a second result, from about 348, runs past the foot.
The other way is today's place wherever the window is wider than tall and under 500 px high: a few
lines in `cardStart`, a row in U30, and `e2e`'s sideways check on the sheet tab asserting today's
place. With no answer by then, the rule as chosen is built. Your five answers settle the rest; what
this plan adds is above as calls.

Answered on 2026-12-15, about 8:20 AM Eastern: "At the top, as today". Commit 2 builds the other
way: today's place for the card and the results wherever the window is wider than tall and under
500 px high, in `cardStart`, with its row in U30, and `e2e`'s sideways check on the sheet tab
asserting today's place. Changed on 2026-12-16 to match the build: in `startWithRoom`, which both
rules ask (above), so that on Combat the results keep today's place too; U30's rows at 844 × 390 on
a sheet tab and on Combat, at 900 × 480 and at 900 × 500, and, added in the fix round, one at
390 × 480, under 500 px high but taller than wide, placed by the room rule.

## Tests

CLAUDE.md §8: the units hold the branches; the components and the two integration files confirm the
wiring once each.

**`src/utils/toast-place.test.ts`** (moved in commit 1; new cases with their commits):

- U24 stays, with `TOAST_GAP` 8.
- U28 (commit 2), `floorOf`, `it.each`, the window set 844 tall and put back after, as
  `use-keyboard-inset.test.ts:11` and `:38-43` do (jsdom's is 768): a bar at the foot, 390 × 60 at
  784 → 784; the rail, 96 × 844 → 844; nothing laid out (zero box) → 844; `null` → 844.
- U29 (commit 2), `toastTopWithRoom`, `it.each`, `TOAST_ROOM` pinned at 158: room to spare → the
  start; start + 158 exactly the floor → the start; a pixel past → none; a banner of prompts too
  tall, the tabs above it with room → none, not the tabs; nothing laid out → none.
- U30 (commit 2), `cardStart` and `resultsStart` side by side, `it.each` of
  `[what, place, card, results]`: on a sheet tab (tabs at 117-161, header 0-64) → 169, 169; prompts
  under the tabs → below the prompts, both; on Combat, the tabs hidden, the strip to 314, the bar at
  784 → 322, 322; the strip to 650 with the bar at 784, the window 844 tall as in U28 → the header's
  72, 72 (the bar unread, the window's 844 would give 658); on Chat, the header only → 72, 72;
  prompts so tall that the card hasn't room → 72, below the prompts; nothing → none, none.
- U26 (commit 4): `AT_1366`'s `height` becomes `floor`, every row unchanged; two rows more, the
  card's step: `first: 65, after: 93`, a control under it with room → 8 px below the control; the
  floor 60 px nearer → its own start.
- U27 (commit 4): a row of the "nothing with" table: focus in the other toast area, Undo in a
  `data-toast-area` element apart from the region given.

**`src/hooks/use-toast-place.test.tsx`** (new, commit 2), two cases with a provider of its own:
hands up the pane's tabs and prompts while shown and takes them back as it's hidden; two panes, the
first hidden as the second is shown in one render, and the second's place is kept.

**`roll-toasts.test.tsx`:**

- C8 (`:282-304`): the region carries `data-toast-area` (commit 4) and `TOASTS_BESIDE`'s class
  (commit 3).
- C22 (commit 2), one case more: below the strip on Combat while the row isn't laid out, the strip
  given by `ToastPlaceContext` at 120-184 → 192 px; the strip's ancestors among what is watched; a
  `scroll` on its pane, the strip stuck at 64-128 → 136 px within a frame; rerendered with no panel,
  a scroll sets no new top, and `document.removeEventListener` was called with `'scroll'` and
  `{ capture: true }`. One case more, the window 844 tall: the bar at 784 and the strip to 650 → the
  header's 72 px, no room.
- C25: the off case at `:1422-1439` gets a panel in its context, and still listens for nothing
  (commit 2); one case more (commit 4), beside the window's-foot case at `:1360-1397`: the window
  768 tall, the phone's bar at 250, a control under them → they stay; the bar moved to 700 and a
  resize → 183 px.

**`turn-toast.test.tsx`** (`setup` at `:68-104` gains `place`):

- The region's case (`:178-198`) pins `data-toast-area` (commit 4); the beside case (`:200-213`)
  stands, its literal now `TOASTS_BESIDE`'s value.
- One case (commit 2): below the tabs given, 8 px; below the strip where the tabs aren't laid out;
  at the header where the bar leaves no room, the window 844 tall; measured before any card shows.
- One case (commit 4): a control with keyboard focus under the card → its region 8 px below the
  control; focus moved to the page's body → its own start; with the bar too near → it stays. The
  wrapper is `w-full max-w-[420px]`.
- One case (commit 4), the hold: stepped below a focused control, then focus on Undo → the region
  stays where it stepped, Undo in it; focus to the page's body → back to its own start; stepped
  again, the pointer onto the card and focus moved to the body → it stays; the pointer off → back to
  its own start. A component case, not a U-case: the hold is the hook's, fed by the card's pointer
  and focus, which no pure rule sees.
- `:770-784`: the mocked box moves from `region()` to the card's parent, the wrapper (commit 4); 122
  stands.

**`src/features/table/__tests__/game-table.loans.integration.test.tsx:295`** (commit 2): the card's
region at `169px`, 8 px below the sheet's row (117-161), handed up by the pane, where it was `125px`
below the strip; `:302` (169) and `:305` (125, on Combat with no encounter) stand.

**`src/features/table/__tests__/game-table.endturn.integration.test.tsx`:**

- `:341-357` (commit 3): the results' region carries the same class as the card's.
- One case (commit 2), a phone on Combat during Thorin's turn: the card's region 8 px below the
  `[data-turn-panel]` strip's mocked box; with the bar mocked at 784, the strip ending at 650 and
  the window 844 tall, at the header.

About 20 cases new or changed, in six files. Changed on 2026-12-16 to match the build: in seven,
with a case in `game-table.companions.integration.test.tsx` (commit 2): the card below the shown
pane's row of tabs, not a hidden companion's, and below the game's prompts under it while it asks
any. That case came in the round for minor points, as did these, each shown to fail without its fix:
in U28, three rows, each failing one of `floorOf`'s tests alone, a rail below a header, 96 × 780 at
64, a bar along the window's top, 390 × 60 at 0, and a bar 390 wide of no height at 784, each → 844;
in the step case (commit 4), `onFoot` told 208 as the card steps and 169 as it comes back, so that
the results follow it; in `turn-toast.test.tsx`, before any card shows, the page's scrolls listened
for only while a strip is given, in the capture phase and passive; in C22's strip case, a scroll and
the strip gone before its frame, the top the header's 72 then and once the frame is due; in the
endturn Combat case, the roll results on and a sheet, their region at 322 with the card's, and at
the header's 72 with the strip at 584-650 and the bar at 784, where the window's 844 would leave
room; and one case more there, on a wide screen, a character with no sheet and the strip at the
column's top, 120-184: the card's region at the header's 72, not below the strip. The lane left 458
suites and 12,333 tests, 2 and 40 more than its base, and 12,332 once `layers`' landing deleted
U27's menu case.

**Proofs** (the reviewer's, each in a scratch copy, reverted): `toastTopWithRoom` falling through to
the next element (U29's banner row fails); the room rule dropped (U29, U30 and the endturn case
fail); `useHandSheetPlace`'s cleanup clearing unconditionally (its second case fails); the scroll
listener removed (C22's scroll case fails); `TOASTS_BESIDE` off the results (C8 and the endturn case
fail); the `data-toast-area` skip removed (U27's row fails); `after` ignored (U26's no-room row
fails); `floorOf` always giving `innerHeight` (U28's bar row and U30's strip-to-650 row fail); the
scroll listener's removal made without `{ capture: true }`, so that it is still heard once the panel
goes (C22's scroll case fails); `held` unread (the hold case fails). And two for commit 5, each a
scratch build with its suite run once: the strip not handed to the results, `share.panel` always
null in `useToastShare` (`toasts` T18 fails); `TOASTS_BESIDE` off the results' region
(`favoriting`'s one-column check fails). Changed on 2026-12-16 to match the build: the reviewer made
77 Jest mutations in a scratch worktree, these among them, each put back. 14 passed every case; the
review named three of them gaps, which the fix round filled, each with its proof: the card started
by `resultsStart` (a case in `turn-toast.test.tsx` that the card takes its own rule), the sideways
rule's "wider than tall" dropped (U30's row at 390 × 480), and `floorOf` without its "top within
the window" (U28's row for a bar past the window's foot). The two scratch builds failed as named:
`toasts` at T18, the results at 76 px, below the header, not 270, below the strip; and `favoriting`
at its one-column check, the log at 416 to 864 against the column at 780. The round for minor points
pinned ten of the other eleven, each shown to fail without its fix, by the cases above: `floorOf`'s
three tests each alone (F01 to F03); the scroll listener's frame dropped as the strip goes, and the
listener added only with a strip (W04, W05); the results told where the stepped card ends (T10); the
shown pane's prompts handed up, and a hidden pane's tabs not (L02, L03); the strip not shared from
1024 px (E03); and the share's bar, so that the results below the strip measure their room to a
phone's bar (E09). The eleventh, the strip never shared (E05), is commit 5's first scratch build.

## To check at the table

README.md's checks 1 to 5.

## Risks

- **The hand-up's order.** Two panes trade places in one commit; layout effects' cleanups run before
  their setups, and the functional clear keeps a newer place. Pinned by its test.
- **Observers.** Each ancestor of the strip watched, and `scroll` heard on the whole page while a
  combat is under way below 1024 px, as `TurnToast` is always on. Each is a measure within a frame
  that sets nothing when nothing moved.
- **jsdom lays nothing out:** every box is mocked, `offsetParent` is null, the window is 768 tall
  unless a case sets it. The e2e measures the real page (`e2e.md`).
- **What the card covers below the tabs** for its seconds: the top of the header card at 1280,
  Heroic Inspiration on a phone, a list's first rows (Q1's risks, as you chose). And with one
  column, the toasts over the header card at 1280 where they lay over the column's panel (Q3).
- **Suites that clicked where the card now lies:** `wildshape` part 24 and `favoriting`'s item 109
  checks at 1280 (commit 5).
- **The results' own step has no hold,** as today, and this plan leaves it: Q4 asked a hold of the
  card alone. After item 109's step, a result's × reached by the keyboard sends the results back to
  their own start. So does a mouse's press on a waiting result's Roll damage or ×, today: the
  `pointerdown` is among `MOVES` (`use-clear-of-focus.ts:41`), Chrome's mousedown puts focus in the
  region, where `keyboardFocusUnder` finds none (`roll-toasts.ts:113`), and the next frame's
  `measure` (`use-clear-of-focus.ts:76-79`) sets their own start, so they jump up before the button
  is let go, and the click is lost. After the card's step the same press also sends the card back
  to its own start, unheld, the pointer being on the results, and the results with it (`belowTurn`).
  The documents pass records it as an item found in this batch (README.md).
- **A resize while the card holds.** While `held`, neither the resize listener's `measure` nor a
  change of `own` sets a start, so a phone turned, or a window resized, while focus is on Undo or
  the mouse rests on the card, leaves the card at its old top, past the new floor or off the screen,
  until focus and pointer leave, when it is measured at once. Accepted: it takes a keyboard on a
  phone, or a resize under a resting mouse, and a clamp would move Undo from under focus, which Q4's
  words rule out.
- **What comes under the card while it holds.** The hold keeps the card's whole place, not its step
  alone: while the mouse rests on the card or focus is on Undo, a change in what it starts below
  isn't followed either. Prompts that come under the sheet's tabs meanwhile, or the Wild Shape
  ribbon or a companion's switch moving the tabs, leave the card over them, its time paused, their
  buttons under it out of reach, until pointer and focus leave, when it is measured at once and goes
  below them. Accepted, as built: the card drawn lower under a resting mouse would move Undo from
  under a press, which the hold is for, and from under focus, which Q4's words rule out. The
  documents pass records it in ROADMAP.md as an item found in this batch (README.md).
- **A companion's tab chosen for the first time.** A companion's pane is mounted the first time
  it's chosen, or as it's summoned, and hands nothing up until its sheet comes; the character's pane
  hides and hands up nothing either. So a card that shows as such a tab is chosen goes from below
  the character's tabs to below the header, over the companions' row, under the pointer that chose
  the tab, and holds its place and its time there, after the sheet has come, until the pointer
  moves. It is the item's complaint for a moment, no worse than today, where the card always lies
  over that row, and it is what "wherever no sheet shows" builds. wildshape's part 24 moves the
  pointer to the window's foot for it, and says so. Accepted this round, beside README.md's "No
  sheet" open point, whose few lines (the switcher handed up as the place to start below) would
  cover it. Changed on 2026-12-16 to match the build: the last two risks are the lane's, written in
  as built. ROADMAP.md records the results' missing hold as item 178; the card's hold over what
  comes under it, with a companion's tab chosen for the first time and a resize, as item 179; and a
  press the moment the pointer reaches a stepped card, which can send it back, as item 180
  (`e2e.md`, Risks).

## Overlaps with the other areas

- **`layers`** changes `keyboardFocusUnder` in `src/utils/toast-place.ts` too, its last line (`:117`
  at d430645), where this plan changes its check at `:113`, the second; both change its JSDoc
  (`:97-103`), which the second to land writes whole, as commit 4 words it. It replaces the C25 menu
  case (`roll-toasts.test.tsx:1333-1358`) with a case for focus in something under the toasts at a
  z-index of its own, the hook's wiring, where this plan adds C25 cases, and deletes U27's
  (`roll-toasts.test.ts:1208-1216`), apart from the table this plan adds a row to. Both land on
  commit 1. Changed on 2026-12-16 to match the build: the sentence on C25 is the `layers` lane's,
  written in as built, where this plan had it delete the C25 menu case.
- **`e2e`** checks every place above at 390, 768, 844 × 390 and 1280, the step and the hold, and
  lands after this plan's commit 5, whose suites it runs again.

## Size

M: about 220 source lines in about 16 files (five new: `toast-place.ts` by the move,
`src/types/toasts.ts`, `src/constants/toasts.ts`, `use-toast-place.ts` and `use-toast-share.ts`; the
two hooks moved), about 300 lines of Jest, and about 60 lines of e2e in three suites (commit 5).
