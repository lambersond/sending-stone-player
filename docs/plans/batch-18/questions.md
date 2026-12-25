# Stage 1: the same answers for fewer statements

Part of [batch 18](README.md), which wins where the two differ and says where the figures come from.
Only the app changes, cited at bd9e543; a file named without its folder is in `src/db/`, or was just
named with it. 1.0, the driver, goes first if it's wanted ([its plan](driver.md)).

**In this order, a commit each:** 1c, as 1b asks its question of the new marks; 1a, then 1h and 1j,
which sit on it; 1b, 1e, 1g, 1f, 1d and 1i.

**Start from the throwaway's patch,** `/home/user/wt/b18/try-first/first.patch` on the machine that
made this plan: 946 lines added and 287 taken out in 34 files, and 670 and 187 in 28 of tests. It
has 1.0, 1a to 1g and stage 2 (in `src/constants/`, `src/utils/polling.ts` and the four hooks that
ask). One thing in it must change in each of 1a, 1b, 1d, 1e and 1g ("the patch differs"). **1h, 1i
and 1j aren't in it.** Never run npm in a copy whose `node_modules` is linked to another's.

## Words

- **Statement:** one SQL statement, which is what Prisma bills. An `updateMany` outside a
  transaction is three (begin, write, commit).
- **Question:** a page's "anything new?", sent with what it last saw. **Check:** the server working
  out that nothing is. **Whole read:** the table read again, for a page that has something new.
- **Fetch:** the module's request for what players sent, held open for up to 20 seconds. **Look:**
  each time the app checks, while it holds one, whether there's anything to answer with. **Claim:**
  taking what waits, and marking it taken.
- **Session:** one load of Foundry's page, by an id of its own. **Hello:** its first post, sent
  again when the app asks. The app keeps the session of the last one (`helloSession`).
- **Seat:** who asks at a character's sheet: its player, a guest it was lent to (item 107), or the
  campaign's Gamemaster. **Version:** a campaign's number, moved by each change that a page could
  show. **Mark:** a time noted: a character's table was open (`tableSeenAt`), or a player of the
  campaign was here (`playersSeenAt`).

## 1c. The marks, one statement each

**Today** `notePlayersSeen` and `noteTableOpen` (`roll-requests.ts:779-829`) are `updateMany`s,
every 30 and every 5 seconds a page. The second also marks every character lent to the page's
player. **Build:**

- `taken.ts`: `ifThere(write: Promise<unknown>): Promise<void>` lets one error pass, `P2025`, which
  `update` throws where the row is gone and `updateMany` didn't.
- Both become `ifThere(prisma.….update({ where: { id }, data, select: { id: true } }))`. The times
  stay, by `due` (`commands.ts:253-268`). The filter on the old time goes: two copies of the app
  that both write do no harm.
- A lent character is no longer marked itself. It's **read** as open while its own mark is fresh or
  its guest's own character's is, by one pure function beside `openActorIds`
  (`roll-requests.ts:835-850`), which asks it, as 1b does. `lately` is `tableSeenAt` later than
  `OPEN_WITHIN` ago:

```ts
tableOpen(now): { OR: [lately, { loan: { is: { guestCharacter: { is: lately } } } }] }
```

**The trap.** Never ask who has closed by `NOT` over that. A mark never made is null, and `NOT` over
a comparison with null is neither true nor false in SQL: that character would be in neither list. No
unit test shows it, as their stand-in database says true (`src/utils/test-utils-node.ts:225`).

## 1a. A page's check, in one statement

**Today** `tableResponse` (`src/lib/routes/seat-routes.ts:47-109`) finds the seat, reads the
campaign's status and the Gamemaster's rolls, and compares what the page sent with them (`seenAs`,
`src/lib/routes/http.ts:31-47`). Where nothing is new that's 4 statements, 2 for the Gamemaster's
page, every 3 seconds. **Build:**

- `table.ts`: lift what `getCampaignStatus` (`:148-237`) reads into `statusSelect`, and what it
  works out into a pure `statusOf(seat, campaign, made, now)`. `getCampaignStatus` then calls both,
  so the two ways of asking can't disagree.
