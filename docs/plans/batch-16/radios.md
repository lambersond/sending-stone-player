# Batch 16, `radios`: item 153

Planned on 2026-12-10 (Eastern), from the app at e3d99f2 on `claude/dazzling-dirac-m8cq54` (batch 16
built, landed and pushed, as the open pull request #85 holds it), in the lane's worktree on
`b16-radios`. Read, and tried once: the change below was drafted in the worktree, `tsc` passed with
it (after `next typegen`), and the four Jest files found reading these two controls, with the
theme's, the chip row's and the profiles', were run against it: sixteen tests failed, each on a
lookup of a role or `aria-pressed` alone (Tests). The draft was then put back; nothing of it is
committed. As built: a fifth file reads the layouts, `src/__tests__/golden/storage.golden.test.tsx`,
found by the build, and its one test fails on the draft too, seventeen in all. No e2e was run, no
`.env` was opened and no session was read from the database. The app's alone: nothing in the module,
its stand-ins, its harness or `PROTOCOL.md` changes, and the e2e loads the module as it stands.
Cited lines are the app's at e3d99f2. It ships with the app's next deploy, with batch 16, under
CHANGELOG's `## v0.60.0-rc`.

## The item

- **Item 153, Show's All and Prepared, and the Actions layout, drawn as pressed buttons**
  (ROADMAP.md:1086-1094), found planning item 141 and in no batch until the owner's word on
  2026-12-10, about 10:10 AM: "Let's add 153 to batch 16". Each is a choice of one drawn as a group
  of buttons, the one chosen pressed, every button a Tab stop, with no arrow keys, where the theme
  and Roll results beside the layout are radio groups with one stop since item 141.
- **The rule it follows** is the owner's for item 123 (picker-Q2, answered A on 2026-12-03, batch
  15's `picker.md`): a choice of one is a radio group, one Tab stop, the arrows choosing as they
  move. Item 141 applied it to the theme and Roll results and left these two out, "aria-pressed
  toggle buttons, out of scope" (batch 15's `fixes.md`), the item noting it was the owner's to say.
  The owner has now said so; nothing more was said of it.
- **The item's words against the head.** Both paths hold, in full
  `src/features/sheet/components/spells-tab/shown-picker.tsx` and
  `src/features/sheet/components/actions-layout/layout-picker.tsx`. The e2e check it names is uses'
  S1 (`uses-e2e.mjs:1775-1796`). The readers it was planned from were short of `organize`, which
  reads the layouts seven times, and of `uses:2342`; a grep of `Show spells`, `Actions layout`,
  `aria-pressed` and the layouts' and choices' names finds no others (What pins it now).

## What happens now

### Show, on the Spells tab

- **`ShownPicker`** (`shown-picker.tsx:28-75`): the word "Show", `aria-hidden` (`:42-47`), then a
  `div role='group' aria-label='Show spells'` (`:48-52`) of two buttons. All (`:53-63`) has
  `ref={allRef}`, `aria-pressed={shown === 'all'}` and `aria-label={all.said}`, "All, 12 spells",
  where it shows "All (12)" (`allLabelOf`, `utils.ts:78-83`). Prepared (`:64-71`) has `aria-pressed`
  and is named by its text. Both are drawn by `choiceClass` (`:13-19`): a finger tall in the `h-11`
  group, tabular figures, `bg-primary/10 text-primary-text` while chosen. No `tabIndex` and no key
  handling: both are Tab stops, Space or Enter presses one, and the arrows scroll the page.
- **`SpellsTab`** (`spells-tab.tsx`): `SHOWN` (`:43`), All and Prepared, is the list
  `useStoredChoice` keeps the choice from, for the character on this device (`:95-99`). The picker
  is drawn while a spell isn't prepared (`offered`, `:105`, `:140-147`). Show all (`:118-121`,
  `:205-213`), offered where Prepared hides everything or all a search finds (`emptyOf`), chooses
  All and focuses it by `allRef`, as Show all itself goes once the list is drawn.
- **A screen reader** hears "Show spells, group", then "All, 12 spells, toggle button, pressed" and
  "Prepared, toggle button, not pressed".

### The Actions layout, in the cog

- **`LayoutPicker`** (`layout-picker.tsx:8-42`): a `div role='group' aria-label='Actions layout'`
  (`:18-22`) of a button for each layout offered (`:23-39`), `aria-pressed={layout === id}`
  (`:27`), its icon and label, `bg-primary/10 text-primary-text` while chosen. `useActionsLayout`
  (`use-actions-layout.ts:17-24`) offers List always, Table from 576 pixels and Columns from 720,
  drawn List, Columns, Table (`constants.ts:8-12`), and shows the layout kept where it's offered,
  else List, so the one shown is always among those drawn. The cog draws it under its caption,
  "Actions layout" (`sheet-settings.tsx:162-170`), after the theme and Favorites on the Character
  tab, before Configure Magical Cookbook and Help.
