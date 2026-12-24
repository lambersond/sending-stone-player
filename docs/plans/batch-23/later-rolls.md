# Batch 23: later-rolls, the dice in a spell's text and its later rolls (items 191 and 192)

Part of [batch 23](README.md), which wins where the two differ. It has what the owner chose on
2026-12-23: 1A, "Ask first", and 2A, "While it lasts". App files are cited at a431357, the row
lane's build of item 190; a folder named alone, such as `action-entry/`, is under
`src/features/sheet/components/`. Module files are cited at 2461072. "PC-" and "C" numbers are the
findings of the two reviews of this batch's prototypes.

## The items

- **191** (`ROADMAP.md:1527`): where dice in a description are the very dice the row's number casts,
  a press rolls them with nothing cast. The player who cast False Life found "Green in the text".
- **192** (`ROADMAP.md:1536`): what a spell rolls once it's cast, such as Hex's damage on each hit,
  is behind the row's expand (`action-entry/action-entry.tsx:178-197`). The 2024 Moonbeam has
  nothing there either: its number casts it again, for another slot.

Nothing is decided by a spell's name, and there's no new setting.

## 191: a press on the dice in a description

**The match.** Dice in a description are the row's own roll where they have as many parts as the
row's number and, part by part, the same dice, the same number added, and the same kind of damage,
or healing with healing. A kind that isn't said is no difference: the False Life that started this
may be written `[[/heal 1d4 + 4]]`, which doesn't say temporary hit points, or `[[/r 1d4 + 4]]`, a
plain roll. A part that offers a choice of kinds never matches.

It's asked of spells, features and items alike, in two places: an opened row's description
(`action-entry/action-details.tsx:72-78`), by the row's number; and the dialog a folded activity's
"About" button opens, where a staff's spells are read (`action-info/action-info.tsx:149-151`), by
that activity's number. The four other places that draw a description, the item's own text in that
dialog among them, and every link that doesn't match, stay as today.

- **It's strict** (C16), as a miss is only what a press does today. In dnd5e's own packs for
  players, at 20th level, 188 links in opened rows match in 5.3.3 and 157 in 6.0.5, and those of 51
  and 47 of items' Casts in the dialog. Each is the row's own roll.
- **Left as today** are one part of several, such as Ice Storm's; a choice of kinds, such as the
  2024 Spirit Guardians' in 6.0.5; a spell whose button only says Cast; and text that says fewer
  dice than the number, which rolls just those, at once. That's the text of every damage cantrip
  from 5th level but the two Eldritch Blasts; of the Fireball and Lightning Bolt that the Staffs of
  Power and of the Magi cast higher; and of 13 features once their dice have grown with the
  character, such as a 2014 Dragonborn's Breath Weapon from 6th level.
- **Added on 2026-12-23, on the owner's word ("Include cantrips"): a cantrip's text** says its
  1st-level dice, and nothing the character adds, where its number has grown with both. So of a
  cantrip, the character's own (`level` 0) or one an item casts (`cast.level` 0), dice in the text
  are the row's own roll where, part by part, they're all among the number's, as many or fewer; a
  number the text adds is the same; and the kinds match as above. What the number has besides makes
  no difference: more of the same dice at 5th level, or a warlock's Charisma on Eldritch Blast. Text
  with more dice than the number, such as a higher level's, doesn't match.
- **Whatever a press rolls of them is then the number's,** 2d8 where Sacred Flame's text says 1d8 at
  5th level, by the one path ("One path", below), as a cantrip has its own plan and names no slot:
  the menu's title and its "Roll 2d8 alone", a right-click's choices, and the press where the number
  only rolls, as of an attack such as Fire Bolt, which has no menu. The name says so, as the text
  still says its own dice: "cast Sacred Flame or roll 2d8 damage". Where the dice are the same, as
  at 1st level, it's any other match. Changed on 2026-12-24, by the review: only where the sheet
  plans the number's dice. A module before 0.36.0 plans none, so they were rolled here and never
  reached the table; there the text rolls the 1d8 it says, which does, as before this batch.
- In dnd5e's own packs a cantrip's text then matches at every level as it does at the 1st: 7 links
  more in each release where the number casts, and 11 where it only rolls. Two never do: Sorcerous
  Burst's, whose kind is chosen, and the 2024 Produce Flame's, whose button only says Cast. The
  staffs' Fireball and Lightning Bolt and those 13 features stay as today, as they aren't cantrips:
  fewer dice can be another roll altogether, as Wall of Ice's later 5d6 are to its 10d6, and nothing
  in the sheet tells the two apart.
- **Changed on 2026-12-24: the same kind.** A link says its kind by the game's key, `fire`, and a
  row by its name, "Fire". Where that name isn't one of dnd5e's in English, as in a game in another
  language, the kinds are the same where the link's own words have the name in them.

**The press** is the first of these that fits:

| The dice                                      | A press                                         |
| --------------------------------------------- | ----------------------------------------------- |
| Aren't the row's own roll                     | Rolls them, as today                            |
| Are, and that roll is still owed              | Rolls what's owed, as the row's number does     |
| Are, of a spell the character concentrates on | Rolls its damage at the level held, for nothing |
| Are, and the row's number casts or uses it    | Opens the menu below                            |
| Are, and the row's number only rolls          | Rolls them, as today                            |

- **Owed:** it does what the row's number does then: `onUse`, which rolls what's due first
  (`character-pane/roll-actions.ts:86-92`), or, of an attack, the number's own roll, which goes on
  that attack (`action-entry/use-damage-rolls.ts:55-127`).
- **Held:** it goes the way "Damage again" goes ("One path", below), for an attack's damage too.
  Where the sheet plans no damage on its own, as before module 0.36.0, it rolls the text's own dice.
  Changed on 2026-12-24, by the review: and so it does for a number alone ("One path" too) that the
  game wouldn't make on its own.
