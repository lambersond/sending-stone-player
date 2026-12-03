# Batch 15, `picker`: items 119 and 123

Planned on 2026-12-03 (Eastern), from the app at 88bf39b and the module at e14ac92, both on
`claude/dazzling-dirac-m8cq54`. Both items are the app's alone: nothing in the module changes.

## The items

- **Item 119, the picker says nothing of who can't be ticked** (`ROADMAP.md:827-832`). It lists
  the combatants of the encounter shown and no one else (`targetsOf`), so a party member who isn't
  in it, or anyone at all out of an encounter, can't be ticked, with no word why. What stopped a
  fourth for Bless at the table on 2026-11-27 was most likely its plain count of 3, not this. "The
  picker could say that only those in the fight can be targeted, at both seats." Its Known limit
  (`ROADMAP.md:1122-1123`): "with no fight a spell is cast at its user or at no one, and nothing
  says why". Found planning item 114.
- **Item 123, the picker's chip rows are radio buttons the arrow keys don't move between**
  (`ROADMAP.md:857-865`). Every chip row in the use picker ("Cast at", "At level", "Ammunition",
  "Mode", the summon rows) is a fieldset of buttons with the role of radio buttons, each its own
  Tab stop, with no arrow keys, so a screen reader announces radio buttons that don't answer the
  keys a radio group does. "One Tab stop for each row, the chosen chip, with the arrows to choose
  within it, or plain toggle buttons (`aria-pressed`) if every chip should stay a Tab stop." Found
  walking item 121's one-target tick list.
- **The owner's words.** Item 119 was put in batch 15 on 2026-11-30, item 123 on 2026-12-03 ("add
  123,131, 132 to batch 15"). Nothing else was said of either. One earlier word bears on where
  item 119's line may go: on the owner's word, v0.56.0 took out the line beneath the picker's lead
  (CHANGELOG v0.56.0, Fixes, "No more advice on target counts in the picker", item 121; commit
  405491d), and `e2e/uses-e2e.mjs:747-790` pins "nothing beneath its lead" since. Item 123's own
  text offers two fixes, the second "if every chip should stay a Tab stop": which is the owner's to
  say (picker-Q2).

## What happens now

All of it is the same at the player's seat and the Gamemaster's (a character's or a companion's
pane, `character-pane.tsx:441-455`), on a phone and at a desk.

### Item 119: whom the picker lists, and what it says of the rest

- **Who is listed.** An attack lists `targetsOf(combat)`, the encounter's combatants but the
  attacker (`src/features/sheet/components/use-picker/utils.ts:60-62`); a use lists
  `targetsFor`, the encounter's, its user as Self where it may be (`utils.ts:89-107`). The
  encounter is the view's `combat`: the first under way that the creature is in, else the
  campaign's (`src/types/table.ts:350-355`), passed as `pickFrom` (`character-pane.tsx:159-161`).
  With two encounters at once (item 36) the picker lists the one the creature is in, though the
  Combat tab shows both. Hidden combatants reach neither seat: the app drops them from every view,
  the Gamemaster's too (`src/utils/table-view.ts:1056-1058`).
- **In an encounter.** The picker shows its lead ("Choose who to attack.", "Tick who to target.
  Up to 3 at 1st level."), a search past five (`sections.tsx:14`, `63-72`), the rows under Allies
  and Others (`sections.tsx:77-97`), "No one matches" where a search finds none
  (`sections.tsx:98-100`), then "No target" under a list to tap (`target-list.tsx:63-69`), or the
  Go row under a list to tick (`tick-list.tsx:83-86`). Vex, outside the encounter, simply isn't
  there. A player who searches "Vex" reads "No one matches" and nothing more; a screen reader hears
  "0 targets found" (`sections.tsx:73-76`).
- **Out of an encounter.** `targetsFor` returns none without a combat (`utils.ts:95`), and
  `targetsOf` none. `asks` (`utils.ts:268-332`) opens the picker only where there's a slot, level,
  ammunition or mode to choose (`utils.ts:321-331`); otherwise the attack or use goes at once
  (`character-pane/use-picking.ts:68-83`), at no one (`use-picking.ts:114-119`). Where it opens,
  `whomOf` gives `{ kind: 'attack' }` (`utils.ts:749`, `767`) and the picker shows Attack alone
  (`choices.tsx:363-365`); or `whomOfUse` gives `{ kind: 'use', at: selfPick(…) }`
  (`utils.ts:804-807`): "At: Self" for one made at its user by default, such as a potion, and
  otherwise Cast or Use alone (`choices.tsx:366-377`). Cure Wounds or Bless cast between fights
  goes at no one, and nothing says so. An attack's chat card then says "No target"
  (`src/features/table/components/chat-log/targets.tsx:23-31`, `roll-card.tsx:62-67`); a use's
  says nothing.
- **An encounter with only the character in it.** An attack, or a use only at enemies, lists no
  one, as out of one, and says nothing. A use that may be made at its user (Cure Wounds, Bless)
  lists Self alone, their own combatant (`targetsFor`, `utils.ts:96-106`), so its picker opens for
  it even with nothing else to choose (`asks`, `utils.ts:321-331`).
- **A constant companion with no token** (module 0.54.0). The pane passes no combat
  (`character-pane.tsx:161`, `targetless`, from `companion-pane.tsx:168`). The notice above its
  sheet says its attacks and spells go without a target (`src/features/companions/utils.ts:64-69`),
  but the picker covers it and says nothing.
- **Under Midi-QOL, at no one isn't always at no one.** Where Midi's Requires Targets applies
  ("always"; "tokens" with any token on the Gamemaster's scene; "combat" for a creature in a fight
  as Midi reads one, a constant companion with no token among them), the module refuses an attack
  or use at no one that needs a target before it's made (`"target"`, `scripts/command-uses.mjs:964`,
  `midiNeedsTargets` `:1099-1105`, `midiRequiresTargets` in `scripts/target-counts.mjs:98-102`;
  `PROTOCOL.md:3371-3373`), and the tray says "a target can’t be picked, or there are too many"
  (`src/utils/roll-reasons.ts:38`). The app can't tell beforehand. Read in the module, whose
  comments cite Midi's source; Midi's own isn't on disk (`test/fvtt/midi-fake.mjs` stands in).
