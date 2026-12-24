# Batch 23: fixes, four small ones in the app (items 168, 169, 171, 172)

Part of [batch 23](README.md), "what a spell does after you press it", though none of the four is
about a spell: they were left over from batch 17. The app's code is cited at 6b99d9d. The app alone,
one commit each. Written after the build, so what it says is what was built.

## The items

- **168** (`ROADMAP.md:1325`): the Gamemaster's note and Not connected, two of the notices under a
  character page's header, don't break a name with no space in it. The note's box is `GM_NOTE`
  (`src/features/table/constants.ts:49`); Not connected has its own copy of the classes
  (`src/features/table/components/not-connected/not-connected.tsx:10`). The absent player's line
  breaks one, by `LOAN_WORDS`.
- **169** (`:1335`): "Thorin's sheet is too large to send" and "Thorin's sheet hasn't arrived"
  (`src/features/table/components/no-sheet/no-sheet.tsx:149` and `:157`) and Not connected's
  "Erebor's characters" (`not-connected.tsx:11`) have a straight apostrophe.
- **171** (`:1356`): Heroic Inspiration's button
  (`src/features/sheet/components/character-sheet/character-sheet.tsx:337`), the spell slots' dots
  (`src/features/sheet/components/spell-slots/spell-slots.tsx:172`) and a journal note's Delete
  (`src/features/notes/components/note-pane/note-pane.tsx:115`) open a confirm and don't say so to a
  screen reader.
- **172** (`:1365`): the Magical Recipe Book, opened from the page with no sheet, closes as the
  sheet comes (`src/features/cookbook/hooks/use-cookbook-entry.ts:38`). Its button has gone with the
  view, and focus goes back only to one still on the page (`:72`), so it is left on the page itself.
  Give back's confirm, opened from the same view, gives it to the cog (`ownCog`,
  `src/features/table/components/game-table/use-loan-entry.ts:9` and `:67`).

## What was measured for 168

In Chromium at 390 px, the notices drawn from the app's own components over its built CSS. The item
expected 33 characters to run past the edge, as they did in the absent player's line. In these two
they don't: the line has an icon and a button beside its words, and these have the whole width. The
length from which an unbroken name runs past the screen's edge, before:

| Notice                       | Small letters | Capitals |
| ---------------------------- | ------------- | -------- |
| The Gamemaster's note        | 51            | 42       |
| Not connected, the character | 53            | 43       |
| Not connected, the campaign  | 51            | 42       |
| Wild Shape's ended banner    | 50            | 41       |

At 360 px it is 46 and 39 in the Gamemaster's note, at 320 px 41 and 34. After, none does in the
first three, to 120 characters. With a name of 60, the note's words ended 65 px past the edge, and
now end inside its padding.

**Others with the same fault, left as they are:** Wild Shape's ended banner
(`src/features/sheet/components/wild-shape/wild-shape-ended.tsx:57`), the one other notice under the
header. And, on the same page but not notices: the title of why there's no sheet
(`src/components/empty-state/empty-state.tsx:11`), the title for a character in no campaign
(`src/features/table/components/no-campaign/no-campaign.tsx:12`), which runs 13 px past at 33
capitals, and a companion's ask under the tabs
(`src/features/companions/components/companion-ask-notice/companion-ask-notice.tsx:30`). The item
names two, and `EmptyState` is shared by pages this change doesn't touch.

Changed on 2026-12-23, after the review: Wild Shape's ended banner is not the one other. The same
fault is in the notes under a companion's tabs, in the journal's banner, in Help and in others. The
item was told to the owner as long names running off a phone's screen, so every banner, and every
note in a box of its own, that was found to have it now breaks a name too, as does the line in place
of a companion's sheet. Measured in the same way, at 390 px, but that the journal's banner, the
invite's first line and the campaigns' were drawn from classes copied out of their source: the
length from which a name passes the screen's edge, and where the words end, in pixels from the left,
with a name of 80 small letters.

