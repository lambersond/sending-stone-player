# Batch 16, `module-tidy`: items 155, 157, 158 and 161

Planned on 2026-12-09, late morning (Eastern), and amended after each of its two reviews, at
midday and at a quarter to one, by reading the module at 264d61f and the app at 9e634d1, both on
`claude/dazzling-dirac-m8cq54`, and, for item 158, the imports area's worktree at c17ddad
(`b16-imports`, `/home/user/wt/b16/imports/fvtt-sending-stone`), which that area lands first. It
was put on the branch at 12:25 Eastern as 976ccb2, 716934f and f26c506, each the same tree as its
worktree commit, so c17ddad's lines are the branch head's. Read only: nothing was run but `rg`,
`grep`, `sed`, `awk`, `git show`, `git diff`, `git log`, `git ls-tree`, `git rev-list` and
`git rev-parse`, and `npx prettier --check` on this plan, and no file in any checkout or worktree
was changed. The lane runs as step 4, beside `app-tidy`, once imports has landed. It changes the
module's harness, its pins' readers, its release workflow, one tool's header and the scripts that
keep a small rule twice, none of them in what the module does, and one app file, `e2e/env.sh`. It
adds to CHANGELOG.md's `## v0.60.0-rc` Maintenance alone.

## The items

Each item's own words, as the batch's context gives them (`module-tidy-roadmap.md` holds the four
entries, worded for the ROADMAP), then what the code shows at the head.

- **155, the module harness's fixed waits and clock races left after items 94 and 125:**
  "later-dice's "Answers refused" block and the "computer threw" loop's "skipped" close,
  later-dice's "never asked while a typed use waits" row, wildshape.mjs's three "deleted by hand"
  rows, and the seven harnesses' "is it fetching?" checks counted in a fixed 150 ms." At the head:
  - `test/fvtt/later-dice.mjs` runs the module on a clock a hundred times as fast (`SCALE`, `:57`;
    `Date.now`, `:64`), so an ask's minute (`diceAskWait`, 60 s) is 600 ms of real time. A row may
    stop the clock (`stopAt`, `:89`; `reach`, `:94`) and set it going again (`goOn`, `:100`), and
    `answerAt` (`:452-459`) lands an answer with it stopped. Four rows use them (`:961`, `:986`,
    `:1160`, `:1443`); these three don't.
  - "Answers refused" (`:1295-1340`) opens a use with no fence (`:1296-1297`), makes twenty
    refusals one after another (`:1299-1325`), checks the ask "still waiting" (`:1326`), then hands
    two answers at once (`:1329`). The ask must stay open through all of it. Under load the
    refusals took 13.7 to 16 s of the module's clock, and with each fetch 30 ms late the row fails
    "still waiting", its ask closed `expired` (the harness lane's verifier,
    `/home/user/wt/b16/harness/verify1/mutation-125.log`).
  - The "computer threw" loop (`:1242-1258`) sets `diceAskWait` to 5000 for its three cases, a
    5 s ask, 50 ms of real time. In each, Foundry's computer dice are set to give 4 then 1
    (`computerGives`, `:1236-1240`) only once `nextAsk` has seen the ask (`:1251-1252`), as the
    use's own check of its cost must be done first (`:1231-1232`). The `roll.dice.asked` post, the
    look for it and the close all fall inside the 50 ms: an ask run out first throws its die with
    Foundry's own face, so `restore()` is not 0 and the spend not 5. Its 'skipped' close (`:1245`)
    is an answer made through a fetch; 120 ms late, it fails "+ reason: expired - reason:
    skipped" (the same log). The 'rolled' click and the 'expired' case race the same 50 ms.
  - "Never asked while a typed use waits" (`:1104-1149`) opens a use and its ask at full speed,
    awaits seven rolls and the Gamemaster's own use of the item (`:1108-1128`), opens a second ask
    (`:1134-1135`), then waits `pass(20_000)` (`:1137`), 200 ms of real time, before either is
    answered (`:1138-1140`). All of it must fit in the first ask's 600 ms. The harness plan left it
    with "400 ms of real margin" (`docs/plans/batch-16/harness.md`, Risks).
  - `test/fvtt/wildshape.mjs` waits a fixed real `settle(160)` (`:198`) for the bridge's sweep
    after a deletion by hand, which its wrapper sets for 20 ms (`:61-68`). Row 1 at `:1009`;
    `everyEnding`'s "deleted by hand" (`:1352`), which 11f's row 1 (`:1360-1375`) and 11g's row 1
    (`:2104-2116`) run, each with `settle(160)` after it (`:1365`, `:2116`); and 11f's row 3 under
    `cascadeEffects` (`:1533-1534`). A stall of over 140 ms before the sweep fails them. Item 94's
    own row waits for the sweep instead (`:2443`).
  - Seven harnesses ask whether the module fetches commands by counting the stand-in app's polls
    over a fixed real 150 ms (`polling`): `coins.mjs:778`, `effects.mjs:292`,
    `favoriting.mjs:448`, `hitpoints.mjs:287`, `removals.mjs:531`, `transfers.mjs:486` and
    `wildshape.mjs:3002`. A poll is counted as it starts and held 30 ms (`coins.mjs:382-386`).
    Nineteen checks want `true`, two polls more (`coins`, `effects`, `hitpoints`, `wildshape`) or
    one (`favoriting`, `removals`, `transfers`), which a loaded machine can miss in 150 ms; nineteen
    want `false`.
- **157, the dnd5e release tags typed by hand outside test/pins.env:** "(test/harness-all.sh,
  test/fvtt/paths.mjs, the app's e2e/env.sh)." At the head:
  - `test/pins.env:5` and `:7` hold `DND5E5_TAG=release-5.3.3` and `DND5E6_TAG=release-6.0.5`, which
    `test/dnd5e.sh:11` and `test/old-module.sh:7` source. dnd5e.sh fetches each into
    `.cache/dnd5e/<tag>` (`:14-15`).
  - `test/harness-all.sh:10` types both tags in its check that dnd5e is there. `test/run.sh:6` runs
    the same check, as it evals harness-all.sh down to `run()`'s closing brace (`:24`).
  - `test/fvtt/paths.mjs:11` and `:13` type them in `DND5E5` and `DND5E6`, which 42 of the
    harness's scripts import, stand-ins such as `actor5e.mjs` among them, and 18 of the app's e2e
    files, `world-030.mjs` among them, through `e2e/fvtt`, a link to that folder.
  - The app's `e2e/env.sh:23` types them in `module_ready` (`:17-27`), which `checks-cycle.sh:10`,
    `rerun.sh:11` and `lanes/lanes-up.sh:12` call before any suite runs.
  - So a pin moved in `pins.env` alone, as test/README.md's "Moving a pin" (`:103-107`) and the
    module's CLAUDE.md §8 (`:142-143`) say it is, leaves three readers on the old release.
  - The tags also stand in prose: `later-dice.mjs:6`, `test/fvtt/THIRD-PARTY.md:29` and the app's
    `e2e/laterdice-e2e.mjs:79`. Each names the release a pack file was read at, and stays.