- Changed on 2026-12-24, by the review: **a plain roll,** as `[[/r 1d10]]` writes one, isn't rolled
  with other dice than it says, as a homebrew spell may have one for something else, such as a table
  of its own. So it isn't a cantrip's own roll once the number has more dice; and of a held spell it
  rolls itself, never the spell's damage. With nothing held, one with the number's very dice still
  asks, as False Life's does; and what's still owed is still rolled from it. A homebrew spell that
  writes its own damage so has its text roll just what it says there. In dnd5e's packs no text is
  any different for it.
- **The number only rolls** for an attack, where the game takes no uses, where this device sends no
  rolls or sends damage on its own, and where "Turn off Cast with no slots left" greys Cast
  (`viewOf`, `action-entry/utils.ts:92-135`).

**The menu** is titled "False Life · 1d4 + 4". **Cast False Life,** or "Use Second Wind" (`verbOf`,
`action-entry/utils.ts:63-69`), does exactly what the row's number does, with none left too, and
says what that costs:

| Casting or using it costs                  | The words beneath                                  |
| ------------------------------------------ | -------------------------------------------------- |
| A spell slot                               | "Spends a spell slot"                              |
| Its item's charges (`castNote`)            | "Spends 1 charge", "Spends 1–3 charges"            |
| Uses, its own or another's (`forwardNote`) | "Spends 1 use", "Spends 2 uses"                    |
| Nothing, as a cantrip                      | "Spends nothing"                                   |
| More than is left                          | "No slots left", "No charges left", "No uses left" |

It "Spends nothing" only where `activity.spends` has nothing and `tableDamage.spends` is sent empty:
the second counts what the first leaves out, such as Hit Dice (`scripts/sheet-rolls.mjs:658-668`).
A cost the sheet can't count has no words beneath. Changed on 2026-12-24: a feature that spends a
slot says so as a spell does, and how many where it's more than one, "Spends 2 spell slots"; one
that costs both says both, "Spends a spell slot and 1 use"; and no row of a creature with legendary
actions "Spends nothing", as using it may spend those, which the sheet doesn't count. Changed on
2026-12-24, by the review: a cost it can't count is left unsaid beside uses, or a feature's slot,
that it counts, as it doesn't tell the two apart: homebrew that spends a use and a Hit Die says
"Spends 1 use". And a use that an item counts twice, on itself and on its activity, as the Winter
Wolf's Cold Breath does, is one.

**Roll 1d4 + 4 alone** is today's press: "Nothing cast, no slot spent"; "Nothing cast or spent" for
a spell that takes no slot; "Nothing used or spent" for a use.

- **A right-click, a long-press and the context menu key** open today's menu, a critical hit's, the
  highest or changed dice, for the roll alone (PC-10); a plain roll has none, as today. Added on
  2026-12-24, by the review: one menu stands open at a time, each closing the other.
- Added on 2026-12-24, by the review: **Enter held down** opens the menu and chooses nothing from
  it. The key's own repeat pressed its first choice, so that False Life was cast eight times in a
  second, until its slots ran out. **A choice tapped twice** in one spot is made once, and the
  second tap meets nothing else (190's guard, row-line.md).
- Changed on 2026-12-24, by the review: **left open as its pane's rolls lock,** as a companion's do
  once it has gone, the menu casts nothing, as it already rolled nothing.
- **Its name** ends with what a press does: "cast False Life or roll healing", or "or roll it" for a
  plain roll, and it says it opens a menu (`aria-haspopup`); or, for a spell held above its own
  level, "roll damage at the 3rd level", as the text still says its own dice.
- **A roll from the text gives no line under the row,** held or not: the toast says what came of it,
  as today. The text is beneath the row's line, so a line coming in would push the dice down under a
  second press. It takes no line away either, and changes nothing that any row keeps (192).
- Added on 2026-12-24, as the items were joined: **what the menu casts or uses has its line** where
  the number's own has it, beneath the row's name, and the row is held and that line shown as for a
  press of the number (190). So it is from the dialog too, once it has closed: the row held is the
  one the dialog tells of, never the row used before. What's still owed is rolled from the text as
  from the number, and the line then says what it came to.
- Added on 2026-12-24, as the items were joined: **focus goes back to the dice** as what the menu
  offers is chosen, as it does from the menu of changes (190). So the picker a cast asks in gives it
  back to them as it's closed, where until this was so focus was lost with the menu.

## 192: a spell's later rolls under its closed row

**The rule.** While the character concentrates on a spell, its row keeps the rolls the spell can
make again for nothing more, two at most:

1. its later rolls that are free by the spell's own data, such as Wall of Fire's Damage;
2. only where it has none of those, its own damage or healing again (PC-1), then its later rolls
   that are free only while it's held (`spendsSlot`, below), such as the 2024 Call Lightning's 4d10,
   whose slot dnd5e leaves ticked.

So a second way to cast it, such as Wall of Fire's Create Ring, never stands above its real later
roll (PC-5). A spell that takes no concentration keeps only the first kind, and only until something
else is used. A roll with the same dice and kind as one above it is left out. The rest stay behind
the expand, where "1 more" counts only what isn't drawn. Of dnd5e's leveled spells that take
concentration, 2 of 250 in 5.3.3 and 3 of 251 in 6.0.5 have more than two.

- **A later roll** is an attack, damage, healing or a formula that the app can make, of an activity
  after the spell's first. Hex's Curse New Creature, which rolls nothing, isn't one.
- **Nothing more** (C6) is no slot, no charge and no use: `consumesSlot` false, or no slots to spend
  at all (`slotPools`, `src/utils/action-groups.ts:133`), as a cantrip; and nothing in
  `activity.spends`, where an amount it can't count is something, nor in `tableDamage.spends` where
  that's sent, as with the 2024 Arcane Vigor's Hit Dice. Of a spell an item casts it's
  `consumesSlot` false alone: any other activity of it is cast from the item again (`castOf`,
  `src/utils/casts.ts:75`). One used through another (`forward`), such as a free casting, is a way
  to cast, never a later roll.
- **Concentrates** is what the sheet's `concentration` says now, by the spell's id
  (`scripts/sheet-effects.mjs:74-88`), never that the spell has a duration (C3). A spell an item
  casts is used as the character's copy of it (dnd5e's `module/documents/activity/cast.mjs:71-95`),
  so the staff's row and the copy's own row in Spells agree.
