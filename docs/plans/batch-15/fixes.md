# Batch 15's fixes: items 141, 142, 143, 145, 146 and 151

The owner's word, 2026-12-08: "add 145, 146, 142, 143, 151 and 141 to batch 15", to be done and
tested this evening. Batch 15's six areas are landed and pushed (app 552af1a, module 8c431c1), its
whole checks passed, and its documents are written; module 0.59.0 is not tagged and no PR is open.
These six were found building it (ROADMAP.md "Found while building Batch 15") and were sized against
the code on 2026-12-08: a reader and a skeptic per item, with the file:line evidence, the hidden
scope the skeptic found and the corrections to the reader. Where the two disagreed, the skeptic's
corrections were checked against the code and won.

No item asks a design question. The calls below settle the small choices the sizing left open; they
are final.

## Areas, in landing order

1. `keys`: item 141 (app).
2. `checks`: items 146 and 151 (app Jest) and 142 and 143 (e2e), app only.
3. `level`: item 145 (module only).

The documents (CHANGELOG.md, ROADMAP.md, e2e/README.md's prose, docs/plans/batch-15/README.md,
PROTOCOL.md's prose) are written in one documents pass after all three land. A lane changes only
what its code needs beside it: e2e/regress.sh wants, e2e/README.md's counts where a want it states
changes, and the module's test/README.md counts (unchanged here: 57 harnesses, 143 runs).

## 141: the theme's and Roll results' radio groups answer the arrow keys (`keys`)

- Move `src/features/sheet/utils/arrows.ts` (and its test, if it has one) to `src/utils/arrows.ts`
  with `git mv`, beside `tab-keys.ts`: the theme toggle is a shared component in `src/components`,
  and nothing there imports from `@/features` (the app's CLAUDE.md §4 and §7, and its ESLint layer
  zones). Update the five importers (form-picker, beast-list, summon-creature-list, profile-choice,
  chip-row) and the header comment. No logic change.
- `src/components/theme-toggle/theme-toggle.tsx`: one Tab stop on the chosen theme (`stopOf`), the
  arrows choosing as they move (`arrows`), as item 123's chip rows do. Before hydration the stop is
  Light on the server and in the first render alike. The one change covers both places the toggle is
  drawn (the site header and the cog).
- The cog's Roll results (`sheet-settings.tsx`'s `ResultsSetting`): the same.
- The owner's item-123 answer (picker-Q2 A, 2026-12-03: a choice of one is a radio group with one
  Tab stop, and the arrows choose as they move) settles the behaviour, including that arrowing Roll
  results to Banner chooses Banner (and so clears the toasts showing, as a click on it does).
