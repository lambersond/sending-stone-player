# Batch 17: guest access (item 107)

Planned on 2026-12-10 (Eastern), from the app at 8786ad0 and the module at 60b3af0, both mains once
batch 16 was merged that afternoon (both pull requests at 4:18 PM; module 0.60.0, not yet tagged).
Read only: nothing was built or run, no `.env` was opened, and no session or user row was read from
any database. The design was settled with you that evening, from eight questions and a tap-through
prototype; the six areas were then planned from it against the code, and made to agree here.
Changed on 2026-12-21 to match the release: no module was released for this batch alone. As until
v1.0 there are no empty module releases (the owner's word, 2026-12-21), batch 17 was released under
module v0.61.0, tagged on 2026-12-19 for batch 20, with batch 19; the release this plan pairs with a
module bringing nothing new was not made. This plan's text is kept.

**The items, as you set them:**

- On 2026-11-30, item 107, guest access to another player's character, as batch 17 alone.
- On 2026-12-10, about 4:19 PM, on batch 16's merge: "merged, start on the next batch. I will test
  this weekend." The weekend's test is of v0.60 at the table, not of this batch.
- On 2026-12-10, about 4:50 PM, your answers to the eight design questions asked from item 107,
  each as you chose it, with your own words where you added some:
  - Where the guest plays it: "Own page, one tap (Recommended) -- Can we prototype this out to see
    what it will look like?"
  - What the guest sees of the absent player's own: "Everything. There should be no gates for this
    if granted access."
  - When a loan ends: "Only when taken back"
  - Foundry: "Player's, no change (Recommended)"
  - Who lends: "Player or GM (Recommended)", overturned at 11:00 PM (below)
  - Who may be a guest: "Another player (Recommended)"
  - What the guest may do: "Everything (Recommended)"
  - Who is told: "A line on pages (Recommended)"
- About 6:40 PM, the prototype was shown to you: 68 screenshots of 38 screens, at phone and desktop
  sizes, light and dark, with 17 numbered choices to keep or change. Its "Not shown" line: "Help's
  words for a guest, and its note telling the Gamemaster not to make a guest an Owner in Foundry."
- About 11:00 PM, on the prototype's choices: "17. yes." and "8. We only need to be able to lend a
  character on the campaign page from the GM. A player does not need to be able to lend their
  character to another player. A player can take back their character, though." Every choice you
  didn't name stays as the prototype has it, as you were told ("Any you don't mention stay as they
  are").

**How the 11:00 PM answer overturned "Player or GM".** At 4:50 PM you chose that either the absent
player or the Gamemaster lends, and the prototype drew both: a Lend in the player's cog, the
player's lend form, and its form for when no one else can be picked (its step 1, screens 01 to 04).
Your answer under choice 8 takes the player's lending out: only the Gamemaster lends, from the
campaign page. It keeps the player's Take back. So the prototype's step 1 is dropped, Lend is on the
Gamemaster's character rows alone (choices 9 and 10 then ask only that it show where there's someone
to lend to), and every loan is the Gamemaster's, so the lines name no lender but "your Gamemaster"
(choice 14). The word stays "lend", as choice 8 first asked: Lend Thorin, Lent to you, Take back,
Give back, Played by Bob.

**Your earlier answers stand.** Item 107's first reading, that the guest plays the character "on a
tab as a companion is", gave way to your "Own page, one tap". Nothing here changes what a
Gamemaster may do in Foundry or what the module sends. The batch list changes only on your word,
and pull requests are opened only on your word.

**What ships.** The app's change alone, in the release after v0.60. Releases come in pairs
(README.md:8-10), so the module is released beside it bringing nothing new, the mirror of v0.48.0's
row, "Nothing new for the app" (README.md:61): a planner's call (Open points). `PROTOCOL_VERSION`
stays 2, and `PROTOCOL.md` doesn't change. At the table: the Gamemaster lends a character from the
campaign page; the guest plays it at its own page, one tap from their own; the absent player sees
who plays it and can take it back; and Help says how.

