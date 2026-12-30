# Midi-QOL 14.7's new card, and the small ones of the move

Part of [batch 26](README.md): items 225 and 134, with 229, 230 and a part of 228. Lines are
v0.64.0's: `scripts/`, `test/`, `README.md` and `PROTOCOL.md` are the module's (fvtt-sending-stone),
`src/` and `e2e/` the app's; "D6" is dnd5e 6.1.2's own `module/`. It was built as a throwaway and
run on 2026-12-29, on dnd5e 6.1.2's own code and a made-up Midi-QOL, then tried again by second
readers, whose changes are in what follows. **Ran** is what was run.

What Midi-QOL 14.7 does is known from its public notes and from two papers by its author, "the
papers" here: [what a workflow has, and when][fields], and [the order of its steps][steps]. Its
source wasn't read, and nobody here has seen one of its cards.

## 1. What the table has

With Midi-QOL on, the app's chat goes on saying who was hit and who saved, and players never see a
roll the Gamemaster hides, now that Midi keeps these in its card's own data. An attack from the
phone comes to its damage, and a spell whose saves are checked by hand doesn't hold up the next
player. And a line in Foundry's console says in a minute what the papers leave open.

And the small things: a Circle of the Moon druid keeps their own numbers; a druid comes back from a
form with the right exhaustion, and wakes when healed; each of two wolves rolls its own initiative;
the app's chat has no empty lines, and no sheet lists what dnd5e hides from its player.

## 2. The two lines

For the Gamemaster. Both only read. **The first, once right after the move:** open Foundry's console
(F12), paste it and press Enter. It looks for nine of Midi's functions that the module calls and the
papers don't name, those that matter most. On today's Midi, the evening before, it says `nothing`
too.

```
(() => {
  const M = globalThis.MidiQOL, attacks = game.actors.contents.flatMap(actor => [...actor.items])
    .flatMap(item => [...(item.system.activities ?? [])]).filter(use => use.type === "attack");
  const lacks = (of, names) => names.split(" ").filter(name => typeof of?.[name] !== "function");
  const missing = [...lacks(M, "configSettings socket playerForActor evalAllConditions"),
    ...lacks(M, "hasUsedBonusAction hasUsedReaction"),
    ...lacks(M?.Workflow?.prototype, "queueTargetSaveRoll setTargets"),
    ...(attacks.every(attack => attack.setupTargets) ? [] : ["setupTargets"])];
  return `dnd5e ${game.system.version}, Midi-QOL ${game.modules.get("midi-qol")?.version}, `
    + `missing: ${missing.join(" ") || "nothing"}`;
})()
```

| After "missing:"           | What to do that evening                                                    |
| -------------------------- | -------------------------------------------------------------------------- |
| `nothing`                  | Nothing.                                                                   |
| `queueTargetSaveRoll`      | Midi's _Auto check Saves_ to Off: the phone is asked.                      |
| `configSettings`           | Roll saves in Foundry, whatever _Auto check Saves_ says. No Hit, no Saved. |
| `socket`, `playerForActor` | Roll concentration checks in Foundry.                                      |
| `setupTargets`             | Give the damage by hand, from Foundry's damage card.                       |
| anything else              | Play on: a spent reaction isn't refused, say.                              |

**Then look at the phone.** Attack a token, and cast a save spell at a character. If it says Hit or
Miss, then the damage, then Saved or Failed, all is well. A yellow line in the console that names
one of Midi's old flags is no trouble. **The second, only where the phone stays silent,** before the
next card:

