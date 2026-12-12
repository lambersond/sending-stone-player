# Batch 17, `loans`: a loan, its guest's seat and its ends (item 107)

Planned on 2026-12-10 (Eastern), from the app at 8786ad0 (its main once batch 16 merged) and the
module at 60b3af0 (its main, module 0.60.0), read only: nothing was built, no `.env` was opened and
no session or user row was read from any database. Cited lines are the app's at 8786ad0. The app's
alone: nothing in the module, its stand-ins, its harness or `PROTOCOL.md` changes. This area lays
the ground the other four build on: the table, the guest's seat, every access check, how a loan
ends and what each seat's view says of loans. It draws nothing; `lend`, `guest`, `owner` and `help`
draw it.

## The item

- **Item 107, guest access** (ROADMAP.md:859-911): a player who can't come at all has another
  player run their character's sheet, without moving back and forth and without the Gamemaster
  taking it from its own player.
- **As the owner settled it on 2026-12-10** (README.md, "The design as decided"): only the
  Gamemaster lends, from the campaign page; the guest is another player already playing a character
  in the same campaign, never the Gamemaster; one guest per character, a guest may hold several;
  the guest sees and does everything the character's player can, with no gates; Foundry and the
  module are unchanged, rolls made as the character's own player's; a loan ends only when taken
  back (by its player or the Gamemaster) or given back (by the guest), or when what it stands on
  goes; rolls still on their way are dropped as it ends; the guest has their own chat-read place
  and typed-dice switch; the character counts as at the table while either of the guest's pages is
  open.

## What happens now

- **One player per character.** `@@unique([campaignId, actorId], name: "campaignActor")` on
  `Character` (`prisma/schema.prisma:193`). A player's `Character` holds its chat-read place
  (`chatReadAt`, `:176`), its typed-dice switch (`manualDice`, `:183`) and whether its page is open
  (`tableSeenAt`, `:180`, comment `:177-179`).
- **Every player route finds its seat through the player's own `Character`.** `getPlayerSeat`
  (`src/db/seats.ts:33-39`) is `getCharacter(userId, characterId)` (`src/db/characters.ts:44-53`),
  then `playerSeat` (`seats.ts:14-27`). Its callers: the table, rolls, a roll and texts routes under
  `src/app/api/characters/[id]/` (`table/route.ts:18`, `rolls/route.ts:19`,
  `rolls/[roll]/route.ts:13`, `texts/[hash]/route.ts:19`), the companion seats
  (`src/lib/routes/companion-routes.ts:36`, `:66`), the party seat (`party-routes.ts:30`) and the
  notes seat (`notes-routes.ts:96`). `seatAnswer` (`seat-resolver.ts:15-26`) answers 401 signed
  out and 404 with no seat. The cookbook route (`api/characters/[id]/cookbook/route.ts:11-20`) and
  both pages (`src/app/characters/[id]/page.tsx:9-12`, `party/[group]/page.tsx:27-40`) call
  `getCharacter` themselves.
- **A seat's rows are its character's.** `holdCommand` (`src/db/commands.ts:117-139`) is the one
  place a `RollRequest` is written (its callers: `createCommand`, `commands.ts:217`;
  `transfers.ts:156`; `roll-requests.ts:190`), with `characterId`, `role` and `requestedById`.
  `madeBy` (`commands.ts:37-48`) scopes a player's limits, clashes and history by `characterId`.
  `toCommand` sends `by: "gm"` only for the Gamemaster's seat, so the module's `authorFor`
  (`scripts/command-rolls.mjs:2021-2026`) makes a player's command as the character's assigned
  player.
- **What a seat sees is its actor's.** Whispers by `readers` holding the actor
  (`src/db/table.ts:476-488`), the Gamemaster's rolls shown to its player by actor (`gmRollsOf`,
  `:61-72`), prompts by actor (`heldPrompts`, `:236-262`), its journal by actor. So a second seat on
  the same character sees everything its player sees, with no change.
- **A page is open** while its player's poll notes it: `tableResponse`
  (`src/lib/routes/seat-routes.ts:54-63`) calls `noteTableOpen(characterId)`
  (`src/db/roll-requests.ts:804-818`), and `openActorIds` (`:824-839`) tells the module whose
  answers to wait for.
- **A page sees a change** by `Campaign.version`: the poll answers 204 while it's unchanged
  (`seat-routes.ts:65-101`). The owner-checked precedent for a change that bumps it in one step is
  `clearCampaignChat` (`src/db/chat.ts:33-50`).
- **What goes with a character:** `deleteCharacter` (`characters.ts:131-139`) and `removePlayer`
  (`src/db/campaigns.ts:360-373`) delete the `Character`; `removeCampaign` (`:376-384`) deletes the
  campaign, its characters kept with `campaignId` set null (`schema.prisma:171-172`);
  `chooseCharacter` (`characters.ts:98-128`) gives a character an actor, ending its cookbook link
  for any other actor in the same step (`:114-122`).

