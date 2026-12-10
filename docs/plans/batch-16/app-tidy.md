# Batch 16, `app-tidy`: items 152, 156, 159 and 160, and v1.x item 4

Planned on 2026-12-09 (Eastern), from the app at 9e634d1 on `claude/dazzling-dirac-m8cq54`
("refactor(ui): every switch's track and knob drawn by one SwitchTrack (item 149)", with batch 16's
`harness`, `e2e` and `tidy` landed) and the module at 264d61f (with `commands` landed). The
`imports` lane's worktree was read where it bears: its module on `b16-imports` (8e42382, 14ac576,
c17ddad) and its app at 9e634d1, unchanged. Read only: nothing was run, no `.env` was opened, and
no session was read from the database. The app's alone: nothing in the module, its stand-ins, its
harness or `PROTOCOL.md` changes. Cited lines are the app's at 9e634d1. One thing at the table
changes (item 152): an arrow key held with Alt, Ctrl or Cmd on a choice or a row of tabs is left
to the browser. The rest is the e2e's checks, dead code and copies, config and packages, and a
comment in `default.env`. It ships with the app's next deploy, with module 0.60.0's batch, under
CHANGELOG's `## v0.60.0-rc`.

## The items

- **Item 152, a radio group's arrow keys with a modifier held** (ROADMAP.md:1146-1153, in no batch
  until now): "`arrows` (`src/utils/arrows.ts`) reads only the key, never whether Alt, Ctrl or
  Meta is held, and keeps the key from doing anything else: Alt+Left or Alt+Right on a focused
  choice, Back and Forward in Chrome on Windows and Linux, moves the choice instead, and may keep
  the browser from going back. … `arrows` could leave a key with a modifier held alone. Found
  reviewing item 141."
- **Item 156, the e2e's races and fixed waits** (new; its entry in
  [app-tidy-roadmap.md](app-tidy-roadmap.md)): manualdice's wait for the hello after its switch
  is saved timed out once, for a cause e2e/README.md gives and the code rules out; transfers
  waits a fixed 1.5 s where its check names 3 s; five suites read a long-press's menu once at
  750 ms; sheet reads, 800 ms after the chat shows, only that some chat read is saved, which its
  first visit already saved; step1 waits on a function true at once; and seven suites keep their
  own copy of `world-030.mjs`' `capital`, quiet of its `same`, while uses declares its `same` far
  below its other helpers.
- **Item 159, the app's unused exports, a dead test helper and copies of small helpers** (new):
  fourteen exports read only in their own file; the Jest kit's `markup`, called by nothing; a
  second `SaveOutcome`; `listed`, `ordinal`, `initials`, a signed modifier, `pause`, `isTaken`,
  `pick` and `classesOf`, and `rethrown`, each written more than once; Engulf in Flames' track,
  pinned by no test; and two lint suppressions whose reason isn't true.
- **Item 160, the app's config and packages** (new): no `.prettierignore`; Tailwind reading
  `docs/` and the Markdown for class names; an unused image host and path alias; twelve packages
  neither imported nor run, lint-staged's block, two scripts that run a seed file that isn't
  there, and `dev`'s `--turbopack`.
- **v1.x item 4, default.env's session lifetime** (ROADMAP.md:1189-1192): "its note says a
  session lasts 7 days unless `AUTH_MAX_AGE` says otherwise, with 604800 as its example;
  `src/auth.ts` has made it 30 days since 81a8278 (now `src/auth-session.ts`). The note could say
  30 days, with 2592000."

The owner set the scope on 2026-12-09, "Core plus the larger ones", and of the packages said "Drop
them all": the twelve, lint-staged's block, `db:seed`, `vercel-build:seed` and the `--turbopack`
flag, with `vercel-build`, `vercel-build:blank` and `ts-node` kept. The small calls are all in:
default.env says 30 days, and the two suppressions get true reasons, their rewrite filed as item
162 in [app-tidy-roadmap.md](app-tidy-roadmap.md), built by no lane. Items 153 and 134, v1.x items
5 and 6 and the sweep's not-recommended finds are not taken.

## What happens now

### Arrow keys with a modifier held (item 152)

- **`arrows`** (`src/utils/arrows.ts:42-58`) asks `nextOffered(ids, from, event.key)` for the next
  card; where there is one, it calls `event.preventDefault()`, checks it and focuses it. Nothing
  reads `altKey`, `ctrlKey` or `metaKey`. Its seven readers, each a radio group's `onKeyDown`:
  the theme (`src/components/theme-toggle/theme-toggle.tsx:37`), the cog's Roll results
  (`sheet-settings.tsx:332`), the use picker's rows of chips (`chip-row.tsx:40`) and its profiles
  (`profile-choice.tsx:68`), a summoning's creatures (`summon-creature-list.tsx:95`), and Wild
  Shape's forms (`form-picker.tsx:60`) and Beasts (`beast-list.tsx:68`). No `arrows.test.ts`.
- **`tabStep`** (`src/utils/tab-keys.ts:14`) is pure on the key and tested by it
  (`tab-keys.test.ts`). Its two readers, the creature switcher above a sheet
  (`src/features/companions/components/creature-switcher/creature-switcher.tsx:55-64`) and the
  Combat tab's encounters (`src/features/table/components/encounter-tabs/encounter-tabs.tsx:32-41`),
  each call `event.preventDefault()` on any step, with no modifier read.
- **A note's Write and Preview** (`note-editor.tsx:140-146`): `onTabKey` returns for any key but
  Left and Right, then prevents it and shows the other tab. Its Ctrl or Cmd with Enter
  (`saveKey`, `:115-122`) is another rule, left as it is.
- **The guard already written twice:** the drag handle's keys return when Alt, Ctrl or Meta is
  held (`src/components/sortable/use-sortable-drag.ts:95-102`, pinned for Alt by
  `sortable.test.tsx:156-164`), and so do the dice dialog's (`dice-entry-dialog.tsx:403`, pinned
  for all three by `dice-entry-dialog.test.tsx:503-514`, which reads `fireEvent.keyDown`'s answer:
  false where the key was prevented).
