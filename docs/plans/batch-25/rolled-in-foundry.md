# Damage rolled from its card in Foundry (item 214)

Part of [batch 25](README.md). Two parts, each of use without the other: **214a**, the module turns
down damage already rolled from its card; **214b**, the page stops offering it. Both were built as a
throwaway and run on 2026-12-27. Code is cited as path:line: `scripts/` and `test/` are the module's
(fvtt-sending-stone, at 706724f), `src/` and `e2e/` the app's (at 02ab76a), `module/` dnd5e's.

## Today

A player attacks from the app and hits, or casts a spell whose damage or healing waits for them.
Someone presses Damage or Healing on that card in Foundry. The app goes on offering Roll damage, and
pressed there it's rolled at the table a second time.

- **The module** (`runDamageCommand`, `scripts/command-uses.mjs:1780`) asks two things: did the app
  roll this use's damage (`"damaged"`, :1794, by a flag that only the app's roll sets, :1816), and
  did the use keep any dice (`"not-waiting"`, :1795)? The card's own button changes neither.
- **The page** keeps what's owed in memory (`src/features/rolling/hooks/use-table-rolls.ts:94`)
  until its own press alone marks it `damaged`; one just loaded, or a second device, offers nothing
  owed (`dueOf`, `src/features/rolling/utils/roll-states.ts:81`).
