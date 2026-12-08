# Batch 15: focus and the picker (items 109, 110, 119, 123, 131 to 133, 140 to 143, 145, 146, 151)

Planned on 2026-12-03 (Eastern), from the app at 88bf39b and the module at e14ac92, both on
`claude/dazzling-dirac-m8cq54`, started again from each one's main once batch 14 (module 0.58.0)
was merged and released. Work starts the week of 2026-12-07, from this plan. Its sixth area,
`device` (item 140), joined on 2026-12-07, and was planned that day from the app at 1256397. Six
items found building it, 141 to 143, 145, 146 and 151, joined on 2026-12-08, once its six areas had
landed (the app at 552af1a, the module at 8c431c1), in three areas of their own: `level` changes the
module, and `keys` and `checks` are the app's alone, all shipping in module 0.59.0 with its app.
[fixes.md](fixes.md) is their plan, and the rest of this file plans the first six areas.

**The items, as you set them:**

- On 2026-11-30, items 109, 110 and 119, "focus and the picker": a toast over the control that has
  focus; focus lost when a favorite's move isn't made; the picker saying nothing of who can't be
  ticked.
- On 2026-12-03, in the morning, "add 123,131, 132 to batch 15": the picker's chip rows and the
  arrow keys; a feature's spell-slot way at a higher level; transformations with a choice from the
  app.
- On 2026-12-03, later, "add 133 to batch 15 and begin planning batch 15": a spell's card from Wild
  Shape after the return.
- On 2026-12-07, item 140, which you asked for that day and then put in this batch (device-Q3,
  "Join batch 15"): a public device's sign-in, so that "it keeps asking for a login and it does not
  auto log them in".
- On 2026-12-08, "add 145, 146, 142, 143, 151 and 141 to batch 15", aiming "to get the fixes going
  into batch 15 done by this evening": the theme's and Roll results' arrow keys; two flaws of the
  checks' own, in `cookbook` and `companionsaves`; the slot a fixed spell level spends; and Jest's
  waits and casts, Bardic Inspiration's and a transformation's.

**Your earlier answers stand.** Placement of a summoned creature stays with the Gamemaster, from the
card. The player chooses a summoning's creature from the campaign's "Summoned creatures come from"
(summons-Q1 B, summons-Q3). A feature's row leads with the way that spends a counted use (uses-Q2
A), and Use spends what the item names (uses-Q3 A). Only a transformation into one set creature,
not by Challenge Rating and not under Midi-QOL, is used from the app as it is (uses-Q1 A):
transform-Q1 A widens that under Midi-QOL. At 0 hit points or Incapacitated every concentration
on a form ends (wildshape-Q2 b).

**What ships.** Three areas change the module (`slots`, `transform`, `card`), so the batch ships as
module 0.59.0 with its app, under CHANGELOG's `## v0.59.0-rc`. `focus`, `picker` and `device` are
the app's alone and ship with it. `PROTOCOL_VERSION` stays 2.

**The plans.** Each area's plan is beside this file: [focus.md](focus.md), [picker.md](picker.md),
[slots.md](slots.md), [transform.md](transform.md), [card.md](card.md) and [device.md](device.md).
Each was written, reviewed and corrected, then made to agree with the others here: `device`'s on
2026-12-07, once the picker had landed. Where a plan names the order areas land in, it's this
file's.

## The areas

| Area      | Items    | Repositories               | Size | Owner questions            |
| --------- | -------- | -------------------------- | ---- | -------------------------- |
| focus     | 109, 110 | app                        | M    | focus-Q1 to focus-Q4       |
| picker    | 119, 123 | app                        | M    | picker-Q1, picker-Q2       |
| slots     | 131      | module and app             | M    | slots-Q1, slots-Q2         |
| transform | 132      | module and app             | L    | transform-Q1, transform-Q2 |
| card      | 133      | module, with the app's e2e | M    | none                       |
| device    | 140      | app                        | S    | device-Q1 to device-Q4     |

## Order of work

Every area runs e2e suites, and the three with module code run the harness, so every lane is heavy:
two at once is the most. Three steps, one after another:

1. **`picker` and `card`, at once.** The picker goes first because `slots` and `transform` build on
   its rows: `ChipRow` drawn from data as a radio group, `ProfileChoice` with the arrows,
   `poolChips` as the chip's one rule, and `untargeted` on `Whom`. `card` shares no file with it.
   It goes now as it stands alone and is small, so its module entries (a script in LAYERS, its
   PROTOCOL.md lines, test/README.md's `dice-core.mjs` row, section 11g of
   `test/fvtt/wildshape.mjs`) are in before the two larger module areas build beside them.
2. **`slots` and `focus`, at once.** `slots` builds on the picker's rows, and goes before
   `transform` as the smaller of the two areas that share the module's use path. `focus` shares no
   code with any area. `toasts` is a solo suite (`e2e/lanes/lanes.conf:11`): `focus` runs it only
   while `slots` has no harness or e2e running.
3. **`transform` and `device`, at once.** `transform` is the largest area, built on the picker's
   rows and `untargeted`, and on `slots`' reader, sheet options and `prepareUse`. `device` is small
   and the app's alone, and shares no code with it. It runs no module harness, so `transform`'s
   four new harness runs are the step's only harness work. Its e2e (`signin`, `help` and the
   others that open `/login`) takes the machine's one lock, as every lane's e2e does, so it never
   runs beside `transform`'s three new e2e parts and new skew run. `device` lands whenever it's
   ready, before or after `transform`.

Then the documents pass, then the final checks. Within a step the two areas land one at a time,
and the second is landed on top of the first, merging it in where they meet: they share only other
entries of the same files (Help's constants, `e2e/regress.sh`; `transform` and `device` also
`e2e/README.md` and `e2e/lanes/lanes.conf`). Each area builds in its own worktrees of both
repositories; an app-only area runs its e2e against the module's branch as landed.

