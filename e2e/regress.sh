#!/bin/sh
# Every end-to-end suite against the running app, each on fresh data: "name expected-oks".
# Run through checks-cycle.sh (serially) or lanes/checks-lanes.sh (on the lanes), which set the
# database, the secret and the module checkout (README.md). Logs go to $LOGS: this pass's E2E_LOGS, else
# .out/serial; screenshots to .out/shots-*; a SKEW run's older module is skew.sh's extract in .out.
E=${E2E_DIR:-$(cd "$(dirname "$0")" && pwd)}
O=$E/.out
LOGS=${E2E_LOGS:-$O/serial}
mkdir -p "$LOGS"
cd "$E"
run() {
  name=$1; want=$2; shift 2
  sh $E/reset-db.sh > /dev/null 2>&1
  # Each variant keeps its own log, so a later one doesn't overwrite an earlier failure.
  variant=$(echo "$@" | grep -oE 'MIDI=1|SKEW=[0-9]+|DND5E6=1' | tr -d '=')
  out=$LOGS/$name${variant:+.$variant}.rolls-regress.out
  # A suite may take longer than the usual 400 seconds: TIMEOUT=seconds among its variables.
  limit=$(echo "$@" | grep -oE 'TIMEOUT=[0-9]+' | cut -d= -f2)
  env "$@" timeout ${limit:-400} node --import ./fvtt/unref-timers.mjs --import ./fvtt/dnd5e-register.mjs $name-e2e.mjs > $out 2>&1
  code=$?
  got=$(grep -c '^ok' $out)
  echo "$name exit=$code oks=$got want=$want"
}
run organize 43 X=1
run step3 39 X=1
run step2 69 X=1
run step1 36 X=1
run sheet 77 X=1
run gm 66 X=1 SHOTS=$O/shots-gm
run gm 66 X=1 SKEW=1 MODULE_DIR=$O/module-0.22.0 SHOTS=$O/shots-gm
run conditions 22 X=1
run late-setup 4 EXPECT_FIX=1
run late-setup 4 EXPECT_FIX=1 SKEW=1 MODULE_DIR=$O/module-0.22.0
# Item 17: a very long character name on the campaigns page, the journal's card and the join page,
# at 360, 390, 768, 1024 and 1280; item 33: a long name after the turn panel's "Next:" at the same.
run layout 32 EXPECT=fixed
# Item 17 in world-030: a long party name on the campaigns page, a long word in Personality and
# Appearance, and long names in Give coins' and Distribute coins' lists, at the same five widths.
run names 21 SHOTS=$O/shots-names
run favorites 59 X=1
# v0.44: the hello's hit points (module 0.44.0) and a plain roll through the rolls' gate. Item 19:
# the tracker's encounter not begun shows no turn nor order, but the line to roll initiative; begun,
# both; begun but no longer the tracker's, "No combat right now" alone, even with Thorin's
# initiative cleared (v0.45, the owner's decision 1), and the sheet's Initiative tile not offering
# to roll for it (v0.46).
run rolls 83 SHOTS=$O/shots-rolls
# v0.44: the dice tray under the chat (module 0.44.0's plain roll): at 390, 1280, 1024 and on a
# 768 tablet, a d100 and a modifier, 20 dice the most, Send to the table off, typed in, the
# Gamemaster's page, and the campaign's rolls off; and module 0.42.0 (no plain rolls in the game).
run dice 25 SHOTS=$O/shots-dice
run dice 25 DND5E6=1 SHOTS=$O/shots-dice
run dice 5 SKEW=042 MODULE=$O/module-0.42.0 SHOTS=$O/shots-dice
run attacks 84 SHOTS=$O/shots-attacks
run attacks 86 MIDI=1 SHOTS=$O/shots-attacks
# Round 0.42.1: spells prepared from the row menus (§P). v0.55: the picker naming the level a spell
# is cast at; the Spells tab's Show. v0.56: the picker saying nothing beneath its lead, and casting
# past a spell's count with a warning just left of its button, its words on one line beside it at
# 320 wide, but where Midi-QOL holds it, and a one-target spell cast higher ticked past one; and
# Show's All first, saying how many spells as they change, Prepared on its right. v0.58: Wild
# Companion led by its Wild Shape way, which its Use spends; and a use restored, from a touch held on
# its Use, a right-click on its row and Wild Shape's count at none; a transformation into one
# creature used as it is for the Gamemaster to finish, Foundry's under Midi-QOL, its own use counted,
# greyed at none and restored from its menu; and at 1280 in the Table layout, rows saying what a
# list's say, Wild Companion led alike. v0.59: the picker's rows of chips radio groups (item 123);
# Bless's picker saying under its list that only those in the encounter can be targeted, at 390 and
# 320 wide, and out of an encounter, opened for its slot, why there's no one to target (item 119).
# And Wild Companion's slot way, "1st-level slot or higher": its picker's "Spell slot" row of his
# slots, his 1st preset and none he has no slots of; at the 3rd one 3rd spent and no 1st, its card
# scaled 2; with no 1st left, the 1st not to be chosen and the 2nd preset; at 1280 in a table too
# (item 131).
# v0.60: Show's All and Prepared a radio group, one Tab stop, the arrows choosing (item 153).
# v0.61 (batch 20): Font of Magic's slot given back, its picker's "Slot to regain" saying what each
# level costs, those past the points left greyed, the 2nd chosen (item 144); Turn off Cast with no
# slots left, its switch and hint, Bless asked before a higher slot is spent, Cast and a save that
# would spend one greyed with none left, damage, an attack and a concentration's later part going
# still, and the Gamemaster's page hinting it of Thorin (item 139); Vine Lash, of another module's
# kind, cast at the goblin and finished from its card, "You finish" at the Gamemaster's seat
# (item 174); above Fireball's tick list, at both seats, that who the area catches can be checked in
# Foundry (item 175). And a fourth run, with module 0.59.0 (below).
# v0.63 (item 190): what a use came to, in a line under its row, the row still closed: Cure Wounds'
# at 390, in view with no sideways scroll, its total the one on Chat's card; Bless's in its place,
# all of it in view though its row was at the foot of the page; Bless turned down by the game, why
# said in the tray's words, and its × handing focus to its name; Hex's under the flame's name, then
# its damage's, nothing beneath it moved from one to the other; Second Wind, among his favorites,
# tapped twice in one spot in its own list, its row at the foot: used once, all of its line in view;
# and at 1280 in the Table layout, a row of its own across the table.
# Item 192: a line's kinds of damage pressed twice in one spot, no row moving until the roll is made;
# Hex's damage kept beneath the flame's closed row, used from there and folded away again after the
# wand's use; and, only with the module's present version, which says the level a spell is held at,
# "Damage again" of Moonbeam at the 3rd, by itself and as a favorite too, and of a homebrew spell at
# the very end of the Actions tab and in the Table layout, pressed twice for no slot, never moving,
# and gone with the concentration.
# v0.64 (item 204): what's still owed, its kind asked first from its row's number: Chromatic Orb's,
# closed with none chosen, rolling nothing; and Elemental Burst's, cast again, rolled as chosen. So
# it is from the dice in the Orb's description, once it hits again.
run uses 241 TIMEOUT=600 SHOTS=$O/shots-uses
run uses 239 MIDI=1 TIMEOUT=600 SHOTS=$O/shots-uses
# Module 0.42.0: all but the spells prepared from the menus, none offered and one posted turned
# down; and Wild Companion with no Use, no Restore, and Wild Shape's count at none plain text; the
# transformation Foundry's, in a table too; and of batch 20 only Fireball's picker, saying nothing
# of the area, as 0.42.0 spends no slot from the app.
run uses 157 SKEW=042 MODULE=$O/module-0.42.0 SHOTS=$O/shots-uses
# Module 0.59.0, from before batch 20: all of it, the app's answers of format 2 turning nothing of
# 0.59.0's off (Wild Companion's slot way, Shape of the Wolf used as it is), its tray naming no
# Wolf, as 0.59.0 sends no `form`, and the app keeping no feature 0.61.0 says: Font of Magic's 1st
# given back as 0.59.0 gives it, Vine Lash with nothing to cast, as 0.59.0 offers no use of a kind
# it doesn't know, no area line. And the switch, the app's alone, as in the plain run.
run uses 228 SKEW=059 MODULE=$O/module-0.59.0 TIMEOUT=600 SHOTS=$O/shots-uses
run prompts 23 SHOTS=$O/shots-prompts
run prompts 25 MIDI=1 SHOTS=$O/shots-prompts
run midi 70 MIDI=1 TIMEOUT=600 SHOTS=$O/shots-027
run midi 10 SKEW=026 MODULE=$O/module-0.26.0 SHOTS=$O/shots-027
# v0.52.0 (items 64 and 65): part 13, Honor and Sanity, in the plain run; and with module 0.51.0,
# which sends saves on any ability but checks on the six alone, that part alone, its Sanity save
# rolled and made by that module.
# v0.63 (item 191): part 14, 15 more in the plain run: a text's dice that its row's number casts ask
# first, False Life's, a cantrip's at 5th level, a staff's Fireball in its dialog, and in a table;
# owed by a cast, they're its; of a spell held, they roll at its level, Heroism's number alone with
# no dice. And v0.64, 2 more there: a feature's, whose number has grown past its text (item 195),
# and Enter held down on a row's number, which casts it once (item 201).
run links 143 SHOTS=$O/shots-links
run links 143 MIDI=1 SHOTS=$O/shots-links
run links 11 SKEW=051 MODULE=$O/module-0.51.0 SHOTS=$O/shots-links
run activities 100 SHOTS=$O/shots-activities
run activities 105 MIDI=1 SHOTS=$O/shots-activities
run phone 97 SHOTS=$O/shots-phone
run rolling 45 SHOTS=$O/shots-022
run rolling 47 MIDI=1 SHOTS=$O/shots-022
run sync 64 SHOTS=$O/shots-022
run favres 21 SHOTS=$O/shots-023
# Item 109, in T10a at 390 and 768: keyboard focus on the first control in Actions under the
# waiting toast starts the toasts 8 px below it, and Tab on past their place puts them back. Item
# 178, in T10a at both: so stepped, a mouse's press on a waiting toast's × or Roll damage holds them
# where they stepped until it's let go, and the click lands. Item 148, in T10b at both: a row's own
# menu and the hit points popover, where they reach under the waiting toast, drawn over it, and the
# toast still waiting once Escape has closed them.
run toasts 161 TIMEOUT=900 SHOTS=$O/shots-026
run gmerr 58 SHOTS=$O/shots-025
run gmroll 73 SHOTS=$O/shots-026
run gmroll 6 SKEW=1 MODULE=$O/module-0.22.0 SHOTS=$O/shots-026
run gmroll 71 SKEW=024 MODULE=$O/module-0.24.0 SHOTS=$O/shots-026
# Module 0.32.0: players type in what their own dice show, and module 0.31.0 (no gate).
run manualdice 29 SHOTS=$O/shots-032
run manualdice 18 SKEW=031 MODULE=$O/module-0.31.0 SHOTS=$O/shots-032
# Round 0.42.1: Elven Accuracy's third d20 on its own line, with Skip, and module 0.42.1's Bardic
# Inspiration offered, spent and its Inspired removed (step 5c, its pictures in shots-0421), which
# bring the plain and Midi-QOL runs to 260-330 seconds alone, near the usual limit of 400.
# Module 0.44.0 (item 11): step 7b's exploding 1d6x has its die more asked under dnd5e 5, one check
# more in the plain and Midi-QOL runs; under dnd5e 6 it's Foundry's, as before.
# v0.63 (item 190): Fireball's damage, cancelled in the dialog its toast opened, rolled from the
# line under its row instead, at 390, its button in view though the row was at the foot of the page,
# focus on Fireball's name after.
run typed 162 TIMEOUT=600 SHOTS=$O/shots-032
run typed 63 DND5E6=1 SHOTS=$O/shots-032
run typed 166 MIDI=1 TIMEOUT=600 SHOTS=$O/shots-032
run typed 7 SKEW=031 MODULE=$O/module-0.31.0 SHOTS=$O/shots-032
# Module 0.42.0: the dice effects add, typed or skipped, and rerolls kept at the table;
# and module 0.41.0 (none of it; since app 0.42.1, Elven Accuracy's Skip, and no offer).
run typed 15 SKEW=041 MODULE=$O/module-0.41.0 SHOTS=$O/shots-042
# And module 0.42.0: Bless's die typed, the greatsword's typed 1 kept, and no Bardic Inspiration offered.
run typed 12 SKEW=042 MODULE=$O/module-0.42.0 SHOTS=$O/shots-042
# Module 0.44.0 (item 11): the dice the game rolls later, asked of a player typing theirs, on a
# phone and a wide page: an exploding die's die more, named by its roll (module 0.45.0) and added
# to its roll in the tray, Let the game roll, the dialog only where the
# roll came from and not over a focused text field, the banner on the other device, the
# Gamemaster's Roll it now, the die more typed 6 at 40 s asked again, then a minute's wait, the roll
# held past its own minute and never timed out (the plain and Midi-QOL runs about 45 s longer),
# nothing for a 3D player or the Gamemaster's own roll; Midi-QOL's copy of Ice Knife's activities
# and a Sneak Attack bonus; dnd5e 6.0.5 (off, said so); and module 0.42.0.
run laterdice 27 SHOTS=$O/shots-044
run laterdice 33 MIDI=1 SHOTS=$O/shots-044
run laterdice 9 DND5E6=1 SHOTS=$O/shots-044
run laterdice 9 SKEW=042 MODULE=$O/module-0.42.0 SHOTS=$O/shots-044
run theme 15 SHOTS=$O/shots-026
# One damage card (module 0.28.0): plain dnd5e, Midi-QOL's card, and module 0.27.0 under Midi.
# Module 0.64.0 (item 214): last in each, a hit's damage rolled from its card in Foundry, offered no
# more, and turned down where no chat is sent; and module 0.63.0, plain dnd5e, which rolls it again.
run damagecard 33 SHOTS=$O/shots-028
run damagecard 46 MIDI=1 SHOTS=$O/shots-028
run damagecard 44 SKEW=027 MODULE=$O/module-0.27.0 SHOTS=$O/shots-028
run damagecard 33 SKEW=063 MODULE=$O/module-0.63.0
# The feedback round (module 0.29.0): ending concentration, spending charges, Heroic Inspiration,
# allies and search in the target picker, the tracker's colours, and hits, misses and saves on chat
# cards; plain dnd5e, Midi-QOL, and module 0.28.0 (no new controls, no new pills).
# Round 0.42.1: spell slots spent and restored from the dots (§U), its pictures in shots-029.
# v0.55: Spell slots at the top of the Actions tab, its dots the Spells tab's, and its fold; with
# modules 0.28.0 and 0.42.0, its rows pictures.
run feedback 151 SHOTS=$O/shots-029
run feedback 160 MIDI=1 SHOTS=$O/shots-029
run feedback 49 SKEW=028 MODULE=$O/module-0.28.0 SHOTS=$O/shots-029
# And module 0.42.0: all but the spell slots from the dots, pictures as before.
run feedback 116 SKEW=042 MODULE=$O/module-0.42.0 SHOTS=$O/shots-029
# Module 0.30.0: party sheets, full screen, the Foundry settings section and chat results matching
# Foundry; plain dnd5e, Midi-QOL, dnd5e 6.0.5, and module 0.29.0 (no Party list on Inventory, no settings, 0.29.0 results).
run party 67 SHOTS=$O/shots-030
run party 8 SKEW=029 MODULE=$O/module-0.29.0 SHOTS=$O/shots-030
run fullscreen 31 SHOTS=$O/shots-030
run settings 22 SHOTS=$O/shots-030
run settings 24 MIDI=1 SHOTS=$O/shots-030
run settings 11 SKEW=029 MODULE=$O/module-0.29.0 SHOTS=$O/shots-030
run results 29 SHOTS=$O/shots-030
run results 44 MIDI=1 SHOTS=$O/shots-030
run results 13 DND5E6=1 SHOTS=$O/shots-030
run results 17 SKEW=029 MODULE=$O/module-0.29.0 SHOTS=$O/shots-030
# Module 0.31.0: moving items and coins (party ↔ character, character → character), dnd5e 6.0.5's
# fractional coins, and module 0.30.0 (no moves); and Hit/miss and save results in the app.
run transfers 79 SHOTS=$O/shots-031
run transfers 83 DND5E6=1 SHOTS=$O/shots-031
run transfers 10 SKEW=030 MODULE=$O/module-0.30.0 SHOTS=$O/shots-031
# Module 0.32.0, the give/take feedback: Send to in an item's menu; the Currency rows (the character's Send
# to, Give since item 89; the party's Take, Send to, Give and Distribute); a party's things sent by its Owner, party to party,
# and its coin distributed; dnd5e 6.0.5's fractions; and module 0.31.0 (none of the party's new ones).
# Module 0.51.0 (item 91): a character's Give ticks parties and characters together; and module 0.50.0,
# the parties chosen one at a time.
run givetake 78 SHOTS=$O/shots-032
run givetake 79 DND5E6=1 SHOTS=$O/shots-032
run givetake 19 SKEW=031 MODULE=$O/module-0.31.0 SHOTS=$O/shots-032
run givetake 10 SKEW=050 MODULE=$O/module-0.50.0 SHOTS=$O/shots-032
# Module 0.33.0: an item removed from a character (its menu, the confirmation, stacks, containers,
# the Gamemaster's, races with moves), dnd5e 6.0.5, and module 0.32.0 (no Remove).
run removals 81 SHOTS=$O/shots-033
run removals 47 DND5E6=1 SHOTS=$O/shots-033
run removals 9 SKEW=032 MODULE=$O/module-0.32.0 SHOTS=$O/shots-033
# Module 0.35.0: the journal (its card, modal, contents, reader and editor), notes moved and
# reordered by anyone in the party, Foundry's order kept, and who changed the journal; and modules
# 0.33.0 (no notes) and 0.34.0 (orders kept and waiting).
run notes 125 SHOTS=$O/shots-035
run notes 9 SKEW=033 MODULE=$O/module-0.33.0 SHOTS=$O/shots-035
run partynotes 61 SHOTS=$O/shots-035
run notesoffline 47 TIMEOUT=600 SHOTS=$O/shots-035
run notesorder 66 SHOTS=$O/shots-035
run notesorder 9 SKEW=034 MODULE=$O/module-0.34.0 SHOTS=$O/shots-035
# Module 0.44.0: Tidy 5e Sheets' journal, read only, last in the character's journal: the hello and
# the settings card, its section, chips and dates, Tidy's edits in Foundry, the Gamemaster and another
# player, Tidy off and uninstalled; dnd5e 6.0.5 with Tidy 14 (its _del, the Classic boxes it no longer
# shows); and module 0.42.0 (nothing new).
run tidy 38 SHOTS=$O/shots-044
run tidy 38 DND5E6=1 SHOTS=$O/shots-044
run tidy 6 SKEW=042 MODULE=$O/module-0.42.0 SHOTS=$O/shots-044
# Module 0.36.0: companions (the creatures a character summons, and the NPCs its player owns),
# shown beside the character and acting from the app; damage on its own and recharges; and
# module 0.35.0 (neither). Module 0.51.0 (item 18): a companion on another scene keeps its tab,
# marked, with a note on its sheet; and module 0.50.0 (the summons there marked gone). Each of the
# three long runs takes 290 to 345 s, and once ran out of the usual 400 under three lanes (item 95):
# they're given 600.
run companions 146 TIMEOUT=600 SHOTS=$O/shots-036f
run companions 147 MIDI=1 TIMEOUT=600 SHOTS=$O/shots-036f
run companions 146 DND5E6=1 TIMEOUT=600 SHOTS=$O/shots-036f
run companions 9 SKEW=035 MODULE=$O/module-0.35.0 SHOTS=$O/shots-036f
run companions 17 SKEW=050 MODULE=$O/module-0.50.0 SHOTS=$O/shots-051
# v0.46 (item 39): at 768 and 1280, part 15's Recharge chip gone within 2 s of the tray's
# "recharged", and the page reading the table as the game answers the recharge and again a moment
# after that read. Module 0.53.0 (item 92): its MIDI=1 run's part 10b, the Potion refused with no
# encounter up, the fight begun and its scene's chosen one still counting.
# Batch 25, item 202: part 17 gains an Unarmed Strike's number alone, one more in these three.
run alone 127 SHOTS=$O/shots-036
run alone 134 MIDI=1 SHOTS=$O/shots-036
run alone 127 DND5E6=1 SHOTS=$O/shots-036
run alone 7 SKEW=035 MODULE=$O/module-0.35.0 SHOTS=$O/shots-036
# Module 0.41.0: the runs above add part 17, damage on its own with its choices, a spell's level, a
# weapon's mode and ammunition and the Spend switch (its pictures in shots-041); and module 0.40.0
# (none).
run alone 7 SKEW=040 MODULE=$O/module-0.40.0 SHOTS=$O/shots-041
# Module 0.36.0: ending a turn from the app, the character's or a companion's: the turn panel's
# End turn and the Combat tab held, as the user's End Turn prototype draws them, with Undo; and
# module 0.35.0 (neither). Item 147: the card's place, below the turn panel's strip on Combat at 390
# and 768 and below the sheet's row of tabs on Character at 390 and 1280; its step below a control
# with keyboard focus under it, and its hold while focus is in it or a press is on it, at 1280 × 560
# with the sheet scrolled; on a phone turned sideways, 844 × 390, below the header, with a roll
# result waiting below it; and below the header on a phone too short for the card and a result below
# the strip, 390 × 520 (the room rule). Item 180, in part 9: a press on its words in the instant the
# pointer comes, held where it stepped. Item 179, in part 9: held by focus as the laptop's window is
# turned as a phone is, 390 × 844 to 844 × 390, at the turned phone's start; and under a resting
# pointer, below the prompts of a save asked meanwhile, the campaign's prompts on. Its screenshots
# from the first run only.
run endturn 87 TIMEOUT=900 SHOTS=$O/shots-036f
run endturn 91 MIDI=1 TIMEOUT=900
run endturn 87 DND5E6=1 TIMEOUT=900
run endturn 5 SKEW=035 MODULE=$O/module-0.35.0 SHOTS=$O/shots-036f
# Module 0.37.0: favorites added and removed from the app by a right-click or long-press, as
# dnd5e's own favorites; and module 0.36.0 (none). Since module 0.47.0 (item 28), part 14: put in
# order by Reorder's drag and keys and by Move up and Move down at 390, under dnd5e 5 and 6, Foundry's
# actor keeping each order, and (item 48) one made a favorite in Foundry while an order is on its way
# moved up; module 0.36.0 offering none; and module 0.46.0, favorites never put in order. And (item
# 47) a skill moved from its roll's menu and spell slots from a menu of their own at 390, that menu
# from the keyboard at 1280, and neither with module 0.46.0. And (items 74 and 75) at 1366, where
# his favorites lie in two lists: Reorder closed by Cancel and by Save order leaves two lists that
# follow the window; and a favorite moved from the keyboard to the other list keeps focus, an item's
# from its own menu, a skill's from its roll's and spell slots' from theirs, as one moved within a
# list does; and one open to its description stays open as Favorites is hidden and shown and as
# it's moved by the mouse, the sheet scrolling to it where its new place is out of sight. And (items
# 103 and 104): at 1366 a favorite moved by Move down to the top of the second list, where the
# toasts show, its move's toast said in the log and not drawn, its name and focus ring in sight, and
# still not drawn once the order is saved; and, the Staff of Embers made a favorite in Foundry and
# opened among them, Cast Fireball beneath it, a favorite too, offering Remove from favorites alone
# there, its own row still moving. And (item 109): at 1366 Enter on Stealth's roll, first of the
# second list, starts its toast 8 px below it, a click on the header puts them back below the row,
# and a mouse click leaves its toast over it; at 1280 Stealth's roll under their place, rolled by
# Enter, the same, the log in one column (item 147). And (item 110): an order lost on its way puts
# the favorite back with focus on it, across the lists at 1366, and within one at 1280, where React
# keeps focus on the row it moves; and focus stays on the first of the second list as the window
# narrows to one list and widens again.
run favoriting 131 SHOTS=$O/shots-037
run favoriting 97 DND5E6=1 SHOTS=$O/shots-037
run favoriting 9 SKEW=036 MODULE=$O/module-0.36.0 SHOTS=$O/shots-037
run favoriting 6 SKEW=046 MODULE=$O/module-0.46.0 SHOTS=$O/shots-037
# Module 0.38.0: dishes from the Magical Recipe Book, posted by the cookbook's server with a link
# code, a card for the Gamemaster in Foundry and an effect on each character chosen; dnd5e 6.0.5
# (off); and module 0.37.0 (none).
run cookbook 99 TIMEOUT=600 SHOTS=$O/shots-038
run cookbook 10 DND5E6=1 SHOTS=$O/shots-038
run cookbook 10 SKEW=037 MODULE=$O/module-0.37.0 SHOTS=$O/shots-038
# Module 0.39.0: a player's own effects turned off, on and deleted from the app, by the campaign's
# switch; dnd5e 6.0.5; and module 0.38.1 (none).
run effects 38 SHOTS=$O/shots-039
run effects 18 DND5E6=1 SHOTS=$O/shots-039
run effects 7 SKEW=038 MODULE=$O/module-0.38.1 SHOTS=$O/shots-039
# The campaign page, option A (v0.39): the Gamemaster's campaigns as a list and the chosen one.
run campaigns 54 SHOTS=$O/shots-039
# Module 0.40.0: Wild Shape from the app, a 2024 druid's known forms, the shaped seat; dnd5e 6.0.5;
# and module 0.39.0 (none). Since module 0.49.0 its return keeps the effects others put on the form,
# and takes off those taken off it; since module 0.54.0, known forms from anywhere, shared or not;
# since module 0.59.0, a spell's card from Wild Shape hers after the return, under both releases.
# What the ribbon's button shows on a phone, and its line of its own with large text, two checks in
# the first run (item 200).
run wildshape 113 TIMEOUT=900 SHOTS=$O/shots-040
run wildshape 37 DND5E6=1 SHOTS=$O/shots-040
run wildshape 8 SKEW=039 MODULE=$O/module-0.39.0 SHOTS=$O/shots-040
# Module 0.41.0: the saves the game asks of companions, on their own panes; Midi-QOL's; dnd5e 6.0.5;
# and module 0.40.0 (none).
run companionsaves 46 SHOTS=$O/shots-041
run companionsaves 46 MIDI=1 SHOTS=$O/shots-041
run companionsaves 38 DND5E6=1 SHOTS=$O/shots-041
run companionsaves 7 SKEW=040 MODULE=$O/module-0.40.0 SHOTS=$O/shots-041
# Module 0.44.0: hit points and temporary hit points set from the app, the character's and a
# companion's, the rolls off; the editor reset as the game changes them; a stale view refused; never
# the Gamemaster's page nor another seat; the campaign card, and the switch off; dnd5e 6.0.5 and
# Midi-QOL.
run hitpoints 36 SHOTS=$O/shots-044
run hitpoints 36 DND5E6=1 SHOTS=$O/shots-044
run hitpoints 36 MIDI=1 SHOTS=$O/shots-044
# Item 12: Help, from the header's ? and the cog's How to use Sending Stone, at 360 and 1280, for a
# player and the Gamemaster: the box reading the campaign, typing off, allowed and on, and with this
# device's Send to the table off; the paragraph on the dice an item rolls later by the module's
# version, typing allowed or not; the panel's layout, the chips and reduced motion, focus going back;
# the Gamemaster's long name at 360. Module 0.42.0, and dnd5e 6.0.5: no row nor paragraph for them.
run help 30 SHOTS=$O/shots-help
run help 4 SKEW=042 MODULE=$O/module-0.42.0 SHOTS=$O/shots-help
run help 4 DND5E6=1 SHOTS=$O/shots-help
# Item 56: the installed app's launch page, with no Foundry. Nothing registered in a browser's tab,
# nor in a browser's window made full screen; what the server sends for the page and its two
# workers; installed on a Pixel 7, the worker registered by the launch page for /launch alone and
# keeping that one page, the second opening from it with the rune seen lighting while the first
# page is held, Back, no other page controlled; signed out, an opening showing what the worker
# keeps; the device offline, upright, on its side and short and narrow, Try again, back online
# with its first ask unanswered and nothing said while the first page is on its way; a first page
# that doesn't come in 15 seconds; reduced motion; a light device and a dark one; an older worker
# replaced, the retiring worker, an iPhone's Home Screen app.
run launch 28 SHOTS=$O/shots-launch
# Item 62, with no Foundry: who is signed in is taken from Better Auth's sealed cookie for a minute.
# The cookie as the page's first read sets it; signed out in another tab; a session deleted from the
# database read while its cookie lasts but refused deleting Thorin; its cookie gone, to Sign in, and
# back to Thorin's page once signed in; Vex removed, not found at once; and a Server Action that
# writes no cookie. Item 140: a public device, Sign in's switch off, then on, its cookie kept through
# Sign out; Discord's address asking for consent and Google's for select_account only while it's on,
# over a page's own prompt too; at 320 wide; with a 10 s wait for Better Auth's limit on sign-in.
# Item 88: a session in use, a page drawn leaving its end where it was, and the first thing the page
# asks pushing it back, in the database and in the browser's cookie together.
run signin 21
# Module 0.49.0 (items 67 and 68): coins added to a character, taken away and handed out from the
# app, in world-030's world with dnd5e's rates: the hello and the answer, the Currency row's Add or
# remove and Give (item 89), a larger coin broken and smaller ones paying, more than the coins are
# worth held back, other coins off in Foundry, the Gamemaster's at the character's page, Give's
# whispers to each of two and to one, and to the Gamemasters, both switches off, both dialogs on
# phones, a tablet and the desk, the buttons below the coins and the coins below the label from 320
# to 1280, 560 among them, where the card is widest; Help and the campaign card; dnd5e 6.0.5; and
# module 0.47.0 (no button but Give, crafted requests refused).
run coins 55 SHOTS=$O/shots-049
run coins 55 DND5E6=1 SHOTS=$O/shots-049
run coins 6 SKEW=047 MODULE=$O/module-0.47.0 SHOTS=$O/shots-049
# Module 0.50.0 (item 58): other creatures' health on the Combat tab, in world-030's world with
# tokens: the hello and the answer, both switches off, and nothing of it in what the pages receive;
# Unhurt for the Hostile, Neutral and Friendly creatures and nothing for a Secret one, a hidden token
# or a hidden combatant; a creature's fall within seconds with no turn, then Defeated; one post for a
# new band, none in the same one; their hit points with the second switch; a token hidden mid-fight,
# its health and hit points gone from what the page receives; Gamemaster-only details, and never
# more in what the pages' own requests receive; the turn panel; the Gamemaster's seat; the party's
# own hit points between turns; Help and the campaign card; the switch off mid-fight, with
# Gamemaster-only details on, and nothing of it in what the page receives; dnd5e 6.0.5's own
# Bloodied percent; and module 0.49.0 (nothing).
run health 32 SHOTS=$O/shots-050
run health 32 DND5E6=1 SHOTS=$O/shots-050
run health 6 SKEW=049 MODULE=$O/module-0.49.0 SHOTS=$O/shots-050
# Item 36 (module 0.51.0): two encounters at once, in world-030's world with scenes: the arena's
# fight alone as before, then a sidekick's on the den beside it, both begun and chosen: a tab for
# each, the dot and the live line for a turn in the other, the hold and Undo in the den from the
# Character tab, Pip's tab and its keys, both turns the seat's, Pip's initiative into the den while
# the Gamemaster has the arena up and its attack's targets, Bob's arena alone, the Gamemaster's
# seat, the column at 1280 and the pane at 768, the den unchosen and ended; item 147 on a phone at
# 390 × 560: the turn's card's region below the turn panel's strip, under the tabs, and following it
# within a frame as the Combat pane scrolls and the strip sticks; and module 0.50.0 (Pip's tab
# offering no initiative into the den, the arena heard of last, and nothing sent).
run encounters 39 SHOTS=$O/shots-051
run encounters 39 SKEW=050 MODULE=$O/module-0.50.0
# Item 61 (module 0.50.0): quieter fetching while Foundry is open and nobody is in the app, in
# world-030's world: full fetches every 10 seconds for two minutes after the hello, then quiet looks
# every 20, the game counted as fetching throughout; someone arriving and rolling at once; a dish
# from the Magical Recipe Book found by a look; notes written while Foundry was closed handed over
# as it reconnects, nobody in the app; and module 0.49.0, which fetches as before. About 6 and 3
# minutes, on its own timings: run alone after the lanes (lanes.conf's solo).
run quiet 26 TIMEOUT=600
run quiet 12 TIMEOUT=600 SKEW=049 MODULE=$O/module-0.49.0
# Item 98 (module 0.54.0): constant companions, in world-030's world with scenes: the hello's
# companionsConstant and the app's companions: 4; the Gamemaster's mark taking a summoned token of
# dnd5e's copy over; with no token, the pin, the dashed ring and circle, the note, rolls, an attack
# at no one saying "No target" (MIDI=1: Midi-QOL's workflow at no one), a versatile one's picker
# offering no one in the fight and saying it's not on a scene (v0.59, item 119), a use and hit
# points on the NPC marked; at 390 and 1280 its ring dashed and round, nothing wider than the page;
# a token placed, moved to another scene and deleted, the placing and the deleting on the page by
# its next read; since module 0.62.0 (item 188), a second token, of dnd5e's copy, summoned onto the
# den while the arena's is the one it uses, no tab of its own by the next read, one more check in
# each run that reaches part 6; the Gamemaster's card and seat, the keyboard and Help; at 390 the
# creatures' row as its page loads, four checks in each run but 0.53.0's (item 167); and module
# 0.53.0, which keeps none, skipping part 6.
run constant 29 SHOTS=$O/shots-054
run constant 29 MIDI=1 SHOTS=$O/shots-054
run constant 29 DND5E6=1 SHOTS=$O/shots-054
run constant 7 SKEW=053 MODULE=$O/module-0.53.0 SHOTS=$O/shots-054
# Item 59 (module 0.54.0): summon activities cast from the app, in world-030's world with scenes:
# the hello's summons and the app's summons: 1; Find Familiar's picker, its creatures, types and who
# places it, cast as the Owl, Fey, at no one, its slot spent, the tray's line and the card's "Chosen
# on Sending Stone"; the card's Summon button opening dnd5e's dialog with them chosen, the Owl
# placed and its tab; Summon Beast's Air from the 3rd, Land chosen in its place at the 2nd, and its
# concentration; Conjure Animals' labels at the 3rd and 5th, cast at the 5th as its Challenge Rating
# 2, the tray's "places the creatures" and the card's band; Summon Air Spirit cast Large, its card's
# line and dnd5e's dialog with Large chosen; Pack of Wolves used at once; the Gamemaster's seat; the
# keyboard and the layout at 390, dnd5e's fourteen creatures listed, Conjure Animals' chips whole
# and the tray's line; and module 0.53.0, which casts none. v0.58 (item 129): the 2024 Conjure
# Animals, its creature found nowhere, cast at the 4th with only its level asked, nothing placed;
# since v0.61 (item 174) its row "Gamemaster finishes" and the tray's "…your Gamemaster finishes it
# from its card in Foundry", and at the Gamemaster's seat "…you finish it from its card in Foundry";
# with module 0.53.0 "Used in Foundry" and no Cast. v0.58 (item 130): the app answers summons: 2;
# Conjure Animals' How many and Creature rows; Choose…, its six Beasts from the campaign's
# compendium listed strongest first, searched, the arrows' check, Choose Wolf, focus on Back then on
# Change…; cast with the Wolf, the tray's "…places 2 × Wolf", the card's line and the Gamemaster's
# Shift-click words; the card's Summon placing the Wolves without dnd5e's compendium browser and
# Shift-click opening it; the list at 390 and 1280, nothing of it below Choose; the Gamemaster's
# seat choosing none, or from module 0.61.0 (item 135) offering Choose… too; and module 0.57.0, its
# picker's Creature row with no Choose…, nothing listed or sent, the browser opened. v0.59
# (item 123): at 390, Tab reaching only the chosen Creature and Type, then Cast, one stop a row;
# Right on Bat choosing Cat, focus with it, Left back and Left again wrapping to Owl. v0.59
# (item 132): the hello's transforms and the app's transforms: 1; Polymorph cast from the player,
# Choose… listing its seven Beasts at the 4th, the Wolf chosen, cast at Gorrak, the tray's
# "…transforms Gorrak into a Wolf from the card", the card's flag and line; its Transform making
# Gorrak the Wolf with no browser, Shift-click opening it; the picker at 390 and 1280; Shapes of the
# Pack's Form by level, the arrows, cast as the Riding Horse; under MIDI=1 Polymorph Midi-QOL's own,
# Gorrak transformed as it's cast; and with modules 0.53.0, 0.57.0 and 0.58.0 no Cast for
# Polymorph, 0.58.0 using Shapes of the Pack and Shape of the Wolf as they are.
# Batch 20 (module 0.61.0, the stand-in's version now): the app's answer's inFoundry: 2,
# featureSlots: 2 and heldAt: 1; item 135 at the Gamemaster's seat, Conjure Animals' six Beasts
# listed from it, the Wolf chosen, its × "Clear", cast, "…you place 2 × Wolf", the listing kept from
# the player's table view; Polymorph's seven listed there, nothing cast, and under MIDI=1 its Cast,
# the game transforming them as it's cast. Item 174's finishing line above the 2024 Conjure Animals'
# Cast, "Your Gamemaster finishes it in Foundry from the card.", and at the Gamemaster's seat "You
# finish" in its row and picker; Q2, its save while Thorin concentrates on it held at the 4th on his
# sheet, opened in a fight with Gorrak, its picker saying "As cast at the 4th level · no slot spent"
# in place of the slot row, used at no one, no slot spent and no concentration begun again, and in
# the plain run, Alice's "Turn off Cast with no slots left" on with every slot spent, the spell's
# Cast greyed and the save's chip bright, then off; with module 0.58.0 its slot row and a slot
# spent, given back. Item 181: the held save's damage on its own, its chip asking nothing, no slot
# named, rolled at the 4th held, 4d8 = 24 with sixes, no slot spent, Thorin's concentration kept;
# with module 0.58.0 its slot chips, rolled at the preset with nothing spent.
# Batch 22 (module 0.62.0), item 184: that chip's name holds 4d8 at the 4th, the save's row's damage
# at the level held, one more in each run that reads it (all but SKEW=053 and SKEW=057); with
# module 0.58.0, 3d8. Item 182: the app's answer's inFoundry: 3, a value in a check already counted,
# so no count changes.
# Batch 23 (module 0.63.0), item 192: the app's answer's heldAt: 2, in that same check. And Conjure
# Animals' save kept beneath its name while Thorin concentrates on it, its row closed, one more in
# each run that uses it held (all but SKEW=053, 057 and 058).
# Batch 24, item 203: that save's picker left open as the concentration ends in Foundry, Use sending
# nothing, one more in the same runs.
# Batch 25 (module 0.64.0), item 203: Use pressed as the concentration has just ended there, before
# the page hears, turned down by the game, one more in the same runs; and the hello's heldUses, in a
# check already counted, here and in the suites that list the hello's flags.
run summons 84 SHOTS=$O/shots-summons
run summons 74 MIDI=1
run summons 83 DND5E6=1
run summons 6 SKEW=053 MODULE=$O/module-0.53.0
run summons 38 SKEW=057 MODULE=$O/module-0.57.0
run summons 63 SKEW=058 MODULE=$O/module-0.58.0
# Guest access (v0.61, item 107): the Gamemaster lends Bob's Thorin to Carol, who plays Vex; the
# form's words, the toast, "Played by Carol" and focus; Carol's list, her strip, the Lent pill,
# Thorin's own sheet and her cog's Give back, at 390 and 360; her Perception check made in Foundry
# as Bob's, through the loan; a whisper to Bob on her page and her own place in its chat; Vex
# counted at the table from Thorin's page; a save asked of Thorin and his turn on Vex's strip, each
# said once; Thorin counted at the table from Vex's page; Bob's page, cog and list while it's lent,
# Delete's words; Alice, the Gamemaster, no seat at Thorin's page; Bob's take back with a roll on
# its way, dropped; the module told once no one has the lent Thorin open; the Gamemaster's take back;
# Carol's give back, with Bob's Balin lent to her too, its loan kept; the all-campaigns list's words;
# Carol removed and locked out.
run guests 58 SHOTS=$O/shots-guests