**The plans.** Each area's plan is beside this file: [loans.md](loans.md), [lend.md](lend.md),
[guest.md](guest.md), [owner.md](owner.md), [help.md](help.md) and [e2e.md](e2e.md). Where a plan
names the order areas land in, it's this file's.

## The design as decided

The examples are the prototype's: Erebor's Gamemaster lends Alice Adventurer's Thorin to Bob, who
plays Vex in the same campaign.

- **Who lends:** the Gamemaster alone, from their campaign page, by a hand icon on a character's
  row, "Lend Thorin" on hover and to a screen reader (choice 16), drawn only where another player
  can be picked (choice 10), and never on a row the Gamemaster plays. It opens "Lend Thorin":
  "Choose who plays Thorin for Alice Adventurer. They see everything Alice Adventurer sees at
  Thorin's sheet, and can do everything there but delete Thorin or set up its cookbook, until one of
  you takes Thorin back. Their rolls are made in your game as Alice Adventurer's." Under "Who plays
  Thorin?", a radio per other player's character, "Bob as Vex", the only one chosen already
  (choice 11). A player never lends. Changed on 2026-12-11 to match the build: the lead is
  `lend.md`'s, which says what the guest can't do there, where this quoted the prototype's, whose
  guest could "see and do everything Alice Adventurer can".
- **Who is the guest:** another player already playing a character in the same campaign, never the
  Gamemaster ("Another player"). One guest per character at a time; a guest may hold several; a
  player whose own character is lent out may still be one ("17. yes."). The guest holds it through
  their own character there, Vex, and the loan goes with either character.
- **What the guest sees and may do:** everything the character's player sees and does, with no gates
  ("Everything. There should be no gates for this if granted access."; "Everything (Recommended)"):
  its whispers, the Gamemaster's rolls shown to its player, its journal, its companions and party
  sheet, every roll and change. Only Delete and Configure Magical Cookbook stay its player's
  (choice 7). The guest plays it at the character's own page, `/characters/<id>`, with a "Lent" pill
  beside its name (choice 6), reached from a strip under the header of their own page, "Also
  playing", one link per character lent (choices 1 and 2), whose news is the turn and the saves and
  dice asked, in the ask notices' own words (choices 3 and 4); after a switch, focus lands on the
  link back (choice 5). The guest's chat-read place and typed-dice switch there are their own, and
  the lent character counts as at the table while either of the guest's pages is open. Changed on
  2026-12-11 to match the build: its journal, where this said its journal and recipe book; the
  Magical Recipe Book opens only from Configure Magical Cookbook.
- **Foundry:** unchanged ("Player's, no change"). A guest's roll is a player's roll for the
  character, made in Foundry as its own player's, under their name; the module never knows a guest.
- **How a loan ends:** only when taken back ("Only when taken back"), by the absent player ("A
  player can take back their character, though.") or the Gamemaster, or given back by the guest;
  each asks first, Cancel focused (choice 12). It also ends when what it stands on goes: either
  player removed or leaving, either character deleted, the campaign removed. Rolls the guest sent
  that Foundry hasn't fetched yet are dropped as it ends; those it has stay the character's
  history, but where the lent character itself goes (deleted, or its player removed) or the
  campaign is removed, which take all its history with them, as they do now.
- **Who is told, and in what words** ("A line on pages"): players see each other named by their
  characters, the Gamemaster sees account names, and no times are shown anywhere (choice 14).
  - The absent player, first among the notices under the header of Thorin's page (under the strip
    where Alice holds a loan too, as `owner.md` has it), in its cog and under its row in their list:
    "Vex's player is playing Thorin for you, lent by your Gamemaster." with Take back, which asks
    "Take back Thorin?": "Vex's player stops playing Thorin. Rolls they've sent that haven't reached
    your Gamemaster's game yet are dropped." While Thorin's sheet hasn't arrived, Take back is in
    the line under the header alone, not again under why there's no sheet. Changed on 2026-12-11 to
    match the build: Take back not repeated under why there's no sheet, and the line first among the
    notices, where this said first under the header.
  - The guest, in their list, where a lent character follows the one it's played through
    (choice 13): "Lent to you by your Gamemaster." with Give back; in its cog, and under why there's
    no sheet while its sheet hasn't arrived, "Thorin is lent to you." and "Give back Thorin", which
    asks "Give back Thorin?": "You stop playing Thorin. Your Gamemaster can lend Thorin to you
    again." Once taken back, their Thorin page says "Thorin was taken back", the heading focused:
    "Thorin's player took Thorin back, so you no longer play Thorin. Rolls you sent that hadn't
    reached the game yet were dropped." (or "Your Gamemaster took Thorin back, …"), and "Back to
    Vex". Changed on 2026-12-11 to match the build: Give back under why there's no sheet too, and
    the heading focused, as the page comes in place of the table with no change of address to say
    so.
  - The Gamemaster, on the row: "Played by Bob", the toasts "Thorin lent to Bob" and "Thorin taken
    back from Bob", and Take back's "Take back Thorin from Bob?": "Bob stops playing Thorin for
    Alice Adventurer. Rolls Bob has sent that haven't reached your game yet are dropped." In the
    all-campaigns list, a screen reader alone hears ", Thorin played by Bob" (choice 15). Remove
    player and Delete say the loans they end.
  - Help, a tenth section, "Lending a character", in three parts; at the Gamemaster's seat its
    third says: "Don't make the guest an Owner of it in Foundry: every whisper to the guest would
    then show on its own player's page too, the guest's companions would be listed as its, and it
    would have the guest's party access."
