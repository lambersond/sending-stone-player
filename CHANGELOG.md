# Changelog

Sending Stone is two projects released together: this app and the Foundry module
[fvtt-sending-stone](https://github.com/lambersond/fvtt-sending-stone). A version is the module's:
the app deployed with it ships with it, and app-only work goes under the module version it shipped
with, or the next one tagged after it.

Done work moves here from [ROADMAP.md](ROADMAP.md) as a version is built. Until the module is tagged
its heading reads `vX.Y.Z-rc`, a release candidate; once it is, the version reads as released, with
its date. Each version has up to four sections, in this order:

- **Features:** something new you can do.
- **Fixes:** something that was wrong now works as it should.
- **Enhancements:** something that already worked now works better.
- **Maintenance:** tests, docs, refactors and tooling; nothing changes at the table.

Each entry ends with where it lives, the app, the module or both, and its ROADMAP item where it had
one. ROADMAP.md began with v0.34, so the versions before it have none, and an item from another
version's list names that version, such as v0.44 item 4. v1.x's list is renumbered as it changes,
so an item from it is named with its number when it was built, which may since be another's.

## v0.65.0-rc

This version is for D&D Fifth Edition (dnd5e) 6.1, with DAE 14.6 and Midi-QOL 14.7 where a game uses
them; Midi-QOL 14.8 isn't supported yet. Module 0.65.0 needs dnd5e 6.1 or later. **v0.64.0 is the
last version for dnd5e 5:** a game that stays there keeps module 0.64.0, with which this app works
as before. How a world is moved, and how it goes back, is in
[docs/plans/batch-26/the-move.md](docs/plans/batch-26/the-move.md).

Most of the app worked on dnd5e 6 already. "Before", below, is v0.64.0 on dnd5e 6, unless it says
otherwise. All of this was tried on dnd5e 6.1.2's own code, with stand-ins for Foundry and Midi-QOL,
and never yet in a real game: what to look at there first is in [ROADMAP.md](ROADMAP.md).

### Features

- **The saves that the game asks for are asked in the app on dnd5e 6 too.** With the campaign's
  "Save and concentration prompts" on, a save that a monster's spell or feature calls for stands at
  the top of the character's sheet: "Your Gamemaster asks", which save, what it's for, such as
  "Burning Hands", and Roll. So does a save that the Gamemaster asks the table for, by the request
  icon beside a save's link in a journal or by `/save dex 15 request` in Foundry's chat; and so does
  the concentration check after damage, which names the spell, in Wild Shape too. A companion is
  asked as well, but not what the Gamemaster asks the table for. A save made so counts on Foundry's
  card: where it halves the damage, Foundry's damage card offers half to whoever saved. A bonus that
  the save itself gives, new in dnd5e 6, is added. The chat says what was asked, such as "Gamemaster
  asks for a Dexterity saving throw", with the DC where Foundry's "Challenge Visibility" shows it to
  players; a check that the Gamemaster asks the table for is said there alone. Before, nobody was
  asked, the chat said "Roll Request", and whoever saved from their sheet was still offered all of
  the damage. Where Midi-QOL checks the saves of what's used, they're asked through it, as on dnd5e
  5, and nobody is asked twice. With module 0.65.0 or newer. (module, item 219)
- **A player who types in their dice is asked for them on dnd5e 6 as on dnd5e 5:** the die that an
  effect adds to a d20, such as Bless's d4, the dice that an item rolls after its first, such as Ice
  Knife's 2d6, and one more where a typed die explodes. Before, Foundry threw these. Help's rows
  "Dice your effects add" and "Dice an item rolls later" now say "Asked for". With module 0.65.0 or
  newer. (app and module, item 219)
- **Dice, saves and checks in a description reach the table on dnd5e 6 too.** Damage or healing
  tapped in one, such as "2d6 fire", makes a damage card in Foundry, from which it can be applied,
  and its other dice are rolled there too; before, they stayed in the app ("Only you see this
  roll"). "Ask the table", on a save or a check that it names, posts a request that anyone in
  Foundry can answer, and the chat says what was asked, such as "Thorin asks for a DC 15 Dexterity
  saving throw"; before, it was grayed out ("Your Gamemaster’s game can’t be asked from Sending
  Stone yet"). No phone is asked, as on dnd5e 5. Where the description hides its DC, the request has
  none, so that the Gamemaster says who made it. With module 0.65.0 or newer. (module, item 219)
- **A check that an item or a feature makes is rolled from the app on dnd5e 6 too.** Its row has the
  check, such as Fast Hands' Sleight of Hand, or Thieves' Tools' against DC 15, with "Ask the table"
  and the character's own roll; before, it had none. And a spell that calls for one, such as Maze,
  is used from the app at its targets, where the Gamemaster had to finish it in Foundry. A
  whole-number bonus that the check itself gives, new in dnd5e 6, is added. One whose bonus rolls
  dice, or whose button is kept for the Gamemaster, isn't offered. With module 0.65.0 or newer.
  (module, item 219)
- **Dishes from the Magical Recipe Book work on dnd5e 6.** Before, the campaign's switch did nothing
  there, and its card said "Off. Dishes need dnd5e 5.x in Foundry for now." A dish eaten before the
  world was moved ends at its time all the same. With module 0.65.0 or newer. Under another game
  system, with module 0.38.0 or newer, the card now says "Off. Dishes need D&D Fifth Edition in
  Foundry.", and under a D&D Fifth Edition later than 6, which nobody has tried yet, that they need
  6 for now. (app and module, item 220)
- **A Gamemaster is told which module goes with which dnd5e.** The first step of Connect Foundry
  asks for module 0.65.0 or later with D&D Fifth Edition 6.1 or later, or 0.64.0 with an older one,
  where it asked for 0.24.0 or later. And the module says so in Foundry: its `module.json` names
  dnd5e 6.1.0 as the least it needs, where it named no game system. Loaded with an older one all the
  same, it sends nothing, and tells the Gamemaster each time the world loads to update the game
  system, or to go back to 0.64.0. Players are told nothing there, and the app shows the campaign as
  "Offline". (app and module, item 231)
- **A world of another game system stays on module 0.64.0,** if its chat and fights came to the app:
  by Foundry's own pages, a module that names a game system can be turned on in that one's worlds
  alone. The address to install 0.64.0 from is in the module's README. (module, item 231)

### Fixes

- **The app's chat says Hit, Miss, Saved and Failed with Midi-QOL 14.7.** By its author's notes,
  Midi-QOL now keeps whom an attack hit and who saved in its card's own data, and lets the old marks
  on the card be read only until 14.8. The module read those marks alone: on such a card the chat no
  longer said who saved, nor, where the card is of a kind of Midi-QOL's own, whom an attack hit. Now
  it says both, of what players use in their own Foundry too, and goes on doing so once Foundry is
  loaded again. With module 0.65.0 or newer. (module, item 225)
- **No number of a roll that Midi-QOL hides reaches the app.** On cards made as those notes say, a
  monster's attack was sent whole though "GM Attack Roll Display" was on "Hidden". And a blind roll
  that players see in Foundry as "??" was sent with its number, since Midi-QOL 14.0, with module
  0.64.0 on dnd5e 5 too: a game that stays there keeps it from the app with "Blind roll display" on
  "Hidden". Now neither's formula, dice or total is sent. A save that Midi-QOL rolls for a creature
  that no player owns is sent with what "Auto check Saves" shows players of it. And while "GM Attack
  Roll Display" or "GM Damage Roll Display" hides something, what a Gamemaster's macro posts with an
  attack, damage or a d20 of no known kind comes without its card's text, and without the numbers
  that they hide, as nothing tells it from Midi-QOL's own. With module 0.65.0 or newer. (module,
  item 225)
- **An attack from the app comes to its damage with Midi-QOL 14.7, and no use holds up the next.**
  With "Auto check if attack hits target" off, Midi-QOL from 14.7.1 on ends an attack without
  waiting for its damage, by its notes, and the app then offered none. Now it does, rolled as
  dnd5e's own. And a use whose saves are left to be checked by hand, or that Midi-QOL refuses or
  calls off, could hold up the next one for up to five minutes. With module 0.65.0 or newer.
  (module, item 225)
- **An attack from the app is made with the ability that its sheet shows.** dnd5e 6 keeps on a
  weapon the ability last picked in Foundry's attack window, and takes it from then on. So a dagger
  once used there with the other of its two abilities was rolled at 1d20 + 2 from the app, though
  the sheet says +3 and its damage is 1d4 + 3. Now it's 1d20 + 3, with Midi-QOL and without. With
  module 0.65.0 or newer. (module, item 226)
- **Special ammunition counts, and so does a save that halves the damage.** Without Midi-QOL, an
  Arrow of Fire's 1d4, an Arrow +1's 1 and an Arrow of Slaying's 6d10 were missing from the damage
  that the app offered and rolled; Foundry's damage card offered all of the damage rolled from the
  app to a creature that had saved; and the chat didn't say "Half damage on a save". Now all of it
  is as when Damage is pressed on the card in Foundry. And in Foundry, a feature's own roll and an
  enchantment's card no longer name whoever the Gamemaster has targeted at that moment. With module
  0.65.0 or newer. (module, item 219)
- **A critical hit whose dice have a rule of their own can be changed like any other.** With Great
  Weapon Fighting's 2d6min3, or Sorcerous Burst's d8 that's rolled again at each 8, a critical hit
  was made of two parts, 2d6min3 + 2d6min3: a die more was shown and thrown differently, and another
  size was refused. Now it's one, 4d6min3, and each change is taken. Dice of which some are kept or
  dropped, such as 3d6kh2, still come as two. With module 0.65.0 or newer. (module, item 219)
- **What dnd5e 6 keeps from players in its messages stays in Foundry.** The module sent the app a
  message's own data, less only its armor classes and DCs, and dnd5e 6 keeps more in it: what every
  creature regained as a day passed, hidden ones too, a description that the Gamemaster conceals,
  and what Midi-QOL notes of each creature. No page of the app was sent that data, but its server
  kept it until the chat was cleared. Now it's sent only with "GM-only details" on. And a day's
  passing says what dnd5e says of it, such as "A new day has begun.", where the chat showed the dice
  of what the creatures regained. With module 0.65.0 or newer. (module, item 227)
- **The chat says what dnd5e 6's cards say.** The last of a character's death saves says how it
  ended: "Death save · Regained 1 hit point", "Death save · Stable" or "Death save · Died". An item
  with nothing to use, clicked in Foundry, says its description, unless the Gamemaster conceals it.
  And an effect on the sheet names what it came from, such as "From Fire Burst", where it said "From
  Save". With module 0.65.0 or newer. (app and module, item 228)
- **The chat has no empty lines.** The card of a creature's turn, and the damage card that Midi-QOL
  posts, came as a name and a time alone. They're left out now; only a picture with no words still
  comes so. With any module. (app, item 228)
- **However many saves wait to be answered, the sheet stays in reach.** A save that nobody answers
  waits above the sheet for ten minutes, and on a small phone eight of them covered the sheet, and
  with nine the newest was out of reach. Now they take at most half of the sheet's place, and scroll
  there, the character's own first and their companions' after. With any module. (app)
- **A druid comes back from Wild Shape as they should.** One whose beast dropped to 0 hit points in
  a fight, with dnd5e's "Auto-Apply Downed" on "Always", came back Unconscious and could stay so
  once healed; now healing wakes them. A level of exhaustion gained as a beast was lost where one
  had been taken off by a right click before; now it counts. A save or a concentration check that
  the game asked of them in one shape, and that they answered in the other, could be refused, or not
  count on Foundry's card; now it's made, and counts, but for a check on a concentration begun as a
  beast (item 236). And a druid of the Circle of the Moon has their circle's beasts, temporary hit
  points and armor class again, as dnd5e 6.1 calls the circle by another name. With module 0.65.0 or
  newer. (module, items 134 and 229)
- **Each of two companions alike rolls its own initiative before a fight begins.** Of two wolves of
  one player, the second's failed: "it was called off in the game". With module 0.65.0 or newer.
  (module, item 230)
- **The sheet leaves out what dnd5e's own does:** an item, a feature or a spell that an effect
  hides, and Jump among the speeds. And ten of dnd5e's 717 creatures, all of them summons, have the
  right armor class in the lists to choose from, where they were 1 to 5 off. With module 0.65.0 or
  newer. (module, item 230)
- **The campaign's Foundry settings leave out one that Midi-QOL no longer has,** "Replace dnd5e
  activities with midi-qol equivalents", which had a dash. With module 0.65.0 or newer. (module,
  item 225)

### Maintenance

- **The module's harness, batch 26.** Every run is on dnd5e 6.1.2: `test/pins.env` has one pin, and
  the version, read from the checkout's own `system.json`, is said first. Before, 109 of the 148
  runs were on 5.3.3, and a harness that never asked which dnd5e it was on ran on that one even
  where the run was meant for 6 (item 209). The tests' messages are made by dnd5e's own
  `ChatMessage5e` and data models, on a stand-in for Foundry's data fields, and a use's steps are
  dnd5e's own code, where both were written by hand: of the 108 different runs, 56 failed once the
  cards were true to 6.1.2 (item 186). A field that dnd5e's model has no place for, or changes,
  fails the run. `old-dnd5e.mjs`, new, has the module say what it needs on 5.3.3 and 6.0.5, and work
  on 6.1.0 (item 231). `midi-cards.mjs`, new, reads Midi-QOL's cards as two papers by its author
  describe them, and the stand-in Midi-QOL is made after the same two (item 225). The other suites
  gain cases for what the batch mends. dnd5e 5 isn't run any more: module 0.64.0 has its own runs at
  its tag. In all, 61 harnesses and 112 runs, where there were 59 and 148. At the landing, on
  @@module-commit@@, all 112 runs passed, @@module-checks@@ checks. (module)
- **End-to-end checks, batch 26.** All of them are on dnd5e 6.1.2, which two suites in three had
  never seen: the pin is the module's, no suite chooses another, and a pass says first which one
  it's on. The 22 runs with `DND5E6=1` are gone, each the twin of one that stays, and so are the 48
  with an older module, with `skew.sh` and `skew.conf`: 83 runs of the 64 suites, 63 plain and 20
  with `MIDI=1`, where there were 153. What 11 suites left out on dnd5e 6 is run there now, and
  without what can't be run any more the suites are some 2,000 lines shorter, of 55,800. Some 60
  checks of 15 suites ask for what dnd5e 6 writes, such as a card's buttons in its message's own
  data. Eight suites count otherwise: `results` 37, where it had 29, an attack and a save as dnd5e 6
  posts them, and nothing of a message's own data sent; `prompts` 25, and 27 with `MIDI=1`, two more
  each, what the chat says was asked, and ten asks on a phone 320 wide; `gmroll` 74, one more, how a
  death save ended; `transfers` 83 and `givetake` 79, as their runs with `DND5E6=1` had, for a
  coin's fractions; `effects` 39, one more, no condition among the effects; `links` 141 in both its
  runs, two less, as under Powerful Critical a description's damage of a weapon that adds dice on
  one offers no critical hit (item 233); and `notesoffline` 44, three less, as it began on module
  0.33.0. At the landing, on a fresh build of @@app-commit@@ with the module at @@module-commit@@,
  all 83 runs met their counts, @@app-checks@@ checks, in @@app-minutes@@ minutes on three lanes.
  And module 0.64.0 on dnd5e 5.3.3 still has from this app what it had: v0.64.0's own suites, laid
  over the same build with that module, met their counts in all @@old-pair-runs@@ runs made of them.
  `e2e/README.md` says how. (app)
- **Jest tests, batch 26.** No file is new. `table-view.test.ts` gains how a death save ended, and
  the lines that say nothing; `dice-asks.test.ts` and `campaign-events.dice-asks.test.ts` have the
  dice an item rolls later asked for under dnd5e 6; `prompt-banner.test.tsx` has the order in which
  what the game asks is said; `campaign-card.test.tsx` has the new words on dishes, and
  `connect-steps.test.tsx` those of the first step. In all, @@jest-suites@@ suites and
  @@jest-tests@@ tests, where batch 25 had 489 and 13,545, and @@jest-snapshots@@ snapshots. (app)
- **Docs, batch 26.** Its plan is in `docs/plans/batch-26/`: each part with what was tried, how a
  world is moved and how it goes back, and what to check before and after. PROTOCOL.md has what
  module 0.65.0 sends and takes otherwise. The module's README.md says how a world is moved to dnd5e
  6, and its CLAUDE.md what the new scripts are for. This README.md says which module and dnd5e the
  app is tried with, and its table of supported versions has a row for v0.65.0. ROADMAP.md gains a
  v0.65 section with ten checks to make at the table, loses the items that the batch closes, and
  gains two that it leaves, 232 and 233, and three from its reviews, 234 to 236. (app and module)

## v0.64.0 — 2026-12-29

### Fixes

- **A roll sent just after Foundry is loaded again is made.** The app hands a roll, or a change made
  on a sheet, to Foundry once: to the page whose question it finds open, and it holds each question
  open for up to 20 seconds. A Foundry page that was closed or loaded again left its last question
  behind, and a roll sent meanwhile could be handed to it, so that nobody made it, and its player
  was told that there was no answer only 75 seconds later. Now, as soon as the new page says hello
  to the app, the question that the old one left is answered with nothing, and the roll goes to the
  new one. One sent sooner, while Foundry is still loading, waits for it up to 30 seconds where the
  app's host says that the old page has gone, as `vercel.json`, new, asks it to for this one
  question: that's still to be seen on the live site. A roll that Foundry had already taken as its
  page closed is still lost. With any module. (app, item 106)
- **A roll made while its player's phone slept isn't said to be lost.** A page asks after a roll for
  nearly two minutes, and the time that a phone slept was counted too. So one that was locked just
  after the press, and woken later than that, asked once more at most. Where that question failed,
  as while its Wi-Fi came back, or one on its way as it fell asleep brought nothing, the page said
  "Not made at the table: no answer from your Gamemaster's game" of a roll that the game had made,
  and its player might send it again. Now a sleep of more than 45 seconds isn't counted, and the
  page goes on asking once it's woken. The same goes for an End Turn, an Undo and a move of items or
  coins. With any module. (app, item 106)
- **A party's journal that no player can see is read only, as it says.** Once the last player who
  could see a party in Foundry no longer can, the journal that the Gamemaster has open in the app
  says so, and can only be read. Now and then it said so but went on offering New note, Edit and
  Delete, which the app then refused, until something in the journal changed; and once a player
  could see the party again, it could stay read only just as long. The same goes where that changed
  while Foundry and the app were out of touch. With any module. (app, item 206)
- **Someone who keeps playing stays signed in.** A sign-in could end 30 days after it was made,
  however often its pages were opened: opening one moved its end in the app's database, and never in
  the browser. Now the first thing that a table's page asks the app moves both on, 30 days from
  then, at most once a day. So a player who opens their character once a week isn't asked to sign in
  again a month later. Opening the list of characters or the campaigns page alone moves nothing.
  Someone signed in from before may be asked to sign in once more, where their 30 days run out
  before they next open a table. With any module. (app, v1.x's item 4, item 88 before)
- **Signing in brings a player back to the character they were opening.** Sent to Sign in from a
  character's page, or found signed out while it was open, they came back to the list of their
  characters, where a party's page already brought them back to the party. Where whoever signs in
  there can't open that character, as on a shared tablet, or it was removed, the page says "This
  character isn't open here." and leads to their own list, in place of a bare 404 with nothing to
  press. With any module. (app, with v1.x's item 4)
- **A character renamed in Foundry has its new name for its player too:** in their list of
  characters, on its own page and in the words about a loan, once the page is loaded again. It kept
  the name that it had as it was chosen. One renamed before this has its new name the next time that
  the character changes in Foundry, or that Foundry is loaded. With any module. (app, item 206)
- **Damage rolled from its card in Foundry isn't offered again.** What a hit or a spell left for its
  player to roll could be rolled from its card in Foundry first. The app went on offering it, and
  without Midi-QOL, Roll damage then rolled it at the table a second time. Now the page stops
  offering it about a second later and says "damage rolled in the game", in the list of earlier
  rolls too, where the module sends the game's chat messages; and pressed all the same, as after a
  private roll, the game turns it down: "it was already rolled in the game". Without Midi-QOL, if
  that roll is deleted in Foundry before the player has pressed Roll damage, it's theirs to make
  again. Under dnd5e 6, Damage pressed on the card of a critical hit from the app now rolls the
  critical hit's dice. The page's part is with any module; the game's, with module 0.64.0 or newer
  (with Midi-QOL, any). (app and module, item 214)
- **A row asks which kind of damage it is, before it rolls what a hit or a use owes.** Where the
  player chooses the kind, as for the 2024 Chromatic Orb, Spirit Guardians or Divine Spark, or a
  weapon under Shillelagh or True Strike, the toast and the tray had a button for each kind, but the
  row's own number, its save and its Cast or Use rolled the kind used last, or the first, without a
  word, and it couldn't be rolled again from the app as another kind. The same dice in the row's
  description were rolled apart, as no kind, and the damage stayed owed. Now each of these rolls
  what's owed and opens a menu of the kinds first, where it was pressed, and so do a right-click's
  Roll maximum damage and Modify damage…, the latter once its dice are set, with no kind named
  before then. Dice in a description that name just one of the kinds are rolled as that at once.
  Closed with nothing chosen, it's still owed. Where there is one kind, it's rolled at once, as
  before. Where a row has two rolls or more that each offer kinds to choose from, which none in
  dnd5e's own packs has, one choice is for all of them where they offer the same kinds, as a
  homebrew Chaos Bolt's 2d8 + 1d6 do, and for the same dice in its description where they're written
  as one roll. Where they offer different kinds, its number asks for the first's alone, as the tray
  does, and the dice in its description are still rolled as they're written. The 1d8 in the text of
  the 2024 Sorcerous Burst is rolled as what's owed too, though its number throws another d8 at
  each 8. And while a spell's or a feature's damage is owed, its number's menu says "Roll maximum
  damage", where it said "Cast with maximum damage", or "Use with maximum damage", and cast nothing;
  and that menu and its "Modify damage…" show the dice that are owed, where they showed the row's
  own, too few for a spell cast with a higher slot. So does the menu of a weapon's number after a
  critical hit. With any module; the dice in a description, with module 0.36.0 or newer. (app, items
  204 and 216)
- **A menu stays where it was opened once its row has gone.** Where the last of an item was used, or
  a held spell ended, while a menu stood open at its number, the menu jumped to the screen's top
  left corner, away from the finger. With any module. (app, with item 204)
- **A spell cast with the last slot has its damage rolled from its row.** With "Turn off Cast with
  no slots left" on, the slot that a cast had just spent grayed out the spell, and its number then
  rolled the damage on its own, apart from what the cast still owed, which the tray went on
  offering: pressed in both places, it was rolled twice. Now the number, and the same dice in the
  spell's description, roll what's owed first. So does the number of a concentration spell let go
  before its damage was rolled, which was gray. With any module. (app, with item 216)
- **Damage that's too old to roll is turned down once.** Pressed more than ten minutes
  after its attack or use, or once that one's card was deleted in Foundry, it was turned down and
  then offered again, so that the row's next press went to it too, until the page was loaded again.
  Now it isn't offered again, and the row's number does what it does with nothing owed: it casts or
  uses the row anew, or rolls an attack's damage alone. With any module. (app, with item 216)
- **A critical hit isn't offered where the game can't be asked for one.** After a hit, with Foundry
  closed or "Send to the table" turned off since, a right-click on the damage's number offered "Roll
  critical damage", and rolled it plain, as only the game knows whether the hit was one. It's no
  longer offered there; the highest and the dice changed still are. With any module. (app, item 204)
- **A held spell's later roll isn't made once its spell has ended.** While a character concentrates
  on a spell such as Call Lightning, its later rolls spend no slot, and a list of targets or a menu
  opened for one goes on saying so. Where the concentration ended in Foundry while it stood open,
  the use that it then made cast the spell anew and spent a slot. Now nothing is sent, and the tray
  says "Not used at the table: that concentration has ended". A part that never spends a
  slot, such as what a spell does as it ends, is still made. One pressed in the second or so before
  the page has heard is turned down too: always with module 0.64.0 or newer, and with 0.61.0 to
  0.63.0 where the app's server has heard. (app and module, item 203)
- **Dice whose number is worked out can be rolled from the app.** The 2024 Mirror Image's, the 2014
  Sleep's and Color Spray's, and a homebrew spell's d6 for each of its levels, were shown with their
  sum in brackets and did nothing when tapped. Now the number is worked out: Mirror Image's is 3d6
  with three images, the highest kept, and 2d6 with two. Such dice in a description stay as they
  were, mostly text. Under dnd5e 6, damage so written, as the 2024 True Strike's, takes the player's
  dice too. With module 0.64.0 or newer. (module, item 196)
- **A spell's own roll is at the level it was last cast at.** Cast with a 2nd-level slot, the 2014
  Sleep's number is 5d8 + 2d8, as on its card in Foundry, until the character uses anything else or
  rests, or the card is deleted. With module 0.64.0 or newer. (module, item 197)
- **A number alone goes to the game where a switch says that damage does.** An Unarmed Strike's 1 +
  Strength, or Aid's 5, was rolled in the app alone, though "Damage on its own" and "Turn off Cast
  with no slots left" both say that damage goes to the game. So does that of a spell that an item
  casts, rolled again while it's held. One that costs a slot or a use asks first whether to spend
  it, as dice do. With module 0.63.0 or newer, once Foundry has been loaded again. (app, item 202)
- **A spell or feature pressed as the game stopped taking them says that it wasn't used, and why.**
  Chosen from a list of targets or a menu that stood open as the Gamemaster turned them off, or as
  Foundry closed, it left its name alone in the tray, as if it had been cast. "Ask the table",
  chosen so, now says why it wasn't posted, where it said only that it wasn't. With any module.
  (app, items 205 and 216)
- **A party's panel, an open journal and a companion's tab say truly whether they've lost the app.**
  A party's side panel went on showing what it had without a word, and on a phone it covers the
  page's own header; a journal went on saying "Up to date with Foundry", or "Synced". Both now say
  "Reconnecting" until they're read again: the panel in place of "Primary party" or "Party", and the
  journal in place of the words that say it's up to date, so that nothing under either moves. An
  open journal is read again as soon as the page under it is. The journal's header keeps room for
  it, so on a narrow phone, or with a longer party's name, it may be a line taller than it was. And
  with a companion's tab open, the page stops saying it as soon as it does on the character's own
  tab, where it could go on for half a minute more. With any module. (app, item 211)
- **A note's Save keeps its place where the note is refused.** Someone on a keyboard or a screen
  reader who saved a note or a chapter while the app couldn't be reached lost their place on the
  page, as Save was switched off while it was sending. Now focus stays on it. And Ctrl+Enter held
  down in a note, or Enter in a chapter's title, sends it once, where each repeat sent it again as
  soon as the one before had failed; and Enter held on New note or Edit no longer goes on to type
  blank lines in the note. With any module. (app)
- **A new note is kept once.** Where the answer to its first Save was lost, as on weak Wi-Fi, and
  the journal couldn't be read again just then either, Save pressed again kept a second one. With
  any module. (app, item 218)
- **A note edited right after it was saved is kept.** Where Foundry made the note while its player
  was already changing it, Save was refused with "It changed while you were editing", and so was
  each Save after that, though nobody else had changed it. A delete, a move to another chapter and a
  chapter's new name were refused so too. With any module. (app, item 218)
- **A party hidden from a player in Foundry, then shown to them again, comes back by itself,** on an
  open page or panel, within half a minute, or at once as they come back to it. It said "This party
  sheet isn't available" until the page was loaded again. Notes deleted or hidden meanwhile aren't
  seen again as it does. With any module. (app, item 206)
- **A tap on a creature as its page loads chooses that creature.** Where a character has a companion
  or a summoned creature, the row over the sheet was drawn with their names, which turned to
  portraits under the finger, so that the first tap could be lost, or choose the one beside it. Now
  the row's place is empty for a moment, and it's first seen as it stays. A press with the mouse on
  a picture that then fails to load, or on initials that a new picture then takes the place of,
  chooses its creature too. With any module. (app, item 167)
- **Two quick taps on a creature's picture, or on a tab of the sheet on a phone, choose that one.**
  The one chosen before gave up its name, so the next slid along, and the second tap could land on
  it. With any module. (app, item 217)
- **Enter held down presses a button of the sheet once.** A held key repeats, and each repeat cast
  the spell again, a slot each time, or opened a row and closed it. The dice tray's Roll rolls once
  too, where it rolled again at each repeat. A number's plus and minus still count on while the key
  is held. With any module. (app, items 201 and 216)
- **An enchantment's switch says what the sheet says once its tab is come back to.** A Flame
  Tongue set alight by its switch, then put out in some other way, was On again after another tab
  had been opened, and a press then asked the game to end what had already gone. With any module.
  (app, item 199)
- **Wild Shape's bar keeps to two or three lines on a phone.** Its button says "Return" there, and
  no longer whom to: a long name made the bar three times as tall, or ran off the screen. The
  question that it opens still says the name, and so does the button to a screen reader. With the
  browser's text twice as large, the button takes a line of its own, where it covered the form's
  words. With any module. (app, item 200)
- **Damage and healing buttons can be read under the pointer.** Their red or green grew deeper
  there, until the words on it were hard to read. Now it stays as it is, with a ring around it, in
  the tray, in the rows and in descriptions. The same goes for Cast, Use, a check's button, an
  enchantment's End and an attack's bonus; and the bonus is darker in the light theme, where it was
  hard to read at rest too. With any module. (app, items 205 and 215)
- **A use that the game refuses for its targets says what's true where none was chosen.** It said "a
  target can’t be picked, or there are too many"; now it says "it had no target, too many, or one
  that can’t be picked". With any module. (app, item 185)
- **A page that says a sheet isn't open here has one main part.** A screen reader found two on three
  such pages. With any module. (app, item 216)

### Enhancements

- **The table hears of a change about a second sooner while people play.** The page of a character,
  its player's or the Gamemaster's, now asks the app what's new each second, where it was every
  three. So damage dealt in Foundry, a turn ended or a line in the chat is on it within about a
  second, where it was one and a half and up to three. A party's sheet and the journal go by the
  same rule, and a companion's tab is read again as its character's page hears of a change, a
  moment after it. Once five minutes have passed with nothing new, a page asks every three seconds
  again, until something is, or someone comes back to it. A roll from the app is in Foundry after
  about a third of a second, where it was half of one and up to one, and its player is told what
  came of it in just under a second, where it was nearly one and a half. That holds after a break
  too: the app waits for a roll for 15 minutes after the last of a campaign's pages is closed or
  its phone put away, where it was two; after a longer one, as at an evening's first roll, the
  first may still take up to 20 seconds. A roll's total is now usually on the other pages, and in
  the roller's own Chat, before its dice have stopped on the roller's screen, and a phone may use
  up to twice the data it did. Where a question gets no answer, as on weak Wi-Fi, a page now gives
  it up after 6 seconds, says that it's reconnecting, and asks again two seconds later while people
  play, six at a page at rest, and longer after each more that fails, or as soon as the device
  finds its network again; before, it waited however long that took, and stood still saying
  nothing. On a line where every answer takes longer than 6 seconds, a page does worse than before:
  for more than half the time it says that it's reconnecting, and it shows changes later (item
  213). How far a player has read their chat is saved at most once a minute and as they leave it,
  not at every line, so the same character open on a second device, or on the first again once its
  tab was closed, may count up to a minute's lines too many as unread, never too few. Most
  questions now cost the app's database far less, so that an evening mostly takes fewer calls to it
  than before, though many more are asked. With any module; a page left open from before has to be
  loaded again once. (app, item 106)
- **Dice in a feature's text roll what its number has grown to.** A feature's text goes on saying
  the dice that it had at first: the 1d6 in Sneak Attack's rolled 1d6 at every level. Pressed now,
  they ask whether to use the feature or to roll its number's dice alone, as a cantrip's have since
  v0.63.0, and which kind of damage where the player chooses it and the text names none. While
  nothing goes to the table, dice whose kind the player chooses are rolled as they're written, as
  before. A smaller roll beside a bigger one in the same text is rolled as it's written, and so are
  the dice of a leveled spell or an item, whose fewer dice can be another roll altogether. Help says
  it of features too. With module 0.36.0 or newer. (app, item 195)

### Maintenance

- **End-to-end checks, batch 18.** `guests` goes from 57 to 58: with the lent Thorin's table open on
  his own player's page alone, and his guest's own never noted open, Foundry is told within 25
  seconds of that page's closing that nobody has Thorin open, by the fetch the app holds then. The
  rest keep their counts, and hold the pages to the new pace. A page asks each second now, so in
  `alone` and `transfers` a sheet that comes soon no longer proves that the page read its table
  again as it heard the game's answer: `table-reads.mjs`, new, for both, watches the reads that the
  page makes and the waits it sets. `quiet` puts a player's leaving 16 minutes back, where it was
  three. `endturn`, whose toast stands for 8 seconds, leaves room under the app's 20 rolls a minute
  for its Undo alone, as on a quicker page it came to wait for more room than it needed until the
  toast had gone. `partynotes` waits for the Gamemaster's journal to say that it's read only, as
  Foundry tells of a party and its journal in two posts. `uses` opens a row's menu again until the
  entry it wants can be pressed, as it did for two spells and now does for a third: the page may
  draw the new sheet before it has heard the game's answer, and greys the entry until it has.
  `constant`, `party`, `notesorder`, `partynotes` and, in two checks, `transfers` give a change two
  seconds less to show. `e2e/README.md` still counts 64 suites and 152 runs. At the landing, on a
  fresh build of 6ae0251 with the module at cb10cec, v0.63.0's, all 152 runs met their counts in one
  pass of 79 minutes. (app, item 106)
- **Jest tests, batch 18.** New for item 106: `table-check.test.ts`, that a page is told in one
  statement that nothing is new, that each thing it's compared by, changed alone, tells it
  otherwise, and that nobody without the right to look is told anything; `bridge-look.test.ts`, what
  a held fetch's one statement sees, and that the claims it goes before are made unasked at first
  and every ten minutes; `table.counts.test.ts`, that a table's whole read asks only for what its
  campaign has, over a database that counts its own rows, so that a count that missed something
  would show; `table-query.test.ts`, what a page says of itself as it asks;
  `use-chat-place.test.ts`, how far the chat was read, saved at most once a minute and never put
  back; `page-polls.integration`, that the table, a companion's pane, a party's sheet and the
  journal each give up on a question whose answer doesn't come; and `held-fetch.integration`,
  Foundry's pages and the fetch the app holds for each, as one is loaded again and as the campaign
  passes between Gamemasters. `lifecycle.test.ts` gains that a page hears what became of its roll
  where every answer is slow to come, and after its phone has slept, and still says in time that a
  roll was lost where no answer ever comes. The routes golden's snapshot reads 16 of its 141 cases
  otherwise, on purpose, only in what each asks of the database: no status, header or body changed.
  The storage golden's has the campaign's version move with the two rows that the Gamemaster writes,
  and the wire golden's the new pace. In all, 485 suites and 13,242 tests, where v0.63.0 had 478 and
  13,073, the snapshots 617 as before. (app, items 106 and 206)
- **Docs for v0.64.** Batch 18's plan is in `docs/plans/batch-18/`: what an evening costs and what
  was chosen, the two stages built, with dated lines for what was built otherwise, and the third,
  Ably, which waits. `e2e/README.md` says how `table-reads.mjs` judges a page's reads. (app,
  item 106)
- **ROADMAP kept current.** ROADMAP.md gains a v0.64 section, a release candidate, with eight checks
  to make on its first evening at the table, its v0.63 section reads as released, and v0.50's check
  of a table with nobody in the app waits a quarter of an hour, as the app now does. Under "Before
  v1.0", batch 18's first two stages read as done, on the owner's answers of 2026-12-25, and Ably as
  waiting until enough tables play. v1.x's quick wins say which of them are done and what's left,
  item 206 which of its misses were mended and which are new, and "Found while building Batch 18",
  new, has items 210 to 213, what the reviews of the batch left. (app)
- **End-to-end checks, batch 24.** Ten suites gain checks. `uses` goes from 238 to 241, and to 239,
  157 and 228 with `MIDI=1`, module 0.42.0 and module 0.59.0: Chromatic Orb's number, still owed,
  asks its kind, and closed with none chosen rolls nothing; the dice in its description, once it
  hits again, ask it too, and are rolled as the kind chosen; and so is Elemental Burst's number,
  cast again (item 204). `links` goes from 141 to 143: a feature's dice in its text, whose number
  has grown past them, and Enter held down on a row's number, which casts it once (items 195 and
  201). `summons` goes from 82 to 83, and to 73 and 82 with `MIDI=1` and `DND5E6=1`: a held spell's
  list of targets left open as its concentration ends in Foundry, and Use, which sends nothing (item
  203). `signin` goes from 18 to 21: a player back at their character once signed in again, a page
  drawn leaving their sign-in's end where it was, and the first thing the page asks moving it on, in
  the database and in the browser together (v1.x's item 4). `sync` goes from 62 to 64: a character
  renamed in Foundry, and one whose name here was already old. `party` goes from 64 to 67 and
  `notes` from 123 to 125: what a party's panel and an open journal say while the app can't be
  reached, the journal's header no taller for it at 360 px. `partynotes` goes from 58 to 61: a party
  hidden, then shown again, on a page never loaded again, and an open journal that follows a hello
  alone. `constant` goes from 25 to 29 in its plain, `MIDI=1` and `DND5E6=1` runs, the creatures'
  row as its page loads (item 167), and `wildshape`'s first run from 111 to 113, Wild Shape's bar on
  a phone (item 200), at 320 px too as its button says "Returning…". `guests` looks for the new
  words of a character that isn't open to someone, and `notesoffline` for where focus is once a note
  is refused. `uses`' world has the reader of descriptions that the other worlds have, so that its
  log holds no failure of its own (item 166). `player-pace.mjs` measures what slides in where it
  comes to rest: `givetake`'s run with module 0.50.0 often pressed Give in a party's panel within
  half a second of the row that had opened it, 14 px away, where the sheet takes no second tap.
  `cookbook`'s last part waits for the book left open on the phone, which reads it every 15 seconds,
  to have the new link: read last with the old link revoked and dishes off, it had no button to
  measure. `e2e/README.md` counts 64 suites and 152 runs, as before, and two known load races where
  it had three. At the landing, on a fresh build of 1770f15 with the module at cb10cec, v0.63.0's,
  all 152 runs met their counts, in two parts, 59 runs and then 93, as the machine restarted between
  them. (app)
- **Jest tests, batch 24.** Any test may take 20 seconds, where it had 5, so that a busy machine
  fails none for being slow; the six suites that had asked for as much no longer need to (items 170
  and 193). New: `campaign-events.names.test.ts`, that a rename, however Foundry tells of it,
  reaches the player's copy of the name after the event is saved, and that nothing is written where
  it's the same; `owed-kinds.integration`, each way that a row rolls what it owes, where its player
  chooses the kind; `use-no-repeat.test.tsx`, what a held Enter presses and what it doesn't; and
  `read-description.test.ts`, the dice and links found in a description. Among those that gain
  cases: `session.test.ts`, which reader of who is signed in moves its end on;
  `later-rolls.integration`, a held spell's later part whose spell has ended;
  `text-rolls.integration` and `row-link.test.ts`, a feature's fewer dice; `described-row.test.ts`,
  a row of two rolls whose kinds are chosen; `roll-menu.test.tsx`, a menu whose row has gone;
  `note-editor.test.tsx`, a note that's refused and a key held down; `party-sheet.integration`, a
  party hidden and shown again; and `use-companion-view.test.tsx`, a companion's tab as its table
  comes back. The tests of the arrow keys that choose a theme, a chip or where roll results show say
  in their titles where each key goes (item 165), and one of lending waits for the page's redraw
  (item 107). The routes golden's snapshot has the way back to a character's page, and the words
  golden's has the refusal's new words and three reasons more, all on purpose. In all, 489 suites
  and 13,441 tests, where batch 18 had 485 and 13,242, and 617 snapshots. (app)
- **ESLint holds each kind of code to its own reader of who is signed in.** Only a Route Handler
  moves a sign-in's end on: a page can't tell the browser of it, and a Server Action leaves it. So a
  page, a Route Handler and a Server Action each have a reader of their own, and naming another's is
  refused. (app, with v1.x's item 4)
- **Prettier passes on the whole tree.** Five files are laid out as it writes them. It leaves out
  the module's fixture, which the module's own script writes in one line, and CLAUDE.md, the owner's
  own rules. (app, item 164)
- **Docs, batch 24.** Its plan is in `docs/plans/batch-24/`, with dated lines for what was built
  otherwise. ROADMAP.md gains nine more checks to make at the table, 9 to 17; what the batch mends
  reads as done and what's left of it as what's left; and "Found while building Batch 24", new, has
  items 214 to 218. (app)
- **End-to-end checks, batch 25.** `damagecard` goes from 31 to 33, and to 46 and 44 with `MIDI=1`
  and module 0.27.0: a hit's damage rolled from its card in Foundry, which the page no longer
  offers, and which is turned down where no chat is sent. A run of it is new, with module 0.63.0, 33
  checks, which still rolls such damage twice where no chat is sent (item 214). `alone` goes from
  126 to 127, and to 134 and 127 with `MIDI=1` and `DND5E6=1`: an Unarmed Strike's number, on its
  own (item 202). `summons` goes from 83 to 84, and to 74 and 83 there: Use pressed as the
  concentration has just ended in Foundry, which the game turns down (item 203). `toasts` taps the
  sheet's tabs no faster in one spot than a player does (item 217), and reads an earlier roll's name
  apart from what may stand beneath it (item 214). `uses` writes Font of Magic's
  points for dnd5e's own `@scaling`, which the module's stand-ins now have (item 196).
  `e2e/README.md` counts 64 suites and 153 runs. At the landing, on a fresh build of 487b9f8 with
  the module at 27c20d9, all 153 runs met their counts, 8,249 checks, in 79 minutes on three lanes;
  since then only words have changed. (app)
- **Jest tests, batch 25.** No file is new. Among those that gain cases: `table-view.test.ts`, which
  roll in the chat is what a hit or a use left; `row-roll.integration` and
  `game-table.companions.integration`, the row, the tray, the toast and a companion's tab as such
  damage goes, and comes back; `later-rolls.integration` and `checks.test.ts`, a held spell's later
  roll that counts on its spell; `alone-choices.test.ts`, `hello-features.test.ts` and
  `slots.integration`, a number alone, by the module's version; `use-notes.test.ts`, `notes.test.ts`
  and `view.test.ts`, a new note saved again, and a note changed or deleted just as the game makes
  it; `owed-kinds.integration` and `actions-tab.test.tsx`, the dice that a number's dialog shows
  while a use owes them, and a spell cast with the last slot; `action-entry`'s `utils.test.ts`, one
  let go before its damage was rolled; `use-table-rolls.test.tsx`, damage that the game can't find
  any more; `row-link.test.ts`, the 1d8 in the text of the 2024 Sorcerous Burst;
  `roll-tray.test.tsx`, an earlier roll whose damage was rolled in the game;
  `use-no-second-tap.test.ts`, a tab that slid along; `dice-tray.test.tsx`, a held Enter; and
  `globals.test.ts`, the buttons' words against their colors, at rest and under the pointer. Three
  goldens' snapshots have the new words and what a new note's id and a roll's card add, all on
  purpose. In all, 489 suites and 13,545 tests, where batch 24 had 489 and 13,441, and 617
  snapshots. (app)
- **The module's harness, batch 25.** `dice-core.mjs` keeps a number of dice in brackets on its die
  as a roll of its own, as Foundry's API documents it, where it was read as the number, which had
  hidden item 196; and `activity5e.mjs`'s `@scaling` is one more than the increase, as dnd5e's is.
  `alone` gains item 214's cases, 196's and 197's, `in-foundry` 203's, and `later-dice` numbers of
  dice worked out before their player is asked, a utility's and an arrow's. Still 59 harnesses and
  148 runs. (module)
- **The module's words are true again.** Its README.md and PROTOCOL.md say that the app is asked
  less from a quarter of an hour after its last page closes, and a check of `companions` says what
  it holds. (module, items 163 and 210)
- **Docs, batch 25.** Its plan is in `docs/plans/batch-25/`, with dated lines for what was built
  otherwise. PROTOCOL.md has `held`, `heldUses` and what else module 0.64.0 does otherwise, and
  README.md's table of supported versions a row for it. ROADMAP.md gains four more checks to make at
  the table, 18 to 21, and a second half of 11, and loses the items the batch closes. (app and
  module)

## v0.63.0 — 2026-12-25

### Features

- **What a use came to, in a line under its row.** Once a spell, item or feature is used from the
  sheet, a line under its row, still closed, says how it went: "Cast at the table", then what it
  rolled, as "8 Temporary Hit Points · At the table", or why the game turned it down. While its
  damage or healing is still the player's to roll, as for one who types in their own dice, the line
  says so and has the button, Roll damage or Roll healing. It stands under the row used last, as a
  use takes every other row's line away; only a spell's later roll (item 192) leaves them, so more
  than one row may have a line. It's there on every tab of the sheet, in the favorites and in the
  Table layout, on a companion's tab and at the Gamemaster's page of the character, and stays until
  something else is used or its × is pressed, as Help's "Spells and features." says, or the page is
  loaded again or makes 20 more rolls, the most it keeps. As it comes in or goes, the row that was
  pressed stays where it is where the page can be scrolled for it. For half a second after that, and
  after a menu is chosen from, a summoning's creature is chosen or a dialog opens or closes, a
  second tap in the same spot does nothing where it would meet something else, such as another row's
  spell or what a number has just asked. Before, a number tapped twice could have its second tap
  answer the picker that the first had opened: the 2024 Healing Word was cast at whoever stood under
  the finger; and Choose tapped twice in Conjure Animals' list of creatures cast it. An attack isn't
  a use: it keeps its toast, and leaves the line where it is. Before, what a use came to was said
  only in a toast that left after four seconds, in Chat and behind the button that shows the last
  rolls, and the row said nothing, so a player who cast False Life opened the row to look for its
  roll. With any module that takes uses. (app, item 190)
- **Dice in a spell's text ask first.** Dice in a description that are the very roll its row's
  number makes, as in a False Life whose text has its own 1d4 + 4 to press, now open a small menu:
  Cast False Life, saying what that costs, as "Spends a spell slot" or "No slots left"; or Roll
  1d4 + 4 alone, "Nothing cast, no slot spent". For a feature or an item it's Use in place of Cast,
  but for a spell an item casts, as "Cast Staff of Fire (Fireball)". It's the same in the dialog a
  folded activity's About button opens, where a staff's spells are read. While the character
  concentrates on that spell they roll at once, at the level it's held at, and spend nothing; and
  while the roll that follows its cast is still to be made, they make that one. A cantrip's text
  still says its 1st-level dice as it grows, 1d8 for a Sacred Flame whose number is 2d8 at 5th
  level: a press on it now asks the same, and rolls the number's 2d8; and Fire Bolt's, whose number
  only rolls its damage, rolls that at once. A right-click or a long-press still offers a critical
  hit's, the highest or changed dice, for the dice alone. A roll that isn't of damage, such as one
  on a homebrew spell's own table, never takes a grown cantrip's dice or a held spell's in place of
  its own. Before, a press on a row's own dice rolled them at once with nothing cast and no slot
  spent, which looked just like casting the spell. Dice that aren't the row's own roll do as they
  did. The menu comes with any module that marks the dice in a text, as 0.17.0 and later do. A held
  spell's dice need Sending Stone 0.63.0 in Foundry to roll at the level held: with an older one the
  app asks the level, and before 0.41.0 they roll as the text says them, as a grown cantrip's do
  before 0.36.0, which first made damage on its own. (app and module, item 191)
- **A spell's later rolls stay under its closed row.** While a character concentrates on a spell,
  its row, still closed, keeps up to two rolls it can make again for nothing: its later ones, as
  Hex's Bonus Hex Damage on each hit; or, where it has none that's free by its own data, Damage
  again (or Healing again), the spell's own at the level it's held at, as the 3d10 of a 2024
  Moonbeam cast with a 3rd-level slot, or the temporary hit points the 2024 Heroism gives each turn;
  then what's free only while the spell is held, as the 2024 Call Lightning's 4d10 in a storm. They
  come once the cast's own roll is made, or the line that offers it is closed, and go as the spell
  ends. Damage again rolls the damage alone: nobody is asked to save again, and the Gamemaster
  applies it. It can't tell damage dealt each turn from damage dealt once, so some spells, such as
  Wind Wall, have a button they don't need. Only a spell's rolls are kept, not a feature's; and the
  attack a spell is cast with, such as the 2024 Vampiric Touch's, made again each turn, isn't, as an
  attack from the app would spend another slot. A spell that takes no concentration, such as Ice
  Knife, keeps its later roll until something else is used or attacked with, its level starting at
  the one it was cast at. They stand above the line that says what a use came to (item 190), so that
  a second press in one spot finds the same button, and rolling one takes no other row's line away.
  Before, a spell's later rolls were in its opened row alone, and the 2024 Moonbeam had none there
  either: its number cast it again, for another slot. Damage again needs Sending Stone 0.63.0 in
  Foundry to know the level held, and to make one that's a number alone, as Heroism's is; with an
  older one it asks the level, or before 0.41.0 rolls at the spell's own, and isn't offered for a
  number alone, nor at all before 0.36.0, which first made damage on its own. (app and module,
  item 192)

### Fixes

- **A constant companion is one tab whichever of its copies is marked.** dnd5e copies an NPC to
  summon it where the NPC is a compendium's, or its token is linked (Link Actor Data). Three setups
  that still gave such a companion a second tab now give one. With dnd5e's copy marked for the
  character who summoned it, the NPC it was made from can be dragged onto a scene, where that
  character's player owns it and, if it's a compendium's, while the copy has its name. And of an NPC
  made in the world whose token is linked, dnd5e's copy can be marked, and the item that summons it
  removed, given again and used; or a Duplicate of the NPC marked, not renamed, and the NPC
  summoned, where the character's player doesn't own the NPC, as one they own keeps a tab of its
  own. The rule is that where it isn't certain that two are one creature, each keeps its tab, as a
  renamed Duplicate of such an NPC does beside its summon, and, with dnd5e's copy or a Duplicate
  marked, what a one-use item summons of it. The module's README.md says which do, under "Constant
  companions", and ROADMAP.md's item 198 has five rarer setups, left as 0.62.0 had them, where one
  still loses its tab. Needs Sending Stone 0.63.0 in Foundry. (module, item 189)
- **A held spell's later part rolls its own dice at the level held.** While a character concentrates
  on a spell held at a higher level, a later part of it that is a utility with a roll of its own,
  such as `1d8 + @item.level`, now shows and rolls it at the level held, as its card's button does
  in Foundry: 1d8 + 3 at the 3rd, where a 1st-level spell's said and rolled 1d8 + 1. One that
  forwards to such a part shows and rolls it at the level it casts the spell at. No spell of dnd5e's
  own compendiums that takes concentration has one whose roll the level changes; a homebrew or
  third-party one may. Needs Sending Stone 0.63.0 in Foundry; with an older one, both stay at the
  spell's own level. (module, item 187)
- **The level a held spell is used at stays right under Midi-QOL.** The app says at what level a
  held spell's later parts are used, as the 3rd for a Moonbeam cast with a 3rd-level slot. Under
  Midi-QOL the game reads that level from the spell's card in Foundry's chat. The character's sheet
  now goes to the app again once Midi-QOL has marked that card, and as the card is deleted, when the
  game goes back to the spell's own level. Before, since module 0.61.0, where the server took more
  than a quarter of a second over the card, or once it was deleted, the app could go on saying
  another level than the game used, until something else on the sheet changed. Needs Sending Stone
  0.63.0 in Foundry. (module, item 192)
- **A long name stays on a phone's screen.** A character's, creature's, party's, player's or
  campaign's name with no space to break at, too long for a phone's line, ran past the screen's edge
  in two of the notices under a character page's header, the Gamemaster's note and Not connected.
  Both now break it to fit, and so does every other banner but one, and every note in a box of its
  own, that was found to have the fault: a companion's notes, the line in place of its sheet and its
  asks for a save, the journal's banner, Help's note at the Gamemaster's seat and its "In this
  game", Wild Shape's ended banner and its note on the tabs, the invite's page, a journal note's and
  an order's problem, how a move of an item or coins went, the rolls' banner at the foot of a sheet,
  and the note that no campaign matches what was typed. Wild Shape's ribbon over the tabs, whose
  button never wraps, some titles and plain lines, and some dialogs' words and toasts still run past
  it: `docs/plans/batch-23/fixes.md` lists them. (app, item 168)
- **Curly apostrophes where a sheet hasn't come.** The two titles, "Thorin’s sheet hasn’t arrived"
  and "Thorin’s sheet is too large to send", the player's line under the first, and Not connected's
  words now have the curly apostrophe the words around them have. Before, theirs was straight. (app,
  item 169)
- **Three more buttons say they open a dialog.** Heroic Inspiration's button on a character's sheet,
  the spell slots' dots and a journal note's Delete each ask before they act, and now say so to a
  screen reader, as the app's other buttons that always ask do. Before, they said nothing of the
  dialog. (app, item 171)
- **Focus goes to the cog as a sheet comes under the Magical Recipe Book.** Opened while a
  character's sheet hasn't come, the book closes as the sheet comes, its button gone with why there
  was none, and focus was left on the page. It now goes to the cog of the character's own pane,
  which offers the book in its place. (app, item 172)

### Maintenance

- **End-to-end checks.** Four suites gain checks. `uses` goes from 220 and 218 (`MIDI=1`) to 238 and
  236, from 142 to 154 (`SKEW=042`) and from 213 to 225 (`SKEW=059`): a use's line under its closed
  row at 390, all of it in view, its total the one on Chat's card; one in another's place; a use the
  game turns down, its words and its ×, focus back on the name; a favorite tapped twice in one spot
  and used once; and the line across the Table layout (item 190); then a choice of kinds pressed
  twice in one spot, Hex's damage kept under the flame's closed row, and, with the module's present
  version, Damage again of a Moonbeam held at the 3rd, by itself and as a favorite, and of a
  homebrew spell, each pressed twice for no slot and gone as the concentration ends (item 192).
  `links` gains part 14, its plain run going from 126 to 141: a text's dice that its row's number
  casts ask first, False Life's, a cantrip's at 5th level, a staff's Fireball's in its dialog, and
  in a table; owed by a cast, they make its roll; and of a spell held they roll at its level,
  Heroism's number alone with no dice (item 191); and it waits until a sheet takes a press before
  its first. `typed`'s runs go from 160, 61 (`DND5E6=1`) and 164 (`MIDI=1`) to 162, 63 and 166:
  Fireball's damage, its dialog cancelled, rolled from the line under its row (item 190). `summons`'
  go from 81, 71 (`MIDI=1`) and 80 (`DND5E6=1`) to 82, 72 and 81: Conjure Animals' save kept under
  its closed row while it's held (item 192); its check of the app's answer to the hello reads
  `heldAt: 2`. `feedback`'s Bless says the level it's held at, its count unchanged. `notes`, `party`
  and `sync` look for the two titles with their curly apostrophes, their counts unchanged too (item
  169). `player-pace.mjs`, new, which `env.mjs` brings to every suite, has a press wait until half a
  second has passed where it would fall in the last one's spot on something else, as the sheet takes
  no second tap there; a press made at a point waits for nothing (item 190). `e2e/README.md` still
  counts 64 suites and 152 runs. At the landing, on a fresh build of 1dff7d6 with the module at
  0bd2394, all 152 runs met their counts in one pass of 96 minutes; `lanes.conf` gives the four
  suites their new seconds. (app, items 169 and 190 to 192)
- **Jest tests.** New for item 190: `row-roll/`'s, the line's words, its button and its ×, the page
  held where a row was pressed and no second tap taken there, `brief.test.ts`, what a roll came to
  in a few words, and `row-roll.integration`, all of it from the pane. New for item 191:
  `described-row.test.ts`, what a row's own dice in its text would do and what that costs,
  `row-link.test.ts`, which dice are the row's own and which a press rolls, and
  `text-rolls.integration`. New for item 192: `kept-rolls/utils.test.ts`, what a closed row keeps,
  in what order and until when, `use-page-held` and `use-no-shorter`, that nothing moves as it
  comes, `alone-choices.test.ts`, whether the game makes a number alone, and
  `later-rolls.integration`. New for item 168: `table-notices.test.tsx`, that the two notices under
  the header break a long name, as each other note's own test now asks. `spell-slots`, `note-pane`
  and `charges.integration` gain that the three buttons say they open a dialog (item 171), and
  `focus-beside` and `game-table.cookbook.integration` where focus goes as the sheet comes (item
  172). The routes golden's snapshot and the events route's test read `heldAt` at 2, on purpose. In
  all, 478 suites and 13,073 tests, where v0.62.0 had 463 and 12,654, the snapshots 617 as before.
  (app, items 168, 171, 172 and 190 to 192)
- **The module harness.** `companions` gains K44 to K50b: item 189's three setups, and what keeps a
  tab of its own, their copies made by dnd5e's own code at both releases. `in-foundry` gains the
  level a held spell is at and which of its later parts spend a slot, to an app that reads `heldAt`
  2 and not to an older one, and the sheet sent again as a casting's card comes to name its
  concentration or is deleted (F16 and F23). `alone` gains a held part's own roll at the level held
  (17, item 187) and a number alone made with no dice (18, item 192). `wildshape` waits for what a
  concentration keeps up as it waits for the concentration, a race that once failed one run of
  the 148. 59 harnesses and 148 runs, as before. The whole of it, run at the module's last commit
  that changes its code: 4,046 checks pass and none fails, where v0.62.0 ended with 3,957. (module,
  items 187, 189, 191 and 192)
- **Refactors.** `DamageDue` and its button move from the tray's folder to `damage-due/`, as the
  sheet's rows draw the button too, and one test, `isFocusLost`, says whether focus was lost. (app,
  items 172 and 190)
- **Docs for v0.63.** README.md's supported-versions table gains v0.63.0: what the app uses module
  0.63.0 for, a constant companion's one tab where dnd5e's copy of it or a Duplicate is the one
  marked, the level a held spell was cast at, kept right under Midi-QOL, and which of its later
  parts are free only while it's held, a held later part's own roll at that level, and a number
  alone made on its own; and what an older module does instead. Its Tested line is as it was, as is
  `e2e/skew.conf`. Batch 23's plans are in `docs/plans/batch-23/`, with dated lines for what changed
  as it was built, and `e2e/README.md` says how `player-pace.mjs` has a press wait, where item 167's
  race was seen again, and that a full pass takes about 95 minutes. The module's documents follow
  the build: PROTOCOL.md gains six entries under "Additions within protocol 2", its protocol staying
  2; README.md's constant companions say what folds into the one tab from 0.63.0 and what keeps a
  tab of its own, its items with several activities that a held part's own roll is at the level
  held, and that an app is told what level the spell is held at, its damage on its own that it may
  be a number alone, and its Layout what five of its scripts gained; and `test/README.md` that a
  full pass takes about half an hour. (app and module, items 187 and 189 to 192)
- **ROADMAP kept current.** ROADMAP.md gains a v0.63 section, a release candidate, with nine checks
  to make at a real table before module 0.63.0 is tagged, one for each of items 190, 191, 192, 189,
  187, 168, 169, 171 and 172, in that order. Under "Before v1.0", batch 23 reads as done, with the
  owner's answers of 2026-12-23, and the list changes in nothing else, 18 still to come. Its items
  give way to done lines where they came from; "Found while building Batch 23", new, has items 195
  to 205, in no batch yet; and the known limits say what module 0.63.0 does of a constant
  companion's tokens, and what Damage again and the line under a row leave. (app)

## v0.62.0 — 2026-12-23

### Fixes

- **A press on the roll results or the turn's card lands where it was aimed.** A press anywhere in
  the roll results or the turn's card, by mouse, finger or pen, now holds both where they're drawn
  from the moment it begins until it ends, so that what it's on isn't moved from under it; they then
  move, within a frame, to wherever they'd have gone meanwhile. A press ends as its button is let
  go, as the browser cancels it or its pointer's capture is lost, as a context menu opens, or as the
  window loses focus; each pointer's press is its own, so that a second finger's tap elsewhere
  doesn't end the first's. While focus is in either, focus moving, a key or a scroll moves neither,
  though the roll results still follow the turn's card and the game's prompts. Before, where the
  roll results had stepped below a control with keyboard focus (item 109), a mouse's press on a
  waiting result's Roll damage or × put focus on it, which sent the results back up before the
  button was let go, so that the click landed elsewhere and was lost, and sent the turn's card back
  with them where it had stepped too (item 178); and a press on the card's words in the very instant
  the pointer reached it, as a quick click or a tap with a keyboard attached, could send the card
  back from under the pointer before the page had drawn the pointer on it (item 180). (app, items
  178 and 180)
- **The turn's card follows what comes above it under a resting pointer, and a resize places it at
  once.** While the pointer alone rests on the turn's card, with no press and focus not in it, the
  card now follows a start lower than where it lies, so that the game's prompts coming under the
  sheet's tabs, or the tabs moving down, aren't left under it: Undo moves from under the resting
  pointer, the prompt's button coming into its place, as chosen. It never follows a higher start
  there; a lower one that comes during a press, or with focus in the card, is followed within a
  frame of the press's end or of focus leaving. With focus in it, it keeps its place, as the owner
  ruled on 2026-12-14. A window resized or a phone turned places the card and the roll results at
  once, through any hold, until the second frame after the last, by when the page has drawn their
  new start; a toast coming or going still moves nothing held. Before, the card kept its whole place
  while the pointer rested on it or focus was in it, so that what came under it stayed under it, its
  buttons out of reach, until both left; and a resize or a turn left it at its old top, past the new
  floor or off the screen. (app, item 179)
- **The turn's card below the companions' row while a pane waits for its sheet.** Where a character
  has companions, a pane shown with no sheet, the character's while it has none or a companion's
  chosen for the first time until its sheet comes, now hands up the companions' row, so that the
  turn's card starts below it, as a pane with a sheet hands up its own tabs; a companion's pane
  hands up its own tabs once its sheet comes, and again whenever it's chosen. Before, such a pane
  handed nothing up, so that the card came below the header, over the companions' row, and, under
  the pointer still on the tab that chose the companion, held there after the sheet had come, until
  the pointer moved. (app, item 179)
- **A transformation Midi-QOL makes only at its targets asks for someone first.** Under Midi-QOL,
  one of Midi's own transformations that the app uses as it is, for the Gamemaster to finish in
  Foundry from its card (its row reads "Gamemaster transforms"), and that Midi transforms only at
  its targets, now asks whom at before it's sent: its picker opens, offers no "No target", and lists
  those it may be made at, none ticked, its Use or Cast held until one is; where no one can be
  listed it says why, as "No encounter, so there’s no one to target.", and holds it still. One that
  names no kind of creature it affects lists the fight. Under dnd5e 6, one of mode "form", which
  dnd5e puts on its user whoever is picked, isn't asked so: used at no one, it's posted as any use
  is, and its card's Transform turns its user. One on its user alone, as Wild Shape is, of any mode,
  is cast at their token, under Midi's Requires Targets too, their own token not counted against its
  count. Before, such a transformation was sent at once at no one, or offered "No target", and was
  refused only once sent: "a target can’t be picked, or there are too many"; under dnd5e 6 one of
  mode "form" was refused so too; and one on its user alone was refused, not cast at their token.
  Needs Sending Stone 0.62.0 in Foundry, which marks such a use for an app that reads the mark; with
  an older one, each is sent and refused as before. Without Midi-QOL nothing changes. (app and
  module, item 182)
- **Under dnd5e 6, an attack from the app shows Hit or Miss.** Under dnd5e 6, the module now tells a
  chat message by its own type and data even where its own dnd5e flags are on it, keeping from those
  flags only the player's picks and, where the message names none, its item and activity. So an
  attack from the app reaches the app's chat with its roll and each target's Hit or Miss, total
  cover a Miss, as dnd5e 6's card draws it; its damage has its roll; and the table view names the
  attack's and the damage's rows by their action, attack, spell attack, damage or healing, and by
  the item's name, as under dnd5e 5. With Midi-QOL's activities in dnd5e's place, as by default, an
  attack from the app is Midi's, whose card tells each target's Hit or Miss where Midi shows its
  hits, unchanged; one Midi hasn't taken over is told as dnd5e's own attack is with Midi-QOL: at one
  target by its total's highlight, at more each target's only where players are told every result,
  as under dnd5e 5 with Midi-QOL. Before, under dnd5e 6, such an attack reached the app with no kind
  and no roll, so with no Hit or Miss, and its rows in the table view had neither. Under dnd5e 5
  nothing changes. Needs Sending Stone 0.62.0 in Foundry. (module, item 183)
- **A held spell's later part's damage chip at the level held.** While a character concentrates on a
  spell held at a higher level, its later part's row now shows its damage chip at the level held,
  such as 4d10 for the 2024 Conjure Animals' Save held at the 4th, and where the app rolls the chip
  itself, this device not sending rolls to the game, it throws those dice; a part that heals shows
  its healing at the level held too. A part that forwards to another of the spell's (dnd5e's
  Forward) shows that part's damage at the level it casts the spell at, the spell's own, or a Pact
  Magic spell's pact slots', never the level held. Before, each showed the spell's own level's dice,
  3d10 for that Save, though its damage on its own rolled 4d10 in Foundry (item 181). Needs Sending
  Stone 0.62.0 in Foundry; with an older one, the chip shows the spell's own level's dice. (module,
  item 184)
- **A constant companion keeps one tab.** A constant companion's other tokens, placed by Use in the
  app or dragged from Foundry's Actors sidebar while one is already on a scene, now fold into its
  one tab, on any scene, as do the tokens of dnd5e's copies of it made for a summon: the app shows
  its characters no second tab, and the pin stays on the one. That tab acts on one of its tokens:
  one not given another player on the token first, then one not of several summoned at once, then
  the active scene's, then Foundry's order of scenes; within a scene, one in view before a hidden
  one, then the newest placed. So a token placed again on the scene in play takes the tab, and with
  it deleted, the tab goes back to the one before; mid-fight too, as chosen on 2026-12-22, so that a
  token summoned again takes the tab from the one in the combat tracker, on whose turn End Turn in
  the app is then refused. A summon of several, a count written as a formula among them, though it
  may place one, keeps a tab for each, its summoner's own; a token another character summoned stays
  on that character's row alone, and so does one another character's player owns, unless only such
  tokens can hold the tab, when the first of them in that order holds it and the one tab acts on it;
  but a summon by one of its own characters folds into the one tab even where its token gives
  another player Owner, ranked after the rest, so that an older token on another scene can take the
  tab, away from the scene in play. Before, each other token was a tab of its own beside the pinned
  one, as a summon or as a token its player owned, and the tab acted on the active scene's first.
  Needs Sending Stone 0.62.0 in Foundry; with an older one, the other tokens keep their own tabs.
  (module, item 188)

### Enhancements

- **The Foundry settings are short, and a campaign's Player actions tab is one list.** Eleven boxes,
  most with a paragraph or more, are now one list with a short hint under each setting, and one box,
  **Companions, summons and Wild Shape**, which holds Companions' initiative, Summoned and
  transformed creatures come from, Allow Players to use Wild Shape from the app, and Beasts come
  from. Allow Players to enter dice results manually stands under Players roll in the app, which it
  needs, and says a word of Manual Dice only while that isn't ready. The tab goes from 1,100 words
  to 446 and from 2,558 pixels tall to 1,096, and General and Companions lose their long lines too.
  Nothing you can set has changed: every setting keeps its name, choices, default and warnings, what
  turns it on or off, and what you have saved. What the lines no longer say is in the module's
  README.md. (module, item 194)

### Maintenance

- **End-to-end checks.** Five suites gain checks, each module part's commit landing with the module
  commit it checks, as `e2e/env.sh` runs the suites against the module at the matching commit.
  `results`' `DND5E6=1` run gains one in its part on Hit and Miss: the same attack with the module's
  own flags on it, its card's id and the picks, read under "Show only results" by Alice and Bob as
  "Goblin, Hit" and "Orc, Miss" (item 183); its want goes from 12 to 13. `summons` part 8b gains
  one: the held save's chip's name holds the 4th's 4d8, or 3d8 with module 0.58.0 (`SKEW=058`), its
  damage at the level held (item 184; the e2e world's Conjure Animals rolls d8s); its wants go from
  80, 70 (`MIDI=1`), 79 (`DND5E6=1`) and 62 (`SKEW=058`) to 81, 71, 80 and 63, `SKEW=053`'s 6 and
  `SKEW=057`'s 38 unchanged, as neither reads the chip. Its check of the app's answer to the hello
  reads `inFoundry: 3` (item 182), a value in a check already counted. `constant` part 6 gains one:
  a second token of dnd5e's copy, summoned onto the den while the arena's is the one it uses, has no
  tab of its own by the next read (item 188); its wants go from 24 to 25 in each of its three runs,
  `SKEW=053`'s 7 unchanged, as it skips part 6. With the module just before each item's commit, each
  fails at its new check: `results` at 2 of 13, the attack read with no Hit or Miss; `summons` at 41
  of 81, the chip "3d8"; and `constant` at 16 of 25, the den's token a tab of its own. `toasts`
  gains T10a's two press checks at 390 and 768 (item 178): with the results stepped below a control
  with keyboard focus, the mouse presses a waiting result's ×, then another's Roll damage, each held
  600 ms with the results' place read every frame, the results still where they stepped while it's
  held and the click landing as it's let go, × closing the result and Roll damage asking the damage;
  its want goes from 157 to 161. `endturn` part 9 sends the move onto the card's words and the press
  there together, by the DevTools protocol, the 300 ms rest taken out (item 180); turns the window
  as a phone is turned, 390 × 844 to 844 × 390, with focus on Undo, the card below the row upright
  and below the header once turned (item 179); and, under a resting pointer, has the stand-in ask a
  save, Burning Hands from the goblin, the campaign's prompts on, the card going below the prompts
  and staying the one card (item 179). Its wants go from 85, 89 (`MIDI=1`) and 85 (`DND5E6=1`) to
  87, 91 and 87, `SKEW=035`'s 5 unchanged. Scratch builds with each part taken out failed where they
  should: the press's hold taken out, `toasts` at T10a's presses (28 of 161) and `endturn` at part
  9's press in the instant the pointer comes, five runs of five (36 of 87); the turn's event and the
  resize's mark taken out, or the mark cleared at its first frame, part 9's turn of the window (37
  of 87); and the lower start not followed, part 9's save (38 of 87). `encounters`' and
  `wildshape`'s comments say that a pane waiting for its sheet hands up the companions' row, their
  checks unchanged, and `e2e/README.md`'s moment for part 9 says its move and press are sent
  together. At the landing, on a fresh build of cda727b with the module at 0a650d0, 87 runs passed
  at their wants first time, as did 24 paired runs at the landed module commits. `lanes.conf` and
  `skew.conf` are unchanged, and `e2e/README.md` still counts 64 suites and 152 runs. No shot is
  new. (app, items 178 to 180, 182 to 184 and 188)
- **Jest tests.** `src/hooks/use-clear-of-focus.test.ts`, new, takes the hook's 23 cases (items 178
  to 180): a press in either toast area holding them until it ends, then measured within a frame;
  none after a press a context menu takes, nor for a press let go while they weren't drawn, nor for
  one outside either area; a press held while another pointer is pressed and let go elsewhere; focus
  in an area following a change of their own, but not during a press; `held` let go while a press
  still holds; under the pointer alone a lower start followed and a higher one never, on no other
  render, and as focus leaves; and a window resized or turned placing them through a hold, in the
  browser's order. `roll-toasts` gains four cases (72 to 76) and `turn-toast` four (47 to 51), among
  them the card staying where it stepped as the pointer comes and presses its words before the page
  draws its arrival (item 180), and following a lower start under a resting pointer but not with
  focus on Undo (item 179); the companions integration file gains four (35 to 39), the card below
  the companions' row while the character or a companion has no sheet, then below the companion's
  own tabs (item 179). For item 182, `sheet/utils/transforms.test.ts` gains five (15 to 20), on
  `someoneOf`; the picker's `utils.test.ts` five (180 to 185) and `use-picker.test.tsx` four (138
  to 142), the picker held at none ticked, with no No target, and the fight listed for a use that
  names no kind it affects; `transforms.integration` one (7 to 8), a marked Shape of the Bear
  opening the picker out of a combat and sending nothing; and `uses.test.ts` one (33 to 34) and the
  schemas' one (496 to 497), `someone` read where it's true and nothing where it isn't. The events
  route's test reads `inFoundry` at 3, and the routes golden's snapshot changes on purpose in that
  value alone, in the heartbeat's two answers. In all, 463 suites and 12,654 tests, where v0.61.0
  had 462 and 12,602, the snapshots 617 as before. The landing's first whole run timed out in two
  older suites while other checks ran beside it, and passed run again alone and whole (item 193).
  (app, items 178 to 180 and 182)
- **The module harness.** `chat6.mjs`'s `X=1 DND5E6=1` run gains a block (item 183), from 8 to 13
  checks: the module's own attack under dnd5e 6 told by its type and data, with its roll and each
  target's hit or miss, total cover a miss; its damage with its roll; a card that names no targets
  told as `"usage"`, with none, not as the Gamemaster's; and a hit die from the app as `"hitDie"`.
  `area-check.mjs`'s A4 gains one in both its `DND5E6=1` runs, from 15 and 20 to 16 and 21: an area
  use's card told by its type, its targets the four picks, and under Midi-QOL the Bandit kept by the
  module's flags. `alone.mjs`'s case 15 (item 184), in each of its three runs, holds Flame Pillar's
  later part's row damage at 2d6 not held, 4d6 held at the 3rd, 3d6 at the 2nd, and 2d6 at its own
  level and once no longer held; a part forwarding to it at the level it casts the spell at, Wren's
  4d6 by her pact slot; and case 2's Spell Scroll of Burning Hands row at 5d6. `in-foundry.mjs`
  gains F26 and F27 (item 182): under Midi-QOL, Shape of the Bear, of mode "form", refused at no one
  under dnd5e 5 and posted so under dnd5e 6, and posted at a creature; Shape of the Self, and Shape
  of the Bear on its user alone, cast at Thorin's token, under Requires Targets "always" too; Ward
  of the Self posted at no one; and, at format 3, Thorin's and Elowen's sheets as at 2 but for the
  mark that a use is made only at someone, on Shapes of the Pack under Midi-QOL alone, a heartbeat's
  answer of 3 sending Thorin's sheet again, and, over every marked transformation in the harness's
  sheets, the mark exactly where the use at no one is refused; F22's Riddle of Stone, under Requires
  Targets "always", carries none at 3; its four runs go from 37, 41, 37 and 40 to 38, 44, 38 and 43.
  `transforms.mjs`' T7 (item 182), in its two Midi-QOL runs, casts Shape of the Self at Thorin's
  token under Requires Targets "always" too, its checks as many as before. `companions.mjs` gains
  K35 to K39 and K41 to K43, with K37b, K39b, K43b and K43c (item 188): a constant companion's other
  tokens and dnd5e's copies of it folded into its one tab on the summoned, owned and linked
  branches; a summon of it by another character, and a token another character's player owns, kept
  on that character's row; the token given another player taken last; and the order of its tokens, a
  summon of several keeping a tab for each; K29, K32 and K34 change with it, and its three runs go
  from 107, 110 and 106 to 118, 121 and 117. The stand-in `activity5e.mjs` labels an item's damage,
  and a heal's healing, at its `flags.dnd5e.scaling` above 0, as dnd5e labels a scaled copy or a
  scroll. `test/README.md` and `CLAUDE.md` still count 59 harnesses and 148 runs. `npm test` passed
  3,956 checks at 0a650d0, where v0.61.0 passed 3,908, every run exit 0 and the import guard silent.
  (module, items 182 to 184 and 188)
- **The settings window's checks** (item 194). `dialog.mjs` pins the Player actions tab as one list:
  its sixteen settings in order, which are nested, the one box and its title, each setting's own
  label and its one hint, of at most 150 characters, and where the reasons rolls and attacks can't
  be made, and the line on what needs rolls, stand; it, `effects.mjs`, `hitpoints.mjs`,
  `transfers.mjs` and `wildshape.mjs` read each setting in its own row, by `settings-app.mjs`' new
  `settingRow` and `warningsOf`, where they read its box. In the app, `manualdice` reads the
  switch's row, and no note once Manual Dice is on with module 0.62.0; its wants, 29 and 18
  (`SKEW=031`), are unchanged. That nothing else changed was shown by drawing the window before and
  after in 210 states (what is on, the game's system, Manual Dice, the app's age and the rolls'
  self-test), pressing each setting, and saving 114 changes: the same fields, labels, choices,
  values, disabling and warnings, and the same saved world each time. The module's `npm test` passed
  3,957 checks with it, in its 59 harnesses and 148 runs. (app and module, item 194)
- **Docs for v0.62.** README.md's supported-versions table gains v0.62.0: what the app uses
  module 0.62.0 for, a constant companion's one tab, a transformation Midi-QOL makes only at its
  targets asked for someone, Midi's own of mode "form" under dnd5e 6 posted at no one and one on its
  user alone cast at their token, dnd5e 6's attacks with their Hit or Miss, and a held part's damage
  chip at the level held; and what an older module does instead. Its Tested line is as it was, as is
  `e2e/skew.conf`. Batch 22's plans in `docs/plans/batch-22/` keep the planner's text, with lines
  that begin "Changed on 2026-12-23 to match the build": the two landings, the module's six commits
  on dffd17a and the app's eight on a36aa59, `constant`'s e2e commit last; each area's departures
  from its plan, among them a part forwarding to a held one at the level it casts the spell at,
  Wren's 4d6, where `held-damage.md` said it keeps its target's own, and a part that heals at the
  level held; Midi-QOL's own transformation on its user alone made under Requires Targets too; a
  marked use that names no kind it affects listing the fight; a press kept by its pointer and ended
  by a context menu, a lower start followed as a press or focus ends, a companion's pane handing up
  the row, and `endturn` part 9's move and press sent together; the counts as built; the README's
  seven checks as ROADMAP.md now holds them; and found item 193. Lines that begin "Added on
  2026-12-22, on the owner's word" say that the question item 188's critics found, whether a token
  in the combat should outrank the newest placed, open when the plan landed, was answered that day
  at 7:51 AM Eastern: "Newest placed wins", with no rank for a fight, as built. The comments the
  batch changed say what module 0.62.0 adds, as `IN_FOUNDRY`'s and `FEATURES`' JSDoc and
  `regress.sh`'s on the `summons` and `constant` runs do, and none it left untrue was found. The
  module's documents follow the build: PROTOCOL.md gains six entries under "Additions within
  protocol 2", each "Module 0.62.0", and 14 places marked "Since module 0.62.0", its protocol
  staying 2; README.md's constant companions say which token the one tab acts on and what folds into
  it; and the module's documents pass makes true its Layout's rows for `target-counts.mjs`,
  `in-foundry.mjs`, `sheet-rolls.mjs` and `command-uses.mjs`, its bullets for items with several
  activities, free castings and uses finished in Foundry, and `test/README.md`'s row for
  `activity5e.mjs`, and adds to README.md's constant companions the two setups that still give a tab
  of their own, a summon whose profile names another creature and a copy Foundry makes alone, with
  what to do instead, that a token summoned by a count written as a formula counts as one of
  several, and that where a player owns the companion but plays none of the characters it's marked
  for, their character's row can show it twice, the constant tab and a tab of its own; and it makes
  PROTOCOL.md's rule 9 on what folds in, and the second of its two 0.62.0 entries on the constant
  companion, say the same of a count written as a formula, and the first say that a token the
  Gamemaster gives another player is the copy only where no token of it not so given can be. (app
  and module, items 178 to 180, 182 to 184 and 188)
- **ROADMAP kept current.** ROADMAP.md gains a v0.62 section, a release candidate, with eight checks
  to make at a real table before module 0.62.0 is tagged, one for each of items 178, 180, 179, 182,
  183, 184, 188 and 194, in that order: a press on a stepped result; a press the moment the pointer
  reaches the card; the card under a resting pointer, with focus on Undo, through a phone's turn,
  and as a companion's tab is first chosen; a transformation under Midi-QOL; an attack under dnd5e
  6; the 2024 Conjure Animals' chip while held; a constant companion's one tab; and the settings
  window. Under "Before v1.0", batch 22 reads as done: its entry in the list ends with where it's
  done, the plan's opening says that batches 1 to 6, 8 to 17, 19, 20 and 22 are done, and the list
  changes in nothing else, 18 still to come. Items 178 to 180, 182 to 184 and 188 give way to done
  lines where they came from, one for 178 to 180 together and one for each of the others, and item
  194, asked for on 2026-12-23 with the pull requests open, has one of its own. Under "Found while
  building Batch 22", new, item 193: Jest's spells tab and manual dice suites past their timeout
  under load, met in the landing's first whole run, in no batch yet. The known limits' line on a
  constant companion's tokens says what module 0.62.0 does: one tab, its other tokens folded into it
  on any scene, the token it acts on, and the summons of several and another player's tokens that
  keep tabs of their own. (app)

## v0.61.0 — 2026-12-19

### Features

- **A spell the app can't use itself, cast from here.** A spell's part that Sending Stone doesn't
  use itself, of any kind, dnd5e's own or another module's, such as a homebrew spell's, now has
  Cast. Its row says "Gamemaster finishes", or "You finish" at the Gamemaster's seat; its picker
  says, below its slot and above Cast, "Your Gamemaster finishes it in Foundry from the card.", or
  "You finish it in Foundry from the card.", and, where it's made at someone, above who, as "Choose
  who to cast it at. Up to 1 at 1st level."; and the tray, after "Cast at the table", " · your
  Gamemaster finishes it from its card in Foundry". The slot chosen is spent, and the spell's card
  is posted in Foundry as dnd5e posts it with nothing chosen, dnd5e taking the first profile or
  enchantment it offers, at the player's targets, which under Midi-QOL are the Gamemaster's targets
  while it's used, for the Gamemaster to finish there, its Place Measured Template kept. Before,
  such a spell read "Used in Foundry", with no Cast. A summoning whose creature isn't in Foundry,
  cast from the app since module 0.58.0, reads the same words, where its row said "No creature in
  Foundry" and the tray "its creature isn’t in Foundry: your Gamemaster places one by hand". A
  transformation still says "Gamemaster transforms", and a feature's parts are as they were. Help's
  Rolling says so. Needs Sending Stone 0.61.0 in Foundry; with an older one, such a spell keeps
  "Used in Foundry". (app and module, item 174)
- **A concentration spell's later parts, free.** While a character concentrates on a leveled spell,
  each of its parts after the first, such as the 2024 Conjure Animals' save while its creatures
  fight, is used at the level the spell was cast at, spending no slot, and begins or ends no
  concentration, under Midi-QOL too. Where its picker opens, it says "As cast at the 4th level · no
  slot spent" and offers no slot or level; out of an encounter, a part that asks for no one is used
  at once. A cantrip, a spell's first part, and a spell an item casts are never held. Before, a
  later part that spends a slot asked for one and spent it, and began the spell's concentration
  again. Needs Sending Stone 0.61.0 in Foundry; with an older one, such a part spends a slot, as
  before. (app and module, items 139 and 174)
- **Place area, and who it catches.** The card of a use or an attack from the app with an area, such
  as Fireball, has Place area for the Gamemaster in Foundry, in place of dnd5e's Place Measured
  Template, where dnd5e would show that. It places the area as dnd5e does, and writes on the card
  who it catches, any part of a token's space counting: "Area placed at 8:12 PM.", then "In it:",
  "Outside it:" and "Elsewhere:", naming the player's picks, or, for a use at no one, everyone on
  the scene in it; with Select those inside, which targets those in it, and Place again. Moving the
  area checks it again. The damage stays on the player's picks; the Gamemaster puts right by hand
  anyone it shows was missed or caught by mistake. Under Midi-QOL with Auto Target on, it's offered
  once the use's damage is rolled, or at once where the app rolls none of it; where the card keeps
  Midi's own Place Measured Template, it stands beside it, with a line: "Place area checks who the
  area catches; Place Measured Template only draws it." It isn't offered on a card used as it is,
  nor for an area Midi-QOL places around the caster. Above the list where the player ticks those in
  the area, the picker says "Your Gamemaster can check in Foundry who the area catches.", or at the
  Gamemaster's seat "You can check in Foundry who the area catches.", and Help's Rolling gains
  Areas., which says what the Gamemaster can do. The line and Help say so too under Midi-QOL for an
  emanation with no template and for a Self area Midi places around the caster, such as Spirit
  Guardians', whose cards have no Place area (ROADMAP's known limits). Needs Sending Stone 0.61.0 in
  Foundry; with an older one, the card keeps dnd5e's or Midi-QOL's button alone, and the picker and
  Help say nothing of it. (app and module, item 175)
- **A slot given back at the level chosen.** Font of Magic's Regain Spell Slot, and any feature's
  way that gives a spell slot back, gives it back at the level the player chooses. Its row says
  "Regains a spell slot"; its Use's picker has a Slot to regain row of the levels the character has
  slots of, asked even where there's one, each with its cost, as "1st · full · costs 2", a full one
  marked, and one that costs more than the Sorcery Points left greyed. It starts on the lowest level
  with a slot used that can be paid for, else the lowest that can, a full one; where none can, on
  none, Use held. No cost is said where every level costs the same or the cost is dice. Its Info
  lists the levels. The points spent are the level's, as dnd5e scales the use, under Midi-QOL too.
  Before, the slot came back at the way's own level, the 1st for Font of Magic, whatever was chosen.
  Needs Sending Stone 0.61.0 in Foundry; with an older one, the slot comes back at its own level, as
  before. (app and module, item 144)
- **Turn off Cast with no slots left.** A new switch in the cog, under Send to the table, after
  Damage on its own, off until turned on, kept on the device as Send to the table is, the
  Gamemaster's seat's apart: "Cast greys on a spell or feature with no spell slot left for it.
  Damage still goes to Foundry, and while you concentrate on a spell its later parts are free." At
  the Gamemaster's seat its words name the character; while Send to the table is off, it's disabled:
  "Turn on Send to the table first." On, a spell's or feature's Cast, Use or save with no slot left
  at its level or above greys, titled "No slots left", and does nothing; its damage on its own still
  goes, spending none, but a concentration spell's only while the character concentrates on it,
  greyed otherwise; an attack with no slot left is rolled on the device, with nothing sent; and a
  part that spends no slot, such as Spirit Guardians' save each turn or a held spell's later part,
  stays bright. Where only a higher slot is left, Cast asks first: "Cast with a 3rd-level spell
  slot?", "No 2nd-level spell slots are left for Mirror Image. 1 of 2 left, 0 once it’s spent.",
  with Cast and Back, focus on Back, and Escape keeping the picker and what was chosen. Help's
  Settings says so. The app's alone, with any module that takes uses. (app, item 139)
- **The Gamemaster chooses the creature.** At the Gamemaster's seat, a summoning's or a
  transformation's creature by Challenge Rating is chosen from a list, as its player chooses it: its
  Creature row says "Or leave it to Foundry." with Choose…, which lists the creatures that fit in
  the campaign's compendiums; one chosen, its × is "Clear"; with none that fits, "Nothing fits:
  choose in Foundry."; and Cast sends it, the tray saying, for one, "you place 2 × Wolf in Foundry".
  A transformation by Challenge Rating that Midi-QOL makes as it's cast, used in Foundry at that
  seat before, now has Cast there too: "Choose the creature: the game transforms them as it’s cast."
  A companion's creature is still chosen in Foundry (item 177). Before, the Gamemaster's seat listed
  none, and the creature was chosen in Foundry, a transformation's row saying "You choose in Foundry
  from the card.", as it still does with an older module. Help says so of a transformation's
  creature. Needs Sending Stone 0.61.0 in Foundry; with an older one, the creature is chosen in
  Foundry. (app and module, item 135)
- **The Gamemaster lends a character.** For a player who can't come, the Gamemaster lends their
  character to another of the campaign's players, who plays it for them until it's taken back. On
  the Gamemaster's campaign page, a character's row has a hand, "Lend Thorin" on hover and to a
  screen reader, wherever another of the campaign's players can play it, and never on a row the
  Gamemaster plays. It opens "Lend Thorin", a sheet from the bottom of a phone and a dialog on a
  wider screen: "Choose who plays Thorin for Alice Adventurer. They see everything Alice Adventurer
  sees at Thorin’s sheet, and can do everything there but delete Thorin or set up its cookbook,
  until one of you takes Thorin back. Their rolls are made in your game as Alice Adventurer’s."
  Under "Who plays Thorin?", a choice for each other player's character, by their account and the
  character, "Bob as Vex", with what they play for others already beside it, or under it where both
  don't fit, as on a phone: "Also playing Bram for Carol"; the only one is chosen already, and a
  player whose own character is lent out may still be chosen. Lend Thorin says "Lending…" while it
  goes; then a toast says "Thorin lent to Bob", the row says "Played by Bob" after its player, and
  the hand has become an undo arrow, "Take back Thorin from Bob", with focus. It asks first, Cancel
  focused: "Take back Thorin from Bob?", "Bob stops playing Thorin for Alice Adventurer. Rolls Bob
  has sent that haven’t reached your game yet are dropped."; then "Thorin taken back from Bob", and
  the hand is back, with focus. Where the player chosen has left the campaign meanwhile, the form
  stays open and says so: "Bob has left Erebor. Choose someone else." Remove player's confirm says
  the loans it ends: "Bob stops playing Thorin too." where the row is lent, and "Bob stops playing
  Bram for Carol too." for each character its player plays for others. In the all-campaigns list, a
  screen reader hears who plays each character lent, after how many are chosen: ", Thorin played by
  Bob"; nothing drawn changes. A player never lends. Help gains a tenth section, Lending a
  character, after What your Gamemaster turns on; at the Gamemaster's seat its "In Foundry." says
  not to make the guest an Owner of the character in Foundry: every whisper to the guest would then
  show on its own player's page too, the guest's companions would be listed as its, and it would
  have the guest's party access. (app, item 107)
- **Playing a character lent to you.** The player a character is lent to, its guest, plays it at its
  own page, one tap from their own. On their own character's page a strip under the header, "Also
  playing", links to each character lent to them, and on a lent one's page to their own first. A
  link says its character's news in the ask notices' own words, "Asked for a Dexterity saving throw
  · Thorin’s turn", tinted while it has some; on a phone, where both come at once, the line is cut
  short, the turn lost, the whole line in its title, as chosen; a screen reader hears each piece
  once as it comes, "Thorin is asked for a Dexterity saving throw.", and "Thorin was taken back." as
  a link goes, the line cleared 6 seconds after it speaks; after a switch, focus is on the link
  back. The lent page names it with a Lent pill, "Lent to you" to a screen reader, and has
  everything its player has there, with no gates: its sheet, every roll and change, the whispers to
  it and the Gamemaster's rolls shown to its player, its journal, its companions and its party
  sheet. Only Delete and Configure Magical Cookbook stay its player's. The guest's place in its chat
  and their switch for typing in its dice are their own, and it counts as at the table while either
  of their pages is open. Its rolls are made in Foundry as its own player's, under their name:
  nothing changes there. In the guest's characters list it follows the character they hold it
  through, with the pill, "Lent to you by your Gamemaster." and Give back; in the lent page's cog,
  "Thorin is lent to you." and Give back Thorin, and under why there's no sheet while its sheet
  hasn't arrived. Either asks first, Cancel focused: "Give back Thorin?", "You stop playing Thorin.
  Your Gamemaster can lend Thorin to you again."; from the page, the guest is then taken to their
  own character's. Once it's taken back, its page says "Thorin was taken back", its heading focused:
  "Your Gamemaster took Thorin back, so you no longer play Thorin. Rolls you sent that hadn’t
  reached the game yet were dropped.", or "Thorin’s player took Thorin back, …", with "Back to Vex".
  A loan also ends as either player leaves the campaign or is removed, or as either character or the
  campaign is deleted. Rolls the guest sent that Foundry hasn't fetched yet are dropped as it ends;
  those it has stay the character's history. Help's Lending a character says what a guest has, under
  "Lent to you." (app, item 107)
- **Taking your character back.** While the Gamemaster has lent a player's character, its player is
  told so in three places, each with Take back: first among its page's notices, under the header
  (under the Also playing strip where they hold a loan too), "Vex’s player is playing Thorin for
  you, lent by your Gamemaster.", a status, meant to say a loan made while the page is open, which
  check 4 of v0.61's batch 17 list tries with a screen reader; in its cog, the same line and "Take
  back Thorin"; and under its row in their characters list. Players are named there by their
  characters, as they see each other. Take back asks first, Cancel focused: "Take back Thorin?",
  "Vex’s player stops playing Thorin. Rolls they’ve sent that haven’t reached your Gamemaster’s game
  yet are dropped."; once done, the line goes at once, and focus goes to the panel under the
  notices, or in the list to the row's link. While its sheet hasn't arrived, Take back is in the
  line alone, not again under why there's no sheet. A player whose own character is lent out may
  still play another lent to them. Deleting a character says the loans it ends, after its own words:
  "Vex’s player stops playing Thorin too." where it's lent, and "You stop playing Bram too." for
  each character lent to its player through it. Help's Lending a character says how, under "If you
  can’t come.", and under "In Foundry." that nothing changes there. (app, item 107)

### Fixes

- **Menus, popovers and tips over the toasts.** Seven menus, popovers and tips now open over the
  roll results, the turn's card and the dice, as the cog's settings and the Rolls list already did:
  the menu of a row, a roll, concentration or a description's link; a counter's "Spend Second Wind"
  or "Restore Second Wind"; "Hit points", from its tile; "Use d10 hit dice" or "Use hit dice", from
  a Use button's right-click or long-press; Wild Shape's "Return to Elowen?"; a coin's exact amount,
  under its name, such as "Gold", from its shortened amount, as 12.8k GP; and a condition's tip with
  its rules. Before, one opened from the sheet where a toast lay, by a click, a tap, a right-click
  or a long-press, or a tip shown there on hover or keyboard focus, was partly under the toast until
  it went, or, for a result that waits, until its × was pressed, which closed the menu too; and on
  a phone a menu could lie almost wholly under a toast. Item 109 moved the results below a row's
  whole menu where focus showed its ring, but below only the control with focus in the popovers;
  that rule's case for a row's menu goes, as no menu now lies under the toasts. A toast's time runs
  on while it's covered, as chosen: a result that doesn't wait goes at its 4 seconds, and a waiting
  one stays, still waiting, its Roll damage in reach once the menu closes. A menu opened in the
  party sheet, over the toasts already, and one from a toast's own Roll damage, drawn inside it, are
  as they were; the windows still open over everything, and the notes' Move and the use window's
  over-limit warning stay inside their windows. (app, item 148)
- **Under dnd5e 6, a card from the app names the player's targets.** Under dnd5e 6 without Midi-QOL,
  the card of a use from the app, its attack roll and the damage rolled later took the Gamemaster's
  targets of the moment, so that Foundry listed whoever the Gamemaster had targeted; they now name
  the player's picks, in order, one with no token, such as the user of a use on its user alone, by
  its actor alone. The app's chat read the picks already. Under dnd5e 5, and with Midi-QOL, nothing
  changes. Needs Sending Stone 0.61.0 in Foundry. (module, item 176)
- **A held spell's later part's damage on its own, at the level held.** Damage on its own of a held
  spell's later part, such as the 2024 Conjure Animals' save's while its caster concentrates on it,
  is rolled at the level the spell was cast at, spending nothing: cast at the 4th, its card reads
  "Conjure Animals - Damage Roll · 4th Level · nothing spent", and with its Spend switch on, no slot
  goes and the concentration stays. Its picker offers no slot. Before, it was rolled at the slot
  picked, else the spell's own level, so that the 2024 Conjure Animals' save held at the 4th rolled
  3d10, not 4d10, and with Spend on it spent a slot and began the concentration again. Its row's
  damage chip still shows the spell's own level's dice (item 184). Needs Sending Stone 0.61.0 in
  Foundry, as a held part does. (app and module, item 181)
- **A feature's way that spends a spell slot, cast higher, checks its costs at that slot.** What
  else a feature's way that spends a spell slot spends, where it's cast with a slot above its own
  level, is checked as dnd5e spends it at that slot, and where too little is left it's refused
  before anything is spent: "there’s nothing left to use it with". Before, it was checked at the
  way's own level, so that a shortfall at the higher slot was found only as the use was made, in
  Foundry. Needs Sending Stone 0.61.0 in Foundry. (module, item 144)

### Enhancements

- **The turn's card below the tabs, where there's room.** The card that says "Your turn has ended.",
  with Undo, after End turn comes up 8 px below the sheet's row of tabs, the character's or a
  companion's, on any sheet tab, or below the game's prompts under that row while it asks any; and
  on a phone's or tablet's Combat tab, with an encounter under way, below the turn panel's strip,
  which stays at the top of the Combat pane as it scrolls, so that the card follows it up past the
  encounters' tabs. On a phone, 390 × 844, on Combat, it starts at about 322 px, below the strip,
  the panel's heading and what it says next in sight; at 768 px on Combat, "Next:" and End turn are
  clear of it; and from 1024 px it comes below the character's or the companion's tabs, on the
  sheet's side. It takes that place only where the card, a gap and one roll result, 158 px in all,
  fit above the table's bar at a phone's foot, else above the window's foot; where they don't, as on
  a phone 390 × 520 on Combat, and wherever the window is wider than tall and under 500 px high, as
  on a phone turned sideways, on Combat and on a sheet tab alike, it keeps its place below the
  header, or the Also playing strip, as before. So it does on Chat, on Combat with no encounter, and
  for a character with no sheet, over its companions' row where it has one. Before, it came up below
  the header or the strip at every width: from 1024 px over the companions' row of tabs, each
  companion's tab under it, the character's own tab at the row's left clear of it at 1280 and half
  covered at 1024; on a phone's Combat tab over the top of the turn panel, its heading half hidden,
  the heading taking focus after End turn's own button, not after a hold; after a hold of the bar's
  Combat tab, over the sheet's tabs, or with two encounters over theirs; and at 768 px over "Next:"
  and the top of End turn, where a companion is next. Its look, words and times are as they were:
  5 seconds, or 8 with Undo, standing still while the pointer or focus is on it. (app, item 147)
- **Roll results below the turn panel, and in one column on a wide screen.** A roll's result starts
  as before below the game's prompts or the sheet's row of tabs, and below the turn's card while it
  shows. Where neither shows, on a phone's or tablet's Combat tab with an encounter under way, it
  now starts 8 px below the turn panel's strip, by the card's room rule, whether a card shows or
  not, following the strip as the pane scrolls, where it started below the header, over the strip;
  else below the header, as on a phone turned sideways. From 1024 px, with the combat and chat
  column beside the sheet, the results keep to the sheet's side, as the card does: the card first,
  the results under it, neither over the column. Before, they were centred on the whole screen, so
  that at 1280 the log ran from about 416 to 864 px, over the column from 780. The card is up to
  420 px wide and the log 448, each centred on the sheet's side. Their 4 seconds are as they were.
  (app, item 147)
- **The turn's card steps below keyboard focus, and holds while it's used.** Within the card's
  seconds, where a control the keyboard reaches, such as a tab or a button of the header card, lies
  under the card, or its focus ring does, the card steps to 8 px below the control's own box,
  rounded up, as item 109 sends the roll results, and the results follow it; it comes back as focus
  leaves. It steps only where it, a gap and one result fit above the table's bar at a phone's foot,
  else the window's foot; otherwise it stays. Focus on Undo, or anywhere in the card or the results,
  moves neither. While the pointer is on the card or focus is in it, the card holds where it is
  drawn, stepped or not, through a resize too, so that Undo never moves under a press or from under
  focus; once both have left, it goes where it should at once. Before, the card never moved for
  focus, and a tab the keyboard reached under it stayed under it. The results' own step now measures
  to the phone's bar too, where it measured to the window's foot. (app, item 147)
- **The tray names a transformation's creature.** A transformation into set creatures, such as
  Shapes of the Pack, says which in the tray: "your Gamemaster transforms Gorrak into a Riding Horse
  from the card", its first way's creature at the level cast, or the way chosen in its picker; and
  one used as it is, into one creature, such as Shape of the Wolf, " · your Gamemaster transforms
  the targets into a Wolf from its card in Foundry". Before, the tray named no creature. Needs
  Sending Stone 0.61.0 in Foundry; with an older one, the tray names none, as before. (app and
  module, item 150)
- **Twelve buttons that ask first say they open a dialog.** Take back and the eleven other buttons
  that ask before they act through the same confirm (`ConfirmDialog`) now tell a screen reader that
  they open a dialog, as Lend does, and as the transfers' Give and Take, Hit Points' tile and a
  sheet's cog already did: Revoke, Remove, Reset link, Clear chat and Delete campaign on the
  campaign page; End on a sheet's concentration and on an enchantment; Delete in the characters list
  and in the table's header; and the cookbook card's Make a new code and Revoke. Each looks and acts
  as before. Three buttons that ask first in a confirm of their own still don't say so: Heroic
  Inspiration's, the spell slots' dots and a journal note's Delete (item 171). (app, item 107)
- **The campaign page on a phone.** Its toasts, such as "Erebor’s chat cleared" or "Secret changed.
  Enter it in Foundry too.", are as wide as their words, up to the screen's edges, where from the
  screen's middle they wrapped at half its width. A character's row keeps its player's name whole
  where it fits, its chips and buttons going onto a line of their own where they don't fit beside
  it, where the name wrapped first; a name too long for the row still wraps. (app, item 107)

### Maintenance

- **End-to-end checks.** Three suites follow the toasts where they moved. `toasts`' `measurePlace`
  learns the turn panel's strip, where the sheet's row isn't shown and the strip leaves room for the
  card and a result above the floor, and its T18, on Combat during the fight at 390 and 768, finds
  the results 8 px below the strip, not the header, the header's back link still in reach.
  `favoriting` at 1280: in one column the log no longer lies over the Longsword's chips at the rows'
  right, so the part scrolls Stealth's roll, its row's whole width from its left, under the log's
  place instead, rolled by Enter as before, and one check more finds the log in one column, its
  right edge left of the combat and chat column's left edge and its centre that of the sheet's side;
  its wants go from 130 and 96 (`DND5E6=1`) to 131 and 97, its two module runs' 9 and 6 unchanged.
  `wildshape` part 24 moves the pointer to the window's foot and clicks the Owl's Perception once no
  card is drawn, waiting up to 15 s: the card from part 5's End turn may lie over the Owl's first
  rows, below its row of tabs, or over the switcher, where it came below the header while the Owl's
  sheet was on its way, under the pointer still on the Owl's tab, which holds it; its wants
  unchanged (111, 37 and 8). Each of two scratch builds, made and put back by the builder and made
  again by its break review, failed where it should, at the same check and count both times: the
  strip never handed to the toasts failed `toasts` at T18 at 390 × 844, the results at 76 px, not
  270 (58 of 153 checks), and the results' region without the sheet's side failed `favoriting`'s
  one-column check, the log at about 416 to 864 against the column at 780 (97 of 131). `endturn`
  gains twelve checks, each place worked out in the page from the boxes, the room rule's 158 px and
  the bar's top: in part 2, at 390 on Combat, the card's region 8 px below the turn panel's strip,
  with room for a result above the bar, the strip's heading and "Next:" their own at their centres;
  in part 5, at 390 on Character, 8 px below the sheet's row of tabs; in part 8, at 768 on Combat,
  below the strip, "Next:" and the panel uncovered; in part 9, at 1280, below the sheet's row on its
  side, then, with the window 560 px tall and the sheet scrolled 60 px, Tab onto the header card's
  first control under the card stepping the region below it within a frame, read so that no late
  frame can move it, Shift+Tab's own measure let finish first; the card holding there as focus moves
  onto Undo, and as the mouse, rested 300 ms on its words, presses them, focus going to the page;
  and in part 25, on a phone turned sideways, 844 × 390, toasts on, no horizontal page scroll, the
  card 8 px below the header on Thorin's tab and on Combat, and, with a Longsword hit's result
  waiting, its d20 forced to 15, the results 8 px below the card's foot, the result's foot within
  390 and its Roll damage its own; then, at 390 × 520 on Combat, too short for the card and a result
  below the strip, the card 8 px below the header. Its wants go from 73, 77 (`MIDI=1`) and 73
  (`DND5E6=1`) to 85, 89 and 85, `SKEW=035`'s 5 unchanged, and its time in `lanes.conf` from 859 to
  955 s. `encounters` gains part 4b, a phone at 390 × 560 on Combat with both encounters' tabs, two
  checks at no turn's end: the card's region 8 px below the strip, under the tabs, with room above
  the bar; and, the pane scrolled past the tabs and the strip stuck at its top, the region 8 px
  below it again within a frame. The plan's 390 × 640 left the pane too little to scroll for the
  strip to stick. Its wants go from 37 and 37 to 39 and 39, the `SKEW=050` run reaching the part as
  the main does, and its time from 119 to 106 s; Pip's shots are taken with the pointer moved off
  the card. `toasts` gains T10b, after T10's tail at 390 and 768, the Longsword's hit waiting for
  Alice, two checks at each width: a row's own menu, from a long-press held low on Second Wind's
  name at 390 and a right-click on Breath Weapon's name left of the toast at 768, reaching under the
  toast and its own at the overlap's centre; and the hit points popover, from its tile under the
  waiting toast, hanging over it and its own there; each closed by Escape, the toast still there,
  still waiting, its Roll damage in reach. Its want goes from 153 to 157, and its solo time from 484
  to 511 s. Shots, where `SHOTS` is set: `endturn-sideways-sheet` and `endturn-sideways-combat`,
  light and dark; `toasts-390-menu-over` and `toasts-390-hp-over`, and the same at 768, light; and
  part 25's retaken, as the card now lies below the strip on Combat. The plan's proofs, the six it
  first named made by the lane in place and all of them by its reviews and rounds in scratch builds,
  each put back, failed at the checks they name: the strip never handed to the card at `endturn`
  part 2 and at 4b's first check (4 of 85 and 22 of 39 checks); the scroll listener removed at 4b's
  second (23 of 39); `choice-menu.tsx` back at `z-50` at T10b's menu check at 390; the card's step
  turned off at part 9's step check (34 of 85); its hold dropped at the hold on focus, and, with
  that check only noted, at the press, Undo's click lost, as the suite then pressed Undo; and a
  measure a frame late at the step check (34 of 85). Three passed at first and failed only once
  their checks changed: the sideways rule dropped, at part 25 (80 of 85) once the suite's first fix
  round read the places with a card shown, where a stale read of the Combat place had let it pass;
  the room rule dropped, at the check at 390 × 520 that round added (83 of 85), as no check reached
  that rule before; and the pointer's hold dropped, at the press's check (36 of 85), the focus check
  passing, once the minor round pressed the card's words after a 300 ms rest, where the press had
  been on Undo, whose focus held the card. A frame forced late by a 150 ms busy task left both
  suites passing, as their reading is built for. Two of the reviewer's own, the hit points popover
  back at `z-50` and the results not placed below the card, failed at T10b and at part 25's card and
  result. Batch 20's checks follow its items, with module 0.61.0's stand-in and, where the module's
  part changes what the app shows, against an older one. The hello's rolls, as `companionsaves`,
  `laterdice` and `summons` read their order, end with `transforms`, `gmCreatures`, `asIsTargets`
  and `areaCheck`, and the campaign's stored `rollFeatures`, as `uses`, `midi` and `prompts`' two
  read them, with `gmCreatures`, `asIsTargets` and `areaCheck`; the stand-in module is 0.61.0, and
  `summons` part 1 reads the app's answer's `transforms` 2, `inFoundry` 2, `featureSlots` 2 and
  `heldAt` 1. Item 150: `summons` part 11 names the Riding Horse, and `uses`' Shape of the Wolf its
  Wolf. Item 135: `summons` part 9, at the Gamemaster's seat, lists Conjure Animals' six Beasts at
  the 3rd, one `summonCreatures` row asked from the seat, chooses the Wolf, its × "Clear", and casts
  it, the tray saying "you place 2 × Wolf in Foundry", the player's table view holding the cast
  among the Gamemaster's rolls as Thorin and no listing of creatures; part 10b lists Polymorph's
  seven Beasts there, its row "Or leave it to Foundry.", and part 12, under `MIDI=1`, Midi's
  Polymorph, with Cast there. Item 174 and its later parts: part 8, the 2024 Conjure Animals'
  finishing line at both seats and the tray's; part 8b, its save while Thorin concentrates on it,
  cast at the 4th, `heldAt` 4, opened in a fight with Gorrak, its picker saying "As cast at the 4th
  level · no slot spent" with no slot row, used at no one with no slot spent and no concentration
  begun again, its chip bright with "Turn off Cast with no slots left" on and every slot spent, and
  with module 0.58.0 its picker's slot row and a slot spent; and in `uses`, Vine Lash, a homebrew
  spell of a kind no dnd5e release has, with Cast and "Gamemaster finishes", its picker's slot row,
  "Choose who to cast it at. Up to 1 at 1st level." and its finishing line, cast as it is at the
  goblin with a 1st spent, its card naming the goblin, and "You finish" on the Gamemaster's page.
  Item 144: Font of Magic's "Regains a spell slot" and its Slot to regain, the 1st full for 2, the
  2nd chosen for 3, the 3rd and 4th greyed at 5 and 6 with 4 points left, the 2nd given back for 3,
  and with 1 point left every level greyed, none chosen and Use held. Item 139: the switch under
  Send to the table with its hint, disabled with Send off; on, Bless asking "Cast with a 2nd-level
  spell slot?", Escape keeping the picker and its choice; every slot spent, Bless's Cast and
  Fireball's save greyed and sending nothing, Fireball's damage still going on its own, Chromatic
  Orb's attack rolled on the phone, and Spirit Guardians' save each turn bright and sent; the hint
  naming Thorin at the Gamemaster's page; and `alone` part 1 reading the new switch in the cog's
  order, after Damage on its own, its want unchanged. Item 175: Fireball's picker's line above its
  list at both seats. `uses SKEW=059`, a new run against module 0.59.0, its line in `e2e/skew.conf`,
  finds none of these but the switch, the app's alone, and Shape of the Wolf's tray naming no
  creature. Item 181: in part 8b, with Damage on its own on, the held save's damage chip asking
  nothing and naming no slot, the game rolling the 4th's 4d8, 24 with Alice's d8s at sixes, its card
  naming the 4th with nothing spent, no slot spent and Thorin's concentration the same one, the
  world's save part growing a d8 a level above the 3rd, as the 2024 spell's does, and labelled as
  dnd5e labels it, so that its row has a damage chip; and with module 0.58.0, its picker's At level
  chips, rolled at the preset 3rd with nothing spent. Their wants: `uses` from 196, 194 (`MIDI=1`)
  and 141 (`SKEW=042`) to 220, 218 and 142, and `SKEW=059`'s 213; `summons` from 68, 59 (`MIDI=1`),
  68 (`DND5E6=1`), 6 (`SKEW=053`), 38 (`SKEW=057`) and 57 (`SKEW=058`) to 80, 70, 79, 6, 38 and 62;
  their times in `lanes.conf` from 637 to 1041 s and from 331 to 419 s, the sums of their runs in
  two lanes passes, `uses` beside `companions` and `endturn` and `summons` beside `laterdice` and
  `links`. Shots, where `SHOTS` is set: `summons-held-picker` and `summons-held-row` (part 8b) and
  `summons-gm-creature` and `summons-gm-chosen` (part 9's seat), light and dark at 1280, with part
  8's `summons-lost-picker` and `summons-lost-tray` retaken; and `phone-font-of-magic`,
  `phone-cast-off-switch`, `phone-slot-confirm`, `phone-no-slots-left`, `phone-vine-lash-picker`,
  `phone-vine-lash-tray`, `gm-cast-off-hint` and `gm-area-line`, each with its `-midi` and
  `-skew059` copies but `phone-vine-lash-tray`, which has no `-skew059`, as module 0.59.0 gives Vine
  Lash no Cast, and `phone-fireball-picker` with its `-midi` and `-skew042` retaken and a new
  `-skew059`. Proofs: the plan's 22, each made once in a scratch build of its commit, run alone at
  its want with `RETRY` off, and put back, with two of the lane's own, failed at the checks they
  name or at a wait in that check's step: in `uses`, of 220, `featureScaling` as before, a 1st given
  back for 2 (198); `slotBack.costs` dropped by the app's schema (197); the first choice the lowest
  payable level (197); Q3's ask not gated on the switch (202), bypassed (203) and with focus on Cast
  (203); the greying not gated on `consumesSlot` (209); the attack greyed, its roll doing nothing
  (208); the free damage path left out (207); the module marking at format 2 only the kinds it
  marked before (211); the app's server refusing picks on a marked use (213); the area line not
  drawn (6) and, under `SKEW=059`, drawn without `areaCheck` (6 of 213); and `form` not sent (188);
  in `summons`, at commit 6, `choosesCreatures` not widened (53 of 74), the module's refusal of `by`
  `"gm"` put back (54 of 74), `gmRollsOf` without its `summonCreatures` exclusion (57 of 74) and the
  Gamemaster's × kept as "Let your Gamemaster choose" (55 of 74); Q12's line not drawn (36 of 79,
  and 36 of 61 under `SKEW=058`); `heldAt` not answered, caught first at part 1's check (0 of 79)
  and, with that term dropped, at 8b's send (39 of 79), the lane's own; a held part made with a slot
  (40 of 79); and concentration begun again, which passed until a ninth commit, folded into the
  seventh, gave the held save its spell's duration, then failed at 8b's check (40 of 79), as did,
  the lane's own, under `MIDI=1`, the module's `preBeginConcentrating` refusal left off (40 of 69).
  Item 181's, the module rolling a held part's damage at the spell's own level, failed at 8b's new
  check (41 of 80). At the landing's head its verifier made four more, each caught: item 139's and
  item 174's in the app by `uses` (206 and 212 of 220), and item 181's in the module and in the app
  by `summons` (41 of 80 each). Batch 17's: the seed gains a third player, Carol (`e2e-carol`), with
  a session of their own, and `world-030.mjs` signs Carol's cookie, `CAROL`, beside `ALICE` and
  `BOB`; `wildshape`, which inserted a Carol of its own, takes the seed's. `guests`, new, plays a
  loan end to end through the module as it stands, in the stand-in Foundry, with two players'
  browsers and the Gamemaster's: Alice, the Gamemaster, sets up Erebor, Bob plays Thorin and, from
  G9, Balin, and Carol plays Vex, with dice fixed at sixes and dishes on, so that Thorin's cog
  offers Bob the cookbook. In G1 the Gamemaster lends Thorin to Carol: the form, shot at 390 and
  1280, offers one choice, "Carol as Vex", checked, and the toast, "Played by Carol" and focus on
  Take back follow, one loan kept. In G2 Carol finds Thorin after Vex in their list, with the pill
  and Give back and no Delete. In G3 Carol switches by the strip to Thorin's own sheet, focus on the
  link back, and finds Give back in Thorin's cog and no cookbook, which is never read; the strip and
  pill are shot at 390 and at 360 with a longer name, "Thorin Oakenshield", for the fit. In G4 a
  Perception check Carol makes there is made in Foundry as Bob's, its row under the loan; a whisper
  to Bob shows on Carol's Thorin page, Carol's chat read is the loan's own, at 390 the roll's toast
  starts below the strip, not over it, and Vex counts as at the table with only Thorin's page open.
  In G5 a save asked of Thorin shows on Vex's strip, tinted, said once and nothing as the page is
  drawn anew, then Thorin's turn, said alone, and Thorin counts as at the table with only Vex's page
  open. In G6 Bob sees the line on Thorin's page, shot, in its cog and in Bob's list, and Delete's
  sentence on the loan, cancelled; Alice, neither Thorin's player nor its guest, finds its page and
  table not found. In G7 Bob takes Thorin back from that list with Carol's roll held on its way,
  which is dropped and never made; the roll made before is kept, its `loanId` cleared, the loan's
  end is written as Bob's, Carol's Thorin page says who took it back, shot, and Vex's page is told.
  In G8 the Gamemaster lends Thorin again and takes it back on a phone, the confirm and the toast at
  390, and Carol's page says the Gamemaster took it. In G9 Bob's Balin is lent to Carol too, so that
  Carol holds two loans; Carol gives Thorin back from its cog, which ends Thorin's loan alone and
  writes no end, then Balin from their list. In G10 the all-campaigns list says who plays Thorin to
  a screen reader; in G11 Carol, removed, finds the Thorin page and its table not found; and G12
  finds no page errors anywhere. One run, its want 57: `regress.sh` lists it, and `lanes.conf` gives
  it 100 s, `times.tsv`'s figure for its run on a fresh build, off the `solo` line. Each of four
  proofs, made once in a scratch build and put back when the suite had 48 checks, failed at the
  check it names: `holdCommand` writing no `loanId` at G4's row, the take back's `loanEndSteps`
  removed at G7's made roll, `noteTableOpen` noting only the seat's own character at G5's
  `tableSeenAt`, and the strip's live line speaking on its first draw at G5's said-once; the suite's
  first fix round added four more, failing at G4's Vex, G5's turn, G6's Alice and G9's Balin.
  Screenshots and their manifest go to `SHOTS`: what the batch tints, in both themes, and the roll's
  toast and the Gamemaster's at 390. `help` lists Lending a character and says ten sections where it
  said nine, its wants unchanged (30, 4 and 4), and shoots the section at 390, at a player's seat
  and at the Gamemaster's, for the owner's read of its words; `cookbook`'s comment on a long
  player's name says the row's chip and buttons go onto a line of their own. `e2e/README.md` counts
  64 suites and 152 runs, where in v0.60.0 it counted 63 and 150, as `guests` adds a suite and a run
  and `uses SKEW=059` a run; thirty-three suites that load `world-030.mjs`'s world and eleven its
  scenes, where it counted thirty-two and ten; and three users in the seed. (app, items 107, 135,
  139, 144, 147, 148, 150, 174, 175 and 181)
- **Jest tests.** `src/utils/toast-place.test.ts`, new, takes the placement rules' cases from the
  rolling feature's `roll-toasts.test.ts`, where the toasts start (U24, U26) and what has keyboard
  focus under them (U27), and adds U28, the floor: the table's bar's top where it lies along a
  phone's foot within the window, else the window's height; U29, a start that counts only with room
  for the card and one result, which never falls through to the next element; and U30, the card's
  and the results' starts as tables, among them a window wider than tall at 900 × 480 and
  900 × 500, and one taller than wide under 500 px high; with rows in U26 for the floor and the
  room below the first toast, and in U27 for focus in the other toast area, the turn's card's Undo.
  `src/hooks/use-toast-place.test.tsx`, new, pins the hand-up: the shown pane's row of tabs and its
  prompts handed up and taken back as it's hidden, and the place of a pane shown as another is
  hidden kept, in one render or after it. In `turn-toast.test.tsx`, four cases: the card below the
  sheet's tabs, else the strip with room, else the header, before any card shows; the page's scroll
  heard only while a strip is given; the step below a control with keyboard focus, where a result
  fits below it above the bar, the card in a wrapper as wide; and the hold while focus is in the
  card or the pointer on it, until both leave. In `roll-toasts.test.tsx`, the results below the
  strip on a phone's Combat tab, watched and measured again within a frame as its pane scrolls, and
  below the header where it leaves no room; their region's class from 1024 px (C8); and their step
  held back where the first toast has no room above the bar, and made once the bar, moved, leaves
  room. `game-table.endturn.integration.test.tsx` starts the card below the header on a wide screen,
  not the strip in the column, and the card and the results below the strip on a phone's Combat tab,
  or below the header where it leaves no room, and its wide-screen case finds both toasts in one
  column; `game-table.companions.integration.test.tsx` starts the card below the shown pane's row of
  tabs, not a hidden companion's, and below the game's prompts under it while it asks any; and
  `game-table.loans.integration.test.tsx` finds the turn's card of a lent character at 169 px, below
  the row of tabs, where it was at 125, below the Also playing strip; the roll results were at 169
  there already, and 125 on Combat. A case that needs a window taller than jsdom's 768 px sets it to
  844 and puts it back after. Each of the seven menus' tests that opens it pins its class,
  `z-[100002]`: `roll-menu.test.tsx`, `uses-button.test.tsx`, `hit-points-menu.test.tsx`,
  `hit-dice.test.tsx`, `wild-shape.test.tsx`, `inventory-tab.test.tsx` and
  `description-link.test.tsx`. U27's case for focus in a row's menu goes, as its row for the cog's
  settings pins what a raised menu takes, and C25's in `roll-toasts.test.tsx` gives way to focus in
  something drawn under the toasts at a z-index of its own, as the combat tracker's sticky header
  is, their region's z-index read and not the log's. Batch 20's: `slots.integration.test.tsx`, new
  in the sheet feature's `__tests__/`, plays Font of Magic's slot from its row to what is sent, each
  level with its cost, and none chosen with Use held where the points pay for no level (item 144);
  and the switch, greying the Save and Cast of spells with no slot left and sending a spell's damage
  on its own with nothing spent, a concentration spell's damage bright while the character holds it
  and greyed while they hold another, and Mirror Image asked before its 3rd is spent, Back keeping
  the picker (item 139). `use-cast-off.test.ts`, new, pins the switch as the device keeps it, off
  until turned on, the player's and the Gamemaster's apart; `use-slot-confirm.test.ts`, new, a pick
  of a higher slot held with its words while the switch is on, sent once on its verb, nothing on
  Back; and `action-chips/utils.test.ts`, new, why a chip can't be used, "No slots left" among them.
  In the use picker's `utils.test.ts`: a slot given back's row and chips, `raisedSlot` and
  `raisedWords`, `finishLine`, the targets of a use finished in Foundry with `asIsTargets`,
  `heldLine` and a held part's choices and level, `areaCheckLine` at both seats and where it isn't
  said, the Gamemaster's creature rows, a set transformation's presets and picks, and
  `aloneChoicesOf` and `aloneSelection` naming no slot for a held part (item 181); in
  `use-picker.test.tsx`, the picker drawing each; in the action entry's `utils.test.ts` and
  `action-entry.test.tsx`, "Gamemaster finishes", "You finish" and "Regains a spell slot", and the
  rows and chips the switch greys; in `checks.test.ts`, a slot given back checked, a use finished in
  Foundry at its targets, and a held part's damage on its own taken with no slot; the schemas'
  `slotBack`, `set`, `form` and `heldAt`, and the hello's `gmCreatures`, `asIsTargets` and
  `areaCheck`; the features answer's `inFoundry` 2, `featureSlots` 2, `transforms` 2 and `heldAt` 1,
  in `route.test.ts` and the routes golden; `table.test.ts`, the Gamemaster's listings left out of a
  player's page and the table's `areaCheck` for Help; Help's Areas., its switch and its module line;
  the tray's words for a use finished from its card and a transformation's creature; the slim sheet
  and favorites keeping `heldAt`; and the storage golden's two new keys, `sending-stone:cast-off`
  and `sending-stone:cast-off:gm`. The together tests pin where two of the batch's areas meet: a
  spell finished from its card, every slot spent and the switch on, its Cast greyed, its row saying
  both "No slots left" and "Gamemaster finishes", and its picker still saying who finishes it, and
  with only a higher slot left asking first; a held part used at once with the switch on, every slot
  spent or a higher one left; a held part counted at the level held, every slot spent and none
  chosen; a held area part saying its level above its list, the list still saying who can check the
  area; and no area line for a transformation cast as it is. Batch 17's: `src/db/loans.test.ts`,
  `src/db/taken.test.ts` and `src/utils/loans.test.ts`, new, pin the loans: a lend made in one
  transaction, checked against the Gamemaster's own campaign, each of its writes as it ran; each
  take back and the give back ending only the loan its page showed; every end detaching the rows
  Foundry has fetched and dropping the rest; a guest's seat through their own character in the
  campaign, and no further; a guest's row sent under its loan, refused once the loan has gone, by
  the foreign key Postgres names (`goneKey`); whom Lend offers, never the Gamemaster; and the
  strip's links, in order, with their news. Cases in the `seats`, `characters`, `campaigns`,
  `commands`, `roll-requests` and `table` tests of `src/db/` and in the characters' actions pin each
  seat's view of its loans and the ends that deleting a character, its player choosing another and
  removing a player write; the table route's guest case answers the lent character's view, then 404
  once the loan has gone. `lend-form.test.tsx`, `lend-character.test.tsx`,
  `take-back-character.test.tsx` and `campaign-card/utils.test.ts`, new, pin the Gamemaster's form,
  a sheet on a phone, its words, its one choice chosen already, Lend described by the player chosen,
  the refusal it keeps open on and focus after it; Lend and Take back, each under the id the other
  takes after it, Take back sending the loan it was drawn for, their toasts and where focus goes;
  and which of the two a row draws. Cases in the campaign card's, `campaign-order`'s,
  `seat-avatars`', `page-toast`'s and `confirm-dialog`'s tests and in the campaigns' actions and
  `src/db/campaigns.test.ts` pin the rows' loans, read in one query, a row lent anew drawing a new
  Take back keyed by its loan, a player whose own character is lent out still offered, Remove's
  words, the screen-reader words of the all-campaigns list, the toast's width and `ConfirmDialog`'s
  `aria-haspopup`; and the campaigns page's case lends a character and takes one back from the
  campaign's card, each action sent the ids it acts on. `also-playing.test.tsx`,
  `loan-confirm.test.tsx`, `taken-back.test.tsx`, `src/features/loans/utils.test.ts` and
  `character-list/utils.test.ts`, new, pin the strip, its links' words and news, their fades, focus
  on the link back after a switch, and its live line, which says each piece once, nothing as the
  page first draws it, and clears 6 s after it speaks, its timer starting again for a new sentence;
  Give back's confirm, Cancel focused; the taken-back page, its words by who took it back, its
  heading focused and the way back; and the guest's list in its order.
  `game-table.loans.integration.test.tsx`, new, draws the table at a guest's seat: the pill and no
  Delete, the strip with the toasts below it, the cog's Give back, and focus back to its opener once
  the confirm closes, or to the cog where the no-sheet view went with it, each case starting with no
  server as `fetch`. Cases in the character page's, the party page's and the characters page's
  tests, `sheet-settings.test.tsx`, `character-list.test.tsx`, `game-table-skeleton.test.tsx`, the
  characters' actions and `page-loading.integration.test.tsx` pin the pages on the guest's seat, the
  cog's loan slot, the lent rows with Give back, the skeleton's pill and the strip's room, and
  `giveBackAndLeave`; and `character-pane.creature.integration.test.tsx` has Give back in the cog of
  the character's own pane alone, not a creature's. `lent-out-note.test.tsx`, new, pins the absent
  player's line, a status, and Take back described by it; cases in
  `src/features/loans/utils.test.ts`, `loan-confirm.test.tsx`, `character-list.test.tsx`,
  `character-list/utils.test.ts`, the characters' actions, the character page's and the characters
  page's tests, `game-table/utils.test.ts`, `focus-beside.test.ts` and
  `page-loading.integration.test.tsx` pin Take back's and Delete's words, the list's strip and focus
  after it, `takeBackAction` refusing what isn't an id after the signed-in user and before any loan
  is read, and `firstPanel`; and the loans integration file draws the table at the absent player's
  own seat: the line first among the notices, before Not connected (after the Also playing strip
  where its player holds a loan too), the cog's Take back, one confirm for both holding the loan it
  was opened with, the view read again once it's done, focus to the panel under the notices, and one
  Take back where the sheet hasn't arrived. The list's Take back and Give back cases each resolve
  the action themselves, so that the list drawn again while it's under way is read as such. Help's
  `constants`, `utils` and `help-panel` tests pin Lending a character's words and its place, before
  Signing in and out, the Gamemaster's words on In Foundry at that seat alone, never Owner at a
  player's, the panel reaching them by its seat, and its ten sections. The routes golden's world
  gains the loans' two tables, empty, and its snapshot changes on purpose, entry by entry, each
  gaining the loans' reads its commit added, and nothing else in it moves: a player's whole table
  read, made once the 204 check finds a change, reads its seat's loans (`seatLoans`, one
  `characterLoan.findMany`) whether or not it has one, as "table GET, player" shows, and up to two
  more reads, of its links' open saves and dice asks, where it has links; and a guest's seat, read
  before that check on every poll, reads its loan (`heldLoan`) once its own lookup finds no
  character. Five route suites mock `@/db/loans` beside `@/db/characters`: the rolls, roll, texts
  and table routes' tests and `notes-routes-access`. Four other test files change only their
  fixtures for the loans: the `campaigns.foundry` and `party` tests of `src/db/`, no character lent
  to or by its player; `campaign-row.test.tsx`, none of its seats lent; and
  `character-list-skeleton.test.tsx`, none held, with the list's Give back and Take back.
  `askedWords`' case moves with it from the companions' `utils.test.ts` to
  `src/utils/ask-words.test.ts`, and the node test kit, `src/utils/test-utils-node.ts`, gains
  `queriesMade`, every query a case made, which the rows' one-query case reads. In all, 462 suites
  and 12,602 tests, where v0.60.0 had 442 and 11,963, batch 17 left 456 and 12,293, and batch 19 458
  and 12,332. (app, items 107, 135, 139, 144, 147, 148, 150, 174, 175 and 181)
- **The module harness.** `area-check.mjs`, a new harness, runs in four runs, `X=1 SLIM_CHECK=1`,
  `MIDI=1 SLIM_CHECK=1`, `X=1 DND5E6=1 SLIM_CHECK=1` and `MIDI=1 DND5E6=1`, at 15, 21, 15 and 20
  checks (item 175): Place area on the card of an area use or area attack from the app, in place of
  dnd5e's Place Measured Template or beside Midi-QOL's where the card keeps it, every preview of an
  area with several placed; who it catches written on the card, any part of a token's space
  counting, each pick in it, outside it or elsewhere, with Select those inside and Place again, a
  moved area checked again, and a token in two overlapping areas in both; under Midi-QOL with Auto
  Target on, offered once the damage is rolled, the targets put back after; none on a card used as
  it is, nor for an area Midi places around the caster; and the hello's rolls ending with
  `areaCheck`. `in-foundry.mjs` gains F16 to F25 (item 174 and its later parts): a spell's activity
  of any kind marked at format 2, by its structure, dnd5e's own and another module's, and the 0.58.0
  marks byte for byte at 1; a marked use posted through dnd5e's own use with nothing chosen, at the
  player's targets, and under Midi-QOL set as the Gamemaster's while it's used; and a held part,
  with `heldAt` and `consumesSlot` false, used at the level held, spending no slot and beginning no
  concentration, the level read from the concentration effect or the casting's card. Its four runs
  go from 20, 20, 20 and 19 checks to 37, 41, 37 and 40, and `enchant`'s two from 38 and 24 to 39
  and 25, Spirit Edge's held row. `transforms.mjs` extends T1, T2 and T3 and gains T10 (items 150
  and 135): `set` and `form` at format 2 and neither at 1, sent again on a heartbeat's answer that
  moves between them, and the Gamemaster's listing and choice of a transformation's creature; and
  `summons.mjs` U29, the Gamemaster's listing of a summoning's creatures answered and its choice
  taken, U24 losing its Gamemaster's row. `feature-slots.mjs` gains S13 to S16 (item 144):
  `slotBack`'s levels and costs, read from the activity; the slot given back at the level chosen,
  its Sorcery Points scaled to it, a level not offered refused "slot" and too few points "consume",
  exactly the 5 the 4th costs taken; and a higher slot's cost checked scaled. Its four runs go from
  14, 14, 14 and 13 to 18, 18, 18 and 17. `targets.mjs` gains T176a to T176f (item 176): under dnd5e
  6 without Midi-QOL, a use's card, its attack roll and the damage rolled later naming the player's
  picks in order, a target with no token as `token: null`, and nothing written under dnd5e 5; its
  `X=1 SLIM_CHECK=1` and `X=1 DND5E6=1 SLIM_CHECK=1` runs go from 13 to 14. `alone.mjs` gains cases
  15, "A held spell's later part", its damage on its own planned and rolled at the level held, no
  slot spent or concentration begun with Spend on, and its card's "nothing spent", and 16, "Never
  held", a cantrip and the copy of a spell an item casts (item 181); its `X=1` run goes from 30 to
  32, `MIDI=1` from 32 to 34 and `X=1 DND5E6=1` from 30 to 32. dnd5e's activity stand-in gains
  dnd5e's Place Measured Template on the card of an activity with a template type, an attack's and a
  damage roll's `system.targets` under dnd5e 6, and the concentration effect holding the scaling
  it's begun with (`activity5e.mjs`); Midi-QOL's, `midi.retargetsArea`, which supposes Auto Target
  targeting those in an area placed from Place area (`midi-fake.mjs`); the app's slim expansion's
  action keys, `heldAt` after `consumesSlot` (`slim-expand.mjs`); and dnd5e's transformation, its
  card's buttons other than Transform hidden as any activity's are (`transform5e.mjs`). The hello's
  key order, in ten lines across seven harnesses, now ends `transforms`, `gmCreatures`,
  `asIsTargets`, `areaCheck`. `test/README.md` and `CLAUDE.md` count 59 harnesses and 148 runs,
  where they counted 58 and 144. The import guard puts the new `held-at.mjs` in the Ground layer and
  `area-check.mjs` in the Commands layer (`test/import-layers.mjs`): the module's 94 scripts, 92 in
  v0.60.0, still stand in seven layers with no loop among their imports. `npm test` passed 3,908
  checks at 147571f, where main passed 3,727, every run exit 0. (module, items 135, 144, 150, 174,
  175, 176 and 181)
- **A migration.** `20261211090000_character_loans` adds the loans: `character_loan`, a character
  its Gamemaster lent, one at a time, held through the guest's own character in the campaign, with
  the guest's own place in its chat and typed-dice switch; `character_loan_end`, who took a
  character back from whom, for the guest's page to say so; and `roll_request.loanId`, the loan a
  guest's roll was sent under, so that its end drops the rows still waiting. A loan goes with its
  campaign or either character, and its rows waiting with it. It is `prisma migrate diff`'s, and the
  same diff run after it is empty. (app, item 107)
- **Refactors.** The toasts' placement rules, `TOAST_GAP`, `toastTop`, `belowTurn`, `FOCUS_RING`,
  `keyboardFocusUnder`, `clearOfFocus` and the helpers they read, move from the rolling feature's
  `roll-toasts.ts` to `src/utils/toast-place.ts`, and `useToastTop` and `useClearOfFocus` from its
  hooks to `src/hooks/`, as the turn's card and the roll results share them; the card no longer
  imports the rolling feature's own hook, and the rest of `roll-toasts.ts`, the toasts' own
  bookkeeping, stays. The move alone changed nothing, and the new rules join them there. Beside
  them, new: `ToastPlace` and `SheetPlace` in `src/types/toasts.ts`; `TOASTS_BESIDE`, the padding
  that keeps both toasts to the sheet's side from 1024 px, in `src/constants/toasts.ts`, where the
  card had it as a class of its own; `ToastPlaceContext`, `useToastPlace` and `useHandSheetPlace` in
  `src/hooks/use-toast-place.ts`, by which the shown pane hands up its row of tabs and prompts and
  the roll results read the strip and the bar; and the table's `useToastShare`, which holds them all
  and gives the turn's card its place. Batch 17's, which change nothing at the table: the character
  chooser's boxes, `CHOOSER_CHOICES` and `CHOOSER_OPTION`, move unchanged to
  `src/constants/choosers.ts`, as the lend form draws them too; `GM_PILL` to
  `src/constants/pills.ts`, as the characters list draws the Lent pill in its look too; `askedWords`
  to `src/utils/ask-words.ts`, beside `askTitle`, as a lent character's link says what it's asked
  for in the companion ask notice's words; the creature switcher's fades, how they're measured and
  drawn, to `useRowFades` (`src/hooks/use-row-fades.ts`) and `EdgeFades`
  (`src/components/edge-fades/`), shared with the Also playing strip; the characters list's card
  classes, `CHARACTER_CARD` and `CHARACTER_CARD_ROW`, shared with a lent row; `firstPanel`
  (`src/utils/focus-beside.ts`), the panel under the notices, where a dismissed Wild Shape banner
  and a Take back send focus; the all-campaigns list's seats are one named type, `Seats`; and
  ESLint's naming rule allows the loans' compound key, `characterId_guestCharacterId`, as it does a
  journal note's. (app, items 107 and 147)
- **Docs for v0.61.** README.md's supported-versions table gains v0.61.0: what the app uses module
  0.61.0 for, a transformation's creature named in the tray, the Gamemaster's choice of a creature,
  a slot given back at the level chosen, any spell the app can't use cast from here and finished
  from its card, a concentration spell's later parts and their damage on its own free at the level
  held, Place area, and dnd5e 6's cards naming the player's targets; and what an older module does
  instead; and its Tested line gains module 0.59.0, which `uses SKEW=059` runs against.
  Batch 19's plans in `docs/plans/batch-19/` are made true where the build differs from them, each
  change with a line saying it was changed to match the build: the shapes the rules and the table
  share written as `type` aliases, where `toasts.md` showed `interface`s; both start rules asking
  `startWithRoom`, which carries the owner's answer for a phone turned sideways, so that on Combat
  the results keep today's place too, with U30's rows as built and one taller than wide from the fix
  round; `favoriting`'s part at 1280 scrolling Stealth's roll, where `toasts.md` said the
  Longsword's; `wildshape`'s part 24 moving the pointer to the window's foot before its wait; the
  cases the toasts lane's round for minor points added, which `toasts.md` didn't list, the
  companions integration case among them, and the ten faults they pin; Jest's counts as built; the
  raise's comment on two lines in two of the seven, where `layers.md` said one; the README's check 4
  at today's place on the character's tab too, and its six checks as ROADMAP.md now holds them; each
  lane's fix round and round for minor points, with its reviewer's proofs; the card's and the
  results' heights as the e2e measured them, and the strip's foot on a phone turned sideways, beside
  the room rule's 158 px, in the README and `e2e.md`; the two landings, and the wide shots looked
  at, `favoriting`'s showing no result or card; the final checks, 150 of the 151 runs at their
  wants; and three found items, numbered from 178. The lanes had written their builds into their
  plans as they went: in the README, by `layers`, C25's case replaced and its bullet under Jest, and
  by `toasts`, the card's hold among the items found and the No sheet point's last two sentences;
  `layers.md`'s C25 case, replaced where it was to be deleted, and `toasts.md`'s overlap with it;
  `toasts.md`'s risks of what comes under the card while it holds and of a companion's tab chosen
  for the first time; and much of `e2e.md`. A line in each names what the lanes wrote. `e2e.md`
  gains `lanes.conf`'s times, its proofs as made, three of which passed at first until the fix round
  and the round for minor points made them fail, and its size as built, about 600 lines and eight
  new shots. The table's comment on its header says the toasts start below it only where nothing
  under it takes them, as `resultsStart` and `cardStart` say, as do five older comments on it that
  the batch had left untrue, in `CharacterPaneProps`, `TableHeader`, `RollToasts`, `CompanionPane`
  and `CreatureSheets`; and the toasts' own comment and `overToasts`' JSDoc name the sheet's menus,
  popovers and tips, raised, among what lies over them. `e2e/README.md`'s moments the suites had
  wrong under load gain one, the turn's card's region read in a task after the page's own measure,
  in `endturn` part 9 and `encounters` 4b, with part 9's Shift+Tab measure let finish before Tab and
  its pointer rested 300 ms before its press. Its known load races are three, as it lists
  `companions`' tap on a creature's tab, lost as its page hydrates (item 167), which the batch's
  final checks met under `MIDI=1`. Batch 20's plans in `docs/plans/batch-20/` keep the planner's
  text, with lines that begin "Changed on 2026-12-17 to match the build": the lanes as they were
  built, `cast`'s app part beside `slots`' and `area`'s on `slots`' landing after `cast`'s, item 181
  added, and the together tests and the e2e lane on top; item 181 in the README, with the owner's
  answer, and in `cast.md`, whose risk that damage on its own of a held part isn't rolled at the
  level held it fixes; each lane's departures from its plan; the restack's nine notes, among them
  that the plan's cites are as at c0b774e, that batch 19 merged as c2ce192 before the plan landed,
  and the module version the batch was to ship as; the README's eight drafted checks as ROADMAP.md
  now holds them, and a ninth for item 181; and the found items, numbered from 182, with the dnd5e 6
  roll-type item at 183. The lanes had written into their plans as they built: `cast`, 162 lines of
  `cast.md` in c369a6a, the module's reviews' fixes, and its app part's in cbe0194 and 247861a;
  `slots`, `slots.md` and a line of `e2e.md` in cdb2c37; `area`, `area.md` in f18546d; and `seats`,
  `seats.md` in 9d6f5d9. A line in each names what the lanes wrote. Three comments the batch had
  left untrue now say what module 0.61.0 adds: `FEATURES`' JSDoc, `inFoundry` at 2 for any spell's
  activity the app can't use itself; `rowNotes`', a slot given back; and `regress.sh`'s on the
  `summons` runs, the Gamemaster's seat offering Choose… from module 0.61.0, as the suite's own
  header says. The together lane's `areaCheckLine` JSDoc names Midi-QOL's Place Measured Template
  beside dnd5e's, which a card used as it is keeps. The module's documents follow the build:
  PROTOCOL.md gains ten entries under "Additions within protocol 2", each "Module 0.61.0", and 38
  places marked "Since module 0.61.0", among them `heldAt`, `slotBack`, `set` and `form`, the
  Gamemaster's listing, Place area, and dnd5e 6's `system.targets`, its protocol staying 2;
  README.md's bullets for set creatures, the Gamemaster's listing, Place area, dnd5e 6's targets,
  `slotBack`, items with several activities and Finished in Foundry, and its Layout's rows for
  `held-at.mjs` and `area-check.mjs`, new, and for `sheet-transform.mjs`, `sheet-rolls.mjs`,
  `in-foundry.mjs`, `feature-slots.mjs`, `command-uses.mjs`, `command-summon.mjs` and
  `command-alone.mjs`; CLAUDE.md's words for layers 1 and 6; and its and `test/README.md`'s count,
  59 harnesses and 148 runs, with `test/README.md`'s rows for `activity5e.mjs` and `midi-fake.mjs`.
  Batch 17's plans in `docs/plans/batch-17/` are made true where the build differs from them, each
  change with a line saying it was changed to match the build: the lend form's lead, `lend.md`'s,
  where the README's design quoted the prototype's, and, with the form's refusal, among the words
  the owner hasn't seen, read on the pull request on their word; the guest's journal, where the
  README's design gave them its recipe book too; "Also playing" on an offer's right where both fit,
  else under it; a campaign row's chips and buttons on a line of their own; `lentTo` naming the
  guest by account alone; every `ConfirmDialog` button saying it opens a dialog, where `lend.md`
  said every confirm's; the strip's live line cleared 6 s after it speaks, and the creature
  switcher's fades shared with it; the taken-back page's heading focused; focus after Give back from
  the lent page left to the navigation (item 173); Give back under why there's no sheet too, and
  Take back not repeated there at the absent player's own seat; the notices reading `lentTo` from
  their view, and the loans integration file checking the line first among the notices, before Not
  connected, as the Gamemaster's note never shows beside it; Help's three sentences as built, and
  `help-e2e.mjs` shooting the section at 390 at a player's seat and at the Gamemaster's; Jest's
  counts as built, and the five route suites that mock `@/db/loans`' `heldLoan`, where `loans.md`
  expected them to hold as they were; the strip's queries as built, `seatLoans`' one at every
  player's whole table read, where a risk in `loans.md` said they ran only where there are loans;
  the README's checks 2 and 6 as built, and in its e2e lines only Bob's take back holding a roll on
  its way; `guests`' two players' browsers and the Gamemaster's, where `e2e.md` said three players';
  and `wildshape` taking the seed's Carol, which neither `e2e.md` nor `lend.md`'s risk for the
  existing suites' rows planned. `e2e.md` was made true with the suite as it landed: in its commit,
  its world with Balin, the parts' rows, the proofs, the shots, and the runs its load risk asked
  for, which a line after the table now names where they had no line of their own; then G6's row
  with Delete's sentence and Bob's cookbook; G1's, G3's and G8's rows with checks they left out; the
  fifteen pages its load risk says the suite opens, where it said four browsers'; the four of a
  loan's ends the suite drives, where it said every way; the 22 shots it takes, many mid-part, where
  it said at each part's end; its proofs in the past tense; and the want of 57, `lanes.conf`'s 100 s
  and the eleven suites `e2e/README.md` says load scenes, each with its line. The plans name Alice,
  Bob and Carol where they said he or she, and call Thorin it. `e2e/README.md`'s counts and seed are
  in End-to-end checks above, and Help's new section in Features. Batch 20 was tagged v0.61.0 on
  2026-12-19, with batches 17 and 19 released under it, as until v1.0 there are no empty module
  releases, on the owner's word of 2026-12-21: what named its release otherwise in the app's code,
  tests and documents names v0.61.0, and the plans that named it otherwise or planned an empty
  v0.61.0, batch 17's and 19's READMEs and seven of batch 20's, keep their text, each with a line
  that begins "Changed on 2026-12-21 to match the release". (app and module, items 107, 135, 139,
  144, 147, 148, 150, 174, 175, 176 and 181)
- **ROADMAP kept current.** ROADMAP.md's opening gains the owner's rule of 2026-12-21: until v1.0
  the module is tagged only for a release that changes it, and app-only work is listed under the
  next module version. Its Released line names module v0.61.0 first, then v0.60.0, whose section
  reads as released on 2026-12-10, still to check at the table. It gains a v0.61 section, released
  on 2026-12-19 and to check at the table, with two lists of checks, each numbered on its own. Batch
  17's six, each of item 107 and written for module 0.60.0, as batch 17 changed none of the module's
  files: Foundry's card for a guest's roll carrying its own player's name; a save asked of a lent
  character under Midi-QOL waiting for its guest with only their own character's page open, answered
  on the lent character's page, reached by the strip on their own; the Gamemaster's Lend and Take
  back, the form a sheet on a phone, its toasts and rows fitting one, and Take back, as each button
  that asks through the same confirm, said to open a dialog; the absent player's line and Take back,
  the guest's page then saying who took it back, Help's section at a player's seat and at the
  Gamemaster's, and whether a screen reader says the line as a loan made while the page is open
  brings it; a roll on its way dropped as a loan ends, no card made for it; and on a phone, the
  guest's strip with its news, a switch and back, and the taken-back page. Batches 19 and 20's
  fifteen, with dnd5e 5.3.3, and 6.0.5 or Midi-QOL where a check says so. Batch 19's six, each of
  items 147 and 148 and made with the module Foundry has: on a phone's Combat tab, the card below
  the turn panel, a waiting result below it in reach, and the card following the panel up as the
  pane scrolls; on a tablet, "Next:" and End turn clear of the card; on a wide screen, the card
  below the tabs on the sheet's side, and a roll under it in one column; on a phone turned sideways,
  the card below the header, on Combat and on the character's tab, as chosen; the keyboard's step
  and Undo's hold at 1280 px; and a row's menu, the hit points popover and a condition's tip over a
  result. Batch 20's nine, each made with module 0.61.0 in Foundry: the 2024 Conjure Animals cast
  from the app and finished from its card, and its save while it's held, free; a homebrew spell of a
  kind the app can't use, cast at a target under Midi-QOL with Requires Targets on; Place area under
  Midi-QOL with Auto Target on; Place area with Auto Target off or without Midi-QOL, the area moved,
  a corner caught and a hex grid; the switch that turns off Cast with no slots left, and the ask
  before a higher slot; Font of Magic's slot given back at the level chosen; Polymorph's creature
  chosen at the Gamemaster's page; a card from the app under dnd5e 6 naming the player's targets;
  and the 2024 Conjure Animals' save's damage on its own, held, at the level held. The earlier
  sections' checks stay as they were. Under "Before v1.0", batches 17, 19 and 20 read as done, as
  batch 16 does: batch 17's link to the plan goes, and item 107's full text gives way to one done
  line; items 147 and 148 give way to one done line, and items 135, 139, 144, 150, 174, 175 and 176
  to one each, where each came from, item 174's keeping the three facts still owed by the owner and
  the plan's open question on a feature's activities; the plan's opening says that batches 1 to 6, 8
  to 17, 19 and 20 are done, and, in its last clause, as batch 19 left it, that the batches left
  were to come 19, 20 and then 18, in the past tense; batch 20's entry in the list gains item 181,
  on the owner's word of 2026-12-17; and the list changes in nothing else. Under "Found while
  building Batch 17", new: the Gamemaster's note and Not connected, which don't break a long name,
  as the absent player's line now does (168); straight apostrophes in the titles under why there's
  no sheet and in Not connected (169); Jest's companions integration file, which batch 17 didn't
  change, running past its 5 s timeout in a stress run of four Jest processes at once (170); Heroic
  Inspiration's button, the spell slots' dots and a journal note's Delete, which ask first without
  saying they open a dialog (171); the Magical Recipe Book, opened while a sheet hasn't arrived,
  dropping focus as the sheet comes (172); and focus after Give back from a lent character's page,
  left wherever the navigation leaves it, where the prototype put it on the guest's own page (173).
  Under "Found while planning Batch 20", item 183, the roll's kind under dnd5e 6 lost where a
  message carries the module's dnd5e flags, as batch 20's plan held it for. Under "Found while
  building Batch 19", new, numbered from 178, as batch 20's plan holds 177: a mouse's press on a
  stepped roll result, lost, as the results have no hold (178); what comes under the turn's card
  while it holds, left under it, with a companion's tab chosen for the first time and a resize
  (179); and a press the moment the pointer reaches a stepped card, which can send it back (180).
  Under "Found while building Batch 20", new: item 181, damage on its own of a held spell's later
  part not rolled at the level held, found in review and answered on 2026-12-17, "Fix it in batch
  20", done; a transformation finished from its card under Midi-QOL, used at no one, refused
  "target" (182); and a held part's row showing its damage chip at the spell's own level, where its
  damage on its own rolls at the level held (184). Items 168 to 173, 178 to 180 and 182 to 184 are
  in no batch yet. Item 106, Ably, batch 18's, says that lending's reads and a guest's own chat-read
  writes aren't in its figures, that a guest's token for a lent character would be revoked as its
  loan ends, and that its chat-read change would cover a guest's own mark. Under v1.x, the quick
  wins (item 5) say that the reads lending added aren't in their figures: a player's seat's loans,
  on each whole table read, and a guest's loan, at every poll; that the seat remembered 60 s would
  keep a guest whose loan has ended at its table that long; and that the chat-read mark's change
  would cover a guest's own, `markLentChatReadUpTo`, whose writes aren't in the figures either. The
  known limits' line that the turn's toast doesn't move for focus gives way to two: the card's hold,
  through a resize and over what comes under it, and the card below the header over the sheet's tabs
  on a phone turned sideways, unless the keyboard's focus is on a tab under it. Its line that a
  click's toast lies over the second list's first favorite at about 1296 to 1435 px names each
  list's now, as the toasts keep to the sheet's side. Its line that under Midi-QOL with Auto Target
  on an area's card has no Place Template button is said of a module before 0.61.0; and a new one
  says that under Midi-QOL the picker's area line and Help's Areas. show for an emanation with no
  template and for a Self area Midi places around its caster, such as Spirit Guardians', whose cards
  get no Place area. Another new one says that Place area reads neither a token's elevation nor the
  scene's levels, so that an area on one level catches a token below it. Item 167, in no batch,
  gains that batch 19's final checks met it again, under `MIDI=1`, and that it passed run again
  alone. (app)

## v0.60.0 — 2026-12-10

### Fixes

- **"becomes a Unicorn".** Wild Shape's lines in Foundry's chat, which the app's chat shows too,
  such as "Elowen uses Wild Shape and becomes a Wolf." and "Elowen is no longer a Wolf: Wild Shape
  ends.", put "a" or "an" before a form's name as it's said, by the app's own rule: a name that
  begins with a "u" said "you", with "eu" or with the word "one" takes "a", one with a silent "h"
  takes "an", as does a number said with a vowel, as 8 or 11. So a world's Unicorn form reads
  "becomes a Unicorn", where it read "becomes an Unicorn", and an Honor Guard "becomes an Honor
  Guard", where it read "a Honor Guard". Needs Sending Stone 0.60.0 in Foundry. (module, item 102)
- **A description's links follow a world's own names.** A world that renames an ability, a skill, a
  damage type or a condition, or adds a condition, changes which text in a description is a link or
  a condition, and may move which roll each link after it is. Descriptions are now sent again after
  such a change, once Foundry reloads, so a link rolls what it shows, and one tapped on a
  description from before the change is refused, "it can’t be found in the game any more", never
  rolled as another. Renaming a tool, a kind of vehicle or a healing type sends none: no link is
  read by their names. Needs Sending Stone 0.60.0 in Foundry, which sends every description once
  more after the upgrade. (module, item 100)
- **Alt, Ctrl or Cmd with an arrow key is left to the browser.** On a choice of one, the theme's
  Light, Dark and System, the cog's Roll results, a row of chips or a cast's profiles in the picker,
  a summoning's creatures, and Wild Shape's forms and Beasts, and on a row of tabs, the creatures
  above a sheet, the Combat tab's encounters and a note's Write and Preview, an arrow key held with
  Alt, Ctrl or Cmd, and on the creatures and the encounters Home or End, no longer moves the choice:
  the browser does with it what it does, so Alt+Left goes Back in Chrome on Windows and Linux, where
  it moved the choice and could keep the browser from going back. The keys alone move as before.
  (app, item 152)
- **Show and the Actions layout answer the arrow keys.** On the Spells tab, Show's All and
  Prepared, and in the cog, the Actions layout's List, Columns and Table, are each one stop for Tab,
  on the choice made, and the arrow keys move the choice along, and wrap, focus going with it, as
  the theme and Roll results do. So arrowing Show onto Prepared hides the spells not prepared at
  once, as a click does, and the Actions tab is laid out anew behind the cog as you arrow through
  the layouts offered. A screen reader hears each as a radio group, where it heard pressed buttons,
  and now it answers as one; an arrow with Alt, Ctrl or Cmd held is the browser's, as on the others.
  Each looks and is named as before. Before, every choice was a Tab stop and the arrows did nothing.
  (app, item 153)

### Maintenance

- **A command that isn't a roll names only its own fields.** Sending Stone in Foundry refuses a
  command that isn't a roll, a plain roll or a dice answer that names a field only a roll or another
  kind of command names, as hit points given a roll's `critical`. Before, each kind refused some
  such fields and made the command, ignoring the rest. A field no kind names, such as a label, is
  still ignored. The app sends none of them, so no one at the table meets the refusal: only an app
  before v0.33.0, which put `typed` on a move, would, and none is deployed. (module, item 99)
- **What the module's import cycle left over.** Four declarations nothing called are gone
  (`summarizeCharacter`, `NOTE_KINDS`, `forgetWithheld` and `settingsReader`), and 98 of the 906
  names the scripts exported, in 37 of them, are no longer exported, as no other script, harness or
  e2e suite imports them, 26 in `command-rolls.mjs` and `command-uses.mjs`, where item 69 counted
  20; `command-uses.mjs` no longer imports two names it never used. `findLink` (`command-links.mjs`)
  imports the sheet and its texts as any script does, where it loaded them as it was called, by the
  module's last two `import()`; and the hello reads a campaign's open dice asks from
  `later-dice.mjs`'s `openDiceAsks`, where `dice-plan.mjs` held a slot for them that
  `later-dice.mjs` filled. The import guard (`test/import-layers.mjs`) names a failure at the line
  of the path an import names, or of its word for an `import(` it can't follow or a newer spelling,
  never at a comment's above it; counts a script's lines once; and fails on `import defer`,
  `import source`, `import.defer(` and `import.source(`, which Node 22 refuses and it doesn't
  follow; its header says it checks the imports alone. Nothing the module sends, takes or shows
  changes: every harness run ends as it did before this work, line for line. (module, item 69)
- **The release archive.** `module.zip` leaves out the module's `CLAUDE.md`, the rules for changing
  it, as it leaves out the harness, and the release fails where the archive holds no `module.json`
  at its root, or holds `CLAUDE.md`, the package files, `.nvmrc`, `.gitignore` or anything under
  `.git`, `.github`, `tools`, `test`, `node_modules` or `.cache`. The echo listener's header says it
  is for trying the module without the app. (module, item 161)
- **Packages and config.** Twelve packages nothing imported or ran are dropped:
  `@hookform/resolvers`, `@types/js-cookie`, `@types/lodash`, `@vercel/analytics`,
  `@vercel/speed-insights`, `eslint-config-prettier`, `lint-staged` with its block, `lodash`,
  `node-mocks-http`, `react-hook-form`, `tailwind-scrollbar` and `ts-jest`, and the 27 reached only
  through them: the lockfile's 931 entries become 892. So are the `db:seed` and `vercel-build:seed`
  scripts, which ran a seed file that isn't there, and `dev`'s `--turbopack`, Next 16's default.
  `next.config.ts`' image host and `tsconfig.json`'s `@/prisma/*` alias, both unused, go; Tailwind
  reads no class names from `docs/` or the Markdown, so a class only a plan named is no longer
  built; and `.prettierignore` leaves out the e2e's scripts, written in a style of their own. Run
  `npm ci` after pulling: a `node_modules` installed before keeps the packages that went. (app,
  item 160)
- **default.env's session lifetime.** Its note says a session lasts 30 days unless `AUTH_MAX_AGE`
  says otherwise, as `src/auth-session.ts` has it, with 2592000 as its example, where it said 7 days
  and 604800. (app, v1.x item 4 when it was built)
- **End-to-end checks.** The suites' own ways of giving a card its item go, as the module's
  stand-ins now give every message its item: `foundryWorld()`'s patch (`world-030.mjs`),
  `damagecard`'s and `feedback`'s, and `midi`'s call to `associateItems()`. The fourteen suites that
  found no item, such as `rolls`, `uses` and `prompts`, now find theirs (item 118). `alone`'s
  `openPicker`, once a look shows the picker ready, closes it and opens it once more, and returns
  that opening: part 17's "as it opens, focus on the chip picked in its first row" no longer reads a
  focus given on the page's sheet from before Thorin's 2nd-level slot reached it, the Spend switch's
  (item 108). `uses`' and `midi`'s Fireball checks want each target's hit points at what they were
  less its share, never below 0, and what Midi-QOL applied since the cast, the whole to a target
  that failed its save and half to one that saved: `uses` under `MIDI=1` failed about one run in 25,
  whenever the nine d6 came to 41 or more against its goblin's 40 HP (item 120). `transfers` waits
  for a fetch for commands up to the 3 s its check names, where it read the check a fixed 1.5 s
  after the hello's answer; `sheet`, `favorites`, `attacks`, `links` and `rolling` wait for a
  long-press's menu with the finger down, 5 s at most, where each read it once at 750 ms; `sheet`
  waits up to 10 s for the chat read the click on Chat saves, and checks that it reaches the newest
  message, where it read only that some read was saved, which the first visit's already was;
  `manualdice`, whose known race's cause isn't known, logs each hello it sent, with when it began
  and ended and its answer, and the campaign's features, when its wait for the hello times out;
  `step1`'s wait for what was true at once goes; and seven suites that import `world-030.mjs` take
  its `capital`, and `quiet` its `same`, where each kept its own (item 156). `e2e/env.sh`'s
  `module_ready` reads dnd5e's release tags from the module's `test/pins.env`, where it typed them
  (item 157). `uses` reads Show as a radio group, one Tab stop: Tab from the search reaches All,
  Right chooses Prepared and Left All again, focus going with each and Witch Bolt hidden and listed
  again, and Tab goes on past Show, where it went to All, then Prepared; and `alone`, `favorites`,
  `favoriting`, `organize`, `phone` and `uses` find the Actions layout's radios in its radio group,
  where they found buttons in a group, `organize` and `phone` reading which is checked, where they
  read which was pressed, and `organize`'s counts of no layouts on a phone counting radio groups
  (item 153). `e2e/README.md` drops uses' known miscount and alone's and transfers' known races,
  says that the cause of manualdice's race isn't known and what its wait logs when it times out, and
  says under the moments the suites had wrong under load how a dialog's first focus and a
  long-press's menu are read. No want changes, and no check's words but those of `uses`' and
  `midi`'s Fireball checks, which now also name each target's hit points before and after and what
  Midi applied, and of three of `uses`' checks of Show, two of which now say chosen where they said
  pressed, and one that Show is one Tab stop: 63 suites and 150 runs, as before. (app, items 108,
  118, 120, 153, 156 and 157)
- **Jest tests.** `use-beasts.test.ts`, new, pins Wild Shape's list of Beasts keeping the latest
  ask's answer, as `use-summon-creatures.test.ts` does a summoning's: with two asks out the second's
  list is kept and an earlier answer coming after it is dropped, and a refusal is kept as why unless
  a later ask is still out; `capitals.test.ts`, new, pins `capitalized` in five rows (item 136).
  `switch-track.test.tsx`, new, pins the track on and off, a place given it, and on and off its
  focus ring and `shrink-0`; `public-device-switch.test.tsx` and `use-picker.alone.test.tsx` read
  their switch's track off and on; and `description-link.test.tsx` reads Critical hit's on, level
  with its label's first line (item 149). `held-keys.test.ts`, new, pins which keys are held, in
  five rows; a case for each of the ten radio groups and rows of tabs that took the arrows before
  item 153 leaves an arrow with Alt, Ctrl or Cmd held to the browser, the choice and focus
  unchanged, and on the creatures above a sheet and the Combat tab's encounters Home and End too;
  and the drag handle's test, which pinned Alt alone, presses with each of the three held
  (item 152). `actions-layout.test.tsx` and `spells-tab.test.tsx` pin the Actions layout and Show as
  one Tab stop each, on the choice made, Tab leaving the group, the arrows choosing and moving
  focus, wrapping, the layout only among those offered and its stop on the first where the one given
  isn't, Show's list following and its choice kept, Show all moving Show's stop to All, an arrow
  kept from scrolling and one with Alt, Ctrl or Cmd held left to the browser;
  `sheet-settings.test.tsx` the layout kept, Table, not the first offered, as the cog's one stop
  after the theme, an arrow choosing there with the cog left open; they and
  `character-pane.integration.test.tsx` find Show's or the layout's radios in a radio group, where
  they found buttons in a group, the three reading which is checked, where they read which was
  pressed; and `storage.golden.test.tsx` clicks Table and List as radios, where it clicked buttons
  (item 153). `word-lists.test.ts`, new, pins `listed`; `initials.test.ts`, new, takes `initials`'
  rows from the chat log's and campaign-order's tests, and `portrait.test.tsx`, new, draws a name
  with no letters and no image as an empty box; `ordinal` gains rows past 10 and past 20; a form's
  attack is pinned with a negative to-hit, "Slam −1 · 1d4"; and Engulf in Flames' track is read on
  and off with its switch (`enchantments.integration.test.tsx`) (item 159). (app, items 136, 149,
  152, 153 and 159)
- **The module harness.** `wildshape.mjs` holds the bridge's sweep after a form is deleted until
  what it sweeps is there, Rowan's concentration gone or Elowen's copy made, then lets it run and
  waits for it (`holdSettle` and `letSettleGo`), in its Midi-QOL row of a copy made too late, the
  deletion by hand beside it and 12c, where each waited a fixed 160 ms, or 60 and 100 (item 94).
  `later-dice.mjs`'s clock, which runs the module's time a hundred times as fast, can be stopped at
  a time a row names and set going again (`stopAt`, `reach` and `goOn`), and `answerAt` lands an
  answer with the clock stopped there: "What waits", "A die thrown again" and "Its run is over, five
  minutes after its roll" no longer find their ask's minute run out before the answer lands on a
  loaded machine (item 125). The stand-ins give every chat message the item its card is of, as
  dnd5e's `getAssociatedItem` does (`dice-core.mjs`), where only `chat-rolls.mjs` and
  `wildshape.mjs`'s 11g turned it on; `chat6.mjs` checks dnd5e 6's attack sent with the Battleaxe's
  name, and with none once the axe is deleted, one ok more under dnd5e 6.0.5 (item 118).
  `checks.mjs`, a new harness of one run, checks each of the twenty kinds that aren't rolls, a plain
  roll and a dice answer, refused for each field a roll or another kind names, and taken with each
  such field null and with a field no kind names, in 23 oks; `later-dice.mjs`'s "Answers refused"
  adds an answer naming a removal's field and one naming a plain roll's, and takes its first answer
  with a label (item 99). `links.mjs` pins format 10 with the words from `plainTextWords`: every
  hash new where an ability's, a skill's or a damage type's label is renamed or a condition added or
  renamed, none where a kind of vehicle's name or a healing type's label is, and a link refused
  "gone" once Wisdom is renamed; `groups.mjs` reads format 10 (item 100). `wildshape.mjs` checks the
  chat lines' "a" or "an" against every row of the app's own table, one ok more in the two runs that
  reach it (item 102). `later-dice.mjs`'s "Answers refused" stops the clock 30 seconds on before its
  use, so the twenty refusals never run its minute out; the computer's dice of an ask rolled,
  skipped or left to run out are set with the clock stopped short of the ask's minute; and the rolls
  never asked while a typed use waits are made at real time, its two answers landing with the clock
  stopped 20 seconds after the second ask. `wildshape.mjs`'s three deletions by hand check that no
  ending is noted, then wait for the one the bridge's sweep notes for that form, where they waited
  160 ms; and the nineteen checks in seven harnesses that want the module to fetch commands wait up
  to 4 seconds for its polls, where they counted 150 ms (item 155). `harness-all.sh` and
  `fvtt/paths.mjs` read dnd5e's release tags from `test/pins.env`, as the app's `e2e/env.sh` now
  does, so a pin moves there alone; and `test/pins-check.sh`, which `harness-all.sh` runs before the
  harnesses, checks that they follow a moved tag (item 157). `uses.mjs` pins, under Midi-QOL, Magic
  Missile used through Midi with its damage averaged, no damage due of the app, one ok more;
  `foundry-settings.mjs` the generation read with no system set, never a throw; and `summons.mjs`
  and `transforms.mjs` a card's creature that isn't a compendium Actor's, or named past 200
  characters, drawing no line (item 158). `test/README.md` and `CLAUDE.md` count 58 harnesses and
  144 runs, where they counted 57 and 143. (module, items 94, 99, 100, 102, 118, 125, 155, 157
  and 158)
- **Refactors.** `capitalized`, the app's one way to start a sentence with a capital, moves
  unchanged from Wild Shape's words to `src/utils/capitals.ts`, and the five places that capitalized
  by hand use it: a menu's reason under Ask the table, the turn toast's line, a move made with no
  mover named, a kind of damage known by its key alone, and a favorite check's proficiency, where
  the favorites' own `capitalize` goes; every word reads as it did (item 136). Every switch's track
  and knob is drawn by one `SwitchTrack` (`src/components/switch-track/`): Public device on Sign in,
  the picker's Spend, the sheet's settings' four, Modify damage's Maximum and Critical hit, and
  Engulf in Flames', each keeping its label, its input or button, its name, its height and its
  disabled look; Engulf in Flames' knob sits at the shared `left-4.5`, the same 18 pixels as before
  (item 149). `arrows` and `stopOf` (`src/utils/arrows.ts`) take their choices' own type, in a list
  they only read, so Show and the Actions layout pass their `onChange` as it is; what each does is
  as it was, and their seven other readers are unchanged; and the Spells tab's choices, `SHOWN`,
  move to its own `constants.ts`, for the choice kept and Show's arrows alike (item 153). Fourteen
  exports read only in their own file aren't exported, and the Jest kit's `markup`, called by
  nothing, goes with `normalizeIds`; `src/types/table.ts`' second `SaveOutcome` gives way to
  `src/types/sending-stone.ts`'. One copy is kept of each small helper written more than once:
  `listed`, now in `src/utils/word-lists.ts`, for the feature words, the cookbook's eaters and the
  hit dice; `ordinal` (`src/utils/action-groups.ts`), right past 20 now, for Wild Shape's words;
  `initials` (`src/utils/initials.ts`), told what to give for a name with no letters, for a portrait
  and a campaign's seats; `formatModifier` for a form's attack; `pause` (`src/utils/lifecycle.ts`)
  for the commands route; `isTaken`, now `src/db/taken.ts`, for characters, the cookbook and notes;
  `pick` and `classesOf` (`src/lib/sheet-html.ts`) for a note's HTML; and `rethrown` for the tray's
  words. The roller's two `sonarjs/cognitive-complexity` suppressions say why they stand, and point
  at ROADMAP item 162 (item 159). The module keeps five small rules once each: dnd5e's generation in
  `dnd5e-generation.mjs`, which seven more scripts read where they parsed the system's version by
  hand; whether a value is a plain object in `command-checks.mjs`, for `journals.mjs` and
  `tidy-journal.mjs` too; whether a card names a creature in `command-transform.mjs`, for a
  summoning's card too; whether Midi-QOL averages an actor's damage in `later-dice.mjs`, for
  `command-uses.mjs` too; and an error's text, `errorText`, beside `failedResult` in
  `command-rolls.mjs`, for every script that fails a command on one, where five kept a `messageOf`
  of their own and twelve spelt it out (item 158). (app and module, items 136, 149, 153, 158
  and 159)
- **Docs for v0.60.** README.md's supported-versions table gains v0.60.0: descriptions sent again
  after a world renames an ability, skill, damage type or condition, or adds a condition, so a link
  rolls what it shows, and Wild Shape's chat lines with "a" or "an" before a form's name as it's
  said, with what an older module does instead; its Tested line is as it was, as `e2e/skew.conf` is.
  `e2e/README.md`'s Things to know list one known race, manualdice's, whose cause they say isn't
  known, and what its wait logs when it times out, and two known load races, as the miscount of uses
  under `MIDI=1`, alone's first focus and transfers' fetch are gone (items 108, 120 and 156); its
  moments under load say that a focus a dialog gives as it opens is read from one opened once the
  page has the sheet the check wants (item 108), and that a long-press's menu is read with the
  finger held down until it shows (item 156); and what it needs names this checkout's own
  `node_modules`, from `npm ci`, as `next build` under Turbopack refuses one linked from another
  checkout, with the dice's textures and sounds that `npm ci` writes to `public/3d-dice`, which
  `sheet` fails without. Help is as it was: none of its words speaks of a description's hash, Wild
  Shape's chat lines, the checks of commands that aren't rolls, an arrow key with a modifier held or
  the keys of Show and the Actions layout. The module's `PROTOCOL.md` has three "Module 0.60.0"
  entries: a command that isn't a roll, a `plainRoll` and a `dice` answer refused for another kind's
  field, in Rolls from the app and each kind's own section; descriptions in format 10, their hash
  also of the words plain text is read by, with its known limit as it now stands; and Wild Shape's
  "a" or "an", nothing sent or accepted changing. Its `README.md` quotes Wild Shape's chat line with
  "a" or "an", names 0.60.0 among the modules that send every description again and what a world
  changes that sends one again since, says the release archive leaves out `CLAUDE.md` and is checked
  before it's released, and gives its Layout rows for `sheet-links.mjs`, `command-rolls.mjs`,
  `command-checks.mjs`, `command-links.mjs`, `dnd5e-generation.mjs`, `command-transform.mjs`,
  `command-wildshape.mjs`, `dice-plan.mjs` and `later-dice.mjs` as they now are. Its `CLAUDE.md`
  says that the guard refuses the four newer spellings Node 22 refuses and names the line of an
  import's path, or of its word for an `import(` it can't follow or a newer spelling, that it checks
  the imports alone, that no script holds an `import()`, that `later-dice.mjs` calls
  `dice-plan.mjs`'s `registerLaterDice`, that a name is exported only once something outside its
  script imports it, and that a kind that isn't a roll lists its own fields in `OWN_FIELDS` and asks
  `namesOtherKinds`; and it counts 58 harnesses and 144 runs, as its `test/README.md` does. That
  says that `npm test` runs `pins-check.sh` before the harnesses, gives `pins-check.sh` a row,
  widens `paths.mjs`'s, says that a pin moved in `pins.env` needs nothing else edited, and says in
  its `dice-core.mjs` and guard rows what batch 16 gave them. (app and module, items 69, 99, 100,
  102, 108, 118, 120, 156, 157, 158 and 161)
- **ROADMAP kept current.** ROADMAP.md gains a v0.60 section, the release candidate until module
  v0.60.0 was tagged, listing five checks to make at the table: every description sent again once
  under a new hash, a save in a feature's description rolling the save it says, under dnd5e 5.3.3
  and again under 6.0.5 (item 100); Wild Shape's chat lines with "a" or "an", a Wolf and an Ape, and
  a Unicorn where the world has one, again under 6.0.5 (item 102); a week's play in which nothing
  that was made before is refused (item 99); Alt+Left on Roll results' chosen choice in Chrome on
  Windows or Linux, the browser going Back and the choice staying (item 152); and Show's and the
  Actions layout's arrow keys, each one Tab stop on the choice made, Show's arrows hiding the spells
  not prepared and bringing them back, and the layout's arrows laying the Actions tab out anew
  behind the cog at each step, the page not scrolling (item 153); with screen readers on Show and
  the Actions layout as an optional check outside the table. v0.57's, v0.58's and v0.59's checks
  stay as they were, not yet tried at the table. Under "Before v1.0", batch 16 reads as done, its
  twenty-one items taken out with a line saying so where each run of them stood, items 152 and 153
  with one line in "Found while building Batch 15", and its plan's link goes; the plan's opening
  says batches 1 to 6 and 8 to 16 are done, and that on 2026-12-09 batch 16 gained eight more and
  item 87 from v1.x, its item 4 then, and on 2026-12-10 one more, item 153, on the owner's word, and
  its sentence on the week of 2026-11-30 gives way to "The batches left follow in this order, as
  usage allows." v1.x's items 5 and 6 are now its items 4 and 5, and the lines that cite them say
  so. The quick wins' passage says that a real session at the table is to be baselined before
  they're planned, where it named a Friday now past. Under "Found while building Batch 16", the
  module harness's fixed waits and clock races (155), the e2e's races and fixed waits (156), the
  dnd5e release tags typed by hand (157), the module's small rules kept in several copies (158), the
  app's unused exports and copies (159), its config and packages (160) and `module.zip` shipping
  `CLAUDE.md` (161), which joined batch 16 on 2026-12-09, are done, under one line; the switches'
  keys and names, not alike (154), found planning item 149, and the sheet's roll and damage past the
  cognitive complexity allowed (162), found sweeping for cleanup, are filed there in no batch;
  items 163 to 165 are what batch 16's reviews found: the module's companions harness's
  averaged-damage rows, which pin nothing of the module's (163), the app's tree, which doesn't pass
  Prettier whole (164), and the titles of the theme's, Roll results' and the chip row's arrow rows,
  which don't say where each key goes (165); seen building item 153, `uses`' world, which has no
  enricher, so that Bardic Inspiration's description is sent as it's stored, with a warning (166);
  and, seen in batch 16's final checks made again, the e2e's tap on a creature's tab in
  `companions`, lost where the page hydrates between the tap's press and its release, as the row
  of tabs turns to avatars under it (167). The five are in no batch yet. The known limits are as
  they were. (app)

## v0.59.0 — 2026-12-08

### Features

- **A feature's spell slot: named, and a higher one where Foundry allows.** A way of a feature that
  spends a spell slot, such as Wild Companion's Summon with Spell Slot, now says which beneath its
  row: "1st-level slot or higher" where its activity in Foundry scales by the slot's level,
  "1st-level slot" where it doesn't, or "2 2nd-level slots" for one that spends two; with none left
  that it can spend, "No slots left", faded, as a spell out of slots is. Its Info has a Spell slot
  row of the levels it may spend. Where it may spend more than one of the levels the character has,
  its Use's picker asks which in a Spell slot row, "1st · 4 left" and on, a level with too few left
  greyed, preset to its own where enough are left, else to the lowest with enough; a higher one is
  spent as dnd5e's usage dialog spends it, its card scaled with it. Before, such a way spent a slot
  of its own level only, refused with none of that level left, and the sheet never named it. An item
  that isn't a spell but has a fixed spell level, as a scroll written at the 3rd from a spell of the
  1st, whose way is given a slot to spend in Foundry, is named the slot dnd5e spends for it, raised
  as dnd5e raises its use: "3rd-level slot" where the slot scales by its level, "3 1st-level slots"
  where by how many, faded and checked by those, though dnd5e's own usage dialog in Foundry still
  names the slot as it is before dnd5e raises it, one of the 1st (item 145). A way that gives a slot
  back, such as Font of Magic's Regain Spell Slot, is used at its own level, as before. Help's
  Spells and features says so. Needs Sending Stone 0.59.0 in Foundry; with an older one, a feature's
  way spends a slot of its own level only, unnamed. (app and module, items 131 and 145)
- **Public device.** A switch on the Sign in page, under the "Continue with" buttons, for a phone or
  tablet the table shares: "For a phone or tablet the table shares. Discord and Google ask every
  time you sign in." With it on, Discord always shows its authorize screen and Google its account
  chooser, so neither signs in the last player unasked, and a note says to sign out before handing
  the device on, and that signing out of Sending Stone doesn't sign anyone out of Discord or Google.
  Nothing else changes: a player stays signed in until they sign out, as on any device. On a shared
  device that's signed in now, sign out first, then turn it on. The browser keeps the switch for 400
  days; where it can't be saved, it turns back and says "Couldn't save that. Try again." Help's new
  last section, Signing in and out, says where Sign out is and what Public device does. (app,
  item 140)
- **A transformation's form and creature, chosen in the app.** A transformation with a choice is now
  cast from the app: one by Challenge Rating, such as Polymorph, one into one of several creatures,
  and, under Midi-QOL, Midi's own. Before, each was used in Foundry, where dnd5e asks which. Its
  picker has a Form row of the ways it offers at the level it's cast at, as dnd5e's usage dialog
  offers them, one that dnd5e offers only from a higher level listed from there up; and for one by
  Challenge Rating a Creature row, whose Choose… lists the creatures that fit in the campaign's
  compendiums, as a summoning's does, or leaves it to the Gamemaster: "Your Gamemaster chooses in
  Foundry." Above Cast it says "Your Gamemaster transforms them in Foundry from the card." The card
  says what was chosen, as "Chosen on Sending Stone: Wolf for Challenge Rating of 4 or lower", and
  its Transform turns the tokens the Gamemaster selects into that creature without dnd5e's
  compendium browser; Shift-click Transform to pick another. The tray says "your Gamemaster
  transforms Gorrak into a Wolf from the card", or why the creature was refused. Under Midi-QOL,
  which transforms the targets as it's cast, the picker says "The game transforms them as it’s
  cast.", Cast waits for the creature of one by Challenge Rating and is made only at someone, and
  the tray says "Gorrak transformed into a Wolf"; Midi's own on its user alone is cast at the
  character's token. At the Gamemaster's seat, at a companion's pane and from an item that casts it,
  the creature is chosen from the card in Foundry, and Midi's own by Challenge Rating, whose
  creature only its player chooses in the app, is used in Foundry. In Foundry, the setting Summoned
  creatures come from is now "Summoned and transformed creatures come from". Help says so. Needs
  Sending Stone 0.59.0 in Foundry; with 0.58.0, Polymorph has no Cast, and one into one of several
  creatures that offers one at its own level is used as it is, at a level that offers only that one;
  with an older one, neither is cast from the app. (app and module, item 132)

### Fixes

- **The picker's rows of choices answer the arrow keys.** Cast at, At level, Spell slot, Ammunition,
  Mode, Enchantment, How many, Creature, Type, Size and Form are each one stop for Tab, on the
  choice made, and the arrow keys move the choice along the row, skipping what can't be chosen, and
  wrap, as Wild Shape's forms do; a long list of ways or creatures likewise. A screen reader hears
  each as a radio group, as before, and now it answers as one; a summoning's Choose… stays a button.
  Before, every chip was a Tab stop and the arrows did nothing. (app, item 123)
- **The theme and Roll results answer the arrow keys.** The theme's Light, Dark and System, in the
  site's header and in the cog, and the cog's Roll results, Toasts and Banner, are each one stop for
  Tab, on the choice made, and the arrow keys move the choice along, and wrap, focus going with it,
  as the picker's rows do. So the page takes each theme as you arrow onto it, and arrowing Roll
  results onto Banner chooses Banner, which clears the toasts showing, as a click on it does; back
  on Toasts, they don't come back. A screen reader hears each as a radio group, as before, and now
  it answers as one. Where the theme or Roll results is the cog's first setting, the cog opens with
  focus on the choice made, not the first. Before, every choice was a Tab stop and the arrows did
  nothing. (app, item 141)
- **A spell's card from Wild Shape works after the return.** A spell a druid casts as a beast and
  keeps up after Wild Shape ends (module 0.58.0) has a chat card that named the beast's copy of the
  spell, deleted with the form, so its buttons from before the return, a later save or damage, found
  no spell. As the form goes, by any return or by hand, the module now points each card of the
  form's copy of one of her own items at her own copy, and its speaker at her where the beast spoke
  it: the card's Save and its Damage, at the slot it was cast with, find her spell after the return,
  and the app shows the card as hers. The app's Damage for her use rolls after the return too,
  except under Midi-QOL, which keeps the use the beast's. The beast's own Bite's cards are left as
  they were. Done by the Gamemaster's Foundry, where one is connected. Needs Sending Stone 0.59.0 in
  Foundry; with an older one, the Gamemaster rolls such a card's saves and damage by hand. (module,
  item 133)
- **Toasts keep clear of what has keyboard focus.** Where a roll's toast would lie over the control
  you've reached or used from the keyboard, as the first favorite of the second list on a laptop
  1296 to 1435 px wide, or a row just under the tabs on a phone, the toasts start 8 px below it
  instead, below the whole of a row's menu opened from the keyboard, and go back once focus moves
  on. A click or a tap leaves them where they are, and on a screen too short for a toast below the
  control they stay over it. Help's Roll results says so. (app, item 109)
- **Focus stays on a favorite the list draws anew.** Where your favorites lie in two lists, one
  moved from the keyboard to the other list whose order isn't saved, as when Sending Stone can't be
  reached, goes back with focus on it, where focus went to the page. And a favorite with focus keeps
  it as the list draws it anew for any other reason: an order made in Foundry or on another device,
  one added or removed, the window resized from one list to two or back, or a spell turned to an
  action by Prepare; the sheet scrolls to it. (app, item 110)

### Enhancements

- **The picker says who can be targeted.** Under its list: "Only those in the encounter can be
  targeted." Where it lists no one for an attack or a use that would have targets, it says why above
  its button: "No encounter, so there’s no one to target.", "No one else in the encounter can be
  targeted.", or, for a constant companion with no token, "Not on a scene, so there’s no one to
  target."; a screen reader hears it with the button. Help's Attacks says so too. At both seats,
  with any Sending Stone module. (app, item 119)

### Maintenance

- **End-to-end checks.** `uses`, `summons`, `activities`, `constant` and `gmroll` read each of the
  picker's rows of chips as a radio group, and `summons`' Tab walk at 390 px reaches one stop a row,
  the chosen Creature and Type, then Cast, Right on Bat choosing Cat with focus, Left going back and
  Left again wrapping to Owl (item 123). `uses` checks Bless's picker saying under its list, above
  Cast, that only those in the encounter can be targeted, inside the dialog at 390 px and at 320 px
  with nothing sideways, and out of an encounter listing no one and saying why above Cast, as Cast's
  description, with nothing sent; `gmroll`'s longsword says the line under its list, above No
  target, and `constant`'s Slam that it's not on a scene (item 119). `wildshape`'s Moonbeam begun as
  a beast posts its card too, by the form: after each return, under dnd5e 5.3.3 and 6.0.5, Foundry's
  card names her own Moonbeam and its save, spoken by her, and the app's chat holds it once, on her
  side, its stored item hers (item 133). `uses` sets Wild Companion's slot way as dnd5e has it, its
  target scaling by the slot's level and its activity allowing scaling, with no most: beneath the
  row it says "1st-level slot or higher", and its Use opens the picker with Spell slot, Thorin's
  slots from "1st · 4 left", preset, to "4th · 1 left", none of the levels he has no slots of; at
  the 3rd the game spends one 3rd and no 1st, its card scaled 2; with no 1st left, "1st · 0 left"
  can't be chosen and the 2nd is preset; and at 1280 px in the Table layout the same (item 131).
  `toasts`' new T10a, at 390 and 768 px, finds keyboard focus on the first control in Actions, under
  the waiting toast, starting the toasts 8 px below it, and Tab on past their place putting them
  back below the row (item 109). `favoriting`'s part 14, in its plain and dnd5e 6.0.5 runs, checks
  at 1366 px Enter on Stealth's roll, first of the second list, starting its toast below it, a click
  on the header putting them back, and a mouse click leaving its toast over it (item 109); Thorin's
  spell slots' Move down with its order lost put back with focus on them, and focus on the first of
  the second list kept as the window narrows and widens (item 110); and at 1280 px a damage chip
  under their place rolled by Enter (item 109), and a Move up with its order lost put back with
  focus on it, which React keeps, as within one list the row is moved and not drawn anew (item 110).
  `signin`'s new part 7 (item 140), its lanes' servers now turning both sign-in providers on, each
  with a client id and secret no provider knows (`e2e/env.sh`), checks the switch off and its hint;
  Discord's `prompt=none`, and Google's none, as before; turned on, its cookie `HttpOnly`, `Lax`, on
  the path `/` and for 400 days, the note, and on after a reload; Discord's `consent`, Google's
  `select_account`, and `consent` over a page's own prompt; at 320 px; Alice's session
  (`e2e-signin-6`) signed out on All characters with the device's cookie kept; and turned off,
  `prompt=none` again: each sign-in posted from the page and its address read, never followed, with
  a 10 s wait to keep within Better Auth's limit of 3 posts in 10 s. `help` lists nine sections,
  Signing in and out last (item 140). `summons`' new parts 10 to 12 (item 132) cast Polymorph from
  the player at the 4th: its Creature row and the line saying the Gamemaster transforms them from
  the card; Choose…, by keyboard, listing its seven Beasts of Challenge Rating 4 or lower; the Wolf
  cast at Gorrak, an orc no player owns, the request's `transform`, the tray's "…transforms Gorrak
  into a Wolf from the card", no browser opened as it's cast, and the card's flags and line; the
  card's Transform, Gorrak's token controlled, making him the Wolf, and a Shift-click opening the
  browser; and the picker at 390 and 1280 px, nothing sideways. Shapes of the Pack's Form offers the
  Wolf alone at the 2nd and the Riding Horse too at the 3rd, the arrows choosing along it, cast as
  the Riding Horse; and under `MIDI=1` Polymorph is Midi-QOL's own, Cast held until the Wolf is
  chosen and made only at someone, Gorrak transformed as it's cast and the tray saying "Gorrak
  transformed into a Wolf". With modules 0.53.0, 0.57.0 and 0.58.0, Polymorph has no Cast and no
  request names a transformation, and a new `SKEW=058` run sees 0.58.0 use Shapes of the Pack and
  Shape of the Wolf as they are. Under `MIDI=1`, `uses`' Shape of the Wolf, Midi's own, now has a
  Use, in its list and in a table, saying nothing of the Gamemaster or Foundry; and `companionsaves`
  and `laterdice` read the hello's `transforms`, last of its rolls (item 132). `cookbook`'s part 10
  posts dishes through the link while the app counts fewer than five in the last minute, stopping
  at a refusal or after five, then checks once that five were counted and each post was a 202,
  naming how many it posted, so its count of checks no longer hangs on how many of its earlier
  dishes are still within the minute (item 142). `companionsaves`' part 7 stops the run where the
  Spirit's prompt doesn't close with its card within 30 s, where it went on silently after 15; and
  part 8 waits up to 30 s for Thorin's banner to ask his Dexterity save alone, with no "Companions
  asked" notice, then counts as before, where it counted at once (item 143). So `uses` wants 196,
  194 under Midi-QOL and 141 with module 0.42.0, where it wanted 187, 185 and 139; `summons` 68, 59
  under Midi-QOL, 68 under dnd5e 6.0.5, 6 with module 0.53.0, 38 with module 0.57.0 and 57 with
  module 0.58.0, where it wanted 54 in each of its three runs, 5 and 36; `wildshape` 111, and 37
  under dnd5e 6.0.5, where it wanted 109 and 35; `toasts` 153, where it wanted 149; `favoriting`
  130, and 96 under dnd5e 6.0.5, where it wanted 123 and 89; `signin` 18, where it wanted 9; and
  `cookbook` 99, where it wanted 102. `e2e/lanes/lanes.conf` gives `uses` 637 s, `summons` 331 s
  and `signin` 31 s, where it gave 619 s, 215 s and 19 s, and `e2e/skew.conf` lists module 0.58.0.
  `e2e/README.md` counts 63 suites and 150 runs, where it counted 149, and names signin's sessions
  `e2e-signin-1` to `e2e-signin-6`. (app, items 109, 110, 119, 123, 131, 132, 133, 140, 142
  and 143)
- **Jest tests.** `chip-row.test.tsx` and `profile-choice.test.tsx`, new, pin a row of chips as a
  radio group named by its legend and its `aria-labelledby`, its one stop, each arrow, wrapping and
  skipping, the first that can be chosen as the stop, a click, Space and Enter, and `chosenRef`;
  `use-picker/utils.test.ts` the chips that can be chosen (`poolChips`, `levelChips`,
  `ammunitionChips`, `modeChips`), and who can't be targeted, and why (`untargetedWords`, `whomOf`);
  `use-picker.test.tsx` Cure Wounds' Cast at walked by the arrows and Tab on to the targets, an
  item's Magic Weapon whose 3rd, which enchants nothing, can't be chosen, the line under a list to
  tap, to tick and under "No one matches", each reason as its button's description, and none under a
  potion's or Shield's "At: Self"; the companion pane's Bite saying it's on no scene; and
  `help/constants.test.ts` Attacks' new sentence. Others pin a feature's spell slot (item 131): the
  sheet's `spellSlot` read, and dropped where it's malformed, the activity kept
  (`sending-stone.test.ts`); the levels a way may spend, never pact magic's, when none has enough
  left, the one preset, and the row named Spell slot (`featureSlotPools`, `featureSlotsOut`,
  `featureDefaultPool` and `slotRowLabel`, `action-groups.test.ts`); its note beneath the row and
  its fading, `viewOf`'s `spent` where `featureSlotsOut` alone decides it, and its Info row
  (`action-entry/utils.test.ts`, `action-entry.test.tsx`); the picker's Spell slot row and the slot
  it sends (`use-picker.test.tsx`, `use-picker/utils.test.ts`); the checks "slots" and "slot"
  (`checks.test.ts`); the app answering `featureSlots: 1` (`route.test.ts` and the routes golden);
  and Help's Spells and features (`constants.test.ts`). Others pin the toasts clear of keyboard
  focus (item 109): where they start, each edge of a control's ring, and a log with nothing drawn
  crossed by a control (`clearOfFocus`, U26), and the control under them, by their region's own
  z-index, read from it (`keyboardFocusUnder`, U27, `roll-toasts.test.ts`); and, through the toasts
  themselves, 8 px below a focused control, rounded up, back as focus leaves or a pointer takes its
  ring away, again on a scroll, a key, the log's size and the window's resize, their own where the
  first toast has no room below, below the whole of a row's menu, and nothing measured while none is
  drawn (C25, `roll-toasts.test.tsx`), with Help's Roll results (`constants.test.ts`). Others pin a
  favorite drawn anew keeping focus (item 110): `focusRowIfLost` (`favorites/utils.test.ts`); and
  focus given back to a favorite whose move isn't made, an item's or a skill's, never where focus
  went elsewhere, kept as the list draws it anew, forgotten once it's no longer listed, kept on one
  reached from another as by Tab, and never on a row listed inside one open above it
  (`favorites.integration.test.tsx`). Others pin a public device (item 140): the sign-in's before
  hook, Discord's `consent` and Google's `select_account` over whatever prompt the page sent, only
  with the cookie at 1, and its edge cases (`auth-public-device.test.ts`); the switch's Server
  Action, its cookie set for 400 days, Secure where Better Auth's is (`app/login/actions.test.ts`);
  the switch, its hint and its note, turning at once and back where saving fails
  (`public-device-switch.test.tsx`); Sign in drawing it after the buttons (`page.test.tsx`); the
  page's reader taking the cookie at `1` alone (`src/lib/public-device.test.ts`); Help's ninth
  section (`help/utils.test.ts`, `constants.test.ts`, `help-panel.test.tsx`); and the routes golden
  mocking the switch's Server Action, which imports Better Auth, as it mocks the sign-in client.
  Others pin a transformation with a choice (item 132): the sheet's `transform`, its ways at each
  level, `choosable` and `atOnce` read as true alone, a way it can't read, offered twice or past
  twenty dropped, and a listing with no limit (`sending-stone.test.ts`), counted with no band
  (`summons.test.ts`); the ways offered at a level, as dnd5e's dialog labels them there, and the
  seats it's cast from (`transforms.test.ts`); a use's `transform`, with a creature or none, taken
  on a use alone (`roll-request.test.ts`); the checks refusing a transformation named for another
  use or one made as it is, a way not offered at the level cast, a creature for one not choosable,
  and one the game transforms as it's cast with no creature or at no one, Midi-QOL's own on its user
  alone let through (`checks.test.ts`); the picker's Form at the level chosen, its creature chosen
  from its list and dropped as the level changes, the line saying who transforms them, and one the
  game transforms as it's cast held until its creature is chosen and made only at someone
  (`use-picker.test.tsx`, `use-picker/utils.test.ts`); the sheet seated, one by Challenge Rating the
  game transforms as it's cast used in Foundry at any seat but its player's, and what the tray is
  told (`seatedSheet` and `transformingOf`, `character-pane/utils.test.ts`), its row's Cast
  (`action-entry/utils.test.ts`); the tray's words (`tray-words.test.ts`); each seat, cast from the
  player's alone (`transforms.integration.test.tsx`); the app answering `transforms: 1`, last
  (`route.test.ts` and the routes golden); and Help's words at each seat (`help/utils.test.ts`).
  Others pin the theme's and Roll results' arrow keys (item 141): one Tab stop on the theme chosen,
  Light on the server, Tab leaving the group, Right, Down, Left and Up choosing and moving focus,
  wrapping both ways, and an arrow kept from scrolling the page where other keys are left be
  (`theme-toggle.test.tsx`); and Roll results' one stop, Banner taking focus as the cog opens with
  it chosen and Tab going on to the theme, the arrows choosing the other way and its words beneath,
  an arrow kept from scrolling the settings, and the cog opening on the theme chosen, not Light
  (`sheet-settings.test.tsx`). `transforms.integration.test.tsx` now casts too (item 151):
  Polymorph from the player's pane under dnd5e and under Midi-QOL, its listing answered, the Wolf
  chosen and `mockTurnCombat`'s Goblin tapped, the use posted whole, with its 4th-level slot, its
  target and its `transform`, and the tray's words in full, "Cast at the table · your Gamemaster
  transforms Goblin into a Wolf from the card", or under Midi-QOL "Cast at the table · Goblin
  transformed into a Wolf"; and Shape of the Wolf used with nothing to pick, its `transform` filled
  in as dnd5e's dialog would preset it, the tray saying "Used at the table · your Gamemaster
  transforms the targets from the card". `character-pane.integration.test.tsx`'s two Bardic
  Inspiration waits after a poll, for "At the table: 13" and "Not made at the table", wait up to
  3000 ms, as the file's other waits after a poll do, where they waited Testing Library's 1000, the
  time the app waits before it first asks after a request (item 146). (app, items 109, 110, 119,
  123, 131, 132, 140, 141, 146 and 151)
- **The module harness.** `feature-slots.mjs`, a new harness, runs S0 to S12 in four runs, under
  dnd5e 5.3.3 and 6.0.5, with and without Midi-QOL (item 131): which apps read a feature's slot
  (`featureSlots`); the sheet byte for byte as before to an older app, and to a reader only each
  `spellSlot` added, Wild Companion's levels 1 to 9, an unscaled copy's own, a most of 2, steps of
  2, a cost of 2, Font of Magic's two ways, a damage feature and a summoning used as it is, and none
  for two targets, a forward, a spell or a Cast; a form's and a companion's sheet alike; sent again
  on a heartbeat's answer that turns it on or off; and the use at the level chosen, refused "slot"
  or "consume" with nothing spent, or the slot ignored as before, a forward's use unscaled. It pins
  three scrolls of its own at a fixed spell level, whose way is given a slot to spend (item 145):
  one written at the 3rd from a spell of the 1st, its activity not scaling, named and spending a
  3rd, with no slot sent or "spell3", its card scaled 2, refused "slot" at "spell1" and "consume"
  with 1sts left but no 3rd; one whose slot is raised by how many, three 1sts, refused "consume"
  with two left; and one written below its spell's level, named its slot's own, never lower. dnd5e's
  activity stand-in's `canScale` follows dnd5e's, its consumption's scaling keeping its most
  (`activity5e.mjs`), and `summons.mjs`'s Wild Companion has its slot way as dnd5e has it, scaling
  by the slot's level. `wildshape.mjs`'s new section 11g pins a form's cards pointed at her own copy
  (item 133), in each of its three runs: every ending points the form's cards of her Moonbeam at
  hers, in one batch by the Gamemaster, sent again as `chat.message.updated`; the Wolf's Bite,
  another character's card, a Polymorph's and her own are left, a card of the form's Moonbeam spoken
  by Rowan or by an alias alone keeps its speaker, and a use's naming Rowan its `usage.actor`; no
  uuid is written where a card's release keeps none, and under dnd5e 5.3.3 a card whose
  `system.item` is dnd5e's getter, naming an item rebuilt on her, is pointed by its flags; Fern's
  2014 Wild Shape, whose record has no hours, has its card pointed too; a card that can't be written
  is logged and the rest written; dnd5e finds her spell and activity after the return and rolls its
  damage; the app's Damage of a use made in form is done after the return, refused under Midi-QOL
  and while she is another form; and a chain of forms points each form's cards. Foundry's chat
  stand-in writes messages in a batch, with faults, and passes a message's update options on to
  `updateChatMessage` (`dice-core.mjs`). `transforms.mjs`, a new harness, runs T1 to T9 in four
  runs, under dnd5e 5.3.3 and 6.0.5, with and without Midi-QOL (item 132): which apps read
  transformations with a choice (`transforms`), and the hello's rolls ending with it; the sheet's
  `transform` blocks, labelled at each level, `choosable` on a character's own by Challenge Rating
  alone and `atOnce` on Midi-QOL's own, and none to an older app; the listing, `cr` null where
  there's no limit; the card's flags and its line, just before its buttons' row and once on a card
  drawn twice; its Transform turning the selected tokens into the creature chosen, without dnd5e's
  browser, and a Shift-click opening the browser at the level cast; the refusals "activity",
  "creature", "target", "scene" and "invalid", with nothing spent; Midi-QOL transforming as it's
  cast, its own on its user alone at the user's token; and two characters' uses at once. dnd5e's
  transformation stand-in ports dnd5e's card Transform, a `queryActor` a case answers, which notes
  the level, Midi-QOL's transformation as it's used, and Polymorph and Shapes of the Pack
  (`transform5e.mjs`); `activity5e.mjs`'s click on a card's button is shared. The hello's key order
  in `rolls`, `companion-saves`, `later-dice`, `typed`, `summons` and `targets` now ends with
  `transforms`, and `wildshape.mjs`'s U28 reads the setting's new name. `test/README.md` and
  `CLAUDE.md` count 57 harnesses and 143 runs, where they counted 55 and 135. The import guard puts
  the new `feature-slots.mjs` in the Ground layer, `sheet-transform.mjs` and `wild-shape-cards.mjs`
  in the Sheets layer and `command-transform.mjs` in the Commands layer (`test/import-layers.mjs`):
  the module's 92 scripts, 88 in v0.58.0, still stand in seven layers with no loop among their
  imports. (module, items 131, 132, 133 and 145)
- **Refactors.** The rules of which chip can be chosen, kept twice, once in each picker, are one set
  in use-picker's utils (`poolChips`, `levelChips`, `ammunitionChips` and `modeChips`), and a row of
  chips and a long list of ways or creatures share the one Tab stop and the arrows with Wild Shape's
  Beasts and a summoning's creatures (`stopOf` and `arrows`, `src/utils/arrows.ts`) (item 123);
  `arrows.ts` moves, its code unchanged, from the sheet's utils, `src/features/sheet/utils/`, to the
  app's, `src/utils/`, beside `tab-keys.ts`, so that the theme, a shared component that imports no
  feature, can take them too; its header says why, and its five importers' lines change with it
  (item 141); `focusRowIfLost` moves unchanged to the favorites' `utils.ts`, for both their hooks
  (item 110); and the module's summon pool and its listing's loop move from `command-summon.mjs` to
  `pack-creatures.mjs` (`summonPoolOf`, `creatureOf` and `creaturesIn`), for a transformation's
  listing to read them without an import of `command-summon.mjs` (item 132). (app and module, items
  110, 123, 132 and 141)
- **Docs for v0.59.** README.md's supported-versions table gains v0.59.0: a feature's way that names
  the slot it spends and may spend a higher one, a transformation with a choice cast from the app,
  and a spell's card from Wild Shape pointed at the druid's own spell, with what an older module
  does instead; its Tested line gains module 0.58.0, which `e2e/skew.conf` now lists.
  `e2e/README.md`'s files table says that the summons suite loads, since module 0.59.0, dnd5e's
  transform activity, the card's Transform and its Shift-click, and with `MIDI=1` Midi-QOL's
  transformation as it's cast. Help says who can be targeted (Attacks), that a feature's way names
  its slot (Spells and features), where the toasts go with keyboard focus (Roll results), that a
  transformation such as Polymorph is cast from here, in the Gamemaster's own words at their seat,
  that a feature's spell slot comes with module 0.59.0 (What your Gamemaster turns on), and, in a
  new last section, Signing in and out. The module's `PROTOCOL.md` has four "Module 0.59.0" entries:
  a Wild Shape form's cards pointed at the character's copy as the form is deleted, each sent again
  in `chat.message.updated`; `featureSlots` and a feature's or an item's `spellSlot`; a `use`'s
  `slot` for it, refused `"slot"` at any other level; and `transforms`, the sheet's `transform`, a
  `use`'s `transform`, a transformation's listing, `cr` `null` for no limit, its card's flags, line,
  Transform and Shift-click. Its Transformations section adds that Midi-QOL's own on its user alone
  is cast at the user's token, refused `"target"` and `"scene"`. The module's `README.md` gains a
  Transformations bullet, says a feature's slot way is spent at the level chosen and a form's cards
  follow the druid after the return, names the setting "Summoned and transformed creatures come
  from" throughout, adds a behavior note on how a transformation's creature is answered as it's
  cast, and gives its Layout rows to `feature-slots.mjs`, `sheet-transform.mjs`,
  `command-transform.mjs` and `wild-shape-cards.mjs`, widening seven more, and its Finished in
  Foundry bullet says which transformations an older app leaves to Foundry or uses as it is; its
  `CLAUDE.md`'s layers say what those four hold, it counts 57 harnesses and 143 runs, it says four
  kinds' runs share `command-charges.mjs`, as they have since 0.58.0, and its rule on what an older
  app is sent adds that a field sent only to an app that reads it, as a sheet's `inFoundry` and
  `spellSlot`, says what the module makes too; and its `test/README.md`'s rows for `dice-core.mjs`,
  `activity5e.mjs` and `transform5e.mjs` say what batch 15 gave them. (app and module, items 109,
  119, 131, 132, 133 and 140)
- **ROADMAP kept current.** ROADMAP.md gains a v0.59 section, the release candidate, listing twelve
  checks to make at the table before module v0.59.0 is tagged: Wild Companion's spell-slot way, a
  console line saying how the table's copy spends and scales, then its Use at the 2nd from the app;
  Polymorph's activities, from the console; Polymorph cast from the app, its creature chosen and the
  card's Transform making it without dnd5e's compendium browser; Polymorph under Midi-QOL,
  transformed as it's cast, and whether one that leads with a save opens dnd5e's browser; Moonbeam's
  card after Wild Shape's return, a console line naming whose spell it is before and after, and
  again under Midi-QOL; a long chat log; for Public device, Discord's and Google's screens,
  Discord's app installed, the app on the Home Screen, and a shared device that's signed in now;
  and the theme's and Roll results' arrow keys, pressed in no end-to-end check; with Safari's
  keyboard focus and screen readers as optional checks outside the table. v0.57's and v0.58's
  checks stay as they were, not yet tried at the table. Under "Before v1.0", batch 15 reads as
  done, its fourteen items taken out with a line saying so where each run of them stood, six of
  them, which joined it on 2026-12-08, under "Found while building Batch 15"; the plan's opening
  says batches 1 to 6 and 8 to 15 are done, and that on 2026-12-08 batch 16 gained one item and
  batches 19 to 21 were set, on the owner's word. Items 141 to 153, under "Found while building
  Batch 15", are what batch 15 found. The theme's and Roll results' radio groups, which didn't
  answer the arrow keys (141); cookbook's count of dishes within the minute and companionsaves'
  part 8 straight after part 7's card, flaws of the checks' own (142 and 143); a fixed spell level
  on anything but a spell naming the wrong slot (145); character-pane's Bardic Inspiration test
  under load (146); and a transformation's request and tray words, pinned by the e2e alone (151),
  joined batch 15 and are done. One switch, drawn five times (149), is in batch 16; the turn's toast
  over the sheet's row of tabs (147) and menus and popovers under the toasts (148) are in batch 19,
  the toasts and the layers; the tray not naming, under dnd5e, a set creature chosen as a
  transformation's Form (150) is in batch 20, with item 135, a creature at each seat; a slot given
  back at a higher level (144) is in batch 21, with item 139, spell slots; and a radio group's arrow
  keys with a modifier held (152) and Show's All and Prepared, and the Actions layout, drawn as
  pressed buttons (153) are in no batch yet. Items 147 to 150 say what their sizing of 2026-12-08
  found: the turn's toast over the companions' tabs, and half over a phone's End turn heading; seven
  popovers, under the dice too; five switches, not six; and the transformation's card already naming
  the creature. Item 120 adds that batch 15's transform pass saw its Fireball check fail at 41 once
  more, and item 135 widens to a transformation's creature at the Gamemaster's seat. The known
  limits say that the picker says whom it lists; how a feature's way spends a higher slot, its
  damage on its own, that an item at a fixed spell level spends its slot as dnd5e raises its use and
  is offered no higher one, and that a way that gives a slot back is used at its own level
  (item 144); where the toasts go with keyboard focus, and where they don't (item 147), and that the
  favorites are drawn anew as the window gives them a column of their own; that a spell's card from
  Wild Shape works after the return; what's left to Foundry of transformations, and that under dnd5e
  one whose set creature isn't found is used from the app as it is; the levels at which a spell's
  transformation into one creature is turned down; at which seat a transformation's creature is
  chosen (item 135), from the setting now named "Summoned and transformed creatures come from";
  where Midi-QOL's own on its user alone is cast; the tray's words for a set creature (item 150);
  and what Public device does and doesn't. (app)

## v0.58.0 — 2026-12-03

### Features

- **Restore a use.** Hold a spell's, feature's or item's row or its button, such as Use or Cast, or
  right-click either, or open its uses: "Restore 1 · Wild Shape" gives back one spent, from the
  count you see, with a line in the game's chat ("Regains 1 · Wild Shape"); greyed "None used" at
  full. The uses count stays a button at none left, its popover restoring alone. Needs Sending
  Stone 0.58.0 in Foundry; with an older one there's no Restore and the count at none is text. (app
  and module, item 128)
- **A Cast for a summoning whose creature isn't in Foundry, and a Use for a transformation into one
  creature.** The row, in a list or a table, says "No creature in Foundry" or "Gamemaster
  transforms"; the picker asks only the level; the card is posted for the Gamemaster to place the
  creature by hand or press Transform. A spell's transformation cast at a level where it offers
  anything but one creature is turned down, and one turned down at the table says to cast it in
  Foundry (or use it, for a feature). Before, the row had no Cast or Use. Not for Midi-QOL's own
  transformations, while its Replace dnd5e activities is on, as by default. Needs Sending
  Stone 0.58.0 in Foundry. (app and module, item 129)
- **Choose the creature you summon.** A summoning by Challenge Rating, such as the 2014 Conjure
  Animals or Conjure Fey, the 2024 Find Familiar or a druid's Wild Companion, now opens the picker
  even where it cast at one tap: after How many, Choose… lists the creatures of your campaign's
  compendiums that fit, strongest first, with a search, each with its size, type, Challenge Rating,
  armor class and speeds. Choose one and the card in Foundry says what you chose, "Chosen on Sending
  Stone: Wolf for 2 × Challenge Rating of 1 or lower", and your Gamemaster's Summon places it, as
  many as the summoning brings, without dnd5e's compendium browser (Shift-click Summon to pick
  another). Leave it, or press × beside it, and your Gamemaster chooses, as before. The 2024 Conjure
  Animals summons its Spectral Animals as before. Your Gamemaster names the compendiums: Summoned
  creatures come from, under Summoning on the campaign's Player actions (dnd5e's Monsters (SRD) and
  Actors at first). Needs Sending Stone 0.58.0 in Foundry; with an older one it's cast as before,
  and your Gamemaster picks the creature in Foundry. (app and module, item 130)

### Fixes

- **Use spends a use, where a feature can be used more than one way.** Wild Companion's Use now
  summons with Wild Shape, which it spends; summoning with a spell slot is listed beneath it with a
  Use of its own, in a list or a table. Before, Use was the first way and spent a 1st-level spell
  slot without saying so. (app, item 127)
- **A spell begun in Wild Shape goes on after it.** A Moon druid's Moonbeam or Fount of Moonlight,
  cast as a beast, is still concentrated on when Wild Shape ends, from the app or in Foundry, with
  its time left: it stays on her sheet with End, and what it keeps up, on her or on others, stays
  tied to it. Where the module ends the form at 0 hit points or Incapacitated, she stops
  concentrating, as the rules say. Needs Sending Stone 0.58.0 in Foundry; with an older one, the
  spell ends with the form. (module, item 76)
- **A concentration ended on one side of Wild Shape ends on both.** Where the module times a 2024
  druid's Wild Shape, with Allow Players to use Wild Shape from the app on, a spell she concentrated
  on before she shaped, ended on the beast or on her own sheet in Foundry, now ends on the other as
  well, with what it keeps up, not at the return; elsewhere, and with an older Sending Stone, it
  ends at the return, as before. Needs Sending Stone 0.58.0 in Foundry. (module, item 76)
- **An effect changed on a Wild Shape form comes back changed.** One of the druid's own effects
  applied again for longer on the beast, turned off, or edited by the Gamemaster comes back as the
  beast left it, not as it was before. Needs Sending Stone 0.58.0 in Foundry; with an older one, the
  druid comes back with the old copy. (module, item 77)
- **A beast knocked out comes back whole.** A druid whose beast is knocked Unconscious from the
  token's menu, or put to Sleep, comes back Unconscious or Sleeping and Prone, each once, with her
  tokens put back and Wild Shape's chat line posted. dnd5e's own Prone could clash with the
  module's, and then the rest of her return was lost. A condition or concentration that can't be put
  on or taken off as Wild Shape ends is now logged and the rest of the return made. Under dnd5e 6
  she is no longer asked to end a concentration that Wild Shape's end is ending. Needs Sending
  Stone 0.58.0 in Foundry; with an older one, the clash can still happen. (module, items 76, 78
  and 137)

### Enhancements

- **Hiding, Marked, Sleeping and other statuses come back from Wild Shape.** Dodging, Ethereal,
  Hiding, Marked, Sleeping, Stable and cover put on from the token's menu come back with the druid
  as conditions do, and one of hers taken off the beast is taken off her; a beast put to Sleep comes
  back asleep and Prone. Burrowing, Flying and Hovering stay the beast's. Needs Sending Stone 0.58.0
  in Foundry; with an older one, they stay where they were. (module, item 78)

### Maintenance

- **A migration.** `20261202090000_restores_uses` keeps whether a campaign's module, 0.58.0 or
  later, restores a use spent from the app, for Help, from the campaign's next hello. (app,
  item 128)
- **End-to-end checks.** `uses` checks Wild Companion's row led by "Summon with Wild Shape · 1
  more", its Use spending a use of Wild Shape and no spell slot, and "Summon with Spell Slot"
  beneath it (item 127); Wild Shape restored from a touch held on that Use at 390 px, which opens
  the row's menu and uses nothing, from a right-click on the row at 1280 px, and from its count at
  none, whose popover offers Restore 1 alone, with "None used" greyed at full and the line in the
  game's chat (item 128); and Shape of the Wolf, a transformation into one set creature, used as it
  is, at no one, the tray saying the Gamemaster transforms, then counted 0 of 1, its Use greyed and
  sending nothing, and restored from its held Use; and at 1280 px in the Table layout, its row
  saying "Gamemaster transforms" and Wild Companion's led alike (item 129). Under Midi-QOL the
  transformation stays Foundry's. With module 0.42.0 Wild Companion has no Use and reads "Used in
  Foundry", nothing offers Restore and Wild Shape's count at none is plain text; that run now goes
  on past Prepare, where it stopped. `summons` casts the 2024 Conjure Animals, its creature found
  nowhere, at 4th level: "No creature in Foundry", only its level asked, nothing placed, and the
  tray's "…places one by hand" at the player's seat and "…you place one by hand" at the
  Gamemaster's; with module 0.53.0 it reads "Used in Foundry", with no Cast (item 129). Its new part
  9 (item 130): the app answers `summons: 2`, and the hello lists `summonCreatures` right after
  `endEnchantment`; the 2014 Conjure Animals at the 3rd reads How many and Creature; Choose…, by
  Enter, lists the campaign compendium's six Beasts of CR 1 or lower, strongest first, with focus on
  Back, "wol" finds 2 of 6, and ArrowDown moves the check; Choose Wolf turns back with focus on
  Change…, the 3rd and its band kept; Cast sends the Wolf, and the tray reads "…your Gamemaster
  places 2 × Wolf in Foundry"; the card's line, with the Gamemaster's "Shift-click Summon to pick
  another."; the card's Summon places two Wolves without dnd5e's compendium browser, and Shift-click
  opens it; the list at 390 px by touch and at 1280 px by mouse, in one column, nothing sideways,
  and nothing of it showing below Choose; and the Gamemaster's seat choosing none. A new run with
  module 0.57.0 shows the Creature row with no Choose…, nothing listed or sent, and the card's
  Summon opening the browser. `attacks` keeps `restore` among the roll kinds kept from the hello,
  and `feedback` names a count with some used "Spend or restore" from module 0.58.0 (item 128);
  `attacks` and `uses` keep `summonCreatures` among those kinds too, and `uses` presses Use in Wild
  Companion's picker, which now opens for its creature to be chosen (item 130). So `uses` wants 187,
  185 under Midi-QOL and 139 with module 0.42.0, where it wanted 165, 168 and 132, and `summons` 54
  in each of its three runs, 5 with module 0.53.0 and 36 with module 0.57.0, where it wanted 33
  and 4. `wildshape` checks, at the end of its part 10, Moonbeam cast and concentrated on as the
  Black Bear (the Wolf under dnd5e 6.0.5) going on after the return, her stored sheet listing the
  concentration, named Moonbeam, and Moonlit on her Effects tab; and End on it from her sheet,
  confirmed, ending it, the concentration and Moonlit gone from her in Foundry and on her stored
  sheet (item 76). So `wildshape` wants 109, and 35 under dnd5e 6.0.5, where it wanted 107 and 33.
  `e2e/lanes/lanes.conf` gives `uses` 619 s and `summons` 215 s, where it gave 515 s and 120 s, and
  `e2e/skew.conf` lists module 0.57.0. `e2e/README.md` counts 63 suites and 149 runs, where it
  counted 148. (app, items 76, 127, 128, 129 and 130)
- **Jest tests.** Tests pin which ways lead a row and what a list's row, a table's and the rows
  beneath say (`waysOf`, `ledAction`, `rowNotes`, `activityDetail`, `inFoundryNote` and
  `finishingOf`, `action-entry/utils.test.ts`), both layouts alike, Wild Companion's led Use among
  them (`actions-tab.test.tsx`, items 127 and 129). Others pin Restore (item 128): what a row's menu
  offers to restore and why one is greyed (`restoring/utils.test.ts`, `item-menu/utils.test.ts`);
  the counters the sheet shows, read once for each sheet (`sheet-counters.test.ts`,
  `use-shown-counter.test.ts`); the uses button and its popover (`uses-button.test.tsx`); a press on
  a Use opening its row's menu (`action-entry.test.tsx`); a restored counter waiting for the game
  until its count changes (`use-counter-waits.test.ts`); the request's schema and checks, `from`
  among them (`roll-request.test.ts`, `checks.test.ts`); `restoresUses` kept from the hello
  (`campaign-events.test.ts`, `table.test.ts`); the tray's and Help's words; and a row's menu
  through to the request (`restore.integration.test.tsx`). They pin the schema reading `inFoundry`
  (`sending-stone.test.ts`), the app answering it last (`src/app/api/events/route.test.ts` and the
  routes golden), no targets for a use made as it is (`uses.test.ts`, `checks.test.ts`), and the
  tray's words at both seats, a transformation turned down at the table saying to use it in Foundry
  whatever the cause (`tray-words.test.ts`, item 129). Others pin a summoning's creature chosen
  (item 130): its words, "Medium Beast · CR 1/4", "6 creatures of CR 1 or lower", "2 of 6 …" and ",
  and more in Foundry" (`summons.test.ts`); which summonings list their creatures, at whose seat,
  and what they're listed by, a cantrip's 0 and none at no level (`use-picker/utils.test.ts`); the
  sheet's `choosable` and the listing cut at 200 (`sending-stone.test.ts`); a use's `creature` and
  the listing's strict shape (`roll-request.test.ts`); the request's checks, a companion's seat
  among them (`checks.test.ts`, `gate.test.ts`, `views.test.ts`, `lifecycle.test.ts`,
  `roll-requests.test.ts`, `roll-kinds.test.ts`); the tray at both seats (`tray-words.test.ts`); a
  list keeping the latest ask's answer (`use-summon-creatures.test.ts`); the picker's flow, How many
  and Creature, Choose… with focus on Back, the arrows, Choose with focus on Change…, Choose taking
  the creature checked though a search hides it, ×, a new level dropping the creature, and Cast
  sending it (`use-picker.test.tsx`, `summons.integration.test.tsx`); and the app answering
  `summons: 2` (`route.test.ts` and the routes golden). A roving radiogroup's arrows are shared by
  Wild Shape's Beasts and the summoning's creatures (`src/features/sheet/utils/arrows.ts`). (app,
  items 127, 128, 129 and 130)
- **The module harness.** `charges.mjs` pins `restore` (item 128): offered in the hello right after
  `spellSlot` wherever players may attack, never among a companion's kinds; Lucky restored from 0
  left, then 2 from 1, its line "Regains 1 · Lucky" posted for everyone and never saying how many
  there are; an activity's own uses and a resource restored, each named; refused with nothing
  written or posted from a count it isn't ("changed") or past its maximum ("full"); what a spend may
  not spend refused as a spend is, and a malformed restore or a companion's; and the Gamemaster's
  restore posted as the player's, marked theirs. It now runs under dnd5e 6.0.5 too. `wildshape.mjs`
  pins Wild Shape restored while shaped, on the form's copy and carried back on her return;
  `hitpoints.mjs`, `coins.mjs` and `preparing.mjs` a `from` beside them refused; and `attacks.mjs`,
  `uses.mjs` and `companions.mjs` find `restore` among the kinds, or not among a companion's. A new
  harness, `in-foundry.mjs`, pins uses finished in Foundry (item 129) under dnd5e 5.3.3 and 6.0.5,
  with and without Midi-QOL: how `features.inFoundry` is read; an older app's sheets unchanged; a
  summoning whose creature isn't found marked, one found never, and one offered at no level of its
  user's not; Shape of the Wolf, a transformation into one set creature, marked, counted, used once
  through dnd5e's own use with nothing transformed and its card flagged with the Wolf, and restored;
  Shapes of the Pack read again at the level it's cast at; Call the Lost cast at 4th level, nothing
  placed; the refusals ("target", "invalid", "activity", "consume"); a staff's Cast marked and a
  forward not; a heartbeat's answer that turns the feature on or off sending the sheets again, once;
  a druid's form's sheet marking what it holds; and, with Midi-QOL's Replace dnd5e activities off,
  dnd5e's own transformation marked and used. Foundry's transformation stand-in ports dnd5e's
  Transform activity's use, with Midi-QOL's in its place or beside it as its Replace dnd5e
  activities says (`transform5e.mjs`), and dnd5e's item stand-in prepares a uses maximum stored as
  text, as dnd5e does (`activity5e.mjs`). The import guard puts the new `in-foundry.mjs` in the
  Ground layer and `pack-creatures.mjs`, the compendium reading moved out of `wild-shape.mjs` for
  Wild Shape's Beasts and a summoning's creatures alike, in the Sheets layer
  (`test/import-layers.mjs`): the module's 88 scripts, 86 in v0.57.0, still stand in seven layers
  with no loop among their imports. `wildshape.mjs` also pins, under dnd5e 5.3.3 and 6.0.5 and with
  Midi-QOL, what the end of Wild Shape keeps and leaves: Moonbeam begun as the Wolf put on her after
  every kind of return, with its id and its time left, naming her own spell, what it keeps up on her
  and on Rowan tied to her copy, and under Midi-QOL its area's Region; tied back where the return
  throws or is refused, ended where her copy can't be made, never moved under a Polymorph, on the
  Wolf's own Bite or once run out; at 0 hit points or Stunned every concentration on the form ended,
  she coming back concentrating on nothing, with no prompt to her under dnd5e 6; and a concentration
  of hers from before ended on the Wolf or on her ended on the other at the bridge's next look
  (item 76). It pins an effect of hers applied again for longer, turned off or edited on the Wolf
  coming back as the Wolf left it, and one changed and then run out or taken off taken off her
  (item 77); Dodging, Ethereal, Hiding, Marked, Sleeping, Stable and the three covers put on and
  taken off as conditions are, and Burrowing, Flying and Hovering left the beast's (item 78); the
  Wolf put to Sleep or knocked Unconscious coming back with Prone once, made by dnd5e, her tokens
  put back and the chat line posted; and a condition that can't be put on or taken off logged by its
  name, the rest of the return made (items 76, 78 and 137). Foundry's and dnd5e's stand-ins keep
  dnd5e's registry of dependents, which forgets a dependent only as it's deleted, and an effect
  deleted by the Gamemaster deletes what depends on it, as dnd5e's does; a Region is found by its
  uuid; they make a status's own rider conditions, as Unconscious brings Prone, refuse a created
  effect whose id the actor already holds, as Foundry does, and note dnd5e 6's prompt to end a
  concentration (`effects-core.mjs`, `transform5e.mjs`). Where they still differ from dnd5e (a bare
  tie on a world actor, dnd5e 6's start outside a fight, when dnd5e makes its riders), their rows
  say so. `summons.mjs` pins a summoning's creature chosen in the app (item 130), under dnd5e 5.3.3
  and 6.0.5, with and without Midi-QOL: `choosable` on the 2014 Conjure Animals and Conjure Fey and
  on Wild Companion for an app that reads 2, never on Find Familiar 2014, a staff's Cast row or a
  companion's sheet, and the sheet as before for an app that reads 1; `summonCreatures` in the hello
  right after `endEnchantment`, never among a companion's kinds; the creatures listed from the
  campaign's compendiums, strongest first, with their type, armor class, speeds and compendium, one
  in a summon's folder, a character and an unticked compendium's left out, at the level cast
  (Conjure Fey's Giant Ape, CR 7, listed at the 7th and not at its own 6th), cut at 200; every
  refusal of a listing, beside each other kind's field among them; a use's `creature` on its card
  and in its line, refused where it doesn't fit the level cast; the card's Summon placing the chosen
  creature, as many as the band summons, without dnd5e's compendium browser, from dnd5e's copy of a
  spell cast above its level too, and the browser opened for Shift-click, another band, a card with
  none or a creature gone; and Wild Companion's spell-slot way cast as the Owl, a 1st-level slot
  spent as dnd5e spends it. `wildshape.mjs` pins Summoned creatures come from ticked and saved for
  each campaign, and `dialog.mjs` a new campaign's Monsters (SRD) and Actors; `coins.mjs`,
  `preparing.mjs` and `hitpoints.mjs` a listing beside them refused; and `attacks.mjs`, `uses.mjs`,
  `companions.mjs` and `effects.mjs` find `summonCreatures` among the kinds, or not among a
  companion's, `effects.mjs` the Summoning fieldset too. dnd5e's activity stand-in places a summon
  past its `dnd5e.preSummon` hook to the creature it fetches, by Challenge Rating from an own
  `queryActor` before the class's, which opens a counted compendium browser, takes a Shift-click,
  and spends spell slots as dnd5e's `consumeSpellSlots` does (`activity5e.mjs`); Foundry's
  transformation stand-in has an Actor compendium and `packs` (`transform5e.mjs`). `test/README.md`
  and `CLAUDE.md` count 55 harnesses and 135 runs, where they counted 54 and 130. (module, items 76,
  77, 78, 128, 129, 130 and 137)
- **Docs for v0.58.** README.md's supported-versions table gains v0.58.0; its Tested line gains
  module 0.57.0, which `e2e/skew.conf` now lists. Help says that where a feature can be used more
  than one way, such as Wild Companion, its button uses the way that spends a use; and, where the
  campaign's module is 0.58.0 or later (`restoresUses`, a new campaign column kept from the hello),
  how to restore a use and that a summoning whose creature isn't in Foundry, or a transformation
  into one creature, has a button the Gamemaster finishes in Foundry, in the Gamemaster's own words
  at their seat; it lists restoring a use (0.58.0) among a recent module's. The module's
  `PROTOCOL.md` says, since module 0.58.0, that `restore` is a new kind among
  `features.rolls.kinds`, right after `spellSlot`, with its `counter`, `count` and `from`, its
  refusals ("changed", "full", a companion's "of") and its "Regains" line; and that a listener
  answering `"inFoundry": 1` is sent `inFoundry: true` on a summon activity whose creatures can't be
  found, where dnd5e offers it a profile at its own level, and on a Transform activity into one set
  creature, a `use` of one made as it is, at no one (Uses finished in Foundry); with its three
  "Module 0.58.0" entries. Its Wild Shape section says, since module 0.58.0, what the record's new
  `changed` holds; that at 0 hit points or Incapacitated every concentration on the form ends first,
  and that while the character is shaped a concentration of theirs ended on one side is ended on the
  other; and that what the character began in form, an effect of theirs changed on it, and Dodging,
  Ethereal, Hiding, Marked, Sleeping, Stable and the covers come back, a condition another brings as
  dnd5e's rider left to dnd5e, and one that can't be put on or taken off logged; with a fourth
  "Module 0.58.0" entry, which says that none of it is sent or taken. It says, since module 0.58.0,
  how a player chooses a summoning's creature (Choosing the creature): `choosable` on a summoning by
  Challenge Rating for a listener that answers `"summons": 2`; the kind `summonCreatures`, right
  after `endEnchantment`, with its `item`, `activity`, `profile` and `level`, its answer's
  `creatures`, `more` and `cr`, and its refusals; and a `use`'s `summon.creature`, refused
  `"creature"` where it doesn't fit; with a fifth "Module 0.58.0" entry. Its `README.md` says so in
  Spending charges, a new Finished in Foundry bullet, the line on what's left to Foundry, and its
  Layout's rows for `command-charges.mjs`, `command-uses.mjs` and a new `in-foundry.mjs`; for Wild
  Shape in its behavior notes, its Midi-QOL one among them, and its Layout's rows for
  `wild-shape-effects.mjs` and `wild-shape-hooks.mjs`; and for summoning in Players' attacks and
  spells, its settings table's Summoned creatures come from, a behavior note on the card's Summon
  button, and its Layout's rows for `sheet-summon.mjs`, `command-summon.mjs` and a new
  `pack-creatures.mjs`, the compendium reading Wild Shape's Beasts and a summoning's creatures
  share. Its `test/README.md`'s rows for Foundry's, dnd5e's and Midi-QOL's stand-ins say what they
  now model, and `test/harness-all.sh`'s comments say what each new run pins; and its `CLAUDE.md`'s
  Ground layer names which apps read uses finished in Foundry, its Sheets layer the creatures a
  compendium's index lists, and its Commands layer a summoning's creatures listed and the one chosen
  placed from its card. (app and module, items 76, 77, 78, 127, 128, 129 and 130)
- **ROADMAP kept current.** ROADMAP.md gains a v0.58 section, the release candidate, listing five
  checks to make at the table before module v0.58.0 is tagged: Wild Companion, a console line saying
  what the table's copy spends and summons, then its Use spending Wild Shape and its creature chosen
  in the app and placed by the card's Summon without dnd5e's compendium browser; the Player's
  Handbook's Conjure Animals, a console line saying whether its Spectral Animals are found, and its
  Cast where they aren't; Restore from a held Use on a phone; Moonbeam begun as a beast going on
  after the return; and a beast put to Sleep or knocked Unconscious coming back with Prone once, and
  under dnd5e 6.0.5's Auto-Apply Downed a druid whose beast drops to 0 hit points coming back
  Unconscious and waking as she's healed (item 134). v0.57's four checks stay as they were, not yet
  tried at the table. Under "Before v1.0", batch 14 reads as done, its seven items taken out with a
  line saying so where each run of them stood, and the plan's opening says batches 1 to 6 and 8 to
  14 are done. Items 131 to 136, under "Found while building Batch 14", are what batch 14 found: a
  feature's spell-slot way spent only at its own level (131); transformations with a choice, still
  used in Foundry (132); a spell's card from Wild Shape that no longer finds its spell after the
  return (133); dnd5e 6's auto-applied Unconscious that can come back on the druid without dnd5e's
  mark, so that healing her doesn't lift it (134); a summoning's creature not chosen at the
  Gamemaster's seat (135); and tidy-ups found building item 130 (136). Item 137, the clash with
  dnd5e's own Prone at Wild Shape's return, found and fixed in this batch, reads as done. Item 125,
  the module harness's `later-dice` rows that cross a minute, adds that batch 14's final checks saw
  it fail so once more, under load, and pass run again. The known limits say how a summoning's
  creature is chosen and where it comes from, what's left to Foundry of summonings and
  transformations, what Restore gives back, that a feature whose activity names nothing to spend
  spends none from the app, and what the end of Wild Shape keeps and leaves. (app)

## v0.57.0 — 2026-12-01

### Fixes

- **"In combat" read as Midi-QOL reads it.** With Midi-QOL's Requires Targets set to "in combat", a
  spell, feature or attack from the app by a creature in an encounter the Gamemaster doesn't have
  up, on the scene they view or linked to none, is refused before it's made where it needs a target
  and has none, or goes past its count. The player reads "a target can’t be picked, or there are too
  many" (or, where its only picks aren't on the Gamemaster's screen, "your Gamemaster isn’t viewing
  that target’s level or scene"), and nothing is spent. Needs Sending Stone 0.57.0 in Foundry; with
  an older one, Midi refuses it after its card is made ("your Gamemaster’s game stopped it").
  (module, items 101 and 124)
- **An area cast under Midi-QOL's Auto Target has no Place Template on its card.** Under Midi-QOL
  with Auto Target on as it's cast, the card of an area cast from the app that Midi doesn't place
  around its caster itself, such as Shatter or Burning Hands, no longer has dnd5e's Place Template
  button; its other buttons stay. Pressed by the Gamemaster before the damage was in, it had Midi
  take whoever was in the template as its targets and count none of them hit, so no one was asked to
  save and no one took the damage. With Auto Target off, Midi's default, the button stays and only
  draws the area. Needs Sending Stone 0.57.0 in Foundry. (module, item 116)
- **An area's damage waits for the Gamemaster to see its targets.** Under Midi-QOL with Auto Target
  off, its default, a player's damage for an area such as Shatter is refused while the Gamemaster
  views another scene, or another level than one of its targets'. Its row reads "Not made at the
  table: your Gamemaster isn’t viewing that target’s level or scene", and the damage is offered
  again; sent again once the Gamemaster is back, it's rolled at those ticked. Before, Midi took the
  area's targets from the Gamemaster's as the damage was rolled: it found none on another scene, and
  left out those on another level, so they weren't asked to save or hurt, though it read as made. An
  area attack, and an area under Auto Target on, are made as before, as Midi keeps their targets
  from the cast. With Allow targets off your screen on, it's made as before, for the Gamemaster to
  apply from the card. A cast from before 0.57.0 is rolled as before. Needs Sending Stone 0.57.0 in
  Foundry. (module, item 117)

### Maintenance

- **Jest tests.** A test pins damage the game refused because its targets are off the Gamemaster's
  screen (`"scene"`) offered again, as damage it refused before rolling any is
  (`src/features/rolling/hooks/use-table-rolls.test.tsx`). (app, item 117)
- **The module harness.** `targets.mjs` pins, under Midi-QOL with both dnd5e releases, Requires
  Targets "in combat" read as Midi reads it: a caster only in a second encounter, not up and never
  begun, refused beforehand past a plain count and at no one, whether it's linked to the scene
  viewed or to none, and made where it's linked to another scene; the encounter up refused, as
  before; and, called directly, a token's own creature found by its token alone, a world actor by
  the actor id its combatant stored, and a Wild Shape form not by the combatant that stored its
  druid's id, where Foundry's `inCombat` finds it. `companions.mjs` pins a Wolf on an unlinked
  token: its Howl at itself refused "scene" while its encounter is linked to no scene, and made once
  it's linked to another. Midi-QOL's stand-in reads "in combat" by a copy of Midi's `isInCombat`,
  and Foundry's stand-in has `game.combats.combats`; `uses.mjs`'s use out of every fight links its
  encounter to another scene (items 101 and 124). `targets.mjs` also pins, under Midi-QOL with both
  releases, an area cast from the app: its card without Place Template where Auto Target is on as
  it's cast, the spell's own or else Midi's, its save's button kept, a Self cone's and a saves-only
  area's alike, and with it where it's off, a press there drawing the area and changing no target; a
  card the Gamemaster makes meanwhile keeping its own; and its damage refused while the Gamemaster
  views another scene or level, with nothing rolled and their own targets left as they were, and
  made once they're back, or made as before for an area attack, Auto Target on, one target, a target
  deleted since, a cast from before 0.57.0 and Allow targets off your screen on; Auto Target read as
  the damage comes in, a spell's own before Midi's; and the scene kept on the card read with the
  picks, though the Gamemaster moves as it's cast. Midi-QOL's stand-in draws dnd5e's save and Place
  Template buttons on an area's card, as 5.3.3 draws them and 6.0.5 lists them, and takes Midi's
  press of Place Template on the Gamemaster's client (items 116 and 117). `test/README.md` and
  `CLAUDE.md` still count 54 harnesses and 130 runs. (module, items 101, 116, 117 and 124)
- **Docs for v0.57.** README.md's supported-versions table gains v0.57.0; its Tested line is as it
  was, as `e2e/skew.conf` is. The module's `PROTOCOL.md` says, since module 0.57.0, that Midi-QOL's
  Requires Targets "in combat" is read as Midi reads it, by every encounter Foundry has for the
  scene the Gamemaster views, in Spells and features, the attack's and the use's `targets` and
  Midi's checks beforehand, and corrects its 0.56.0 entry (items 101 and 124); and that under
  Midi-QOL an area's damage where Midi takes its targets from the Gamemaster's as it's rolled is
  refused (`"scene"`) while a target it was used at isn't drawn on their canvas, unless Allow
  targets off your screen is on, and that the card of an area Midi's Auto Target would retarget to a
  template placed from it has no Place Template button, in Spells and features and the attack's
  refusals beforehand (items 116 and 117); with its two "Module 0.57.0" entries. Its `README.md`
  says so in its Known limits and Layout, in "Targets you aren't viewing" and in "Areas are picked,
  not placed"; and its `test/README.md`'s rows for Foundry's and Midi-QOL's stand-ins say what they
  now model. Help is as it was: none of its words speaks of Requires Targets, Place Template or
  damage refused off the Gamemaster's screen. (app and module, items 101, 116, 117 and 124)
- **ROADMAP kept current.** ROADMAP.md gains a v0.57 section, the release candidate, listing four
  checks to make at the table before module v0.57.0 is tagged: a caster only in a second encounter
  under Requires Targets "in combat", refused from the app at four and at no one as Midi refuses the
  same Bless cast in Foundry, under dnd5e 5.3.3 and again under 6.0.5; Shatter's card without Place
  Template under Midi's Auto Target, and with it, drawing only the area, where Auto Target is off;
  an area's damage refused while the Gamemaster views another scene, and made once they're back; and
  whom an area's damage reaches under Auto Target on after the Gamemaster changes scenes (item 126).
  v0.56's check 5, that same caster under "in combat", not yet tried at the table, moves to them.
  Under "Before v1.0", batch 13 reads as done, items 101, 116, 117 and 124 taken out with a line
  saying so where they stood, and the plan's opening says batches 1 to 6 and 8 to 13 are done.
  Items 125 and 126, under "Found while building Batch 13", are what batch 13 found: the module
  harness's later-dice rows that cross a minute, which failed in two of batch 13's full harness runs
  (125), and Midi-QOL's damage at targets on a scene the Gamemaster has left, where Midi keeps the
  cast's, neither read nor tried (126). The known limits say what a module before 0.57.0 does under
  Requires Targets "in combat", that an area's card has no Place Template while Midi's Auto Target
  is on, and that the damage of an area that isn't an attack waits, under Auto Target off, while the
  Gamemaster views another scene or level. (app)

## v0.56.0 — 2026-12-01

### Features

- **Past a spell's limit, with a warning.** The picker no longer stops at a spell's count of
  targets: tick more, and a warning icon just left of the button at the list's foot, such as "Cast
  at 4 targets", says so, "Over this spell’s limit of 3 at 2nd level.", on hover, a tap or keyboard
  focus, and to a screen reader. The game casts it at every one ticked, as Foundry does. The same
  for a feature, an item or an area attack with a count, a breath weapon's too; one that isn't a
  spell's says "Over the limit of 3 targets.". A spell that takes one target is still a tap at its
  own level; cast higher, it's a list to tick, "Up to 1 at 3rd level.", so a second can be ticked
  with the warning. A feature or item that takes one target, but for a spell an item casts, is still
  a single tap. Under Midi-QOL, a spell whose target count is written as a formula, as dnd5e's own
  Bless's is, or any spell, feature or item while Midi's Requires Targets is "always", stops at its
  count as before, with no warning; while Requires Targets is set to apply only in a fight or only
  with tokens on the scene, more can be ticked with the warning, and the game refuses them as it's
  cast where the setting then applies. Needs Sending Stone 0.56.0 in Foundry; with an older one the
  picker stops at the count, as before. (app and module, item 121)

### Fixes

- **No more advice on target counts in the picker.** The line beneath the picker's lead, saying that
  in Foundry a spell takes as many targets at every level and that the Gamemaster could write its
  count as a formula of its level, is gone at both seats; the lead still says "Up to 3 at 2nd
  level." (app, item 121)

### Enhancements

- **All first on the Spells tab, with how many spells you have.** Show reads All, then Prepared on
  its right, in that order from the keyboard too. All says how many spells the tab lists under it,
  as "All (12)", read "All, 12 spells": cantrips, spells prepared or not, those always prepared,
  those cast at will, innately or as rituals, and those an item casts. It reads the same whether All
  or Prepared is chosen and whatever is searched, and no longer says how many Prepared hides; a
  screen reader still hears that as Prepared is pressed. (app, item 122)

### Maintenance

- **End-to-end checks.** `uses` checks the table's Bless, its count a plain 3, cast at 2nd level at
  four: the warning beside its button, shown on a tap and on Tab focus and hidden by Escape, and the
  game casting it at all four; with module 0.42.0, no fourth to tick. The warning sits just left of
  the Cast button, on its row: at 390 and at 320 wide the button's words stay on one line beside it
  up to "Cast at 20 targets", and the warning's words open above it, from its start at 390 and
  shifted in at 320, 8 px inside the dialog at both, the longest a picker says there too. Bless's
  count 3 + @scaling goes past 4 with the warning, but is held there under Midi-QOL, which reads it
  as a formula, and with module 0.42.0. Cure Wounds, one target, is a tap at 1st and, cast at 2nd, a
  tick list where a second is ticked with the warning, the same live line kept through a trip back
  to 1st; with module 0.42.0, the tap again. The Wand of Magic Missiles' darts tick past their count
  with the warning (item 121). `uses` also checks Show on Thorin's Spells tab at 390 px: All first,
  reading "All (12)", read "All, 12 spells", as many as the spells on his sheet in Foundry and the
  rows the tab lists, then Prepared on its right on the same line, and Tab from the search going to
  All, then Prepared. With his Wand of Fireballs marked not identified, which leaves out the
  Fireball it casts, All reads "All (11)", read "All, 11 spells", with one row fewer and within 2 px
  of its width at 12 in the app's font, and "All (12)" again once it is identified. Under Prepared,
  All reads the same and is as wide as before, while one row fewer is listed (item 122). So its runs
  want 165 and, under Midi-QOL, 168, where they wanted 155 and 158, and with module 0.42.0, 132,
  where it wanted 130. `uses` and `midi` find `moreTargets` last among the roll features the app
  keeps from the hello, and with module 0.42.0 `uses` finds none; `summons`, `companionsaves` and
  `laterdice` find it last among the hello's roll features; and `feedback` reads the search's live
  line, the first of the picker's two; those five suites want what they did (item 121).
  `e2e/lanes/lanes.conf` gives `uses` 515 s, where it gave 489 s: its three runs took 178, 179 and
  158 s on one lane in the landing's run of the six suites item 121 changed. `e2e/README.md` still
  counts 63 suites and 148 runs. (app, items 121 and 122)
- **Jest tests.** Tests pin how many spells a spellbook lists, every kind counted and a level with
  slots and no spells adding none, and All's words, "All (1)" read "All, 1 spell" and "All (9)" read
  "All, 9 spells" (`spells-tab/utils.test.ts`). The tab itself is pinned: All first and Prepared
  second, All reading "All (5)", named "All, 5 spells" and pressed the first time; no "hidden" in
  Show under Prepared, a screen reader still told how many; All's count the same through a search
  and under Prepared; and Show all focusing All by its new name (`spells-tab.test.tsx`, item 122).
  Others pin the picker's warning, its words and when it shows (`overOf`, `overLine`, `tickedOf`),
  and when one target is a tap or a tick list (`tapsOne`, `use-picker/utils.test.ts`); and the
  server taking more where the game does (`takesMore` in `src/utils/uses.test.ts`, and the checks of
  a use and an area attack in `checks.test.ts`). They pin the schema reading `capped` and
  `moreTargets` (`src/schemas/sending-stone.test.ts`) and the app answering `moreTargets`
  (`src/app/api/events/route.test.ts`); the picker's icon on hover, a click and Escape, its live
  line kept across a level chip, and the stop where capped (`use-picker.test.tsx`); and the pane
  passing `moreTargets` (`character-pane.integration.test.tsx`, item 121). (app, items 121 and 122)
- **The module harness.** `targets.mjs` pins, in all four of its runs, more targets than a count
  taken from an app that answers `moreTargets`, an older app refused as before, and how an answer's
  `moreTargets` is read. Under Midi-QOL it pins the refusals Midi would make, past a formula count
  and past any count while Requires Targets applies as the use is made, and the `capped` mark on the
  uses Midi holds, sent again as the answer or Midi's settings change it, never on a use on its user
  alone nor on one with no count. `companions.mjs` and `wildshape.mjs` pin the mark on a companion's
  sheet, a Wild Shape form's and an unshaped druid's, and none to an app before 0.56.0. `rolls.mjs`,
  `typed.mjs`, `summons.mjs`, `later-dice.mjs` and `companion-saves.mjs` find `moreTargets` last
  among the hello's roll features. Midi-QOL's stand-in holds a use to its count where Midi does:
  past a formula count at AoETargetConfirmation, and past a plain count while Requires Targets
  applies, "tokens" among them, and "combat" read, as the module reads it, by the encounter the
  Gamemaster has up (`midi-fake.mjs`). The import guard puts the new `target-counts.mjs` in the
  Ground layer (`test/import-layers.mjs`). `test/README.md` and `CLAUDE.md` still count 54 harnesses
  and 130 runs. (module, item 121)
- **Docs for v0.56.** README.md's supported-versions table gains v0.56.0; its Tested line is as it
  was, as `e2e/skew.conf` is. The module's `PROTOCOL.md` says, since module 0.56.0, that a listener
  whose answer to a hello or heartbeat says `"moreTargets": 1` may send a use, or an area attack,
  more targets than its `count`, and reads `capped`, a heartbeat's answer that turns it on or off
  having the sheets sent again; that the hello's `features.rolls` ends with `moreTargets`; that an
  activity's `targets` and an `attackArea` are marked `capped` where Midi-QOL holds the use to its
  count beforehand, a count written as a formula or any while Midi's Requires Targets is "always",
  on a character's sheet, its Wild Shape form's and a companion's; and that past a count a use is
  still refused (`"target"`) for one used on its user alone and, under Midi-QOL, past a formula
  count or past any count while Requires Targets applies as the module reads it, its "in combat" by
  the encounter the Gamemaster has up, where Midi reads any on the scene they view and refuses after
  its card (`"midi"`) ("Spells and features"); with its two "Module 0.56.0" entries. Its `README.md`
  says so in its Spell slots bullet, and its Layout's rows name `target-counts.mjs` and what
  `midi-economy.mjs` now holds; its `test/README.md`'s row for Midi-QOL's stand-in says what it now
  models; and its `CLAUDE.md`'s Ground layer names how many targets Midi-QOL holds a use to and
  which apps send a use more. `e2e/README.md`'s marks of the checks v0.55 brought name v0.55.0, as
  released. Help is as it was: none of its words speaks of a target count or of Show. (app and
  module, items 121 and 122)
- **ROADMAP kept current.** ROADMAP.md gains a v0.56 section, the release candidate, listing five
  checks to make at the table before module v0.56.0 is tagged: the table's Bless cast past its plain
  3 with Midi-QOL's Requires Targets off, "always" and "in combat"; dnd5e's own Bless held at its
  count by the table's Midi-QOL build; a one-target spell cast higher; the warning on a real phone
  and to a screen reader; and a caster only in a second encounter on the scene under "in combat",
  refused by Midi after its card. v0.55 reads as released, on 2026-11-29, its check of an upcast
  Bless answered by the owner's test of the table's Bless that day, and every pointer to v0.55.0-rc
  points at v0.55.0. Under "Before v1.0", batch 12 reads as done, items 121 and 122 taken out with a
  line saying so where they stood, and the plan's opening says batches 1 to 6 and 8 to 12 are done;
  batches 13 to 18 were set on 2026-11-30, on the owner's word, each item naming its batch. Items
  123 and 124, under "Found while building Batch 12", are what batch 12 found: the picker's chip
  rows, radio buttons the arrow keys don't move between (123), and Midi-QOL's Requires Targets "in
  combat" read past a count more narrowly by the module than by Midi (124). Item 119 says Bless's
  plain count of 3 was most likely what stopped a fourth at the table. The known limits say what a
  one-target spell cast higher does from module 0.56.0, which counts Midi-QOL holds and what its
  other Requires Targets settings do, what a module before 0.56.0 does, that a feature or item that
  takes one target stays a single tap, and that All or Prepared is kept on each device. (app)

## v0.55.0 — 2026-11-29

### Features

- **Spell slots at the top of the Actions tab.** A Spell slots box lists each pool of slots, Pact
  Magic and every level you have slots of, with the Spells tab's dots: tap a filled one to spend a
  slot, a hollow one to get it back, asked first as there. A level with no spell on the Actions tab,
  such as the 2nd-level slot an upcast Bless spent, has its row too. Its heading folds it away, kept
  for each character on each device. Where the Spells tab shows the count only, so does the box. The
  spell-level headings keep their count in figures, without the dots that looked tappable. (app,
  item 112)
- **Prepared or All on the Spells tab.** Where a spell isn't prepared, Show: Prepared or All chooses
  what the tab lists, All the first time, kept for each character on each device. Prepared hides the
  spells not prepared and keeps the rest, every level with slots included, while All says how many
  are hidden, as "All · 9 hidden". A search looks through what is listed, and one that finds nothing
  there, though a spell not prepared matches, offers Show all. Under Prepared, a spell unprepared
  leaves the list and focus goes to the next spell. (app, item 113)

### Fixes

- **End turn waits until the turn has been on the screen for 600 ms.** On a slow or busy phone it
  could be offered a frame or more sooner, as when Undo brought a turn back: the 600 ms now count
  from no sooner than the frame after the one that draws the turn, so a tap aimed at the last
  heading, or a double tap across a turn's end, ends nothing on any device. On a quick one End turn
  comes up to two frames, about 33 ms, later than before; in a background tab, 600 ms after the page
  is shown again. (app, item 79)
- **Move up and Move down only on a favorite's own row.** A favorite open to its description can
  list rows of its own, such as an item's other activities or what a container holds. Where one of
  those is a favorite too, its menu there no longer offers Move up and Move down, which moved it
  among your favorites from inside another. Its own row among them still does. Remove from favorites
  stays on both. (app, item 103)
- **A favorite's move shows in the list, not in a toast.** Move up and Move down from a favorite's
  menu no longer show a toast, which on a laptop could cover the very favorite they moved. From the
  keyboard, focus stays on it; with a mouse or a tap, the list's new order shows the move. A screen
  reader still hears it, it's still among your rolls, and if the order isn't saved its toast shows,
  saying why. Reorder's Save order and every other toast are as they were. (app, item 104)
- **Midi-QOL's "Midi Attack" and "Midi Use" no longer reach players.** An activity with no name of
  its own reads as dnd5e names its kind, "Save" where Midi's read "Midi Save", on the sheet, among
  the favorites, in dice asks and in the charge line, and a free casting named from Midi's word
  reads as dnd5e names it, as a 2024 Bless a feat casts for free reads "Use (free casting)". In
  chat, an item with one activity is labeled by the item alone, whatever that activity stores, so
  dnd5e's Bless reads "Spell · Bless", the 2014 spell's too, whose one activity is stored "Cast"; an
  item with several keeps a name stored on its activity, as Hex's "Bonus Hex Damage". Any other name
  stored on the item still shows, and Foundry's item sheets keep Midi's. Needs Sending Stone 0.55.0
  in Foundry; with an older one, Midi's names show, as before. (module, item 111)
- **An area around its caster under Midi-QOL is used only at the creatures ticked.** A spell whose
  area spreads from its caster, such as Thunderclap or Spirit Guardians, or Midi's emanation without
  a template, is used from the app only at the creatures ticked, at any level and with Midi's Auto
  Target on or off, the caster only where Self is ticked: only they save and take its damage and
  effects. Midi still draws its template around the caster where it places one, and an aura acts on
  later turns as Midi has it set. Needs Sending Stone 0.55.0 in Foundry; with an older one, such a
  spell is used, with Midi's Auto Target on, at whom Midi targets, which can include the caster;
  with it off, at those ticked, but, with no damage or healing, at whom Midi targets for its
  emanation without a template, and, for one Midi places, at no one when upcast under dnd5e 5.
  (module, item 115)
- **The picker says how many a spell takes at the level chosen.** "Up to 4 at 2nd level.", and for
  one target too ("Choose who to cast it at. Up to 1 at 2nd level."); and where a spell that takes
  two or more targets is cast higher and takes no more in Foundry, it says so, and that the
  Gamemaster can write its target count as a formula of its level. (app, item 114)

### Maintenance

- **Off Prisma Accelerate, onto the database's pooler.** Prisma Accelerate is retired on
  2026-12-01, so the app reaches its database without it: its queries go through the database's
  connection pooler, `DB_DATABASE_URL_POOLED`, and the Prisma CLI's migrations over a direct
  connection, `DB_POSTGRES_URL`, where it read `DB_URL` and `DIRECT_DATABASE_URL`. The deploy's
  build makes Prisma Client with its query engine, where `--no-engine` made one only Accelerate
  could serve, and `@prisma/extension-accelerate` is gone. No query used Accelerate's cache, so
  nothing changes at the table. README.md's new "The database" says what each string is for.
  (app)
- **End-to-end checks.** `endturn` counts End turn's 600 ms from the frame the page now counts from,
  in its part 3, and in part 20 taps End turn the moment a turn shows while it holds the page's
  frames (items 79 and 80). Other checks that had failed under load with the app right, or could,
  hold on a busy machine: a menu's or popover's first focus is read once focus is in it, a frame
  after it shows (`removals`, `favoriting`, `givetake`, `wildshape`, `phone`), and `phone` reads its
  header and taps once the page has hydrated (item 80); `toasts` times a tapped toast's going by the
  page's own clock (item 86); `alone` reads the wait the page sets before its next read of the table
  after a recharge, not how long that wait took (item 90); and `companions`' three long runs are
  given 600 s, as `typed`'s and `notesoffline`'s are (item 95). Each check still fails where it
  should: End turn offered sooner than 600 ms, or a tap made before then ending the turn; a menu
  that takes no focus; Full screen missing; a toast that doesn't go at once; a wait of 1 s, or a
  poll's 3 s, before the next read, or one set late. `favoriting`'s part 14, at 1366, checks the
  Longsword moved from the keyboard to the top of the second list, its name and focus ring in sight
  while its move's toast is said and not drawn, and still not drawn once the order is saved
  (item 104); and Cast Fireball beneath the Staff of Embers, with no move there and its own row
  still moving it (item 103). So its plain run wants 123 checks and its dnd5e 6 run 89, where they
  wanted 120 and 86. `midi`, in its Midi-QOL run, turns Midi's Activity Prefix on and checks
  dnd5e's 2024 Bless, and Shield of Faith, whose one activity is stored "Cast", cast from Thorin's
  phone with no rolls, reading "Spell · Bless" and "Spell · Shield of Faith", and his Ember Axe's
  save reading "Save" beneath its attack and "Ember Axe (Save)" in its picker, with no "Midi" in
  any; it finds a card's item through the module's stand-ins, as dnd5e does (item 111). So that run
  wants 70 checks, where it wanted 65; `feedback` and `uses` want more, as below; every other run
  wants what it did. `feedback`, in its part on spell slots spent from the dots, checks Spell slots
  at the top of Thorin's Actions tab (item 112). At 390 px it lists Pact Magic, 1st Level and 2nd
  Level, which no action on the tab is cast with, in the Spells tab's order, each row's dots a group
  named as on the Spells tab, every dot at least 28 × 44 px, nothing sideways. A hollow Pact Magic
  dot there asks first and restores one, and the box and the Spells tab then both read 3 of 4. At
  360 px the nine 1st-level dots and their count stay within the card, and at 320 every row's dots
  end at its right, so the counts stand in one column. The tab's own 1st Level heading reads "9/9"
  with no dots. The box folds, stays folded after a reload, Tab from its heading goes on to the
  Actions section, and it opens again. With modules 0.28.0 and 0.42.0 its rows are pictures with
  their counts. So its runs want 151, 160 under Midi-QOL, 49 with module 0.28.0 and 116 with 0.42.0,
  where they wanted 144, 153, 48 and 115. `uses` checks the picker naming the level a spell is cast
  at: Bless, its count a plain 3, says at 2nd level that it takes 3 targets at every level and that
  the Gamemaster can write it as a formula, and nothing more at 1st or once it is 3 + @scaling
  again; Cure Wounds' one target names its level and no more (item 114). It also checks the Spells
  tab's Show: Prepared or All, offered with All pressed while Witch Bolt isn't prepared and gone
  once it is. Prepared hides it and keeps every level with slots, is kept after a reload without
  Witch Bolt ever drawn, and a spell unprepared from the keyboard under it leaves with focus on the
  next spell; All shows that spell again, and it's prepared from there; with module 0.42.0 Prepared
  hides Witch Bolt too (item 113). So its runs want 155, 158 under Midi-QOL and 130 with
  module 0.42.0, where they wanted 146, 149 and 126. `organize` and `step3` read Spell slots first
  among the Actions tab's headings, their wants as they were. `e2e/lanes/lanes.conf` gives
  `feedback` 526 s and `uses` 489 s, from a serial run. `e2e/README.md` says what settles each
  moment the suites had wrong under load, and that `alone`'s known focus race in part 17 is met in
  its plain and `MIDI=1` runs too (ROADMAP item 108), and that `uses MIDI=1`'s failure at "Midi has
  the goblins save, and applies the damage" is no race but the check's sum, which wants the goblin's
  hit points below 0 when Fireball's dice come to 41 or more (ROADMAP item 120); it still counts 63
  suites and 148 runs. (app, items 79, 80, 86, 90, 95, 103, 104, 111, 112, 113 and 114)
- **Jest tests.** Tests pin End turn offered 600 ms from the frame after the one that draws the
  turn, and not 1 ms sooner; and a turn shown anew counted from its own frames, a frame into the
  last one's count or with its timer already running, with nothing left of that count
  (`src/features/table/hooks/use-end-turn.test.tsx`). The table's page and the words golden wait
  those two frames, `TWO_FRAMES` (`src/utils/test-utils.ts`), before End turn's 600 ms (item 79).
  Others pin a favorite listed inside another's open row, an item's other activity or what a
  container holds, offering Remove from favorites alone there, its own row still moving it
  (`favorites.integration.test.tsx`, item 103); a favorite's own move said in the toasts' log and
  not drawn while its order is on its way or made, drawn once it isn't and from then on, taking none
  of the three places while it's said and one once it's drawn, as a toast popping up does
  (`src/features/rolling/utils/roll-toasts.ts` and `roll-toasts.test.tsx`); and Reorder's toast
  drawn as before, through the table's page (`game-table.favorites.integration.test.tsx`, item 104).
  Others pin the pools Spell slots lists, in the spellbook's order, a level with no slot left kept
  and one with none dropped (`actions-tab/utils.test.ts`). Spell slots itself is pinned: nothing for
  no pools, its rows in order, live dots only where the game takes slots, wrapped dots at their
  row's right, and its fold, opened again and kept for the character alone, under a key of its own
  apart from the Favorites strip's (`slots-block.test.tsx`). The Actions tab draws it after the
  favorites and before the first section in each layout, keeps it folded for that character alone,
  and shows its level headings' count in figures with no dots (`actions-tab.test.tsx`). A restore
  and a spend from it, its 2nd-level row with no action, the Gamemaster's page, and pictures with
  Send to the table off are pinned through the pane (`charges.integration.test.tsx`). `SpellSlots`
  keeps a wrapped line of dots at the start unless told the end (`spell-slots.test.tsx`) (item 112).
  Others pin what the Spells tab lists under Prepared or All, how many it hides and what it says
  with nothing listed (`spells-tab/utils.test.ts`). The tab itself is pinned: Show offered only
  where a spell isn't prepared, its word "Show" seen but not read, All first and again, kept for the
  character; Prepared hiding the unprepared, a screen reader told how many with or without a search
  and told nothing where nothing is unprepared; an emptied level; Show all only where something is
  hidden; and focus handed on as a spell leaves under Prepared (`spells-tab.test.tsx`, item 113).
  Others pin the picker's leads at the level chosen, one target included, and the line for a count
  Foundry holds at both seats, with none for one target or a count that grows
  (`use-picker/utils.test.ts`, `use-picker.test.tsx`, item 114). (app, items 79, 103, 104, 112, 113
  and 114)
- **The module harness.** A new `targets.mjs` runs plain and with `MIDI=1`, under dnd5e 5.3.3
  and 6.0.5. It pins dnd5e's own Bless, 2014 and 2024, its count on the spell: three and one more a
  level, said to the app, four taken at a 2nd-level slot and a fifth refused; and a Bless counting a
  plain "3" taking no more (item 114). Under Midi-QOL it pins a Self radius or squareRadius, and
  Midi's emanation without a template, used at the creatures picked alone, the caster only where
  Self is ticked, at its own level and higher, with Midi's Auto Target on or off, where a build
  keeps the workflow's targets and where Midi targets its template again before confirming them;
  and a use of the Gamemaster's own, made meanwhile, asking its own target (item 115).
  `activities.mjs`, `favorites.mjs`, `later-dice.mjs`, `charges.mjs` and `chat-rolls.mjs` check
  dnd5e's names for an activity's kind, with Midi's Activity Prefix on where Midi-QOL runs: on the
  sheet, a favorite, a dice ask and the charge line, a free casting's among them; and in chat an
  item with one activity labeled alone, the 2014 Bless's "Cast" too, and of an item with several, a
  stored name kept (item 111). The stand-ins learn dnd5e's and Midi-QOL's titles for each kind of
  activity, Midi's Activity Prefix and an activity named as dnd5e prepares it (`activity5e.mjs`,
  `enchant5e.mjs`, `transform5e.mjs`, `midi-fake.mjs`); dnd5e's targets taken from the spell, and
  under dnd5e 6 its card naming them (`activity5e.mjs`); Midi's area around its user, its hooks
  before each state and its emanation without a template (`midi-fake.mjs`); and dnd5e's
  `getAssociatedItem`, for a harness that asks (`dice-core.mjs`). `test/README.md` and `CLAUDE.md`
  count 54 harnesses and 130 runs. (module, items 111, 114 and 115)
- **Docs for v0.55.** README.md's supported-versions table gains v0.55.0; its Tested line is as it
  was, as `e2e/skew.conf` is. The module's `PROTOCOL.md` says, since module 0.55.0, that an activity
  with no name of its own is named as dnd5e names its kind, never as Midi-QOL's Activity Prefix
  does, on the sheet (`activities` and `activityName`), in an activity favorite's `name`, a dice
  ask's `label` and the charge line, a free casting's name built from Midi's word given dnd5e's;
  that a chat message sends no `activity.name` where its item has one activity, or where the
  activity is named only by its kind; and that under Midi-QOL a spell whose area spreads from its
  user is used at those picked ("Spells and features"); with its two "Module 0.55.0" entries. Its
  `README.md` says each, in "Areas are picked, not placed" and a new "Midi-QOL's names"; and both
  say that a spell takes more targets at a higher slot only where its count is a formula, as dnd5e's
  own Bless is, a plain number taking that many at every level (`perLevel`, item 114). Its
  `test/README.md`'s rows for the stand-ins say what they now model, the `dice-core.mjs` row who
  finds a card's item: `chat-rolls.mjs` alone of the harnesses, and the app's e2e world by a patch
  of its own. Help's "Spells and features." says a slot is spent or got back from Spell slots at the
  top of the Actions tab too, and the module's README says the same in its Spell slots bullet
  (item 112). (app and module, items 111, 112, 114 and 115)
- **ROADMAP kept current.** ROADMAP.md gains a v0.55 section, the release candidate, listing three
  checks to make at the table before module v0.55.0 is tagged: Midi-QOL's names, under dnd5e 5.3.3
  and 6.0.5; an area around its caster under Midi-QOL, Thunderclap, Spirit Guardians cast higher and
  Midi's emanation without a template, used only at those ticked; and an upcast Bless, its target
  count in Foundry, what the picker says of it, and whether a party member out of the fight was what
  kept it from a fourth at the table. Under "Before v1.0", batches 9 to 11 read as done, and the
  plan's opening says batches 1 to 6 and 8 to 11 are done: batch 10's seven items and batch 11's
  five are taken out, with a line saying so where each run of them stood, and item 81, what the
  launch page leaves to the phones, is closed, as the owner saw the stone look fine on an Android
  phone and an iPhone. Batch 7, offline mode, moved back to v1.x, as its item 3; items 105 to 107,
  the quick wins, Ably and guest access, were asked for on 2026-11-25; and items 87, 88 and 105,
  sign-in and database cost, moved to v1.x, as its items 4 to 6. Items 108 to 110, under "Found
  while building Batch 10", are what batch 10 found: `alone`'s part 17 reading, under load, the
  focus its picker gave as it opened on a sheet without Thorin's 2nd-level slot (108), a toast over
  the control that has focus (109), and focus lost when a favorite's move isn't made (110). Items
  116 to 120, under "Found while building Batch 11", are what batch 11 found: Midi-QOL's Place
  Template on an area cast from the app (116), Midi-QOL's area damage after the Gamemaster changes
  scenes (117), the module's stand-ins finding no item for a chat card (118), the picker saying
  nothing of who can't be ticked (119), and `uses`'s check of Midi-QOL's Fireball wanting the
  goblin's hit points below 0 (120). v0.54's checks at the table name the content they need. The
  known limits say what a module before 0.55.0 does with Midi-QOL's names and with an area around
  its caster, how such an area's aura acts on later turns, whom the picker lists and what it says of
  a free casting and of a one-target spell cast higher, where a spell slot's dots can be tapped,
  what the Spells tab's Prepared hides and where focus goes as a spell leaves it, and that Prepared
  or All and Spell slots' fold are kept on each device. (app)

## v0.54.0 — 2026-11-24

### Features

- **Constant companions.** Your Gamemaster can keep a companion beside your character, such as a
  Steel Defender, a sidekick or a familiar summoned every session, by marking it on the campaign's
  Companions tab in Sending Stone's settings in Foundry. It has a tab of its own, last among your
  character's, with a pin, whether or not a token of it is on a scene. While none is, a dashed ring
  and a note say so, and you still roll for it and use its features, its attacks and spells going
  without a target; any attack made at no one now says "No target" on its roll card in chat (with
  Midi-QOL, its own card shows instead). The campaign card lists them under Constant companions.
  Needs Sending Stone 0.54.0 in Foundry, under D&D Fifth Edition; with an older one, as before, a
  summoned creature or an unlinked NPC its player owns shows only while its token is on a scene, and
  an NPC its player doesn't own only once summoned. (app and module, item 98)
- **Known forms from anywhere.** A form put on your druid's Wild Shape in Foundry from outside your
  Gamemaster's compendiums, such as a Beast from another compendium or one of the world's own
  actors, can now be taken from the app, with its numbers on its card, where each of the druid's
  players could use it in Foundry: the druid theirs, the form shared with them, Allow Transformation
  on, and the Create New Actors permission. Any other says why on its card. Needs Sending
  Stone 0.54.0 in Foundry; with an older one, such a form stays Foundry's alone, as before. (app and
  module, item 60)
- **Summon activities cast from the app.** A spell or feature that summons, such as Find Familiar,
  Find Steed, Summon Beast, Conjure Animals or a Steel Defender, now has Cast or Use on your sheet
  where it said "Used in Foundry". Pick the creature at the level you cast it, and its type and size
  where it offers a choice; one that summons by Challenge Rating, such as Conjure Animals, offers
  its bands at that level, such as "4 × Challenge Rating of 1 or lower". The slot or use is spent
  and concentration begins, and your Gamemaster places the creature in Foundry from the card's
  Summon button, the card saying what you chose and dnd5e's dialog opening with it chosen; for one
  by Challenge Rating, they pick the creatures in dnd5e's compendium browser. Once placed, it shows
  as your character's companion. Needs Sending Stone 0.54.0 in Foundry; with an older one, summon
  activities are used in Foundry, as before. (app and module, item 59)

### Fixes

- **A known form's badge no longer squeezes its name.** On a phone, a long badge on a known form's
  card, such as "Not from your Gamemaster’s compendiums", left the form's name a narrow column; a
  badge too long to sit beside the name now takes a line of its own below it. (app, item 60)

### Maintenance

- **Two new module scripts, each in its layer.** `sheet-summon.mjs`, which summon activities may be
  cast from the app and the creatures, creature types and sizes each offers, is in the layer of
  sheets, and `command-summon.mjs`, the creature, type and size a use names, written on its card and
  chosen beforehand in dnd5e's dialog, in the layer of commands, so the module's 85 scripts, 83 in
  v0.53.0, still stand in seven layers with no loop among their imports, as `npm test`'s guard
  checks. (module, item 59)
- **A migration.** `20261123090000_companions_constant` keeps whether a campaign's module, 0.54.0 or
  later, lists the Gamemaster's constant companions, under D&D Fifth Edition, for Help, from the
  campaign's next hello. (app, item 98)
- **End-to-end checks.** A new `constant` suite, in `world-030.mjs`'s world with scenes, checks the
  hello's `companionsConstant` and the app's answer of `companions: 4`; the Gamemaster's mark taking
  over a token of dnd5e's copy that Thorin summoned; with no token on any scene, the pin, the dashed
  ring and circle, the note and the header's dashed portrait, and at 390 and 1280 px the ring dashed
  and round with nothing wider than the page; a check, an attack at no one whose chat card says "No
  target" (under `MIDI=1`, Midi-QOL's workflow at no one, its own card in its place), a versatile
  attack's picker offering no one in the fight, and a use and hit points on the NPC marked; a token
  placed, moved to another scene and deleted, the placing and the deleting on the page by its next
  read; the Gamemaster's card and seat, the keyboard and Help; and, against module 0.53.0
  (`e2e/skew.conf`'s new 053), no constant tab. Its plain, `MIDI=1` and `DND5E6=1` runs want 24
  checks each, and its `SKEW=053` run 7 (item 98). `wildshape` gains part 26: a world actor's Grey
  Wolf and the Monsters' Wolf on Elowen's Wild Shape, listed by name while Allow Transformation is
  off or Alice lacks Create New Actors, then offered with their numbers; the Grey Wolf taken by its
  card and returned from; unshared in Foundry, its card says so and a crafted change into it is
  refused; and at 360 px each name at least 80 px wide, each badge on one line. Its part 1 reads the
  app's answer of 2, and part 25 why Thorin and the Moon Hare are Foundry's alone; `world-030.mjs`
  gives any of core's permissions to roles (`setPermission`). Its plain run wants 107 checks, where
  it wanted 96; its `DND5E6=1` and `SKEW=039` runs still want 33 and 8 (item 60). A new `summons`
  suite, in `world-030.mjs`'s world with scenes, checks the hello's `summons` and the app's answer
  of `summons: 1`; Find Familiar's picker, its creatures and types and who places it, cast as the
  Owl, Fey, at no one, its slot spent, the tray's line and the card's "Chosen on Sending Stone: Owl
  (Fey)"; the card's Summon button opening dnd5e's dialog with them chosen, the Owl placed and its
  tab; Summon Beast's Air from the 3rd, Land chosen in its place at the 2nd, and its concentration;
  Conjure Animals' labels at the 3rd and 5th, cast at the 5th by Challenge Rating 2, the tray saying
  the Gamemaster places the creatures and the card "Chosen on Sending Stone: 2 × Challenge Rating of
  2 or lower"; a spirit cast Large, its card's line and dnd5e's dialog with Large chosen; a
  feature's two wolves used at once; the Gamemaster's seat; the keyboard and the layout at 390 px,
  dnd5e's fourteen creatures listed, Conjure Animals' chips whole and the tray's line; and, against
  module 0.53.0, nothing to cast. Its plain, `MIDI=1` and `DND5E6=1` runs want 33 checks each, and
  its `SKEW=053` run 4 (item 59). `companions` and `companionsaves` take the app's answer of
  `companions: 4` in, and `companionsaves` and `laterdice` the hello's `summons`, last of its
  `rolls`; their runs want what they did. `e2e/README.md` counts 63 suites and 148 runs, thirty-two
  of them in `world-030.mjs`'s world and ten with its scenes. (app, items 59, 60 and 98)
- **Jest tests.** Tests pin the app's answer of `companions: 4`, `wildShape: 2` and, last of its
  features, `summons: 1` to a hello and a heartbeat (`src/app/api/events/route.test.ts`, whose
  eleven checks of the features' order move one place for `summons`, and the routes' golden). For
  constant companions, tests pin the hello's `companionsConstant` kept in place of the companions on
  every scene and said for Help at either seat, never under another system
  (`src/db/campaign-events.ts`, `src/utils/hello-features.ts` and `src/db/table.ts`); a companion's
  `kind` `"constant"` and its `placed` read, anything else left out
  (`src/schemas/sending-stone.test.ts`); one with no token marked so on the campaign card only where
  its entry says so (`src/db/campaigns.ts`), unplaced on its row, never once it's gone
  (`src/features/table/utils/creatures.ts`), and kept beside its character
  (`src/utils/creature-words.ts`); its pin and dashed ring as a tab and as an avatar, its header's
  dashed portrait, the note above its sheet, its attacks at no one, and its picker offering no one
  in the fight until a token of it is on a scene, and saying the game is the Gamemaster's at their
  seat (`creature-switcher.test.tsx`, `creature-header.test.tsx` and
  `companion-pane.integration.test.tsx`); "No target" on the chat card of an attack at no one
  (`chat-log.test.tsx`); the campaign card's Constant companions row, right after the players'
  rolls, its count in words to nine, its names, and its words under another system or with an older
  module (`campaign-card.test.tsx` and `src/features/campaigns/utils/feature-words.ts`); and Help's
  part, saying what waits for a token and that it's still asked its concentration
  (`src/features/help/utils.ts` and `help-panel.test.tsx`) (item 98). Others pin a known form's
  `why` read or left out (`src/schemas/sending-stone.test.ts`) and each badge
  (`src/utils/wild-shape-words.ts`) (item 60). For summon activities, tests pin what one summons
  read from the sheet, its creatures at each level, types and sizes, a malformed one dropped and at
  most twenty (`src/schemas/sending-stone.test.ts`), and a use's `summon`
  (`src/schemas/roll-request.test.ts`); a use checked against what it offers at the level cast, Air
  from the 3rd, a level that summons nothing refused, and a creature named on any other activity
  refused (`src/utils/requests/checks.ts`), with no targets to pick (`src/utils/uses.ts`); a
  creature written as dnd5e writes it at a higher level, and how many are placed at the level cast
  (`src/features/sheet/utils/summons.ts`); Cast where the module sends its activity, and "Used in
  Foundry" with an older one (`action-entry.test.tsx`); the picker's creatures, types and sizes,
  their labels as the level changes, the first creature where the level drops the one chosen, who
  places it at each seat, and one that asks nothing cast as dnd5e presets it (`use-picker.test.tsx`
  and its `utils.test.ts`); the tray's line for a summoning cast, and none for one refused
  (`tray-words.test.ts`); and Find Familiar, Conjure Animals and a feature's wolves cast from a
  sheet (`summons.integration.test.tsx`) (item 59). The words, storage and refusals goldens are
  taken again for "No target", the reason `creature`, the campaign's `companionsConstant` and a
  companion's kind `constant`. (app, items 59, 60 and 98)
- **The module harness.** `companions.mjs` gains a section for constant companions in its three
  runs, under dnd5e 5.3.3 and 6.0.5 and with Midi-QOL: one listed with no token to an app that
  answers 4, and as before to one that answers 3 or 2; their order and the cuts that keep them
  first; each one's copy, a token of it on the active scene first, then the first scene's in
  Foundry's order, else dnd5e's linked copy kept for a summon, else the NPC marked, a token of
  dnd5e's copy another character summoned left that character's, and each copy one mark's where an
  NPC and its copy are both marked; marks that make none; a check, an attack, a use and hit points
  with no token, its initiative refused and its concentration asked; 10,000 tokens never made into
  creatures; and the Companions tab, its drops, its chooser, Remove and the rows of dnd5e's copies.
  `companion-saves.mjs`'s Midi-QOL run asks a constant companion with no token its concentration,
  and lets go of a save it waited on as its copy changes. `groups.mjs`, `sync.mjs`, `rolls.mjs`,
  `companions.mjs` and `dialog.mjs` pin the settings window's tabs, the hello and the saved campaign
  as they change on purpose, and the stand-ins give a world actor its `_stats` (`token-core.mjs`)
  and the settings window an actor dropped from the Actors sidebar (`settings-app.mjs`) (item 98).
  `wildshape.mjs` gains a case, under dnd5e 5.3.3 and 6.0.5 and with Midi-QOL: to an app that
  answers `wildShape` 1, such forms by name alone and a change into one refused; at 2 or more, each
  of Foundry's gates and the form's own reasons, in their order, each usable form listed with its
  numbers, the sheet sent again as a world actor, Allow Transformation or a compendium's sharing
  changes, whatever the campaign's switch, and a change into one refused at each gate closed while
  the app holds a sheet gone stale; and the stand-in for dnd5e's transformations gains the world's
  folders (item 60). A new `summons.mjs` runs plain, with `MIDI=1`, with `DND5E6=1` and with both: a
  summon activity's creatures, types and sizes sent only to an app that answers `summons`, the
  sheets sent again as a heartbeat's answer starts or stops it; their labels and limits at each
  level; a cast from the app at no one, its slot or use spent, concentration begun and nothing
  placed, its card flagged and its line drawn once; the refusals, nothing spent; the card's Summon
  button opening dnd5e's dialog with the choice chosen, and a card cast in Foundry with dnd5e's
  defaults; a staff's, a wand's, a free casting's, a warlock's at her pact slots' level, a
  companion's and a druid's form's; Allow Summoning and the player's role not mattering; and, last,
  a Steel Defender marked a constant companion, placed from its card and listed as that companion.
  The stand-ins gain dnd5e's summon activity, its card's Summon button and its usage dialog
  (`activity5e.mjs`), which Midi-QOL's stand-in keeps, Foundry's `User#can` (`stub.mjs`) and
  `Set#first` (`dice-core.mjs`); and `rolls.mjs`, `companion-saves.mjs`, `later-dice.mjs` and
  `typed.mjs` take the hello's `summons` in, last of its `rolls` (item 59). `test/README.md` counts
  53 harnesses and 126 runs. (module, items 59, 60 and 98)
- **Docs for v0.54.** README.md's supported-versions table gains v0.54.0, and its Tested line names
  module 0.53.0. The module's `PROTOCOL.md` gains the Gamemaster's constant companions to a listener
  that answers `"companions": 4` (the hello's `features.companions.constant` and
  `companionsConstant`; rule 9 of what a companion is, with its key, its copy, its `kind`
  `"constant"` and `placed`; and the cuts that keep it first); known forms from anywhere to one that
  answers `"wildShape": 2` or more (such a form `pool: true` with its numbers, or with its `why`, a
  `transform` into one, and `"gone"` for a compendium that isn't one of Actors); summon activities
  cast from the app to one that answers `"summons": 1` (the hello's `features.rolls.summons`, an
  activity's `summon`, a `use`'s `summon`, the card and its Summon button, and the refusal
  `"creature"`); and its three "Module 0.54.0" entries. Its `README.md` says each, in its Manage
  Campaigns table's Companions row, its Companions, Constant companions, Summoning, Nothing asks you
  and Wild Shape paragraphs, its behavior notes on a known form from anywhere, a card's Summon
  button, where summons are placed and Midi-QOL's Auto Remove Summoned Creature, and its Layout's
  rows for `sheet-summon.mjs`, `command-summon.mjs`, `sheet-values.mjs`, `command-uses.mjs`,
  `creatures.mjs`, `creature-sync.mjs`, `wild-shape.mjs`, `wild-shape-hooks.mjs` and the settings
  window; its `test/README.md`'s rows for the stand-ins say what they now model, and its
  `CLAUDE.md`'s layers of sheets and commands name the summonings. (app and module)
- **ROADMAP kept current.** ROADMAP.md gains a v0.54 section, the release candidate, listing three
  checks to make at the table before module v0.54.0 is tagged: constant companions, known forms from
  anywhere at each of Foundry's gates, and a summoning's choice chosen beforehand in dnd5e's dialog.
  Under "Before v1.0", batch 6 reads as done, its three items taken out, with a line saying so where
  each run of them stood; the plan's opening says batches 1 to 6 and 8 are done. Building batch 6
  found nothing for a new item. The known limits say what a summon activity cast from the app leaves
  to the Gamemaster, a summoning by Challenge Rating, Midi-QOL's Auto Remove Summoned Creature and a
  companion's own summons; what a constant companion has, is offered and is asked with no token,
  with tokens on several scenes, and with an NPC and dnd5e's copy of it both marked, and that it
  needs module 0.54.0 under D&D Fifth Edition; and which known forms from anywhere are used from the
  app, Beasts being learned from the campaign's compendiums alone. (app)

## v0.53.0 — 2026-11-21

### Fixes

- **Every message of a Gamemaster's Give to 20 is theirs.** A Gamemaster's Give to 20 characters and
  parties can make 21 chat messages, where each character given has a player: a line for each one
  given, and the last, "Thorin handed out …", to the Gamemasters. That last message now has the GM
  pill too, as the giving character's player sees it, and counts as the Gamemaster's. Needs Sending
  Stone 0.53.0 in Foundry; with an older one, it shows without the pill, as before. (app and module,
  item 93)
- **A fraction of a coin moved stays as written.** Under dnd5e 6, in a world that shows a coin's
  decimals, coins moved to or from a party, by its Take and Send to, and a party's coin shared out
  are stored as written, as are those put back where a move fails: 10.7 gp less 7 leaves 3.7, never
  3.69. Needs Sending Stone 0.53.0 in Foundry. (module, item 84)
- **A description's links follow a world's own tools and damage types.** A tool, kind of vehicle or
  damage type a world adds changes which checks and which damage in a description are links, and a
  healing type what a damage link heals. Descriptions are now sent again whenever the game gains or
  loses a tool, kind of vehicle, damage or healing type, so a link rolls what it shows. Needs
  Sending Stone 0.53.0 in Foundry, which sends every description once more after the upgrade.
  (module, item 97)
- **A Gamemaster's Manual Dice asks once for a Midi-QOL cost.** Midi-QOL works out what a use would
  spend, throws that away, and then spends it, so a Gamemaster with Manual Dice was asked twice for
  a dice cost such as 1d4 charges. Midi's check now rolls Foundry's computer dice wherever Midi
  makes it: a use the Gamemaster makes in Foundry where Midi spends without its dialog (as its
  setting for what the Gamemaster's uses consume, or the item's own, says), a reaction they take
  among them, and the activity Midi pairs with an attack, such as Frost Brand's Rime, in their own
  attacks, from Midi's card button, in an attack from the app whose player doesn't type their dice,
  and in any attack from the app under dnd5e 6. The cost itself is asked once, of the dice settings
  of whoever makes the use. Needs Sending Stone 0.53.0 in Foundry; a player's use in their own
  Foundry is as before. (module, item 72)
- **Midi-QOL's reactions and Bonus Actions in an encounter the Gamemaster doesn't have up.** With
  Midi-QOL enforcing them, a creature fighting in an encounter the Gamemaster doesn't have up, one
  that has begun and is its scene's chosen one, is now refused from the app a reaction or Bonus
  Action it has used, as in the encounter up, and an attack out of its turn counts as its reaction
  where Midi records opportunity attacks. One it uses there from the app is marked, and the mark
  comes off at the creature's next turn there, for a creature Midi allows more than one a round too.
  Damage on its own and Wild Shape count the same encounter, and a druid in Wild Shape is counted by
  her own place in the fight. A use at the creature itself names its token in that encounter on its
  card, with Midi-QOL or without, where the scene the Gamemaster views draws none of it. Needs
  Sending Stone 0.53.0 in Foundry; with an older one, only the encounter the Gamemaster has up
  counts. Midi alone still checks a use the Gamemaster makes in Foundry, and only in the encounter
  they have up. (module, item 92)
- **Enter rolls after a roll's menu opened from the keyboard.** With a check's, save's or attack's
  button focused, the menu key or Shift+F10 opens its menu; once it closes, the next Enter or Space
  rolls, where it did nothing and the one after rolled. (app, item 73)
- **A favorite moved to the other list keeps focus and stays open.** Where your favorites lie in two
  lists side by side, as on a laptop, Move up or Move down in a favorite's menu that takes it to the
  other list leaves focus on it there, as a move within a list does, and the sheet scrolls to it
  where its new place is out of sight. A favorite open to its description stays open as it moves;
  and at any width it's open again after Reorder, and, where the favorites lie in two lists, after
  Favorites is hidden and shown again. (app, item 74)
- **Two lists again after Reorder.** Where your favorites lie in two lists side by side, as on a
  laptop, opening Reorder and closing it, by Cancel or by Save order, no longer leaves them in one
  list as wide as their card: they're in two lists again, and follow the window's width. (app,
  item 75)
- **The header holds still as a page loads.** Live and Help no longer step left as Full screen
  appears: its room is kept, empty, until the page is ready. Where there's no Full screen, as in
  Sending Stone added to an iPhone's Home Screen, the room closes as soon as the page is ready.
  (app, item 82)
- **Focus stays where a move was sent from.** A move sent from its dialog with the keyboard, from a
  character's Currency row (Add or remove, Give) or an item's Give…, leaves focus on the button that
  opened the dialog, as Escape does, where it fell to the page; the button waits, dimmed and doing
  nothing, until the move is made. Where the move takes it away: as an item given, sent or removed
  whole leaves the sheet, focus goes to the row beside it, else to the row of the container it was
  in, else to the Inventory tab; as the last coins are given, from Give to Add or remove. A row of a
  party's sheet that goes with focus in it hands it on the same way. (app, item 85)
- **"a Utility check".** Names that begin with a common "u" said "you", such as Uni-, Use- or Uti-,
  with "eu" or with the word "one" take "a": a world's own ability, a Wild Shape form or ammunition,
  as "a Utility saving throw", "a Unicorn", where they took "an". dnd5e's own names read as before.
  And "an 8th-level spell slot", where it read "a". (app, item 96)

### Maintenance

- **A spell prepared names no hit points, rerolls or enchantment.** The module refuses a spell
  prepared that also names hit points, a typed roll's rerolls or an enchantment ended, where it
  prepared the spell and ignored them, as it already refused a move, a favorite, coins and the other
  fields its check lists. The app never sends one. (module, item 83)
- **End-to-end checks.** `gmroll` gains a last part, against the module under test: a Gamemaster's
  roll for which another module makes 21 more messages, 22 in all, lists the first 21, the roll's
  own first. The app marks those as the Gamemaster's and not the 22nd, and Bob, Thorin's player,
  sees the GM pill on the 21 and not on the 22nd. Its plain run wants 73 checks, 71 before; its SKEW
  runs stay 6 and 71 (item 93). `alone`'s Midi-QOL run gains part 10b: with no encounter up,
  Thorin's fight begun and its scene's chosen one, and his Bonus Action used, his Potion used with
  its switch to spend on is refused "bonus-action", nothing rolled or spent, and the tray reads "Not
  made at the table: you’ve used your bonus action"; that run wants 133 checks where it wanted 131
  (item 92). `e2e/README.md`'s known focus race in `alone`'s part 17 is said to be met once in its
  dnd5e 5 run too. `sheet` gains Enter after Shift+F10 and Escape on a skill, and after a way to
  roll chosen from its menu (item 73); `help` the header at 360, at both seats, before and after the
  page hydrates, and `fullscreen` the header in the iPhone Home Screen app (item 82); `givetake`
  focus on Thorin's Give, dimmed, while his coins are on their way, and after, and `transfers` focus
  on Give Longsword, dimmed, while its give is held, and on the Inventory tab once the Longsword,
  given whole, leaves his sheet (item 85); `companionsaves` a world's own Utility save in a
  companion's notice (item 96); and `favoriting`, in its part 14 at 1366, where Thorin's favorites
  lie in two lists: two lists again after Reorder, closed by Cancel and by Save order, following the
  window; focus kept on a favorite moved from the keyboard to the other list, an item from its own
  menu, a skill from its roll's and spell slots from theirs; and one open to its description still
  open as Favorites is hidden and shown and as it's moved by the mouse, the sheet scrolling to it
  where its new place is out of sight (items 74 and 75). So the plain runs of `sheet`, `help`,
  `fullscreen`, `givetake`, `transfers`, `companionsaves` and `favoriting` want 77, 30, 31, 78, 79,
  46 and 120 checks, where they wanted 75, 28, 30, 76, 77, 45 and 109, and the dnd5e 6 runs of
  `givetake`, `transfers` and `favoriting` 79, 83 and 86, where they wanted 77, 81 and 75; their
  other runs want what they did. `e2e/README.md` counts 61 suites and 140 runs. (app, items 73, 74,
  75, 82, 85, 92, 93 and 96)
- **Jest tests.** Tests pin the app's answer of `gmRollMessages: 1`, last of its features and a
  whole number, to a hello and a heartbeat (`src/app/api/events/route.test.ts` and the routes'
  golden), and a result's `messages` read whole up to 21, a list of 22 left out whole
  (`src/schemas/sending-stone.test.ts`). New tests pin where focus goes as a row or a move's button
  goes from the page (`src/utils/focus-beside.ts`, `src/hooks/use-focus-handed-on.ts`), only where
  focus was in it and was lost; a move's button that waits, keeping focus and doing nothing; and an
  item given whole by Enter, the Currency row's Give as the last coins go and a container's last
  item handing focus on, a row with no move handing it nowhere (the Inventory tab's and the give and
  coin controls' tests) (item 85). Others pin a roll's menu from the keyboard leaving the next Enter
  to roll, a touch's or a pen's long-press leaving its ending tap unrolled (item 73); Full screen's
  room kept, empty and hidden from screen readers, until the page hydrates (item 82); and "a" or
  "an" before a "u" said "you", "eu", the word "one", a silent h and a number said with a vowel, and
  the slot words with it (`src/utils/articles.ts`, item 96). For the favorites, tests pin `useWidth`
  watching whichever element is drawn in its place, so that they're in two lists again once Reorder
  closes (`src/features/sheet/hooks/use-width.ts`, item 75); a favorite moved to the other of two
  lists keeping focus, from an item's own menu, a skill's roll's menu, spell slots' menu and an
  effect's row, never on a row listed inside one open above it, nor on the row beside it that an
  item's row with a move hands focus to, and taking none for a move the list's next commit doesn't
  show or where focus is elsewhere; and one open to its description open again where it's drawn
  anew, through each of the seven ways a row is drawn, and after Reorder, one closed staying closed
  (item 74). (app, items 73, 74, 75, 82, 85, 93 and 96)
- **The module harness.** `handouts.mjs` checks, under dnd5e 5.3.3 and 6.0.5, a Gamemaster's
  hand-out to 20 characters and parties: all 21 of its messages listed to an app that answers
  `gmRollMessages` as a whole number of 1 or more, the first 20 to any other, a late result's alike,
  and in a world of two campaigns each app's answer read for its own (item 93). `transfers.mjs` and
  `sends.mjs` check that a dnd5e 6 fraction moved or shared out stays as it's written, the coins put
  back too (item 84); `preparing.mjs`, a prepare refused beside rerolls, an enchantment or hit
  points, each given as 1 and as 0 (item 83); and `links.mjs` and `groups.mjs`, descriptions in
  format 9, whose hash changes as the game gains a tool, kind of vehicle, damage or healing type
  (item 97). Under Midi-QOL, `later-dice.mjs` checks that Midi's check of a cost rolls Foundry's
  computer dice and the cost is asked once, in the Gamemaster's own use where Midi spends without
  its dialog, a reaction taken so, the activity Midi pairs with an attack and an untyped attack from
  the app, and that a configuration that isn't Midi's check, as one that also spends the action, is
  still asked (item 72). `companions.mjs`, `alone.mjs` and `wildshape.mjs` check a creature in an
  encounter begun elsewhere refused a reaction or Bonus Action it has used, in a use, damage on its
  own or a Wild Shape return; what it spends there marked, and the mark taken off at its next turn
  there, each once, and not before, as Previous Turn, in the same round or a round back, or Undo End
  Turn takes the turn back onto it; nothing marked for a use Midi stops before its card; a creature
  gone skipped, an encounter deleted forgotten, and a creature Midi allows two a round; and a druid
  in Wild Shape counted by her own combatant. `uses.mjs` checks that a use at its user names its
  token in that encounter on its card, where the scene the Gamemaster views draws none of it, and
  that Midi-QOL makes it at no one; `enchant.mjs`, an enchantment's Bonus Action marked there; and
  the stand-in for Foundry's `inCombat` reads only the encounter the Gamemaster has up, as Foundry's
  does (item 92). `test/README.md` counts 52 harnesses and 122 runs. (module, items 72, 83, 84, 92,
  93 and 97)
- **Docs for v0.53.** README.md's supported-versions table gains v0.53.0; its Tested line is as it
  was, as no older module joined `e2e/skew.conf`. The module's `PROTOCOL.md` gains `gmRollMessages`
  in the answer to a hello or heartbeat, and a Gamemaster's command's `messages` of up to 21 to a
  listener that says it; descriptions in format 9, their hash also of which tools, kinds of vehicle,
  damage and healing types the game has, never of what each is called, a known limit; coins moved
  and a party's coin shared out kept as they're written; a `prepare` refused beside `rerolls`,
  `enchantment` or `hitPoints`; Midi-QOL's check of a use and of the activity it pairs with an
  attack on Foundry's computer dice; reactions and Bonus Actions counted in the encounter a creature
  fights in, one begun elsewhere too, and a use at its user named by its token there; and its six
  "Module 0.53.0" entries. Its `README.md` says each but that limit and the `prepare` refusal, which
  no player meets, in its Players' rolls, dice, At themselves, Midi-QOL, Moving items and coins,
  Wild Shape and descriptions sent again paragraphs, a new known limit, Midi-QOL reading only the
  encounter you have up, and its Layout's rows for `coin-change.mjs`, `midi-economy.mjs` and
  `dice-plan.mjs`; its `test/README.md`'s rows for the dnd5e and Midi-QOL stand-ins say what they
  now model. (app and module)
- **ROADMAP kept current.** ROADMAP.md gains a v0.53 section, the release candidate, listing five
  checks to make at the table before module v0.53.0 is tagged: Midi-QOL's check of a cost asked
  once, reactions and Bonus Actions in an encounter the Gamemaster doesn't have up, a favorite moved
  to the other list, two lists after Reorder, and the header as a page loads. Under "Before v1.0",
  batch 8 reads as done, its twelve items taken out, with a line saying so where each run of them
  stood; the plan's opening says batches 1 to 5 and 8 are done. Items 99 to 104, under "Found while
  building Batch 8", are what batch 8 found: the checks of commands that aren't rolls letting other
  kinds' fields by (99), a description's hash missing labels changed in place (100), Midi-QOL's
  Requires targets with two encounters on one scene (101), the module's own "a" or "an" (102), Move
  up and Move down on a favorite inside another (103), and a move's toast over the favorite that
  just took focus (104). Items 80 and 94 cite their checks' lines where they now stand, and the
  known limits gain a favorite with focus going to the other list by anything but its own move, and
  dnd5e 6 reading a few coins a hundredth low. (app)

## v0.52.0 — 2026-11-19

### Features

- **Honor, Sanity and a world's own abilities and skills.** With dnd5e's Honor or Sanity on, or a
  world's own ability or skill, their saving throws and checks are buttons, named as your game names
  them, in an item's text and on an item's check activity, and a choice such as Wisdom or Honor
  offers both. The Gamemaster's request card in the chat ("Gamemaster asks for an Honor (Etiquette)
  check"), a companion's notice ("Bat is asked for a Sanity saving throw"), the chat's rolls
  ("Sanity save") and an item's save chip ("SAN 13") use your game's names too. Checks need Sending
  Stone 0.52.0 in Foundry, which sends every description again once. With module 0.51.0, only saves:
  a description or card it sends from now on works at once, and a description already sent works
  once it is read again, after the Gamemaster's next Foundry load or up to a day later on a device
  that kept its copy; a card already in the chat stays text; and a choice of checks such as Wisdom
  or Honor is a Wisdom check alone, as before. (app and module, items 64 and 65)

### Fixes

- **One unreadable ability or skill no longer hides a sheet.** An ability or skill the app can't
  read is left out and the rest of the sheet shows, where the whole sheet read as not yet arrived. A
  class it can't read is left out, where it emptied the class line and the hit dice. (app, item 66)
- **Wild Shape and a world's own ability.** On a transformed character's sheet, an ability with no
  type, as a world's own may have, is marked as the form's, as dnd5e takes its score from the
  creature. A transformation that keeps the whole character, as Appearance does, no longer marks
  every ability as the creature's. Needs Sending Stone 0.52.0 in Foundry; with an older one, a
  world's own ability shows unmarked in Wild Shape, and Appearance marks every ability as the
  creature's. (app and module, items 64 and 66)

### Enhancements

- **Seven or eight abilities in even rows.** With Honor or Sanity on, or a world's own abilities,
  the abilities follow how many there are. Eight lie four and four on most phones (384 px wide and
  up), on a tablet and on a laptop, and all in one row only where the sheet is widest. Seven lie
  four and three, or all in one row where the sheet is widest. A narrower phone keeps three to a
  row, and six are as before. The loading sheet still draws six, so with more, the tiles move as the
  sheet arrives. Where a save shows Adv or Dis in a narrow tile, it leaves out the word "Save" and
  keeps its shield, which also mends a chip cut short at 1024 px. (app, item 66)

### Maintenance

- **A new module script in its layer.** `check-abilities.mjs`, which abilities a check sent to a
  campaign's app may be made with and which campaigns' apps read checks on any ability, imports
  nothing and stands in Ground, below every script that sends a check, so the module's 83 scripts,
  82 in v0.51.0, still stand in seven layers with no loop among their imports, as `npm test`'s guard
  checks. (module, item 65)
- **End-to-end checks.** `links` gains a part with dnd5e's Honor and Sanity on and Etiquette, a
  world's own skill on Honor: an item's Sanity save, its Wisdom or Sanity save, its Honor check, its
  Wisdom or Honor check and its Etiquette are buttons named as the sheet names them; the Sanity save
  is made in the game against its DC and named "Sanity save" in the chat; and Etiquette asked of the
  table reads "Thorin asks for an Honor (Etiquette) check". A new run of that part against module
  0.51.0 (`e2e/skew.conf`'s new 051) finds the saves buttons, the checks on Honor text and Wisdom or
  Honor a Wisdom check alone, and makes the Sanity save. `companionsaves` finds a Bat asked for a
  Sanity save named so in its character's notice, and, with `laterdice`, the hello's `anyAbility`
  last of its `rolls` (items 64 and 65). `sheet` gains a part in which Foundry turns on Honor and
  Sanity and Thorin's sheet shows eight abilities without a reload, laid out at ten widths from 320
  to 1920 px: three, three and two on a sheet under 384 px, four and four up to a 1024-px sheet, and
  eight in a row from it, with nothing in a tile cut short, a save's Adv and Dis and a check's Adv
  among them; then, with Sanity off again, seven at three widths (item 66). `e2e/README.md` counts
  61 suites and 140 runs. (app, items 64, 65 and 66)
- **Jest tests.** New tests pin the game's names (`src/utils/game-names.ts`), "an" before a silent h
  (`src/utils/articles.ts`), and any ability's key in the schemas, a description's links, an item's
  chips, the chat's cards and a companion's notice; the chat's cards and companions' notices worded
  as the seat's own sheet names its abilities and skills (`src/db/table.ts`); a check or save let
  through on any ability the character's sheet has (`src/utils/requests/checks.ts`); and the app's
  answer of `anyAbility: 1`, last of its features (items 64 and 65). Others pin the abilities'
  columns for each count (`src/features/sheet/utils/abilities-grid.ts`), a list that must be there
  read entry by entry (`requiredListOf`, `src/schemas/utils.ts`), a sheet's abilities, skills and
  classes read row by row, a sheet with no list of abilities or of skills dropped, one with no
  abilities showing no Abilities heading, and a save's word left out of a narrow tile only where it
  shows Adv or Dis (item 66). (app, items 64, 65 and 66)
- **The module harness.** Checks on any ability are found sent only to an app that answers
  `anyAbility`, in descriptions, check activities, request cards, companions' and Wild Shape forms'
  sheets, and the commands that read a description's links; a choice sent whole or not at all, a
  check in it on an ability the game doesn't have passed over; descriptions in format 8, their
  hashes new; a campaign's sheets and companions sent again as its app starts or stops reading
  checks on any ability; and a dnd5e 6 request on Honor still asking the app nothing (`chat6.mjs`).
  The harnesses that read the hello take in `anyAbility`, last of its `rolls` (item 65).
  `wildshape.mjs` checks, under dnd5e 5.3.3 and 6.0.5, that a world's own ability with no type
  (Luck) is listed as the form's under Wild Shape and Honor, a mental one, isn't; that a
  transformation keeping only the physical lists her mental ones, Honor among them, and Luck; and
  that one keeping her whole self, as Appearance does, lists none (item 66). `test/README.md` counts
  52 harnesses and 122 runs. (module, items 65 and 66)
- **Docs for v0.52.** README.md's supported-versions table gains v0.52.0, and its Tested line names
  module 0.51.0. The module's `PROTOCOL.md` gains checks on any ability the game has, by a key that
  matches `[A-Za-z][\w-]{0,31}`, to a listener that answers `"anyAbility": 1` (the hello's
  `features.rolls.anyAbility`, `ss-check` links, a check activity's `checks` and a request card's
  `ask`), a choice of checks sent whole or not at all, and a description's hash of the game's
  abilities and skills; a transformed character's `form.beast.abilities` as dnd5e keeps their
  scores, a world's own ability with no `type` among them and none under Appearance; and its two
  "Module 0.52.0" entries. Its `README.md` says each, in its Check activities, What's marked,
  descriptions sent again and Wild Shape paragraphs and its Layout's row for `check-abilities.mjs`;
  its `CLAUDE.md`'s Ground names which abilities checks are sent on. (app and module)
- **ROADMAP kept current.** ROADMAP.md gains a v0.52 section, the release candidate, listing two
  checks to make at the table before module v0.52.0 is tagged: Honor, Sanity and a world's own
  skill, and eight abilities laid out; its v0.51 section reads as released, to check at the table,
  and its Released line names module v0.51.0. Under "Before v1.0", batch 5 reads as done, its items
  taken out: items 64, 65 and 66, with a line saying so where they stood; the plan's opening says
  batches 1 to 5 are done. Items 96 and 97, under "Found while building Batch 5", are what batch 5
  found: "an" before a "u" said "you", as in a world's own skill or ability, a Wild Shape form or
  ammunition (96), and a world's own tools left out of a description's hash (97). (app)

## v0.51.0 — 2026-11-19

### Features

- **Companions on another scene.** A familiar or other summoned creature, a sidekick, or another
  creature a player owns keeps its tab when its tokens are on another scene than the active one: a
  pin on its tab, ", on another scene" in its description, and a note on its sheet, at the player's
  seat and the Gamemaster's. It is still rolled for there; an attack at a target the Gamemaster
  isn't viewing may be refused, as before. A summons stays, even on a map left behind, until its
  tokens are deleted or hidden. The Gamemaster's campaign card marks each one "(on another scene)",
  or "(summoned, on another scene)", and Help says so. Needs Sending Stone 0.51.0 in Foundry; with
  an older one, companions show as before, a summons or an unlinked token's creature only while its
  token is on the active scene. (app and module, item 18)
- **Give coins to parties and characters together.** On a character's Inventory tab, Give's dialog
  lists the parties as checkboxes too, like the characters: tick any of them together, up to 20, and
  type what each gets; it says what that comes to in all ("You give 2 gp each to The Iron Company,
  Vex, and Bram: 6 gp in all."). Nothing is ticked as it opens. A party is given coins as a
  character is: other coins pay where you're short, unless your Gamemaster has turned that off, and
  there is no All. So is the Give on a party's own sheet. A party's share is a line in Foundry's
  chat for everyone, "Gives 2 gp to The Iron Company"; each character is whispered theirs, and where
  a character is among them the Gamemasters are told all of it. Under dnd5e 6, a party given coins
  keeps its fraction of a coin. Needs Sending Stone 0.51.0 in Foundry; with an older one a party is
  still chosen alone and given only coins you hold, with All, on its own sheet too. (app and module,
  item 91)

### Enhancements

- **Two encounters at once.** When the party fights on one scene and a companion on another, both
  under way, the Combat tab has a tab for each, named for the encounter, or else for who of yours is
  in it, with a dot where it's your turn or a companion's. You see the encounters your character or
  its companions are in, or, with none of yours in any, every one under way; before, the Combat tab
  showed one, whoever was in it. An encounter is under way once it has begun and is the one its
  scene's tracker shows. Holding the Combat tab ends that turn wherever it is, and each creature's
  tab rolls initiative and picks targets in its own encounter. With module 0.51.0, initiative from
  the app goes into a begun encounter, its scene's chosen one, on another scene than the one the
  Gamemaster is viewing; with an older module, the app offers initiative only where it did before.
  (app and module, item 36)

### Maintenance

- **One look and one set of keys for a row of tabs.** The creature switcher's tabs and the Combat
  tab's encounter tabs share one look (`SWITCH_TAB` in `src/constants/buttons.ts`) and one rule for
  Left, Right, Home and End (`tabStep` in `src/utils/tab-keys.ts`). (app, item 36)
- **Each app's companion format kept beside the companions' rule.** The format each campaign's app
  reads companions in moves from `creature-sync.mjs` into `creatures.mjs`, a layer down, with the
  one function that writes it, so the list can follow the format its app reads; the module's 82
  scripts still stand in seven layers with no loop among their imports, as `npm test`'s guard
  checks. (module, item 18)
- **Two migrations.** `20261119090000_companions_away` keeps whether a campaign's module, 0.51.0 or
  later, lists companions on every scene, each saying whether it's away, for Help, from the
  campaign's next hello (item 18); `20261119100000_initiative_anywhere` keeps whether a campaign's
  module, 0.51.0 or later, takes initiative from the app into a begun encounter its scene has
  chosen, whichever scene the Gamemaster views, from the campaign's next hello; until then the app
  offers initiative as with an older module (item 36). (app, items 18 and 36)
- **End-to-end checks.** A new `encounters` suite, in `world-030.mjs`'s world with scenes, walks a
  fight on one scene and a sidekick's on another, both under way: the tabs, the dot, the hold and
  Undo in the other encounter, the keys, the companion's initiative and targets in its own
  encounter, another player's page and the Gamemaster's, the column at 1280, and module 0.50.0
  (`e2e/skew.conf`'s new 050) beside them, offered no initiative it would refuse (item 36).
  `companions` finds a sidekick and summoned creatures on another scene kept and marked: their tabs,
  the note on a sheet at the player's seat and the Gamemaster's, the Gamemaster's campaign card and
  Help; a check rolled for one there and made; a reload keeping them; and a hello built as at a
  Gamemaster's page load, before any answer, dropping none. A new run of it against module 0.50.0
  finds the summons there marked gone and cleared by a reload, as before, and Help saying nothing of
  them, and `companionsaves` takes the app's answer of `companions: 3` in (item 18). `givetake`
  checks a character's Give with the parties as checkboxes, none ticked; one hand-out of 2 gp each
  to the Company, Vex and Bram, the Company's line for everyone and the characters whispered; 1 gp
  to the Wardens, of whom the giver is none, their sheet posted ahead of the result and shown in the
  app; the party sheet's Give with what's held and no All; and, in a new run against module 0.50.0,
  v0.50.0's dialog with the parties as radios, and the party sheet's Give as before, what's held
  with All, given to the party alone. `coins` takes the hello's `handOutParties` and Help's new
  words in, and `transfers` the hello's field and the Gamemaster's Give with every party a checkbox
  (item 91). `e2e/README.md` counts 61 suites and 139 runs. (app, items 18, 36 and 91)
- **Jest tests.** New tests pin the encounters each view lists, the one each creature's pane reads
  and the initiative offered with an older module (`src/utils/table-view.ts` and
  `src/utils/initiative.ts`); the tabs' names and news (`encounter-tabs/utils.ts`), the tab kept
  (`use-encounter-choice.ts`), the encounter End turn and the hold act in (`end-turn.ts`) and the
  tabs' keys (`src/utils/tab-keys.ts`); the Combat tab with two encounters and with one, and a page
  with two at once in `game-table.encounters.integration.test.tsx`; the hello's module version kept
  (`initiativeAnywhere`), Help's Combat words, and the words, routes and storage goldens (item 36).
  Others pin a companion away on its tab, its sheet's note and the campaign card
  (`src/features/companions/utils.ts` and `feature-words.ts`), a gone one never away, the hello's
  `companionsEverywhere` kept with its sheets and `companionsAway` set, the schema's `away`, the
  view's `companion.away`, the app's answer of `companions: 3`, and Help's "Companions elsewhere."
  only where the module lists them (item 18); and whom Give may tick, parties too, and what it says
  it'll do (`move-dialog/utils.ts` and `recipient-list/utils.ts`), a hand-out's parties checked
  (`src/utils/transfers.ts`), the hello's `handOutParties`, the party sheet's Give as a hand-out,
  and Give's dialog and controls with and without the module's hand-outs to parties (item 91). (app,
  items 18, 36 and 91)
- **The module harness.** `rolls.mjs` checks an initiative from the app rolled into a begun
  encounter its scene has chosen on another scene than the one the Gamemaster has up, and refused in
  one not chosen or not begun; `companions.mjs`, under dnd5e 5.3.3 and 6.0.5 and with Midi-QOL,
  checks a companion's, whichever way the campaign's companions enter initiative (item 36).
  `companions.mjs` also checks the lists on every scene, each saying whether it's away, for an app
  that answers 3 and today's for one that answers 2; none away with no scene active; commands on a
  companion on another scene; the hello built before any answer and again; heartbeats crossing 3;
  the two cuts, those not away kept first; a scene made with its tokens (`token-core.mjs`'s new
  `createScene`); 10,000 tokens never made into creatures; a fight on another scene with only such a
  companion in it, told only to the app that reads companions there; and, under Midi-QOL, an away
  creature's attack and use (item 18). The `handouts` harness checks a hand-out to parties under
  both dnd5e releases: who may name one, the order of the writes, lines and sheets, a party none of
  whose members gives or is given sent for itself, what a failure leaves, a fraction kept, and a
  party's moves waiting for one another; and the harnesses that read the hello follow its new fields
  (item 91). `test/README.md` counts 52 harnesses and 122 runs. (module, items 18, 36 and 91)
- **Docs for v0.51.** README.md's supported-versions table gains v0.51.0, and its Tested line names
  module 0.50.0; CHANGELOG.md's v0.45.0 entry for the Combat tab says an encounter is under way
  while it's the one its scene's tracker shows. The module's `PROTOCOL.md` gains an initiative from
  the app rolled into a begun encounter its scene has chosen, whichever scene the Gamemaster views
  (a combat's `active`, the `initiative` roll and `"not-in-combat"`); companions on every scene,
  each with `away`, to a listener that answers `"companions": 3` (the hello's
  `features.companions.away` and `companionsEverywhere`, the rules of what a companion is, the two
  cuts, and when `companions.listed` is sent); a hand-out to the campaign's parties too (the hello's
  `features.transfers.handOutParties`, `each`, a party's line, the Gamemasters' message and the
  result); and its three "Module 0.51.0" entries. Its `README.md` says each, in its Combat,
  Companions, Initiative in another encounter and Handing out coins paragraphs and its Layout's rows
  for `creatures.mjs`, `creature-sync.mjs` and `command-transfers.mjs`; its `test/README.md` names
  `token-core.mjs`'s `createScene`. (app and module)
- **ROADMAP kept current.** ROADMAP.md gains a v0.51 section, the release candidate, listing three
  checks to make at the table before module v0.51.0 is tagged: companions on another scene, two
  encounters at once, and Give to a party and characters together; its Released line names module
  v0.50.0. Under "Before v1.0", batch 3 reads as done, its items taken out: items 18 and 36, with a
  line saying so where they stood, and item 91, the owner's Give tweak of 2026-11-18, numbered and
  done; the plan's opening says batches 1 to 4 are done. Items 92 to 94, under "Found while building
  Batch 3", are what batch 3 found: Midi-QOL's checks in an encounter the Gamemaster doesn't have up
  (92), a Gamemaster's message past the twentieth not marked as theirs (93), and the module
  harness's check of a druid's slow copy, which failed once under load in the companions landing's
  full harness (94). Item 84 says coins handed out write through `coinUpdate`, to parties too since
  0.51.0, and the known limits say companions are found on every scene, no level read, and name
  items 59 and 60 as planned before v1.0. (app)

## v0.50.0 — 2026-11-18

### Features

- **Other creatures' health on the Combat tab.** Where the Gamemaster allows it, each creature in a
  fight that isn't the party's shows Unhurt, Hurt, Bloodied or Down on its row, and in the turn
  panel on its turn; Bloodied is dnd5e's own. With a second switch, its hit points show instead.
  Both are new switches on each campaign's Player actions tab in Foundry, off until turned on, and
  the campaign card and Help say how they stand. A hidden combatant, a hidden token and a Secret one
  are never shown. The words follow the game within a few seconds. Needs Sending Stone 0.50.0 in
  Foundry; with an older one, the campaign card says so. (app and module, item 58)

### Fixes

- **The campaign card and Help name module 0.49.0 for coins.** Coins came with module 0.49.0, but
  the app named 0.48.0, so a game on module 0.48.0 was told to tick a switch for coins its module
  doesn't have. The card now tells a game before 0.49.0 "Your Sending Stone module doesn’t let
  players change coins yet. Version 0.49.0 or later does.", and Help names 0.49.0 for Give to
  several characters at once and the Coins box's two switches. (app)
- **The party's hit points on the Combat tab follow the game.** They changed only at the next turn;
  now they follow damage and healing within a few seconds, with Sending Stone 0.50.0. (app and
  module, item 58)

### Enhancements

- **Fewer sign-in reads.** The table, the party sheet, the journal and a companion's pane, which
  each ask for news every 3 seconds, and the recipe card, every 15, now take who is signed in from
  the session's sealed cookie for up to a minute at a time, where each of their reads asked the
  database: about 28,600 fewer database operations in a three-hour session with four players, a
  sixth of all the app makes in one (measured: an idle table poll makes 3.67 where it made 5.57, and
  an idle party sheet's poll 2.11 where it made 4). Signing out works at once, as before. A session
  ended from outside the app, such as one deleted from the database, now keeps working for up to a
  minute (`AUTH_CACHE_MAX_AGE`) before it goes to Sign in; joining, choosing, leaving and deleting
  characters, and every change on the campaign page, are still refused at once.
  `AUTH_CACHE_MAX_AGE` in `default.env` sets the minute, in whole seconds up to 3600; 0 asks the
  database every time, as before. (app, item 62)
- **Quieter while nobody is in the app.** With module 0.50.0, a Foundry left open while nobody is in
  the app asks it every 20 seconds where it asked every 10, and each of its fetches then costs the
  database two or three operations where it cost seven or eight: nearly three quarters fewer
  database operations in a quiet hour (measured: 50 to 14 a minute). Someone opening the app is
  noticed within about 20 seconds, and a dish from the Magical Recipe Book reaches the Gamemaster
  within about 20; the campaign's line in Foundry's settings window says when it is asked less. With
  an older module or app, nothing changes. (app and module, item 61)
- **One Give for a character's coins, Add or remove, and the buttons under the coins.** On a
  character's Inventory tab, the Currency row's Send to and Hand out are one button, Give, for its
  player and for the Gamemaster at the character's page. Its dialog, Give coins, lists the parties
  you may give to, one at a time, and the campaign's other characters, any of whom you tick, up to
  20, with Select all where there are two to twenty; you type what each gets, and it says what that
  comes to in all ("You give 2 gp each to Vex and Bram: 4 gp in all."). A party is given only coins
  you hold, with All for each coin, and Foundry's chat says so for everyone, as Send to did.
  Characters, one or several, are given coins as Hand out gave them: other coins pay where you're
  short of one, unless your Gamemaster has turned that off; each is whispered what they received,
  and the Gamemasters are told. So a give of coins to one character, posted for everyone before, is
  now whispered, and its coin fields say what's held rather than offering All. Add or take away
  reads Add or remove, and its dialog Add and Remove, as Help and the campaign card now say. The
  buttons now sit below the coins, on a party's sheet too. With Sending Stone before 0.49.0 in
  Foundry, Give opens the same dialog as Send to did, to one party or character. (app, item 89)

### Maintenance

- **Two new module scripts, each in its layer.** `creature-health.mjs`, how hurt a creature is by
  dnd5e's own rule, is in the game's layer, and `health-sync.mjs`, which sends a fight's combatants
  again as their health changes, in the layer of what each app was told, so the module's 82 scripts,
  80 in v0.49.0, still stand in seven layers with no loop among their imports, as `npm test`'s guard
  checks. (module, item 58)
- **Every Server Action asks the database who is signed in.** The 16 Server Actions, in
  `src/app/characters/actions.ts` and `src/app/campaigns/actions.ts`, read the session with
  `requireCheckedUser`, never from its sealed cookie, and eslint refuses those files the two readers
  that may take it from the cookie, `getCurrentUser` and `requireUser`. Better Auth's session
  options are read from the environment in `src/auth-session.ts`, apart from Better Auth. (app,
  item 62)
- **Hand out's dialog folded into Give's.** `RecipientChecks` is merged into `RecipientList`, which
  draws a move's parties and characters as radios and, on a character's Give of its coins where the
  module hands coins out (0.49.0), the characters as checkboxes, with Select all where there are two
  to twenty; the rules of what's ticked are pure utilities (`recipient-list/utils.ts`). Hand out's
  own dialog is gone, its rules now Give's (`move-dialog/utils.ts`), and the coins' dialogs share
  one summary type, `FormSummary`. (app, item 89)
- **A migration.** `20261118090000_health` keeps whether a campaign's players see other creatures'
  health, and their hit points too, from the campaign's next hello. (app, item 58)
- **End-to-end checks.** A new `signin` suite, with no Foundry, checks the session's cookie as a
  browser holds it: sealed, a minute long, gone at sign-out; a session deleted from the database
  read for no longer than its cookie, and refused deleting a character at once; a player removed
  from a campaign told at the next read; and a Server Action that writes no cookie, so its page
  isn't read again (item 62). A new `health` suite, in `world-030.mjs`'s world with tokens, checks
  the hello and the app's answer; both switches off by default, and the switch turned off mid-fight
  with Gamemaster-only details on; Unhurt for a Hostile, a Neutral and a Friendly creature and
  nothing for a Secret one, a hidden token or a hidden combatant; a creature's fall within seconds
  with no turn, then Defeated; one post for a new band and none within one; the hit points with the
  second switch; a token hidden mid-fight; the turn panel, the Gamemaster's seat, the party's own
  hit points between turns, Help and the campaign card; under dnd5e 5 and 6.0.5, with 6.0.5's own
  Bloodied percent, and against module 0.49.0 (`e2e/skew.conf`'s 049), which shows nothing. It reads
  every response the pages receive, so health or hit points withheld from a seat are caught even
  where nothing on screen shows them. Nine suites take the new switches in: the hello's features
  (coins, cookbook, effects, favoriting, hitpoints, notes and wildshape), the campaign's settings
  rows (settings) and the Gamemaster's Help (help) (item 58). A new `quiet` suite, run alone after
  the lanes on its own timings, in `world-030.mjs`'s world, which now keeps whether each fetch was a
  quiet look, checks full fetches every 10 seconds for two minutes after the hello, then quiet looks
  every 20, the game counted as fetching throughout; someone arriving, their first roll taken and
  made within the wait and their next at once; a dish from the Magical Recipe Book found by a look
  with no page open; notes written while Foundry was closed handed over as it reconnects; and module
  0.49.0, fetched from as before (item 61). The `coins` suite gives to two characters and to one,
  with each one's whisper and the Gamemasters' line, finds the Currency row's buttons below its
  coins and its coins below its label from 320 to 1280 px, 560 among them, where the card is widest,
  and Give alone with module 0.47.0; `givetake` ticks characters in Give, finds the buttons below
  the coins on a character's sheet and a party's, and Give's radios alone with module 0.31.0;
  `transfers`, `names`, `removals` and `help` take Give, its checkboxes and the new words in; and
  `step2` reads the Currency row's coins right after its label, its buttons now below them (item
  89). `e2e/README.md` counts 60 suites and 135 runs. (app, items 58, 61, 62 and 89)
- **Jest tests.** New tests pin Better Auth's session options as `AUTH_CACHE_MAX_AGE` gives them
  (`src/auth-session.ts`), with the actions' tests that every Server Action reads the session from
  the database (item 62); the seat's guard on another creature's health and hit points, the Combat
  tab's rows and the turn panel, the campaign card, Help and the hello's `health`, the routes golden
  reading the table's two new columns (item 58); a quiet look's answer and when it is held, when a
  fetch is told `quiet`, the fetch's own `quiet`, read leniently, whether a dish is due, and the
  hello's `quiet` (item 61); and whom Give may tick and what its summary says
  (`move-dialog/utils.ts` and `recipient-list/utils.ts`), Give with and without the module's
  hand-outs, the tray shown on Effects after a give or a change of coins, Help's Gamemaster note
  whole, and in the words golden each move's word among earlier rolls (item 89). (app, items 58, 61,
  62 and 89)
- **The module harness.** A new `health.mjs` harness checks, under dnd5e 5.3.3 and 6.0.5, who is
  shown, dnd5e's bands, and the watch with each of its triggers and gates; `dialog.mjs` checks the
  settings window's new box, and the harnesses that read the hello or the campaign's settings rows
  follow their new fields (item 58). A new `quiet.mjs` harness checks an app that doesn't say
  `quiet`, the two minutes at the usual pace after the hello or as fetching starts, the full fetch
  every five minutes, a quiet wait capped as `wait` is, a hello, a command being made, a failed
  fetch, an app that stops saying `quiet`, and the settings window's line (item 61).
  `test/README.md` counts 52 harnesses and 122 runs. (module, items 58 and 61)
- **Docs for v0.50.** README.md's supported-versions table gains v0.50.0, and its v0.49.0 row names
  Give and Add or remove, which module 0.49.0's hand-outs and coins serve; its Tested line names
  module 0.47.0 and 0.49.0. The module's `PROTOCOL.md` gains how hurt other creatures in a fight are
  (a combatant's `health`, and its `hp` by a second switch), the hello's `features.health`, the
  campaign's `health` and `healthHitPoints` settings rows and `combat.combatant.updated` between
  combat events; quiet fetching while nobody is in the app (a fetch's `quiet`, an answer's `quiet`
  and a listener's `"quiet": 1`); and its two "Module 0.50.0" entries; and it names the app's Give
  where it said Hand out. Its `README.md` says each, names Give and Add or remove, and its Layout
  lists `creature-health.mjs` and `health-sync.mjs`; its `CLAUDE.md`'s layers name how hurt a
  creature is among the game's and the creatures' health among what each app was told. (app and
  module)
- **ROADMAP kept current.** ROADMAP.md gains a v0.50 section, the release candidate, listing four
  checks to make at the table before module v0.50.0 is tagged: other creatures' health with real
  tokens under the two switches; a Foundry left open while nobody is in the app, and someone
  arriving; signing in and out on the deployed app; and Give and Add or remove in a real game. Under
  "Before v1.0", batch 4 reads as done, its items taken out: items 58, 61 and 62, with a line saying
  so where they stood, and item 89, the owner's coins work of 2026-11-17, numbered and done. Items
  87 and 88, under "Found while building Batch 4", are what item 62 found: `default.env`'s session
  lifetime, and a session in daily use likely to end 30 days after its cookie was last set. Item 90,
  under "Found in Batch 4's last checks", is alone's check of the next read of the table after a
  recharge, which took 875 ms against its 850 once under load in batch 4's full e2e pass. Item 84
  names Give, item 85 and v0.49's check of coins name Give and Add or remove, and the known limits
  say a session ended from outside the app keeps working for up to a minute. (app)

## v0.49.0 — 2026-11-17

### Features

- **Coins added to a character and taken away from the Currency row.** On a character's Inventory
  tab, Add or take away opens a dialog that asks Add or Take away and how many of each coin, and
  says what will happen before anything is sent; the character's player has it, and the Gamemaster
  at the character's page. Each change posts a line in Foundry's chat for everyone, "Thorin received
  5 gp" or "Thorin paid 5 gp", the Gamemaster's marked as theirs. Taking away more of a coin than
  the character holds breaks a larger coin, the nearest first, with the change in the fewest coins,
  in electrum only where electrum is what's taken away: 5 gp from 3 gp and 2 pp leaves 1 pp and 8
  gp. With no larger coin left, smaller coins pay: 5 gp from 2 gp and 40 sp leaves 10 sp. At dnd5e's
  own rates only an amount worth more than all the character's coins is refused, and the dialog says
  so first; the tray says what else was used, "Paid 5 gp, using 1 pp". While a change or a move of
  the character's coins is on its way, the row's buttons wait, with one spinner by its label, as a
  party's row does. Each campaign has two new switches in Foundry, in a Coins box on its Player
  actions tab, both on until turned off: Allow Players to add and take away coins from the app,
  which counts for the Gamemaster's own changes from the app too, and Pay with other coins when a
  character is short of one, without which more of a coin than is held is refused. It works under
  D&D Fifth Edition 5 and 6; under 6, a fraction of a coin the character stores stays as it is. It
  isn't offered while the character is transformed, as in Wild Shape, and never for a party's coins
  or a companion's. Needs Sending Stone 0.49.0 in Foundry; with an older one, the campaign card and
  Help say so. (app and module, item 67)
- **Coins handed out to several characters at once.** Hand out, on the same row, gives so many of
  each coin to each of the campaign's characters ticked, up to 20 at a time, with Select all where
  there are two to twenty to tick, and shows the total as it's set ("4 gp in all"); the Gamemaster
  can at the giver's page. It's there wherever the Gamemaster has turned on Players move items and
  coins, the character holds a whole coin and the campaign has another character to give it to, but
  not while the character is transformed, as in Wild Shape; a hand-out to a character who is
  transformed is refused. The total is taken from the giver as coins taken away are, other coins
  paying unless the Gamemaster has turned that off. No line is posted for everyone: each character
  given coins who has a player is whispered what they received, "Vex received 200 pp and 50 gp from
  Thorin", and the Gamemasters are whispered one message with all of it; the giver's player reads
  each of them too, where the giver has one player of its own. Where one character can't be given
  their coins, what wasn't given goes back to the giver and no more is given. Needs Sending
  Stone 0.49.0 in Foundry. (app and module, item 68)

### Fixes

- **Midi-QOL no longer asks the Gamemaster for dice as it looks for reactions.** As a creature is
  attacked, hit, missed, damaged or healed, or makes a save, Midi-QOL works out what each of its
  reactions would spend, to see which it could take. Where a reaction's cost is a dice formula, such
  as 1d4 charges, that roll was made with the Gamemaster's dice settings, so under Manual Dice a
  window asked them, several times an attack, for a roll nobody used beyond telling whether the
  reaction could be paid for. The module now rolls those checks with Foundry's computer dice, for an
  attack from the app or one the Gamemaster makes in Foundry. Under dnd5e 6 that holds where
  Midi-QOL's line for it looks for reactions as its line for dnd5e 5 does. A reaction that is taken
  still rolls its cost as before. (module, item 23)
- **Move up and Move down for a skill, a tool and spell slots among the favorites.** v0.47.0 gave a
  favorite's menu Move up and Move down, but these three rows had no such menu, so on a phone they
  moved only in Reorder. Now a skill's or a tool's menu (hold it, right-click it, or press the menu
  key or Shift+F10) has its ways to roll, then Move up and Move down; and spell slots have a menu of
  their own (hold their name, right-click their row, or press the menu key or Shift+F10 on it) with
  Move up and Move down alone, their dots still spending and restoring a slot. Each is left out
  where the favorite can't move that way, and none is offered with a module before 0.47.0. Skills,
  tools and spell slots are still made favorites, and removed, in Foundry. Help says where the moves
  are, and names module 0.47.0 for putting favorites in order. The module is unchanged: the order it
  takes already named them. (app, item 47)

### Enhancements

- **The stone lights up as the installed app opens.** An app added to a phone's Home Screen, or
  installed on a computer, now opens on a launch page of its own: the stone in the middle of a
  night-dark screen, the same one an Android phone's own launch screen is drawn on (an iPhone's own
  is white), its rune lighting from the dot outward every 2 seconds, until your characters, or
  sign-in, takes its place. From the second opening on the page is shown from the device itself,
  before anything is asked of the network. Only that one page is kept there, the same for everyone,
  never a page of yours; a release's new launch page shows from the second opening after it. Where
  the device asks for reduced motion, the rune is lit and still. With the device offline (airplane
  mode, or no Wi-Fi and no mobile data) the page stays and says "Sending Stone couldn’t be reached.
  It opens once you’re back online.", with Try again, and opens by itself once the connection is
  back, asking again over a few seconds where the connection isn't working at once; if Sending Stone
  still can't be reached then, it says only the first sentence, with Try again. While a first page
  is on its way it says nothing for 15 seconds; if it hasn't come by then, it says the first
  sentence, with Try again, still waiting. Opened while connected but unable to reach Sending Stone,
  the app shows the phone's own error page, as before. Each opening asks for the first page a little
  later than before, a few hundredths of a second on a computer slowed to a phone's pace, and the
  first opening after installing fetches the launch page from the network first. A browser's tab is
  as before. An Android phone takes the new opening up by itself, within about a day of the release,
  once the app is closed and the phone is charging on Wi-Fi; an iPhone keeps the address the app was
  added with, so to see the stone there, remove Sending Stone from the Home Screen and add it again;
  you'll sign in once more there. (app, item 56)
- **Effects are kept when Wild Shape ends.** A Bless cast on the wolf, a potion fed to it or an
  effect the Gamemaster made on its sheet is now on the druid when Wild Shape ends, from the app, in
  Foundry or at 0 hit points, with the time it has left, and it still ends when its caster stops
  concentrating. An effect taken off the wolf, or one that ran out on it, is taken off the druid
  too. Before, only conditions and concentration were. As before, what the form's own features gave
  it and a spell the druid began as a beast end with the form, and a status effect that is no
  condition, such as Sleeping or Marked, is neither kept nor taken off. (module, item 29)

### Maintenance

- **The loading stone, still kept for later.** The installed app's launch page (item 56, above) now
  draws the same stone by itself; the component stays in the app (`src/components/loading-stone`),
  perhaps to lie over the pages' outlines later. (app)
- **Three new module scripts, each in its layer.** `coin-change.mjs` is in the game's layer,
  `wild-shape-effects.mjs` in the sheets' and `command-coins.mjs` in the commands', so the module's
  80 scripts, 77 in v0.48.0, still stand in seven layers with no loop among their imports, as
  `npm test`'s guard checks. (module, items 29, 67 and 68)
- **Five end-to-end checks hold on a busy machine.** Each had failed once or twice under load and
  passed alone, and none was a fault in the app: two looked at the page a moment before it was
  ready, one timed it from a moment late, one closed a game a moment before the app had noted its
  last fetch, and one photographed a toast as it faded. A row's menu is looked at once focus is in
  it, a frame after it shows (removals). End turn's 600 ms are counted from the read of the table
  that brought the turn, and from when the panel shows it they are held to 300 ms either side
  (endturn). Where a suite closes a game with `stopFetching` and ages its polls, the fetch under way
  is first let reach the app, which notes a fetch even when it's given up on (notesoffline,
  partynotes, wildshape, favoriting), and so it is where notesoffline closes one by the Gamemaster
  leaving. The help suite takes a page as ready once Full screen is in its header, which a page
  draws only when it has hydrated (help). Toasts given up on three pages are brought up and
  photographed one page at a time, each in its own 4 seconds, and a photograph taken as a toast
  fades says so (toasts). Each check still fails where it did: a menu that takes no focus, a
  countdown short by more than the few milliseconds the page takes to draw the turn, a game that
  doesn't read closed, Full screen out of its place, a toast in the wrong colors. Two of the e2e
  README's known load races go. (app, items 41, 42, 57, 70 and 71)
- **End-to-end checks.** A new `launch` suite opens the installed app's launch page in Chromium,
  with no Foundry: nothing registered in a browser's tab or in a window made full screen; what the
  server sends for `/launch` and its two workers; installed on a Pixel 7, the worker kept for
  `/launch` alone and the second opening from it, the rune seen lighting; signed out; offline,
  upright, on its side and in a short, narrow window, with Try again, and back online with its first
  ask refused; a first page that doesn't come in 15 seconds; reduced motion, a light device and a
  dark one, an older worker replaced, the retiring worker and an iPhone's Home Screen app; and
  `fullscreen` part 7 finds the manifest opening on `/launch` (item 56).
  A new `coins` suite adds, takes away and hands out coins from the Currency row, in
  `world-030.mjs`'s world: the hello and the app's answer, a larger coin broken and smaller ones
  paying, more than the coins are worth refused, other coins off in Foundry, the Gamemaster's change
  at a character's page, a hand-out's whispers, both switches off, both dialogs at 360, 390, 768 and
  1280 px, Help and the campaign card; under dnd5e 5 and 6.0.5, and against module 0.47.0
  (`e2e/skew.conf`'s 047), which offers no button but Send to (items 67 and 68). Ten suites that pin
  what coins change take them in: the hello's features (cookbook, effects, favoriting, hitpoints,
  notes and wildshape, and the moves' in givetake and transfers), the campaign card's words for
  moves (transfers), the Currency row's buttons (givetake), the settings window (settings) and
  Help's box (help). In `wildshape` part 10 (item 29), a Shield of Faith cast on the bear is
  Elowen's after the return, until Rowan stops concentrating, and her Bless, taken off the bear, is
  gone; under dnd5e 6 the kept effect is on her stored sheet, hers to turn off or delete.
  `favoriting` (item 47) moves a skill and spell slots from their menus at 390 px (part 14), opens
  the slots' menu by a right-click and from the keyboard at 1280 px (part 10), and finds neither
  offered with module 0.46.0 (part 16). `step2` reads the Currency row's coins from the fact's own
  value, where since items 67 and 68 it read the row's Add or take away: a check gone stale, not a
  fault in the app, which the batch's full e2e pass found. `e2e/README.md` counts 57 suites and 129
  runs. (app, items 29, 47, 56, 67 and 68)
- **Jest tests.** New tests pin the launch page (`src/features/launch/utils.ts`): what it draws, and
  its script opening the first page at once, saying nothing for 15 seconds while that page is on its
  way, staying dark and still offline, Try again, and asking again after 1, 2 and 4 seconds once
  back online, a Try again that fails calling none of those asks off; its worker and the worker that
  retires it (`public/launch-worker.js` and `launch-worker-retire.js`), the `/launch` route, and the
  manifest opening on it (item 56). Others pin the rule of paying in coins (`src/utils/coins.ts`), a
  coins change's checks and request (`src/db/coins.ts`), a hand-out among the moves, the Currency
  row's Add or take away and Hand out with their dialogs, amounts and recipients, and the hello's
  `coins` and the moves' `handOut` and `change`, the words golden recording what the tray says of
  coins added, taken away and handed out, and the wire golden a coins request (items 67 and 68); and
  a skill and a tool moved from their roll's menu with nothing rolled, the move such a menu leaves
  out at either end, spell slots' own menu, and one favorite alone that may move offered no Reorder,
  and spell slots no menu (item 47). (app, items 47, 56, 67 and 68)
- **The module harness.** `later-dice.mjs` checks, in its four MIDI=1 runs, that as Midi-QOL looks
  for reactions their dice costs are rolled on Foundry's computer dice, for the Gamemaster's own
  attack and for one from the app, and no one is asked, where a reaction taken is asked once as
  before; and which activities count as a reaction's, Midi-QOL's other activations, dnd5e's own
  activities and a Cast activity by its spell's among them; and in its other four, that without
  Midi-QOL, or with it installed but not active, the same check is asked as before. Midi-QOL's
  stand-in (`midi-fake.mjs`) looks for reactions among an attack's targets, off unless a harness
  asks (item 23). `wildshape.mjs` checks, in all three of its runs, the effects others put on a form
  kept on the druid and those taken off it taken off her, under MIDI=1 at each kind of ending, and
  where a return throws or is refused, and, under dnd5e 5, along a chain of forms, its stand-ins
  (`transform5e.mjs` and `effects-core.mjs`) making an actor's effects as Foundry and dnd5e do
  (item 29). `favoriting.mjs` puts a tool in order among the favorites (item 47). Two new harnesses,
  `coins.mjs` and `handouts.mjs`, under dnd5e 5.3.3 and 6.0.5, check coins added and taken away, the
  rule of paying in coins by worked and random cases, and a hand-out, its whispers and what a
  failure part way leaves; `dialog.mjs` checks the Coins box, `foundry-settings.mjs` its two rows,
  `step2.mjs` and `groups.mjs` each coin's rate in a sheet's currency, and the harnesses that read
  the hello follow its new fields. `test/README.md` counts 50 harnesses and 119 runs. (module,
  items 23, 29, 47, 67 and 68)
- **Docs for v0.49.** README.md's supported-versions table gains v0.49.0. The module's
  `PROTOCOL.md` gains each coin's rate in a sheet's currency (`conversion`), the `coins` command
  with the hello's `features.coins`, a character's coins handed out (a third shape of `transfer`,
  with the hello's `features.transfers.handOut` and `change`), the campaign's `coins` and
  `coinChange` settings rows, effects kept from Wild Shape, Midi-QOL's checks of the reactions it
  looks for rolled on Foundry's computer dice, and its "Module 0.49.0" entries; its `README.md`
  says each. (app and module)
- **ROADMAP kept current.** ROADMAP.md gains a v0.49 section, the release candidate, listing seven
  checks to make at the table before module v0.49.0 is tagged: Midi-QOL's look for reactions; a
  skill, a tool or spell slots moved from its menu; effects kept from Wild Shape, and effects taken
  off in it; the stone as the installed app opens, on an Android phone and on an iPhone's Home
  Screen; and coins added, taken away and handed out. Under "Before v1.0", batch 2 reads as done,
  its items taken out: items 23, 29, 41, 42, 47, 56, 57, 67, 68, 70 and 71. Items 72 to 86, under
  "Found while building Batch 2", are what batch 2 found or left: Midi-QOL's check of a Gamemaster's
  own use (72); a roll's button after its menu, and the favorites' two lists (73 to 75); Wild Shape
  (76 to 78); End turn's 600 ms (79); e2e checks of the races' kinds not yet seen to fail (80); the
  launch page (81); Help's place as a sheet hydrates (82); what coins found: a spell prepared's
  check, older moves' fractions of a coin, and focus after a move (83 to 85); and toasts' tap check,
  which failed once under load (86). Item 63, offline mode, is to have a worker of its own beside
  the launch page's, and the known limits say what Wild Shape now keeps and that the app puts
  skills, tools and spell slots in order. (app)

## v0.48.0 — 2026-11-16

### Enhancements

- **Pages show an outline of themselves while they load.** Once a page has checked that it may be
  shown, it now draws what it already knows at once and a shimmering outline of the rest while it
  reads its data, where it showed nothing before. Your characters shows your name, both headings,
  the invite form and "Running a game?" at once, and an outline of the list. A character's sheet, at
  its player's seat or the Gamemaster's, shows the table laid out as it most often will be: its
  header with the character's name, and at the Gamemaster's seat the GM pill and, under the header,
  the note on whose sheet they're at, with an outline of where their rolls go; the sheet's tabs,
  tiles and abilities; on a wide screen the combat and chat column, narrower the tabs. Your
  campaigns shows its heading and an outline of its list, and of the campaign the link opens; an
  invite link, an outline of the invite. A soft shine sweeps across each outline every 1.5 seconds;
  where the device asks for reduced motion, the outline is still. A screen reader hears "Loading…".
  The not-found pages and sign-in redirects are the same as before: signed out, the server sends you
  to sign in; a page that isn't open to you is not found. Opening one of these pages afresh, the
  outline may only flash where the data comes quickly; going to one from another page of the app, it
  may not show at all, and where it does, it shows for at least about a third of a second, so the
  page comes up that much later than before. An installed app's launch screen is drawn by the phone
  (on Android, from the app's manifest), so it stays still; signed in, the page's outline follows it
  once the page starts loading. Where one of these pages can't read its data once its checks have
  passed (the database down, say), it now answers 200 with the error shown in the page, where it
  answered 500. (app)

### Maintenance

- **The loading stone, kept for later.** The app's stone, its carved rune lighting like a signal's
  bars, over and over every 2 seconds: dark, then the dot, the dot and the inner arc, all three,
  half a second each; where the device asks for reduced motion, the rune is lit and still. v0.48.0's
  release candidate first showed it in the middle of the page while your characters, your
  campaigns, a character's sheet, the Gamemaster's seat at one and an invite link read their data;
  the outlines above replaced it on all five. No page shows it now. It stays in the app
  (`src/components/loading-stone`) for the installed app's launch (ROADMAP item 56) and perhaps to
  lie over the outlines later. (app)
- **The module's scripts no longer import one another in a loop.** 54 of the module's 72 scripts
  imported one another in one loop, through 296 imports (ROADMAP item 24 counted 44 when it was
  found). Ninety declarations moved, their text unchanged, to scripts that those which use them can
  import without the loop, five of them new (`bridge-role.mjs`, `command-checks.mjs`,
  `command-links.mjs`, `dnd5e-generation.mjs` and `wild-shape-hooks.mjs`); and in five places a
  script is now handed a function as the module loads, where it used to import a script built on
  it. The 77 scripts stand in seven layers, each importing only from its own layer or a lower one,
  and `npm test` first runs a guard (`test/import-layers.mjs`) that fails on a loop, on an import
  up the layers and on a script in no layer. The module has a `CLAUDE.md` of its own: the layers,
  what to do when a lower script needs something of a higher one, and the standing rules for
  whoever changes it next. Nothing the module sends, takes or shows changes, and it is all module
  0.48.0 brings: the harness's 115 runs end as they did before, line for line, and the app's 125
  e2e runs pass against it. (module, item 24)
- **ROADMAP kept current.** ROADMAP.md's v0.47 section reads as released, its checks at the table
  kept. The work before v1.0 is planned in batches, in the owner's order, under "Before v1.0";
  v1.x's items but critical hit options join it as items 58 to 66, and batch 2 gains coins added,
  taken away and handed out from the sheet (items 67 and 68). v1.x keeps critical hit options and
  gains inactive characters. Batch 1, item 24, reads as done; item 69 is what it left for later,
  and items 70 and 71 are two e2e checks that each failed once under load in its full passes.
  (app)

## v0.47.0 — 2026-11-12

### Features

- **Favorites put in order from the app.** A player can now put their character's favorites in
  order: Reorder, beneath them, lists them to drag into place, as the journal's notes are, or to
  move with a grip's up and down keys, Home and End, or the arrows beside it, then Save order. On a
  phone, a favorite's menu among the favorites has Move up and Move down, each left out where it
  can't move that way, and Help names them; a skill, tool or spell-slots favorite has no menu and
  moves in Reorder (ROADMAP item 47). The order is saved as dnd5e's own, under dnd5e 5.3.3 and
  6.0.5, so the character's sheet in Foundry shows it too, Tidy 5e Sheets' included, which sorts
  dnd5e's favorites the same way; the old-style resources dnd5e lists first stay first. Where the
  favorites changed in Foundry meanwhile, the order isn't saved ("Order not saved") and the sheet
  shows Foundry's, and none is saved while the character is in Wild Shape. With a module before
  0.47.0 neither Reorder nor Move up and Move down is offered. (app and module, item 28)

### Fixes

- **A roll from the app made as the character's player.** A character shared with All Players as
  Owner, owned by one player by name and assigned to no one, now rolls from the app as that player,
  so its card is theirs, where it rolled as the Gamemaster. One assigned to a player still rolls as
  them, and one with no player as the Gamemaster: so now does one shared with All Players and owned
  by no player by name, which in a world with a single player rolled as that player.
  (module, item 45)
- **A move from a party sheet shows on the sheet at once.** After a move of items or coins sent
  from a party sheet open over a character's, the character's sheet beside it now shows it as the
  game makes it, where it waited up to 3 seconds for the next refresh: the page reads the table
  again as the game answers, as it has since v0.46.0 for a roll or change sent from the sheet. It
  does so too where the party sheet is closed before the game answers, as on a phone to see the
  character's sheet beneath it. (app, items 43 and 46)
- **Favorites move just after an order.** For the 10 seconds after an order is sent, a favorite
  added meanwhile, from a row's menu or in Foundry, now moves with Move up, Move down and Reorder,
  and so does every other one, where the app refused the order as invalid or the game as changed:
  the order shown takes in a favorite it doesn't hold, where the sheet lists it, so the next order
  names every favorite the app shows. Nothing wrong was written. (app, item 48)
- **A request settles as the game answered it.** A roll, change or move sent from the app now
  settles as the game answered it, refused, made or lost, even where the page's own handling of
  that answer, or of the app taking it, fails: it's no longer asked after once a second for up to
  110 seconds, nor said refused for want of the network once the app took it. Nothing in the app
  fails that way today. (app, items 44 and 50)
- **Module 0.43.0 named for hit points and the dice tray.** With module 0.43.0 and its Allow
  Players to change their hit points from the app switch off, the campaign card's Players' hit
  points line now says to tick it, where it said version 0.44.0 or later was needed; and with an
  older module, the dice tray says the module makes its rolls from version 0.43.0, not 0.44.0.
  Help's list of what the Gamemaster turns on names 0.43.0 for both too, and README.md's
  supported-versions table lists both under v0.43.0, where its v0.44.0 row had them. (app, items
  51 and 53)

### Maintenance

- **Docs for v0.47.** README.md's supported-versions table gains v0.47.0. The module's
  `PROTOCOL.md` gains the `favorite` command's order (`{ op: "order", order, was }`), the hello's
  `features.favorites.orders` and a "Module 0.47.0" entry, and says whom a roll from the app is
  made as by a character's players; its `README.md` says both. (app and module)
- **ROADMAP kept current.** ROADMAP.md takes out items 28, 43 to 46 and 48 to 52 as done, adds
  v0.47's release-candidate section with its checks at the table, and items 46 to 55, found while
  building v0.47, of which 47 stays, and its known limits no longer send favorites to Foundry to
  be put in order. README.md's Tested line names module 0.46.0, which `e2e/skew.conf` runs (item
  54). (app)
- **One sortable list, one class line and a migration.** The journal's sortable list and its drag
  move to `src/components/sortable`, shared by the notes' and the favorites' Reorder, and a class's
  name with its levels is one rule (`src/features/sheet/utils/class-line.ts`) for its favorite's
  row, the sheet's class line and Reorder. Migration `20261112090000_favorite_orders` keeps whether
  the campaign's module puts favorites in order, from its next hello. (app)
- **One Reorder row.** The notes' and the favorites' Reorder draw one row, with its grip, place
  and up and down arrows (`src/components/sortable/reorder-row.tsx`), beside the sortable list they
  share, the arrows' look written once (`SQUARE_ICON_BUTTON`). Both look and work as before.
  (app, item 49)
- **End-to-end checks.** `favoriting` part 14 puts Thorin's favorites in order by Reorder's drag
  and keys and by Move up and Move down at 390 px, under dnd5e 5 and 6, Foundry's actor keeping
  each order, and moves the Wand of Frost, made a favorite in Foundry while an order is on its way
  (item 48); a new run against module 0.46.0 (`e2e/skew.conf`'s 046) checks favorites are offered
  but never put in order. `transfers` part 3 checks Thorin's sheet shows what he took from the
  party within a second, the page asking for the table as the game's answer comes, and part 4 the
  same at 390 px with the party sheet closed before it (item 46). The `dice` suite's run against
  module 0.42.0 checks the tray names 0.43.0 (item 51), and `e2e/README.md` counts `regress.sh`'s
  125 runs (item 52), its Outputs table now Prettier-formatted (item 55). (app)
- **Jest tests.** New tests pin the favorites' order rules
  (`src/features/sheet/utils/favorite-order.ts`, Move up and Move down at each end), Reorder's
  focus and a favorite's menu, an order's request and the hello's `orders`, with the words golden
  recording an order's toasts and tray lines; the party page reading the table again as a move is
  made, its panel closed or not; and a request whose callback throws settling, or followed once
  the app took it. Others pin an order naming a favorite added while the last one waits, the
  Reorder row's dimmed arrows, and the words naming module 0.43.0. An order's request reads the
  campaign once, with the command's other checks. (app)
- **The module harness.** `test/fvtt/favoriting.mjs` checks an order written as dnd5e's sorts
  under dnd5e 5 and 6, the places kept, nothing written for the same order, "changed", "error" and
  the refusals; `wildshape.mjs` checks "shaped"; and `rolls.mjs` checks a character shared through
  All Players rolling as its player by name, or as the Gamemaster where it has none. (module)

## v0.46.0 — 2026-11-12

### Fixes

- **A shared character's whispers kept to its own players.** A character shared with All Players
  as Owner no longer gets other players' whispers and private rolls at its seat, nor the saves
  their whispered cards ask, nor the outcome of a check only its author may see. Its players are
  those given Owner on it by name, else the player it's assigned to, as for its companions since
  v0.45.0. (module, item 37)
- **A shared character's owners kept to its own players.** A character shared with All Players as
  Owner no longer tells the app that every player in the world, other campaigns' too, owns it, and
  sees a party sheet only as its own players may. In Foundry, a dish's card is whispered only to
  the campaign's own players, and the dish's Apply dialog names each character's players. (module,
  item 38)
- **The Recharge chip clears with "recharged".** After a recharge rolled at the table, the
  sheet's Recharge chip now clears within a moment of the dice tray saying "recharged", where it
  stayed up to 3 seconds and a tap on it was refused. The same goes for any roll or change sent
  from the sheet or a companion's pane, End Turn and Undo aside: the page reads the table again as
  the game answers, and once more half a second later, instead of waiting for its next 3-second
  refresh. A move from a party sheet still waits for that refresh (ROADMAP item 43). (app, item 39)
- **No DC of another player's save at a shared character.** A character shared with All Players as
  Owner is no longer shown the DC of a save another player's card asks, which dnd5e's Challenge
  Visibility hides from its player in Foundry. Only its own players' cards show it their DC, in
  dnd5e's prompts and in Midi-QOL's concentration card. (module, item 40)
- **The Initiative tile in an encounter switched away from.** In an encounter begun and then
  switched away from on the tracker, the sheet's Initiative tile no longer offers to roll for it,
  which the game refused: it rolls in the app, as with no combat. The app also refuses such a roll
  itself, saying you aren't in the combat. (app)

### Enhancements

- **A character assigned to a player is theirs.** A character no player owns, but assigned to a
  player in User Configuration, now gets that player's whispers, private rolls, check outcomes and
  save DCs, has its dish cards whispered to them, sees a party sheet as they may and its roster
  names them, where in v0.45.0 the assignment counted only for which sidekicks it lists; its
  journals, and who may type in its dice, still follow who owns it in Foundry. A change of a
  player's character or role in User Configuration, or a player added or removed, now reaches the
  party sheets at once. (module)

### Maintenance

- **Docs for a character's players.** README.md's supported-versions table gains v0.46.0, and the
  module's `PROTOCOL.md` gains "A character's players" and a "Module 0.46.0" entry, its
  `group.updated` now saying a user's change sends groups at once. The module's `README.md` says
  how to make a player a character's player and what the dish Apply dialog names, and comments in
  `scripts/characters.mjs`, `chat-data.mjs` and `chat.mjs` name the rule. (app and module)
- **ROADMAP kept current.** ROADMAP.md gains v0.46's section with its checks at the table, takes out
  items 37 to 40 as done, adds items 41 and 42, two load races seen in v0.45's last end-to-end pass,
  and items 43 to 45, found while building v0.46, and takes out v0.44's and v0.45's sections once
  they were released. Its follow-up batch is renamed "Not yet scheduled". (app)
- **End-to-end checks.** `alone` part 15 checks the Recharge chip goes within 2 s of "recharged"
  and the next read comes within 850 ms, `rolls` checks the Initiative tile in an encounter
  switched away from, and `typed` part 12 lets the asked save open at 10:00 left, as it now can.
  `uses` part 5 waits for Bless's Prepare to be enabled before reading its menu, and
  `e2e/README.md` lists two more known load races (items 41 and 42). (app)
- **Jest tests and one read-again rule.** Jest tests pin item 39's read-again on the character's
  page and in a companion's pane, a late roll read once as it's made, and the Initiative tile's
  rule, shared with the Combat tab's line and the app's own check. The read-again is written once,
  in `src/hooks/use-read-again.ts`. (app)
- **The module harness.** Its stand-ins keep each actor's ownership by user id, as Foundry does
  (`test/fvtt/stub.mjs`), and let a player make Midi-QOL's concentration card (`dnd5e-cards.mjs`).
  New cases check a character shared with All Players, owned by name or assigned: its whispers,
  private rolls, check outcomes, roster, dish cards and party sheet in `test/fvtt/companions.mjs`,
  a change of a player's character re-sending its party sheets in `groups.mjs`, a dish's card in
  `dishes.mjs`, and its save DCs in `prompts.mjs` and `midi-prompts.mjs`. (module)

## v0.45.0 — 2026-11-11

### Features

- **Help on a character's page.** The ? at the top of a character's page, or How to use Sending
  Stone in the cog's menu, opens Help in a side panel: rolling, holding for more, the dice tray,
  typing in your own dice, hit points and rests, combat, the settings and what your Gamemaster
  turns on. A box at its top says what this game and this device allow for the character, and the
  Gamemaster sees what their player sees. (app, item 12)

### Fixes

- **A campaign's chat keeps to its own cards.** Where one Foundry world runs more than one
  campaign, a campaign's chat no longer shows another campaign's public cards, such as its fight's
  initiative and attacks. The Gamemaster's narration and the cards of a fight both campaigns are in
  still reach both, and a card's edits go where the card first went. (module, item 19)
- **A shared character's sidekicks are its own players'.** A character shared with All Players as
  Owner no longer counts every player as its own, so another campaign's sidekicks, their sheets and
  their fights stay out of it. Its players are those given Owner on it by name, else the player
  it's assigned to. (module, item 19)
- **A die thrown again called by its roll's name.** Under dnd5e 5, when a utility's die is thrown
  again, such as Wild Sparks' exploding die, the ask for it now uses the roll's own name, "Wild
  Sparks: Burst", as its chip and the dice tray do, where it said "Wild Sparks: Use". The
  Gamemaster's window says it too. (module, item 26)
- **A die thrown again shows the die typed.** When you type a die the game throws again, the dice
  tray shows that die, not the whole roll's total, so a typed 3 no longer reads as the roll's 9. It
  says the die was added to its roll for an explosion, or put in place of the die rerolled for a
  reroll. (app, items 27 and 34)
- **Dice left to the game no longer read 0.** A dice ask answered with Let the game roll, or with
  every die skipped, reads "left to the game" in the dice tray and its toast instead of 0, and its
  total waits for the game's. (app, item 31)
- **No D&D Beyond tags in traits.** A sidekick imported from D&D Beyond showed
  "[condition]Charmed[/condition]" and the like in its traits; each now reads as its words alone,
  in senses and speeds too. (app)
- **Long names fit.** A very long name or word wraps instead of pushing the page sideways or
  squeezing its buttons: on the Gamemaster's campaign page, the join page, the journal's card,
  Personality and Appearance, and the Give, Take and Distribute dialogs. (app, item 17)
- **A long name in Combat keeps the round on one line.** A long name after "Next:" in the Combat
  tab is still cut short, but no longer squeezes "Round 1" onto two lines. (app, item 33)
- **Clear said once in the dice tray.** With a screen reader, Clear in the dice tray with dice and
  a number added is said once, not "No dice" and then "+0". (app, item 14)
- **Roll names never read as code.** A broken or hand-made roll could read
  "function Object() { [native code] } check" in the chat, and such a save held for a companion
  could keep its character's page from loading. Both now read as the names given. (app, items 13
  and 32)

### Enhancements

- **Condition immunities show their rules.** Each condition under a creature's Condition
  Immunities that the app has rules for now shows them on hover and opens the Conditions panel on a
  tap, as conditions in descriptions already did. One it has no rules for, such as Poison, stays
  plain text. (app)
- **The Combat tab shows only a fight under way.** The Combat tab shows whose turn it is and the
  initiative order only once an encounter has begun and is the one its scene's tracker shows.
  Otherwise it says "No combat right now", and the header "No combat" where it said "Getting
  ready", with a line before Begin Combat to roll initiative from the sheet while the character or
  one of its companions has none. (app, item 19)

### Maintenance

- **Steadier tests.** `src/db/note-sync.test.ts` passes in any test order. e2e's feedback suite
  finds the attack roll's own message, not the item's card before it, and `alone-e2e.mjs` part 15
  waits for Fire Breath's Recharge chip to go, so neither fails under load and `e2e/README.md`'s
  known load races drop both. (app, items 15, 16 and 30)
- **One countdown.** The prompt banner, the dice ask banner and the dice dialog share one countdown
  (`src/hooks/use-seconds-left.ts`, `src/utils/countdown.ts`) in place of the dialog's own copy.
  (app, item 25)
- **Test counts corrected.** `e2e/README.md` counts 55 suites and 124 runs, and the module's
  `test/README.md` 115 harness runs, as `regress.sh` and `harness-all.sh` make them. (app and
  module, item 35)
- **End-to-end checks.** New `help` and `names` suites check Help, for a player and the
  Gamemaster, and long names in Chromium. Others now check the Combat tab with no fight under way,
  a die thrown again named by its roll, condition immunities from D&D Beyond and a campaign's chat
  without another campaign's fight cards. (app)
- **Shared pieces for Help.** The header's icon-button look, and the Conditions reference's "Go to"
  chips and their scroll, are shared with Help (`src/constants/buttons.ts`, `src/utils/scroll.ts`),
  and a side panel can open at its title. (app)
- **Docs and ROADMAP for v0.45.** README.md's supported-versions table gains v0.45.0, and the
  module's `PROTOCOL.md` gains a "Module 0.45.0" entry, its `README.md` says the same and its
  harness notes are corrected. ROADMAP.md takes out items 12 to 17, 19, 25 to 27 and 30 to
  35 as done, adds v0.45's release-candidate section with its checks at the table, moves item 18 to
  the follow-up batch beside a new item 36, and adds items 37 to 40, found while building v0.45.
  (app and module)

## v0.44.0 — 2026-11-10

Some work planned for v0.44 shipped earlier and is listed under [v0.43.0](#v0430--2026-11-06), not
below:

- On 2026-11-06, with module v0.43.0 and its app: hit points and temporary hit points set from
  the app (of the character, its Wild Shape form and its companions), and the dice tray under the
  chat. README.md's table and the module's `PROTOCOL.md` list these under 0.44.0.
- On 2026-11-04, in the app: favorites on the Character tab, larger icon buttons on tablets,
  Manual Dice in the dice dialog's header and the Gamemaster clearing a campaign's chat, with a
  round of fixes.

### Features

- **The dice an item rolls later.** Under dnd5e 5, a player typing in their dice is now also asked
  for the dice their item rolls after the first roll, such as Ice Knife's 2d6 after its 1d10, a
  dice cost or Midi-QOL bonus damage like Sneak Attack, never a d20 or anyone else's roll. The dice
  dialog opens by itself on the device the roll came from, with a banner on the player's other
  devices, and after a minute, or once the Gamemaster presses Roll it now, Foundry's computer dice
  roll them. (app and module, item 11)
- **Tidy 5e Sheets' journal.** A character's Tidy 5e Sheets journal entries, the Classic sheet's
  boxes too, show read only in a "From Tidy 5e Sheets" section at the end of its journal, each with
  a chip and when the app first saw it and last saw it change, and Tidy joins the modules listed on
  the campaign card and in the module's settings window. Secrets stay hidden where no player owns
  the character; while Tidy is off or uninstalled the entries stay readable, with a line saying
  they can't be changed until it's back; and in Wild Shape a line warns that entries changed on the
  beast's Journal tab are lost when it ends. (app and module, v1.x item 8 when it was built)

### Fixes

- **Cost checks no longer ask the Gamemaster.** With the Gamemaster's Manual Dice on, using an item
  from the app no longer asks the Gamemaster for an unused roll of its dice cost, such as 1d4
  charges: the module's check of what a use would spend, Midi-QOL's own check as the use begins
  and the module's dice self-test at start-up now roll Foundry's computer dice. The cost a use
  actually spends is still rolled with the Gamemaster's dice, or asked of a player typing in their
  dice. (module, item 22)
- **The Beast list no longer blames the game.** When the game takes Wild Shape's request for the
  Beast list but the app can't follow its answer, the list now says the Beasts couldn't be read
  back this time and offers Try again, where it said the game had failed. (app, item 4)
- **Hit dice told as sent.** In a hit-dice run made one die at a time, with a module before 0.20.0,
  a die the app can't follow is now told as sent to the game, not as made, when a later die isn't
  made. (app, item 5)
- **Focus after End Turn.** After an End Turn the app couldn't follow, keyboard focus now moves to
  the next turn's heading, as after one it could, where it stayed on the next turn's End Turn
  button. (app, item 6)
- **The dice tray for keyboard and screen readers.** Keyboard focus now stays in the dice tray when
  the last die of a size is taken away, and screen readers hear the tray's whole formula, such as
  1d6 + 2, once each time its dice change. (app, item 7)
- **The dice tray on short screens.** On a short landscape screen, the open dice tray now stays
  within the chat pane and leaves room for the chat above it, and its bar always fits, open or
  closed. (app, item 7)
- **End Turn's refusal line kept.** On phones and tablets, the turn panel's "Your turn wasn't
  ended" line now stays through a change of tab, as it did on a wide screen, until the turn moves
  on or End Turn is pressed again. (app, item 10)
- **Odd data from the game read safely.** A malformed entry in the game's settings lists no longer
  pushes a good one off the campaign card. A feature's recharge, a character's portrait and a
  roll's critical and advantage marks are checked as they arrive, so a bad value can't show a
  wrong recharge, break a page or call a roll a critical hit. (app, item 10)
- **Old prompts cleared away.** The game's save and check prompts are now deleted a day after they
  close or run out, as dice asks are, where they were kept until the campaign was deleted. (app,
  item 20)

### Enhancements

- **Exploding dice asked of the player.** Under dnd5e 5, when a typed die explodes, or is rerolled
  and not kept, the player is now asked for the extra die, one at a time, where Foundry threw it. A
  die Foundry's computer threw is never asked again. (app and module, item 11)
- **Favorites in one list on tablets.** Favorites stay in one list until their card is 720 pixels
  wide, so they no longer split into two narrow lists on a portrait tablet. (app)
- **Fewer database reads at the table.** While a table is open, the module's regular fetch for
  players' commands, which the app holds open while it waits for one, makes about 40% fewer
  database queries: about 45,000 fewer in a three-hour session, a
  fifth of all the queries the app makes in one. (app, item 10)

### Maintenance

- **Refactor follow-ups.** The pure rules in `src/db/roll-requests.ts`, `table.ts` and `notes.ts`
  move to `src/utils/` with their own tests, and every schema is tied to the hand-written type it
  reads into. One `seatTurn` rule serves the Combat tab's dot, the turn panel and End Turn, a
  companion's pane is refused 409 `unavailable` for every kind it can't take, and eslint keeps
  client code away from the `node:crypto` utilities. (app, items 1 and 10)
- **Tests and coverage.** `campaign-index.tsx` now counts towards coverage, and the chapter-line
  test's clock race and the unused `@test-utils` alias are gone. `eslint.config.mjs` keeps
  `eslint --fix` from turning a type guard into `.filter(Boolean)`, which doesn't typecheck, with a
  test that pins it, and one table-driven test checks 401 and 404 for all 16 journal-notes routes.
  (app, items 2, 3 and 10)
- **End-to-end runs.** `e2e/README.md` lists the known load races. New `tidy` and `laterdice`
  suites cover Tidy's journal and the dice an item rolls later, and new runs cover module 0.42.0
  (`SKEW=042`), the dice tray at 768 px (with rolls off and against an older module), and hit
  points under dnd5e 6 and Midi-QOL. (app, items 8 and 9)
- **Docs for v0.44.0.** README.md's supported-versions table lists Tidy's journal and the dice an
  item rolls later under v0.44.0, and the module's `PROTOCOL.md` (`journal.tidy`, "Dice asks" and
  "Dice the game rolls later") and `README.md` describe both. (app and module)
- **The hello's order in PROTOCOL.md.** The module's `PROTOCOL.md` now says the hello's companions
  are sent before its books, the order the module uses; nothing in the app depended on it.
  (module, item 21)
- **ROADMAP and version labels.** ROADMAP.md takes v0.44's finished work out, keeps the checks to
  make at the table before v0.44.0 was tagged, and lays out the next slice and the follow-up batch.
  Work planned as module 0.45.0 is relabelled 0.44.0 in both repos, as it was released, the e2e
  screenshots' `e2e/.out/shots-044` included. (app and module)

## v0.43.0 — 2026-11-06

Module v0.43.0 brought hit points set from the app and the dice tray's rolls made in the game. The
module's `PROTOCOL.md` lists both under 0.44.0, as README.md's supported-versions table did until
v0.47.0, its v0.43 row reading "Nothing new: v0.43 changed only the app, with no module release".
The app turns both on from what the module's opening post says it takes, not from its version, so
they work with module v0.43.0. Two lines were wrong about it, both fixed in v0.47.0. With module
v0.43.0 and its switch off, the campaign card's Players' hit points line said version 0.44.0 or
later was needed. With an older module, which takes other rolls but not these, the dice tray said
the module makes them from version 0.44.0, where v0.43.0 does, and README.md's v0.44.0 row repeated
it. Help, from v0.45.0, named 0.44.0 for both too, also fixed in v0.47.0. The rest is the app's:
the refactor, and part of what was planned for v0.44.

### Features

- **Hit points from the app.** A player sets their character's hit points and temporary hit points
  from the Hit points tile, its Wild Shape form's and each companion's too, for what the rolls don't
  do, such as falling through a floor. A drop still asks dnd5e's concentration save, a form set to 0
  ends its Wild Shape, and nothing is posted in chat. The module's switch, Allow Players to change
  their hit points from the app, is on by default, and the Gamemaster's campaign card says under
  Players' hit points whether it's on. (app and module, v0.44 item 4)
- **The dice tray under the chat.** Under the chat, on the player's page and the Gamemaster's, a
  dice tray rolls any mix of d4 to d100, up to 20 dice, with a number added, its dice tumbling over
  the whole page. Where the campaign's rolls are on, Foundry makes it with the player's dice, typed
  ones included, as a "Dice roll" card; with an older module the tray rolls the app's own dice and
  says why the game doesn't make the roll. (app and module, v0.44 item 7)
- **Favorites on the Character tab.** A switch in the cog, Favorites on the Character tab, off by
  default and kept for each device, shows the character's favorites between Skills and Traits. (app,
  v0.44 item 2)
- **The Gamemaster clears a campaign's chat.** Clear chat, on a campaign's card, clears its players'
  chat in the app, dish cards included, while Foundry's chat log stays, and players see "Chat
  cleared" and when. Neither this nor Foundry's own Clear Chat Log can be undone by a later change
  to a cleared message, such as a dish card being served. (app, v0.44 item 8)

### Fixes

- **A connection test binds nothing.** A Test from the module no longer binds a campaign waiting for
  Foundry, so a Test from another campaign of the same game can't leave the real one refused as not
  set up. (app, v0.44 item 9)
- **Roll damage offered again.** An attack's or use's Roll damage now comes back whenever the game
  didn't make the damage, because it was refused, ran out of time or was never sent, where it was
  gone for good. (app, v0.44 item 9)
- **A roll the app took told as sent.** A roll or command the app took, whose answer names nothing
  to follow, is now told as sent and settles at once, where it was told as unreached or as getting
  no answer from the game. (app, v0.44 item 9)
- **The Gamemaster's hit dice say the hit points regained.** When only some of the Gamemaster's hit
  dice are made, they now say the hit points regained, as the player's do. (app, v0.44 item 9)
- **Counts said right.** A single condition reads "Effects, 1 condition", and where at most 20
  targets can be ticked the target list says "Up to 20.", not "Up to 24." (app, v0.44 item 9)
- **Focus after "Wild Shape ended".** Dismissing "Wild Shape ended" moves focus to the pane actually
  shown, a companion's or a phone's tab. (app, v0.44 item 9)
- **Enchantments and Heroic Inspiration say how they went.** Ending an enchantment from the Effects
  tab, and using or gaining Heroic Inspiration, now show their result line on every tab, as ending a
  concentration does. (app, v0.44 item 9)
- **A living combatant's bar keeps a sliver.** A combatant with under half a percent of their hit
  points left keeps a sliver of bar, where it was drawn as down. (app, v0.44 item 9)
- **Chat times after midnight.** Yesterday's chat messages show their date after midnight, on an
  idle table too. (app, v0.44 item 9)
- **Initials of an emoji name.** Initials keep a name's leading emoji whole, on the sheet, in the
  chat and on avatars. (app, v0.44 item 9)
- **A companion's pane backs off.** While a companion's view can't be read, its pane backs off and
  its header says Reconnecting, as the other reads do, where it kept asking. (app, v0.44 item 9)
- **The journal sends a signed-out player to sign in.** A player signed out elsewhere is sent to
  sign in from the journal, as from the table, where the journal failed. (app, v0.44 item 9)
- **The app's address behind chained proxies.** Behind more than one proxy, the campaign page's
  listener address and invite links name the app's own host, where they named every host in the
  chain. (app, v0.44 item 9)
- **Requests read more carefully.** A roll or note that declares itself too large is refused before
  it's read, a refused description is never cached, and the server's throttles forget what's past.
  (app, v0.44 item 9)

### Enhancements

- **Larger icon buttons on tablets.** From tablet width up, icon-only buttons are 44-pixel squares,
  in headers, dialogs, toasts, lists and the − and + steppers, while the sheet's tabs, Rolls and the
  cog go compact again where their labels show. Spell-slot dots keep the phone's size. (app, v0.44
  item 3)
- **Manual Dice said in the dice dialog.** Every dialog asking for typed-in dice now says Manual
  Dice in a chip in its header. (app, v0.44 item 5)
- **A sign-in lasts 30 days.** Signing in to the app now lasts 30 days by default, where it lasted 7
  days. (app)

### Maintenance

- **The refactor.** The app's code is laid out by feature under `src/features/`, with CLAUDE.md's
  rules enforced by eslint at error, no import cycles or barrels, and one request-kind table,
  command pipeline, request lifecycle, settle hook and seat resolver. Nothing the app does changed,
  which six characterization goldens in `src/__tests__/golden/` keep checking. (app, item 1)
- **Supported module versions.** README.md gains a Supported module versions section, with a row per
  release pair saying what an older module can't do. (app, item 2)
- **Project setup.** `CLAUDE.md` sets the engineering guidelines the refactor follows, README.md's
  starter text goes, and the unused starter icons in `public/` are removed. (app)
- **Tests, docs, migrations and ROADMAP for v0.43.** New `hitpoints` and `dice` e2e suites, the
  module's `hitpoints.mjs` and `plain.mjs` harness runs, and e2e checks for Clear chat and
  favorites. The module's `PROTOCOL.md` and `README.md` describe hit points and the tray, labelled
  module 0.44.0, and ROADMAP.md marks v0.42.1 released, makes v0.43 the refactor and v0.44 the
  release candidate, and lists the refactor's bugs under v0.44 item 9, taking them out as fixed.
  Migrations `20261104090000_chat_cleared` and `20261106090000_hit_points` keep when a campaign's
  chat was last cleared and whether its players set hit points. (app and module)

## v0.42.1 — 2026-10-29

### Features

- **Bardic Inspiration offered.** When a 2024 bard's Inspired is on the character, a player typing
  in their dice is offered Bardic Inspiration's die beside Done, left out until they add it once the
  Gamemaster says the roll fails. Once the roll is made, the app removes Inspired where the campaign
  lets players remove their own effects, or asks them to have the Gamemaster remove it. (app and
  module, item 2)
- **Spell slots from the dots.** With Send to the table on, a tap on a spell slot's dot on the
  Spells tab or a spell-slots favorite asks to spend one or restore one, Pact Magic too, then
  changes it in Foundry with a line in chat. The Gamemaster's page of a character does the same.
  (app and module, item 3)
- **Spells prepared from the app.** A spell row's menu, on the Spells tab, the Favorites strip and
  the Actions tab (Unprepare only there), offers Prepare or Unprepare, made in Foundry as its own
  sheet's menu does, with nothing posted in chat. It needs the Gamemaster's game open, and isn't
  offered on the Gamemaster's page, a companion's pane or in Wild Shape. (app and module, item 4)

### Fixes

- **Undo's toast goes with the turn.** After Undo, "Taking your turn back…" now goes as the turn
  panel shows your turn, where under load it lingered a moment longer. (app)

### Enhancements

- **Prepared spells counted and marked.** The Spells tab shows how many spells each class has
  prepared of how many, "Prepared 5 / 6" as Foundry's sheet does, and a spell not prepared now says
  Not prepared on its row. (app and module, item 4)
- **Elven Accuracy's third d20 on its own line.** When typing in dice for an attack with Elven
  Accuracy, the third d20 is asked on a line of its own after the two advantage dice, with Skip to
  let Foundry roll it. (app, item 1)

### Maintenance

- **Docs and tests for v0.42.1.** The module's `PROTOCOL.md` gains "Preparing spells", a Spell slots
  paragraph and three "Module 0.42.1" entries, and ROADMAP.md marks v0.42.0 released, lists
  v0.42.1's items and says when Damage on its own asks to spend. The module's harness gains
  `preparing.mjs` and cases in `typed`, `charges` and `wildshape`, and the app's `typed`, `feedback`
  and `uses` e2e suites cover the new items. (app and module)

## v0.42.0 — 2026-10-28

### Features

- **The dice effects add, typed in.** Under dnd5e 5, a player typing in their dice for a d20 roll
  sent to the game is now asked for each die their effects add, named by the spell or item, such as
  "Bless: +1d4" or "Bane: −1d4", with Skip to let Foundry roll it. A party caster's name is added
  only to tell two alike apart, and a concentration check gets only the dice concentration adds.
  (app and module, item 1)

### Fixes

- **A dish's save bonus once on death saves.** A dish's bonus to saving throws now counts once on a
  death save, where it counted twice. A dish eaten before keeps both until it ends. (module)

### Enhancements

- **Rerolls kept at the table.** A die the player typed in now stands as entered: Foundry no longer
  rerolls it for a Halfling's Luck or Great Weapon Fighting, as the player rerolls at the table and
  types the die kept. Typed damage and formulas that reroll count each die that way, with a note to
  reroll at the table. (app and module, item 2)

### Maintenance

- **Docs and tests for v0.42.** The module's `PROTOCOL.md` gains a "Module 0.42.0" entry and says a
  listener drops an effect-dice entry with keys it doesn't know, as the app now does ahead of
  0.42.1. The `typed` harness run and e2e suite cover both items, with a module 0.41.0 run, and
  ROADMAP.md marks v0.41.0 released. (app and module)

## v0.41.0 — 2026-10-28

### Features

- **Companions' saves from the app.** A save the game asks of a listed companion, by dnd5e's save or
  concentration card or by Midi-QOL, is now asked on the companion's own pane, its tab marked and a
  notice with Show on the character's page, and rolled in Foundry on the companion. A Gamemaster's
  request for a save posted in chat still asks only the characters. (app and module, item 3)

### Fixes

- **Wild Shape held to Midi-QOL's Bonus Action.** Where Midi-QOL enforces Bonus Actions, a Wild
  Shape change or return from the app is now refused in a fight once the character has used their
  Bonus Action, as every other Bonus Action from the app already was, and marks it used when made.
  (app and module, item 1)

### Enhancements

- **Damage on its own, with its choices.** With Damage on its own on, a damage chip opens a picker
  where there's a choice: the spell's level, the weapon's mode or its ammunition, and a switch to
  spend the slot, use, ammunition or thrown weapon in Foundry. Foundry's card names the choice and
  what was spent. A spend begins concentration where the spell needs it and, under Midi-QOL, counts
  the Bonus Action or reaction it takes, and is refused in a fight once that's used. (app and
  module, item 2)

### Maintenance

- **Docs, sheets and tests for v0.41.** The module's `PROTOCOL.md` gains a "Module 0.41.0" entry,
  and its slim sheets leave out of each choice what it shares with its row, which the app's
  `expandSheet` puts back. The module's harness gains `companion-saves.mjs`, the app's e2e gains
  `companionsaves` and the `alone` suite's choices, with module 0.40.0 runs, and ROADMAP.md marks
  v0.40.0 released. (app and module)

## v0.40.0 — 2026-10-27

### Features

- **Wild Shape from the app.** With Allow Players to use Wild Shape from the app on for the campaign
  in Foundry, a 2024 druid's player learns Beasts from the Gamemaster's chosen compendiums, within
  the rules and one replaced after each Long Rest, and changes into one from the app, spending a
  use, and back again for none. The sheet becomes the beast's, with a ribbon showing the time left
  and Return, and Wild Shape ends when its hours of world time run out, at 0 hit points or
  Incapacitated, what changed in form carried back to the druid. Known forms are kept on the druid's
  own Wild Shape, so once one is learned, that druid's Wild Shape in Foundry offers them in place of
  dnd5e's Challenge Rating browser. (app and module, item 1)
- **Wild Shape on the Gamemaster's campaign page.** The campaign page gains a Wild Shape section
  saying whether the campaign's druids change from the app, or what it needs first, and its Foundry
  settings list the switch, Off or On. (app and module, item 1)

### Enhancements

- **Transformed characters followed.** A character transformed in Foundry, by Wild Shape, Polymorph
  or the Gamemaster, now shows as its form in the app, while its turns, chat cards and the saves
  asked of it stay the character's, so End Turn works on the form's turn. While the character is in
  another form, the controls to change its favorites and effects, or to move or remove what it
  carries, are hidden, and the game refuses them. (app and module, item 2)

### Maintenance

- **Docs and ROADMAP for v0.40.** The module's `PROTOCOL.md` gains a "Wild Shape" section and a
  "Module 0.40.0" entry, its `README.md` the switch and its limits, and both bug forms the Wild
  Shape switch. ROADMAP.md marks v0.39.0 released and lays out v0.41 to v1.0, with v0.43 as the
  release candidate and known limits saying which are planned. (app and module)
- **Tests and a migration for v0.40.** The module's harness ports dnd5e 5.3.3's transformation with
  its own Beasts (`transform5e.mjs`) and gains `wildshape.mjs`. The app gains the `wildshape` e2e
  suite, with dnd5e 6 and module 0.39.0 runs, and the `companions` suite waits for its pictures to
  settle. Migration `20261029090000_wild_shape` keeps whether the campaign takes Wild Shape. (app
  and module)

## v0.39.0 — 2026-10-26

App PR #52 was closed unmerged on 2026-10-25: its one change, a fix to two end-to-end suites, came
in with PR #53 and is under Maintenance below.

### Features

- **Players turn off and delete their own effects.** With Allow Players to disable & remove their
  own active effects on for the campaign in Foundry, a player turns off and deletes, from their
  Effects tab, the effects their party put on their character, such as an ally's Bless or a dish's,
  and turns off an item's temporary effect such as Rage, turning back on only what they turned off
  there. Never a monster's effect, one made on the sheet, a condition or a concentration, and the
  campaign page says whether it's on. (app and module, item 1)
- **Report a bug or request a feature.** Every cog in the app, a footer on its pages with the site
  header, and Sending Stone's settings in Foundry now link to each project's GitHub forms for a bug
  or an idea. Foundry's bug link fills in the module's, Foundry's and the system's versions, and
  nothing else. (app and module, item 3)

### Fixes

- **A dish's dialogs serve whoever is ticked.** A dish's Apply… and Apply to others… dialogs now
  serve the characters the Gamemaster ticks. Apply… served only those ticked as it opened, Apply to
  others… couldn't apply, and a card whose cook had left the campaign was never served. Check who
  ate each dish served with 0.38.x. (module, item 2)
- **Copy after Reset link.** After Reset link, the invite link's Copy button offers Copy again for
  the new link, where it still said Copied while the clipboard held the old one. (app)

### Enhancements

- **The campaign page as a list.** The Gamemaster's campaigns are now a list, those that need them
  first, with the chosen one beside it on a wide screen or opened from it on a phone, and a search
  from seven campaigns. The chosen campaign is kept in the page's address, so a reload or a sign-in
  keeps it, and the back arrow on the Gamemaster's view of a character, and on a party's page,
  returns to it. The site header marks Campaigns as the page shown. (app, item 4)
- **The Magical Recipe Book in the cog.** Configure Magical Cookbook, a new entry in the sheet's
  cog, opens the link code and the dishes sent in a window of their own, in place of the Biography
  tab's card. (app, item 2)
- **Dish cards for the campaign's players.** A dish's card in Foundry is now whispered to the
  campaign's players too, who see what became of it but no buttons, and its text reaches their chat
  in the app as a whisper, in its own campaign only. (app and module, item 2)

### Maintenance

- **Docs for v0.39.** The module's `PROTOCOL.md` gains "A player's own effects" and a "Module
  0.39.0" entry, and its `README.md` the effects switch, a dish card's readers and the new links;
  both repositories' bug forms follow the new switch and the cookbook's new place. ROADMAP.md marks
  v0.38.1 released and lays out v0.39's four items. (app and module)
- **Tests and a migration for v0.39.** The module's harness gains `effects-core.mjs`, shared with
  the app's e2e, and `effects.mjs`, and `dish-core.mjs` draws the dish dialog as Foundry core does.
  The app gains 12 Jest suites, the `effects` and `campaigns` e2e suites and migration
  `20261028090000_player_effects`, and `gmroll-e2e` and `activities-e2e` bind `localize` to
  `game.i18n`. (app and module)

## v0.38.1 — 2026-10-25

### Fixes

- **Dish cards posted in Foundry.** Under module 0.38.0 no dish's card was posted in Foundry, so the
  player's card ended at "Couldn't reach the game: Foundry didn't answer after 5 tries." Cards now
  post, and the Gamemaster's buttons and the Who ate it? dialog, which would have failed the same
  way, work. Dishes that had already failed don't retry by themselves. (module)

### Maintenance

- **A stricter harness.** The harness's `game.i18n` reads its translations as Foundry's does, so a
  call made apart from it fails in the tests as in Foundry, and a new `dishes` case answers Apply…'s
  dialog (`test/fvtt/stub.mjs`, `dishes.mjs`). (module)

## v0.38.0 — 2026-10-25

### Features

- **Dishes from the Magical Recipe Book.** A player makes a link code on their character's Biography
  tab and pastes it into the Magical Recipe Book, and each dish they eat there reaches Foundry as a
  card only Gamemasters see. There the Gamemaster chooses who ate it, each getting its effect for 24
  hours of game time, one dish at a time, or sets it aside, and the player's card shows what became
  of each dish. The Gamemaster turns dishes on for each campaign on its Player actions tab in
  Sending Stone's settings, under dnd5e 5 only. With this release no dish's card posted in Foundry,
  which v0.38.1 fixed. (app and module, item 1)
- **Dishes on the Gamemaster's campaign page.** The Gamemaster's campaign card gains a Cookbook
  dishes section saying whether the campaign takes dishes and how many wait, and its Foundry
  settings a Dishes row. A roster entry whose player has linked the cookbook shows Cookbook linked,
  with a button to revoke the link. (app and module, item 1)

### Maintenance

- **Docs, tests and ROADMAP for v0.38.** The module's `PROTOCOL.md` gains `features.dishes`, the
  `dish` command, `dish.applied`, `dish.dismissed` and a "Module 0.38.0" entry, and its `README.md`
  a dishes section; a new `cookbook` e2e suite, on the module's shared `dish-core.mjs` stand-ins,
  and a `dishes` harness run check them. ROADMAP.md marks v0.37 released, lists v0.38 and adds two
  known limits, and the bug forms gain the dishes switch and card. (app and module)
- **A migration.** `20261027090000_cookbook_dishes` adds cookbook links and dishes, and whether the
  campaign takes dishes and which versions its module reads. (app)

## v0.37.0 — 2026-10-24

### Features

- **Favorites from the app.** A right-click, long-press, the menu key or Shift+F10 on an item, one
  of its activities or an effect offers Add to favorites or Remove from favorites, and each favorite
  in the Favorites list offers Remove. They're dnd5e's own favorites, made in Foundry, so its sheet
  shows them too, a new one last. (app and module, item 1)

### Fixes

- **Two items' activities both favorites.** Favorites of two items' activities that share an id, as
  dnd5e gives migrated items, now show as two in the Favorites list, where the second was left out.
  (app)

### Enhancements

- **The module's new title.** Foundry now lists the module as illagria/sending-stone, so Manage
  Modules sorts it under I, and names its settings section the same; Connect Foundry's first step
  says so. Its id, settings, flags and links are unchanged. (app and module, item 3)

### Maintenance

- **Issue forms.** Both repositories gain GitHub bug and feature forms, each pointing to the other
  for what belongs there, with blank issues off, and each `package.json` gains its `homepage`. (app
  and module, item 2)
- **Docs, tests and ROADMAP for v0.37.** The module's `PROTOCOL.md` gains `features.favorites`, the
  `favorite` command and a "Module 0.37.0" entry, and a new `favoriting` e2e suite and harness run
  check favorites. ROADMAP.md marks v0.36 released, lists v0.37, plans dishes as v0.38, takes
  v0.37's two items out of v1.0 and adds two known limits. (app and module)
- **A migration.** `20261026090000_campaign_favorites` keeps whether the campaign's module makes
  favorites for the app. (app)

## v0.36.0 — 2026-10-24

### Features

- **Companions, sidekicks and familiars.** The creatures a character summons, such as a familiar,
  while their tokens are on the active scene, and the NPCs its player owns show as tabs above its
  sheet, each with its own sheet, dice tray and toasts. Their checks, saves, attacks, spells, uses,
  damage and recharges are made in Foundry on the creature's token as the character's player. The
  Gamemaster's pages show the same tabs, the campaign card lists each character's companions, and a
  legendary action with too few left is refused, a character's too. (app and module, item 1)
- **Companions' initiative.** The Gamemaster chooses for each campaign, on its Player actions tab in
  Sending Stone's settings, whether companions roll their own initiative or act right after their
  character. Right after its character, a companion is set just below the character in Foundry
  whenever the character's initiative is set, rerolled or cleared, and its Initiative tile reads
  "After Thorin". (app and module, item 1)
- **Damage on its own.** Damage on its own, a switch under Send to the table in the sheet's
  settings, kept for each device, sends a damage or healing chip with nothing due to Foundry as
  dnd5e's card with no targets, for the Gamemaster to select tokens and apply. Under Midi-QOL it
  stays outside the workflow until the Gamemaster applies it. (app and module, item 2)
- **Recharges.** A spent Recharge 5–6 shows a Recharge chip that rolls the player's d6 through
  dnd5e's own recharge, a character's or a companion's, and the toast says whether it recharged.
  (app and module, item 3)
- **End Turn, with Undo.** On your character's or a companion's turn, End turn in the turn panel, or
  the Combat tab held for a second from any tab, ends the turn by Foundry's own Next Turn. Undo in
  its toast takes it back for 8 seconds, with no start- or end-of-turn work run again. (app and
  module, item 4)

### Fixes

- **Pictures that won't load.** A portrait, condition or item icon, or chat or companion avatar from
  Foundry that has no address or won't load now shows initials or an icon, on a page drawn on the
  server too, where a broken image showed. (app, item 5)

### Maintenance

- **End-to-end and harness checks.** New `companions`, `alone` and `endturn` suites, each also run
  against module 0.35.0, and new `companions`, `alone` and `turns` harness runs on a new token
  stand-in, `test/fvtt/token-core.mjs`. (app and module)
- **Docs and ROADMAP for v0.36.** The module's `PROTOCOL.md` gains companions, `of`, `itemDamage`,
  `recharge`, `endTurn` and `undoEndTurn` and a "Module 0.36.0" entry, and its `README.md` the same.
  ROADMAP.md marks v0.35 released, lists v0.36's five items as built and adds six known limits. (app
  and module)
- **A migration.** `20261025090000_companions` adds companions' sheets, the campaign's companions,
  the kinds of roll they may make and how they enter initiative, and the companion a roll is for.
  (app)

## v0.35.0 — 2026-10-22

### Features

- **Reordering notes.** Anyone in a party reorders a chapter's notes, or those in no chapter, by
  dragging, the arrow buttons or the keys, then Save order; Foundry keeps the order, a reorder made
  there shows in the app, and new and moved notes go last instead of by when they were written. With
  Foundry closed an order waits in the app, and asks only if the same notes were reordered in
  Foundry meanwhile. (app and module, item 3)

### Enhancements

- **The journal redesigned.** A Journal card on the character's Biography tab and the party's
  Description tab opens the journal in its own window, full screen on a phone and up to 960 × 880
  elsewhere, with the contents on the left and one note or a chapter's notes on the right. The sheet
  no longer grows with the notes, and the editor stays clear of the on-screen keyboard. (app,
  item 1)
- **Move to chapter.** A note goes into a chapter, or out of one, from a Move menu wherever Edit is
  offered, and goes last in its new chapter. (app, item 2)
- **The journal's last change.** "Last changed by …" on the Journal card and in the journal's header
  now counts notes deleted and reordered too, whether in the app or in Foundry. (app and module,
  item 4)

### Maintenance

- **End-to-end and harness checks.** A new `notesorder` suite checks reordering, run against module
  0.34.0 too, the `notes`, `partynotes` and `notesoffline` suites are rewritten for the journal's
  window, and the module's `notes` harness run grows from 36 to 56 checks. (app and module)
- **Docs and ROADMAP for v0.35.** The module's `PROTOCOL.md` gains the `order` op, `journal.changed`
  and a "Module 0.35.0" entry, and its `README.md` describes ordering. ROADMAP.md marks v0.34
  released, lists v0.35's four items, moves each later version up by one and adds a known limit for
  changes made in Foundry with no Gamemaster connected. (app and module)
- **A migration.** `20261024090000_journal_order` adds orders waiting for Foundry, each note's
  place, the journal's last change and what else the campaign's module does with notes. (app)

## v0.34.0 — 2026-10-22

### Features

- **Personal journal notes.** A player writes their character's own notes in the first section of
  its Biography tab, in Markdown with Write and Preview, in chapters, seen only by them and the
  Gamemaster, and shown under why there's no sheet while it hasn't arrived. In Foundry they're the
  character's journal for the campaign, a page per chapter and per note, in a "Sending Stone notes"
  folder. A journal, a party's too, holds up to 50 chapters and 300 notes, each titled in up to 200
  characters. (app and module, item 1)
- **Party journal notes.** A party's members write notes in the first section of the party sheet's
  Description tab, each changing and deleting only their own, and any member or the Gamemaster can
  rename a chapter. In Foundry they're the party's journal, which members read whole and where each
  owns only their own pages. (app and module, item 2)
- **Notes while Foundry is closed.** Every change to a note is kept in the app first and reaches
  Foundry once it's running, and edits made in Foundry come back to the app, though a Gamemaster's
  secrets and pages shown to only some players stay in Foundry: a page with a secret comes back
  without it, read only. A note changed in both places keeps Foundry's version and asks the player
  whether to use theirs. (app and module, item 3)

### Maintenance

- **Tests in the repositories.** The module's harness moves into its `test/`, run by `npm test`, and
  the end-to-end suites into the app's `e2e/`, each first reproducing 0.33.0's results. New `notes`,
  `partynotes` and `notesoffline` suites and a `notes` harness run cover the journal. (app and
  module, item 4)
- **A roadmap.** ROADMAP.md is added to the app, with v0.34 in progress and the versions planned
  after it. (app)
- **Docs for v0.34.0.** The module's `PROTOCOL.md` gains `features.notes`, `journal.updated`, the
  `note` command and a "Module 0.34.0" entry, and its `README.md` describes journal notes. The app's
  README.md points to `e2e/README.md`. (app and module)
- **A migration.** `20261023090000_journal_notes` adds the journals, their notes and the changes
  waiting for Foundry, and whether the campaign's module keeps notes. (app)

## v0.33.0 — 2026-10-21

### Features

- **Removing an item.** Remove… in an inventory item's menu removes it, part of a stack or a
  container with everything in it, from the player's own character, or from a character's page for
  the Gamemaster, with no campaign switch. The game posts a line such as "Removes 2 Potion of
  Healing", and refuses it, removing nothing, if the stack changed since the dialog opened. (app and
  module)

### Fixes

- **Critical hits double only their dice.** A critical hit's damage from the app now doubles only
  its dice, never a number in it, whatever dnd5e's Critical Damage Modifiers, Midi-QOL or the roll's
  own options say: 1d6 + 4 is 2d6 + 4, where 0.32.0 made it 2d6 + 8 with Critical Damage Modifiers
  on. Under dnd5e 6 a group in parentheses or a function of dice adds only its dice, so (1d6 + 2) +
  4 is (1d6 + 2) + (1d6) + 4. (module)

### Enhancements

- **No Next die on the last die.** The dice keypad hides Next die while the box being typed in is
  the last one, a single die's too, and brings it back on an earlier box. The keypad keeps its
  height on short screens. (app)
- **One spinner on a party's rows.** While a party's coins or an item are on their way, the party
  sheet shows one spinner beside Currency or the item's name and disables its buttons, where each
  button had a spinner of its own. (app)

### Maintenance

- **Docs for v0.33.0.** The module's `PROTOCOL.md` gains `features.removals`, the `remove` command,
  a "Removing an item" section, the corrected critical paragraphs and a "Module 0.33.0" entry, and
  its `README.md` says the same. (module)
- **Tests.** Jest tests cover Remove, the keypad and the spinners. The end-to-end suites, still
  outside the repository, gained `removals` and critical checks in `attacks` and `links`, and the
  module's harness a `removals` run and more `crit-rules` cases. (app and module)
- **A migration.** `20261022090000_campaign_removals` keeps whether the campaign's module removes
  items for the app. (app)

## v0.32.0 — 2026-10-20

Party sheets from the Inventory tab, below, were app PR #44, which went in as its own commit within
PR #45, so GitHub shows #44 merged with it.

### Features

- **Typing in your own dice.** With Manual Dice on, a campaign that allows it and Make Manual Rolls
  for the character's player in Foundry, Enter dice results manually in the cog now works: a roll
  asks for each die in a dialog with its own keypad, checked against the die's faces, with no 3D
  dice, and three d20s for an attack with advantage by a character with Elven Accuracy. Maximized
  damage and damage the game can't plan aren't typed, and dice Foundry adds itself, such as Bless's
  d4 and rerolls, stay with Foundry. The game makes the roll with those values and marks its card
  "Entered by hand on Sending Stone", and the campaign's Players tab in the module's settings shows
  whose player may. (app and module)
- **A party's things sent anywhere.** A party's Owner can send its items and coins to any of the
  campaign's characters, or to another party they own, and the Gamemaster can move things party to
  party too. The chat line reads, for example, "Sends 20 gp from The Iron Company to Vex". (app and
  module)
- **Distribute a party's coin.** Distribute on the party's Currency row shares one kind of coin
  equally among the party's player characters and leaves what can't be shared with the party. One
  chat line says both, such as "Distributes 100 gp among Bram, Lia, Thorin, and Vex (25 gp each); 3
  gp stays with The Iron Company". (app and module)

### Fixes

- **Critical damage as dnd5e makes it.** A critical hit's damage from the app is now built by
  dnd5e's own rules, under Midi-QOL too, so 1d6 + 4 is 2d6 + 4 where Midi's option for the
  Gamemaster's rolls made it 1d6mx2 + 4; Midi's critical options now apply only to the Gamemaster's
  own rolls in Foundry. Where the app can't read the game's damage formula, the dice tray and toasts
  show the game's total. (app and module)
- **More dice and Maximum back under dnd5e 6.** Under dnd5e 6, players again have More dice, Another
  die and Maximum for their damage, as the module's dice self-test now passes there. A die more no
  longer doubles a critical hit's dice a second time. (module)

### Enhancements

- **Party sheets from the Inventory tab.** A character's party sheets now open from a Party list
  (Parties, with several) on its Inventory tab, the primary party first, in place of the button in
  the page's header. The list also shows while the character's sheet hasn't arrived. (app)
- **Send to from an item's menu.** Send to… is in an inventory item's own menu, by right-click,
  long-press or Shift+F10, on the character's and the party's sheets, leaving out the sheet's own
  end. The character's Currency row has Send to, the party's has Take, Send to, Give and Distribute,
  and coins sit closer to their amounts. (app)

### Maintenance

- **Docs for v0.32.0.** The module's `PROTOCOL.md` gains a "Module 0.32.0" entry, with each
  character's `manualDice`, `typed`, `elvenAccuracy`, the critical rule, party sends and `among`,
  and its `README.md` says how players type in their dice, how a party sends things and shares its
  coin, and how criticals are made. (module)
- **Tests.** Jest tests cover the dice dialog and keypad, typed rolls, Send to, Distribute and the
  party list. The end-to-end suites and the module's harness, kept outside the repositories until
  v0.34, gained `typed`, `givetake`, `crit-rules` and `sends` runs. (app and module)
- **Two migrations.** `20261021120000_character_manual_dice` keeps whether each character's player
  types in their dice, and `20261021120100_campaign_transfer_features` what else the campaign's
  module does with moves. (app)

## v0.31.0 — 2026-10-20

### Features

- **Moving items and coins.** With a campaign's new Players move items and coins on, a player takes
  items and coins from a party they have Owner on with Take on its sheet, and gives their own to a
  party or another campaign character with Give… on their Inventory, choosing how many and moving
  containers whole. Moved items, contents included, arrive unequipped and unattuned, and a
  consumable joins a like stack only when it's identified, unspent and unenchanted. Each move posts
  a line in Foundry's chat, such as "Gives 2 Potion of Healing to The Iron Company", and the
  Gamemaster can move for any character from their pages. (app and module)
- **Hit/miss and save results in the app.** A new world setting in Sending Stone's settings,
  "Hit/miss and save results in the app", can Always show them to players, whatever dnd5e and
  Midi-QOL show, on chat cards and the app's own rolls alike, but never with a DC or armor class.
  Its default follows Foundry's visibility settings, and the campaign's Foundry settings in the app
  show which is chosen. (app and module)

### Enhancements

- **Midi-QOL's cards judged at every target.** Where Midi-QOL checks no hits, each target on its
  card is judged against the armor class Midi writes on it, at several targets as at one, under
  Always or with Gamemaster-only information. (module)

### Maintenance

- **Docs for moves and the results setting.** The module's `PROTOCOL.md` gains the `transfer`
  command, its refusals and result, `features.transfers`, the move rules and a "Module 0.31.0"
  entry, and its README "Items and coins" and the results setting. (module)
- **A migration and tests.** The campaign's move switch is stored in the app (`transfersEnabled`,
  one migration), and Jest tests cover Take, Give, their dialogs, the server's checks on a move and
  the results setting. (app)

## v0.30.0 — 2026-10-19

### Features

- **Party sheets.** On a campaign's new Party tab in Sending Stone's settings, the Gamemaster adds
  the world's dnd5e Group actors, and a player whose Foundry user has Observer or Owner on a group
  opens its sheet from the Party button at the top of their character's page: its members' names and
  portraits, its inventory and coin and its description, read-only, in a side panel or as a page.
  The tab says who sees each group and warns when no one does, and the Gamemaster's campaign card
  lists the party sheets. (app and module)
- **Full screen.** A Full screen button at the top of a character's page, the Gamemaster's page and
  a party's page fills the screen, and stays on from a character to their party. On iPhone, which
  doesn't allow it, the button explains Add to Home Screen, and the Home Screen app opens without
  Safari's bars. (app)
- **The campaign's Foundry settings in the app.** The Gamemaster's campaign card gains a Foundry
  settings section: the versions of Foundry, dnd5e, Sending Stone, Midi-QOL and libWrapper, the
  campaign's switches, dnd5e's and Midi-QOL's visibility settings, and what players see in chat.
  Sending Stone's settings in Foundry show the same "what players see" line under each campaign's
  title. (app and module)

### Fixes

- **Hits and saves as Foundry draws them.** Midi-QOL's hits and saves are told only as its own card
  shows them to players, a target under total cover reads as dnd5e's card draws it, and under dnd5e
  6 a message's results reach the app at all. One malformed target no longer drops every result on
  its card. (app and module)
- **The Gamemaster's Midi-QOL rolls kept as hidden as Midi keeps them.** With Gamemaster-only
  information off, the Gamemaster's attack and damage rolls on Midi-QOL's cards reach the app only
  as far as Midi's GM Attack Roll Display and GM Damage Roll Display show them, and no target's
  armor class or button's DC goes with a dnd5e 6 message. (module)

### Enhancements

- **Saved and Failed from any card.** Saves and checks now show their result whatever asked for
  them, a roll request, a description's link, a concentration card or Midi-QOL's card, where only a
  save activity's card counted. Each is told as dnd5e's Challenge Visibility allows. (app and
  module)

### Maintenance

- **Docs for party sheets and the settings report.** The module's `PROTOCOL.md` gains the hello's
  `groups` and `settings`, `group.updated`, `group.removed` and `bridge.settings`, `dnd5e.check`,
  the results rules and a "Module 0.30.0" entry, and its README a Party sheets section and the
  results rules. The visibility rules live in one place, `scripts/results.mjs`, which the chat and
  the verdict share. (module)
- **Two migrations and tests.** The app stores a campaign's party sheets (`GroupSheet`,
  `Campaign.groups`) and its Foundry settings (`Campaign.foundry`) in two migrations, and Jest tests
  cover the party sheet, full screen, the settings section and the results. (app)

## v0.29.0 — 2026-10-17

### Features

- **End a concentration from the app.** The Concentrating chip at the top of the sheet, or the
  concentration's row on Effects, ends it after a confirm, with a menu where there are two, and what
  it keeps up on allies ends too. Its waiting concentration check closes, and the Gamemaster's page
  doesn't offer it. (app and module)
- **Spend charges and Heroic Inspiration.** A counter's count, such as Sorcery Points, is a button
  to spend some, posting "Spends 2 · Sorcery Points" in Foundry's chat, and Inspired is a button to
  use or gain Heroic Inspiration, with a line of its own, while a Use whose own counter is out greys
  out. Both need Attacks, spells and features, and work from the Gamemaster's page, marked as
  theirs. (app and module)
- **Hits, misses and saves on chat cards.** Each target on a chat card shows Hit, Miss, Saved or
  Failed, with a line such as "Hit 1 of 2 · 1 of 2 saved", from dnd5e's attacks and saves and
  Midi-QOL's hits and saves, where Hit or Miss showed only beside a target's armor class. They show
  only where Foundry shows players the result, and the module's Chat messages hint names the
  settings that decide it. (app and module)
- **Search in the target list.** A search box shows once the target list has more than 5 entries,
  matching word by word whatever the case or accents and keeping ticked targets in view. The Spells
  tab's search now matches the same way. (app)

### Fixes

- **No hidden DCs in chat cards.** A chat card sent to the app no longer carries a save's DC, nor
  Midi-QOL's Gamemaster-drawn hit and save sections, where Foundry doesn't show them to players.
  (module)
- **The Inspired mark easier to read.** The Inspired mark uses a deeper gold in the light theme,
  where the old one fell below WCAG AA as small text. (app)

### Enhancements

- **Allies in the target list.** The target list sorts into Allies and Others, with Ally, You and
  Neutral pills: attacks list Others first, and healing and helping uses list you and your allies
  first. NPCs the Gamemaster marked Friendly count as allies, from module 0.29.0, and the combat
  tracker colours them so. (app and module)
- **The Sending Stone logo.** The browser tab's icon, the app bar's mark and the home page's icon
  are now the Sending Stone stone, and the Effects tab gets a new icon. (app)

### Maintenance

- **Docs for concentration, charges and results.** The module's `PROTOCOL.md` gains
  `endConcentration`, `spend` and `inspiration` with their refusals, the sheet's `concentration`,
  counters and `spends`, a combatant's `disposition`, chat outcomes and the cleaned content, and a
  "Module 0.29.0" entry. Its README names dnd5e's and Midi-QOL's visibility settings. (module)
- **A shared search field and tests.** The target list and the Spells tab share one search field and
  its matching (`src/components/search-field`, `src/utils/search.ts`), new colour tokens are checked
  at AA in `globals.test.ts`, and Jest tests cover the rest, with `logo.test.tsx` checking every
  logo image exists. (app)

## v0.28.0 — 2026-10-15

### Fixes

- **dnd5e 5's usage cards named by their item.** A usage card with rolls under dnd5e 5 is labelled
  by its item and gets its Spell chip back. (app)
- **A critical's gold border on your own messages.** A critical card's gold border showed only on
  other people's messages. It's now gold on the player's own messages and on whispers too, which
  stay dashed. (app)
- **Chat chips easier to read.** The Attack, Damage, Spell and Healing chips and the Hit and Miss
  pills, which fell below WCAG AA on some chat bubbles in the light theme, use deeper colours. (app)

### Enhancements

- **One damage card per chat message.** A message's damage shows on one card, as Foundry draws it:
  the item's name, the formula, one chip per kind such as "5 Piercing" and "7 Poison", and the
  total, with each roll's dice a tap away and a bonus such as Sneak Attack named. Midi-QOL's other
  damage gets a card of its own, the attack on Midi's card gets the Attack chip with Hit or Miss,
  and dnd5e's "Half damage on a save" shows. (app and module)

### Maintenance

- **Docs for each roll's part.** The module's `PROTOCOL.md` gains the roll summary's `damage`,
  `damageLabel`, `section`, `flavor` and `attack`, a bonus-roll example, Midi's `useOther` limit and
  a "Module 0.28.0" entry, and the README's `chat-data.mjs` row says it. (module)
- **One way to add damage, and tests.** The table's damage total now adds damage as the chat card
  does, each kind at least 0, with its output pinned by a test, and Jest tests cover the card's
  folding and the chips' contrast. (app)

## v0.27.0 — 2026-10-15

### Features

- **Midi-QOL's own saves asked in the app.** While a character's page is open and its campaign's
  Save and concentration prompts are on, a save, check or skill Midi-QOL asks of it in a workflow
  the Gamemaster runs, its concentration check or an OverTime turn save such as Frightened's is
  asked in the app with Midi's advantage, and rolled with the player's dice. Its banner counts down,
  "Midi rolls for you in 0:42", or "Answer here or in Foundry · 0:42" where Foundry asks too and
  the first answer wins, and the Gamemaster can answer from their page. Where Sending Stone can't
  find the parts of Midi it hooks, Midi's saves go on as before, and Sending Stone's Modules section
  in Foundry says so. (app and module)

### Fixes

- **Green text easier to read.** Green text that fell below WCAG AA contrast, such as the cog's
  chosen option, the selected tab, chips, healing buttons and the GM pills, now uses a deeper green.
  (app)

### Maintenance

- **Docs for Midi-QOL's saves.** The module's `PROTOCOL.md` gains "Midi-QOL's own saves", a "Module
  0.27.0" entry and the prompt rows, and its README says which saves are asked and what Midi does
  meanwhile. (module)
- **Jest tests and the open page.** The app records when a player's page last read the table
  (`Character.tableSeenAt`, one migration) to tell the module which characters are open, and
  `globals.test.ts` measures green text's contrast from the CSS. A dice test now expects damage
  floored at 0, as the roller does. (app)

## v0.26.0 — 2026-10-14

### Fixes

- **The app's help names the module's settings window.** The Gamemaster's help in the app pointed at
  Manage Campaigns and its old option names, which module 0.24.0 replaced. Connect Foundry, the
  campaign card and the new-campaign form now name Open Settings and the campaign's Connection,
  Players and Player actions tabs, and Connect Foundry asks for module 0.24.0 or later. (app)
- **The GM pill easier to read.** The GM pill on the Gamemaster's rolls uses a deeper green in the
  light theme, where it fell below WCAG AA. (app)

### Enhancements

- **Critical damage in gold.** A critical hit's damage takes the natural 20's gold in its toast, the
  banner and the Your rolls list, where it was red, and the Gamemaster's critical damage on the
  player's page also reads "Critical hit". (app)
- **The Gamemaster's area attack names who it hit.** On the player's page it reads "Hit 2 of 3:
  Bandit 1, Bandit 3", from the player's own view of the fight, and a target hit that the player
  can't see is counted as "and 1 more", never named. (app)
- **Entering dice results manually, coming soon.** A campaign's Player actions tab in Sending
  Stone's settings replaces its "Who rolls the dice" choice, whose Players enter results was marked
  Coming soon, with "Allow Players to enter dice results manually", which can be on only while
  Manual Dice is installed, active and on, and Players roll in the app is on. While it is, each
  character on the Players tab and the app's cog show a switch for it, off and marked "Coming soon":
  nothing is typed in yet, and nothing rolls differently. (app and module)

### Maintenance

- **Docs and tests for the dice switch.** The module's `PROTOCOL.md` gains a "Module 0.26.0" entry
  and `manualDice` in the hello, its README the new switch, and its settings window drops the old
  choice's strings and styles. Jest tests cover the cog's switch, the help's new words, critical
  damage in gold and the area attack's names. (app and module)

## v0.25.0 — 2026-10-14

### Features

- **The Gamemaster's rolls on the player's page.** When the campaign's Gamemaster rolls as a
  player's character, the player sees it among their own rolls, in their toasts or banner, marked
  "Rolled by your Gamemaster", with the game's result and nothing to tap. It shows even with the
  module's chat events off. (app)
- **A Your rolls button.** In Toasts mode, a Your rolls button beside the cog opens what the banner
  held: the latest roll in full, every roll whose damage is still due, and earlier rolls. A dot on
  it says a hit's damage is still due, so a toast closed with × isn't lost. (app)

### Fixes

- **The GM pill only on the Gamemaster's own messages.** With module 0.25.0, each roll the
  Gamemaster makes in the app tells it which chat messages it made, and the app puts the GM pill on
  those alone. A message a player posts with a Gamemaster's roll's marks copied onto it no longer
  gets the pill. (app and module)

### Enhancements

- **Toasts or the banner, not both.** "Roll results: Toasts | Banner" in the cog replaces the Roll
  toasts switch, and only the one chosen shows, where toasts used to show beside the banner. Toasts
  are the default, and anyone who had turned toasts off keeps the banner. (app)
- **A hit's toast waits for its damage.** After an attack that hits, or a use whose kind of damage
  must be chosen, its toast holds the Roll damage buttons, the damage menu and an area attack's
  hits, and stays until the damage is rolled or it's closed with ×. Every other toast, a miss's
  included, goes after 4 seconds. (app)
- **Bolder toasts, clear of the tabs.** Toasts are a wider card with the tray's large total and an
  edge by outcome: gold for a critical, ruby for a miss or failure, red for damage, green otherwise.
  They start below the character's tab row, or under the game's prompts while it asks for a save, so
  the tabs, the cog and the save buttons stay within reach. (app)
- **Last refused clears once posts get through.** On a campaign's Connection tab in Sending Stone's
  settings, the last post the app refused now clears once a post of the same kind gets through, for
  a sheet that character's, rather than staying until the next refusal. (module)

### Maintenance

- **Docs for a Gamemaster's roll's messages.** The module's `PROTOCOL.md` gains a "Module 0.25.0"
  entry, a roll result's `messages` and the hello's `gmRollMessages`, and its `README.md` says which
  messages the app marks as the Gamemaster's and when a refusal clears. (module)
- **Jest tests, and fewer secrets tried on a stray post.** Jest tests cover the toasts, the Your
  rolls button and the Gamemaster's rolls at the player's page, whose labels are kept in a new
  column (one migration). A post whose title matches no campaign is checked against the secrets of
  at most the 5 newest waiting campaigns, and none when it sends no secret. (app)
- **The module's harness ported to the settings window.** Three runs of the module's harness, then
  kept outside the repository, no longer loaded after 0.24.0's settings window, and a new stand-in
  now draws the real `templates/settings/*.hbs`, so Test, the status lines, secrets, the roll switch
  and closing are checked against it. (module)

## v0.24.0 — 2026-10-13

### Features

- **Which modules are on.** A Modules section in the module's settings lists the author's own
  modules, Manual Dice, Combat Focus and any other installed module sharing an author, with whether
  each is on and what it unlocks, beside Midi-QOL, libWrapper and the D&D 5e requirement. A
  campaign's Player actions tab shows who rolls the dice: the app for now, with players entering
  their own results greyed out until the app takes them. (module)

### Enhancements

- **One settings window.** Manage Campaigns becomes one Sending Stone window, opened with Open
  Settings, its sections down the side: General, which takes the app's address and what's sent out
  of Foundry's own settings list, Modules, each campaign and the Roster. Only the open section is
  drawn, and edits are kept as you move between them until Save Changes. (module)
- **Campaigns one at a time.** A campaign has Players, Player actions and Connection tabs, Players
  listing only its own characters, by player, with the other campaigns each is in, and Add
  characters the rest, with search and Select all; a new campaign can copy another's. The Roster
  ticks every character against every campaign in one table. (module)
- **Shorter labels.** Every label and hint in the module's settings is rewritten to a line or two,
  such as Chat messages for Send Chat Events, and the window suits Foundry's light and dark themes.
  (module)

### Maintenance

- **Docs use the new names.** The module's `PROTOCOL.md` and `README.md` name the settings as the
  window does, such as Players roll in the app on a campaign's Player actions tab; `PROTOCOL.md` has
  no "Module 0.24.0" entry, as nothing sent changed. (module)

## v0.23.0 — 2026-10-13

### Features

- **The Gamemaster rolls as a character.** A campaign's Gamemaster opens any of its characters from
  the campaign card, claimed or not, sees what its player sees and rolls as them, prompt answers
  included; each such roll is marked "GM" on Foundry's card and with a GM pill in the app's chat.
  With a module before 0.23.0 their rolls stay in the app, and the page says to update it. (app and
  module)
- **Roll toasts.** Each roll's result pops up at the top centre for 4 seconds, changing as the game
  answers, and a tap clears it; Roll toasts in the cog turns them off on that device. (app)

### Fixes

- **Resource favorites stand for their features.** An old-style resource favorite, such as Second
  Wind or Bardic Inspiration, now shows as its feature's row, with its description, Use and rolls
  and the resource's count, where it showed only a name and a count. Module 0.23.0 names the
  feature; with an older module the app matches it by name. (app and module)
- **Delivery notices told once.** The Gamemaster's notices that the app isn't taking events come
  once per cause, and no longer alternate between failing and recovered while one campaign is
  refused beside one that isn't. (module)

### Enhancements

- **Refusals explained.** When the app refuses the module's posts, the Gamemaster is told what went
  wrong and what to do, Manage Campaigns shows a status line for each campaign, and Test says the
  problem and its fix. The app's campaign card shows the latest refusal it can tie to the campaign
  for a day. (app and module)

### Maintenance

- **Tests, data and docs.** Jest grows from 2,706 to 3,206 tests, and two database migrations add a
  campaign's last refusal and who made each roll. The module's `PROTOCOL.md` gains a "Module 0.23.0"
  entry and the refusal reasons, and its README covers each change; the errors harness run and the
  `favres`, `toasts`, `gmroll` and `gmerr` end-to-end suites the PRs report ran outside the
  repositories. (app and module)

## v0.22.0 — 2026-10-13

### Features

- **Self as a target.** An activity with range Self, such as a potion or Wild Shape, offers Self in
  the target list, the default for healing and utilities. An area that hits creatures, such as
  Fireball, lists Self last, and no attack offers it. The game's card targets the character's token,
  or the character where there's none. (app and module)

### Fixes

- **Damage with Foundry's dice modifiers.** Damage and formulas with Foundry's dice modifiers, such
  as Great Weapon Fighting's 2d6r<=2, 4d6kh3 or an exploding die, are buttons now, not plain text,
  on rows, favorites and description links: your dice are the first throw, the game throws any
  reroll or explosion, and the tray shows its total. A roll kept on the phone throws its rerolls
  there, the dice rerolled or dropped struck through, and Maximum isn't offered where a die explodes
  or its highest face is rerolled. As the game loads, the module checks that Foundry rolls such dice
  as it expects, and offers no attacks from the app where it doesn't. (app and module)

### Enhancements

- **Each sheet in a post of its own.** The module's opening post now carries the roster alone, and
  each character's sheet follows in a post of its own, slimmer where the app expands it, so a
  party's sheets no longer add up against the 4 MB the app takes since v0.21.0: the party of nine's
  1.1 MB post becomes a 12.5 KB roster and nine sheets of at most 197 KB. A sheet still too large
  is held back, the Gamemaster told once, and the character's page gives its size and the limit. A
  sheet dropped from a full queue or refused for a while is sent again at the next check, and the
  app keeps a character's sheet when an opening post carries none. (app and module)
- **A settings cog on the character's page.** A cog at the end of a character's tab row opens the
  sheet's settings from any tab: Send to the table, moved from the roll tray, the theme, and the
  Actions tab's layout where the screen fits more than one. (app)
- **No app bar on a character's page.** A character's page no longer shows the app bar, so the game
  takes the whole screen, and its own header leads back to the characters. (app)
- **The Character tab first.** A phone or tablet opens a character on the Character tab, even in a
  fight, and shows it again when the screen narrows from side by side to one pane. (app)

### Maintenance

- **Tests and docs.** Jest grows from 2,401 to 2,706 tests, with a 480 KB fixture of synthetic slim
  sheets. The module's `PROTOCOL.md` gains "Post size and slim sheets" and a "Module 0.22.0" entry
  and its README covers each change; the sync harness run and the phone, rolling and sync end-to-end
  suites the PRs report ran outside the repositories. (app and module)

## v0.21.0 — 2026-10-12

### Features

- **Check activities.** Under dnd5e 5, a check activity, such as Fast Hands, Thieves' Tools or
  Manacles' Bind, has a chip with its check and DC: Ask the table uses it as the game's card does,
  spending what it spends, and Roll my check, where the check is the character's own, rolls it with
  your dice against its DC, spending nothing. (app and module)
- **Enchant activities.** Magic Weapon, Shillelagh, a Flame Tongue's Engulf in Flames and the like
  are used from the app with the profile and item you pick, applied as dnd5e's tray applies them and
  tied to their concentration, one that turns on and off at no cost shown as a switch. Enchanted
  items carry a badge listing their enchantments, with End, after a confirmation, where their player
  may end one. (app and module)
- **Free castings and follow-up checks.** A spell's free casting, such as Fey Touched's Misty Step,
  is used from the app through the spell, spending its own use rather than a slot, and repeats of it
  are listed once. A spell's follow-up check, such as the 2014 Entangle's Escape Plants, is listed
  after how the spell is cast and used without a slot. (app and module)

### Fixes

- **Damage that takes a die away.** Damage that takes a die away, such as Reduce's −1d4, is no
  longer offered or rolled at its highest, and more dice and another die change the first die it
  adds, never the one taken away. (app and module)
- **Description damage the game can't plan.** A description's damage the world can't plan for your
  dice, such as a d3, now reads as text instead of a link the game refuses. (module)
- **A large party reaches the app.** The app now takes a campaign's opening post from the module of
  up to 4 MB, where a party of nine with large spellbooks sent 1.1 MB, was refused, and none of its
  characters reached the app. (app)
- **Menus stay on a phone's screen.** A right-click menu, or the hit dice popover, opened with a
  mouse on a narrow screen now moves back onto the screen, where it ran off the right edge, out to
  423 px on a 390 px screen. (app)
- **The header fits every phone.** On a phone the app bar's gaps close up and its name shrinks below
  390 px and hides below 360 px, so the account avatar is no longer squeezed and the page no longer
  scrolls sideways. (app)

### Enhancements

- **Damage choices fitted before a use.** More dice chosen before a use are capped to what the
  game's damage can take, such as Cure Wounds at 3rd level sending 34 of 38, and a choice the damage
  can't take is dropped before the throw rather than refused after it. (app)

### Maintenance

- **Tests and docs.** Jest grows from 2,109 to 2,401 tests. The module's `PROTOCOL.md` gains
  "Enchantments" and a "Module 0.21.0" entry and its README covers each change; the new activities
  and enchant harness runs and the activities end-to-end suite the PRs report ran outside the
  repositories. (app and module)

## v0.20.0 — 2026-10-11

### Features

- **An item's spell cast higher.** A Cast that lets a spell go higher for more charges, such as a
  Wand of Magic Missiles or of Fireballs, offers level chips with their charges, and the game casts
  it at the level picked, its targets and damage scaled as dnd5e scales them. Levels the item can't
  pay for now are disabled, and those it never could are hidden. (app and module)

### Fixes

- **Damage that can't take your dice refused.** An attack's, a use's or a description's damage that,
  once dnd5e has built it, can't take every die the player threw is now refused with nothing posted,
  where it was quietly made wrong. (module)
- **Descriptions follow their damage.** A description with damage links is sent to the app again
  when the damage it shows changes, as with Rage or a class's scale, so the app shows it as it
  stands. (module)

### Enhancements

- **Critical hits that add dice.** Savage Attacks' and Brutal Critical's extra dice, and critical
  damage with dice of its own such as a greataxe's +1d6, are now planned and thrown with your dice
  on an attack's, a use's and a description's damage, as your world's rules treat them; more dice
  and another die change the weapon's own first die, never the critical's. Where those rules can't
  be told, as under dnd5e 6's Powerful Critical, no such critical is offered. (app and module)
- **Several hit dice, of several sizes, at once.** One popover for every size picks how many of
  each, up to 20, and with module 0.20.0 they go to the game as one request, spent a die at a time
  with a card each, so leaving the page no longer leaves some unspent. They stop at full hit points,
  and the tray says how many were made. (app and module)
- **A cast spell's later activities beside its Cast.** Once a spell is cast from an item, its other
  activities, such as Hex's Bonus Hex Damage, listed before only on the Spells tab beneath the
  spell, now also sit beneath the item's Cast row on Actions, Inventory, Features and Favorites, and
  are used from there, spending what dnd5e spends. (app and module)

### Maintenance

- **Tests and docs.** Jest grows from 1,892 to 2,109 tests. The module's `PROTOCOL.md` gains three
  "Module 0.20.0" entries and its README covers each change; the harness and the attacks, links,
  uses and rolls end-to-end runs the PRs report were outside the repositories. (app and module)

## v0.19.0 — 2026-10-10

### Features

- **A description's damage as a critical hit's, or changed.** A right-click, long-press or the
  keyboard on a description's damage opens the menu an attack's damage has: Roll critical damage, as
  your world rolls one, Midi-QOL's rules too, Roll maximum damage, and Modify damage… with more
  dice, another die and a Critical hit switch; a tap still rolls it plainly. No critical is offered
  for healing, where dnd5e's own link refuses one, as for a save's damage, or where it would add
  dice the app can't yet plan, such as Savage Attacks'. (app and module)

### Maintenance

- **Tests and docs.** Jest grows from 1,822 to 1,892 tests. The module's `PROTOCOL.md` describes the
  sheet's critical rule, damage never rolled as a critical hit's and a "Module 0.19.0" entry, and
  its README the damage menu; the harness and links end-to-end runs the PRs report were outside the
  repositories. (app and module)

## v0.18.0 — 2026-10-10

### Features

- **Checks in descriptions.** A check a description names, from dnd5e's check, skill and tool links
  or plain English such as "a DC 15 Strength (Athletics) check", opens the same menu as a save: Ask
  the table posts dnd5e's request card with a button for each check, and Roll my check rolls one the
  character can make against its DC, the tray saying Passed or Failed. A skill check made using a
  tool rolls with advantage where the character is proficient in both, as dnd5e's 2024 rules have
  it; passive checks stay text. (app and module)

### Enhancements

- **Check requests in chat.** The app's chat shows a check's roll request card, the Gamemaster's as
  well as a player's, as an ask with a Check chip, as it already showed a save's. (app and module)
- **Hit dice beside hit points.** Hit points and hit dice share a row at every width, each size with
  its die's icon, its count and a Use button; a right-click or long-press picks how many, showing
  the heal with Constitution added, and several are thrown together and sent to the game one after
  another. The Classes card shows its hit dice without a button, while a class favorite keeps Use.
  (app)
- **Large coin amounts shortened.** Coin amounts of 1,000 or more read short, rounded down so they
  never overstate, such as 12.8k gp, and a tap shows the exact amount. (app)
- **The class beside the name.** On wide screens the class and subclass, such as "Bard 6 · College
  of Eloquence", sit beside the character's name in the page header instead of the tabs row. (app)

### Maintenance

- **Tests and docs.** Jest grows from 1,633 to 1,822 tests. The module's `PROTOCOL.md` gains
  `ss-check`, the sheet's tools and a "Module 0.18.0" entry, and its README covers checks; the links
  end-to-end suite's new checks ran outside the repositories. (app and module)

## v0.17.0 — 2026-10-10

### Features

- **Saves in descriptions.** A saving throw a description names, such as a wand's "DC 15 Dexterity
  saving throw", opens a menu: Ask the table posts dnd5e's roll request card in Foundry from the
  character, prompting no one in the app, and Roll my save rolls it with your dice against the
  description's DC, even one it hides. A character may ask once every 10 seconds, and for the same
  save once every 30; under dnd5e 6, Ask the table shows disabled, saying why. (app and module)
- **Damage, healing and rolls in descriptions.** Damage, healing and a description's own rolls, such
  as "2d6 cold damage" or a [[/r 1d4]] in a biography, roll with your dice at a tap, named for where
  they come from, such as "Starry Wisp (Everburning Torch)". They're made in the game too, on a
  card, under dnd5e 5 only, and damage only where the campaign's players may attack. (app and
  module)
- **Conditions in descriptions.** A condition a description names, such as Prone, shows its rules on
  hover or focus and, on a tap, opens the Conditions panel at it from any tab. The Character tab's
  condition chips open the panel at their condition too. (app and module)
- **Details for an item's activities.** Every activity folded under an item, on the Actions,
  Inventory, Features and Favorites tabs, has an ⓘ that opens its details: for a spell the card the
  Spells tab shows, otherwise its facts and the item's description. It shows a duration and a
  reaction's trigger, and the description's links work inside it. (app and module)

### Fixes

- **No doubled DC in chat.** A save or check card's text in the app's chat keeps only the label
  players see in Foundry, so it no longer reads "DC 15 Dexterity saving throw Dexterity saving
  throw", and never shows a DC the card hides. (module)
- **The hit point maximum dnd5e shows.** The module now sends the hit point maximum dnd5e shows and
  heals up to, with any temporary change to it such as Aid's or a wraith's Life Drain, for the
  character and in combat, so a character with a lowered maximum reads as full at it. (module)

### Enhancements

- **Save requests in chat.** The app's chat shows a save or concentration roll request card, a
  player's Ask the table or the Gamemaster's own, as an ask with a Saving throw or Concentration
  chip, such as "Thorin asks for a DC 15 Dexterity saving throw". The DC shows only where dnd5e's
  Challenge Visibility lets players see it, and from an older module the Gamemaster's card is read
  from its buttons, without the DC. (app and module)
- **Hit dice in a tile of their own.** Hit dice, a small chip under Hit points that read as a count,
  get a tile on the Character tab: a row for each size with how many are left and a Spend button, or
  Roll where the game won't take hit dice, disabled at full hit points. The class card and a class
  favorite show the same button. (app)
- **Links that do nothing read as text.** Roll pills in a description that did nothing in the app,
  such as an attack's or a Gamemaster-only roll, now read as plain text. (app and module)

### Maintenance

- **Descriptions drawn from a fixed list.** The app draws descriptions as page elements from a fixed
  list of tags and attributes instead of raw HTML, keeps a link's data only where every attribute
  checks out, and checks each roll from a description against its stored copy. (app)
- **Tests and docs.** Jest grows from 1,320 to 1,633 tests. The module's `PROTOCOL.md` gains "Links
  in descriptions", "Descriptions that roll" and a "Module 0.17.0" entry, and its README a
  "Descriptions that roll" section; the harness checks and the new links end-to-end suite the PRs
  report ran outside both repositories, which took them in on 2026-10-21. (app and module)

## v0.16.0 — 2026-10-09

### Features

- **Spend hit dice.** Each size of hit die now has a button under the hit points, on its class's
  card on the Features tab, and on a class made a favorite. A tap rolls the die plus Constitution,
  giving back at least 1 hit point (0 under the 2014 rules), and where the game takes hit dice it
  spends the die there too, through dnd5e, with the tray saying how many hit points it gave back.
  (app and module)
- **Roll a feature's formula.** An activity's own formula, such as a light's radius, is now a chip
  that rolls it at any time without using the item. While the game may use that activity, the roll
  is made in the game too, with the player's dice. (app and module)
- **Area attacks at the targets ticked.** An area attack, such as a breath weapon's cone, is now
  made in the game at the combatants the player ticks, up to as many as it takes, with one attack
  roll. The tray says how many it hit, such as "Hit 1 of 2", and lists each target under it, such
  as "Goblin: Hit" and "Ogre: Miss". Only an area that Midi-QOL targets itself is still refused.
  (app and module)
- **Search spells.** With more than four spells, the Spells tab has a search box that finds spells
  by name, ignoring case, and tells a screen reader what it found. (app)

### Fixes

- **Every spell an item casts.** The Spells tab now lists every spell an item casts, where before a
  spell whose Cast activity isn't shown in the spellbook was missing, and favorites follow the same
  rule. A spell the item can't cast right now is muted, says why first, such as "Needs attuning",
  and rolls nothing. (app and module)
- **An unprepared spell's favorite stays on the phone.** An activity made a favorite of a spell that
  isn't prepared is now rolled on the phone only, as on the Spells tab. Before, its attack or use
  went to the game, which wanted the spell prepared first. (app)
- **Targets counted at the level cast.** With only one pool of spell slots, such as a warlock's, the
  picker now counts how many targets a spell may take at the level that pool casts it, as the game
  does. Before, it counted at the spell's own level. (app)

### Maintenance

- **Docs.** The module's `PROTOCOL.md` gains Hit dice and formulas, area attacks, `rules` and its
  0.16.0 entry, and notes that Midi-QOL still draws its own template for an area around its user
  when its auto-targeting is off. Its README covers hit dice, features' own rolls and areas picked
  rather than placed. (module)
- **Tests.** The app's Jest suite grows to 1,320 tests, and a mutation check of the new server,
  schema and hook code caught all 74 mutations. (app)

## v0.15.0 — 2026-10-09

### Features

- **An item's spells cast from it.** A spell that a weapon, wand or scroll casts is now cast from
  the item, in Foundry too, spending the item's charges and no slot. Its row says Cast, is named for
  both, such as "Staff (Silvery Barbs)", notes the charges it spends, and fades with a note when too
  few are left. The item's separate group of spells is gone, and a row for one of its spells opens
  to the spell's description. (app and module)

### Fixes

- **Spells cast from an item shown as prepared.** A spell cast from an item was sent as not
  prepared, so the Spells tab muted it and rolled it on the phone only. It now shows as dnd5e's
  sheet has it and is cast at the table like any other spell. (module)
- **An activity's own range.** An activity with no range of its own no longer shows its item's
  range. (module)

### Enhancements

- **An item under each kind of action.** The Actions tab now lists an item in a section for each way
  its activities are taken, such as a staff that strikes under Actions and casts Silvery Barbs under
  Reactions. Each row is named for the activity it rolls as when that isn't the item's first and
  shows that activity's own uses, not the first's, and rows no longer repeat the kind of action
  their section's heading already says. (app and module)
- **An item's activities folded away.** An item's other activities now sit inside its row's detail,
  closed until the row is opened, in a list and in a table on every tab. A closed row says how many
  more it holds, such as "6 more". (app)
- **Used-up items with the consumables.** Anything used up rather than kept, such as a scroll or a
  necklace whose beads never come back, is grouped with the consumables. (app and module)

### Maintenance

- **Docs and tests.** The module's `PROTOCOL.md` gains `cast`, casting from an item and its 0.15.0
  entry, and its README casting from an item. The app's Jest suite grows to 1,160 tests. (app and
  module)

## v0.14.0 — 2026-10-08

The first three features below are the app's half of what module v0.13.0 brought, deployed after
that tag.

### Features

- **Saves the game asks, in the app.** When the Gamemaster turns on Prompt Players for Saves &
  Concentration, a banner, Your Gamemaster asks, appears above every tab of the character with each
  save the game asks of it, such as "Dexterity saving throw · DC 13 · Burning Hands". The player
  rolls it with a tap or the roll menu, it's made on the card that asked, and the tray says Saved or
  Failed where the game shows that. On a phone the Character tab is marked while a save waits, a
  device that doesn't send rolls says so and offers a button to send them, and the Gamemaster's
  campaign card says players are asked. (app)
- **Roll and cast from every tab.** A spell, feature or item that rolls now shows its chips on the
  Spells, Features and Inventory tabs and in favorites, as on the Actions tab. It rolls in the app
  or, while the game takes such rolls, is made at the table, with the roll tray on those tabs too. A
  spell that isn't prepared rolls on the phone only, and an item doesn't need to be equipped. (app)
- **Change damage before it's rolled.** A right-click or long-press on damage or healing now offers
  Roll maximum damage, and Modify damage…, a dialog that adds more of the first die, changes that
  die's size (as for a versatile weapon) or sets maximum, showing the formula as it changes. At the
  table the game rolls it that way with the player's dice, and a spell whose damage follows its
  casting offers the same choices on its chip, such as Cast with maximum damage. (app)
- **Each of an item's activities.** An item with more than one activity, such as Hex, Channel
  Divinity or an unarmed strike, shows each of its other activities as a short row beneath it
  wherever the sheet lists it. Each row rolls in the app or is used at the table on its own, such as
  Hex's Bonus Hex Damage or Grapple/Shove, and one the app can't use, such as Flaming Sphere's
  summoning, says it's used in Foundry. An activity that follows a spell without spending a slot,
  such as Spirit Guardians' save each turn, is used at the level picked, whether or not a slot of
  that level is left. (app and module)

### Fixes

- **An item's row casts the item.** An item's own row now rolls and uses its first activity, which
  for a spell is how it's cast. Before, it mixed the item's first attack, save and damage, so Hex's
  row used Bonus Hex Damage and Spirit Guardians' row its save each turn, instead of casting the
  spell. (app and module)
- **The latest roll is the one thrown last.** A roll thrown while an earlier roll's dice were still
  tumbling could land first, and the tray then showed the earlier roll as the latest and hid the new
  one. Rolls now keep the order they were thrown in. (app)
- **A refused target's level named.** When the game refuses a target the Gamemaster isn't viewing,
  the tray now says "your Gamemaster isn't viewing that target's level or scene", where before it
  named only the scene. With Midi-QOL on Foundry V14, a target on another level of the same scene is
  also one the Gamemaster isn't viewing, and from module v0.13.0 the Gamemaster may allow such
  targets. (app)

### Maintenance

- **Docs and moves.** The module's `PROTOCOL.md` gains its 0.14.0 entry and its README a section on
  items with several activities. `describeActivity` moves to `scripts/sheet-rolls.mjs` and
  `limitedUses` to `sheet-values.mjs`. In the app, one list, `sheetActions` in
  `src/utils/sheet-actions.ts`, serves both the pickers and the server's checks, and `UsesLeft` gets
  its own file. (app and module)
- **Tests.** The app's Jest suite grows to 1,152 tests, covering prompts, changed damage, the chips
  on every tab and an item's activities, and the end-to-end suites, kept outside the repository
  then, gained a prompts suite. (app)
- **Two migrations.** `20261011090000_roll_features` keeps what else the campaign's module does with
  rolls, such as asking for saves, and `20261012090000_roll_prompts` the saves the game asks. (app)

## v0.13.0 — 2026-10-08

Module only: the app's side of its saves, changed damage and rolls from any tab came with v0.14.0.

### Features

- **Targets the Gamemaster isn't viewing.** A new world setting, Allow Targets You Aren't Viewing,
  is shown while Midi-QOL is active and is off by default. With it on, a player's attack or spell at
  a token on a level or scene the Gamemaster isn't viewing is made anyway instead of refused. Midi
  works on the targets it can see, and the card names every target so the Gamemaster can apply the
  rest. (module)
- **Saves the game asks, put to the players.** A new campaign option, Prompt Players for Saves &
  Concentration, tells the app about each save Foundry is waiting for a player to click: a
  concentration check after damage, a save a spell targeting the character calls for, or one the
  Gamemaster requests in chat. The player's answer is made on the card that asked, and a failed
  concentration check ends concentration. Where Midi-QOL rolls saves itself it still does, and the
  app asks players from v0.14.0. (module)
- **Changed damage made in the game.** Damage sent from the app can now ask for more of its first
  die, a different size for that die, or every die at its highest, as dnd5e's damage dialog allows.
  Once a self-test has checked it, the game rolls the damage that way with the player's dice, and
  the app offers it from v0.14.0. (module)
- **What spells, features and items roll.** Each spell, feature and inventory item now carries its
  attack, save, damage or healing and the activity it's used through, as an action does. This lets
  the app roll and cast them from any tab, which it does from v0.14.0. (module)

### Fixes

- **A roll made under the campaign as it is now.** If the Gamemaster changed a campaign's settings
  while a roll from the app was being fetched, that roll used to be made under the old settings. It
  is now made under the new ones. (module)

### Maintenance

- **Docs and moves.** `PROTOCOL.md` gains "Saves the game asks for" and the 0.13.0 entry, and the
  README covers changed damage, targets you aren't viewing and saves the game asks for. What an item
  rolls moves from `scripts/sheet-actions.mjs` to a new `scripts/sheet-rolls.mjs`, and prompts live
  in a new `scripts/prompts.mjs`. (module)

## v0.12.0 — 2026-10-07

### Features

- **Spells and features cast in the game.** The campaign option becomes Let Players Attack and Cast
  from Sending Stone, and with it spells and features from the Actions tab and favorites are used in
  Foundry too. That covers a save's chip, such as Fireball's DEX 15, a damage or healing chip, such
  as Magic Missile's, and a new Cast or Use chip for one that rolls nothing, such as Bless or Action
  Surge. A picker asks for the spell slot and, in a fight, the targets, up to as many as the spell
  takes, and once the game has used it the damage or healing is thrown and sent with no second tap.
  The Gamemaster's campaign card says whether spells reach the game. (app and module)

### Enhancements

- **Attacks with their choices.** An attack made in the game can now choose its spell slot,
  ammunition and attack mode, such as two-handed or thrown. One whose damage offers a choice of
  types, such as Chromatic Orb, is no longer refused: the tray asks which kind. The Midi-QOL setting
  becomes Make Players' Attacks and Spells Through Midi-QOL. (app and module)

### Maintenance

- **Docs, moves and tests.** The module's `PROTOCOL.md` gains Spells and features, and its README
  the renamed option and setting. `scripts/command-attacks.mjs` becomes `command-uses.mjs`, one
  preparation for attacks and uses. In the app, `use-picker.tsx` replaces `target-picker.tsx`, and
  Jest grows to 1,049 tests. (app and module)

## v0.11.0 — 2026-10-07

### Features

- **Players' attacks made in the game.** With Let Players Attack from Sending Stone also ticked,
  attacks from the Actions tab and favorites are made in Foundry: the item is used as Foundry uses
  it, spending ammunition, uses and slots, and the attack is rolled with the player's d20s at the
  combatant they pick. The tray says Hit, Miss or Critical hit where the Gamemaster shows that, then
  the damage, from the tray or the damage chip, is rolled on the same use with their dice. With
  Midi-QOL, Midi checks the hit and applies the damage, and if the Gamemaster turns off Make
  Players' Attacks Through Midi-QOL, attacks stay in the app. The Gamemaster's campaign card says
  whether attacks reach the game. (app and module)

### Fixes

- **A slow roll's result reaches the tray.** A roll the game took over a minute to make, as when a
  module first asked the Gamemaster something, used to stay marked as having taken too long. The
  game now reports it once it's made, and the tray shows its result instead. (app and module)

### Maintenance

- **Docs, data and tests.** The module's `PROTOCOL.md` gains Attacks, and its README covers the
  option, the Midi-QOL setting and what Midi may still ask the Gamemaster. In the app, migration
  `20261010090000_roll_request_use` links a damage roll to its attack, and the Jest suite grows to
  952 tests. (app and module)

## v0.10.0 — 2026-10-06

### Features

- **Players' rolls made in the game, with their dice.** When a Gamemaster ticks Let Players Roll
  from Sending Stone for a campaign in Manage Campaigns, players' checks, saving throws, initiative
  and death saving throws from the app are made in Foundry through dnd5e, as the player, with the
  dice they rolled, each card marked "Rolled on Sending Stone". If a start-up self-test fails, rolls
  stay in the app and Manage Campaigns says why. The roll tray shows what became of each roll, such
  as "At the table: 19", a Send to the table switch keeps a device's rolls to itself, and the
  Gamemaster's campaign card says whether players' rolls reach the game. (app and module)
- **Favorites on the sheet.** What the player made a favorite in Foundry now shows on the Actions,
  Inventory, Spells and Effects tabs, as a strip at the top whose heading hides it, remembered for
  the character, or as a column beside the tab where the sheet is wide enough. Each favorite rolls
  as its row does elsewhere, and a star marks it wherever else the sheet lists it. (app)
- **Initiative and death saves from the sheet.** The sheet's Initiative now rolls, marked Roll while
  the character waits for initiative in a combat. A dying character's death saves get a Roll button.
  (app)

### Maintenance

- **Docs for players' rolls.** The module's README gains Players' rolls, `PROTOCOL.md` replaces its
  Coming next with Rolls from the app, and `module.json` recommends libWrapper, through which the
  dice are wrapped when it's active. (module)
- **Tests, data and moves.** The Actions tab's row, chips and damage menu move to `action-entry.tsx`
  so a favorite shares them. A `RollRequest` table arrives with migration
  `20261009090000_roll_requests`, and Jest tests cover favorites, roll requests, their checks and
  routes, and the tray. (app)

## v0.9.0 — 2026-10-06

### Features

- **Actions groups that close.** Each group on the Actions tab now has a name you can tap to close
  the group or open it again, with how many actions it holds and, for a spell level, its slots. This
  works in the list, the columns and the table, and the browser remembers closed groups for each
  character. (app)
- **Favorites sent to the app.** The module sends each character's favorites in the order dnd5e's
  sheet shows them under Favorites and Tidy 5e in its sidebar: first the old-style resources with a
  name and a maximum, then what the player made a favorite, in their order, such as items,
  activities like a staff's Cast Fireball, effects, skills, tools and spell slots. A favorite the
  player can't see, such as a hidden item's, is left out, and the app shows favorites from v0.10.0.
  (module)

### Fixes

- **A spell cast from an item goes under that item.** A spell cast from an item, such as a wand's,
  now goes under the item's name on the Actions tab. Before, a spell the spellbook doesn't list
  landed in a second group of its level, such as a second "1st Level". The Spells tab says which
  item a spell is cast from. (app and module)

### Enhancements

- **Actions grouped by where they come from.** Within each section of the Actions tab, groups now
  follow Tidy 5e's order. Carried items come first, by kind (Weapons, Equipment, Consumables, Tools,
  Containers, Loot), where weapons came first and the other items shared one Items group after
  features; then spells as the spellbook groups them, then spells cast from an item, then features.
  (app)

### Maintenance

- **Docs, moves and tests.** The module's `PROTOCOL.md` documents `castFrom`, listed as module
  0.8.2's addition though no 0.8.2 was tagged, and `favorites`, its README lists
  `scripts/sheet-favorites.mjs`, and the roll-mode helpers move to `scripts/sheet-values.mjs`. In
  the app, `useStoredChoice` moves to `src/hooks/use-stored.ts` beside a new `useStoredSet`, and
  Jest tests cover the new grouping. (app and module)

## v0.8.1 — 2026-10-06

### Features

- **Actions tab.** The sheet's second tab lists the character's actions in sections by how each is
  activated, grouped as weapons, spells (as the spellbook groups them, with their slots), features
  and items. A chip rolls each attack, damage or healing into the tray, and a right-click or
  long-press offers advantage, disadvantage, Modify roll or a critical hit's damage. Each action
  opens to all there is to know of it. (app)
- **What a spell can be cast at.** An opened spell lists every slot it can be cast with and how many
  are left, and one with no slot left and no use of its own is dimmed with "No slots left". The
  module now sends each slot's level, so pact slots are offered only for spells they can cast. (app
  and module)
- **Table and Columns layouts.** On a tablet or wider, the Actions tab can be laid out as a table
  from 576 pixels, with range, to hit, damage and uses in columns, or in columns from 720 pixels.
  The browser remembers the choice. (app)
- **Every condition's rules.** An info button beside the Effects tab's Conditions heading opens all
  fifteen conditions of the 2024 rules, from the SRD 5.2. A row of their names jumps to each, and
  the character's own are marked. (app)

### Maintenance

- **Shared pieces and docs.** `SidePanel` and `Modal` share `useModalDialog`, and the roll menu and
  Modify roll become `useD20Rolls`, used by both tabs. `useStoredChoice`, `useWidth` and
  `SpellSlots` are new, with Jest tests, and `PROTOCOL.md` documents a slot's `level` as module
  0.8.1's addition. (app and module)

## v0.8.0 — 2026-10-05

Module only: the app's Actions tab, which shows what it sends, came with v0.8.1.

### Features

- **Each character's actions sent.** Each sheet now lists what the character can do in a fight, as
  Tidy 5e's Actions tab lists them by default and with the player's own Tidy choices, sectioned by
  how each is activated. Each action carries its range, bonus to hit, saving throw, damage or
  healing, uses and description, and an unidentified item keeps its numbers back. (module)

### Maintenance

- **Docs for actions.** `PROTOCOL.md` and the module's README describe `actions` as module 0.8.0's
  addition, and items and activities now share one uses helper. (module)

## v0.7.0 — 2026-10-05

### Features

- **Inventory tab.** The sheet gains Inventory: coin, load against carrying capacity (marked where
  the variant rule encumbers), attunement, and items by type with what's equipped or attuned,
  weight, price, count and charges. Each item opens to its rarity, properties and description,
  containers open to what they hold, containers within them too, and an unidentified item shows only
  what a player sees in Foundry. (app and module)
- **Spells tab.** A character who casts gains Spells: spellcasting ability, save DC and attack
  bonus, each class's too, then the spellbook's sections in dnd5e's order with each level's and pact
  magic's slots left. Each spell shows its casting time, range, concentration, ritual and whether
  it's prepared, and opens to its target, duration, components and description. (app and module)
- **Biography tab.** The sheet gains Biography: experience toward the next level, alignment, age and
  the like, personality, appearance and the biography itself, leaving out what's blank. (app and
  module)
- **Traits and death saves.** The Character tab shows size, senses, speeds, languages,
  proficiencies, resistances and immunities under the skills. Death saves show beside the hit points
  while the character is down or has any marked. (app and module)

### Enhancements

- **Tabs that fit.** The sheet's tabs use dnd5e's icons. Where their labels don't all fit, as on a
  phone or beside the chat on a smaller laptop, only the chosen tab is labelled. (app)

### Maintenance

- **Lint passes everywhere.** `postcss.config.mjs` and `src/clients/prisma.ts` are now formatted as
  the linter expects, so `npm run lint` passes across the app. (app)
- **Docs, shared sheet pieces and tests.** `PROTOCOL.md` documents module 0.7.0's inventory, spells,
  traits, death saves and details. The app's sheet entries gain labelled facts (`SheetFact`) and
  nested content, with Jest tests. (app and module)

## v0.6.0 — 2026-10-05

### Features

- **The Character tab, with 3D dice.** A character's page gains its sheet, laid out after Tidy 5e's:
  portrait, class, species, background, inspiration, hit points, armor class, proficiency,
  initiative, speed, abilities, saves and skills. A tap rolls a check, save or skill with jade 3D
  dice and the advantage its conditions give, and a roll tray shows the result and keeps recent
  rolls. The results stay on the page, as the tray says. The sheet and its tray are up to 1024
  pixels wide, and a box too narrow for Proficiency, Armor class or Initiative says Prof, AC or
  Init. (app)
- **Roll menu and Modify roll.** A right-click, a long-press or the menu key on a check, save or
  skill opens a menu, where it was asked for, offering Roll with advantage, Roll with disadvantage
  or Modify roll. Modify roll picks Disadvantage, Normal or Advantage, starting from how a tap would
  roll, and adds dice or modifiers such as 1d4 or +5, each shown in the tray. (app)
- **Features and Effects tabs, with conditions.** The sheet gains Features, grouped by the class,
  species or background that granted each, with uses, when they come back and each class's hit dice.
  It also gains Effects, in dnd5e's categories with each one's source and time left, which runs down
  as time passes, and the character's conditions as chips under the portrait, such as Exhaustion
  Level 2. Only what the character's player would see in Foundry is sent. (app and module)
- **Descriptions.** A feature, effect, class, species or background opens to its description as its
  player sees it in Foundry, with rolls and links marked and secrets set apart. A description loads
  only when it's opened. (app and module)

### Enhancements

- **The sheet beside combat and chat.** From 1024 pixels wide, the sheet fills the left, and combat
  and chat share a column on the right, switched by tabs that flag your turn and unread messages.
  The page opens on combat during a fight, otherwise on the sheet. (app)
- **Unread chat that lasts.** The Chat tab's unread count now survives a reload and carries across
  devices. It leaves out your own messages and stops at 99+. (app)
- **A turn panel that stays in view.** The panel with the round and the current and next turns now
  sits above the initiative list at every width and stays in view as it scrolls, where before only
  a one-line round summary did. (app)
- **Portraits in the chat.** A campaign character's message shows its portrait from the game, or
  initials where there's none. (app)

### Maintenance

- **The 3D dice packages.** `@lambersond/3d-dice-core`, `-react` and `-engine` join the app, their
  textures and sounds copied to `public/3d-dice` on install, and transpiled for Next and Jest. (app)
- **Sheets and descriptions stored.** The `actor_sheet`, `chat_read` and `sheet_text` migrations
  keep sheets, read positions and descriptions, sanitised with `sanitize-html`. A poll now carries a
  sheet only when it changed, and Jest tests cover the sheet, the roll hook, the menu and the tabs.
  `PROTOCOL.md` documents module 0.6.0's sheet fields and `character.texts`, which the transport's
  `sendLater` keeps in order. (app and module)

## v0.5.0 — 2026-10-05

### Features

- **Each character's sheet sent.** Under dnd5e, each campaign character goes to the app with its
  sheet: level, classes, species, background, portrait, hit points, armor class, proficiency,
  initiative, speed, inspiration, and each ability's and skill's modifiers with the advantage or
  disadvantage its conditions give. It's sent again within a moment of any change to the character,
  its items or its effects, and the app's Character tab, which shows it, came with v0.6.0. (module)

### Fixes

- **One scrollbar on the game table.** Once the combat tracker or chat was long enough to scroll,
  the whole page scrolled as well. Now only the panes do. (app)

### Enhancements

- **Combat and chat side by side.** From 1024 pixels wide, as on a landscape tablet or laptop,
  combat and chat sit side by side, each scrolling on its own under a line saying what's happening
  in it, and a chat always in view counts nothing as unread. The tracker splits into two columns
  only when its own pane is wide enough. (app)

### Maintenance

- **Sheet docs and a media query hook.** `PROTOCOL.md` documents the character sheet and
  `character.updated` as module 0.5.0's addition, and the module's README describes the sync. The
  app gains `useMediaQuery`, with a `matchMedia` stand-in for Jest. (app and module)

## v0.4.0 — 2026-10-04

### Features

- **Each campaign's own secret.** Manage Campaigns now holds the app's address and each campaign's
  secret, kept only in that browser, with the campaign's ticked characters listed first, and the
  separate Connection dialog is gone. Each campaign's Test checks that campaign as typed, passing
  only with its own secret or saying it isn't set up, and a campaign without its own secret still
  sends the shared one from before. (app and module)
- **Removing a player, deleting a character.** A Gamemaster can remove a player from a character, so
  it can be chosen again from the invite link, and a player can delete a character from its page as
  well as from the list. Each asks first. (app)

### Fixes

- **Characters reach a campaign set up after Foundry opened.** A campaign set up in the app while
  the game was already open now gets its characters without the Gamemaster reloading Foundry: the
  app asks for them and the module sends them again, at most every 30 seconds. The Gamemaster's
  campaign card tells a campaign still waiting for its characters from one Foundry sent none for.
  (app and module)

### Enhancements

- **The campaigns page in dialogs.** New campaign opens its setup in a dialog that shows the secret
  once to copy, and Connect Foundry lists the module's steps with the app's address to copy. Delete
  campaign moves to the foot of each campaign card, and it and Reset link now ask in a dialog, where
  they asked inline. (app)

### Maintenance

- **Docs, shared dialogs and tests.** `PROTOCOL.md` records the resend request, listed as module
  0.3.1's addition though no 0.3.1 was tagged, and per-campaign secrets with test pings that name
  their campaign, and the module's README says secrets are kept per browser. The app gains shared
  `Modal` and `ConfirmDialog` components, the `hello_session` migration and Jest tests for them.
  (app and module)

## v0.3.0 — 2026-10-04

### Features

- **Campaigns set up by their Gamemaster.** On a new Campaigns page, a Gamemaster sets up each
  campaign with its title, Forge game and a secret, shown once to copy. They see whether Foundry is
  connected and who plays each character, and can change the secret, reset the invite link or remove
  the campaign. The app takes a campaign's events only with that campaign's own secret, and tells a
  game or campaign that isn't set up so. (app)
- **Invite links.** Players join through a campaign's invite link, signing in if need be, and choose
  one of its characters, each of which belongs to one player. A box on Your characters takes a
  pasted link in place of the old form. Characters added before are linked to their campaign's
  character of the same name, or asked to choose. (app)
- **Combat rolls marked.** Attack, spell attack, damage, healing and spell rolls in the chat get a
  chip and a coloured edge with the item's name. Their targets are called out, with Hit or Miss when
  the Gamemaster shares armor class, and damage rolled from an attack's card shows that attack's
  targets. (app)

### Fixes

- **Initiative tiebreakers fit.** An initiative such as 18.14 now fits its box in the combat
  tracker, the rows line up, and values are rounded to two places. (app)

### Enhancements

- **Live or Offline.** The module sends a heartbeat to any campaign it has sent nothing for 30
  seconds, and the status on a character's page now says whether the game is heard from: Live, or
  Offline after two minutes without word, changing without a reload, where Live meant only that the
  app answered. The Gamemaster's campaign card shows Live, Offline or Waiting for Foundry, and when
  the game was last heard while it isn't Live, as they stood when the page loaded. (app and module)
- **Test Connection says when nothing is set up.** A test the app answers with 404 now says no
  campaign is set up for this game, and to set one up in the app with the game's address and the
  same secret. (module)

### Maintenance

- **Docs and tests.** `PROTOCOL.md` documents `bridge.heartbeat` as module 0.3.0's addition within
  protocol 2, and the module's README and setting hints start setup in the app. The app's migration
  links existing characters to campaigns, and Jest tests cover the campaigns page, invite links and
  secrets. (app and module)

## v0.2.0 — 2026-10-04

The app's first release.

### Features

- **Campaigns.** In Manage Campaigns, which replaces Choose Characters, the Gamemaster groups a
  world's player characters into titled campaigns. Each event goes only to the campaigns it
  involves, such as a whisper to its reader's campaign or a fight once one of the campaign's
  characters joins it. A player's character follows the campaign whose title they enter, and
  characters connected before are moved into a campaign named after the world. (app and module)
- **Sign in and your characters.** A landing page says how Sending Stone connects a player to their
  game, with Sign in to get started, or Choose your character once signed in. Players sign in with
  Google or Discord and add their characters, each with a name, its Forge game's address and its
  campaign's title. They choose one to open, or remove it. (app)
- **The game's chat and combat, live.** A character's page shows its campaign's chat and combat
  tracker as they happen, with whispers only for their players, hidden combatants left out and only
  the party's hit points shown. A status in its header reads Live while the app answers, or
  Reconnecting while it can't be reached, and the page stops asking for news while its tab is in the
  background. Until the game has sent anything, the page shows the address the Gamemaster sets in
  Foundry instead. Roll cards show the dice, total, damage type and targets, with Critical,
  Advantage, Disadvantage and Nat 1 marked, and your own messages sit on the right, with an unread
  count on Chat and a dot on Combat on your turn. (app)
- **Light, dark or system theme.** A switch in the header picks Light, Dark or System, applied
  before the page draws so it never flashes, in Sending Stone's jade green. (app)

### Enhancements

- **Only the app's address to enter.** Configure Connection asks only for the Sending Stone app's
  address, such as https://sending-stone.vercel.app, and shows where events will go as you type. The
  module adds the path itself, and a full address saved before keeps working. (module)

### Maintenance

- **Protocol 2.** `PROTOCOL.md` documents protocol 2, in which every event names its campaign and is
  counted per campaign, and lists its changes from protocol 1. The echo listener shows each event's
  campaign. The app's `/api/events` takes only protocol 2, so it refuses module 0.1.0. (app and
  module)
- **The app's foundations.** The app is set up with Next.js, Prisma, sign-in and Jest.
  `jest.setup.ts` no longer mocks a module the app lacks, so the suites start, and Jest tests cover
  the pages, server actions, data access and the events endpoint. (app)

## v0.1.0 — 2026-10-03

The module's first release, before the app. It speaks protocol 1, which no released app takes.

### Features

- **Chat and combat sent from Foundry.** The active Gamemaster's browser posts the table's chat
  messages and the combat tracker's changes, as they happen, to a listener at an address the
  Gamemaster chooses. Roll messages carry dnd5e's roll, item, activity and target details, chat and
  combat are switched on separately, and nothing is sent while no Gamemaster is connected. (module)
- **Connected characters.** In Choose Characters the Gamemaster ticks the player characters that are
  connected. Their hit points go with combat events, chat can be limited to their messages, and
  every message says which players and connected characters can read it. (module)
- **What only the Gamemaster sees stays back.** Gamemaster whispers, blind rolls, hidden combatants,
  other combatants' hit points and targets' armor class aren't sent unless the Gamemaster turns on
  Send Gamemaster-Only Information. A message made private after it was sent is withdrawn. (module)
- **Connection settings and a test.** Configure Connection takes the listener's address and an
  optional shared secret, kept only in the browser it's typed in, with Test Connection and the
  delivery status. A failed post is tried twice more, and the Gamemaster is warned once while posts
  keep failing. (module)

### Maintenance

- **The protocol and a stand-in listener.** `PROTOCOL.md` documents protocol 1's events,
  `tools/echo-listener.mjs` prints every event for development, and the module's README covers
  setup, CORS and what the listener sees. (module)
- **Releases from a tag.** `.github/workflows/release.yml` builds and publishes a release when a
  `v*` tag is pushed, stamping the version into `module.json`. It also attaches the manifest and
  archive to a release already published from GitHub, which the first run of v0.1.0 failed to do.
  (module)
