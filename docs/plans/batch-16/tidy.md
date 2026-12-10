# Batch 16, `tidy`: items 136 and 149

Planned on 2026-12-08 (Eastern), from the app at b3b1d5b on `claude/dazzling-dirac-m8cq54` ("docs:
v0.59.0 released", one commit beyond main). Read only: nothing was run, no `.env` was opened, and
no session was read from the database. The app's alone: nothing in the module, its stand-ins, its
harness or `PROTOCOL.md` changes. Cited lines are the app's at b3b1d5b. Nothing a player or a
Gamemaster sees, hears, sends or presses changes: the area adds two small files and three tests,
moves one helper, and changes a few lines in fourteen files. It ships with the app's next deploy,
with module 0.60.0's batch, under CHANGELOG's `## v0.60.0-rc`.

## The items

- **Item 136, tidy-ups found building item 130** (ROADMAP.md:1038-1043), set in batch 16 on
  2026-12-03 ("add 125, 136 to batch 16"). Two things:
  - Wild Shape's list of Beasts keeps the latest ask's answer by a guard no test pins
    (`wild-shape/use-beasts.ts`), where the summoning's like guard is pinned
    (`use-summon-creatures.test.ts`).
  - Words capitalized by hand outside the summoning (`description-link/utils.ts`, `end-turn.ts`,
    `move-words.ts`, `table-view.ts`, and a second helper, `capitalize`, in `favorites/utils.ts`)
    could use the shared `capitalized` (`src/utils/wild-shape-words.ts`).
- **Item 149, one switch, drawn five times** (ROADMAP.md:1118-1126), set in batch 16 on 2026-12-08
  ("If any can slot nicely into existing batches 16/17/18 then do that", read as an app tidy-up
  beside 136). The app's switches, a track and a knob, are each drawn where they're used: as a
  hidden checkbox (`peer sr-only`), Public device on Sign in, the picker's Spend, the sheet's
  settings' four and Modify Damage's Maximum and Critical hit; and as a button, Engulf in Flames'.
  One small shared switch component, or its track and knob alone, could draw them all alike;
  nothing at the table would change, so long as each keeps what it does now with Enter, its name,
  its height and its disabled look.

The owner said nothing more of either. Batch 16 is "the module's tidy-ups" and "fixes to the
harness and the e2e alone" (2026-11-30), so nothing here changes what anyone sees or does.

**The items' words against the head.** Every name and path holds; the short paths are, in full:

- `src/features/sheet/components/wild-shape/use-beasts.ts`, and
  `src/features/sheet/components/use-picker/use-summon-creatures.test.ts`.
- `src/features/sheet/components/description-link/utils.ts`, `src/features/table/utils/end-turn.ts`,
  `src/utils/move-words.ts`, `src/utils/table-view.ts` and
  `src/features/sheet/components/favorites/utils.ts`. These five are every hand capitalizing in
  `src/` outside tests (grep of `charAt(0).toUpperCase`, `[0].toUpperCase`, `toLocaleUpperCase` and
  `capitali`); `firstLetter` upper-cased (`src/utils/initials.ts:15`,
  `src/components/avatar/utils.ts:4`, `sheet-tiles/utils.ts:25`, `campaign-order.ts:99-105`) takes
  initials, not a sentence's capital, and stays. The item doesn't name `capitalized`'s other
  reader, the pane's log of a spell slot spent or restored (`use-pane-commands.ts:203`), there
  already when it was written (9ce64c7); since then the picker's calls have gone from two to three
  (`use-picker/utils.ts:594`, the line above a transformation's button, item 132, e9b6685).
- `src/app/login/public-device-switch.tsx`,
  `src/features/sheet/components/use-picker/spend-switch.tsx`,
  `src/features/sheet/components/sheet-settings/sheet-settings.tsx`,
  `src/features/rolling/components/modify-roll/modify-damage.tsx` and
  `src/features/sheet/components/action-chips/enchant-switch.tsx`. These are every `role='switch'`
  in `src/` (grep). The distribute dialog's and the recipient list's `peer sr-only` are radio and
  checkbox cards, as the item says (`distribute-dialog.tsx`, `recipient-list.tsx`).
- Item 149 says each "keeps what it does now with Enter": the head differs among them more than
  the item says (below), and the plan keeps every difference.

## What happens now

### Wild Shape's Beasts (item 136)

- **The hook.** `useBeasts` (`use-beasts.ts:10-26`) numbers each ask (`asking`, `:12`), sets
  "loading" (`:15`), and on an answer drops it unless it is the latest ask's
  (`if (token !== asking.current) return`, `:17`); else it keeps the list or the reason (`:18-22`).
  `useSummonCreatures` (`use-summon-creatures.ts:12-33`) is the same guard over another answer, and
  says so ("as Wild Shape's Beasts are", `:9`).
- **Where it's asked.** `useWildShape` takes it (`use-wild-shape.ts:69`). Learn a form… and
  Replace… in the Known forms manager open the Learn view, which asks afresh each time
  (`showLearn`, `use-wild-shape-dialog.ts:113-120`), and Try again asks again after a refusal
  (`beast-list.tsx:40`).
- **What a player sees.** At the druid's own pane, from Known forms…: "Finding Beasts…" while the
  game lists them, then a search, their count and each Beast as a radio, or why not with Try again
  (`beast-list.tsx:23-45`). Two asks overlap where a player opens the Learn view, goes Back and
  opens it again before the first answer comes: the guard keeps the second answer, whichever comes
  last. The Gamemaster's page offers no Wild Shape
  (`wild-shape.test.tsx:372`, "offers nothing at the Gamemaster's page").
- **What pins it now.** The summoning's guard: `use-summon-creatures.test.ts:46-63` (an earlier
  answer after the latest dropped) and `:65-78` (a refusal kept, unless a later ask is out). Wild
  Shape's: nothing. There is no `use-beasts.test.ts`, and `wild-shape.test.tsx`'s Beasts cases
  answer each ask before the next (`:1082-1172`, one held answer; `:1174-1218`, a refusal, then Try
  again); the e2e's Learn a form… waits for each list before it asks again
  (`wildshape-e2e.mjs:535-578`). Deleting `use-beasts.ts:17` passes every test (read: no case holds
  two asks at once).

### Words capitalized (item 136)

- **The helper.** `capitalized` (`src/utils/wild-shape-words.ts:31-34`): the first letter in
  capitals, the rest as it was. Read by Wild Shape's words (`:64`, the ribbon's "Your Gamemaster's
  game isn't taking Wild Shape now."; `:305`, why the Beasts weren't listed), the picker's
  (`use-picker/utils.ts:41`, `:575`, `:584`, `:594`) and the pane's log of a spell slot spent or
  restored (`character-pane/use-pane-commands.ts:6`, `:203`). No test calls it by name.
