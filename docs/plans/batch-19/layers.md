# Batch 19, `layers`: the seven menus, popovers and tips over the toasts (item 148)

Planned on 2026-12-14 (Eastern), from the app at d430645, read only, as README.md says: nothing was
built or run. Cited lines are the app's at d430645. The app's alone: nothing in the module, its
stand-ins, its harness or `PROTOCOL.md` changes.

## The item

- **Item 148, menus and popovers under the toasts** (ROADMAP.md:1082-1096): seven are drawn at
  `z-50`, under the toasts' and the turn's card's 100001 and the dice's 100000, so one opened where
  a toast lies is partly under it until the toast goes, or, for one that waits, until its × is
  pressed. Item 109 steps the roll toasts below one opened from the keyboard. On 2026-12-03 you
  chose to leave raising them to a later item, this one.
- **Your answers** (README.md): Q2 "Menu on top", the seven at `z-[100002]`, as the cog's settings
  and the Rolls list, the keyboard rule's menu case gone; Q5 "Keep counting", the timers unchanged.

## What happens now

- **The seven**, each portalled by floating-ui's `FloatingPortal`, which puts an unstyled `div` on
  the body (or in a window's own root), so no stacking context holds them down, each `z-50`:
  - `src/features/rolling/components/roll-menu/choice-menu.tsx:90` (portal `:84`, `role='menu'` by
    `useRole` at `:63`): a row's, a roll's, concentration's and a description link's menu;
  - `src/features/sheet/components/uses-button/uses-menu.tsx:92` (portal `:80`);
  - `src/features/sheet/components/hit-points-editor/hit-points-menu.tsx:75` (portal `:63`);
  - `src/features/sheet/components/hit-dice/hit-dice-menu.tsx:100` (portal `:86`);
  - `src/features/sheet/components/wild-shape/return-popover.tsx:55` (portal `:44`);
  - `src/features/sheet/components/inventory-tab/holdings.tsx:142` (portal `:136`);
  - `src/features/sheet/components/description-link/condition-tip.tsx:63` (portal `:59`).
- **Over the toasts already, at `z-[100002]`:** the cog's settings
  (`src/features/sheet/components/sheet-settings/sheet-settings.tsx:129`, with its comment at
  `:124`, "Over the rolls' toasts, 100001, …") and the Rolls popover
  (`src/features/rolling/components/rolls-button/rolls-button.tsx:124`).
- **Left at `z-50`, as they open inside a window in the top layer:** the notes' Move
  (`src/features/notes/components/move-menu/move-menu.tsx:123`, `role='menu'` at `:120`, in the
  journal's dialog) and the use window's over-limit warning
  (`src/features/sheet/components/use-picker/over-limit.tsx:62`). A menu opened from a toast's own
  Roll damage is drawn inside the toast.
- **The keyboard rule's menu case:** `keyboardFocusUnder`
  (`src/features/rolling/utils/roll-toasts.ts:106-118`, `src/utils/toast-place.ts` once moved) ends
  `return active.closest('[role="menu"]') ?? active` (`:117`), so that the results step below a
  row's whole menu rather than an item at a time; its JSDoc says so at `:98-101`. The menu is the
  only `role="menu"` drawn under the toasts.
- **What pins the layers now:** no Jest test pins `z-50` or `z-[100002]` on any of the seven
  (`roll-menu.test.tsx`, `uses-button.test.tsx`, `hit-points-menu.test.tsx`, `hit-dice.test.tsx`,
  `wild-shape.test.tsx`, `inventory-tab.test.tsx`, `description-link.test.tsx`); U27's menu case
  (`roll-toasts.test.ts:1208-1216`) and C25's (`roll-toasts.test.tsx:1333-1358`) pin the menu rule.

## The plan

### At the table

An open menu, popover or tip is drawn over the roll results, the turn's card and the dice, as the
cog's settings and the Rolls list are. While it is open it hides what of a toast lies under it, on a
phone nearly all of it, a waiting attack's Roll damage too; that result is still in the Rolls list,
and its time runs on (Q5, "Keep counting"). A menu opened just below the card can cover Undo (Q2's
risks). The results no longer step below a menu that has keyboard focus: it is over them.

### Commit 1: the seven raised

- Each of the seven lines above: `z-50` to `z-[100002]`, one word, the rest of each class string as
  it is, with a one-line comment above each in `sheet-settings.tsx:124`'s words: "Over the toasts,
  100001, and the dice, 100000, as the cog's settings are (item 148)." Changed on 2026-12-16 to
  match the build: in `holdings.tsx` and `condition-tip.tsx` the comment, in the same words, wraps
  onto two lines to keep within 100 columns.
- A literal in each, as the two at 100002 are, not a shared constant (Calls).
- Each one's existing test that opens it gains one line, `toHaveClass('z-[100002]')` on the open
  menu, popover or tip: `roll-menu.test.tsx`, `uses-button.test.tsx`, `hit-points-menu.test.tsx`,
  `hit-dice.test.tsx`, `wild-shape.test.tsx` (Return), `inventory-tab.test.tsx` (the holdings') and
  `description-link.test.tsx` (the condition's tip). The builder adds it to the case that already
  opens each, not a case of its own.

### Commit 2: the keyboard rule's menu case goes

- **`src/utils/toast-place.ts`:** `keyboardFocusUnder` returns `active` (`:117` as moved); the
  JSDoc's "or, where that's in a row's menu, which is drawn under the toasts, the menu, so that they
  step below the whole of it at once, not an item at a time" (`:98-101`) goes, and its "as the cog's
  settings are" (`:102-103`) becomes "as the cog's settings and the menus are". A raised menu with
  focus is "something drawn over them" (`overToasts`, `:76-83`), so the rule gives none for it.
  `toasts`' commit 4 changes the same JSDoc: the second to land writes it whole, as `toasts.md`'s
  commit 4 words it.
- **`src/utils/toast-place.test.ts`:** U27's menu case (`roll-toasts.test.ts:1208-1216`, moved) is
  deleted, not rewritten: the "nothing with" table's row for the cog's settings (`:1176-1184`, an
  element at 100002 holding the control) already pins what a raised menu takes, "something drawn
  over them", and CLAUDE.md §8 asks for one place per rule.
- **`roll-toasts.test.tsx`:** C25's "below the whole of a row's menu" (`:1333-1358`) is replaced,
  not only deleted. With the menu raised it would show of the rule only what U27's row shows, but it
  was the one case to set the toasts' region's z-index in the whole component, so the one to catch
  the hook (`src/features/rolling/hooks/use-clear-of-focus.ts:35`, `src/hooks/` once moved) handing
  `keyboardFocusUnder` the log, whose z-index is `auto`, in place of the region, 100001: focus in
  anything with a z-index of its own, as in the combat tracker's sticky header (`z-10`,
  `combat-tracker.tsx:112`), would then read as over them, and they would no longer step below it
  (item 109). U27 is handed the region itself, so can't see what the hook hands it. In its place, a
  control with keyboard focus inside something at z-index 10, under the region at 100001, which they
  step 8 pixels below. It pins the hook's wiring, not `keyboardFocusUnder`'s rule, which U27 holds,
  so §8's one place per rule stands. Changed on 2026-12-16 to match the build: this bullet, the
  Tests' line for C25, the Proofs' last sentence and Size's words are the lane's, written in its fix
  round where this said C25's case was deleted, after its reviewer found that no case then caught
  the hook handing `keyboardFocusUnder` the log.

### Commits, in order

1. `feat(menus): seven menus, popovers and tips over the toasts and the dice`.
2. `refactor(toasts): the keyboard rule's menu case goes, as no menu lies under the toasts`.

The first can land at any time; the second edits `toast-place.ts`, so lands once `toasts`' move (its
commit 1) is in.

## Protocol and older versions

None: the app's layers alone.

## Calls made in planning

- **The two left at `z-50`:** the notes' Move and the over-limit warning open inside their windows,
  in the top layer, over the toasts already; raising them changes nothing (questions.md's finding).
- **No timer pause:** Q5, "Keep counting": a toast under a menu goes when its time is up.
- **A literal in each, not a shared constant,** weighed against CLAUDE.md §1 and §3: the cost you
  chose from was "seven one-word changes" (questions.md); each layer is one string literal in its
  class, and a constant would split nine of them, the two already at 100002 among them, into `clsx`
  calls or template strings, in six files that don't import `clsx`; the toasts' 100001 and the
  dice's 100000 are literals too; and each of the seven has its comment and its test's pin.

## Questions for the owner

None.

## Tests

- Seven class pins, one line in each menu's existing test (commit 1).
- U27's menu case deleted (commit 2): U27's row for the cog's settings pins what a raised menu
  takes.
- C25's menu case replaced (commit 2): focus in something at z-index 10, under the region at 100001,
  which they step below, pins that the hook reads the region's z-index, not the log's.

**Proofs:** any one of the seven put back to `z-50` fails its pin; `keyboardFocusUnder`'s old last
line put back passes every test, as no menu lies under the toasts: dead code, so its going needs no
test of its own, and the reviewer confirms the grep finds no other `role="menu"` outside a dialog
(`choice-menu.tsx:63` and `move-menu.tsx:120` the only two). The hook handing `keyboardFocusUnder`
the log in place of the region fails C25's new case (`170px` wanted, `116px` drawn).

## To check at the table

README.md's check 6.

## Risks

- **A menu over a waiting result** hides its Roll damage until it closes, as Q2 said.
- **A menu over Undo**, where it opens just below the card.
- **`toasts`' focus commit** changes the same function's check at `:113`, the second, and its JSDoc;
  the second to land rebases, one line each, and writes the JSDoc whole, as `toasts.md`'s commit 4
  words it.

## Overlaps with the other areas

- **`toasts`:** `src/utils/toast-place.ts` and its test, `keyboardFocusUnder`'s JSDoc among them,
  and `roll-toasts.test.tsx`'s C25 (above).
- **`e2e`:** `toasts-e2e.mjs`'s T10 tail gains a row's menu and the hit points popover over a toast
  (`e2e.md`).

## Size

S: seven words and seven comments; one line changed and its JSDoc's words for it; seven test lines
added, one case deleted and one replaced.