- **With Midi-QOL** the module turns the second one down already (`midiDamage`, :1892 and :1919, as
  its workflow waits no more, or `"gone"` once that's lost); the page still offers it.

Without Midi-QOL it's met after any attack that hits, and after a use only where the player types in
their own dice, its kind is still to choose, or the sheet was hidden or locked as it was cast: else
the page rolls it at once. Seen under dnd5e 5.3.3 and 6.0.5, for a heal and a private roll too.

## 214a. The module turns it down

Damage or healing is the roll that the app was owed if it was rolled from the use's card, by the
card's own activity, before any other attack was rolled from that card. The roll's own message says
all three, whoever pressed the button and in whichever client:

- **From the card:** dnd5e notes the message clicked in, as `flags.dnd5e.originatingMessage`
  in 5.3.3 and `system.origin` in 6.0.5 (`module/dice/basic-roll.mjs:171-184`, :168-187).
- **By its activity:** its `uuid`, in `flags.dnd5e.activity` in 5.3.3 and `system.activity` in 6.0.5
  (`module/documents/activity/mixin.mjs:136-142`, :171-182). An upcast or used-up item keeps it, and
  a druid's form's cards and rolls are pointed at hers alike (`scripts/wild-shape-cards.mjs:98`).
- **Before another attack:** dnd5e rolls a card's damage for the last attack rolled from it
  (`#rollDamage` in its `attack.mjs`). Each attack from the app has a card of its own, so another on
  it is a next ray, made in Foundry, and the damage after it is that ray's.

It's read at the press, from the game's chat as it then is, oldest first by `timestamp`, as item 197
reads it, and not by the log's own order. So no hook is missed while the Gamemaster's client loads
again, no flag is kept, and a roll deleted before the press doesn't count. In
`scripts/chat-data.mjs`, before `systemTyped` (:839); `dnd5eSource` (:791) reads both releases:

```
export function damageRolledFrom(card, use) {
  const activity = dnd5eSource(card)?.activity?.uuid ?? null;
  const rolled = game.messages.contents
    .map(message => ({ message, source: dnd5eSource(message) }))
    .filter(({ source }) => source?.originatingMessage === card.id)
    .sort((a, b) => a.message.timestamp - b.message.timestamp);
  for ( const { message, source } of rolled ) {
    const type = source.roll?.type;
    if ( (type === "attack") && (message.flags?.[MODULE_ID]?.request !== use) ) return false;
    if ( ["damage", "healing"].includes(type) && (source.activity?.uuid === activity) ) return true;
  }
  return false;
}
```

Then two lines in `scripts/command-uses.mjs`, which imports from that script already (:2):

- In `dnd5eDamage` (:1849), after its `"gone"`:
  `if ( damageRolledFrom(card, command.use) ) return "not-waiting";`. Midi-QOL's path stays as is.
- In `dnd5eAttack`, for dnd5e 6: `...sixth` on the attack's roll (:880) becomes
  `...(sixth.system && { system: { ...sixth.system, origin: card.id } })`. The app's attack names
  its card by dnd5e 5's flag alone (:881), and dnd5e 6 finds a card's attack by `system.origin`
  alone (`module/registry.mjs:357-364`). So Damage pressed on that card finds none
  (`module/documents/activity/attack.mjs:303-311`) and rolls a normal hit's dice, 1d8 + 3 where a
  critical hit owed 2d8 + 3; and 214a would then turn down the player's critical dice, which today's
  module still rolls. With the line the card rolls 2d8 + 3, as under 5.3.3. The app is told the
  same card: `systemSource` (`scripts/chat-data.mjs:852`) reads that field before the flag.

| Rolled in Foundry meanwhile                                                                             | The app's is then                                                                      |
| ------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| by the card's Damage or Healing, once or again and again, by anyone, its kind still to choose or not    | turned down: one use owes one roll                                                     |
| a critical hit's, rolled there as a normal one                                                          | turned down, unless that roll is deleted before the player presses                     |
| the Gamemaster's, private or blind                                                                      | turned down, saying only that it was rolled                                            |
| the damage of another attack rolled from that card first                                                | made                                                                                   |
| another activity's, or a bare formula's, by a link in the card                                          | made                                                                                   |
| from the item's sheet, or by a macro or a module with no click in the card, as dnd5e then notes no card | made, as today                                                                         |
| one deleted from the chat since                                                                         | made, if it was deleted before the player pressed; once turned down, not offered again |

- **A private or blind roll is that hit's damage too:** a hit has one damage roll, whoever makes it.
  A card's damage takes the roller's own message mode by default (`module/dice/basic-roll.mjs:246`
  in 5.3.3), so leaving them out would keep the fault for a Gamemaster who rolls privately by habit.
- **Deleting that roll gives theirs back only until they've pressed Roll damage.** Once turned down
  it isn't offered by the page again (`MAYBE_MADE`, `roll-states.ts:108`), though the module would
  make it: a page not told of the roll can't hear that it's gone. From then on, or again on purpose,
  it's rolled from the card in Foundry, or by its row where Damage on its own is on: no new control.

No field, kind or feature is new, and the app has long had words for the reason, so nothing waits on
either side's `features`. The words for the module's documents:

- PROTOCOL.md, Attacks, after "and a use takes one damage roll." (:3753-3754): "Since module 0.64.0
  damage or healing rolled meanwhile from the use's card in Foundry, by its own activity, whoever
  pressed it, is that one on dnd5e's cards too: the app's is refused as `"not-waiting"`, unless
  another attack was rolled from the card before it, or it was deleted from the chat since. A
  listener sent the chat can tell beforehand: that roll's message has the card's id as its
  `originatingMessage`, and the card's `activity`; Midi-QOL's is on the card itself."
- PROTOCOL.md, last under "Additions within protocol 2" (:3255), where the batch's other entries go
  too: "Module 0.64.0 refuses as `"not-waiting"` an attack's or a use's damage that was rolled from
  its card in Foundry meanwhile (see [Attacks](#attacks)). A module before it rolls it again on
  dnd5e's cards, and refuses it only with Midi-QOL. No field is new."
- README.md, after "critical hit's dice included." (:375): "Since 0.64.0 damage or healing that
  anyone already rolled from that use's card in Foundry isn't rolled again from the app." After "not
  your targets of the moment." (:386): "Since 0.64.0 the attack names its card in dnd5e 6's own way
  too, so that Damage pressed there rolls a critical hit's dice." The Layout row of
  `scripts/chat-data.mjs` (:1591) gains "whether a use's damage was rolled from its card".

Tests: one case in `test/fvtt/alone.mjs`, before its "Choices", in its three runs (`X=1`, `MIDI=1`,
`X=1 DND5E6=1`). An attack from the app, its card's Damage pressed by a click that dnd5e's own
`buildPost` reads, then the app's: `not-waiting`, one roll in the chat; the same of a heal, which no
other harness holds. But it's made once that roll is deleted, after another activity's by a link in
the card, and after another attack and its damage. Under dnd5e 6, the app's attack has its card's id
in `system.origin`. With Midi-QOL, its workflow's own roll, then `not-waiting`, which no harness
checks today. `test/README.md`'s counts stay; the comment at `test/harness-all.sh:88-97` and the
harness's header gain a sentence. Nothing of item 186 is needed: it ports dnd5e 6's damage card
itself, typed and with no flags (:102-143); its attack still writes dnd5e 5's, so the case types it.

The app's damage (`scripts/command-uses.mjs:1868`) and saves (`scripts/command-rolls.mjs:1773`) and
the module's asks (`scripts/prompts.mjs:320`, :418) still go by dnd5e 5's flag alone. That's left
for item 219: with the damage's changed, dnd5e 6's damage tray also reads who saved on that card.

## 214b. The page stops offering it

What's seen about a second later (0.2 to 1.2 as tried), in a companion's pane and at the
Gamemaster's seat too: an attack's Roll damage goes, and tray, toast and list of rolls say "At the
table: 21 · Hit · damage rolled in the game". So do a spell's buttons, those for a kind to choose
too, there and under its row: "Cast at the table · healing rolled in the game" ("Used" for a feature
or an item). The rolls' button and a companion's tab lose ", damage to roll" and its dot. If that
roll is deleted before the player has been turned down, the button is back, but no toast is.

The page hears of it in the chat it already gets: `chat.message.created`, `updated` and `deleted`
follow each roll, and every module since 0.11.0, the first to roll a player's damage, says there its
card and its activity. So the app's server marks, among the last 100 messages this player may read,
each attack's roll and each use's card whose damage was rolled, by 214a's rule; and the page, now
given the message's id with a result that damage follows, stops offering what's marked. It isn't
told where the module's Chat messages is off, its default (`scripts/settings.mjs:166`); where the
attack or the roll is hidden from its player, as the Gamemaster's private one is, or the roll timed
before its attack by a device whose clock is behind; nor of one made while the Gamemaster's client
was away. 214a then turns it down: "Not made at the table: it was already rolled in the game".

Changed on 2026-12-28 to match the build: a device's slow clock hides no roll, as Foundry's own
server has stamped each message's time since 14.352. And where the player's own roll wasn't made, as
the game didn't pick it up, and the Gamemaster then rolls that damage from the card, the row says
so, in its use's words, where it went on saying what became of the roll that failed (`lineOf`,
`row-roll/utils.ts`). The tray and the toast go on saying that of it, as it's the last thing the
player rolled. And the list of earlier rolls behind Your rolls, which said none of this, says it
beneath the attack or the use (`EarlierRoll`, `roll-tray/roll-history.tsx`), whatever was rolled
since.

What changes in the app:

- `src/utils/table-view.ts`, `toTableMessages` (:113): `damageRolled: true` on those messages
  (`src/types/table.ts:105`), by a new `damageRolled(messages)`. Oldest first: a card stands for its
  use until an attack is rolled from it, then for its last attack; damage or healing of the same
  activity marks what its card then stands for; a card that holds damage, as Midi-QOL's does, is
  marked itself. The activity's `uuid?: unknown` joins its type (`src/types/sending-stone.ts:1559`).
- `src/utils/requests/views.ts:136`, `doneView`: where damage follows, `messageId` too
  (`src/types/roll.ts:569`), even of an attack its player may not see: no route takes such an id.
- `src/features/table/hooks/use-rolled-from-chat.ts`, new: the marked ids, kept once their messages
  are older than those 100, or the button would be back, and dropped only where one is there
  unmarked. `game-table.tsx` calls it (by :138) and gives them to its panes (:330) by a context,
  new, `src/hooks/use-rolled-damage.ts`, as a companion's view has no chat.
- `roll-states.ts`, new `rolledFromCards(states, rolled)`: what's owed and marked becomes `damaged`,
  and `fromCard` (`src/types/roll.ts:1421`). `useTableRolls` calls its own state `own` (`held` is
  item 203's word there) and hands `states`, made of it so, to all that ask if damage is due.
- The comment of `MAYBE_MADE` (`roll-states.ts:102-107`): such damage is refused again while that
  roll is in the chat, and isn't offered again once it has been turned down.
- `character-pane/use-due-damage.ts:53-56`: damage rolled before the page heard of the use is
  offered, not rolled, or the page would roll it by itself once that roll is deleted.
- `tray-words.ts`, `outcomeOf` (:201) and `usedAt` (:482): the words, but not on damage this page
  sent. `roll-toasts.ts:166`: such a toast stays its 4 seconds, where one whose damage the player
  rolls goes at once. `src/utils/roll-reasons.ts:48`: "it was already rolled in the game", not "its
  damage was rolled in the game", as healing now meets it too. The app's Help stays true.

Tests, in files that are there: `table-view.test.ts`, 9 chats and what's marked in each;
`row-roll.integration.test.tsx`, a spell's healing owed, then not, with its words, then owed again;
one rolled before the page heard of it, never thrown by the page; and one turned down `not-waiting`
whose roll is then deleted, not offered again; `game-table.companions.integration.test.tsx`, a
hidden companion's tab and the character's tray, the chat growing older, a roll deleted;
`roll-toasts.test.ts` U17, a second line. Two tests in `views.test.ts` (:774, :795, :809) and 3
snapshots in `wire.golden` gain `messageId`; 2 in `words.golden`, the new reason.

In the browser, last in `e2e/damagecard-e2e.mjs`, two checks: a hit rolled from its card, the button
gone and the words; then, with chat not sent, turned down. `e2e/regress.sh:176-178` goes from 31 to
33, 44 to 46 and 42 to 44. A fourth run is for the whole batch: the new app with module 0.63.0, the
pair every table has between the two releases, which no run has yet. `e2e/skew.conf` gains
`063 v0.63.0 cb10cecc49b2078ab845d6c25175b24a9eea173e`, and `e2e/regress.sh`
`run damagecard 33 SKEW=063 MODULE=$O/module-0.63.0`. There the second check wants the roll made
again, as today; so far the suite reads `SKEW` for 0.27.0 alone (:30). So 152 runs become 153
(`e2e/README.md:5`), the app's README.md lists 0.63.0 as tested (:20-22), and `damagecard`'s seconds
in `e2e/lanes/lanes.conf:40` grow by a run.

## What was proved, the order and the risks

- **Proved.** 214a: 12 checks under each release and Midi-QOL's own, and none of the module's 148
  runs fails for it. dnd5e 6.0.5's own register and Damage, run on what the module posts: 1d8 + 3
  without its line, 2d8 + 3 with it. 214b: only the 7 of the app's 13,478 unit tests named above
  fail, and `damagecard` passes with this module and with 0.63.0 (33, and 46 with Midi-QOL) and
  with 0.27.0 (44). With each rule taken out in turn, a test above fails.
- **Only read.** The browser under dnd5e 6; modules 0.11.0 to 0.26.0; and, of Foundry's core, that
  the Gamemaster's `game.messages` holds the whole chat, others' whispers among it.
- **Left aside.** A new event, or the result sent again, needs the contract, a mark in the database
  and a hook that a reload misses; dnd5e's own register of a card's rolls says no more than the
  chat. 214a alone leaves a button that's refused; 214b alone does nothing where chat isn't sent.
- **Order and size.** 214a first, about 30 lines and 55 of tests; then 214b, about 160 lines in 14
  files, two of them new, and 250 of tests. The new app with an older module doesn't offer it where
  chat is sent, else as today; an older page with module 0.64.0 is turned down in its own words.
- **Risks.** A roll counted that wasn't the owed one: the three conditions are for that. Deleted
  before the player presses, theirs is made; once turned down, the page doesn't offer it again. And
  the page may stop offering damage the module would still make, where the Gamemaster attacked again
  from that card privately and rolled that attack's damage in public: rare, and not worth code.

Changed on 2026-12-28 to match the build: the page's part was tried in the browser under dnd5e 6
too, for a critical hit, a private roll and a heal, by a script of the builder's own. It came to 17
files. `table-view.test.ts` has a tenth chat, Midi-QOL's card while it holds its attack alone, with
nothing marked; and `alone` presses the app's damage once more where the other attack from the card
came after the damage, which is turned down.

## Words for the app's documents

README.md's new row for v0.64.0 is whole in [held-and-numbers.md](held-and-numbers.md), this item's
words among it. In ROADMAP.md 214 leaves, and so does what 219 says of the attack's card. In
CHANGELOG.md, under v0.64.0-rc's Fixes:

> - **Damage rolled from its card in Foundry isn't offered again.** What a hit or a spell left for
>   its player to roll could be rolled from its card in Foundry first. The app went on offering it,
>   and Roll damage then rolled it at the table a second time. Now the page stops offering it about
>   a second later and says "damage rolled in the game", where the module sends the game's chat
>   messages; and pressed all the same, as after a private roll, the game turns it down: "it was
>   already rolled in the game". If that roll is deleted in Foundry before the player has pressed
>   Roll damage, it's theirs to make again. Under dnd5e 6, Damage pressed on the card of a critical
>   hit from the app now rolls the critical hit's dice. The page's part is with any module; the
>   game's, with module 0.64.0 or newer (with Midi-QOL, any). (app and module, item 214)

## At the table

First look in the module's settings in Foundry, under General: is Chat messages ticked? It's off by
default, and then the button stays in every step, and only step 3's refusal is seen. What's mended
for dnd5e 6 can't be tried before batch 26, as that update changes the world for good.

1. With Midi-QOL on, as the table plays: a player hits from the app, and the Gamemaster presses
   Damage on that card in Foundry. Within a second or two the player's Roll damage is gone, and
   their tray says "Hit · damage rolled in the game".
2. With Midi-QOL off, the same. Delete that roll in Foundry before the player has pressed anything:
   the button is back, and rolls once.
3. Still off, as a private roll: the button stays, and pressed says "Not made at the table: it was
   already rolled in the game", with no second roll in Foundry. It isn't offered again.
4. Attack again, roll its damage from the card as a private roll, delete that roll, and only then
   press Roll damage: the player's is made.