- **158, the module's small rules kept in several copies:** "dnd5e's generation, isObject,
  isCreature, midiAverages, an error's text." At the imports head c17ddad, whose lines are the
  module head's where not said:
  - **dnd5e's generation.** `scripts/dnd5e-generation.mjs:16-18` (Ground) holds
    `dnd5eGeneration()`, which reads `game.system.version` with no `?.` (`:17`), imported by five
    scripts (`command-alone.mjs:11`, `command-plain.mjs:5`, `creature-health.mjs:1`,
    `dish-effects.mjs:3`, `wild-shape-cards.mjs:2`). Seven more parse `game.system.version` by
    hand. Four do it after an id guard: `sheet-rolls.mjs:1209`
    (`checksOffered`), `command-texts.mjs:75` (`textsOffered`) and `sheet-effect-dice.mjs:126`
    (`effectDiceSystem`), each `< 6`, and `later-dice.mjs:286` (`dnd5e5`), `=== 5`. Two do it with
    none: `chat-data.mjs:828` (`systemTyped`) and `foundry-settings.mjs:263` (the summary row),
    `Number.parseInt(game.system?.version) >= 6`. And `wild-shape.mjs:812` (`standingKeys`) asks
    `String(game.system?.version ?? "").startsWith("6")`. `bridge.mjs:114` and
    `issue-links.mjs:15` send the version and compare nothing.
  - **isObject.** `command-checks.mjs:114` (Ground) exports it. `journals.mjs:1332` (7 calls) and
    `tidy-journal.mjs:446` (6 calls) keep private copies with the same body, and command-checks'
    header names journals' copy (`:18-19`). `sheet-slim.mjs:334` has its own too, `value !== null`
    for `Boolean(value)`, and "imports nothing, so that anything can check it" (`:3`).
    `command-summon.mjs:272` spells the test out (`!flag || (typeof flag !== "object")`) where
    command-transform's `cardChoice` asks `isObject` (`:159`).
  - **isCreature.** Two copies, word for word: `command-summon.mjs:283-292` and
    `command-transform.mjs:166-175`, both in Commands. command-summon already imports
    command-transform (`:7`).
  - **midiAverages.** `later-dice.mjs:645-655` (`:647-657` at the module head), which first returns
    false where Midi-QOL isn't active, and `command-uses.mjs:1472-1482`, which doesn't ask. Its one
    caller there (`:1201`, in `midiUseNow`) is reached only for an activity of Midi-QOL's
    (`isMidiActivity`). command-uses already imports later-dice (`:14`), and later-dice doesn't
    import command-uses.
  - **An error's text,** `(err instanceof Error) ? err.message : String(err)`. Five functions named
    `messageOf(err)`: `command-effects.mjs:186`, `command-favorites.mjs:211`,
    `command-notes.mjs:660`, `command-wildshape.mjs:461`, and `command-transfers.mjs:990`, exported
    for `command-coins.mjs:8`. Inline at twelve places in Commands: `command-rolls.mjs:234`,
    `:1693` and `:1802`; `command-alone.mjs:144`, `:185` and `:448`; `command-hit-points.mjs:135`;
    `command-plain.mjs:45`; `command-prepare.mjs:60`; `command-uses.mjs:358`; `commands.mjs:968`;
    `later-dice.mjs:1700` (`:1702` at the module head). Below Commands, `dice-plan.mjs` (Ground)
    has it five times (`:1912`, `:1935`, `:1944`, `:1954`, `:1972`) and `transport.mjs:580` (The
    post) once. `command-rolls.mjs:2023` holds a `messageOf(rolls)`, another thing of that name.
- **161, module.zip ships the contributors' CLAUDE.md.** At the head,
  `.github/workflows/release.yml:40-42` zips the whole tree less `.git/*`, `.github/*`,
  `.gitignore`, `tools/*`, `module.zip`, `*.DS_Store`, `test/*`, `package.json`,
  `package-lock.json`, `.nvmrc`, `node_modules/*` and `.cache/*`. The root holds CLAUDE.md, so it
  ships beside module.json, README.md, PROTOCOL.md, icons, lang, scripts, styles and templates. The
  step's comment (`:36-39`) names the harness and its package files as development tools; CLAUDE.md,
  the rules for changing the module, is one too. Foundry reads none of it.
- **The echo listener's header.** `tools/echo-listener.mjs:3` reads "A stand-in listener for
  developing against Sending Stone before the real one exists." The app is that real one now. The
  rest of the header (`:5-8`), README.md's "Trying it without a listener" (`:1076-1084`) and
  PROTOCOL.md (`:69`) are true. The line is as 68aab83 wrote it.

## What happens now

- **155.** Each row passes on an idle machine and can fail under load: the later-dice rows by an
  ask's minute running out in real milliseconds, the wildshape rows by a sweep later than 160 ms,
  the polls by too few fetches in 150 ms. None has failed in a logged `npm test` since batch 15, but
  the verifier's late answers show the first two races are real. A failed run is run again by hand,
  and a lane's run-for-run comparison of `npm test` can show a difference that isn't one.
- **157.** Nothing differs today: the three readers agree with `pins.env`. The day a pin moves
  there alone, `test:setup` fetches the new release while harness-all.sh's check passes on the old
  checkout and every harness and suite loads the old dnd5e, with nothing to say so.
- **158.** Every copy answers alike today, `midiAverages`' two included (Risks). A rule changed in
  one copy stays as it was in the rest: the hand parses already spell it three ways, and the two
  `midiAverages` already differ in their check of Midi-QOL.
- **161.** Every install has CLAUDE.md in its module folder. Foundry ignores it, a Gamemaster has no
  use for it, and it goes stale as a release ages.
- **The echo listener.** Its header speaks of the app as a thing to come.

## The plan

Four module commits, then one app commit:

- item 155, the harness alone;
- item 157's module part: harness-all.sh, paths.mjs and pins.env's comment;
- item 161 with the echo listener's header;
- item 158, the scripts, built on the imports head;
- the app: `e2e/env.sh`, item 157's last reader.

Item 158 waits for imports to land. The others touch no file imports changes, but land after it all
the same (Overlaps).

### Item 155, later-dice.mjs

Every wait here keys on the module's own close of an ask (`closeOf`, the `roll.dice.closed` that
`closeAsk` posts, `scripts/later-dice.mjs:1245`) or on its clock reaching a time, never on a fixed
real time. The clock is never stopped while a row awaits anything that needs a timer of the
module's: what might is awaited only under `until` or `make`, which count real time (6 s and 12 s,
`:405-421`), or once the clock goes on.

What runs with the clock stopped, read at the head:

- An answer's checks are synchronous up to its result, and an answer closes its ask
  (`scripts/later-dice.mjs:1519-1531`) before it awaits `thrownOrLater`, whose 50 ms polls are
  timers (`:1594-1598`).
- `rollNow`, the Gamemaster's Roll it now, closes its ask at once (`:1458-1460`).
- The fetch loop takes a fetch's commands, then pauses only on the app's `wait` or a quiet campaign
  (`scripts/commands.mjs:701-707`, `:659-662`). This stand-in asks no wait and reads no quiet. The
  fetch's `FETCH_TIMEOUT` (`:737`) and a command's watchdog (`:963`) are set, never awaited, and
  the transport waits (`scripts/transport.mjs:521`) only after a failed post.
- The stand-in's long poll is real time, 20 ms (`later-dice.mjs:385-389`).

So a fence holds an ask open through any number of refusals and closes, and a result that waits on
`thrownOrLater` is awaited only after `goOn`.

**"Answers refused" (`:1295-1331`).** A fence 30 s on before the use, as "What waits" has
(`:961`); the twenty refusals, "elsewhere" and "still waiting" as they are; and the clock let go
once the first of the two answers has closed the ask:

```js
count = asked().length
stopAt(Date.now() + 30_000)
using = make(typed({ id: `use-${++ids}`, kind: 'use', item: 'charm', … }))
ask = await nextAsk(count)
// … the refusals (:1298-1326), unchanged
const twoAnswers = Promise.all([make(answerOf(ask, one, { label: 'Charm, its zap' })),
  make(answerOf(ask, [{ roll: 0, term: 0, results: [4] }]))])
await until(() => closeOf(ask.id), `the first answer closing ${ask.id}`)
goOn()
const [first, again] = await twoAnswers
```

- The use's ask opens inside the 30 s, as "What waits" relies on, and its minute ends past them, so
  the ask is still waiting however slow the refusals: the clock stops at 30 s, and none of them
  needs a timer.
