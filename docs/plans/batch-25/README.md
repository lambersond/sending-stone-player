# Batch 25: the fixes that take both the app and the module

Set on 2026-12-27 (Eastern), on the owner's word, "Then start planning out the work for tomorrow",
to be built from Monday, 2026-12-28. It holds the leftovers that players would notice and that the
app can't mend alone, with small ones in the same files, and it gives v0.64 its module release,
0.64.0.

Its four parts were each planned against the code (the app at 02ab76a; the module at 706724f, whose
scripts are v0.63.0's), built as a throwaway and run on 2026-12-27, and read by a second reader who
tried to prove them wrong. A third then joined the four and ran them together. What they found is in
what follows.

Code is cited as path:line in the repository its root names: `scripts/`, `test/` and `PROTOCOL.md`
are the module's (fvtt-sending-stone); `src/`, `e2e/`, `docs/`, `ROADMAP.md` and `CHANGELOG.md` the
app's.

Changed on 2026-12-29, after the merge: both pull requests were merged that morning (Eastern), the
module's at 0c7ec42 and the app's at 0f40c4f, and module v0.64.0 was tagged and released right
after. This plan's text is kept: its `v0.64.0-rc` reads as v0.64.0 in CHANGELOG.md, dated
2026-12-29, and ROADMAP.md's v0.64 as released. What the line in Foundry's console printed isn't
written down yet; if it says otherwise, 197 comes out again in a 0.64.1.

## The items

In the order their players meet them:

1. **214, damage that Foundry has rolled already.** Someone presses Damage or Healing on a hit's or
   a spell's card in Foundry; the app goes on offering it, and pressed there it's rolled at the
   table a second time.
2. **196, dice whose number is worked out,** as the 2024 Mirror Image's one d6 for each image: shown
   with their sum in brackets, and nothing happens when they're tapped. And **197, a spell's own
   dice at the level it was cast at,** as the 2014 Sleep's.
3. **202, damage or healing that is a number alone,** as an Unarmed Strike's: rolled in the app
   alone, though a switch says that damage goes to the game.
4. **203, the last second of a held spell:** its free later roll, pressed just as the concentration
   ends in Foundry, still casts the spell anew, for a slot.
5. **The small ones:** a new note kept twice (one part of **218**); two quick taps on a creature's
   picture (**217**); five of batch 24's leftovers (**216**); words that are hard to read under the
   pointer (**215**); two sentences of the module's documents (**210**); and what a test of the
   module's claims (**163**).

## What the owner decided

- **The batch and its day.** On 2026-12-27: "I don't want to start anything today, but we can plan
  something to begin tomorrow", and then "Let's update the roadmap so that v1.0.0 is with dnd5e 6.
  Let's also add bastion support to the roadmap. Then start planning out the work for tomorrow." So
  dnd5e 6 is batch 26, and only what comes free is done for it here: one line of 214's and what 196
  does for damage.
- **Standing.** Nothing is decided by a spell's or a feature's name: "we want to be as agnostic as
  possible so that people can use homebrew or third-party spells and not run into issues". No module
  is tagged with nothing in it: 0.64.0 holds 214, 196, 197 and 203.

## What the owner answered

Three things were put to them on 2026-12-27, and answered on 2026-12-28:

1. **One line in Foundry's console, which only reads the chat log,** to see that a use leaves
   dnd5e's own card with Midi-QOL on. They run it before the module is tagged, when they are in
   Foundry anyway. So 196 and 197 are both built. If the line says otherwise, 197 comes out again,
   and a roll that reads its spell's level stays as it is today. The line, what it should print and
   what comes out are in [`worked-out-dice.md`](worked-out-dice.md), "What only the owner's Foundry
   can show"; it was changed on 2026-12-28, once this was answered, so that no old card can answer
   it.
2. **When it goes live.** "We can push the updates whenever." So nothing waits for an evening, and
   batch 26, dnd5e 6, is planned right after this one.
3. **Whether Foundry is ever open twice under their own Gamemaster login** (item 212). "That is not
   possible when you log in with an account." So 212 leaves the list, not built.

Three more were settled without asking, as the code or an earlier word answers them. Each can still
be changed:

- The Gamemaster's private or blind roll from a hit's card is that hit's damage (214). The player is
  told only that it was already rolled, with no number.
- Sleep's dice keep the slot it was cast with until the character uses anything else or rests, or
  its card is deleted (197).
- 202 is built though only those who turned one of its two switches on will notice, as it makes the
  words beside both switches true.

## How each is built

### Damage rolled in Foundry already (214)

Its plan is [`rolled-in-foundry.md`](rolled-in-foundry.md). It has two parts, each of use without
the other.

- **The module turns the second roll down.** As the app's roll comes, it looks in the chat for
  damage or healing rolled from that use's card, by the card's own activity, before any other attack
  from it. Found, the app's isn't made, and the player reads "it was already rolled in the game".
  It's read as the player presses, so nothing is missed while the Gamemaster's page loads again, and
  a roll deleted before then doesn't count. With Midi-QOL on, the module does so today.
- **The page stops offering it,** a second or so after the roll, with "damage rolled in the game" in
  place of the button: on the row, the tray, the toast and a companion's tab. It learns of the roll
  from the chat it already gets, so this part needs Chat messages turned on in the module's
  settings, which it isn't by default. Elsewhere the player meets only the refusal.

Changed on 2026-12-28 to match the build: a companion's tab has no such button to lose, only its dot
and ", damage to roll".

### Dice whose number is worked out (196 and 197)

Their plan is [`worked-out-dice.md`](worked-out-dice.md). Both are the module's alone, and an app
from before v0.64.0 shows and rolls what they send.

- **196:** the module works the number out before anyone counts the dice, so Mirror Image's row says
  `3d6kh` with three images and `2d6kh` with two, and can be rolled. A number that is itself rolled,
  as `(1d4)d6`, stays as it is. Under dnd5e 6 it's also what lets a player roll damage written so,
  as the 2024 True Strike's. Such dice in a description stay text, as today.
- **197:** a spell's own dice that follow its slot take the level from the card of the character's
  newest use, so Sleep cast with a 2nd-level slot reads `5d8 + 2d8` on the sheet, as on its card. It
  comes with 196, or not at all: with 196 alone the sheet would offer that Sleep two dice short.

### A held spell's last second, and a number alone (203 and 202)

Their plan is [`held-and-numbers.md`](held-and-numbers.md).

- **203:** the app says with such a roll that it counts on the spell being held, and the module
  turns it down where the concentration has ended: nothing is spent, posted, begun or ended, and the
  player reads "that concentration has already ended". The app's own server looks as well, which
  helps a game still on module 0.61.0 to 0.63.0 for all but the last half second to a second.
- **202:** the app alone, for a game with module 0.63.0 or newer, which can make such a roll
  already. A number alone goes to the game wherever dice would.

Changed on 2026-12-28 to match the build: the player reads "that concentration has ended", as with
"already" in it a toast on a phone 320 pixels wide lost the last word (203).

### The small ones

Their plan is [`small-ones.md`](small-ones.md). All but the last two are the app's alone.

- **A new note kept twice (218):** the page gives each new note its id, so that a Save pressed again
  after a lost answer can't keep a second one.
- **Two quick taps (217):** the second is no longer taken where the picture under the finger has
  moved.
- **Batch 24's leftovers (216):** a held Enter on the dice tray's Roll rolls once; "Ask the table"
  says why it didn't; the 1d8 in Sorcerous Burst's text does what its number does; a spell's menu no
  longer offers to cast with maximum damage while its damage is still owed; and three pages lose
  their second main landmark.
- **Hard to read (215):** Cast, Use, a check's button, an enchantment's End and an attack's bonus
  keep their tint under the pointer and get a ring, as damage's buttons have since batch 24.
- **210 and 163:** the module's words, true again.

Changed on 2026-12-28 to match the build: the same rule guards the sheet's tabs, which slide along
on a phone as one is chosen (217). A note saved, then edited before Foundry had made it, was refused
too, however often it was saved: the server now knows such a note as the one the page saw (218). And
while damage is owed, the menu of the row's number and its "Modify damage…" show the dice that are
owed, not the row's own, and the number of a spell cast with the last slot rolls them first, though
Cast is turned off with no slots left, also once it's let go (216). Damage that the game can't find
any more is turned down once, and not offered again (216).

## Left out, and why

- **205:** closed. The module's own harness holds both of the checks it asks of the browser's.
- **The rest of 218,** such as buttons that are off while what they sent is on its way: none is
  worth its lines, and one isn't so, as [`small-ones.md`](small-ones.md) says.
- **Links in descriptions whose number is worked out (196):** a page left open could roll another
  link's dice, and Mirror Image's open text would go on offering images that are gone.
- **212:** the owner's Gamemaster can't be signed in twice, so it doesn't come up at their table.
- **If the week runs short,** first the note kept twice, which is built last for that, then
  Sorcerous Burst's text.

## What the try showed

All four parts were joined, with the second readers' changes, about 170 lines in the module's
scripts and 500 in the app, tests aside. Types, lint and the module's guard of its layers were
clean. Of the app's 13,485 unit tests, 14 failed, each for a reason these plans name: a wording, a
count or an old rule that the change replaces. Of the module's 148 runs, 5 failed, on a new format
number and on the links left out, and pass once mended. In the browser, the suites nearest to the
changes passed with both sides new, and with today's module (0.63.0) and older ones under the new
app.

Not run: a real Foundry, the real Midi-QOL, and the other browser suites on the joined pair. The
whole run is part of the build.

## Order of work

- **Four parts side by side,** each in a copy of its own, with its tests first: 214; then 203, 202
  and 216's menu, in that order, as they share files; 196 with the test dice that every suite
  throws, then 197; and the small ones, with the note last, in a commit of its own.
- **Each is read by someone who didn't build it,** who breaks the code on purpose to prove that its
  tests catch what they claim, then mended until nothing is left that has to change.
- **The module is joined first** and all 148 of its runs made; then the app, with types, lint and
  all of Jest.
- **One whole browser run on the joined pair,** with one run added: the new app with module 0.63.0,
  which is what the table has between the two releases (153 runs, from 152).
- **The documents,** both projects', by one hand after the join, as four of these changes meet in
  one spot of PROTOCOL.md. Then a last reader holds them against the build.
- **Pull requests** are opened on the owner's word.

## The release

- **The app first,** then the module's pull request, and then, once the console line above has been
  run, the owner's tag, `v0.64.0`. Neither side waits for the other: each says what it reads before
  the other uses it, so the app can be live for days before the module is.
- **After the tag,** the module is updated in Foundry and Foundry loaded again. 202 begins the first
  time Foundry is loaded after the app's part is live, even with 0.63.0.
- **Pages left open** go on as they were, and are loaded again once for what's new. No column of the
  database changes.
- **Going back:** the module can go back alone at any time. An app put back refuses a held spell's
  later roll and a new note from a page of this version, the note's text kept, until that page is
  loaded again.
- **`v0.64.0-rc` becomes v0.64.0** in CHANGELOG.md, with its date, and in ROADMAP.md.

## To check at the table

Written with the build, into ROADMAP.md's v0.64 section, whose first evening has 17 already, so at
most four more:

- A hit whose damage the Gamemaster rolls from its card in Foundry, as the table plays, with
  Midi-QOL on, and once with it off.
- An Unarmed Strike's number with "Damage on its own" on; and with "Turn off Cast with no slots
  left" on instead, Aid's 5 with no slot left.
- Mirror Image with three images, then two; and Sleep cast with a 2nd-level slot, looked at again
  after the Gamemaster's page is loaded again, and after a rest.
- A new note saved where the signal comes and goes, and one that ends in a space.

A held spell's last second joins the check that's there (11).
