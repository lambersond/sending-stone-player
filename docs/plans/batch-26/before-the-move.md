# Before the move: what one person can check, on dnd5e 5.3.3

For one evening alone, with Foundry open on a computer as the Gamemaster and a phone beside it, and
module 0.64.0 in. It picks from ROADMAP.md's checks of v0.62, v0.63 and v0.64 those that need no
second person, the most telling first, so that the evening can end after any of them. What works
here and not after the move is the move's doing, so the same list is gone through again then.

**Update Sending Stone alone to 0.64.0,** from its own page in the Bazaar or the way you have until
now. Leave Foundry, dnd5e, DAE and Midi-QOL as they are, lock the last three, each on its own page
there, and don't press "Update All": it would bring versions made for dnd5e 6 into a world on 5.3.3.

## First: a test character at a player's seat

What the game asks of a player is asked only at a player's seat, never at the Gamemaster's, and a
test character saves every player's slots.

1. In Foundry, duplicate a player's druid; the copy keeps its owner. Drop on it, from dnd5e's
   compendiums: Shield, the 2014 Sleep, the 2024 Mirror Image and Moonbeam, and a longsword. Prepare
   the four spells: from the phone the game casts none that isn't prepared. Give it a long rest.
2. In Sending Stone's settings, on the campaign's Players tab, press Add characters, add it, and
   save. Under General, see that Chat messages is ticked.
3. On the phone, open the campaign's invite link and choose it. Keep its page open.

Leave the character there until the evening after the move, then take it off again.

## The checks, in this order

1. **Shield with a 2nd-level slot, cast in Foundry, with Midi-QOL on.** Then this in the console
   (F12), which only reads the newest message:

   ```
   (m => [m.type, m.system.scaling, m.getAssociatedActor()?.name,
     m.getAssociatedActivity()?.item.name])(game.messages.contents.at(-1))
   ```

   It should print `usage`, 1, the character's name and `Shield`. If it prints anything else, cast
   it once more and run it again. If it's wrong twice, note what it printed: then one change of
   v0.64 comes out again, in a 0.64.1. Update to that one then, and it's the one that the way back
   rests on. **After the move** the first word may be another, for a card of Midi-QOL's own; if one
   of the other three is wrong there, note it, as that's for a 0.65.1.

2. **An attack from the phone, at one target.** Hit or Miss comes on the phone, then Roll damage
   within a second or two. Roll it: the target's hit points go down once. Attack again, and press
   Damage on the card **in Foundry** instead: on the phone, Roll damage gives way to "damage rolled
   in the game".
3. **Moonbeam with a 3rd-level slot, from the phone,** at a target. Roll its damage. Its closed row
   then has Damage again, 3d10: press it twice. Two rolls, and no slot spent.
4. **What the game asks, while the character still concentrates.** A monster's save spell cast in
   Foundry at the character: the save is asked on the phone, and Midi-QOL goes on with its answer.
   Then hurt the character: the concentration check is asked on the phone. Failed, Damage again goes
   from Moonbeam's row.
5. **Dice whose number is worked out.** Sleep with a 2nd-level slot: a second or so later its number
   says 5d8 + 2d8. Then Mirror Image: 3d6kh.
6. **Wild Shape, and back.** On the phone the bar over the tabs says Return, and its question says
   by name whom the druid returns to. Hit points and slots are as before.
7. **The constant companion's one tab,** at the Gamemaster's seat of the character that has it, with
   an older token of it on another scene. Use what summons it: one tab, its pin on the new token.
   Delete the new one in Foundry: the pin goes back to the old.
8. **A number alone.** With "Damage on its own" on, in the cog, tap an Unarmed Strike's number: the
   tray says that it went to the table "on its own", and Foundry has a damage card of it.
9. **The settings window.** Sending Stone's settings, Player actions: each setting as you had it. Of
   what step 1 of [the move](the-move.md) asks for, the photographs can be taken now: every tab of
   it, Midi-QOL's and DAE's settings, Manage Modules with every version, and the app's Foundry
   settings. The app's counts and each character's numbers are for the day itself, as every session
   changes them.

With time left: the first line of [`midi-qol.md`](midi-qol.md), "The two lines", in the console,
which only reads. On today's Midi-QOL it should end in `missing: nothing`: then the line itself is
right, and after the move it can be believed. Then Foundry loaded again in the middle of play
(v0.64's check 3), which kind of damage (its 9), and dice in a spell's text (v0.63's 2).

**Not alone, or not in one evening:** v0.64's checks 2, 5, 6, 7, 8, 13 and 17 need players, several
devices, or days.