- **Help** says, under Attacks, "then tap who you attack, or No target"
  (`src/features/help/constants.ts:41`), and nothing of who can be.

### Item 123: the chip rows and the keys

- **The row.** `ChipRow` is a `fieldset` and its `legend` (`chip-row.tsx:7-19`): a group named by
  its legend. **The chip.** `Chip` is a `button` with `role='radio'` and `aria-checked`, no
  `tabIndex`, no key handling; one that can't be chosen is `disabled` (`chip.tsx:27-45`).
- **The rows.** In an attack's or a use's picker (`choices.tsx`): Cast at, or At level, of a
  spell's slots (`137-158`) or of the levels a spell an item casts at (`160-181`); Ammunition
  (`183-200`); the Enchantment (`201-209`) and a summoning's Creature, or, from module 0.58.0,
  How many (`summon-choices.tsx:45-53`), both `ProfileChoice`; Type and Size
  (`summon-choices.tsx:39-42`, `63-76`); and Mode (`choices.tsx:222-235`). In damage on its own's
  (`alone-choices.tsx`): At level (`73-93`), Ammunition (`96-113`) and Mode (`116-129`), each
  chip a finger tall, the chosen chip of the first row taking focus as it opens
  (`alone-choices.tsx:58-65`, `use-picker.tsx:113`). From module 0.58.0, where its player may
  choose the creature, the Creature row is `SummonCreatureRow` (`summon-creature-row.tsx:31-79`):
  a fieldset of Choose…, or Change… and ×, no chips, which stays a group.
- **The long list.** `ProfileChoice` draws up to four as a `ChipRow` (`profile-choice.tsx:13`,
  `38-52`), more one under another as a `role='radiogroup'` of radio buttons
  (`profile-choice.tsx:54-94`): the same flaw, every one a Tab stop, no arrows.
- **What a keyboard player presses.** Tab stops on every chip that can be chosen: Cast at with
  nine levels is nine stops before the targets. Space or Enter chooses; the arrows do nothing but
  scroll the dialog. A screen reader hears "Cast at, group", then each "radio button, checked",
  whose arrows don't move. Touch is unaffected. The dialog opens with focus on its Close button,
  the browser's first focusable control (`src/components/modal/modal.tsx:36-39`, `99-111`).
- **The app's other radio groups.** Wild Shape's known forms (`wild-shape/form-picker.tsx:56-81`),
  its Beasts (`wild-shape/beast-list.tsx`) and, from module 0.58.0, a summoning's creatures
  (`use-picker/summon-creature-list.tsx:80`, `94-99`; `summon-creature-card.tsx:39`) are roving
  radio groups: one Tab stop, the arrows checking and focusing the next, wrapping, through the
  shared `arrows` (`src/features/sheet/utils/arrows.ts:31-47`), each called from the one checked.
  The theme's Light, Dark and System (`src/components/theme-toggle/theme-toggle.tsx:24`) and the
  cog's Roll results (`sheet-settings/sheet-settings.tsx:321-346`) have item 123's flaw, outside
  the picker. Show All or Prepared and the Actions layout are pressed buttons (`aria-pressed`).
- **What pins it.** The Jest helpers `chips(row)` read a row as `getByRole('group', { name })`
  (`use-picker.test.tsx:65-73`, `use-picker.alone.test.tsx:67-75`); `summons-e2e.mjs:520-537`
  walks Find Familiar's picker at 390 by Tab "through each Creature and Type chip, then Cast".

## The plan

### What a player and a Gamemaster will see and press

The same at both seats, on a phone and at a desk.

- **Item 119, in an encounter.** Under the list of whom to tap or tick, in the list's own small
  grey words, as "No one matches" is: "Only those in the encounter can be targeted." It sits after
  the last row (and after "No one matches", where a search finds none), above "No target" in a
  list to tap and above the Go row in a list to tick. Nothing new beneath the lead. On a phone at
  320 it wraps to two lines inside the dialog; at a desk it's one.
