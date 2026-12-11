# Batch 17, `guest`: the guest's pages, strip and list (item 107)

Planned on 2026-12-10 (Eastern), from the app at 8786ad0 and the module at 60b3af0, read only, as
README.md says. Cited lines are the app's at 8786ad0. The app's alone. Built on `loans`, once it has
landed; `owner` builds on this area's shared pieces after it.

## The item

What the guest has, as the prototype drew it for Bob (screens 07 to 17, 30a, and P8) and as the
owner kept it on 2026-12-10:

- **The switch** (choices 1 to 5): a strip of its own under the header, not a button in it; words,
  one link for each character lent; its news is the turn and the saves and dice asked, not unread
  chat; its words are the ask notices' own ("Asked for a Dexterity saving throw · Thorin's turn"),
  which lose "turn" on a phone when both come at once, kept so; after a switch, keyboard focus
  lands on the link back.
- **The lent page** (6, 7): a "Lent" pill beside the name; no Delete and no Configure Magical
  Cookbook. Everything else is the guest's to use (the owner at about 4:50 PM: "Everything. There
  should be no gates for this if granted access.").
- **Give back** asks first, Cancel focused (12), from the lent page's cog and from the list.
- **The list** (13, 14): a lent character follows the guest's own character it's played through,
  not name order; its line says "Lent to you by your Gamemaster." (screen 07b), with no time.
- **Taken back** (P8): the guest's lent page, once its character is taken back, says who took it
  and links back to the guest's own.
- **Settled defaults:** the guest's own chat-read place and typed-dice switch for the lent
  character; the guest is told and can give back.

## What happens now

- **The character's page** (`src/app/characters/[id]/page.tsx:9-40`) finds the user's own
  `Character` (`findCharacter`, `:9-12`), `notFound()` otherwise (`:31-32`), and renders
  `CharacterTable` (`character-table.tsx:19-44`), which reads the view by `playerSeat` (`:26`) and
  binds six actions to the character's id (`:36-41`). The party page does the same
  (`party/[group]/page.tsx:27-40`, `:62-85`).
- **`GameTable`** (`src/features/table/components/game-table/game-table.tsx:61-`): its props
  (`src/features/table/types.ts:26-60`), the header (`:258-269`), the notices (`:270-278`), the
  nav (`:288-298`), Help (`:324-332`); the cookbook's place (`cookbookPlace`,
  `game-table/utils.ts:28-38`), offered only where both its actions are passed.
- **`TableHeader`** (`table-header/table-header.tsx`): the back arrow to All characters (`:72-84`);
  at the Gamemaster's seat the name and its pill in `GM_NAME_PAIR` (`:89-104`, `GM_PILL` at `:96`,
  from `src/features/table/constants.ts:10-11`); Delete, a `ConfirmDialog`, where
  `deleteCharacter` is passed (`:139-151`).
- **The cog:** `SheetSettings`' last button, Configure Magical Cookbook
  (`src/features/sheet/components/sheet-settings/sheet-settings.tsx:171-190`), passed as
  `cookbook?: { onOpen }` (`sheet-settings/types.ts:42`) from `paneSettings`
  (`character-pane/utils.ts:194-240`), only at the character's own pane (`character-pane.tsx:163`).
- **The poll** (`src/features/table/hooks/use-table-view.ts:39-45`) calls `router.refresh()` on a
  401 or 404, so the page shows why.
- **The list:** `CharacterChoices` (`src/app/characters/character-choices.tsx:9-21`) reads
  `listCharacters` and draws `CharacterList`
  (`src/features/characters/components/character-list/character-list.tsx:15-60`): one row per
  character by name, a link and Delete (`RemoveCharacterButton`).
- **`NoCampaign`** (`src/features/table/components/no-campaign/no-campaign.tsx:7-27`): the block a
  page draws in the table's place, which P8 is drawn as.

## The plan

### At the table