- **By hand, five times:**
  - `sentence` (`description-link/utils.ts:423-426`): a reason as a sentence of its own, under Ask
    the table where the table can't be asked: in a description link's save or check menu
    (`askItems`, `:352`) and in an Actions tab check chip's (`tableUseItems`, `:386`, from
    `action-chips/check-chip.tsx:79`), such as "This device doesn't send your rolls to the table."
    (`description-link.test.tsx:560`; `action-entry.test.tsx:425`).
  - `reasonSentence` (`end-turn.ts:253-256`): the turn toast's line (`turn-toast/utils.ts:93`,
    `:103`), such as "Too many rolls at once." (`end-turn.test.ts:182-193`).
  - `moveWords` (`move-words.ts:333-336`): a move made with no mover named, in the tray and the
    move's status, such as "Gave 5 gp to Vex" (`move-words.test.ts:96`). It reads `done[0]`, which
    would throw on an empty string; `doneWords` (`:272-304`) never gives one.
  - `kindLabel` (`table-view.ts:524-533`): a kind of damage that has neither the module's word nor
    dnd5e's, by its key, as "Homebrew" (`table-view.test.ts:1079-1094`).
  - `capitalize` (`favorites/utils.ts:3-6`), a second helper the same as `capitalized`: a favorite
    check's proficiency, "Wisdom · Proficient · Passive 14" (`favorite-row.tsx:22`, `:349`;
    `favorites.integration.test.tsx:157-158`). Nothing else imports it, and no test names it.