- **Item 119, where the picker lists no one** (it opens for a slot, level, ammunition or mode),
  for an attack, or a use that picks its targets, above its Attack, Cast or Use, and told a screen
  reader as that button's description:
  - no encounter: "No encounter, so there's no one to target.";
  - an encounter with only the character in it: "No one else in the encounter can be targeted.";
  - a constant companion with no token: "Not on a scene, so there's no one to target.".
- **Item 119, what the lines claim.** Who can be picked, not what the game then does: plain dnd5e
  makes it at no one, and under Midi-QOL, where its Requires Targets applies, the game refuses one
  that needs a target, as now (the tray says so).
- **Item 119, where no line is added.** A use made at its user by default keeps "At: Self" and
  gains nothing; nor does one used on its user alone (Shield), one that picks no one (Action
  Surge), an enchantment or a summoning. A use that lists Self alone, in an encounter with only
  the character, gets the line under its list.
- **Item 119, unchanged.** An attack or use with nothing to choose still goes at once out of an
  encounter, unasked (a Known limit says so); who can be picked doesn't change (picker-Q1).
- **Item 123, the keyboard** (picker-Q2's first option). Each chip row is one Tab stop, on its
  chosen chip: Tab from Cast at goes on to the next row's chosen chip, then to the targets. Right
  or Down chooses the next chip that can be chosen and moves focus to it; Left or Up the one
  before; both wrap, and both skip a level with no slot left, an empty ammunition or a level it
  can't be cast at. A row with nothing chosen, or whose chosen chip can't be chosen now, takes Tab
  on its first chip that can. Space, Enter and a click still choose. Arrowing along Cast at
  changes the lead and the list beneath as a click does; nothing is sent until the button at the
  foot. The long list of five or more ways or creatures is one Tab stop too, the arrows moving the
  choice. Damage on its own opens with focus on the chosen chip of its first row, as now, and Tab
  goes row to row, then to the Spend switch and Roll damage.
- **Item 123, a screen reader** hears "Cast at, radio group", then "1st Level, 2 slots left,
  radio button, checked, 1 of 3", and the arrows move it, as a radio group's do. Nothing looks
  different, and touch is as it was.

### The app

**`src/features/sheet/utils/arrows.ts`** (changed)

- `stopOf(ids: string[], chosen?: string): string | undefined` (new): the one Tab stop of a roving
  radio group, the one chosen where it's among those offered, else the first offered; none where
  none is.
- The header names its new users: the picker's chip rows and its long lists (item 123). `arrows`
  itself is unchanged.

**`src/features/sheet/components/use-picker/types.ts`** (changed)

- `ChipOption` (new): `{ id; label; name; note?; disabled?; truncate? }`, the last two booleans
  and the rest strings, a chip in a row: its id, what a screen reader is told, what it shows and
  the muted part after " · " (as "1st · 2 left", "Arrows · 12"), whether it can't be chosen now,
  and whether its name is cut short to the row's width (a way to enchant, a creature).
- `Whom`'s `attack` and `use` gain `untargeted?: string`: why no one is listed, where the picker
  lists no one though it would pick (item 119).

**`src/features/sheet/components/use-picker/constants.ts`** (changed)

- `ONLY_THE_ENCOUNTER = 'Only those in the encounter can be targeted.'` (new), the line under a
  list of targets, kept here for `Sections` and its tests.

**`src/features/sheet/components/use-picker/utils.ts`** (changed)

- `untargetedWords(combat: TableCombat | undefined, targetless: boolean): string` (new): "Not on
  a scene, so there's no one to target." for a constant companion with no token; "No encounter,
  so there's no one to target." with no combat; else "No one else in the encounter can be
  targeted.".
- `whomOf` takes `targetless: boolean` beside `selfTargets`; an attack, or an area attack, with no
  one to list returns `{ kind: 'attack', untargeted: untargetedWords(…) }` (`utils.ts:749`,
  `767`).
- `whomOfUse` takes `targetless`; with no one to list (`utils.ts:804-807`), where `selfPick` gives
  nothing and the use picks its targets (`picksTargets`), it adds `untargeted`.
- `poolChips(pools, spends, choosable?)`, `levelChips(levels, spends, choosable?)`,
  `ammunitionChips(ammunition, spends)` and `modeChips(modes)` (new): the chips of the rows both
  pickers draw, as `ChipOption`s, with today's rules moved here: a pool's label `poolLabel` and
  note "n left" where it spends (else its `label` and no note), disabled at none left where it
  spends or at a level `choosable` refuses (`choices.tsx:143-147`, `alone-choices.tsx:80`; the
  first reads `value === 0`, the second `<= 0`, which the util keeps, the same for a count never
  below 0); a level's id `spell<n>`, label `levelLabel`, note `chargesOf` where it spends and has
  charges, disabled where `short` and it spends or `choosable` refuses (`choices.tsx:164-170`);
  ammunition's label "Name, n left", note its quantity, disabled at none where it spends (always,
  for an attack's, `choices.tsx:189`; `alone-choices.tsx:103`); a mode's label alone.

**`src/features/sheet/components/use-picker/chip.tsx`** (changed)

- `Chip` takes `chip: ChipOption` in place of `label`, `disabled` and children, and
  `stop: boolean`: `tabIndex` 0 for the row's stop, else -1, and `data-chip={chip.id}` for
  `arrows` to find it. It draws `name` (in a `block truncate` span where `truncate`), then
  `note` muted after " · ", so every chip reads as it does now. `ref`, `tall`, `selected` and
  `onSelect` stay. Drawn only by `ChipRow`.

**`src/features/sheet/components/use-picker/chip-row.tsx`** (changed)

- `ChipRow` takes `chips: ChipOption[]`, `chosen?: string`, `onChoose`, `tall?` and
  `chosenRef?: Ref<HTMLElement>` beside `label`, and draws the chips itself. The `fieldset` gains
  `role='radiogroup'` (which ARIA in HTML allows on a fieldset) and `aria-labelledby` its legend's
  `useId`; the ids of those that can be chosen, in order, give the stop (`stopOf`), and its
  `onKeyDown` calls `arrows(event, ids, stop, onChoose, 'data-chip')`, from the stop, so that a
  row with nothing chosen moves on from its first. `chosenRef` lands on the stop chip. The header
  says it's a radio group, one Tab stop, the arrows choosing (item 123).

**`src/features/sheet/components/use-picker/profile-choice.tsx`** (changed)

- Up to four: a `ChipRow` of `{ id, label: said ?? name, name, truncate: true }`.
- More, one under another: the `radiogroup` gains the same roving stop (`stopOf`) and
  `onKeyDown` (`arrows`, `data-profile`); each radio `tabIndex` 0 at the stop, else -1, and
  `data-profile={id}`.

**`src/features/sheet/components/use-picker/choices.tsx`** (changed)

- The four rows (`137-235`) become `ChipRow`s fed by `poolChips(pools, spends, choosableAt)`,
  `levelChips(levels, spends, choosableAt)`, `ammunitionChips(ammunition, true)` and
  `modeChips(modes)`, with `chosen` and `onChoose` from `useChoices` (`slot`/`setSlot`,
  `ammo`/`setAmmo`, `mode`/`setMode`); a level's `chosen` is `slot`, as its id is `spell<n>`.
- `Choices` takes `targetless: boolean` and passes it to `useChoices`.
- `WhomChoice`: `attack` draws `whom.untargeted` above Attack, and `use` above its button, in
  "At: Self"'s look (`choices.tsx:363-377`), the line's id (`useId`, called before the switch)
  given to the button as `describedBy`. "At: Self" stays as it is.

**`src/features/sheet/components/use-picker/go.tsx`** (changed)

- `Go` takes `describedBy?: string`, set as `aria-describedby`, so that a screen reader that
  tabs to Attack, Cast or Use hears why no one is listed.

**`src/features/sheet/components/use-picker/alone-choices.tsx`** (changed)

- Its three rows become `tall` `ChipRow`s fed by `poolChips(pools, slotSpent)`,
  `ammunitionChips(ammunition, ammoSpent)` and `modeChips(modes)`; `focusOf` goes, the first
  shown row taking `chosenRef={first}`.

**`src/features/sheet/components/use-picker/summon-choices.tsx`** (changed)

- Type and Size become `ChipRow`s of `{ id: key, label, name: label }`. `SummonCreatureRow`
  stays as it is: a group of buttons, not a choice of one.

**`src/features/sheet/components/use-picker/sections.tsx`** (changed)

- After the sections and "No one matches", inside the same column, a `p` in its look saying
  `ONLY_THE_ENCOUNTER`. Shown whenever a list is, as only `TargetList` and `TickList` draw
  `Sections`. Their headers say so.

**`src/features/sheet/components/use-picker/use-choices.ts`** (changed)

- Takes `targetless` and passes it to `whomOf`.

**`src/features/sheet/components/use-picker/use-picker.tsx`** (changed)

- `UsePicker` takes `targetless?: boolean` (default false): from module 0.54.0, a constant
  companion with no token on any scene, which its picker says where it would otherwise list
  whom; passed to `Choices`.

**`src/features/sheet/components/character-pane/character-pane.tsx`** (changed)

- Passes `targetless={targetless}` to `UsePicker` (`441-455`), beside `combat={pickFrom}`.

**`src/features/help/constants.ts`** (changed): see Documents.

### The module

Nothing. Both items are the app's; item 119 needs nothing the app isn't sent: the encounter's
combatants, `selfTargets` and a companion's `unplaced` are there today. No script, no LAYERS row,
no README Layout row.

## Protocol and older versions

Nothing is sent or taken that wasn't. PROTOCOL.md gains nothing for this area.

- **An older app with module 0.59.0** gets nothing new from this area: what's sent doesn't
  change.
- **This app with an older module, back to 0.22.0** (the oldest in `e2e/skew.conf`): the same
  line under a list and the same keys, whatever the module, as the picker has listed the
  encounter's combatants since before 0.22.0. A constant companion's "Not on a scene" line needs
  the `unplaced` that module 0.54.0 sends; before it there are no constant companions. Where a
  module before 0.22.0 can't make a use at its user, a potion out of an encounter goes at no one
  and the picker says "No encounter, so there's no one to target.", which is true there too.
- **Under Midi-QOL, any module:** the words hold whatever Midi then does, as they say only whom
  the picker lists; a module before 0.57.0 reads Requires Targets "combat" otherwise, which
  changes whether the game refuses, not what the picker says.

## Calls made in planning

- **Item 119's line goes under the list, not beneath the lead.** The owner had the line beneath
  the lead taken out in v0.56.0, and `uses-e2e.mjs:747-790` pins nothing there (its `beneath`
  stops at the column that holds the list, where the line goes); under the list it sits beside
  "No one matches", where a player who searched for someone missing is looking, and `Sections`
  draws it once for both lists.
- **It shows whenever a list does, not only when someone is missing.** The app can't tell who of
  the party is outside the encounter: a combatant carries no actor id
  (`src/types/table.ts:186-215`), and its name may be its token's. One quiet line is better
  than a guess that's wrong.
- **"Encounter", not "fight".** The Combat tab and Help call it an encounter
  (`src/utils/seat-words.ts:23-26`, `help/constants.ts:187-190`). The words are the same at both
  seats: nothing in them is the seat's to do, and the Gamemaster knows how to add a combatant.
- **Three reasons where no one is listed**, each true of its case: no encounter, no one else in
  it, a constant companion off every scene. One sentence for all three would be wrong for the
  companion, whose encounter is there. The companion's needs `targetless` passed down, as a prop
  beside `combat`, as the pane already derives `pickFrom` from it.
- **The reasons say whom, not what the game does.** "So it goes without a target" would be false
  under Midi-QOL wherever its Requires Targets applies, as the game refuses one that needs a
  target; and "no one else is in the encounter" false at the Gamemaster's seat beside a hidden
  combatant, which neither seat lists. Each line is true at every module, with or without Midi.
- **The reason is the button's description**, not only a line above it: a screen reader that tabs
  from the last chip to Attack hears it there, where it bears on what the button does.
- **The picker doesn't open to say so.** An attack or use with nothing to choose, out of an
  encounter, still goes at once: opening the picker only to say "No encounter" would add a tap to
  every such cantrip and weapon between fights. An attack's card already says "No target"; the
  Known limit says the rest.
- **Item 123: a real radio group, not pressed buttons** (picker-Q2, recommended). The chips are a
  choice of exactly one, which is what a radio group is, and a screen reader already announces
  them so; one Tab stop a row shortens the way to the targets (Cast at's nine levels are one
  stop); the app's Wild Shape forms, Beasts and summoning's creatures already work so, through the
  same `arrows`; and the roles stay `radio`, so the hundred and more `getByRole('radio', …)`
  lookups of the picker keep working, where `aria-pressed` would turn every one into a button's
  and lose "1 of 3". Nothing a player sees changes, and touch is untouched; what a keyboard player
  presses does, which is why it is asked.
- **`ChipRow` draws its chips from data** (`ChipOption`), so the group's role, name, Tab stop and
  arrows live in one place, and the rules of which chip can be chosen, shared by the two pickers
  today in two copies, move to `utils.ts`, where they're tested.
- **Disabled chips stay `disabled`**, skipped by Tab and the arrows, as now; a chosen chip that
  can't be chosen hands the stop to the first that can. The arrows move from the stop, which is
  the chip with focus, not from the chosen, so a row with nothing chosen moves on from its first.
  (The app's other groups pass the one checked, `form-picker.tsx:60`, `summon-creature-list.tsx:97`:
  theirs always has focus on it, or none checked and the first arrow lands on the first.)
- **No Home or End.** The app's other radio groups have none, and a radio group doesn't need them.
- **The `fieldset` stays**, its role made `radiogroup` and named by `aria-labelledby` as well as
  its legend, so the e2e readers that walk fieldsets and legends (`alone-e2e.mjs:357-361`,
  `summons-e2e.mjs:431`, `536`) keep working, and the name holds in every engine.
- **The long list of `ProfileChoice` is fixed too**: it is one of the summon rows and the
  Enchantment's, a radio group already, with the same flaw.
- **The theme's and Roll results' radio groups are left as they are**, outside the picker, and
  recorded as a new ROADMAP item. `summon-creature-list.tsx:80` and the Beasts' own stop lines
  aren't moved onto `stopOf`: unrelated code.
- **Help gains one sentence for item 119 and none for item 123**: it says nothing of the keys of
  Wild Shape's cards either, and the arrows are what any radio group answers.
- **The e2e checks the keys once**, in `summons` part 7, which already walks a picker by Tab, and
  item 119's lines at the player's seat in `uses`, at the Gamemaster's in `gmroll`, and the
  companion's in `constant`, by extending checks that open those pickers; the rest is Jest.

## Questions for the owner

### picker-Q1: Who's listed

**Question:** Item 119: the picker lists only those in the encounter shown, and out of one it
lists no one, so an attack or spell is made at no one, with nothing saying why. The plan has the
picker say so, at both seats. Beyond saying why, should who can be targeted change?

**Options:**

- **Say why only (Recommended).** The picker says only those in the encounter can be targeted,
  and, where it lists no one, why there's no one to target. Who can be picked stays as now. App
  only, no new taps.
- **Also Self outside encounters.** As the first, and out of an encounter a spell or feature that
  may be used on its user (Cure Wounds, Healing Word, Bless) lists Self, as it does in an
  encounter the character isn't in; the game uses it on their token on the Gamemaster's scene, or
  names them on the card, as it has since module 0.22.0. App only, but each such use then opens
  the picker between fights, a tap more even for a cantrip, and party members still can't be
  picked.
- **Say why; plan the party.** As the first, and a new item for a later batch: party members on
  the scene but outside the encounter listed too. That needs the module to send the scene's
  tokens and take a target by token rather than by combatant, a PROTOCOL addition, and both
  repositories' tests.

**Recommendation:** Say why only. It is the item's own fix and adds no taps. Self alone helps only
the caster, and the party outside an encounter is module work best planned on its own; the third
option records it without growing batch 15.

**Answer:** pending

### picker-Q2: Chip keys

**Question:** Item 123: each chip in the use picker's rows (Cast at, Ammunition, Mode and the
rest) is its own Tab stop and calls itself a radio button, but the arrow keys do nothing. Its
item offers two fixes. Which should the chips be?

