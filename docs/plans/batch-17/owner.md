# Batch 17, `owner`: the absent player's line and Take back (item 107)

Planned on 2026-12-10 (Eastern), from the app at 8786ad0 and the module at 60b3af0, read only, as
README.md says. Cited lines are the app's at 8786ad0. The app's alone. Built on `loans` and on
`guest`'s shared pieces, once both have landed.

## The item

- **The owner's words** at about 11:00 PM on 2026-12-10: "A player can take back their character,
  though." So the absent player has Take back in three places, as the prototype drew them for Alice:
  the line on Alice's character's page (screens 18 and 20), its cog (21) and the strip under its row
  in Alice's characters list (22), each asking first, Cancel focused (25; choice 12).
- **Who is told,** answered at about 4:50 PM, "A line on pages (Recommended)", and choice 14: every
  loan is the Gamemaster's, so the line says so, "Vex's player is playing Thorin for you, lent by
  your Gamemaster." (20), with no time. Players see each other by their characters, "Vex's
  player"; never the guest's account name.
- **Choice 17,** "17. yes.": Alice may be a guest too while Thorin is lent; Alice's Thorin page then
  shows both the strip and the line, the strip first.

## What happens now

- **The notices** (`src/features/table/components/table-notices/table-notices.tsx:19-57`): the
  Gamemaster's note (`:38`), Not connected (`:39-45`) and Wild Shape ended (`:47-54`), each drawn
  in the `GM_NOTE` box (`src/features/table/constants.ts:49`); `panels` is where focus goes as one
  is dismissed (`:16-17`).
- **Delete** in the header and the list both say `DeleteCharacterWarning`
  (`src/features/characters/components/character-list/delete-character-warning.tsx:7-8`): "You
  stop following your campaign as {name}. Someone else can then choose {name} from the campaign's
  invite link, and so can you." (`table-header.tsx:149`; `remove-character-button.tsx:24`).
- **The list's row** (`character-list.tsx:22-56`): an `li` in `CHARACTER_ROW` holding the link and
  Delete; nothing under it.
- **The cog** and **`CharacterTable`**: as `guest`'s plan reads them, with its `loan` slot and
  `LoanConfirm` once `guest` has landed.

## The plan

### At the table

Alice Adventurer opens Thorin's page while it's lent to Bob, who plays Vex. First under the header:
a hand, "Vex's player is playing Thorin for you, lent by your Gamemaster.", and Take back. Had the
Gamemaster lent Thorin while the page was open, the line would have come with the next poll, said to
a screen reader. Take back asks "Take back Thorin?": "Vex's player stops playing Thorin. Rolls
they've sent that haven't reached your Gamemaster's game yet are dropped." Cancel has focus. Take
back: the line goes, focus to the panel under the notices. Thorin's cog says the same line, then
"Take back Thorin". Alice's characters list shows, under Thorin's row, the line again with Take
back. Delete on that row, while Thorin is lent, adds "Vex's player stops playing Thorin too."

### `src/app/characters/actions.ts`

**`takeBackAction(characterId, loanId)`**: `requireCheckedUser`; `false` at once unless
`areIds(characterId, loanId)` (`loans`); `takeBackAsPlayer(user.id, characterId, loanId)` (`loans`,
scoped by the character's `userId`), `refresh()`, and returns whether it ended the loan. A page
left stale, its loan already ended and the character lent anew, ends nothing; the refreshed page
shows what's so.

### `src/app/characters/[id]/character-table.tsx` and `src/app/characters/character-choices.tsx`

At the player's own seat, `takeBack={takeBackAction.bind(undefined, character.id)}` beside the six
bindings, the page sending the loan's id; the list gets `takeBack={takeBackAction}`, each row
sending its character's and its loan's. Never at a guest's seat. `GameTableProps` gains
`takeBack?: (loanId: string) => Promise<boolean>`, documented as the others are.

### `src/features/table/components/lent-out-note/lent-out-note.tsx` (new, `'use client'`)

P5: the `GM_NOTE` box in the primary colours (`border-primary/30 bg-primary/5`), laid out as Wild
Shape's ended banner: a `HandHelping` icon, the line in `LOAN_WORDS` with an id, and Take back in
`LOAN_BUTTON`, `aria-haspopup='dialog'`, `aria-describedby` the line. The box is `role='status'`, so
a loan made while the page is open is said. Its words are `loans`' `lentOutWords(guest, name)`
(`src/features/loans/utils.ts`, added here).

### `src/features/table/components/table-notices/table-notices.tsx`

Gains `onTakeBack?: () => void`; draws `LentOutNote` first, before the Gamemaster's note (`:38`),
where it's set and its view says the character is lent (`view.lentTo`, `loans`' `LentTo`, `{ loanId,
name }`), its words from `lentTo.name`. `GameTable` passes the confirm's opener where `takeBack` is
bound and the view says the character is lent. Changed on 2026-12-11 to match the build: the notices
read `lentTo` from the view they're handed already, where this gave it a prop of its own.

### The cog and the confirm