Bob plays Vex in Erebor; the Gamemaster has lent Bob Alice Adventurer's Thorin. Bob's characters
list shows Vex, then Thorin with a "Lent" pill and under it "Lent to you by your Gamemaster." and
Give back. On Vex's page, under the header, a strip: Thorin's initials, "Thorin" and "Lent to you",
and a swap arrow. When the game asks Thorin for a Dexterity save, the link turns tinted with a dot,
its line "Asked for a Dexterity saving throw", and a screen reader hears "Thorin is asked for a
Dexterity saving throw." Bob taps it: Thorin's own page, its name with "Lent", no Delete, the strip
now offering "Vex / Your character", focused. Bob rolls the save; Foundry makes it as Alice's. The
chat's unread mark and the typed-dice switch there are Bob's own. In Thorin's cog: "Thorin is lent
to you." and Give back Thorin, which asks "Give back Thorin?": "You stop playing Thorin. Your
Gamemaster can lend Thorin to you again." Give back takes Bob to Vex's page, and Back doesn't return
to Thorin's. Had Alice taken Thorin back while Bob was on Thorin's page, it would have become
"Thorin was taken back", under a header still holding the arrow to All characters and Thorin's name:
"Thorin's player took Thorin back, so you no longer play Thorin. Rolls you sent that hadn't reached
the game yet were dropped." and "Back to Vex"; on Vex's page, the link would have gone, a screen
reader hearing "Thorin was taken back."

### `src/app/characters/[id]/page.tsx`

