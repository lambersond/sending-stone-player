# Stage 3: told at once

**Not built.** The owner chose on December 25, 2026 to wait until enough tables play (3A). What
follows is the plan for then.

Part of [batch 18](README.md), which wins where the two differ and says where the figures come from.
It cites the app at bd9e543, before stages 1 and 2, and the module at cb10cec, whose code doesn't
change. **It starts on the owner's word, and only over stages 1 and 2** ([questions](questions.md),
[pace](pace.md)): without them an evening with the bell still takes 84,500 statements at light play
and 359,000 at heavy, not 51,000 and 217,000 (worked out).

The way is Ably, used as a bell. It was built whole in a throwaway, and run with the real module and
a stand-in for Ably. The throwaway's patch (`/home/user/wt/b18/try-bell/bell.patch`) was only on the
machine that made this plan, and may be gone by then: this page is meant to be enough without it.
The other way, the app's own streams, is near the end.

## Words

- **Ring:** a tiny message sent through Ably after a change is saved. It says "look", and nothing of
  the game.
- **Channel:** what a ring is sent on, and a page listens to. **Stream:** an answer that the server
  never finishes, so that it can say more later. A browser holds one with `EventSource`, without a
  library.
- **Key:** Ably's password for the app, kept on the server. **Pass:** what a page gets instead:
  signed by the server, it opens one channel, to listen only, for an hour.
- **Fetch:** the module's request for what players sent, which the app holds open for up to 20
  seconds. **Look:** the app checking whether anything waits for it.
- **Open:** a character whose table is on a screen (`tableSeenAt`). The module is told who is, and
  Midi-QOL waits for them alone.

## What it rests on: check it first, as months may have passed

- **Stages 1 and 2 are in, and moved the lines cited here:** go by the names. A page asks every
  second while the table is busy and every 3 at rest (`pollDelay`), a companion's pane every 3 and
  as its table hears of a change. The app looks for the module every half second (`anythingWaits`),
  and a page asks after its own roll as often.