- **Something else** (PC-2) is any attack, or any use but a later roll, that the game has made from
  this page since and that isn't the same spell's. Where the page knows of no use, as once it's
  loaded again or where this device sends no rolls, such a spell keeps nothing.
- **Not before its first roll is made** (PC-4). Nothing is kept while the pane's last use is the one
  that cast it, and that use is on its way, or the roll that follows it is owed, on its way or still
  in the air. The sheet may say the concentration first, and a second tap on Roll damage must not
  meet a kept roll: so not until that roll's dice have landed here and the game has answered it,
  never merely once it's pressed. An attack's damage isn't waited for: Ice Knife's burst follows a
  miss too, whose damage is never rolled. Changed on 2026-12-24, by the review: a spell's first
  activity casts it whatever its button says. Homebrew marked as taking no slot says Use there, so
  its "Damage again" came in above a line that still offered its first roll. And once the player has
  closed that use's line, nothing of it is waited for: Moonbeam is often cast on nobody, its line
  closed, and its damage wanted a turn later. On a phone "Damage again" then comes in right where
  the × was, as the next row's Cast came up there before. 190's guard (below) drops a second tap
  there for half a second; one after that presses it, which spends nothing.
- **With no concentration, a press asks the level,** starting at the one this page cast it at, whose
  slot is kept with that use or attack as it's sent: the one chosen, or else the one dnd5e takes. So
  the burst of an Ice Knife cast at the 3rd starts at the 3rd, not the 1st, which would be the fault
  the owner was told of in Moonbeam. In dnd5e's packs only Ice Knife's and Acid Arrow's grow with
  the slot. Behind the expand it starts at the spell's own, as today.

**"Damage again",** or "Healing again", rolls the spell's own damage at the level held, with nothing
cast or spent. Nobody is asked to save again, and the Gamemaster applies it (PC-9). Beneath it are
its kind and "no slot spent", or "nothing spent" where the spell has no slots; on an item's row it's
"Wall of Fire (Damage again)".

- **It's there** where the first activity of the spell, or of the copy an item's Cast uses, deals
  damage or heals and isn't an attack. What the row leads with doesn't matter: a staff's leads with
  the staff's own attack, its Casts folded beneath. Without it 18 of the casts players' items have
  in 5.3.3, and 7 in 6.0.5, would keep nothing.
- **It isn't** for a Cast that offers a choice of level (`cast.levels`), as the level held isn't
  known then, which none of dnd5e's own that takes concentration does; nor, with whatever repeats
  it, where the row's number already rolls the same dice with nothing cast or spent, as it does on a
  device that sends no rolls, of a spell held at its own level. Changed on 2026-12-24, by the
  review: nor where the game can't make it on its own, as before module 0.36.0, or a number alone
  ("One path", below) before 0.63.0, as it would never reach the table.
- **It can't tell** damage dealt each turn from damage dealt once (PC-3). Of the 39 spells it's
  drawn for in 5.3.3 and the 19 in 6.0.5, each pack's counted apart, 11 and 6 don't need it, few of
  them smites. For three of 5.3.3's 2014 ones, such as Wall of Ice, it stands above the real later
  roll, whose slot is left ticked as Call Lightning's is. A homebrew spell that needs both it and a
  roll of the first kind goes without it.

| The spell                                    | What its row keeps                       |
| -------------------------------------------- | ---------------------------------------- |
| Hex (2024)                                   | Bonus Hex Damage 1d6; "1 more"           |
| Moonbeam (2024), cast at the 3rd             | Damage again 3d10                        |
| Moonbeam (2014, 6.0.5), its button only Cast | Moonbeam Burn Save 2d10; "1 more"        |
| Call Lightning (2024)                        | Damage again 3d10, then Damage 4d10      |
| Wall of Fire (2024)                          | Damage 5d8; "1 more", its Create Ring    |
| Wall of Fire, from the 2024 Staff of Fire    | Wall of Fire (Damage) 5d8                |
| Wall of Fire, from the 2014 staff in 5.3.3   | Wall of Fire (Damage again) 5d8          |
| Storm of Vengeance (2024)                    | Acid Rain 4d6, Lightning 10d6; "2 more"  |
| Branding Smite (2014, 5.3.3)                 | Damage again 2d6, which it doesn't need  |
| Tsunami (2024)                               | Damage again 6d10, which it doesn't need |
| Fire Shield (2014, 6.0.5)                    | Shield Retaliation Damage 2d8            |
| Ice Knife (2024)                             | Shard Explosion 2d6                      |
| False Life (both)                            | Nothing                                  |

The last three take no concentration. Tsunami's real later roll, which falls by 1d10 a round, spends
one of the spell's own uses, so it stays behind "1 more".

**One path.** "Damage again", a held spell's dice in the text, and the menus of both are one
`DamageTarget` (`againTarget`): the dice the sheet plans for the level held (`tableDamage` and its
`choices`), with nothing left to choose but a kind; `free`, as item 139's is, so that it goes
wherever the game takes damage on its own; and naming a slot of that level, one with none left too,
which the game reads the level from and doesn't spend. An item's copy and a cantrip have their own
plan and name no slot. `roll` (`action-entry/use-damage-rolls.ts:55-127`) takes it as it takes any,
and where nothing goes to the game it rolls the same dice here.

- Where the sheet doesn't say the level, or the character has no slots of it, it's the row's own
  dice, and the picker asks the level, as today. The bright number beside a Cast that "Turn off Cast
  with no slots left" greys doesn't change, and asks it too.
- Changed on 2026-12-24: with slots of one level alone to choose from, such as most warlocks', the
  picker has nothing to ask, so then it goes at that level, as today.
