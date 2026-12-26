# Stage 2: asking sooner

Part of [batch 18](README.md), which wins where the two differ and says where the figures come from.
It cites the app at bd9e543, before stage 1; the module's code, at cb10cec, doesn't change. It goes
in after [stage 1](questions.md), in the same release: over today's questions these paces would take
566,000 statements in a light evening (worked out), twice what's paid now. **If the owner takes this
stage first** (choice 1B in the README), 1h comes with it, [1.0](driver.md) too if its setting is
there, and the second bullet of part 2 waits for stage 1.

**Four parts, in this order, a commit each.** Start from their part of the throwaway's patch,
`/home/user/wt/b18/try-first/first.patch` on the machine that made this plan: 125 lines added and 40
taken out in 8 files, 191 and 130 in nine of tests (in all, 946 and 287 in 34, 670 and 187 in 28).
What it didn't have says **not tried.** Never run npm in a copy whose `node_modules` is linked to
another's.

## Words

- **Question:** a page's "anything new?" (`GET …/table`), answered 204 for no, or 200 with the whole
  view. **Statement:** one SQL statement, which is what Prisma bills.
- **Fetch:** the module's request for what players sent, which the app holds open for up to 20
  seconds. **Look:** each time the app checks, while holding one, whether there's anything to hand
  over.

## What is true today

- **A page asks 3 seconds after its last answer** (`POLL_INTERVAL`, `src/constants/polling.ts:2`),
  and 6, 12, 24, then 30 after questions that failed (`retryDelay`, `src/utils/polling.ts:5-7`).
  Four hooks do: `src/features/table/hooks/use-table-view.ts`,
  `src/features/companions/hooks/use-companion-view.ts`,
  `src/features/party/hooks/use-party-sheet.ts` and `src/features/notes/hooks/use-notes.ts`.
- **A question has no end of its own.** On a line that goes quiet without breaking, as when a phone
  changes networks, it can stay open for minutes: the page asks nothing meanwhile, and still says
  it's live. Nor does it ask as its network comes back.

## What is built

### 1. The pages' pace

New in `src/constants/polling.ts`:

| Constant             |   Value | What it is                                                                    |
| -------------------- | ------: | ----------------------------------------------------------------------------- |
| `POLL_BUSY_INTERVAL` |    1000 | How often to ask while the table is busy                                      |
| `POLL_BUSY_FOR`      | 300,000 | How long it's busy after the page last changed, or was opened or come back to |
| `POLL_GIVE_UP`       |    6000 | How long a question may go unanswered, the first time                         |

**Six seconds, not the throwaway's ten, for Midi-QOL's sake.** An open page is marked every 5
seconds, and the mark stands for 15 (`src/constants/sending-stone.ts:766-767`). A question that
hangs for 6 and is asked again 2 later renews it in time, with a second to spare for the line
itself. After 10 it has run out in three cases of five, and after 7 in one of ten where an answer
takes 0.2 seconds or more (worked out). Foundry then takes back a save it held for that player, just
as the page returns.

**`POLL_INTERVAL` stays 3000.** Three waits are counted in it, and must hold for a page at rest:
`src/features/table/hooks/use-end-turn.ts:25`,
`src/features/table/components/turn-toast/use-turn-toast-card.ts:17` and
`src/features/table/hooks/use-typed-dice.ts:33`.

New in `src/utils/polling.ts`:

- `pollDelay(sinceChange, failures)`, a pure function, is
  `retryDelay(every, failures, POLL_MOST_DELAY)`, where `every` is the busy pace while `sinceChange`
  is less than `POLL_BUSY_FOR`, and `POLL_INTERVAL` after.
- `questionSignal(poll, failures): { signal, over }` makes one question's signal. It's aborted as
  the poll stops, or after `retryDelay(POLL_GIVE_UP, failures, POLL_MOST_DELAY)` without an answer:
  6 seconds, then 12, 24 and 30. `over()` clears its timer and its listener. Use an
  `AbortController` and `setTimeout`: Jest's stopped clock doesn't move `AbortSignal.timeout`, and
  older Safaris lack `AbortSignal.any`.

In all four hooks:

- `poll` makes `questionSignal(controller.signal, failures)`, gives its signal to `fetch`, and calls
  `over()` in a `finally`, once the body is read too, or a view that stops halfway would still hang.
  The `catch` goes on asking `controller.signal.aborted`, the poll's own: a question given up on is
  a failure, not a page that's gone.
- **On the window's `online` event,** as the browser finds its network again, `failures` goes back
  to 0 and the page asks at once, as when it's shown again. A question on its way is left to end by
  itself. **Not tried.**

In the table's, the party's and the notes':

- `let changedAt = Date.now()` as the effect starts. It's set again as the page is shown again, and
  on a 200 **whose `version` isn't the one held,** once its body is read (**not tried:** in the
  throwaway any 200 counted). A page older than the release that answers it can be sent the whole
  view at every question (`src/lib/routes/http.ts:31-47`), and must still come to rest.
- The next wait is `pollDelay(Date.now() - changedAt, failures)`: `use-table-view.ts:71`, inside
  `paced(…)` as now, `use-party-sheet.ts:95-98`, `use-notes.ts:232-235`. The first, where a view is
  already on the page, is `POLL_BUSY_INTERVAL`: `:88`, `:109` and `:260` in the same three.
- `use-party-sheet.ts:101-106` and `use-notes.ts:251-256` do nothing on being shown again unless a
  timer is set. `changedAt` is set before that test.

A party's sheet goes by the campaign's version (`src/db/party.ts:131`), so it's quick while its
table is. A book of notes has its own (`src/lib/routes/notes-routes.ts:144-145`), and rests while
nobody writes in it.
Changed on December 25, 2026 to match the build: a party hidden from all its players in Foundry, or
shown to one again, moves its book's version too (`saveGroup`, `src/db/campaign-events.ts`). Foundry
posts a party and its journal one after the other: the party first, or the journal where that had
just changed by itself. A Gamemaster's page that read the journal between those two said that no
player can see it, and went on offering New, Edit and Delete, as the party's post moved only the
campaign's version. It's one of the misses that ROADMAP item 206 listed, older than this batch, and
three times as likely for a page that asks each second. An end-to-end run met it
(`partynotes-e2e.mjs`, part 8), whose check now waits for "Read only" too: the page may have the
second post only a question later. A hello that brings such a change moves only the campaign's
version still, as the same item says.

**A companion's pane keeps its 3 seconds, and is read at once as its table hears of a change.** So
it's as quick as its table, for about what it costs today. The table draws the pane, and holds the
campaign's version, which the pane's own view is compared by (`src/db/companions.ts:157`). **Not
tried:** in the patch the pane asks each second. Leave that out.

- `src/features/table/components/creature-sheets/creature-sheets.tsx:171`, the only place that draws
  one, gives `CompanionPane` a new prop, `version={view.version}`, and `companion-pane.tsx:101`
  hands it on: `useCompanionView(api, { active: shown, version })`.
- In `use-companion-view.ts`, one ref more, and a second effect after the poll's:

```ts
const readAtOnce = useRef(() => {})
// In the poll's effect, after `readNow`; its cleanup puts back `() => {}`.
readAtOnce.current = readNow
// The second effect.
useEffect(() => {
  if (active && version > (held.current?.version ?? 0)) readAtOnce.current()
}, [active, version])
```

- **As it mounts,** the poll is already reading (`:135`), so nothing is read twice. **Hidden,** it
  isn't read, as today; shown again, the poll reads at once whatever the version. **Where it has
  that version already,** or a later one, from a question of its own, nothing happens: a version
  only goes up, so the test is "later", not "other". One that comes while a read is on its way, and
  isn't in it, waits for the next, 3 seconds at most.

Changed on December 25, 2026 to match the build: a pane is a read behind its table, not as quick, as
it's read once the table has heard. Thirty changes of its hit points in Foundry were on it after 0.9
seconds on average, and 1.3 at most; fifteen of its character's own were on their sheet after 0.7,
and 1.3 at most (measured).

### 2. The app's looks

- `COMMANDS_CHECK_EVERY` (`src/constants/sending-stone.ts:744`) becomes 500, from 1000. A fetch held
  for its whole 20 seconds then looks 41 times: 41 statements with stage 1, about 100 today (worked
  out).