- **All that a page shows of the game moves the campaign's version,** but for the few under the
  rings' table. Five places move it (`src/db/campaign-events.ts:119-121`, `src/db/chat.ts:46`,
  `src/db/loans.ts:36`, `:143`, `src/db/roll-requests.ts:664`), and since stage 1 `holdCommand` and
  `chooseCharacter`. List them again (`grep -rn 'version: { increment' src/db`; the rest are a book
  of notes'), and the kinds of event: a new one needs its ring.
- **An open page is marked every 5 seconds, which counts for 15;** a roll not fetched within 30 is
  never made (`src/constants/sending-stone.ts:766-774`).
- **The app has no Content-Security-Policy that keeps a page from Ably** (`next.config.ts:24-32` is
  the launch worker's), and no text on privacy.
- **Ably's addresses, limits and prices** are those of December 24 and 25, 2026. Its prices and
  libraries had changed that fall: read them again.

## What it brings

|                                         | After stage 2                 | With the bell    |
| --------------------------------------- | ----------------------------- | ---------------- |
| A change, on a page                     | 0.5 s; nine in ten within 1.0 | 0.5 s; 0.8       |
| The same, on the last of a table's six  | 0.9 s; 1.1                    | 0.7 s; 1.1       |
| A roll, in Foundry                      | 0.3 s                         | 0.1 s            |
| The player who rolled is told           | 0.9 s                         | 0.6 s            |
| Statements in an evening, light / heavy | 178,000 / 332,000             | 51,000 / 217,000 |

Changed on December 26, 2026 to match the build: measured again on the release build, an evening
after stage 2 takes 183,000 / 349,000. The bell's figures come from the same count as the old ones,
so they're low by about as much ([the README](README.md), "What it costs").

**On a page the two are nearly equal:** the bell has a change on the last of the six 0.2 seconds
sooner. What a player sends to Foundry, such as a roll, is there 0.2 seconds sooner too, and the
bell asks less. Measured, but for the last row; the bell's times with a stand-in that passed a ring
on after 50 ms, a guess.

## How it goes

A change is saved, and the app rings. Each open page hears it, waits 0.3 seconds for what comes with
it, and asks its usual question: what it may see is decided there, as today. With its stream up it
asks besides only every 30 seconds; when the stream fails, it's back at stage 2's pace at once. The
app itself listens for the module, as it holds a fetch.

- **A ring carries one word,** `look` or `answered`, and nothing of the game. Someone removed hears
  it, asks, and is turned away.
- **It goes once the write's own `await` has returned,** never inside its transaction, or a page
  reads too soon. It's never waited for, and no save fails or is slow for it.
- **Every write that moves the campaign's version rings its pages.** The mend for a silent service
  rests on it.
- **With no key set, the app is as it was:** the same requests, statements and answers. The frozen
  lists hold it: in the throwaway not one of their 617 answers changed.

## What is built

### `src/lib/bell.ts`, on the server alone

- `bellOn()`: whether `ABLY_KEY` is set (`name:secret`). `ABLY_URL` moves the address for the tests;
  else it's `https://main.realtime.ably.net`. (Some block lists have Ably's older hosts; none we
  searched has this.)
- `ring(campaignId, who, word = 'look'): void`, where `who` is `'pages'` or `'game'`. It posts
  `{ name: 'bell', id: <random>, data: word }` to `/channels/{channel}/messages?clientType=server`,
  with the key (`Authorization: Basic`) and `X-Ably-Version: 1.2`
  (https://ably.com/docs/api/rest-api). It gives up after 2 seconds, tries once more after a 503,
  drops a 429, never rejects, and logs one line a minute at most.
- Next's `after()` holds it, as Vercel may stop a function once it has answered. **Load
  `next/server` inside `ring`, and only with a key:** at the top of the file it breaks a frozen list
  whose test runs as a page ("Request is not defined", seen).
- **Two channels a campaign,** `pages:<hash>` and `game:<hash>`, the hash an HMAC of the campaign's
  id under the key's secret. The game has its own, or nearly all that the module posts would wake
  its fetch. **A colon, not the throwaway's hyphen:** Ably's wildcards stand for whole parts between
  colons, so only then can the key be limited to `pages:*` and `game:*`
  (https://ably.com/docs/auth/capabilities).
- `listenAddress(campaignId, userId)`: a page's address, with its pass:
  `GET /sse?channels=…&v=1.2&heartbeats=true&accessToken=…` (https://ably.com/docs/api/sse). The
  pass is a JWT, HS256, by `node:crypto`: `kid`, `iat`, `exp` an hour on, `x-ably-capability`
  `{"pages:<hash>":["message-subscribe"]}`, and `x-ably-clientId`, an HMAC of the person's
  id. **Left out, the capability means all that the key can do**
  (https://ably.com/docs/auth/token/jwt): a test must hold it. The id is one a person, never one a
  page load, as Ably charges by it.
- `listen(campaignId, signal)`: the held fetch's ear, at the same address, with the key in a header
  and `clientType=server`, so that nobody is counted. (The throwaway used a pass; the key wasn't
  tried.) It answers `{ open(), next(ms), close() }`: `next` ends at a ring, at one that came since
  it was last asked, or after `ms`. One not open within a second is given up.

### Where a page gets its address

- `GET /api/characters/[id]/bell` and `GET /api/campaigns/[id]/bell`, new, behind the seat checks
  that their tables use: `{ url }`, or 204 with no key or no campaign. `POST` to the first is a
  page's closing word (below).
- The pages that draw a table or a party are given a `bell`, `{ path, closes }`: where to ask, and
  whether to say the closing word. Only where there's a key: `character-table.tsx`,
  `gm-character-table.tsx` and both `party/[group]/page.tsx` under `src/app`, by way of
  `game-table.tsx` and `party-page.tsx`.

### `src/hooks/news-store.ts`, in the page

One stream a page, shared by its loops, and a small `useNews(bell)` that opens it. **`EventSource`
isn't left to itself:** with a pass that has run out it asks the same address every 3 seconds
forever, and after an answer that isn't 200 it never asks again (seen in Chromium).

- **At the first error it's closed.** One that carries data is Ably's own word that the pass is no
  good: a new address is asked for. One without is a broken line: the same address (kept for 55
  minutes), after 1 second, then 2, 4 and so on to 60, each a fifth more or less. **That wait starts
  over at a message or a heartbeat, never at `open`:** a bad pass opens too.
- **Nothing heard for 45 seconds,** not even a heartbeat, and it's taken for dead: iPhones are
  reported to hold dead streams that say they're open. How often Ably sends one here isn't written
  down (its library gets one every 15, https://ably.com/docs/connect), so time it before you settle
  on 45.
- **As it opens, each loop reads once,** as what changed before then rang for nobody here.
- **As the page is hidden it's closed;** as it's shown, a new one is opened, and the page asks at
  once besides.

### Who hears it

**The three loops:** `src/features/table/hooks/use-table-view.ts:67-90`,
`src/features/companions/hooks/use-companion-view.ts:114-142` and
`src/features/party/hooks/use-party-sheet.ts:91-116`, about 15 lines each, through one
`pollEar(signal, poll)`.

- **At a ring:** read after 0.3 seconds, and no sooner than 1 second after the last read ended; one
  heard during a read brings one more. **The 0.3 is what makes the bell pay:** an attack moves the
  version three times in a quarter of a second, and a page that read at once read again 2 seconds
  later.
- **With the stream up,** the next question is 30 seconds off, a tenth more or less, or every page
  asks in the same instant. With it down, all is as after stage 2.
- **The mend for a silent service (written, never tried).** If one of these 30-second checks finds a
  new version, and no ring has come since a second before the last read, nor comes in the next 2,
  rings are being lost: the page goes to stage 2's pace until it next hears one.
- `src/hooks/use-read-again.ts`: no reads of its own as a roll ends, while the stream is up.

**The page that rolled.** `follow` (`src/utils/lifecycle.ts:64-66`) waits for `CHECK_EVERY` **or for
the word "answered"**. The game answers in a third of a second, so the word can come before the wait
begins: the store keeps when it last heard one, and if that's since the roll was sent or last asked
after, the page asks at once. The loops above don't heed this word.

**The app, for the module's fetch.** In `holdForCommands`
(`src/app/api/bridge/commands/route.ts:274-300`): listen, **then** look, or a roll sent between the
two waits; and look as it ends. While the ear is open, `ear.next(…)` takes the place of the
half-second wait, for 5 seconds or what is left of the 20; when it isn't, the half second is back.
Close it however the fetch ends. The 5 seconds are what a roll waits when its ring is lost, and how
soon a closed page is noticed, for some 2,000 statements an evening (worked out, and in the table
above). The patch has them; the times above were measured without.

### Who is open

- With a key, a mark is written at most every 20 seconds and counts for 75, as a listening page asks
  only every 30. `noteTableOpen` and `tableOpen` take both numbers from one function, which gives
  today's 5 and 15 with no key.
- **The closing word.** As a page is hidden or goes (`visibilitychange`, `pagehide`), it says so, by
  `fetch` with `keepalive`. `noteTableClosed` sets the character's mark 60 seconds back, which
  leaves it the 15 it has today; for a guest, their own character's. The Gamemaster's page has none.
- **It has two conditions,** a test for each. Only a later mark is moved, or a character closed a
  while ago is open again for 15 seconds. And this running copy of the app forgets that it marked
  the page, or one shown again within 20 seconds isn't marked, and counts as closed while it's on a
  screen. (A second running copy can't know it: closed until the next mark. Read, not seen.)
- A closed page is let go within 15 to 20 seconds, much as today; a killed browser, which says
  nothing, within 45 to 80 (measured).

### The setting, and the page on privacy

- `ABLY_KEY` in `default.env` and README.md, optional. The key's own rights at Ably: `publish` and
  `message-subscribe`, on `pages:*` and `game:*`.
- `/privacy`, new, linked from the footer (`site-footer.tsx`) and the sign-in page. Ably keeps the
  made-up id for up to 13 months, and records of connections, with players' network addresses, for
  up to 30 days. It leaves telling them to us, and says that its services aren't meant for children
  under 16 (https://ably.com/privacy-v2). **Whether that suits the players, and the page's words,
  are the owner's to settle.**

## Every place a ring is sent

|   # | After                                                                         | Where, at bd9e543                                                                                                                                                                                                      | Rings                                    |
| --: | ----------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
|   1 | A post from Foundry is taken, of any kind                                     | `POST`, `src/app/api/events/route.ts`, after `:99`, **where the post moved the version:** `applyCampaignEvent` (`src/db/campaign-events.ts:93-130`) says so in its answer, not a second list of kinds, as in the patch | Pages                                    |
|   2 | Any post, a heartbeat too, that ends 120 seconds of silence                   | The same place, by `lastSeenAt`, which `findEventCampaign` (`src/db/campaigns.ts:471-474`) reads with the campaign only where there's a key                                                                            | Pages                                    |
|   3 | The game's answer to a roll, a move or a turn is stored                       | `recordCommandResult`, `src/db/roll-requests.ts`, after `:638`, a row having changed                                                                                                                                   | Pages, "answered"                        |
|   4 | That answer marked a message, closed a save, or was for a Gamemaster's roll   | `recordRollResult`, after `:661-666`                                                                                                                                                                                   | Pages                                    |
|   5 | The module fetches after 45 seconds without                                   | `commandsFor`, `src/app/api/bridge/commands/route.ts`, after `:198`, by `bridgePolledAt`, read as in 2                                                                                                                 | Pages                                    |
|   6 | Anything is sent to the game: rolls, items, End Turn, hit points and the rest | `holdCommand`, `src/db/commands.ts`, after `:149`; for a Gamemaster's roll, after 1a's transaction (its row and the version)                                                                                           | Game; for a Gamemaster's roll, pages too |
|   7 | A note or an order is written                                                 | `guarded`, `src/db/notes.ts:392-401`, now handed the book, for six of its nine callers (`:439`, `:519`, `:702`, `:767`, `:830`, `:909`). The other three only drop something waiting                                   | Game                                     |
|   8 | A dish comes from the recipe book, or waits again after the game's error      | `src/db/cookbook.ts`, after `:128` and after `:366-371`. **The second isn't in the patch:** a dish leaves `recordCommandResult` at `roll-requests.ts:611`, before row 3's place                                        | Game                                     |
|   9 | A character's page is opened                                                  | `noteTableOpen`, `src/db/roll-requests.ts:806-829`, where this running copy hadn't marked it in 75 seconds; 1a's `noteAtTable` knows the campaign                                                                      | Game                                     |
|  10 | A character is lent                                                           | `lendCharacter`, `src/db/loans.ts:94-150`                                                                                                                                                                              | Pages                                    |
|  11 | A loan ends                                                                   | `endLoan`, `src/db/loans.ts:179-214`, which must read its campaign's id too                                                                                                                                            | Pages, game                              |
|  12 | A player is removed                                                           | `removePlayer`, `src/db/campaigns.ts:401-419`                                                                                                                                                                          | Pages, game                              |
|  13 | A campaign is removed                                                         | `removeCampaign`, `src/db/campaigns.ts:422-430`                                                                                                                                                                        | Pages, game                              |
|  14 | The chat is cleared in the app                                                | `clearCampaignChat`, `src/db/chat.ts:33-50`                                                                                                                                                                            | Pages                                    |
|  15 | A character is given another actor, or deleted                                | `chooseCharacter`, which since 1h knows the campaign and moves its version, and `deleteCharacter`, which must read its id, `src/db/characters.ts:121-177`. **Not in the patch**                                        | Pages, game                              |
|  16 | Typed dice are switched on or off                                             | `setCharacterManualDice`, `src/db/characters.ts:202-211`; `setLoanManualDice`, `src/db/loans.ts:311-320`; both must read the campaign's id. No version moves, yet two of the e2e's suites fail without it              | Pages                                    |

**What nobody rings for:** a journal, the recipe book's card, how far the chat was read, a roll's
going from "sending" to "rolling". And what the clock alone changes: a game silent for 120 seconds,
a module that stopped fetching 45 seconds ago, a Gamemaster's roll that ran out or was lost. The
journal and the recipe card go on asking by themselves; a page finds the rest at its next check, up
to 30 seconds later than now.

## What happens in each failure

| What fails                                                              | What happens                                                                                                                                                                                                                                          |
| ----------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ably is down, broken, over a limit, blocked at home, or refuses the key | Pages are at stage 2's pace at once, the held fetch at its half second. No roll was lost in any of nine ways tried (measured). (The console's red line for each try can't be hidden.) Pages try again, and were back 32 to 36 s after the service was |
| It takes rings and passes none on                                       | Each page is up to 30 s behind, once; then the mend above. A save asked in that time comes late to its player's page, and how it closed, sent for 6 s only (`PROMPT_NOTICE_FOR`), perhaps never. A roll waits up to 5 s, all the while                |
| It refuses rings but keeps streams up, as past Ably Free's messages     | The same, but the app's log says so (by reading, not tried)                                                                                                                                                                                           |
| An eleventh tab of one person's                                         | Ably takes ten streams for each id (https://ably.com/docs/platform/pricing/limits): this one asks at stage 2's pace                                                                                                                                   |
| One character on a phone and a tablet, the phone laid down              | The closing word is the character's, not the phone's: closed until the tablet's next question, up to 30 s, and a save that Midi-QOL asks for then goes to Foundry. Left as it is                                                                      |

## Tests

| File                                                                                          | Cases, and why                                                                                                                                                                                                                                                                                                   |
| --------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/lib/bell.test.ts`, new                                                                   | No key: nothing sent, nothing loaded. A ring's address, headers and body, and each way it can fail. **Every pass names one channel, listening only, one hour, and a person's id,** and neither shows what it was made from                                                                                       |
| `src/__tests__/rings.integration.test.ts`, new                                                | Each row of the table: who is rung, with which word, and **after** the write. Every write that moves the campaign's version is among them                                                                                                                                                                        |
| `src/hooks/news-store.test.ts`, new                                                           | A stand-in `EventSource` and a stopped clock: three rings in a quarter of a second, one read; one during a read, one more; a read as it opens; each error; 45 s of silence; hidden and shown; one closing word. The mend: a version nobody rang for; a ring a second late, no doubt; a ring heard, trusted again |
| The three hooks' tests                                                                        | 30 s with the stream up, stage 2's pace with it down. With no `bell`, no stream                                                                                                                                                                                                                                  |
| `src/utils/lifecycle.test.ts`; `src/hooks/use-read-again.test.ts`, new                        | "answered" during the wait, and before it. No reads of its own with the stream up                                                                                                                                                                                                                                |
| `src/app/api/bridge/commands/route.test.ts`                                                   | Listens before its first look; looks at both ends, every 5 s and at a ring; every half second with the ear shut; closes it on every way out                                                                                                                                                                      |
| The two new routes' tests; `src/app/api/events/route.test.ts`; `src/db/roll-requests.test.ts` | 204, 401 and 404; a guest's closing word, and its two conditions. Which posts ring. The marks' times, with a key and without                                                                                                                                                                                     |
| e2e: `bell-service.mjs`, the stand-in, and `bell-e2e.mjs`, new                                | A change on two pages, a roll, a closing word; then the service down, mute, refusing, a pass run out. `rolls`, `prompts` and `guests` once more with it; `midi` and `companionsaves` would need 100 s for a killed browser (`midi-e2e.mjs:1018-1020`, `companionsaves-e2e.mjs:545-547`)                          |

## In what order

1. **The owner:** the key with its rights, an alert on the bill, the words on privacy, a question to
   Ably on fair use (below). Ably Free is enough for the first tables: no card, no end, 500 people
   and 6 million messages a month, about 83 weekly tables at light play or 26 at heavy, 68 or 10 of
   them in the same hour (worked out). Past the messages it slows to 1,600 an hour until the next
   month. It's meant for trials and hobby projects, with best-effort help
   (https://ably.com/docs/platform/pricing/free). Pro is $29 to $35 a month for 1,000 people
   (https://ably.com/docs/platform/pricing/pro). On the older list, for accounts from before
   November 5, 2026, it's $399 and use, and Free holds 28 tables at once
   (https://ably.com/docs/platform/pricing/resource-based). The invoice says which.
2. **Time the real thing first,** with the key on a preview deployment and one phone: how long a
   ring takes, and how far apart an attack's come. If that's more than 0.3 seconds, the wait is 0.5.
3. `bell.ts` and the rings, watched in Ably's console while nobody listens.
4. The two routes, the store and the three loops. Then the held fetch, the marks and the closing
   word. Then "answered". Then the mend for a silent service.
5. The stand-in, the e2e, one table's traffic measured again. The key goes to production last.
6. **At the table,** two phones and the Gamemaster's Foundry. Deal damage: both phones have it in
   about half a second. Roll from the app: Foundry has it at once. Lock a phone, wait half a minute,
   and have Midi-QOL ask its player for a save: it's asked in Foundry. Then revoke the key in the
   middle of a fight: nobody should be able to say when.

**To go back:** take `ABLY_KEY` away and deploy. Quicker still, revoke it at Ably, and every page is
at stage 2's pace within seconds.

## The other way: the app's own streams

**When:** only if no player's browser may meet an outside service, and tables number in the tens. It
has no fee and no key, and saves nothing while a month stays under the 10 million statements in
Prisma's fee: beside stage 2, up to some 6 to 12 weekly tables. **Without the seven mends below it
isn't fit to build:** one look asks for every table of a running copy of the app, so one that hung
or failed stopped them all without a word, and players' rolls were lost. It was built too
(`/home/user/wt/b18/try-own/`, beside the other), and run as Vercel would split it, in three
processes:

|                                          | Today, same test | A look each second | The database rings                    |
| ---------------------------------------- | ---------------- | ------------------ | ------------------------------------- |
| A change on a page: average, nine in ten | 1.4 s, 2.7       | 1.1 s, 1.3         | 0.6 s, 1.1                            |
| A roll, in Foundry                       | 0.5 s            | 0.5 s              | 0.07 s                                |
| The player who rolled is told            | 1.8 s            | 1.7 to 1.9 s       | 0.6 s, and 0.8 more on a busy machine |
| Statements, light / heavy                |                  | 76,000 / 244,000   | 52,000 / 240,000                      |

The last row is worked out, over stage 1, as the bell's 51,000 / 217,000 is.

- **How:** a page's stream is the app's own (`GET /api/characters/[id]/stream`,
  `GET /api/campaigns/[id]/stream`). The page's half is the bell's code but for the address and the
  words, so the choice can be changed later. In each running copy a **watcher** looks once a second,
  in one statement for all the campaigns that anyone there listens for. On Vercel saves and streams
  share no memory, so nothing else tells it.
- **The database's ring is the half worth building:** Postgres's `NOTIFY`, from nine triggers in a
  migration (27 lines), and one direct connection a copy that listens, as notifications don't pass
  the pooler. It isn't tried on Prisma's service, which may bill for them.
- **In this order:** the watcher, the stream and the pages, with the same 0.3 seconds and 1; the
  module's fetch; the marks; the database's ring.
- **Size:** about 1,130 new lines and 160 changed in 20 files, before the mends. Memory for one more
  running copy than today, at most: up to $4 a month at ten tables, $37 at a hundred (worked out).

**The seven mends, in order. None was tried; the first three keep rolls from being lost.**

1. A look is given up on after 2 or 3 seconds, by the app's own timer, and counts as failed.
   (Prisma's `socket_timeout` won't do: the dead line goes back to its pool.)
2. "Alive" is said only after a good look. A fetch doesn't trust a look older than 3 seconds, and
   goes back to stage 2's hold.
3. Each fetch claims once as it begins, and remembers by itself what it claimed for. (1i has asked
   Vercel to say when its reader has gone.)
4. After failed looks a page waits as after an error, asking at stage 2's pace. Only a planned
   goodbye opens the next stream at once: five pages opened 945 in 30 seconds.
5. The page's own 30-second check writes its mark, and a stream lasts 60 seconds: a closed page that
   nobody told of counted as open for 259.
6. The streams are named in `vercel.json` beside the fetch, and none writes a `maxDuration` (the
   fetch's 30 comes off; 300 is the default), so that Vercel puts them in one function: half the
   looks, half the memory.
7. The database's ring, with a `SELECT 1` every 15 seconds that is itself given up on, and a look
   every 10 besides. Or else a look every half second. With neither the player who rolled gains
   nothing.

**Try on the live host first:** whether a route hears, and how soon, of a tab closed, a phone
locked, a phone out of range; how many copies run, and whether streams and fetch share one (give
each a random number); everyone gone for ten minutes, and back; what looks and notifications are
billed, by an hour of a quiet table in Prisma's console; the real delays, by the server's clock; an
iPhone locked for five minutes.

**What its builder learned:** all that a 204 turns on must be in the look
(`src/db/table.ts:148-237`), not the version alone, so a test should walk the two side by side. Open
the next stream before closing the last, and say the version in its first word. Send
`Cache-Control: no-transform`, or it's compressed and held back. Keep the watchers on `globalThis`,
as each route has its own copy of a module. Write the last marks in `after()`. `next start` waits
for every open answer: say goodbye on each stream, refuse new ones, answer the held fetch. A silent
stream is dropped after about 40 seconds.

## What isn't known

- **How quick Ably is,** from Vercel and to a phone (it claims 6.5 ms within a region), and how
  often it loses a ring. On Pro it aims at 99.999%, without a promise (https://ably.com/pricing). It
  lists 16 incidents in the last year, two of which, minutes each, could have touched a US table
  (https://status.ably.com).
- **Whether we'd send too much for our people:** some 5,900 messages each a month at light play and
  37,000 at heavy (worked out). Ably's fair-use page gives "wildly disproportionate" as a reason for
  a talk, but no number, and nothing is charged without one
  (https://ably.com/docs/platform/pricing/fair-usage).
- Firefox, Safari and a real phone, for either way.
