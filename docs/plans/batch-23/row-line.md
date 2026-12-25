# Batch 23: row-line, what a use came to under its row (item 190)

Part of [batch 23](README.md), which wins where the two differ. App only: the module, PROTOCOL.md
and what is sent to the game don't change. App files are cited at d3f0a2f.

190 is planned here in full. 191 and 192, which follow in this same lane, are planned in
[later-rolls.md](later-rolls.md). Where 192 changes something of the line's, it's said here too.

## What is wrong

190 (`ROADMAP.md:1506`), in the owner's words: "we had a player cast a spell with `use` but didn't
realize they needed to expand it to get to the dice roll. The confusion was that he needed to expand
the spell to see the dice roll." It was False Life, from its row on the sheet.

Nothing was lost. Where the game takes uses, the row's green number is the cast (`chipsOf`,
`src/features/sheet/components/action-entry/utils.ts:141-157`), and the app then rolls the healing
itself, or offers Roll healing where it can't. But it says so only in a toast that leaves after four
seconds (`TOAST_FOR`, `src/features/rolling/utils/roll-toasts.ts:15`), in Chat, and behind the
history button beside the cog. The row the player pressed says nothing, so they looked for the roll
inside it, and found a green link in the description (item 191).

The owner chose "Line under the row": after a use, one line under the closed row says what came of
it, with the Roll button if a roll is still owed.

## The design

After a use of a row's spell, item or feature, one line stands under the row's name, the row still
closed: straight under it, or beneath the later rolls that 192 keeps there.

| Where the use is               | The line                                                      |
| ------------------------------ | ------------------------------------------------------------- |
| On its way                     | "Sending to your Gamemaster's game…", then "Casting it in…"   |
| Made, nothing to roll          | "Cast at the table"                                           |
| Made, its roll owed            | "Cast at the table, its healing to follow" and Roll healing   |
| Its dice in the air            | "Cast at the table · Rolling…"                                |
| Rolled                         | "**8 Temporary Hit Points** · At the table"                   |
| Rolled, of more than one kind  | "**14 · 9 Fire + 5 Radiant** · At the table"                  |
| Refused, or never answered     | "Not cast at the table: " and why, in the warning's color     |
| Its roll refused               | "**8 Temporary Hit Points** · Not made at the table: …", Roll |
| Rolled, its total hidden there | "**8 Temporary Hit Points** · " and the tray's words for that |
| Ended by its switch or its End | "Ended at the table", an enchantment's                        |

- **One line a row,** and a use takes every other row's away, so it's under the row used last. It
  stays until that row or another is used, or until its × is pressed. Of the later rolls that 192
  keeps, those that are uses, and "Damage again", have a line too, which takes the place of their
  own row's alone: so more than one row may have one, each its newest. An attack, a check, a save, a
  formula, charges spent or restored, coins or items moved, favorites, a concentration ended, and an
  enchantment ended from its item's list give no line and take none away: they keep their toasts. An
  enchantment ended from its own row does give one, "Ended at the table", as that's a use of that
  row: with its switch, or with the End button that stands for its Use while there's nothing left to
  use it for, such as a coated Dagger of Venom's.

  Changed on 2026-12-24, by the review: this named the switch alone, and said its line was there for
  the row never to say an enchantment is applied once it isn't. It may say so. Ended from its item's
  list or in Foundry, the line goes on saying what the use did, such as "Cast at the table · Magic
  Weapon, +1 on Longsword", until it's closed or something else is used.

- **Its words are the tray's and the toasts'.** Where a use is, and where its roll is, are what the
  toast says of each on its last line (`tableLine`, in `src/features/rolling/utils/brief.ts`, with
  `usedWords` for a use); what its roll came to is the toast's total and dice (`shownTotal` and
  `breakdown`, there too). No number is said twice: the toast shows "8", "8 Temporary Hit Points"
  and "At the table: 8"; the line says 8 once, and "At the table" alone. Where the game's total
  differs from the one shown, it is still said.
- **Nothing is decided by a spell's name.** A row is the use's by the item and activity it was used
  as, which the app already keeps (`TableRollState.source`), so a homebrew or third-party spell gets
  the same line.
