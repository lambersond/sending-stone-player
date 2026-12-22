# Batch 22: constant-tab, a constant companion's one tab (item 188)

Part of [batch 22](README.md), which wins where the two differ. Added to the batch on 2026-12-21, on
the owner's word, "Add 188 to batch 22". Module scripts, PROTOCOL.md and README.md are cited at
dffd17a, the rename lane's landing (`scripts/creatures.mjs` is the same at cdc24f2, where the other
area plans cite the module); the app at 763e944; dnd5e's at its pinned 5.3.3 and 6.0.5 in the
module's `.cache/dnd5e/`. Planned from an investigation of the second tab's paths, each rebuilt
against the module's stand-ins and the likeliest end to end in the app, and from a prototype of
both module commits in a scratch copy of the module at dffd17a, run in the module harness ("Tests
and proofs for the reviewer"); nothing of it is committed but this plan.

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
`:205-227`), the active scene's first, then each scene's in Foundry's order, each scene's tokens
oldest first (`:251-257`), hidden or not. `companionsOf` (`:300-407`) lists it by the marked actor's
id and claims that one token's key (`claimed`, `:321-330`); every other token of the same creature
is listed as any creature is: a summon of one of its characters as `summoned` (`:355-358`), an
unlinked token its player owns as `owned` (`:361`), and a linked NPC its player owns, wherever its
tokens are, as `owned` by its own id (`:365-370`). The app keeps one tab a key (`companionRow`,
`src/utils/companion-row.ts:19-40`). So with last session's token left on another scene, a hidden
one, or a second on the active scene, a new one placed by Use in the app or dragged from the Actors
sidebar gives two tabs: the pin on one token, the other token a tab of its own, "Summoned by Thorin
with Steel Defender" or "Thorin's companion", on another scene or not.
The app's end-to-end rebuild showed both of the owner's ways, Use and the drag, each with an older
summoned token on another scene, and Use twice on one scene: two tabs each, still two after a
reload, one again once the extra token was deleted.

## The design, by file

Two module commits; the app's part is one paired e2e check.

- **`scripts/creatures.mjs`, `constantCopies`, commit 1:** each copy gains `lineage`, a `Set` of the
  world actor ids its tokens may be of, read from `bases` after it's built (the marked actor and
  dnd5e's copies of it, by today's links, `:212-226`): one loop over `bases`, each id added to the
  `lineage` of every mark it lists. Nothing else in it changes in commit 1; its JSDoc (`:153-181`)
  and `@returns` say `lineage`.
