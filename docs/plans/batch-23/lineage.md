# Batch 23: lineage, a constant companion's rarer lineages (item 189)

The module alone changes. Its scripts are cited at 2461072, 0.62.0 as merged, for what is true
today, and at this lane's commit for the design; dnd5e's at its pinned 5.3.3 and 6.0.5 in the
module's `.cache/dnd5e/`. The next module release is taken to be 0.63.0.

## The item

189 (`ROADMAP.md:1479`): item 188 folded into a constant companion's one tab the tokens of the NPC
marked and of dnd5e's copies of it. Three setups still give a second tab:

1. dnd5e's copy marked, then the NPC it was made from dragged onto a scene; or dnd5e's linked copy
   of a linked NPC a player owns marked, that NPC then listed as owned.
2. dnd5e's copy marked, then a sibling copy of the same NPC, which dnd5e makes once the item that
   summons it is granted again.
3. A sidebar Duplicate of a homebrew NPC marked, where the summon names that NPC, so that dnd5e's
   copy is of it and not of the one marked.

## What is true today

- **The module reads the lineage one way.** `constantCopies` (`scripts/creatures.mjs:194`) takes
  into a mark's lineage the marked actor and each of dnd5e's copies whose `duplicateSource` is its
  uuid or whose `compendiumSource` is its own (`:223-241`). Only tokens of those are tried for its
  copy (`:260`), and only those are folded by `companionsOf` (`:369-384`). A marked copy's original,
  its siblings, and a copy of a marked Duplicate's original are in no lineage.
- **How dnd5e makes a copy,** the same at both releases: `Actor5e.fetchExisting`
  (`module/documents/actor/actor.mjs:383` in 5.3.3, `:461` in 6.0.5), which a summon calls with its
  item's uuid as the origin (`module/documents/activity/summon.mjs:152` and `:147`).
  - An **unlinked world NPC**, Foundry's default for one, is never copied: its own tokens are
    placed. So setups 2 and 3 are of linked homebrew NPCs alone.
  - A **compendium's NPC** is imported once, flagged `flags.dnd5e.isAutoImported`; core keeps the
    entry's uuid as its `_stats.compendiumSource`. A linked one is imported once for each item.
  - A **linked world NPC** is cloned once for each item that summons it, flagged so too, its
    `_stats.duplicateSource` the NPC's uuid and its `compendiumSource` the NPC's own.
  - The summon is written as `flags.dnd5e.summon`, its `origin` the item's uuid (`summon.mjs:268` in
    5.3.3, `:261` in 6.0.5): on a linked copy's world actor, else on the token's delta.
- **An item granted again is a new item,** with a new id, so a linked NPC gets a second clone beside
  the first, whose origin names an item that is gone. A druid's form's copy of an item keeps the
  item's id under another actor, so it makes a clone too.
- Each setup, rebuilt in the harness with dnd5e's own `fetchExisting` read from its source, gives
  two tabs under both releases, and one with the NPC itself marked.

## The design, by file