- Changed on 2026-12-24: where nothing goes to the game, it's the row's own dice too for a level
  whose formula only the game can read, such as homebrew's `(@item.level)d8 + 2`, as what that adds
  to its dice would be lost. Where it goes to the game, it goes at the level held, as any other. Of
  dnd5e's own that take concentration, only 5.3.3's 2014 Flame Blade has one.
- Changed on 2026-12-24, by the review: **a number alone,** damage or healing that throws no dice,
  such as the temporary hit points of the 2024 Heroism or the 1 hit point of the 2024 Aura of Life,
  was refused, as damage on its own had to have a die. Module 0.63.0 makes one, sent `dice: []`, and
  still refuses an empty list where its plan throws a die. The app offers it, and its server takes
  it, only of a held spell whose entry has `spendsSlot` (below), which only such a module sends
  (`madeAlone`, `src/utils/alone-choices.ts`). Any other never goes so. In a text it goes as the
  text's own, which older modules make with no dice too; and with "Damage on its own" on, the row's
  number rolls it here and casts nothing, where it was refused before this batch. A row that throws
  dice picked another way, as a flat weapon's with other ammunition, sends those as before. Nothing
  is thrown, or typed in, for a number alone, and it's said as any other roll is: "Healing again:
  **4 Temporary Hit Points** · At the table · on its own, for your Gamemaster to apply".
- No command changes but for that. The module rolls a held spell's first activity with nothing spent
  already (`test/fvtt/alone.mjs:1363-1373`), and an item's copy's
  (`scripts/command-alone.mjs:97-106`).

### Where nothing moves under a second press (C12)

**A row's order** is its name and chips, the rolls it keeps, item 190's line, then the opened rest,
in a list and in the Table layout alike, where each is a row of the table. What a press changes in
its own row is always beneath it, so a second press in one spot finds the same button. Changed on
2026-12-24, by the review: this said so of all that a press changes, and another row's kept rolls
may come in or go above it ("Known, and left as it is", below); and a line's own × goes as it's
pressed.

- **Why the line isn't first,** as the prototype had it and `row-line.md` left room for: a kept roll
  is often pressed with no line in its row, after ×, another row's use or a reload, and a line
  coming in would push it down.
- **A later roll takes no other row's line away.** A line in a row above would go at the first press
  and lift it. So a use still clears every line, and a later roll replaces only its own row's.
- **"Damage again" has a line too,** once its dice land: "Damage again: **12 Radiant** · At the
  table · on its own, for your Gamemaster to apply". Other damage on its own still gives none.
- **At the foot of a page,** 190 scrolls a use's line into view (`useLineInView`). It does so again
  as the kept rolls come in above that line, and never for a later roll's, whose button would move.
  Added on 2026-12-24, by the review: so the line of one pressed at the very foot may come in out of
  view; the tray and the chat say the same. But one that has a roll to offer itself is shown as that
  comes, such as the 2024 Dragon's Breath's, whose kind of damage is chosen in the line, or any
  that's owed damage while the player types in their own dice. The page only ever moves up for it,
  and stays as it is for a player who has scrolled on past the line, or back up until its row's name
  is beneath where it was.
- Changed on 2026-12-24: **what a press would make shorter stays as tall until its roll is made**
  (`src/hooks/use-no-shorter.ts`), as measured in a browser at 390 pixels.
  - A row's line, while its roll is on its way. What a use still owes, such as "Roll damage", is a
    button beneath the line's words there, which goes as it's pressed: the rows beneath came up 38
    pixels, and a second press met one of them.
  - The latest roll's place in the banner, for players who have it rather than toasts, while dice
    are in the air or a use is on its way, or is made with its damage not yet rolled or offered,
    which comes a moment after. The banner was 40 to 84 pixels shorter then, so at the very end of a
    page everything on it came down, and a second press on "Damage again" met the row's own number
    above it.
- Changed on 2026-12-24: **the row last pressed stays where it is as the favorites change**
  (`favorites/use-page-held.ts`). On a phone or a tablet they're at the top of the same page, and a
  favorite's row has its line and its kept rolls there as the spell's own row does (C18). Where the
  browser doesn't hold a page in place by itself, "Damage again" went down 64 pixels in the spell's
  own row as the line came in above, and left the row's number in its spot. So the page is scrolled
  by as much, before it's painted. One that can't scroll so far, too short to or made shorter at its
  very end, still moves.
- Changed on 2026-12-24, as the items were joined: **190's guard against a second tap in one spot**
  (`useNoSecondTap`) hears of a later roll's line as of a use's, for where the page can't be
  scrolled so far. "Damage again" is the same button wherever it has moved to, so a second tap on it
  rolls it again; one on what has come to its spot, such as the spell's own number, does nothing.
  Added the same day, by the review: the same goes for one on a dialog the first has just opened, as
  Hex's 1d6 does in a combat, to ask at whom.
- **What it costs.** Where rolls are kept, the line isn't straight under the name, and more than one
  row may have one. What's beneath the kept rolls moves once as they come in, and as they go: the
  rows beneath too, the one used last among them.
- **Focus** goes to the row's name when a kept roll goes with focus in it (`useFocusToName`,
  `row-roll/use-focus-to-name.ts:10`), the page staying where it is.

## What the module says of a held spell (PC-6)

`heldLevelOf` (`scripts/sheet-rolls.mjs:1411-1420`) works out the level a spell is held at, its own
and the casting's scaling, but the sheet says it only of later activities (`heldAt`). And while a
spell is held, all of those are sent `consumesSlot: false` (`:1390-1396`), so the app can't tell a
later roll from another way of casting. To an app that answers `"heldAt": 2`, each entry of the
sheet's `concentration.effects` says both:

- **`level`:** the level the spell was cast at. Changed on 2026-12-24, by the review: left out,
  rather than guessed, where nothing says how much higher than its own that was, as under Midi-QOL
  once the casting's card is deleted; the app then asks the level, as with an older module.
- **`spendsSlot`:** the ids of its activities after the first that spend a slot when it isn't held;
  an empty list where there are none. Changed on 2026-12-24, by the review: there with no `level`
  too, as it's how the app knows a module that makes a number alone on its own ("One path").