| Note                                             | Small | Capitals | Before | After |
| ------------------------------------------------ | ----- | -------- | ------ | ----- |
| A companion gone, on another scene or on none    | 53    | 43       | 593    | 374   |
| A companion's sheet not come                     | 44    | 37       | 550    | 358   |
| A companion's sheet too large to send            | 43    | 37       | 712    | 358   |
| The journal's banner, the character or party     | 53    | 43       | 593    | 374   |
| The journal's banner, the journal's own name     | 51    | 42       | 603    | 371   |
| Help's note at the Gamemaster's seat             | 50    | 41       | 613    | 355   |
| Wild Shape's ended banner, the character         | 50    | 41       | 617    | 320   |
| Wild Shape's ended banner, the form              | 49    | 40       | 620    | 320   |
| The Spells tab's note in Wild Shape              | 51    | 42       | 608    | 359   |
| A companion asked for a save, above the tabs     | 48    | 41       | 651    | 374   |
| The invite's page: a character already played    | 45    | 39       | 672    | 353   |
| The invite's page: a campaign with no characters | 49    | 40       | 618    | 348   |
| A note changed in Foundry while an edit waited   | 50    | 41       | 617    | 357   |
| Notes reordered in Foundry while an order waited | 50    | 41       | 617    | 357   |
| How a move of an item or coins went              | 54    | 45       | 562    | 333   |
| Help's "In this game", its title                 | 45    | 39       | 672    | 357   |
| Help's "In this game", the Gamemaster's row      | 36    | 30       | 691    | 357   |
| The rolls' banner, an item given                 | 46    | 39       | 609    | 373   |
| The rolls' banner, whom an area attack hit       | 50    | 41       | 593    | 373   |
| The rolls' banner, whom the Gamemaster's hit     | 43    | 36       | 644    | 370   |
| All campaigns, none matching what was typed      | 47    | 39       | 631    | 346   |

After, none passes the edge, to 120 characters in small letters or capitals. The companion's sheet
not come also began 160 px left of the screen, and now begins 33 px in. The Spells tab's note is one
paragraph with the lines that Actions, Inventory and Effects have in Wild Shape, so those three
(from 51, 51 and 53 letters) are mended with it.

Changed on 2026-12-23, after the re-check: the last seven rows are new. The re-check found the
first, the box over a party's sheet that says how a move went, which the search below had missed. It
also found that Help's "In this game", which was among the plain lines left below, is a box: the 36
letters given there were those of the Gamemaster's row in it, and its title passes the edge from 45.
The others were found by searching again: the rolls' banner at the bottom of a sheet, and the note
that no campaign matches what was typed. The rolls button's list draws the banner's lines too, and
the rolls' toast the one of whom an area attack hit, so both are mended with it.

**What was searched:** every `.ts` and `.tsx` under `src/` but tests, for the roles `note`, `status`
and `alert`; for boxes with a tint, a border or a dashed edge; for text that writes in a
character's, creature's, player's, party's, journal's or campaign's name; for each caller of the
words in `note-words.ts`, `order-words.ts`, `wild-shape-words.ts` and the loans' and companions'
`utils.ts`; and for what already breaks a word. Names in the page's header, its lists, tabs,
buttons, combat and chat are not notes, and weren't measured. The prompts' own titles name an item
or a roll.

Changed on 2026-12-23, after the re-check: the box of a move has a border and the role `status`, and
that search still missed it. So the source's syntax was searched for every element, tests' apart,
with a border, a tint, a rounding, a ring or a divider, or with the role `note`, `status`, `alert`,
`log`, `group` or `region`; all but controls, links, a dialog itself and a table's rows and cells.
There are some 460, and each was read for what it writes. Then the whole of Jest was run, noting
where names its tests use are drawn in a box and whether anything breaks them. That found no other
note or banner, and five more lines, two of them in lists, which are named below.

