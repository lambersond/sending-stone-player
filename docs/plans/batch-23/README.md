# Batch 23: what a spell does after you press it (items 168, 169, 171, 172, 187, 189 to 192)

Set on 2026-12-23 (Eastern), on the owner's word, "Start batch 23", as it was proposed to them that
day and ahead of batch 18. Planned from the app at 6b99d9d (batch 22's merge, pull request #89) and
the module at 2461072 (its merge, pull request #67, tagged `v0.62.0` and released that day), read
against dnd5e 5.3.3 and 6.0.5, the module harness's pinned checkouts. What the owner decided is
here, and wins over an area plan where the two differ; how each item is built is in its area plan.

Code is cited as path:line in the repository its root names: `scripts/`, `test/` and `PROTOCOL.md`
are the module's (fvtt-sending-stone); `src/`, `e2e/`, `docs/`, `ROADMAP.md` and `CHANGELOG.md` the
app's (sending-stone-player).

Changed on 2026-12-25, after the merge: both pull requests were merged on the evening of 2026-12-24
(Eastern), the module's at cb10cec and the app's at bd9e543, and module v0.63.0 was tagged and
released on 2026-12-25. This plan's text is kept: its `## v0.63.0-rc` reads as v0.63.0 in
CHANGELOG.md, dated 2026-12-25, and ROADMAP.md's v0.63 as released.

## The items

- **190, a use's result kept under its row,** which the batch is named for. In the owner's words:
  "we had a player cast a spell with `use` but didn't realize they needed to expand it to get to the
  dice roll. The confusion was that he needed to expand the spell to see the dice roll." It was
  False Life, from its row on the sheet.
- **191, dice in a description that repeat the row's own roll,** and **192, a spell's later rolls
  kept behind the expand,** both found looking into 190.
- **187, a held spell's later part rolling at the spell's own level,** and **189, three rarer
  setups in which a constant companion still gets a second tab,** both left by batch 22.
- **168, 169, 171 and 172,** four small ones in the app, left by batch 17: long names running off a
  phone's screen, straight apostrophes, three buttons that ask first and don't say so, and focus as
  the Magical Recipe Book closes.

## What the owner decided

- **190,** on 2026-12-21: "Line under the row (Recommended)", and "A later batch (Recommended)".
  Asked what was green to press in the False Life the player had opened: "Green in the text".
- **191 and 192,** on 2026-12-23, asked with pictures of four options each: "1A and 2A".
  - **1A, "Ask first".** Dice in a spell's description that are the spell's own roll open a small
    menu: cast the spell, which spends a slot, or roll the dice alone. While the character
    concentrates on that very spell they roll at once, with no menu and no slot spent. Chosen over
    1B, they cast the spell; 1C, plain text; and 1D, as today. The owner was told that it covers
    only dice that match the spell's own button; that a homebrew spell whose button just says Cast
    rolls as today; that it's one more tap; and that someone who has just cast False Life and
    presses its text still gets the menu, which says that casting spends a slot.
    Added later that day, asked whether cantrips' text should ask first too: "Include cantrips".
    From 5th level a damage cantrip's text still says its 1st-level dice (Sacred Flame's says 1d8,
    its button 2d8), so a press on it would have rolled just the 1d8, with nothing cast. The owner
    was told that its text opens the same menu, and uses the button's dice.
  - **2A, "While it lasts".** For as long as the character concentrates on a spell, its later damage
    stays under the closed row, ready to roll with no slot spent, and it goes when the spell ends.
    A spell that needs no concentration keeps its free later roll only until the player uses
    something else. Chosen over 2B, always there; 2C, the row says "1 more roll"; and 2D, as today.
    The owner was told that it can't tell damage dealt every turn from damage dealt once, so some
    smites get a button they don't need; that "Damage again" rolls damage only, doesn't ask for the
    saving throw again, and is the Gamemaster's to apply; and that the build mends two things the
    pictures had wrong: Call Lightning showed only one of its two damages, and a Moonbeam cast at
    the 3rd level still offered the 2nd first.
- **189,** on 2026-12-21, "Later batch (Recommended)", and on 2026-12-23 the owner was told the rule
  it's built by: if it isn't certain that two tokens are the same creature, both tabs stay, because
  hiding a creature a player needs is worse than an extra tab. Their rulings on item 188 stand: "One
  tab always", "Newest placed (Recommended)", "Stays on Bob's row (Recommended)" and "Keep their own
  tabs (Recommended)".
- **Standing.** "One rule we want to follow is that we don't want to keep track of every variant; we
  want to be as agnostic as possible so that people can use homebrew or third-party spells and not
  run into issues": nothing here is decided by a spell's name. "Until we get to a major version
  (1+) we will not have empty module tag releases": module 0.63.0 holds three changes.

## The plans

- [`row-line.md`](row-line.md): item 190, the app alone.
- [`later-rolls.md`](later-rolls.md): items 191 and 192, the app, and what 192 needs of the module.
- [`held-roll.md`](held-roll.md): item 187, the module alone.
- [`lineage.md`](lineage.md): item 189, the module alone.
- [`fixes.md`](fixes.md): items 168, 169, 171 and 172, the app alone.

## What ships

- **Module 0.63.0:** items 187 and 189, and for 192 what the module says of a held spell: the level
  it was cast at, and which of its later parts would spend a slot if it weren't held. Changed on
  2026-12-24 to match the build: and damage or healing that is a number alone, such as the 2024
  Heroism's temporary hit points, made on its own, so that it can be given again each turn.
- **The app,** under `## v0.63.0-rc` in CHANGELOG.md, which is both projects': the rest.

## Order of work

- **Module:** `held-roll`, `lineage`, then `later-rolls`' commit, which changes the same part of
  `scripts/sheet-rolls.mjs` as `held-roll`.
- **App:** `fixes`, `row-line`, then `later-rolls`, which is built on `row-line`'s code. Changed on
  2026-12-24 to match the build: 191 and 192 were built beside each other, each on `row-line` as it
  then stood; the three were joined on one branch, tested whole there, and reviewed once more
  together.
- **Per area:** a builder; reviewers who break the code on purpose, to prove that each test catches
  what it claims, and who read it against the owner's words; rounds of mending until neither finds
  anything that has to change. Then the landing, each fix folded into the commit it mends, and an
  independent check of it.
- **The documents pass:** the module's PROTOCOL.md and README.md read against the scripts as landed;
  the app's CHANGELOG.md, ROADMAP.md (each item done, v0.63's checks at the table, and what was
  found, numbered from 195) and README.md.
- **Final checks:** `npm test` in the module; the whole e2e on a fresh build; Jest, typegen, `tsc`,
  ESLint, Prettier and `next build` in the app.
- **Pull requests:** opened on the owner's word, the module's first.

## Found, for the roadmap

Changed on 2026-12-24 to match the build: eleven, numbered 195 to 205 in ROADMAP.md, in no batch
yet. 195, text that says fewer dice than its row's number, where it isn't a cantrip's; 196, a number
of dice that's worked out; 197, a casting part's own roll at the level it was cast at; 198, five
rarer setups of a constant companion's one tab; 199, an enchantment's switch that says On again;
200, what the four small fixes left; 201, Enter held down on a row's own number, which casts it
again and again; 202, damage on its own of a number alone where no spell is held; 203, a later roll
pressed just as its spell ends, which casts it anew; 204, a row's number that rolls the first kind
of damage where its use owes a choice of kinds; and 205, what the reviews left besides.

## The release

The app deploys first, so that it can read what the new module says before any module says it. Then,
on the owner's word, the tag `v0.63.0` is pushed to the module, whose release workflow stamps
`module.json`. A module from before 0.63.0 works with the new app, and the new module with an older
app: each area plan says how.