- `twoAnswers`, because `answering` is a top-level name at `:1265`.
- The Expired part (`:1333-1339`) stays: its ask is meant to run out.
- A comment above the use: "Since module 0.60.0 (item 155) the clock stops 30 seconds on while the
  answers are refused, so that the ask waits however slow the machine, and goes on once the first
  answer has closed it."

**The "computer threw" loop (`:1242-1258`).** All three cases race, as said above: each must see
its ask and set Foundry's computer dice before the ask runs out, and 'rolled' and 'skipped' must
close it too. Each now waits a minute, the clock stopped 30 s on before the use, as "What waits"
has it (`:961`), and is closed with the dice set. 'expired' is closed by setting the clock going,
so that it runs out by its own timer at full speed, with nothing left to race:

```js
for (const [how, close] of [
  ['rolled', () => void dialogs.at(-1).options.buttons[0].callback()],
  ['skipped', ask => make(answerOf(ask, []))],
  ['expired', () => goOn()],
]) {
  count = asked().length
  before = usesOf('wild-charm')
  stopAt(Date.now() + 30_000)
  using = wildUse()
  ask = await nextAsk(count)
  const restore = computerGives([4, 1])
  const closing = close(ask)
  await until(() => closeOf(ask.id), `${how} closing ${ask.id}`)
  goOn()
  await closing
  used = await using
  // the assertion (:1255-1256), unchanged
}
```

- `:1242`'s `settings.set('diceAskWait', 5000)` and `:1258`'s back to 60 000 both go: the loop
  takes the minute every row around it has, set at `:916` and changed nowhere before `:1242`.
- The ask opens no earlier than 30 s short of the fence, so its minute (`askWait`,
  `scripts/later-dice.mjs:1168`) ends 30 s past the fence at least, and its timer (`:1185`) is not
  armed until `goOn`.
- 'rolled' raced as 'skipped' did. `rollNow` closes the ask at once (`:1458-1460`), but the click
  came only after the post and `nextAsk`, inside the same 50 ms.
- 'expired' runs out once its close sets the clock going, within 600 ms of real time from the fence,
  inside `until`'s 6 s. Its reason is still `expired`, by its own timer or by `checkAsk` (`:1348`).
- The loop's comment gains "since module 0.60.0 (item 155) a minute for each case, the clock stopped
  short of it until Foundry's computer dice are set, and an ask left to run out let go only then".

**"Never asked while a typed use waits" (`:1104-1149`).** The clock stops 30 s on while the row
looks for the use's ask, runs at real time while the rolls are made, then runs at full speed to 20 s
after the second ask and stops there while it is answered, as the die thrown again does
(`:1159-1167`):

```js
count = asked().length
stopAt(Date.now() + 30_000)
using = make(typed({ id: `use-${++ids}`, kind: 'use', item: 'charm', … }))
ask = await nextAsk(count)
goOn(1)
// … the rolls, the Gamemaster's use and their checks (:1108-1133), unchanged
const residual = charmZap.rollDamage({}, quiet, unposted)
const wrongly = await nextAsk(count + 1)
// … its check (:1136), unchanged
const atTwenty = Date.parse(wrongly.askedAt) + 20_000
await (await answerAt(wrongly, atTwenty, [{ roll: 0, term: 0, results: [4] }], 1)).result
assert.deepEqual(faces((await residual)[0]), [[4]])
await (await answerAt(ask, Date.now() + 1000, [{ roll: 0, term: 0, results: [1] }])).result
used = await using
```

- `pass(20_000)` (`:1137`) goes. `answerAt`'s `reach` runs the 20 s instead, bounded by `until`'s
  6 s.
- At real time the rolls take their real length on the module's clock, under a second of the
  ask's minute, where at full speed they could take the whole minute in 600 ms. No timer is held
  back while they run, so nothing awaited directly can hang.
- After the first answer the clock goes at real time while the residual roll is thrown
  (`thrownOrLater`'s polls, 50 ms each). The second `answerAt` runs it a second on at full speed,
  stops it while the use's answer closes its ask, and lets it go at full speed for the use's end.
- The held check (`:1144-1145`) holds: the use's ask waited from its own `askedAt` to past
  `wrongly.askedAt + 20_000`, so at least 20 s, and no longer than the clock has run. The comment
  "Its two asks waited together for 20 seconds" (`:1143`) stays true.
- A comment above the use: "Since module 0.60.0 (item 155) the clock stops 30 seconds on while the
  row looks for the ask, runs at real time while the rolls are made, and stops 20 seconds after the
  second ask while each answer lands."

### Item 155, wildshape.mjs

Each of the three waits for the ending the sweep notes, `byHand`'s last write
(`scripts/wild-shape.mjs:1741-1743`, `ended: { form, why: "foundry", at, formId: form.id }`), made
after `carryBack`, `correctHp` and `correctSlots` (`:1737-1740`), as item 94's own row does
(`wildshape.mjs:2443`):

```js
await until(
  () => endedOf()?.formId === wolf.id,
  'the deletion by hand noted as it settled',
)
```

- Row 1, `:1009`: `await settle(160)` becomes that call.
- `everyEnding`'s "deleted by hand" (`:1352`) becomes
  `async wolf => { await wolf.delete(); await until(…) }`, as `time` (`:1327-1330`) and "her
  player's own return" (`:1338-1351`) wait for their own endings. The loops' `settle(160)` after
  `end(wolf)` (`:1365`, `:2116`) stays, for the other endings, which item 155 doesn't name.
- 11f's row 3, `:1534`: as row 1.
- No hold is needed. Order isn't at stake here, as it was for item 94's copy made late: the
  stand-in's deletion awaits the effects' cascade before the `deleteActor` hooks
  (`transform5e.mjs:1136-1153`), so `formDeleted` (`scripts/wild-shape.mjs:1695-1708`) takes its
  snapshot after it, and `byHand` reads only that snapshot and her actor.
- `formId` is the deleted form's own id, so an ending noted for an earlier shape can't answer for
  it. `endedOf()` reads Elowen's Wild Shape item (`wildshape.mjs:240`), whose forms all three are.
- `until` is real time here, 4 s (`:191-197`); the sweep's timer is 20 ms. A sweep that never runs
  fails the row in 4 s, by name.
- The header's item 94 sentence (`:25-27`) gains: "and since module 0.60.0 (item 155) a deletion
  by hand waits for the ending the sweep notes".

### Item 155, the seven polling checks

Beside each `polling`, a helper that waits for that harness's own count of polls, bounded by its
`until` (4 s of real time in all seven: `coins.mjs:397`, `effects.mjs:155`, `favoriting.mjs:328`,
`hitpoints.mjs:172`, `removals.mjs:401`, `transfers.mjs:379`, `wildshape.mjs:191`), as in
`coins.mjs`:

```js
// Since module 0.60.0 (item 155): fetched for as soon as the polls come, up to four seconds; not
// fetched for, as no poll comes in 150 ms.
const pollsCome = () => {
  const before = app.polls.length
  return until(() => app.polls.length > before + 1, 'fetches of commands').then(
    () => true,
    () => false,
  )
}
```

- `pollsOf()` in place of `app.polls.length` where the harness counts so (`effects.mjs:291`,
  `hitpoints.mjs:286`, `wildshape.mjs:3001`), and `> before` where its `polling` has it
  (`favoriting`, `removals`, `transfers`).
- `pollsCome`, because `fetched` is each harness's own (`coins.mjs:412` and the like).
- The nineteen checks that want `true` call it in place of `polling()`, their messages unchanged:
  `coins.mjs:781`, `:793`, `:804`; `effects.mjs:295`, `:308`, `:315`; `favoriting.mjs:449`,
  `:475`; `hitpoints.mjs:288`, `:301`, `:308`; `removals.mjs:532`, `:559`; `transfers.mjs:487`,
  `:500`, `:1262`; `wildshape.mjs:3005`, `:3026`, `:3032`.
- The nineteen that want `false` keep `polling()`. No poll can be waited for to show that none
  comes, and a loaded machine makes fewer polls, not more.

### Item 157

- **`test/harness-all.sh`:** `. "$T/pins.env"` after `R=…` (`:8`), and `:10` reads
  `"${DND5E5_DIR:-$R/.cache/dnd5e/$DND5E5_TAG}" "${DND5E6_DIR:-$R/.cache/dnd5e/$DND5E6_TAG}"`.
  `test/run.sh` takes the line with the rest of the set-up. The six names pins.env sets clash with
  nothing in either file, and `run()`'s `env "$@"` (`:20`) passes none of them on. The header
  (`:3-4`) says "the pinned copies (their tags in pins.env)".
- **`test/fvtt/paths.mjs`:** reads `../pins.env`, beside it, as the shell scripts source it:

  ```
  import { readFileSync } from 'node:fs'
  import { fileURLToPath } from 'node:url'

  const cache = name => fileURLToPath(new URL(`../../.cache/${name}`, import.meta.url))
  // pins.env's KEY=value lines, as dnd5e.sh sources them: the tags the cache is named by.
  const pins = Object.fromEntries(
    readFileSync(new URL('../pins.env', import.meta.url), 'utf8')
      .split('\n')
      .map(line => /^(\w+)=(.*)$/.exec(line)?.slice(1))
      .filter(Boolean),
  )
  if (!pins.DND5E5_TAG || !pins.DND5E6_TAG) throw new Error('test/pins.env names no dnd5e tag')

  /** dnd5e's 5.x root, at DND5E5_TAG: `${DND5E5}/module/dice`, `${DND5E5}/lang/en.json`. */
  export const DND5E5 = process.env.DND5E5_DIR || cache(`dnd5e/${pins.DND5E5_TAG}`)
  /** dnd5e's 6.x root, at DND5E6_TAG. */
  export const DND5E6 = process.env.DND5E6_DIR || cache(`dnd5e/${pins.DND5E6_TAG}`)
  ```

  `cache` (`:8`) stays one line, as it stands, and `oldModule` with its doc (`:14-15`) is
  unchanged. The two docs (`:10`, `:12`) name pins.env's `DND5E5_TAG` and `DND5E6_TAG` where they
  named the release, which a pin moved would leave untrue; each declaration keeps its `/** … */`
  block. The one-line `if` and exports keep the file's own width, as `:14` already passes 100
  columns.

  Its exports, `DND5E5`, `DND5E6` and `oldModule`, and their values at the head are as before.
  Node resolves the app's `e2e/fvtt` link to this folder, so `import.meta.url` is the module
  checkout's and `../pins.env` its pins, as `cache` already relies on (`:4-5`). The header (`:1-5`)
  gains "their tags read from test/pins.env".

- **`test/pins.env:1`:** "(sourced by dnd5e.sh and old-module.sh)" becomes "(sourced by dnd5e.sh,
  old-module.sh and harness-all.sh, and read by fvtt/paths.mjs and the app's e2e/env.sh: a pin
  moves here alone)", over two comment lines.
