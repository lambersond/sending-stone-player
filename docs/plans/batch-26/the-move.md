# The move: a world goes from dnd5e 5.3.3 to 6.1

For the Gamemaster who moves the world, at home, once app and module v0.65.0 are out. It rests on
the public pages of Foundry, The Forge, dnd5e, DAE and Midi-QOL, read on 2026-12-29 (they're named
at the end), and on dnd5e 6.1.2's own migration, read and partly run against what the module keeps.
Nobody has made this move with Sending Stone yet: where something can only be seen in a real
Foundry, it says so.

The app takes only games on The Forge, so the steps are The Forge's. Its pages were written over
several years, so a button may be named a little differently by now.

## In short

- **It's one direction.** A world that dnd5e 6 has opened must not be opened by dnd5e 5 again. The
  way back is a backup, so the backup is the one step that can't be left out.
- **It's all or nothing.** DAE's and Midi-QOL's versions for dnd5e 6 don't run on dnd5e 5, and
  today's don't run on dnd5e 6. dnd5e, DAE and Midi-QOL go together, in that order, and Sending
  Stone comes last.
- **Never press "Update All",** before the move or after it. It can put any one of them into the
  world alone. If it was pressed, don't open the world until each is back at its version of today.
- **It can stop halfway once:** Foundry itself can be updated on another day, with everything else
  as it is, and the table can play on that. Then back up again before the rest: going back goes to
  that backup, and what was played after it is gone.
- **Nothing that Sending Stone or the app keeps is harmed** by dnd5e's migration, as far as reading
  and trying it goes: characters, notes, companions, favorites, and what Wild Shape keeps to come
  back from. dnd5e itself changes a few numbers, though (step 5): write them down before.
- **The players do nothing,** but stay out of Foundry from step 1 until you tell them. A page of the
  app left open on a phone goes on through it all, and says "Offline" while Sending Stone is off.
- **Every dnd5e world on the same Forge account moves with it,** as they share one installation:
  steps 1, 2 and 4, and the way back, are for each of them. If one has to stay on 5.3.3, give it an
  account of its own first, or wait.
- **A module of your own that holds compendiums,** if you have one, moves too: dnd5e 6 rewrites them
  as it moves a world that has the module on, and they aren't in the world's backup. So export it in
  step 2 as well ("Export Compendium Modules"), and leave it on in step 4. Going back, after a trial
  on a copy too, put it back from that export, with "Summon Import Wizard".

## What goes in

|               | today                  | then    | its address                            |
| ------------- | ---------------------- | ------- | -------------------------------------- |
| Foundry       | whatever the game runs | 14.371  | The Forge's own list of versions       |
| dnd5e         | 5.3.3                  | 6.1.2   | the Bazaar                             |
| DAE           | 14.0.23                | 14.6.14 | the Bazaar, or the first address below |
| Midi-QOL      | 14.0.21                | 14.7.5  | the Bazaar, or the second              |
| Sending Stone | 0.64.0                 | 0.65.0  | the Bazaar, or the third               |

```
https://github.com/tposney/dae/releases/download/v14.6.14/module.json
https://github.com/tposney/midi-qol/releases/download/v14.7.5/module.json
https://github.com/lambersond/fvtt-sending-stone/releases/download/v0.65.0/module.json
```

"Today" is the last version of each for dnd5e 5; what the world runs may be older. DAE's page says
that its first version for dnd5e 6 had to be installed by its address, and nothing of the later
ones. Where the Bazaar offers only an older one, use "Install From Manifest" with the address, with
the switch "Install from the Bazaar if the package is found" **off**, so that the address decides.
(The Forge's own pages don't explain that switch; a guide by someone else names it.) Whatever way it
went in, what counts is the version that Manage Modules says.

**If one of them has moved on by the day,** choose the version in the table all the same, under
"Select version to install" on its page. A newer 6.1 of dnd5e will most likely do too, but nobody
has tried it; 6.2 only once DAE, Midi-QOL and Sending Stone each say that they run on it. Of
Midi-QOL a newer 14.7 is fine; 14.8 isn't yet: it drops what the module uses to let an area spell go
on, and the old marks on its cards.

## Until the day

- Update Sending Stone, alone, to 0.64.0: it's what the way back rests on. Then, in the Bazaar, on
  each one's own page, lock dnd5e, DAE, Midi-QOL and Sending Stone to the version they have. If
  Sending Stone has no page of its own there, it can't be locked: leave its Update alone.