## The plan

### At the table

Nothing is seen of this area alone. Once the others draw it: the Gamemaster lends Thorin (Alice
Adventurer's) to Bob, who plays Vex; Bob opens Thorin's own page, `/characters/<Thorin's id>`, and
everything on it works as it does for Alice, Bob's rolls made in Foundry as Alice's; the chat-read
place and typed-dice switch there are Bob's own; while either of Bob's pages is open, Thorin and Vex
both count as at the table; and the moment Thorin is taken back or given back, Bob's rolls not yet
fetched by Foundry are gone and the Thorin page answers Bob not found, or says who took Thorin back.

### `prisma/schema.prisma`

- **`CharacterLoan`** (new, `@@map("character_loan")`), after `Character`:
  - `id` cuid; `campaignId` with `campaign Campaign @relation(..., onDelete: Cascade)`;
  - `characterId String @unique`, `character Character @relation("lent", ..., onDelete: Cascade)`:
    one guest at a time;
  - `actorId String`: the actor lent, which the seat checks still is the character's;
  - `guestCharacterId String`, with `guestCharacter Character @relation("guest", ...)` and
    `onDelete: Cascade`: the guest's own character in the campaign, through which they hold it;
  - `chatReadAt DateTime?`, `manualDice Boolean @default(false)`: the guest's own place and switch;
  - `createdAt`, `updatedAt`; `rollRequests RollRequest[]`;
  - `@@index([guestCharacterId])`, for the guest's links and the cascade from their character.
  - No `endedAt`, no lender and no end time: a loan ends by being deleted, and only the Gamemaster
    lends.
- **`CharacterLoanEnd`** (new, `@@map("character_loan_end")`): who took a character back from a
  guest, for the guest's page to say so (`guest`'s P8). `id`; `characterId` and `guestCharacterId`,
  each a `Character` relation (`"loanEnded"`, `"loanEndedGuest"`) with `onDelete: Cascade`;
  `byGm Boolean`; `endedAt DateTime @default(now())`;
  `@@unique([characterId, guestCharacterId])`; `@@index([guestCharacterId])`. Written only by a take
  back; deleted when the same pair is lent again; gone with either character. Access never reads it.
- **`RollRequest.loanId String?`** with `loan CharacterLoan? @relation(..., onDelete: Cascade)` and
  `@@index([loanId])`, beside `:515-518`: set on a guest's rows, so that every way a loan ends drops
  the rows still on their way, and a row written after its loan has gone fails. Every end first
  detaches the rows Foundry has (`loanEndSteps`, below), so the cascade drops only those pending;
  one that missed the detach would lose history, never make a roll after its loan.
- **Back-relations:** `Character` gains `loan CharacterLoan? @relation("lent")`,
  `loansHeld CharacterLoan[] @relation("guest")` and the two to `CharacterLoanEnd`; `Campaign`
  gains `loans CharacterLoan[]` beside `cookbookDishes` (`:365`). Each comment says what it is, in
  the file's way.

### `prisma/migrations/<build day>090000_character_loans/migration.sql` (new)

One migration after `20261202090000_restores_uses`, in `20261110120000_dice_asks`'s form: each
header Prisma writes (`-- CreateTable`, `-- AlterTable` for `roll_request`'s added column, as
`20261202090000_restores_uses` has it, `-- CreateIndex` and `-- AddForeignKey`) followed by a `-- `
line saying why. It creates both tables, their unique and plain indexes and foreign keys (named
`<table>_<column>_fkey`, `ON DELETE CASCADE ON UPDATE CASCADE`), adds `roll_request.loanId` with its
index and key. No backfill: no loan exists. It must be exactly the schema, as the deploy runs
`prisma migrate deploy && prisma db push` (`package.json:8`, `:24`) and the e2e only
`migrate deploy` (`e2e/reset-db.sh:10`): no SQL-only index, no partial index. The steps, in order,
before any code uses the new models: the schema; the migration written by `prisma migrate diff`
from the migrations to the schema (`--from-migrations prisma/migrations`,
`--to-schema-datamodel prisma/schema.prisma`, `--script`, with a shadow database) into its
`migration.sql`, the comments then added by hand; `prisma generate`, so the client has
`characterLoan`, `characterLoanEnd` and `loanId`; and the same diff run again, empty.

### `src/types/character.ts`

`SheetSeat` (`:26-46`) gains, beside `companion`:

```ts
/**
 * At a character lent to the seat's user (item 107): the loan, and the guest's own character in
 * the campaign it's held through, whose page the lent one's strip goes back to.
 */
guest?: {
  loanId: string
  via: { id: string; name: string; actorId: string; manualDice: boolean }
}
```

