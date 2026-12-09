# Batch 16, `harness`: items 94, 118 and 125

Planned 2026-12-08, evening (Eastern), by reading the module at 6ff963e (the merge of
lambersond/fvtt-sending-stone#64, v0.59.0) and the app at b3b1d5b, both on
`claude/dazzling-dirac-m8cq54`. Nothing was run: every claim below was settled by reading. No
module script changes, only the harness, its stand-ins and the app's e2e. Since other areas of the
batch change module scripts, the batch ships as module 0.60.0, and this area adds to CHANGELOG.md's
`## v0.60.0-rc` Maintenance alone.

## The items

- **94, the module harness's wait for a druid's copy made late, under load** (ROADMAP.md:744-754).
  `test/fvtt/wildshape.mjs`'s "her copy made too late" under `MIDI=1` once found her copy still on
  her (`[false, 1]`) after its fixed `settle(160)`, beside the e2e on a loaded machine. At the head:
  - The check is at `:2394`, in the case at `:2386-2395`. Line 1171, which the item names, is now
    12c's check, after two fixed waits of the same kind (below).
  - "Neither the check nor the module's Wild Shape scripts have changed since v0.50.0" no longer
    holds: `scripts/wild-shape.mjs` has 15 commits since v0.50.0, and `formDeleted` gained
    `pointCards` in 0.59.0 (8d6d11f, `:1704`). The sweep's timing (`:1700-1707`) is as it was.
  - "16 of 33" and "33 of 33" count the run as it was then. It has more checks now.
- **118, the module's stand-ins find no item for a chat card** (ROADMAP.md:934-946). At the head:
  - `wildshape.mjs`'s 11g also turns the lookup on, for its own rows (`:2016`), and off after them
    (`:2299`). The item names only `chat-rolls.mjs`.
  - dnd5e doesn't "always" find the item. It finds it by the uuid the card stores, else from item
    data the card or its originating message stored, and finds none for an item deleted with no
    data stored (5.3.3 `module/documents/chat-message.mjs:987-994`, 6.0.5 `:719-728`, read in
    `.cache/dnd5e`). dnd5e 6 looks for that data first in its card's `system.deltas.deleted`, then
    in the flag (6.0.5 `:736-739`).
  - The stand-in (`test/fvtt/dice-core.mjs:797-808`) finds a token's item by its uuid and any
    other as the item of that id on the associated actor, then stored data from the flag alone, as
    dnd5e 5 does. No stand-in card carries `deltas.deleted` (`activity5e.mjs:708-738` writes an
    actor's and an item's deltas alone), so the difference reaches no harness or suite.
- **125, the module harness's later-dice rows that cross a minute, under load**
  (ROADMAP.md:984-993). At the head, the row is in three of `later-dice.mjs`'s eight runs, `X=1`,
  `MIDI=1` and `MIDI=1 LIBWRAPPER=1` (`test/harness-all.sh:122`), not in `MIDI=1 LIBWRAPPER=1`
  alone. The other five stop earlier (`DND5E6` at `:661`, `BREAK_ASK` at `:677`, `OLD_APP` at
  `:708`). Three more rows in the same runs answer an ask late in its minute, and the same load can
  beat them too.

## What happens now

### Item 94

- `revertOriginalForm` in the stand-in (`test/fvtt/transform5e.mjs:1380-1430`) fires
  `dnd5e.revertOriginalForm` without waiting on it (`:1393`). Then it deletes the form (`:1423`),
  and with `cascadeEffects` its effects (`:1135-1150`). Section 14's Midi-QOL hook
  (`wildshape.mjs:2316-2321`) deletes Rowan's concentration as the form's copy of the effect goes.
- The module's carry-back meanwhile makes her copy. `putGained` (`scripts/wild-shape.mjs:1275`)
  chooses what to make before the form is deleted, with Rowan's concentration still there
  (`untied`, `:1279-1280`), and doesn't look again once it is made. With `slowEffects = 8`, her
  copy lands nine `setImmediate` turns later (`transform5e.mjs:1011-1012`).
- `formDeleted` (`scripts/wild-shape.mjs:1695-1708`) sets `byHand` for `FORM_GONE_SETTLE`
  (`scripts/constants.mjs:488`, 2000 ms; `:1707`), which the harness's wrapper
  (`wildshape.mjs:55-56`) runs 20 ms later. For a return, `byHand` (`:1727-1744`) calls
  `dropUntied` (`:1388-1390`), and `takeBack` (`:1372-1376`) deletes only the copies she holds by
  then.
- On an idle machine the nine turns take well under 20 ms, so the copy is there to be swept. Under
  load they can take longer. The sweep then finds nothing, and her copy, made after it, stays for
  good. `settle(160)` (`:2392`) only waits longer for a state that won't change. That is the
  `[false, 1]` seen. A stall of over 140 ms before the sweep would fail the same check, but that is
  less likely.
- Two waits nearby have the same shape:
  - 12c (`:1151-1176`): `settle(60)`, then `settle(100)`. Its copy isn't slow, but it must still
    land before the 20 ms sweep, and the sweep's delete must finish within the 160 ms. In its
    deleted row the sweep must also run within the first 60 ms, while the world hides her: after
    them `game.actors.get` is put back (`:1169`), and a sweep that finds her then takes her copy
    off, where the row wants it left.
  - Midi's deleted-by-hand row (`:2396-2403`): `settle(160)`. Rowan's concentration, deleted by
    Midi's hook through a `void`ed `delete()`, must be gone before the sweep. If it isn't, the
    carry-back makes her copy and the check fails.

### Item 125

- The clock (`test/fvtt/later-dice.mjs:49-64`) runs every timer at a hundredth of its length, and
  `Date.now` a hundred times as fast. An ask expires by its own timer, 60 s after it opens
  (`DICE_ASK_WAIT`, `scripts/later-dice.mjs:41`; `:1185`), or when `checkAsk` finds it past
  `expiresAt` (`:1345-1350`). The fetcher calls `checkAsks()` after every fetch
  (`scripts/commands.mjs:701`), and `runDiceAnswer` calls `checkAsk` before taking an answer
  (`:1528`).
- "What waits" (`:873-918`): the harness waits `pass(58_000)` (`:891`, 580 ms) from when it sees
  the ask, then hands over the answer. The ask expires 600 ms after it opened. The fetch, the take
  and `runDiceAnswer` have about 20 ms of real time to close it "answered" (`:1531`), less what the
  harness's look for the ask took (its `until`, every 2 ms, `:347-353`). On a loaded machine they
  don't always manage it. The ask then
  closes expired, the answer is refused, and "never a timeout first" (`:895`) fails, as in batches
  13 and 14.
- The same race, with more room, in the same three runs:
  - the second "What waits" case: answered at 50 s (`:911`), 100 ms of real margin;
  - "A die thrown again": its first ask answered at 40 s (`:1084`), 200 ms. Its second opens as
    the first is answered, but the harness first awaits that answer's result (`:1085`), which
    waits its 10 s (`RESULT_WAIT`, `scripts/later-dice.mjs:65`; `thrownOrLater`, `:1592-1596`) for
    a roll thrown only with the explosion's last die (`scripts/dice-plan.mjs:609`). So the second
    is answered about 50 s in (`:1087`): 100 ms;
  - "Its run is over, five minutes after its roll": six asks each answered at 45 s
    (`:1361-1363`), 150 ms each. Its last ask must also close, once the run's five minutes
    (`RUN_WITHIN`, `scripts/later-dice.mjs:53`, from `run.openedAt`, `:536-546`) are out, by
    `expiresAt` − 20 s (`:1368`). That is about 100 ms of real time after the run ends.
- "Never asked while a typed use waits" answers at 20 s of its 60 (`:1060`), 400 ms of real margin.
  It is left as it is (Risks).

### Item 118

- `messageMethods` (`test/fvtt/dice-core.mjs:723-769`), the prototype of every message dice-core's
  `ChatMessage.create` makes (`:881`), has no `getAssociatedItem` unless `associateItems()` puts
  dnd5e's on (`:815-818`). `stub.mjs`'s `message()` (`:162-168`) makes plain objects, outside it.
  The module reads it in one place: `dnd5eData` (`scripts/chat-data.mjs:903-949`, `:915`). That
  sends the item's `name`, and decides whether the activity's name is sent
  (`isSingleActivity(item ?? activity?.item)`, `:943`).
- In the module, `chat-rolls.mjs` turns it on (`:37-39`), off and on for its found/not-found loop
  (`:405-443`), and leaves it on. 11g turns it on and off (above). Every other harness sends cards
  with `item.name` null. `chat6.mjs:39` asserts that for dnd5e 6's attack with the Battleaxe, whose
  world (`results-world.mjs:180`, `stub.mjs:148-160`) gives Thorin no items.
- In the app's e2e, 49 suites reach `test/fvtt/dice-core.mjs`, directly or through `world-030.mjs`:
  - `foundryWorld()` patches the prototype to find the actor's item by id
    (`e2e/world-030.mjs:412-418`). `damagecard` (`e2e/damagecard-e2e.mjs:184-190`) and `feedback`
    (`e2e/feedback-e2e.mjs:252-258`) do the same.
  - `midi` calls `associateItems()` (`e2e/midi-e2e.mjs:145`, `:201-203`).
  - Fourteen suites find no item: activities, attacks, gmroll, links, manualdice, phone, prompts,
    rolling, rolls, step1, step2, sync, toasts and uses (17 import dice-core directly, 32 build
    their world with `foundryWorld()`; `uses` imports `world-030.mjs` but not `foundryWorld()`).
- `gm` (`e2e/gm-e2e.mjs:272`) and `layout` (`e2e/layout-e2e.mjs:94`) aren't among the 49: they
  build their messages with `stub.mjs`'s `message()`, each with its own `getAssociatedItem`.
- The app labels a card by the item's name, else by its flavor or title
  (`src/utils/table-view.ts:819-893`).

## The plan

The module first, then the app, as the e2e reads the module checkout's stand-ins
(`SENDING_STONE_MODULE`, through the `e2e/fvtt` link `e2e/env.sh:26` makes). With the module
alone landed, the app's patches assign nothing (`??=` finds the prototype's) and `midi`'s call sets
what is set already. With the app alone, `damagecard`, `feedback` and every `foundryWorld()` suite
would lose their items.