- **Every layout is a Tab stop**, with no arrows. A screen reader hears "Actions layout, group",
  "List, toggle button, pressed".

### The radio groups beside them

- **The theme** (`theme-toggle.tsx:24-64`) and **Roll results** (`sheet-settings.tsx:315-362`, its
  group `:327-335`), since item 141: `role='radiogroup'` with its name, each choice a
  `button role='radio'` with `aria-checked`, `tabIndex` 0 on the stop and -1 on the rest, and a
  `data-` attribute naming it; the group's `onKeyDown` calls `arrows` (`src/utils/arrows.ts:44-61`).
  Right and Down choose the next, Left and Up the one before, wrapping, each checked and focused and
  the key prevented; any other key, and since item 152 an arrow with Alt, Ctrl or Meta held
  (`modifierHeld`, `src/utils/held-keys.ts:11-15`), is left alone. No Home or End (batch 15's
  `picker.md`, Calls: "No Home or End."). The theme's stop is `stopOf` (`arrows.ts:39-41`), as its
  choice is unknown till hydrated; Roll results' is the way chosen.
- **`arrows`** takes `ids: string[]`, `from: string | undefined` and
  `choose: (id: string) => void`, and **`stopOf`** `ids: string[]` and `chosen?: string`. Their
  seven readers each pass strings. There is no `arrows.test.ts`: each group's own tests pin its
  arrows.

### What pins it now

- **Jest:** `spells-tab.test.tsx` reads Show as a `group` of buttons and `aria-pressed`:
  `:1311-1333`, the helper `pressed` (`:1572-1576`), and nine cases at `:1597-1816`. The layouts are
  read so by `actions-layout.test.tsx:62-86`; `sheet-settings.test.tsx:130-173` (`:138`,
  `:147-161`), `:733` and `:770`; and `character-pane.integration.test.tsx:3919-3948`, `:3951-3962`
  and `:3964-3975`. As built: `storage.golden.test.tsx`'s C7 case on the Actions tab clicks Table
  and List as buttons too (`:223`, `:225`).
- **The e2e:**
  - `uses`: Show's locators (`:1695-1697`); "All pressed the first time" (`:1773-1774`); S1
    (`:1775-1796`), whose check says "Tab from the search goes to All, then Prepared (v0.56)"; P2's
    `pressedAgain` (`:1936-1938`); P4's All left chosen (`:1976`); the module 0.42.0 branch's two
    clicks (`:1740`, `:1743`), through the locators; and Table chosen at 1280 (`:2342`). Its header
    says "then Prepared on its right and next from the keyboard, All pressed" (`:32-33`).
  - `alone:1215`, `favorites:608` and `:666`, `favoriting:755` and `:776`: a layout clicked, or
    seen, as a `button` in the `group`.
  - `phone:474-494`: no layouts at 390; wider, List pressed and Table not, Table clicked, and Table
    pressed after a reload.
  - `organize`: `openSettings` (`:430`), `chooseLayout`'s throw unless pressed (`:441`), no `group`
    named Actions layout on a phone, nor any named `/Layout/i` on the page (`:486`, `:538`), the
    three and the two offered with their `aria-pressed` (`:548`, `:607`), and Table kept (`:588`).
  - No other suite reads either control. `feedback`'s Tab walk through the Spells tab
    (`feedback-e2e.mjs:1473-1488`) never meets Show: its spells are all prepared (`:277`).

## The plan

### At the table

Show and the Actions layout look as they do: the same words, sizes, icons and colors, in the same
places. Touch and the mouse are as they were. What changes is the keyboard and what a screen
reader hears.

- **Show** is one Tab stop, on the choice made: Tab from the search goes to All, or to Prepared
  where Prepared is kept, then on to the spells. Right or Down chooses the next, Left or Up the one
  before, wrapping, so with two choices each arrow chooses the other, focus going with it. Arrowing
  onto Prepared hides the spells not prepared at once, and says how many, as a click does; back on
  All, they show again. The choice is kept for the character on this device, as a click keeps it.
- **The Actions layout** is one Tab stop, on the layout chosen: from the theme (or Favorites on the
  Character tab) to it, then on to Configure Magical Cookbook or Help. The arrows step through those
  offered, List, Columns, Table, wrapping, each laying the Actions tab out at once behind the cog,
  which stays open, as a click does.