- **The settled defaults,** shown in the prototype and not overturned: the guest's own chat-read
  place and typed-dice switch; the lent character counting as at the table while either of the
  guest's pages is open; one guest per character, several per guest; players named by their
  characters; the guest told and able to give back; rolls on their way dropped as a loan ends.
- **The choices kept,** as the prototype has them: 1 to 7, 11 to 13, 15 and 16, with 9, 10 and 14
  as your answer to 8 leaves them, and 17 answered yes. Choice 4 keeps the ask notices' own words,
  which lose "turn" on a phone when both news come at once, not the shorter ones it offered.
- **The planner's calls,** each in its area's plan: the guest's rows carry the character's id, its
  limits shared with its player; rows Foundry has stay when a loan ends, however it ends; each take
  back and give back ends only the loan its page showed; the guest's own character counts as at
  the table too, beside the lent one you settled; the Gamemaster's own characters are neither lent
  nor offered, as item 107 is for a player who can't come and the prototype drew no such row; a
  take back is remembered for the guest's page alone; its page keeps the header's back arrow, name
  and Full screen, without the class line and Help, which need the seat it no longer has; "haven't
  reached … yet" for the prototype's "hasn't made yet", as a roll Foundry has fetched is made all
  the same; Give back's words drop "Thorin's player or"; Remove and Delete say the loans they end;
  the release paired with a module release bringing nothing new; and Help's words, which the
  prototype didn't show.

## The areas

| Area  | Items | Repositories | Size | Owner questions |
| ----- | ----- | ------------ | ---- | --------------- |
| loans | 107   | app          | L    | none            |
| lend  | 107   | app          | M    | none            |
| guest | 107   | app          | L    | none            |
| owner | 107   | app          | M    | none            |
| help  | 107   | app          | S    | none            |
| e2e   | 107   | app's e2e    | M    | none            |

- **`loans`:** the `character_loan` and `character_loan_end` tables and `roll_request.loanId`, with
  their migration; `src/db/loans.ts`; the guest's seat through `getPlayerSeat`, so every route
  admits the guest unchanged; a guest's rows; every way a loan ends; what each seat's view says of
  loans. It draws nothing.
- **`lend`:** the Gamemaster's Lend and Take back on the campaign page, Remove's words, and the
  all-campaigns list's screen-reader words.
- **`guest`:** the guest's lent page and party sheet, the "Also playing" strip and its news, the
  "Lent" pill, Give back, the taken-back page, and the lent rows in their list.
- **`owner`:** the absent player's line, their Take back on the page, in the cog and in the list,
  and Delete's words.
- **`help`:** Help's "Lending a character".
- **`e2e`:** a third account, Carol, in the seed, and a new suite, `guests`.

