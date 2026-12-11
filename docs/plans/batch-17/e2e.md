# Batch 17, `e2e`: a third account and the `guests` suite (item 107)

Planned on 2026-12-10 (Eastern), from the app at 8786ad0 and the module at 60b3af0, read only, as
README.md says: no suite was run. Cited lines are the app's at 8786ad0. The app's e2e alone: the
module's stand-ins and harness are unchanged, and the suite loads the module as it stands. Written
while the other areas are built, run once `owner` and `help` have landed.

## The item

The batch's one end-to-end proof that a loan works through the real module in the stand-in Foundry:
two players' browsers and the Gamemaster's, the lend, the guest's pages and rolls, the news, four of
the ways a loan ends, and the guest locked out after. Changed on 2026-12-11 to match the build: two
players' browsers and the Gamemaster's, where this said three players', as Alice is the Gamemaster
and Bob and Carol the players, the three users of the seed, each of their pages a context of its own
in one Chromium browser; and four of the ways a loan ends, where this said every way: Bob's take
back (G7), the Gamemaster's (G8), Carol's give back (G9) and Carol removed (G11). The suite deletes
no campaign, removes no one else and makes no Delete: G6 opens Delete and cancels it.

## What happens now

- **Two accounts.** `e2e/seed.sql:11-17`: Alice (`e2e-user`, "Alice Adventurer") and Bob
  (`e2e-bob`), each with a session; `world-030.mjs:111-112` signs their cookies (`ALICE`, `BOB`)
  by `cookieFor` (`e2e/env.mjs:29-32`). `e2e/README.md`'s Data (`:45-54`) says so.
- **A third player in the app** has no account: `signin-e2e.mjs:54-61` inserts sessions of its own
  for Alice by SQL, and `foundryWorld({ more })` (`world-030.mjs:296`, `:421-424`) adds Foundry
  users Carol and Dana with no seat in the app.
- **A campaign with a player:** `newCampaign` (`:243`) sets one up as Alice, its Gamemaster;
  `gmroll-e2e.mjs:405-415` has Bob follow the invite and choose Thorin; `browse`
  (`world-030.mjs:925`) opens a page as any of them, `who` its cookie. `stopFetching`
  (`world-030.mjs:1106`) holds the module's fetches, as with Foundry closed.
- **The counts:** `e2e/README.md:5`, "63 suites, 150 runs"; `:140`, "the world thirty-two of them
  load"; `regress.sh` ends at `:396`; `lanes/lanes.conf` counts a suite missing there as 600 s.

## The plan

### `e2e/seed.sql`

A third account, Carol (`e2e-carol`, "Carol", `carol@example.test`), with a session
(`e2e-session-carol`, token `e2e-carol-token`, 7 days), in the two inserts (`:11-17`), and the
header comment (`:3-6`) naming Carol: a third player, for `guests`. Nothing else in the seed
changes; no suite reads the users' count. Changed on 2026-12-11 to match the build: `wildshape`,
which inserted a Carol of its own with the same ids, takes the seed's, so that its insert doesn't
collide with it; this plan hadn't seen that insert.

### `e2e/world-030.mjs`

`export const CAROL = await cookieFor('e2e-carol-token')` beside `ALICE` and `BOB` (`:111-112`).

### `e2e/guests-e2e.mjs` (new)

Built on `world-030.mjs`, as `givetake` and `removals` are: Foundry with dnd5e's dice,
`foundryWorld({ more: true })` for a Foundry Carol, and two player characters, Thorin assigned to
Foundry's Bob and Vex to Foundry's Carol, with a goblin for a fight. Alice sets up "Erebor" and is
its Gamemaster; Bob follows the invite and chooses Thorin, Carol chooses Vex. Phone pages are 390
wide, the Gamemaster's 1280. Changed on 2026-12-11, in the suite's first fix round: a third player
character, Balin, also Foundry's Bob's, in Erebor's roster from the start, which Bob chooses in G9,
so that Carol holds two at once. Its parts, each a few `check`s:

| Part | What                                   | Wants (each a check)                                                                                                                                                                                                                                                                                                                                                                                |
| ---- | -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| G1   | The Gamemaster lends Thorin to Carol   | Thorin's row has "Lend Thorin", Vex's "Lend Vex"; the form's lead and its question, "Who plays Thorin?"; one radio, "Carol as Vex", checked, Lend focused; at 390, the form fits the page; the toast "Thorin lent to Carol"; "Played by Carol"; "Take back Thorin from Carol" focused; one `character_loan` row, Thorin's to Vex's, actor `thorin`                                                  |
| G2   | Carol's list                           | Vex, then Thorin; Thorin's row's "Lent" pill, "Lent to you by your Gamemaster." and Give back; no Delete on it                                                                                                                                                                                                                                                                                      |
| G3   | Carol switches                         | Vex's page's "Also playing" link, "Thorin, lent to you"; Thorin's page, its `h1` and pill, no Delete; its sheet Thorin's, with the Perception Thorin is proficient in; "Vex, your character" focused; the cog's "Thorin is lent to you." and Give back Thorin, no Configure Magical Cookbook, Thorin's cookbook never read; the strip and pill fit at 390 and at 360 with "Thorin Oakenshield"      |
| G4   | Carol plays Thorin                     | a Perception check made in Foundry, its card's author Foundry's Bob; its row's `characterId` Thorin's, `requestedById` `e2e-carol`, `loanId` set; a whisper to Foundry's Bob shown on Carol's Thorin page; Carol's chat read moves the loan's `chatReadAt`, not Bob's character's; at 390, the roll's toast below the strip, not over it; Vex's `tableSeenAt` fresh with only Thorin's page open    |
| G5   | News                                   | a Dexterity save asked of Thorin: on Vex's page, the link "Thorin, asked for a Dexterity saving throw", tinted, and its live line said once; Thorin's turn in the fight: "…Thorin's turn", the line then saying "Thorin's turn." alone, the save not again; Thorin's `tableSeenAt` kept fresh with only Vex's page open                                                                             |
| G6   | Bob sees it                            | Bob's Thorin page's status "Vex's player is playing Thorin for you, lent by your Gamemaster." with Take back, and Delete's "Vex's player stops playing Thorin too.", cancelled; the cog's line, "Take back Thorin" and Bob's Configure Magical Cookbook still; Bob's list's strip and the same Delete; Alice's `GET /api/characters/<Thorin>/table` 404 and Thorin's page not found for Alice       |
| G7   | Bob takes back, a roll on its way      | fetches held, Carol's roll pending; Bob's list's confirm, its words, Cancel focused; the pending row gone, G4's made row kept with `loanId` null, the loan gone, its end written `byGm` false; Carol's Thorin page now "Thorin was taken back", "Thorin's player took Thorin back…", "Back to Vex"; on Vex's page the link gone and "Thorin was taken back." said; fetches resumed and no card made |
| G8   | The Gamemaster lends again, takes back | taken back on the Gamemaster's page at 390: the confirm's words, Cancel focused; the toast "Thorin taken back from Carol"; Lend focused; Carol's page says "Your Gamemaster took Thorin back…", its end written `byGm` true                                                                                                                                                                         |
| G9   | Carol gives back                       | lent again, and Bob's Balin lent to Carol too: Carol's Thorin page's strip has Vex, then Balin; the cog's confirm, Cancel focused, its words; Carol on Vex's page; no `character_loan_end` written; the Gamemaster's row has Lend again; Balin's loan kept, its link on Vex's strip, its row "Played by Carol"; then given back from Carol's list                                                   |
| G10  | The all-campaigns list                 | lent again: Erebor's row's screen-reader words ", Thorin played by Carol"                                                                                                                                                                                                                                                                                                                           |
| G11  | Removed, locked out                    | Remove Carol as Vex, its words "Carol stops playing Thorin for Bob too."; no loan; Carol's `GET /api/characters/<Thorin>/table` 404 and Thorin's page not found for Carol                                                                                                                                                                                                                           |
| G12  | No page errors                         | none on any page, and the app took everything the module sent                                                                                                                                                                                                                                                                                                                                       |