**Options:**

- **One stop, arrows (Recommended).** Each row one Tab stop, on its chosen chip; the arrow keys
  choose the next or previous chip and move to it, wrapping, as Wild Shape's forms and a
  summoning's creatures do. Cast at's nine levels are one stop on the way to the targets, and a
  screen reader hears a radio group that answers as one, "1 of 9". Arrowing along Cast at changes
  the level, and the lead and list with it, as it goes; nothing is sent until the button.
- **Every chip a stop.** Each chip a plain toggle button (`aria-pressed`), its own Tab stop as
  now; Space or Enter chooses, and there are no arrow keys. Nothing changes as a player tabs past,
  but Cast at stays nine stops, a screen reader hears "toggle button, pressed" with no "1 of 9",
  and about 130 Jest and e2e lookups of the chips turn from radio to button.

**Recommendation:** One stop, arrows. The chips are a choice of one, which is what a radio group
is and what they already tell a screen reader; it is how the app's other pickers already work, and
it keeps the tests' lookups.

**Answer:** pending

## Tests

### Jest

- **`use-picker/chip-row.test.tsx`** (new): the row is a radio group named by its legend; one Tab
  stop, on the chosen chip, and Tab from it leaves the row; Right and Down choose and focus the
  next chip that can be chosen, skipping a disabled one and wrapping, Left and Up the one before;
  with nothing chosen, or the chosen chip disabled, the first that can be chosen is the stop and
  Right goes to the second; a click and Space still choose; `chosenRef` is on the stop. Table-
  driven where the cases are one rule.
