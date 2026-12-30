# Batch 26: dnd5e 6.1, released as v0.65.0

Set on 2026-12-29 (Eastern), on the owner's word, "Plan out the 6.1 work", and built from that
evening on, on their word too: "start batch 26 when the plan is ready". It takes Sending Stone, the
app and the module, to dnd5e 6.1, with DAE and Midi-QOL's versions for it, and leaves dnd5e 5
behind.

Its parts were each read against the code (the app at 06800db; the module at 0c7ec42, v0.64.0) and
dnd5e 6.1.2's own, by one reader and then a second who tried to prove the first wrong; then
designed, built as a throwaway, run, and doubted again. What they found is in what follows.

Code is cited as path:line in the repository its root names: `scripts/`, `test/` and `PROTOCOL.md`
are the module's (fvtt-sending-stone); `src/`, `e2e/`, `docs/`, `ROADMAP.md` and `CHANGELOG.md` the
app's. dnd5e's own files are named as such.

## What the owner said

On 2026-12-29: "After we migrate to dnd 6.x we will no longer support 5.x. [...] it will only be
publicly available after moving to 6.x. At some point 6.x we will go to 1.0 on each and then have
the ability for folks to fork at the tag to run it at older versions."

So:

- **v0.65.0 runs on dnd5e 6.1 and later alone,** and v0.64.0 is the last for dnd5e 5. This isn't
  v1.0: that comes later on dnd5e 6, on the owner's word. (On 2026-12-27 v1.0 was to come with this
  batch.)
- **Both projects are tagged from here on.** The module has its tags already; the app gets
  `v0.64.0`, on what's live today, and then its own with each release.
- **Bastions** wait: nothing of them is planned here. What the owner said the same day of what
  they're to be is in ROADMAP.md, under v1.x.

Standing since batch 20: nothing is decided by a spell's or a feature's name.

## What's wrong today on dnd5e 6.1

Most of what the app does works there already. On dnd5e 6.1.2's own code, today's module read 60 of
dnd5e's own characters and 695 of its creatures with no error, and made some 70 of the app's
commands. What a table would meet, the most telling first:

1. **Nobody is asked in the app** for a save, a concentration check or the Gamemaster's own request.
   dnd5e 6 keeps a card's buttons in the message's data, and the module looks for them in its text.
   Whoever saves in the app anyway is offered the full damage. (219)
2. **Midi-QOL's cards say less, or too much.** Its card is of a new kind on dnd5e 6. By its public
   notes the app then no longer says who was hit and who saved, and may show players a roll that the
   Gamemaster hides. Nobody here has seen a real one. (New.)
3. **What players can't see in Foundry leaves it:** what Midi-QOL notes of each creature, and a
   description that the Gamemaster conceals, would be kept in the app's database, though no page
   shows them. (New.)
4. **Whoever types their own dice** isn't asked for Bless's d4, nor for the dice that an item rolls
   later; a description's damage and "Ask the table" stay in the app; an item's own check can't be
   rolled; and dishes do nothing. All five were turned off on dnd5e 6 until now. (219 and 220)
5. **Numbers that are quietly wrong:** an attack rolled with another ability than its damage;
   without Midi-QOL, a special arrow that adds nothing. (219, and new)
6. **Small ones:** a Circle of the Moon druid without the circle's numbers; the second of two alike
   companions' initiative thrown away; a druid still Unconscious after they were healed (134); a
   death save that doesn't say how it ended; "From Save" for an effect that came from a spell.

And the reason that no test had shown any of it: the module's tests post dnd5e 5's cards even when
they say dnd5e 6 (186), on 6.0.5 (209), and of the app's browser suites two in three have never run
on dnd5e 6 at all.

## The parts

Each has a chapter: what the table has, what changes and where, the tests, what was tried, and what
to press in a real Foundry afterwards.