- **One place a row.** A row's order is its name and chips, the later rolls that 192 keeps, the
  line, then the opened rest, in a list and in the Table layout alike. The line is there whichever
  part of the row was used, closed or open, and names the part when it isn't the row's first: "Bonus
  Hex Damage: **4 Necrotic** · At the table". It is drawn once in a row, never among the opened
  rest. So a new result takes the old one's place (critic C12), and what stands beneath the line
  stays where it was: one line of words and two take the same height, words on their way are cut
  short at two, and on a wider screen the Roll button takes no more either.

  Changed on 2026-12-24, by the review: all but where the game turns something down. Why is said in
  full, in three or four lines on a phone, and a roll turned down brings its button back beneath its
  words, on a wide screen too. The rows beneath move down as that comes: see "Calls made". What a
  roll came to breaks with the rest of its words: as a box of its own, the longer results took three
  lines at 390 px, such as "8 Temporary Hit Points · Maximum · At the table". At 360 px the longest
  still do, such as "60 · 30 Thunder + 30 Necrotic · Maximum · At the table".

- **Seen where it was pressed.** Added on 2026-12-24, by the review: on a phone, the line of a row
  at the foot of the page came in behind the bottom bar (Character, Combat, Chat), and once its
  toast had gone the row said nothing again. So the page moves up by as much of the line as the foot
  hides, as the use is made and again with its news, as when a Roll button comes or the banner of
  rolls grows, and as the later rolls that 192 keeps come in above it; not at all where all of the
  line is in view, nor for a later roll's line, as the button pressed would move, until that has a
  roll to offer itself (later-rolls.md). Only the row that was pressed does so, as it was drawn
  then: never a favorite's other place, nor a row drawn anew as its tab is come back to. And only
  where a use's line was in view until then, so that nobody who has scrolled on is taken back.

  Changed on 2026-12-24, by the review: and the row is held where it was pressed. What comes in or
  goes above it moves it: on a phone a favorite's own line, in the same page as the tab, or the line
  of the use before. A browser that holds the page in place by itself sees to that only once it's
  scrolled, and Safari, as far as is known, never does. So the page is scrolled to put the row back
  as its line comes in, and then on for the line. Until this was so, a favorite used from its own
  tab near the foot had its line behind the bottom bar still. A row opened so far down that its name
  is out of view is left as the browser has it, its line being out of view too.

  Changed on 2026-12-24, as 192 was joined to it: on a phone or a tablet the row last pressed is
  held as the favorites above it change too, whatever was pressed and whenever that comes, a later
  roll's line among them (`favorites/use-page-held.ts`, in later-rolls.md). And whether a use's line
  was in view until a piece of its news is told by where its row's name is by then, and how far
  beneath that it ended at the news before. So the browser holding the page by itself, as another
  spell's rolls above the row go, isn't taken for the player's scrolling, and the line is shown
  whole again; and nobody is taken back to it from a row they've opened above it since, which pushes
  it from view with nothing scrolled.

- **What × closes is kept apart from what was used last** (critic C13). × clears its own row's words
  alone, so the later rolls that 192 keeps, above the line, go on by the use. Changed on 2026-12-24,
  by the review: but where the line's own roll is still owed, or on its way, × ends 192's wait for
  it, and the spell keeps its later rolls from then on.
- **The Roll button** is the toast's own, with its kinds to choose and its menu of changes, named
  apart from it: "Roll healing for False Life". A roll is owed where the tray offers it
  (`damageDue`), and where the game turned down the roll the app sent for it: then the row's number
  already rolls it (`dueFor`, `src/features/rolling/hooks/use-table-rolls.ts:918`), and the line
  says so. It's tinted, as the row's own numbers are; on a refused line, whose tint is the
  warning's, it's outlined instead, as on a toast, for its words to read on both themes.

  Changed on 2026-12-24, by the review: a roll turned down is offered again only once its dice have
  landed, the line saying "Rolling…" until then, and only while the game takes damage from this
  device, as it would be the player's alone otherwise and the line no different after. What the tray
  offers, such as dice still to type in, the line offers whatever the game takes, as the toast does.

- **It wraps, and never scrolls the page sideways** at 390 px. "At the table" is never broken across
  two lines (critic C14), and a word too long for the line, such as a homebrew feature's name,
  breaks.