- **`use-picker/profile-choice.test.tsx`** (new): five ways or more, one under another, are one
  Tab stop on the chosen, Down choosing and focusing the next, wrapping.
- **`use-picker/utils.test.ts`**: `untargetedWords`'s three cases; `whomOf` adding `untargeted`
  for an attack out of an encounter, for a use that picks targets out of one, for a constant
  companion with no token, and for an attack with only the character in the encounter; and none
  for a potion's At: Self, Shield's, Action Surge's, a list, or Cure Wounds with only the
  character in the encounter, which lists Self. `poolChips`, `levelChips`, `ammunitionChips` and
  `modeChips`: labels, notes and which are disabled, with and without spending, one table each.
- **`use-picker/use-picker.test.tsx`**:
  - `chips()` (`65-73`) reads `getByRole('radiogroup', { name })`; the lookups at `379`, `1950`,
    `2323`, `2339` and `2440` likewise (`2440`'s Creature, with no list to read, is
    `ProfileChoice`'s chip row, not the summoning's own row); and the absences at `729`, `1243`,
    `2108`, `2337` and `2442`, which would pass whatever happened if left as `group`.
  - New: "moves the slot with the arrow keys, Cast at one Tab stop": Cure Wounds with the 2nd used
    up, Right from the 1st goes to the 3rd, its lead "at 3rd level", Right again wraps to the 1st,
    and Tab leaves the row for the targets.
  - New: "says under the list that only those in the encounter can be targeted", to tap and to
    tick, and under "No one matches".
  - New: "says why no one is listed where it lists no one": a Longbow out of an encounter (its
    ammunition asks), Cure Wounds out of one, and the Longbow with only the player in the
    encounter, each line the button's description (`toHaveAccessibleDescription`); nothing more
    under a potion's "At: Self" or Shield's; Cure Wounds with only the player lists Self and the
    line under it.