### Files two areas change

- **The use picker** (`src/features/sheet/components/use-picker/`: `chip-row.tsx`, `chip.tsx`,
  `profile-choice.tsx`, `choices.tsx`, `utils.ts`, `types.ts`, `use-choices.ts`, and their tests):
  `picker` first. `slots` then labels the pools row by `poolRow` and gives `poolChips` the row's
  `least`, with no rule of its own (slots.md, the app's steps 6 to 8). `transform` then draws Form
  through `ProfileChoice` and Creature through `SummonCreatureRow`, and under Midi-QOL holds Cast
  on the picker's `untargeted`.
- **`character-pane.tsx`:** `picker` (passes `targetless`), then `transform` (`readCreatures` for a
  transformation).
- **`src/features/help/constants.ts`:** each area its own entry, in landing order: `picker`'s
  Attacks (`:41`); `slots`' Spells and features (`:49`) and its recent-module list (`:304`);
  `focus`'s Roll results (`:218`); `transform`'s transformations (`:52-53`); and, before or after
  `transform`'s, `device`'s new last section, Signing in and out, with the count in the list's
  header (`:26`). Its test, `constants.test.ts`, gains a case from `slots` and one from `device`.
  The help panel's own list of sections, its test, help-e2e's list and the count of each
  section's parts in `utils.test.ts` are `device`'s alone.
- **The sheet's types, schemas, constants and the server's checks** (`src/types/sending-stone.ts`,
  `src/schemas/sending-stone.ts`, `src/constants/sending-stone.ts`, `src/constants/features.ts`,
  `src/utils/requests/checks.ts`, `src/app/api/events/route.test.ts`, the routes' golden
  snapshot): `slots`, then `transform`, `featureSlots` before `transforms` in `FEATURES` and in
  both answer bodies of the snapshot.
- **`action-entry/utils.ts`:** `slots` (`viewOf`, `slotNote`), then `transform` (`finishingOf`).
- **The module's use path** (`sheet-rolls.mjs`'s `tablingSheet` and `describeUse`, `sheet.mjs`'s
  `characterSheet`, `character-sync.mjs`'s readers and `seatSheet`, `creature-sync.mjs`,
  `commands.mjs`'s `noteListenerFeatures`, `command-uses.mjs`'s `runUseCommand` and `prepareUse`):
  `slots`, then `transform`, each its own reader and option beside `inFoundry`'s.
- **LAYERS** (`test/import-layers.mjs`): `card` (`wild-shape-cards.mjs`, Sheets), `slots`
  (`feature-slots.mjs`, Ground), `transform` (`sheet-transform.mjs`, Sheets;
  `command-transform.mjs`, Commands).