Both are only for a leveled spell of the character's own. A cantrip has no level to say; an item's
copy is at its Cast's, and its activities' `consumesSlot` is always their own.

- **Not `heldAt` on the first activity,** which would break a new cast: the app offers no slot where
  it reads one (`src/utils/casts.ts:105-115`, `src/utils/alone-choices.ts:91`).
- **Why 2:** an app at 1 is sent what it is today, and a module before 0.63.0 takes 2 as it does 1
  (`scripts/held-at.mjs:24-30`).
- **An older module** says neither. "Damage again" then asks the level; and from module 0.61.0,
  which marks every later activity of a held spell free, they're all of the second kind, beneath it.
- **PROTOCOL.md:** both fields in the `concentration` row (`:453`), "Since module 0.63.0, to a
  listener that answers `"heldAt": 2`"; the listener's `heldAt` (`:24`) and the activity's (`:527`),
  each pointing there; and an entry at the end of "Additions within protocol 2" (before `:3138`).

## Where the game takes no uses, or this device sends none (PC-7)

What's concentrated on comes from the sheet itself, but a row hears of it today only where the game
takes uses (`action-entry/use-action-rows.ts:87-94`). Now every row does. So a held spell keeps its
rolls there too, and the dice in its text roll at the level held: here, with a toast and no line,
where they can't go to the game. The row's number rolls the spell's own level there, so "Damage
again" shows for a spell held higher.

## Everywhere a row is drawn

- **Spells, Features, Inventory, Favorites and Actions as a list** draw `ActionEntry`; Actions as a
  table has a row of its own (`actions-tab/actions-tab.tsx:450`). A favorite beside its own tab has
  its kept rolls in both places, as it has its line (C18).
- **In Actions** a spell has a row for each kind of action it takes, with only that row's activities
  (`rowsOf`, `scripts/sheet-actions.mjs:72-94`). What it keeps is worked out from the whole spell,
  in the spellbook by the same id, and a row draws what's its own of that: the 2024 Heat Metal's
  Reheat has a row of its own there, so its first row draws nothing. "Damage again" is only in the
  row that casts, never in one led by a later activity (`activityName`).
- **A companion's pane and a lent character** go by that pane's own sheet and rolls. **At the
  Gamemaster's seat** the line ends "for you to apply".
- **Names:** "Moonbeam damage again, 3d10, goes to the table on its own", beside "Moonbeam damage,
  2d10", in a list named "Moonbeam: its later rolls". No live region: the toasts say it aloud.

**Help** (`src/features/help/constants.ts`):

- "A description's links" (`:118-119`) gains: "Dice there that are the same as the row's own button,
  where that casts the spell or uses the feature or item, ask first: cast or use it, or roll the
  dice alone. While you concentrate on that spell, they roll at once and spend nothing." Changed on
  2026-12-24: and of cantrips, "A cantrip's text goes on saying its 1st-level dice as you level up;
  its button's are rolled instead."
- "Spells and features." (`:48-49`) gains: "While you concentrate on a spell, up to two rolls it can
  make again for nothing stay under its row. Damage again rolls its damage alone, asking nobody to
  save, for your Gamemaster to apply. A spell that needs no concentration keeps its later rolls only
  until you use something else."

## By file

**Module,** fourteen files:

- `scripts/held-at.mjs`: each campaign's number in place of yes or no, as `feature-slots.mjs:26`
  keeps its own, so that a change from 1 to 2 sends the sheets again; `HELD_LEVEL = 2`.
- `scripts/sheet-rolls.mjs`: `heldSpellOf(item)` gives both fields, by `heldLevelOf`'s working and
  by `spendsNoSlot`'s without its line on a held spell, and nothing unless the app reads 2.
- `scripts/sheet-effects.mjs` and `scripts/sheet.mjs`: `concentrationOf` is handed that function by
  `sheet.mjs`. It can't import it, as `sheet-rolls.mjs` (`:2`) already reaches `sheet-effects.mjs`
  through `sheet-enchant.mjs` (`:1`).
- `scripts/character-sync.mjs` and `scripts/creature-sync.mjs`: pass and compare the number.
- PROTOCOL.md; README.md's Layout row for `held-at.mjs` (`:1545`); `test/fvtt/in-foundry.mjs` and
  `test/fvtt/alone.mjs`; and `test/harness-all.sh`'s comment. No harness or run is added, so
  `test/README.md`'s counts hold.
- Added on 2026-12-24, by the review: `scripts/command-rolls.mjs` and `scripts/command-alone.mjs`,
  which take a number alone; and `test/fvtt/wildshape.mjs`, two of whose waits ended too soon.

**App, for both items:**

- `src/types/sending-stone.ts`, `src/schemas/sending-stone.ts`: the two fields.
  `src/constants/sending-stone.ts:476`: `HELD_AT = 2`.
- `action-entry/types.ts`, `action-entry/use-action-rows.ts`: on every row, `held`, in place of
  `use.concentrating`: what's concentrated on by a spell's id, with its level and `spendsSlot`.
  Changed on 2026-12-24: `viewOf` takes a row's `rows` whole, so that no row can leave it out.
- `action-entry/utils.ts`: `againTarget`, and the search for an item's copy, `spellCopyOf`, split
  from `spellActivities` (`:208-222`). `src/features/sheet/utils/damage-alone.ts`: a slot the target
  names is passed on.
- Changed on 2026-12-24, by the review: `src/utils/alone-choices.ts`, what the game makes on its
  own, by the plan and the held spell's entry, asked by both of those and by the server's check
  (`src/utils/requests/checks.ts`); and `src/schemas/roll-request.ts` no longer asks a die of it.

**App, 191:**

- `description-link/row-link.ts`, new: the match, and the menu's two choices. `damage-button.tsx`
  there, and `formula-button.tsx` for a plain roll: the press. `description-link.tsx` gives the
  second the menus it gives the first.