### Item 94: the sweep held until what it sweeps is there (`test/fvtt/wildshape.mjs`)

1. Beside the timer wrapper (`:55-56`), two helpers:
   - `holdSettle()`: from now on, keep (don't set) any timer set for `FORM_GONE_SETTLE` or twice
     it: the three `formDeleted` sets (`scripts/wild-shape.mjs:1700`, `:1702`, `:1707`). The
     module keeps none of their handles, so `clearTimeout` isn't wrapped: nothing clears one. The
     lengths come from `FORM_GONE_SETTLE`, imported from `scripts/constants.mjs` beside the
     module's other scripts (`:229-236`). The wrapper reads them only while holding, so nothing
     changes before.
   - `letSettleGo()`: stop holding, set each kept timer in the order it was set, for its own
     scaled length (20 or 40 ms), so their order among themselves stays the module's, and resolve
     once each callback has run.

   No other timer is touched. Of the other 2 s constants in `scripts/`, neither is a timer:
   `creatures.mjs:32`'s `LONGEST_IMG` is a portrait path's length, and `command-enchant.mjs:32`'s
   `GONE_WITHIN` a deadline read by `Date.now` (`:139`). The only other timers of 2 or 4 s are the
   fetch loop's first two pauses after a failed fetch (`BACKOFF`, `scripts/commands.mjs:89`,
   `:695`), and no fetch fails in these cases. One that did would wait with the others for a few
   milliseconds.