- **Both:** Space, Enter and a click choose, as before. An arrow with Alt, Ctrl or Cmd held is the
  browser's (item 152). No Home or End. A screen reader hears "Show spells, radio group", "All, 12
  spells, radio button, checked, 1 of 2", and "Actions layout, radio group", "List, radio button,
  checked, 1 of 3".
- **Show all** chooses All and focuses it, as now; All is then Show's one stop.

Roles and names, before and after:

| Control              | Before                                 | After                                 |
| -------------------- | -------------------------------------- | ------------------------------------- |
| Show's group         | `group`, "Show spells"                 | `radiogroup`, "Show spells"           |
| All                  | `button`, "All, 12 spells", pressed    | `radio`, "All, 12 spells", checked    |
| Prepared             | `button`, "Prepared", not pressed      | `radio`, "Prepared", not checked      |
| The layout group     | `group`, "Actions layout"              | `radiogroup`, "Actions layout"        |
| List, Columns, Table | `button`, by its label, pressed or not | `radio`, by its label, checked or not |

### `src/utils/arrows.ts`: generic in the ids, its logic as it is

`nextOffered`, `stopOf` and `arrows` take the ids' own type, and a read-only list:

```ts
function nextOffered<T extends string>(
  ids: readonly T[],
  from: T | undefined,
  key: string,
): T | undefined

export function stopOf<T extends string>(
  ids: readonly T[],
  chosen?: T,
): T | undefined

export function arrows<T extends string>(
  event: KeyboardEvent<HTMLElement>,
  ids: readonly T[],
  from: T | undefined,
  choose: (id: T) => void,
  attribute: string,
)
```

No line of their bodies changes. The seven readers stand as they are: `tsc` passed with them,
tried. The header (`:4-12`) gains "and from item 153 the Spells tab's Show and the cog's Actions
layout".

### `src/features/sheet/components/actions-layout/layout-picker.tsx`

- Imports `arrows` and `stopOf` from `@/utils/arrows`. Before the markup,
  `const ids = layouts.map(({ id }) => id)` and `const stop = stopOf(ids, layout)`.
- The group (`:18-22`): `role='radiogroup'`, `aria-label='Actions layout'` as now, and
  `onKeyDown={event => arrows(event, ids, stop, onChange, 'data-layout')}`; its classes as they are.
- Each button (`:24-38`): `role='radio'`, `aria-checked={layout === id}` for `aria-pressed`,
  `tabIndex={id === stop ? 0 : -1}` and `data-layout={id}`; `type`, `onClick`, classes, icon and
  label as they are.
- The comment (`:7`): "The layouts offered, to choose one from: a radio group, from item 153 with
  one Tab stop, the layout chosen, the arrow keys choosing the next offered or the one before,
  wrapping, and moving focus to it, as Roll results and the theme above it do."

### `src/features/sheet/components/spells-tab/constants.ts` (new) and `spells-tab.tsx`

- `SHOWN` moves out of `spells-tab.tsx:43`, its name and value as they are, to a new
  `constants.ts` beside it, with its comment: "What the Spells tab may show, in the order Show draws
  them, as the arrow keys step through them." It imports `SpellsShown` from `./types` alone.
- `spells-tab.tsx` imports it; `SHOWN_KEY` (`:42`) stays. Its comment at `:150-151`, "as Prepared is
  pressed", reads "as Prepared is chosen". Show all (`:118-121`) is unchanged.

### `src/features/sheet/components/spells-tab/shown-picker.tsx`

- Imports `SHOWN` from `./constants` and `arrows` from `@/utils/arrows`.
- The group (`:48-52`): `role='radiogroup'`, `aria-label='Show spells'` as now, and
  `onKeyDown={event => arrows(event, SHOWN, shown, onChange, 'data-shown')}`; classes as they are.
- All (`:53-63`): `role='radio'`, `aria-checked={shown === 'all'}`,
  `tabIndex={shown === 'all' ? 0 : -1}` and `data-shown='all'`; its `ref`, `aria-label` and
  comment, text and classes as they are.
- Prepared (`:64-71`): the same with `'prepared'`.
- The comments: `choiceClass`' "as pressed or not" (`:9`) reads "as chosen or not"; the header
  (`:21-27`) reads "each a button pressed while it's the one chosen" as "a radio group, from item
  153 with one Tab stop, the one chosen, the arrow keys choosing the other and moving focus to it,
  as the sheet's settings' Roll results do".

### Not changed