Changed on 2026-12-11 to match the build, in the suite's first fix round and its minor fixes: G3's
sheet, Thorin's own, with the Perception Thorin is proficient in, and Thorin's cookbook never read;
G4's check of Vex's `tableSeenAt`; G5's turn said alone; G6's Alice locked out of Thorin's page; and
G8's take back at 390, on the Gamemaster's page. The toasts' shots below, the first proof's G4, the
waits on the pages' own requests in the 204 rule's risk and `lanes.conf`'s seconds from `times.tsv`
were changed then too.

Changed on 2026-12-11 to match the build: G6 also reads Delete's sentence on the loan, on Thorin's
page and in Bob's list, each cancelled with Thorin still lent, and finds Bob's own Configure Magical
Cookbook still in the cog; G1's form at 390, and G3's strip and pill at 390 and 360, are each
checked to fit as well as shot; G1 checks the form's lead and its question, where this said its
title and lead, as the title is only waited for; and G8 checks that Cancel is focused in its confirm
and that the end is written by the Gamemaster.

The want is set as built (about 55). Screenshots under `SHOTS` at each part's end: G1's form at 390
and 1280, G3's strip and pill at 390 and 360 with "Thorin Oakenshield" for the fit, G6, G7's P8.
Each piece the batch tints is shot in the dark theme too (added with the first round's minor fixes):
the strip, with no news and with the save's (G3, G5), the pill (G3), the lists' loan lines (G2's
Give back, G6's Take back), "Played by Carol" at 390 (G1), the lent-out line (G6) and the taken-back
page (G7). The manifest names the words each shot draws, never the strip's accessible name, "Also
playing", which isn't drawn. The toasts are shot at 390 as they show: G4's roll's under the strip,
and G8's "Thorin taken back from Carol", taken back on a phone for it, one line as wide as its
words. Changed on 2026-12-11 to match the build: the want is 57; and the suite takes 22 shots, 32
PNGs with the second widths and the dark theme, in every part but G10 and G12, each as the moment it
draws comes, many mid-part, not at each part's end, and more than this names: `manifest.json` beside
them lists each, with its part, width, theme and the words it draws.

### `e2e/regress.sh`, `e2e/lanes/lanes.conf`, `e2e/README.md`

- **`regress.sh`:** `run guests <want> SHOTS=$O/shots-guests` after `:396`. One run: nothing it
  proves differs by dnd5e release, Midi-QOL or an older module, the module being unchanged. Changed
  on 2026-12-11 to match the build: its want is 57.
- **`lanes.conf`:** `guests <seconds>`: `times.tsv`'s figure for its run on a fresh build. Changed
  on 2026-12-11 to match the build: `guests 100`, off the `solo` line.
- **`e2e/README.md`:** `:5` becomes "64 suites, 151 runs"; `:140` "thirty-three"; Data (`:45-54`)
  three users with Carol and a session of Carol's, for `guests`. Changed on 2026-12-11 to match the
  build: `:140` also gives scenes, tokens and companions "for the eleven that load them", where it
  said ten, and Data has Carol for `guests` and `wildshape`.

### Commits, in order

1. `test(e2e): a third player, Carol, in the seed (item 107)`: the seed, `CAROL`, README's Data.
2. `test(e2e): guests, lending a character end to end (item 107)`: the suite, its line, its lane,
   README's counts.

Each ends with the batch's two attribution lines. The suites keep their own style
(`.prettierignore`).

## Protocol and older versions

No `SKEW` run: the module doesn't change, and every module old enough to roll a check makes a
guest's as it makes a player's. Nothing an older module does is new here.

## Calls made in planning

- **Carol is in the seed,** as the suggested split has it, not inserted by the suite: a third
  player is a fixture any later suite may want, and the seed is where the README says the accounts
  are.
- **One run,** plain: no variant changes what's proved.
- **Thorin's player is Bob, the guest Carol, Alice the Gamemaster:** the Gamemaster is the account
  that sets campaigns up in every suite, and a guest who is neither shows that nothing leans on
  the Gamemaster's own account.

## Questions for the owner

None.

## Proofs (each made once, in a scratch build, then put back)

- `holdCommand` writing no `loanId`: G4's check of its row failed ("its row: Bob's Thorin's, asked
  by Carol, through the loan"), `loanId` null, after 17 checks passed, of the 48 it then had.
- The take back's `loanEndSteps` removed: G7's "G4's made row kept, `loanId` null" failed, the row
  gone with the loan. It replaced a proof that couldn't fail: `getPlayerSeat`'s campaign check
  removed, for G11's 404. Carol's removal deletes Vex and the loan with it, so Carol's 404 never
  reaches that check; `loans`' seats Jest case proves it.
- `noteTableOpen` noting the seat's own character only: G5's `tableSeenAt` check failed.
- The strip's live line saying news on its first draw: G5's "said once" failed.

Added in the suite's first fix round, on 2026-12-11, each for a mutation the suite had let pass:

- `tableResponse` noting the seat's own character, not the guest's own it's held through: G4's Vex
  `tableSeenAt` check failed, Vex left an hour back. G5's check alone held only the other half,
  which `src/app/api/characters/[id]/table/route.test.ts` pinned in Jest.
- The strip's live line saying a link's news afresh, all of it, as more comes: G5's turn check
  failed, the save said again with the turn. The said-once check before read only polls that
  answered 204 and a reload; G7 now holds the page's whole life to the turn and the take back.
- `heldLoan` not scoped to the guest's user: G6's Alice check failed, Alice's page Thorin's, through
  Carol's loan. `src/db/loans.test.ts` pinned the scoping in Jest; no one but Carol and Bob opened
  Thorin's page while it was lent.
- Give back ending every loan the guest holds, not its own alone: G9's check that Balin's loan is
  kept failed, Balin's gone with Thorin's. Carol never held two at once before, so neither this nor
  the decision that a guest may hold more than one was proved end to end.

## Risks

- **Existing suites:** with three accounts, no existing suite gains a second player in a campaign;
  `campaigns`, `gmroll`, `removals`, `help`, `signin` and `theme` are run at the landing to see that
  nothing they read moved.
- **The 204 rule and the news:** G5 waits on the strip by polling, as the other suites wait on a
  table's change, never on a fixed time. Where a check is that nothing happened, it waits on the
  page's own requests: G5's said-once on Vex's page's reads of its table, counted in the page, each
  begun only once the one before it has been handled (two more after the save shows, and the first
  after the reload); G3's no-cookbook on Thorin's page making no read of Thorin's cookbook. G7's
  roll on its way is read at once, with nothing to wait for: the module's fetches are held at the
  gate, and its drop and no card after they go on prove it never reached the game. The one fixed
  wait left is the 400 ms before G1's form is shot.
- **Load:** the suite opens four browsers' pages; it runs in a lane like the others unless its first
  runs show a timer tripping, in which case it joins `lanes.conf`'s `solo` line. None has: with the
  first round's minor fixes it passed on three lanes beside `removals` and `gmroll`, off :3000
  (`PORT_BASE=3001`), and serially with `npm run e2e:rerun -- guests`, `RETRY` off for both, so it
  stays off `solo`. Changed on 2026-12-11 to match the build: the suite opens fifteen of the app's
  pages, the three users', each in a context of its own in one Chromium browser, at most six of them
  at once (in G6, G8 and G9), where this said four browsers' pages; `lanes.conf` gives it 100 s.

## Overlaps with the other areas

None in files: the e2e's alone. It drives every other area's work and lands last.

## Size

**M.** A seed line and an export, one suite of twelve parts and about 55 checks, three count lines
and the proofs.
