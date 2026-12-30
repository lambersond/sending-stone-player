# What dnd5e's own cards ask and say

Part of [batch 26](README.md): the first half of item 219, with 227 and most of 228. Lines are
v0.64.0's: `scripts/`, `test/`, `README.md` and `PROTOCOL.md` are the module's (fvtt-sending-stone);
`src/`, `e2e/` and `ROADMAP.md` the app's; "D6" is dnd5e 6.1.2's own `module/`. It was built as a
throwaway and run on 2026-12-29, then tried again by a second reader, whose changes are in what
follows. **Ran** is what was run, **read** what was read.

## 1. What the table has

When Foundry waits for a player's save, the app asks for it again: for a monster's spell or feature,
for a save the Gamemaster asks the table for, and for concentration after damage. A save made in the
app counts on Foundry's card, so its damage window offers half to whoever saved. The app's chat says
what was asked, how a death save ended, and what an item says that has nothing to use. And what
players can't see in Foundry stays there: what Midi-QOL notes of each creature, what each regained
as a day passed, a description you conceal.

Where Midi-QOL checks saves, a spell's save is asked through Midi, as today
([Midi-QOL](midi-qol.md)), and dnd5e's own card beside Midi's asks no one. There this part brings
the Gamemaster's requests, concentration where Midi leaves it to dnd5e's card, the words, and what
stays in Foundry.

## 2. Each thing

What the app's chat says. Every row **ran**: 6.1.2's classes made it, and the app's code read it.

| In Foundry                      | Today, on 6.1.2                  | Then                                           |
| ------------------------------- | -------------------------------- | ---------------------------------------------- |
| The Gamemaster asks for a save  | "Roll Request"                   | "Gamemaster asks for a Dexterity saving throw" |
| The Gamemaster asks for a check | "Roll Request"                   | "… asks for a Wisdom (Perception) check"       |
| Damage to one who concentrates  | an empty whisper                 | "Concentration"                                |
| One who concentrates falls      | an empty whisper                 | "Break Concentration"                          |
| A death save's 20               | "Death save"                     | "Death save · Regained 1 hit point"            |
| Its third success, or failure   | "Death save"                     | "Death save · Stable", "Death save · Died"     |
| An item with nothing to use     | its name                         | its name and its description                   |
| A day passes                    | dice, of what creatures regained | "Passage of Time", "A new day has begun."      |

Where _Challenge Visibility_ shows players a DC, it's said too: "DC 15 Dexterity saving throw".
Whoever is asked has it at the top of their sheet, as on dnd5e 5: "Your Gamemaster asks", "Dexterity
saving throw", what asks, such as "Burning Hands", and its Roll.

**A spell's or a feature's save.** Used at players' characters, without Midi-QOL or with Midi's
_Auto Check Saves_ "Off". Today nobody is asked, and whoever saves from their sheet is still offered
all the damage: the tray on Foundry's damage card stands at 1 for them (**ran**). Then each is
asked, the card counts the save (its _Select Failures_ too, read), and the tray stands at ½. Never
the ask without the count: they'd be asked, save, and be dealt everything. An item used up in the
casting is named: "Spell Scroll: Web".

- `askedSave` and `askedCheck` (`scripts/chat-data.mjs:292`, `:367`) read a new `askingButtons`: the
  buttons in `system.buttons` of a use's card or a prompt, those shown to every player alone. A
  card's HTML is read no more for asks: 6.1.2 always writes the buttons there (D6
  `documents/activity/mixin.mjs:777-820`).
- `askedOf`, `labelOf`, `answered` and `closeAnswered` (`scripts/prompts.mjs:138`, `:261`, `:319`,
  `:417`) ask two new functions of `chat-data.mjs`: `cardSource`, a card's targets and item, and
  `savedFrom`, the card a save was rolled from.
- `answerPrompt` (`scripts/command-rolls.mjs:1773`) gives a save what a click on the card gives it
  (D6 `documents/activity/save.mjs:120-137`), by a new `onCard`: the card in `system.origin`, by
  which alone dnd5e counts it; the activity's own `messageSources`; its Save Bonus, new in dnd5e 6;
  and the token the card names as the speaker, by which dnd5e tells the savers apart (D6
  `data/chat-message/usage-message-data.mjs:97-116`).