- `table-check.ts`, new:
  - `checkPlayerTable(userId, characterId, typed)` is one `campaign.findFirst`, where some of its
    `players` is `{ id: characterId, userId, actorId: { not: null }, manualDice: typed }`. The right
    to look is in the question itself, so someone removed is turned away at their next one, as
    today.
  - `checkGmTable(userId, campaignId, actorId)` is one where `{ id: campaignId, ownerId: userId }`,
    asked only where there's a user and `actorId` is a Foundry id (`FOUNDRY_ID`, `constants.ts:2`).
    It leaves the roster out, as whatever changes that moves the version (`campaign-events.ts:355`,
    `:590`).
  - Each selects `id` and `statusSelect`. Where it finds the campaign it answers
    `{ campaignId, characterId?, status }`, the status worked out with none of the Gamemaster's
    rolls.
- `seat-routes.ts`: `tableAsked(request, check, find)` runs the check only where the page sent
  `version` and no `gmrolls`. Where `upToDate(known, status)`, the one comparison, says so, it
  answers `{ kind: 'same', check }`; else the seat, found as today, and whether a check has found
  something new. `tableResponse(request, asked)` then answers 204 on `same`; else the whole view,
  asking the status first, today's way, only where no check has said that something is new.
- **The marks are written on "nothing new" too,** by one
  `noteAtTable({ campaignId, characterId? })`, or nobody would count as open.
- `commands.ts`, `holdCommand` (`:123-154`): what a Gamemaster sends is held, and the campaign's
  version moved, in one `prisma.$transaction([create, update])`. That's how its player's page learns
  of a roll, as the check doesn't ask. Together, so that no page reads between the two, and no roll
  that's held is said to have failed and sent again. **The patch differs:** it moves the version in
  a second write.

**It goes today's way,** by the seat, for a page that sends no version or has seen the Gamemaster's
rolls (but see 1j), for a guest's, and where typed dice were switched on another device.

## 1h. A page whose character Foundry no longer lists

**Today** such a page is sent the whole table at every question. Its view has no moves, favorites
and so on, as the character isn't in the roster (`src/utils/table-seat.ts:165`), while the status
goes by the campaign's switches (`table.ts:199-235`), so the two never match. At stage 2's pace that
would be a whole read a second. **Build:**

- The page says how it was shown. `seenOf` and `tableQuery`
  (`src/features/table/utils/table-query.ts:7-73`) gain `out`, and so does `FLAGS`, last
  (`src/utils/seen-query.ts:2-11`). It's sent as `out=1` only where the view has a `campaign`, no
  `gm`, and says `connected: false`: never by the Gamemaster's page, nor for a character in no
  campaign (`table.ts:366-368`). The server then takes the seven that only a listed character has
  (moves, removes, favorites, effects, Wild Shape, hit points, coins) as off, in 1a's `upToDate` (or
  without 1a, where `tableResponse` compares).
- **Being listed again must move the version.** What Foundry sends does. A player's own choice of
  another character doesn't, unless it ends a loan (`chooseCharacter`, `characters.ts:121-153`), and
  their page would go on saying that the character isn't the campaign's. So that function's first
  read selects the campaign's `id` too, and its transaction moves that version.

Changed on December 25, 2026 to match the build: what the page says of itself is held in
`src/features/table/utils/table-query.test.ts`, new, beside the code that says it, not in the poll's
own suite, `use-table-view.test.tsx`. And moving the version isn't enough for the page that chooses.
A question of its own, on its way just then, can find the seat before the choice and the campaign
after it: the page then has the new version with the old view, and while the game takes no rolls,
nothing else differs. So that page's table begins again, by a `key`, from the view read once the
choice is made (`src/app/characters/[id]/character-table.tsx`).

## 1j. A page that has seen the Gamemaster's rolls

