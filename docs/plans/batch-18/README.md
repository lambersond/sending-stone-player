# Batch 18: the table told sooner, for fewer calls to the database (item 106)

Planned on Friday, December 25, 2026 (times are Eastern), from the app at bd9e543 and the module at
cb10cec. The owner ("you") decides from this page. How each part is built is in
[`driver.md`](driver.md), [`questions.md`](questions.md), [`pace.md`](pace.md) and
[`instant.md`](instant.md); where one differs, this page holds, except where they say "Changed on …
to match the build", which is what was built.

**The figures, here and in those four,** come from five throwaway builds, each run at one test
table. How long things take was **measured,** and what each question, roll and message costs. An
evening, a month and a bill are **worked out** from that. What rests on less says so in its place.

## What we recommend

Today every open page asks the app "anything new?" every three seconds, and every second the app
asks its database what it has for Foundry. That's the wait people feel, and at a table that rolls
now and then it's most of what your database bills for. We'd make those questions far cheaper
(**stage 1**), then spend part of the saving on asking every second while people play (**stage 2**).
A change is then on a page after half a second on average, not 1.5, and on the last of a table's six
pages after 0.9, not 2.4. With Ably it would be 0.5 and 0.7. Your own group would pay nothing more.
It takes about ten hours and changes some 40 files, among them what feeds every page. But it's the
app alone, with no outside service, new setting or module release, and deploying the version before
undoes it. So both can go in before 1.0.

Ably (**stage 3**) would then add little: the last of the six pages has a change 0.2 seconds sooner,
what a player sends to Foundry, such as a roll, is there 0.2 sooner, and its result is back 0.3
sooner. It could save money once about 13 tables play a week, or 8 that roll all evening. Until then
it's 620 new lines, 360 changed, and an outside service in players' browsers. It can wait.

## Your three choices