- **The stand-ins** (`test/fvtt/`, which the app's e2e imports too): `card`'s `dice-core.mjs`;
  `slots`' `activity5e.mjs` (`canScale`) and `summons.mjs` (Wild Companion); `transform`'s
  `transform5e.mjs`, `midi-fake.mjs` and `activity5e.mjs`. Each landing runs the whole harness and
  the e2e suites its stand-ins reach; `transform`'s runs `wildshape` again, as 11g runs on its
  stand-ins.
- **`test/fvtt/wildshape.mjs`:** `card` (11g), then `transform` (U28's label).
- **The harness's counts** (`test/harness-all.sh`, test/README.md): `card` a comment and the
  `dice-core.mjs` row; `slots` four runs after `in-foundry`'s, 56 harnesses and 139 runs;
  `transform` four more after those, 57 and 143.
- **`e2e/uses-e2e.mjs` and its wants:** `picker` (lookups as `radiogroup`, two checks), then `slots`
  (Wild Companion as dnd5e has it, its slot way), then `transform` (Shape of the Wolf under
  `MIDI=1`).
- **`e2e/summons-e2e.mjs` and its wants:** `picker` (lookups, part 7's walk), then `transform`
  (parts 10 to 12, and `SKEW=058`).
- **`e2e/wildshape-e2e.mjs`:** `card`; `transform` runs it again.
- **`e2e/regress.sh`:** each area its suites' wants and comments, in landing order; `transform`
  adds the 150th run and `e2e/skew.conf`'s 058 line; `device` changes `signin`'s alone.
- **`e2e/README.md` and `e2e/lanes/lanes.conf`:** `transform` the count of runs (`:5`) and the
  summons lane's time; `device` signin's sessions (`:48-49`) and its time, which grows by part 7's
  10 s wait at least (Better Auth's limit on sign-in, device.md's e2e).
- **PROTOCOL.md:** `card`, then `slots`, then `transform`: each "Since module 0.59.0" where its
  thing is described, and its entries under "Additions within protocol 2" in that order, after
  module 0.58.0's. The answer's `features` row (`:24`) gains `featureSlots`, then `transforms`.
- **The other documents, in the documents pass:** the module's README.md Layout (a row each for
  `card`'s and `slots`' scripts, two for `transform`'s and the rows it widens) and its CLAUDE.md
  §2 (`slots` layer 1's words, `card` layer 4's, `transform` layers 4 and 6); the app's README.md
  v0.59.0 row, one row for `slots`, `transform` and `card` together.
- **CHANGELOG.md and ROADMAP.md, in the documents pass:** every area's entries. `device`'s are a
  Features entry and a Maintenance entry, two Known limits, its table checks and item 140's done
  line; the item itself is filed already.

**The documents.** CHANGELOG.md, ROADMAP.md, both README.md and PROTOCOL.md's own prose are written
in one documents pass at the end, as in batch 14, from each plan's Documents section. A lane leaves
them but for what its code needs beside it: a new module script's line in LAYERS, which the guard
needs, and the PROTOCOL.md lines for what it sends or takes, which the module's CLAUDE.md asks for
with the change and the pass makes whole. Each lane keeps test/README.md's and e2e/README.md's
counts true as it changes the runs. The new ROADMAP items, under "Found while planning Batch 15",
are numbered from 141 in landing order: batch 14's merged pull requests name a 138, since folded
into item 125; 139 is what you asked for on 2026-12-05, in no batch; and 140 is `device`'s, which
you asked for on 2026-12-07, filed with its plan.

## Protocol and older versions

`focus`, `picker` and `device` send and take nothing new. Nothing here is what a listener must
adapt to, so `PROTOCOL_VERSION` stays 2. Every addition is "Since module 0.59.0".

- **`slots`: `featureSlots`, both ways.** The app answers `"featureSlots": 1`. To such an app, an
  activity of anything but a spell with one spell-slot target spending 1 or more carries
  `spellSlot`, `{ level, amount, levels? }`, in a character's, a form's and a companion's sheet,
  all sent again as a heartbeat's answer turns it on or off. From such an app, a `use`'s `slot` on
  that activity, `spell<N>` at one of its levels, is spent at that level; any other is refused
  `"slot"`, nothing spent. The hello's own `features` don't change: the field is the module's word
  that it takes the slot, as `inFoundry` is.
  - An older app never answers it: it's sent no `spellSlot`, byte for byte as before, and a `slot`
    on a feature is ignored (it sends none).
  - This app with a module before 0.59.0 gets no `spellSlot`: no note, no row, no server check.
    Wild Companion is as in v0.58.0.
- **`transform`: `transforms`, both ways.** The app answers `"transforms": 1`, and the hello says
  `rolls.transforms: true`, as it says `summons` (no app reads either). To such an app, a
  transformation with a choice (by Challenge Rating, or into one of several set creatures, and
  Midi-QOL's own) is a use of `type` `"transform"` with a `transform` block,
  `{ profiles, choosable?, atOnce? }`, no longer `inFoundry`. A `use` may carry `transform`,
  `{ profile, creature? }`, refused `"activity"`, `"creature"`, `"target"`, `"scene"` or
  `"invalid"` as transform.md lists. `summonCreatures` lists a transformation's creatures too, `cr`
  `null` for no limit. The card carries the module's flag and line; Shift-click on its Transform
  opens dnd5e's browser.
  - An older app never answers it: no `transform`, transformations as in 0.58.0, and a
    transformation's ids in a listing refused `"activity"`.
  - This app with module 0.58.0 gets no `transform` and sends none: rows as now, "Used in Foundry"
    or 0.58.0's Use. The new `SKEW=058` run pins it. Older modules, back to 0.22.0, as today.
- **`card`: no gate.** On the bridge, as a Wild Shape form is deleted, the form's chat cards of the
  druid's own items are pointed at her copy: dnd5e's item and activity uuids, the speaker's actor,
  and the use's `usage.actor` but under Midi-QOL. Each is sent again as `chat.message.updated`,
  which every app reads. Nothing new is sent or taken, so no feature gates it.
  - An older app reads the update as any, and its Damage for a use made as the beast rolls after
    the return: it sends the same command.
  - This app with a module before 0.59.0: as now, that Damage is refused and the card's buttons
    don't find the spell.

## Tests the batch adds

### The module harness

test/README.md's "55 harnesses, 135 runs" becomes "57 harnesses, 143 runs".

- **`slots`:** new `test/fvtt/feature-slots.mjs`, cases S1 to S11 and Midi-QOL's, four runs after
  `in-foundry`'s. `activity5e.mjs`'s `canScale` set as dnd5e's, after running again the harnesses
  it reaches (none expected to move). `summons.mjs`'s Wild Companion as dnd5e has it.
- **`transform`:** new `test/fvtt/transforms.mjs`, T1 to T9, four runs after `slots`'.
  `transform5e.mjs` gains dnd5e's card's Transform, a `queryActor` a harness answers, Midi's
  `_finalizeUsage` and `transformActor`, Shift-click, and Polymorph and Shapes of the Pack.
  `wildshape.mjs`'s U28 reads the setting's new label.
- **`card`:** `wildshape.mjs`'s section 11g, six rows in its three runs, each run's oks up by six
  (45 to 51, 52 to 58, 20 to 26). `dice-core.mjs` gains `ChatMessage.updateDocuments`, and reads a
  speaker again where it changes.
- **`focus`, `picker` and `device`:** none.
- The import guard reads the four new scripts in LAYERS, and `transform`'s move into
  `pack-creatures.mjs`.

### The e2e

e2e/README.md's "63 suites, 149 runs" becomes "63 suites, 150 runs": `transform`'s
`summons SKEW=058`, against module 0.58.0, its `e2e/skew.conf` line pinning the v0.58.0 tag's
commit. No new suite. Wants in `e2e/regress.sh`, those "as built" set by the lane:

- `toasts` 149 to 153.
- `favoriting` 123 to 130, and `DND5E6=1` 89 to 96. `SKEW=036` 9 and `SKEW=046` 6 stay.
- `uses` 187 to 189 (`picker`), then about 7 more (`slots`), as built. `MIDI=1` 185 to 187, about 7
  more, and `transform`'s turned checks of Shape of the Wolf, as built. `SKEW=042` 139 to 141.
- `summons` 54 to 55 in each of its three runs (`picker`), then `transform`'s parts 10 to 12, as
  built. `SKEW=053` 5 and `SKEW=057` 36 to 37, each with `transform`'s, as built. The new
  `SKEW=058`, as built.
- `wildshape` 109 to 111, and `DND5E6=1` 35 to 37. `SKEW=039` 8 stays.
- `activities`, `constant` and `gmroll`: checks turned or extended, wants unchanged.
- `signin` 9 to 18 (`device`, its part 7). `help`'s list of sections gains `device`'s, wants
  unchanged.
- `e2e/lanes/lanes.conf`: `uses` and `summons` timed again, and `signin`, which grows by part 7's
  10 s wait at least.

### Jest

New files: `src/features/sheet/components/favorites/utils.test.ts` (`focus`);
`use-picker/chip-row.test.tsx` and `use-picker/profile-choice.test.tsx` (`picker`);
`src/features/sheet/utils/transforms.test.ts` (`transform`); `src/auth-public-device.test.ts`,
`src/app/login/actions.test.ts` and `src/app/login/public-device-switch.test.tsx` (`device`).

Changed:

- **`focus`:** `roll-toasts.test.ts` (U26, U27), `roll-toasts.test.tsx` (C25),
  `favorites.integration.test.tsx`.
- **`picker`:** `use-picker/utils.test.ts`, `use-picker.test.tsx`, `use-picker.alone.test.tsx`,
  `character-pane.integration.test.tsx`, `companion-pane.integration.test.tsx`.
- **`slots`:** `src/schemas/sending-stone.test.ts`, `src/utils/action-groups.test.ts`,
  `use-picker/utils.test.ts`, `use-picker.test.tsx`, `action-entry/utils.test.ts`,
  `action-entry.test.tsx`, `src/utils/requests/checks.test.ts`, `src/app/api/events/route.test.ts`,
  the routes' golden snapshot, `src/features/help/constants.test.ts`.
- **`transform`:** `use-picker.test.tsx`, `src/schemas/sending-stone.test.ts`,
  `roll-request.test.ts`, `checks.test.ts`, `route.test.ts`, the golden snapshot, and the tests of
  the row's and the tray's words.
- **`card`:** none; no app code changes.
- **`device`:** `src/app/login/page.test.tsx`, `src/features/help/constants.test.ts`,
  `src/features/help/utils.test.ts`, `help-panel/help-panel.test.tsx`.

## Owner questions

Fourteen, from five areas; `card` asks none. You answered the first ten on 2026-12-03 and
`device`'s four on 2026-12-07, and each answer is folded into its area's plan.

### focus-Q1: Toast place

When a roll's toast would lie over the button or row that has keyboard focus (as, about 1296 to
1435 px wide, over the first favorite of the second list), where should the toasts go?

- **Just below it (Recommended):** they start 8 px below the focused control instead, and go back
  under the tabs once focus leaves it. The result stays beside what rolled it; as focus moves down
  through controls under them, they step down with it.
- **At the screen's foot:** they show at the bottom of the screen, above a phone's tab bar, until
  they've all gone. They move once, but far from what rolled them, and a waiting attack's Roll
  damage is then at the foot.
- **Not drawn over it:** a toast that would cover it isn't drawn while it would, but is still read
  out and kept in Your rolls. Nothing moves, but a roll made from the keyboard may show no toast at
  all.

Recommended: **Just below it**: it keeps every toast in sight and next to the control that made
it, and moves them the shortest way, only while a control under them has keyboard focus.

Answer: Just below it (A), on 2026-12-03.

### focus-Q2: Which focus

Should only keyboard focus (a control reached or used from the keyboard, its focus ring showing)
move the toasts out of the way, or a click or a tap on a control under them too?

- **Keyboard focus only (Recommended):** after a click or a tap they lie where they do now, over
  what was pressed, alike on every device. A mouse user at 1296 to 1435 px still has a click's
  toast over the first favorite of the second list for its 4 seconds, and a row's menu opened by a
  right-click or a long-press where they lie is still drawn under them.
- **Clicks and taps too:** any control the browser gives focus moves them. Chrome and Android
  focus what's clicked or tapped, but Safari on a Mac or an iPhone, and Firefox on a Mac, don't,
  so the same tap moves the toasts on one device and not on another.
- **The last control pressed:** whatever was last clicked, tapped or reached by the keyboard moves
  them, alike in every browser. More to build, and on a phone every tap near the top of the sheet
  sends the toasts lower.

Recommended: **Keyboard focus only**: the item is about focus that can be lost from sight, which
only keyboard users follow; it's the browser's own test of a focus ring, and taps stay as they are.

Answer: Keyboard focus only (A), on 2026-12-03.

### focus-Q3: Focus kept

Where a favorite has keyboard focus and the list draws it anew, should it keep focus whatever the
reason, or only when its own Move up or Move down isn't made (item 110)?

- **Wherever it's drawn anew (Recommended):** its own move put back, an order made in Foundry or on
  another device, a favorite added or removed, the window resized across the two lists' width, or
  a spell turned to an action by Prepare among the favorites: focus stays on it, and the sheet
  scrolls to it where it went out of sight. Closes that Known limit for the favorites; focus may
  follow a favorite someone else moved.
- **Its own move only:** only item 110's case, the favorite moved from its own menu whose order
  isn't made, gets focus back where it's put back. An order from elsewhere, a resize or a favorite
  added or removed still leave focus on the page, as the Known limits say.

Recommended: **Wherever it's drawn anew**: it's the same mechanism with one condition fewer, and a
keyboard player never loses their place in the favorites for something they didn't do.

Answer: Wherever it's drawn anew (A), on 2026-12-03.

### focus-Q4: Menu layer

A row's menu, and the sheet's other popovers such as the uses' or hit points', are drawn under the
toasts, so one opened where a toast lies is partly under it, and a waiting toast's part can't be
tapped through. Should they be raised over the toasts in this batch, with item 109?

- **Over the toasts (Recommended):** eight popovers drawn over the toasts, as the cog's settings
  and the Rolls popover already are: however one opens, by a click, a long-press or the keyboard,
  nothing of it lies under a toast. A class name in each, and two e2e checks; menus then show over
  the dice as they tumble too.
- **Later, as a new item:** they stay under the toasts for now. One opened from the keyboard moves
  the toasts below it (item 109); one opened by a right-click or a long-press stays under a toast
  until it goes, or, for one that waits, until its × is pressed.

Recommended: **Over the toasts**: it's the rule the cog's settings already follow, it costs a class
name a popover, and it ends the case for every way a menu opens, which focus-Q2 A leaves open for
clicks and taps.

Answer: Later, as a new item (B), on 2026-12-03, against the recommendation: in this batch a row's
menu and the sheet's other popovers stay under the toasts, and a new ROADMAP item keeps them.

### picker-Q1: Who's listed

Item 119: the picker lists only those in the encounter shown, and out of one it lists no one, so
an attack or spell is made at no one, with nothing saying why. The plan has the picker say so, at
both seats. Beyond saying why, should who can be targeted change?

- **Say why only (Recommended):** the picker says only those in the encounter can be targeted,
  and, where it lists no one, why there's no one to target. Who can be picked stays as now. App
  only, no new taps.
- **Also Self outside encounters:** as the first, and out of an encounter a spell or feature that
  may be used on its user (Cure Wounds, Healing Word, Bless) lists Self, as it does in an
  encounter the character isn't in; the game uses it on their token on the Gamemaster's scene, or
  names them on the card, as it has since module 0.22.0. App only, but each such use then opens
  the picker between fights, a tap more even for a cantrip, and party members still can't be
  picked.
- **Say why; plan the party:** as the first, and a new item for a later batch: party members on
  the scene but outside the encounter listed too. That needs the module to send the scene's
  tokens and take a target by token rather than by combatant, a PROTOCOL addition, and both
  repositories' tests.

Recommended: **Say why only**: it is the item's own fix and adds no taps. Self alone helps only the
caster, and the party outside an encounter is module work best planned on its own; the third
option records it without growing batch 15.

Answer: Say why only (A), on 2026-12-03.

### picker-Q2: Chip keys

Item 123: each chip in the use picker's rows (Cast at, Ammunition, Mode and the rest) is its own
Tab stop and calls itself a radio button, but the arrow keys do nothing. Its item offers two
fixes. Which should the chips be?

- **One stop, arrows (Recommended):** each row one Tab stop, on its chosen chip; the arrow keys
  choose the next or previous chip and move to it, wrapping, as Wild Shape's forms and a
  summoning's creatures do. Cast at's nine levels are one stop on the way to the targets, and a
  screen reader hears a radio group that answers as one, "1 of 9". Arrowing along Cast at changes
  the level, and the lead and list with it, as it goes; nothing is sent until the button.
- **Every chip a stop:** each chip a plain toggle button (`aria-pressed`), its own Tab stop as
  now; Space or Enter chooses, and there are no arrow keys. Nothing changes as a player tabs past,
  but Cast at stays nine stops, a screen reader hears "toggle button, pressed" with no "1 of 9",
  and about 130 Jest and e2e lookups of the chips turn from radio to button.

Recommended: **One stop, arrows**: the chips are a choice of one, which is what a radio group is
and what they already tell a screen reader; it is how the app's other pickers already work, and it
keeps the tests' lookups.

Answer: One stop, arrows (A), on 2026-12-03.

### slots-Q1: Higher slots

Where a feature's way spends a spell slot but its activity in Foundry doesn't allow scaling by the
slot's level (dnd5e's own Wild Companion and Font of Magic do allow it), should the app still offer
the player higher slots?

- **As the item allows (Recommended):** the app offers higher slots only where the activity in
  Foundry allows scaling by the slot's level, as dnd5e's own dialog does, so dnd5e's Wild
  Companion offers them. Otherwise the row names its own level's slot and is refused with none
  left, as in Foundry. A Known limits line says how to set the item: on its Consumption tab, Allow
  Scaling, and the spell slot's Scaling at "Slot Level".
- **Any higher slot, always:** every such way offers any level from its own up. Where the item
  doesn't scale, the module spends the chosen slot itself in place of dnd5e's target. That's the
  2024 rule's "a spell slot". But it differs from Foundry's dialog and from Midi-QOL's own check,
  adds a way of spending of the module's own, and dnd5e's card says nothing of the level.

Recommended: **As the item allows**: it's uses-Q3 A's rule, "as Foundry", for the same kind of
case. It keeps dnd5e, Midi-QOL and the card agreeing on the level spent, dnd5e's own items already
scale, and the Gamemaster can fix any other item once in Foundry. The draft check 1 below says
which way the table's Wild Companion goes.

Answer: As the item allows (A), on 2026-12-03.

### slots-Q2: Regain slot

Should a feature's way that gives a spell slot back, such as Font of Magic's Regain Spell Slot
(Sorcery Points into a slot of the 1st to the 5th), also be named on the sheet and let the player
choose the slot's level from the app?

- **Spent slots only (Recommended):** only ways that spend a slot are named and offered higher
  levels. One that gives a slot back is used from the app at its own level, the 1st, as now; a
  Known limits line says to use it in Foundry for a higher one, and a ROADMAP item keeps it.
- **Regained slots too:** `amount` may be below 0, the row says "Regains a 1st-level slot or
  higher", and its chips need no slot left, only slots of that level. Its Sorcery Points' cost by
  level is shown nowhere yet, and Midi-QOL's handling isn't read. About a fifth more app work, and
  more harness cases.

Recommended: **Spent slots only**: the item is about spending a slot; giving one back is a kind of
its own, with its own chip rule and words, and no player has asked for it.

Answer: Spent slots only (A), on 2026-12-03.

### transform-Q1: Midi-QOL

Under Midi-QOL, module 0.58.0 leaves every transformation to Foundry, as Midi transforms the
targets as it's used and a use made as it is has none. A use with a choice goes at the targets the
player picks. Should transformations under Midi-QOL be used from the app?

- **From the app (Recommended):** Polymorph and the rest are cast from the app at the targets
  picked, the creature chosen there, and Midi transforms them as it's cast, as when a player uses
  it in Foundry. One by Challenge Rating needs its creature, so a companion's, a Cast row's and
  the Gamemaster's seat's stay in Foundry.
- **Leave in Foundry:** as 0.58.0: under Midi-QOL every transformation stays "Used in Foundry".
  Less work and no change at a Midi table; item 132 helps only tables without Midi.

Recommended: **From the app**: 0.58.0's reason, a use at no one, doesn't hold for a use with
targets; the module already hands Midi the targets picked (`targetsToUse`), and Midi asks the
creature through the same `queryActor` (read in its source), which the module answers with the
player's, so no browser opens on the Gamemaster's screen; where none can be chosen it's refused
beforehand, as the module refuses any Midi-QOL use that would stop to ask them. It's what Midi does
in Foundry, so nothing at the table works otherwise.

Answer: From the app (A), on 2026-12-03.

### transform-Q2: Compendiums

The creatures a player picks for a transformation by Challenge Rating come from the campaign's
compendiums. Which list should they come from?

- **Summoned creatures' list (Recommended):** "Summoned creatures come from" (Monsters (SRD) and
  Actors ticked) serves both, renamed "Summoned and transformed creatures come from", its hint
  naming Polymorph. No new setting; one list to keep.
- **Its own list:** a new "Transformed creatures come from", Monsters (SRD) and Actors ticked,
  beside the other two. Kept apart from summonings; one more list to tick and a campaign field.
- **Wild Shape's Beasts list:** "Beasts come from" (Actors ticked) serves Wild Shape and
  transformations. Polymorph's beasts are there, but a transformation into any other kind isn't,
  nor the 2014 Monsters (SRD) by default.

Recommended: **Summoned creatures' list**: each profile already narrows by Challenge Rating, type
and size as dnd5e's browser does, and a compendium ticked for Conjure Animals is wanted for
Polymorph too. It leaves Wild Shape's list as you kept it.

Answer: Summoned creatures' list (A), on 2026-12-03.

### device-Q1: Who sets it

The app is getting a "Public device" setting for shared phones and tablets. On such a device, every
sign-in asks who is signing in, and nobody stays signed in for long. Where should a device be marked
as public, and who can change it?

- **Switch on Sign in (Recommended):** a "Public device" switch on the Sign in page. That browser
  keeps it until someone turns it off. Anyone at the device can turn it on or off before signing
  in. A device that's signed in now must sign out first to reach it. Nothing to set up anywhere
  else.
- **Gamemaster's link:** no switch. The Gamemaster opens a set-up link once on each shared device,
  and another link to undo it. Players can't turn it off by mistake, but the page doesn't show that
  it's on, and the link needs a route of its own.
- **Every device:** a server setting makes every device public, for an install used only on shared
  devices. Every player sees Discord's screen at each sign-in, and is signed out after 12 hours.

Recommended: **Switch on Sign in**: what is public is the device, not the player, so the setting
belongs to the browser. The Sign in page is where the next player lands, and the switch is one tap.
A link adds set-up, and a server setting changes things for everyone.

Answer: Switch on Sign in (A), on 2026-12-07. The question's "nobody stays signed in for long" was
device-Q2's recommendation, which went the other way.

### device-Q2: How long

On a device marked public, how long should a player stay signed in to Sending Stone if they don't
sign out? Today every device keeps a player signed in for 30 days, pushed back while it's in use.
Until it ends, whoever picks the device up is in as that player: the sheet has no Sign out of its
own (it's behind the sheet's arrow, on All characters).

- **Close or 12 hours (Recommended):** signed out 12 hours after signing in, and usually when the
  browser is closed (phones and tablets often bring their tabs back, and the session with them).
  The cost: Better Auth then stops caching the session in its cookie, so after the first 5 minutes
  the table's 3-second poll asks the database each time. That's about 1,200 reads an hour per
  public device, instead of about 60.
- **12 hours only:** signed out 12 hours after signing in, whether or not the browser is closed.
  About one database read and one write a minute per public device, about a tenth of the first
  choice. A second database hook holds the 12 hours.
- **Browser close only:** signed out only when the browser closes, which a shared tablet may never
  do. The same 1,200 reads an hour as the first choice, and up to 30 days signed in.
- **As now, 30 days:** only the sign-in screens change: Discord and Google always ask. The player
  stays signed in until they tap Sign out, so if they forget, the next person is in as them.

Recommended: **Close or 12 hours**: the 12-hour end is the promise either way, and closing the
browser adds what it can on a laptop or a phone closed properly. Its cost is about 4,800 reads in a
4-hour game per public device, 1 to 2 per cent of the 207k to 367k database calls measured for a
game of six (ROADMAP item 105). If that's too many, "12 hours only" keeps the 12-hour end for about
a tenth of the reads.

Answer: As now, 30 days (D), on 2026-12-07, against the recommendation: only the sign-in screens
change. A public device's session is as any device's, 30 days and pushed back while it's used, until
Sign out; a player who forgets to sign out leaves the next one in as them. So `device` has no
`dont_remember`, no 12-hour end and no session hook, and changes neither the session nor Sign out.

### device-Q3: Which batch

Batch 15 is being built now. This change is small and touches only the app: the Sign in page,
Better Auth's settings, Sign out, a Help section, and the sign-in e2e suite. It shares no code with
batch 15's five areas. When should it be built?

- **Join batch 15 (Recommended):** add it as a sixth area, `device`, app only. Its e2e is one part
  added to signin and a name added to help's list of sections, so it can land after the other areas
  or in any free lane. It ships in v0.59.0.
- **Batch 16:** batch 15 stays as it is, and this waits for the next batch. Until then, shared
  devices keep signing in the last player.
- **Own release first:** build and release it on its own before batch 15 ships, as an app release
  with no module change. It reaches the table soonest, but needs its own version and CHANGELOG
  entry ahead of the batch's.

Recommended: **Join batch 15**: it is small, and the only files it shares with the batch's areas
are CHANGELOG, ROADMAP, and Help's words with help-e2e's list of sections. The problem happens at
the table now, and batch 15's work starts this week.

Answer: Join batch 15 (A), on 2026-12-07: built in step 3, beside `transform`. With device-Q2's
answer it no longer touches Sign out.

### device-Q4: Discord step

On a public device, Continue with Discord shows Discord's own screen every time, naming the Discord
account it will use, with an Authorize button. Google shows its account chooser. No setting can
make Discord ask for a password, and Sending Stone can't sign anyone out of Discord or Google. So
if the last player is still signed in to discord.com in that browser, one tap on Authorize signs
in as them. Is Discord's screen enough?

- **Discord's screen (Recommended):** accept it. The screen names the account. The note on Sign in,
  Help and a Known limit say to switch account there, or sign out of Discord first. Nothing more to
  build.
- **"Not you?" step:** after a public sign-in, Sending Stone shows "Signed in as X (Discord). Not
  you?" before the characters. Not you signs out here and says to sign out of Discord first. One
  more tap for every player, and a page with its tests to build.
- **Private window:** also tell players, in the note and Help, to sign in from a private window,
  which keeps no Discord sign-in once it's closed. Nothing more to build, but it works only if each
  player does it.

Recommended: **Discord's screen**: Discord's screen already shows whose account it will use, before
the sign-in. A "Not you?" step shows the same thing after it, and asks a tap of everyone. Advice to
use a private window can be added to the words later if players take to it.

Answer: Discord's screen (A), on 2026-12-07.

## To check at the table (draft)

For v0.59's "To check at the table", which the documents pass writes: built and tested against
stand-ins only, with dnd5e 5.3.3, and 6.0.5 where a check says so. `focus` and `picker` rest on
nothing of dnd5e, Foundry or Midi-QOL, and add none. `device` rests on none of them either, but on
Discord's and Google's own screens, which the e2e never reaches: checks 8 to 11.

1. **Wild Companion's spell-slot way at a higher level** (what rests on the table's Wild Companion
   being as dnd5e's, likely the Player's Handbook module's copy; item 131): in the Gamemaster's
   console (F12), with the druid's name for NAME, run:

   ```
   const acts = game.actors.getName("NAME").items.getName("Wild Companion").system.activities
   ```

   Then run:

   ```
   acts.map(a => [a.name, a.consumption.scaling,
     a.consumption.targets.map(t => [t.type, t.target, t.value, t.scaling?.mode])])
   ```

   As dnd5e has it, "Summon with Spell Slot" reads `{ allowed: true, max: "" }` and
   `["spellSlots", "1", "1", "level"]`; note what it reads. Then from the app, with Midi-QOL and
   without: opened, Wild Companion's row says "1st-level slot or higher" by Summon with Spell Slot
   ("1st-level slot" where it doesn't scale). Its Use's picker has Spell slot: choose 2nd and Use.
   One 2nd-level slot is spent and no 1st, and the card's Summon places the creature. With the
   1st-level slots at 0, the picker starts at the lowest level left. The Gamemaster's page of the
   druid says the same, on a phone and in the Table layout at 1280. Again under dnd5e 6.0.5.

2. **Polymorph's activities** (what nothing on disk shows: the SRD's and the Player's Handbook
   module's data; item 132): in the console, with Polymorph's uuid for UUID, run:

   ```
   const acts = (await fromUuid("UUID")).system.activities.contents
   ```

   Then run `acts.map(a => [a.type, a.transform?.mode, a.profiles])`, and note which activities it
   has (a save, then a transformation?), which spends the slot, and its profile's `cr`, types,
   sizes and movement.

3. **Polymorph cast from the app** (what rests on dnd5e's card and browser as read; item 132):
   without Midi-QOL, cast Polymorph from the app at a creature, choosing its creature (Choose…, a
   Wolf). The card in Foundry says "Chosen on Sending Stone: Wolf for …". With the target's token
   selected, Transform turns it into the Wolf without dnd5e's compendium browser; Shift-click on a
   second such card's Transform opens the browser. Restore Transformation brings it back, and the
   app shows each at both seats. Again under dnd5e 6.0.5.
4. **Polymorph under Midi-QOL** (what rests on Midi-QOL's source, read on GitHub and not on disk;
   item 132): cast it from the app at a target with a creature chosen. Note whether its save comes
   first, or the transformation is made at once whatever the save, as in Foundry. The target is
   transformed as it's cast, with no browser on your screen. Where Polymorph leads with a save and
   Midi uses the transformation as its other activity, note whether dnd5e's browser opens on your
   screen, as with 0.58.0.
5. **Moonbeam's card after Wild Shape's return** (what rests on Foundry taking the bridge's write
   and drawing it again at every seat, and on the Player's Handbook module's spells being dnd5e's;
   item 133): with Allow Players to use Wild Shape from the app on, a Moon druid in Wild Shape
   casts Moonbeam, from the app and once in Foundry, and concentrates on it. Before the return,
   with its card the last message in chat, `game.messages.contents.at(-1).flags.dnd5e.item.uuid`
   in the console ends with the id of her own Moonbeam (`system.item.uuid` under dnd5e 6.0.5).
   Return, by the app's Return and by other endings: the same line names her own actor. Save rolls
   for a token selected, Damage rolls at the slot it was cast with, and Moonlit applied from the
   card's tray is tied to her concentration: ending hers ends it. Once cast from the app while you
   view another scene, and checked again after a reload. In the app, the tray's Damage for her use
   rolls after the return. Again under dnd5e 6.0.5.
6. **Moonbeam's card under Midi-QOL** (what rests on Midi-QOL's hooks, not on disk; item 133): the
   same, noting what Midi's own buttons on the card do after the return. The app's Damage for a
   use made as the beast is still refused there, as now.
7. **A long chat log** (item 133): the bridge reads every chat message as a form is deleted. Note
   whether a return is slow in a world with a long chat log.
8. **Discord's and Google's screens at a public sign-in** (what rests on a comment of 2020, not on
   Discord's docs; item 140): with Public device on, Continue with Discord shows Discord's
   authorize screen every time, naming the account. Note whether it offers a way to switch the
   account; with none, the note on Sign in drops "switch account there". Continue with Google
   shows its account chooser every time.
9. **Discord's app installed** (item 140): on a phone and a tablet with Discord's app installed
   and signed in, note whether Continue with Discord opens the app or stays in the browser, whose
   account it offers, and whether Discord's screen still shows.
10. **The app on the Home Screen** (item 140): on an iPhone or an iPad, note whether the app
    installed to the Home Screen shares Public device with Safari, or must have it turned on too.
11. **A shared device that's signed in now** (item 140): sign out, turn on Public device on Sign in,
    and sign in again: Discord's screen shows.

Outside the table, as the e2e runs in Chromium alone (optional):

- **Safari's keyboard focus** (item 109): in Safari on a Mac at about 1366 px wide, Option+Tab to
  the first favorite of the second list and press Enter: its toast starts below it.
- **Screen readers** (item 123): on a phone with VoiceOver or TalkBack, Bless's Cast at reads as a
  radio group, a swipe goes chip to chip and a double tap chooses. At a desk, Tab into Cast at
  lands on the chosen level, Right moves it and Tab goes on to the targets; with NVDA or VoiceOver
  on a Mac, the arrows move the choice.

## How the batch is built and checked

- **Before work:** your answers to the ten questions, folded into the plans; `device`'s four,
  before its own work.
- **Per area:** a builder; an independent reviewer who breaks the code on purpose to prove each
  test catches what it claims; up to three fix rounds, then a round for minor points.
- **Landing:** a lander puts the area on the branch and runs its checks, the app's commits folded
  so that each passes Jest and ESLint alone; an independent verifier checks the landing. Each
  landing is pushed once verified.
- **The documents pass:** a writer, then checks, each finding fixed, until a check finds nothing
  blocking. Prettier on every document changed.
- **Final checks:** the whole e2e (63 suites, 150 runs, each at its want); the app's checks
  (prisma generate, Jest, typegen, tsc, ESLint, Prettier on the documents, `next build`); the
  whole module harness on a quiet machine (`npm test`: the import guard silent, 143 runs, each
  exit 0).
- **Pull requests:** the module's first, each naming the other, opened on your word.

## Open points

- **Wants set as built:** `uses`' new checks from `slots` (about 7 a run), `summons`' parts 10 to
  12 and its `SKEW=053`, `SKEW=057` and new `SKEW=058` runs, and `transform`'s in `uses MIDI=1`.
  Each lane writes its numbers; the final e2e proves them.
- **What rests on reading:**
  - `transform`'s Midi-QOL path: Midi's TransformActivity was read on GitHub, not on disk;
    `test/fvtt/midi-fake.mjs` is the module's port of it (check 4).
  - `slots`: Midi-QOL carrying a use's `scaling` to dnd5e, read on GitHub the same way.
  - `card`: Foundry taking the bridge's write, Midi's buttons and hooks on the card, and the time
    the scan takes (checks 5 to 7).
  - `focus`: Safari's keyboard focus, and React moving a row's element (a move put back within one
    list is pinned by the e2e alone).
  - `picker`: how screen readers treat a fieldset as a radio group.
  - `device`: Discord's screen with `consent`, Discord's app where it's installed, and the app on
    the Home Screen (checks 8 to 10).
- **The table's own items:** the Player's Handbook module's Wild Companion and Polymorph aren't on
  disk. slots-Q1 A and checks 1 and 2 say what happens either way. v0.57's and v0.58's table checks
  are still awaited; v0.58's check 1, Wild Companion's data, bears on `slots`.
- **A Polymorph that leads with a save under Midi-QOL,** where Midi uses its transformation as its
  other activity, reaches no `answerCreature`: dnd5e's browser opens on the Gamemaster's client,
  as with 0.58.0 (check 4). If the table's Polymorph is so, its fix is a later item.
- **The card's write isn't awaited by the ending:** a Damage sent straight after the return may be
  refused once, and tapped again within its 10 minutes (not tried).
- **Help's list of what a recent module brings** (`help/constants.ts:304`) gains `slots`' entry.
  Whether `transform`'s choice joins it is the documents pass's call: 0.58.0 left the summoning's
  choice out of it.
- **`rolls.transforms` in the hello** is read by no app code, as `rolls.summons` isn't: PROTOCOL.md
  gives it as the module's word, nothing more. `slots` adds none, as `inFoundry` added none.
- **The v0.58.0 tag's commit** for `e2e/skew.conf` is looked up when its line is written: only
  v0.57.0's is fetched now.
- **New ROADMAP items**, four, from 141 in landing order (item 140 is `device`'s own, added now):
  the theme's and Roll results' radio groups (`picker`); a slot given back (`slots`); the turn's
  toast over the tabs, and menus under the toasts (`focus`). Item 135, in no batch, gains a
  transformation's creature at the Gamemaster's seat, the same gap (`transform`'s documents).