- **After a yes in vain, wait a whole second before the next look.** The place is `answerWaiting`,
  stage 1's function for a yes (`src/app/api/bridge/commands/route.ts:274-300` today): where its
  claim finds nothing, that cost six statements, and what the look saw may stay for hours, as a dish
  for a module that can't read its version. (A fetch that 1i replaces isn't one.) **Not tried.**

### 3. A page's questions about its own roll

- `CHECK_EVERY` (`src/constants/lifecycle.ts:4`) becomes 500, from 1000. `follow`
  (`src/utils/lifecycle.ts:35-82`) counts its end in time, not in questions, so nothing else moves.
  It cost no more questions in the throwaway (measured).
- **Each is given up on after 6 seconds,** by `questionSignal(signal, 0)` in `look` (`:136-179`),
  whose `catch` already has it asked again. Else, on a line gone quiet, the player's own roll is
  "rolling" for minutes while the table is right again. **The sending of a roll gets no limit**
  (`post`, `:90-117`): the app may have taken one that was given up on, and its player, told that it
  wasn't, would send it twice. **Not tried.**

Changed on December 25, 2026 to match the build: one given up on leaves those after it longer, 12
seconds, then 24 and 30, as a page's own are (`questionSignal(signal, unheard)`). At 6 seconds each,
a line whose every answer took longer brought none at all: its player was told after nearly two
minutes that a roll the game had made was lost (measured, at 7 seconds an answer), and might send it
twice. Unlike a page's own, one that fails at once doesn't count, as they come every half second:
three in a row, with no network, would leave the next half a minute. Nor does an answer start the
count over, so that the rest of that roll's questions have as long.

Changed on December 25, 2026 to match the build: the time a page sleeps isn't counted against its
roll (`ASLEEP_AFTER`, `src/constants/lifecycle.ts`). The 110 seconds a roll is followed for went on
while a phone slept, so one locked a second or so after the press, and woken two minutes later,
asked once more at most. Where that question was given up on, as while the phone's network came
back, or one on its way as it fell asleep brought nothing, its player was told that a roll the game
had made was lost (seen in a browser, its page frozen for 120 seconds). Today's app says so too,
less often, as it asks half as often and waits for each answer however long it takes. Now a wait and
its question that take more than 45 seconds aren't counted: awake and in view, they take half a
minute at most. In 36 kinds of sleep, of 20 seconds to 20 minutes, once or three times over, the
build says so no more often than today's app in any (worked out: both apps' own `follow`, run in
simulated time). In a hidden tab, whose timers may run but once a minute, that minute isn't counted
either: where no answer comes, it goes on asking until someone comes back to it.

### 4. Players who left a while ago

- `PLAYERS_PRESENT_FOR` (`src/constants/sending-stone.ts:756`) becomes 900,000: 15 minutes, not 2.
  Within that time the app holds the module's fetch (`src/db/roll-requests.ts:730`), and a roll
  reaches Foundry at once. After a longer break, and as an evening begins, the first one still waits
  up to 20 seconds. The constant's comment should say what the number is for: how long a roll is
  still likely.
- It costs about 1,600 statements each time everyone leaves, and the host's memory for 13 minutes
  more, half a cent (worked out). **Not tried.**
- **Two sentences of the module's become untrue:** `README.md:1488-1489` ("A minute or two after the
  last page of a campaign in the app closes") and `PROTOCOL.md:3390-3391` ("for a minute or two").
  Its next release, made for something else, says "about a quarter of an hour" and "for some
  minutes".

## What it costs, at three paces

An evening over stage 1, in light / heavy play. The statements and requests are worked out from what
each act and question cost; the times are measured, until each page _has_ read what's new. A page's
average is one thing, and the last of a table's six another.

| Pages ask, while busy         |            Statements |             Requests | A change on a page: average, nine in ten | On the last of six |
| ----------------------------- | --------------------: | -------------------: | ---------------------------------------- | ------------------ |
| Every 3 s, with 2 and 3 above |     112,000 / 251,000 |      34,800 / 51,000 | 1.5 s, 2.7                               | 2.5 s, 3.0         |
| Every 2 s                     |     128,000 / 272,000 |      49,600 / 65,900 | 0.9 s, 1.8                               | 1.7 s, 2.0         |
| **Every second**              | **178,000 / 332,000** | **92,400 / 108,000** | **0.5 s, 1.0**                           | **0.9 s, 1.1**     |
| Today                         |     272,000 / 478,000 |      35,800 / 59,700 | 1.5 s, 2.6                               | 2.4 s, 3.0         |