- **`findSeat`** in place of `findCharacter` (`:9-12`): `cache`d, `requireUser()`, then
  `getPlayerSeat(user.id, id)` (`loans`' fallback included). `generateMetadata` titles the page by
  the seat's name, else the taken-back character's, else "Character".
- **No seat:** `loanEnd(user.id, id)` (`loans`); one found draws `TakenBack` in the page's place,
  else `notFound()` as now. Read only here, after access has failed.
- **A seat:** `CharacterTable` gets the seat, under the same `Suspense` and skeleton.

### `src/app/characters/[id]/character-table.tsx`

Takes `seat: SheetSeat` (`:19-22`); `character = characterOf(seat)`; `getTableView(seat)` (`:26`).
At the player's own seat, the six bindings as now (`:36-41`). At a guest's (`seat.guest`): no
`chooseActor`, `deleteCharacter` or cookbook actions; `markChatRead` and `setManualDice` bound to
`markLentChatReadUpTo` and `setLentManualDice` (`loans`) by the lent character's id; and `giveBack`
bound to `giveBackAndLeave.bind(undefined, character.id, seat.guest.loanId, seat.guest.via.id)`:
the loan the page was drawn for, and the guest's own character to go to after.

### `src/app/characters/[id]/party/[group]/page.tsx`

`findParty` (`:27-40`) resolves `getPlayerSeat` in place of `getCharacter` and `playerSeat`, and
reads the name and actor from the seat (`:62-85`): a guest opens the lent character's party sheet
and takes into it, as its player can.

### `src/app/characters/actions.ts`

- **`giveBackAndLeave(characterId, loanId, backId)`**, the lent page's, as
  `deleteCharacterAndLeave` (`:80-86`) is the own page's Delete: `requireCheckedUser`; nothing
  unless `areIds(characterId, loanId, backId)` (`loans`); `giveBack(user.id, characterId, loanId)`
  (`loans`); then `redirect(characterPath(backId), RedirectType.replace)`, so the guest lands on
  their own character's page and Back doesn't return to one that's gone. A Server Action's
  `redirect` pushes unless told to replace
  (`node_modules/next/dist/docs/01-app/03-api-reference/04-functions/redirect.md:29-31`). It
  redirects whether or not it ended the loan: a stale page's loan had ended already, and the guest
  asked to leave it. `backId` comes from the client like every bound argument, and a forged one only
  opens a page its user can't see, `characterPath` encoding it (`src/utils/seat-urls.ts:28-30`).
- **`giveBackAction(characterId, loanId)`**, the list's: `requireCheckedUser`; nothing unless
  `areIds(characterId, loanId)`; `giveBack(user.id, characterId, loanId)`, then `refresh()`.

### `src/features/loans/` (new feature)

What the guest's and the absent player's pieces share, imported by the table, the sheet's cog and
the characters list:

- **`constants.ts`:** `LOAN_STRIP` (a row with `rounded-b-2xl border-t border-border bg-primary/5`
  and `px-4 py-2 text-sm`), `LOAN_WORDS` (`min-w-0 flex-1 text-pretty`) and `LOAN_BUTTON` (the
  companion ask notice's Show, a finger tall on a phone), as the prototype has them, and the words
  below as functions of their names.
- **`utils.ts`** (pure, `utils.test.ts`): `newsWords` ("Thorin's turn", "Asked for {askedWords}"),
  `statusLine` (the news, asks first, by " · ", else "Your character" or "Lent to you"),
  `linkLabel` ("Thorin, asked for a Dexterity saving throw, Thorin's turn"), `newsSaid` ("Thorin's
  turn.", "Thorin is asked for a Dexterity saving throw."), `endedSaid` ("Thorin was taken
  back."). `askedWords` moves from `src/features/companions/utils.ts:76-82` to
  `src/utils/ask-words.ts`, beside `askTitle`, as two features now say it; its importers change.
- **`types.ts`:** the components' props.
- **`components/also-playing/also-playing.tsx`** (P1, `'use client'`): a `nav` named "Also playing"
  (`aria-label`) with a `ul` of `Link`s to `characterPath(id)` (`src/utils/seat-urls.ts:28-30`),
  drawn as the prototype has them: the creature switcher's row, each link a switch tab hugging its
  content, `min-h-11`, at most `max-w-44` when there are several, the name at most `9rem` when
  there's one; a `size-7` initials circle with a dot while there's news; the name and its status
  line, truncated, titled with the whole line; an `ArrowLeftRight`; tinted
  (`border-primary/30 bg-primary/5`) while it has news. Fades at an edge a link runs past, the
  creature switcher's, drawn by `EdgeFades` (`src/components/edge-fades/`). Each link's accessible
  name is `linkLabel`. An `sr-only` `aria-live='polite'` line, always drawn, says new news once,
  nothing on the first draw nor as news goes, and `endedSaid` for a link gone, and is cleared 6 s
  after it speaks, as the combat tracker's live lines are. The links come from `view.alsoPlaying`;
  the strip draws nothing but its live line when there are none. Changed on 2026-12-11 to match the
  build: the line cleared, so that a screen reader reading through the page later doesn't hear it
  again, and the switcher's fades shared, where this drew the strip's own.
- **`hooks/use-said-news.ts`**, **`hooks/use-switch-focus.ts`**, **`hooks/use-edge-fades.ts`**: what
  the live line says; choice 5, a link's click noting this page's character in `sessionStorage` and
  the next page's strip focusing its link to it once, as it mounts, every access in `try`/`catch`
  (focus is lost, nothing else, where storage is blocked); the fades' measure, from the prototype's
  `ResizeObserver`, over `useRowFades` (`src/hooks/use-row-fades.ts`), the creature switcher's
  measure moved to shared scope. Changed on 2026-12-11 to match the build: the switcher's measure
  shared, where this measured the strip alone.
- **`components/loan-confirm/loan-confirm.tsx`** (`'use client'`): a `ConfirmModal`
  (`src/components/modal/confirm-modal.tsx:13-74`) with `focusCancel`, for Give back here ("Give
  back {name}?", "You stop playing {name}. Your Gamemaster can lend {name} to you again.", confirm
  "Give back"); `owner` adds Take back's words.

### `src/constants/pills.ts` (new)

`GM_PILL` moves here from `src/features/table/constants.ts:10-11`, unchanged, as the characters
list now draws it too; its two importers (`table-header.tsx:18`, `game-table-skeleton.tsx:25`)
change their import line.

### The table

- **`GameTableProps`** (`src/features/table/types.ts:26-60`) gains `giveBack` (the lent page's
  `() => Promise<void>`, bound with the loan and the way back; its presence marks the page lent),
  optional, documented as the others are. Where the guest goes after is the action's, so the table
  needs nothing more.
- **`game-table.tsx`:** `AlsoPlaying` between the header (`:258-269`) and the notices
  (`:270-278`); `lent` to the header; the cog's loan entry, `{ line, label, onOpen }`, built by a
  local `use-loan-entry.ts` (new, beside the component) that also holds which confirm is open and
  draws `LoanConfirm`, whose confirm awaits `giveBack`. The strip's element is held as the header's
  is (`:113-114`, `setHeader`): `AlsoPlaying` takes a `ref`, set on its `nav`, drawn only with
  links, and `GameTable` passes `strip ?? header` where it passes `header` now, to `CreatureSheets`
  (`:177`) and `TurnToast` (`:320`), so the roll and turn toasts start below the strip, not over
  it.
- **`GameTableSkeleton`** (`game-table-skeleton.tsx:54-57`) gains `lent?: boolean`, which the
  character page passes from `seat.guest`, known before the table: the name with its "Lent" pill
  as `gm` draws its own (`:71-75`), no Delete's slot (`:92`), and under the header a block the
  strip's height in `LOAN_STRIP`, so the lent page doesn't move as it loads. On the guest's own
  page the strip waits on the view, so it still comes in after the skeleton (Risks).
- **`src/features/table/components/taken-back/taken-back.tsx`** (new, P8), a server component beside
  `NoCampaign`, whose block it draws, and in the table's feature as it draws the table's header bar;
  its words are `src/features/loans/constants.ts`'. First the header, as the prototype keeps it "but
  for the pill and Live": `TableHeader`'s bar (`TABLE_HEADER_BAR`,
  `src/features/table/constants.ts:24`; `table-header.tsx:70`) with the back arrow to All characters
  (`:72-84`), the lent character's name as the page's `h1` (`TABLE_NAME`) and `FullscreenButton`
  (`:138`). Not its class line (`subtitle`, `:117`) nor Help (`:128-137`): both read the seat's
  sheet and view, which a page with no seat hasn't (Calls). Then, drawn as `NoCampaign` with an
  `Undo2`, its heading an `h2` that takes focus as it mounts (`taken-back-heading.tsx`,
  `'use client'`, beside it): "{name} was taken back"; "{name}'s player took {name} back, so you no
  longer play {name}. Rolls you sent that hadn't reached the game yet were dropped.", or "Your
  Gamemaster took {name} back, …"; the link "Back to {own}". Changed on 2026-12-11 to match the
  build: the heading focused, as the page comes in place of the table when the poll refreshes it,
  which no change of address announces, the table's controls gone with focus in them.
- **`TableHeader`:** `lent?: boolean`; where set, the name and a pill in `GM_NAME_PAIR`, as at the
  Gamemaster's seat (`:89-104`): "Lent" with an `sr-only` " to you". Delete isn't drawn, as
  `deleteCharacter` isn't passed (`:139`). The back arrow stays All characters.
- **The cog:** `SheetSettings` gains `loan?: { line: string; label: string; onOpen: () => void }`
  (`sheet-settings/types.ts`), drawn where Configure Magical Cookbook is (`:171-190`), above it
  where both are: the line in `text-xs text-text-secondary`, then the button with `Undo2`, the cog
  focused and the settings closed before it opens the confirm, as the cookbook's does. The button's
  classes, the cookbook's (`:184`), become `COG_ACTION` in `sheet-settings/constants.ts`, shared by
  both. `loan` is plumbed as `cookbook` is: `GameTable` to `CreatureSheets` (`:170`), to
  `CharacterPane` (`:81`, undefined on a companion's pane as at `:163`), to `paneSettings`
  (`utils.ts:194-240`). At the lent page: "{name} is lent to you." and "Give back {name}"; and the
  same under why there's no sheet while the sheet hasn't arrived, drawn by `NoSheet` as it draws the
  cookbook's, from a slot of its own, `noSheetLoan` (`CreatureSheets`), which holds the guest's Give
  back alone, the absent player's Take back being in the line under the header already (`owner`'s).
  Changed on 2026-12-11 to match the build: Give back under why there's no sheet, where with no
  sheet there was no cog to give it back from; and where the sheet comes while it asks, focus goes
  to the cog once it closes, its button gone with that view.

### The characters list

- **`CharacterChoices`** (`character-choices.tsx:9-21`): the rows `listCharacters` now gives
  (`ListedCharacter`, `loans`, its `held` rows each a `HeldLoan` with the loan's id), and
  `giveBack={giveBackAction}`.
- **`CharacterList`** (`character-list.tsx:15-60`): its rows by `listRows(characters)` (new
  `character-list/utils.ts`, pure, tested): each of the user's own characters, then those held
  through it, by name (choice 13). An own row's link gains the id `characterLinkId(id)`.
- **`lent-row.tsx`** (new): the row as the prototype draws it: the link with the avatar, the name
  and the "Lent" pill (`GM_PILL`, `sr-only` " to you"), the line "{campaign} · {host}" as any row's,
  the chevron; no Delete; under it, in `LOAN_STRIP`, "Lent to you by your Gamemaster." and Give
  back, `aria-describedby` the line. Give back is **`give-back-button.tsx`** (new,
  `'use client'`): `LoanConfirm`, whose confirm calls `giveBack(id, loanId)` with the loan the row
  was drawn for, then focus to the own character's link once the row has gone.
- **Types:** `CharacterListProps` (`character-list/types.ts:3-6`) takes `ListedCharacter[]` and
  `giveBack`.

### Not changed

The Gamemaster's pages; the invite page; Help (`help`'s); the absent player's own pages
(`owner`'s). The lent page's Help is the player's, "In this game" saying the guest's own typed
switch, as the view says it.

### Commits, in order

1. `refactor: the GM pill and askedWords in shared scope (item 107)`: the two moves alone.
2. `feat(characters): a guest opens a lent character's page and party sheet (item 107)`: the two
   pages on the seat, `CharacterTable`'s chat and dice bindings, the header's pill and the
   skeleton's, with the routes golden's entries below.
3. `feat(loans): the Also playing strip and its news (item 107)`: with the toasts below it.
4. `feat(loans): Give back in the cog and the taken-back page (item 107)`: `giveBackAndLeave`, the
   `giveBack` prop and binding, `TakenBack` and the page's `loanEnd`.
5. `feat(characters): a lent character in the guest's list (item 107)`: with `giveBackAction`.

Each passes Jest, `tsc` and ESLint alone, and ends with the batch's two attribution lines.

## Protocol and older versions

None.

## Authorization

Every request the lent page makes is a route under `/api/characters/<id>/`, each resolving its
seat by `getPlayerSeat` with the signed-in user (`loans`). The page itself resolves the same seat
on the server before it renders anything. `giveBackAndLeave`, `giveBackAction`,
`markLentChatReadUpTo` and `setLentManualDice` each check the user, ask `areIds` of every id they
were handed, and scope their write by the guest character's `userId`; the two Give backs end only
the loan they name. `loanEnd` is read only for the signed-in user's own guest characters.

## Calls made in planning

- **P8 is a page of its own** in the character page's place once there's no seat and a take back
  is remembered, not a state of the live table: the poll's 404 refreshes into it, and a reload
  shows it again.
- **P8's header keeps the back arrow, the name and Full screen, without the class line and Help.**
  The prototype keeps the header "but for the pill and Live"; its class line and Help are left out
  here, as both read the seat's sheet and view, and a page with no seat has neither. The name is
  the page's `h1` as on the table, and P8's own heading an `h2`. An Open point in README.md.
- **`TakenBack` is the table's,** beside `NoCampaign`, as it draws the table's header bar and that
  block; only its words are the loans feature's.
- **Give back leaves by the action's `redirect`,** replacing the lent page's address, as Delete
  leaves by `deleteCharacterAndLeave`'s; the table holds no way back of its own. Changed on
  2026-12-11 to match the build: focus after it is left to Next's navigation, where the prototype
  put it on the guest's own page, on the switch's place, else its heading; `useSwitchFocus` takes
  only a note a strip's link leaves, and Give back leaves none (ROADMAP.md's item 173).
- **"…hadn't reached the game yet"** in P8's words, for the reason `lend`'s Calls give.
- **Give back's words drop "Thorin's player or"**: only the Gamemaster lends now (the owner's answer
  to 8).
- **The guest's own character is "Your character"** on the lent page's strip, and is first.
- **A loan ended by a delete or a removal** leaves the lent page not found, as `loans` remembers no
  such end.

## Questions for the owner

None.

## Tests

### Jest, colocated

- **`src/features/loans/utils.test.ts`** (new), table-driven: each word, the order of the news, the
  label's commas and lower case, a name ending in "s".
- **`also-playing.test.tsx`** (new): the links, their names and hrefs; tinted with news; the live
  line silent on the first draw, saying a new ask once, silent as news goes, saying a link gone; one
  link's name width, several's; choice 5's focus from a stored id, and nothing thrown with
  `sessionStorage` throwing.
- **`loan-confirm.test.tsx`** and **`taken-back.test.tsx`** (new): the words; Cancel focused; P8's
  two ways and its link.
- **`sheet-settings.test.tsx`** (exists): the loan entry's line and button, above the cookbook's;
  the cog focused and the settings closed as it opens.
- **`character-list.test.tsx`** (exists) and **`character-list/utils.test.ts`** (new): the order;
  the lent row's pill, line, Give back, no Delete; focus after.
- **`game-table-skeleton.test.tsx`** (exists): `lent`'s pill, no Delete's slot and the strip's
  room.
- **`src/app/characters/actions.test.ts`** (exists): each action's `areIds` refusal before any data
  call; `giveBackAndLeave`'s scope and its `redirect` with `RedirectType.replace`, whether or not
  the loan was there; `giveBackAction`'s scope and `refresh()`.
- **`src/app/characters/[id]/page.test.tsx`** (exists; it mocks `getCharacter`, `:34`, and uses
  the real `playerSeat`, `:15`): mocks `getPlayerSeat` instead, `characterOf` kept real by
  `jest.requireActual` as `page-loading` keeps `playerSeat`, and `loanEnd` (`@/db/loans`); a seat
  renders the table; a guest's seat binds the lent actions and the skeleton's `lent`; no seat and a
  take back remembered renders P8; neither, not found.
- **`src/app/characters/[id]/party/[group]/page.test.tsx`** (exists; it mocks `getCharacter`,
  `:17`): mocks `getPlayerSeat` instead, and a guest's seat opens the party sheet.
- **`src/app/characters/page.test.tsx`** (exists; it mocks `listCharacters`): its rows gain
  `held: []`, as `ListedCharacter` has it.
- **`src/__tests__/page-loading.integration.test.tsx`** (exists; its mocks at `:44-71`):
  `@/db/seats` mocked with `getPlayerSeat` beside `getGmSeat` (`:55-58`), `characterOf` kept real
  as `playerSeat` is; `@/db/loans` with `loanEnd`; the actions' mock gains `giveBackAndLeave`,
  `giveBackAction`, `markLentChatReadUpTo` and `setLentManualDice`. The character page's calls
  before its skeleton become `requireUser` then `getPlayerSeat`, and it is not found where there's
  no seat and no `loanEnd`. `owner` adds its action after.
- **The routes golden** (`src/__tests__/golden/routes.golden.test.ts` and its `.snap`), changed on
  purpose as `loans` says: at commit 2, "pages for the Gamemaster" and "pages for someone else",
  where the character page and the party page, their titles and pages alike, gain the seat's
  `characterLoan.findFirst`; at commit 4, the character page's also gain
  `characterLoanEnd.findFirst`. "Pages for the player" are `loans`' (its commit 3).

### Integration

**`src/features/table/__tests__/game-table.loans.integration.test.tsx`** (new, named as its
neighbours are): `GameTable` at a guest's seat with a view holding `alsoPlaying`: the strip, the
header's pill and its `sr-only` words, no Delete, the cog's Give back and no cookbook, the confirm,
and the bound `giveBack` called once on it; a roll's toast anchored below the strip; then the same
view without the link, saying it was taken back. A few cases: the units hold the branches. `owner`
adds its own to the file.

### The e2e

`guests` parts G2 to G5 and G9, and the taken-back pages in G7 and G8 (e2e.md).

## To check at the table

README.md's checks 1, 2, 4 and 6.

## Risks

- **The strip comes in late on the guest's own page:** the skeleton there can't know a loan is
  held until the view is read, so the strip appears under the header after it, pushing the page
  down once. The lent page knows from its seat and keeps the room. Reserving room on every page of
  a player in a campaign was weighed and left: most never hold a loan.
- **A long name on a phone:** the prototype's fit checks at 390 and 360 with "Thorin Oakenshield"
  hold the strip's one link and the pill; a reviewer looks at the e2e's phone screenshots.
- **`sessionStorage` shared by two tabs of one browser** could focus a link once in the wrong tab;
  only focus moves.

## Overlaps with the other areas

- **`owner`** lands after this area and adds to its pieces: Take back's words in `LoanConfirm`, the
  absent player's cog entry through the same `loan` slot, but not through `noSheetLoan`, which stays
  the guest's alone, and its strip under an own row in `CharacterList`. It adds the `takeBack`
  binding beside this area's in `CharacterTable` and `CharacterChoices`. Changed on 2026-12-11 to
  match the build.
- **`loans`** lands first and changes the routes golden before this area does (its commits 2
  and 3, then this area's 2 and 4).
- **`owner`** also adds its action to `page-loading.integration.test.tsx`'s mock, after this area.
- **`help`** shares no file. **`lend`** shares none either.

## Size

**L.** Two pages and a party page moved onto the seat, a new feature of three components and
three hooks, the taken-back page, the header's pill and the skeleton's, the strip's ref for the
toasts, the cog's slot plumbed through four files, the list's order and row, two small moves to
shared scope, about 55 Jest cases, the golden's entries and one integration file.