- Tests and the e2e capitalize by hand too, as fixtures: `table-view.test.ts:138-139` (the module's
  `damageLabel` as it sends it); and in the e2e, which can't import the app's TypeScript, fifteen
  suites' own `capital` (`alone-e2e.mjs:108`, `uses-e2e.mjs:179` and thirteen more;
  `world-030.mjs:287` exports one too), the damage links at `step1-e2e.mjs:147` and
  `step2-e2e.mjs:181`, and a label at `gmroll-e2e.mjs:208`. The module's stand-ins, which the e2e
  reaches as `e2e/fvtt` (a link to the module's `test/fvtt`), word Foundry's own (`dice-core.mjs:79`
  and others): the module's, not this area's.

### The switches (item 149)

Each draws the same track and knob: a span `relative h-5 w-9 rounded-full transition-colors`,
`bg-primary` on and `bg-border` off, holding a knob `absolute top-0.5 size-4 rounded-full bg-card
shadow-sm transition-[left]` at `left-4.5` on and `left-0.5` off. The four drawn after a checkbox
add `shrink-0` and a ring while the checkbox has keyboard focus
(`peer-focus-visible:ring-2 peer-focus-visible:ring-primary`). What differs, at the head:

- **Public device**, on Sign in (`public-device-switch.tsx:20-51`). A hidden checkbox,
  `role='switch'`, in a label: named "Public device", its hint (and, while on, its note) by
  `aria-describedby`. Space turns it, as a checkbox; Enter by its own handler (`:28-32`). The label
  is `min-h-11 sm:min-h-9`. Never disabled.
- **Spend**, in the picker's damage on its own (`spend-switch.tsx:22-59`). The same, named by its
  `label`, such as "Spend a pact slot (3rd level)", its hint by `aria-describedby`, with a `ref`.
  Space, and Enter by its own handler (`:32-36`). `min-h-11 sm:min-h-9`. Never disabled.
- **The sheet's settings' four**, behind the cog: Send to the table, Damage on its own, Enter dice
  results manually, and Favorites on the Character tab (`SwitchSetting`,
  `sheet-settings.tsx:237-300`, drawn at `:125`, `:133`, `:143` and `:155`). The same, each named
  by its label, its hint by `aria-describedby`. Space alone: no handler, and no form, so Enter does
  nothing. The label is `min-h-11`. Disabled (Damage on its own, while Send to the table is off),
  the label is `cursor-not-allowed opacity-60`, the input disabled, and it is drawn off whatever is
  stored (`shown`, `:253`).
- **Maximum damage (or healing) and Critical hit**, in Modify damage… (`Toggle`,
  `modify-damage.tsx:216-256`, drawn at `:175` and `:183`). The same checkbox, but its hint is
  inside the label, so its name is both, "Critical hit Every die twice."
  (`description-link.test.tsx:1736-1738`), with no description. Space turns it; Enter submits the
  form round it, so it rolls (HTML's implicit submission, as user-event does it too; read, not
  tried in a browser). The label has no minimum height: `items-start` beside two lines, the track
  `mt-0.5`. Never disabled.
- **Engulf in Flames**, the Actions tab's enchant switch (`enchant-switch.tsx:63-88`). A
  `<button role='switch' aria-checked>`, its `aria-label` the action's title, its `title` "On: tap
  to end it" or "Off: tap to use it". Enter and Space, as any button. The button is `p-1.5` round
  the track. Disabled while on its way, or on with nothing to end (`:70`), it is
  `disabled:opacity-40`. Its focus shows as the browser's outline on the button; the track has no
  ring and no `shrink-0` (`:77`), as it sits alone there.

One more difference, in the drawing alone: Engulf in Flames' knob is at `left-[1.125rem]` on
(`:84`), the same 18 pixels as `left-4.5` under Tailwind 4's default `--spacing` of 0.25rem (the
app sets none: no `--spacing` in `src/app/globals.css`).

**What finds them now**, by role and label, among others (Jest names a `switch` 82 times in 14
files, the e2e in 15 suites), all to stay as they are:

- Jest: `sheet-settings.test.tsx` reads the track as the input's next sibling and the knob as its
  first child (`trackOf`, `:38`), with `bg-primary`, `bg-border`, `left-4.5` and `left-0.5`
  (`:615-633`), and the label's `cursor-not-allowed opacity-60` and `min-h-11` (`:610-613`,
  `:636-652`); `use-picker.alone.test.tsx:281-290` (Spend turns with Space and Enter);
  `public-device-switch.test.tsx:48-57` (with Enter); `enchantments.integration.test.tsx:174`,
  `:302` (named, disabled); `description-link.test.tsx:143`, `:1516-1519`, `:1736-1738`, `:2082`,
  `actions-tab.test.tsx:499` and `character-pane.integration.test.tsx:3235-3238` (Modify damage's,
  by `/^Critical hit/` and `/^Maximum damage/`, and the whole name); `roll-tray.test.tsx:731`,
  `:913`; and the cog's in `storage.golden.test.tsx:191-199`, `:269-271`. No snapshot holds a
  switch's markup (`src/__tests__/golden/__snapshots__/`: no `h-5 w-9`, `left-4.5` or
  `role="switch"`).