- **Focus** goes to the row's name after ×, and when the Roll button goes while it has focus, or its
  menu of changes does (critic C17), and only if focus was lost with it: never where the player has
  moved it since.

  Changed on 2026-12-24, by the review: a choice in that menu gives focus back to the button first,
  as an item's menu gives it back to what opened it. Until this was so, any menu open as the line
  went was taken for the button's own, and a use made from another row's menu moved focus, and the
  page with it, to the row used before. And the page isn't scrolled for focus: the rolls 192 keeps
  go as their spell ends, with nothing pressed, and took a player who had scrolled on back to the
  row.

- **No live region:** the toasts and the banner already say it aloud.
- **In both places at once:** a favorite drawn beside its own tab has its line in both, on purpose,
  and × closes both (critic C18). A Jest case says so.
- **At every seat and pane:** the Gamemaster's seat and a companion's tab each have the line of
  their own pane's last use, as each pane keeps its own rolls.

### By file

- **`src/features/rolling/components/damage-due/`:** `damage-due.tsx` and `damage-button.tsx` move
  here from `roll-tray/`, as the line draws `DamageButton`, which `DamageDue` alone has used until
  now. `DamageDue`'s importers (`toast.tsx`, `rolls-button.tsx`, `check-result.tsx`,
  `roll-history.tsx`, `used-result.tsx`) change their import lines, and nothing else changes in that
  commit. Then `DamageButton` takes `inRow`: beside its words, with no space above it, and named for
  what it rolls.
- **`src/types/roll.ts`:** `TableRollState` gains `follows?`, the id at the table of the use its
  damage or healing follows. On this page only: never sent, never stored.
- **`src/features/rolling/hooks/use-table-rolls.ts`:** `sendDamage`'s use branch keeps it.
- **`src/features/rolling/utils/brief.ts`:** `tableLine`, exported, may be told the total already
  said, and then leaves it out; `cameTo`, what damage or healing came to, in the toast's words.
- **`src/features/rolling/constants.ts`:** `ROLLING_WORDS`, "Rolling…", the tray's word for dice in
  the air (`rolling-line.tsx`), for the line to say the same.