2. The case (`:2386-2395`), its `:2390-2393` becoming:
   ```js
   port.faults.slowEffects = 8
   holdSettle()
   await wolf.revertOriginalForm()
   await until(
     () => count(slow.id) === 1 && !rowan.effects.includes(slow.conc),
     "her copy made after Rowan's concentration went",
   )
   port.faults.slowEffects = 0
   await letSettleGo()
   await until(() => count(slow.id) === 0, 'the sweep taking her copy off')
   ```
   The assertion and its words stay as they are. The `until` is the case's premise: the copy made
   after the concentration went, and within the settle, as two seconds at the table allow.
3. Midi's deleted-by-hand row (`:2396-2403`): `holdSettle()` before `wolf.delete()`, then
   `until(() => !rowan.effects.includes(byHand.conc))`, then `letSettleGo()`, then
   `until(() => endedOf()?.formId === wolf.id)` (`endedOf` is at `:211`; `wolf` still holds the
   deleted form). That waits for the `why: "foundry"` mark that ends `byHand`'s path for a form
   deleted by hand (`scripts/wild-shape.mjs:1741-1743`), after its carry-back. The assertion stays:
   `elowenWrites(mark)` is still `[]`, since the mark is the item's write, not an effect's.
4. 12c (`:1151-1176`), both rows. Replace `settle(60)` and `settle(100)` (`:1167`, `:1170`) with:
   - `holdSettle()` before the return;
   - `until` her copy is made (`count(swept.id) === 1`);
   - `letSettleGo()`. `byHand` reads `game.actors.get` before its first `await` (`:1729`), so by
     the time this resolves, the deleted row's world has answered, while it still hides her.
   - Then `Hooks.off` and restoring `game.actors.get` as now;
   - for the row that isn't deleted, `until(() => count(swept.id) === 0)`.

   The deleted row's "nothing deleted" is then read with the sweep known to have run.

5. The header (`:1-26`) gets one sentence beside "Timers of a second or more run a hundred times
   faster": since module 0.60.0 a case may hold the bridge's settle after a form's deletion until
   what it waits on has happened, as within its two seconds at the table.

### Item 125: a clock the rows stop (`test/fvtt/later-dice.mjs`)