**Today,** once the Gamemaster has rolled as a character from the app, that character's page sends
`gmrolls` for as long as the roll is kept, 24 hours. It would never have 1a's check, and without 1a
this piece saves nothing. At stage 2's pace that's some 42,000 statements more in an evening for
each such page: for five, more than stage 1 saves at light play (worked out). **Build:**

- `gmRollsKey` (`src/utils/gm-rolls.ts:14-29`) says nothing once every one of the rolls has ended:
  `done`, `failed` or `expired`. A page that held a key while a roll was on its way finds it gone,
  reads the view once more with the result, and is back on the check. `lost` hasn't ended, as an
  answer may still come. A new roll moves the version (1a).
- **Any answer that changes a Gamemaster's row moves the version,** as no key tells of it any more.
  A roll said to have taken too long can still be answered: made after all, or failed with some of
  its hit dice made (`roll-requests.ts:612-628`). So `recordRollResult` (`:647-667`) reads the row's
  `role` first, and its early return (`:653`) is then a player's alone.

Changed on December 25, 2026 to match the build: that early return is gone. With the role read
first, a player's answer that closes nothing the game asked writes nothing more without it.

## 1b. A look, in one statement

**Today** a held fetch claims every second whether or not anything waits, then reads who is open
(`src/app/api/bridge/commands/route.ts:274-300`): 5 statements. **Build:**

- `bridge-look.ts`, new: `anythingWaits(campaignId, began)`, where `began` is who was open as the
  fetch began. Every ten minutes a campaign, by `due` and `PRUNE_EVERY`, it says yes without asking,
  since the claims also clear old rows as they run (`cookbook.ts:261-263`, `note-sync.ts:376-384`).
  Else it's one `campaign.findFirst` by the campaign's id, where **any** of these holds:
  1. a roll waits: `rollRequests some rollsWaiting(now)`;
  2. it takes notes, and a change is due: `journalBooks some { writes some notesDue(now) }`;
  3. it takes notes' orders (`noteFeatures has 'orders'`), and one is due, likewise;
  4. it takes dishes, and one is due: `cookbookDishes some dishesDue(campaignId, now)`;
  5. a page opened: `players some { actorId not null and not in began, ...tableOpen(now) }`;
  6. a page closed: for any `actorId` of `began`, `players none { actorId, ...tableOpen(now) }`.
- `rollsWaiting`, `notesDue` and `dishesDue` are lifted from the claims (`roll-requests.ts:552-576`,
  `note-sync.ts:392-400`, `cookbook.ts:212-226`), which go on using them. Due is waiting, or handed
  over and never answered.
- `holdForCommands` becomes: look; if the answer is yes, **read who is open, then claim**; else wait
  and look again. Where who is open has changed, it answers at once with none; where the request was
  given up on, it stops; else it claims, and answers with what came, if anything did. What follows a
  yes is its own function, `answerWaiting`, or the linter finds it too complex.

**The rule that matters.** A roll claimed and not handed over is lost. So who is open is read before
the claim, never after, and `request.signal` just before it, as today (`route.ts:283-284`).

**It may say yes in vain,** as for a roll the module's version can't take. **It must never say no in
vain,** and there **the patch differs.** Its sixth looks for a row whose marks are old or empty
(`tableClosed`), and misses an actor whose player was removed or whose character was deleted: the
module would count it as open for 20 to 40 seconds, not one. `none` finds that, and a mark never
made too, as Prisma writes `NOT EXISTS` (printed, not run).

Changed on December 25, 2026 to match the build: it's run since, on a scratch database of 4,000
campaigns. Postgres finds each character's row by the index of its campaign and actor, and the whole
look takes about half a millisecond there (measured).

## 1e. The whole read asks only for what's there

**Today** a page that has something new reads the combats, the saves the game asks, the Gamemaster's
rolls, the dice asked for and the loans every time, though most are mostly empty: 11 statements, 7
for the Gamemaster's page. **Build,** in `table.ts`:

- The campaign's own read (`:360-365`) also counts them, by `_count` with a `where` for each
  (`countsFor(seat, campaignId, now)`). `now` is taken before it, and used by every read after.