```
(() => { try {
  const card = game.messages.contents.findLast(message => message.system?.midi);
  const w = globalThis.MidiQOL?.Workflow?.getWorkflow?.(card?.uuid), now = w?.currentAction;
  return [card ? "Midi's card" : "no card of Midi's",
    ...(card?.rolls ?? []).map(({ options: o }) => `roll ${o["midi-qol"]?.rollType ?? o.rollType}`),
    w ? `at ${now && (w.nameForState?.(now) ?? now.name)}` : "no workflow",
    ...["outcome", "hasSave", "whisperAttackCard"].map(name => `${name} ${w?.[name]}`),
    ...["targets", "hitTargets", "saves", "failedSaves"].map(name => `${name} ${w?.[name]?.size}`)
  ].join(", ");
} catch ( error ) { return `${error}`; } })()
```

Keep what it prints: a small mend of the module needs nothing more. In each case the table can play,
and a roll the Gamemaster hides stays hidden. `whisperAttackCard true` is Midi's own whisper of the
hits. What's worth going back for is in [the move](the-move.md), under its step 10.

## 3. Each thing

### Hits, saves and hidden rolls on Midi's card (225)

**Who.** Everyone, at every attack and save with Midi on. **Today** (**ran**, on cards made as the
papers say) a card of a type of Midi's own says nothing in the app's chat, not even what was used.
One of dnd5e's type doesn't say who saved and, once the old flags go, nor who was hit, and a roll
that _GM Attack Roll Display_ hides is sent whole; so is, since Midi 14.0, one shown as "??".
**Instead** the chat says what it says with Midi 14.0, and no number of a hidden roll leaves
Foundry.

A new script, `scripts/midi-card.mjs`, in the lowest layer and importing nothing, alone knows where
Midi keeps things:

- `midiCard(message)`: it's Midi's if its data has `system.midi`, or, as in old chat, its flags have
  a `messageType`, whatever its type. In that order: it's asked of the whole log (`usedLevelOf`),
  and 14.7 warns at each old flag that's read.
- `midiHitsOn(message)`: whom the attack hit. On a card with `system.midi` by Midi's workflow, as
  its author asks ("read it through the workflow"), which Midi rebuilds from the card after a reload
  and for other users: so for whatever players use in their own Foundry. Past its check, those it
  aimed at were hit or missed. Where its state doesn't say so, or the use was called off, by the
  card's old flags, else those it lists as hit, and nobody as missed. An old card goes by its flags,
  where both `GMOnlyAttackRoll` and `hitTargetUuids` are there.
- `midiSavesOn(message)`: who saved, likewise: by the workflow, past its saves; else by each
  target's own `saved`, or an old card's two lists; else those the workflow lists as saved, and
  nobody as failed. By a workflow only those it hit can have failed: a miss asks nobody to save.
- `hitBy`, `inState`, `workflowOver` and `calledOff`, for the commands too, and
  `midiWorkflow(card)`. A state goes by the name Midi gives it (`nameForState`), else by its
  function's own, else by the function, where another module has wrapped it. A list of tokens is
  read by its `uuids`, which "read the same in every version"; `system.midi.records` never, as
  "midi's internal format may change".
- `midiMayHide(message)`: may a Gamemaster's roll on it be one Midi hides? On Midi's card, and on
  any message with an attack, damage or a d20 of no known kind on it (`isAttackRoll`, `untoldD20`),
  but dnd5e's own card of that roll, and core's of initiative. Its price (**ran**): what a
  Gamemaster's macro posts with such a roll, and no word of its kind, loses its words and its
  numbers, where today they are told; a macro's plain `Roll` keeps both.

