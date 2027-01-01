# Batch 24: seven fixes from the leftovers, and the small ones beside them

Set on 2026-12-26 (Eastern), on the owner's word, "Start batch 24", as it was proposed to them that
day: the seven that players notice most of the 34 items that stood in no batch, with the small ones
in the same files. Each item was first checked against the code on main (the app at 0212a5f, batch
18's merge, pull request #91; the module at cb10cec, v0.63.0), and a second reader tried to prove
each finding wrong. It's the app alone: nothing in the module changes, and none is released for it.

Code is cited as path:line in the app, unless it's said to be the module's (fvtt-sending-stone).

Changed on 2026-12-29: its notes were released with module v0.64.0 that day, so this plan's
`v0.64.0-rc` reads as v0.64.0 in CHANGELOG.md.

## The items

In the order their players meet them:

1. **v1.x's item 4, sign-ins that end 30 days after signing in, whatever the use.** Moved into this
   batch from after v1.0.
2. **204, a row's number that doesn't ask which kind of damage it is** after a hit or a use.
3. **206, one of its misses: a character renamed in Foundry** keeps its old name in the app.
4. **211, a party's side panel and an open journal that don't say they've lost the app,** with the
   companion's tab that says "Reconnecting" too long; and three more of item 206's misses, in the
   same files.
5. **195, dice in a feature's text that are fewer than its number's.**
6. **203, a held spell's "no slot spent" that spends one** once the spell has ended.
7. **167, a tap on a creature's tab that's lost, or picks its neighbor,** as the page loads.

Riding along, each a few lines in files these open, or in the tests: 164, 165, 166, 170, 193, 199,
201, two of 205's three parts, and one part each of 185 and 200.

## What the owner decided

- **The batch, and the sign-ins in it.** On 2026-12-26, asked "Start batch 24 with these seven
  fixes, including the sign-in fix you had moved to after 1.0?": "Start batch 24". It keeps what
  they chose on 2026-12-07 (batch 15): a session lasts 30 days, pushed back while it's in use. That
  was the promise all along; it wasn't what happened.
- **dnd5e 6 comes later.** The same day: "We will plan on dnd6 in a bit, probably towards the end of
  end week. We have time though to wrap up existing work and knock out some fixes/enhancements." So
  nothing here is for dnd5e 6 alone.
- **Standing.** Nothing is decided by a spell's or a feature's name: "we want to be as agnostic as
  possible so that people can use homebrew or third-party spells and not run into issues". No module
  is tagged with nothing in it, so this batch's notes join v0.64.0-rc's.

## How each is built

### Signing in, and a character's name

**Sign-ins (v1.x's 4).** Better Auth pushes a session's end back once a day, on whichever read of it
comes first. That's nearly always a page being opened, and Next lets no page set a cookie: the new
end reaches the database and never the browser, whose cookie keeps its first end. The table's
questions could set it, but find the end fresh for a day. Tried with the installed Better Auth and a
faked clock: played every week, the page opens signed out on day 35.

- A page's read of who is signed in no longer pushes the end back (`disableRefresh`), as a Server
  Action's already doesn't: `requireUser`, and what the header, the home page and the sign-in page
  read (`src/lib/session.ts`). A Route Handler's read still does, and hands the browser its new
  cookie. So the first question the table asks, a second after it opens, pushes both ends back
  together. The two kinds of read are told apart by name, so that a new page can't take the wrong
  one by accident.
- Someone sent to sign in from their character's page comes back to that character, not to the list
  (`src/app/characters/[id]/page.tsx`), as from a party's page.
- A visit that only opens the list of characters or the campaigns pushes nothing back, where it only
  seemed to.

Changed on 2026-12-26 to match the build: ESLint refuses each place the others' reader, by name. The
nine actions that only a character's page asks send someone signed out back to it too. And where
whoever signs in there can't open that character, as on a shared tablet, the page says "This
character isn't open here." and leads to their own list. It was Next's bare page with nothing to
press, which the way back would have led more people to.

**A renamed character (206).** The app stores a character's name as its player chooses it, and
writes it nowhere else, so a rename in Foundry never reaches it: the header, the list and the words
about a loan keep the old one, whatever is loaded again. Now, where a hello or a character's change
brings another name, it's stored on the player's character too (`applyHello` and `saveCharacter`,
`src/db/campaign-events.ts`), and written only where it differs. One renamed before this is mended
the next time Foundry is loaded. An open page shows it once it's loaded again.

Changed on 2026-12-26 to match the build: the names are written once the event's own transaction is
over, each in a statement of its own. Tried against a real database, a rename inside it could stop a
character, lent at the time, from being removed in the same instant. And one renamed before this is
mended the next time that the character changes in Foundry too, not only as Foundry is loaded.

### Which kind of damage (204, and part of 205)

Where a hit or a use owes damage whose kind the player chooses, the toast and the tray offer each
kind, but the row's own number, its save and its Cast roll the kind last used, or else the first,
without asking, and it can't be rolled again from the app as another kind. In dnd5e's own packs
that's the 2024 Chromatic Orb, Sorcerous Burst, Spirit Guardians, Dragon's Breath, Divine Spark and
more, and any weapon under Shillelagh, True Strike, Pact of the Blade or Sacred Weapon.

- Any press in the row that would roll the damage owed opens the menu that damage on its own already
  asks its kind in (`aloneKindMenu`), at the button pressed: titled with the name and the dice as
  the game will throw them, a critical hit's doubled, and one line for each kind. The kind chosen is
  rolled for the game as the tray's button rolls it. So it is for the number of an attack; for the
  number, the save and the Cast or Use of a spell or feature; for the same dice in the description;
  and after a right-click's Maximum or Change dice.
- With one kind only, it's rolled at once, as before. Closed with nothing chosen, the damage is
  still owed. Where it has been rolled meanwhile, as from the toast, a kind chosen rolls nothing.
- The tray's, the toast's and the row's line's own buttons stay as they are.
- **205's red button:** under the pointer, the Roll damage button's words fall to 3.9 to 4.3 to 1
  against its tint, where 4.5 is wanted. The tint stays as it is at rest and a ring marks the
  pointer, as on the toast's own; the same in a row's number and in a description's dice.

Changed on 2026-12-26 to match the build: the dice in a description are rolled at once as the one
kind that they name, where what's owed offers it, and ask otherwise; but where a row has two rolls
or more that offer different kinds to choose from, they're rolled as they're written, as one
question can't answer for both. Where all offer the same kinds and are added up as one, as a
homebrew Chaos Bolt's are, one question does. What there is to read about a row stays open under the
menu of kinds, which opens inside it, and closes once the damage is rolled. Healing's buttons have
the ring too, as they fell short in the dark theme. A critical hit isn't offered of what's owed
while the game takes no rolls, as only the game knows whether the hit was one.

### In the sheet's rows (195, 203, and parts of 185, 199, 201 and 205)

**Dice in a feature's text (195).** From item 191, dice in a description that are the row's own roll
do what its number does, but where they're fewer only a cantrip's do: a feature's text goes on
saying its 1st-level dice as its number grows, so the 1d6 in Sneak Attack's text rolls 1d6 at every
level.

- A feature's fewer dice are taken as its row's too: of the same die, and all among the number's.
  The press asks whether to use the feature or roll its number's dice alone, or rolls them, as the
  cantrip's does. Never an item's, nor a leveled spell's, whose later dice can be another roll
  altogether, as Wall of Ice's are; a scan of both releases of dnd5e found no class or species
  feature with a second, smaller roll of its own die.
- A row whose kind its player chooses is taken so too, where the text's dice name no kind, as the
  2024 Sneak Attack's: rolled alone, it asks the kind as its number does.

Changed on 2026-12-26 to match the build: of a feature's fewer dice, only the most that its text
says stand for its number. Creatures' features do have a second, smaller roll of the same die, as
the Water Elemental's Whelm has, 4d8 and then 2d8, and that one is rolled as it's written. A kind
that the text names, of those the player may choose, is taken without asking. While nothing goes to
the game, a text's dice roll as they're written where the kind is the player's to choose, as before.

**A held spell that has just ended (203, and part of 205).** The list of targets is drawn from the
row as it was when it was opened. So one opened for a held spell's later part goes on saying "no
slot spent" after the concentration has ended, and the use it makes then casts the spell anew.

- As a target is chosen, the row is read again as the sheet has it now. Where that no longer holds
  the spell, nothing is sent, and the tray says so in the words it has for it: "Not made at the
  table: that concentration has already ended". The list isn't closed by itself, as nothing on the
  page should go from under a finger.
- The same where the game has stopped taking uses while a list or a menu stood open: the tray says
  that it wasn't made and why, where it put the spell's name alone, as if it had been cast.
- The last second, before the page has heard that the spell ended, stays: only the module could
  refuse that one. It goes with the next release of the module that changes `command-uses.mjs`.

Changed on 2026-12-26 to match the build: a use says "Not used at the table", and an attack, which
is held to the same, "Not made at the table". A menu left open on an ended part opens no list of
targets. A later part that never spends a slot is sent as before, as nothing is lost by it, and some
are made for the moment the spell ends.

**The small ones.** A held Enter presses a row's button once, not again and again (201), as the
menus and End turn have it; a stepper's button and a text box still repeat. An enchantment's switch
drawn anew follows the sheet, and takes nothing the game said before it was drawn (199). A use
refused for its targets says what is true of all three ways it can be: none chosen, one that can't
be picked, or too many (185).

Changed on 2026-12-26 to match the build: a held Enter presses nothing twice on the sheet itself,
nor turns a box, a switch or a row back, wherever it is; a plus or minus, in a dialog or a menu,
counts on. The switch also ends the enchantment that is on now, where it asked the game to end the
one that the game had named before.

### Out of touch with the app (211, and parts of 206)

- **A party's side panel** says "Reconnecting" beside "Primary party" or "Party" under its name,
  while its own question fails, as the party's page says it. The line has room on the narrowest
  phone, where the header's row has none; a screen reader hears it once, not at each try.
- **An open journal** says "Reconnecting" in place of "Up to date with Foundry", or "Synced", while
  its question fails.
- **A companion's tab** asks at once as its table is answered again, its waits started over, and
  gives up a question still hanging from before. So the header's "Reconnecting" goes with the
  table's, where it could stay half a minute.
- **A party hidden and shown again (206)** comes back by itself: a page or a panel told that the
  party isn't its to see goes on asking, seldom, and once as it's come back to.
- **An open journal's New note (206)** follows the party, where a hello changed who may see it: the
  page's question says whether the party was hidden as it last saw it, and the app compares that
  with what it has read anyway, at no more cost. What a page says of a hidden party goes by the
  party alone, not by its journal's last post too.

Changed on 2026-12-26 to match the build: a party's panel says "Reconnecting" in place of its kind,
as a phone's line has no room for both, and a journal's header keeps room for the longer of its two
words, so that nothing under either moves. A page or a panel whose party isn't its to see asks every
half minute. Its journal is read anew before any of it shows again, as notes may have been deleted
meanwhile. An open journal, as a companion's tab, is asked for at once as the page's own question is
answered again. And the tab's first question after that may take longer each time that its table has
come back since the tab was last answered, as on a slow line the table comes and goes, and would cut
each short.

### As the page loads, and the tests (167, 200, 164, 165, 166, 170 and 193)

- **The creatures' row (167)** is drawn as names by the server and turns to portraits once the
  page's code has measured it, which moves them under a finger. It keeps its room but isn't seen
  until the code runs, as Full screen's button already does; what stands below it doesn't move.
- **Wild Shape's bar (200)** says "Return" alone on a phone, the name for a screen reader only, so
  that a long name no longer makes the bar three times as tall. The dialog it opens still names
  them.
- **Tests:** 20 seconds for each unit test, not 5, and ten minutes for the one question that lasts a
  minute (170, 193); the titles that say the wrong way (165); the uses suite's world gets the reader
  of descriptions its siblings have (166); and the whole tree passes Prettier, the module's own
  generated fixture left out (164).

Changed on 2026-12-26 to match the build: CLAUDE.md, the owner's own rules, is left out of
Prettier's check too, not laid out anew. The row's pictures and initials leave a press to their
button, as one of them took the press with it where the other came in its place. And with text twice
as large, the button of Wild Shape's bar takes a line of its own, where it covered the form's words.

## Left out, and why

- The rest of 185, 200, 205 and 206, and 154, 173, 177, 198, 207 and 213: nobody at the table would
  notice, or not worth what they'd cost. 206's typed-dice switch and ask, 126, 196, 197, 202 and 212
  wait until after v1.0; 134, 162, 163, 186 and 208 to 210 for work in the same place.
- What a first release for groups the owner doesn't know would need besides, such as deleting an
  account: told to the owner on 2026-12-26, for a batch of its own if they want it.

## Order of work

Five parts side by side, each in a copy of its own: signing in and names; which kind of damage; the
sheet's rows; out of touch; and the page's load with the tests. Each is built with its tests first,
then tried by a second reader who didn't build it, then mended. They're joined, read as a whole, and
run whole: all of Jest, then all 152 end-to-end runs. Then the notes, and the owner is asked before
a pull request is opened. They were told the merge is better held until v0.64 has been played once,
so that a fault is easy to trace.

Changed on 2026-12-26 to match the build: "which kind of damage" and "the sheet's rows" were joined
first and mended as one, as they change the same files.

## To check at the table

Written with the build, into ROADMAP.md's v0.64 section, whose checks these join.

Changed on 2026-12-26 to match the build: they are its checks 9 to 17.