- **The tests that would hold the new one:** `theme-toggle.test.tsx:135-145` ("keeps an arrow from
  scrolling the page, and leaves other keys be"), `sheet-settings.test.tsx:426-438` (S6),
  `chip-row.test.tsx:107-131`, `profile-choice.test.tsx:36-60`, `use-picker.test.tsx:2527`
  (a summoning's creatures, `ArrowDown` at `:2560-2567`), `wild-shape.test.tsx:477-513` (forms),
  `wild-shape.test.tsx:1082` (Beasts, `radiogroup` at `:1124`, with no arrow test at all),
  `creature-switcher.test.tsx:226-255`, `encounter-tabs.test.tsx:37-59` and
  `note-editor.test.tsx:459-479`.
- **Not item 152's:** the hit points field steps by Up and Down with nothing held read
  (`hit-points-field.tsx:47-53`); no browser takes those with Alt. Left as it is.

### The e2e's races and fixed waits (item 156)

- **manualdice.** Its fetch wrapper (`e2e/manualdice-e2e.mjs:81-108`) numbers each fetch
  (`const id = ++fetches`, `:83`), makes it from the game's page, and pushes it to `posted` once
  its answer is read (`:101`); a fetch the page gave up throws first (`:99`), and nothing is
  pushed. `hello()` (`:202-205`) takes `posted.findLast(p => p.type === 'bridge.hello')`. After
  the switch is ticked (`:348`) and saved (`:350`), `:353` waits up to 15 s, uncaught, for a hello
  since `before` (`:341`), `manualDice` among the campaign's `rollFeatures` (`features()`,
  `:199`) and `hello()?.manualDice === true`; `:354-356` checks it. It timed out once and passed
  when rerun, and e2e/README.md:194-196 puts it down to a hello resent from before the tick
  finishing after the new one. That can't happen. The module posts one envelope at a time and
  awaits each: `drain` (`scripts/transport.mjs:478-497`) awaits `deliverWithRetry` (`:505-523`),
  which awaits `deliver` (`:509`), which awaits `fetch` (`:333-341`). The wrapper settles only
  after its push, and its give-up (`:84-86`) only asks the page to abort; it never settles the
  wrapper. So the next hello's fetch begins after the last is in `posted`, `posted` holds hellos
  in the order they were sent, and `findLast` reads the one sent last. `deliver`'s only other
  caller is the settings window's PING (`scripts/apps/settings-window.mjs:1359`), not a hello.
  The cause isn't known. Two candidates, read, not tried: a hello whose answer takes over 10 s
  (`TIMEOUT`, `transport.mjs:33`), aborted on the page, thrown (`:99`) and sent again after 1 s
  (`RETRY_DELAYS[0]`, `:39`), which can run past the 15 s; or the hello saying true in `posted`
  while `features()` doesn't yet hold `manualDice`.
- **transfers.** `e2e/transfers-e2e.mjs:49-50` keeps when each fetch for commands begins
  (`fetchStarts`) and when each hello is answered (`helloAnswers`), stamped by the wrapper at
  `:51-59`. After the switch (`switchedAt`, `:285`), `:293` waits for the answer, `:296` waits a
  fixed 1.5 s, and `:299-301` checks
  `(waited.length === 0 || woken) && fetchStarts.some(t => t >= switchedAt)`, where `woken` is a
  fetch begun from 20 ms before the answer to 3 s after it, and `waited` the commands answers
  that told the module to wait 60 s. Its words say "within 3 s of the answer". Under `DND5E6=1`
  and load none had begun by 1.5 s and none had been told to wait 60 s (e2e/README.md:202-205):
  the module was slow, not held, and the check, read at 1.5 s, could count no fetch begun later
  inside the 3 s it names.
- **The long-press menus.** The page opens a long-press's menu from its own timer, `LONG_PRESS`,
  500 ms (`src/features/rolling/constants.ts:5`), set on pointer down
  (`src/features/sheet/components/press-menu/press-menu.ts:65-76`, and
  `roll-button.tsx:94-105`); a `contextmenu` opens it too (`press-menu.ts:52-64`). The suites
  touch through CDP, wait 750 ms and read `isVisible()` once: `sheet-e2e.mjs:211-214`,
  `favorites-e2e.mjs:500-503`, and the `longPress` helpers of `attacks-e2e.mjs:537-546`,
  `links-e2e.mjs:845-855` and `rolling-e2e.mjs:407-416`. Their callers: attacks `:574`, `:626`,
  `:685` and `:727`, the last a press that should open nothing (`:727-729`, "a long-press on its
  damage in the tray offers nothing"); links `:863` (in `modifyOnceItSays`), `:886`, `:924`,
  `:937`, `:1031`, `:1043`, `:1063`, `:1120`, `:1158`, `:1235` and `:1276`; rolling `:492`,
  `:500` and `:518`. removals and givetake wait for theirs (`removals-e2e.mjs:307`,
  `givetake-e2e.mjs:355`: `menu.waitFor({ timeout: 5_000 })`).
- **sheet's chat read.** After the Chat button's click (`sheet-e2e.mjs:263`), `:264-266` waits
  for "The goblins charge!" to show, waits a fixed 800 ms, and checks `"chatReadAt" is not null`
  once by `sql`. The page saves how far its player has read from an effect
  (`src/features/table/hooks/use-chat-read.ts:41-46`) through a Server Action
  (`src/app/characters/actions.ts:98`, `markChatReadUpTo`). The check is true before the click.
  Thorin's row is made with no `chatReadAt` (`sheet-e2e.mjs:136-137`), and on the page's first
  visit (`:156`), with no message yet, `seenUpTo` is the epoch (`NOTHING_READ`,
  `use-chat-read.ts:6`, `:33-35`) and `saved.current` none (`:40`), so the effect saves the epoch
  at once; `src/db/characters.ts:152-165` writes it where none is. No line from `:156` to `:266`
  clears it. What the click saves is the newest message's `sentAt` (`use-chat-read.ts:32`,
  `:38`): the Gamemaster's `m-gm` (`sheet-e2e.mjs:251`), kept from the stand-in's `timestamp`
  (`src/db/campaign-events.ts:733`), the moment it was made in Node (`e2e/fvtt/stub.mjs:163`),
  so `markChatReadUpTo`'s clamp to now (`actions.ts:105`) leaves it as it is.
- **step1.** `step1-e2e.mjs:370`, `page.waitForFunction(n => true, …)`, resolves at once; the loop
  at `:371` is the wait that counts.
- **capital and same.** `world-030.mjs` exports `same` (`:123`) and `capital` (`:287`). Seven
  suites import it and still declare `capital`, word for word: `alone-e2e.mjs:108`,
  `companions-e2e.mjs:67`, `constant-e2e.mjs:47`, `endturn-e2e.mjs:40`, `favoriting-e2e.mjs:99`,
  `laterdice-e2e.mjs:57` and `typed-e2e.mjs:106` (imports at `:28-32`, `:24-28`, `:22-26`,
  `:24-28`, `:47-51`, `:35-39` and `:83-87`). quiet imports it and declares its own
  `function same` (`quiet-e2e.mjs:81`, read at `:80`; import `:19-22`). uses doesn't import it
  (only a comment names it, `:1580`); its `same` is at `:1241`, where its `check` and `wait` are at
  `:69-70`, and seventeen comparisons before it write `JSON.stringify(a) === JSON.stringify(b)`
  by hand (`:612` to `:1207`). The eight suites that don't import `world-030.mjs` (activities,
  feedback, links, midi, rolling, sync, toasts, uses) keep their own `capital`.

### Exports, a dead helper, copies, a track and two reasons (item 159)

- **Fourteen exports read only in their own file**, re-read with `git grep` at 9e634d1: `HelpPart`
  (`src/features/help/types.ts:11`, read `:35`), `plainRollOf`
  (`src/features/rolling/components/dice-tray/utils.ts:56`, read `:74`, `:93`, `:99`),
  `RESTORE_REASONS` (`src/features/rolling/utils/tray-words.ts:67`, read `:134`), `poolLabel` and
  `levelLabel` (`src/features/sheet/components/use-picker/utils.ts:786`, `:794`, read `:843`,
  `:852`, `:863`), `isTurnOf` (`src/features/table/utils/combat.ts:72`, read `:28`, `:49`;
  `src/utils/requests/check-turns.ts:41` has a private one of its own, and `combat.test.ts:50`
  names it in a comment), `SheetTransformLabel` and `DiceAskTerm`
  (`src/types/sending-stone.ts:1023`, `:2010`, read `:1019`, `:2024`), `ABILITY_KEY`
  (`src/utils/game-names.ts:13`, read `:21`), `tidyTitle` (`src/utils/notes/tidy.ts:19`, read
  `:49`), and `LONGEST_TEXT`, `inventorySchema`, `rollSchema` and `combatantSchema`
  (`src/schemas/sending-stone.ts:162`, `:918`, `:1601`, `:2497`, read `:2699`, `:1361`, `:1545`,
  `:1750`, `:2259`, `:2522`, `:2528`). No e2e file names any. `tsconfig.json` asks for no
  declarations, so an exported type may name one that isn't.
- **The dead helper.** `markup` (`src/utils/test-utils.ts:209-210`), older than the checkout's
  history, is called by nothing. `normalizeIds` (`:155-165`, with `REACT_ID` at `:147-148`) is read
  only by `markup` and its own rows (`test-utils.test.ts:9`, `describe('normalizeIds')` at `:29-54`,
  four rows). `normalizeTimes` stays: the words golden reads it (`words.golden.test.tsx:68`,
  `:143`). The kit's header names "the normalizers that make a page's markup the same" (`:11-16`).
- **A second `SaveOutcome`.** `src/types/table.ts:654` declares
  `SaveOutcome = NonNullable<Dnd5eSave['outcome']>`, read at `:650`, and imports `Dnd5eSave`
  (`:20`) for it alone. `src/types/sending-stone.ts:2224` declares `'success' | 'failure'`, read by
  `src/types/roll.ts:9` and `sending-stone.ts:2082`. They are the same union. `table.ts`' is
  imported by `src/utils/table-view.ts:41` (read `:677`, `:757`, `:760`), where the sweep had
  only `table.ts:650` read it.
- **The copies**, each the same rule, the copy that stays named first:

  - **`listed`**, "a, b and c": `src/utils/roll-reasons.ts:5-9`, which doesn't read it, imported
    by `tray-words.ts:9`, `character-pane/utils.ts:17` and `use-picker/utils.ts:31`. Copies:
    `joinedAnd` (`src/features/campaigns/utils/feature-words.ts:263-266`, read `:241`), `namesOf`
    (`src/features/cookbook/components/cookbook-dish-list/utils.ts:45-48`, read `:21`), and
    inline in `src/features/sheet/components/hit-dice/utils.ts:84-87`.
  - **`ordinal`**, "1st": `src/utils/action-groups.ts:297-299`, right to 20, imported by six
    (`action-chips/utils.ts:8`, `action-entry/utils.ts:11`, `action-info/utils.ts:2`,
    `spell-slots/utils.ts:2`, `use-picker/utils.ts:20`, `sheet/utils/slot-words.ts:1`). Copy:
    Wild Shape's words' private one (`src/utils/wild-shape-words.ts:95-101`, right past 20, read
    `:120`).
  - **`initials`**: `src/utils/initials.ts:10-18`, "?" for none, read by
    `creature-switcher.tsx:347` and `chat-message.tsx:141`, its rows in
    `chat-log.test.tsx:1162-1172`. Copies:
    `src/features/sheet/components/sheet-tiles/utils.ts:20-27`, "" for none (read by
    `portrait.tsx:33`; one row, `sheet-tiles/utils.test.ts`), and `initialsOf`
    (`src/features/campaigns/utils/campaign-order.ts:97-106`, read `:125`, six rows at
    `campaign-order.test.ts:192-203`).
  - **A signed modifier**: `formatModifier` (`src/utils/format-modifier.ts:1-4`). Copy:
    `attackWords`' own (`wild-shape-words.ts:231-237`).
  - **`pause`**: `src/utils/lifecycle.ts:193-203`, read by `use-table-rolls.ts:35`. Copy:
    `src/app/api/bridge/commands/route.ts:309-319`, read `:289`.
  - **`isTaken`**, Prisma's P2002: none shared. Copies: `src/db/characters.ts:144-146` (read
    `:86`, `:124`), `src/db/cookbook.ts:148-150` (read `:123`), `src/db/notes.ts:346-348` (read
    `:400`).
  - **`classesOf` and `pick`**: `src/lib/sheet-html.ts:201-203` and `:254-258` (read `:108`,
    `:174`, `:189-190`). Copies: `src/lib/note-html.ts:124-132` (read `:58`, `:82`, `:108`),
    which imports `gameUrl` and `SHEET_TAGS` from `sheet-html.ts` already (`:3`).
  - **`rethrown`**: `src/features/rolling/utils/local-rolls.ts:286-290`, read at `:179` and by
    `use-sheet-roller.ts:27`, `:472`. Copy: `thrownAgain` (`tray-words.ts:639-643`, read `:631`,
    `:633`).

  `lifecycle.ts` imports constants and types only (`:1-12`), so the route would pull nothing of
  the browser's. `local-rolls.ts` imports `executeRoll` and types from `@lambersond/3d-dice-core`
  (`:1-6`), and `effect-dice`, `dice-modifiers`, `roll-modifiers` and constants (`:7-10`), none
  of which reaches `tray-words.ts`, types included. `tray-words.ts` reaches that package,
  `dice-modifiers` and `roll-modifiers` already: `damage-due.ts:8` imports `formulas.ts`, which
  imports `dice.ts`, `dice-modifiers` and `roll-modifiers` (`:2-4`), and `dice.ts:1` imports
  `DIE_SIDES` from the package. So the tray's words and their readers take one more export of a
  package they load now, and no new one. `action-groups.ts` imports types only.
  `initialsOf` upper-cases the joined letters where `initials` upper-cases each: the same, as
  JavaScript's `toUpperCase` maps no letter by what stands beside it; its `trim()` changes nothing
  after `split(/\s+/).filter(Boolean)`.