- Sending Stone's 0.65.0 is best tagged on the day itself, before the world is touched. Wait until
  its [release page](https://github.com/lambersond/fvtt-sending-stone/releases) lists `module.json`
  and `module.zip`, a few minutes at most: without them there's nothing to install in step 8. From
  the tag on it's offered to every world. On dnd5e 5 Foundry keeps it off, by its own pages; where
  it's loaded all the same, it does nothing but say that it needs 6.1.
- Go down the world's Manage Modules, and look up on its page each other module that's made for
  dnd5e: does it have a version for dnd5e 6.1? One that doesn't stays off after the move. If the
  table can't do without it, wait for it: this is the likeliest reason to put the day off, and it's
  known beforehand.
- See that the account has room: "View Data Storage" on the My Foundry page says how much is left.
  dnd5e 6 writes much of the world anew, and a copy to try the move on takes the world's size once
  more. Over its limit The Forge starts no game at all.
- Keep the game private while its Foundry is older than 14.371, as [The Forge asks][f6]: older ones
  don't get that version's security fix.

## The steps

Each ends with what to see before going on. If it isn't so, stop there.

**To stop the game, close every tab that has it open, the players' too, and then stop the server**
from The Forge's own page. An open tab starts it again, and a world that's open while it's backed up
or put back may not come through whole. Stop it too whenever you leave before the end: a player's
visit starts one that's only idle.

1. **Quiet the world.** Everyone out, until step 10 is done. End every Wild Shape, concentration,
   fight and one-off summons; take off conditions and exhaustion that aren't meant to stay. Write
   down the version of Foundry, of dnd5e and of every module; how many characters, companions and
   notes the app shows; and of each character its armor class, speed, hit points and which effects
   are on. Photograph the settings windows of Midi-QOL, DAE and Sending Stone.

   _See:_ the app's Combat is empty, and nothing in it says that it's waiting.

2. **Stop the game, and back up twice.** On the My Foundry page, "Export Worlds" (with the Game
   Manager, the world and then "Export World"); download the zip, and name it "before dnd5e 6". If
   your tier is World Builder or higher, a Save Point too, of the same name. Pictures and sounds
   aren't in either, and the move doesn't touch them.

   _See:_ the zip opens on the computer and has the world in it, a `world.json` and a `data` folder
   if it's in Foundry's own layout. Without a backup, don't go on.

3. **Foundry 14.371, all else as it is.** With the game stopped, on the My Foundry page, "Foundry
   VTT Server Version" at the bottom, then "Save Changes" (with the Game Manager, "Select the
   default Foundry VTT Version for your games"). This step can be done days before. **If anybody
   plays after it, do steps 1 and 2 again on the day.**

   _See:_ the world opens, and one attack from the phone lands. If not, stop the game, set the
   version back, and put the world back from step 2's backup, as under "Going back": The Forge calls
   that a must once a newer Foundry has opened it.

4. **Turn the modules off.** First see that Sending Stone's 0.65.0 is there to install. Then, in the
   world, Manage Modules: untick Sending Stone, Midi-QOL, DAE and everything else made for dnd5e.
   Their settings stay. With Sending Stone off, the old chat that dnd5e is about to rewrite isn't
   sent to the app again.

   _See:_ the world loads without them, and within two minutes the app says "Offline".

5. **dnd5e 6.1.2, alone.** From here on the backup is the only way back: **if anybody has played
   since you made it, begin again at step 1.** Stop the game, unlock dnd5e, choose 6.1.2 on its page
   and install it, and nothing else. Open the world as the only one there, as the Gamemaster, and
   touch nothing until the notice says that the migration is complete.

   _See:_ that notice isn't in the color of a warning, and the browser's console (F12) has no
   "Failed dnd5e system migration". Open a caster, a druid, a character with a companion, an item of
   your own making and a journal: they look right. If something failed, photograph it and stop: the
   way back is still short.

   Then hold each character against the numbers of step 1, and once more after step 7, as what DAE
   or another module adds is missing until it's on. **A number that dropped is most likely dnd5e's
   own doing:** from 6.1 on, an effect that one of its item's activities puts on somebody no longer
   works by itself. A warlock with Armor of Shadows goes from armor class 15 to 12, tried on dnd5e's
   own characters, until the item is used and its effect put on from the card. Boots of Speed and
   the Potion of Climbing are such, and so may be homebrew.

6. **DAE 14.6.14.** Stop the game, unlock it and install it, then open the world and turn it on.

   _See:_ Manage Modules says 14.6.14. In its settings, "Default effect application": choose Legacy
   DAE if effects you wrote yourself use the caster's own numbers, as they did before; else dnd5e.

7. **Midi-QOL 14.7.5,** the same way, the game stopped first. Then, the same way and one by one,
   whatever else you turned off that has a version for dnd5e 6.1.

   _See:_ no red lines in the console, and those of Midi's settings that 14.7 still has are as in
   the photographs. In Foundry alone, one attack and one save spell go to their end.

   If they don't, that's Midi-QOL's own, as Sending Stone is still off: try 14.7.4, or turn it off
   and play without it, as Sending Stone works without it too, or go back.

8. **Sending Stone 0.65.0,** the same way, last.

   _See:_ the campaign's card in the app, its page loaded again if it was open, says under Foundry
   settings Foundry 14.371, dnd5e 6.1.2 and Midi-QOL 14.7.5; the app shows as many characters,
   companions and notes as in step 1. Then lock dnd5e, DAE, Midi-QOL and Sending Stone again, each
   on its own page.

9. **One line in the console,** which only reads, once Sending Stone is on. It looks for nine of
   Midi-QOL's functions that the module calls. It's in [`midi-qol.md`](midi-qol.md), "The two
   lines", with what to do for each answer; the second there is only for where the phone stays
   silent.

   _See:_ it ends in `missing: nothing`.

10. **What to press,** in [the plan](README.md), "To check at the table", before anyone plays, and
    [the list for 5.3.3](before-the-move.md) once more. What worked there and doesn't here is the
    move's doing. When all of it holds, back up once more as in step 2, by the name "after the
    move", and let the players in.

**What's worth going back for:** a migration that failed. With a session close by, also an attack
from the phone that never comes to its damage, or a roll you hide that shows in the app; with days
to spare, each of these is mended in the module sooner than a world is moved twice. A missing "Hit"
or a wrong word is a small mend too, and the table can play meanwhile. For any of them, what that
second line prints is the first thing needed.

## Going back

Step 4 is undone by turning the modules on again. From step 5 on:

1. **Stop the game, every tab closed,** and don't open the world. Export it once more as it is now,
   and name that zip "on dnd5e 6": the third step writes over the world for good, and so over what
   was played since the move.
2. **Set the versions back.** In the Bazaar, for dnd5e, DAE, Midi-QOL and every other module that
   was updated, each on its own page: unlock it, uninstall it, choose the version written down in
   step 1 under "Select version to install" (where it isn't listed any more, DAE's or Midi-QOL's
   newest 14.0), install it, and lock it. **Sending Stone goes back to 0.64.0**, the last for dnd5e
   5, by its own address if the Bazaar doesn't list it, and is locked too. Foundry stays at 14.371.
   The modules' settings are the world's, and come back with it.
3. **Put the world back from step 2's backup,** "before dnd5e 6", the later one if you made it
   twice: the Save Point's "Revert", or "Summon Import Wizard" with the zip, over the world. **Take
   no later Save Point:** where autosaves are on, The Forge makes one each time you stop the game,
   and from step 5 on those are dnd5e 6's.
4. **Open it once The Forge says that it's back,** and not before.

   _See:_ first, that it's the old world. In the console (F12),
   `game.settings.get("dnd5e", "systemMigrationVersion")` says 5.3 and something, not 6.1.2, and the
   modules are on by themselves. If not, it wasn't put back, and dnd5e 5 doesn't say so: stop the
   game and do the third step again. Then the versions in Manage Modules, one attack from the phone,
   and the app's counts.

```
https://github.com/lambersond/fvtt-sending-stone/releases/download/v0.64.0/module.json
```

The app follows by itself, as it goes on working with 0.64.0. Notes written since the backup are
gone from both, and what was said in the chat since then stays in the app until you press Clear chat
on the campaign's card there. A Save Point holds the world alone, as far as The Forge's page says,
so the versions are set back by hand.

## Trying it on a copy first

It's worth it, if the account has the room. **Do steps 1 to 4 in the real world first:** once dnd5e
6 is in, it can't be opened for them any more without being moved. Then, its modules now off, stop
the game and make the copy: "Clone World" on the My Foundry page, or the "Clone" of a new Save
Point, with a name of its own. Go through steps 5 to 7 in the copy. It shows whether the migration
trips over something of this world's own, before dnd5e 6 opens the real one.

- **If all is well,** the real one goes on from step 5, with the versions already in.
- **If not, or if the table plays first,** follow "Going back". The world itself doesn't have to be
  put back if nobody has opened it since: with its modules on again, it's as it was. Don't open the
  copy again.

Two things to know:

- **Keep Sending Stone off in the copy.** Opened at the same address and in the same browser, the
  copy _is_ the table's campaign to the app: its characters, chat and notes take the place of the
  real ones, and what a player does meanwhile goes to the copy and is lost to the real world. Cloned
  after step 4, the copy has it off from the start. One cloned earlier has it on: open that one
  first by "Launch in Safe Configuration"
  ([how](https://foundryvtt.com/article/launch-safe-configuration/)), with every module off, and
  turn on the others from there.
- **It isn't a trial for the account.** All worlds there run "on a single Foundry installation with
  shared systems and modules", as The Forge puts it. Once dnd5e 6 is in, the real world is migrated
  the next time a Gamemaster opens it, and so is every other dnd5e world there. So nobody may open
  the real world until it's moved too, or all of it is set back: whenever you aren't in the copy,
  the game stays stopped.

## What the migration does to what Sending Stone keeps

Read in dnd5e 6.1.2's `module/migration.mjs`; "tried" where its own code was run over it.

- **What the module writes on a character, an item, an effect, a token or a message stays.** Only
  dnd5e's own marks are changed.
- **A druid in Wild Shape comes back whole** (tried): the same effects with the same time left, the
  same concentration and its ties. End the form first all the same.
- **A held spell stays held,** at its level.
- **Journals and fights aren't touched.** A note keeps its place and its text.
- **Old chat cards** become dnd5e 6's kind, and Midi-QOL's marks of who saved are lost from the old
  ones in Foundry. The app keeps what it was told as long as Sending Stone is off while it happens
  (step 4). With it on, the whole old chat is sent again: tried, 1,200 changed messages lost about
  half of themselves on the way, as the queue holds 500, and nothing worse.
- **An effect whose time runs out outside a fight** is deleted by dnd5e 6 rather than kept as run
  out. The app's Effects tab no longer lists it.

## Where this is from

- **The Forge:** [updating Foundry][f1] and [choosing its version][f2], also for what's shared;
  [backups][f3] and [Save Points][f4]; [an older version of a package, and its lock][f5]; [the
  notice on 14.371][f6]; [Safe Configuration][f7]; [a world put back while it was open][f8]; [an
  open tab][f9] and [an idle game][f10]; [a world's clone][f11]; [how full the account is][f12], and
  [what being over its limit does][f13].
- **The packages:** [dnd5e](https://foundryvtt.com/packages/dnd5e),
  [DAE](https://foundryvtt.com/packages/dae), [Midi-QOL](https://foundryvtt.com/packages/midi-qol),
  and [Foundry's releases](https://foundryvtt.com/releases/).

[f1]: https://forums.forge-vtt.com/t/how-to-update-foundry-vtt-on-the-forge/14139
[f2]: https://forums.forge-vtt.com/t/foundry-vtt-version-selection/16637
[f3]: https://forums.forge-vtt.com/t/backing-up-your-forge-content/16215
[f4]: https://forums.forge-vtt.com/t/save-points/17790
[f5]: https://forums.forge-vtt.com/t/token-auras-module-versioning-is-wonky/15588
[f6]: https://forums.forge-vtt.com/t/security-and-you-on-the-forge/199901
[f7]: https://forums.forge-vtt.com/t/how-to-enable-safe-configuration/16750
[f8]: https://forums.forge-vtt.com/t/reloading-a-backup/100800
[f9]: https://forums.forge-vtt.com/t/139612
[f10]: https://forums.forge-vtt.com/t/game-server-keeps-going-idle/127979
[f11]: https://forums.forge-vtt.com/t/8944
[f12]: https://forums.forge-vtt.com/t/15307
[f13]: https://blog.forge-vtt.com/premium-package-data-usage-bug