`role` stays `'player'`, `characterId` is the lent character's, `userId` the guest's,
`chatReadAt` and `manualDice` the loan's. `SeatRole` (`src/types/seats.ts:5`) and `TableSeat`
(`src/types/character.ts:53`) are unchanged: the page's key stays the character's id (`seatOf`,
`src/features/table/components/game-table/utils.ts:11-20`).

### `src/types/loans.ts` (new)

The loans' types that more than one layer reads: `LinkNews` (`{ kind: 'turn' }` or
`{ kind: 'ask'; label?: string; dice?: true }`); `AlsoLink` (`characterId`, `name`,
`status: 'own' | 'lent'`, `news: LinkNews[]`); `LoanEnd` (`name`, `byGm`, `back: { id, name }`);
`LentTo` (`loanId` and `name`, the guest's character's: what a Take back shows and sends back, so
that it ends that loan and no other); `HeldLoan` (the loan's `id` with the lent character's list
fields) and `ListedCharacter` (a characters-list row: a `Character` with `lentTo?: LentTo` and
`held: HeldLoan[]`); `LendOffer` (a guest the Gamemaster's form offers: `characterId`, `player`,
`character`, and `holds`, what it plays for others already); and `LendRefusal`
(`'lent' | 'guest-gone' | 'gone'`). `src/types/table.ts`'s `TableView` gains two optional fields,
each documented: `alsoPlaying?: AlsoLink[]` (the strip's links) and `lentTo?: LentTo` (at the
absent player's own seat).

### `src/db/taken.ts`

Beside `isTaken` (`:9-14`), **`goneKey(error)`**: for a key the database no longer holds (Prisma's
P2003), the name of the foreign key a write found gone; else `undefined`. The engine puts it in the
error's `meta.field_name`, P2003's one field, worded `` constraint: `<name>` `` for a Postgres key,
so `goneKey` gives the name within the backticks and its callers compare it whole
(`roll_request_loanId_fkey`). That field and wording are read from the installed 6.19.3, not yet
seen from a database: its engine (`node_modules/.prisma/client/libquery_engine-*.so.node`) holds the
words `` constraint: ` `` and `Foreign key constraint violated on the `, as the client's runtime
renders a constraint (`ro` in `node_modules/@prisma/client/runtime/client.js`), and no `(index)`,
the older engines' `<name> (index)`. So the `loans` builder checks them once against a real Postgres
before writing `goneKey`: in the lane's scratch database after the migration and seed
(`e2e/reset-db.sh`), a `rollRequest.create` through Prisma with the seed's `seedlonelymountain` and
`seedthorin` (`e2e/seed.sql:19-29`) and an unknown `loanId`, keeping its error's `code` and `meta`.
`goneKey` reads the shape that gives, and `taken.test.ts`'s P2003 case is built with that `meta`
exactly. Its header comment (`:3-4`) gains the refusal of a key gone. `loans.ts` and `commands.ts`
read it.

### `src/db/loans.ts` (new)

The loans' persistence, server-only, imported by `seats.ts`, `table.ts`, `characters.ts`,
`campaigns.ts` and the two actions files; it imports none of them (`isTaken` and `goneKey`,
`src/db/taken.ts`, and `prisma` only), so the lent character's fields are written out in it as
`characters.ts:11-21` has them, with no loop.

- **`loanEndSteps(db, where)`**: the writes every end of a loan makes before the loan goes, for the
  caller's transaction, so that each way it ends keeps the same rules: `db.rollRequest.updateMany`
  detaching the matching loans' rows Foundry has (`loan: { is: where }`, `status` not `pending`:
  `loanId: null`), so they stay the character's history; and `db.campaign.updateMany` bumping the
  version of the campaign with such a loan (`loans: { some: where }`), so the pages polling it see
  the end. Where no loan matches, neither changes a row. It returns the two calls un-awaited, for
  the caller to put in its array or await. `db` is a `Tx` (`src/db/types.ts:249`), the client the
  caller's transaction writes through, as `closePrompt` takes one
  (`src/db/campaign-events.ts:876-887`, given `prisma` at `src/db/roll-requests.ts:699` and `tx`
  at `campaign-events.ts:218`): `prisma` in the array transactions of `chooseCharacter`,
  `deleteCharacter` and `removePlayer`; the interactive transaction's `tx` in the take backs and
  the give back, so that their detach, bump and delete commit or fail together.

- **`heldLoan(userId, characterId)`**: the loan of `characterId` held through a character of the
  user's: `characterLoan.findFirst` where `characterId` and
  `guestCharacter: { is: { userId } }`, selecting the loan's `id`, `campaignId`, `actorId`,
  `chatReadAt`, `manualDice`, the lent character's fields (`characters.ts:11-21`'s select) and the
  guest character's `id`, `name`, `campaignId`, `actorId`, `manualDice`. One query; the unique
  `characterId` finds at most one row.
- **`lendCharacter(ownerId, campaignId, characterId, guestCharacterId)`**: `true` or a
  `LendRefusal`. In one interactive transaction, as `clearCampaignChat` is:
  1. the campaign, `where: { id: campaignId, ownerId }`, with its roster; none is `'gone'`;
  2. the lent character: in the campaign, with an actor in the roster, its player not the
     campaign's owner; else `'gone'`;
  3. the guest's character: in the campaign, with an actor, its user neither the campaign's owner
     nor the lent character's player, and not the lent character; else `'guest-gone'`;
  4. `characterLoanEnd.deleteMany` for the pair, then `characterLoan.create` with the lent
     character's `actorId`; a P2002 on `characterId` (`isTaken`) is `'lent'`; a P2003 (`goneKey`)
     on `character_loan_guestCharacterId_fkey` is `'guest-gone'`, and on
     `character_loan_characterId_fkey` or `character_loan_campaignId_fkey` `'gone'`: a removal or
     delete committed between steps 2 and 3's reads and the create;
  5. `campaign.update({ version: { increment: 1 } })`.

  A player whose own character is lent out may still be the guest (choice 17). The Gamemaster's
  own characters are neither lent nor offered (Calls made in planning).

- **`takeBackAsPlayer(userId, characterId, loanId)`** and
  **`takeBackAsGm(ownerId, campaignId, characterId, loanId)`**: whether a loan was ended. Each runs
  in one interactive transaction, as `lendCharacter` does, making every read and write on its `tx`.
  It finds the loan `where: { id: loanId, characterId, ... }`, scoped by the character's `userId`,
  or by `campaign: { is: { ownerId } }` and `campaignId`: the loan the page showed, never whichever
  holds the character now, so a take back confirmed on a page left stale by a second tab or
  another's take back and lend ends nothing. Where none matches it ends nothing and returns `false`.
  Else it awaits `loanEndSteps(tx, { id: loanId })`'s two calls, so its rows Foundry has stay the
  character's history and the campaign's version is bumped; deletes the loan by its `id`, which
  drops the rows still pending with it; and upserts the `CharacterLoanEnd` of the pair with `byGm`.
- **`giveBack(userId, characterId, loanId)`**: the same, scoped by
  `guestCharacter: { is: { userId } }`, writing no `CharacterLoanEnd`.
- **`loanEnd(userId, characterId)`**: the `CharacterLoanEnd` of `characterId` whose guest
  character is the user's, newest first, as a `LoanEnd`: the lent character's name, `byGm`, and the
  guest's character's id and name to go back to. Read only where the page finds no seat.
- **`markLoanChatRead(userId, characterId, readAt)`** and
  **`setLoanManualDice(userId, characterId, on)`** (the actions that call them are named apart,
  below): the guest's own place and switch, as
  `markChatRead` (`characters.ts:148-161`, forward only) and `setCharacterManualDice` (`:164-173`)
  are the player's: one `updateMany` each, where `characterId` and
  `guestCharacter: { is: { userId } }`.
- **`seatLoans(seat)`**: what a player seat's view says of loans, for `getTableView`. Through
  `seat.guest?.via.id ?? seat.characterId`, one `characterLoan.findMany` where
  `guestCharacterId` is it or, at the player's own seat, `characterId` is theirs, with each
  character's `id`, `name`, `actorId` and the loan's `id` and `manualDice`. Gives the links (below)
  and, at the player's own seat, `lentTo`, the loan's `id` and the guest character's name. None for
  the Gamemaster's seat or a companion's.
- **`listLoans(userId)`**, for the characters list: folded into `listCharacters` instead
  (`characters.ts`, below), so the list stays one query.

### `src/db/seats.ts`

- **`getPlayerSeat`** (`:33-39`) falls back to a loan where the user has no such `Character`:
  `getCharacter` first, as now; then `heldLoan(userId, characterId)`, made a seat by `loanSeat`
  only while the loan's `campaignId`, the lent character's `campaignId` and the guest character's
  `campaignId` are the same and set, and the lent character's `actorId` is the loan's. Else
  `undefined`, so `seatAnswer` answers 404. One hop: a guest can never reach a character through
  one lent to them.
- **`loanSeat(loan, userId)`** (not exported): the seat as `SheetSeat` above.
- **`characterOf(seat)`**: the page's `Character` from a player seat (`id` is `characterId`, the
  rest as the seat has them), so that a lent page renders as its player's does with the loan's
  `chatReadAt` and `manualDice`. Used by `guest`'s page.
- The header comment (`:7-11`) gains the third way: a player at a character lent to them, through
  their own character in its campaign.

### `src/db/characters.ts`

- **`chooseCharacter`** (`:98-128`): its transaction (`:114-122`, an array of writes) also ends the
  character's loan where its `actorId` isn't the new one, beside the cookbook link's line:
  `loanEndSteps(prisma, ...)`'s two calls for it, then `characterLoan.deleteMany` for it, so the
  rows Foundry has stay and the version is bumped only where a loan ends. The page offers a choice
  only to a character with no actor, so this guards a request made by hand.
- **`deleteCharacter`** (`:131-139`): its `deleteMany` becomes the last of an array transaction led
  by `loanEndSteps(prisma, ...)`'s calls for the loans the character is in either way round (lent,
  or held through, each scoped by the user: `characterId` with `character: { is: { userId } }`, or
  `guestCharacterId` with `guestCharacter: { is: { userId } }`). The cascades then end those loans:
  the guest's rows Foundry has made for the lent character stay its history, the campaign's pages
  see the end, and only a lent character's own delete takes its rows, as it takes all its history
  now. Still `count > 0` of the delete.
- **`listCharacters`** (`:35-42`) returns `ListedCharacter`: its select gains the character's loan
  (`loan: { select: { id: true, guestCharacter: { select: { name: true } } } }`) and the loans held
  through it (`loansHeld`, each with its `id` and the lent character's list fields), one query as
  now. `guest` and `owner` draw them (their area plans).
- `markChatRead` and `setCharacterManualDice` are unchanged.

### `src/db/campaigns.ts`

- **`removePlayer`** (`:360-373`): as `deleteCharacter`, its `deleteMany` the last of an array
  transaction led by `loanEndSteps(prisma, ...)`'s calls for the loans the character is in either
  way round, scoped by the campaign the user owns (`campaignId`, `campaign: { is: { ownerId } }`).
  `lend` then widens `listOwnedCampaigns` in the same file, after this area lands.
- `removeCampaign` (`:376-384`) is unchanged: the campaign's loans and every roll of it go with it
  through the existing cascades (`CharacterLoan.campaign`, `RollRequest.campaign`).

### `src/db/commands.ts`

- **`holdCommand`** (`:117-139`) writes `loanId: seat.guest.loanId` with the rest at a guest's seat
  alone (spread in only where `seat.guest` is set), so a player's and the Gamemaster's rows are
  written exactly as now. A P2003 (`goneKey`) on `roll_request_loanId_fkey` (the loan ended between
  the seat's read and the write) answers `{ status: 409, reason: 'unavailable' }`, the refusal its
  callers already pass on for a campaign gone; the page's next poll then finds no seat.
- `madeBy`, `seatBusy` and `createCommand` are unchanged: a guest's rows are the character's, its
  limits and clashes shared with its player.

### `src/db/roll-requests.ts`

- **`noteTableOpen`** (`:804-818`) notes the seat's character and every character held through it
  in one `updateMany`. Its `where` already holds an `OR`, the throttle's (`:810-814`), so the scope
  and the throttle are joined by `AND`, neither overwriting the other:
  `where: { AND: [scope, { OR: <the throttle, as now> }] }`, the scope being
  `{ OR: [{ id }, { loan: { is: { guestCharacterId: id } } }] }`. Its in-memory throttle (`:806`)
  is keyed as now. `tableResponse` (`seat-routes.ts:54-63`) passes
  `seat.guest?.via.id ?? characterId`, so either of the guest's pages notes both their own character
  and every character lent to them through it (Calls made in planning). `openActorIds` is unchanged.

### `src/db/table.ts`

- **`getTableView`** (`:330-427`), at a player seat that isn't a companion's, adds `alsoPlaying` and
  `lentTo` from `seatLoans(seat)` and the news of each link: its turn from the combats `readTable`
  reads already (`:489-493`), read as `encountersOf` (`:304-328`) reads whose turn it is, as the
  seat sees it; its saves asked and its game's dice asked, read for all the links' actors in one
  `rollPrompt` and one `diceAsk` query, while the campaign takes prompts and each link's own typed
  switch shows dice asks (`viewDiceAsks`, `src/db/dice-asks.ts:121`), turned into words' data by
  `companionAsks` (`src/utils/companion-asks.ts:23`) as a companion's are. No query at all where the
  seat has no loans either way, which `seatLoans`' one query says. Every way a loan begins or ends
  bumps `Campaign.version` (the lend's step 5; `loanEndSteps` for each end: the take backs, the give
  back, a delete or a removal that ends one by cascade, and an actor changed), so the 204 rule
  (`seat-routes.ts:65-101`) holds; `removeCampaign` leaves no page to poll the campaign.
- **The links:** at the guest's own character's page, one per character held through it, `'lent'`,
  by name; at a lent page, the guest's own character first, `'own'`, then the others held through
  it, `'lent'`.

### `src/utils/loans.ts` (new)

Pure, server-side, colocated `loans.test.ts`:

- **`lendOffers(players, row, ownerId)`**: whom Lend offers on a row (`lend`'s plan): none on a row
  whose player is the owner; else every other player's character in the campaign with an actor,
  not the owner's and not the row's player's, each with the characters it already holds; sorted by
  account name, then character name.
- **`linkNews(link, combats, asked, now)`**: a link's news, its asks then its turn.
- **`orderedLinks(links, seat)`**: the strip's order above.
- **`areIds(...values)`**: whether every value a client sent as an id is a non-empty string. The
  loans' actions ask it first, so that nothing but a string reaches a Prisma `where`, where an
  object such as `{ not: '' }` would be read as a filter.

### `src/app/characters/actions.ts`

- **`markLentChatReadUpTo(characterId, readAt)`** and **`setLentManualDice(characterId, on)`**,
  named apart from the data functions they call (`markLoanChatRead`, `setLoanManualDice`), as
  `markChatReadUpTo` (`:98-106`) and `setManualDice` (`:109-116`) are from theirs:
  `requireCheckedUser`; then nothing unless `areIds(characterId)`, `readAt` parsed as
  `markChatReadUpTo` parses it (`:103-104`) and `on` a boolean as `setManualDice` checks it
  (`:114`); then the loan's function scoped by the user. `guest` binds them on the lent page.

### Not changed

- The module, its stand-ins and harness, and `PROTOCOL.md`. `toCommand` sends no `by` for a guest's
  row, as for any player's; `authorFor` makes it as the character's assigned player.
- `SeatRole`, `getGmSeat`, `madeBy`, `openActorIds`, the claim (`claimRollRequests`,
  `roll-requests.ts:518-595`), and every route file: each resolves its seat through `getPlayerSeat`.
- The cookbook route (`api/characters/[id]/cookbook/route.ts:17`) keeps `getCharacter`: its one
  reader, Configure Magical Cookbook, isn't on the lent page (choice 7), so the guest's request is
  answered 404. The dishes' effects and cards on the sheet and in the chat are the character's,
  seen anyway.
- `joinCampaign` and the invite page's "Taken": a lent character stays its player's.

### Commits, in order

1. `feat(loans): character_loan, character_loan_end and roll_request.loanId (item 107)`: schema,
   migration, `src/types/loans.ts`, `SheetSeat.guest`.
2. `feat(loans): a guest's seat, its rows and its ends (item 107)`: `src/db/loans.ts`, `taken.ts`,
   `seats.ts`, `characters.ts`, `campaigns.ts`, `commands.ts`, `roll-requests.ts`, `seat-routes.ts`,
   `src/utils/loans.ts`, the two actions, with their Jest and the routes golden's entries it
   changes (Tests).
3. `feat(loans): each seat's view says its loans (item 107)`: `table.ts` and `TableView`, with
   their Jest and the routes golden's entries it changes.

Each passes Jest, `tsc` and ESLint alone. Each message ends, after a blank line, with the batch's
two attribution lines.

## Protocol and older versions

None. Nothing new is sent to the module or taken from it: a guest's command is a player's command
for the character, as its player's would be, with no sender. The module's every check on it (the
player's switches, `authorFor`, typed dice by the assigned player) reads the character's own
player. An older module gets exactly what it got. The only new state is the app's.

## Calls made in planning

- **The lent page is the character's own address,** `/characters/<id>`, and the guest's seat is
  found by the same `getPlayerSeat`, so every route, the companions', the party's and the notes'
  admit the guest with no route changed, and nothing the guest can do needs a second path. The
  other way, an address of the guest's own (`/characters/<theirs>/lent/<id>`), would touch every
  route and page.
- **The guest's rows carry the character's id,** sharing its limits, clashes and history with its
  player, as one character in the game.
- **Rows Foundry already has stay,** however a loan ends, detached, as the character's history:
  Foundry makes them all the same. Only the rows still pending are dropped, which is what "rolls
  still on their way are dropped" can mean once the game has one. Every end makes the same first
  writes (`loanEndSteps`): a take back, a give back, the guest's character deleted or removed, and
  the lent character's actor changed. Only the lent character's own delete and a campaign removed
  take its rows, with the rest of its history, through the existing character and campaign
  cascades, as they do now.
- **Each end names the loan it ends:** a Take back or a Give back sends the loan's id its page
  showed, and ends nothing where that loan has gone, so a stale page (a second tab, or a take back
  and a new lend in between) never ends a loan its confirm didn't name.
- **Both of the guest's characters count as at the table** while either of the guest's pages is
  open: the decision says the lent one; the guest's own is added, as the strip offers its asks on
  the lent page and the module should wait for the answer the guest can give from there.
- **The Gamemaster's own characters are neither lent nor offered:** item 107 is for a player who
  can't come (ROADMAP.md:859-862), and the Gamemaster, who runs the game, is never the guest. So a
  row the campaign's owner plays has no Lend; the prototype drew no such row.
- **A loan has no lender field:** only the Gamemaster lends, so the lines say "lent by your
  Gamemaster" for every loan.
- **A take back is remembered for the guest's page** in a table of its own, never read by access,
  so that the page can say who took it back (P8) after the poll's 404; a give back or a structural
  end leaves none, and the page is then not found.

## Questions for the owner

None.

## Tests

### Jest, colocated

- **`src/db/loans.test.ts`** (new; `prismaMock`, as `src/db/chat.test.ts` has it): each of
  `lendCharacter`'s refusals (no such campaign of the owner's; the character gone, with no actor in
  the roster or the owner's own; the guest the owner, the character's own player, the character
  itself or out of the campaign; P2002 as `'lent'`; P2003 on the guest's character's key as
  `'guest-gone'` and on the lent character's as `'gone'`), the pair's old end deleted, the version
  bumped in the same transaction; a player whose own character is lent may be the guest. Each end's
  scope (another user's take back or give back ends nothing), its loan by id (a stale take back or
  give back, whose loan was ended and the character lent anew, leaves the newer loan, its rows and
  its guest's page alone and returns `false`), `loanEndSteps` before the delete (the detach of the
  rows not pending, the version bumped), `byGm` as each way writes it, none on a give back; the take
  backs' and the give back's steps and delete made on the transaction's client: `$transaction` run
  with a client of its own, a second `mockDeep<Prisma.TransactionClient>()` (`jest-mock-extended`,
  as `jest.setup.ts:3-6` makes `prismaMock`), whose `rollRequest.updateMany`, `campaign.updateMany`
  and the loan's delete are called while `prismaMock`'s are not (the usual `run(prismaMock)`,
  `chat.test.ts:12`, can't tell the two apart); `markLoanChatRead` forward only; `seatLoans`' query
  at each seat.
- **`src/db/taken.test.ts`** (new; `taken.ts` has none now): `goneKey` for a P2003 built with the
  `meta` the check against Postgres gave (`taken.ts`, above), exactly, giving the key's name;
  `undefined` for a P2002 and any other error.
- **`src/db/seats.test.ts`** (exists): own character first; a loan's seat with the loan's place and
  switch and `guest`; `undefined` where the campaigns differ, the actor moved, the guest character
  has no campaign, or the user isn't the guest; a guest never through a character lent to them.
- **`src/db/characters.test.ts`** (exists): `chooseCharacter` ends a loan of another actor in its
  transaction, its steps first, and leaves one of the same actor; `deleteCharacter`'s transaction,
  `loanEndSteps` for both ways round scoped by the user, then the delete, its `count` still the
  answer; `listCharacters`' select.
- **`src/db/campaigns.test.ts`** (exists): `removePlayer`'s transaction, `loanEndSteps` scoped by
  the campaign the user owns, then the delete, as `deleteCharacter`'s.
- **`src/db/commands.test.ts`** (exists): `holdCommand` writes `loanId` at a guest's seat, and at a
  player's or the Gamemaster's writes the data it writes now, no `loanId` key; P2003 on the loan's
  key answers 409 `unavailable`.
- **`src/db/roll-requests.test.ts`** (exists): `noteTableOpen`'s `updateMany` gets both the scope
  (the character given, and those held through it) and the throttle's `OR`, under one `AND`.
- **`src/db/table.test.ts`** (exists): `alsoPlaying` and
  `lentTo` at each seat; none at the Gamemaster's or a companion's; a link's turn and asks; no
  further query without loans.
- **`src/utils/loans.test.ts`** (new): `lendOffers` table-driven (the owner's row offered nothing,
  the owner left out, the row's player left out, choice 17's player offered, several characters of
  one player, the held list), `linkNews`' order, `orderedLinks`, `areIds` (a non-empty string; an
  empty one, an object such as `{ not: '' }`, a number, `undefined`).
- **`src/app/characters/actions.test.ts`** (exists): each loan action's `requireCheckedUser`, the
  call with the user's id, and nothing called for an id not a string, a `readAt` not a time, or an
  `on` not a boolean.
- **The routes golden** (`src/__tests__/golden/routes.golden.test.ts`, frozen as its header says,
  `:7-10`), changed on purpose (README.md, Tests): its `world()` gains empty `characterLoan` and
  `characterLoanEnd` tables, its code following the app's shape. Commit 2 changes, in
  `__snapshots__/routes.golden.test.ts.snap`, the routes someone else asks at Thorin's player's
  address, each `getPlayerSeat` now asking `characterLoan.findFirst` after its `character.findFirst`
  finds none: "table GET, another's", "rolls POST, another's", "roll GET, another's", "text GET,
  another's", "party GET, another's", "notes GET, another's" and "notes POST, another's", and those
  alone. `noteTableOpen`'s `AND` moves no entry: the `beforeEach` notes Thorin's table at the fixed
  time (`:426`) before it clears the mocks (`:429`), so each test's own poll is throttled
  (`due`, `src/db/roll-requests.ts:806`) before any write, and the snapshot holds no
  `character.updateMany` (each `tableSeenAt` in it is `openActorIds`' read). `roll-requests.test.ts`
  pins the `AND` (above), not the golden. Commit 3 changes "table GET, player", "table GET, player,
  its sheet known" and "pages for the player" (the character page's view, followed into it), each
  with `seatLoans`' `characterLoan.findMany`. Nothing else in the snapshot moves: the rolls a player
  and the Gamemaster send write what they write now, and the signed-out and Gamemaster's routes ask
  nothing new. Each commit's message names the entries it changes.
- **The route tests that mock `@/db/characters` beside the real `@/db/seats`** (the notes', the
  party notes', `src/__tests__/notes-routes-access.integration.test.ts`) and those that mock
  `getCharacter` alone (the rolls', the companions', the party's) are expected to hold as they are:
  the fallback's `characterLoan.findFirst` is answered by the shared `prismaMock`
  (`jest.setup.ts:5-17`) with nothing, so a character not the user's is still 404. The builder runs
  them and names any that changes. Changed on 2026-12-11 to match the build: five suites that call
  `guardNoDb()`, `notes-routes-access` and the rolls, roll, texts and table routes' tests, mock
  `@/db/loans`' `heldLoan` beside `@/db/characters`, as the fallback's read of the shared mock would
  fail their guard; the others hold as they are.

### Integration

One route-level case in `src/app/api/characters/[id]/table/route.test.ts` (exists): a guest's table
poll answers 200 with the lent character's view, then 404 once the loan is gone, through the real
`getPlayerSeat` with `prisma` mocked (`prismaMock`, `src/utils/test-utils-node`, as
`src/db/seats.test.ts` has it). The pages' and components' are the other areas'.

### The e2e

`e2e`'s `guests` suite drives this area end to end (e2e.md): the seat, the rows and the ends.

## Documents

None here: the documents pass writes CHANGELOG's and README's lines for the batch.

## To check at the table

README.md's checks 1, 2 and 5 rest on this area (Foundry's card carrying the absent player's name,
both pages counting as open, a roll on its way dropped).

## Risks

- **The migration and `db push`.** A schema the migration doesn't match passes the e2e (migrate
  only) and is fixed silently by `db push` in production, or the other way round. The empty diff
  after it, run in the lane, is the guard.
- **A guest's poll costs one query more** than a player's (the own `Character` misses first). The
  loan's lookup is by a unique key. Changed on 2026-12-11 to match the build, where this said the
  strip's three queries run only where there are loans: a player's whole table read makes
  `seatLoans`' one `characterLoan.findMany` whether or not it has a loan, and up to two more, for
  its links' open saves and dice asks, only where it has links (the routes golden's "table GET,
  player").
- **The detach and the claim race:** a row claimed between the `updateMany` and the delete is
  deleted though Foundry has it. Foundry makes it all the same, and its result finds no row
  (`recordCommandResult`, `roll-requests.ts:640-641`, then `recordNoteResult`, which ignores an id
  it doesn't know). Rare, and harmless but for the history.
- **Notes on their way aren't dropped:** a journal write the guest made is the journal's, kept, as
  the decision speaks of rolls. (A guest sends no dish: dishes come only from the Magical Recipe
  Book, by a link code only the character's own player makes, `makeCookbookLink`,
  `src/db/cookbook.ts:155-161`.)
- **Two pages acting at once** on one character, its player's and its guest's, share its limits;
  a second tap from either is refused as `moving` or `busy`, as from two devices of one player.

## Overlaps with the other areas

Every other area builds on this one, after it lands: `lend` calls `lendCharacter`, `takeBackAsGm`,
`lendOffers` and `areIds`; `guest` and `owner` read `alsoPlaying`, `lentTo`, `ListedCharacter` and
`loanEnd`, and call `giveBack`, `takeBackAsPlayer`, `areIds` and the loan's two actions. Two files
here are another area's after it: `src/db/campaigns.ts` (with its test), whose `listOwnedCampaigns`
`lend` widens once `removePlayer`'s end has landed; and the routes golden, whose page entries
`guest` changes after this area's.

## Size

**L.** Two tables and a column with their migration, one new data module of about 250 lines, the
seat's fallback, small changes to seven existing data functions (the three structural ends among
them), the view's loans with their news, the golden's entries, and about 50 Jest cases. Its
proofs: a migration diff, and mutations of each scope (`userId` or `ownerId` dropped from a
`where`, the loan's `id` dropped from an end's, the seat's campaign check removed, the detach
removed from a take back and from `removePlayer`) each caught by a named case.