- Each later read is made only where its count isn't zero (`readTable`, `linksWithNews`,
  `seatLoans`); the chat and the sheet always. The Gamemaster's seat counts only combats and saves.
- **The view's version is from that same statement,** as today, so what comes after is found at the
  next question.
- **A count may say too much, never too little.** So a count and its reads share one condition, to
  which each read adds its own actor (combats need none). `gmRollsOf` is there (`:68-80`). Lift the
  other three: `promptsShown(campaignId, now)`, with `promptsOpen(now)` in it, out of `heldPrompts`
  and `openPrompts` (`:246-259`, `:278-283`); `openAsks(campaignId, now)`, in `dice-asks.ts`, out of
  `:129-135` and `:183-189` there; and `loansOf(seat)`, in `loans.ts`, out of `:333-336` there.
- **Saves and dice asks are counted for the whole campaign,** never for the seat's own actor. A
  companion's go by its key, which is in the very row being read, and those of the characters on the
  "also playing" strip come once the loans are known. Counted by the actor, neither would be read.
- **The patch differs:** leave the count of the Gamemaster's rolls out where `gmRollsOf` answers
  `undefined`, as for a character that plays no actor yet (`table.ts:72`). As it is, it counts
  everyone's.

## 1g. Old rows, and edits that change nothing

- **The clearing.** `holdCommand` deletes the seat's rolls older than a day at every send
  (`commands.ts:150-152`). Do it at most every `PRUNE_EVERY` a seat, by `due`. Where it fails, log
  it, and answer the roll's id all the same. **The patch differs,** and so does today's app: they
  answer 500 for a roll that is held, and it's sent twice.
