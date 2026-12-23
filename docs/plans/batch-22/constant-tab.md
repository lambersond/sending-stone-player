# Batch 22: constant-tab, a constant companion's one tab (item 188)

Part of [batch 22](README.md), which wins where the two differ. Added to the batch on 2026-12-21, on
the owner's word, "Add 188 to batch 22". Module scripts, PROTOCOL.md and README.md are cited at
dffd17a, the rename lane's landing (`scripts/creatures.mjs` is the same at cdc24f2, where the other
area plans cite the module); the app at 763e944; dnd5e's at its pinned 5.3.3 and 6.0.5 in the
module's `.cache/dnd5e/`. Planned from an investigation of the second tab's paths, each rebuilt
against the module's stand-ins and the likeliest end to end in the app, and from a prototype of
both module commits in a scratch copy of the module at dffd17a, run in the module harness ("Tests
and proofs for the reviewer"); nothing of it is committed but this plan.

Changed on 2026-12-23 to match the build: the module's commits landed as 5fa7455 and 0a650d0 and the
app's e2e commit as cda727b, after `midi-someone`'s app commit, run with the module at 5fa7455
(README.md). The order as built (0a650d0): one not given another player on the token first, in
commit 1's two passes; among each, one not summoned among several at once; then the active scene's,
then Foundry's order of scenes; within a scene, one in view before a hidden one, then the newest
placed first. No combat rank: the owner answered on 2026-12-22, "Newest placed wins". Another
player's token is an unlinked one whose own delta gives Owner to a user, not a Gamemaster, who plays
none of the mark's characters; a user it doesn't know, the `default` level and anything below Owner
don't count. `manyAtOnce` reads the profile the summon names, its count trimmed, "" or "1" one and
anything else, a formula among them, several, and anything it can't find one. K37b, K39b, K43b and
K43c join the planned cases; `companions`' three runs go from 107, 110 and 106 to 118, 121 and 117.
Part 6 waits for the page's read after the summon, then watches the tabs through `SEEN_WITHIN` more;
`constant` wants 25 in each of its three runs, and with the module at 3ce36f3 fails at 16 of 25.

## The item

188, asked for by the owner on 2026-12-21 (Eastern), after the session before: "one thing I noticed
during the last session. A player has a constant companion, and that companion is then added to a
scene; it gets a duplicate tab. This confused the player, as it was pinned, and the character tab
for the token on screen didn't make sense to them. I agree with this. Is there a way we can make it
so that constant companions don't get multiple tabs when they are added to a scene?" Both ways
doubled it: "If I pressed `use` to get the steel defender from the app it dupp'd it. When I added
it via the drag-n-drop from the actors in foundry it dupp'd it." Asked whether another token of it
was already on a scene when it doubled: "Yes another token". Asked whether two tokens of it on the
same scene should still give one tab: "One tab always".

A constant companion takes one of its tokens as its copy (`constantCopies`,
`scripts/creatures.mjs:182-269`): of the marked actor or of dnd5e's copy of it (`bases`,
`:205-227`), the active scene's first, then each scene's in Foundry's order, and within a scene its
tokens in the order Foundry holds them (`:251-257`), hidden or not. `companionsOf` (`:300-407`)
lists it by the marked actor's id and claims that one token's key (`claimed`, `:321-330`); every
other token of the same creature is listed as any creature is: a summon of one of its characters as
`summoned` (`:355-358`), an unlinked token its player owns as `owned` (`:361`), and a linked NPC its
player owns, wherever its tokens are, as `owned` by its own id (`:365-370`). The app keeps one tab a
key (`companionRow`, `src/utils/companion-row.ts:19-40`). So with last session's token left on
another scene, a hidden one, or a second on the active scene, a new one placed by Use in the app or
dragged from the Actors sidebar gives two tabs: the pin on one token, the other token a tab of its
own, "Summoned by Thorin with Steel Defender" or "Thorin's companion", on another scene or not.
The app's end-to-end rebuild showed both of the owner's ways, Use and the drag, each with an older
summoned token on another scene, and Use twice on one scene: two tabs each, still two after a
reload, one again once the extra token was deleted.

## The design, by file

Two module commits; the app's part is one paired e2e check.