- **`GameTable`'s loan entry** (`guest`'s `use-loan-entry.ts`): at the own seat while `view.lentTo`
  is set, `{ line: lentOutWords(...), label: 'Take back {name}', onOpen }`. The note and the cog
  open the same confirm, which holds the `lentTo` it was opened with: a poll that brings a new loan
  while it's open doesn't change which loan its confirm ends. Not under why there's no sheet: there
  `NoSheet`'s own slot, `noSheetLoan` (`guest`'s), holds the guest's Give back alone, so with no
  sheet Take back shows once, in the line under the header, not again under why there's no sheet;
  with a sheet, in the line and in the cog. Changed on 2026-12-11 to match the build, which says so
  where this didn't.
- **`LoanConfirm`** (`guest`'s) gains Take back: "Take back {name}?", "{guest}'s player stops
  playing {name}. Rolls they've sent that haven't reached your Gamemaster's game yet are dropped.",
  confirm "Take back", which awaits `takeBack(lentTo.loanId)`. After it, on the page, focus goes to
  the panel under the notices, as `WildShapeEnded`'s dismissal sends it (`panels`).

### The characters list

- **`CharacterList`** (`character-list.tsx:22-56`): a row whose character is lent out
  (`lentTo`, `ListedCharacter`) becomes the `li` holding the row and, under it, `LOAN_STRIP` with
  the line and Take back, as the prototype's screen 22 draws it; the row's corners follow
  (`rounded-tl-2xl` on its link, the strip's `rounded-b-2xl`).
- **`take-back-button.tsx`** (new, `'use client'`): `LoanConfirm` for Take back, whose confirm
  calls `takeBack(id, lentTo.loanId)` with the loan the row was drawn for, then focus to the row's
  link (`characterLinkId`, `guest`'s) once the strip has gone.

### Delete's words

`DeleteCharacterWarning` gains `ends?: string[]`, a sentence each after its words: "{guest}'s
player stops playing {name} too." where the character is lent out; "You stop playing {held} too."
for each held through it. `TableHeader` passes them from the view (`lentTo`, `alsoPlaying`), the
list's `RemoveCharacterButton` from its row; a pure `deleteEnds` in `character-list/utils.ts` words
them.

### Not changed

The guest's pieces (`guest`'s), the Gamemaster's (`lend`'s), Help (`help`'s). The absent player can
still open and play Thorin while it's lent: nothing on the player's page is taken away, its limits
shared with the guest's.

### Commits, in order

1. `feat(characters): the absent player takes their character back (item 107)`: the action, the
   bindings, the note, the notices, the cog's entry, the confirm's words, the list's strip.
2. `feat(characters): Delete says the loans it ends (item 107)`.

Each passes Jest, `tsc` and ESLint alone, and ends with the batch's two attribution lines.

## Protocol and older versions

None.

## Authorization

`takeBackAction` checks the user, asks `areIds` of both ids before any data call, and scopes the
end by the lent character's `userId`: only its player ends a loan this way, and only the loan the
page showed. The line's facts come from the view, read at the player's own seat (`loans`'
`seatLoans`), never at a guest's.

## Calls made in planning

- **"…haven't reached your Gamemaster's game yet"** in the confirm, for the reason `lend`'s Calls
  give.
- **Focus after Take back on the page** goes where a dismissed notice sends it; in the list, to the
  row's link.
- **Delete says the loans it ends,** as Remove does on the Gamemaster's page.

## Questions for the owner

None.

## Tests

### Jest, colocated

- **`lent-out-note.test.tsx`** (new): the words, the role, the button's description, its opener.
- **`src/features/loans/utils.test.ts`** (`guest`'s): `lentOutWords`.
- **`loan-confirm.test.tsx`** (`guest`'s): Take back's words.
- **`character-list.test.tsx`** (exists) and **`character-list/utils.test.ts`** (`guest`'s): the
  strip under a lent row, its Take back and focus; `deleteEnds`.
- **`src/app/characters/actions.test.ts`** (exists): `takeBackAction`'s `areIds` refusal before any
  data call, its scope with the loan's id, `refresh()`, and its `true` or `false`.
- **`src/__tests__/page-loading.integration.test.tsx`** (`guest`'s mocks): the actions' mock gains
  `takeBackAction`, which `CharacterTable` now imports.

### Integration

`game-table.loans.integration.test.tsx` (`guest`'s) gains the own seat: the line first, before the
Gamemaster's note; the cog's Take back; the confirm; focus after; and the strip and the line both
where the player is also a guest (choice 17). Changed on 2026-12-11 to match the build: the line
first among the notices, before Not connected, which shares its page; the Gamemaster's note never
shows beside it, as Take back and `lentTo` are the player's own seat's alone.

### The e2e

`guests` parts G6 and G7 (e2e.md).

## To check at the table

README.md's check 4.

## Risks

- **A notice above the others** pushes the sheet down by one line on a phone; the prototype's
  screens 18 and 20 drew it so, and the owner kept it.
- **Words with a name in "s"** ("Bras's player") read as the app's other possessives do; no
  special case.

## Overlaps with the other areas

- **`guest`**: this area lands after it, adding to its `LoanConfirm`, its `use-loan-entry.ts`, its
  `CharacterList` rows, its integration file and `page-loading.integration.test.tsx`'s actions
  mock; and a `takeBack` binding beside its `giveBack` in `CharacterTable` and `CharacterChoices`.
- **`loans`**: calls `takeBackAsPlayer`; reads `lentTo` and `ListedCharacter`.

## Size

**M.** One action, one notice, a slot filled, a strip in the list, Delete's words, and about 22
Jest cases.