## Order of work

The lanes are the app's alone and light but for their e2e runs, so two at once is the most. Four
steps, one after another:

1. **`loans`, alone.** Every other area calls its functions and reads its types, so it lands first.
   Its migration is written by `prisma migrate diff` and the same diff is run again after, empty.
2. **`lend` and `guest`, at once.** They share no file. `lend` is the Gamemaster's page alone;
   `guest` makes the pieces `owner` adds to (`src/features/loans/`, `LoanConfirm`,
   `use-loan-entry.ts`, the lent rows in `CharacterList`). The second to land merges the first in.
3. **`owner`, after `guest`.** It adds Take back's words, its cog entry, its strip and its binding
   to `guest`'s pieces, built on `guest`'s head.
4. **`help`, after `owner`.** Its words can be written at any time, but land once what they describe
   is in, so that Help is true at every commit of the branch.

**`e2e`** is written alongside the others, from step 1: its seed commit, Carol, may land at any
time, and the `guests` suite is run and lands last, once `owner` and `help` are in. Its proofs (a
scratch build each, `e2e.md`) are made then.

### Files two areas change

- **`src/app/characters/actions.ts`:** `loans` (`markLentChatReadUpTo`, `setLentManualDice`), then
  `guest` (`giveBackAndLeave`, `giveBackAction`), then `owner` (`takeBackAction`), each a new
  function beside the others.