**You answered on December 25, 2026: 1A, 2A and 3A.** So stages 1 and 2 are built now, for the
release before 1.0, and Ably waits until enough tables play. You looked for [the
setting](#what-only-you-can-look-up) too, and it isn't there. So piece 1.0 isn't built, and what
this page says "if the setting is there" doesn't apply to you.

Answer by letter. Our pick is first in each, so "1A, 2A, 3A" is answer enough, with one yes or no
that only you can give: [is a certain setting there](#what-only-you-can-look-up)? A **weekly table**
is five players and a Gamemaster, four hours a week. In **light** play each player rolls 20 times an
hour, in **heavy** play 120. "Your 10 million" is what your Prisma plan includes each month.

**1. When do [the cheaper questions and the quicker pages](#the-stages) go in?**

- **1A. Both now, before 1.0: our pick.** With 2A, changes show more than twice as soon, and your 10
  million covers 12 weekly tables in light play or 6 in heavy. Today it covers 8 or 4, or only 2 or
  1 if the database's address has [a certain setting](#what-only-you-can-look-up), which it hasn't.
  Against it: some ten hours' work in what feeds every page, just before the release; most of it is
  [what you put off](#what-was-asked) until after 1.0; and now and then an unread count is too high.
- **1B. Only the quicker pages now,** the cheaper questions after 1.0. Nearly all that players would
  feel, in some 6 hours. But each weekly table then uses 2.5 to 3.5 million of your 10: it costs
  money from about 5 tables in light play or 3 in heavy, and you asked about growth.
- **1C. Only the cheaper questions now.** 23 tables or 9, but hardly anything is felt at the table.
- **1D. Neither until after 1.0.** No risk before the release, which goes out with today's waits. If
  [the setting](#what-only-you-can-look-up) is there, the first piece of stage 1 (how the app speaks
  to its database, ["piece 1.0"](#the-stages) below) could still go in by itself: 43 lines that take
  two thirds off Prisma's count.

**2. How often do pages [ask while people play](#what-would-be-felt-at-the-table)?** It's one
number. A later deployment can change it, once pages are reloaded.

- **2A. Every second: our pick.** A change is on a page in about half a second, and your 10 million
  covers 12 tables or 6. Against it: a roll's total usually shows before its dice have stopped, more
  often than today; a phone uses up to twice the data; Vercel gets 1.8 to 2.6 times today's
  requests, and nobody has tried whether it takes [six quick pages in one
  house](#the-order-of-work-the-release-and-the-first-evening) for an attack; and at 50 weekly
  tables it costs about $65 a month more than 2C in light play, $55 in heavy. Vercel's free Hobby
  plan holds one weekly table at this pace. With two, take 2B or 2C; with three, 2C; with more, Pro.
- **2B. Every 2.** About 0.9 seconds; 17 tables or 8. It saves your own group nothing.
- **2C. Every 3, as now.** 1.5 seconds; 20 tables or 9. Only rolls are quicker, and a phone uses no
  more data than today.

**3. When does [Ably](#ably-or-the-apps-own-streams) come in?**

- **3A. When enough tables play: our pick.** From about 13 a week in light play or 8 in heavy it
  would save you money, very little at first and $22 to $35 a month at 20 tables. Against it: you'd
  have to watch Prisma's count, which only you can see.
- **3B. Now too, before 1.0:** 15 to 20 hours more, and nothing more to pay. 45 tables or 10, and
  less phone data than 2A. Against it: more to look after, for speed hardly anyone would feel; pages
  up to 30 seconds behind if Ably fails without a word (our cure is untried); a page on privacy; and
  a service that keeps a made-up id for each player up to 13 months and network addresses up to 30
  days, and isn't meant for children under 16 (https://ably.com/privacy-v2).
- **3C. Right after 1.0,** whatever the number: the same as 3B, with the release behind us.
- **3D. Never.** No outside service. At 50 weekly tables with 2A, about $110 a month more than with
  Ably in light play, $41 in heavy.

## What would be felt at the table

|                                                                          | Today                         | After stages 1 and 2, with 2A                                                                             | With Ably too |
| ------------------------------------------------------------------------ | ----------------------------- | --------------------------------------------------------------------------------------------------------- | ------------- |
| A change in Foundry is on a page                                         | 1.5 s; nine in ten within 2.6 | 0.5 s; 1.0. After five minutes with no change, the first takes as long as today                           | 0.5 s; 0.8    |
| The same change is on the last of a table's six pages                    | 2.4 s; 3.0                    | 0.9 s; 1.1                                                                                                | 0.7 s; 1.1    |
| A roll sent from the app is in Foundry                                   | 0.5 s; 1.0 at most            | 0.3 s; 0.6                                                                                                | 0.1 s         |
| The player who rolled is told the result                                 | 1.4 s                         | 0.9 s                                                                                                     | 0.6 s         |
| End Turn is pressed, and the next player's page has it                   | 2.0 s                         | 0.7 s                                                                                                     | Not timed     |
| The first roll after every phone has been down for a while is in Foundry | Up to 20 s                    | 0.3 s within 15 minutes of the last phone's going down; later, and at an evening's first roll, up to 20 s | The same      |

Measured, but for the last row (read in the code; the 15 minutes were tried only since, on the
build), on one machine, with no internet and stand-ins for Foundry and Ably. 0.3 of Ably's 0.5
seconds is a wait we chose, to save statements. It could be shorter, for more of them.

- **Others will usually see a roll's total before its dice have stopped,** and so will the roller,
  in Chat: it's on a page about a second after the throw, not over two (worked out). It happens
  today too; how often, we can't say, as nobody has timed the dice on a phone. Foundry's own chat is
  as quick, unless you use Dice So Nice, which holds a roll's card back until its dice stop (a
  setting of its own turns that off). Holding totals back here would be a change of its own.
- **A page that can't reach the app** says "Reconnecting", and asks again after 2 seconds, not 6, or
  as the network returns. On weak Wi-Fi the word may flash more often. A question that gets no
  answer is given up after 6 seconds. Today it never is, and a page can stand still unnoticed.

## What it costs

**For your own group, nothing more a month, whatever you answer.** Prisma bills each **statement**,
one question or write sent to the database (https://www.prisma.io/docs/postgres/faq): your "10
million interactions". A weekly table uses 1.2 to 2.1 million a month today (3.8 to 6.6 if the
database's address has [a certain setting](#what-only-you-can-look-up)) and 0.8 to 1.4 with our
pick. With more tables, from light play to heavy, this is how many your 10 million covers, and what
your bills would rise by each month beyond the fees of Prisma's and Vercel's Pro plans. If Vercel is
on Hobby now, add $20 for its Pro plan:

|                          | Tables covered | 10 tables   | 20            | 50              | 100             |
| ------------------------ | -------------- | ----------- | ------------- | --------------- | --------------- |
| Today                    | 8 to 4         | $4 to 21    | $27 to 66     | $110 to 170     | $211 to 331     |
| Today, with that setting | 2 to 1         | $55 to 96   | $105 to 165   | $239 to 398     | $469 to 786     |
| **1A and 2A, our pick**  | **12 to 6**    | **$0 to 9** | **$22 to 53** | **$116 to 170** | **$244 to 331** |
| 1A and 2B                | 17 to 8        | $0 to 4     | $2 to 31      | $66 to 130      | $167 to 250     |
| 1A and 2C                | 20 to 9        | $0 to 2     | $0 to 24      | $49 to 116      | $139 to 221     |
| 1B and 2A                | 4 to 2         | $29 to 50   | $90 to 118    | $212 to 280     | $415 to 550     |
| 1C                       | 23 to 9        | $0 to 1     | $0 to 22      | $43 to 113      | $127 to 215     |
| 1A, 2A and Ably          | 45 to 10       | $0          | $0 to 18      | $6 to 129       | $88 to 219      |

With our pick the bills stay close to today's: lower at first, the same from about 35 weekly tables
in heavy play, and a little higher from about 46 in light ($33 a month at 100), as Vercel is asked
more often. If the setting is there, they're far lower than today's at every size in the table.

All worked out. The bills count Prisma past your 10 million, at $2 a million or on its Business plan
where that's less (https://www.prisma.io/pricing); most of what Vercel bills past Pro's $20 of
credit (our sum may be a tenth too low; https://vercel.com/docs/functions/usage-and-pricing,
https://vercel.com/docs/pricing/regional-pricing/iad1); and for Ably itself nothing while its free
plan holds the tables, about 83 in light play or 26 in heavy, then $35 a month.

Changed on December 26, 2026 to match the build: one table was measured again on the release build.
An evening takes 183,000 statements in light play and 349,000 in heavy, a third and about a quarter
fewer than today's, not the 178,000 and 332,000 below. The throwaway ran on the driver of piece 1.0,
and our count didn't see the `BEGIN` that it sends before a write, which Prisma bills and today's
figures have. So every evening here with stage 1 in it, at any pace and with Ably, is low by about
as much. Your 10 million still covers 12 to 6 tables with our pick; past it, each table adds about 5
cents a month in light play and 15 in heavy to the rows above with 1A or 1C.

- **Vercel's free Hobby plan holds one weekly table with 2A,** two in light play or with 2B, and
  three with 2C. With 2A each takes 0.4 to 0.5 of its 1 million calls a month and 1.2 to 1.5 of its
  4 hours of processor time. Past either the whole site stops, in most cases for 30 days, and
  doesn't come back by itself. Pro has no such stop, unless a budget you've set pauses the site.
- **Prisma's $10 plan** would do for one table once stage 1 is in, at $10 to $14 a month, not $49.
  With 1B it would be $22 to $30. It can wind the database back 24 hours, not 7 days.
- **A phone's data** in an evening, light and heavy: 5 and 19 MB today, 10 and 26 with our pick, 4
  and 21 with Ably, from two guessed sizes. Nobody has measured a battery; we expect little change,
  as a question every 3 seconds keeps the radio awake already.

## What only you can look up

1. **What one evening uses now.** On the database's own page, Prisma's console has a chart of when
   operations happen (https://www.prisma.io/docs/postgres/faq), so your last session may still be on
   it: what did it use, on what day, and how many played? One from before v0.55.0 (November 29) was
   counted another way, and can't tell. If the chart has none since, note Prisma's count, which is
   your whole workspace's, before and after your next session, on today's version. It checks every
   figure here, and shows whether the setting below is there: 0.3 to 0.5 million without it, 0.9 to
   1.5 with it. Your own 400,000 to 1 million fits the app from before v0.48. After the release,
   today's figure can't be counted any more.
2. **Whether the database's address has `pgbouncer=true`:** in Vercel under Settings, Environment
   Variables, the end of `DB_DATABASE_URL_POOLED`. **You looked on December 25, 2026: it doesn't.**
   So each question is billed as one statement, not four, and [piece 1.0](#the-stages) isn't wanted.
   We had thought it probably there: Prisma lends its connections out in turns, and from one turn to
   the next they forget shortcuts that the app counts on
   (https://www.prisma.io/docs/postgres/database/connection-pooling); without the setting 345 of 400
   calls failed here, over connections lent out like that. As your app works, Prisma's must remember
   them.
3. **What Ably's invoice says,** whatever you choose at 3. Ably has two plans called Pro: $29 to $35
   a month (https://ably.com/pricing), and an older one at $399 and use
   (https://ably.com/docs/platform/pricing/resource-based). Nothing of this app uses Ably before
   stage 3, and its free plan would do for the first tables then: 500 people and 6 million messages
   a month (past those it passes on only 1,600 an hour, less than one table sends, until the month
   ends or you move to Pro), meant for trials and hobby projects, with best-effort help
   (https://ably.com/docs/platform/pricing/free). If nothing else of yours uses the paid one, it can
   go: $29 to $399 a month saved, by far the largest saving on this page. The change takes effect on
   the 1st of the next month, so make it by December 31 to save January's; a plan paid by the year
   lasts until that year is over (https://ably.com/pricing).
4. **Whether Vercel is on Pro or Hobby.** Hobby holds one weekly table with 2A. With two, take 2B or
   2C; with three, 2C; with more, Pro.
5. **Any spending limit** at Prisma, which blocks every question once it's reached
   (https://www.prisma.io/pricing), or budget at Vercel that pauses the site
   (https://vercel.com/docs/spend-management). Either could end an evening: set them high.
6. **The database's region,** if it's easy to see. The app runs in Washington, D.C. If the database
   is far from there, bringing the two together would be felt more than anything here.

## What was asked

Item 106: "Ably, changes pushed to the pages and the module instead of polled". What you asked of it
since:

- **What if it scales beyond your own use, and does it go before 1.0 or after?** That's [the
  costs](#what-it-costs), and choices 1 and 3.
- **Why Ably's own scripts, and can Foundry speak to Ably?** None of its scripts is needed. Foundry
  probably could speak to it (nobody has tried from The Forge), but doesn't need to: the app can
  listen for it, so the module doesn't change.
- **What does it mean for dnd5e 6 in Foundry?** Nothing, under 5.3.3 or 6.0.5. And nothing goes by a
  spell's or a module's name, as you asked of batch 20.

**Stage 1 is most of "The quick wins"** (v1.x's item 5, its item 4 since December 26, 2026), which
you moved to after 1.0 on November 27. Two parts are turned around: the look for Foundry and a
page's questions after its own roll come twice as often, not less. A sign-in and a seat remembered
longer, rarer marks and heartbeats, and cheaper questions for companions, parties and notes stay in
v1.x.

**On December 21 you settled on Ably, on its Pro plan.** Our pick, 3A, puts that off, and its free
plan would do at first. Three things were left open that day. The module's rules: they stay as they
are, since Ably needs no script. Your place in the chat: it's saved once a minute and as you leave,
with your sign-in checked as it is today. And before or after 1.0: that's choice 3.

**The roadmap gave stage 1 one to two weeks, and Ably six to ten.** Those were guesses from before
anything was built, and Ably's was for sending the changes themselves, not a bell.

## The stages

**Stage 1, cheaper questions:** the app alone, about 10 hours with stage 2. An evening goes from
272,000 statements to 98,000 in light play, and from 478,000 to 237,000 in heavy; the last column is
what each piece takes off by itself. The pieces' names are the builder's: 1a to 1j aren't your
choices 1A to 1D, and piece 1.0 isn't the release. Players would notice only pieces 1d and 1i. **The
throwaway had pieces 1.0 and 1a to 1g, not 1h, 1i or 1j.** Some 74,000 of its answers were held
beside today's: one differed, as Foundry's regular "still here" had come between. All 13,104 unit
tests pass on it, with stage 2 in, and so do 149 of the app's 152 end-to-end runs. The other three
are one test, End Turn's: with quicker pages its script gets ahead, stops to keep within the app's
limit on rolls a minute, and the card it's about to press goes. With one line of it changed, all
three pass ([`pace.md`](pace.md)). Plans: [`driver.md`](driver.md) for piece 1.0,
[`questions.md`](questions.md) for the rest.

|     | What it changes                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | Saves, light / heavy                  |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------- |
| 1.0 | How the app speaks to its database (its **driver**), **only if the setting is there: it isn't, so this isn't built.** It would also end a wait: over a connection that died without a word, a page's question fails after 5 seconds and is asked again, where today's was still waiting after 20 (tried)                                                                                                                                                                                                                                                       | 600k / 1,050k                         |
| 1a  | A page's "anything new?" is one statement, not four                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | 75k / 66k                             |
| 1b  | The app's look for what Foundry should fetch is one, not five                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | 59k / 56k                             |
| 1c  | "This page is open", written every 5 seconds, is one, not three                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | 25k / 25k                             |
| 1d  | How far the chat was read is saved as you open it, once a minute and as you leave, not at every message. So an unread count is now and then too high on a second device, or after a page dies                                                                                                                                                                                                                                                                                                                                                                  | 6k / 45k                              |
| 1e  | A page that has something new asks only for what's there                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | 9k / 50k, with 1g                     |
| 1f  | The module's secret, once proven, isn't worked out anew at each message: what Foundry sends should land about 0.04 s sooner (that work's own time, measured)                                                                                                                                                                                                                                                                                                                                                                                                   | None                                  |
| 1g  | Old rows are cleared every ten minutes, not at every roll; a chat card's edit that changes nothing tells nobody                                                                                                                                                                                                                                                                                                                                                                                                                                                | With 1e                               |
| 1h  | A player whose character Foundry no longer lists hears "nothing new" like anyone else, not the whole table each time                                                                                                                                                                                                                                                                                                                                                                                                                                           | At such a page                        |
| 1i  | A Foundry page that has closed is given no more rolls. Today, for up to 20 s after it closes, a player's roll can go to it and be lost: always while Foundry loads, and about every second time once it's back (read in the code, seen at no table). First half: the app itself, once the new page has said hello. Second half: Vercel, which should tell the app that a page has gone (only the live site can show it). The roll then waits, and is made if Foundry is back within 30 s; if not, its player is told. A roll Foundry already had is still lost | None                                  |
| 1j  | A page whose character the Gamemaster has rolled for goes back to the cheap question once those rolls have ended, not a day later                                                                                                                                                                                                                                                                                                                                                                                                                              | 42k at stage 2's pace, at such a page |

**Stage 2, asking sooner:** the app alone, in the same release. Pages ask every second, and every 3
once nothing has changed for five minutes. A companion's pane keeps today's pace, and reads as soon
as its table hears of a change. The app looks for Foundry every half second, and a page asks after
its own roll as often. The app also listens for Foundry for 15 minutes after the last page was on a
screen, not 2, so a short break doesn't cost the next roll 20 seconds. **Not tried before it was
built:** how the pane hears of a change, the 15 minutes, and what the plan marks so. It spends part
of the saving: 178,000 statements an evening in light play and 332,000 in heavy, and 92,400 and
108,000 requests, not today's 35,800 and 59,700. A guest's page takes 115,000 statements in light
play, not 37,000, so a table with a guest all evening uses about what it does now. Plan:
[`pace.md`](pace.md).

**Stage 3, told at once:** when you say, about 15 to 20 hours. After each change the app rings a
**bell** through Ably: "look", and nothing more. No name, roll or number goes through it. Each page
keeps a **stream** open to Ably (an answer that never ends, so that more can be said later), and
asks the app when it hears; the app listens for Foundry. If Ably is down, pages ask by themselves
again. An evening's 178,000 statements become 51,000 in light play, and 332,000 become 217,000 in
heavy; its requests, 9,200 and 33,300. Plan: [`instant.md`](instant.md).

## Ably, or the app's own streams

The app could hold those streams itself, with nobody in between. Both were built; neither has met
the real Ably or Vercel. The streams' figures are from a run split in three, as on Vercel.

|                                        | Ably, as a bell                                                                                         | The app's own streams                                                                                                                                                                                                     |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A change is on a page                  | 0.5 s; nine in ten within 0.8                                                                           | 1.1 s; 1.3 (today, in the same test, 1.4 and 2.7). If the database itself rings (tells the app of each change), 0.6 s; 1.1                                                                                                |
| The player who rolled is told          | 0.6 s                                                                                                   | 1.7 to 1.9 s, as today; if the database rings, 0.6 s, and 0.8 more on a busy machine                                                                                                                                      |
| A roll is in Foundry                   | 0.1 s                                                                                                   | 0.5 s, as today; 0.07 if the database rings                                                                                                                                                                               |
| Statements in an evening, over stage 1 | 51k / 217k                                                                                              | 76k / 244k; 52k / 240k if the database rings                                                                                                                                                                              |
| What it costs                          | Nothing until its free plan is full, then $29 to $35 a month                                            | No fee. The host's memory: at most one more running copy of the app, up to about $4 a month at ten tables and $37 at a hundred                                                                                            |
| When it fails                          | Loudly: pages go back to asking. Silently: up to 30 s behind, and our cure isn't tried                  | One look asks for all the tables of a running copy, so one that hangs or fails stops them all without a word, and rolls were lost in the tries. A silent stream is dropped after 40 s. Seven mends are listed, none tried |
| What it takes                          | An outside service in the players' browsers, a page on privacy, and about 620 lines new and 360 changed | A file for Vercel, and about 1,130 lines new and 160 changed, before the mends. For the database's ring, a direct connection for each running copy and 27 lines of SQL                                                    |

**When either pays.** Ably saves money from about 13 weekly tables in light play or 8 in heavy
beside 2A, 19 or 9 beside 2B, and 22 or 10 beside 2C. Its $35 a month, if paid from the start for
better help, comes back from 25 or 21 beside 2A. The app's own streams save nothing before some 6 to
12 tables. They're for tens of tables, mended, with the database's ring, if no player's browser may
meet an outside service. The pages' half is the same for both, so the choice can be changed later.

## The order of work, the release and the first evening

1. Your count of one evening: from Prisma's chart, or from your next session if that comes first.
2. Stage 1's pieces, a commit each: 1c, 1a, 1h, 1j, 1b, 1e, 1g, 1f, 1d, 1i. Then stage 2's. (If you
   answer 1B: piece 1h and stage 2's alone.) Then all the app's tests, and one table measured again.
3. **One release of the app.** No module is released or tagged ("until we get to a major version
   (1+) we will not have empty module tag releases"), and the module you have now works with it.
4. **To go back,** deploy the version before, then load every open page again, as one left open goes
   on asking every second. No column, setting, stored value or message changes.

**The first evening shows** whether Vercel takes six quick pages in one house for an attack, as it
gives no number (https://vercel.com/docs/vercel-firewall/ddos-mitigation). The sign is that every
page there says "Reconnecting" at once while Foundry itself goes on (it may warn that Sending Stone
can't reach the app), and a phone with its Wi-Fi turned off opens the app as usual. If that phone
can't either, the app or its database is likely down, and what follows won't help. On Pro, open the
project's Firewall, then the menu of three dots at its top right, and choose Pause System
Mitigations, which lasts 24 hours. To make it last, add a System Bypass Rule for that house's
network address (https://vercel.com/docs/vercel-firewall/vercel-waf/system-bypass-rules). Hobby has
neither: then we have pages ask every 2 or 3 seconds instead, by the numbers at the end of
[`pace.md`](pace.md), deploy, and everyone reloads. The evening shows Prisma's new count too: a
quarter to a third below the old one. If not, send us both.

## Left out on purpose, and found for the roadmap

Left out: the whole table read as one statement of hand-written SQL (for hundreds of tables; until
then a burden on every later batch); remembering who may see what (a removed player would go on
seeing the table for a minute); marking pages open less often (Midi-QOL would wait a minute for a
phone that died, not 15 s); and sending the changes themselves through Ably, as item 106 had it
(weeks of work, and your game's words passing through someone else, for speed nobody would feel).

Found, in no batch yet: **206,** what an open page misses until something else changes (such as the
chat read on another device); **207,** an answered save that stays on the page where a later write
fails; **208,** two messages of the same millisecond that can change places, and two database
clients under `next start`; **209,** the module's tests run dnd5e 6.0.5, and 6.1.2 is the latest.