1. [`ground.md`](ground.md), **the module's own tests on dnd5e 6.1.2.** The tests' messages are made
   by dnd5e's own code from here on, so that a coming dnd5e shows its changes by itself. And the
   module names dnd5e 6.1 as what it needs: on an older one it sends nothing and tells the
   Gamemaster what to do.
2. [`asks.md`](asks.md), **what dnd5e's own cards ask and say.** The app asks again for a monster's
   save, for a save that the Gamemaster asks the table for, and for concentration after damage, and
   Foundry offers half its damage for whoever saved. The chat says what was asked, how a death save
   ended, and what an item with nothing to use says. And what players can't see in Foundry isn't
   sent.
3. [`rolls.md`](rolls.md), **what players roll from the app, and what was turned off on dnd5e 6.**
   The right ability for an attack, a special arrow's dice, a critical hit that can be changed
   whatever its dice; Bless's d4 and an item's later dice asked of whoever types; a description's
   damage and "Ask the table"; an item's own check; dishes.
4. [`midi-qol.md`](midi-qol.md), **Midi-QOL 14.7, and the small ones of the move.** Hit, Miss, Saved
   and Failed in the app's chat, and no number of a roll that's hidden. Then the small ones: Wild
   Shape and exhaustion, the Circle of the Moon, two wolves alike, a wrong armor class in the lists
   of creatures to choose from, what dnd5e hides on its own sheet. And a line for Foundry's console
   that looks in a minute for what the module needs most of Midi-QOL, with a second for where the
   phone stays silent.
5. [`browser.md`](browser.md), **the app's browser suites on dnd5e 6.1.2,** 83 runs in place of 153,
   and today's suites once more over the pair of the hour between.

## The owner's move

[`the-move.md`](the-move.md) has it step by step, with the way back; and
[`before-the-move.md`](before-the-move.md) what one person can check on dnd5e 5.3.3 first.

## The hour between

The app is one for every table, and live as soon as it's merged; the owner's world goes on with
module 0.64.0 on dnd5e 5.3.3 until they move it, and again if they go back. So the new app must do
for that pair all that today's does. [`browser.md`](browser.md) says how that is held: today's own
browser suites, as they are, over the new app with module 0.64.0 on dnd5e 5.3.3, before the app is
merged. The app changes in about 50 lines; the 14 runs that reach them are made in any case, and all
83 once where the machine has nothing else to do. An older module than 0.64.0, or an older app,
needs nothing.

## Left out, and why

Measured by three questions: does it work on dnd5e 5.3.3 today, does it stop on 6.1.2, and would a
table meet it? What fails one of them waits. One exception goes in: a save's own bonus, new in dnd5e
6 and on none of its items. It's eight lines, and without them homebrew's save would be quietly
lower from the phone than in Foundry.

- **New in dnd5e 6, and in none of its own items:** a bonus for one kind of damage alone, which
  follows the kind last rolled; a die that a new bonus rule adds, or an effect puts on the attacks
  of one ability; dnd5e 6's own forms, which only monsters have; Teleport on a feature or an item
  (spells that teleport work).
- **Advantage that a character's own effects give** on every attack or save at once: the roll is
  right, but a player who types their dice sees Foundry throw the second d20. dnd5e 6.1 ships
  ready-made effects for it, so it's the first thing to take up afterwards.
- **The same on 5.3.3:** a later part of a spell that has ended, used on purpose, ends the spell
  held now, as Foundry's own card does; what damage on its own says of itself isn't on Foundry's
  card.
- **A critical hit of a description's damage** of two kinds, or under _Powerful Critical_ of a
  weapon that adds dice on one: the item's own row still has it.
- **A party's own request,** which nobody is asked for on 5.3.3 either.
- **A guard against a copy of the world** speaking for the real table: words for now.

## Before v1.0

Not in this batch, but for the list, as the first public release is made for people who don't know
the project:

- **What's still read for dnd5e 5** in the sheets, Wild Shape and measured templates, and the app's
  and the module's ways for versions older than v0.64.0. On dnd5e 6.1 these are ways that aren't
  taken, and do no harm.