**Still with the fault, and left:** no note in a box of its own, and one banner. With the length, in
small letters, from which a name passes the edge, drawn from the app's components or from markup
copied out of their source. Changed on 2026-12-23, after the re-check: the banner, a transformed
character's heading, whose a companion is, Wild Shape's line under its row, a campaign's card, the
rolls' toasts and the cog's two lines are new here, and Help's "In this game" is gone, as it is
mended.

- The banner: Wild Shape's ribbon over the tabs
  (`src/features/sheet/components/wild-shape/wild-shape.tsx:67`), in its button, "Return to" the
  character (30), and in the form's name (44). One class doesn't mend it. The button never wraps, so
  a name of 30 characters goes past the edge with a space in it too, as "Seraphina
  Nightingale-Ashworth" does; and the form's name has only the width the button leaves. Broken to
  fit beside a name of 24 characters, it is drawn a letter or two to a line, and the ribbon is 381
  px tall where it was 181. The button has to be held to a part of the width, its label wrapping, as
  the journal card's is. That changes how ordinary names are drawn, so it is left to be chosen.
- Titles that stand alone on a page: no campaign (38), a lent character taken back (38, its
  words 53), no sheet yet (41), and a party's sheet not come (41) or not shared (its words, 52).
  They are centered, so they need `wrap-anywhere`, and three are the shared `EmptyState`. And the
  heading of a sheet whose character is transformed: the character's name (29) and the form's (30).
  Added on 2026-12-23, after the last re-check: and the campaign's name at the head of the invite's
  page (`src/app/join/[code]/invite-choice.tsx:51`, 30) and "Choose your character in" the campaign
  (`src/features/table/components/choose-actor/choose-actor.tsx:17`, 39), which `wrap-break-word` on
  each mends.
- Lines among others on a page, a card or a panel: the journal's card (43) and reordering (53),
  Tidy's entries (48 to 51), Biography with nothing written (53), Abilities and Skills in Wild Shape
  (57), the loan's line with no sheet (53), the turn that wasn't ended (54), whose a companion is,
  under its name (37, or 39 for one summoned), Wild Shape's line under its row (50), and on a
  campaign's card its constant companions (48) and a character's companions (54).
- What opens over the page: a dialog's words, as Give back's (52, its title 35), a campaign's set-up
  (45), Wild Shape's picker (53) and Return (46), the turn's toast (49), the campaigns page's (47),
  the rolls' toasts of an item given and of whom the Gamemaster's attack hit (both 42), and the
  cog's lines on a character lent (43) and, at the Gamemaster's seat, on turning off Cast with no
  slots left (33).

Changed on 2026-12-23, after the re-check: one class on the page's body, `wrap-break-word`, which
everything on the page inherits, was tried over all of these. It mends more than half of them, the
toasts and the cog's lines among them. The ribbon needs what is said above. The others left are as
wide as their longest word, which it doesn't narrow, and `wrap-anywhere` on each mends them. The one
class would reach every page, and every word too long for its box, not only names, so it is left as
a change to look at by itself.

## The design, by file

- **168:** `wrap-break-word` in `GM_NOTE`, so that the note, its loading copy
  (`game-table-skeleton.tsx:170`) and the absent player's line, which had it on its words, all break
  alike; and in Not connected's own classes. No box is shared between the two: their colors and
  their places in the code differ, and nothing else asks for it.
  Changed on 2026-12-23, after the review: the same one class goes on each note in the table above,
  in its own file, still with no box shared. It is `wrap-break-word`, but for two that need
  `wrap-anywhere`: a companion's sheet not come (`NoCreatureSheet` in `companion-pane.tsx`) and a
  companion asked for a save (`companion-ask-notice.tsx`). Their boxes are as wide as their longest
  word, which `wrap-break-word` doesn't narrow: tried there, it left the names past the edge.
  Changed on 2026-12-23, after the re-check: three more need `wrap-anywhere`, for the same reason:
  how a move went (`move-status.tsx`), the line of the rolls' banner (`status-line.tsx`) and whom an
  area attack hit (`area-outcomes.tsx`). Help's is on the box (`in-this-game.tsx`), not on its
  title, as the Gamemaster's row writes a name too.