- `description-actions/types.ts`: an optional `row` on `DescriptionOrigin`, the row's own damage and
  what a press on it does. Its type is whole there, so that nothing between the row and the button
  changes and no import loops.
- `action-entry/utils.ts`: which press it is, and the cost words, from the notes a check's menu says
  it with too (`tableUseHint`, `action-chips/utils.ts:48`). Changed on 2026-12-24: they're in a file
  of their own, `action-entry/described-row.ts`; and `action-entry/use-damage-rolls.ts` says what's
  owed, and what a roll's own menu offers.
- `row` is filled in by `action-entry/action-details.tsx`, from its two callers; and by
  `action-info/use-action-info.ts` and `action-info.tsx`, as the dialog is drawn, not as it's
  opened, so that it's never behind the sheet. A press that rolls or casts closes the dialog, as its
  other rolls do (`closingAfter`, `description-actions/utils.ts:46-69`).
- Added on 2026-12-24, as the items were joined: `ActivityInfo.onUse` (`action-info/types.ts`), told
  as the dialog casts or uses what it tells of, for the row it was opened from to be the one pressed
  (`row-roll/use-own-rows.ts`).
- Help.

**App, 192:**

- `kept-rolls/`, new: `types.ts`; `utils.ts`, the rule; `use-kept-rolls.ts`; `kept-rolls.tsx`, the
  list. A later roll is drawn by `ActivityEntry` as it is. The table draws its own in
  `actions-tab/actions-tab.tsx`, whose `ActivityTableRow` (`:621`) is private to it.
- `src/types/roll.ts`: `TableRollState.later`, a later roll's item and activity, kept as it's
  pressed and on this page only. The sheet can't say it after: Wall of Fire's Create Ring casts the
  spell when it's pressed, and is a free roll once the spell is held. And the slot a spell was cast
  with, kept the same way.
- `src/features/rolling/hooks/use-table-rolls.ts`: `sendUse` keeps it, told by `makeUse`
  (`character-pane/use-picking.ts:94-141`), which asks the rule's own test of the activity; and so
  does `sendDamage` for "Damage again" (`alone.again`), but not as `source`, which `dueFor` and
  `latestFor` read (`:908-924`).
- `row-roll/`: `lastUse` passes over a later roll. A row says the newest of its own, that use or a
  later roll since, or nothing where the player closed it, `closed` being a set of ids. `RowRoll`
  may be damage with no use, and what's owed is offered by each line's own roll. `useRowRolls` also
  gives the newest attack or use the game has made, later rolls aside.
- Added on 2026-12-24, as the items were joined: there too, `use-row-rolls.ts` tells
  `use-no-second-tap.ts` of the line that came in last, a later roll's or a use's; and
  `use-line-in-view.ts` tells in one way for both items whether a use's line was in view until its
  latest news, by where its row's name is by then.
- Added on 2026-12-24: `favorites/use-page-held.ts`, for the strip of them at the top of a tab
  (`favorites.tsx`).
- `use-picker/`: the slot a kept roll starts at, in `Picking`, read where the first pick is made
  (`use-choices.ts:90`, `alonePicksOf`).
- `action-chips/damage-chip.tsx`: the name of "Damage again". `action-entry/action-entry.tsx`: the
  kept rolls, above the line. Help.

**Names of item 190's it relies on:** `lastUse`, `rowUseOf`, `lineOf`, `RowRoll`, `RowRolls`,
`RowUse`, `useRowRolls`, `useRowUse`, `RowRollContext`, `RowRollLine`, `useFocusToName`,
`useLineInView` and `TableRollState.follows`. Changed on 2026-12-24: and, as they were joined,
`useNoSecondTap`. 191 relies on `useOwnRows` alone, for what its menu casts or uses from the dialog.

## The commits, in order

1. **Module, `feat(sheet)`:** the level and `spendsSlot`, with their harness cases and PROTOCOL.md.
   No app says 2 yet, so nothing sent changes, and no e2e change is paired with it.
2. **App, `docs(plan)`:** this file; and what `row-line.md` says of one line a pane, of its place in
   the row, of its being seen, of × and of 191 and 192, made to say what is above.
3. **App, `feat(sheet)`:** the fields and `HELD_AT = 2`, with `e2e/summons-e2e.mjs`'s answer (`:8`,
   `:411`, `:420-421`); `held` on every row; and the one path, which both items take. Changed on
   2026-12-24: and `e2e/feedback-e2e.mjs`'s check of the Bless Thorin holds (`:878`), which compares
   the sheet's entry for it whole.
4. **App, `feat(sheet)`, 191,** with its Help.
5. **App, `feat(sheet)`, 192:** a later roll leaves other rows' lines.
6. **App, `feat(sheet)`, 192:** the kept rolls, with their Help, and two things in
   `e2e/uses-e2e.mjs` that would fail with them. Hex's damage leaves Inventory's list of the flame's
   other activities (`:1633-1634`), and `rowLines` takes the table row above a line for the one with
   the row's name (`:654`). Changed on 2026-12-24: and after it two more, `fix(sheet)`, 192: what a
   press would make shorter stays as tall until its roll is made; and the row last pressed stays
   where it is as the favorites change.
7. **App, `test(e2e)`:** the checks below and their counts in `e2e/regress.sh`.
8. Added on 2026-12-24: **App, two `fix(sheet)`,** as the three items were joined. A second tap
   where a later roll's line has come in meets nothing else (190, 192); and a cast from an
   activity's own dialog is its row's, line and all (190, 191). Then the reviews' fixes, each naming
   the commit it folds into.

## Tests

Each case fails without the rule it's listed for.

- **`description-link/row-link.test.ts`.** The match: False Life's 1d4 + 4 as `[[/heal]]` with
  temporary hit points and without, and as `[[/r]]`; but not the same dice as damage, another
  number, another kind of damage, one of Ice Storm's two parts, or a choice of kinds.
  - Added on 2026-12-23: Sacred Flame's 1d8 against 1d8, 2d8, 4d8 and 2d8 + 4, and Eldritch Blast's
    1d10 against 1d10 + 4; not text of 3d8 against 2d8, another die, another kind, or the same dice
    of a leveled spell, such as the Fireball a staff casts higher.
  - Added on 2026-12-24, by the review: not a plain roll of fewer dice in a cantrip's text, nor one
    in a held spell's; nor a number taken away for the same one added.