`sheet-settings.tsx` (it draws `LayoutPicker` as it is), `use-actions-layout.ts`, `constants.ts` and
`types.ts` of the layouts, `utils.ts` and `types.ts` of the Spells tab (no new type), the theme and
Roll results, `held-keys.ts`, Help (`src/features/help/constants.ts:225-228`, "Actions layout. List,
Table or Columns, where the screen is wide enough.", in the order of the width each needs), and the
module.

### Commits, in order

1. `feat(sheet): Show and the Actions layout as radio groups (item 153)`: `arrows.ts`,
   `layout-picker.tsx`, `spells-tab/constants.ts`, `spells-tab.tsx`, `shown-picker.tsx`, and the
   four Jest files (Tests), with, as built, `storage.golden.test.tsx`. Passes Jest, `tsc` and ESLint
   alone, and Prettier on every changed file in `src`.
2. `test(e2e): Show and the Actions layout read as radio groups (item 153)`: the six suites, and
   `e2e/regress.sh`'s comment on `uses` (The e2e). The suites keep their own style
   (`.prettierignore`).

Each message ends, after a blank line, with the batch's two attribution lines.

## Protocol and older versions

Nothing is sent or taken differently: the choice of what Show lists and of the layout stays in
this browser, as before, and no feature gates it. Every module, old or new, gets what it got.
`uses SKEW=042`, with module 0.42.0, clicks Prepared and All through the locators that change
(`:1740`, `:1743`), and chooses Table at 1280 (`:2342`); its want stays.

## Calls made in planning

- **Both are radio groups as the theme's and Roll results' are**, by item 123's rule and item 141's
  way of keeping it: the role, `aria-checked`, the one stop by `tabIndex`, a `data-` attribute and
  `arrows` in the group's `onKeyDown`.
- **The arrows choose as they move.** Arrowing Show onto Prepared hides the spells not prepared at
  once; arrowing the layouts lays the Actions tab out anew at each step. The owner's rule says so,
  and item 141 kept it where it had a cost: arrowing Roll results onto Banner clears the toasts
  showing.
- **No Home or End**, as the theme and Roll results have none, and item 123's plan chose none.
- **Alt, Ctrl or Cmd** are left to the browser by `arrows`' own first line (item 152): no new code,
  and a case in each new group's tests, as item 152 added to every group.
- **`arrows` and `stopOf` generic in their ids**, by type alone, so `onChange` is passed as it is:
  no lookup back from a string, as Roll results' `choose` needs for its booleans, and no cast. The
  seven readers compile unchanged (tried), and `readonly` takes `SHOWN` as it is declared.
- **The layout's stop by `stopOf`, Show's by `shown`.** `LayoutPicker` takes its layout and the
  layouts offered as two props; one not among them, which `useActionsLayout` never gives, would
  otherwise leave the group with no stop, and `stopOf` gives it to the first offered. Show draws
  both of its choices always, one always chosen, as Roll results does.
- **`SHOWN` to `spells-tab/constants.ts`**: one list, for the choice kept and for the arrows' order.
  `spells-tab.tsx` can't give it to `shown-picker.tsx`: a `.tsx` exports one component, and the
  import would be a loop.
- **Show's two radios stay written out**, as its buttons are: All alone has the `ref` and a spoken
  name, which a list would put into conditions.
- **The e2e presses Show's keys once, in `uses`' S1**, which already walks Show from the search and
  must change, as Tab no longer goes on to Prepared: Tab to All, Right, Left, Tab on past Show, in
  its one check, so no want moves. The layout's keys are Jest's alone, as Roll results' beside it
  are (item 141); its e2e reads change their roles and nothing else.
- **`organize:486` and `:538` read `radiogroup`**, the page-wide `/Layout/i` too, or they would pass
  whatever the cog drew.
- **`e2e/regress.sh` gains one comment line on `uses`**, as item 123 gave it one: "v0.60: Show's All
  and Prepared a radio group, one Tab stop, the arrows choosing (item 153)." No want changes.
- **No new integration test.** `character-pane`'s click on Table already carries a choice from the
  cog to the Actions tab and the browser's storage, and an arrow calls the same `onChange`; the
  cog's own new case pins that an arrow there chooses.
- **After it lands, the six suites' fifteen runs, not the whole e2e:** no other suite reads either
  control, and no other Tab walk meets them (What pins it now, Risks). The batch's whole regress
  passed before this item; this lane changes nothing the other 135 runs read.
- **A fifth check for v0.60, at the table**, as v0.59's check 12 is for item 141: the layout's keys
  rest on Jest's page alone, and Show's on Chromium alone.

## Questions for the owner

None. The owner's word of 2026-12-10 is the say the item waited on; item 123's rule and the theme's
and Roll results' way of keeping it answer every choice in it (Calls made in planning).

## Tests

### Jest, colocated

The seventeen that fail on the draft, each on a lookup alone, change their roles and attributes and
nothing they assert of what is chosen, shown or kept: sixteen in the four files planned, and one in
`storage.golden.test.tsx`, found by the build. Eighteen tests are added, in no new suite.

- **`actions-layout.test.tsx`** (`LayoutPicker` and its hook):
  - "picks a layout from those offered, pressed while chosen" (`:62-86`) becomes "…checked while
    chosen": the `radiogroup` "Actions layout", its radios' text, `aria-checked` and `tabIndex`,
    `[['List', 'true', 0], ['Table', 'false', -1]]`, and the radio Table clicked,
    `onChange('table')`.
  - New, "is one Tab stop, on the layout chosen, and Tab leaves the group": the three offered,
    Columns chosen, between a button before and one after, as the theme's test has them: only
    Columns a stop; Tab from Before to Columns, then to After; Shift+Tab back to Columns.
  - New, "gives the stop to the first offered where the layout given isn't among them": List and
    Table offered, `layout='columns'`: List the stop, none checked.
  - New, six rows, "chooses with %s, and moves focus to it", each label saying where its key goes
    (review 1), with a wrapper that keeps the layout as the sheet does: Right, List to Columns;
    Down, List to Columns; Left, wrapping, List to Table; Up, Columns to List; Right, wrapping,
    Table to List; and Right with Columns not offered, List to Table. Each: `onChange` once, with
    it; it focused, checked and the stop; the one before not checked and -1.
  - New, "keeps an arrow from scrolling, and leaves other keys be": `fireEvent.keyDown`'s answer
    false for `ArrowDown`, true for `a` and `Tab`, `onChange` once.
  - New, "leaves an arrow with Alt, Ctrl or Cmd held to the browser (item 152)", as the theme's
    (`theme-toggle.test.tsx:147-162`): each held with Left and Right, the answer true, nothing
    chosen, the choice and focus as they were.
- **`sheet-settings.test.tsx`:**
  - "chooses how the Actions tab is laid out" (`:130-173`): `queryByRole('radiogroup')` null with no
    layouts (`:138`); the `radiogroup` (`:147`); its radios' text and `aria-checked` (`:151-160`);
    the radio Table clicked (`:161`). The order of the switch, the theme and the layout as it is.
  - `:733` and `:770`: the `radiogroup`.
  - New, "the Actions layout is one Tab stop, on the layout kept, after the theme; an arrow chooses,
    the settings staying open": List and Table offered, Table kept, nothing before the theme; List
    not checked and -1, Table checked and 0. The cog opens on the theme's System; Tab goes to Table,
    and Tab again out of the group; Shift+Tab back to Table; Left calls `choose('list')` once and
    focuses List; the settings stay. Table, not List, since review 1: on the first layout offered,
    the case couldn't tell the layout given from `offered[0]`.
- **`character-pane.integration.test.tsx`:** `:3919-3948` reads the `radiogroup` and its radios'
  text, the phone's `[]` by `queryByRole('radiogroup')`; `:3951-3962` the `radiogroup`, null;
  `:3964-3975` clicks the radio Table. No new case.
- **`storage.golden.test.tsx`** (found by the build): C7's case on the Actions tab clicks the radios
  Table and List (`:223`, `:225`). No new case.
- **`spells-tab.test.tsx`:**
  - The helper `pressed` (`:1572-1576`) becomes `chosen`, "Which of All and Prepared is chosen": the
    `radiogroup` "Show spells", its radios checked, by text. Every reader of it changes its name.
  - `:1316`, `:1608` and `:1704`: `queryByRole('radiogroup')` null. `:1325-1329`: the radio Prepared
    `aria-checked` true. `:1614-1619`: the `radiogroup`, its two radios, their names as they are,
    and their `tabIndex`, 0 and -1. `:1647`, `:1663`, `:1684`, `:1723`, `:1739` and `:1748`: the
    radios by name. `:1795-1797` and `:1815`: the radio All focused after Show all, and, new in
    both, All's `tabIndex` 0 and Prepared's -1, the stop moved with the choice.
  - New, "is one Tab stop, on the choice made, Tab going from the search to it and on past Show":
    Tab from the search to All, then out of the group, not onto the page; under Prepared kept, Tab
    from the search to Prepared.
  - New, four rows, "chooses with %s, and moves focus to it, the list following", each label saying
    where its key goes (review 1): Right, All to Prepared; Left, wrapping, All to Prepared; Down,
    wrapping, Prepared to All; Up, Prepared to All. Each: that one checked, focused and the stop;
    Alarm, not prepared, hidden under Prepared and listed under All; the choice kept for the
    character on this device (the stored key).
  - New, "keeps an arrow from scrolling the tab, and leaves other keys be", as the layout's.
  - New, "leaves an arrow with Alt, Ctrl or Cmd held to the browser (item 152)", as the layout's.
- **The proofs,** each made in the lane's worktree and put back, the named cases failing and the
  rest passing, then all passing restored:
  1. `ShownPicker` without its `onKeyDown`: Show's four rows.
  2. Both of Show's radios `tabIndex={0}`: Show's Tab case (Tab from All lands on Prepared).
  3. Show's `arrows` given `'all'` as `from` whatever is chosen: the rows from Prepared.
  4. Prepared without `data-shown`: the rows that move to it, on focus.
  5. `LayoutPicker`'s ids from `LAYOUTS`, not the layouts offered: the row with Columns not offered.
  6. `LayoutPicker`'s stop as `layout`, without `stopOf`: the stop's fallback case.
  7. `LayoutPicker` without its `onKeyDown`: its six rows and the cog's new case.
  8. `arrows` without its `modifierHeld` line: both new item 152 cases, with the seven there now.
  9. `arrows` without `event.preventDefault()`: both new "keeps an arrow from scrolling" cases, with
     the theme's and Roll results' (`sheet-settings.test.tsx:426`, S6).
  10. Show all without `allButton.current?.focus()`: both Show all cases, as now.
  11. Since review 1, the cog given `layouts.offered[0].id` for `layouts.layout`: the cog's new
      case, on Table kept, which no Jest case caught before (e2e `phone` and `organize` did).
- **What the reviewer checks besides:** no `aria-pressed` left in `src` outside tests but where it
  is now for other buttons (grep); `git grep -n "SHOWN"` shows one declaration; and
  `src/__tests__/import-cycles.test.ts` passes, `constants.ts` importing a type alone.

### The module harness

None: nothing in the module changes. test/README.md keeps "58 harnesses, 144 runs".

### The e2e

Six suites change. No suite, run, skew run or want is added, dropped or moved: 63 suites and 150
runs, as e2e/README.md says.

- **`uses`:**
  - `:1695-1697`: `showGroup` the `radiogroup` "Show spells", `showPrepared` and `showAll` its
    `radio`s, by the names they have now.
  - `:1773-1774`: All's and Prepared's `aria-checked`; its words say "All chosen the first time".
  - **S1** (`:1775-1796`): its radios read for their text, name and place, as its buttons were;
    then, from the search, Tab reaches All; Right chooses Prepared, focus on it and Witch Bolt gone;
    Left chooses All, focus on it and Witch Bolt back, each awaited with `until`; and Tab goes on
    past Show, focus neither inside it nor on the page. Its one check says so in its words: "…then
    Prepared on its right on the same line; Show is one Tab stop, All, chosen: Tab from the search
    goes to All, Right chooses Prepared and Left All again, focus with each, and Tab goes on past
    Show (item 153)". Its comment and the header (`:32-33`) say the same.
  - `:1936-1938` (P2): `chosenAgain`, Prepared's `aria-checked`. `:1976` (P4): All's.
  - `:2342`: the radio Table in the `radiogroup`.
- **`alone:1215`, `favorites:608` and `:666`, `favoriting:755` and `:776`:** the `radiogroup` and
  the `radio` by name, the check's words as they are.
- **`phone:474-494`:** the `radiogroup`; the radios' text and `aria-checked`,
  `[['List', 'true'], ['Table', 'false']]`; the radio Table clicked, and checked after a reload.
- **`organize`:** `openSettings`' picker the `radiogroup` (`:430`); `chooseLayout` throws unless the
  radio is checked (`:441`); `:486` and `:538` count the `radiogroup`s, the page-wide one by
  `/Layout/i` too; `:548` and `:607` read the radios' text and `aria-checked`; `:588` Table's.
- **`e2e/regress.sh`:** the comment above `uses`' runs gains its line (Calls made in planning).

The runs the lane makes, and the batch's lander again once it lands, each at its want, `RETRY` off
(its default), with the batch's environment sourced and under the batch's lock for heavy runs:
`ONLY=uses,alone,favorites,favoriting,phone,organize BUILD=1 flock -o "$HEAVY_LOCK" npm run e2e`.

| Suite        | Lines changed                                                        | Runs in `e2e/regress.sh`                                                                                     | Wants               |
| ------------ | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ | ------------------- |
| `uses`       | `:32-33`, `:1695-1697`, `:1773-1796`, `:1936-1938`, `:1976`, `:2342` | `:71` plain, `:72` `MIDI=1`, `:76` `SKEW=042`                                                                | 196, 194, 141       |
| `alone`      | `:1215`                                                              | `:208` plain, `:209` `MIDI=1`, `:210` `DND5E6=1`; `:211` `SKEW=035` and `:215` `SKEW=040` end before part 15 | 126, 133, 126; 7, 7 |
| `favorites`  | `:608`, `:666`                                                       | `:40` `X=1`                                                                                                  | 59                  |
| `favoriting` | `:755`, `:776`                                                       | `:245` plain, `:246` `DND5E6=1`; `:247` `SKEW=036` and `:248` `SKEW=046` end before part 4                   | 130, 96; 9, 6       |
| `phone`      | `:474-494`                                                           | `:89`                                                                                                        | 97                  |
| `organize`   | `:430`, `:441`, `:486`, `:538`, `:548`, `:588`, `:607`               | `:24` `X=1`                                                                                                  | 43                  |

Fifteen runs. **The proof of S1**, the one check whose meaning changes: in the lane's worktree,
`ShownPicker` given back the old keys, both radios `tabIndex={0}` and no `onKeyDown`, built, and
`ONLY=uses NO_MIDI=1`: the plain run's S1 FAILs (Tab from All lands on Prepared, and Right chooses
nothing), `SKEW=042` passing; put back and built again, S1 passes. The other suites' lines change
their roles alone: they can't pass on the old app, whose controls have none of these roles, and
pass on the new.