- **169:** the two titles and Not connected's words take ’. So does the player's line under the
  first title, "Your Gamemaster's Sending Stone module sends it" (`src/utils/seat-words.ts:23`),
  which is drawn there alone. The item didn't name it, but a curled title over a straight line would
  be the same fault again. The e2e lookups follow.
- **171:** `aria-haspopup='dialog'` on the three buttons.
- **172:** what `useLoanEntry` did becomes `focusBack` in `src/utils/focus-beside.ts`, beside the
  other places focus goes as something leaves the page. It gives focus to what opened the dialog, or
  where that has gone, to the cog of the character's own pane; and only where focus was left on the
  page or in the dialog. `useLoanEntry` and `useCookbookEntry` both call it.

## What is left alone, and why

- **A dot while what was sent waits for the game** keeps the attribute, though a tap then does
  nothing: it is marked unavailable (`aria-disabled`), and an effect's Delete keeps it so too.
- **Buttons that open a confirm only sometimes** don't say they open one: a note's and a chapter's
  Cancel (`note-editor.tsx:152`, `chapter-form.tsx`), which ask only once the draft has changed; and
  the use picker's Cast or Use (`use-slot-confirm.ts`), which asks only for a slot above the use's
  own level with the settings' switch on. Said always, it would be untrue of most presses.
- **Menu items that open one:** Delete in an effect's row menu, and an effect chosen from the
  concentration chip's menu. The chip itself says it opens a menu. No menu item in the app carries
  the attribute, so this is a rule to choose for all of them, not a slip in one.
- **Focus where there is no cog either,** as when the book's button goes while the sheet still
  hasn't come, stays on the page, as today.
- **The book opened from the sheet's cog, then the sheet goes** (added on 2026-12-23, after the
  review). The book closes with the character's pane, which draws it, and focus is left on the page.
  The view with no sheet that takes its place offers the same book, but focus doesn't go to its
  button: the hook that would send it is the pane's own (`character-pane.tsx:172`), and goes with
  it. Seen by the reviewer in Chromium at 1280 and 390 px. It is the other way round from 172, which
  is of the sheet coming, and older than this change. So is what happens where the book is closed
  and its button under why there's no sheet has focus as the sheet comes: that goes to the page too.

### The straight apostrophes left

The app shows a straight apostrophe on 61 more lines, in 31 files: too many for this change. They
are JSX text, strings and templates drawn on the page or read as a label, found by reading the
source's syntax. Not counted: 20 of dnd5e's own names of tools (`src/constants/dnd5e.ts:65-100`),
code, and the refusals in `src/schemas/roll-request.ts`, whose words nothing reads. Lines are as
they stand after this change, which moves none of them. Under `src/`:

Changed on 2026-12-23, after the review: 67 lines, not 61, in the same 31 files. The list had only
the first line of a text that runs over several, so six were missing, and are added to it below:
`login/public-device-switch.tsx:50` and `:51`, `fullscreen-button.tsx:70`, `delete-campaign.tsx:41`,
`character-chooser.tsx:29` and `modify-damage.tsx:168`.

- `app/`: `campaigns/[id]/characters/[actor]/not-found.tsx:14`,
  `campaigns/[id]/party/[group]/not-found.tsx:13`, `characters/[id]/party/[group]/not-found.tsx:13`,
  `characters/your-characters.tsx:49`, `join/[code]/invite-choice.tsx:25`, `:29`, `:50` and `:57`,
  `login/page.tsx:59`, `login/public-device-switch.tsx:49`, `:50`, `:51` and `:57`, `page.tsx:15`