- **`scripts/creatures.mjs`, `isKin(marked, actor)`** (new, private): is a world NPC the same as the
  one marked, by dnd5e's copy read from its other end? Either the marked one is dnd5e's copy, and
  the other the NPC its `duplicateSource` names, or one of its `compendiumSource` under the same
  name. Or the other is dnd5e's copy, with the marked one's own `duplicateSource`:
  - both dnd5e's: one only where either's item is gone, or both items have one id (a form's);
  - the marked one a Duplicate: one only while it has the NPC's name, or the one core gives a
    Duplicate (`DOCUMENT.CopyOf`, "Bronze Hound (Copy)").

  Changed on 2026-12-23, by the review: a Duplicate of dnd5e's own copy keeps its flags, so the
  first of these took a pet so made, renamed, for dnd5e's copy, and the summon took its tab. A
  marked copy is now surely dnd5e's own, whatever its player calls it, only where the actor its
  `duplicateSource` names is there and is no such copy itself. Any other needs the other's name, or
  core's name for a Duplicate of it, as a plain Duplicate does.

  Changed on 2026-12-23, by the review: another copy of the same NPC is kin only where its own item
  is still there, and the marked one's is gone, or it has none, being a Duplicate, or the two are
  one item by id, which counts only for a copy that is surely dnd5e's own. dnd5e deletes an item its
  use destroys as the use is paid for, before the summon is placed
  (`module/documents/activity/mixin.mjs:401`, called at `:238`, before `_finalizeUsage` at `:261` in
  5.3.3), so an item gone says nothing of whose creature it is.

  Changed on 2026-12-23, by the fifth re-check: an NPC of the marked copy's `compendiumSource` and
  name is kin only where that copy names no `duplicateSource`, as one straight from a compendium
  names none (but see an entry duplicated inside its pack, under "Left alone, and why"), and only
  while it is the one NPC in the world with both, dnd5e's copies apart (RR15). Each such NPC was kin
  before, however many: of two imports of one entry, both the player's and both on the map, one was
  on no row, where 0.62.0 has a tab for each. dnd5e's copy of an import names that import, which is
  its kin whatever it is called since.

  Changed on 2026-12-23, by the fifth re-check: and the marked one is never made from one of dnd5e's
  own copies now, as such a mark has no kin (RR16): see `constantCopies`. So, a compendium's NPC
  apart, a name is asked only where a Duplicate is marked, and nothing asks any more whether a
  marked copy is surely dnd5e's own.

- **`isTheirsAlone(actor, summoner, copy)`** (new, private): is a creature of its kin its
  characters' alone? A summon by one of them, not one of several at once; or no summon, and given
  Owner by id to a player of one of them and to no other player. A Gamemaster's Owner doesn't count:
  Foundry gives it to whoever makes an actor.

  Changed on 2026-12-23, by the review: it says only which token may be the copy, never what is
  folded.

  Changed on 2026-12-23, by the re-check: a summon counts only where its item is still there,
  whichever way the creature is kin. `isKin` asks that of another copy of the NPC alone, which left
  two ways in for a one-use item's summon: the world's NPC of the entry dnd5e's marked copy came
  from, unlinked, whose own tokens dnd5e places; and dnd5e's copy, where an unrenamed Duplicate of
  it is the one marked.

  Changed on 2026-12-23, by the second re-check: and only where it is dnd5e's own copy. The world's
  NPC of the entry dnd5e's marked copy came from, unlinked, is placed uncopied by any item that
  names it, and that copy, unlinked too, doesn't say which item it was made for. So another item's
  summon was taken for the companion: its one tab acted on the other summon, and its own token was
  on no row. It is asked again of what is folded too, but only where no other character has the
  creature: see `companionsOf`.

  Changed on 2026-12-23, by the third re-check: nor is another item's summon while an item still
  there summons its lineage for one of its characters, as where a profile names the marked Duplicate
  itself. That item's summon is its own, so the other's is another creature. Taken for the copy as
  the newest placed, it left the marked one's own summon on no row, where 0.62.0 has a tab for each.
  Found mending RR8.

  Changed on 2026-12-23, by the fourth re-check: nor while an item since gone, but for the marked
  one's own, summoned its lineage and that summon is still on a scene, as a one-use item's is, whose
  profile names the marked one itself (RR11). Only items still there counted, so once that item was
  used up the two summons shared the one tab, and one of them was on no row, where 0.62.0 has a tab
  for each.

  Changed on 2026-12-23, by the fifth re-check: nor is a summon by the same item, as where one
  profile names the marked Duplicate and another the NPC: two creatures, of which the one summoned
  first was on no row, where 0.62.0 has a tab for each. An item that summons its lineage lets by a
  summon of its kin only where it made that one too and is the one dnd5e's marked copy was made for
  (`ownItem`): its copy on a druid's form, which has its id, summons the same companion. Found
  mending RR16.

  Changed on 2026-12-24, by the sixth re-check: nor, where the marked one is a summon too, is one by
  another character than the marked one was summoned by, or by a profile of another id, as dnd5e
  writes it in `flags.dnd5e.summon.profile`. An item granted again is the same character's and keeps
  its profiles' ids, as any copy of an item does; an item made apart has its own. Any item still
  there was read as the marked copy's own granted again, so with that copy still on the map one of
  the two summons was on no row, where 0.62.0 has a tab for each (RR18). The re-check tried the
  profile's id alone, in `isKin`, of each world actor's flag. It is asked here, of the summon's own,
  as dnd5e gives its copy of the NPC, unlinked since, to any item that summons the NPC. And two
  characters' items from one original have one id for a profile, so with the copy marked for both,
  the id alone let the other's summon take the tab from it.

  Changed on 2026-12-24, by the seventh re-check: nor is any summon where dnd5e's marked copy names
  no item. dnd5e makes its linked copy before it asks where to place it, and names the item on it
  only as it's placed, so a placement skipped leaves a copy that says nothing of its item. What an
  item still there summoned of the NPC then shared its one tab, and one of the two was on no row,
  where 0.62.0 has a tab for each (RR22). The NPC itself is still its copy. The price is 0.62.0's
  second tab where the item that copy was made for is used again.

  Changed on 2026-12-24, by the eighth re-check: nor is any summon while dnd5e's copy of a marked
  Duplicate names no item, its placement skipped. With that copy, or the Duplicate itself, put on a
  map by hand, what an item still there summoned of the NPC shared the one tab, and one of the two
  was on no row, where 0.62.0 has a tab for each (RR23). It is asked once for each mark now, in
  `constantCopies`: while one of dnd5e's copies in its lineage names no item, its `lineageItems`
  have one more, null, which no summon is by. The price is 0.62.0's second tab for that Duplicate
  for as long as the copy is in the world. New is **K46j,** which fails on e91e3e9, the fix as it
  was re-checked, and whose second tabs 2461072 has. The faults are 178 now, and each fails it or a
  case below under both releases.

- **`constantCopies`:** each copy also says its `kin`, by id, from the world NPCs that are in no
  mark's lineage and are no campaign character, and its characters' `players`, which the pass for
  another player's tokens already worked out. Kin's tokens are tried for the copy in item 188's
  order, and count only where `isTheirsAlone`. A token's live actor is made up only where its token
  or its world actor could make it a companion (`mayBeCompanion`, as `companionsOf` does).

  Changed on 2026-12-23, by the third re-check: a mark has no kin where the marked actor has a tab
  for itself that one of its kin, as its copy, would take, the constant companion being listed under
  the marked actor's id. That is a Duplicate another player owns too, on their character's row
  (RR7), or a linked copy itself summoned among several at once. `givenOthers` (new, private) is the
  question whether another player was given Owner, which `isTheirsAlone` and the pass for another
  player's tokens each asked already.

  Changed on 2026-12-23, by the third re-check: and each copy says which items still there summon it
  for its characters: its `lineageItems`, by its lineage's world actors and tokens, and its
  `kinItems`, by the tokens of its kin that may be its copy. An item is told by its summoner and its
  own id (`summonKey`, new, private): a form's copy of an item is that item, and two characters'
  items are two, whatever their ids.

  Changed on 2026-12-23, by the fourth re-check: its `lineageItems` have an item since gone too,
  while a token of its lineage that item summoned is on a scene, hidden or not. Not so where the
  origin that token names is the marked actor's own: by setup 2, what that item summons once granted
  again is its copy. So `summonKey` names an item whether it is there or gone, and `isTheirsAlone`
  asks for itself whether the item of one of its kin is there (RR11).

  Changed on 2026-12-23, by the fifth re-check: nor has a mark any kin while an actor of its lineage
  may be made from one of dnd5e's own copies (`mayBeCopyOfCopy`, new, private), as where that
  actor's `duplicateSource` names one, or an actor since deleted. Foundry's Duplicate of dnd5e's
  copy keeps that copy's flags. So a pet made from the marked copy is of its lineage, and is its
  copy while on a scene, as in 0.62.0 (the review's A13, under "Found, for the roadmap"); the NPC
  dragged on after it, or summoned by the item granted again, took the tab, and the pet was on no
  row. And with dnd5e's copy of its own copy marked, made for a one-use item whose profile names
  that copy, the two copies' summons shared the one tab, and one of them was on no row (RR16). The
  price is 0.62.0's second tab for as long as such an actor is in the world, on a scene or not.

  Changed on 2026-12-23, by the fifth re-check: and each copy says its `ownItem`, the item dnd5e's
  marked copy was made for, there or gone, for `isTheirsAlone`.

  Changed on 2026-12-24, by the sixth re-check: nor has a mark any kin where the marked actor is a
  summon of none of its characters: another character's, or the Gamemaster's NPC's, or a druid's
  once the form it was made in has ended (RR19). The marked one's own linked token never counts for
  it, as in 0.62.0, so one of its kin took the tab and the marked one, on the map, was on no row.
  The price is 0.62.0's second tab for such a mark.

- **`companionsOf`:** `rest`, which leaves out the characters a creature is folded for, does the
  same for a creature of a mark's kin where `isTheirsAlone`.

  Changed on 2026-12-23, by the review: a creature of its kin is folded as one of its lineage is,
  for the characters it's marked for, whoever else owns it; it stays on any other character's row.

  Changed on 2026-12-23, by the re-check: but a summon of its kin whose item is gone is listed as
  its summoner's own, as one of several is. A mark's own lineage is folded as before.

  Changed on 2026-12-23, by the second re-check: in place of that, one of its kin that can't be the
  copy by `isTheirsAlone`, a summon or an NPC a player owns, is listed as before where no other
  character has it. An NPC folded whoever else owned it was on no row at all where that owner plays
  no character of the campaign, or where their own character has a copy of it marked too. A mark's
  own lineage is folded as before.

  Changed on 2026-12-23, by the third re-check: so is each summon of its kin that isn't its copy,
  where two items or more, all still there, summoned what stands of it (RR8).

- **`scripts/creature-sync.mjs`, `registerCreatureHooks`.** Added on 2026-12-23, by the second
  re-check: the lists are compared as an item is made or deleted too. Whether a summon's item is
  there says whether it is kin, and nothing heard an item go: until something else moved the list, a
  roll from the constant tab could be made as the other creature, and the other tab's be refused.

  Changed on 2026-12-23, by the third re-check: it moves any list a summon is on, with no companion
  marked too, as a summon's entry names its item (RR9): see "Protocol and older versions".

- **`summoningItem` and `isCopy`** come out of `manyAtOnce` and `constantCopies`, now asked twice.
- **`test/fvtt/companions.mjs`:** K44 to K49. `PROTOCOL.md`: rules 4 and 9 and an entry under
  "Additions within protocol 2". `README.md`: Constant companions and the Layout row.
  `test/harness-all.sh`: the comment over the runs.

  Changed on 2026-12-23, by the second re-check: K50 too, and `companions.listed` in `PROTOCOL.md`.

  Changed on 2026-12-23, by the third re-check: K50b too, and in `PROTOCOL.md` the item's name in a
  companion's `summon`.

  Changed on 2026-12-23, by the fifth re-check: K46g too.

  Changed on 2026-12-24, by the sixth re-check: K46h too.

  Changed on 2026-12-24, by the seventh re-check: K46i too.

## Calls made

- **All or nothing, by players.** A creature of its kin that another player owns too is left as it
  was, listed for each of them, and is never the copy. Folding it for one character alone would let
  a mark's copy become a token another player plays.

  Changed on 2026-12-23, by the review: the owner had ruled on it on 2026-12-22, "Stays on Bob's
  row". Such a creature is on the other character's row alone, as it is with the NPC marked, and is
  no second tab for the marked one. It is still never the copy.

  Changed on 2026-12-23, by the second re-check: where no other character's row has it, it is a tab
  of its own for the marked one after all. So it is where the other owner is a spectator, or a
  player of another campaign: it isn't certain whose creature it is, so both tabs stay. And so it is
  where two players own it and each one's character has a copy of it marked. Not counting an owner
  who plays no character here was the other way for the first: one tab where that owner is, say, the
  table's shared screen alone, but a tab that may act on a creature someone else was given.

  Changed on 2026-12-23, by the third re-check: nor may the marked one leave another player's row.
  Alice's unrenamed Duplicate of a Hound, marked for Vex, whom Bob plays, is on Thorin's row too,
  Thorin being Alice's. With Vex's summon of the Hound its copy it left that row, and Alice couldn't
  roll for it. The same answer holds, "Stays on Bob's row": a Duplicate that another player owns too
  has no kin, so it stays the constant's own copy, on a scene or on none, and the summon is a tab of
  its own, as in 0.62.0. It asks only who was given Owner, so one given a spectator has none either.
  dnd5e's own copy, which keeps its NPC's ownership, is on no row by who owns it, so it keeps its
  kin. RR7.

- **A character's own summon counts though its player doesn't own it in Foundry.** The roadmap says
  to count a token where a player owns it. A summon the Gamemaster places for a character is that
  character's already by rule 1, and setup 2's copies are made with the homebrew NPC's ownership,
  often no player's, so ownership alone would leave setup 2 at two tabs.
- **A renamed Duplicate stays two tabs.** A Gamemaster who builds a pet from an NPC duplicates it
  and names it. Folded, the summon of the NPC would take that pet's tab, and the pet, on the same
  scene, would have none; today it has one. The name is the only sign that tells the two apart.

  Changed on 2026-12-23, by the review: so does a renamed Duplicate of dnd5e's copy. dnd5e's own
  copy renamed, as a player names a pet, still shares one tab with its NPC. The rule holds for an
  NPC made in the world; for one from a compendium, see "Found, for the roadmap".

  Changed on 2026-12-23, by the fifth re-check: so does any Duplicate of dnd5e's copy, whatever its
  name (RR16). One left unrenamed shared the tab of the copy it was made from, which is none of the
  three setups. And dnd5e's marked copy, whatever its name, shares the tab with the copy made for
  the item granted again only while their NPC is in the world: once that is deleted, nothing says
  the marked one isn't such a Duplicate.

- **A compendium's NPC only under the copy's name,** for the same reason: two NPCs of one entry are
  often two creatures.

  Changed on 2026-12-23, by the fifth re-check: and only while it is the one such NPC in the world
  (RR15). Of two, nothing says which is the companion, so each keeps a tab of its own, as in 0.62.0,
  until the other is deleted or renamed. The other counts though no player owns it and it is on no
  scene.

- **An item that is gone is not taken for the constant's.** Added on 2026-12-23, by the review, on
  what the owner was told that day: if it isn't certain that two tokens are the same creature, both
  tabs stay, because hiding a creature a player needs is worse than an extra tab. So a one-use
  item's summon beside the constant companion is a tab of its own, and so is a pack it places, whose
  count can't be read of an item gone ("Keep their own tabs"), whether the constant's own item is
  there, gone too, or, for a Duplicate, none. The review's rule left out the last two: with the
  constant's own item gone, a one-use item's pack still took its tab, which a probe showed under
  both releases. The price is one direction of setup 2: with the new copy the one marked, the old
  copy's token left on a map is a second tab until it is removed, as in 0.62.0.

  Changed on 2026-12-23, by the re-check: this was so only of another copy of the NPC. It is now so
  of every summon of its kin, the two ways in under `isTheirsAlone` above among them. The price is
  the same: a token of its kin whose item is deleted later is a tab of its own from the next
  listing. It isn't so of a mark's own lineage: see the pack under "Found, for the roadmap".

  Changed on 2026-12-23, by the second re-check: nor is the world's own NPC, unlinked, beside
  dnd5e's marked copy, though the item that summons it is still there. It may be another item than
  the one that copy was made for, and a stack of one-use items is there until its last is used. The
  price is a second tab, as in 0.62.0, where it is the one item after all: its profile changed from
  the compendium's NPC to the world's, or its linked NPC unlinked after dnd5e copied it. And a token
  of its kin whose item is deleted later is a tab of its own as the item goes, not from the next
  listing.

- **Two items still there are two summons.** Added on 2026-12-23, by the third re-check, on what the
  owner was told that day. With the marked copy's own item gone, or an unrenamed Duplicate marked,
  two other items, both still there, may each summon the NPC, and nothing says which summon is the
  constant's. The first in item 188's order is its copy, and the other keeps a tab of its own, as in
  0.62.0, until the owner says otherwise (RR8). Only the items of the characters it's marked for
  count, so another character's summon, on that character's row as ever, makes no second one; nor
  does a pack, or a summon whose item is gone, each a tab of its own already. Marked for two
  characters, it has a summon of each one's as two. The price is a second tab where a player summons
  the one companion by either of two items and both summons stand.

  Changed on 2026-12-23, by the fourth re-check: a summon whose item is gone is a tab of its own
  already only where that item summoned the NPC. Where its profile names the marked one itself, its
  summon is the copy or folds into it, so while that is on a scene the item counts as one still
  there does, unless it is the marked one's own: what another item summons of the NPC keeps a tab of
  its own, as in 0.62.0 (RR11). The price is that second tab until the first summon is off the map,
  also where the table has one item for both: pointed at the marked one and used, then removed and
  granted again with its old profile, which names the NPC.

  Changed on 2026-12-23, by the fourth re-check: this is so of an NPC made in the world. Two summons
  placed as dnd5e's copies of one from a compendium share the one tab, whichever is marked, as in
  0.62.0 (RR13): see two items' summons, the last of "Found, for the roadmap".

  Changed on 2026-12-23, by the fifth re-check: with dnd5e's linked copy marked, an item whose
  profile names it summons a copy of that copy, so what any item summons of the NPC is a tab of its
  own for as long as the copy of the copy is in the world, whatever becomes of that item or its
  summon (RR16). And with a Duplicate marked, one item makes two summons too, where one profile
  names the Duplicate and another the NPC.

  Changed on 2026-12-24, by the sixth re-check: with dnd5e's copy marked, the two are its own item
  granted again twice, to the character who had it. What another character's item summons is a tab
  of its own, though the copy is marked for both, and so is what an item made apart summons,
  whatever else is summoned (RR18). The price is 0.62.0's second tab where the Gamemaster makes the
  lost item anew by hand, or gives it to the other character, or where the one granted again summons
  the NPC by another of its profiles.

- Nothing is decided by a spell's or a creature's own name: only by whether two actors' names are
  alike.

## Left alone, and why

- **Two of dnd5e's copies whose items are both there:** two summons, which may both be in play.
- **Neither end dnd5e's copy:** the homebrew NPC, or a second Duplicate, beside a marked Duplicate;
  and an unlinked homebrew NPC's own token, which dnd5e places without a copy. Nothing says they are
  one creature. The README says what to do: point the summon at the NPC marked.
- **With no token, the copy is never one of its kin.** A marked copy whose item is gone shows its
  own hit points once the newer copy is dismissed, not the newer one's.
- **Kin of one mark that is another mark's own lineage** stays the other mark's.
- **Two alike by every sign read as one:** dnd5e's copy and an NPC of one compendium entry and one
  name, both the same player's, and two copies of one NPC where one's item was used up and not
  granted again. With the NPC marked rather than the copy, 0.62.0 folds both already.

  Changed on 2026-12-23, by the review: the second of these is two tabs now, as either item gone is
  not taken for the other's, but where the marked copy's own item was used up and another item,
  still there, summons the NPC: that reads as the item granted again.

  Changed on 2026-12-23, by the re-check: the first is two tabs too, where an item now gone summoned
  the NPC.

  Changed on 2026-12-23, by the second re-check: and where the item is still there. So the first
  pair reads as one only where no item placed that NPC's own token.

  Added on 2026-12-23, found mending RR4: so do the summons of two other items both still there,
  with the marked copy's item gone or an unrenamed Duplicate of the NPC marked. The one tab acts on
  the newest placed and the other summon is on no row, as 0.62.0 has it with the NPC marked; with
  the copy or the Duplicate marked, 0.62.0 had three tabs. Whether the second summon should keep a
  tab is the owner's to choose.

  Changed on 2026-12-23, by the third re-check: no longer. The second summon keeps its tab until the
  owner chooses: see "Two items still there are two summons" above, and for the NPC itself marked
  "Found, for the roadmap".

  Changed on 2026-12-23, by the fifth re-check: and the first pair reads as one only where that NPC
  is the one in the world of its entry and name (RR15). A Duplicate of an import, under the import's
  own name, is that one NPC once the import is deleted, and reads as the import did.

  Changed on 2026-12-24, by the sixth re-check: and the second pair reads as one only where that
  other item is the same character's and has the profile's id too, as where both came from one
  original, or one was made from the other: a Duplicate, or a scroll of a spell beside the spell
  (RR18). Nothing says that it isn't the item granted again, so with the marked copy still on the
  map one of the two summons is on no row.

- **Two Duplicates of one of dnd5e's copies, whatever their names,** are two tabs. Added on
  2026-12-23: both carry that copy's item, so one item says nothing of them.

  Changed on 2026-12-23, by the fifth re-check: so are such a Duplicate, the one marked, and the
  copy it was made from, as a mark so made has no kin (RR16). With that copy the one marked, see the
  second under "Found, for the roadmap".

- **An entry duplicated inside its pack.** Added on 2026-12-23, by the fifth re-check: its
  `duplicateSource` names another entry. Should core keep that as it imports the entry, which can't
  be read here, dnd5e's copy names an actor that isn't in the world, which is read as one deleted
  since. So that copy, the one marked, and the NPC imported from the entry are two tabs, as in
  0.62.0. None of the actors in dnd5e's own packs names one: 779 at 5.3.3, 785 at 6.0.5.

- **The constant one unplaced while its NPC, another player's too, is on the map.** Added on
  2026-12-23: the NPC is on the other character's row alone and is never the copy, so the constant
  tab shows its own actor, with no token.

  Changed on 2026-12-23, by the second re-check: or the NPC is a tab of its own beside it, where no
  other character's row has it.

- **A player's other character.** Added on 2026-12-23, by the third re-check. Alice plays Thorin and
  Dain, and owns an unrenamed Duplicate marked for Thorin, so it is on both rows. Once Thorin
  summons the NPC, the one tab acts on the summon and is on Thorin's row alone, as 0.62.0 has it
  with the NPC itself marked. Alice still rolls for it from there.

- **An item deleted later** moves the list at its next listing, as no hook of the module's hears an
  item go for this.

  Changed on 2026-12-23, by the second re-check: it moves the list as it goes, as one made does. An
  item whose count is edited while its summons stand still moves it at the next listing, as in
  0.62.0.

## Protocol and older versions

- To an app that answers `"companions": 4`, a creature leaves the list and the constant one's
  `actorId`, `tokenId`, `sceneId` and `away` may be another token's. No field is added, and
  `PROTOCOL_VERSION` stays. The app needs no change.

  Changed on 2026-12-23, by the review: or the creature stays, its `of` without the characters it's
  marked for.

  Changed on 2026-12-23, by the second re-check: and the list goes again as an item is made or
  deleted, where that changes it.

- To an app that answers 3 or less nothing changes, which K44 and K45 pin.

  Changed on 2026-12-23, by the third re-check: nothing in what is listed, but one more list goes.
  Any app that reads companions, whatever it answers, is sent `companions.listed` again as the item
  that summoned a creature on it is deleted, the entry's `summon.item` then empty, and again as that
  item is made again, with no companion marked. Before, that went with the next change to the list.
  The app leaves an empty name out. K50b pins it (RR9).

- An older module lists the second tab as it does today, whatever the app.

## Tests

In `companions`, under both releases and Midi-QOL's stand-in; "59 harnesses, 148 runs" stays true.
The copies are made by dnd5e's own `fetchExisting`, taken from its source and run on the harness's
actors. Core's clone, its import from a compendium and its Duplicate are stood in for.

- **K44, K44b:** setup 1 from a compendium: the NPC dragged, then the newest placed each time; and
  what must stay two tabs or none: another name, another player's, no player's, `default` alone.
- **K45:** setup 1 linked, with no token and with tokens; the NPC another player's too; both marked.
- **K46:** setup 2; both items there; one of several at once; a form's item.
- **K47:** setup 3 by either name; renamed; the NPC itself, and another Duplicate.
- **K48:** Thorin's and Vex's copies of one NPC, never each other's, and another campaign's.
- **K49:** a player of two characters; an NPC that is a campaign character.

Changed on 2026-12-23, by the review: K44b and K45 list a creature another player owns too on Vex's
row alone; K46 has two tabs with the new copy marked, and a pack that is never the copy; K48's items
are both there. New are **K46b,** a one-use item's summon and its pack beside dnd5e's copy, its item
there or gone, and beside a Duplicate; and **K47b,** dnd5e's copy renamed, one tab with its NPC and
with the copy for the item granted again, and its Duplicates, renamed or not, with that copy and
with each other, the copy they're of there or gone.

Each fails on 2461072 but K48, a guard. Twenty-five faults put into the fix one at a time each fail
one of them under both releases.

Changed on 2026-12-23, by the review: the faults were put in anew for the rules as they now stand,
27 of them, and each fails one of the cases under both releases. K46b is a guard too: its tabs were
two on 2461072, and it fails on 91e1f96, the fix as it was reviewed.

Changed on 2026-12-23, by the re-check: K46b also has dnd5e's copy of a compendium's NPC marked, and
one, then three, of the world's NPC of its entry summoned by a one-use item, each its own tab; and
an unrenamed Duplicate of the copy such an item summoned marked, that copy's token placed before and
after it. Each part passes on 2461072 and fails on e21a318, the fix as it was re-checked. The faults
are 30 now, three of them of this rule, and each fails one of the cases under both releases.

Changed on 2026-12-23, by the second re-check: new are **K44c,** the NPC of the marked copy, which a
spectator or a player of another campaign owns too, or its token alone given one, and an NPC two
players own with a copy marked for each one's character; **K46c,** dnd5e's copy of a compendium's
NPC marked, and one, two, then three of the world's NPC of its entry summoned by another item still
there, by a stack of three, and by that copy's own item pointed at it since; and **K50,** an item
deleted while its summon stands and then made again, one list each time, and each tab rolled for as
listed. K48 also has a summon that is kin of two marks. K44c and K46c are guards: they pass on
2461072 and fail on 61deb94, the fix as it was re-checked. K50 fails on both. The faults are 37 now,
and each fails one of these cases under both releases; two more, in the line on several summoned at
once, fail item 188's K5 and K39.

Changed on 2026-12-23, by the third re-check: K44b also has the NPC itself marked and a second
import of its entry, each its own tab, which no case held (RR10). New are **K46d,** one item's
summon, then two items', beside dnd5e's copy whose item is gone and beside a Duplicate, with the NPC
a player's, one of them a pack, and another character's summon; **K46e,** an item that summons the
marked one itself, and another item's summon of the NPC after it; **K46f,** a marked copy itself
summoned as several, and its NPC after it; **K47c,** a Duplicate another player owns too, and those
that are no other player's; and **K50b,** the list sent to an app that answers 1 or 3 as a summon's
item is deleted and made again. K46d to K46f and K47c fail on 2461072, where the summon or the NPC
is no copy of the marked one, and on b386b46, the fix as it was re-checked, where a tab or a row is
lost. K50b fails on 2461072 alone, and K44b's new part holds on both. The faults are 58 now, and
each fails one of these cases under both releases.

Changed on 2026-12-23, by the fourth re-check: K46d also has one item's summon on the den and the
other's on the arena, in view, then hidden; and K46e an unlinked Duplicate's own summon on the den,
in view, then hidden. An item counts wherever its summon is, which no case held (RR14). K46e has a
one-use item's summon of the marked one itself too: before another item's summon of the NPC,
dismissed, and after it. The marked one is a Duplicate, linked or not, or dnd5e's copy whose own
item is gone, there also with that item's copy on Thorin's form as the one-use item. Then the NPC
itself is summoned by a one-use item, which leaves the other's the copy (RR11). That part fails on
d393c2b, the fix as it was re-checked, where the first two hold. The faults are 91 now, and each
fails one of these cases under both releases. The re-check's own are among them but for one, which
differs only for dnd5e's older `summonedCopy` flag.

Changed on 2026-12-23, by the fifth re-check: new is **K46g,** a Duplicate of dnd5e's marked copy,
renamed or not, on the arena, and the NPC dragged after it or summoned by the item granted again,
then the Duplicate deleted; the same with a Duplicate of dnd5e's copy of an import, where its copy
of the compendium's NPC is the one marked; and dnd5e's copy of its own copy marked, its item used
up, with that copy's own summon (RR16). K44b also has two NPCs of the marked copy's entry and name,
both Alice's, on the arena, then the second no player's and on no scene, then deleted; and dnd5e's
copy of an import renamed since, beside a second import (RR15). K46e also has one item with a
profile for the marked Duplicate, linked or not, and one for the NPC. With dnd5e's copy marked, what
another item summons of the NPC is a tab of its own there once that copy's own summon, a copy of it,
is dismissed too. And in K47b dnd5e's copy whose NPC is deleted, and an unrenamed Duplicate of
dnd5e's copy, are two tabs.

Five conditions had no case (RR17). K44b now has an NPC of the copy's name from another entry, and
from none, and that the creature of an NPC no player owns is never made up; K45 the copy marked for
two characters, the NPC one's player's alone; K46 a Dire Wolf summoned by another item; and K48
another character's copy marked, beside the character's own summon. Where a condition's only case
had a copy of dnd5e's copy, it has another: K46b dnd5e's copy for another item, unlinked since,
placed by a one-use item, and K46e dnd5e's marked copy, unlinked since, placed by a one-use item, by
its own item's copy on Thorin's form or by the item that summons the NPC too. And K47c has dnd5e's
older copy, flagged `summonedCopy` alone.

Each tab given back is missing on 9e4c6a5, the fix as it was re-checked, and there on 2461072; the
cases for RR17 hold on 9e4c6a5. The faults are 118 now, and each fails one of these cases under both
releases, the re-check's one for the older flag among them.

Changed on 2026-12-24, by the sixth re-check: the harness's summon writes its profile's id, as dnd5e
does, one id for every item there but `OTHER_ITEM`, so K46d's two items beside dnd5e's copy and
K50's item are its own granted again. New is **K46h,** another item's summon beside dnd5e's marked
copy whose item is gone: that copy on the map, then dismissed, then beside the summon of the item
granted again; the same with dnd5e's copy for the item granted again, unlinked since, placed by
each; and the marked copy's own item, there, given dnd5e's copy for another item, unlinked since
(RR18). K46 also has a summon by the item's copy on Thorin's form by another profile, and the form's
summon the one marked, before the form ends and after it; and K48 Vex's summon marked for Thorin,
its item there, with his item's id or not, or gone, beside the NPC, Alice's, and his own summon
(RR19). With dnd5e's copy for one's item marked for both, the other's summon is a tab of its own:
Vex's in K46d, where it was the copy, and Thorin's in K48. K44b now renames the second of two NPCs
of one entry, where it deleted it, and K48 has the NPC itself marked for Vex beside Thorin's marked
copy: two rules no case held (RR20). K46h and the parts for RR18 and RR19 fail on d947db4, the fix
as it was re-checked, and those for RR20 hold there. The faults are 149 now, and each fails one of
these cases under both releases.

Changed on 2026-12-24, by the seventh re-check: new is **K46i,** dnd5e's copy that names no item,
its placement skipped, beside a summon by the item it was made for, by another of Thorin's, and by
Vex's, the copy marked for both: on no scene, dragged on after the summon and before it, and
unlinked since; then the NPC itself, Alice's, dragged on, the one tab (RR22). The tabs given back
are missing on d9f6dda, the fix as it was re-checked, and there on 2461072. K46's Dire Wolf is
beside a compendium's linked copy now, and K46c has one too: each names its item, and beside one
that names none the new rule alone gives those tabs. The faults are 158 now, and each fails one of
these cases under both releases.

**A paired e2e check worth having,** not written: in `e2e/constant-e2e.mjs`, a campaign of its own
where dnd5e's copy of the Steel Defender is the one marked and Alice owns the NPC. The NPC's token
placed on the arena while the copy's is on the den: no tab of its own through a read's window, as
part 6 watches, and the constant tab not away. With module 0.62.0 it would show the second tab, so
it would pair with this commit.

## To check at the table

1. Mark dnd5e's copy of a summoned Steel Defender (its row says "dnd5e's copy for a summon"), then
   drag the NPC of the same name its player owns onto the map: one tab, on that token.
2. With a linked homebrew companion, remove the item that summons it, give it again and summon: one
   tab, on the new summon.

   Changed on 2026-12-23: with the first summon's copy the one marked. With the new one marked
   instead, the old token, if left on a map, is a tab of its own.

   Changed on 2026-12-24, by the sixth re-check: given again as a copy, as from the Items sidebar.
   One made anew is another item: two tabs (RR18).

3. Duplicate a linked homebrew companion, mark the Duplicate unrenamed, and summon the original: one
   tab. Rename the Duplicate and put both on the map: two.

   Changed on 2026-12-23: with a companion made in the world, not imported from a compendium.

   Changed on 2026-12-23, by the fifth re-check: a Duplicate of dnd5e's copy of it, marked, is two
   tabs with that copy's summon, renamed or not (RR16).

4. With two characters whose companions are made from one NPC, summon both: each keeps its own.
5. Added on 2026-12-23: rename dnd5e's marked copy, then drag its NPC onto the map: one tab.

   Changed on 2026-12-23, by the fourth re-check: with a companion made in the world. One summoned
   straight from a compendium is two tabs (RR13).

6. Added on 2026-12-23: with the companion on the map, summon the same linked NPC by an item its use
   destroys: two tabs.

   Changed on 2026-12-23, by the fourth re-check: with dnd5e's copy or a Duplicate marked, and a
   companion made in the world. With the NPC itself marked, or one from a compendium, it is one tab,
   as in 0.62.0 (RR13).

7. Added on 2026-12-23: mark dnd5e's copy of a companion summoned from a compendium, and put it on
   the map. Import that NPC into the world, leave its name and its token as they are, and summon
   three of it by an item its use destroys, whose profile names the imported one: four tabs.
8. Added on 2026-12-23: as 7, but summon one, by an item that is still there after it: two tabs,
   each acting on its own token.
9. Added on 2026-12-23: as 1, with a user who plays no character here made an owner of that NPC too:
   two tabs.
10. Added on 2026-12-23: as 2, then delete the item given again: the new summon gets a tab of its
    own with nothing else touched.
11. Added on 2026-12-23: as 3, the Duplicate unrenamed, with a player made its owner whose character
    it isn't marked for: it stays on that character's row, and the summon is a tab of its own.
12. Added on 2026-12-23: as 3, the Duplicate unrenamed, then summon the original by a second item,
    the first still there: two tabs, each acting on its own token.
13. Added on 2026-12-23, by the fourth re-check: as 3, the Duplicate unrenamed, but first summon the
    Duplicate itself, by an item its use destroys, then the original by another: two tabs, each
    acting on its own token.
14. Added on 2026-12-23, by the fifth re-check: as 1, with that NPC imported from the compendium
    twice under one name, both the player's and both dragged onto the map: three tabs. Delete one of
    the two: one tab.
15. Added on 2026-12-23, by the fifth re-check: with a linked homebrew companion, mark dnd5e's copy
    of it, duplicate that copy in the sidebar and put the Duplicate on the map, then drag the
    original on, its player's: two tabs, the constant one acting on the Duplicate. Delete the
    Duplicate: one tab.
16. Added on 2026-12-24, by the sixth re-check: with a linked homebrew companion summoned by an item
    its use destroys, mark dnd5e's copy of it and leave it on the map, then summon the same NPC by
    another item, one not from the same original: two tabs, each acting on its own token. So too by
    another character's item from that original, the copy marked for both.
17. Added on 2026-12-24, by the sixth re-check: have the Gamemaster's NPC summon a linked homebrew
    companion by an item of its own, and mark dnd5e's copy of it for a character. Make that
    character's player an owner of the companion itself, and put that on the map too: two tabs.
18. Added on 2026-12-24, by the seventh re-check: summon a linked homebrew companion, but skip
    placing it. Mark the copy dnd5e left in the sidebar and drag it onto the map, then summon the
    companion again: two tabs, each acting on its own token.

## Found, for the roadmap

Added on 2026-12-23. Each is 0.62.0's own behaviour and is left as it is here. Each was run in the
harness on 2461072 and on this lane's head, under both releases, with one result. Lines are of
`scripts/creatures.mjs` at 2461072, then at this lane's head. What Foundry's Duplicate keeps of an
actor, its flags and its `_stats.compendiumSource`, is the harness's stand-in: core's source can't
be read here.

- **A renamed Duplicate of an NPC that came from a compendium loses its tab to the summon.** The
  Duplicate and dnd5e's copy name the same entry, so the copy is in the marked Duplicate's lineage,
  which asks no name (`constantCopies`, `:230-232`, now `:263-265`). Mark the renamed Duplicate,
  Rusty, and put it on the map, then summon the NPC: one tab, named Rusty, acting on the summon. The
  same is so of a renamed Duplicate of dnd5e's copy of such an NPC. The review's R4.
- **A renamed Duplicate of dnd5e's marked copy is taken for its copy.** The Duplicate keeps the
  flags and its `duplicateSource` is the marked actor, so it reads as dnd5e's copy of it (`isCopy`
  and `duplicate`, `:223` and `:231`, now `:714` and `:264`). Mark dnd5e's copy, put a pet made from
  it on the map, and the one tab acts on the pet, which has none of its own. The review's A13.
- **A player's linked NPC, marked for another player's character, leaves its own player's row once
  its copy is another creature.** Added on 2026-12-23, by the second re-check. The constant
  companion is listed under the marked actor's id, which is a linked NPC's own key too, so the NPC
  isn't listed beside it (`note`, `:358-361`, now `:438-441`). Give Alice a linked Hound, mark it
  for Vex, another player's, and put it on the map: it is on both characters' rows. Summon it for
  Vex: the one tab is on Vex's row alone and acts on the summon, and the Hound's own token is on no
  row. The owner's answer was "Stays on Bob's row". The second re-check's RR6.

  This lane adds one way to it. With Alice's unrenamed Duplicate of that Hound the one marked for
  Vex, the summon is now its copy, so the Duplicate's own token leaves Alice's character's row; on
  2461072 it stays there.

  Changed on 2026-12-23, by the third re-check: no longer. A Duplicate another player owns too has
  no kin now, so it stays on that row, as on 2461072 (RR7). One of a Hound that came from a
  compendium still leaves it, as there: dnd5e's copy names the same entry, so it is of the
  Duplicate's own lineage.

- **With the NPC itself marked, a pack placed by a one-use item takes the constant's tab.** The item
  is gone before its summons are placed, so `manyAtOnce` (`:604`, now `:829`) can't read the count
  and reads it as one: the pack is folded, and its last placed is the copy, over the companion's own
  token. The owner's answer was "Keep their own tabs". Found mending R2.

  Changed on 2026-12-23, by the re-check: it is so too with dnd5e's own unlinked copy of a
  compendium's NPC marked, where the one-use item names the same entry. dnd5e uses the one copy for
  every item, so the pack is that copy's own tokens.

- **With the NPC itself marked, the summons of two items still there share the one tab.** Added on
  2026-12-23, by the third re-check. Each of dnd5e's copies of the NPC marked is of its lineage,
  whichever item it was made for, and so are an unlinked one's own tokens. Mark the Hound and summon
  it by two items, both still there: the one tab acts on the newest placed, and the other summon is
  on no row. With dnd5e's copy or a Duplicate marked, each has a tab (RR8).

  Changed on 2026-12-23, by the fourth re-check: so it is where the NPC was made in the world. Two
  placed as dnd5e's copies of one from a compendium share the one tab with dnd5e's copy or a
  Duplicate marked too, as in 0.62.0: such a copy names the marked one's own entry, so it is of its
  lineage (RR13).