- Show All/Prepared and Actions layout are aria-pressed toggle buttons, out of scope.
- Tests: Jest only, as item 123 left its keys to Jest (no new e2e check; theme's want stays 15):
  theme-toggle.test.tsx (one stop on the chosen theme; Right/Down/Left/Up with wrapping, calling
  setTheme and moving focus; the server render's stop), sheet-settings.test.tsx (the same for Roll
  results; the cog's first-focus expectation moves from Light to the chosen theme where the mock
  says 'system').
- Help doesn't change (picker.md: the arrows are what any radio group answers).
- e2e to rerun, each at its want: theme, toasts (solo: under both locks), phone, favoriting (both
  runs), launch.

## 146: the Bardic Inspiration waits after a poll (`checks`)

- `src/features/sheet/__tests__/character-pane.integration.test.tsx`: the waits for
  'At the table: 13' (near :6480) and 'Not made at the table' (near :6744) keep Testing Library's
  default 1000 ms, while the app's first look at a request comes after its own CHECK_EVERY, 1000 ms.
  Give both `{ timeout: 3000 }`, as the file's other waits after a poll have.
- Proof: raise CHECK_EVERY for a moment (or slow the first poll) so the old waits fail and the new
  pass; then restore. Then the file, the whole Jest, tsc and ESLint.

## 151: a transformation's request and tray words pinned by Jest (`checks`)

- `src/features/sheet/__tests__/transforms.integration.test.tsx` gains casts modelled on
  `summons.integration.test.tsx` (its `jest.setTimeout(20_000)` and `{ timeout: 5000 }` waits, so
  the new test doesn't carry 146's flaw), with `mockTurnCombat` for the foe (its Goblin):
  1. Polymorph under dnd5e (choosable, not atOnce) cast from the picker: its creature listed (the
     listing answered as req-1), the Wolf chosen, the Goblin ticked; the posted use carries
     `transform: { profile, creature }` with its slot and targets; the tray reads the full
     "Cast at the table · your Gamemaster transforms Goblin into a Wolf from the card".
  2. A transformation cast with nothing to pick (the `withPresets` path, use-picking.ts near
     :152-153, `transformPresets`): its request carries `transform: { profile }`.
  3. If it costs little, Midi's atOnce words ("Goblin transformed into a Wolf").
- Proof: drop, one at a time, the `transform` spread in use-picking.ts (near :135), in
  `src/features/rolling/hooks/use-table-rolls.ts` (near :327), `transforming` in use-picking.ts
  (near :110) and in use-sheet-roller.ts (near :571/:580), and the withPresets fill: a new test
  fails each time, and passes once restored. No product change.

## 142: cookbook's dishes within the minute counted alike at any time (`checks`)

- `e2e/cookbook-e2e.mjs` part 10 (near :761-766): keep the loop's statuses, stopping at the first
  post that isn't a 202 (and capped, so it can't spin to the run's TIMEOUT), then one check after
  it: the link counts five in the last minute and every post was a 202, naming how many it posted.
- `e2e/regress.sh`: `run cookbook 102 TIMEOUT=600` becomes 99. The DND5E6=1 and SKEW runs end
  before part 1 and are unchanged. e2e/README.md's count of the plain run, where it states 102,
  becomes 99 (its "flaws of the checks' own" prose is the documents pass's).
- Proof: the plain run as it is, and once with a temporary extra dish posted just before part 10
  (so it posts fewer): both at 99 and exit 0; then drop the temporary dish. Then cookbook's three
  runs, each at its want.

## 143: companionsaves' part 8 waits for part 7's notice to go (`checks`)

- `e2e/companionsaves-e2e.mjs` part 7 (near :391-412): the wait for the Spirit's prompt to close
  (near :407, `until(...).catch(() => {})`) throws, with a clear message, instead of going on
  silently. No new counted check: the four wants stay 46, 46, 38 and 7.
- Part 8 (near :414-424): after `choose(alice, 'self')`, wait (up to 30 s) until Alice's banner has
  exactly one "Roll Dexterity saving throw" and no "Companions asked" notice, then make the same
  check as now. The trap the skeptic found: a wait for the notice placed before
  `choose(alice, 'self')` passes at once and proves nothing, because the self panel is hidden while
  the Spirit's tab is chosen and getByRole skips hidden elements.
- Proof: cut part 7's settle short for a moment (straight from the card's deletion to part 8): the
  old part 8 fails on the notice and the new one passes; then restore. Then the four runs, each at
  its want.

## 145: a fixed spell level on anything but a spell names the slot dnd5e spends (`level`)

- `scripts/sheet-rolls.mjs` `slotSteps`: for an item carrying `flags.dnd5e.spellLevel`, raise each
  step's `resolveLevel` by `Math.max(0, value - base)` (guarded with `finite`), keeping the step's
  `scaling` at 0 so `spentSlotOf` and `featureScaling` (command-uses.mjs) still find their own
  level. The amount-mode sibling with it: a spell-slot target scaling by amount names
  `scaledCost(target, value - base)`, as dnd5e's `resolveCost` spends. Comments made true.
- Nothing else in the module changes (`scaleAsUsed` already counts it as dnd5e does), and the app
  needs no change (it reads `level`).
- Harness, `test/fvtt/feature-slots.mjs`: a non-spell fixture with `flags.dnd5e.spellLevel`
  `{ value: 3, base: 1 }` and a utility way with a slot target scaling by level (and one by amount);
  S2 names `{ level: 3, amount: 1 }` (and the amount fixture's amount); a use spends the 3rd with no
  slot sent, and with 1sts but no 3rd left is refused "consume". Under both dnd5e releases and Midi
  (the four feature-slots runs). Counts unchanged (57 harnesses, 143 runs).
- PROTOCOL.md: no change needed; its `spellSlot` row already says the level it spends at by default,
  which the code now does. 0.59.0 is unreleased, so no Additions entry.
- Checks: the guard, the four feature-slots runs, then the whole npm test under the lock; the uses
  e2e lane (its plain and MIDI runs) as insurance that Wild Companion's slot way is untouched.