- **Engulf in Flames' track.** `enchantments.integration.test.tsx:329-358` checks the switch on
  (`:343`) and off (`:356`) by `aria-checked` alone. The button draws `<SwitchTrack on={on} />`
  (`enchant-switch.tsx:74`), a span on `bg-primary` or `bg-border` (`switch-track.tsx`). The other
  sites' tracks are pinned (`public-device-switch.test.tsx:22-23`, `:33`;
  `use-picker.alone.test.tsx:288`, `:291`; `description-link.test.tsx:1741`); Engulf's is not, so
  `on={!on}` passes every test.
- **The lint reasons.** `src/features/rolling/hooks/use-sheet-roller.ts:165` and `:390` read
  `// eslint-disable-next-line sonarjs/cognitive-complexity -- held: v0.44 item 1 rewrites it`,
  older than the checkout's history (`git blame` stops at the shallow clone's boundary). At
  6b8aff8, another of its boundaries, both are there already (`:162`, `:387`), and v0.44's item 1,
  as the ROADMAP had it then, is typed dice for every roll an item makes (ROADMAP.md:27 at
  6b8aff8; its `.refactor/round.md:427-430` holds both functions over 15 as "the typed-dice paths
  ROADMAP v0.44 item 1 rewrites"). That item shipped in v0.44.0 as "The dice an item rolls later"
  (CHANGELOG.md:2349-2354, by then the list's item 11) and left `roll` (`:164`) and `rollDamage`
  (`:389`) over the limit. The rule allows 15 (`eslint.config.mjs:354`); the sweep counted 32 and
  19 with the suppressions off. They are the app's only `sonarjs` suppressions, and the rule
  reports an unused one (`reportUnusedDisableDirectives`, `:211`).

### Config and packages (item 160)

- **No `.prettierignore`.** `npx prettier --check e2e/alone-e2e.mjs` and
  `e2e/manualdice-e2e.mjs` warn; the e2e is out of ESLint (`eslint.config.mjs:477-478`, "written
  in another style"), 67 `.mjs` files. Prettier 3 already skips what `.gitignore` names
  (`/e2e/fvtt`, `/e2e/.out/`). `e2e/README.md` is checked, and passes.
- **Tailwind's sources.** `src/app/globals.css:1`, `@import "tailwindcss";`, names no source, so
  Tailwind 4.3.3 reads every file of the checkout that `.gitignore` doesn't name. The built CSS of
  this morning (`.next/static/chunks/1gwli4ebgpa7x.css`, 08:42 Eastern) holds `left-\[1\.125rem\]`,
  which only `docs/plans/batch-16/tidy.md` names (`:151`, `:264`, `:445`), since item 149 drew
  Engulf in Flames' knob at `left-4.5`. `docs/` holds 14 files, all Markdown; the others are
  `AGENTS.md`, `CHANGELOG.md`, `CLAUDE.md`, `README.md`, `ROADMAP.md` and `e2e/README.md`.
- **`next.config.ts:34-43`** allows images from `lh3.googleusercontent.com` under `/a/**`; nothing
  imports `next/image`. **`tsconfig.json:23`**, `"@/prisma/*": ["./prisma/*"],`, is imported by
  nothing; its trailing comma is the file's only Prettier difference.
- **The packages** (`package.json`): `@hookform/resolvers` (`:30`), `@vercel/analytics` (`:35`),
  `@vercel/speed-insights` (`:36`), `lodash` (`:39`), `react-hook-form` (`:45`),
  `@types/js-cookie` (`:58`), `@types/lodash` (`:59`), `eslint-config-prettier` (`:68`),
  `lint-staged` (`:83`), `node-mocks-http` (`:84`), `tailwind-scrollbar` (`:88`) and `ts-jest`
  (`:90`). `git grep` finds none outside `package.json` and the lockfile, the configs included:
  `eslint.config.mjs` imports `eslint-plugin-prettier`'s main, not its `recommended` (which alone
  reads `eslint-config-prettier`); `jest.config.ts` is `next/jest`'s, with no `ts-jest`;
  `postcss.config.mjs` names only `@tailwindcss/postcss`, and `src/app/globals.css` loads no
  Tailwind plugin (no `@plugin` or `@config`), so `tailwind-scrollbar` is read by nothing (the
  app's only scrollbar class is the arbitrary `[scrollbar-width:none]`, at
  `creature-switcher.tsx:93`, `roll-toasts.tsx:86` and `encounter-tabs.tsx:49`); `.github` holds
  issue forms alone; no git hook runs lint-staged (`:95-97`). In the lockfile, `react-hook-form`
  is a peer of `@hookform/resolvers` alone and `eslint-config-prettier` an optional peer of
  `eslint-plugin-prettier`; nothing else needs any of the twelve. Read from the lockfile's graph,
  about 35 of its 931 entries go with them.
- **The scripts.** `db:seed` (`:9`) runs `ts-node prisma/seed.ts`, and `prisma/` holds only its
  migrations and `schema.prisma`; `vercel-build:seed` (`:25`) runs `db:seed`. `dev` (`:10`) is
  `TZ=UTC next dev --turbopack`; Next 16 uses Turbopack by default ("Previously you had to enable
  Turbopack using `--turbopack`", the upgrade guide,
  `node_modules/next/dist/docs/01-app/02-guides/upgrading/version-16.md:125-130`). README.md:136
  names `npm run vercel-build`, which stays.

### default.env (v1.x item 4)

`default.env:20-21`: `# Optional session lifetime in seconds (defaults to 7 days)` and
`# AUTH_MAX_AGE=604800`. `src/auth-session.ts:24` gives
`Number(process.env.AUTH_MAX_AGE) || 30 * DAY`, with `DAY = 86_400` (`:6`): 2592000 seconds; its
comment says 30 days (`:15`), and `auth-session.test.ts:49` pins it. `e2e/seed.sql`'s 7-day
sessions are the e2e's own.

## The plan

### At the table

Item 152 alone: on the seven radio groups and the three rows of tabs, an arrow key (and, on the
rows of tabs, Home and End) held with Alt, Ctrl or Cmd does nothing in the app, and the browser
does what it does with it, such as Back for Alt+Left in Chrome on Windows and Linux. The plain
keys move as now. Nothing else a player or a Gamemaster sees, sends or presses changes.

### Item 152: a key with Alt, Ctrl or Meta held left to the browser

1. **`src/utils/held-keys.ts`, new:**

   ```ts
   import type { KeyboardEvent } from 'react'

   /*
    * Whether a key comes with Alt, Ctrl or Meta held (item 152): then it's the browser's or the
    * system's, as Alt+Left is Back in Chrome on Windows and Linux, and the app's own keys leave it
    * alone: a radio group's and a row of tabs' arrows, the drag handle's and the dice dialog's
    * keys. Shift isn't counted, as neither of the last two ever counted it.
    */

   /** Whether Alt, Ctrl or Meta (Cmd) is held with a key. */
   export function modifierHeld(
     event: Pick<KeyboardEvent, 'altKey' | 'ctrlKey' | 'metaKey'>,
   ): boolean {
     return event.altKey || event.ctrlKey || event.metaKey
   }
   ```

2. **`src/utils/arrows.ts`:** `arrows` begins `if (modifierHeld(event)) return`, before
   `nextOffered` (`:49`), so nothing is prevented, checked or focused. Its header (`:3-10`) gains
   "A key with Alt, Ctrl or Meta held is left to the browser (item 152)." All seven radio groups
   take it through `arrows`; none of their files changes.
3. **The rows of tabs:** `creature-switcher.tsx:55` and `encounter-tabs.tsx:32` each begin their
   `onKeyDown` with `if (modifierHeld(event)) return`. `tabStep` keeps its signature: it reads a
   key, not an event, and its tests read keys.
4. **A note's tabs:** `note-editor.tsx:141` becomes
   `if (modifierHeld(event) || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return`,
   as Prettier wraps it.
5. **The two guards there now read it:** `use-sortable-drag.ts:95-102` becomes
   `if (disabled || cancel.current || modifierHeld(event)) return`, and `dice-entry-dialog.tsx:403`
   `if (modifierHeld(event)) return`. Their tests hold as they are.
6. **Tests** (Tests, below): `src/utils/held-keys.test.ts`, new, and one case in each of the ten.

### Item 156: the e2e's races and fixed waits

**manualdice, what the wait saw when it times out.** Nothing is fixed: the race e2e/README.md
names can't happen (What happens now), and a fix waits until a failure shows the cause. The suite
keeps what a failure needs to show it, and says it as the wait times out:

- The wrapper (`e2e/manualdice-e2e.mjs:81-108`) keeps when each fetch began:
  `const startedAt = Date.now()` after `:83`. `const sent = JSON.parse(init.body)` moves from
  `:100` to above the throw (`:99`). A fetch the page gave up goes to `givenUp`, new beside
  `posted` (`:79`), before the throw, as
  `{ id, type: sent.type ?? 'fetch', data: sent.data, startedAt, endedAt: Date.now(), error }`.
  The record at `:101` gains `id`, `startedAt` and `endedAt: Date.now()`. What the module is
  given, and when, is as now.
- `:353` gains a `.catch` that logs, as a `note -` line, and throws the same error:

  ```js
  await until(…, 'the hello saying players may, answered', 15_000).catch(timedOut => {
    // Item 156: what the wait saw, so that a timeout names its cause.
    const tried = [...posted, ...givenUp]
      .filter(p => p.type === 'bridge.hello')
      .sort((a, b) => a.id - b.id)
      .map(({ id, startedAt, endedAt, status, error, data }) =>
        ({ id, startedAt, endedAt, status, error, manualDice: data?.features.rolls.manualDice }))
    console.log('note -', JSON.stringify({ before, features: features(), hellos: tried }))
    throw timedOut
  })
  ```

`hello()`, `:341`, `:353`'s condition, its 15 s and `:354-356` are unchanged, and so is the
comment above `:353` (`:351-352`). The log tells the candidates apart: a hello given up and sent
again shows with its `error`, and its resend's `startedAt` a second or more after its `endedAt`;
a hello saying true, answered 200 well within the 15 s, beside a `features` without `manualDice`,
points at `features()` lagging. Whatever the log shows is filed as a new item when it fails, and
fixed there. `posted.findLast` for `character.updated` (`:469`, `:482`) stays.

**transfers, up to the 3 s it names.** `e2e/transfers-e2e.mjs:295-301` becomes:

```js
  const answeredAt = helloAnswers.find(t => t >= switchedAt)
  /** A fetch for commands begun within 3 s of the hello's answer: the wake the check is for. */
  const wakes = () => fetchStarts.some(t => (t >= answeredAt - 20) && (t - answeredAt < 3000))
  await until(wakes, "a fetch begun within 3 s of the hello's answer",
    Math.max(0, answeredAt + 3000 - Date.now())).catch(() => {})
  const since = …   // as now
  const waited = …  // as now
  const woken = wakes()
  check(…)          // as now, its words too
```

It waits for a fetch inside the check's own window, and no longer than the window: until one has
begun, or until 3 s after the answer, then reads the check as now. **Why this isn't loosening
the check** (e2e/README.md:198-199, "Never loosen the check"): the condition, its 3 s window and
its words don't change; only when it's read does, from 1.5 s, short of the window the check names,
to the end of it or the first fetch inside it. A `woken` that's true stays true, so ending early
reads what the old check would. A module held by a 60 s wait begins no fetch for 60 s, finds no
`woken`, and fails as before; read at 3 s rather than 1.5 s, more answers with a 60 s wait are
in `waited`, never fewer. What the change lets through is a fetch begun 1.5 to 3 s after the
answer, which the check's words and `woken` already allowed.

**The long-press menus, waited for with the finger down, 5 s at most.** In each of the five, after
`await wait(750)` and before the menu is read:

```js
// The page opens it from its own 500 ms timer: later under load. The finger stays down.
await longMenu.waitFor({ timeout: 5_000 }).catch(() => {})
```

- `sheet-e2e.mjs`, after `:213` (`longMenu`), and `favorites-e2e.mjs`, after `:502`
  (`toolsMenu`): the line above, by each menu's own name, then the `check` as now.
- The `longPress(button, itsMenu)` helpers (`attacks-e2e.mjs:537-546`, `links-e2e.mjs:845-855`,
  `rolling-e2e.mjs:407-416`): `await itsMenu?.waitFor({ timeout: 5_000 }).catch(() => {})`, and
  `const opened = (await itsMenu?.isVisible()) ?? false`. Their doc comments gain "waiting for its
  menu, with the finger down, 5 s at most; with none named, held its 750 ms alone".
- `attacks-e2e.mjs:727`, the press that should open nothing, passes `page.getByRole('menu')`
  today and becomes `await longPress(punchReduced)`: given a menu, the helper would hold the
  finger 5 s more and wait for what shouldn't come. Its `opened` was never read there. Its
  `wait(1000)` and check (`:728-729`) are unchanged.
- The `.catch(() => {})` leaves the verdict to the suite's own check, in its words, not to a
  timeout's error. 5 s is removals' and givetake's bound.

**sheet's chat read, the click's, waited for, 10 s at most.** `sheet-e2e.mjs:265-266` becomes:

```js
/** Whether the read saved reaches the Gamemaster's message, the newest, as the click saves it. */
const readSaved = () =>
  sql(`select coalesce(c."chatReadAt" >= m."sentAt", false) from "character" c
    join chat_message m on m."campaignId" = c."campaignId" and m."messageId" = 'm-gm'
    where c.id = 'sheet-thorin'`)
// The page saves it from an effect, by a Server Action: waited for, 10 s at most by the clock.
const readBy = Date.now() + 10_000
while (readSaved() !== 't' && Date.now() < readBy) await wait(200)
check(readSaved() === 't', 'reading the chat saves how far the player has read')
```

The check's words stay. What it reads is now the read the click saves, not any read saved, which
the first visit's epoch already was. sheet has no `until` (it doesn't import `world-030.mjs`);
`sql` is `./env.mjs`' and synchronous, a `psql` of its own each time (`e2e/env.mjs:22-25`), so
the loop is bounded by the clock, not by a count of waits, which the reads' own time would
stretch under load.

**step1's no-op goes.** `step1-e2e.mjs:370` is deleted; `:371`'s loop is the wait.

**capital and same.** The seven suites add `capital` to their `world-030.mjs` import and delete
their own line (alone `:108`, companions `:67`, constant `:47`, endturn `:40`, favoriting `:99`,
laterdice `:57`, typed `:106`). quiet adds `same` to its import (`:19-22`) and deletes
`function same` (`:81`). uses moves `const same` from `:1241` to beside `check` and `wait`
(`:69-70`); its seventeen hand-written comparisons stay as they are. No import of a module script is
added or dropped, and no suite starts importing `world-030.mjs`.

### Item 159: exports, the dead helper, one of each, the track, the reasons

1. **The fourteen exports** lose `export`, each in its file (What happens now). Nothing else in
   those files changes.
2. **The dead helper.** `markup` (`test-utils.ts:208-210`) goes, with `normalizeIds` and
   `REACT_ID` (`:146-165`) and their rows (`test-utils.test.ts:9`'s name, `:29-54`). The header's
   "the normalizers that make a page's markup the same from run to run and machine to machine"
   (`:13-14`) becomes "the normalizer that makes the times a page prints the same from run to run
   and machine to machine".
3. **One `SaveOutcome`:** `src/types/sending-stone.ts:2224`'s stays. `src/types/table.ts:653-654`
   goes; its import block (`:9-21`) swaps `Dnd5eSave` for `SaveOutcome`. `src/utils/table-view.ts`
   moves `SaveOutcome` from its `@/types/table` block (`:41`) to its `@/types/sending-stone` block
   (`:9-25`).
4. **One copy of each:**
   - **`listed` to `src/utils/word-lists.ts`, new,** its body and doc as they are (the sentence's
     "a, b and c", and `last` for "or"). Its readers are in `src/features/rolling`, `sheet`,
     `campaigns` and `cookbook`: their lowest common ancestor is `src`, so `src/utils`, as
     `capitals.ts` and `articles.ts` are; named for what it holds. `roll-reasons.ts` loses it.
     Importers: `tray-words.ts:9`, `character-pane/utils.ts:17` and `use-picker/utils.ts:31` take
     `listed` from `@/utils/word-lists`. `feature-words.ts` imports it, deletes `joinedAnd`
     (`:262-266`) and calls `listed(of)` (`:241`); its two locals named `listed` are renamed
     first, as either would shadow the import (`:241` sits in `:240`'s own initializer, where
     `listed` would be the local before it's declared): `:240`'s to `owned`, read at `:243`, and
     `:298`'s to `shown`, read at `:309`. `cookbook-dish-list/utils.ts` deletes `namesOf` and
     calls `listed(dish.eatenBy)` (`:21`). `hit-dice/utils.ts:84-88`, whose local `listed` goes
     with it, becomes ``return ` hit dice: ${listed(dice)}` ``. A test, `word-lists.test.ts`,
     new.
   - **`ordinal` stays in `src/utils/action-groups.ts`,** with Wild Shape's words' body (11th,
     12th and 13th, and 21st on), its doc "Such as 1st, 2nd, 3rd, 4th or 11th: a spell level, or
     any count". `wild-shape-words.ts` deletes its own (`:94-101`) and imports it. Its six
     importers don't change. No level a spell has (1 to 9) reads otherwise.
   - **`initials(name, none = '?')` in `src/utils/initials.ts`:** `return letters || none`, its doc
     "… `none` for a name with no letters, `?` unless said". `portrait.tsx:4` imports it from
     `@/utils/initials` and calls `initials(name, '')` (`:33`); `sheet-tiles/utils.ts` deletes its
     copy (`:16-27`), and its `firstLetter` import with it; `isShowingDeathSaves` stays there.
     `campaign-order.ts` deletes `initialsOf` (`:93-106`) and calls `initials(player, '')`
     (`:125`); its import (`:3`) takes `initials` in place of `firstLetter`, which only
     `initialsOf` read there (`:103`). `campaign-order.test.ts` drops `initialsOf` from its import
     (`:4`). The rows move to `src/utils/initials.test.ts`, new (Tests).
   - **`formatModifier` for `attackWords`:** `wild-shape-words.ts:232-235` becomes
     ``const hit = attack.toHit === null ? '' : ` ${formatModifier(attack.toHit)}` ``.
   - **`pause` from `@/utils/lifecycle`:** the route deletes its own (`route.ts:308-319`) and
     imports it.
   - **`isTaken` to `src/db/taken.ts`, new:** `export function isTaken(error: unknown): boolean`,
     its body as now, its doc "A key the database already holds: a second write of it made at once
     meets it (Prisma's P2002)." The three delete theirs (`characters.ts:143-146`,
     `cookbook.ts:148-150`, `notes.ts:345-348`) and import it. Each then reads `Prisma` in types
     alone (`characters.ts:22`; `cookbook.ts:115`, `:218`, `:274`, `:401-402`, `:490`, `:499`;
     `notes.ts:85`, `:98`), so its import becomes `import type` (`notes.ts:2-7`: `type Prisma` in
     its block). Their lowest common ancestor is `src/db`.
   - **`classesOf` and `pick` exported from `src/lib/sheet-html.ts`,** each gaining a doc line
     (`pick`: "The attributes of these names that it has."). `note-html.ts` deletes its own
     (`:123-132`) and adds them to its import from `@/lib/sheet-html` (`:3`).
   - **`rethrown` for the tray's words:** `tray-words.ts` deletes `thrownAgain` (`:638-643`),
     imports `rethrown` from `@/features/rolling/utils/local-rolls`, and calls it at `:631` and
     `:633`.
5. **Engulf in Flames' track** (`enchantments.integration.test.tsx`): after `:343`,
   `expect(flames.firstElementChild).toHaveClass('bg-primary')`; after `:356`,
   `expect(flames.firstElementChild).toHaveClass('bg-border')`. The track is the button's first
   and only child (`enchant-switch.tsx:74`).
6. **The lint reasons:** `use-sheet-roller.ts:165` and `:390` each become
   `// eslint-disable-next-line sonarjs/cognitive-complexity -- over 15; see ROADMAP item 162`,
   93 columns with its indent. No count in it, to go stale; ROADMAP item 162 says why and what
   would end it.

### Item 160: config and packages

1. **`.prettierignore`, new:** one comment line and `e2e/**/*.mjs`: "# The end-to-end suites and
   their scripts, written in another style (e2e/README.md), as ESLint leaves them out." The e2e's
   Markdown, shell scripts and SQL are left as they are.
2. **Tailwind's sources:** after `src/app/globals.css:1`,

   ```css
   /* Class names come from the app's code, not from the plans and notes written about it. */
   @source not "../../docs";
   @source not "../../**/*.md";
   ```

   in the file's own double quotes. Not `source("..")`, which would read `src` alone: that would
   drop `e2e/`, `public/` and the rest as well, wider than the item and harder to prove.

3. **`next.config.ts:34-43`,** the `images` block, goes. **`tsconfig.json:23`** goes, and `:22`
   ends without its comma.
4. **The packages and scripts:** `npm uninstall` with the twelve names, in the app's checkout, on
   Node 22 and npm 10 (`.nvmrc`, v22.22.1); then by hand in `package.json`: `db:seed` (`:9`) and
   `vercel-build:seed` (`:25`) go, `dev` (`:10`) becomes `TZ=UTC next dev`, and the `lint-staged`
   block (`:95-97`) goes. The lockfile is never edited by hand. `ts-node` stays, as Jest reads
   `jest.config.ts` through it, and so do `vercel-build` and `vercel-build:blank`.
5. **After it lands,** `npm ci` in every app worktree and the main checkout
   (`/home/user/sending-stone-player`, and each `/home/user/wt/b16/*/sending-stone-player`): a
   checkout's `node_modules` keeps the twelve otherwise, and tests that pass there could lean on
   one. The lander says so in its report; the documents pass says it in CHANGELOG's entry.

### v1.x item 4: default.env says 30 days

`default.env:20` becomes `# Optional session lifetime in seconds (defaults to 30 days)` and `:21`
`# AUTH_MAX_AGE=2592000`.

### Commits, in order

Each passes Jest and ESLint alone; the landing folds them so.

1. `fix(keys): an arrow with Alt, Ctrl or Cmd held is the browser's (item 152)`: `held-keys.ts`
   and its test, the six readers, the ten cases.
2. `refactor: exports read only where declared, no markup, one SaveOutcome (item 159)`.
3. `refactor: one copy of each small helper kept twice or more (item 159)`: `listed`, `ordinal`,
   `initials`, a signed modifier, `pause`, `isTaken`, `pick`, `classesOf` and `rethrown`, with
   `word-lists.test.ts`, `initials.test.ts` and `ordinal`'s rows.
4. `test(sheet): Engulf in Flames' track on and off (item 159)`.
5. `chore(lint): the roller's two suppressions say why (items 159 and 162)`.
6. `test(e2e): manualdice logs a timeout, transfers waits up to its 3 s (item 156)`.
7. `test(e2e): long-presses and the chat read waited for, step1, capital, same (item 156)`.
8. `chore: .prettierignore, Tailwind's sources, the image host and path alias gone (item 160)`.
9. `chore(deps): twelve packages, two scripts and --turbopack gone (item 160)`, with the
   lockfile.
10. `docs(env): a session lasts 30 days unless AUTH_MAX_AGE says (v1.x item 4)`.

### The module

Nothing.

## Protocol and older versions

Nothing sent or accepted changes, and `PROTOCOL.md` doesn't. Every module, older ones included,
is met as now: the e2e's skew runs this lane runs (`manualdice` `SKEW=031`, `transfers`
`SKEW=030`, `links` `SKEW=051`) keep their wants, the waits changed and manualdice's log being
the suites', not the module's. Item 152 is the page's alone.

## Calls made in planning

- **`modifierHeld` in a file of its own, `src/utils/held-keys.ts`.** Its readers are in
  `src/utils`, `src/components` and four features: the lowest common ancestor is `src`, so
  `src/utils`. Not in `arrows.ts` or `tab-keys.ts`, which the drag handle and the dice dialog
  would then import for one line, and not named for "modifier", which the app's utilities use for
  a roll's (`format-modifier.ts`, `dice-modifiers.ts`, `roll-modifiers.ts`).
- **The two guards written now read it too.** Six readers of one rule, "a key with Alt, Ctrl or
  Meta is the browser's"; the drag handle's and the dice dialog's tests already pin it, so the
  fold costs no test. Shift stays uncounted everywhere, as both have it.
- **The guard sits in the callers of `tabStep`, not in it:** `tabStep` reads a key; given the
  event, its tests by key would all change for one line in two callers.
- **One test in each of the ten,** as the item asks, each a loop over Alt, Ctrl and Meta with Left
  and Right (Up and Down in a list), reading `fireEvent.keyDown`'s answer as the theme's and the
  dice dialog's tests do. `held-keys.test.ts` pins the rule; the ten pin that each place reads it.
- **manualdice gets a log, not a fix.** The cause e2e/README.md gives can't happen, so `hello()`
  is left as it is: sorting by when a hello was sent would pick the record `findLast` picks now.
  The bound isn't raised past a retry's 11 s and more either: that would answer one candidate
  before a failure shows it, and the README says never to loosen a check. The log goes to the
  run's output on a timeout alone, as a `note -` line, and leaves the FAIL as it is. The race
  stays in e2e/README.md's known races, its cause reworded (Documents).
- **transfers waits for `woken`'s own condition,** not the whole check's: the whole could hold
  early on an empty `waited` and stop sooner than the old 1.5 s (item 156, above).
- **The long-press waits with the finger down,** as a person's finger stays until the menu shows;
  lifting first would end the press (`onPointerUp: cancel`, `press-menu.ts:85`). 5 s is the bound
  removals and givetake use. toasts' long-press (`toasts-e2e.mjs:614-622`) is left to batch 19,
  whose items change that suite; it hasn't failed.
- **The chat read by `sql` polled, 200 ms apart, for 10 s by the clock,** where sheet has no
  `until`: a loop of two lines rather than an import of `world-030.mjs`, whose import runs its
  own top-level awaits (`world-030.mjs:112`). A count of 50 waits would be 10 s only with reads
  that take no time; each read is a `psql` of its own. It reads the Gamemaster's message's
  `sentAt`, not `chatReadAt` before the click: the read the click saves is that time, and a change
  from before could be some other save.
- **uses' `same` moved up, its seventeen hand comparisons left.** Each would read the same, but
  item 156 asks only that the helper sit with the others; rewriting seventeen checks' expressions is
  more than it names.
- **The suites that don't import `world-030.mjs` keep their `capital` and `same`.** Importing it
  for a helper would run its top-level code in suites that build their world another way.
- **`listed` gets a file of its own** rather than staying in `roll-reasons.ts`, which doesn't read
  it: three more features would otherwise import a file of roll reasons for a list's words. Its
  name stays, the one three importers use.
- **`ordinal` stays where six import it,** with the general body: right for every count, and the
  same for every spell level.
- **One `initials`, with what to give for none.** The chat's avatar and the creature switcher want
  "?"; a portrait and a seat want nothing. A second parameter, not a second function; the rows of
  all three come to one colocated test (the app's CLAUDE.md, section 8), where now two are in other
  files' tests and the third has a test file of its own for one row.
- **`isTaken` in `src/db/taken.ts`,** not `src/utils`: it reads Prisma, and only `src/db` reads
  Prisma. No test of its own: each of the three files' tests already throws P2002 at it
  (`characters.test.ts:49-53`, `cookbook.test.ts:83`, `notes.test.ts:168`), and the mutation
  below shows all three read the one copy.
- **`pick` and `classesOf` stay in `sheet-html.ts`,** exported: `note-html.ts` imports from it
  already, and they serve both sanitizers. A file for two helpers of one line would be a third
  place to read.
- **`pause` from `lifecycle.ts`,** not the other way: it's exported and read by a hook there;
  the route's copy is private.
- **The test of Engulf in Flames' track reads the button's first child.** The track is
  `aria-hidden` with no role or name to find it by; `switch-track.test.tsx` reads it the same
  way.
- **The lint reasons carry no count.** "over 15; see ROADMAP item 162" stays true while the
  suppression is needed: once neither is, `reportUnusedDisableDirectives` says so.
- **Tailwind leaves out `docs/` and every Markdown file,** as the item says. `e2e/` stays read:
  its class names are the app's own, and leaving it out isn't asked.
- **The lockfile by `npm uninstall`.** Hand edits would leave entries no package needs, or miss
  one; npm decides which of the about 35 go.
- **default.env's example is 2592000,** what `30 * DAY` gives, so the note's example and the code's
  default agree.
- **Found, not raised:** the hit points field's Up and Down with a modifier held
  (`hit-points-field.tsx:47-53`), no browser's shortcut; manualdice's `character.updated` reads by
  `findLast` (`:469`, `:482`), no race known.

## Questions for the owner

None. Three of the sweep's finds were wrong at the head, and the plan follows the code:

- `src/utils/table-view.ts:41` imports `table.ts`' `SaveOutcome`, where the sweep had only
  `table.ts:650` read it; it moves to `sending-stone.ts`' with the rest.
- `rethrown` has a reader besides its own file, `use-sheet-roller.ts:27` and `:472`, where the
  sweep had it read only at `local-rolls.ts:179`; it stays exported where it is.
- manualdice's cause and remedy, which the owner took in with the rest: the sweep had `hello()`
  read an older hello whose fetch finished late as the latest, and would take the hello with the
  highest number instead, given as its fetch began (`e2e/manualdice-e2e.mjs:83`). The module posts
  one hello at a time and awaits each (`scripts/transport.mjs:478-523`), and the wrapper pushes a
  hello to `posted` before the module's fetch of it returns (`manualdice-e2e.mjs:99-101`), so
  `posted` is in the order sent already, and the highest number is the record `findLast` reads now.
  That sort would change nothing, so it isn't built: the plan logs what the wait saw when it times
  out instead (Calls made), and the race stays in e2e/README.md's known races, its cause reworded
  (Documents).

And one the sweep didn't name: `attacks-e2e.mjs:727`, a long-press that should open nothing,
passes `page.getByRole('menu')` today; the plan drops it, so the wait doesn't lengthen that press
(Risks).

## Tests

### Jest, colocated

- **`src/utils/held-keys.test.ts`** (new), five rows: nothing held, Alt, Ctrl, Meta, and Shift
  alone. Proved: with `modifierHeld` returning false, it fails, and so do the ten cases below,
  `sortable.test.tsx:156-164` and `dice-entry-dialog.test.tsx:503-514`; restored, all pass.
- **The ten cases,** one `it` each: "leaves an arrow with Alt, Ctrl or Cmd held to the browser
  (item 152)". Each focuses the chosen card or tab, fires Left and Right (Up and Down in a list)
  with each of the three held, and expects `fireEvent.keyDown` to answer true, the choice and
  focus unchanged, and no `onChoose` called: `theme-toggle.test.tsx` (after `:145`),
  `sheet-settings.test.tsx` (after `:438`, Roll results), `chip-row.test.tsx` (after `:131`),
  `profile-choice.test.tsx` (after `:60`), `use-picker.test.tsx` (a summoning's creatures, its own
  `it` beside `:2527`), `wild-shape.test.tsx` (forms, after `:513`; and Beasts, beside `:1082`, its
  first arrow test: a plain Down checks the next Beast, then the three held leave it),
  `creature-switcher.test.tsx` (after `:255`), `encounter-tabs.test.tsx` (after `:59`) and
  `note-editor.test.tsx` (after `:479`). Proved, each: with its guard taken away (the line in
  `arrows`, in each tab row's `onKeyDown`, in `onTabKey`), its case fails and the plain arrow
  cases beside it pass; restored, all pass. The seven radio groups' cases fail together on
  `arrows`' line.
- **`src/utils/word-lists.test.ts`** (new), five rows: none, one, two, three, and three with "or".
  Proved: with `listed` joining by ", " alone, it fails, and so do
  `feature-words.test.ts:311` and `:323`, `cookbook-dish-list.test.tsx:97-104`, and a test of each
  of `tray-words`', the character pane's and the use picker's words (the builder names the ones
  that fail); the hit dice's words fail in `hit-dice`'s test. Restored, all pass.
- **`ordinal`'s rows** (`action-groups.test.ts:538`): `[1, 2, 3, 4, 9]` grows to
  `[1, 2, 3, 4, 9, 11, 12, 13, 21, 22, 23, 111]`. Proved: with the old body, `[…][level] ?? 'th'`,
  back, the row fails at 21, 22 and 23 (it gives "21th"); restored, it passes. With `ordinal`
  returning `${level}` alone, `wild-shape-words.test.ts`' slots line fails too, which shows Wild
  Shape's words read the shared one.
- **`src/utils/initials.test.ts`** (new): `chat-log.test.tsx`' five rows (`:1162-1172`) move here,
  and `campaign-order.test.ts`' six (`:192-203`), as `initials(name, '')`; their `describe`s go,
  with `chat-log.test.tsx:5`'s import and `initialsOf` from `campaign-order.test.ts`' (`:4`), and
  `sheet-tiles/utils.test.ts` (one row, the same as the chat's "🐉 Ember") is deleted. Proved:
  with `initials` taking one word, not two, its rows fail, and so do `seatsOf`'s
  (`campaign-order.test.ts:217`, "AS") and a portrait's (`character-sheet.test.tsx:690`, "TO"),
  which shows the seats and the portrait read it; with `none` ignored for `'?'`, the empty name's
  row fails; restored, all pass.
- **A signed modifier, `pause`, `isTaken`, `pick` and `classesOf`, `rethrown`:** no new test;
  each copy kept is read by tests now, and a mutation of it fails a reader of the copy that went.
  `formatModifier` leaving out a positive's "+": a form's attack, "Bite +4 · 1d6 + 2"
  (`wild-shape.test.tsx:416-418`), fails beside `format-modifier.test.ts`. `pause` ignoring its
  signal: `route.test.ts:784-801`, "hands over nothing to a fetch given up on", fails.
  `isTaken` answering false: the P2002 cases of `characters.test.ts`, `cookbook.test.ts` and
  `notes.test.ts` fail. `classesOf` returning none: `note-html.test.ts`' secret sections
  (`:43-53`) fail beside `sheet-html`'s tests. `rethrown` answering false: the tray's "thrown
  again at the table" cases fail (`roll-tray.test.tsx`; the builder names them). Each restored,
  all pass.
- **Engulf in Flames' track:** proved with `<SwitchTrack on={!on} />` in `enchant-switch.tsx`:
  `enchantments.integration.test.tsx:329` fails at the new line after `:343`; restored, passes.
- **The exports, the dead helper and `SaveOutcome`** are proved by `tsc` and ESLint: a missed
  importer fails to compile. `normalizeIds`' four rows go with it.
- **The lint reasons:** with one suppression deleted, ESLint fails on `use-sheet-roller.ts` and
  names the count; with `--no-inline-config` on that file, it gives both counts, which the builder
  reports (32 and 19 by the sweep's count). Restored, ESLint passes.
- **Counts:** Jest grows by three suites (`held-keys`, `word-lists`, `initials`) and loses one
  (`sheet-tiles/utils`); by about fifteen tests (five, ten and five added; four of `normalizeIds`'
  and the sheet-tiles row gone; eleven rows moved). As built, with its fixes: four suites more,
  `sheet-tiles/portrait` too, and one fewer, and eighteen tests more. No document counts Jest.

### Config and packages (item 160)

- **Prettier.** Before: `npx prettier --check e2e/alone-e2e.mjs e2e/manualdice-e2e.mjs` warns on
  both and exits 1, and `npx prettier --file-info e2e/alone-e2e.mjs` says `"ignored": false`.
  After: the same check prints "All matched files use Prettier code style!" and exits 0, as
  Prettier 3.9.9 skips an ignored file under `--check` (`internal/legacy-cli.mjs:6617-6620`);
  `--file-info` says `"ignored": true` for both, and `false` for `e2e/README.md` and
  `src/app/globals.css`; and `npx prettier --check e2e/README.md` passes, as now.
- **Tailwind's classes.** Two `next build`s in the builder's worktree, with its lanes down
  (e2e/README.md:188, "Never rebuild while lanes are up"), before the e2e runs: one before item
  160's first commit, its built CSS copied out of `.next`, and one after its last, the build the
  e2e runs then serve. A `node -e` lists each build's class selectors from
  `.next/static/chunks/*.css`. Expected: `left-\[1\.125rem\]` gone, and nothing added. Any other
  class gone is listed by the builder, each with a `git grep -F` showing no file Tailwind still
  reads names it; one that such a file names means the change is wrong, and it stops.
- **The lockfile.** A `node -e` reading `package-lock.json`'s `packages` before and after: every
  entry kept at the `version` it had, none added, and the gone ones, about 35, named, each one of
  the twelve or reached only through them in the old graph.
- **`package.json`.** Its `scripts` as a `node -e` prints them: `db:seed` and `vercel-build:seed`
  gone, `dev` `TZ=UTC next dev`, and `vercel-build` and `vercel-build:blank` as they were; no
  `lint-staged` key. `git grep` finds none of the twelve in `package.json` or a config, and the
  lockfile has no `node_modules/` entry for any; `eslint-config-prettier` stays named there only
  as `eslint-plugin-prettier`'s optional peer, as now. `dev` isn't run: it would take :3000 from
  the lanes, and Next 16's guide gives Turbopack as its default (What happens now).
- **Then** `npm ci`, Jest, tsc, ESLint and `next build` pass at the lane's head, the image host
  and the alias gone with them: nothing compiles against `@/prisma/*`, and nothing renders
  `next/image`.

### The module harness

None: nothing in the module changes. The harness's counts in test/README.md are the module
lanes'.

### The e2e

**Proofs, each a fault made in a scratch copy of the suite** (the builder's worktree, never
committed), the fault's firing logged by a `note -` line, and where a check changes, run once
with the old and once with the new:

- **manualdice, plain, the log.** Two faults. First, `&& false` at the end of `:353`'s condition,
  which no hello can then meet: the wait times out at its 15 s, the `note -` line lists each hello
  so far with its `id`, times, status and `manualDice`, and `features()`, and the suite fails on
  the same "Timed out waiting for the hello saying players may, answered". A bound cut to 1 ms
  wouldn't do: `until` (`:44-50`) tests first, 100 ms apart, and throws only when a test fails
  past its end, so an unloaded hello can be answered by its second test, and no note prints.
  Second, a `foundryContext.route` on the events URL the module posts to that holds the first
  hello after `before` 11 s, past the module's 10 s (`TIMEOUT`): the module gives it up, the page
  aborts it, and the module sends it again 1 s on (`RETRY_DELAYS[0]`), unheld. Run once with the
  bound as it is: the builder reports whether the wait times out and, if not, when it ended (the
  resend and the hellos queued behind it can bring it to between 11.5 and 12.5 s, inside the 15).
  Run again with the bound cut to 10_500, past the give-up at 10 s and short of the resend at
  11 s: the wait times out, and the note lists the hello given up, in `givenUp` with its `error`,
  and no resend yet; its `startedAt` and `endedAt` show where in that second the wait ended. That
  is candidate one tried, reported, and acted on by no change in this lane. Without a fault the
  suite passes and prints no note.
- **transfers, `DND5E6=1`.** The fault: a wrapper outside the one at `:51-59` holds every fetch for
  commands the module makes after `switchedAt` until 2 s after the hello's answer, before
  `fetchStarts` stamps it. Old: at 1.5 s no fetch has begun since the switch; `:300` fails. New:
  the fetch begins at 2 s, inside the window; it passes. Held to 4 s instead, both fail, so the
  wait ends at the window and lets nothing later through.
- **The long-press menus, sheet `X=1` and rolling plain.** The fault, an init script on the page:
  a pointer-down in capture flags the event's turn (cleared by a `setTimeout` of 0, after the
  whole dispatch), a `setTimeout` of 500 ms set while flagged is set for 900 ms, and a trusted
  `contextmenu` is stopped in capture, so the menu opens at 900 ms (the builder first logs whether
  Chrome sends a `contextmenu` on the held touch at all). Old: the menu isn't open at 750 ms;
  sheet's `:214` fails, and rolling's check on `held` at `:494`. New: the menu shows at 900 ms, with
  the finger down; both pass, and sheet's position check after it (`:215-217`) too. With the timer
  stretched to 10 s, the new check fails, so a menu that never opens still fails. favorites,
  attacks and links run the same lines, and are run at their wants.
- **sheet's chat read, `X=1`.** The fault: a `page.route` that holds every POST with a
  `Next-Action` header from the Chat button's click on. Held until the check has been read (the
  scratch copy lets them go in a `finally` around it, so a failing check lets them go too): the
  old check passes, the epoch saved on the first visit being enough, and the new one fails, its
  wait over at 10 s by the clock with the click's read still held, so the new check reads the
  click's read and its bound holds whatever the machine's load. Held 1.5 s: the new condition
  read once after the old 800 ms fails, and the new wait passes. Without the fault both pass.
- **step1's line, and capital and same:** no fault; the line waited for nothing, and the imports
  are the same functions. `node --check` on each changed suite, and a read that each imports what
  it now uses; the runs below.

**Runs, each at its want in `e2e/regress.sh`, `RETRY=0`, in lanes once the machine is quiet:**
manualdice 29 (`:102`) and 18 `SKEW=031` (`:103`); transfers 79 (`:160`), 83 `DND5E6=1` (`:161`)
and 10 `SKEW=030` (`:162`); step1 36 `X=1` (`:27`); sheet 77 `X=1` (`:28`); favorites 59 `X=1`
(`:40`); attacks 84 (`:53`) and 86 `MIDI=1` (`:54`); links 126 (`:84`), 143 `MIDI=1` (`:85`) and
11 `SKEW=051` (`:86`); rolling 45 (`:90`) and 47 `MIDI=1` (`:91`); and, for the helpers' imports,
one plain run of each: alone 126 (`:208`), companions 146 (`:199`), constant 24 (`:358`), endturn
73 (`:219`), favoriting 130 (`:245`), laterdice 27 (`:126`), typed 160 (`:109`), uses 196
(`:71`), and quiet 26 (`:347`), alone (`solo`). Twenty-four runs; the batch's whole regress meets
the rest. **No suite, want, run or skew run changes:** e2e/README.md keeps 63 suites and 150
runs. A FAIL on one of the races this lane doesn't touch (companions `DND5E6=1`, toasts' T7) is
rerun alone with `ONLY=name`, never loosened.

## Documents

- **CHANGELOG.md, `## v0.60.0-rc`** (merged with the other areas' entries in the documents pass):
  - **Fixes:** "**Alt, Ctrl or Cmd with an arrow key is the browser's.** On a choice of one, the
    theme's Light, Dark and System, the cog's Roll results, a row of chips or a cast's profiles in
    the use picker, a summoning's creatures, or Wild Shape's forms and Beasts, and on a row of
    tabs, the creatures above a sheet, the Combat tab's encounters or a note's Write and Preview,
    an arrow held with Alt, Ctrl or Cmd no longer moves the choice: the browser does what it does
    with it, so Alt+Left goes Back in Chrome on Windows and Linux. The plain arrows move as
    before. (app, item 152)"
  - **Maintenance:**
    - **End-to-end checks.** "transfers waits for a fetch for commands up to the 3 s its check
      names, not a fixed 1.5 s; sheet, favorites, attacks, links and rolling wait for a
      long-press's menu with the finger down, 5 s at most, where each read it once; sheet waits
      up to 10 s for the read the click on Chat saves, and checks that it reaches the newest
      message, where it read only that some read was saved, which the first visit already was;
      manualdice, whose known race's cause isn't known, logs each hello it sent, with when it
      began and ended, its answer and what it says, and the campaign's features, when its wait
      for the hello times out; step1's wait that waited for nothing goes; and the suites that
      import `world-030.mjs` use its `capital` and `same`. No check's words, want or count
      changes: 63 suites, 150 runs. (app, item 156)"
    - **Refactors.** "Fourteen exports read only in their own file aren't exported, and the Jest
      kit's `markup`, called by nothing, goes with `normalizeIds`; `src/types/table.ts`' second
      `SaveOutcome` gives way to `src/types/sending-stone.ts`'. One copy is kept of each small
      helper written more than once: `listed`, now in `src/utils/word-lists.ts`, for the feature
      words, the cookbook's eaters and the hit dice; `ordinal` (`src/utils/action-groups.ts`),
      right past 20 now, for Wild Shape's words; `initials` (`src/utils/initials.ts`), told what
      to give for a name with no letters, for a portrait and a campaign's seats; `formatModifier`
      for a form's attack; `pause` (`src/utils/lifecycle.ts`) for the commands route; `isTaken`,
      now `src/db/taken.ts`, for characters, the cookbook and notes; `pick` and `classesOf`
      (`src/lib/sheet-html.ts`) for a note's HTML; and `rethrown` for the tray's words. The roller's
      two `sonarjs/cognitive-complexity` suppressions say why they stand, and point at ROADMAP
      item 162. (app, item 159)"
    - **Jest tests.** "`held-keys.test.ts`, new, pins which keys are held, and each radio group and
      row of tabs, ten, an arrow with Alt, Ctrl or Cmd left to the browser (item 152);
      `word-lists.test.ts`, new, pins `listed`, and `initials.test.ts`, new, takes `initials`' rows
      from the chat log's and campaign-order's tests; `ordinal` gains rows past 10; and Engulf in
      Flames' track is pinned on and off with its switch (item 159). (app, items 152 and 159)"
    - **Packages and config.** "Twelve packages nothing imported or ran are dropped:
      `@hookform/resolvers`, `@types/js-cookie`, `@types/lodash`, `@vercel/analytics`,
      `@vercel/speed-insights`, `eslint-config-prettier`, `lint-staged` with its block, `lodash`,
      `node-mocks-http`, `react-hook-form`, `tailwind-scrollbar` and `ts-jest`; so are the
      `db:seed` and `vercel-build:seed` scripts, which ran a seed file that isn't there, and
      `dev`'s `--turbopack`, Next 16's default. `next.config.ts`' image host and `tsconfig.json`'s
      `@/prisma/*` alias, both unused, go; Tailwind reads no class names from `docs/` or the
      Markdown; and `.prettierignore` leaves out the e2e's scripts. Run `npm ci` after pulling.
      (app, item 160)"
    - **default.env's session lifetime.** "Its note says a session lasts 30 days unless
      `AUTH_MAX_AGE` says otherwise, as `src/auth-session.ts` has it, with 2592000 as its example,
      not 7 days and 604800. (app, v1.x item 4 when it was built)"
    - **ROADMAP kept current** (the batch's one entry, the documents pass's): items 156, 159, 160
      and 162 filed under "Found while building Batch 16", beside `module-tidy`'s.
- **ROADMAP.md:**
  - Item 152's text (`:1146-1153`) gives way to "Item 152, a radio group's arrow keys with a
    modifier held, left to the browser on every radio group and row of tabs, is done, in
    [CHANGELOG.md](CHANGELOG.md)'s v0.60.0.", under "Found while building Batch 15".
  - Under "Found while building Batch 16" (new, after item 153), the four entries of
    [app-tidy-roadmap.md](app-tidy-roadmap.md) by number among `module-tidy`'s. Once both lanes
    land, the seven entries from 155 to 161, this lane's 156, 159 and 160 and `module-tidy`'s four,
    give way to one done line, written in the pass for both lanes, not by either, as batch 15's 141
    to 143 stand (`:1082-1085`), and as `module-tidy.md` drafts it: "Items 155 to 161, the module
    harness's fixed waits and clock races left after items 94 and 125, the e2e's races and fixed
    waits, the dnd5e release tags typed by hand outside `test/pins.env`, the module's small rules
    kept in several copies, the app's unused exports and copies, the app's config and packages,
    and `module.zip` shipping the contributors' `CLAUDE.md`, are done, in
    [CHANGELOG.md](CHANGELOG.md)'s v0.60.0." Items 154 and 162, in no batch, stay as they are, on
    either side of it.
  - Batch 16's entry (`:635-641`) names items 152, 156, 159 and 160 and v1.x item 4, set on
    2026-12-09, on the owner's word; marked done once every area lands.
  - v1.x item 4 (`:1189-1192`) goes and the list is numbered again (CHANGELOG.md:19-20):
    `:706-707` becomes "Items 87 and 88, default.env's session lifetime and a session in daily use
    likely to end 30 days after its cookie was last set, moved to v1.x on 2026-11-27, as its items
    4 and 5; item 87 is done, in [CHANGELOG.md](CHANGELOG.md)'s v0.60.0, and item 88 is v1.x's
    item 4 since."; `:806` "Item 105, the quick wins, moved to v1.x on 2026-11-27, as its item 6,
    its item 5 since v0.60.0."; and `:818`'s "item 105, v1.x's item 6" becomes "v1.x's item 5".
  - The v0.60 section's checks: one (To check at the table). Known limits: nothing.
- **e2e/README.md** ("Things to know", `:186-`):
  - "A known race" (`:194-196`) stays, with its manualdice row, whose cause is reworded: "the
    wait for the hello saying players may, after the switch is saved, timed out at 15 s. `hello()`
    reads the hello sent last, as the module posts one at a time, so a stale hello isn't the
    cause, and the cause isn't known. Since v0.60.0 (item 156) a timeout logs each hello's id,
    when it began and ended, its status and `manualDice`, and the campaign's features, as a
    `note -` line: read it, and file what it shows." Its paragraph (`:198-199`) stays as it is.
  - "Three known load races" (`:201`) becomes "Two", its transfers row (`:202-205`) gone.
  - "Moments the suites had wrong under load" gains: "A long-press's menu opens from the page's
    own 500 ms timer, later under load (v0.60.0, item 156): sheet, favorites, attacks, links and
    rolling hold the finger down until it shows, or 5 s on, before reading it, as removals and
    givetake already did; and sheet waits up to 10 s for the chat read the page saves from an
    effect, by a Server Action, and reads the one the click on Chat saves, not the epoch its first
    visit saved."
  - Its counts, 63 suites and 150 runs (`:4-5`), stay.
- **docs/plans/batch-16/README.md:327-328** ("Known races left") named transfers' as staying,
  which this lane changes, and manualdice's, which stays. The batch's README is amended with this
  plan: transfers' race under `DND5E6=1` is this lane's, and manualdice's stays.
- **README.md, CLAUDE.md, AGENTS.md, PROTOCOL.md, the module's documents:** nothing. README.md:136
  names `npm run vercel-build`, which stays.

## To check at the table

One, light: in Chrome on Windows or Linux, on a character's cog, focus Roll results' chosen choice,
press Alt+Left: the browser goes Back and the choice stays. Jest shows the key isn't prevented;
what the browser does with it is the browser's, and item 152 says it wasn't tried.

## Risks

- **A key the app needs with a modifier.** None of the ten reads one now on purpose: their tests
  fire plain keys only. If a player used Ctrl+Arrow to move a choice, it stops; Ctrl+Left and
  Ctrl+Right move by word in text, not on a radio.
- **The fold of the two guards.** `use-sortable-drag.ts`' condition keeps `disabled` and
  `cancel.current` first; a builder who reorders it changes nothing, as each is a plain read.
- **manualdice's log.** `posted`'s records gain `id`, `startedAt` and `endedAt`; its readers
  (`:198`, `:203`, `:206`, `:391-392`, `:469`, `:482`) read named fields and see what they see
  now. `givenUp` is read by the `.catch` alone. The log's `sort` is on a copy, never on `posted`.
  The `.catch` throws the error it was given, so a timeout fails as it does now.
- **manualdice's race stays.** Until a failure's log shows the cause, it can fail a pass as
  before; it's rerun alone, as e2e/README.md says, and its note filed.
- **transfers' bound.** `until` polls every 100 ms; the predicate is `woken`'s own, so a fetch
  begun at 3.05 s neither ends the wait as found nor counts. With the answer already 3 s old, the
  bound is 0 and the check reads at once.
- **The long-press waits lengthen a held touch** only while the menu hasn't shown; where it shows
  by 750 ms, as it does unloaded, `waitFor` returns at once and the touch is as long as now. The
  menu is placed by floating-ui as it mounts, in the same turn, so sheet's position check reads it
  placed; the proof's late menu reads it too.
- **`attacks-e2e.mjs:727`.** Passing a menu there would hold the finger 5 s and wait for nothing;
  the plan passes none. A builder who misses it adds 5 s and a longer touch to a negative check.
- **The chat read's `sql`** runs `psql` about every 200 ms for 10 s at most, some 50 times; each is
  short, as sheet's other reads are, and a slow one means fewer reads, not a longer loop, which ends
  one wait and one read past its 10 s at the most. It reads `m-gm` in `chat_message` by its
  `messageId` and its campaign, which the check at `:253` has seen reach the app. The page saves
  that message's `sentAt` itself, in the past by then, so the clamp to now leaves it (What happens
  now) and `>=` meets it exactly. A stand-in whose `timestamp` were ahead of the app's clock would
  be saved as now and fail it; the two share the machine's clock.
- **Tailwind's `@source not`** with a glob in 4.3.3: the class diff of the two builds proves it
  (Tests, Config and packages). If more than `left-[1.125rem]` goes, each class that went must be
  named in no file Tailwind still reads (the builder lists them); one named there means the change
  is wrong, and it stops.
- **The lockfile.** `npm uninstall` may move a kept package's resolved version where the tree is
  reshaped. The node diff of the lockfile's `packages` shows it (Tests): every kept entry at the
  version it had, the gone ones exactly what the twelve alone needed (about 35). Then `npm ci`,
  Jest, tsc, ESLint and `next build` pass.
- **A worktree not given `npm ci`** keeps the twelve in its `node_modules`, and a test there could
  import one and pass. The lander runs `npm ci` in each, and the final checks run in a checkout
  that has.
- **`--turbopack` gone from `dev`:** Next 16's default is Turbopack; the e2e and the deploy run
  `next build` and `next start`, which never had it.
- **The image host gone:** nothing renders `next/image`, so no image's URL is refused.
- **`initials` with a second parameter:** a caller that leaves it out gets "?" as now; the portrait
  and the seats pass "" and draw nothing, as now.
- **`ordinal` past 20** now reads "21st"; no spell level reaches 21, and Wild Shape's words read
  it as they read their own.

## Overlaps with the other areas

- **`imports` (module only):** it changes module scripts and its harness, un-exporting 98 names,
  and its sweep reads the e2e's imports of module scripts. This lane adds or drops no import of a
  module script in the e2e, and touches no module file: no line shared. It waits for `imports` to
  land only so its e2e runs have a quiet machine.
- **`module-tidy` (items 155, 157, 158 and 161, and the echo header; module, plus one app commit
  for `e2e/env.sh`):** no file shared; this lane doesn't touch `e2e/env.sh`. The two run at once,
  as step 4. The e2e reaches the module's `test/fvtt` through `e2e/fvtt`, so whichever lands
  second runs its e2e on the other's stand-ins; this lane's runs are on the module as landed when
  they run. Whichever lands second also needs `npm ci` in the app, for this lane's lockfile.
- **The documents pass:** CHANGELOG.md's `## v0.60.0-rc` (Fixes; Maintenance's End-to-end checks,
  Refactors, Jest tests, Packages and config, default.env, ROADMAP kept current), ROADMAP.md's
  done lines, batch 16's entry, the new heading's entries with `module-tidy`'s, v1.x's numbers, and
  e2e/README.md's rows, written there, not by this lane's builder. ROADMAP's stale "week of
  2026-11-30" passage (`:587-588`) is the documents pass's.
- **Batch 19 (items 147 and 148, the toasts):** `toasts-e2e.mjs`' long-press (`:614-622`) is left
  to it.

## Size

**M.** One new rule in one small file, with its test and its ten readers' cases; four more small
files (`word-lists.ts`, `taken.ts`, and the tests of `listed` and `initials`); one-line changes
in about thirty files; seventeen e2e suites edited by a few lines each, six of them with real
waits and manualdice with its log; a lockfile regenerated. The time is in the proofs: about a
dozen Jest mutations, the e2e's faults (manualdice's two, transfers, the long-press in two
suites, the chat read's two holds), two `next build`s for the class diff, with the lanes down
and before the e2e, and twenty-four e2e runs, in lanes, after `imports` lands.