**A save the Gamemaster asks the table for.** From the request icon beside a save's link in a
journal, or `/save dex 15 request` typed in Foundry's chat. Today nobody is asked (**ran**). Then
every character whose player can read it is asked, with Midi-QOL or without; a check is only said in
the chat, as on dnd5e 5. dnd5e 6 drops a link's `hideDC` before it posts (D6
`enrichers.mjs:1778-1835`), so _Challenge Visibility_ alone says whether the DC is shown: `dcHidden`
(`scripts/chat-data.mjs:338`) goes, and `hideDC` with it.

**Concentration.** A character who concentrates takes damage. Today nobody is asked (**ran**). Then
their player is, once, by the spell's name. A druid in Wild Shape had no name for a spell begun in
the form, nor, where Midi asks, for one begun before it (**ran**). Now both are named:
`concentratingOn` (`scripts/sheet-effects.mjs:102`) looks at the form, then at the character, as a
form keeps the concentration and not the spell (D6 `config.mjs:3582-3586`). After a check failed in
the app, without Midi, `answerPrompt` ends concentration as before, and now marks the check
`system.outcome` `"broken"`: else Foundry goes on offering _Break Concentration_ on it (**ran**).
dnd5e's own _Break Concentration_, posted as they fall, asks nothing.

**How a death save ended.** 6.1.2 writes it on the save itself (D6
`documents/actor/actor.mjs:1804`), where dnd5e 5 posted a second message, and the app shows the
number alone (**ran**). The module can't mend it alone: the app shows no text beside a roll
(`src/utils/table-view.ts:199`) and labels every death save the same (`:927`). So the module says it
as `dnd5e.roll.outcome`, in a new `systemRoll`, and the app's `rollLabel` adds the words. From
module 0.64.0, which says nothing of it, the app reads "Death save". What marked the second message
goes: `rollDeathSave` (`scripts/command-rolls.mjs:1618`), the second hook of `registerCommandHooks`
(`scripts/commands.mjs:357`), and `outcome` in `gmRollOf` (`scripts/chat-data.mjs:164`).

**An item with nothing to use.** Clicked on a sheet in Foundry, its words are in
`system.description` now, and the app gets its name alone (**ran**). A new `ownText`, asked where a
message's HTML has no words, gives them, or `""` where the Gamemaster conceals them; and of a
prompt, its buttons' labels, by dnd5e's own `createRollLabel`. A use needs none.

**What leaves Foundry (227).** Today a message's whole `system` goes to the app's server, less armor
classes and DCs (`systemData`, `scripts/chat-data.mjs:735`): what every creature regained as a day
passed, hidden ones too, and a concealed description (**ran**); and what Midi-QOL notes of each
creature (**ran** on a stand-in for its card; **only a real Foundry can show** its own fields).
Nothing in the app reads it, and no page is sent it (`src/db/table.ts:478`), but the server keeps it
until the chat is cleared: the schema of a message lets through what it doesn't name
(`src/schemas/sending-stone.ts:1789`; **ran**), and the message is stored whole
(`src/db/campaign-events.ts:833`). So one rule, in place of a longer list of what to take out: with
Gamemaster-only details on, `system` goes whole, as stored; otherwise it is `null`. And a day's
passing then has no `rolls`, the dice of what creatures regained.

**One way to read a message.** `dnd5eSource` (`scripts/chat-data.mjs:791`) alone knows where dnd5e
keeps things. A new `kindOf` says what a message is: by its type; for a type another module adds, by
the nearest of dnd5e's own classes that its data is made from (`CONFIG.ChatMessage.dataModels`). Any
other is read by its `flags.dnd5e`, as before; and a typed one's item, activity and card come from
there too where `system` names none, as dnd5e reads them (D6 `documents/chat-message.mjs:705-786`).
`systemTyped`, `systemSource` and `coveredOutcome` go, and someone under total cover is always
missed, as 6.1.2 draws it. **[Midi-QOL](midi-qol.md) adds its reader** in the last line of `kindOf`,
for a card of a type of Midi's own and never one of type `"base"`; in `midiHits`, `midiSaves`,
`trimRolls` and `trimAttack` (`scripts/chat-data.mjs:1152`, `:1221`, `:582`, `:617`); and in
`leftToMidi` (`scripts/prompts.mjs:104`), which leaves a save's card to Midi and never a request.