Changed on December 26, 2026 to match the build: measured again on the release build, the row for
every second is 183,000 / 349,000 statements and 93,300 / 109,400 requests. The throwaway's count
had missed some ([the README](README.md), "What it costs"), so the two rows above it are low by
about as much: 5,000 in light play and 17,000 in heavy. The times came out the same, but that a
roll's player is told after 0.8 seconds, not 0.9.

- A roll is in Foundry after 0.3 seconds, nine in ten within 0.5, and 0.6 at most; today 0.5, 0.95
  and 1.0. Its player is told after 0.9, not 1.4 (measured).
- **The rest saves much when nobody plays:** four such hours take 82,000 statements, not 145,000.
- **Not in these figures** (worked out): a companion's pane, 24,000 statements, as today, and a read
  more for some changes; a party's sheet, 42,000; a book of notes, 56,000 if someone writes all
  evening and 19,000 if nobody does; a guest's page, 115,000 at light play, not a page's 17,000; and
  one that has seen the Gamemaster's rolls, 42,000 more unless [1j](questions.md) is in. **So 1h
  above all goes in before this:** its page is sent the whole table at every question.

## What happens in each failure

| What fails                                                       | What happens                                                                                                                                                                                                                                                                 |
| ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The app can't be reached, or answers an error                    | "Reconnecting" from the first failure, as today; on weak Wi-Fi it may show more often. Asked again after 2 seconds, 4, 8, 16, then every 30, and at once as the browser finds its network again. A page at rest: 6, 12, 24, 30, as today                                     |
| A question hangs                                                 | Given up on after 6 seconds, "Reconnecting", and asked again 2 later (6 at a page at rest, whose mark has by then run out, for up to 5 seconds). The next has 12 seconds, then 24 and 30, so a slow line is answered, if in under 30                                         |
| Vercel refuses a house's pages as too many                       | Every page there says "Reconnecting" at once, and backs off. Foundry itself goes on, but if it's played there too, Sending Stone in it likely can't reach the app either. What to press is in [the README](README.md), under the first evening. If it goes on, a slower pace |
| A later release adds a word to the question while pages are open | As today, each is sent the whole view at every question until it's reloaded, but now every second. Deploy such a release between evenings                                                                                                                                    |

Changed on December 25, 2026 to match the build: three things that the table leaves out.

- **A line on which every answer takes longer than 6 seconds.** An answer starts the limits over, so
  the question after it is given up on again. The page says "Reconnecting" more than half the time,
  and shows a change later than today's app, which waits: after 10.7 seconds on average, not 9.2, at
  8 an answer, and after 20.8, not 13.7, at 13. Up to 5.9 it never says that, and is as quick as
  today's or quicker. Where an answer takes over 30, it's given up on each time, and nothing new is
  shown; today's app still shows it. (Worked out: both apps' own `useTableView`, run in simulated
  time.)
- **A companion's pane, as the app is in reach again.** While the pane is shown, the header says
  "Reconnecting" until the pane has been read again too. It's read at once as the browser finds its
  network, as someone comes back to the page, or as its table hears of a change; else only once its
  own wait ends, of 6, 12, 24 or 30 seconds. With the app out of reach for 20 seconds and the
  network there, that was 13 seconds after its table (measured), and no later than in today's app.
- **The Magical Recipe Book's card.** Its poll, a fifth, every 15 seconds (`use-cookbook-view.ts`),
  keeps to none of this, as before. It never gives up on a question that hangs, and as the network
  returns it asks only once its own wait ends, two minutes at most. It says nothing of either.

## Tests