- The e2e: by role and exact name (`alone-e2e.mjs:293-295`, `dice-e2e.mjs:114`,
  `endturn-e2e.mjs:1112`, `favorites-e2e.mjs:437`, `manualdice-e2e.mjs:308`,
  `signin-e2e.mjs:245`, `activities-e2e.mjs:1120`); a tap on the wrapping label
  (`ancestor::label[1]`: `alone-e2e.mjs:324`, `:382`, `dice-e2e.mjs:117`, `signin-e2e.mjs:254`,
  `endturn-e2e.mjs:1113`, `favoriting-e2e.mjs:1856`, `feedback-e2e.mjs:1789`);
  the label's text, classes and height and its block's classes (`alone-e2e.mjs:326-334`,
  `:362-374`, `:506-514`; `rolls-e2e.mjs:771`); the label's own words tapped
  (`phone-e2e.mjs:425`; `links-e2e.mjs:963`, `:1036`, `:1161`, "Critical hit" exact).

## The plan

### At the table

Nothing changes. Every switch keeps its control, role, name, description, keys, height, disabled
look and focus ring, and looks as it does; every capitalized word reads as it does; Wild Shape's
Beasts behave as they do.

### Item 136: the Beasts' guard pinned

**`src/features/sheet/components/wild-shape/use-beasts.test.ts`** (new), beside the hook, as
`use-summon-creatures.test.ts` is beside its own, in its shape: a reader whose answers come when
the test gives them, each to its own ask (`heldReader`), and a small list of Beasts made in the
file (`formsOf(name)`: one `BeastEntry`, `more: false`, `limits`). `describe`
"features/sheet/wild-shape/use-beasts, from module 0.40.0 (item 136)":

- "keeps the latest ask's answer, an earlier one coming after it dropped": two `loadBeasts`, both
  `loading`; the second answered, its list kept (`{ status: 'done', forms, more }`, without
  `limits`); the first answered after, the second's list still kept.
- "says why the game didn't list them, unless a later ask is still out": one ask refused, kept as
  `{ status: 'failed', reason }`; two more asks, the earlier of the two refused, still `loading`.

`use-beasts.ts` doesn't change.

### Item 136: one `capitalized`

**`src/utils/capitals.ts`** (new). `capitalized(text)`, moved from `wild-shape-words.ts:31-34`
with its comment, its code unchanged, and a header saying it is the app's one way to start a
sentence with a capital, for the words of every feature. It imports nothing.

**`src/utils/capitals.test.ts`** (new). One `it.each`: "your Gamemaster's game" → "Your
Gamemaster's game"; "fire" → "Fire"; "Proficient" unchanged; "1st-level spell slot" unchanged (no
letter first); "" → "".

**Changed, each its import line and the lines named:**

- `src/utils/wild-shape-words.ts`: `capitalized` goes (`:31-34`), and the file imports it from
  `@/utils/capitals` for `:64` and `:305`.
- `src/features/sheet/components/use-picker/utils.ts:41` and
  `src/features/sheet/components/character-pane/use-pane-commands.ts:6`: import from
  `@/utils/capitals`. Nothing re-exports it from `wild-shape-words.ts`.
- `src/features/sheet/components/description-link/utils.ts:425`: `sentence` returns
  `` `${capitalized(reason)}.` ``.
- `src/features/table/utils/end-turn.ts:255`: `reasonSentence` returns
  `` `${capitalized(fragment)}.` ``. Its name, export and callers stay.
- `src/utils/move-words.ts:336`: `capitalized(done)`.
- `src/utils/table-view.ts:532`: `return capitalized(type)`.
- `src/features/sheet/components/favorites/utils.ts:3-6`: `capitalize` goes; the file keeps
  `focusRowIfLost`. `favorite-row.tsx:22` imports `capitalized` from `@/utils/capitals` and `:349`
  calls it.

### Item 149: one track and knob