**What must not change:** a prompt's shape, its ten minutes, what an answer is refused for, but for a
save asked of a druid's form, which can be answered once the form has ended too; that a player's own
request asks no one; that no DC or armor class goes where Foundry shows players none; `htmlToText`'s
choice of label on another module's card; that nobody is asked twice.

**PROTOCOL.md's sentences.** Nothing new is taken, and a prompt is sent as it was.

- `text` (`:1260`) adds: "Since module 0.65.0, of a dnd5e message with no words in `content`, what a
  player's Foundry writes for it: of a `prompt`, its buttons' labels, one to a line, such as
  `"DC 15 Dexterity saving throw"`, in the game's language, with the DC only where players see it;
  of an `item`, its description, or `""` where the Gamemaster conceals it."
- `ask` (`:1261`): "dnd5e 6's requests, which are messages of their own kind, have `null`" becomes
  "Since module 0.65.0 read from dnd5e 6's `prompt` messages, which had `null` before"; and the
  words from "and never for a card that shows it no one" to "with the DC and without" go, as do
  those of a prompt's `dc` (`:2019`) from "as also for a card" to "(module 0.17.0)". Its `label`
  (`:2020`) adds: "Since module 0.65.0, in Wild Shape, what the form concentrates on, or else the
  character."
- `rolls` (`:1264`) adds: "Since module 0.65.0 `[]` on a `timePassed` message, a day's passing,
  unless Gamemaster-only information is on: they are the dice of what every creature regained."
- `system` (`:1265`) becomes: "Since module 0.65.0, only with Gamemaster-only information on, the
  data of a message of a `type` other than `"base"`, as Foundry stores it; otherwise `null`. Modules
  0.30.0 to 0.64.0 sent it with that off too, less its armor classes and DCs alone."
- `dnd5e` (`:1266`) and `messageType` (`:1351`) add: "Since module 0.65.0, a type another module
  adds whose data is made from one of dnd5e's own is read, and named, as that one."
- `roll` (`:1352`) adds: "Since module 0.65.0 a death save that ended them, and no other roll, has
  `outcome`, as dnd5e writes it: `"revive"`, up again at 1 hit point, `"stable"` or `"death"`."
- `targets[].outcome` (`:1380`): a target under total cover (`ac` `null`) is missed.
- "Saves the game asks for" (`:5490-5493`): "against the card's DC, with the save's own bonus where
  it has one, as the character's player, speaking as the token the card names, and linked to the
  card as a click there links it (`system.origin`), so the card shows whether they saved, and dnd5e
  offers half damage to one who did, where the save says half. A failed concentration check ends the
  character's concentration, all of it, and says so (`system.outcome` `"broken"`), so Foundry offers
  to end it no more". After `:5438`: "A party's own request, dnd5e's `request`, asks no one."
- The death save's second message goes from `:1267`, `:1930`, `:3503-3506` and `:3512-3513`. Two
  entries go under "Additions within protocol 2", after `:3281`: what is asked, with
  `system.origin`; and `text`, `outcome`, `rolls` and `system`.

README.md: total cover "is missed" (`:977-979`); `hideDC` goes (`:1036-1037`, `:1220`); `:1220`: "a
message's own data in Foundry, `system`, isn't sent"; `:1601`, the script's row, likewise.
ROADMAP.md: `:2023-2025` goes. Two more places say that a DC its author hid judges the rolls from a
card "Ask the table" posts: README.md `:1102-1104`, and PROTOCOL.md `:5863-5866` with the card's
HTML below it. They go with that card, in [the rolls](rolls.md): a prompt can't hide its DC, so this
one has none.

## 3. Tests