- **`description-link/description-link.test.tsx`.** A right-click on matched dice still offers a
  critical hit's, for the roll alone (PC-10), and of a held spell at the level held; and their name
  and `aria-haspopup`, with the menu and with "roll damage at the 3rd level". Added on 2026-12-24:
  focus on them again as something in the menu is chosen.
- **`action-entry/utils.test.ts`.** Two tables: which press it is, a held spell with no plan among
  them; and the cost words, none for a spell that spends Hit Dice. Changed on 2026-12-24: in
  `action-entry/described-row.test.ts`, beside the file they're about; and, by the review, a cantrip
  with no plan there.
- **`src/features/sheet/__tests__/action-entry.alone.integration.test.tsx`.** The one path: Moonbeam
  held at the 3rd rolls 3d10 with nothing asked, a 3rd-level slot left or none; it asks where the
  sheet says no level, and where the character has no slots of it. Changed on 2026-12-24: also the
  same dice here, where the game takes no rolls; and in `action-entry/utils.test.ts`, a spell held
  at its own level or a pact slot's, an item's copy, a choice of kinds, and dice only the game can
  read. Changed on 2026-12-24, by the review: and one held below every slot its character has, and
  one whose dice the sheet sends at its own level alone; and in the first, a number alone rolled
  here with "Damage on its own" on, nothing sent or cast.
- Added on 2026-12-24, by the review: **what the game makes on its own,** in
  `src/utils/alone-choices.test.ts`: dice always, a number alone only of a spell held from module
  0.63.0; and `src/utils/requests/checks.test.ts`, the server refusing it otherwise, and no dice
  where the plan throws one.
- **`kept-rolls/utils.test.ts`:**
  - a roll: Hex's 1d6, never its Curse New Creature;
  - the first kind alone: Wall of Fire cast with a slot keeps Damage, not Create Ring; and Heat
    Metal's first row in Actions keeps nothing;
  - the second: Moonbeam at its own level and at the 3rd; Call Lightning's 3d10, then 4d10; and from
    an older module's sheet, Wall of Fire's own 5d8. Added on 2026-12-24, by the review: the 2024
    Heroism's 4, but not from an older module's; nor damage the sheet doesn't plan;
  - "Damage again" with Damage on its own on; where nothing is sent, only for a spell held above its
    own level, with no repeat of it in its place; and never in a row of Actions that leads with a
    later roll;
  - an item's: Wall of Fire from a staff that leads with its attack, with a later roll of its own
    and with none, never the staff's Create Ring; none where the Cast offers levels;
  - for nothing more: not one that spends a use, as Tsunami's does, a charge, Hit Dice, or what
    can't be counted; nor a free casting;
  - no concentration: Fire Shield until another use is made, and until an attack is, but not by one
    turned down; False Life nothing; Ice Knife's burst at the slot its attack was cast with, the one
    chosen or dnd5e's own;
  - not before the first roll: none while the cast or its roll is on its way, that roll's dice in
    the air though the game has answered it, or that roll owed; but some with another spell of the
    same staff on its way. Added on 2026-12-24, by the review: nor of homebrew marked as taking no
    slot; but some with its line closed, and no other's;
  - no names: a homebrew spell whose button only says Cast;
  - two at most: Storm of Vengeance, and its "2 more"; and of one that keeps its own again.
- **`row-roll/utils.test.ts`.** The lines: a later roll leaves another row's, a use clears both, ×
  closes one; "Damage again" under a staff's row, by its copy's id. And as the sheet changes after
  the press: False Life, then Wall of Fire cast by Create Ring, whose line stays once it's held; and
  Call Lightning's 4d10, after which the spell ends and other rows keep their lines.
- **`src/features/rolling/hooks/use-table-rolls.test.tsx`.** What's kept of a later use and of
  "Damage again", and not of other damage on its own.
- **`use-picker/use-picker.test.tsx` and `use-picker.alone.test.tsx`.** Each starts at the slot
  given, and as today with none, or one the character no longer has.
- **`src/features/sheet/__tests__/later-rolls.integration.test.tsx`,** new, the wiring alone:
  "Damage again" pressed twice, the same button each time, the line after it and the page not
  scrolled for it; focus on the row's name as the spell ends; Ice Knife cast at the 3rd, then its
  burst, its attack's damage still owed; the Table layout; a favorite in both places; a device that
  sends no rolls; a companion's pane; the Gamemaster's seat; False Life's text, both entries; and a
  staff's Fireball in its dialog, which closes. Changed on 2026-12-24: 191's own cases, these last
  two, are in `text-rolls.integration.test.tsx` there, with a grown cantrip's, whose number's dice
  are what's sent, and the cost in a dialog opened before the staff's charges were spent.
  - Added on 2026-12-24: in the first, "Damage again" stays where it's pressed as its favorite's row
    above it has its line. And, as the items were joined: on a page that can't be scrolled, it's
    made again by a second tap, where the spell's number and the line's × do nothing. In the second,
    in the opened row and in the dialog alike, the line of what's cast is in view under its own row,
    never the row used before; dice rolled alone, for a spell held or not, give no line, take none
    away and leave what rows keep; and what a use still owes is rolled. Both, and item 190's own
    there, stand in one page whose lines come in past its foot, `src/mocks/page-foot.ts`.
  - Added on 2026-12-24, by the review: in the first, the 2024 Heroism's 4 sent with no dice, and
    what's said of it, with dice thrown, typed in, and the game's results hidden; what's kept hidden
    with its group, and coming in above its line, in the Table layout too; the page still as focus
    goes to the name; two lines closed one by one; and the slot of a spell that a use casts. In the
    second, a held number alone from the text, on its own or, with an older module, as the text's.