- **`src/app/characters/[id]/character-table.tsx` and `src/app/characters/character-choices.tsx`:**
  `guest` (the seat, the guest's bindings, `giveBack`), then `owner` (`takeBack` beside it, never at
  a guest's seat).
- **`game-table.tsx`, `src/features/table/types.ts` and `table-header.tsx`:** `guest` (the strip and
  its ref for the toasts, `giveBack`, the "Lent" pill), then `owner` (`takeBack`, Take back's opener
  to the notices, which read `lentTo` from their view, Delete's `ends`). Changed on 2026-12-11 to
  match the build, where `owner` handed the notices `lentTo` too.
- **`guest`'s new pieces, which `owner` adds to:** `LoanConfirm` (Take back's words),
  `src/features/loans/utils.ts` (`lentOutWords`), `use-loan-entry.ts` (the absent player's cog
  entry), `CharacterList` with `character-list/utils.ts` and `types.ts` (the strip under a lent row,
  `deleteEnds`), and `src/features/table/__tests__/game-table.loans.integration.test.tsx` (the own
  seat's cases).
- **`src/types/loans.ts`, `src/db/loans.ts` and `src/utils/loans.ts`:** `loans`' alone; the others
  import them.
- **`src/db/campaigns.ts` and its test:** `loans` (`removePlayer`'s end), then `lend` (the loans
  in `listOwnedCampaigns`).
- **The routes golden** (`src/__tests__/golden/routes.golden.test.ts` and its `.snap`): `loans`
  (the stranger routes and the player's table and pages), then `guest` (the pages for the
  Gamemaster and for someone else).
- **`src/__tests__/page-loading.integration.test.tsx`:** `guest` (the seat's and loans' mocks, its
  actions), then `owner` (`takeBackAction` in the actions' mock).
- **`src/app/campaigns/actions.ts`, the campaign card and `page-toast.tsx`:** `lend` alone.
- **`e2e/help-e2e.mjs`:** `help` alone, its words; `e2e/seed.sql`, `e2e/world-030.mjs`,
  `e2e/regress.sh`, `e2e/lanes/lanes.conf` and `e2e/README.md`: `e2e` alone.

**The documents.** CHANGELOG.md, ROADMAP.md (item 107 done, the batch marked done), README.md and
e2e/README.md's counts are written in one documents pass at the end, as in batches 14 to 16. A lane
writes only what its code needs beside it: `e2e`'s counts in e2e/README.md. No module document
changes.

## Protocol and older versions

None: the app alone. The module needs no change because a guest's command is a player's command
for the character, as its own player's is: `toCommand` sends a player's with no sender
(`src/utils/requests/commands.ts`), so the module's `authorFor`
(`scripts/command-rolls.mjs:2021-2026`) makes it as the character's assigned player, and its checks
(the player's switches, typed dice by the assigned player) read that player too. That is what you
chose: "Player's, no change". The new state, the loans and who took one back, is the app's, read
only by the app's own pages and routes; nothing new is sent to the module or taken from it, so the
hello's `features` don't change and no feature gates any of it.

- **An older module:** gets exactly what it got. Every module old enough to roll a check makes a
  guest's as it makes a player's, so `guests` has no `SKEW` run.
- **What the module would do if the guest were made an Owner in Foundry:** show every whisper to the
  guest on the absent player's page, list the guest's companions as the absent character's, and
  give it the guest's party access (item 107's reading). Nothing in Foundry needs to change for a
  loan, so Help's note tells the Gamemaster not to change it.

## Tests the batch adds

### Jest

About 165 cases, colocated, each area's set as built (`loans` about 50, `guest` about 55, `lend`
about 35, `owner` about 22, `help` a few):

- **`loans`:** new `src/db/loans.test.ts`, `src/db/taken.test.ts` and `src/utils/loans.test.ts`;
  cases in the existing `seats`, `characters`, `campaigns`, `commands`, `roll-requests` and `table`
  tests of `src/db/`, and in `src/app/characters/actions.test.ts`.
- **`lend`:** new `lend-form`, `lend-character` and `take-back-character` tests and
  `campaign-card/utils.test.ts`; cases in `campaign-card`, `campaign-order`, `seat-avatars`,
  `page-toast`, `src/db/campaigns` and `src/app/campaigns/actions` tests.
- **`guest`:** new `src/features/loans/utils.test.ts`, `also-playing`, `loan-confirm`,
  `taken-back` and `character-list/utils.test.ts`; cases in `sheet-settings`, `character-list`,
  `game-table-skeleton`, `src/app/characters/actions`, the character page's, the party page's and
  the characters page's tests, and `page-loading.integration.test.tsx`.
- **`owner`:** new `lent-out-note.test.tsx`; cases in `guest`'s new files, `character-list`, the
  characters' actions and `page-loading.integration.test.tsx`.
- **`help`:** cases in its `constants`, `utils` and `help-panel` tests, the last saying ten
  sections.

As built, Jest counts 14 suites and 330 tests more, 456 and 12,293 at f67befb, where v0.60.0-rc had
442 and 11,963. Besides the files named above, `owner`'s cases are also in the character page's and
the characters page's tests, `game-table/utils.test.ts` and `focus-beside.test.ts`; `lend`'s in
`confirm-dialog.test.tsx` and the campaigns page's test; and `guest`'s in
`character-pane.creature.integration.test.tsx`. Four more change only their fixtures for the loans:
the `campaigns.foundry` and `party` tests of `src/db/`, `campaign-row.test.tsx` and
`character-list-skeleton.test.tsx`; four route suites only gain a `@/db/loans` mock, the rolls, roll
and texts routes' tests and `notes-routes-access` (`loans.md`'s Tests); `askedWords`' case moves
with it to `src/utils/ask-words.test.ts`; and the node test kit, `src/utils/test-utils-node.ts`,
gains `queriesMade`, which the rows' one-query case in `src/db/campaigns.test.ts` reads. Changed on
2026-12-11 to match the build.

Integration, a few cases, the units holding the branches: one route-level case in the existing
`src/app/api/characters/[id]/table/route.test.ts` (a guest's poll answers the lent character's view,
then 404 once the loan has gone), and the new
`src/features/table/__tests__/game-table.loans.integration.test.tsx`, `GameTable` at a guest's seat
(`guest`) and at the absent player's (`owner`).

The routes golden (`src/__tests__/golden/routes.golden.test.ts`), whose header calls its snapshot
frozen, is changed on purpose, entry by entry, as batch 15 changed it
(`docs/plans/batch-15/transform.md:467-468`): `loans` and `guest` name each entry their commits
change, and nothing else in it moves.

### The e2e

e2e/README.md's "63 suites, 150 runs" becomes "64 suites, 151 runs": `guests`, one run, its want set
as built (about 55). Its twelve parts (`e2e.md`) drive the Gamemaster's lend, the guest's list,
switch and play through the stand-in Foundry, the news, the absent player's line, both take backs
with a roll held on its way, the give back, the all-campaigns list's words, and the guest locked out
once removed. The seed gains Carol, a third player; no existing suite reads the users' count.
`help`'s suite gains "Lending a character" and says ten where it says nine, its wants unchanged (30,
4 and 4). No other suite's want changes. Changed on 2026-12-11 to match the build: the want is 57,
and `lanes.conf` gives the suite 100 s, `times.tsv`'s figure for its run on a fresh build, off the
`solo` line; only Bob's take back, G7's, holds a roll on its way, and the Gamemaster's, G8's, holds
none; Bob chooses a second character, Balin, in the give back's part, so that Carol holds two loans
at once; e2e/README.md counts thirty-three suites on `world-030.mjs`'s world and eleven on its
scenes, where it counted thirty-two and ten, and three users in the seed; and `wildshape`, which
inserted a Carol of its own, takes the seed's, its wants unchanged.

