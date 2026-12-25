# Batch 22: the fix-ups found in batches 19 and 20 (items 178 to 180, 182 to 184, 188)

Planned on 2026-12-21 (Eastern) from the app at e601969 (batch 20's merge, pull request #88) and the
module at cdc24f2 (its merge, pull request #66, tagged `v0.61.0` and released on 2026-12-19), read
against dnd5e 5.3.3 and 6.0.5 (the module harness's pinned checkouts in the module's
`.cache/dnd5e/`, untouched), and against the rename lane, `b22-rename` in both repositories (the
app's b771345, 8e37ccf and 4c57026; the module's d4e2e0b and 38be772), which names batch 20's work
for module 0.61.0, as it was tagged. Read, and run only where a run settled a question: item 183's
fault was shown by one harness block in a scratch copy of the module, failing at cdc24f2 and passing
with the fix, and every `DND5E6=1` run of `test/harness-all.sh` passed with the fix in that copy;
nothing else was built or run, nothing was committed but this plan, no `.env` was opened, and no
session or user row was read from any database. Midi-QOL's source isn't in the tree: everything said
here of Midi comes from the module's own handling of it and its stand-in, `test/fvtt/midi-fake.mjs`.
Where an area plan and this file differ on a key, a field, a word, a count or an order, this file
wins. Code is cited as path:line in the repository its root names: `scripts/`, `test/`,
`PROTOCOL.md` and `module.json` are the module's (fvtt-sending-stone); `src/`, `e2e/`, `docs/`,
`ROADMAP.md` and `CHANGELOG.md` the app's (sending-stone-player); dnd5e's say so; a README.md or
CLAUDE.md says whose. The module's scripts and PROTOCOL.md are cited at cdc24f2, where the rename
lane moves no line; ROADMAP.md is cited as the rename lane leaves it (8e37ccf, unchanged at
4c57026), the app's other files at e601969.

Changed on 2026-12-23, after the merge: both pull requests were merged that day, the module's at
2461072 and the app's at 6b99d9d, and module v0.62.0 was tagged and released. This plan's text is
kept: its `## v0.62.0-rc` reads as v0.62.0 in CHANGELOG.md, dated 2026-12-23, and ROADMAP.md's v0.62
as released.

**The items, as you set them:**

- On 2026-12-21, your word: "Start the fix-up batch", with "until we get to a major version (1+) we
  will not have empty module tag releases", and "Rename the 0.62 instances to 0.61". The six items
  are the ones found building batches 19 and 20, and seen planning 20, that ROADMAP.md holds "In no
  batch yet": 178, 179 and 180 (`ROADMAP.md:1371`, `:1387`, `:1398`), found building batch 19's
  toasts; 182 and 184 (`:1417`, `:1428`), found building batch 20; and 183 (`:1357`), seen planning
  it.
- The rename is its own lane, `b22-rename`, and lands first ("Builds on the rename lane"). Batch 22
  brings the module's next release, 0.62.0, which holds three of the six items: no tag is empty.
- Added on 2026-12-21, on the owner's word: "Add 188 to batch 22". Item 188, asked for that day
  after the last session, a constant companion given a second tab when another token of it is
  placed, by Use in the app or a drag from the Actors sidebar, while one is already on a scene: "One
  tab always". So the batch holds seven items, the title names 188, and module 0.62.0 holds four of
  them; where this file says "the six items" it means the six first set, and each section names 188
  where it adds to it, in [`constant-tab.md`](constant-tab.md).
- Added on 2026-12-23, on the owner's word, with both pull requests open: item 194, the module's
  settings window: "the original settings are concise and to the point. The newer things we've added
  seem to be more paragraph style and are very verbose and cluttery. [...] Not every individual
  setting needs its own individual section within there. Some can just be generally available in the
  Player's Actions tab. Sections where it makes sense is sort of companions or sidekicks. Those can
  all be grouped together into a section. But I would like it to be more concise and succinct"; and
  "this should not change the ability of the configurations". It has no area plan: it is the
  module's alone, with `manualdice`'s e2e made to read it in the app. The Player actions tab is one
  list and one box, Companions, summons and Wild Shape; each setting has one hint of at most 150
  characters; every setting's name, choices, default, warnings and saved value stand. So the batch
  holds eight items, and module 0.62.0 five of them.

**What ships:**

- **Module 0.62.0:** item 183 (a roll's kind under dnd5e 6 where the module's own flags are on its
  message), item 184 (a held part's damage at the level held) and item 182's module part (a
  transformation that needs someone under Midi-QOL said so; Midi's own of dnd5e 6's mode `"form"`
  no longer refused for want of one; and a marked one on its user alone cast at their token).
- **Added on 2026-12-21, on the owner's word, module 0.62.0 holds item 188 too:** a constant
  companion's other tokens folded into its one tab, which acts on the newest placed, the active
  scene's first; with one paired app e2e check, and the app's CHANGELOG naming it under
  `## v0.62.0-rc`.
- **The app,** under the same new `## v0.62.0-rc` heading of the CHANGELOG, which is both projects'
  (`CHANGELOG.md:3-6`): items 178, 179 and 180 (the toasts' holds, the app alone) and item 182's app
  part (the picker asking for someone).

## Builds on the rename lane

The rename lane lands in both repositories before any of this batch's commits: the app's b771345,
8e37ccf and 4c57026, and the module's d4e2e0b and 38be772, which rename batch 20's "0.62.0" to
"0.61.0" in the module's comments, harness labels and PROTOCOL.md, and the app's comments, e2e
checks and messages, CHANGELOG.md, README.md, ROADMAP.md and batch 20's plan. So every "Since module
0.62.0" this batch writes is its own, and none is batch 20's. Each of its commits changes words
within lines, none added or taken away, so this plan's cites hold on it. Each lane's worktree starts
from the rename lane's head in its repository once it has merged, or from it unmerged if the owner
hasn't merged it yet, restacked onto the merge after.

Changed on 2026-12-21 to match the landing: the rename lane landed on
`claude/dazzling-dirac-m8cq54` as the module's dffd17a (from d4e2e0b and 38be772) and the app's
936d0bc and b2d5b20 (from b771345, 8e37ccf and 4c57026), trees unchanged, pushed and not yet
merged; each lane starts from those heads.

Changed on 2026-12-23 to match the build: each lane started from those heads, and the batch landed
beside them on branches of its own, neither yet pushed. The module's six commits are on
`b22-mod-land`, from dffd17a: c8d6d62 (183), 9959f5c (184), 571327a and 3ce36f3 (182), and 5fa7455
and 0a650d0 (188). The app's eight are on `b22-app-land`, from a36aa59, this plan's last ROADMAP
commit: ab7f710 (183's e2e), 0f40f10 (184's), 94c9de7, a6e9b32 and d2a556d (178 to 180), 02f2ef4
(their e2e), d550ab2 (182's picker) and cda727b (188's e2e), the last landed after d550ab2, where
the order of work put it beside its module commit, and run with the module at that commit all the
same. Each review's fixes are folded into the commit they fix, but for three hunks of fix db10238 in
`test/fvtt/in-foundry.mjs`, inside F27 (its comment's Requires Targets clause, Shape of the Bear
refused at no one under "always", and F27's ok line), which landed in 3ce36f3, the commit that makes
F27, not in 571327a, the one its "Folds into" names, whose guard and 60 runs pass without them. This
file's cites stay as they were; each area plan's lines that begin "Changed on 2026-12-23 to match
the build" say where the build went otherwise, and the sections below give the counts as built.

## The plans

- [`toast-holds.md`](toast-holds.md): items 178, 179 and 180, the app's toasts: what holds them
  where they are, and what they follow while held.
- [`midi-someone.md`](midi-someone.md): item 182, the module's and the app's parts: a transformation
  finished in Foundry that Midi-QOL makes only at its targets, marked so that the picker asks for
  one.
- [`roll-kinds.md`](roll-kinds.md): item 183, the module's chat events under dnd5e 6, with one
  paired e2e check.
- [`held-damage.md`](held-damage.md): item 184, the module's row damage while a spell is held, with
  one paired e2e check.
- Added on 2026-12-21, on the owner's word: [`constant-tab.md`](constant-tab.md): item 188, the
  module's companions list, a constant companion's one tab, with one paired e2e check.

There's no area for the e2e or the release: each area's e2e changes land with it, and the documents
pass and the release are this file's ("How the batch is built and checked", "The release").

## The design as decided

Each area plan holds its design whole; in short:

- **Items 178 and 180, the press:** a press anywhere in either toast area (`data-toast-area`,
  `roll-toasts.tsx:108`, `turn-toast.tsx:114`) holds both the roll results and the turn's card where
  they're drawn from the moment it begins, heard in the capture phase, until the button is let go,
  the press is cancelled, its pointer capture is lost or the window loses focus, then measures once.
  So the press that Chrome turns into focus on a result's Roll damage or × no longer sends either
  back before the click lands (178), and a press in the very instant the pointer reaches a stepped
  card holds it before any render (180). Focus inside either toast area holds both against focus
  moving, keys and scrolls, but not against a change of their own start, so the results still
  follow the turn's card and the game's prompts meanwhile. The turn's card keeps its pointer hold
  as built (`held`, heard by the card's own handlers, focus inside it among them); the results get
  none (Q8).
- **Item 179, what comes under a held card:** while the pointer alone rests on the card, its start
  follows a lower one, down only, never during a press, so the game's prompts or the tabs moving
  down aren't left under it, though Undo then moves from under the resting pointer, the prompt's
  button coming into its place; focus inside it keeps its whole place, as you ruled on 2026-12-14
  (Q6). A window resized or a phone turned moves the card to its new place straight away, even while
  the pointer or focus holds it; anything that shifts a moment after (the companions' row
  re-wrapping) waits for the hold to end, or, under the pointer alone, is followed down; a toast
  coming or going, or the card's own words changing, still moves nothing held (Q7; how long a resize
  sets the holds aside is in `toast-holds.md`). A pane with no sheet yet, the character's with none
  or a companion's whose sheet hasn't come, hands up the companions' row for the card to start
  below, as a pane with a sheet hands up its tabs (Q9).
- **Item 182:** in the module, a predicate of its own, `midiTransformsTargets`, says which
  transformations Midi-QOL makes only at their targets: Midi's own (`isMidiActivity`) but, under
  dnd5e 6 alone, those of mode `"form"`, which dnd5e puts on its user whoever is targeted (6.0.5
  `transform.mjs:216-225`, reached from the card's Transform). The refusal "target", which only
  Midi's own reach (dnd5e's own transformation goes by dnd5e's path, posted at no one already,
  `scripts/command-uses.mjs:185-190`), asks it in place of every transformation, so that Midi's own
  of mode `"form"` under dnd5e 6 falls to the general rule (Q3), and a marked one of Midi's on its
  user alone is cast at their token as an unmarked one is (Q4). To an app that answers `inFoundry`
  3, a marked use the predicate holds for, not on its user alone, carries `targets.someone: true`,
  which the app reads as it reads `atOnce` (Q1): no "No target" in its picker and, with no one
  listed, no Cast; and its picker opens for it, as it opens for a use cast at once (`asks`).
- **Item 183:** where dnd5e 6 types a message, its source is built from its own data whatever the
  module's flags on it say, keeping only the player's picks and, where the data has none, the item
  and activity from the flags. An attack from the app now reaches the app's chat with its hit or
  miss, which under dnd5e 6 it never had; one at total cover reads Miss, as dnd5e 6's card draws it
  (a call: `coveredOutcome` already says so of a typed message). A card or formula roll on which the
  module names no targets has its `messageType`, and a hit die from the app `"hitDie"`, where each
  had none. The app's table view, which names a row by its `roll`, names the module's own attacks,
  damage and healing from the app by their action and the item, as under dnd5e 5, where today their
  `roll` is none.
- **Item 184:** in the module (a call: its `tableDamage` is already worked out there, since 0.61.0),
  a held spell's later part's row damage is dnd5e's label of a clone scaled to the level held, for
  every app, as what it rolls already is; a forward keeps its target's own.
- **Added on 2026-12-21, on the owner's word, item 188:** in the module, to an app that reads
  constant companions (companions 4), every token of a constant companion's lineage (the marked
  actor and dnd5e's copies of it) folds into its one tab for the characters it's marked for, on any
  scene: none is listed again as summoned or owned for them, and one also listed for another
  character stays on that character's row alone, as a summon of it by another character does. Its
  one tab acts on one token: one not given another player on it first, then one not summoned among
  several at once, then the active scene's, then Foundry's order of scenes; within a scene one in
  view before a hidden one, then a scene's tokens from its last, the newest placed. A summon of
  several keeps its own tabs. An app at 3 or less is listed as today. The app changes nothing but
  one e2e check.

## The areas

| Area         | Items         | Repositories                     | Size | Owner questions it answers  |
| ------------ | ------------- | -------------------------------- | ---- | --------------------------- |
| roll-kinds   | 183           | module, one paired app e2e check | S    | none                        |
| held-damage  | 184           | module, one paired app e2e check | S    | none                        |
| midi-someone | 182           | module and app                   | M    | Q1, Q2, Q3, Q4, Q5          |
| toast-holds  | 178, 179, 180 | app                              | M    | Q6, Q7, Q8, Q9              |
| constant-tab | 188           | module, one paired app e2e check | M    | its own four; one more open |

Added on 2026-12-21, on the owner's word: the row `constant-tab`.

Added on 2026-12-22, on the owner's word: `constant-tab`'s "one more open" was answered that day,
"Newest placed wins" ("Owner questions"); none is open.

## Lanes and order of work

Step 0 is the rename lane, landed in both repositories. Then two lanes side by side, each heavy
where it runs the harness or the e2e suites: two heavy runs at once is the most.

1. **Lane 1, the module:** `roll-kinds`, then `held-damage`, then `midi-someone`'s two module
   commits. `midi-someone` goes last, so that Q1 to Q5 have the longest to be answered; `roll-kinds`
   and `held-damage` wait on nothing but the rename lane. Each module commit with a paired app e2e
   commit lands with it: `e2e/env.sh` runs the suites against the module checkout "at the commit
   that matches this one". Added on 2026-12-21, on the owner's word: then `constant-tab`'s two
   module commits, after `midi-someone`'s module commit 2, its paired app e2e commit landing with
   its module commit 1.
2. **Lane 2, the app:** `toast-holds`, which waits on nothing but the rename lane, then
   `midi-someone`'s app commit, once its module commit 2 has landed.
3. **Then the documents pass, the final checks, the pull requests and the release** ("How the batch
   is built and checked").

**The commits, in order** (each area plan says what each holds and brings):

| Lane | Area         | Commit                                                                                        | Repository                 |
| ---- | ------------ | --------------------------------------------------------------------------------------------- | -------------------------- |
| 1    | roll-kinds   | `fix(chat): under dnd5e 6, the module's own attacks and damage told by their kind (183)`      | module                     |
| 1    | roll-kinds   | `test(e2e): results under dnd5e 6, an attack with the module's own flags hit or missed (183)` | app, paired                |
| 1    | held-damage  | `fix(sheet): a held part's damage at the level held (184)`                                    | module                     |
| 1    | held-damage  | `test(e2e): summons 8b, the held save's chip at the level held (184)`                         | app, paired                |
| 1    | midi-someone | `fix(uses): which transformations Midi-QOL makes only at their targets (182)`                 | module                     |
| 1    | midi-someone | `feat(sheet): a marked use that needs someone says so, at inFoundry 3 (182)`                  | module                     |
| 1    | constant-tab | `fix(companions): a constant companion's other tokens fold into its one tab (188)`            | module                     |
| 1    | constant-tab | `test(e2e): constant part 6, a second token of the copy on the den, no tab of its own (188)`  | app, paired                |
| 1    | constant-tab | `fix(companions): which token a constant companion's one tab acts on (188)`                   | module                     |
| 2    | toast-holds  | `fix(toasts): a press or focus in either toast area holds both until it ends (178, 180)`      | app                        |
| 2    | toast-holds  | `fix(toasts): the turn's card follows a lower start under a resting pointer (179)`            | app                        |
| 2    | toast-holds  | `fix(toasts): a pane with no sheet yet hands up the companions' row (179)`                    | app                        |
| 2    | toast-holds  | `test(e2e): toasts and endturn, a press held and a card that follows (178 to 180)`            | app                        |
| 2    | midi-someone | `feat(picker): a marked transformation that needs someone asks for one (182)`                 | app, after module commit 2 |

The PROTOCOL.md entries under "Additions within protocol 2" go in landing order, after 0.61.0's
(`PROTOCOL.md:3007-3079`): 183's, 184's, then 182's two.

Added on 2026-12-21, on the owner's word: `constant-tab`'s three rows in the table above, and 188's
two entries after 182's two.

Added on 2026-12-23, on the owner's word, after all of these: `feat(settings): the settings window's
words short, its Player actions one list (194)`, `fix(settings): the short hints say no more than
each setting does (194)`, `test(settings): each setting's own words, and where the rolls' warnings
stand (194)` and `fix(settings): the hit points hint plain, and the rolls' note held to its place
(194)` in the module, and `test(e2e): manualdice reads module 0.62.0's settings window (194)` in the
app. PROTOCOL.md gains no entry: nothing sent or taken changes.

Changed on 2026-12-23 to match the build: the commits landed in the order the landing paragraph
above gives, `constant-tab`'s e2e commit (cda727b) last, after `midi-someone`'s app commit
(d550ab2), not among lane 1's rows. And `midi-someone`'s app commit was built in lane 1, not lane 2,
beside its module commits: on `b22-mod-app` as 002f6f7, fixed there by lane 1's minors, 8c06021 and
1ae33d0.

### Files areas share

| File                                     | Areas                                               | How it's shared                                                                                                                                                                                                                                                                              |
| ---------------------------------------- | --------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `PROTOCOL.md` (module)                   | roll-kinds, held-damage, midi-someone, constant-tab | Each area's entries in its module commits; the Additions in landing order. `held-damage` and `midi-someone` both touch the actions cell (`:477`): `damage` and `targets`, different sentences. `constant-tab` touches Companions' rules 4, 8 and 9 (`:1035-1084`), which no other area does. |
| `scripts/sheet-rolls.mjs` (module)       | held-damage, midi-someone                           | `activityRolls` and `forwardRolls` (184); `describeUse` (182). Different functions, in lane order.                                                                                                                                                                                           |
| `test/harness-all.sh` (module)           | roll-kinds, held-damage, midi-someone, constant-tab | A "Since module 0.62.0" sentence on the comment of each run whose harness gains cases: `chat6` (`:63`), `area-check` (`:184`), `alone` (`:93`), `in-foundry` (`:164`), `companions` (`:92`). No run is added or taken away.                                                                  |
| `e2e/summons-e2e.mjs` (app)              | held-damage, midi-someone                           | Part 8b's chip (184); the answer's `inFoundry` 3 (`:409-419`, 182), with its header line (`:8`).                                                                                                                                                                                             |
| `e2e/regress.sh` (app)                   | all five                                            | Wants and comments: `results` `DND5E6=1` (`:174`), `summons` (`:432-437` and the comment above), `toasts` (`:114`), `endturn` (`:242-245`), `constant` (`:384-386` and the comment above).                                                                                                   |
| `src/app/api/events/route.test.ts` (app) | midi-someone                                        | The answer's `inFoundry` (`:110`) becomes 3, and so does the golden routes snapshot's (`routes.golden.test.ts.snap:16014`, `:16060`).                                                                                                                                                        |

Changed on 2026-12-21, on the owner's word: `constant-tab` in the rows for `PROTOCOL.md`,
`test/harness-all.sh` and `e2e/regress.sh` ("all four" was the four areas before it).
`scripts/creatures.mjs`, `test/fvtt/companions.mjs` and `e2e/constant-e2e.mjs` are its alone.

## Protocol and older versions

Each module commit writes its PROTOCOL.md entries with its code (module CLAUDE.md §9): "Since module
0.62.0" where the thing is described, and an entry under "Additions within protocol 2"
(`PROTOCOL.md:1971`), after 0.61.0's. In all, four places and four entries:

- **183:** the dnd5e fields `messageType` and `roll` (`:1274-1275`): under dnd5e 6, read from the
  message's own data even where the module's own flags are on it; so the module's own attacks and
  damage have their `roll`, which the app's table view names them by, as under dnd5e 5; and a card
  or formula roll on which the module names no targets (an enchantment's card, Midi-QOL's
  enchantment card, a utility's formula roll) has `messageType` `"usage"` or `"generic"`, and a hit
  die from the app `"hitDie"`, where each had none, which the app, reading a card by its `type` too
  (`src/utils/table-view.ts:394-396`), shows as before. The `targets` row (`:1277`), "under dnd5e 6
  from `system.targets`", is corrected with no stamp, to what has held since module 0.30.0 first
  read dnd5e 6: the module's own `flags.dnd5e.targets` where they're an array, else
  `system.targets`. The one case 0.62.0 changes, the module's flags with no `targets` array, now
  `system.targets` where they were none (no message the module sends has targets in `system` there),
  is the entry's. An entry.
- **184:** the actions cell's `damage` (`:477`), "its damage or healing as dnd5e labels it", gains
  "at the level held, for a held spell's later part, to every app"; `heldAt`'s row (`:527`) says the
  row's `damage` agrees with it. An entry.
- **182, module commit 1:** "Uses finished in Foundry" (`:3989` on), whose paragraph says a
  transformation of Midi's own transforms only its targets: under dnd5e 6 one of Midi's of mode
  `"form"` is posted at no one or at Self as any use is, and one of Midi's on its user alone is cast
  at their token. An entry.
- **182, module commit 2:** the answer's features cell (`:24`), `inFoundry` 3; the actions cell's
  targets (`:477`) gain `someone`, sent at 3; the same paragraph of "Uses finished in Foundry". An
  entry.
- **Added on 2026-12-21, on the owner's word, 188, module commits 1 and 2:** Companions' rule 9
  bullet on the token its copy is (`:1083-1084`), a token of a constant companion's lineage listed
  once, in it, for the characters it's marked for, to a listener that answers 4; its rules 4
  (`:1035-1036`) and 8 (`:1052-1053`), each deferring to rule 9; and rule 9's first bullet
  (`:1062-1063`), the order, a token given another player on it after every other. Two entries.
  With them, eight places and six entries.
  Changed on 2026-12-23 to match the build: 14 places and six entries. The places, by `PROTOCOL.md`
  at 0a650d0: the answer's features cell (`:24`); the actions cell twice (`:477`), `someone` and
  `damage`; `heldAt`'s row (`:527`); What an item rolls' sentence on a forward, at the level it
  casts its spell at (`:634`); Companions' rules 4 (`:1037-1038`) and 8 (`:1056`) and rule 9's two
  bullets (`:1066`, `:1094`); the chat message's `messageType` and `roll` rows (`:1289`, `:1290`);
  "Uses finished in Foundry" once for each of 182's commits (`:4111`, `:4121`); and Transformations'
  bullet on Midi-QOL's own, one on its user alone cast at the user's token under Requires Targets
  too (`:4169`).

`PROTOCOL_VERSION` doesn't change: nothing a listener must adapt to.

**An older app** (one that answers `inFoundry` 2 or less) is sent nothing new: no `someone`, so its
picker offers No target as today, and the refusal comes once it's sent. It has 183's chat, 184's
damage and 182's module commit 1 all the same, which change what the module does and tells, not what
it sends.

**An older module** (0.61.0 or before) with this app: the app answers `inFoundry` 3, which modules
0.58.0 to 0.60.0 read as "1 or more" (`scripts/in-foundry.mjs:28` in each), and 0.61.0 as at least
`ANY_KIND`, 2; none sends `someone`, so the picker is today's. Items 178 to 180 are the app's alone
and hold with any module.

Added on 2026-12-21, on the owner's word, of 188: an app that answers companions 3 or less is listed
byte for byte as today, nothing folded; one at 4 sees each extra tab go once, shown gone as any
companion that leaves. With an older module, this app changes nothing: its part is an e2e check.

## Tests the batch adds and changes

### The module harness

No harness and no run is added: "59 harnesses, 148 runs" stays, in `test/README.md:4` and the
module's CLAUDE.md §8. Cases are added to four harnesses, under both dnd5e releases where they
differ:

- `chat6.mjs` (183, its one run `X=1 DND5E6=1`): the module's own attack, damage and use card, typed
  as dnd5e 6 types them, with `flags.dnd5e` and `system.targets` as the module writes them: each
  told by its kind, the attack hit or missed on each pick, total cover a miss, the targets the
  picks; a card whose flags name no targets while `system` names the Gamemaster's: `"usage"`, its
  targets none; and a hit die from the app, typed `"hitDie"` with the module's roll flag alone:
  `messageType` `"hitDie"`, `roll` `{ type: "hitDie" }`, no targets.
- `area-check.mjs` (183, A4, in its two `DND5E6=1` runs, one under Midi): the Fireball's card as the
  app was told it, `messageType` `"usage"`, `roll` null and its targets the four picks; under Midi
  `system` names the three drawn and the module's flags keep the off-canvas Bandit, so the flags
  win.
- `alone.mjs` (184, case 15, Flame Pillar): the row's `damage` with the spell not held, held at the
  3rd and at the 2nd, and a new forward to its held part keeping its target's own, case 15's parts
  given their 2d6 labels. The stand-in `activity5e.mjs` gains labels that follow an item's
  `flags.dnd5e.scaling` above 0, as dnd5e's do for any item, a scaled clone or a scroll written at
  a level; the one other sheet value that moves, case 2's Spell Scroll of Burning Hands
  (`alone.mjs:196`), its `damage` 5d6 where it was `[]`, gains an assertion beside `:615`.
- `in-foundry.mjs` (182): under `MIDI=1` and `MIDI=1 DND5E6=1`, the predicate's rows (Midi's mode
  `"form"` at no one under dnd5e 6, and at no one under dnd5e 5.3.3 still refused, a marked Midi
  transformation on its user alone at their token, one of mode `"form"` too, each fixture offering
  one form where it's cast, a mode `"form"` one an effect and a profile, so that a marked use
  reaches the refusal; F20 kept; a regression row, Midi's mode `"form"` at a creature; and F13
  kept, dnd5e's own at no one, `in-foundry.mjs:1371-1395`) and the mark's (at 3 under Midi and not
  at 2, never without Midi, never on its user alone, agreeing with the refusal while Requires
  Targets is at none, and absent from F22's use, which Requires Targets "always" refuses).
- **Added on 2026-12-21, on the owner's word, a fifth harness, `companions.mjs`** (188, in its three
  runs, `X=1 SLIM_CHECK=1`, `MIDI=1` and `X=1 DND5E6=1`): K5's and K30's absence checks and K35,
  K37, K41, K42 and K43 with module commit 1, no assertion changed; K36, K38 and K39 with commit 2,
  and three assertions changed with the order, K29's, K32's and K34's, each still one token a mark,
  its own actor's first. Still no harness or run added. 188 adds no Jest case.

Changed on 2026-12-23 to match the build: the cases are as planned, with what the reviews added.
`chat6` goes from 8 checks to 13, its block holding too a typed card whose `system` names its item
and activity over its flags', a typed message whose flags name another kind, and, with Midi-QOL
marked active, the module's own attack on an activity not Midi's told as dnd5e's own attack is with
Midi-QOL, by dnd5e's highlight at one pick and not at two. `area-check`'s two `DND5E6=1` runs go
from 15 and 20 to 16 and 21. `alone`'s case 15 gains a fifth part, a ward that heals, its healing at
the level held as a damage part's is, and its forward is at the level it casts the spell at, Wren's
4d6 by her pact slot (`held-damage.md`). `in-foundry`'s four runs go from 37, 41, 37 and 40 to 38,
44, 38 and 43: F26 also casts Shape of the Self, and Shape of the Bear on its user alone, at
Thorin's token under Requires Targets "always", and posts Ward of the Self, another module's kind on
its user alone, at no one; F27 refuses Shape of the Bear at a creature at no one under "always", and
holds Elowen's sheet beside Thorin's and a heartbeat's answer of 3 (`midi-someone.md`).
`companions`' three go from 107, 110 and 106 to 118, 121 and 117, K37b, K39b, K43b and K43c beside
the plan's (`constant-tab.md`). `npm test` passed 3,956 checks at 0a650d0, where v0.61.0 passed
3,908; still 59 harnesses and 148 runs.

### Jest

Colocated and nonredundant (the app's CLAUDE.md §8). `toast-holds`: about a dozen cases in
`use-clear-of-focus.test.ts` (new), `roll-toasts.test.tsx`, `turn-toast.test.tsx` and the panes'
tests, among them the pointer's arrival, a press and a blur in one `act` (180); two 178 cases, one
for the press hold (the ring taken away or focus on the body) and one for the focus hold (focus on ×
or Roll damage after the release); the log resized while held moving nothing, with `ResizeObserver`
mocked callable; in the browser's order, a window resize while held, a frame, then `own` changing in
a later `act`, placed by the new `own`, and a turn followed a frame later by a resize, placed by the
turned `own`, then by the last; `own` followed under focus in a toast area; and a hidden `NoSheet`
handing up nothing; no assertion changes, the card's return as pointer and focus leave
(`turn-toast.test.tsx:344-380`) staying "at once". `midi-someone`: `someoneOf`'s table, `whomOf`'s
rows with `someone` from the mark, `asks` with the mark and no combat, an integration case in
`transforms.integration.test.tsx` (the picker opened, no No target and no Cast), the activity
schema, and the route test's answer with the golden routes snapshot.

Changed on 2026-12-23 to match the build: `use-clear-of-focus.test.ts` takes 23 cases, and
`roll-toasts`, `turn-toast` and the companions' integration file four each, among them a second
pointer's release ending no press of the first, a context menu ending a press, and a lower start
that came during a press, or with focus in the card, followed down as it ends (`toast-holds.md`).
`midi-someone`'s: five in `transforms.test.ts`, five in the picker's `utils.test.ts` and four in
`use-picker.test.tsx`, a marked use that names no kind it affects listing the fight among them; the
integration case a marked Shape of the Bear, a spell's, as the module marks only a spell's; one in
`uses.test.ts` and one in the schemas'. In all 463 suites and 12,654 tests, where v0.61.0 had 462
and 12,602, the snapshots 617 as before, the routes golden's changing in `inFoundry`'s value alone.
The landing's first whole run timed out in two older files while other checks ran beside it, and
passed run again alone and whole: item 193 ("Found items to record").

### The e2e

Each change lands with its area, paired where it reads new module behaviour. Wants are set as built,
from each run's own count; these are the plan's:

| Suite, run                                          | Want now                                            | Change                                                                                                                                                                                                                                                                                                                                                                                                 | Area         |
| --------------------------------------------------- | --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------ |
| `results DND5E6=1` (`e2e/regress.sh:174`)           | 12                                                  | One `expect`: an attack with the module's own flags, hit and miss. About 13.                                                                                                                                                                                                                                                                                                                           | roll-kinds   |
| `summons`, the runs where part 8b reads the chip    | 80, 70 (`MIDI=1`), 79 (`DND5E6=1`), 62 (`SKEW=058`) | Part 8b: the held save's chip names 4d8 at the 4th (3d8 with module 0.58.0). One more in each run that reads it.                                                                                                                                                                                                                                                                                       | held-damage  |
| `summons`, every run (`:409-419`)                   | unchanged                                           | The answer's `inFoundry` 3: a value, no count.                                                                                                                                                                                                                                                                                                                                                         | midi-someone |
| `toasts` (`:114`)                                   | 157                                                 | T10a: a press on a stepped result's × and Roll damage held until let go. About 159.                                                                                                                                                                                                                                                                                                                    | toast-holds  |
| `endturn`, the runs where part 9 runs (`:242-244`)  | 85, 89, 85                                          | Part 9: the press in the same instant; after its press check, a phone turned (390 × 844 to 844 × 390) under a card held by focus on Undo, the pointer on the header's blank space and no tooltip or popover open, its top at the turned phone's start, below the header; a save asked by `W.cards.saveCard` under a held card (`prompts: true` on its campaign). About two more in each, set as built. | toast-holds  |
| `constant`, the runs where part 6 runs (`:384-386`) | 24, 24 (`MIDI=1`), 24 (`DND5E6=1`)                  | Part 6: a second token of dnd5e's copy summoned onto the den while the arena's is the one used, no tab of its own. 25 each; `SKEW=053` (`:387`) skips part 6 and stays 7.                                                                                                                                                                                                                              | constant-tab |

Added on 2026-12-21, on the owner's word: the row `constant`.

Changed on 2026-12-23 to match the build: the wants as set. `results DND5E6=1` 13. `summons` 81, 71,
80 and 63, `SKEW=053`'s 6 and `SKEW=057`'s 38 unchanged. `toasts` 161, T10a's two presses at 390
and 768. `endturn` 87, 91 and 87, `SKEW=035`'s 5 unchanged, part 9's press on the card's words sent
with the move onto them by the DevTools protocol in one go, the 300 ms rest taken out. `constant` 25
in each of its three runs, `SKEW=053`'s 7 unchanged, part 6 waiting for the page's read after the
summon, then watching the tabs through `SEEN_WITHIN` more. With the module just before each item's
commit, `results` fails at 2 of 13, `summons` at 41 of 81 and `constant` at 16 of 25. At the
landing, on a fresh build of cda727b with the module at 0a650d0, 87 runs passed at their wants first
time, as did 24 paired runs at the landed module commits; `lanes.conf` and `skew.conf` are
unchanged, and no shot is new.

"64 suites, 152 runs" (`e2e/README.md:5`) stays.

## Owner questions

Nine, each **open**, with what's recommended. With no answer by the commit a question gates, the
recommended answer is built, but for Q1, which gates `midi-someone`'s module commit 2 and its app
commit: those wait for it. Words a player sees are yours; those here are proposals.

**Answered on 2026-12-21, your word: "Take all nine".** Each is answered as recommended, the
first option in its row, so no commit waits: Q1 is the mark, and Q5 today's words, so no new words
a player sees.

| Q   | Item | The question                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | Options (the recommended first)                                                                                                                                                                                                                                                                              | Gates                                      |
| --- | ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------ |
| Q1  | 182  | How should the app learn that a transformation finished in Foundry needs someone under Midi-QOL?                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | Foundry tells the app beforehand that the spell needs someone, so the picker asks for a target before anything is sent; an app not yet updated keeps today's behaviour, the spell refused after sending (Recommended); stop offering such spells under Midi; leave it to the refusal after sending, as today | `midi-someone` module commit 2, app commit |
| Q2  | 182  | Should the mark also say so of a use Midi's Requires Targets refuses at no one?                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | Transformations only now, Requires Targets a new item (Recommended); also under "always"; also under "combat" and "tokens"                                                                                                                                                                                   | `midi-someone` module commit 2             |
| Q3  | 182  | A Midi-QOL transformation that turns its caster into a form (dnd5e 6's "form" mode, which dnd5e puts on the caster whoever is picked) but can be aimed at others: with no one picked, should it go ahead, where today it's refused for want of a target? One aimed only at the caster is cast at the caster, as in Q4. The module's stand-in, read from Midi's source but not tried, has Midi leave this mode to dnd5e, which turns the caster when the card's Transform is clicked; whether real Midi does is a table check. If it doesn't, a use with no one picked would spend its spell slot or use and transform no one (Midi warns in Foundry); the table check casts one at no one and watches. Under dnd5e 5 such a "form" is a creature's, refused at no one as today. | It goes ahead where Midi's Requires Targets setting doesn't ask for a target, as any use does (Recommended), dnd5e itself turning the caster; keep refusing it; stop offering it under Midi                                                                                                                  | `midi-someone` module commit 1             |
| Q4  | 182  | Should a marked transformation of Midi's own on its user alone be cast at their token, as an unmarked one is since module 0.59.0?                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | Fold it in here (Recommended); a new item                                                                                                                                                                                                                                                                    | `midi-someone` module commit 1             |
| Q5  | 182  | What should the picker say when a transformation needs someone and no one is listed?                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | Today's words for a use that needs someone (Recommended); proposed: "The game needs someone to transform."; proposed: "Midi-QOL transforms only those you target."                                                                                                                                           | `midi-someone` app commit                  |
| Q6  | 179  | While the turn's card holds, what should it do when what it starts below moves down? Following moves Undo from under a resting pointer, the prompt's button coming into its place; only a press already begun holds the card.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | Follow it down under a resting pointer, never during a press, and keep its place while focus is in it (Recommended); keep its place as built; follow under focus too; let its time run again                                                                                                                 | `toast-holds` commit 2                     |
| Q7  | 179  | When the window is resized or a phone is turned while your pointer or focus is on the turn's card, should the card move to its new place straight away? Anything that shifts a moment after the resize (the companions' row re-wrapping) then waits until you move off the card, or, if only the pointer rests on it, the card follows it down (Q6).                                                                                                                                                                                                                                                                                                                                                                                                                            | It moves to its new place straight away, even while your pointer or focus is on it, while a roll result coming or going still moves nothing held (Recommended); kept as built: it moves only once you move off it                                                                                            | `toast-holds` commit 1                     |
| Q8  | 178  | What should hold the roll results where they are?                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | A press in either toast area holds both until it's let go; focus in either keeps them where they're drawn against focus, keys and scrolls, while they still follow the turn's card and the game's prompts (Recommended); also the pointer resting on them; a press alone                                     | `toast-holds` commit 1                     |
| Q9  | 179  | Should a pane with no sheet yet hand up the companions' row, for the card to start below it?                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | Yes (Recommended); no, as batch 19's "No sheet" point left it (`docs/plans/batch-19/README.md:352-353`)                                                                                                                                                                                                      | `toast-holds` commit 3                     |

Why each is recommended, and what each changes, is in its area plan's "Questions for the owner".

Added on 2026-12-21, on the owner's word: item 188's four questions were asked apart and answered
that day at 8:06 PM, each as recommended: which token the one tab acts on, "Newest placed
(Recommended)"; a second token another player owns, "Stays on Bob's row (Recommended)"; the rarer
setups, "Later batch (Recommended)", now item 189; summons of several, "Keep their own tabs
(Recommended)" (`constant-tab.md`, "Questions for the owner"). None of the four is open.

Added on 2026-12-21, from the plan's recheck: one more of item 188's is **open**, found by its
critics that day and not yet asked. Should a token in the active combat outrank the newest placed,
so that a constant companion summoned again mid-fight leaves the pin on the token in the tracker,
whose turn End Turn in the app then still ends (`constant-tab.md`, "Risks")? Options: no rank for
a fight, the newest placed as answered (the plan's); a token in the active combat first. It gates
`constant-tab`'s module commit 2; with no answer by then, the plan's is built.

Added on 2026-12-22, on the owner's word: answered that day at 7:51 AM Eastern, "Newest placed
wins": no rank for a fight, the newest placed taking the pin mid-fight too, whether or not another
token of it is in a combat, as planned and built (`constant-tab.md`, "Questions for the owner").
None of item 188's is open.

## To check at the table (draft)

For v0.62's "To check at the table", which the documents pass writes: built and tested against
stand-ins only, with dnd5e 5.3.3 and 6.0.5, and Midi-QOL's stand-in, so each of these is a first
real reading.

1. **Item 178,** on a laptop with Chrome: Tab onto a control under a waiting roll result, so the
   results step below it; then click its Roll damage, and another's ×: each click lands, and the
   results stay where they stepped until the button is let go.
2. **Item 180:** with the turn's card stepped below a control with keyboard focus, move the mouse
   onto its words and click at once: the card stays where it stepped. A quick tap on its words on a
   tablet with a keyboard: the tap lands on the card, and the card doesn't move until the finger
   lifts.
3. **Item 179:** with the pointer resting on the turn's card, have the game ask a save that comes
   under the tabs: the card moves down below it, and its buttons are in reach (the prompt's now
   under the pointer where Undo was). With focus on Undo instead, the card stays put. Turn a phone
   with the card held: it's measured at once. Choose a companion's tab for the first time while the
   card shows: it comes below the companions' row.
4. **Item 182, with Midi-QOL (your table):** a transformation that Midi transforms only at its
   targets, marked Used in Foundry, out of a fight: its picker offers no No target and says why; in
   a fight, at a target, it's posted. Under dnd5e 6, a transformation of Midi's of mode "form" that
   can be aimed at others goes with no one picked, and the card's Transform, clicked in Foundry,
   turns the caster, as dnd5e 6 would; cast so at no one, its slot or use is watched: if Midi
   transforms no one and spends it all the same, Q3 is answered anew. A marked Midi transformation
   on its caster alone, as Wild Shape is, is cast at the caster.
   Changed on 2026-12-23 to match the build: its row reads "Gamemaster transforms", the app's words
   for a transformation the Gamemaster finishes in Foundry from its card, not Used in Foundry.
5. **Item 183, at a dnd5e 6 world:** an attack from the app at two targets shows Hit or Miss on each
   in the app's chat; one under total cover shows Miss. The app's table view names the attack's row
   and its damage's by their action and the item, as at a dnd5e 5 world. With Midi-QOL there too,
   the same.
6. **Item 184:** cast the 2024 Conjure Animals at the 4th and, while it's held, look at its Save's
   row: its damage chip says 4d10, not 3d10; with this device not sending rolls to the game, tapping
   the chip throws 4d10.
7. **Added on 2026-12-21, on the owner's word, item 188:** with last session's Steel Defender token
   left on another scene, press Use in the app: one tab, the pin on the new token; delete it and the
   pin goes back to the old; then drag the marked NPC from the Actors sidebar onto the scene in
   play: one tab, the pin on the one dragged. Two on one scene: one tab, the newer; hide it and the
   pin moves to the one in view; show it again, reload, then relaunch the world: the newer still,
   else Foundry's order isn't the order placed. Summon it again in a fight: the pin moves to the new
   token, and End Turn is refused on the old one's turn.

Changed on 2026-12-23 to match the build: ROADMAP.md's v0.62 section holds these seven, in this
order, each made true of the build. Check 3's turned phone places the card at once, below the
header. Check 4's picker says "No encounter, so there’s no one to target.", and the one on its
caster alone is cast at the caster under Requires Targets too. Check 4's row reads "Gamemaster
transforms", not Used in Foundry. Check 5 under Midi-QOL says the app's attack is Midi's, its
activities in dnd5e's place by default, its card telling each target's Hit or Miss where Midi shows
its hits, which item 183 doesn't change; and, with Replace dnd5e activities off, that it's told as
dnd5e's own attack is with Midi-QOL: at one target by its total's highlight, at two each target's
only where players are told every result. Check 6 ends with the chip at 3d10 again once
concentration ends. Check 7 says End Turn is refused on the old token's turn, as chosen on
2026-12-22, and adds one more token given another character's player: the pin stays, and that token
is on the other character's row.

Added on 2026-12-23, on the owner's word: the section holds an eighth, item 194's settings window:
one list and one box on the campaign's Player actions tab, each setting as it was, and one changed
kept.

## Risks

- **Midi-QOL under dnd5e 6 is the stand-in's alone** for 183 and 182. The fix builds a typed
  message's source from its own data: if Midi writes a `flags.dnd5e.roll` of its own under dnd5e 6
  that disagrees, it's no longer read. The stand-in puts its rolls on its card as they are
  (`test/fvtt/midi-fake.mjs:759`), read as the card is, and `area-check.mjs`'s new case reads Midi's
  use card under `MIDI=1 DND5E6=1`; what real Midi writes under dnd5e 6 is known only from the
  table's check 5.
- **Mode "form" under Midi-QOL** rests on the stand-in's reading of Midi's source, not tried
  (`test/fvtt/transform5e.mjs:560-576`: under dnd5e 6 Midi leaves it to dnd5e, and the card's
  Transform turns the caster). Q3's answer posts it as any use; if real Midi transforms only its
  targets in this mode too, as it does its others, a use at no one spends its slot or use and posts
  its card, Midi warns, and no one is transformed (as `midiNeedsTargets`' own comment expects,
  `scripts/command-uses.mjs:1318-1322`); check 4 casts one at no one and watches the slot.
- **The toasts' hook takes more on.** The press guard, the focus hold and the window's resize and
  turn go into `useClearOfFocus` (`src/hooks/use-clear-of-focus.ts`), with their listeners, the
  card's pointer hold staying its own; a release that's never heard (a press dragged out of the
  window) is caught by `pointercancel`, `lostpointercapture` and the window's `blur`, each tested.
  The log's `ResizeObserver` keeps asking every hold, as it hears every toast that comes or goes. A
  resize or turn marks the toasts until the second frame after the last, which covers React's render
  of the new start; a change it sets off later (a companions' row wrapping anew) isn't measured
  through a hold.
- **A held part's label from a scaled clone** costs a clone per held row as a sheet is built, as
  `stepCost` and `forwardCount` already do (`scripts/sheet-rolls.mjs:1169`, `:1670`); only rows of a
  spell its character concentrates on, a handful.
  Changed on 2026-12-23 to match the build: at least two clones per held row, as `rollsIfAny` reads
  an item's rows twice where it's given the sheet's descriptions, as the Features, Inventory and
  Spells tabs give them: once to see whether it rolls anything, then with the descriptions. Keeping
  one clone per item through a build was declined, as it would add state (held-damage-break-r1-04).
- **Added on 2026-12-21, on the owner's word, a token folded into a constant companion's tab is no
  one's companion** (188): not seated after its character in Foundry's initiative, its saves not
  asked in the app, its chat lines not marked as the companion's, its turn not one End Turn in the
  app ends; so a token summoned again mid-fight takes the pin from the one in the tracker, which a
  rank for a token in the fight would keep, the owner's call. "Newest placed" rests on Foundry
  holding a scene's tokens in the order placed, which the stand-in does and nothing here shows of
  Foundry after a relaunch; and no hook lists anew on an item, so a summon profile's count changed
  reaches the app with the next list (`constant-tab.md`, "Risks").
  Added on 2026-12-22, on the owner's word: no such rank, "Newest placed wins" ("Owner questions").

## How the batch is built and checked

- **Before work:** the rename lane merged in both repositories (or each lane on its head, restacked
  after); the module's harness set up (`npm ci`, `npm run test:setup`).
- **Per area:** a builder per lane part; an independent reviewer who breaks the code on purpose to
  prove each test catches what it claims (each area plan names its proofs); up to three fix rounds,
  then a round for minor points.
- **Landing:** a lander puts the part on the branch and runs its checks. Module: the guard
  (`node test/import-layers.mjs`) per commit, the touched harnesses' runs per commit, then
  `npm test` at the head against the baseline. App: the whole Jest, typegen, `tsc`, ESLint and
  Prettier, each commit passing Jest, `tsc` and ESLint alone, and the e2e runs its plan names at
  their wants; a paired app commit's runs with the module checkout at its module commit. An
  independent verifier checks each landing.
- **The documents pass:** a writer, then checks, until a check finds nothing blocking. The module's
  PROTOCOL.md read whole against the scripts as landed; its README.md's Layout rows for the changed
  scripts (`chat-data.mjs`, `sheet-rolls.mjs`, `target-counts.mjs`, `in-foundry.mjs`,
  `command-uses.mjs`) where their words go untrue; `test/README.md`'s rows for `activity5e.mjs`;
  CLAUDE.md §8's count, unchanged. The app's CHANGELOG `## v0.62.0-rc`; README.md's v0.62.0 row;
  ROADMAP.md's done record for the six items, the found items (below), and v0.62's "To check at the
  table". Prettier on every document changed. Added on 2026-12-21, on the owner's word, for 188:
  the module's README.md "Constant companions" paragraph and its Layout row for
  `scripts/creatures.mjs`; ROADMAP.md's done record for 188 and its Known limits line on a constant
  companion with tokens on several scenes, rewritten for 0.62.0 (`constant-tab.md`, "Documents").
- **Final checks:** `npm test` in the module (59 harnesses, 148 runs); the whole e2e on a fresh
  build (64 suites, 152 runs, each at its want); the app's checks (Jest, typegen, `tsc`, ESLint,
  Prettier on the documents, `next build`).
- **Pull requests:** the module's first, then the app's, each opened on your word.

## The release

- **The app deploys first,** so that the app reading `someone` is live before a module sends it; a
  module that sends it to an app that doesn't read it can't, as it's sent only at `inFoundry` 3.
- **Module 0.62.0:** once its pull request is merged, on your word, the tag `v0.62.0` is pushed; the
  release workflow stamps `module.json`'s `version`, `manifest` and `download` from it (the
  committed copy stays stale on purpose) and creates the release, which Foundry reads from
  `releases/latest/download/module.json`.
- **The app's v0.62.0:** its CHANGELOG heading `## v0.62.0-rc` becomes `## v0.62.0 - <date>` as the
  module's tag is pushed, as batch 20's became v0.61.0's in the rename lane.
- **Release note, proposed (your words):** "Under dnd5e 6, your attacks from the app now show Hit or
  Miss on each target in chat."
- **Added on 2026-12-21, on the owner's word:** module 0.62.0 ships 188 too, in the same release
  and order: the app deploys first, then the tag. Release note, proposed (your words): "A constant
  companion summoned again, or dragged onto a scene from the Actors sidebar, while another token of
  it is placed keeps one tab in the app; a summon of several still shows each one." It names the two
  ways it doubled for you; the setups left as they are (`constant-tab.md`, "Left as they are") still
  give a second tab.

## Open points

The planner's calls, each the plan's until you say otherwise:

- **The field's name, `someone`,** after the picker's own word for a use that must be made at
  someone (`src/features/sheet/components/use-picker/types.ts:92-93`), and its gate, a new
  `inFoundry` format, 3, rather than a new feature key: it's a mark on uses finished in Foundry,
  which `inFoundry` already governs (`midi-someone.md`).
- **The predicate lives in `target-counts.mjs`,** Ground, beside `midiRequiresTargets` and
  `midiHoldsCount`, reading `activity.transform?.mode` itself (`transformMode` is in
  `sheet-transform.mjs`, layer 4, which Ground may not import) and dnd5e's generation from
  `dnd5e-generation.mjs`, Ground too, an import it gains: mode `"form"` is the user's own under
  dnd5e 6 alone. Its header comment and its line in `test/import-layers.mjs`'s `LAYERS` (`:94`),
  which say it imports only `midi-economy.mjs` and holds more targets than a count, are rewritten in
  commit 1 to name the import and the predicate too.
- **The card's return:** at once as `held` is let go, as today; within a frame as a press ends or
  focus leaves a toast area. No assertion changes (`toast-holds.md`).
- **Two of the first draft's questions are calls:** total cover reads Miss, as `coveredOutcome`
  already has it for a typed message (`roll-kinds.md`); and a held part's damage is worked out in
  the module, where 0.61.0 already works out its `tableDamage` (`held-damage.md`). So the questions
  are nine, numbered afresh.
- **No new words a player sees,** if Q5 is answered as recommended; the release note above is a
  proposal.

## The stale claims of the six items

Read against e601969, cdc24f2 and the rename lane:

- **Item 178** (`ROADMAP.md:1371`): holds (`MOVES`, `src/hooks/use-clear-of-focus.ts:45`; the
  measure, `:96-99`).
- **Item 179** (`:1387`): holds (`turn-toast.tsx:94-98`; `use-clear-of-focus.ts:88-99`).
- **Item 180** (`:1398`): holds (`turn-toast.tsx:129`; `use-clear-of-focus.ts:83-87`; the 300 ms
  rest, `e2e/endturn-e2e.mjs:1027`).
- **Item 182** (`:1417`): holds (`scripts/command-uses.mjs:1328-1336`, `:1178`;
  `scripts/sheet-rolls.mjs:1708`; `src/features/sheet/utils/transforms.ts:80`).
- **Item 183** (`:1357`): "Not traced end to end, and no harness case reads it." is stale: traced,
  and a harness block reads it, failing without the fix (`roll-kinds.md`). The rest holds.
- **Item 184** (`:1428`): "Display only: what is rolled is right." is stale in part: what the game
  rolls is right (with Damage on its own off the chip uses the Save in the game, `chipsOf`,
  `src/features/sheet/components/action-entry/utils.ts:141-157`; with it on the game rolls
  `tableDamage`, at the level held), but where this device doesn't send rolls to the game, or the
  game doesn't take uses (`src/features/sheet/components/character-pane/roll-actions.ts:122`), the
  chip is rolled in the app from the row's `damage` (`damageTarget`,
  `action-entry/utils.ts:645-672`; `use-damage-rolls.ts:75-77`), the spell's own level's dice. The
  rest holds.

## Found items to record

To be numbered from 185 under "Found while planning Batch 22" when this plan lands, each "In no
batch yet":

- **Requires Targets in the mark:** a use that Midi-QOL's Requires Targets would refuse at no one,
  marked as `someone` is, if Q2 is answered as recommended.
- **The `activity5e.mjs` stand-in and dnd5e 6's typed messages:** the stand-in's world posts a typed
  message's flags as given, and under `DND5E6=1` its `use` writes dnd5e 5's `flags.dnd5e`
  (`activity`, `item`, and `targets`, `[]` unless a harness turns on `port.targets`) on 6's use
  cards too (`test/fvtt/activity5e.mjs:676`, `:638-644`), where 6.0.5 writes only `system`
  (`module/documents/activity/mixin.mjs:239-243`). So a card the module names no targets on
  (Midi-QOL's use card without `ownCard`, dnd5e's own) is read from those flags in the harness, not
  from `system` as under real dnd5e 6, and no case can show 183's `system` path for it. Under
  `DND5E6=1` its `use` should write only `system`, as 6.0.5 does, and its own attacks what the
  module writes, so that the harnesses read 183's paths.
- **A held utility part's own roll** (`rollFormula`) is sent at the spell's own level, as 184's
  damage was; found planning 184, the same fix's kin.

Added on 2026-12-21, on the owner's word: item 189, found planning 188 and numbered at once, the
rarer lineages a constant companion's tab doesn't yet fold in (where dnd5e's copy is the one marked,
dragging the NPC it was made from, or a sibling copy dnd5e makes of it; where the NPC marked is a
sidebar Duplicate of the homebrew NPC the summon names, dnd5e's copy of that NPC), "Later batch
(Recommended)": recorded in ROADMAP.md with 188, "In no batch yet."

Changed on 2026-12-23 to match the build: the three above are ROADMAP.md's items 185 to 187, under
"Found while planning Batch 22". One more was found building it, item 193, under "Found while
building Batch 22", "In no batch yet": two older Jest files, the spells tab's and the manual dice
file's, whose cases ran past Jest's 5 s timeout in the app landing's first whole run, while the type
generation, the type check and ESLint ran beside it on 4 cores, and passed run again alone and
whole.

## The size

About 3 to 4.5 working days in this project's way of working: lanes, reviews breaking the code on
purpose, fix rounds, landings, the documents pass and the final checks. By area: `roll-kinds` S
(about half a day to a day, with its paired check), `held-damage` S (about a day), `midi-someone` M
(about one and a half days, the module's two commits and the app's), `toast-holds` M (about two to
two and a half days, with its dozen Jest cases, part 9's save and its proofs run five times). Lane 1
is about 2.5 to 3 days and lane 2 about 2.5 to 3, side by side; the documents pass and the final
whole e2e about 0.75 to a day after. Batch 20, planned on 2026-12-15 at 11 to 16 days for seven
items, was tagged on 2026-12-19; this batch's items are smaller and its lanes fewer.

Added on 2026-12-21, on the owner's word: `constant-tab` M (about 2.75 days, with its paired check),
in lane 1 after `midi-someone`, so lane 1 is about 5.25 to 5.75 days and the batch about 6 to 6.75
with the documents pass and the final checks. Told to the owner that day: the pull requests most
likely on Friday, December 25, at the latest on Tuesday, December 29, with 188.

## ROADMAP edits when this plan lands

Cited as ROADMAP.md stands after the rename lane (8e37ccf, unchanged at 4c57026):

1. **The batch list,** after entry 21 (`ROADMAP.md:844`), a new entry: "22. Items 178, 179 and 180
   (the toasts' holds), 182 (a transformation finished in Foundry under Midi-QOL refused at no one),
   183 (a roll's kind under dnd5e 6 where the module's own flags are on its message) and 184 (a held
   part's damage chip at the spell's own level): the fix-ups found in batches 19 and 20, set on
   2026-12-21, on the owner's word, planned in
   [docs/plans/batch-22/](docs/plans/batch-22/README.md)."
2. **The intro's sentence on batches done and set,** after its last (`:756-764`, ending "so the
   batches left were to come 19, 20 and then 18, as usage allows."): "On 2026-12-21, on the owner's
   word, 22 was set, the fix-ups found building 19 and 20, to be built next; 18 waits on the owner's
   calls."
3. **Each item's "In no batch yet."** made "In batch 22.": 183 (`:1357`), 178 (`:1371`), 179
   (`:1387`), 180 (`:1398`), 182 (`:1417`), 184 (`:1428`).
4. **The stale claims,** corrected in the same commit: item 183's "Not traced end to end, and no
   harness case reads it." made "Traced in planning batch 22, and shown by a harness block that
   fails without the fix."; item 184's "Display only: what is rolled is right." made "What the game
   rolls is right; where the app rolls the chip itself (this device not sending rolls to the game),
   it throws the spell's own level's dice."
5. **The found items** above, numbered from 185, under a new "Found while planning Batch 22".

Added on 2026-12-21, on the owner's word, made with this plan's item 188 (ROADMAP.md as it stands at
763e944):

6. **Item 188,** after 187, under "Asked for on 2026-12-21, after the last session", its owner's
   words, "In batch 22."; entry 22 of the batch list naming it; and the intro's sentence on batches
   set, that it joined 22 that day.
7. **Item 189,** under "Found while planning item 188", "In no batch yet."
8. **Known limits:** a summon whose profile names another creature than the one marked shows as its
   own summoned tab beside the constant one: point a profile naming a creature at the NPC marked, or
   mark the NPC imported from the pack entry it names; for a Challenge Rating summon, mark the NPC
   imported from the pack entry it picks, a hand-made NPC marked staying two tabs. And a copy
   Foundry makes alone (a sidebar Duplicate, or a compendium drag, a player given Owner of it) shows
   as that player's own tab beside the constant one: drag the marked NPC from the Actors sidebar
   instead.
