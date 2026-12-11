# Batch 17, `e2e`: a third account and the `guests` suite (item 107)

Planned on 2026-12-10 (Eastern), from the app at 8786ad0 and the module at 60b3af0, read only, as
README.md says: no suite was run. Cited lines are the app's at 8786ad0. The app's e2e alone: the
module's stand-ins and harness are unchanged, and the suite loads the module as it stands. Written
while the other areas are built, run once `owner` and `help` have landed.

## The item

The batch's one end-to-end proof that a loan works through the real module in the stand-in Foundry:
three players' browsers and the Gamemaster's, the lend, the guest's pages and rolls, the news, every
way a loan ends, and the guest locked out after.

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
header comment (`:3-6`) naming her: a third player, for `guests`. Nothing else in the seed changes;
no suite reads the users' count.

### `e2e/world-030.mjs`

`export const CAROL = await cookieFor('e2e-carol-token')` beside `ALICE` and `BOB` (`:111-112`).

### `e2e/guests-e2e.mjs` (new)

Built on `world-030.mjs`, as `givetake` and `removals` are: Foundry with dnd5e's dice,
`foundryWorld({ more: true })` for a Foundry Carol, and two player characters, Thorin assigned to
Foundry's Bob and Vex to Foundry's Carol, with a goblin for a fight. Alice sets up "Erebor" and is
its Gamemaster; Bob follows the invite and chooses Thorin, Carol chooses Vex. Phone pages are 390
wide, the Gamemaster's 1280. Its parts, each a few `check`s:

| Part | What                                   | Wants (each a check)                                                                                                                                                                                                                                                                                                                                                                                |
| ---- | -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| G1   | The Gamemaster lends Thorin to Carol   | Thorin's row has "Lend Thorin", Vex's "Lend Vex"; the form's title and lead; one radio, "Carol as Vex", checked, Lend focused; the toast "Thorin lent to Carol"; "Played by Carol"; "Take back Thorin from Carol" focused; one `character_loan` row, Thorin's to Vex's, actor `thorin`                                                                                                              |
| G2   | Carol's list                           | Vex, then Thorin; Thorin's row's "Lent" pill, "Lent to you by your Gamemaster." and Give back; no Delete on it                                                                                                                                                                                                                                                                                      |
| G3   | Carol switches                         | Vex's page's "Also playing" link, "Thorin, lent to you"; Thorin's page, its `h1` and pill, no Delete; "Vex, your character" focused; the cog's "Thorin is lent to you." and Give back Thorin, no Configure Magical Cookbook                                                                                                                                                                         |
| G4   | Carol plays Thorin                     | a Perception check made in Foundry, its card's author Foundry's Bob; its row's `characterId` Thorin's, `requestedById` `e2e-carol`, `loanId` set; a whisper to Foundry's Bob shown on Carol's Thorin page; Carol's chat read moves the loan's `chatReadAt`, not Bob's character's; at 390, the roll's toast starting below the strip, not over it                                                   |
| G5   | News                                   | a Dexterity save asked of Thorin: on Vex's page, the link "Thorin, asked for a Dexterity saving throw", tinted, and its live line said once; Thorin's turn in the fight: "…Thorin's turn"; Thorin's `tableSeenAt` kept fresh with only Vex's page open                                                                                                                                              |
| G6   | Bob sees it                            | Bob's Thorin page's status "Vex's player is playing Thorin for you, lent by your Gamemaster." with Take back; his cog's line and "Take back Thorin"; his list's strip                                                                                                                                                                                                                               |
| G7   | Bob takes back, a roll on its way      | fetches held, Carol's roll pending; Bob's list's confirm, its words, Cancel focused; the pending row gone, G4's made row kept with `loanId` null, the loan gone, its end written `byGm` false; Carol's Thorin page now "Thorin was taken back", "Thorin's player took Thorin back…", "Back to Vex"; on Vex's page the link gone and "Thorin was taken back." said; fetches resumed and no card made |
| G8   | The Gamemaster lends again, takes back | the confirm's words; the toast "Thorin taken back from Carol"; Lend focused; Carol's page says "Your Gamemaster took Thorin back…"                                                                                                                                                                                                                                                                  |
| G9   | Carol gives back                       | lent again; the cog's confirm, Cancel focused, its words; Carol on Vex's page; no `character_loan_end` written; the Gamemaster's row has Lend again                                                                                                                                                                                                                                                 |
| G10  | The all-campaigns list                 | lent again: Erebor's row's screen-reader words ", Thorin played by Carol"                                                                                                                                                                                                                                                                                                                           |
| G11  | Removed, locked out                    | Remove Carol as Vex, its words "Carol stops playing Thorin for Bob too."; no loan; Carol's `GET /api/characters/<Thorin>/table` 404 and her Thorin page not found                                                                                                                                                                                                                                   |
| G12  | No page errors                         | none on any page, and the app took everything the module sent                                                                                                                                                                                                                                                                                                                                       |

The want is set as built (about 55). Screenshots under `SHOTS` at each part's end: G1's form at 390
and 1280, G3's strip and pill at 390 and 360 with "Thorin Oakenshield" for the fit, G6, G7's P8.

### `e2e/regress.sh`, `e2e/lanes/lanes.conf`, `e2e/README.md`

- **`regress.sh`:** `run guests <want> SHOTS=$O/shots-guests` after `:396`. One run: nothing it
  proves differs by dnd5e release, Midi-QOL or an older module, the module being unchanged.
- **`lanes.conf`:** `guests <seconds>` from its first serial time.
- **`e2e/README.md`:** `:5` becomes "64 suites, 151 runs"; `:140` "thirty-three"; Data (`:45-54`)
  three users with Carol and her session, for `guests`.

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

- `holdCommand` writing no `loanId`: G7 fails, the pending roll made after the take back.
- The take back's `loanEndSteps` removed: G7's "G4's made row kept, `loanId` null" fails, the row
  gone with the loan. It replaces a proof that couldn't fail: `getPlayerSeat`'s campaign check
  removed, for G11's 404. Carol's removal deletes Vex and the loan with it, so her 404 never
  reaches that check; `loans`' seats Jest case proves it.
- `noteTableOpen` noting the seat's own character only: G5's `tableSeenAt` check fails.
- The strip's live line saying news on its first draw: G5's "said once" fails.

## Risks

- **Existing suites:** with three accounts, no existing suite gains a second player in a campaign;
  `campaigns`, `gmroll`, `removals`, `help`, `signin` and `theme` are run at the landing to see that
  nothing they read moved.
- **The 204 rule and the news:** G5 waits on the strip by polling, as the other suites wait on a
  table's change, never on a fixed time.
- **Load:** the suite opens four browsers' pages; it runs in a lane like the others unless its
  first runs show a timer tripping, in which case it joins `lanes.conf`'s `solo` line.

## Overlaps with the other areas

None in files: the e2e's alone. It drives every other area's work and lands last.

## Size

**M.** A seed line and an export, one suite of twelve parts and about 55 checks, three count lines
and the proofs.