### No module harness

Nothing in the module, its stand-ins or its harness changes, so no harness is added or run for the
batch: test/README.md's "58 harnesses, 144 runs" stays. The `guests` suite loads the module as it
stands, through the stand-ins as every suite does.

## Owner questions

None. Your answers, with the design's settled points you kept, settle every point item 107 listed,
and the prototype's choices settle what it drew. What the plans add beyond them is listed above as
the planner's calls, and none changes what you chose; Help's words, which you haven't seen, you read
in the build's screenshots (Open points).

## To check at the table (draft)

For the release's "To check at the table", which the documents pass writes: built and tested
against stand-ins only. Every check is the app's, with module 0.60.0; each needs a campaign with
two players besides the Gamemaster.

1. **Foundry's card for a guest's roll** (`loans`, `guest`; what rests on reading the module's
   `authorFor`): the Gamemaster lends Thorin to Bob; Bob rolls a check from Thorin's page. Foundry's
   card carries Alice's name, as Alice's own roll's would, and the roll shows on both their pages.
2. **Both pages count as at the table** (`loans`, `guest`): with only Bob's Vex page open, a save
   asked of Thorin under Midi-QOL waits for Bob's answer rather than rolling for Thorin, and Bob
   follows Vex's page's strip to Thorin's page and answers it there. Changed on 2026-12-11 to match
   the build, whose strip only links, where this had Bob answer the save from the strip.
3. **The Gamemaster lends and takes back** (`lend`): on the campaign page, Lend on Thorin's row,
   the form, "Played by Bob", Take back with its words; on a phone, the form as a sheet from the
   bottom.
