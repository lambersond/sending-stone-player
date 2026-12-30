# What players roll from the app, and what was switched off on dnd5e 6

Part of [batch 26](README.md): the second half of item 219, with 220, 226 and parts of 228 and 229.
Module lines are v0.64.0's (`scripts/` unless a path says otherwise), app lines 06800db's, dnd5e's
6.1.2's. It was built as a throwaway and run on 2026-12-29 on dnd5e 6.1.2's own code, then tried
again by a second reader, whose changes are in what follows. "Ran" is what was run, "read" what was
read.

## 1. What the table has once this is built

An attack from the phone uses the right ability and a special arrow's own dice, and Foundry offers
half its damage for whoever saved. A Great Weapon Fighter's critical hit can be changed like any
other. A player who types their dice is asked for Bless's d4, and for the dice an item rolls later.
A description's "2d6 fire" makes a damage card in Foundry again, "Ask the table" asks it, a rope or
a feature rolls its check, and dishes are served. With Midi-QOL all of it is met but the special
arrows and the half damage on Foundry's card, which Midi does by itself.

## 2. Each thing

### The ability an attack is made with (226)

Met by anyone whose weapon can use two abilities, once somebody picked the other in Foundry's
window: dnd5e 6 keeps the last on the item and takes it from then on
(`documents/activity/attack.mjs:92`, `:182`). **Today (ran)** a dagger that remembers Dexterity is
`1d20 + 2` to hit, though the sheet says +3 and its damage is `1d4 + 3`. **Instead** it's
`1d20 + 3`.

**Change,** `command-uses.mjs`. Without Midi, `dnd5eAttack` (:857) hands the roll
`ability: activity.ability`. With Midi nothing the module hands over reaches that roll. So
`readyAttack`, in `fireAmmunition`'s place (:1701), is called before every attack, where :1401
called it for a weapon with ammunition alone. It writes the item's `flags.dnd5e.last` only where an
ability is kept there and is another one. An item never used so is left alone: dnd5e picks the best.

### Special arrows, without Midi

**Today (ran)** an Arrow of Fire's `1d4`, an Arrow +1's `+ 1` and the last Arrow of Slaying's `6d10`
are missing from what the app offers and rolls, and the damage isn't marked magical. **Instead**
they're there. **Change:** `ammunitionOf` (`command-uses.mjs:1024`) goes; `dnd5eAttack` and
`dnd5eDamage` (:1865) take the attack message's own `system.ammunitionItem`.

### Whose card it is, at whom, and what a save does

**Today (ran)** Foundry's damage card offers a creature that saved all of the damage, if it was
rolled in the app; the app's chat no longer says "Half damage on a save" (both without Midi); and in
Foundry a feature's own roll and an enchantment's card name whoever the Gamemaster has targeted at
that moment. **Instead** the card offers half, or none, as after a press on Damage in Foundry, the
chat says it again, and the others name no one. (For a save made on the phone: once [asks](asks.md)
is in.)

**Change:** `dnd5eDamage` posts `system: { origin: card.id, targets }`, the targets its card names.
`rollFormula` (`command-rolls.mjs:1749`), `dnd5eEnchant` (`command-uses.mjs:980`) and
`midiEnchantNow` (:1621) post `system: { targets: [] }`. `sixthTargets` (:816) is renamed
`describedTargets`; `sixthData` (:832) goes with dnd5e 5's flags. With Midi, `ownCard` (:1458) and
`midiDamage` (:1906) write the player's picks to `system.targets`. "Half damage on a save" is one
line where a message's roll is read, `...(system.onSave && { damageOnSave: system.onSave })`. It
goes into `systemRoll`, which [asks](asks.md) make of `systemSource` (`chat-data.mjs:878`).

### A critical hit of dice with modifiers

Met by a Great Weapon Fighter (`2d6min3`), or a caster of Sorcerous Burst (`1d8x3=8`), who changes
the damage after a natural 20. **Today (ran)** it's `2d6min3 + 2d6min3`: a die more is shown and
thrown differently, and another size is refused however often it's sent. **Instead** it's one term,
`4d6min3`, and every change is taken. **Change:** one branch in `numbersOnce`
(`dice-plan.mjs:1694`), and `eachAlone` beside it. A die that keeps or drops some, as `3d6kh2`,
stays two terms, and rightly.

### Bless's d4 for a player who types, and where an effect came from