- **The app's `e2e/env.sh`, `module_ready` (`:23-25`):** a subshell that sources the module's pins,
  so that their names don't join the environment of the scripts that source env.sh:

  ```sh
  ( . "$M/test/pins.env"
    for dir in "${DND5E5_DIR:-$M/.cache/dnd5e/$DND5E5_TAG}" \
               "${DND5E6_DIR:-$M/.cache/dnd5e/$DND5E6_TAG}"; do
      [ -f "$dir/module/dice/d20-roll.mjs" ] || { echo "no dnd5e at $dir: …" >&2; exit 1; }
    done ) || return 1
  ```

  The message stays word for word. `test/pins.env` came with `test/fvtt/stub.mjs` (4c5d356,
  2026-10-21), and no commit has one without the other, so a checkout without pins.env is already
  stopped at `:21`.

- **Not taken:** one derivation, such as the shell asking `node -p` of paths.mjs. It puts Node in
  the way of a shell check for nothing; sourcing is what dnd5e.sh and old-module.sh already do.

### Item 158

Every change only moves code. No assertion changes, `LAYERS` (`test/import-layers.mjs`) stays as
it is, no script moves, and every new import points at its own layer or a lower one, along an edge
that exists or one that makes no loop.

**dnd5e's generation.** `dnd5e-generation.mjs:17` changes by one character, to read
`game.system?.version`, as the three unguarded sites do:
`Number.parseInt(String(game.system?.version ?? ""))`. That changes nothing for the five importers
already there: each runs only where `game.system` is set, as `dish-effects.mjs:92` reads its `id`
bare first, and every harness that reaches them passes on the bare read today. Each site keeps its
guard and its comparison:

- `sheet-rolls.mjs:1209`, `command-texts.mjs:75` and `sheet-effect-dice.mjs:126`:
  `Number.parseInt(String(game.system.version ?? "")) < 6` becomes `dnd5eGeneration() < 6`.
- `later-dice.mjs:286`: the same parse `=== 5` becomes `dnd5eGeneration() === 5`.
- `chat-data.mjs:828` and `foundry-settings.mjs:263`: `Number.parseInt(game.system?.version) >= 6`
  becomes `dnd5eGeneration() >= 6`.
- `wild-shape.mjs:812`: `String(game.system?.version ?? "").startsWith("6")` becomes
  `dnd5eGeneration() === 6`.

Then:

- Each of the seven answers as it does today for every version dnd5e has had, and with no
  `game.system` too: a missing system or version parses to NaN either way, and NaN compares false.
  Without `?.` at `:17`, the three unguarded sites would throw there instead. The four guarded ones
  keep their guards as they are, `command-texts.mjs:74`'s bare `game.system.id` among them.
- `=== 6` keeps `standingKeys` as it is for every release dnd5e has made. `>= 6` would add `level`
  under a 7, as `startsWith("6")` would under a 60.
- Seven new imports, from Sheets (`sheet-rolls`, `sheet-effect-dice`, `wild-shape`), What each app
  was told (`chat-data`) and Commands (`command-texts`, `later-dice`, `foundry-settings`) down to
  Ground's `dnd5e-generation.mjs`, which imports nothing.
- The header (`:4-9`), "Five things ask it…", becomes: "Every script that asks it does so here:
  since module 0.60.0 (item 158) twelve, from the game's layer up, among them damage on its own, a
  plain roll, the dishes, how hurt a creature is and a form's chat cards, where seven read the
  version by hand. So it's a file of its own, a leaf importing nothing, as check-abilities.mjs is."
- The 158 commit holds `:17` and the header with the seven sites.

**isObject.**

- `journals.mjs`: its copy (`:1327-1334`) goes, and `:8` imports
  `{ isId, isObject, namesOtherKinds, throwsNoDice }`.
- `tidy-journal.mjs`: its copy (`:441-448`) goes, and
  `import { isObject } from "./command-checks.mjs";` follows `characters.mjs` (`:6`), in the path
  order its imports keep. Both point from What each app was told down to Ground, as journals' import
  already does.
- `command-checks.mjs`' header loses its parenthesis (`:18-19`).
- `command-summon.mjs:272`, `!flag || (typeof flag !== "object")`, becomes `!isObject(flag)`, as
  command-transform's `cardChoice` (`:159`) has it. An array, which isObject refuses and that test
  lets by, has no `item` and so comes to null at `:274` either way.
- `sheet-slim.mjs:334` keeps its own: it imports nothing so that anything can check a sheet (`:3`),
  `test/fvtt/slim-check.mjs` among them.