**`src/components/switch-track/switch-track.tsx`** (new, one exported component, no
`'use client'`: it holds no state and handles nothing, and each of its five importers is a client
component already). `SwitchTrack({ on, className })`, its props inline and `Readonly`, as
`Chevron` (`src/components/chevron/chevron.tsx`) has its own. It draws exactly the span and knob
the four checkboxes draw now: `aria-hidden`; the track `relative h-5 w-9 shrink-0 rounded-full
transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-primary`, `bg-primary` or
`bg-border`, then `className`; its one child the knob, `absolute top-0.5 size-4 rounded-full
bg-card shadow-sm transition-[left]`, `left-4.5` or `left-0.5`. Its comment says: hidden from
screen readers, as the control it's drawn in says whether it's on; drawn just after a hidden
checkbox, its `peer`, it rings while that has keyboard focus; inside a button the button's own
outline shows focus, and the ring never shows, as no `peer` comes before it.

**`src/components/switch-track/switch-track.test.tsx`** (new):

- `it.each` on and off: hidden from screen readers; the track `bg-primary` and the knob
  `left-4.5`, or `bg-border` and `left-0.5`, and never the other.
- "keeps a place given it beside its own look": `className='mt-0.5'` is on the track with `h-5`
  and `w-9`.

**Changed: each draws `<SwitchTrack on={…} />` in place of its own span and knob, and nothing
else of it changes** (its label or button, input, handlers, wrapper, classes, comments' claims):

- `src/app/login/public-device-switch.tsx:36-49`: `on={device.on}`. `clsx` (`:4`) goes, as
  nothing else here reads it. The header's "drawn as the picker's Spend switch is" (`:9-10`) stays
  true.
- `src/features/sheet/components/use-picker/spend-switch.tsx:40-53`: `on={on}`. `clsx` (`:4`)
  goes.
- `src/features/sheet/components/sheet-settings/sheet-settings.tsx:279-292`, in `SwitchSetting`:
  `on={shown}`, so a disabled switch is still drawn off. `clsx` stays (`:256`, `:265`, `:357`).
- `src/features/rolling/components/modify-roll/modify-damage.tsx:236-249`, in `Toggle`:
  `on={checked} className='mt-0.5'`. `clsx` stays (`:144`). The hint stays inside the label, so
  the name stays "Critical hit Every die twice.".
- `src/features/sheet/components/action-chips/enchant-switch.tsx:74-87`: `on={on}`. `clsx` (`:3`)
  goes. Its knob's `left-[1.125rem]` becomes the shared `left-4.5`, the same 18 pixels; its track
  gains `shrink-0`, which nothing can shrink in a button that holds it alone, and the `peer` ring,
  which never shows there.

The Enter handlers of Public device and Spend stay where they are, and the cog's and Modify
Damage's gain none.

### The module

Nothing changes: no script, no LAYERS row, no README Layout row, no harness run.

## Protocol and older versions

Nothing is sent or taken that wasn't. PROTOCOL.md gains nothing. Every change is in the app's own
drawing and words, so it works the same with every module the app reads, back to the oldest in
`e2e/skew.conf`, and an older app gets nothing new from module 0.60.0 by this area.

## Calls made in planning

- **The track and knob alone, not a whole switch.** The nine switches share only the drawing. The
  rest differs on purpose and the item asks that it stay: a checkbox or a button; a hint described
  or inside the name; Enter by a handler, by the form or not at all; a label 44 or 36 pixels from
  `sm`, or none; disabled on the label, on the button, or never; a `ref` on one. A whole switch
  would need a prop for each, the "universal" component the app's CLAUDE.md warns against
  (section 2), and would move the labels the e2e taps and reads. Sharing the track keeps every
  label, input and handler where it is, so no selector or assertion changes.
- **Its home is `src/components/switch-track/`.** Its users are a route (`src/app/login`) and two
  features (`sheet`, `rolling`): their lowest common ancestor is `src`, and a component shared
  across features goes in `src/components` (CLAUDE.md section 4), beside `Chevron`, another small
  mark drawn alike wherever it's used.
- **No `'use client'`.** It has no state, effect or handler (CLAUDE.md section 5); its importers are
  client components, so it is bundled with them. `icons/die.tsx`, `empty-state.tsx` and
  `skeleton.tsx` have none either; `Chevron` has one it doesn't need, left as it is.
- **The ring stays on the track, as a `peer` ring, for all five.** It needs no flag: in Engulf in
  Flames' button no `peer` comes before the track, so it never shows, and the button keeps the
  browser's outline it has now.
- **`className` for Modify Damage's `mt-0.5`,** not a flag: the track sits beside two lines there,
  `items-start`, and the margin is where it stands, not what it is.
- **The Enter handlers aren't shared.** Two copies of four lines, in two switches; the cog's and
  Modify Damage's have none on purpose. A shared handler would be a helper for two.
- **`capitalized` gets a file of its own, `src/utils/capitals.ts`.** Its users are now in
  `src/utils`, `src/features/sheet` and `src/features/table`: application-wide, so `src/utils`
  (CLAUDE.md section 4), where it is now, but in Wild Shape's words. Left there, the table's turn
  toast, the moves' words and the chat's damage would import Wild Shape's words for one function.
  It doesn't go into `articles.ts`, which is "a" or "an". Named for what it holds, as `initials.ts`
  and `articles.ts` are. Its name stays `capitalized`, the name six calls use now, where
  `capitalize` has one, and `capitalize` goes. No re-export from `wild-shape-words.ts` (CLAUDE.md
  section 7): its two other importers change their import lines, as `arrows.ts`' five did when it
  moved (CHANGELOG v0.59.0, Refactors).
- **`sentence` and `reasonSentence` stay two.** They are the same rule, a fragment as a sentence,
  but each is its feature's own, `reasonSentence` exported and tested by its name
  (`end-turn.test.ts:182-193`). Each becomes one line over `capitalized`; merging them would widen
  the item.
- **`useBeasts` and `useSummonCreatures` stay two hooks, each with its own test.** The guard is the
  same four lines, but each maps a different answer into a different state; a generic "latest ask"
  hook would be an abstraction for two (CLAUDE.md section 1, DRY with judgment), and the item asks
  only that the guard be pinned. The new test is a copy of the summoning's in shape, so the two read
  alike.
- **The hand capitalizing in fixtures stays:** `table-view.test.ts:138-139` writes what the module
  sends, which shouldn't come from the app's own helper, and the e2e's can't import the app's
  TypeScript. Folding the fifteen suites' own `capital` into `world-030.mjs`'s is an e2e tidy-up
  item 136 doesn't name, in suites the `e2e` area changes (`alone`, `uses`): left as it is.
- **No new assertion of Engulf in Flames' look.** Nothing pins it now; it draws `SwitchTrack` with
  the `on` its `aria-checked` already says, which `enchantments.integration.test.tsx` checks, and
  the track's look is `switch-track.test.tsx`'s.
- **Found, not changed:** the switches differ in their keys and names (What happens now). The item
  says they keep them, so the plan does, and proposes a ROADMAP item in no batch (Documents).

## Questions for the owner

None.

## Tests

### Jest, colocated

- **`src/features/sheet/components/wild-shape/use-beasts.test.ts`** (new), two cases (The plan).
  Proved: with `use-beasts.ts:17` deleted, both fail (the first ends with the earlier ask's list,
  the second `failed`, not `loading`); restored, both pass. `wild-shape.test.tsx` passes either way,
  which is the gap the item names.
- **`src/utils/capitals.test.ts`** (new), five rows. Proved: with `capitalized` returning its text
  unchanged, it fails, and so does a test of each of the five sites, which shows each is wired to
  it: `description-link.test.tsx:560` (`sentence`), `end-turn.test.ts:182-193`,
  `move-words.test.ts:96`, `table-view.test.ts:1079-1094` and
  `favorites.integration.test.tsx:157-158`; and the Wild Shape words' own
  (`wild-shape-words.test.ts:62-67`, "isn't taking Wild Shape now"). The words golden fails too, on
  its moves and turn toasts (`src/__tests__/golden/words.golden.test.tsx`): the mutation is run
  without `-u`, so no snapshot is written. Restored, all pass.
- **`src/components/switch-track/switch-track.test.tsx`** (new), three cases, five tests with its
  minor fixes. Proved: with the on and off classes swapped in `SwitchTrack`, it fails, and so does
  `sheet-settings.test.tsx:615-633`, which now reads the shared track through the cog; restored,
  both pass.
- **No assertion in another test file changes.** Every case that finds these switches, or reads
  these words, holds as it is (What happens now): a change that only moves code changes no
  assertion. If one must change, something at the table changed, and the reviewer sends it back. As
  built, with its minor fixes, three read their switch's track as well:
  `public-device-switch.test.tsx` and `use-picker.alone.test.tsx` off and on, and
  `description-link.test.tsx` Critical hit's on, level with its label's first line.
- **What the reviewer checks besides,** in `src`: no `charAt(0).toUpperCase` or `[0].toUpperCase`
  left in a `.ts` or `.tsx` file but `capitals.ts` and the fixture at `table-view.test.ts:139`; no
  `h-5 w-9` but in `switch-track.tsx` and its test; and in the built CSS (`next build`), `left-4.5`
  as `calc(var(--spacing) * 4.5)` with `--spacing` 0.25rem, the 18 pixels Engulf in Flames' knob
  had.
- Jest grows by three suites and twelve tests with its minor fixes. No document counts Jest.

### The module harness

None: nothing in the module changes. test/README.md keeps "57 harnesses, 143 runs".

### The e2e

No suite, want, run or skew run changes. e2e/README.md keeps 63 suites and 150 runs. The lane
runs seven of the suites that find these switches, one or more for each, at its want in
`e2e/regress.sh`, as the proof that nothing at the table changed: `signin` (Public device,
`:307`); `alone` (Spend, the cog's Damage on its own and Send, Modify damage's Critical hit; plain
run, `:208`); `links` (Modify damage's Critical hit tapped by its words; plain, `:84`);
`activities` (Engulf in Flames; plain, `:87`); `phone` (the cog's Send tapped by its words,
`:89`); `manualdice` (Enter dice results manually; plain, `:102`); and `favorites` (Favorites on
the Character tab, `:40`, `X=1`). Their screenshots (such as activities' `flame-tongue-on-390`)
show the switches as they were; nothing compares them, and the builder looks at Engulf in Flames'
and one cog switch's, before and after, by eye. The batch's whole regression covers the rest:
`dice`, `endturn`, `favoriting`, `feedback`, `help`, `laterdice`, `typed`, `rolls` and `toasts`
find or tap the cog's switches too.

A FAIL on one of e2e/README.md's known races ("Things to know") is rerun alone with `ONLY=name`,
never loosened: here, alone's part 17 deferred "as it opens, focus on the chip picked in its first
row", focus on the Spend switch (item 108, the `e2e` area's, where this lane runs before it
lands), and manualdice's "ticked and saved, Erebor keeps it…".

## Documents

- **CHANGELOG.md, `## v0.60.0-rc`, Maintenance** (merged with the other areas' entries in the
  documents pass):
  - **Refactors.** "Every switch's track and knob is drawn by one component, `SwitchTrack`
    (`src/components/switch-track/`): Public device on Sign in, the picker's Spend, the sheet's
    settings' four, Modify damage's Maximum and Critical hit, and Engulf in Flames'. Each keeps its
    own label or button, name, keys, height, disabled look and focus ring, and looks as it did
    (item 149). `capitalized` moves, its code unchanged, from Wild Shape's words
    (`src/utils/wild-shape-words.ts`) to `src/utils/capitals.ts`, for every feature's words; the
    reason under a menu's Ask the table, the turn toast's line, a move's words and a kind of
    damage's word, capitalized by hand, use it, and the favorites' own `capitalize` gives way to it
    (item 136). (app, items 136 and 149)"
  - **Jest tests.** "`use-beasts.test.ts`, new, pins Wild Shape's Beasts keeping the latest ask's
    answer, an earlier one coming after it dropped, as `use-summon-creatures.test.ts` pins a
    summoning's creatures; `capitals.test.ts`, new, pins `capitalized`; and `switch-track.test.tsx`,
    new, the track and knob on and off. (app, items 136 and 149)"
  - **ROADMAP kept current** (the batch's one entry, written in the documents pass) names item 154
    below, found planning item 149, in no batch, under "Found while building Batch 16".
- **ROADMAP.md:**
  - Item 136's text (`:1038-1043`) gives way to "Item 136, tidy-ups found building item 130, Wild
    Shape's Beasts' guard pinned and one `capitalized` for the app's words, is done, in
    [CHANGELOG.md](CHANGELOG.md)'s v0.60.0.", under "Found while building Batch 14".
  - Item 149's (`:1118-1126`) to "Item 149, the app's switches drawn by one track and knob, is
    done, in [CHANGELOG.md](CHANGELOG.md)'s v0.60.0.", under "Found while building Batch 15".
  - Batch 16's entry (`:635-640`) is marked done by the documents pass, once every area lands.
  - The v0.60 section: nothing of this area to check at the table.
  - Known limits: nothing added or taken away.
  - **A new item, in no batch,** under a new heading, "Found while building Batch 16", after item
    153, as batch 15's found items stand under "Found while building Batch 15"; numbered by the
    documents pass (154 at the head: no other area's plan files one): "**The switches' keys and
    names, not alike:** Spend and Public device turn with Enter as with Space, and Engulf in
    Flames, a button, with either; the sheet's settings' four don't, as nothing handles Enter
    there; and Modify damage's Maximum and Critical hit are named with their hint, 'Critical hit
    Every die twice.', where the others' hints describe them, and Enter there rolls, as in any
    field of its form (read, not tried in a browser). Item 149 kept each as it was. They could turn
    alike, and be named alike. The owner's to say. Found planning item 149. In no batch yet."
- **README.md** (rows and limits), **PROTOCOL.md**, the module's **CLAUDE.md**, **README.md** and
  **test/README.md**, and **e2e/README.md**: nothing.

## To check at the table

None. Nothing rests on reading dnd5e, Foundry or Midi-QOL, and nothing at the table changes.

## Risks

- **A wrapper round the track.** `sheet-settings.test.tsx:38` reads the track as the input's next
  sibling, and its knob as the track's first child: `SwitchTrack` must render that span itself,
  with no fragment holding anything before it and no wrapping element. As planned it does.
- **A label moved or reworded.** The e2e taps labels by `ancestor::label[1]` and by their words,
  and reads their classes, heights and their blocks' classes (`alone-e2e.mjs:326-334`,
  `:506-514`). The plan changes only what is inside the label after the input; a builder who
  touches more breaks `alone`, `signin`, `phone` or `links`, which the lane runs, or `dice`,
  `endturn`, `favoriting` or `feedback`, which tap a cog switch's label in the batch's whole
  regression.
- **Engulf in Flames' look.** Its knob's class changes from `left-[1.125rem]` to `left-4.5`. They
  are equal only while `--spacing` is Tailwind's default; the built CSS check above proves it, and
  the screenshot shows it.
- **A missed importer of `capitalized`.** `tsc` and ESLint fail on an import of a name
  `wild-shape-words.ts` no longer has, so none can be missed silently.
- **`moveWords` on an empty string** now gives "" where `done[0]` would throw; `doneWords` never
  gives one, so nothing a player sees changes.
- **The Prettier and ESLint import order** of the fourteen changed files: the builder runs both.

## Overlaps with the other areas

- **e2e (items 108 and 120):** `e2e/alone-e2e.mjs` reads the cog's switches and the picker's
  Spend, from part 1 to part 17, as a hidden `input[role=switch]` in a `label`, its hint by
  `aria-describedby`, its label's and block's classes and heights (`flip`, `switchLook`,
  `pickerLook` and `setSpend`, `:324-384`). This plan changes the tracks only, so none of those
  helpers changes. The `e2e` area changes `openPicker` (`:385-400`), just below them, which reads
  `pickerLook`, for part 17's deferred focus check (item 108): no line shared, so either lands
  first. Whichever is second runs `alone` with both (this lane's plain run, or the `e2e` area's
  own runs); before item 108 lands, a part 17 FAIL with focus "on the Spend switch" is that known
  race (The e2e, above), not this area's.
- **commands (item 102):** it copies the app's `articleOf` (`src/utils/articles.ts`) into the
  module and reads `articles.test.ts`; this plan adds `capitals.ts` beside them and changes
  neither. Its "a" or "an" in Wild Shape's lines is the module's; no word this plan touches.
- **imports (item 69) and harness (items 94, 118 and 125):** the module and its harness alone; no
  file shared. Item 118 changes `test/fvtt/dice-core.mjs`, which 49 e2e suites reach (`e2e/fvtt`
  is a link to the module's `test/fvtt`), five of this lane's seven among them (`alone`, `links`,
  `activities`, `phone`, `manualdice`): whichever of the two lands second, its e2e runs carry the
  other's change.
- **Every area:** CHANGELOG.md's v0.60.0-rc Maintenance (Refactors, Jest tests), and ROADMAP.md's
  batch 16 entry, done lines and any found items, written in the documents pass.

## Size

**S.** Two new small files (a component of about twenty lines and a function of two) and three new
tests, one function moved, and a few lines in fourteen files; no module code, no e2e change, no
owner question. Most of the time is the proofs: three mutations in Jest, the greps, the built CSS,
and seven e2e suites' plain runs, one machine lock at a time.