- **`use-picker/use-picker.alone.test.tsx`**: `chips()` (`67-75`) and the absences at `298`,
  `445`, `528`, `563` and `585` read `radiogroup`. "gives focus to the level chosen as it opens"
  and its kin pass as they are.
- **`src/features/sheet/__tests__/character-pane.integration.test.tsx:2282`**: Cast at read as a
  `radiogroup`.
- **`src/features/companions/__tests__/companion-pane.integration.test.tsx:368`**: the Slam's
  picker also says "Not on a scene, so there's no one to target."; Healing Word's (a heal from
  Self in that fixture) says "At: Self" and not that.

### The module harness

Nothing: no module change. `test/README.md` still counts 55 harnesses and 135 runs.

### The e2e

- **`uses`** (`e2e/uses-e2e.mjs`): the Cast at, At level and Mode lookups at `591`, `649`, `758`,
  `931`, `1043`, `1232`, `1302` and `1337` read `radiogroup`, and Hex's two absences of any row
  (`1393`, `1406`, `getByRole('group').count() === 0`), which would otherwise pass whatever
  happened. Two new checks: in Bless's picker at 390 and 320 in the fight (beside the warning's
  checks, `866-874`), "Only those in the encounter can be targeted." under the list and above the
  Cast row, inside the dialog, nothing sideways; and after the fight ends (`1440-1444`), Bless's
  picker, opened for its slot, saying "No encounter, so there's no one to target." above Cast,
  closed by Escape with nothing sent. Wants 189, 187 under Midi-QOL and 141 with module 0.42.0,
  where it wants 187, 185 and 139.