A FAIL on one of e2e/README.md's known races is rerun alone with `ONLY=name`, never loosened: none
is in these six suites.

## Documents

Written in a documents pass after the lane lands, Prettier on every one.

- **CHANGELOG.md, `## v0.60.0-rc`:**
  - **Fixes**, after item 152's entry: "**Show and the Actions layout answer the arrow keys.** On
    the Spells tab, Show's All and Prepared, and in the cog, the Actions layout's List, Columns and
    Table, are each one stop for Tab, on the choice made, and the arrow keys move the choice along,
    and wrap, focus going with it, as the theme and Roll results do. So arrowing Show onto Prepared
    hides the spells not prepared at once, as a click does, and the Actions tab is laid out anew as
    you arrow through the layouts. A screen reader hears each as a radio group, where it heard
    pressed buttons, and now it answers as one; an arrow with Alt, Ctrl or Cmd held is the
    browser's, as on the others. Before, every choice was a Tab stop and the arrows did nothing.
    (app, item 153)"
  - **End-to-end checks:** "`uses` reads Show as a radio group: Tab from the search reaches All,
    Right chooses Prepared and Left All again, focus with each, and Tab goes on past Show, where it
    went to All, then Prepared; `alone`, `favorites`, `favoriting`, `organize`, `phone` and `uses`
    read the Actions layout as a radio group (item 153)." Its last sentence names `uses`' Show
    checks among the checks whose words change, and its items gain 153.
  - **Jest tests:** "`actions-layout.test.tsx` and `spells-tab.test.tsx` pin the Actions layout and
    Show as one Tab stop each, the arrows choosing and wrapping, the layout only among those offered
    and its stop on the first where the one given isn't, Show's list following, an arrow kept from
    scrolling and one with Alt, Ctrl or Cmd held left to the browser; `sheet-settings.test.tsx` the
    layout kept one stop after the theme in the cog, the one checked even where it isn't the first
    offered, an arrow choosing there; and they and `character-pane.integration.test.tsx` read both
    as radio groups, and `storage.golden.test.tsx` the layouts (item 153)."
  - **Refactors:** "`arrows` and `stopOf` take their choices' own type, so Show and the layout pass
    their `onChange` as it is, and the Spells tab's choices, `SHOWN`, move to its `constants.ts`
    (item 153)."
  - **Docs for v0.60:** Help is as it was: none of its words speaks of the keys of Show or the
    Actions layout either.
  - **ROADMAP kept current:** five checks at the table, the fifth Show's and the Actions layout's
    keys; batch 16's twenty-one items, item 153 added on 2026-12-10; items 152 and 153 done under
    one line.