- **`scripts/creatures.mjs`, `constantCopies`, commit 1:** each copy gains `lineage`, a `Set` of the
  world actor ids its tokens may be of, read from `bases` after it's built (the marked actor and
  dnd5e's copies of it, by today's links, `:212-226`): one loop over `bases`, each id added to the
  `lineage` of every mark it lists. And `claim` (`:234-247`) leaves another player's token for last:
  an unlinked token whose own delta gives Owner to a user, not a Gamemaster, who plays none of a
  mark's characters (`characterPlayers`, `scripts/characters.mjs:226`, already imported), as one the
  Gamemaster gave another player on the token, is that mark's only where no other token of it is.
  The scenes' pass (`:255-257`) runs twice, first passing such tokens by, then taking them; the
  shared first pass for linked tokens (`:252-254`) is as today, a linked token's owners being its
  world actor's; and a `Set` of the tokens taken keeps the second pass from giving one token to two
  marks. Without it, a token Bob was given, placed first or on the active scene, would be the copy,
  and Alice's own token, folded in, no tab at all (K43). Nothing else in it changes in commit 1; its
  JSDoc (`:153-181`) and `@returns` say `lineage` and the rule.
- **`companionsOf`, commit 1,** only where `constant` (an app that answers companions 4): as each
  constant entry is noted (`:323-329`), each id of its lineage maps to the characters it's marked
  for (`folded`, a `Map` of `Set`s, from the copy's `characters`; never the entry's `of`, which by
  rule 2 adds the characters of every player who owns its actor), and a local
  `rest = (actorId, of) => of.filter(character => !folded.get(actorId)?.has(character))` gives the
  characters a token is still listed for. The summoned branch (`:357`) notes
  `rest(token.actorId, [summoner])` and `continue`s as today, so a summon folded in is never then
  listed as owned; the owned branch (`:361`) notes `rest(token.actorId, ownersOf(actor))`; the world
  linked loop (`:367-369`) skips an actor in `claimed` (a linked copy's own id) and notes
  `rest(actor.id, ownersOf(actor))`. `note` already skips an empty `of` (`:315`). So a token of a
  constant companion's lineage is never a second tab of a character it's marked for, on any scene (a
  hidden token is listed by neither branch of the scenes' loop today, `:347`); one also listed for
  another character (a token Bob owns too, of Vex) stays listed for that character alone, as the
  owner chose ("Stays on Bob's row (Recommended)"); and Vex's own summon of an NPC marked for Thorin
  stays Vex's tab though Vex's player owns the NPC too (K42), as Vex's summon of dnd5e's copy does
  today (K7). With `constant` false nothing is folded: the lists at 3 and below, and the hello's
  `companions` and `companionsEverywhere`, are byte for byte as today. Its JSDoc (`:271-299`) says
  so.
- **`constantCopies`, commit 2, which token the one tab acts on:** the passes (`:251-257`) walk one
  list, `candidates`, each token of an actor in `bases`, from every scene, ordered by: one not
  summoned among several at once before one that is; then the active scene, then Foundry's order of
  scenes; within a scene, one in view before a hidden one; then a scene's tokens read from its last
  in the order Foundry holds them, the newest placed first where Foundry holds them in the order
  placed ("Calls made"). Another player's token still comes after every other, whatever its place in
  `candidates`: of the two passes after the shared one, the first passes it by, as in commit 1. As
  the owner chose, "Newest placed (Recommended)": a companion summoned again beside its old token,
  perhaps at 0 hit points, is the new one, and the pin shows and commands it. The order reads only
  `token.hidden`, the token's delta's summon flag and its world actor's (as `claim` reads them,
  `:240`), never a token's synthetic actor: `claim` still makes up only the token it takes (`:243`).
  The claim itself, a token to its own actor's mark first, and the shared first pass for linked
  tokens, are unchanged. Its JSDoc and comment say the order.
- **`manyAtOnce(flag)`, commit 2, private, beside `summonerOf` (`:532-536`):** true where the
  creature's `flags.dnd5e.summon` names a profile that places more than one. dnd5e writes
  `{ level, mod, origin: item.uuid, activity: id, profile: profile._id }` (5.3.3
  `module/documents/activity/summon.mjs:268-274`, 6.0.5 `:261-267`) and places
  `profile.count || "1"` of it (5.3.3 `:504`, 6.0.5 `:500`); so the summoner's item from `origin`
  (`Actor.<id>.Item.<id>`), its activity by `activity`, the profile by `profile`, and a count other
  than `""` or `"1"` is several, a formula among them ("Left as they are"). Anything not found is
  one. The summoned branch passes
  `several ? [summoner] : rest(...)`, so a pack's tokens stay their summoner's own tabs, as the
  owner chose ("Keep their own tabs (Recommended)"), and the pack's last in the order keeps the pin
  off them while any other token of it stands. It's in commit 2, beside the order that ranks it,
  though commit 1 folds a pack's tokens until then: both ship in 0.62.0, and no release holds commit
  1 alone.
- **No other script.** `creature-sync.mjs` already lists anew on what the order, the claim and the
  fold read: a token's `hidden`, `actorId` and `delta` (`TOKEN_KEYS`,
  `scripts/creature-sync.mjs:49`), a delta's `ownership` and `flags` (`DELTA_KEYS`, `:55`), a world
  NPC's (`NPC_KEYS`, `:61`), a character's ownership and any user changed (`:674-679`), created and
  deleted tokens and the active scene. Not an item: no hook watches one (`registerCreatureHooks`,
  `:656-681`), and `manyAtOnce` is the first thing the list reads of one, so a summon profile's
  count changed, or the summoning item deleted or replaced, reaches the app only with the next list
  made for another reason, as a token placed, changed or deleted, or an actor or user changed
  ("Risks"). No script, no layer and no harness run is added: the guard, `LAYERS`, CLAUDE.md and "59
  harnesses, 148 runs" stay.