- **`summons`**: `chips()` (`264`), the How many or Creature row at 390 (`553`, `BAND`, which
  would otherwise find no chips and fail), and the absences at `344`, `464` and `609` read
  `radiogroup`; `435` and `703` stay `group`, the summoning's own Creature row, and `544` reads a
  `radiogroup` already. Part 7's walk (`520-537`) changes on purpose: Tab reaches Bat, the chosen
  Creature, then Celestial, the chosen Type, then Cast. New check: Right on Bat chooses Cat with
  focus, Left goes back, and Left again wraps to Owl. Wants 55 in each of its three runs and 37
  with module 0.57.0, where it wants 54 and 36; 5 with module 0.53.0, as now.
- **`activities`**: `891`, `927`, `972` and `1031` read `radiogroup`; the two absences would
  otherwise pass whatever happened. Wants unchanged.
- **`constant`**: `333` reads `radiogroup`, and its Slam check also finds "Not on a scene, so
  there's no one to target.". Wants unchanged (24 in three runs, 7 with module 0.53.0).
- **`gmroll`**: the Gamemaster's Longsword check (`589-594`) also finds "Only those in the
  encounter can be targeted." under the list. Wants unchanged (73, 71 with module 0.24.0, and 6
  with module 0.22.0).
- **`alone`**: nothing; its `pickerLook` reads fieldsets and legends, which stay.
- No new run and no new skew run: `e2e/README.md` still counts 63 suites and 149 runs.
  `e2e/lanes/lanes.conf` changes only if the landing's runs of `uses` and `summons` say so.

## Documents

- **CHANGELOG `## v0.59.0-rc`**:
  - Fixes: "**The picker's rows of choices answer the arrow keys.** Cast at, At level,
    Ammunition, Mode, Enchantment, How many, Creature, Type and Size are each one stop for Tab,
    on the choice made, and the arrow keys move the choice along the row, skipping what can't be
    chosen, and wrap, as Wild Shape's forms do; a long list of ways or creatures likewise. A
    screen reader hears each as a radio group, as before, and now it answers as one. Before,
    every chip was a Tab stop and the arrows did nothing. (app, item 123)" The documents pass,
    at the batch's end, names Spell slot (`slots`) and Form (`transform`) among them: both land
    after this area, built on its rows. (Rewritten to the answer, if picker-Q2 isn't the first.)
  - Enhancements: "**The picker says who can be targeted.** Under its list: "Only those in the
    encounter can be targeted." Where it lists no one for an attack or a spell that would have
    targets, it says why: no encounter, no one else in it, or, for a constant companion with no
    token, not on a scene; a screen reader hears it with the button. At both seats, with any
    Sending Stone module. (app, item 119)"
  - Maintenance: the e2e checks and Jest tests above, by item, with the wants as above; and
    "ROADMAP kept current" for the done lines, the Known limit and the new item.
- **ROADMAP.md**:
  - Items 119 (`827-832`) and 123 (`857-865`) give way to their done lines, in place: "Item 119,
    the picker saying nothing of who can't be ticked, is done, in [CHANGELOG.md](CHANGELOG.md)'s
    v0.59.0." and "Item 123, the picker's chip rows and the arrow keys, is done, …".
  - The Known limit at `1122-1123` reads: "The picker lists only the combatants of the encounter
    shown, and says so: a party member who isn't in it can't be targeted from the app, and with
    no encounter an attack or a spell goes without a target, or at its user where it's made there
    by default; under Midi-QOL, where its Requires Targets applies, one that needs a target is
    refused. One with nothing else to choose goes at once out of an encounter, and only an
    attack's card says No target." (Rewritten to the answer, if picker-Q1 isn't the first.)
  - A new item under "Found while planning Batch 15", a heading new to the ROADMAP, with the next
    free number (139 unless another area's new item lands first; 137 is done in v0.58.0, and
    batch 14's merged pull requests name a 138, since folded into item 125):
    "The theme's and Roll results' radio groups don't answer the arrow keys: the theme's Light,
    Dark and System (`src/components/theme-toggle/theme-toggle.tsx`) and the cog's Roll results
    (`sheet-settings.tsx`'s `ResultsSetting`) are radio groups whose every radio is a Tab stop,
    as the picker's rows were before item 123. In no batch yet." With picker-Q1's third option, a
    second: party members outside the encounter as targets.
  - Batch 15's entry (`502-506`) reads done with the rest of the batch.
- **Help** (`src/features/help/constants.ts:41`), Attacks, after "or No target.": " Only those in
  the encounter can be picked, so out of one there's no one to tap."
- **README.md** (both): nothing. App-only work adds no supported-versions row.
- **PROTOCOL.md**: nothing.
- **`e2e/README.md`, `test/README.md`**: counts unchanged.

## To check at the table

None needed. Nothing here rests on dnd5e or Foundry, and the new words make no claim about what
the game does, so Midi-QOL's Requires Targets (read in the module, `command-uses.mjs:964`, not
tried) needs no check either. Two optional checks on real devices, as the plan rests on how
browsers and screen readers treat a radio group, read and not tried there:

- On a phone with VoiceOver or TalkBack, open Bless's picker: Cast at reads as a radio group, a
  swipe goes chip to chip (a screen reader's swipe doesn't follow Tab stops), and a double tap
  chooses.
- At a desk, Tab into Cast at lands on the chosen level, Right moves it, and Tab goes on to the
  targets; with a desk screen reader (NVDA or VoiceOver on a Mac), the arrows move the choice
  rather than the reading cursor.

## Risks

- **Checks that pass whatever happens.** Every `queryByRole('group', …)` that expects nothing, and
  every e2e `getByRole('group', …).count() === 0`, passes once the rows are radio groups whether
  or not they show. Each is listed above, `uses` 1393 and 1406 and `summons` 609 among them; the
  build must turn all of them, not only those that fail. "Creature" is both: `ProfileChoice`'s
  chip row (a `radiogroup`) where no list is read, and the summoning's own row (a `group`) where
  one is.
- **The arrows choose as they move.** Arrowing along Cast at changes the lead and turns a list to
  tap into one to tick and back, as a click does; the search and those ticked are kept
  (`use-choices.ts:67-74`) and focus stays on the chip, as its key doesn't change (pinned at
  `use-picker.test.tsx:593-613`). A creature chosen from the list is kept for its level and band
  (`use-summon-choices.ts:36-41`) and comes back as the arrows return to them. Nothing is sent
  until the button.