- **`companionsOf`, commit 1,** only where `constant` (an app that answers companions 4): as each
  constant entry is noted (`:323-329`), each id of its lineage maps to the characters it's listed
  for (`folded`, a `Map` of `Set`s), and a local
  `rest = (actorId, of) => of.filter(character => !folded.get(actorId)?.has(character))` gives the
  characters a token is still listed for. The summoned branch (`:357`) notes
  `rest(token.actorId, [summoner])` and `continue`s as today, so a summon folded in is never then
  listed as owned; the owned branch (`:361`) notes `rest(token.actorId, ownersOf(actor))`; the world
  linked loop (`:367-369`) skips an actor in `claimed` (a linked copy's own id) and notes
  `rest(actor.id, ownersOf(actor))`. `note` already skips an empty `of` (`:315`). So a token of a
  constant companion's lineage is never a second tab of a character it's listed for, on any scene (a
  hidden token is listed by neither branch of the scenes' loop today, `:347`); one also listed for
  another character (a token Bob owns too, of Vex) stays listed for that character alone, as the
  owner chose ("Stays on Bob's row (Recommended)"). With `constant` false nothing is folded: the
  lists at 3 and below, and the hello's `companions` and `companionsEverywhere`, are byte for byte
  as today. Its JSDoc (`:271-299`) says so.
- **`constantCopies`, commit 2, which token the one tab acts on:** both passes (`:251-257`) walk one
  list, `candidates`, each token of an actor in `bases`, from every scene, ordered by: one not
  summoned among several at once before one that is; then the active scene, then Foundry's order of
  scenes; within a scene, one in view before a hidden one; then the newest placed first, each
  scene's tokens read in reverse. As the owner chose, "Newest placed (Recommended)": a companion
  summoned again beside its old token, perhaps at 0 hit points, is the new one, and the pin shows
  and commands it. The order reads only `token.hidden`, the token's delta's summon flag and its
  world actor's (as `claim` reads them, `:240`), never a token's synthetic actor: `claim` still
  makes up only the token it takes (`:243`). The claim itself, a token to its own actor's mark
  first, and the shared first pass for linked tokens, are unchanged. Its JSDoc and comment say the
  order.
- **`manyAtOnce(flag)`, commit 2, private, beside `summonerOf` (`:532-536`):** true where the
  creature's `flags.dnd5e.summon` names a profile that places more than one. dnd5e writes
  `{ level, mod, origin: item.uuid, activity: id, profile: profile._id }` (5.3.3
  `module/documents/activity/summon.mjs:268-274`, 6.0.5 `:261-267`) and places
  `profile.count || "1"` of it (5.3.3 `:504`, 6.0.5 `:500`); so the summoner's item from `origin`
  (`Actor.<id>.Item.<id>`), its activity by `activity`, the profile by `profile`, and a count other
  than `""` or `"1"` is several. Anything not found is one. The summoned branch passes
  `several ? [summoner] : rest(...)`, so a pack's tokens stay their summoner's own tabs, as the
  owner chose ("Keep their own tabs (Recommended)"), and the pack's last in the order keeps the pin
  off them while any other token of it stands. It's in commit 2, beside the order that ranks it,
  though commit 1 folds a pack's tokens until then: both ship in 0.62.0, and no release holds commit
  1 alone.
- **No other script.** `creature-sync.mjs` already lists anew on what the order and the fold read: a
  token's `hidden`, `actorId` and `delta` (`TOKEN_KEYS`, `scripts/creature-sync.mjs:49`), a delta's
  `ownership` and `flags` (`DELTA_KEYS`, `:55`), a world NPC's (`NPC_KEYS`, `:61`), created and
  deleted tokens and the active scene. No script, no layer and no harness run is added: the guard,
  `LAYERS`, CLAUDE.md and "59 harnesses, 148 runs" stay.
- **The app:** nothing but the paired check. A key the module stops listing is shown gone until it's
  seen and left, as today (`companionRow`): an app at 4 sees each extra tab go once, struck.

## The commits, in order

In lane 1, after `midi-someone`'s module commit 2:

1. **Module, `fix(companions): a constant companion's other tokens fold into its one tab (188)`:**
   `lineage`, `folded` and `rest` as above; the harness's K5 and K30 additions and K35, K37 and K41
   (below); PROTOCOL.md's rules 4, 8 and 9 and an entry; README.md's sentence and Layout row; a
   "Since module 0.62.0" sentence on `test/harness-all.sh`'s `companions` comment (`:86-91`). No
   existing assertion changes.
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
  characters it is listed for, one also listed for other characters being listed for those alone;
  before 0.62.0, any other token of it is listed by rules 1 and 2." Commit 2 adds ", but for one
  summoned among several at once, whose summon's profile places more than one, listed by rules 1
  and 2 as before" after "for those alone".
- **Rule 4** (`:1035-1036`, "Since module 0.54.0 a constant companion's copy is listed once, as
  constant (rule 9)."), commit 1, gains "Since module 0.62.0, to a listener that answers 4, every
  other token of its lineage is listed in it too, for its characters." **Rule 8's last sentence**
  (`:1052-1053`, "A token left on an old map is a companion until it's deleted or hidden."), commit
  1, gains "unless, since module 0.62.0 to a listener that answers 4, it's of a constant companion's
  lineage, and so that companion (rule 9)".
- **Rule 9's first bullet, the order** (`:1062-1063`, "The active scene's comes first, then the
  first in Foundry's order of scenes, then of tokens."), commit 2: "Since module 0.62.0 one summoned
  among several at once comes after every other; then the active scene's comes first, then the
  first in Foundry's order of scenes; within a scene, one not hidden before a hidden one, then the
  newest placed first. Before 0.62.0, the active scene's first, then Foundry's order of scenes, then
  of tokens, the oldest first."
- **Additions within protocol 2** (`:1971`, after 0.61.0's, which end at `:3079`), commit 1:
  "Module 0.62.0 lists a constant companion once, to a listener that answers `"companions": 4`: no
  other token of its lineage, nor any linked actor of that lineage its players own, is listed for
  the characters it's listed for, and one also listed for others is listed for those alone
  ([Companions](#companions), rule 9). Nothing new is sent: a token listed beside it as summoned or
  owned leaves the list. A listener that answers 3 or less is listed as before." Commit 2: "Module
  0.62.0 takes a constant companion's copy among its tokens in a new order: one summoned among
  several at once last, and listed as before; then the active scene's, then Foundry's order of
  scenes; within a scene, one not hidden first, then the newest placed. Only values change."

`PROTOCOL_VERSION` doesn't change. **An older app** (companions 3 or less) is listed byte for byte
as today: nothing is folded where `constant` is false. **An older module** with this app: nothing
changes, the app's part being a check.

## Calls made

- **"Newest placed" is each scene's tokens in reverse order,** not `_stats.createdTime`: the
  stand-in's tokens have no `_stats` (`placeToken`, `test/fvtt/token-core.mjs:208-240`), its
  `Scene.tokens` is a `Map` kept in the order tokens were made (`Collection`, `:35-42`), dnd5e reads
  no token's `_stats`, and Foundry core's source isn't in the tree. It rests on Foundry keeping a
  scene's tokens in the order they were made, as the module's order already does, oldest first.
- **No hit-point rank,** as a downed token after a living one: a delta's hit points changing lists
  nothing anew (`DELTA_KEYS`, `scripts/creature-sync.mjs:55`, has no `system`), so the pin wouldn't
  follow a token dropping to 0; newest-first serves a re-summon without it.
- **The fold by lineage, not by the claimed key:** the claimed key alone is today's behaviour, and a
  linked mark's own token beside dnd5e's linked clone of it (K37), two actors of one lineage, is two
  keys.
- **A token also listed for another character keeps that character's tab,** the owner's choice; a
  pack's tokens keep theirs, the owner's choice too.
- **Not in this batch, the owner's choice ("Later batch (Recommended)"):** the rarer lineages, item
  189, in no batch yet: a lineage read either way round where one end is dnd5e's copy (marking
  dnd5e's copy, then dragging the NPC it was made from; a linked NPC a player owns whose clone is
  marked), sibling clones of one template, and a homebrew template's clone, with a guard that a
  token reached only so counts where its characters' players own it; a harness case K40; about a
  day.
- **Left as they are, said plainly:**
  - **A summon whose profile names another creature than the one marked** (another pack's entry, a
    hand-made NPC marked with no compendium source, a Challenge Rating card's pick): its tokens are
    no tokens of the mark: the summon is its own tab, and the constant one shows another token or
    none. The Gamemaster points the feature's summon profile at the marked NPC, which then gives one
    tab; the module's README and ROADMAP's Known limits say so.
  - **Copies Foundry makes alone,** without dnd5e's flag: a world actor duplicated in the sidebar,
    or dragged in from a compendium, a player given Owner of it. They're no copy of the mark.
  - **A summon of several,** as above; and a mark of both an NPC and dnd5e's copy of it, two
    constant companions as today.
  - **Marking an NPC whose token is already listed:** its key changes, so the old tab shows gone
    once, as today.

## Questions for the owner

Asked on 2026-12-21 and answered that day at 8:06 PM (Eastern), each as recommended:

- **Which token the one tab acts on:** "Newest placed (Recommended)", over the earliest placed.
- **A second token another player owns:** "Stays on Bob's row (Recommended)".
- **The rarer setups:** "Later batch (Recommended)": item 189.
- **Summons of several:** "Keep their own tabs (Recommended)": `manyAtOnce` stays.

None is open.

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
written as five blocks, P1 to P5 (K36, K38, K39, K35 with K41, and K37): the guard silent; with
both commits, `companions` passed in all three runs (108, 111 and 107 oks), and the harness as
committed failed in turn at K29, K32 and K34, the three assertions commit 2 changes. With commit 1
alone, the harness as committed passed unchanged in all three (107, 110 and 106 oks, as at
dffd17a); with commit 1's checks added (K5's and K30's, K35 and K41) it passed in all three (108,
111 and 107), and at dffd17a failed at K5's addition; K37 alone passed with commit 1 and failed at
dffd17a at its first check, under `X=1 SLIM_CHECK=1`. Ten faults, each in its own copy of the
prototype, under `X=1 SLIM_CHECK=1`; each failed:

| Fault                                            | Failed first at                        |
| ------------------------------------------------ | -------------------------------------- |
| `rest` off the owned branch                      | K35                                    |
| `rest` off the summoned branch                   | K5's addition                          |
| the fold by the actor alone, for every character | K7 (`:2557`), Vex's summon of the copy |
| the fold built with `constant` false             | K2 and K11, the list at 3              |
| the fold by the claimed key alone (today's)      | K5's addition; K37 alone too           |
| the order ignoring `hidden`                      | K38, visible then newer hidden         |
| visible first across all scenes                  | K38, hidden on the active one          |
| `manyAtOnce` dropped from the summoned branch    | K39                                    |
| the "several last" rank dropped                  | K39                                    |
| oldest placed first                              | K29's changed assertion                |

**The e2e:** the paired check fails with module commit 1 reverted in the checkout, `den-sdx2` then a
tab of its own within the read.

## Documents

The module's PROTOCOL.md as above. Its README.md: in "Constant companions" (`:175-190`), after "the
app uses that token, the active scene's first" (`:179`), (from 0.62.0, one in view before a hidden
one, the newest placed first, and one of several summoned at once last); its other tokens fold into
it, the app showing no tab of their own for its characters", and after the paragraph's marks, "A
summon whose profile names another creature than the one marked is no token of it: point the
feature's summon profile at the NPC marked."; the Layout row for `scripts/creatures.mjs` (`:1532`)
gains "from 0.62.0 each listed once, its other tokens folded into it". The app's CHANGELOG under
`## v0.62.0-rc`, Fixes; ROADMAP's done record for item 188; its Known limits line on several scenes
(`ROADMAP.md`, "A constant companion with tokens on several scenes uses one, on the active scene
first; its other tokens show as companions of their own only where they would anyway.") rewritten
for 0.62.0: one tab, its other tokens folded in, a summon of several excepted.

## To check at the table

With last session's Steel Defender token left on another scene, press Use in the app: one tab, the
pin on the new token, its hit points the new token's. Delete the new one: the pin goes back to the
old, on another scene. Drag the marked NPC from the Actors sidebar onto the scene with the old token
still elsewhere: one tab. Summon it twice on one scene: one tab, the newer. Hide the newer: the pin
moves to the one in view.

## Risks

- **A token folded in is no one's companion:** it isn't seated after its character in Foundry's
  initiative (`leaderOf` and `place`, `scripts/creature-initiative.mjs:187-198`, `:266-274`, read
  `companionsOf`), its saves aren't asked in the app, and its chat lines aren't marked as the
  companion's. The pin is the companion; a second token of it in a fight is the Gamemaster's, as a
  leftover on another scene already is in practice.
- **Newest placed rests on Foundry's order of a scene's tokens** ("Calls made"); were it otherwise,
  the pin would take another token of the same creature, and still one tab.
- **A token's summon flag read for the order** where the delta has none falls to the world actor's,
  as `claim` reads it; a token whose item was deleted is one, never several.

## Overlaps

`scripts/creatures.mjs` and `test/fvtt/companions.mjs` with no other area. PROTOCOL.md's companions
rules with none; its Additions after 182's. `test/harness-all.sh` with each module area, a sentence
on another run's comment each. `e2e/regress.sh` with every area, another run (`:384-386`).

## Size

About 2.75 days with its paired check, reviews and landing: module commit 1 about 1.25, commit 2
about 1, the app's check about 0.5.