- `components/`: `fullscreen-button/fullscreen-button.tsx:68`, `:70` and `:74`
- `features/campaigns/components/`: `campaign-card/campaign-card.tsx:141`, `:171`, `:197`, `:217`,
  `:227` and `:291`, `campaign-controls/delete-campaign.tsx:40` and `:41`,
  `campaign-index/campaign-index.tsx:86`, `campaign-parties/campaign-parties.tsx:29`,
  `campaign-setup-form/campaign-setup-form.tsx:34`, `connect-steps/connect-steps.tsx:31`,
  `foundry-settings/foundry-settings.tsx:32` and `:78`
- `features/characters/components/`: `character-chooser/character-chooser.tsx:28` and `:29`
- `features/party/components/`: `party-sheet-for/party-sheet-for.tsx:23`, `:25` and `:26`,
  `party-sheet/party-sheet.tsx:411`, `:415` and `:418`
- `features/rolling/components/`: `modify-roll/modify-damage.tsx:167` and `:168`,
  `modify-roll/modify-roll.tsx:61`
- `features/sheet/components/`: `conditions/conditions-reference.tsx:105` and `:139`,
  `description-link/condition-tip.tsx:79`, `inventory-tab/item-entry.tsx:157` and `:162`,
  `prompt-banner/prompt-banner.tsx:107`, `sheet-text/sheet-text.tsx:83`
- `features/table/`: `components/no-campaign/no-campaign.tsx:13` and `:16`, `utils/header.ts:116`,
  `:122`, `:125` and `:127`
- `schemas/campaign.ts:39`, `:41`, `:48`, `:50` and `:56`
- `utils/`: `roll-modifiers.ts:50` and `:75`, `seat-words.ts:20`, `:30`, `:32`, `:49` and `:58`

The Gamemaster's note is among them (`utils/header.ts`), so the two notices of 168 differ in this
until a sweep takes them all.

## Protocol and older versions

Nothing is sent, asked or read differently, and nothing is decided by a spell's name. Any module
holds.

## Tests

- `table-notices.test.tsx`, new: each of the two notices has the class that breaks a word. Jest lays
  nothing out, so the widths are the measurement's.
  Changed on 2026-12-23, after the review: each note in the table above is checked for its class,
  one line in the test that already draws it (`wild-shape-ended.test.tsx` alone has a case of its
  own).
- `game-table.integration.test.tsx` and its party, notes, cookbook and loans files name the curled
  words, and the first now reads the player's line too.
- `spell-slots.test.tsx`, `note-pane.test.tsx` (Delete says it, Edit doesn't) and
  `charges.integration.test.tsx` (Heroic Inspiration, used and gained).
- `focus-beside.test.ts`: `focusBack` from the page, from inside the dialog, to the character's own
  cog and not a companion's, and not where something else took focus. And
  `game-table.cookbook.integration.test.tsx`: the book open with no sheet, the sheet comes, the cog
  has focus.
- Each fails with its fix taken out.
- **e2e:** `notes` (parts 20 and 21), `party` and `sync` look up the two titles, and are changed
  with them; `theme` names one in a comment. None of them checks 171 or 172. No count of checks
  changes.

## How to check it at the table

1. As the Gamemaster, open the sheet of a character whose name is one unbroken word of 60 letters,
   at phone width: the note under the header breaks the name, and none of it is past the screen's
   edge. Take that character out of the campaign in Foundry and open it as its player: the same of
   the line that says it is no longer one of the campaign's.
   Changed on 2026-12-23: with a companion named so, the same of its note while it is on another
   scene, and of the line in place of its sheet until the sheet comes. And with a party named so,
   take an item from it: the same of the box over its sheet that says it was taken.
2. With a character whose sheet hasn't come, read the title and the line under it: each apostrophe
   is curled.
3. With a screen reader, reach Heroic Inspiration, a spell slot's dot and a journal note's Delete:
   each is said to open a dialog.
4. With no sheet, open Configure Magical Cookbook, then have the Gamemaster's game send the sheet:
   the book closes, and Enter opens the cog.