4. **The absent player's line, Take back and Help** (`owner`, `help`, `guest`): Alice's Thorin page
   says "Vex's player is playing Thorin for you, lent by your Gamemaster."; Alice takes Thorin back
   there while Bob is on Thorin's page, and Bob's Thorin page says Thorin's player took it back.
   Help's "Lending a character" reads right at a player's seat and at the Gamemaster's. With a
   screen reader on, Alice has Thorin's page open as the Gamemaster lends Thorin: the line is said
   as the next read brings it. (The line comes as a status with its words already in it, as Wild
   Shape's ended banner does, which some screen readers don't say; if it isn't said, it wants a live
   line drawn before it, as Also playing's.)
5. **A roll on its way dropped** (`loans`): with Foundry closed a moment, Bob rolls from Thorin's
   page; Thorin is taken back; once Foundry is open again, no card for that roll is made.
6. **The guest's switch, news on a phone, and the taken-back page** (`guest`): on a phone, Bob's
   strip on Vex's page links to Thorin; Thorin's turn shows on it, and a save asked, but where both
   come at once the line is cut short and the turn lost, as chosen; a tap goes there and back, focus
   on the link back; when the Gamemaster takes Thorin back, Bob's Thorin page says "Your Gamemaster
   took Thorin back" and links back to Vex. Changed on 2026-12-11 to match the build, whose status
   line is cut short on a phone where both pieces of news come at once, as choice 4 kept it, where
   this showed both on it.

## How the batch is built and checked

- **Before work:** nothing to answer. Each lane builds in its own worktree of the app, on the
  branch's head as the order of work leaves it.
- **Per area:** a builder; an independent reviewer who breaks the code on purpose to prove each test
  catches what it claims (each plan names its proofs: `loans`' migration diff and the scopes
  dropped from a `where`, the seat's campaign check removed and the detach removed; `e2e`'s four
  scratch builds; each area's Jest mutations); up to three fix rounds, then a round for minor
  points.
- **Landing:** a lander puts the area on the branch and runs its checks: `prisma generate`, the
  whole Jest, typegen, `tsc`, ESLint and Prettier on what it writes, each commit passing Jest, `tsc`
  and ESLint alone; `loans` the migration diff, empty; and the e2e suites its plan names (`lend`:
  `campaigns`, `cookbook`, `gm`, `gmroll` and `removals`; `guest` and `owner`, which change every
  player page's header, cog and notices and the characters list: `campaigns`, `cookbook`, `party`,
  `phone`, `signin`, `theme` and `typed`; `help`: `help`'s three runs; `e2e`: `guests` and the six
  its Risks name). An independent verifier checks the landing. Each landing is pushed once verified.
- **The documents pass:** a writer, then checks, each finding fixed, until a check finds nothing
  blocking. Prettier on every document changed.
- **Final checks:** the whole e2e on a fresh build (64 suites, 151 runs, each at its want), with
  the migration applied to a fresh database by `migrate deploy` as the e2e does; the app's checks
  (`prisma generate`, Jest, typegen, `tsc`, ESLint, Prettier on the documents, `next build`). The
  module harness isn't run, as nothing in the module changes.
- **Pull requests:** the app's one, opened on your word.

## Open points

- **Words you haven't seen:** Help's three parts, and the words the plans change from the
  prototype's (Lend's lead, `lend.md`'s; its refusal where the player chosen has left meanwhile,
  "Bob has left Erebor. Choose someone else.", where the prototype had "Vex's player has left
  Erebor." but never showed it; the dropped rolls' "haven't reached … yet"; Give back's; and
  Remove's and Delete's sentences for the loans they end). You read them in the build's screenshots
  on the pull request, opened on your word ("Open the PRs when ready."); a word changed then is a
  fix round, not a new plan. Changed on 2026-12-11 to match the build, which draws Lend's lead and
  its refusal as `lend.md` words them, not as the prototype did, and your word that morning, to open
  the pull request without waiting for that read.
- **Counts set as built:** the Jest cases (about 165) and the `guests` want (about 55). As built,
  Jest counts 14 suites and 330 tests more, 456 and 12,293 at f67befb, where v0.60.0-rc had 442 and
  11,963, and the `guests` want is 57. Changed on 2026-12-11 to match the build.
- **What rests on reading,** not on trying:
  - That Foundry's card for a guest's roll carries the absent player's name, from the module's
    `authorFor` (check 1).
  - The claim's race: a roll Foundry claims between a take back's detach and its delete is made,
    its row gone, its result finding none (`loans.md`, Risks); harmless but for the history.
  - That the module waits for an answer from either of the guest's pages, from `openActorIds`
    unchanged (check 2).
- **Not dropped as a loan ends:** a note the guest sent on its way, which is the journal's, not a
  roll; `loans.md` keeps it, as the settled point you kept speaks of rolls. (A guest sends no dish:
  dishes come only from the Magical Recipe Book, by a link only the character's own player makes.)
- **The taken-back page's header** keeps the back arrow, the name and Full screen, but not the
  class line and Help that the prototype's kept, as they read a seat the page no longer has
  (`guest.md`, Calls). Say if you want them, and the page reads the lent character for them.
- **The release's pair:** the module released beside the app's change with nothing new, its row
  in README.md's table saying so, the mirror of v0.48.0's. Say if you'd rather the app ship alone.
- **The weekend's test** is of v0.60 at the table; this batch builds on what it finds only if a fix
  lands on the branch first.