- **A fieldset as a radio group.** The name from its legend is assumed in Chromium, WebKit and
  jsdom; `aria-labelledby` holds it whatever an engine does.
- **One more line on a phone.** In a long encounter it's below the fold; the warning's words,
  opening above its icon, may lie over it while shown, as they lie over the last row now.
- **Overlap.** `ChipRow`'s new props break any row another area adds against the old ones (see
  below).

## Overlaps with the other areas

- **`slots` (item 131)**: a feature's spell-slot way shows a "Spell slot" row in the picker, the
  pools row of `choices.tsx`, labelled by its new `poolRow(action)` and each chip's `disabled` by
  its new `poolOpen(pool, row, choosable)`, the rule this area's `poolChips` holds. This area
  lands first (the batch's README): `slots` then gives `poolChips` the row's `least`, and asks
  `choosable` only where the creatures hang on the level, with no `poolOpen` of its own; one rule
  in one place. Also `use-choices.ts`, `utils.ts`'s
  `choicesOf`, `defaultSlot` and `asks`, `use-picker.test.tsx`, and `uses-e2e.mjs` (Wild
  Companion) and its wants: once this lands, its "Spell slot" lookups read `radiogroup`.
- **`transform` (item 132)**: the picker asking a transformation's Form through `ProfileChoice`,
  which then is a radio group with arrows at no cost, and its Creature through
  `SummonCreatureRow`, which stays a `group`; its lookups follow (Form `radiogroup`, Creature
  `group`). Polymorph's whom is "as any use", through `whomOfUse`, so out of an encounter it gains
  `untargeted` too; where transform holds Cast under Midi-QOL for want of a target, the picker
  should say one thing above it, not two, as `transform`'s plan now has it: this area's reason
  alone. `transform` lands after this area. Also `whomOf` and `Whom` (`utils.ts`, `types.ts`),
  `asks`, `choices.tsx`, `use-picker.test.tsx`, `summons-e2e.mjs` parts 10 to 12 and their wants,
  Help, and the Known limits on transformations.
- **`focus` (items 109, 110)**: no shared code: it changes the toasts (`roll-toasts.ts`,
  `roll-toasts.tsx`), `focus-beside.ts` and the favorites, not `character-pane.tsx`. Its
  document-wide `keydown` listener measures on the picker's arrow keys too, which is harmless, as
  focus in a modal dialog is never under the toasts. Shared: Help's `constants.ts` (its Roll
  results at `:218`, this area's Attacks at `:41`), and the documents below.
- **`card` (item 133)**: the module alone, as read; the CHANGELOG, and the Known limit on what
  Wild Shape keeps, in the same list as item 119's.
- **All**: `e2e/regress.sh`'s wants for `uses` and `summons` add up across areas (`slots` and
  `transform` change them too); `CHANGELOG.md`'s v0.59.0-rc; the ROADMAP's Known limits, batch 15
  entry and "Found while planning Batch 15", whose new items take numbers from 138 in the order
  they land.

## Size

**M.** No module change, no protocol, no new run. Item 119 is one helper, a line in two places, a
description on `Go` and a prop through four files. Item 123 reshapes `ChipRow` and `Chip` and every
row that uses them (five components) and the long list; most of the weight is in the tests: two
new Jest files, about 35 lookups and absences turned to `radiogroup` across three Jest files and
four e2e suites, and the one keyboard walk rewritten.