**No list of everyone tells anything** (**ran**, each red without its guard). By the papers a use
with no attack lists every target as hit, so hits are asked of an attack alone; with _Auto check if
attack hits target_ off both lists are empty, so nobody is told as missed by them; a fumble's are
emptied only after its damage, so `hitBy` has nobody. And every target is listed as failed until
saves are rolled, and for good where nobody rolls one: the use asks none (`hasSave`, which counts an
attack's second activity), leaves them to be checked by hand, was called off, or missed everyone.
The last is an everyday one: a monster's bite that misses, whose hit asks a save, would say Miss and
Failed. So by these lists nobody is told as failed unless the use came out as "ok" (`outcome`), or
hasn't said yet, and hit them. Its price: with _Auto check if attack hits target_ off, against an
attack's save only those who saved are told, and nobody as failed.

**Hits that Midi whispers to the Gamemaster** aren't known to a rebuilt workflow, as the papers name
`whisperAttackCard` in neither of its lists. Where the app follows Foundry's visibility (**ran**),
Midi's own setting still holds them back, and so does the card's old flag, `GMOnlyAttackRoll`, while
it's `true`. One case is left: a card without that flag, made with that setting at "Check - all see
result" and the Gamemaster's roll mode private, may say Hit when it's told again after a reload.
"Always show them to players" tells them either way, as it says (`README.md:80`) and as v0.64.0
does.

Who asks it: `gmRollTrim` (`results.mjs:321`); `leftToMidi` (`prompts.mjs:104`), so that nobody is
asked twice; by a new `saysLastDone`, `usedLevelOf` (`sheet-rolls.mjs:529`) and
`character-sync.mjs:371`; and in `chat-data.mjs` `midiHits`, `checkedHits`, `midiSaves`,
`trimRolls`, `trimAttack`, `sharedContent`, `systemTyped` and `systemSource` (`:1152`, `:1198`,
`:1221`, `:582`, `:617`, `:234`, `:865`, `:878`). There `serializeMessage` (`:117`) asks a new
`rollsShown`: a "??" goes without formula, dice and number, and a save Midi rolls for a creature no
player owns, a message of its own since 14.6, as _Auto check Saves_ says players see it. A player's
character's keeps its dice, whoever's Foundry rolled it, as `midiSaveSeen` has it
(`results.mjs:304`). And where the number is hidden, whether the creature saved is told only as
Midi's card tells it (`rollResult`, `:1254`): v0.64.0 tells it under "only GM sees results" too
(**ran**).

**Must not change:** who may see what (`midiHits`' three ways, `midiSaves`' settings); a player's
rolls; dnd5e's own cards; a plain `/r`; everything with Gamemaster-only details on.

### An attack from the phone comes to its damage (225)

**Who.** Every attack from the phone with Midi on. The module follows Midi's workflow by names such
as `WorkflowState_WaitForDamageRoll`. The papers have each of them but `Abort`, so nothing is built
for names nobody can read. What 14.7 does otherwise (**ran**, and again with each change taken out):

- With _Auto check if attack hits target_ off, 14.7.1's notes say, Midi no longer waits for the
  damage, and v0.64.0 offers none. `midiUseNow` (`command-uses.mjs:1384`) offers it as dnd5e's own,
  where the use is over and has rolled none.
- With _Auto check Saves_ off the workflow "stops at the saves". Waited for, it holds the next
  player's use for five minutes, and its card never has Place area. `workflowOver` takes it as done:
  `workflowSettled` (`:1723`), `settledFor` (`area-check.mjs:182`).
- After a reload Midi has a workflow for a card where 14.0 had none. Damage asked of it is refused
  as `gone`, as today, not as rolled already (`midiDamage`), and Place area still comes to its card.
- No state is an abort's any more. A use is called off by `aborted`, or by an `outcome` of
  "invalid", "cancelled" or "aborted" (`calledOff`). The papers don't say that one comes with the
  other, and a use Midi refused by its `outcome` alone would hold the next one for five minutes. So
  would an attack it hands on to a use for each target, "split", which `workflowOver` takes as done.
  Asked in `workflowSettled`, `pastTargeting` (`command-uses.mjs:1986`), `later-dice.mjs` (`:525`,
  `:541`, `:1353`) and `midi-prompts.mjs:956`.

### The small ones

- **Awake once healed (134).** In a fight, with dnd5e's _Auto-Apply Downed_ on, a druid's beast
  drops to 0 hit points, and the druid comes back Unconscious. Healed, they stay so: dnd5e wakes
  only whom it knocked out itself, by a mark on the condition (D6 `documents/actor/actor.mjs:3727`).
  **Instead** healing wakes them: `snapshot` (`wild-shape.mjs:951`) notes the mark and
  `putConditions` (`:1186`) puts it on the druid's own, 4 lines (**ran**). Whether dnd5e makes the
  condition at all for a druid whose fight began as a beast, only a real Foundry can show.
- **Exhaustion after a form (229).** dnd5e 6 keeps it twice, and a right click on the condition
  changes one of the two. A druid who has 2, loses one by a click and gains one as a beast comes
  back with 1, **instead** of 2 (**ran**). `carryBack` (`wild-shape.mjs:1121`) writes the new level
  by the rule [the rolls](rolls.md) have for a dish: as a number, and by
  `toggleStatusEffect("exhaustion", { levels })` where that very number is stored already. By the
  condition alone, the druid's next long rest would take nothing off.
- **The Circle of the Moon (229).** dnd5e 6.1 calls it `circle-moon` (D6
  `data/item/subclass.mjs:87`). Today a Moon druid is offered other druids' beasts: a lower
  Challenge Rating, a third of the temporary hit points, no armor class of their own (**ran**). One
  word, in `wildShapeRules` (`wild-shape.mjs:229`).
- **The second of two alike (230).** Until a fight begins, dnd5e 6 gives creatures alike one
  initiative (D6 `documents/combat.mjs:62`). A player with two wolves rolls for one; the roll for
  the other fails, "it was called off in the game" (**ran**). **Instead** it has its own:
  `rollInitiative` (`command-rolls.mjs:1974`) gives that combatant a `getInitiativeGroupingKey` of
  its own while it rolls, 3 lines. That a real one takes it, only a real Foundry can show.
- **What dnd5e hides, and the jump (230).** On dnd5e 6 an effect can hide an item, which dnd5e's own
  sheet then leaves out (`actor.hiddenItems`) and the app lists. **Instead** it doesn't (**ran**):
  one filter for `inventoryOf` and `describeContainer` (`sheet-inventory.mjs:34`, `:149`), one in
  `featureGroups` (`sheet-features.mjs:87`). And Speed no longer says "Jump", as on dnd5e's own
  sheet: `speedsOf` (`sheet-details.mjs:167`).
- **The armor class in the lists of creatures (230).** Of dnd5e's own 717 creatures ten, all
  summons, are wrong by 1 to 5. **Instead** `indexAc` (`pack-creatures.mjs:60`) reads an armor class
  as dnd5e 6 stores it: 7 lines, without which [the module's own tests](ground.md) fail, as they
  hold the lists to dnd5e 6's own numbers (**ran**).
- **An empty line in the chat (228).** dnd5e's turn card, and the damage card Midi posts, reach the
  app with no words: a name, a time and nothing else. **Instead** no line. `toTableMessages`, in the
  app's `src/utils/table-view.ts`, leaves out a text message with no label, text, ask, target or
  content: a new `saysNothing`. Nothing with a word, a picture or a roll goes.
- **A setting that's gone (225).** 14.7 has no _Replace dnd5e activities_, and the app shows its row
  with a dash. `midiRows` (`foundry-settings.mjs:284`) leaves out a setting Midi hasn't got.

### PROTOCOL.md's sentences

Nothing new is sent or taken. What's sent is read from more places, or held back.

- `:1351`, `messageType`, adds: "Since module 0.65.0 `"usage"` for a card of Midi-QOL's of a type of
  its own that names an item or an activity."
- `:1364`, after "tells none, unless Gamemaster-only information is on": ", and since module 0.65.0
  its rolls have no `formula`, `dice` or `total`, and its `content` is `""`".
- `:1380`, `:1381`, `:1387`: Midi-QOL's card is "one whose `flags["midi-qol"].messageType` is a
  string, or since module 0.65.0 one with `system.midi`, whatever its `type`".
- `:1380` adds: "Since module 0.65.0, on a card with `system.midi`, from Midi-QOL's workflow, which
  it rebuilds from the card after a reload: once past its check, those it hit and those it missed;
  where its state doesn't say so, or the use was called off, by the card's flags while it has them,
  else those it lists as hit alone. Unless Gamemaster-only information is on or the results are told
  always, none while the workflow whispers its hits to the Gamemaster or, where its state doesn't
  say so, `GMOnlyAttackRoll` is `true`."
- `:1381` adds: "Since module 0.65.0, on a card with `system.midi`, from Midi-QOL's workflow
  likewise, once its saves are checked, as they never are where they're left to be checked by hand
  or the use was called off; else by each target's own `saved`; else those it lists as saved alone.
  As failed only those it hit: so nobody on an attack that missed everyone, nor on a use with no
  save."
- `:1383`, `save.outcome`, adds: "Since module 0.65.0, of a save Midi-QOL rolls against its card for
  a creature that no player owns, whose total _Auto check Saves_ hides, only where `targets[].save`
  may be told of that creature."
- `:1387` adds: "Since module 0.65.0 the same holds for any other message of a Gamemaster's with an
  attack, damage or a d20 of no known kind on it, but dnd5e's own card of that roll and Foundry's of
  initiative; there, and on a card whose `type` isn't `"base"`, `content` is `""`. A save Midi-QOL
  rolls for a creature that no player owns against its card, a message of its own since Midi-QOL
  14.6, comes whole under _Auto check Saves_ "Off" and "Save - All see Result + Rolls", with its
  `total` alone under "Save - All see result + save total", and without it under any other."
- `:1887`, `sections`, adds: "Since module 0.65.0 without a setting this Midi-QOL doesn't have."
- `:454` and `:458`, `features` and `inventory`, add: "Since module 0.65.0 without what dnd5e 6
  hides from the character's own sheet." `:468`, `traits`: "Since module 0.65.0 without a speed that
  dnd5e hides, its Jump." `:6361`: `moon` becomes `circle-moon`.
- After `:3281`: "Module 0.65.0 reads Midi-QOL 14.7's card, whatever its `type`, and sends nothing
  of a roll Midi-QOL shows players as "??". A listener needs no change."

## 4. Tests

Each is red on v0.64.0's code or with its own mend taken out (**ran**), but for where Place area
stands, which v0.64.0 has right. `midi-fake.mjs` is what the papers say and no more: `nameForState`,
`outcome`, `hasSave`, lists with `uuids`, no state for an abort, a workflow rebuilt from its card.
The app's `e2e/` uses it too: `currentAction` stays a plain property, as
`e2e/damagecard-e2e.mjs:448` sets it.

- `midi-cards.mjs`, new, with a run of its own: hits and saves on eight shapes of the card, and
  which of them read an old flag; lists of everyone, an attack's that missed and a called-off use's
  among them; whispered hits; not one number of a hidden attack, on eleven shapes; "??"; the saves
  Midi rolls, and what's told of how they came out; and initiative for a combatant with no actor.
- With Midi, `attacks.mjs`: an attack Midi ends without waiting, one it refuses, cancels or splits,
  by its `outcome` alone, and damage asked after a reload; `uses.mjs`: a spell whose saves are
  checked by hand; `area-check.mjs`: Place area on such a card, after a reload, and at the end of
  the card's face, with a roll and its buttons beneath.
- The small ones: `wildshape.mjs`, `transform5e.mjs`, `companions.mjs`, `foundry-settings.mjs`,
  `step2.mjs`, and the app's `src/utils/table-view.test.ts` (a turn card goes; whatever has a word,
  a picture or a roll stays).

## 5. What was tried

- **Joined with the module's other parts,** on dnd5e 6.1.2: the whole harness, 112 runs, passes.
  After the last mends its 35 with Midi once more, and seven of the others; and after the very last
  of them, a word in `workflowOver`, 14 of those.
- **Each guard taken out by itself,** 41 of them, and 10 of the last mends': its case is red each
  time. **The two lines,** on fourteen made-up games, and in the harness after an attack and after a
  reload: neither throws, and nothing is changed.
- **The app:** 42 suites of the table's chat, 1,007 tests; eslint and formatting clean.
- **On reading alone:** all of Midi-QOL 14.7. A "??" is known by 14.0's mark, `obscureRoll` in its
  flags, which the papers don't name: should 14.7 mark it otherwise, that roll is sent whole, as
  today. No browser suite was run, and no real Foundry.

## 6. Left out

- **Where Place area stands:** v0.64.0 has it right, under the last row of buttons of 6.1.2's own
  card and above what was rolled (**ran**).
- **What 14.8 will need,** which isn't to be installed yet: it drops `unSuspend` for
  `resume(event)`, and what either does isn't said. Until that's mended (`workflowSettled`), an area
  waiting for its template waits five minutes. And without the old flags a player's own attack in
  Foundry may say Hit alone, and nobody missed.
- **An attack Midi hands on to a use for each target,** an option of its own: the papers say no more
  of it than its `outcome`, "split". From the phone it fails at once, having no roll of its own
  (**ran**), and by reading Foundry rolls it all the same.
- **Midi's way to ask a save:** nothing to build. Without it the console says so as the world loads,
  as does the first line.
- **An effect that says "From Fire Burst",** not "From Save"; the player's own picks on Midi's card;
  and the ability an attack was last made with, with Midi: they're in [the rolls](rolls.md).
- **Words alone:** the old chat sent again, what shows only on 14.7, and effects that no longer work
  by themselves after the move are in [the move](the-move.md). With the documents, the module's
  README.md wants a word where it tells of turning Rage off (`:876`, `:1479`): on 6.1.2 Rage is on a
  character only once its card has put it there.
- **Several rarities on one item** show the first alone: a word, and it can wait.

## 7. Order, files, size and time

After [the module's own tests](ground.md), [the asks](asks.md) and [the rolls](rolls.md); the small
ones need the first of these alone. Inside: `midi-card.mjs`, hidden rolls, hits and saves, then the
commands.

Module: 17 scripts, one of them new; 224 lines of code in and 96 out, with 232 of comments; tests,
435 in and 66 out. App: 16 lines in and 2 out, and 43 of tests. Built from the throwaway, with the
documents, a second reader and what they find: an hour.

## 8. What to press in Foundry afterwards

- An attack from the phone, the second line, F5, and the line again: which step a rebuilt workflow
  is at, and whom it lists. Then a player's attack in their own Foundry, a hit and a miss: the app's
  chat says both.
- A monster's attack whose hit asks a save, a wolf's bite, at a character. Missed: the app's chat
  says Miss, and never Failed. Hit, and its damage not rolled yet: Hit, and nothing of a save.
- _Auto check Saves_ Off, and a save spell from the phone: it's made at once, and so is the next.
- _GM Attack Roll Display_ "Hidden", a monster's attack: the app's chat shows no number of it. _Auto
  check Saves_ "Save - All see result only", a fireball at a creature, from the phone and from a
  player's own Foundry: the app says Saved or Failed, and shows no number of its save.
- A druid's beast to 0 hit points in a fight, then healed: awake. A right click on a druid's
  exhaustion of 2, then Wild Shape, one more level, and back: 2. A Moon druid's list of beasts goes
  up to a third of their level.
- Two wolves of one player, before the fight begins: each has its own roll. An area spell at a few
  targets, without Midi, and its saves rolled: Place area is still right under the buttons.

[fields]: https://github.com/tposney/midi-qol/blob/dnd5e-6.1/docs/workflowfields-2026-11-17.md
[steps]: https://github.com/tposney/midi-qol/blob/dnd5e-6.1/docs/flowchart.md