- **`src/features/sheet/components/row-roll/`,** new, after Wild Shape's row line's shape:
  - `types.ts`: `RowRoll` (a use, its state, and its roll), `RowRolls` (the last use, with 192 the
    later rolls since, which lines are closed, which row was pressed, and what rolls what a use
    owes), `PressedRow` (that row's name, and where it stood), `RowUse` (as one row draws it) and
    `RowLine`.
  - `context.ts`: `RowRollContext`, none outside a pane.
  - `utils.ts`: `lastUse`, `rowUseOf`, `lineOf` and `wholeWords`.
  - `use-row-rolls.ts`: the pane's last use, and which lines were closed.
  - `use-row-use.ts`: what this row made of them, for its line.
  - `use-own-rows.ts`: what a row uses its action by, noting that it was pressed there, and where.
  - `use-line-in-view.ts`: moves the page for the row and its line.
  - `use-no-second-tap.ts`: takes no second tap in one spot that would meet something else.
  - `use-focus-to-name.ts`: hands focus to the row's name as what held it goes.
  - `row-roll-line.tsx`: the line.
- **`src/utils/focus-beside.ts`:** `isFocusLost`, whether focus went with what was taken away, which
  `src/hooks/use-focus-handed-on.ts` and the favorites' `utils.ts` each asked in words of their own
  and now ask of it, as the line does.
- **`src/features/rolling/components/damage-menu/use-damage-menu.ts`:** a choice in the menu gives
  focus back to what opened it, as `ItemMenu` does.
- **`src/features/sheet/components/action-chips/` and `enchantments/end-button.tsx`:** `onEnd`, for
  the row to be noted as pressed as an enchantment is ended from it (`UseActions` in
  `action-entry/types.ts`).
- **`src/components/scroller/scroller.tsx`:** marked `data-scroller`, for the line to find the page
  it's in. The Table layout's own box, which scrolls sideways, would pass for one by its style.
- **`src/features/sheet/components/character-pane/`:** `character-pane.tsx` makes it of the pane's
  own rolls; `sheet-context.tsx` gives it to every part of the sheet, beside Wild Shape's.
- **`src/features/sheet/components/action-entry/action-entry.tsx`:** the line under the name and its
  chips, for the Spells, Features, Inventory and Actions tabs' lists and the favorites. `types.ts`'s
  `rowRef` is a ref object, as both its callers already pass, for the line to hand focus to.
- **`src/features/sheet/components/actions-tab/actions-tab.tsx`:** in the Table layout, a table row
  of its own across the five columns, under its action's.
- **`src/features/help/constants.ts`:** "Damage." says today that a tap on a damage or healing
  number rolls just that, which isn't so of a number that casts. It says which does which, by what's
  on the row: where the game casts spells and uses features and items, the number does, unless an
  attack bonus, or Cast or Use, is beside it, or Damage on its own is on. "Spells and features."
  says that a line under the row says what came of a use.

  Changed on 2026-12-24, by the review: it said that any number of a spell or feature casts or uses
  it. An attack spell's doesn't, and an item's, which it left out, uses the item.

## The commits, in order

1. `docs(plan)`: this file.
2. `refactor(rolling)`: `DamageDue` in a folder of its own.
3. `feat(sheet)`: the line, its state and words, Help, and their Jest cases.
4. `test(e2e)`: the checks below, and their counts in `e2e/regress.sh`. `e2e/README.md` counts only
   the suites and their runs, which don't change.

Added on 2026-12-24: then the review's fixes, each naming the commit it folds into.

## Tests

- **Jest, `row-roll/utils.test.ts`:** the newest use with a source is the last, past an attack,
  damage of no use's and charges spent after it, and an enchantment ended from its own row is one;
  its roll is the one that follows it, never a newer one of another's; a use's row by its item
  and its activity, both, and its part named; each row of the table above, why a roll was refused in
  the words of the seat and of the creature; a roll owed, offered, turned down once its dice have
  landed, or neither; no number twice, and one that differs said.
- **Jest, `row-roll/row-roll-line.test.tsx`:** the button's name, what it rolls, and its look on a
  refused line; × and its name; no live region; "At the table" kept whole, and a name too long for
  the row broken; its words cut short on their way, never where they say why something was turned
  down, and what it came to no box of its own; a roll turned down offered only while the game takes
  damage from here, and dice to type in whatever it takes; focus handed on by ×, by the button going
  and from its menu, and left alone where it has moved or was elsewhere.
- **Jest, `row-roll/use-line-in-view.test.tsx`:** the page moved by as much of the line as its foot
  hides, as the use is made, as the line grows, as the foot rises, and for the row's next use, as
  that's made and its line grows; the row put back where it was pressed as a line comes in or goes
  above it; and the page left where the line is in view, where the row's name isn't, and where the
  player has scrolled on, or opened a row above it, the sheet hidden meanwhile or not.
- **Jest, `row-roll/use-no-second-tap.test.ts`:** no second tap taken on what a line has brought to
  its spot, nor on what comes to a button of the line's own, such as its ×, to a menu's choice, in a
  dialog still open too, to a creature's from the picker's list, or to a dialog's answer or a side
  panel's backdrop, as that goes, for half a second, by when it was made though it's heard late; nor
  on a dialog the first has opened, inside another too, or from a button gone by then; but one on
  the same thing, elsewhere, with a key, on another key of a dialog still open, though the one
  pressed has moved or gone, on what the player has scrolled there, or where nothing has moved.
- **Jest, `rolling`:** `use-table-rolls.test.tsx`, what a due roll follows; `brief.test.ts`, new,
  the total left out where it was said, and what damage came to.
- **Jest, `src/features/sheet/__tests__/row-roll.integration.test.tsx`:** a heal spell cast from its
  row, its name still closed; its line there once its toasts have gone; the line moved by another
  row's use, and by the same row's; dice typed in, the roll made from the line; a roll turned down
  made again from it; the Table layout, its group closed and opened, and another of a row's
  activities used there; a refusal, at the player's seat, at the Gamemaster's and in a companion's
  tab; a favorite's line in both places, closed in both; the page moved where the row was pressed
  alone, and not as its tab is come back to; and as an enchantment is ended from its row, by switch
  and by End; a second tap that uses no other row and closes nothing; and focus left alone by
  another row's menu, and handed to the row's own name, not its favorite's.
- **Jest, `help/constants.test.ts`:** what the two paragraphs say.
- **e2e, `uses`:** at 390, Cure Wounds' line: its total, the name closed, where a tap meets it, no
  sideways scroll, and the healing card's total in Chat the same; that line gone once Bless is cast,
  which has its own, all of it in view though its row stood at the foot of the page; Bless turned
  down by the game, its reason in the tray's words, and × handing focus to its name; Hex cast from
  an item's opened row and then its damage, whose button stays where it was at every frame from one
  result to the next; Second Wind, a favorite, tapped twice in one spot in its own list, at the foot
  of the page: used once, its line there and all of it in view; and at 1280 in the Table layout, a
  row of its own across the table.
- **e2e, `typed`:** at 390, Fireball's damage offered under its row, which was never opened, its
  button in view though the row stood at the foot of the page, rolled from there with the dice typed
  in, and focus on Fireball's name after.
- Each new case is proved to fail with its code taken out.

## To check at the table

1. Cast False Life from its row, with this device sending rolls to the game. Without opening it, the
   row says "Sending to your Gamemaster's game…", then "Casting it in your Gamemaster's game…", then
   the temporary hit points and "At the table", and still does once the toasts have gone.
2. Turn on typing in your own dice and cast it again. The row says its healing is to follow, with
   Roll healing. Press it there, type the die, and the line says the total.
3. Use something else. The line is under that row now, and the first has none.
4. Press ×. The line goes, and nothing else does.
5. On a phone, do the same with the last spell in view, by the bottom bar: the page moves up for its
   line, and for the line's Roll healing. And with Hex's Bonus Hex Damage, which is under Hex's name
   while the character concentrates on it: the line beneath it says "Bonus Hex Damage" first, and
   the page stays where it is, but for its Roll damage while you type in your own dice. Then with
   one of your favorites, from its own tab, tapping it twice in one spot: the row stays under your
   thumb where the page can scroll, and no other spell is cast.
6. With no slots left, cast a spell from a second device that hasn't heard yet. The line says why it
   wasn't cast.

## 191 and 192

The owner chose 1A, "Ask first", and 2A, "While it lasts", on 2026-12-23. Both are planned in
[later-rolls.md](later-rolls.md), with what the survey and the critic found that any answer must
keep (C3 and C16).

What 190 leaves 192: the last use, which × doesn't clear, and the line's one place, beneath the
later rolls it keeps, as a line coming in above one would push it down. What 192 has to mind: a
row's own `rows` (`use-own-rows.ts`) note it as the one pressed, the pane's don't;
`use-line-in-view.ts` hears of the line's size and the page's, and has to be told of what comes in
above the line; and `use-no-second-tap.ts` hears of the line that came in last, a later roll's or a
use's, and of each press on a button in a line.

## Calls made

- **The line keeps that place when the row is open too.** Last week's design put it beneath the part
  that was used. Drawn in one place, a new result always replaces the old one, and focus has one
  name to go to. The cost: the first use from an opened row moves its parts down by a line.
- **Using a row beneath a line moves that row up by that line,** as it goes, and by each where more
  rows above it have one. As a use takes every other line away there is no other way, short of
  keeping an empty space. Changed on 2026-12-24, by the review: the page is scrolled to put the row
  back, so it moves only where the page can't be, as at its top. A later roll that 192 keeps takes
  no other row's line away.
- **An attack leaves the line of the use before it.** It isn't a use, and says its own in its toast.
- **The line lasts as long as the tray keeps the use:** the pane's last 20 rolls
  (`ROLL_HISTORY`), on this device, until the page is loaded again.
- **A roll the game turned down is owed again,** in the line, though the toast has no button for it:
  the row's number rolls it already, and without the line's button nothing says so.
- **A roll that asks for its kind to be chosen** asks in the line as it does in the toast, so it's
  taller while it does.
- **On a phone the Roll button stands beneath the words,** as they and it don't fit side by side, so
  the line is taller while a roll is owed, and the rows beneath move up once: not as it's pressed,
  but once the roll is made (192, `use-no-shorter.ts`).

Added on 2026-12-24, by the review:

- **Why something was turned down is said in full,** as cut short it would have to be looked for
  elsewhere. So the rows beneath move down as it comes: at 390 px by 18 for a use (from 40 to 58),
  and by 72 for a roll, whose button is back beneath the words (from 40 to 112); at 768 and at 1280
  by 36 for a roll, its button beneath the words there too. Less where the button was there to
  press, as the line stays that tall until the roll is answered (192).
- **At the foot of a phone's page, what was pressed moves up under the thumb,** by no more than its
  line's height and what was hidden of its row, and again if a Roll button comes, the banner of
  rolls grows or the later rolls that 192 keeps come in above the line, the rows above with it. The
  other way was to leave the line behind the bottom bar.
- **A second tap in one spot does nothing, for half a second, where it would meet something else.**
  Changed on 2026-12-24, by the review: this said that such a tap meets the row or its line, never
  another row. It could. A page at its top, or too short to scroll, can't put a row back, and rows
  there move by 46 px or more for each line that comes in or goes above them: a second tap a quarter
  of a second after the first used another potion or spell, or closed the new line by its ×. So for
  half a second after a line comes in or goes, a later roll's (192) as well as a use's, or a button
  in one is pressed (its ×, or its roll, either of which may move the rows beneath), a tap within 24
  px of the last does nothing, where what that was put to has moved, or gone, and this one is on
  something else. The same thing tapped again is used again, as before this item, so "Damage again"
  is rolled twice; a tap elsewhere is taken, and so is a key's press. Added the same day, by item
  191's review: so it is once a menu is chosen from, as the menu goes too. A second tap on "Cast
  Moonbeam" closed the levels it had just asked for, or cast it at the lowest of them; and one on
  "Roll 1d4 + 4 alone" could cast the spell whose number lay beneath the menu, or leave the sheet
  for Combat. And as the items were joined: so it is, too, once a dialog is answered or closed, as
  that goes. While a player typed in their own dice, a second tap on Done, for a use's damage, cast
  the spell whose number lay beneath; and one beside Help's panel, which the first had closed, cast
  one from the page behind it. A dialog still open takes each tap in it, as its keys move as they're
  pressed, or go, as Next die does at the last die; but not where a menu in it was chosen from, or a
  summoning's creature: the picker then turns back from its list of them to its choices, and a
  second tap on "Choose Boar" pressed Cast. And any tap is taken once the player has scrolled since
  the last, by a finger or the wheel: a later roll's line comes in only as its dice land, seconds
  after its press, and a tap just then on another row, scrolled to the same spot meanwhile, did
  nothing. And by the joined items' review: so it is, too, on a dialog that a tap has just opened,
  one inside another as well. A second tap answered what came up under the finger: a kept roll (192)
  went at whoever stood there to pick, with nothing on the page to say at whom; a row's own number
  spent a slot so; and the keypad for typed dice took a key. A dialog so opened, or what a menu's
  choice or a dialog's answer brings to that very spot, has to be pressed again where it's pressed
  that soon, such as "One die more" where "Modify damage…" was.
- **A line's × may come under the thumb as its words grow longer,** from "Rolling…" to what was
  rolled. A press there more than half a second after the last closes the line; the tray has it.

## Found, for the roadmap

Added on 2026-12-24, by the review. Older than this batch, and left as it is.

- **An enchantment's switch says On again once its tab is left and come back to,** though the
  enchantment has been ended since. Set a Flame Tongue alight by its switch, end Ablaze from the
  item's list, and the switch is off; go to another tab and back, and it's on, while the sheet says
  nothing is applied. It's the same where Foundry ends it meanwhile. The switch holds what the game
  left it as until the sheet changes (`useHeld`,
  `src/features/sheet/components/action-chips/use-held.ts`, from `enchant-switch.tsx:39-44`), and as
  it's drawn anew it takes up the last use's "applied" against the sheet as that is by then.
- **Enter held down on a row's own number that casts at once** casts it again and again, until its
  slots run out: 17 times in a second (ROADMAP item 201).
- **A kind of damage that isn't asked.** While a row's use owes damage with a choice of kinds, the
  row's own number or save rolls it as the first of them; the line and the tray offer each (ROADMAP
  item 204).

## Overlaps

`character-pane.tsx`, `sheet-context.tsx`, `action-entry.tsx` and `actions-tab.tsx` are this lane's
alone unless the batch's README says otherwise. `e2e/uses-e2e.mjs`, `e2e/typed-e2e.mjs` and
`e2e/regress.sh`'s counts may be another lane's too.