- **A chat card edited to say the same.** The module sends a message again whenever Foundry changes
  it, often with nothing new in it. `changeMessage` (`campaign-events.ts:283-295`) first reads the
  held one. Where all that would be stored is the same (time, readers, whether it's public, the data
  by `isDeepStrictEqual`, whatever its keys' order), and it wouldn't become the Gamemaster's
  (`madeForGm`, `:767`), it sets `nothingNew`, and `applyCampaignEvent` (`:93-130`) leaves the
  version where it was: an attack then moves it 3 times, not 5 (measured). `lastSeenAt` still moves.
  Compare with what storing would give, `JSON.parse(JSON.stringify(data))`, as a key left
  `undefined` isn't stored.

## 1f. The module's secret, proven once

**Today** each post from Foundry, and each fetch, works the campaign's secret out anew: a slow hash
by design, 38 ms of processor each time (measured; `src/lib/campaign-secret.ts:37-51`). **Build**
`proveSecret(secret, hash)` beside `verifySecret`, for `campaigns.ts:476` alone: a `Map` from the
stored hash to a digest of the secret that matched it (HMAC-SHA-256, under 32 random bytes made as
the process starts and kept nowhere). Same hash and same digest, by `timingSafeEqual`, is a yes at
once. Anything else goes to `verifySecret`, and only a yes is remembered, for 1,000 hashes at most,
the oldest let go first.

**The rules.** The stored hash is still read at every post, so a secret changed, or a campaign
removed, counts at once. A wrong secret always takes the slow way, so guessing is no quicker. The
secret itself is never held.

## 1d. How far the chat was read, saved less often

**Today** each new line in view saves the player's place: one Server Action, 5 statements, for every
page that has the chat open. **Build** `src/features/table/hooks/use-chat-place.ts`, which takes
over from `use-chat-read.ts:40-46`, by the same Server Actions
(`src/app/characters/actions.ts:156-192`). Saved:

- at once, where nothing was saved in the last minute; else as that minute ends, the place then;
- whatever isn't saved yet, as soon as the chat goes out of view, the page is hidden
  (`visibilitychange`) or goes (`pagehide`), or the table is left (the effect's cleanup);
- never a place that the view brought from another device (`view.chatReadAt`), saved again today.
  **The patch differs:** it saves that too. Give `useChatPlace` the view's own `chatReadAt` as well,
  and save only a place later than it.

Changed on December 25, 2026 to match the build: it's given the view's own in the stead of the one
the page was opened with, not as well, since a place saved only ever moves on.

**The price:** another device counts up to a minute's lines as unread, and so does the next visit
after a page that died, or closed before its last save.

## 1i. A Foundry page that has closed

**Today** the fetch that a closed or reloaded Foundry page leaves behind is held for up to 20
seconds more. A player's plain roll goes to whichever fetch looks first (`roll-requests.ts:552-576`
asks no session for it). So the first one sent in that time goes to the page that's gone: always
while Foundry is still loading, and about every second time once it's back. Nobody makes it, and its
player is told so 75 seconds later (read in the code, seen on no real site). **Build both halves.**

**Once Foundry has said hello again, the app can tell by itself.** A fetch that began as the last
session to say hello, and no longer is, is handed nothing:

- `commandsFor` (`src/app/api/bridge/commands/route.ts:191-241`) is given the `helloSession` that
  `findEventCampaign` found, with the id (`:136`). Where it's the fetch's own session, the fetch is
  `current`.
- `anythingWaits` takes a `current` fetch's session, for a seventh condition:
  `helloSession: { not: session }`.
- `claimAll` (`:250-267`), for a held `current` fetch, compares the two again in the campaign it
  reads first (`:256`), as a look may say yes unasked, or the hello come after it. Where they
  differ, it claims nothing and says `'replaced'`, and the fetch is answered at once with none.

**Two tabs of one Gamemaster** both fetch (the module's `scripts/bridge-role.mjs:15-17`), and each
says hello again after the other has, as the app asks (`src/app/api/events/route.ts:272-279`), every
30 seconds at most. Each time, the other's fetch is answered with nothing and asks again at once;
not `current` now, it's held and takes players' rolls as today.

**Until that hello, only Vercel can tell, and only where asked,** by a new `vercel.json` that names
that one route, whose `holdForCommands` listens already:

```json
{
  "functions": {
    "src/app/api/bridge/commands/route.ts": { "supportsCancellation": true }
  }
}
```

**Never every route:** Vercel may then stop a function whose caller has gone, even if its code
doesn't listen (https://vercel.com/docs/functions/functions-api-reference), and a save must finish.
The route keeps its own `maxDuration` (`commands/route.ts:54`), by the host's public builder
(https://unpkg.com/@vercel/next@43.0.1/dist/index.js, lines 17984-18001). Read, never tried.

Changed on December 25, 2026 to match the build: that builder's own code for this, run on the app's
build, gives this route its 30 seconds and the cancellation both, and gives no other route either
one. It's still to be seen on Vercel itself.

**What stays:** a roll is made if Foundry fetches again within 30 seconds of it
(`ROLL_PENDING_FOR`). If not, its player is told then, not after 75. One that Foundry already had as
it closed is still lost.

## What still costs a lot

- **A guest's page** goes today's way at every question, with the check's one statement on top: 8
  statements, 115,000 in a light evening at stage 2's pace against 37,000 today (worked out). For
  later: ask for its campaign by a loan with `{ characterId, actorId: A, manualDice }`, whose
  `character` has `{ campaignId: C, actorId: A }` and whose `guestCharacter` has
  `{ userId, campaignId: C, actorId: { not: null } }`. C and A are what the page last saw and sends;
  they only narrow it, so they need no trust.
- **A companion's pane, a party's sheet and a book of notes** ask as today (5, 3 and 4 statements a
  question). 1a's pattern would serve each, once one shows in a bill.

## What happens in each failure

| What fails                                              | What happens                                                                                                        |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| The check is wrong, and says "nothing new"              | The page stands still until the next version: the one fault that matters here, and what the comparison below is for |
| A Gamemaster's roll can't be held, or its version moved | Neither is written, and its page says that it wasn't sent                                                           |
| A check, a look, or who is open can't be read           | As today: the page asks again; the fetch is answered as unavailable, with nothing claimed                           |
| A mark can't be written, or old rows cleared            | Logged, and the page or the roll is answered all the same                                                           |

## Tests

The cases named by their line change on purpose. **What it takes** (counted, with stages 1 and 2 in
the throwaway): of today's 13,073 unit tests 216 failed, none by a real fault. 110 want a `_count`
on the campaign's row that `table.test.ts`, `party.test.ts` and `campaigns.foundry.test.ts` write by
hand; 32 a stand-in for a new function (`checkPlayerTable`, `checkGmTable`, `anythingWaits`, and
`proveSecret` in `campaigns.test.ts`); 27 the busy pace's name; and 25 are frozen lists. The rest
are named here and in [`pace.md`](pace.md#tests).

Changed on December 25, 2026 to match the build: each of the app's servers now remembers when it
last let a seat's old rows go, and when a campaign's look last said yes unasked, so a frozen list
would hang on which case ran first. The routes' test notes both before each case, as it does the
marks. The stored rows' lets old ones go at every send, and of its lists only the two of a
Gamemaster's roll change. And `guests-e2e.mjs` doesn't turn away from the chat before `:337`: its
page has just been loaded, so the place it waits for is that page's first, which is saved at once.

| File                                                                                                                               | Cases, and why                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ---------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `table-check.test.ts`, new                                                                                                         | The check's status is the seat's own, at both seats. **Then each thing compared, changed alone** (the version, live, a kind, a feature, each switch, typed dice), must say "new". Nothing for another's character, a guest's or another's campaign                                                                                                                                                                                                                                                                                                                                                     |
| `bridge-look.test.ts`, new                                                                                                         | Each kind of row that a claim takes makes the look say yes. A page opened, closed or never marked, a guest's of each, and an actor that nobody plays any more. Yes unasked at first and every ten minutes. 1i: another's hello, asked about only for a `current` fetch                                                                                                                                                                                                                                                                                                                                 |
| `src/app/api/characters/[id]/table/route.test.ts`, `src/app/api/campaigns/[id]/characters/[actor]/routes.test.ts`                  | Nothing new: no seat looked up, the marks written; 1h's `out=1` too. Something new: the seat found, the view sent, no status asked. The check finds nothing: today's way, 404 where the seat is gone                                                                                                                                                                                                                                                                                                                                                                                                   |
| `src/app/api/bridge/commands/route.test.ts`                                                                                        | Only looks while nothing waits. Who is open is read before a claim, and a change in it claims nothing; nor does a fetch given up on since its look. 1i: a fetch replaced is answered at once, and the roll still waits; the older of two tabs still takes a plain roll. Three of today's cases change, with a stand-in that says yes at each look (tried): who is open is read 22 times in twenty seconds, not 21 (`:726`); a character that opens or closes is seen after one claim, a second later, not two (`:738`, `:747`); and where who is open can't be read again, nothing is claimed (`:780`) |
| `roll-requests.test.ts`                                                                                                            | Marks by the row's id: a row gone changes nothing, any other error is thrown. A lent character is open by its guest's mark, at either page. 1j: a late answer to a Gamemaster's roll moves the version, made or with only some hit dice made; a player's doesn't by itself. Three of today's change: `:2295`, `:2335`, `:2360`                                                                                                                                                                                                                                                                         |
| `table.test.ts`                                                                                                                    | Each read is made only where counted, at each seat. No count of the Gamemaster's rolls for a character that plays nobody. **A save asked only of a companion, and one only of a character on the strip, are still read,** and dice the same. The campaign's own read has its counts (`:238`)                                                                                                                                                                                                                                                                                                           |
| `commands.test.ts`, `campaign-events.test.ts`                                                                                      | A Gamemaster's roll and its version in one transaction; a player's moves none. Old rows cleared once in ten minutes a seat (`commands.test.ts:92-104`), the roll's id answered where that fails. An edit that says the same, its keys in another order, moves nothing; one whose readers alone changed does, and one that becomes the Gamemaster's                                                                                                                                                                                                                                                     |
| `src/lib/campaign-secret.test.ts`                                                                                                  | Proven once, then known. A wrong one is never known. A changed secret counts at once                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `src/utils/gm-rolls.test.ts:43-79`, `table.test.ts:1109`, `:1456-1484`, `companions.test.ts:787`                                   | 1j: a key only while a roll can still change                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `src/features/table/hooks/use-chat-place.test.ts`, new, and `src/features/table/__tests__/game-table.integration.test.tsx:312-336` | At once, then once a minute, and at each way of leaving; never a place that came from the server                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `src/utils/seen-query.test.ts`, `src/features/table/hooks/use-table-view.test.tsx`, `characters.test.ts:225-283`                   | 1h: `out` only for a player's character in a campaign that doesn't list it. Another chosen moves the version, in the same transaction                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| e2e `guests-e2e.mjs`                                                                                                               | `fresh(THORIN)` (`:95`) reads the lent character's own mark **or its guest's**, for `:342-344` and `:428-430`. Before `:337`, turn away from the chat. One new case, the trap of 1c: empty the guest's mark by SQL and close the lent character's own player's page. The module's list must be without it within 25 seconds                                                                                                                                                                                                                                                                            |

**Teach the stand-in database to count, before 1e** (`prismaFake`, `src/utils/test-utils-node.ts`).
It gives rows back whole (`:319`), so a `_count` is whatever a test wrote by hand, and a `where`
that forgets something in `countsFor` would pass every unit test. It also answers `is: null` and
`isNot: null` the wrong way round (`:191-196`; tried). The patch's `tableClosed` asks just that, and
1b above doesn't: mend it if anything does.

**The frozen lists** (`src/__tests__/golden/`) record what the app answers and what it asks of the
database. In the throwaway 15 of the routes' 141 cases changed, and 7 of the 23 stored rows
(counted): each in what was asked. If a status, a header or a body changes, the piece is wrong.
Write each again with its piece's commit; the refusals' and the wire's shouldn't move. **Their
world's campaign** (`routes.golden.test.ts:162`) needs a `_count` and its players, as in the patch,
or "player, unchanged" shows nothing of 1a.
Changed on December 25, 2026 to match the build: that world needs its players alone. The stand-in
database counts its rows, by the relations the schema has, so no `_count` is written by hand, and
the reads of what the world has none of (saves asked, the Gamemaster's rolls, loans) left the lists.

**The proof that matters most,** before 1a, 1b, 1e and 1g are merged: make random campaigns in a
scratch database, with rows of every kind in every state, stop the clock, and ask the app at bd9e543
and the new code the same things. The check, the look, who is open and the whole view must come out
the same, but for 1j's key. In the throwaway one of 74,000 differed, where a heartbeat had come
between. Start from its scripts (`src/db/__db__/` in its copy), never committed. Most campaigns must
take rolls, and some hold a Midi-QOL save closed just now: without them it missed a count that
forgot such saves. Add a player removed and a character deleted with their page open.

## What must not change

- What any page shows, and who may see it: no right is remembered, each question asks again.
- The times: a page counts as open for 15 seconds, and is marked every 5. Midi-QOL waits by them.
- The module and its PROTOCOL.md, the schema, every environment variable, and what
  `getCampaignStatus` and `getTableView` answer, but for 1j's key.

## At the table

Nothing should be felt. Try a roll, an attack, a save that Midi-QOL asks for with one player's page
closed, a note, a dish, an item handed over, a turn ended, a character lent and taken back. A player
removed with their page open is turned away at once. The Gamemaster rolls as a player's character,
and their page says so. A phone is locked with the chat open: the same character on a laptop may
count too many lines unread, never too few. On the live site, reload Foundry and roll from the app
within ten seconds: it should go as the end of 1i says.

## Size, and what isn't known

- 29 files beside tests, 23 of them in the throwaway (some 780 lines, and 240 out); 1h, 1i and 1j
  add some 100 lines, as a guess. **An evening** then takes 98,000 statements at light play, not
  272,000, and 237,000 at heavy, not 478,000 (worked out).
- Among some 550 campaigns the database found each new question's rows by an index (measured). **Not
  known:** the same among thousands, and for 1b's `none`: read its plan (`EXPLAIN`) before it's
  merged; and what Vercel does with 1i's file.