**isCreature.** Exported from `command-transform.mjs:172`, its doc naming both cards ("a
summoning's card's, as `chosenCreature` noted it since 0.58.0, or a transformation's, as
`chosenTransform` did"). `command-summon.mjs:283-292`, its copy and doc, goes, and `:7` imports
`{ isCreature, listTransformCreatures }`. Same layer, along the edge `:7` already is. `:1`
imports `{ MODULE_ID }` alone: the copy's `FORM_UUID.test` (`:290`) was its one read of
`FORM_UUID` (`:1` and `:290` alone), which command-transform's `isCreature` (`:173`) reads now.
command-transform's header (`:8-19`) gains "and whether a card names a creature, which a
summoning's card asks too".

**midiAverages.** Exported from `later-dice.mjs:651` (`:653` at the module head), its doc gaining
command-uses' words: "…for actors of its type, such as NPCs, every companion among them? Never
where Midi-QOL isn't active. A use asks it before what it asks of its workflow
(command-uses.mjs)." `command-uses.mjs:1472-1482` goes, and `:14` imports
`{ bindWorkflow, midiAverages }`. command-uses' path now asks whether Midi-QOL is active first.
Its one caller is reached only for one of Midi-QOL's activities, which exist only where Midi-QOL is
active, so its answer is the same.

**An error's text.** In `command-rolls.mjs`, beside `failedResult` (`:128`), whose `error` it
fills:

```
/**
 * An error's text, as a result's `error` carries it: its message, or what was thrown, as a string.
 * @param {unknown} err
 * @returns {string}
 */
export function errorText(err) {
  return (err instanceof Error) ? err.message : String(err);
}
```

- Not `messageOf`: `command-rolls.mjs:2023` holds one, of rolls. `errorText` is used nowhere in
  `scripts/`, `test/` or the app's `e2e/`.
- The five `messageOf(err)` go, and their calls read `errorText` of the same name: command-effects
  (1), command-favorites (2), command-notes (3), command-wildshape (3), command-transfers (8, two of
  them at `:980`) and command-coins (1). command-coins' import (`:8`) drops `messageOf`;
  command-transfers' export goes with its copy.
- The twelve inline sites call it too, each `errorText(<the same name>)`.
- All thirteen scripts already import command-rolls (`command-effects.mjs:6`,
  `command-favorites.mjs:5`, `command-notes.mjs:4`, `command-wildshape.mjs:5`,
  `command-transfers.mjs:7`, `command-coins.mjs:7`, `command-alone.mjs:2-4`,
  `command-hit-points.mjs:6`, `command-plain.mjs:2`, `command-prepare.mjs:4`,
  `command-uses.mjs:3-5`, `commands.mjs:30`, `later-dice.mjs:6`): each adds `errorText` to that
  line.
- dice-plan's five and transport's one stay. They're below Commands, and the rule could go lower
  only into a script of its own in Ground, which would change `LAYERS`.
- After: `rg -n "instanceof Error\)? \?" scripts` lists `dice-plan.mjs`, `transport.mjs` and
  `errorText` alone.

**Exports.** `isCreature`, `midiAverages` and `errorText` are new, each imported by another
script, as imports-Q1's rule ("A name is exported only once another script, the harness or the
app's e2e imports it") allows. `messageOf` leaves command-transfers' exports, with nothing left to
import it. No harness or e2e suite imports any of these names (`rg` of `test/` and `e2e/`).

### Item 161

`.github/workflows/release.yml`:

- `:42`: `'CLAUDE.md'` joins the `-x` list, after `'.nvmrc'`.
- `:39`: the comment ends "The harness (test/), its package files and CLAUDE.md, the rules for
  changing the module, are development tools too."
- What still ships: module.json at the archive's root, scripts, styles, templates, lang, icons,
  README.md and PROTOCOL.md, the listener's contract.

### The echo listener's header

`tools/echo-listener.mjs:3`: "A stand-in listener, for trying the module without the Sending Stone
app." Nothing else changes; README.md's Layout row for it (`:1539`), "Stand-in listener for
development", stays true.

## Protocol and older versions

Nothing sent or taken changes: no event, command, field or feature. PROTOCOL.md and
`PROTOCOL_VERSION` (2) stay. Item 158 moves code, and adds one check of whether Midi-QOL is active
where it can't change an answer. Every other change is the harness, the release archive or a
comment. An older app and an older module meet this module as they did. The archive loses one
Markdown file nothing reads. The app's one change is the e2e's own.

## Calls made in planning

- **"Never asked": real time between the asks, not a fence over the row.** The sweep proposed a
  35 s fence at full speed. Not taken: with the clock stopped while seven rolls and a use are
  awaited directly, a timer any of them set past the fence would hang the run to harness-all.sh's
  300 s; and `pass` moves the clock only short of a fence, so the 20 s could shrink to what is left
  of it and fail the held check. Real time between two asks is `answerAt`'s own pace for that
  (`:448`, `:1164`).
- **"Answers refused": one fence before the use,** lifted once the first answer has closed the
  ask, not a second fence after the ask. Stopping at 30 s costs the refusals nothing.
- **"Computer threw": a minute and a fence for all three cases,** 'expired' let go at full speed
  once its dice are set. The 5 s wait raced in every case, not in 'skipped' alone.
- **wildshape: wait for `ended.formId`, no hold.** Nothing here can come in the wrong order.
- **Polls: wait for the positives, keep 150 ms for the negatives.**
- **Pins: each reader reads pins.env,** sourced in the shell and parsed in paths.mjs.
- **dnd5e's generation: `=== 6` for `standingKeys`.**
- **errorText beside failedResult;** dice-plan's and transport's stay inline.
- **isCreature in command-transform,** which command-summon already imports; **midiAverages in
  later-dice,** which command-uses already imports.
- **isObject: sheet-slim's copy stays;** command-summon's spelt-out test joins the rest.
- **The echo listener's header in this lane's commit,** as the task gives it, where the sweep put
  it in the documents pass.
- **The archive leaves out CLAUDE.md alone;** README.md and PROTOCOL.md still ship.

## Questions for the owner

None. No candidate is wrong or harmful as the code stands. Two copies are left on purpose, said
here and in Risks: sheet-slim's `isObject`, and the six error texts below Commands.

## Tests

### Jest

None. No `src/` file changes, and ESLint ignores `e2e/**` (`eslint.config.mjs:478`). Jest, tsc and
ESLint run once at the app commit's head all the same.

### Proofs

Each in a scratch copy of the lane's module tree, `node_modules` and `.cache` linked read-only, each
fault behind a flag the row under proof sets and clears, in a run of its own. Old row against new.
Every run here but the loaded ones holds the batch's machine-wide lock for heavy checks
(`flock -o "$HEAVY_LOCK"`, as `/home/user/wt/b16/env.sh` gives it), which every e2e pass takes, so
that no suite of `app-tidy`'s runs beside it. A run whose ok count differs from the one it is
compared with is run again alone before the difference counts.

- **155, "Answers refused".** `app.lateBy` 40: the stand-in's fetch of commands awaits 40 ms of real
  time before it answers, while set (`:376-394`). The row sets it after `nextAsk` and clears it
  before its Expired part. Twenty-two fetches take about 900 ms, 90 s on the clock. Old: fails
  "still waiting", the ask closed `expired`. New: passes.
- **155, "computer threw".** Three runs, one fault each:
  - `app.lateBy` 120 around the 'skipped' case alone. Old: "+ reason: expired - reason: skipped",
    as the verifier saw. New: passes.
  - `app.lateAsk` 60: while set, the stand-in's `/api/events` (`:367-375`) holds a
    `roll.dice.asked` post 60 ms of real time before it counts it. Set around the 'expired' case
    alone. Old: the ask runs out before `nextAsk` sees it, so `computerGives` comes after its die
    was thrown, and the case fails, `restore()` 2 or a spend other than 5. New: passes, the clock
    stopped until the dice are set.
  - `app.lateAsk` 60 around the 'rolled' case alone. Old: the ask runs out before the click, and
    the case fails, its ask closed `expired`. New: passes.
- **155, "never asked".** The rolls slowed: `DamageRoll.prototype.evaluate` awaits 100 ms of real
  time first, while set, around `:1108-1131`, about 800 ms in all. Old: its ask runs out during the
  rolls, the use ends, and the residual roll is never asked (`nextAsk` times out) or its answer is
  refused `expired`. New: passes, the rolls taking under a second of its minute.
- **155, wildshape.** `port.slowSweep`: while set, the wrapper (`:61-68`) sets the settle's two
  lengths, `FORM_GONE_SETTLE` and twice it, as `holdSettle` matches both (`:62`), for a tenth of
  each, 200 ms and 400 ms of real time, so that the sweep's timers keep the module's order
  (`scripts/wild-shape.mjs:1700`, `:1702`, `:1707`). Each of row 1, 11f's row 1 and 11f's row 3
  sets it before its `wolf.delete()` and clears it after its check, one row a run. Old: the 160 ms
  ends first, and row 1 finds `luckySpent` 0 and no ending, 11f's row 1 fails `movedToHer`, row 3
  finds her concentration not back. New: passes. With the sweep's timer dropped instead, the new
  rows fail in 4 s, "Timed out waiting for the deletion by hand noted as it settled".
- **155, polls.** `app.unseen`: while set, the stand-in answers a fetch of commands as before but
  doesn't count it, at its one `app.polls.push` (`coins.mjs:382` and the like). The positive under
  proof sets it just before its check, and a timer of real time clears it 300 ms later. Old: no
  poll counted in 150 ms, `false`. New: passes within a second, on the polls counted once it
  clears. Left set, the control: no poll is counted at all, and the old check fails at 150 ms and
  the new one after 4 s, each with the check's own message. One positive a harness, in a run that
  reaches it: `coins.mjs:781`, `effects.mjs:295`, `favoriting.mjs:449`, `hitpoints.mjs:288`,
  `removals.mjs:532` and `transfers.mjs:487` under `X=1 SLIM_CHECK=1`, and `wildshape.mjs:3005`
  under `X=1 SLIM_CHECK=1` (`MIDI=1` reaches it too; `DND5E6` stops at `:2992`).
- **155, under load.** Three times each, while the machine is loaded by app-tidy's e2e or by
  `nproc` busy loops, each line logged with the load average, as the harness lane's
  `/home/user/wt/b16/harness/logs/land-loaded-runs.log` did: `later-dice` `X=1` (27 oks),
  `MIDI=1` (60), `MIDI=1 LIBWRAPPER=1` (61); `wildshape` `X=1 SLIM_CHECK=1` (52), `MIDI=1` (59),
  `X=1 DND5E6=1` (26); and `coins` (28), `effects` (12), `favoriting` (17), `hitpoints` (13),
  `removals` (16), `transfers` (36), each `X=1 SLIM_CHECK=1`.
  Every ok count unchanged.
- **157.** In the scratch copy, `DND5E5_TAG=release-5.3.9` in `pins.env` alone, then the same with
  `DND5E6_TAG`, each step with `DND5E5_DIR` and `DND5E6_DIR` unset
  (`env -u DND5E5_DIR -u DND5E6_DIR`). The batch's `/home/user/wt/b16/env.sh` sets both, to the
  cache's 5.3.3 and 6.0.5, and every reader takes them before any tag, old or new:
  - `sh test/run.sh links X=1` stops "no dnd5e at …/.cache/dnd5e/release-5.3.9", exit 2. At the
    head with the same pin moved, it runs links on 5.3.3: the old reader misses it.
  - `node -e "import('<copy>/test/fvtt/paths.mjs').then(p => console.log(p.DND5E5, p.DND5E6))"`
    prints `…/release-5.3.9`; the head's prints 5.3.3.
  - `module_ready` alone, taken out of the new `e2e/env.sh` as run.sh takes `run()`
    (`sed -n '/^module_ready()/,/^}/p'`), with `SENDING_STONE_MODULE` at the copy and `E` at a
    scratch folder, since it links `$E/fvtt`: returns 1 naming release-5.3.9; the old one passes.
    Never source env.sh whole for this: it reaches the database's and the pass's settings.
  - With the pins put back, all three pass and name 5.3.3 and 6.0.5.
  - `rg -n 'release-[0-9]' test e2e/*.sh e2e/*.mjs` lists `pins.env` and the three prose lines
    alone.
- **158.** A move, so its proof is that nothing moved: the guard silent, and `npm test`'s 144 runs
  compared run for run against the imports head's log
  (`/home/user/wt/b16/imports/logs/module-npm-test-head-c17ddad.log`, or the landing's of the
  same tree at f26c506, `land-module-npm-test.log` beside it, once whole), every ok count the
  same. That `npm test` runs under the lock above, while no e2e of `app-tidy`'s runs and none of
  this lane's loaded runs either; a run that differs is run again alone, and only a difference that
  stays is a change. Then mutations in the scratch copy, to show the shared copy is the one read:
  - `dnd5eGeneration` answering the other generation (11 less its own: 6 under 5.3.3 and 5 under
    dnd5e 6.0.5) to one caller alone, the script on the third line of `new Error().stack`, matched
    as `/<script>:` so that `wild-shape.mjs` isn't `wild-shape-cards.mjs`, and as before to every
    other, the five importers already there among them. One run for each of the seven sites. At the
    lane's head each fails at the row named below, or at an earlier row of the same script's answer,
    which the builder names. Mutated the same way in a scratch copy of the imports head, where each
    site parses the version by hand and so never calls `dnd5eGeneration`, the same run passes whole.
    - `command-texts.mjs`: `texts X=1`, the hello's text kinds (`texts.mjs:725`, its ok `:726`).
    - `later-dice.mjs`: `later-dice X=1`, the hello's dice asks (`later-dice.mjs:761`, `:764`).
    - `sheet-rolls.mjs`: `activities X=1 SLIM_CHECK=1`, the hello's `activityChecks`
      (`activities.mjs:488`, `:491`).
    - `sheet-effect-dice.mjs`: `typed X=1 SLIM_CHECK=1`, Bless's `effectDice` on the sheet
      (`typed.mjs:745`, `:768`).
    - `chat-data.mjs`: `chat6 X=1 DND5E6=1`, a dnd5e 6 attack told from `system` (`chat6.mjs:42`,
      `:51`).
    - `foundry-settings.mjs`: `foundry-settings X=1`, the summary cards' row with the version set
      to 6.0.5 (`foundry-settings.mjs:92`, `:97`, `:100`).
    - `wild-shape.mjs`: `wildshape X=1 DND5E6=1`, each token's level kept in the switch
      (`wildshape.mjs:2961`, `:2983`), which reads `standingKeys` through `switchTokens`
      (`scripts/wild-shape.mjs:837`, `:846`).
  - `isCreature`'s name limit 200 made 2: `summons X=1 SLIM_CHECK=1` (27) and
    `transforms X=1 SLIM_CHECK=1` (8) fail, both cards' creatures refused.
  - `midiAverages` always false: `later-dice MIDI=1` (60, `:1587-1592`) fails. `companions MIDI=1`
    (110, `:1093-1104`) passes, as built: its attack's workflow has ended, Midi's stand-in averaging
    its damage by its own setting, before the module first looks, whichever way it answers (ROADMAP
    item 163). Since the lane's minor fixes `uses MIDI=1 SLIM_CHECK=1` (50) fails too, at its row of
    Magic Missile used through Midi with its damage averaged, with `midiAverages` false for
    `command-uses.mjs` alone.
  - `isObject` answering false to one caller alone, read from `new Error().stack` as the
    generation's is, and as before to every other. One run for each script whose copy goes. At the
    lane's head each fails at the row named below, or at an earlier row of the same script's
    answer, which the builder names. Mutated the same way in a scratch copy of the imports head,
    where each keeps its own copy and so never calls command-checks' `isObject`, the same run passes
    whole (56 and 24, as the imports head's log has them).
    - `journals.mjs`: `notes X=1`, the note check, every note refused `note` by `checkNoteCommand`
      (`scripts/journals.mjs:220`) where the table wants `title` and the rest (`notes.mjs:345`,
      its ok `:357`).
    - `tidy-journal.mjs`: `tidy-journal X=1`, the hello's `features.notes.tidy`, no character found
      holding entries (`tidyFlags`, `scripts/tidy-journal.mjs:128`) where Erebor's three are wanted
      (`tidy-journal.mjs:224`, its ok `:227`).
  - `errorText` always `''`: the runs whose rows read a refusal's error text fail: `transfers`
    (36), `coins` (28), `notes` (56), `favoriting` (17), `effects` (12), `wildshape` (52), `rolls`
    (60), `preparing` (14), `hitpoints` (13). The sites no harness reaches are read line for line
    in the diff: each replaces the expression with `errorText` of the same name.
- **161.** On `git archive HEAD | tar -x` of the lane's tree in a scratch folder, the old and new
  `zip` lines (`/usr/bin/zip`), then `unzip -Z1` of each: the two lists differ by `CLAUDE.md`
  alone, and `module.json` is at the root of both.
- **The echo listener.** `node --check tools/echo-listener.mjs`.

### Runs that prove nothing moved

- **Module:** `npm test` whole after the last module commit, the guard and 144 runs, compared run
  for run against the imports head's log: every ok count the same. It runs under the heavy lock, as
  158's does, with no e2e and no loaded run beside it, and a run that differs is run again alone
  before it counts. Those this lane touches, as that log has them: `later-dice` 27, 4, 60, 14, 61,
  5, 4 and 14; `wildshape` 52, 59 and 26; `coins` 28 and 28; `effects` 12 and 3; `favoriting` 17
  and 17; `hitpoints` 13, 12 and 13; `removals` 16 and 16; `transfers` 36 and 36; `notes` 56 and
  56; `tidy-journal` 24 and 24; `summons` 27, 28, 28 and 28; `transforms` 8, 8, 8 and 7;
  `companions` 107, 110 and 106; `texts` 43 and 45; `chat6` 8; `foundry-settings` 11 and 12;
  `activities` 30, 30, 29 and 29; `typed` 31, 19 and 31; `rolls` 60, 61, 60 and 61, and 1 in each
  of its three `BREAK_` runs; `preparing` 14 and 14; `plain` 9 in all four; `alone` 30, 32 and 30.
- **e2e, at the app commit:** `module_ready` runs before every suite, and every suite reads
  paths.mjs through `e2e/fvtt`. `rolling` (45, and 47 under `MIDI=1`, `e2e/regress.sh:90-91`) and
  `step2` (69, `:26`), which import `DND5E5` themselves (`e2e/rolling-e2e.mjs:20`,
  `e2e/step2-e2e.mjs:8`), and `links` (126, `:84`), through the stand-ins, each at its want. The
  whole regress, 63 suites and 150 runs, is the batch's final one.

### Counts

None change: 58 harnesses and 144 runs (test/README.md `:4`, the module's CLAUDE.md §8 `:140`);
63 suites and 150 runs (e2e/README.md `:5`). No want in `e2e/regress.sh` moves.

## Documents

The comments the code carries go in each commit, as the plan gives them. Everything else is written
in the batch's one documents pass:

- **CHANGELOG.md, `## v0.60.0-rc`, Maintenance.** None under Fixes: nothing changes at the table.
  - Into the batch's "**The module harness.**" entry: "`later-dice.mjs`'s refused answers, and the
    computer's dice of an ask rolled, skipped or left to run out, are set with its clock stopped
    short of the ask's minute, and the rolls never asked while a typed use waits are made at real
    time, its two answers landing with the clock stopped 20 seconds after the second ask;
    `wildshape.mjs`'s three deletions by hand wait for the ending the bridge's sweep notes, where
    they waited 160 ms; and the seven harnesses that ask whether the module fetches commands wait
    up to four seconds for its polls, where they counted 150 ms (item 155). `harness-all.sh`,
    `fvtt/paths.mjs` and the app's `e2e/env.sh` read dnd5e's release tags from `test/pins.env`, so
    a pin moves there alone (item 157)." The entry ends with a parenthesis naming its items, as
    v0.59.0's does (`CHANGELOG.md:314`), though `harness.md`'s draft (`:423-432`) names each item
    only in its text. That parenthesis gains items 155 and 157 and says "app and module", for
    `e2e/env.sh`.
  - Into "**Refactors.**": "The module keeps five small rules once each: dnd5e's generation in
    `dnd5e-generation.mjs`, which seven more scripts read where they parsed the system's version
    by hand; whether a value is a plain object in `command-checks.mjs`, for `journals.mjs` and
    `tidy-journal.mjs` too; whether a card names a creature in `command-transform.mjs`, for a
    summoning's card too; whether Midi-QOL averages an actor's damage in `later-dice.mjs`, for
    `command-uses.mjs` too; and an error's text, `errorText`, beside `failedResult` in
    `command-rolls.mjs`, for every command's script, where five kept a `messageOf` of their own.
    Every harness run ends as it did (item 158)." Its parenthesis, "(app, items 136 and 149)" in
    `tidy`'s draft (`docs/plans/batch-16/tidy.md:402`), becomes "(app and module, items 136, 149
    and 158)", as v0.59.0's names both (`CHANGELOG.md:325-326`), with `app-tidy`'s item 159
    among them as the pass merges its part.
  - A new entry: "**The release archive.** `module.zip` leaves out the module's `CLAUDE.md`, the
    rules for changing it, as it leaves out the harness; and the echo listener's header says it is
    for trying the module without the app. (module, item 161)"
  - **ROADMAP kept current** (the batch's one entry, the documents pass's): items 155, 157, 158
    and 161 filed under "Found while building Batch 16", beside `app-tidy`'s, and done in this
    batch.
- **ROADMAP.md.**
  - The four entries (`module-tidy-roadmap.md`), each ending "In batch 16.", are filed under
    "Found while building Batch 16", by number among `app-tidy`'s.
  - Both lanes land before the documents pass, which gives the two lanes' items one done line, as
    batch 15's 141 to 143 have one (`:1082-1085`), written in the pass for both lanes, not by
    either. The seven entries from 155 to 161, this lane's four and `app-tidy`'s 156, 159 and 160,
    give way to "Items 155 to 161, the module harness's fixed waits and clock races left after
    items 94 and 125, the e2e's races and fixed waits, the dnd5e release tags typed by hand
    outside `test/pins.env`, the module's small rules kept in several copies, the app's unused
    exports and copies, the app's config and packages, and `module.zip` shipping the contributors'
    `CLAUDE.md`, are done, in [CHANGELOG.md](CHANGELOG.md)'s v0.60.0." Items 154 and 162, in no
    batch, stay as they are, on either side of it.
  - Batch 16's entry (`:635-641`) names items 155, 157, 158 and 161 with `app-tidy`'s, "added on
    2026-12-09, on the owner's word", in one sentence written with these plans, and is marked done
    once every area lands.
- **The module's README.md.**
  - `:1437`: "`tools/`, `test/`, the harness's package files and `CLAUDE.md` are left out of the
    release archive." Not untrue as it stands, but it reads as the whole list.
  - `:1502`, `dnd5e-generation.mjs`' row: "Which generation of dnd5e the world runs, 5 or 6, by the
    first number of the system's version: since 0.60.0 for every script that asks, among them
    damage on its own, a plain roll, the dishes, how hurt a creature is and a Wild Shape form's
    cards". Made untrue by item 158 ("for" five things).
  - The echo listener's row (`:1539`) and CLAUDE.md's (`:1542`) stay.
- **The module's test/README.md.**
  - `:90`, `paths.mjs`' row: "dnd5e's two roots, by `pins.env`'s tags, and `oldModule(version)`".
  - "Moving a pin" (`:103-107`), true at last, gains: "`harness-all.sh`, `fvtt/paths.mjs` and the
    app's `e2e/env.sh` read the tags from it."
  - `:7-8` stays true: it names what is left out of `module.zip` and claims no more. Counts stay.
- **The module's CLAUDE.md.** No line is made untrue. §8's "a pin moves in `test/pins.env` alone"
  (`:142-143`) becomes true. imports-Q1's §6 line is the imports area's.
- **No change:** PROTOCOL.md, e2e/README.md (`:14` stays true), the app's README.md,
  `test/fvtt/THIRD-PARTY.md` (`:3` stays true).

## To check at the table

None. Nothing a table sees changes. The archive's one file less is seen only in the module's
folder.

## Risks

- **A fence holds back every timer due past it.** Every await under one in this plan is under
  `until` or `make`, bounded at 6 s and 12 s, or comes after `goOn`, so a timer missed would fail a
  row by name, never hang it. The fences are each 30 s past a use whose ask opens within 5 s, as
  item 125's are.
- **Real time between the asks of "never asked".** A module timer on the way takes its real length:
  were one of the rolls or the Gamemaster's use to wait on `RESULT_WAIT` (10 s,
  `scripts/later-dice.mjs:65`), the row would take 10 s more. That could run past `make`'s 12 s
  of real time from its call (`:419-422`), made before the rolls (`:1106`), or past what is left of
  the first ask's minute. That is at least 10 s of the module's clock, less the rolls' own time,
  once `goOn(1)` and the 20 s `reach` have run: the ask opens no earlier than 30 s short of where
  the clock stood at `goOn(1)`. Either fails the row by name, `using`'s "the result of use-N"
  (`:1106`) or an answer refused `expired`, never hangs it. Not tried; the first run shows it.
  Should it, this row alone hands the use over with `queue` and awaits its result under an `until`
  of 30 s.
- **A slow start of fetching now passes** the nineteen positive checks, which failed it after
  150 ms. They pin whether the module fetches, not how soon.
- **The nineteen negative checks keep 150 ms.** A hello's answer handled slowly under load could
  let the old loop's last polls fall in the window. Not seen, and not this item's.
- **The deletion-by-hand rows lean on `byHand` noting an ending.** A later change that stopped
  noting one for these forms would fail them in 4 s, by name, not pass them wrongly.
- **Three other deletions by hand keep their fixed waits.** `wildshape.mjs:3924-3926`, the form
  deleted from the sidebar, waits `settle(120)` before it reads what the bridge carried back once
  the deletion settled (`:3927`): the same 20 ms sweep against a fixed real wait, with 100 ms of
  margin. `:4055-4056` and `:4776-4777` wait `settle(120)` to see that nothing comes, which only a
  wait can show. None is among the owner's three, and the sweep's not taken names them, so they
  are left as they are, outside item 155. Should the first ever fail, it can take the same `until`
  on `endedOf()?.formId`.
- **paths.mjs reads a file as it loads.** A harness or suite run from a copy without
  `test/pins.env` fails at once, naming it. Every checkout with `test/fvtt` has it. The module
  copies under the app's `e2e/.out` keep their own paths.mjs, which nothing loads: `e2e/fvtt` is
  the current checkout's.
- **Item 158's seventeen error-text sites.** A slip at a site no harness reaches would show only at
  the table. Each is read in the diff, and the `rg` after lists what is left.
- **`midiAverages`' Midi check, added to command-uses' path.** It can't change an answer while
  Midi-QOL's activities exist only where it's active. Were that ever not so, the use would read
  Midi's setting as not averaging, as later-dice already does.
- **Copies left:** sheet-slim's `isObject`, so that anything can check a sheet; dice-plan's five and
  transport's one error texts, below Commands. A rule changed in `command-checks.mjs` or
  `errorText` must be changed there too. Both are said in the code's comments.
- **README.md in the archive links CLAUDE.md** (`:1423`), as it already links test/README.md
  (`:1421`), which isn't there either. On GitHub both resolve.
- **The imports head may move.** This plan reads c17ddad, which landed as f26c506 with its tree
  unchanged. Should anything more land on these scripts first, the builder reads the sites again
  before the 158 commit.

## Overlaps with the other areas

- **imports (item 69):**
  - Its sweep changes fourteen of the scripts item 158 touches: `chat-data`, `command-rolls`,
    `command-summon`, `command-texts`, `command-transform`, `command-uses`, `command-wildshape`,
    `foundry-settings`, `journals`, `later-dice`, `sheet-effect-dice`, `sheet-rolls`,
    `tidy-journal` and `wild-shape` (`git diff --stat 264d61f c17ddad`). It leaves alone
    `dnd5e-generation`, `command-checks`, `command-effects`, `command-favorites`, `command-notes`,
    `command-transfers`, `command-coins`, `command-prepare`, `command-plain`,
    `command-hit-points`, `commands` and `command-alone`. Item 158 waits for it and is built on its
    head. Its export rule (imports-Q1 A) is what lets the three new exports stand; nothing this
    lane imports is among the names it un-exports (`failedResult`, `bindWorkflow`,
    `listTransformCreatures` and `isObject` stay exported, each imported elsewhere).
  - Its guard's new checks (14ac576) read this lane's new import lines as any other: plain static
    imports, one quoted path each.
  - The harness files, `harness-all.sh`, `paths.mjs`, `pins.env`, `release.yml` and the echo
    listener are in none of its commits (`git diff --name-only 264d61f c17ddad`: scripts and
    `test/import-layers.mjs` alone). They land after it all the same, since its proof compares
    `npm test` run for run before and after itself and wants the machine quiet.
  - Its documents (CLAUDE.md §2, §3 and §6; README.md `:1497` and `:1530`) and this lane's
    (README.md `:1437` and `:1502`; test/README.md `:90` and `:103-107`) share no line.
- **app-tidy (items 152, 156, 159, 160, v1.x item 4):** the app alone: `src/`, e2e suites, config.
  It shares no file with this lane; `e2e/env.sh` is this lane's alone. The two run at once, as
  step 4, and land in either order, `e2e/env.sh` with this lane's module commits, right after
  them, whether this lane lands first or second. Whichever lands second runs its e2e with the
  other's changes in (`app-tidy.md`'s Overlaps): should `app-tidy` land first, this lane's e2e at
  its app commit runs on `app-tidy`'s suites and lockfile, after `npm ci`; should this lane land
  first, `app-tidy`'s runs read the new `paths.mjs` through `e2e/fvtt` and the new `module_ready`.
  Both lanes' runs load the machine at once, which this lane's loaded runs use; its comparisons and
  fault proofs wait for app-tidy's e2e under the heavy lock (Proofs).
- **Documents:** CHANGELOG.md's `v0.60.0-rc` Maintenance and the ROADMAP's entries, with the other
  areas', and the one done line this lane's items share with `app-tidy`'s, in one pass.

## Size

**M.**

- Three rows rewritten in `later-dice.mjs`, three waits in `wildshape.mjs`, and a helper and its
  calls in seven harnesses: about 80 lines of the harness.
- Four files for the pins, one of them the app's: about 20 lines.
- Twenty-six scripts touched for item 158, each by an import and a few lines; two `isObject`, one
  `isCreature`, one `midiAverages` and five `messageOf` gone. About 120 lines, most of them
  one-for-one.
- A line in the release workflow and one in the echo listener.
- Five fault proofs for item 155, the "computer threw" one in three runs; one for item 157; five
  mutations for item 158, the generation's in seven runs and isObject's in two, each at two heads;
  a zip comparison; `npm test` whole compared run for run; loaded runs; four e2e runs.