- **`row-roll/use-line-in-view.test.tsx`.** Added on 2026-12-24: a use's line shown again as the
  kept rolls come in, its favorite's with them, and once the browser has held the page itself as
  another spell's go; nothing scrolled for a later roll's, but as it has a roll to offer, and then
  for nobody who has scrolled on or back up.
- **`favorites/use-page-held.test.tsx`,** new. Added on 2026-12-24: whatever was pressed held as the
  favorites grow and shorten, whether they're drawn anew or not, and as the player has scrolled it
  since; not where it's out of view or gone, nor where nothing was pressed.
- **`src/hooks/use-no-shorter.test.ts`,** new. Added on 2026-12-24: as tall as it was while a roll
  is on its way, before anything reads the page, and only then.
- **The app's answer:** `src/app/api/events/route.test.ts` and the routes' golden file say 2.
  **Help:** `src/features/help/constants.test.ts`.
- **Module, `in-foundry.mjs`,** in its four runs, beside F1, F16 and F23: `level` at the spell's own
  and a higher level, and from Midi-QOL's card; `spendsSlot` with an activity that spends a slot and
  without one that doesn't; exactly `id`, `name` and `item` to an app at 1 and to one that says
  nothing; the sheet sent again from 1 to 2 and back; neither field for a cantrip or an item's copy.
  **`alone.mjs`,** case 16 (`:1453-1496`): a held copy's first activity too, with nothing spent.
- **e2e, `uses`,** about nine checks more with the new module, fewer with an old one. Hex's damage
  from its closed row, the suite's Hex being one that takes no concentration (`:1544`); a new
  Moonbeam held at the 3rd, "Damage again" pressed twice with its button in one place at every
  frame, no slot spent, gone as the spell ends; False Life's text, both entries; the Table layout.
- **e2e, `summons`,** part 8b, about one more: the held Conjure Animals' Save, now under the closed
  row. **`links`** presses dice in descriptions: each press is read again for dice that now match.
  Changed on 2026-12-24: only the greataxe's and the Starry Wisp's do, and those numbers are
  attacks', which only roll, so its checks stand as they were. And 191's own are there, not in
  `uses`, in part 14 of the plain run: False Life's text both ways, and while its healing is owed;
  Sacred Flame's at 5th level, both ways and its other ways; Moonbeam's while it's held; and a
  staff's Fireball in its dialog.

## To check at the table

1. Cast Moonbeam with a 3rd-level slot and roll its damage. Its closed row then has "Damage again",
   3d10. Press it twice in one spot: it rolls both times, no slot is spent, and it goes when the
   concentration ends. Then with Moonbeam a favorite, on a phone, press its own row's in Spells:
   that row stays under your thumb as the favorite above it has its line. Cast it once more on
   nobody and close its line, its damage not rolled: "Damage again" is there for the next turn.
2. Open the False Life whose text has its dice and press them. The menu offers to cast it, for a
   slot, or to roll them alone. Try each.
3. From 5th level, open Sacred Flame and press the 1d8 in its text: the menu offers to cast it, for
   nothing, or to roll 2d8 alone. Press the 1d10 in Fire Bolt's: it rolls 2d10 at once.
4. Cast Hex and roll its 1d6 from the closed row. End the concentration: the roll goes. In a combat,
   press it twice in one spot: it asks at whom, and nothing is sent until you pick someone.
5. Cast the 2024 Heroism. At the start of each turn, press "Healing again" in its closed row: its
   temporary hit points go to the table, for no slot.

## Calls made

- **An attack isn't offered again,** such as Vampiric Touch's each turn: an attack from the app
  spends what its use spends (PROTOCOL.md `:3537`), so it would spend a slot.
- **A feature's later activities aren't kept,** only a spell's: a feature isn't cast, then held.
- **A spell with no row keeps nothing,** as today: one cast from a scroll that's used up, and a
  druid's own in Wild Shape, where only a Moon druid's form has any.
- **What came of a kept roll isn't said in its own small words** in place of a line: a refusal, or a
  roll still owed, doesn't fit there.

## Known, and left as it is

Added on 2026-12-24, by the review. What's older than this batch is in [row-line.md](row-line.md),
under "Found, for the roadmap".

- **Another row's kept rolls move the row used just then,** by some 50 pixels at 390, as they come
  in or go above it a second or two after its press. Shield, used beneath Hex soon after it, goes
  down as Hex's roll comes in, and its line may end behind the phone's bottom bar and stay there;
  Hold Person, used beneath the Moonbeam it ends, comes up. A second press by then meets what has
  come to its spot. A later roll's line moves a row beneath it too, where the browser doesn't hold
  the page by itself, as Safari doesn't, as far as is known; the guard hears of that one.
- **A roll that's free only while its spell is held,** such as Call Lightning's 4d10, casts it anew,
  for a slot, where it's pressed after the concentration has ended in Foundry and before the page
  has heard, three seconds or so. So it has in an opened row since module 0.61.0 (ROADMAP item 203).
  "Damage again" spends nothing then.
- **A number alone** ("One path") isn't kept of a held spell that an item casts, whose entry has no
  `spendsSlot`; its text's goes as the text's own. A row that picks between one and dice, such as a
  flat weapon's with other ammunition, is named as going to the table on its own whichever is
  picked. One pressed just as the concentration ends is refused, "the dice weren't those the game
  said", though it throws none. And in a world gone back to a module before 0.63.0, it's refused
  until the sheets are sent again.

## Overlaps

**held-roll (187)** and **lineage (189)** change `sheet-rolls.mjs`, `alone.mjs`,
`creature-sync.mjs`, `harness-all.sh`, PROTOCOL.md and README.md too, and land before commit 1, as
the README orders them. **row (190)** is this same lane, and lands first.

## Size

M for 191 and L for 192, with 14 files in the module and about 105 in the app, tests, documents and
e2e among them, where 11 and about 50 were planned. The app's CHANGELOG and ROADMAP go with the
batch's other documents.