- **The app:** nothing but the paired check. A key the module stops listing is shown gone until it's
  seen and left, as today (`companionRow`): an app at 4 sees each extra tab go once, struck.

## The commits, in order

In lane 1, after `midi-someone`'s module commit 2:

1. **Module, `fix(companions): a constant companion's other tokens fold into its one tab (188)`:**
   `lineage`, `folded`, `rest` and the claim's rule as above; the harness's K5 and K30 additions and
   K35, K37, K41, K42 and K43 (below); PROTOCOL.md's rules 4, 8 and 9 and an entry; README.md's
   sentence and Layout row; a "Since module 0.62.0" sentence on `test/harness-all.sh`'s `companions`
   comment (`:86-91`). No existing assertion changes.
2. **App, paired with module commit 1,
   `test(e2e): constant part 6, a second token of the copy on the den, no tab of its own (188)`:**
   in `e2e/constant-e2e.mjs` part 6 (`:366-392`), with `sdtok` on the arena and its checks done,
   `summoned(den, steelCopy, thorin, 'steelDefender', …)` (`e2e/world-030.mjs:921`), its `id`
   `'sdx2'`, `name` `'Steel Defender'` and `activity` `'sdSummon'`, as Use in the app places one;
   then `settled()` and the page's next read (`SEEN_WITHIN`, `:182`), and one check:
   `tabKeys(alice)` (`:145`) holds no `den-sdx2`, the constant tab `STEEL` still last, with no
   `data-away`; then `sdx2` deleted before `sdtok` is. Its header (`:1-21`) gains "a second token,
   of dnd5e's copy, summoned onto the den while the arena's is the one it uses: no tab of its own
   (module 0.62.0)". One more in each run that reaches part 6: `e2e/regress.sh:384-386`'s
   `run constant 24` (plain, `MIDI=1`, `DND5E6=1`) become 25; the `SKEW=053` run (`:387`) skips part
   6 and stays 7; the comment above them (`:375-383`) says so. Run with the module checkout at
   commit 1. No source or Jest change.
3. **Module, `fix(companions): which token a constant companion's one tab acts on (188)`:** the
   order and `manyAtOnce` above; K36, K38 and K39; K29, K32 and K34 as below; PROTOCOL.md's rule 9
   order sentence and an entry; README.md's sentence.

The PROTOCOL.md entries go under "Additions within protocol 2" after 182's (README.md, "The
commits, in order").

## Protocol

- **Rule 9's bullet "The token its copy is isn't listed again"** (`PROTOCOL.md:1083-1084`), commit
  1: its last clause, "any other token of it is listed by rules 1 and 2.", becomes "since module
  0.62.0, to a listener that answers 4, no other token of its lineage (the marked actor and dnd5e's
  copies of it, above), nor any linked actor of that lineage its players own, is listed for the
  characters it's marked for, one also listed for other characters being listed for those alone;
  before 0.62.0, any other token of it is listed by rules 1 and 2." Commit 2 adds ", but for one
  summoned among several at once, whose summon's profile places more than one, listed by rules 1 and
  2 as before" after "for those alone". The characters it's marked for, not its `of`: a summon of it
  by another character whose player owns its actor, as Vex's, is that character's still.
  Changed on 2026-12-23 to match the build: from the documents pass, PROTOCOL.md gives the summon of
  several as one "whose summon's profile's count is other than 1, one whose count is written as a
  formula among them, though it may place one", as `manyAtOnce` reads a profile's count.