1. **The clock** (`:49-64`) keeps its name and its speed, and becomes a small scheduler of its own.
   - State: `speed` (`SCALE`, 100), `from` and `fromReal` (the module's and the real time when it
     last changed), and `fence` (`Infinity`).
   - `Date.now` is `min(from + (realNow() − fromReal) × speed, fence)`. With no fence and
     `from = fromReal = start`, that is today's formula.
   - `setTimeout` records `{ due, fn, args }` and returns the record. `due` is now plus the length,
     or, while `throttled`, plus at least two minutes for a timer of 1 s or more, as today (`:59`).
     A record due at or before the fence is armed as a real timer for `(due − now) / speed`. When
     that fires, a record not yet due is armed again and a due one runs. A record due after the
     fence waits unarmed. Arming a record again clears its old real timer first.
   - `clearTimeout` drops a record and clears its real timer, if armed (the fetch's time limit and
     the fetch loop's `#pause` clear theirs, `scripts/commands.mjs:777`, `:790`), and passes
     anything else (the stand-in app's own handle, `:330`) to the real one.
   - `setInterval` stays as it is (`:60`). Under a fence the module's ticker and heartbeat go on at
     their real pace, reading the stopped clock.
   - `stopAt(at)`: re-base at now and set `fence = at`. Every record is re-armed or left waiting.
   - `reach(at)`: `speed = SCALE`, `stopAt(at)`, then the real `until` (`:347`) the clock reads
     `at`. Both throw where `at` is before now, which names a row's mistake.
   - `goOn(pace = SCALE)`: re-base at now, `fence = Infinity`, `speed = pace`, re-arm every record.
     `goOn(1)` runs the module's clock at real time.
   - `pass` (`:63-64`) stays a real wait of a hundredth of its length. It moves the module's clock
     by its length only at full speed, short of a fence, as every row that calls it does. Its
     comment says so.

   No module script or stand-in keeps a timer's handle for anything but `clearTimeout` (grep: no
   `unref`, `refresh` or `hasRef` on one in `scripts/` or `test/fvtt/`; `unref-timers.mjs:3` wraps
   `setInterval` alone). So the records stand in for Node's `Timeout`s.

2. **`answerAt(ask, at, dice, pace = SCALE)`,** after `answerOf` (`:383-385`):
   - `reach(at)`;
   - hand over `answerOf(ask, dice)` with `make` (`:361-364`);
   - wait `until(() => closeOf(ask.id))`;
   - `goOn(pace)`;
   - return `{ result }`, the answer's result promise, unawaited. An async function would wait on a
     promise it returned. A row that awaits its answer's result today (`await make(…)`) awaits
     `result`.

   With the clock stopped short of the ask's minute, neither the expiry timer nor `checkAsk` can
   close it first. The answer closes it at once in `runDiceAnswer`
   (`scripts/later-dice.mjs:1519-1531`), before any timer: the fetch loop waits on none between
   fetches unless the app asks it to (`scripts/commands.mjs:706-707`), and the stand-in app's
   answer never does (`:336`, no `wait`, and no quiet answers). Its fetch's own time limit
   (`scripts/commands.mjs:737`) is set, not waited on.

3. **The rows.** Each sets a first fence, `stopAt(Date.now() + 30_000)`, before it makes its
   command. So the clock can't run past an ask while the harness waits to see it. Each first ask
   opens well inside that (5 s at most, `:881`).
   - "What waits", first case (`:884-896`): `await answerAt(ask, askedAt + 58_000, …).result` in
     place of `pass(58_000)` and `await make` (`:891-892`). The rest stays, and `closeOf(ask.id)`
     is then `answered` by construction. `resultAt(acrossId) − handed ≥ 60_000` holds, as 58 s
     past an ask 5 s in is 63.
   - "What waits", second case (`:897-917`): `await answerAt(ask, askedAt + 50_000, …).result` for
     `:911-912`. After it the clock runs at full speed: the card's 15 s (`:905`) must pass on the
     module's clock for `≥ 65_000` (`:917`).
   - "A die thrown again" (`:1074-1091`): the first answer
     `answerAt(ask, askedAt + 40_000, …, 1)`, its result not awaited. Awaited at real time, it
     would take its 10 s (`RESULT_WAIT`) of real time, as its roll is thrown only with the second
     die. The second ask opens as the first is answered, and between them the clock goes at real
     time: a few milliseconds of the module's, whatever the load. Then
     `await answerAt(second, second.askedAt + 40_000, …).result`: the first answer's result comes
     during that reach, once its 10 s are out, as it comes today, and the row reads it no more than
     now. Then `await` the formula's result as now. Both dice are then answered at 40 s, as the
     row's comment says (`:1078-1079`).
   - "Its run is over, five minutes after its roll" (`:1354-1369`): each of the six answers by
     `answerAt(ask, askedAt + 45_000, …, 1)` (results unawaited, as the `void make` now). After
     the sixth, `reach(askedAt + 35_000)` on the last ask.

     The run opened before the first ask, so its five minutes end at most 30 s into the last, less
     what the answers took at real time. `sweepRuns` closes it at the next look after every fetch
     (20 ms real).

     The clock can't pass 35 s, so the close is at most 35 s in, inside the check's
     `expiresAt − 20_000` (40 s), whatever the load. Then `until(closeOf)` as now (`:1366`),
     `goOn()`, and the assertion as it is.
4. **The header** (`:18-19`): "a clock run a hundred times as fast, timers and Date.now alike"
   gains: "which, since module 0.60.0, a row may stop at a time of its own while it answers an ask,
   and set going again at that speed or at real time".

### Item 118: dnd5e's item on every message

Module:

1. `test/fvtt/dice-core.mjs`:
   - `messageMethods` (`:723-769`) gets `getAssociatedItem: associatedItem` (a hoisted function
     declaration, `:797`).
   - `associateItems` (`:815-818`) stays: `associateItems(false)` takes it off for rows that read a
     card whose item dnd5e can't find, and `associateItems()` puts it back.
   - Their comments (`:784-796`, `:810-814`) say so: on every message by default since
     module 0.60.0 (item 118), as dnd5e's.
2. `test/fvtt/chat-rolls.mjs`: drop the call at `:39` and its comment at `:38`. The import (`:37`)
   stays for the loop (`:410`) and its restore (`:443`).
3. `test/fvtt/wildshape.mjs`, 11g: drop the calls at `:2016` and `:2299` and `associateItems` from
   `:1994`'s import. The comment at `:1990-1991` says the item is found as in every harness.
   Removing `:2299` matters: left in, it would turn the lookup off for the rest of the run.
4. `test/fvtt/chat6.mjs`, dnd5e 6's attack (`:30-46`):
   - Once the attack is made, before `:36`'s `told`, give Thorin `items`, a `Map` holding the
     Battleaxe,
     `{ id: 'axe', name: 'Battleaxe', type: 'weapon', uuid: 'Actor.thorin.Item.axe', system: {} }`.
     A `Map`, as `stub.mjs`'s `Collection` (`:5`) isn't exported, and the stand-in reads
     `items.get` alone (`dice-core.mjs:803`). With `system: {}` the activity's name is sent as it
     is now (`scripts/chat-data.mjs:943`, `:957-959`).
   - `:39` asserts `name: 'Battleaxe'`.
   - Then delete the axe from it and `told(attack)` again: `name: null`, as dnd5e finds none for a
     deleted item with no data stored. The card has none. Then `delete thorin.items`, so that the
     rows after it see the world as now.
   - One new `ok`: "since module 0.60.0 (item 118): the attack's item found as dnd5e finds it, its
     name sent; once deleted, none".

App e2e (after the module):

5. `e2e/world-030.mjs`: drop `:412-418`, the comment and hook. `globalThis.Item` (`:411`) stays:
   dice-core builds an item from stored data with it.
6. `e2e/damagecard-e2e.mjs:184-190` and `e2e/feedback-e2e.mjs:252-258`: dropped. Their
   `globalThis.Item` lines (`:183`, `:251`) stay.
7. `e2e/midi-e2e.mjs`: `:145` imports `{ messages }` alone, and `:201-203` go.
8. `gm` and `layout` are untouched: they don't reach dice-core at all, and their messages carry
   their own `getAssociatedItem`.

The patches' `??=` already assigns nothing once the prototype has the method, so steps 5-7 change
no suite's behaviour. They remove code that would mislead.

## Protocol and older versions

Nothing sent or accepted changes, and no module script changes. PROTOCOL.md gains nothing, and
`PROTOCOL_VERSION` stays. No older app is affected.

The e2e's skew runs pair older modules (`e2e/skew.conf`, back to 0.22.0) with the current stand-ins
through `e2e/fvtt`. Item 118 reaches them: an older module's `dnd5eData` reading
`getAssociatedItem?.()` now gets an item in uses `SKEW=042`, links `SKEW=051`, gmroll `SKEW=1` and
`SKEW=024`, and manualdice `SKEW=031` (`e2e/regress.sh:76`, `:86`, `:99-100`, `:103`). That is as
those modules would at the table under dnd5e, so it is the truer test. Midi's `SKEW=026` run
already had it.

## Calls made in planning

1. **Item 94 holds the sweep rather than lengthening the wait.** No wait fixes the order: once the
   20 ms sweep has run before her copy lands, nothing takes it off. Holding the settle's timers
   until the copy is there and the concentration gone makes the order the module assumes at the
   table. Waiting `until` the sweep's delete then replaces the fixed 160 ms.
2. **The same hold for 12c and Midi's deleted-by-hand row.** They race the same 20 ms the same
   way. The other `settle(160)` waits after a deletion by hand (`:978-981`, `:1318-1331`,
   `:1499-1500`) only need the sweep to have run within 160 ms, with no order at stake. They are
   left, and are under Risks. The file's eighteen other `settle(160)`s, after a form's other
   endings, were not each read for order (two were, `:1663` and `:2139`: neither is at stake), and
   none has been seen to fail.
3. **Item 125 stops the clock rather than slowing it.** The item offers either. A smaller scale
   for the rows (say 10, a minute in 6 s) still races, with 200 ms in place of 20. It would also
   add about 50 s to each of the three runs that reach the rows. A stopped clock removes the race,
   and with it the row's dependence on how loaded the machine is.
4. **Between two asks of a row the clock runs at real time** (`goOn(1)`), not stopped. A clock
   stopped there would park whatever the module waits on by its clock meanwhile, such as an
   answer's 50 ms look for its roll (`scripts/later-dice.mjs:1595`) and, under `MIDI=1`, Midi's
   100 ms looks at a workflow (`scripts/command-uses.mjs:88`). A full-speed clock lets a slow
   machine spend the run's five minutes before its last ask opens. Real time keeps both bounded.
5. **The second "What waits" case runs at full speed after its answer,** as its 15 s card must
   pass on the module's clock (Risks).
6. **Item 118 puts the lookup on by default and keeps `associateItems`,** which `chat-rolls.mjs`'s
   rows of a card whose item can't be found still need. The e2e's three patches and midi's call go.
   `gm`'s and `layout`'s own fakes stay.
7. **`chat6.mjs` proves the default** with the one dnd5e 6 card whose item it names, and its
   deletion, in one new `ok`. A new harness is not wanted.
8. **No owner question:** all three are fixes to the harness and the e2e alone, set on the owner's
   word (ROADMAP.md:635-640), with nothing at the table to decide.

## Questions for the owner

None.

## Tests

Nothing here changes what the module does, so no harness case is new but chat6's. Every check is
proved by a failing run before the fix, made on a scratch copy of the tree that is never committed.

### Proofs

- **94.** In a scratch tree, the stand-in's slowed creation waits a real 5 ms for each turn it is
  slowed by (`transform5e.mjs:1012`: `await new Promise(r => setTimeout(r, 5))` in the
  `slowEffects` loop, beside `turn()`). The wrapper leaves a 5 ms timer as it is
  (`wildshape.mjs:56`), and only a row that sets `slowEffects` is slowed, so the Midi row's eight
  turns outlast the 20 ms sweep and nothing else changes.
  - With the old case, `run wildshape MIDI=1` fails `[false, 1]` every time. With the new case it
    passes.
  - 12c's row that isn't deleted, in `run wildshape X=1 SLIM_CHECK=1`: the same tree, with
    `port.faults.slowEffects = 8` set around its return alone. Old fails, her copy left on her; new
    passes.
  - 12c's deleted row: a scratch wrapper that runs `FORM_GONE_SETTLE` and twice it at 80 and
    160 ms, switched on around that row alone, so that the sweep runs after `game.actors.get` is
    put back (`:1169`). Old fails, her copy deleted; new passes, as `letSettleGo` resolves only
    once the sweep has begun, while she is still hidden.
  - The deleted-by-hand row: Midi's hook deleting the concentration 30 ms late
    (`wildshape.mjs:2320`), behind a flag that row alone sets. Old fails, her copy made; new passes.
- **125.** In a scratch tree, the stand-in app hands over a `dice` command late by `app.lateBy` ms
  of real time: an awaited real wait in its fetch of commands (`:318-337`) while one waits. The
  row under proof sets `app.lateBy` and clears it after, so no other row is late, and each delay
  is proved in a run of its own.
  - With 30 ms, the old "What waits" fails "never a timeout first", the answer refused
    `diceAsk expired`. The new one passes.
  - With 120 ms, 250 ms and 200 ms, the same for the second case, the die thrown again and the
    five-minute run.
  - The new rows pass under all four.
- **118.**
  - `run chat6 X=1 DND5E6=1` passes with the new rows. With dice-core's default taken out again it
    fails at `:39`, `name: null` against `'Battleaxe'`.
  - 11g's check of the card sent updated, Moonbeam (`wildshape.mjs:2094`), pins the default in all
    three `wildshape` runs once `:2016` is dropped: with the default taken out, it fails.
  - In the e2e, `damagecard` with its patch dropped (`e2e/damagecard-e2e.mjs:184-190`) fails its
    check at `:484-487`, Corvin's card not labelled "Dagger (Melee)" alone, against the module at
    6ff963e, and passes against the module with the default. So the default does what the patches
    did.

### Runs

- **Module:** `npm test` whole, the guard and the 143 runs, under dnd5e 5.3.3 and 6.0.5. Compare
  run for run with batch 15's last full log. The ok counts are unchanged but chat6's, one more.
  Then `run later-dice` three times in each of `X=1`, `MIDI=1` and `MIDI=1 LIBWRAPPER=1` while the
  lane's e2e pass below loads the machine, as the whole e2e did where batch 14 saw it fail. Do the
  same with `run wildshape` in each of its three runs (`test/harness-all.sh:109`): 12c is in all
  three, the Midi rows in `MIDI=1`.
- **Counts:** none change: 57 harnesses and 143 runs in test/README.md (`:4`) and CLAUDE.md (§8).
  The commands area's new harness makes them 58 and 144, which is that area's to write.
- **App:** at the landing, an e2e lanes pass of the suites item 118 changes most, each run of them
  in `e2e/regress.sh` at its want: the fourteen that found no item (`toasts` alone, as it is
  solo), `damagecard`, `feedback` and `midi`, whose own patch or call goes, and the skew runs
  among them (`uses SKEW=042`, `links SKEW=051`, `gmroll SKEW=1` and `SKEW=024`,
  `manualdice SKEW=031`). The whole e2e regress item 118 asks for, 150 runs of 63 suites, is the
  batch's final one, after its last lane (the batch's README.md), so that it is run once. No want
  changes. ESLint ignores `e2e/**` (`eslint.config.mjs:478`), and no `src/` changes, so Jest, tsc
  and ESLint have nothing new. Run them once at the head all the same.