- **A license** in both repositories, or nobody may run a copy of either; and a page on running
  one's own app: what it needs, and that it takes only games on The Forge.
- **The table's own evenings on dnd5e 6.1.**

## Order of work

The module's own tests go first and alone: until they post dnd5e 6's own cards, no other part can
show that it works. The build starts from the throwaways as they're joined, cut into commits by
part; the times are from whoever planned each part and tried it.

1. **[The module's own tests](ground.md),** an hour and a half, and in the same change the app's
   [browser suites](browser.md) as they're turned already, since they take dnd5e's version from the
   module.
2. **Side by side,** each in a copy of its own and with a second reader: [what's asked and
   said](asks.md), [what's rolled](rolls.md), and [the small ones](midi-qol.md). An hour and a half
   to two hours.
3. **[Midi-QOL](midi-qol.md),** over those joined, an hour.
4. **All of it joined, and run whole:** the module's 112 runs (10 minutes), the app's types, lint
   and Jest (6), and the 83 browser runs on three lanes (60). Over the joined throwaways all of it
   was run on 2026-12-29: the module's 112 pass, and so do the app's 13,548 tests; of the browser
   runs 81 passed at the first go. The two others, typed dice with Midi-QOL and without, were
   stopped by the suite's own set-up, and pass since that's mended.
5. **The documents of both projects, by one hand,** beside the browser runs: the module's README.md,
   with a part on moving a world to dnd5e 6, PROTOCOL.md and CLAUDE.md; the app's README.md,
   CHANGELOG.md, ROADMAP.md, and the first step of "Connect your game".
6. **Readers of the whole,** one of them for what players may see and one for the old pair. What
   they find is mended, each with a test of its own.
7. **The old pair's runs,** and the answer of [the check on v0.64.0](before-the-move.md) taken in.
8. **Everything once more,** on the two commits that are to be merged. (The last runs went before
   that check was made: its answer changes nothing in 0.65.0 but, where a 0.64.1 comes, the number
   that is named as the last for dnd5e 5.)

**Ten to thirteen hours in all,** from the owner's word to two pull requests that are ready to be
opened. That rests on the throwaways, which were timed as they were built, on runs that were
measured, and on the two batches before, which took fifteen hours and thirteen. A module 0.64.1,
should the check on v0.64.0 call for one, adds about two.

**How it went (added on 2026-12-30).** It was built on the evening of 2026-12-29, the parts side by
side, and joined. Five readers then tried to break the whole, each in one way; two of them looked
again at what was mended, and one a third time. They found 33 things, none of them one to hold it
back for: 27 are mended, and the other six, all older than the batch, are in ROADMAP.md, items 234
to 236. Nine more, in four rounds, held both projects' documents against the code, and walked
through the release and the move: what they found is corrected, above all which backup the way back
needs, and how to see which world came back. What the last runs said, and of which commits, is in
CHANGELOG.md, under v0.65.0's Maintenance.

**A small 0.65.1 in the days after the move is likely,** and no failure of the plan: nobody here has
seen Midi-QOL's real card. It would be one script of the module and an hour or two.

## The release

Each step on the owner's word.

1. **The app first,** once [the check on v0.64.0](before-the-move.md) is done, the first of that
   list. It works with both modules, so its pull request is merged first, and it's live at once.
   There's nothing to do in the database. A Gamemaster's page left open from before has to be loaded
   again once.
2. **Then the module,** merged; and **tagged v0.65.0 on the day of the move,** before the world is
   touched. From the tag on Foundry offers it to every world. On dnd5e 5 Foundry keeps it off, by its
   own pages; where it's loaded all the same, it does nothing but say what it needs.
3. **A 0.64.1,** if there has to be one, is made from v0.64.0 and tagged before 0.65.0, as Foundry
   follows whichever release is the latest. From then on it's the last for dnd5e 5, wherever 0.64.0
   is named. 0.65.0 keeps the change that a 0.64.1 would take out (item 197), as it reads Midi-QOL's
   own cards as well.
4. **The app's own tags:** `v0.64.0` on 0f40c4f, which is what's live today, and `v0.65.0` on what's
   merged. Both are set after the merge.
5. **The world is moved after both,** whenever it suits the owner: [the move](the-move.md).

## To check at the table

After [the move](the-move.md), before anyone plays, the most telling first. The Gamemaster's
computer and one phone are enough, with the test character of [before the move](before-the-move.md)
at a player's seat. Give it Ice Knife, prepared, and a dagger; give its player two wolves, their
tokens named apart; and have a creature at hand that can cast Bless. Each part's chapter has more,
for whoever has time.

1. **An attack from the phone,** with Midi-QOL on: Hit or Miss comes in the chat, Roll damage within
   a second or two, and once it's rolled the target's hit points go down once.
2. **A hidden roll.** _GM Attack Roll Display_ to "Hidden", and a monster attacks: the phone's chat
   shows no number of it. Then choose a skill under _Which skill checks are rolled blind_, set
   _Blind roll display_ to "Obscured (card shown, result ??)", and roll that skill in Foundry: where
   a player's own window, as in 5, shows "??", the phone shows no number either. Then set all three
   back.
3. **A monster's save spell** at the test character: the phone asks once, not twice. Answered there,
   Midi-QOL goes on, and the chat says Saved or Failed. Then a monster whose bite asks a save as
   well, until it misses: the chat says Miss, and of nobody that they failed. In Foundry's chat,
   too, the save made on the phone has Sending Stone's mark, on a card of its own or on the spell's.
4. **Concentration.** Hurt the character while it concentrates: the phone asks once and names the
   spell; failed, the spell ends. Then press the request icon beside a save's link in a journal: the
   phone is asked for that too.
5. **A player's own Foundry.** In a private window, as the character's player, attack until there's
   been a hit and a miss: the app's chat says both.
6. **Typed dice.** With the player typing their own, cast Bless on them, then attack, then cast Ice
   Knife: the phone asks for Bless's d4, and later for Ice Knife's own dice.
7. **The right ability.** In Foundry, attack once with the dagger, by the other of its two
   abilities; then attack with it from the phone: the attack and its damage have the sheet's
   numbers.
8. **A description.** Tap "2d6 fire" in one: a damage card with its tray stands in Foundry. Then Ask
   the table for a description's save: its card stands there too, the chat says what was asked, and
   no phone is asked.
9. **A druid's exhaustion,** with dnd5e's _Auto-Apply Downed_ on "Always". One with a level of it
   gains another as a beast, drops to 0 hit points in a fight and comes back: two levels. Once
   healed, awake; after a long rest, one level. Then set _Auto-Apply Downed_ back.
10. **A dish and two wolves.** Where the table has the Magical Recipe Book, serve the character a
    dish and press Apply… on its card in Foundry: its effect is on the sheet at once. Then, before a
    fight begins, the two wolves: each rolls an initiative of its own, and a save made on the phone
    for one of them is told under its token's name.

**What only the move itself can show,** and what to do meanwhile where it isn't so:

- **Whether Midi-QOL's card is as its author describes it.** If not, the app's chat lacks Hit, Miss,
  Saved or Failed, and the table can play on.
- **Whether an attack comes to its damage,** and whether Midi-QOL goes on with a save made on the
  phone. If not: the damage by hand, from Foundry's card; and _Auto check Saves_ to Off, so that
  dnd5e's own card asks the phone.
- **Whether a roll shown as "??" is still marked as it was.** If not, its number reaches the phones,
  as it does today: set _Blind roll display_ to "Hidden", which is held back either way.
- **What the migration does to this very world:** homebrew, and numbers that drop until an item is
  used. The numbers written down before show it.