- **Rule 4** (`:1035-1036`, "Since module 0.54.0 a constant companion's copy is listed once, as
  constant (rule 9)."), commit 1, gains "Since module 0.62.0, to a listener that answers 4, the
  other tokens of its lineage that rule 9 folds into it are listed in it, for the characters it's
  marked for." **Rule 8's last sentence** (`:1052-1053`, "A token left on an old map is a companion
  until it's deleted or hidden."), commit 1, is followed by "Since module 0.62.0, to a listener that
  answers 4, it's no companion of its own for a character whose constant companion rule 9 folds it
  into." Each defers to rule 9, which says which tokens fold in and for whom, and commit 2's
  exception for a summon of several is rule 9's alone.
- **Rule 9's first bullet, the order** (`:1062-1063`, "The active scene's comes first, then the
  first in Foundry's order of scenes, then of tokens."), commit 1, gains after it "Since module
  0.62.0 an unlinked token whose own delta gives Owner to a user, not a Gamemaster, who plays none
  of its characters, as one given to another player on the token, is its copy only where no other
  token is." Commit 2 makes both sentences one: "Since module 0.62.0, tokens not given another
  player so come before those that are; among each, one not summoned among several at once before
  one that is; then the active scene's first, then the first in Foundry's order of scenes; within a
  scene, one not hidden before a hidden one, then a scene's tokens from its last in Foundry's order
  (the newest placed, where Foundry holds them in the order placed). Before 0.62.0, the active
  scene's first, then the first in Foundry's order of scenes, then of tokens."
  Changed on 2026-12-23 to match the build: as `claim`'s second pass, already in commit 1, takes
  such a token for any mark still without a copy, it was the copy where no token of it not so given
  could be, not only where no other token was, as under the call "Another player's token, last";
  commit 2's one sentence, as landed, says only that tokens not given another player come before
  those that are.
- **Additions within protocol 2** (`:1971`, after 0.61.0's, which end at `:3079`), commit 1: "Module
  0.62.0 lists a constant companion once, to a listener that answers `"companions": 4`: no other
  token of its lineage, nor any linked actor of that lineage its players own, is listed for the
  characters it's marked for, and one also listed for others is listed for those alone; an unlinked
  token given Owner on it to a player of none of its characters is its copy only where no other
  token is ([Companions](#companions), rules 4, 8 and 9). Nothing new is sent: a token listed beside
  it as summoned or owned leaves the list. A listener that answers 3 or less is listed as before."
  Commit 2: "Module 0.62.0 takes a constant companion's copy among its tokens in a new order: those
  not given another player first, and among each, one not summoned among several at once first,
  a summon of several being listed as before; then the active scene's, then Foundry's order of
  scenes; within a scene, one not hidden first, then a scene's tokens from its last
  ([Companions](#companions), rule 9). Only values change."
  Changed on 2026-12-23 to match the build: from the documents pass, commit 1's entry says such a
  token is its copy "only where no token of it not so given can be", as `claim`'s second pass takes
  one for any mark still without a copy, even beside a summon another character made; and commit 2's
  names among the summons of several "one whose profile's count is written as a formula".

`PROTOCOL_VERSION` doesn't change. **An older app** (companions 3 or less) is listed byte for byte
as today: nothing is folded where `constant` is false. **An older module** with this app: nothing
changes, the app's part being a check.

## Calls made

- **"Newest placed" is a scene's tokens read from its last,** not `_stats.createdTime`: the
  stand-in's tokens have no `_stats` (`placeToken`, `test/fvtt/token-core.mjs:208-240`), its
  `Scene.tokens` is a `Map` kept in the order tokens were made (`Collection`, `:35-42`), dnd5e reads
  no token's `_stats`, and Foundry core's source isn't in the tree. So it is the newest placed only
  where Foundry holds a scene's tokens in the order placed, which nothing here shows: a token placed
  this session is likely last, a `Map` adding at its end; after a reload or a world relaunch the
  order is whatever Foundry sends, unknown here (today's order, each scene's tokens in Foundry's
  order, rests on no more). Were it otherwise, the pin would take another token of the same
  creature, still one tab. "To check at the table" reloads and relaunches to see it; should the
  order not hold, `_stats.createdTime`, read where both tokens have it, with stand-in tokens given
  it, is the fix.
- **No hit-point rank,** as a downed token after a living one: a delta's hit points changing lists
  nothing anew (`DELTA_KEYS`, `scripts/creature-sync.mjs:55`, has no `system`), so the pin wouldn't
  follow a token dropping to 0; newest-first serves a re-summon without it.
- **The fold by lineage, not by the claimed key:** the claimed key alone is today's behaviour, and a
  linked mark's own token beside dnd5e's linked clone of it (K37), two actors of one lineage, is two
  keys.
- **A token also listed for another character keeps that character's tab,** the owner's choice; a
  pack's tokens keep theirs, the owner's choice too.
- **The fold by the characters it's marked for, not by its `of`:** its `of` adds, by rule 2, each
  character whose player owns its actor; folding by that would take a summon of it by such a
  character (Vex's, while Bob owns the world NPC marked for Thorin) off that character's row and
  into a tab whose copy is Thorin's (K42).
- **Another player's token, last:** an unlinked token whose own delta gives Owner to a player of
  none of a mark's characters is that mark's copy only where no other token is, so the pin stays on
  a token its own players command and Alice's own token is never folded into a pin on Bob's (K43).
  It's read from the token's own delta, not its actor's ownership: a world NPC's owners are rule
  2's, the same for every unlinked token of it, and a Gamemaster's Owner never counts. Where Bob's
  is its only token, it is the copy, as today.
  Changed on 2026-12-23 to match the build: as `claim`'s second pass takes such a token for any mark
  still without a copy, it's the copy where no token of it not so given can be, not only where no
  other token is: beside a summon of it by another character, which `summonerOf` keeps from the
  mark, the first token given another player is the copy; and so for commit 1's words under "The
  design, by file".
- **Not in this batch, the owner's choice ("Later batch (Recommended)"):** the rarer lineages, item
  189, in no batch yet: a lineage read either way round where one end is dnd5e's copy (where dnd5e's
  copy is the one marked, dragging the NPC it was made from; a linked NPC a player owns whose clone
  is marked), sibling clones of one template (where dnd5e's copy is the one marked, a sibling copy
  dnd5e makes of the same NPC once the summoning item is granted again; marking the NPC itself gives
  one tab), and a homebrew template's clone (where the NPC marked is a sidebar Duplicate of the
  homebrew NPC the summon names, dnd5e's copy of that NPC), with a guard that a token reached only
  so counts where its characters' players own it; a harness case K40; about a day.
- **Left as they are, said plainly:**
  - **A summon whose profile names another creature than the one marked** (another pack's entry, a
    hand-made NPC marked with no compendium source, a Challenge Rating card's pick): its tokens are
    no tokens of the mark: the summon is its own tab, and the constant one shows another token or
    none. For a profile naming a creature, the Gamemaster points it at the NPC marked, or marks an
    NPC imported from the pack entry it names, which then gives one tab. A Challenge Rating summon
    picks from a compendium each time (`queryActor`, dnd5e 5.3.3
    `module/documents/activity/summon.mjs:150`, 6.0.5 `:141`), so a hand-made NPC marked for it
    stays two tabs; marking the NPC imported from the pack entry it picks gives one while it picks
    that one. The module's README and ROADMAP's Known limits say so.
  - **Copies Foundry makes alone,** without dnd5e's flag: a world actor duplicated in the sidebar,
    or dragged in from a compendium. They're no copy of the mark: where a player is given Owner of
    one, it shows as that player's own tab beside the constant one, as today (a sidebar Duplicate
    kept linked even with no token placed; a compendium drag while its token is). The Gamemaster
    drags the marked NPC itself from the Actors sidebar instead; the module's README and ROADMAP's
    Known limits say so.
  - **A summon profile's count that is a formula** (a scale value, an `@` reference, dice): dnd5e's
    count is a `FormulaField` (5.3.3 `module/data/activity/summon-data.mjs:41`, 6.0.5 `:45`) rolled
    as it places (`summon.mjs:504`, `:500`), and `manyAtOnce` reads the profile, not a roll, so it
    counts such a profile several though it may place one: its tokens keep their own tabs beside the
    constant one, the side the owner chose for a pack, never a pack folded in.
  - **A summon of several,** as above; and a mark of both an NPC and dnd5e's copy of it, two
    constant companions as today.
  - **A player who owns the NPC marked but plays none of the characters it's marked for** (rule 2
    puts their character in its `of`): their character's row holds the constant tab, acting on the
    token the order takes, beside a tab for each other token of it listed for their character, a
    summon of it by their character or an unlinked token of it they own, as before 0.62.0. A
    critic's break case showed it: Vex's row, the constant acting on Thorin's Owl dragged onto the
    arena, and Vex's own summon of it beside it. The fold is by the characters it's marked for alone
    ("Calls made", K42), so such a row keeps two tabs of one creature.
  - **Marking an NPC whose token is already listed:** its key changes, so the old tab shows gone
    once, as today.

## Questions for the owner

Asked on 2026-12-21 and answered that day at 8:06 PM (Eastern), each as recommended:

- **Which token the one tab acts on:** "Newest placed (Recommended)", over the earliest placed.
- **A second token another player owns:** "Stays on Bob's row (Recommended)".
- **The rarer setups:** "Later batch (Recommended)": item 189.
- **Summons of several:** "Keep their own tabs (Recommended)": `manyAtOnce` stays.

None of the four is open. One more, found by the critics on 2026-12-21 and not asked yet, is the
owner's call: whether a token in the active combat should outrank the newest placed ("Risks"). It
gates module commit 2; with no answer by then, it's built as planned, with no such rank: the newest
placed, the active scene's first.

Added on 2026-12-22, on the owner's word: asked and answered that day at 7:51 AM Eastern, "Newest
placed wins": no rank for a fight, whether or not another token of it is in a combat. None is open.

## Tests and proofs for the reviewer

**The module harness, `test/fvtt/companions.mjs`,** in all three of its runs (`X=1 SLIM_CHECK=1`,
`MIDI=1`, `X=1 DND5E6=1`), so under dnd5e 5.3.3 and 6.0.5:

- **K5** (`:2522-2541`) and **K30** (`:3262-3274`), commit 1: beside their copy checks, no
  `den-sd1` or `arena-sd2` key in the list nor in any `companions.listed` posted through K5, and no
  `kMoor-sdm1` or `den-sdd1` key in K30.
- **K35,** commit 1: an unlinked Owl Alice owns (`kOwlU`), marked for Thorin, its tokens on the den
  then the arena: the constant's copy the arena's, no owned key of either; at 3 (`constant` false),
  both owned entries as today.
- **K37,** commit 1: the linked Hawk marked for Thorin, its own linked token and dnd5e's linked
  clone of it (flagged `isAutoImported`, Thorin's summon, `duplicateSource` `Actor.hawk`), on either
  scene: listed once, `hawk`, constant, its `actorId` the active scene's token's; never a key of the
  clone's.
- **K41,** commit 1: a third token of the Owl, its delta's ownership Bob's: listed `den-ow3`, owned,
  `of` `['vex']`.
- **K42,** commit 1: a world Owl Alice and Bob both own (`kOwlS`), marked for Thorin, Thorin's
  summon of it and Vex's on the arena: Vex's listed `summoned`, `of` `['vex']`, beside the constant;
  still so with Thorin's deleted, and with Thorin's placed again by a drag, no summon flag, the
  constant's copy then that token.
- **K43,** commit 1: an unlinked Owl Alice owns (`kOwlA`), marked for Thorin, a token of it and one
  whose delta gives Bob Owner: both on the arena, Bob's placed later, the copy Alice's and Bob's
  listed `arena-bwb`, owned, `of` `['vex']`; Alice's on the den and Bob's on the active arena, the
  same; Bob's alone, the copy Bob's.
- **K36,** commit 2: a re-summon on the arena beside the old token: the new one the copy, no key of
  the old's; the new one deleted, the old again.
- **K38,** commit 2: a hidden token then a visible one, the visible the copy; a visible one then a
  newer hidden one, the visible still; a hidden one on the active arena over a visible one on the
  den. K6 (`:2543`), its only token hidden, holds.
- **K39,** commit 2: Summon Dragon's activity given a profile of count `'8'` and one of `''`: the
  NPC's own token, placed before three of the pack, the copy, the pack's three Thorin's summoned
  ones; that deleted, the newest of the pack, the other two listed; one of the `''` profile placed,
  the copy, all three of the pack listed.
- **What changes, commit 2:** K29's second token (`:3196-3197`): of two tokens of dnd5e's copy, the
  newer is now the copy's own mark's and the older the NPC's, where it was the other way; each mark
  one token, its own actor's first, as the case means. K32's two NPCs from one compendium
  (`:3324-3325`): Thorin's copy the newer token, `g2`, where it was `g1`; the other still not
  Vex's. K34's last part (`:3452-3455`): its two tokens placed in the other order, the unlinked
  one last, so that it's still the first the order reaches; the values and their message's point
  unchanged. K6, K30's copies and K29's Hawk parts hold as they are.

**The prototype,** both commits in a scratch copy of the module at dffd17a, with the cases above
written as seven blocks, P1 to P7 (K36, K38, K39, K35 with K41, K37, K42 and K43; the last two
added on the critics' round of 2026-12-21, with the fold by the characters marked and the claim that
takes another player's token last): the guard silent; with both commits, `companions` passed in all
three runs (108, 111 and 107 oks, the seven blocks one `ok` line), and the harness as committed
failed first at K29, then, in the planner's runs with each changed in turn, at K32 and at K34: the
three assertions commit 2 changes. With commit 1 alone, the harness as committed passed unchanged in
all three (107, 110 and 106 oks, as at dffd17a); with commit 1's checks added (K5's and K30's, K35
with K41, K37, K42 and K43) it passed in all three (108, 111 and 107), and at dffd17a failed at K5's
addition; K37 alone failed at dffd17a at its first check, under `X=1 SLIM_CHECK=1`. Twelve faults,
each in its own copy of the prototype with both commits, under `X=1 SLIM_CHECK=1`; each failed:

| Fault                                            | Failed first at                        |
| ------------------------------------------------ | -------------------------------------- |
| `rest` off the owned branch                      | K35                                    |
| `rest` off the summoned branch                   | K5's addition                          |
| the fold by the actor alone, for every character | K7 (`:2557`), Vex's summon of the copy |
| the fold built with `constant` false             | K2 and K11, the list at 3              |
| the fold by the claimed key alone (today's)      | K5's addition                          |
| the fold by the entry's `of`, owners and all     | K42, Thorin's summon deleted           |
| another player's token not passed by first       | K43, Bob's the newer                   |
| the order ignoring `hidden`                      | K38, visible then newer hidden         |
| visible first across all scenes                  | K38, hidden on the active one          |
| `manyAtOnce` dropped from the summoned branch    | K39                                    |
| the "several last" rank dropped                  | K39                                    |
| oldest placed first                              | K29's changed assertion                |

The two faults of the critics' round failed too in commit 1 alone, with commit 1's checks: the fold
by the entry's `of` at K42 with Thorin's summon deleted, and one pass that takes another player's
token in its turn at K43 with Bob's on the active scene and Alice's on the den (commit 1's order
reaches the older token first on one scene, so K43's first check holds there).

**The e2e:** the paired check fails with module commit 1 reverted in the checkout, `den-sdx2` then a
tab of its own within the read.

## Documents

The module's PROTOCOL.md as above. Its README.md: in "Constant companions" (`:175-190`), "the app
uses that token, the active scene's first" (`:179`) becomes, in rule 9's order, "the app uses that
token (from 0.62.0, one not given another player on the token first, then one not of several
summoned at once, then the active scene's, then Foundry's order of scenes; within a scene, one in
view before a hidden one, then the newest placed, where Foundry holds a scene's tokens in the order
placed; before 0.62.0, the active scene's first)"; after that sentence, which ends "else the actor
itself." (`:181`), "From 0.62.0 its other tokens fold into it, the app showing no tab of their own
for its characters, but for a summon of several, each its own tab." (commit 1 writes the first rank
and the fold, commit 2 the other ranks and the summon of several); and after the paragraph's marks,
"A summon whose profile names another creature than the one marked is no token of it but a tab of
its own: point a profile naming a creature at the NPC marked, or mark the NPC imported from the pack
entry it names; for a Challenge Rating summon, mark the NPC imported from the pack entry it picks. A
copy Foundry makes alone, a sidebar Duplicate or a compendium drag, is no copy of it either: one a
player is given Owner of is that player's own tab; drag the marked NPC from the Actors sidebar
instead."; the Layout row for `scripts/creatures.mjs` (`:1532`) gains "from 0.62.0 each listed once,
its other tokens folded into it". The app's CHANGELOG under `## v0.62.0-rc`, Fixes; ROADMAP's done
record for item 188; its Known limits line on several scenes (`ROADMAP.md`, "A constant companion
with tokens on several scenes uses one, on the active scene first; its other tokens show as
companions of their own only where they would anyway.") rewritten for 0.62.0: one tab, its other
tokens folded in, a summon of several and another player's token excepted.

## To check at the table

With last session's Steel Defender token left on another scene, press Use in the app: one tab, the
pin on the new token, its hit points the new token's. Delete the new one: the pin goes back to the
old, on another scene. Drag the marked NPC from the Actors sidebar onto the scene with the old token
still elsewhere: one tab. Summon it twice on one scene: one tab, the newer. Hide the newer: the pin
moves to the one in view. Show it again and reload the app's page and Foundry's: the pin still on
the newer; relaunch the world (Return to Setup, then launch it) and look once more: the newer still,
else Foundry's order isn't the order placed ("Calls made"). In a fight with the Steel Defender in
the tracker, summon it again: the pin moves to the new token, and on the old token's turn End Turn
in the app is refused ("Risks"). Give another character's player Owner of one more token of it,
placed last: the pin stays on its own player's, that token on the other character's row.

## Risks

- **A token folded in is no one's companion:** it isn't seated after its character in Foundry's
  initiative (`leaderOf` and `place`, `scripts/creature-initiative.mjs:187-198`, `:266-274`, read
  `companionsOf`), its saves aren't asked in the app, and its chat lines aren't marked as the
  companion's. The pin is the companion; any other token of it, in a fight or not, is the
  Gamemaster's, as a leftover on another scene already is in practice.
- **A token summoned again mid-fight takes the pin from the one in the tracker:** the newest placed
  is the copy, so the older token, the one with a combatant, is folded in: End Turn in the app is
  refused on its turn (`endsTurnOf`, `scripts/command-turn.mjs:179-183`, reads `companionsOf`), the
  tracker sends it no `companion` and its hit points only where health is shown
  (`scripts/combat-data.mjs:119-140`), and it's no longer seated after its character. The new token
  has no combatant until the Gamemaster adds one. A rank for a token in the active combat first
  would keep the pin on the fighting one; it's the owner's call, not taken here, as "Newest placed
  (Recommended)" answered a re-summon beside an old token, not one in a fight. "To check at the
  table" tries it.
  Added on 2026-12-22, on the owner's word: no such rank, "Newest placed wins"; End Turn is refused
  on the old token's turn, as chosen ("Questions for the owner").
- **Newest placed rests on Foundry's order of a scene's tokens** ("Calls made"), after a relaunch
  most of all; were it otherwise, the pin would take another token of the same creature, and still
  one tab.
- **A token's summon flag read for the order** where the delta has none falls to the world actor's,
  as `claim` reads it; a token whose item was deleted is one, never several. **No hook lists anew on
  an item** (`registerCreatureHooks`, `scripts/creature-sync.mjs:656-681`): a summon profile's count
  changed, or its item deleted or replaced, moves the pin or a pack's tabs only with the next list
  made for another reason; until then the app keeps what it was told.
- **Another player's token is read from its own delta's ownership:** one given to another player
  through its world actor (rule 2's owners, the same for every unlinked token of it) isn't left for
  last, as no token of that actor is more another player's than the rest.

Changed on 2026-12-23 to match the build: a summon by one of the constant companion's own characters
whose delta gives another player Owner folds into the one tab, listed on no row of its own, a summon
being its summoner's alone; but as another player's token it's passed by until the second pass,
ranked after the rest, so an older plain token on another scene is the copy, away from the scene in
play (companions K43c, `test/fvtt/companions.mjs:3723-3745` at 0a650d0, from fix bcefb01 on
behaviour review constant-tab-behaviour-r1-1). Alone, the summon is the copy, listed once.

## Overlaps

`scripts/creatures.mjs` and `test/fvtt/companions.mjs` with no other area. PROTOCOL.md's companions
rules with none; its Additions after 182's. `test/harness-all.sh` with each module area, a sentence
on another run's comment each. `e2e/regress.sh` with every area, another run (`:384-386`).

## Size

About 2.75 days with its paired check, reviews and landing: module commit 1 about 1.25, commit 2
about 1, the app's check about 0.5.