## Documents

- **CHANGELOG.md, `## v0.60.0-rc`, Maintenance** (written in the batch's one documents pass):
  - "**The module's harness.**
    - `wildshape.mjs` holds the bridge's sweep after a form's deletion until what it is to find has
      happened, then waits for it. So the Midi-QOL row of a copy made too late, the deletion by hand
      beside it and 12c's settled sweep no longer race its 20 ms on a loaded machine (item 94).
    - `later-dice.mjs`'s clock stops at a time a row names, the timers due later waiting with it.
      The answers of "What waits", of a die thrown again and of the run over five minutes land with
      it stopped short of the ask's minute, and between two asks it runs at real time (item 125).
    - The stand-ins find the item a chat card is of on every message, as dnd5e does
      (`dice-core.mjs`). `chat6.mjs` checks dnd5e 6's attack sent with its Battleaxe's name, and
      with none once the axe is deleted (item 118).
  - "**End-to-end checks.** Every suite whose cards the module's stand-ins make finds the item a
    card is of through them. `foundryWorld()`'s, `damagecard`'s and `feedback`'s own patches, and
    `midi`'s call, are gone (item 118)."
- **ROADMAP.md:** each item's text gives way to a done line where it stands:
  - under "Found while building Batch 3" (`:739`): "Item 94, the module harness's wait for a
    druid's copy made late, under load, is done, in [CHANGELOG.md](CHANGELOG.md)'s v0.60.0."
  - under "Found while building Batch 11" (`:929`): "Item 118, the module's stand-ins finding no
    item for a chat card, is done, …"
  - under "Found while building Batch 13" (`:982`): "Item 125, the module harness's later-dice rows
    that cross a minute, under load, is done, …"

  Batch 16's entry (`:635-640`) reads as done in the documents pass.

- **Module `test/README.md`:** the `dice-core.mjs` row (`:71`): "put on every message only by a
  harness or suite that calls `associateItems` … finds one by its own patch, by the item's id on
  the actor" becomes "on every message since module 0.60.0, as dnd5e's, taken off by
  `associateItems(false)` for `chat-rolls.mjs`'s rows of a card whose item can't be found". No
  count changes.
- **The harnesses' own words:** `wildshape.mjs`'s header and 11g's comment; `later-dice.mjs`'s
  header and clock comment; `dice-core.mjs`'s two comments; `chat-rolls.mjs`'s `:38`. All are as
  in the plan.
- **No change:** PROTOCOL.md, README.md (either repository), the module's CLAUDE.md,
  `e2e/README.md` (it names neither the patches nor `getAssociatedItem`; grep).

## To check at the table

None. Nothing at the table changes: no module script is edited, and the bridge's settle there is
still its two seconds.

The plan rests on reading, not on trying:

- that the stand-ins' order of a return (`transform5e.mjs:1380-1430`) is dnd5e's. It was ported
  from 5.3.3, as its comment says;
- that Midi-QOL deletes a caster's concentration as the last effect it keeps up goes. That is
  section 14's own hook, from Midi's `src/module/Hooks.ts:236-252` as the harness cites it. Midi's
  source isn't on disk;
- that dnd5e 6 looks for a deleted item's stored data in its card's `system.deltas.deleted` first
  (6.0.5 `module/documents/chat-message.mjs:736-739`, read in `.cache/dnd5e`), which the stand-in
  doesn't, and which no stand-in card carries.

## Risks

- **A row stopped at a fence waits on anything that needs a timer past it.** The real `until`
  (6 s, 12 s for the last close) turns that into a failure that names what it waited for, not a
  hang. Every fence is set past what the row's next step needs: 30 s before an ask that opens by
  5 s, and 35 s for a run that ends by 30.
- **Between asks at real time,** a wait on the module's clock takes its real length:
  - `thrownOrLater`'s 50 ms polls and `command-uses.mjs`'s 100 ms ones: milliseconds;
  - `RESULT_WAIT`'s 10 s (`scripts/later-dice.mjs:65`) would take 10 s, were a result awaited
    there. None is: the die thrown again's first result, whose roll is thrown only with the second
    die, comes during the second ask's reach, at full speed.

  Not tried: whether anything else on the way to a die's next ask waits on the clock. If something
  does, for longer than `nextAsk`'s 6 s look (`:378-381`), `nextAsk` fails every time, not now and
  then, so the first run shows it. The pace between asks then becomes `SCALE`, with the old race
  back in that one place.

- **The second "What waits" case** still runs its last 15 s at full speed. A use whose own work took
  over about 450 ms of real time there would cross its unheld minute, as it can today.
- **Rows left as they are:**
  - "Never asked while a typed use waits" (`:1060`): 400 ms of real margin.
  - `wildshape.mjs`'s other by-hand waits (`:978-981`, `:1318-1331`, `:1499-1500`): they need a
    stall of over 140 ms. None has failed.
  - `holdSettle` serves them if one ever does.
- **The records replace Node's `Timeout`s for the whole later-dice run.** A stand-in added later
  that calls `.unref()` on one would throw. The header says so.
- **Item 118 changes cards in the 14 suites that found no item, and in skew runs.** Their checks
  were read, not run: none reads a card's label from a flavor like "… - Attack Roll", and their
  substring filters still match an item's name. `foundryWorld()`'s suites now also find an item
  from stored data, for a used-up consumable, as dnd5e does. A check reading such a card's label
  from its flavor would change, and the regress says which.
- **Landing order:** the app's three patches go only once the module's default is in. The other
  way round, every `foundryWorld()` suite loses its items until the module lands.

## Overlaps with the other areas

- **imports (item 69):**
  - It proves its seam's removal by `later-dice.mjs`'s hello rows (`:639`, `:689`, `:706`,
    `:746-748`). This area changes `:18-19`, `:49-64`, after `:385`, `:873-918`, `:1074-1091` and
    `:1354-1369`. Disjoint: the second to land merges the first in.
  - `FORM_GONE_SETTLE`, newly imported by the harness, is read by `wild-shape.mjs` and so stays
    exported whatever part 3 removes.
- **commands (items 99, 100, 102):**
  - It adds a harness and a run (58 and 144, its counts).
  - It adds rows to `later-dice.mjs`'s "Answers refused" (`:1216-1241`): untouched here, but they
    run on the new clock with no fence, as today.
  - It adds a table near `wildshape.mjs:4227` and changes `articled`'s rows, in another block from
    this area's 12c waits (`:1167`, `:1170`) and Midi rows (`:2386-2403`), as its plan says.
    Disjoint: the second to land merges the first in.
- **e2e (items 108, 120):**
  - Both edit `midi-e2e.mjs`: its lines (`:845-874`) and this area's (`:145`, `:201-203`) are
    disjoint, so either may land first and the second merges the first in.
  - It changes `uses-e2e.mjs:619-639`. This area changes no line there, but uses now finds items.
    Rerun uses and midi after both land.
- **tidy (items 136, 149):** the app alone; nothing shared.
- **Documents:** CHANGELOG.md's `v0.60.0-rc` Maintenance, the ROADMAP's done lines and batch line,
  and test/README.md (this area's `:71`, commands' `:4`), written in one pass.

## Size

**M.**

- No module script and no `src/` change.
- About 50 lines of clock and helper in `later-dice.mjs` and its four rows rewritten.
- Two helpers and three cases in `wildshape.mjs`.
- A default in `dice-core.mjs`, rows in `chat6.mjs`, and two lines each in `chat-rolls.mjs` and
  11g.
- Four e2e files that lose lines.
- Three scratch proofs.
- The whole harness, compared run for run, and an e2e pass of the suites item 118 changes most;
  the whole regress is the batch's final one.