On the stand-ins of [the module's own tests](ground.md), which post what 6.1.2 posts. No harness and
no run is added.

- `test/fvtt/prompts.mjs`: its cards are 6.1.2's. New: a save not shown to all asks no one; an item
  used up is named; the save's bonus is rolled; a save speaks as the card's token in another scene,
  and names its card, item and activity; a failed check is `"broken"`. The two cases of `hideDC` go.
- `test/fvtt/chat6.mjs`, turned over: `system` is `null`, and no armor class or DC is anywhere in a
  message, unless Gamemaster-only details are on; what each prompt says and asks, under each
  _Challenge Visibility_. New: an item's words, a concealed one's nowhere; the four ways a death
  save goes; a day passing; a card of another module's type made from dnd5e's use.
- `test/fvtt/scenario.mjs`: requests are `prompt` messages. `outcomes.mjs`: total cover misses, and
  A6 says that `system` is sent only with Gamemaster-only information on. `rolls.mjs`, `typed.mjs`: a
  death save is one message and says how it ended. `companion-saves.mjs`, `hitpoints.mjs`: how a save
  and dnd5e's card are found. `wildshape.mjs`: a druid's check names the spell, begun before the form
  or in it.
- `src/utils/table-view.test.ts`: four rows, one with a word that is no outcome.
- [The browser suites](browser.md) are turned already. Of `e2e/results-e2e.mjs:421` they want
  `system` to be `null`, so that check fails until this part is in.

## 4. What was tried

- **On 6.1.2's own classes** (message models, actors, activities, enrichers, the damage tray), by
  ten scripts, one for nine shapes of the Gamemaster's requests (ran): all that section 2 says. As
  released, 10 of the first one's 16 checks fail.
- **On stand-ins true to 6.1.2,** as released, prompts stops at its second case and 16 assertions
  fail in five more harnesses (ran). With this part none does, and no other run got worse.
- **With every part joined** (ran): all the module's runs pass, chat6 once one case is turned
  (section 6).
- **The app:** both suites of `table-view` (218 tests) and eslint pass; with the app's changes of
  the other parts on too, five suites (375 tests).
- **By reading alone:** Foundry's screens, and Midi-QOL 14.7.5's own card.

## 5. Left out

- **A party's own request for a save:** no button makes one, only a request link pressed with the
  party's token selected, or a macro. The chat names it, and nobody is asked. 20 lines.
- **Advantage on every save at once,** said on the sheet: 22 lines in three other scripts, best with
  attacks' own advantage (item 232). The save is rolled right today.
- **The check an item's card asks of others:** the app must first learn to be asked it.
- **An award's coin** ("awarded 20 ."), missing on both releases: `htmlToText` drops an icon's name.
- **A save's own bonus** is in, eight lines of `onCard`, for homebrew's sake: none of the 1,992
  saves that dnd5e 6.0.5 shipped has one. It's the first to drop.

## 6. Order, files, size and time

After [the module's own tests](ground.md), and before [Midi-QOL](midi-qol.md) and the last step of
[the rolls](rolls.md). `dnd5eSource` goes on taking the targets the module's own cards name in
`flags.dnd5e` until the rolls write them in `system`; then that line goes. With both in, one case of
`chat6.mjs` is turned, "a card naming none": its targets are now
`[{ name: 'Goblin', uuid: 'Actor.goblin' }]` (**ran**). "Ask the table"
(`scripts/command-texts.mjs:203-223`) must post a `prompt` in the same release, or the chat no
longer says what a player asks.

Inside the part: `chat-data.mjs`, `prompts.mjs` with `sheet-effects.mjs`, `command-rolls.mjs`,
`commands.mjs`, each with its harness; then the app's `src/utils/table-view.ts` and
`src/types/sending-stone.ts`; then the documents. Alone (**ran**) prompts, chat6, concentration,
companion-saves, hitpoints, outcomes and scenario pass; its cases in `rolls.mjs` and `wildshape.mjs`
aren't reached before the other parts are in. In the module, 264 lines of code in and 293 out, in
those five scripts; 215 of tests in and 261 out, in nine harnesses. In the app, 11 in and 1 out, and
8 of tests.

The throwaway took some 45 minutes, its joins as long again. Built from it, with the documents, a
second reader and what they find: an hour and a quarter to an hour and a half.

## 7. What to press in Foundry afterwards

- The request icon beside a save's link in a journal: every player is asked, and the chat says so.
- Midi's _Auto Check Saves_ "Off", a spell that halves its damage at two characters; one saves in
  the app, one clicks: the card lists both, and the damage tray stands at ½ for each who saved.
- Damage to one who concentrates: asked once; failed in the app, that check offers no _Break
  Concentration_. Then down to 0 hit points: the chat says "Break Concentration".
- A druid in Wild Shape, in the area of a spell: the druid's player is asked. Damaged while they
  concentrate on a spell begun before the form: the check names it.
- An item with nothing to use, clicked: its words. A creature's, _Conceal NPC Descriptions_ on: not.
- A death save typed in as a 20: "Death save · Regained 1 hit point".
- A day passed in the calendar: dnd5e's words, such as "A new day has begun.", and no roll.
- _Auto Check Saves_ on again, a creature's spell at a character: asked once, not twice.