| File                                                                                                                                                                    | Cases, and why                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/utils/polling.test.ts`                                                                                                                                             | `pollDelay`: a millisecond before five minutes, and at five; after failures, busy and quiet. `questionSignal`: 6, 12, 24 and 30 seconds after 0, 1, 2 and 9 failures; aborted with its poll, at once where that has stopped, and never once it's over. **`POLL_BUSY_INTERVAL`, `POLL_GIVE_UP`, the wait after a first failure and `TABLE_SEEN_EVERY` together leave `OPEN_WITHIN` a second to spare:** 1 + 6 + 2 + 5 against 15                                                                                               |
| `src/features/table/hooks/use-table-view.test.tsx`                                                                                                                      | Each second, then every three after five minutes with no change; quick again after a 200 with another version and on being shown again, not after one with the version it had. A question that never answers, or whose body never ends, is given up on, "Reconnecting", and asked again. `online` asks at once, and the waits start over. Its other waits become `POLL_BUSY_INTERVAL`                                                                                                                                         |
| `src/features/party/hooks/use-party-sheet.test.tsx`, `src/features/notes/hooks/use-notes.test.ts`, `src/features/table/__tests__/game-table.notes.integration.test.tsx` | The same change of waits. In each hook's, a case that it rests, and one for `online`                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `src/features/companions/hooks/use-companion-view.test.tsx`                                                                                                             | Its waits stay. New: `online`, and each case of the version above. Here, in `companion-pane.integration.test.tsx:198-208` and in `wire.golden.test.tsx:426`, `:1253`, the pane is given the version its stand-in view has                                                                                                                                                                                                                                                                                                     |
| `src/utils/lifecycle.test.ts`                                                                                                                                           | New: a question about a roll that hangs is given up on and asked again; the sending of one never is                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `src/features/table/hooks/use-end-turn.test.tsx`; `src/app/campaigns/[id]/party/[group]/page.test.tsx`                                                                  | Three cases (`:355`, `:388`, `:415`) fall between two questions about a roll, now 500 ms apart, and two step `CHECK_EVERY - END_TURN_ARMS_AFTER` (`:402`, `:430`), now less than nothing. The other passes as it is; let its stand-in server answer the page's own questions 204 all the same, as they come sooner                                                                                                                                                                                                            |
| `src/app/api/bridge/commands/route.test.ts`                                                                                                                             | Stage 2 changes no case that's there: their stand-in says yes at each look, and after a yes in vain the next is still a second later (tried). New: where nothing waits, 41 looks in 20 seconds, not 21, and no claim; after a yes in vain, the next look is a second later                                                                                                                                                                                                                                                    |
| `src/db/roll-requests.test.ts:2266`; `src/__tests__/golden/routes.golden.test.ts:217`; e2e `quiet-e2e.mjs:169`, `:198`                                                  | To have players gone they date them two, ten or three minutes back: make it sixteen. New in the first: at fourteen they still count as here                                                                                                                                                                                                                                                                                                                                                                                   |
| e2e `transfers-e2e.mjs:352-361`, `:386-393` and `:449-453`, `:487-492`                                                                                                  | **Two checks that would prove little.** Each acts just after a read of the table, as "its next poll is 3 s away", and wants the next within 500 ms of the game's answer: an ordinary one now falls inside that about half the time. Judge them by the timer that the page sets (500 ms, not 1,000), as `alone-e2e.mjs:1132-1161` does                                                                                                                                                                                         |
| e2e `endturn-e2e.mjs:461`                                                                                                                                               | `await paced(19)`, not `paced()`, before Undo is pressed on the card. The script gets there sooner, with 14 rolls in one minute, and waited for the count to fall below 14 while the card's 8 seconds ran out: it failed in all three of its setups with rolls, and passes in all three with this. The app's own limit is 20 (`ROLLS_PER_MINUTE`). At `:1150-1162` it holds a page's question back for some 7 seconds, past the 6 at which it's now given up on; that should still pass, as the next is held too (by reading) |
| e2e bars that would let an old pace pass                                                                                                                                | 1,000 for the 3,000 of `party-e2e.mjs:315` (used at `:320`, `:325` and `:528`) and of `transfers-e2e.mjs:310` and `:852`. `notesorder-e2e.mjs:292` (8 s) and `constant-e2e.mjs:179-184` (6 s, and its words) can come down by 2 s                                                                                                                                                                                                                                                                                             |
| Words that state an old pace                                                                                                                                            | The twelve that `grep -rn 'once a second' src` finds; `use-notes.ts:134-135`, `:275`; e2e `alone-e2e.mjs:1137`, `companions-e2e.mjs:1419`, `manualdice-e2e.mjs:470`, `notesoffline-e2e.mjs:107`, `signin-e2e.mjs:9`, and its `README.md:278-279`, `:332`                                                                                                                                                                                                                                                                      |

Changed on December 25, 2026 to match the build: three checks would have proved little, not two. The
third is `alone-e2e.mjs`'s own, which wanted the first read within a second of the answer, as an
ordinary one now nearly always is. All three go by what began each read, in one file for both
suites, `e2e/table-reads.mjs`, new. The other Undo pressed on a toast's card, in part 11 of endturn,
waits for `paced(19)` too, and the 8 seconds of `partynotes-e2e.mjs:308` came down by 2. In
`page.test.tsx` two cases look for what was posted, not for the first request: on a busy machine the
page's own question, now a second in, came before it.

Changed on December 25, 2026 to match the build: one more check rested on the old pace, in
`uses-e2e.mjs`: one of that suite's four runs failed by it. It read Witch Bolt's menu once, as soon
as the new sheet was on the page, whose entry is greyed until the page has heard the game's answer
too, up to about half a second later. The menu is now opened again until the entry isn't greyed, as
it already was for Chromatic Orb and Bless.

**The frozen lists.** In the throwaway three of the 64 cases of what pages send changed
(`src/__tests__/golden/wire.golden.test.tsx`): when the table's poll and the journal's back off (now
after 1, 3, 7, 15, 31 and 61 seconds), and one question more after a roll turned away as busy. Its
waits at `:1048`, `:1125` and `:1232` change in the test alone. Of the routes', one: "commands POST,
held, nothing comes", with 41 looks.

Changed on December 25, 2026 to match the build: `src/__tests__/page-polls.integration.test.ts`,
new, holds a question's own end for all four polls at once: it's given up on, the page says so, the
next one has longer, and none leaves a clock running once it's answered.

Changed on December 25, 2026 to match the build: `src/utils/lifecycle.test.ts` has more than its row
says. A page hears of its roll on a line whose every answer takes longer than its first question
waits, and after a sleep, four ways; and where no question is ever answered, it still says in time
that the roll was lost.

**The whole e2e** (152 runs, about 96 minutes; 80 on the throwaway) must pass but for the lines
above. Read again each check that waits a fixed time to see that something does _not_ happen (`grep
-n 'await wait(' e2e/*.mjs`). **Then measure one table again.**

## What must not change

One question at a time from each page, and none while it's hidden. What it asks, and what it's
answered. The two reads as a roll ends (`src/hooks/use-read-again.ts:14-34`). What the module sends
and is sent, its code, and every setting.

## At the table

Two phones and the Gamemaster's Foundry.

1. The Gamemaster deals damage: both phones show it within about a second, a companion's pane too.
2. A player rolls from the app, with dice on the screen: Foundry shows it at once, and the phone
   says the result in about a second. **Watch the other phone, and the roller's own Chat:** the
   total is there about a second after the press, where today it's over two (worked out), so usually
   before the dice stop. Does it spoil the throw? Holding it back is another change, for the owner
   to ask for.
3. End Turn on one phone: the other says "Your turn" in about a second.
4. Leave everything alone for six minutes, then deal damage twice: 3 seconds at most, then one.
5. Put both phones to sleep for ten minutes, wake one and roll: Foundry has it at once.
6. Turn one phone's Wi-Fi off and on: "Reconnecting", then right within a second or two of the
   network's return. If a question was hanging, once its own limit ends: about eight seconds after a
   first, some 30 after several.
7. Six pages in one house, all evening: nobody is refused.

## Size, and how to turn it down

- What the throwaway didn't have: some 50 lines more, as a guess.
- **To turn it down:** `POLL_BUSY_INTERVAL` to 2000 or 3000, by the table above. It takes a
  deployment, and a page already open keeps its pace until it's reloaded. At 2 seconds the mark's
  test wants a `POLL_GIVE_UP` of 3000 (2 + 3 + 4 + 5); at 3 it can't hold, and goes.