- **ROADMAP.md:**
  - Item 152's done line (`:1083-1084`) and item 153's text (`:1086-1094`) give way to "Items 152
    and 153, a radio group's arrow keys with a modifier held, and Show and the Actions layout as
    radio groups, are done, in [CHANGELOG.md](CHANGELOG.md)'s v0.60.0-rc.", under "Found while
    building Batch 15".
  - "Before v1.0"'s opening (`:611-617`): "…on the owner's word, and on 2026-12-10 one more, item
    153, on the owner's word." Batch 16's line (`:664-674`) gains "and item 153, added on
    2026-12-10, on the owner's word: Show and the Actions layout as radio groups", before its
    "done".
  - v0.60's opening (`:582-586`) counts Show's and the Actions layout's keys among what changes at
    the table, and its checks gain the fifth (To check at the table).
- **docs/plans/batch-16/README.md:** the title's items gain 153; "The items, as you set them" gains
  "On 2026-12-10, about 10:10 AM, 'Let's add 153 to batch 16'"; "Not taken" loses 153; "What ships"
  says four things change at the table; the areas' table gains
  `| radios | 153 | app | S | none |` and "The plans" this file; "Order of work" a fifth step,
  `radios`, alone, after the batch's documents and checks, with its own documents pass and its
  fifteen runs; "Files two areas change" `src/utils/arrows.ts` (`app-tidy`'s item 152, then
  `radios`) and `e2e/uses-e2e.mjs` and `e2e/alone-e2e.mjs` (lines apart from `e2e`'s, `harness`'
  and `app-tidy`'s); the e2e's counts and wants as they are, `e2e/regress.sh` with one comment line
  more; Jest eighteen tests more; and the draft of the fifth check.
- **e2e/README.md:** nothing. No known race, count or want changes, and it names none of these
  checks.
- **README.md**, the module's **PROTOCOL.md**, **README.md**, **CLAUDE.md** and **test/README.md**:
  nothing.

## To check at the table

A draft for v0.60's fifth, as v0.59's check 12 is for item 141:

5. **Show's and the Actions layout's arrow keys** (what rests on Jest's page for the layout, and on
   Chromium alone for Show; item 153): on a character's Spells tab with a spell not prepared, Tab
   from the search reaches Show once, on the choice made; Right chooses the other, the spells not
   prepared going at once, and Left brings them back; Tab goes on to the spells. On a sheet wide
   enough for a table, in the cog, Tab reaches the Actions layout once, on the layout chosen; the
   arrows step through those offered, wrapping, the Actions tab laid out anew behind the cog at each
   step, the page not scrolling.

Outside the table (optional): with VoiceOver or TalkBack, Show reads "All, 12 spells, radio button,
checked, 1 of 2".

## Risks

- **A Tab walk that counted these stops.** None found: `feedback`'s walk through the Spells tab
  never meets Show, its spells all prepared, and stops on a named dot, not a count; `favoriting`'s
  (`:588-594`) and `toasts`' (`:907-920`) are in the Actions tab, not the cog. A walk missed would
  fail at the next whole regress, as a known stop moved, not quietly.
- **`arrows` read differently by the compiler** at one of its seven readers: tried, `tsc` passed.
- **Show all's focus.** It focuses All while All is still -1, before the choice draws it as the
  stop; a script may focus a -1 element, and the Jest cases read the stop moved after it.
- **S1's arrows leave Show on Prepared for a moment.** Each step is awaited, and Left brings All
  back before S2 reads All's count; were Left to fail, S1 fails by name and S2 may fail after it.
- **The draft's lookups.** Playwright's and Testing Library's `getByRole` take a role as it is
  written, so `group` never finds a `radiogroup`: a reader left on `group` fails, or, with
  `count() === 0` or `queryByRole`, passes whatever is drawn. The plan changes every one found
  (`organize:486`, `:538`; `sheet-settings.test.tsx:138`; `character-pane`'s phone row and `:3960`).
- **SonarQube** prefers a native radio to `role='radio'` on a button; the repo runs no scan (its
  ESLint's `sonarjs` holds the complexity rule alone), and the theme's and Roll results' buttons
  stand so already. Kept alike.
- **What rests on Jest's page:** the layout's keys in a real browser (check 5).

## Overlaps with the other areas

Every other area of batch 16 has landed, and its documents are written: this lane is alone, on
their head.

- **`src/utils/arrows.ts`:** `app-tidy` (item 152) added its `modifierHeld` line; this lane changes
  three signatures around it.
- **`e2e/uses-e2e.mjs`:** `e2e` changed `:619-639` and `app-tidy` moved `same` to `:69-70`; this
  lane's lines are apart. **`e2e/alone-e2e.mjs`:** `e2e`'s `openPicker` (`:385-400`) and
  `app-tidy`'s `capital` (`:108`) are apart from `:1215`. **`favorites`, `favoriting`:**
  `app-tidy`'s waits (item 156) are apart.
- **CHANGELOG.md, ROADMAP.md and the batch's README.md:** written already; the documents pass adds
  this item's lines to them.

## Size

**S.** Four small source files and one new of three lines, a type-only change to a shared helper,
four Jest files with eighteen new tests and a fifth's two lookups, found by the build, and six e2e
suites' lookups with one check's walk. The time is in the proofs: ten Jest mutations, one scratch
build for S1, and the fifteen runs.