**Today (ran)** the app doesn't ask, and Foundry throws the d4. **Instead** the dice window asks for
"Bless", as on dnd5e 5. **Change,** `sheet-effect-dice.mjs`: `EFFECT_FIELDS` (:85) has dnd5e 6's
names, and `OLD_KEYS` the eleven old ones, which dnd5e's own Bless still writes; `KEYED_FIELDS`
(:110) goes. In `originOf` (:501), and in `sourceOf` (`sheet-effects.mjs:312`), one line:
`if ( source?.documentName === "Activity" ) source = source.item;`. With it a bard's die is "Bardic
Inspiration" again, and an effect says "From Fire Burst" where it said "From Save".

### A description's damage, its rolls, and "Ask the table"

**Today (ran)** a tapped "2d6 fire" stays on the player's own screen ("Only you see this roll"), and
Ask the table says "Your Gamemaster's game can't be asked from Sending Stone yet". **Instead**
there's a damage card in Foundry with its tray, and a roll request there that everyone may answer.

**Change,** `command-texts.mjs`. `rollMessage` (:467) posts dnd5e 6's own kinds, `"damage"`,
`"healing"` or `"generic"`, with `system: { targets: [] }`. `postAsk` (:208) posts a `"prompt"` with
`system: { broadcast: true, buttons }`, each button `visibility: "all"`. A DC its author hid is left
off, as a prompt's button can't hide one. No item is named: dnd5e can't draw a damage card with an
item and no activity. `asksOffered` (:85) and `itemFlag` (:492) go.

**The order.** The critical hit first: without it one of `2d6r1` is refused. Then the damage and the
rolls. `"ask"` joins `textKinds` (:59) last, once [asks](asks.md) read `system.buttons`; until then
the menu says what it says today. Put in too early, the card is right in Foundry, but the app shows
"Roll Request: Flask of Fire" without a word and asks nobody (ran). With both parts in, the app's
chat says "DC 15 Dexterity saving throw" (ran). As today, a request that a player posts asks no one
in the app: the table answers its card in Foundry. Then `dnd5eSource` needs `flags.dnd5e.targets`
only of messages of no dnd5e kind, other modules'.

### A check an item or a feature makes

**Today (ran)** a rope, a tool or Fast Hands has no button in the app, and a spell's check, as
Maze's, is finished in Foundry. **Instead** the first have theirs, such as "Athletics DC 13", with
Ask the table and the player's own roll, and Maze is used from the app. **Change:** `checkOf` and
`checksOffered` (`sheet-rolls.mjs:1589`, `:1552`), `activityCheck` and `rollLinkedCheck`
(`command-rolls.mjs:1455`, `:1926`). dnd5e 6 can give a check a bonus of its own: a whole number is
added; with one that rolls dice, or a button kept for the Gamemaster, the check isn't offered.

### The dice an item rolls later

**Today (ran)** it's off, and the hello says "system". **Instead** Ice Knife's `2d6` is asked for in
the app. **Change:** `dnd5e5` (`later-dice.mjs:287`) goes, and in the app the line of
`asksLaterDice` that held it to dnd5e 5 (`src/utils/dice-asks.ts:56`). That's smaller than a new
field in the hello and hurts nobody: module 0.64.0 on 5.3.3 is read as before, and in the hour of
the move (0.64.0 on 6.1.2) Help has one paragraph too many, its row being right.

### Dishes, with the exhaustion one adds (220 and 229)

**Today (ran)** the switch does nothing. **Instead** dishes work. In a world of another system the
app says "Off. Dishes need D&D Fifth Edition in Foundry."
(`src/features/campaigns/utils/feature-words.ts:78`; in the hour of the move, that the switch is to
be ticked, though it is, until the next hello), and under a dnd5e 7 Foundry says "Dishes need D&D
Fifth Edition 6 for now." (`lang/en.json:213`), and the app the like. **Change:** `dishSystem` and
`mapChange` (`dish-effects.mjs:91`, `:130`) with dnd5e 6's own keys, and `cardContext`
(`dish-card.mjs:174`), which reads them. A dish from before the move ends at its time all the same.
A card still waiting has no buttons under 0.64.0 on dnd5e 6, and has them again with 0.65.0 (read).

**Exhaustion** (`dish-card.mjs:492`). dnd5e 6 keeps it twice: the condition's level, which counts,
and a number stored. A right click lowers the condition alone, so the sum a dish then writes may be
the number stored already: nothing changes, and its level is lost. dnd5e's own call alone isn't
enough: `toggleStatusEffect("exhaustion", { levels })` leaves someone who had none at level 1,
whatever the dish adds, and leaves the number behind for whoever has a level. **Then the next long
rest takes nothing off:** dnd5e's rest writes the level less one
(`documents/actor/actor.mjs:2424-2428`), which is stored already (ran, on dnd5e's own actor and
rest). So the sum is written, as 0.64.0 does, and only where it's stored already is the condition
raised:

```
const total = level + exhaustion;
if ( actor._source.system.attributes.exhaustion === total ) {
  await actor.toggleStatusEffect("exhaustion", { levels: exhaustion });
} else await actor.update({ "system.attributes.exhaustion": total });
```

A druid back from a form (`wild-shape.mjs:1121`, [Midi-QOL](midi-qol.md)'s small ones) needs the
same rule.

### The stop at a dnd5e nobody has tried, and the hello

`dnd5eTried`, new in `dnd5e-generation.mjs`, is true under dnd5e 6 alone, and the five gates ask it.
Under a dnd5e 7 what this part opens is off, and the hello says so. On 6.1.2, with Midi and without
(ran): `rolls.kinds` and `companions.kinds` gain `ask`, `textRoll`, `textDamage` and `dice`;
`activityChecks`, `effectDice` and `diceAsks` turn true, and `diceAsksReason` null; `dishes` is on,
with kind `dish` and version 1. The app's Help then says "Asked for" at "Dice your effects add" and
"Dice an item rolls later", and the campaign's card "On in Foundry." of dishes (read; Jest ran).

### PROTOCOL.md's sentences

No field is new but one inside `roll`. At :607: "Since 0.65.0 any check has its activity's own
bonus, a whole number, added in; an activity whose bonus rolls dice, or whose button dnd5e 6 keeps
to the Gamemaster, has no `check`." At :1352: "Since module 0.65.0 `"damage"` and `"healing"` have
`damageOnSave` too, dnd5e 6's `system.onSave`, where it has one." Under "Additions within protocol
2":

> Module 0.65.0 offers under dnd5e 6 what it kept off there: `effectDice`, a description's `ask`,
> `textRoll` and `textDamage`, an item's or a feature's check, `diceAsks` and dishes. A
> description's ask is a message of dnd5e's kind `"prompt"`, its damage `"damage"` or `"healing"`,
> its other rolls `"generic"`, none with an item in its flags. Any check may have a `bonus`, its
> activity's own. A critical hit's die whose modifiers act on each die alone is one term, `4d6min3`,
> where a module before it sent `2d6min3 + 2d6min3`. Under a dnd5e 7 all of these are off, as the
> hello says.

Beside "under dnd5e 5" goes "and under dnd5e 6 since module 0.65.0", as PROTOCOL.md tells of older
modules too (that a module from 0.65.0 does nothing under a dnd5e before 6.1, it says once, at the
hello's `system`): :300, :476 (its first words stay: `typed.mjs` finds the row by them), :602, :614,
:1541 (the hello's row, five times: a description's kinds, `activityChecks`, `effectDice`,
`diceAsks` with its reason, `dishes`), :3362, :3954, :5585, :5675, :5834, :5837, :5838, :5942, :6122
and :6160. :5810, :5840 and :5882 say the same, and that a dnd5e 7 is refused. The item in the flags
at :5880, :5978 and :5995, and the kinds in them at :5976 and :5994, are a module's before 0.65.0.
:5859-5870, the card that asks the table, tells of a prompt's `system.buttons` in place of the HTML,
and says that where a DC's author hid it no one is told of one, so no roll from the card is judged
by it; README.md:1102-1104 says so too. :1354 and :3870 say that the module's own cards name their
targets in `system.targets` alone; :6126-6128 goes; :6194 names dnd5e 6's keys too. README.md tells
of this module alone, so there "under dnd5e 5" goes: :7, :270, :278, :298, :302, :307, :316, :505,
:868, :1092, :1237, :1272, :1646, :1648 and :1650; and at :584 a check is no longer among what the
app can't use itself.

**Must not change:** the new app with module 0.64.0 on 5.3.3; an attack or a Damage pressed in
Foundry; `flags.dnd5e` read on other modules' messages; an effect's old keys.

## 3. Tests

[The module's own tests](ground.md) have turned over nearly every line that expected dnd5e 5. New,
in runs that are there already; with v0.64.0's way each fails (ran), but for those that hold a
refusal or a stop:

- `attacks.mjs`: a knife that remembers the other ability, with Midi and without. An Arrow of Fire,
  and the last one. And **the app's damage message held against the card's own Damage button, field
  by field,** all but the module's own mark: about 15 lines, on the stand-ins as they are.
- `crit-rules.mjs`: `1d8x3=8` comes out as `2d8x3=8`. `chat6.mjs`: half, and none, on a save.
- `activities.mjs`: a check's own bonus, one that rolls dice, and a check kept for the Gamemaster.
- `dishes.mjs`: a level taken off by a right click, then a dish's; two levels to someone with none;
  and under 7.0.0 dishes and later dice are off, and a dish from before still ends at its time. A
  dish's level to someone who has one, and after each case the number stored, which is what a rest
  lowers.
- Stand-ins: `activity5e.mjs` gives a finesse weapon both abilities, each its own number (without it
  the ability case passes on v0.64.0 too); `dish-core.mjs` keeps exhaustion twice, as dnd5e 6 does,
  the number stored as `_source`.
- **Three that nothing else notices gone** (ran). In `typed.mjs`: effects' dice off under 7.0.0 (the
  case in `dishes.mjs` has the campaign's rolls off, so its hello says the same of them under
  6.1.2); and an effect whose origin is an activity, `originOf`'s new line, without which a bard's
  die isn't offered. In `enchant.mjs`: a target of the Gamemaster's all along, which no
  enchantment's card names. All three pass, and fail without their line (but for the last with Midi,
  which wants an assertion of its own).

Three more turn over with this part: `targets.mjs:583-592`, a card from before 0.61.0, goes; at
`area-check.mjs:608` the card names all four picks with Midi too; `transfers.mjs` has the words on
dishes twice.

## 4. What was tried

- **On [the module's own tests](ground.md), joined with the other parts:** all 111 runs of the list
  pass, the three above turned over (ran).
- **This part alone,** as a builder has it: of the 15 harnesses that wait for it 12 pass.
  `texts.mjs`, `typed.mjs` and `chat6.mjs` stop where they need [asks](asks.md) (ran).
- **On dnd5e's own classes:** 19 proofs, one for each thing above; and exhaustion, a dish and then
  dnd5e's own long rest, in 11 cases: 0.64.0's write gets one wrong, the lines above none (ran).
- **The app:** types, lint, formatting; Jest over dice asks, campaigns and Help, 437 cases.
- **By reading alone:** the app's screens; and that Midi's attack takes the ability from the item,
  as the stand-in runs dnd5e's own attack, not Midi's.

## 5. Left out, and what Known limits says of it

All but the third are item 233's:

- A bonus for one kind of damage goes by the kind last rolled, not by the app's pick.
- A later part of an ended spell ends the spell held now, as Foundry's own card does.
- **What damage on its own says of itself** isn't on Foundry's card, on 5.3.3 either: the claim goes
  from README.md:639-640, :1375 and the app's ROADMAP.md:752.
- A feature's or an item's Teleport is used in Foundry; a spell's is used from the app and finished
  there.
- A feature that turns its user into one of dnd5e 6's own forms is used in Foundry.
- A description's damage of two kinds has no "Critical hit"; the item's own row has it.
- A die that one of dnd5e 6's new bonus rules adds, or an effect on the attacks of one ability
  (`abilities.str.attack.roll.bonus`, new too), is thrown by Foundry, not asked for.
- Under _Powerful Critical_ a description's damage of a weapon with extra critical dice, as a 2014
  half-orc's, has no "Critical hit".

## 6. Order, files, size

After [the module's own tests](ground.md): the ability, the arrows, whose card and at whom; the
critical hit; Bless's d4 with where an effect came from, and an item's check; a description's damage
and rolls; the dice an item rolls later, and dishes, with the app's lines; `"ask"` last, after
[asks](asks.md). [Midi-QOL](midi-qol.md) comes after this one, and its chapter says where they meet.

The module: 20 scripts and `lang/en.json`, 145 lines of code in and 147 out, and nearly as many of
comments (in 8 of the scripts, comments alone). The app: 13 files, three of them tests, 9 lines of
code in and 18 out. Tests: 133 lines in, 21 out, and about 25 more for the cases above. The
throwaway took an hour and a quarter, with the reading and the runs. A builder: about an hour, and
half an hour more with the second reader; the documents are the largest handwork, some 45 places in
PROTOCOL.md and README.md.

## 7. What to press in a real Foundry

1. With Midi, pick a finesse weapon's other ability once, then attack by phone: the sheet's number.
2. Bless on a player who types, then an attack by phone: the window asks for Bless's d4.
3. Ice Knife, or Sneak Attack by Midi: the extra dice are asked for on the phone.
4. A description's damage: a card whose tray applies it. Ask the table: its card stands in Foundry,
   the chat says what was asked, and no phone is asked.
5. A rope's check by phone, and Maze with Midi. A dish served: the sheet at once, and at its end.
6. A Great Weapon Fighter's natural 20, its damage changed to d10s: taken.
