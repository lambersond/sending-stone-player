# Roadmap

Sending Stone is two projects released together: this app and the Foundry module
[fvtt-sending-stone](https://github.com/lambersond/fvtt-sending-stone). Each module version below
ships with the app deployed for it, the app first. The app has no version numbers of its own:
app-only work ships with its next deploy. Until v1.0 the module is tagged only for a release that
changes it, on the owner's word of 2026-12-21: there are no empty module releases, and app-only work
is listed under the next module version, as batches 17 and 19 are under v0.61.0. From v0.64.0 on,
the last for dnd5e 5, the app is tagged with its module's version too, so that whoever plays on an
older dnd5e can fork both at the tag made for it (the owner's word of 2026-12-29).

The further out a version is, the less settled it is, and that's expected: each one is planned in
full when work on it starts. Open questions stay with their version until then. Any version may
gain items from feedback or bugs. Done work moves to [CHANGELOG.md](CHANGELOG.md), under its
version.

Released: module v0.64.0 and its app, with v0.63.0, v0.62.0, v0.61.0, v0.60.0, v0.59.0, v0.58.0,
v0.57.0, v0.56.0, v0.55.0, v0.54.0, v0.53.0, v0.52.0, v0.51.0, v0.50.0, v0.49.0, v0.48.0, v0.47.0,
v0.46.0, v0.45.0 and v0.44.0 before it.

## v0.46 (released, to check at the table)

Released on 2026-11-12, before Friday's session: what it holds is in
[CHANGELOG.md](CHANGELOG.md)'s v0.46.0 entry. v0.46 is the release candidate for v1.0: it runs at
the table for a while before v1.0 is tagged.

**To check at the table** (built and tested against stand-ins only), with dnd5e 5.3.3 and
Midi-QOL v14.0.x:

- **A character shared as All Players: Owner:** no other player's whispers or private rolls at its
  seat, no other owners in its roster, no DC of another player's save.
- **A recharge rolled at the table:** its chip goes as the tray says "recharged".
- **The Initiative tile:** in an encounter begun and then switched away on the tracker, the sheet's
  Initiative tile doesn't offer to roll for it.

## v0.47 (released, to check at the table)

Released on 2026-11-12, before Friday's session: what it holds is in
[CHANGELOG.md](CHANGELOG.md)'s v0.47.0 entry. v0.47 is the release candidate for v1.0 after v0.46:
it runs at the table for a while before v1.0 is tagged.

**To check at the table** (built and tested against stand-ins only), with dnd5e 5.3.3 and
Midi-QOL v14.0.x:

- **Favorites put in order:** on a player's own sheet, Reorder's drag and keys, and on a phone Move
  up and Move down in a favorite's menu, save the order; the character's sheet in Foundry shows the
  same order, its old-style resources first, and so does Tidy 5e Sheets' where it's in use (read
  from its source, not tried).
- **A character shared as All Players: Owner and owned by one player by name:** assigned to no
  one, a roll from the app is that player's card in Foundry, not the Gamemaster's.
- **A move from a party sheet:** what a character takes from the party sheet over its own shows on
  its sheet within about a second.
- **A move from a party sheet closed at once:** on a phone, what a character takes from the party
  sheet shows on its sheet within about a second of the game making it, though the party sheet was
  closed before then.
- **A favorite added just after an order:** within 10 seconds of Save order or a Move up, a
  favorite added from a row's menu, or in Foundry, moves with Move up, Move down and Reorder, and so
  do the others, none refused.
- **Module 0.43.0 named:** where a game still runs module 0.43.0 with Allow Players to change their
  hit points from the app off, the campaign card's Players' hit points line says to tick it; with a
  module before 0.43.0, the dice tray says the module makes its rolls from version 0.43.0.

## v0.48 (released, nothing to check at the table)

Released on 2026-11-16: what it holds is in [CHANGELOG.md](CHANGELOG.md)'s v0.48.0 entry. v0.48 is
the release candidate for v1.0 after v0.47: it runs at the table for a while before v1.0 is tagged.
Nothing in it waits to be checked there: the module's scripts no longer import one another in a
loop, with nothing the module sends, takes or shows changed, and the app's pages draw an outline of
themselves while they load.

## v0.49 (released, to check at the table)

Released on 2026-11-17: what it holds is in [CHANGELOG.md](CHANGELOG.md)'s v0.49.0 entry. v0.49 is
the release candidate for v1.0 after v0.48: it runs at the table for a while before v1.0 is tagged.

**To check at the table** (built and tested against stand-ins only), with dnd5e 5.3.3 and
Midi-QOL v14.0.x:

- **Midi-QOL's look for reactions:** with Manual Dice on, a creature holding a reaction that costs
  dice, such as 1d4 charges, attacked from the app or by you in Foundry: no dice window opens as
  Midi looks for its reactions, the reaction is still offered, and taking it rolls its cost with
  your dice. Under dnd5e 6 with Midi-QOL's line for it the same is still to be seen: how that line
  looks for reactions was not read.
- **A skill, a tool or spell slots moved from its menu:** on a phone, a long-press on a skill or
  tool favorite still rolls with advantage, or opens Modify roll…, without a slip onto Move up or
  Move down, which sit nearest the thumb; Move up and Move down there, and on spell slots held by
  their name, save the order, and Foundry's sheet shows it.
- **Effects kept from Wild Shape:** a Bless cast on the wolf, some rounds gone, is on the druid
  after Return from the app and after Foundry's own Restore, with the same time left; it goes when
  the cleric stops concentrating; with Midi-QOL at its defaults the cleric is still concentrating
  after the return, also after a Restore made while you view a scene with none of the druid's
  tokens. With DAE, an effect's "on" macro runs once. The same spell cast on the druid again later
  refreshes the kept effect, not a second one.
- **Effects taken off in Wild Shape:** an effect the druid had going in, removed from the wolf, is
  gone from the druid after the return; Encumbered and Bloodied are as the druid's own numbers have
  them; one that had already run out before Wild Shape is still on the druid.
- **The stone as the installed app opens, on an Android phone:** on the production address, once the
  phone has taken the new opening up (the app closed and the phone charging on Wi-Fi, within about a
  day; or the app removed and installed again): from the second opening the stone shows from the
  device, on the dark of the phone's own launch screen, its rune lighting from the dot outward until
  your characters, or sign-in, takes its place. To see: whether the stone steps in size, shape or
  place as the phone's screen gives way to the page, whether it is as sharp, and how long an opening
  takes against before. In airplane mode the stone stays, dark, with its two sentences and Try
  again, which changes nothing while offline; back online it opens by itself within a few seconds,
  saying nothing while your characters loads. On its side, and in split screen, the words stand
  beside the stone, clear of the screen's edges. With Remove animations on, the rune is lit and
  still. Back on your characters closes the app.
- **The same on an iPhone's Home Screen app,** removed and added again (it keeps the address it was
  added with, and you sign in once more): iPhone's own white screen, then the stone, then your
  characters. To see: how long the white shows, whether the rune keeps lighting, whether the stone
  is sharp; and in airplane mode, from the third opening, the stone with its two sentences. Safari's
  own "not connected" page there instead means an iPhone didn't finish installing the worker, which
  has a known remedy.
- **Coins added, taken away and handed out:** Add or remove and Give (v0.49's Add or take away and
  Hand out) change the coins on the character's sheet in Foundry as the app says, the change coming
  back as the tray says; "Thorin paid 5 gp" is in everyone's chat, a hand-out's whispers only in
  each receiver's player's, the Gamemasters' and the giver's player's; both switches in the
  campaign's Coins box are kept as saved. Under dnd5e 6, a fraction of a coin the world shows stays
  as it was after a change.

## v0.50 (released, to check at the table)

Released on 2026-11-18: what it holds is in [CHANGELOG.md](CHANGELOG.md)'s v0.50.0 entry. v0.50 is
the release candidate for v1.0 after v0.49: it runs at the table for a while before v1.0 is tagged.

**To check at the table** (built and tested against stand-ins only), with dnd5e 5.3.3 and
Midi-QOL v14.0.x:

- **Other creatures' health:** in a fight on a scene with the creatures' tokens, a player's Combat
  tab says nothing of how hurt the monsters are until Allow Players to see other creatures' health
  in the app is ticked on the campaign's Player actions tab; then each creature that isn't the
  party's, a Friendly one too, reads Unhurt, then Hurt, Bloodied at half its hit points or less and
  Down at 0 as you damage it in Foundry, on its row and in the turn panel on its turn, within a few
  seconds and with no turn passed; with Show their hit points too ticked, its hit points show
  instead. A hidden combatant, a token hidden from players and a Secret one show nothing, and one
  hidden mid-fight loses what it showed; the party's own hit points follow damage and healing
  between turns.
- **Quieter while nobody is in the app:** with Foundry open and no character or party open in the
  app for a quarter of an hour (before v0.64, a few minutes), the campaign's line in Sending Stone's
  settings window says the app is asked every 20 seconds; a player who then opens their character is
  noticed within about 20 seconds, their first roll reaching the game then and the next at once, and
  the line goes back to its usual words; a dish from the Magical Recipe Book reaches you within
  about 20 seconds. The same with Foundry's tab in the background, where a browser slows a page's
  timers.
- **Sign-in on the deployed app:** on the production address, signed in on a phone and on a
  computer, a table left open for several minutes keeps reading the game and its rolls go through;
  signing out in one tab sends the table open in another tab of that browser to Sign in at its next
  read, and the other device stays signed in.
- **Give and Add or remove:** on a character's Inventory tab, on a phone and on the desk, Add or
  remove and Give sit under the coins, and a party's buttons under its coins too. 5 gp given to one
  character is whispered to their player, "Vex received 5 gp from Thorin", and the Gamemasters are
  told "Thorin handed out 5 gp each to Vex: 5 gp in all"; 2 gp each to two, "Thorin handed out 2 gp
  each to Vex and Bram: 4 gp in all"; 30 gp to the party is a line for everyone, "Gives 30 gp to The
  Iron Company", spoken by the giver. Add or remove's dialog reads Add and Remove, and each change
  is still a line for everyone, "Thorin paid 5 gp".

## v0.51 (released, to check at the table)

Released on 2026-11-19: what it holds is in [CHANGELOG.md](CHANGELOG.md)'s v0.51.0 entry. v0.51 is
the release candidate for v1.0 after v0.50: it runs at the table for a while before v1.0 is tagged.

**To check at the table** (built and tested against stand-ins only), with dnd5e 5.3.3 and
Midi-QOL v14.0.x:

- **Companions on another scene:** with a familiar summoned and an owned sidekick's unlinked token
  on one scene, then another scene made active: each keeps its tab, pinned, with the note on its
  sheet; a check rolled from its tab is made by its token's creature in Foundry; the campaign card
  marks each "(on another scene)" or "(summoned, on another scene)"; reloading the Gamemaster's
  Foundry drops neither; and deleting or hiding a token takes its companion away.
- **Two encounters at once:** on two scenes, a fight with everyone on one and a companion's fight on
  the other, both begun: the Combat tab shows a tab for each, named for the encounter, or else for
  who of yours is in it, a dot on the companion's tab on its turn, and holding the Combat tab ends
  that turn while you view the other scene; the companion's initiative from its tab, cleared in
  Foundry, lands in its own encounter; and with module 0.50.0, the companion's tab offers no
  initiative into its own fight while the party's was changed last.
- **Give to a party and characters together:** on a character's Inventory tab, Give lists the
  parties you own as checkboxes, none ticked; 2 gp each to the party, Vex and Bram is "Gives 2 gp to
  The Iron Company" for everyone, Vex's and Bram's players are whispered theirs, and the Gamemasters
  are told "Thorin handed out 2 gp each to The Iron Company, Vex, and Bram: 6 gp in all"; the
  party's sheet shows 2 gp more within a few seconds, a party you aren't in too; the party's own
  Give says "held", with no All.

## v0.52 (released, to check at the table)

Released on 2026-11-19: what it holds is in [CHANGELOG.md](CHANGELOG.md)'s v0.52.0 entry. v0.52 is
the release candidate for v1.0 after v0.51: it runs at the table for a while before v1.0 is tagged.

**To check at the table** (built and tested against stand-ins only), with dnd5e 5.3.3 and
Midi-QOL v14.0.x:

- **Honor, Sanity and a world's own skill:** with Honor Ability Score and Sanity Ability Score
  turned on in dnd5e's settings, and a skill your world adds on Honor, such as Etiquette: on a
  player's sheet, an item whose text asks for a Sanity save, an Honor check, a Wisdom or Honor check
  and that skill shows each as a button named as dnd5e names it, Wisdom or Honor offering both, and
  each rolled from the app is made in Foundry and named so in the app's chat ("Sanity save"); a
  check activity on Sanity shows its chip and rolls; an item asking a DC 13 Sanity save shows
  "SAN 13"; the Gamemaster's request card for the skill, its DC hidden, reads "Gamemaster asks for
  an Honor (Etiquette) check", and a player's roll from its button in Foundry is made; and a
  companion the game asks for a Sanity save is named so in its character's notice. A description
  sent before the update shows its new buttons once the Gamemaster's Foundry has loaded with 0.52.0.
- **Eight abilities:** with Honor and Sanity on, a character's sheet lies its abilities four and
  four on a 390 phone, a save at Adv or Dis showing its shield, bonus and chip without the word
  Save, and four and four at 1024 and 1280 too; in Wild Shape, a druid's sheet marks as the form's
  an ability your world adds with no type, and not Honor; and under a transformation with Appearance
  it marks no tile.

## v0.53 (released, to check at the table)

Released on 2026-11-21: what it holds is in [CHANGELOG.md](CHANGELOG.md)'s v0.53.0 entry. v0.53 is
the release candidate for v1.0 after v0.52: it runs at the table for a while before v1.0 is tagged.

**To check at the table** (built and tested against stand-ins only), with dnd5e 5.3.3 and
Midi-QOL v14.0.x:

- **Midi-QOL's check of a cost, asked once:** with Manual Dice on for the Gamemaster and Midi-QOL
  set to consume the Gamemaster's resources without asking, a charm that spends 1d4 charges, used in
  Foundry, opens one Manual Dice window, not two; so does a reaction you take that spends 1d4, and
  Frost Brand's Rime, from Midi's card button too.
- **Reactions and Bonus Actions in an encounter you don't have up** (what stand-ins prove least:
  Midi-QOL's own marker there, which the module writes, is tried against a stand-in of Midi only):
  on two scenes, each with an encounter begun on it, you viewing one, and Midi-QOL's Enforce bonus
  actions on for all, a companion fighting in the other uses a Bonus Action from the app and gets
  Midi's marker; a second is refused, the app saying "Not made at the table: you’ve used your bonus
  action"; and at its next turn there the marker goes. In the console,
  `game.actors.getName('Bat').inCombat` is `false` while you view the other encounter; and for a
  druid in Wild Shape in the one you view, `game.combat.getCombatantsByActor(form).length` says
  which core matches her combatant to: 1 for her form, 0 for her.
- **A favorite moved to the other list:** on a laptop where the favorites lie in two lists (1366 px,
  Actions), Move down from the keyboard on the first list's last favorite puts it first in the
  second, with focus on it, and one open to its description stays open as it moves; with the mouse
  or a touch it moves and stays open the same, and the page follows it if its new place was out of
  sight. On a phone (390 px), a favorite open to its description is still open after Reorder is
  opened and cancelled.
- **Two lists after Reorder:** on that laptop, open Reorder and close it, by Cancel and by Save
  order: the favorites are in two lists again, and follow the window's width.
- **The header as a page loads:** on a phone, in its browser, as a sheet loads, Live and Help hold
  still while Full screen appears in the room kept for it; in Sending Stone added to an iPhone's
  Home Screen, which has no Full screen, the room closes as the page is ready, so Live and Help step
  right once, and stay there.

## v0.54 (released, to check at the table)

Released on 2026-11-24: what it holds is in [CHANGELOG.md](CHANGELOG.md)'s v0.54.0 entry. v0.54 is
the release candidate for v1.0 after v0.53: it runs at the table for a while before v1.0 is tagged.

**To check at the table** (built and tested against stand-ins only), with dnd5e 5.3.3 (and 6.0.5
where a check says so) and Midi-QOL v14.0.x:

- **Constant companions:** in Foundry, drag a Steel Defender (a linked world NPC that a Summon
  activity of Thorin's own summons, as dnd5e has no artificer) from the Actors sidebar onto Thorin's
  box on the campaign's Companions tab and save: it shows in the app last among Thorin's tabs, with
  its pin and dashed ring; summon it with Thorin's feature and the same tab's ring goes solid within
  a few seconds, by the page's next read; dismiss it and it's dashed again.
- **Known forms from anywhere, at each of Foundry's gates:** with Wild Shape from the app on, put on
  a 2024 druid's Wild Shape in Foundry, its Mode set to By Direct Link, a Beast within the rules
  from one of the world's actors and one from an Actor compendium the campaign's Beasts don't come
  from. With every gate open, the app offers each with its numbers, and the druid changes into one
  and back: the druid owned by her player, not only assigned; the form shared with them, Observer on
  the world actor or on the compendium in Foundry's compendium settings; dnd5e's Allow
  Transformation on; and Create New Actors for their role. Close each gate in turn and the form's
  card says which: "Not your character in Foundry", "Not shared in Foundry", "Transformation is off
  in Foundry" or "Needs Create New Actors in Foundry", and the player, in their own Foundry, can't
  make that change either; open it again and it's offered.
- **A summoning's choice, chosen beforehand in dnd5e's dialog** (what stand-ins prove least: the
  module sets the player's choice on dnd5e's dialog in Foundry's `preRenderSummonUsageDialog` hook,
  which counts on Foundry 14 drawing the dialog's parts after that hook, as the stand-in draws
  them), under dnd5e 5.3.3 and again under 6.0.5, with Midi-QOL and without: cast the 2014 Find
  Familiar (Spells (SRD); the 2024 one has a single "CR 0 Beast") from the app as the Owl, Fey; as
  the Gamemaster, click its card's Summon button: dnd5e's dialog opens once, with the Owl and Fey
  chosen in its very first draw (never dnd5e's own first, Bat with an empty Creature Type or Bat and
  Celestial), and you can change them; Summon places the Owl, which shows as the character's
  companion. In the console, that dialog among `foundry.applications.instances` has a
  `config.summons` that agrees with its form's `summons.profile` and `summons.creatureType`. Summon
  Beast (the Player's Handbook's, as dnd5e's own compendiums seem to hold none) cast above its level
  as Air, and a warlock's free casting of it as Air at her pact slots' level, open with Air chosen;
  the 2014 Conjure Animals cast at the 5th as "4 × Challenge Rating of 1 or lower" opens with that
  chosen, then dnd5e's compendium browser; and a summon activity given a choice of Medium or Large,
  cast Large, opens with Large chosen. A card cast in Foundry with Place Summons unticked, or the
  same activity used by hand there after a click on such a card, opens with dnd5e's own defaults.
  With Midi-QOL, the card's "Chosen on Sending Stone: Owl (Fey)" line sits on Midi's card, perhaps
  at its end, and its Summon button chooses the same. If that dialog's `config.summons` holds the
  choice while its form shows dnd5e's defaults, Foundry draws the dialog's parts before that hook,
  and the fix is to draw it again from its render hook.

## v0.55 (released, to check at the table)

Released on 2026-11-29: what it holds is in [CHANGELOG.md](CHANGELOG.md)'s v0.55.0 entry. v0.55 is
the release candidate for v1.0 after v0.54: it runs at the table for a while before v1.0 is tagged.
Spell slots on the Actions tab and Prepared or All on the Spells tab rest on nothing new in Foundry,
and need no check there.

**To check at the table** (built and tested against stand-ins only), with dnd5e 5.3.3 (and 6.0.5
where a check says so) and Midi-QOL v14.0.x:

- **Midi-QOL's names kept from players** (what stand-ins prove least: Midi's own titles for each
  kind of activity, read from its source for dnd5e 5; its activity classes for dnd5e 6, which hold
  them, weren't on disk), with Midi's Activity Prefix on, as it is by default, under dnd5e 5.3.3 and
  again under 6.0.5: on a player's sheet in the app, an item with an attack and a save, neither
  named, lists "Save" beneath its attack, and the save's picker reads the item's name and "(Save)";
  dnd5e's 2024 Bless, and the 2014 one (Spells (SRD)), whose one activity is stored "Cast", each
  cast from the app, read "Spell · Bless" in the app's chat; a 2024 Bless a feat casts for free,
  such as Magic Initiate's, reads "Use (free casting)", and a 2014 one "Cast (free casting)"; and
  with typing in dice on, a die asked later of an unnamed attack, such as Sneak Attack's after a
  dagger's hit, is named "Dagger: Attack". None of them says "Midi". In Foundry, the Gamemaster's
  item sheet still reads "Midi Attack".
- **An area around its caster under Midi-QOL, used only at those ticked** (what stand-ins prove
  least: the module puts the player's picks back in Midi's `midi-qol.preAoETargetConfirmation` hook,
  which counts on that hook being the last before Midi takes an area's targets in the table's build,
  as it is in the source read; and Midi's helpers for dnd5e 6 were not read): with two or three
  creatures around the caster, cast Thunderclap from the app at one of them, with Midi's Auto Target
  on: Midi draws its template around the caster, and only that creature saves and takes the damage,
  the Gamemaster's targeted tokens the pick alone once the save is asked. Cast Spirit Guardians with
  a 4th-level slot at one creature, with Auto Target on and then off: only that creature is asked
  each time, and on a later turn the aura acts as Midi has it set. Use a save whose area is Midi's
  emanation without a template at one creature: only it is asked, and Foundry's card names only it.
  The caster is asked only where Self was ticked. Under 6.0.5, Thunderclap and the emanation without
  a template again, each at one creature: only that creature is asked.
- **An upcast Bless** (what the table met on 2026-11-27, which no stand-in can show: the count on
  the table's own Bless): in Foundry, open the Bless the table casts and read the Target count on
  the Targeting of its one activity (named Cast on the 2014 spell), the spell's own unless the
  activity overrides it. Then cast it from the app with a 2nd-level slot. Where the count is a
  formula of its level, as dnd5e's own `@item.level + 2` is, the picker says "Tick who to target. Up
  to 4 at 2nd level.", and Foundry blesses all four ticked. Where it's a plain 3, it says "Up to 3
  at 2nd level.", and beneath, "In Foundry this spell takes 3 targets at every level." and that the
  Gamemaster can write its target count as a formula of its level, such as @item.level + 2. Checked
  by the owner on 2026-11-29: the table's Bless counts a plain 3, and in Foundry, from the
  Gamemaster's account and a player's, it takes any number of targets at any level, and blesses them
  all; of the picker's line beneath, the owner said "That is just noise." Item 121 follows from it.
  And with a fourth party member who isn't in the fight, see whether the picker leaves them out, so
  that they can't be ticked and nothing says why (item 119), though with a plain 3 the picker stops
  at three whoever is in the fight.

## v0.56 (released, to check at the table)

Released on 2026-12-01: what it holds is in [CHANGELOG.md](CHANGELOG.md)'s v0.56.0 entry. v0.56 is
the release candidate for v1.0 after v0.55: it runs at the table for a while before v1.0 is tagged.
Show's All first on the Spells tab, with its count, rests on nothing new in Foundry and needs no
check.

**To check at the table** (built and tested against stand-ins only), with dnd5e 5.3.3 (and 6.0.5
where a check says so) and Midi-QOL v14.0.x:

1. **The table's Bless past its count** (what no stand-in can show: the table's Midi-QOL build and
   its Requires Targets): with the Bless the table casts, its count a plain 3, and four creatures in
   a fight, cast it from the app at all four, at 1st and then at 2nd level. With Midi's Requires
   Targets off, the picker lets a fourth be ticked, the warning just left of "Cast at 4 targets",
   and Foundry blesses all four. Set it to "always": within moments the picker stops at 3, with no
   warning, and set back, it lets a fourth be ticked again. Set it to "in combat", with the caster
   in the encounter the Gamemaster has up: the cast at four is refused beforehand ("it had no
   target, too many, or one that can’t be picked"), and nothing is spent, as Midi refuses four cast
   in Foundry.
2. **dnd5e's own Bless held at its count** (what shows the table's Midi-QOL reads a formula as the
   pinned v14 build and its dnd5e 6 build do, by their `activityHasScaledTargetCount`): with
   dnd5e's own Bless, its count `@item.level + 2` on the spell, cast from the app at 2nd level, the
   picker stops at 4 with no warning, and in Foundry Midi refuses a fifth target for it. Check it
   under dnd5e 5.3.3 and again under 6.0.5.
3. **A one-target spell cast higher**, with Requires Targets off again: Cure Wounds from the app is
   a single tap at 1st level; cast at 2nd it's a list to tick, "Tick who to target. Up to 1 at 2nd
   level.", where a second ticked shows the warning, "Over this spell’s limit of 1 at 2nd level.",
   and Foundry heals both.
4. **The warning on a real phone and to a screen reader** (the e2e reads Chromium's accessibility
   tree; no screen reader ran): on a phone, a tap on the warning icon shows its words above it,
   inside the dialog, and a tap elsewhere hides them. With VoiceOver or TalkBack on, ticking a
   fourth for the table's Bless cast at 2nd level says "Over this spell’s limit of 3 at 2nd level."
   once, and the icon is read by those words.
5. **A creature only in a second encounter, under "in combat"**: moved to v0.57's checks, not yet
   tried at the table. From module 0.57.0 such a cast from the app is refused before it's made; that
   check casts the same Bless from the caster's sheet in Foundry, to see Midi refuse it there.

## v0.57 (released, to check at the table)

Released on 2026-12-01: what it holds is in [CHANGELOG.md](CHANGELOG.md)'s v0.57.0 entry. v0.57 is
the release candidate for v1.0 after v0.56: it runs at the table for a while before v1.0 is tagged.

**To check at the table** (built and tested against stand-ins only), with dnd5e 5.3.3 (and 6.0.5
where a check says so) and Midi-QOL v14.0.x:

1. **A creature only in a second encounter, under Requires Targets "in combat"** (what rests on the
   table's Midi-QOL reading "in combat" by every encounter Foundry has for the scene the Gamemaster
   views, as its `isInCombat` was read from its source for dnd5e 5; items 101 and 124): with
   Requires Targets "in combat" and the table's Bless, its count a plain 3, take the caster out of
   the encounter the Gamemaster has up (Exit Combat) and put them only in a second one (Create
   Combat, then Enter Combat for the caster's token), not begun; then click the first encounter's
   number, so that it's the one up again. From the app, cast Bless at four, then at no one: each is
   refused at once, "it had no target, too many, or one that can’t be picked", with nothing spent
   and no card. In Foundry, cast the same Bless from the caster's own sheet with the four targeted:
   Midi refuses it ("You must target at most 3 token(s)"), as the app did. Again under dnd5e 6.0.5,
   where the table has it.
2. **Place Template under Midi's Auto Target** (what rests on Midi targeting whoever is in a
   template placed from an area's card, read from its source, and on Midi's card for dnd5e 6, whose
   source wasn't on disk; item 116): with Midi's Auto Target on, cast Shatter from the app at two.
   Its card in Foundry has no Place Template, its other buttons, the save's among them, are there,
   and the damage from the app lands on the two ticked, as their saves say. With Auto Target off,
   Midi's default, the card keeps Place Template: pressed before the damage, it draws the area, and
   the damage still lands on the two ticked. Again under dnd5e 6.0.5.
3. **An area's damage after the Gamemaster changes scenes** (what rests on Midi taking an area's
   targets from the Gamemaster's as its damage is rolled under Auto Target off, as read, and, for a
   target on a level the Gamemaster isn't viewing, on Foundry forgetting its token's drawing;
   item 117): with Auto Target off, cast Shatter from the app at two, view another scene, and send
   the damage. Its row reads "Not made at the table: your Gamemaster isn’t viewing that target’s
   level or scene", nothing is rolled, and the damage is offered again. Back on the scene, send it
   again: the two are asked to save and take it. Where the table's scenes have levels, the same with
   one of the two on a level the Gamemaster isn't viewing. Again under dnd5e 6.0.5.
4. **Damage at targets on a scene the Gamemaster has left, where Midi keeps the cast's** (what
   nothing on disk shows; item 126): with Auto Target on, cast Shatter from the app at two, view
   another scene, send the damage, and come back: note who was asked to save and who was hurt. Then
   cast it again, view the other scene and come back before sending the damage, and note the same.
   Sending Stone 0.57.0 makes this damage as 0.56.0 did; what Midi does with it is what item 126
   asks.

## v0.58 (released, to check at the table)

Released on 2026-12-03: what it holds is in [CHANGELOG.md](CHANGELOG.md)'s v0.58.0 entry. v0.58 is
the release candidate for v1.0 after v0.57: it runs at the table for a while before v1.0 is tagged.

**To check at the table** (built and tested against stand-ins only), with dnd5e 5.3.3 (and 6.0.5
where a check says so):

1. **Wild Companion, its Use and its creature** (what rests on the table's Wild Companion being as
   dnd5e's, likely the Player's Handbook module's copy, and on dnd5e asking a summoning's own
   `queryActor` for its creature after its `dnd5e.preSummon` hook, as read from its source;
   items 127 and 130): in the Gamemaster's console (F12), with the druid's name for NAME, run
   `const acts = game.actors.getName("NAME").items.getName("Wild Companion").system.activities`,
   then `acts.map(a => [a.name, a.consumption.targets.map(t => t.target)])` and
   `acts.map(a => [a.summon?.mode, a.profiles?.map(p => [p.cr, [...p.types]])])`. The way with Wild
   Shape should name the Wild Shape item's 16-character id, where a `Compendium…` uuid means that
   way can't find it; the summoning ways should read `"cr"` and `["0", ["beast"]]`; anything else,
   note what. Then, with Midi-QOL and without, from the app: the row's Use, led by "Summon with Wild
   Shape", opens its picker, where Choose… lists the creatures that fit from the compendiums under
   Summoned creatures come from. Choose one and Use: one Wild Shape is spent and no spell slot, the
   card in Foundry says "Chosen on Sending Stone: …", and the Gamemaster's Summon places that
   creature without dnd5e's compendium browser; Shift-click Summon on a second such card opens the
   browser. Again under dnd5e 6.0.5.
2. **The Player's Handbook's Conjure Animals** (what nothing on disk shows: where the Player's
   Handbook module's copy points its Spectral Animals; item 129): in the console, run
   `const s = game.actors.getName("NAME").items.getName("Conjure Animals")`, then
   `const sum = s.system.activities.find(a => a.type === "summon")` and
   `sum?.profiles.map(p => [p.uuid, fromUuidSync(p.uuid, { strict: false })?.name ?? null])`. With
   a name there, the app casts it as any summoning and the card's Summon places the Spectral
   Animals. With null, the creature isn't in Foundry: the row reads "No creature in Foundry", Cast
   asks only the level and posts the card, and the tray says the Gamemaster places one by hand;
   pointing the profile at an actor that exists brings back the app's own Cast, and the card's
   Summon then places it.
3. **Restore on a phone** (item 128): with a use of Wild Shape spent, press and hold Wild
   Companion's Use: the row's menu opens and nothing is used; Restore 1 · Wild Shape gives one back,
   with "Regains 1 · Wild Shape" in the game's chat. At full, it reads None used, greyed.
4. **Moonbeam begun as a beast** (what rests on Foundry deleting a form as it was read, and on the
   Player's Handbook module's spells being dnd5e's; item 76): with Allow Players to use Wild Shape
   from the app on, a Moon druid in Wild Shape casts Moonbeam and concentrates on it, then returns
   from the app. Her sheet in Foundry shows the concentration, Moonbeam, its time left as it was on
   the beast; End on it from her sheet in the app ends it in Foundry, and under Midi-QOL its area
   with it.
5. **A beast put to Sleep or knocked Unconscious** (what rests on dnd5e making Prone as a status's
   rider, as read from its source; items 78 and 137): with the same switch on, put the beast to
   Sleep from its token's menu in Foundry: Wild Shape ends, and the druid comes back Sleeping and
   Prone, each once, her tokens put back and Wild Shape's line in chat, with nothing in the console.
   The same with Unconscious from the token's menu. Again under dnd5e 6.0.5, and there, with
   Auto-Apply Downed set to Always (in dnd5e's Configure Combat settings), drop the beast to 0 hit
   points in a fight, best while it concentrates on a spell: she comes back at 0 hit points and
   Unconscious, as the rules have it. Give her a hit point back on her sheet: Unconscious should go
   with it, as dnd5e's own does; with a module before 0.65.0 it can stay (item 134).

## v0.59 (released, to check at the table)

Released on 2026-12-08: what it holds is in [CHANGELOG.md](CHANGELOG.md)'s v0.59.0 entry. v0.59 is
the release candidate for v1.0 after v0.58: it runs at the table for a while before v1.0 is tagged.
The picker's rows, who it says can be targeted, the toasts and keyboard focus rest on nothing of
dnd5e, Foundry or Midi-QOL, and add no check; Public device rests on Discord's and Google's own
screens, which the end-to-end checks never reach (checks 8 to 11); and the theme's and Roll results'
arrow keys are pinned in Jest alone, pressed in no end-to-end check (check 12). Item 145, the slot a
fixed spell level spends, rests on dnd5e's own scaling, read in its source and pinned by the
module's harness under both dnd5e releases and Midi-QOL, and adds no check: dnd5e gives a scroll's
way no spell-slot target, so a table meets it only where a Gamemaster adds one by hand, or another
module's item brings one.

**To check at the table** (built and tested against stand-ins only), with dnd5e 5.3.3 (and 6.0.5
where a check says so):

1. **Wild Companion's spell-slot way at a higher level** (what rests on the table's Wild Companion
   being as dnd5e's, likely the Player's Handbook module's copy; item 131): in the Gamemaster's
   console (F12), with the druid's name for NAME, run:

   ```
   const acts = game.actors.getName("NAME").items.getName("Wild Companion").system.activities
   ```

   Then run:

   ```
   acts.map(a => [a.name, a.consumption.scaling,
     a.consumption.targets.map(t => [t.type, t.target, t.value, t.scaling?.mode])])
   ```

   As dnd5e has it, "Summon with Spell Slot" reads `{ allowed: true, max: "" }` and
   `["spellSlots", "1", "1", "level"]`; note what it reads. Then from the app, with Midi-QOL and
   without: Wild Companion's row says "1st-level slot or higher" by Summon with Spell Slot
   ("1st-level slot" where its activity doesn't scale). Its Use's picker has a Spell slot row:
   choose the 2nd and Use. One 2nd-level slot is spent and no 1st, and the card's Summon places the
   creature. With the 1st-level slots at 0, "1st · 0 left" can't be chosen and the picker starts at
   the lowest level with one left; where the way doesn't scale, its row says "No slots left",
   faded. The Gamemaster's page of the druid says the same, on a phone and in the Table layout
   at 1280 px. Again under dnd5e 6.0.5.

2. **Polymorph's activities** (what nothing on disk shows: the SRD's and the Player's Handbook
   module's data; item 132): in the console, with Polymorph's uuid for UUID, run:

   ```
   const acts = (await fromUuid("UUID")).system.activities.contents
   ```

   Then run:

   ```
   acts.map(a => [a.type, a.transform?.mode, a.profiles])
   ```

   Note which activities it has (a save, then a transformation?), which spends the slot, and its
   profile's `cr`, types, sizes and movement.

3. **Polymorph cast from the app** (what rests on dnd5e's card and compendium browser as read from
   its source; item 132): without Midi-QOL, at the player's seat, cast Polymorph from the app at a
   creature, choosing its creature: Choose… lists those that fit from the compendiums under
   Summoned and transformed creatures come from; choose a Wolf. The tray says "your Gamemaster
   transforms NAME into a Wolf from the card", and the card in Foundry says "Chosen on Sending
   Stone: Wolf for …". With the target's token selected, the card's Transform turns it into the
   Wolf without dnd5e's compendium browser; Shift-click on a second such card's Transform opens the
   browser. Restore Transformation brings it back, and the app shows each at both seats. Again
   under dnd5e 6.0.5.
4. **Polymorph under Midi-QOL** (what rests on Midi-QOL's source, read on GitHub and not on disk;
   item 132): cast it from the app at a target, Cast waiting for its creature: choose a Wolf. Note
   whether its save comes first, or the transformation is made at once whatever the save, as in
   Foundry. The target is transformed as it's cast, with no browser on your screen, and the tray
   says "NAME transformed into a Wolf". Where Polymorph leads with a save and Midi uses the
   transformation as its other activity, note whether dnd5e's browser opens on your screen, as
   with module 0.58.0; if so, its fix is a later item. At the Gamemaster's seat, Polymorph has no
   Cast: it's used in Foundry.
5. **Moonbeam's card after Wild Shape's return** (what rests on Foundry taking the bridge's write
   and drawing it again at every seat, and on the Player's Handbook module's spells being dnd5e's;
   item 133): with Allow Players to use Wild Shape from the app on, a Moon druid in Wild Shape
   casts Moonbeam, from the app and once in Foundry, and concentrates on it. Before the return,
   with its card the last message in chat, run this in the console:

   ```
   game.messages.contents.at(-1).flags.dnd5e.item.uuid
   ```

   It ends with the id of her own Moonbeam (`system.item.uuid` under dnd5e 6.0.5). Return, by the
   app's Return and by other endings: the same line names her own actor. Save rolls for a token
   selected, Damage rolls at the slot it was cast with, and Moonlit applied from the card's tray is
   tied to her concentration: ending hers ends it. Once cast from the app while you view another
   scene, and checked again after a reload. The app's Damage for her use rolls after the return.
   Again under dnd5e 6.0.5.

6. **Moonbeam's card under Midi-QOL** (what rests on Midi-QOL's hooks, not on disk; item 133): the
   same, noting what Midi's own buttons on the card do after the return. The app's Damage for a
   use made as the beast is still refused there, as before.
7. **A long chat log** (item 133): the bridge reads every chat message as a form is deleted. Note
   whether a return is slow in a world with a long chat log.
8. **Discord's and Google's screens at a public sign-in** (what rests on a comment of 2020, not on
   Discord's docs; item 140): with Public device on, Continue with Discord shows Discord's
   authorize screen every time, naming the account. Note whether it offers a way to switch the
   account; with none, the note on Sign in should drop "switch account there". Continue with
   Google shows its account chooser every time.
9. **Discord's app installed** (item 140): on a phone and a tablet with Discord's app installed
   and signed in, note whether Continue with Discord opens the app or stays in the browser, whose
   account it offers, and whether Discord's screen still shows.
10. **The app on the Home Screen** (item 140): on an iPhone or an iPad, note whether the app
    installed to the Home Screen shares Public device with Safari, or must have it turned on too.
11. **A shared device that's signed in now** (item 140): sign out, turn on Public device on Sign in,
    and sign in again: Discord's screen shows.
12. **The theme's and Roll results' arrow keys** (what rests on Jest's page, not a browser's;
    item 141): on a page with the site's header, Tab reaches the theme once, on the theme chosen;
    Right and Down choose the next, Left and Up the one before, wrapping, each taken at once, the
    page not scrolling, and Tab leaves it. In a character's cog, Roll results is one stop too, on
    the way chosen: with a hit's toast showing, which waits for its damage rather than going in 4
    seconds, arrow onto Banner, and the toast goes; back on Toasts, it doesn't come back.

Outside the table, as the end-to-end checks run in Chromium alone (optional):

- **Safari's keyboard focus** (item 109): in Safari on a Mac at about 1366 px wide, Option+Tab to
  the first favorite of the second list and press Enter: its toast starts below it.
- **Screen readers** (items 123 and 141): on a phone with VoiceOver or TalkBack, Bless's Cast at
  reads as a radio group, a swipe goes chip to chip and a double tap chooses. At a desk, Tab into
  Cast at lands on the chosen level, Right moves it and Tab goes on to the targets; with NVDA or
  VoiceOver on a Mac, the arrows move the choice, and the theme's and Roll results' alike.

## v0.60 (released, to check at the table)

Released on 2026-12-10: what it holds is in [CHANGELOG.md](CHANGELOG.md)'s v0.60.0 entry. v0.60 is
the release candidate for v1.0 after v0.59: it runs at the table for a while before v1.0 is tagged.
Only the descriptions' new hashes, Wild Shape's "a" or "an", an arrow key with Alt, Ctrl or Cmd
held, and Show's and the Actions layout's arrow keys change anything at the table, and the commands
refused for another kind's field must change nothing there (check 3); the harness, the e2e, the
tidy-ups, the packages and default.env's note add no check.

**To check at the table** (built and tested against stand-ins only), with dnd5e 5.3.3 (and 6.0.5
where a check says so):

1. **Descriptions under new hashes** (what rests on dnd5e localizing its labels once, as the game
   loads, read in both pinned releases; item 100): after updating to module 0.60.0, every
   description is sent again once, under a new hash, with the next hello. A feature's description
   opens in the app, and a save in it rolls the save it says. Again under dnd5e 6.0.5.
2. **"a" or "an"** (item 102): a druid's Wild Shape into a Wolf and into an Ape reads "becomes a
   Wolf" and "becomes an Ape" in Foundry's chat and the app's, as before, and its end "is no longer
   a Wolf: Wild Shape ends."; where the world has a form such as a Unicorn, "becomes a Unicorn".
   Again under dnd5e 6.0.5.
3. **Nothing refused that was made** (what rests on the app sending none of the fields now refused,
   read in every builder of a command and driven by the e2e; item 99): a week's play in which
   nothing that was made before is refused: a move, a removal, a favorite, a note, coins, hit
   points, End Turn and its undo, a spell slot, Heroic Inspiration, a spend and a restore, a
   concentration or an enchantment ended, Wild Shape, a dish, a plain roll and a typed later die.
4. **An arrow key with Alt, Ctrl or Cmd held** (what rests on Jest's keys, no browser tried;
   item 152): in Chrome on Windows or Linux, open a character from your characters, so the browser
   has a page to go back to; on its cog, focus Roll results' chosen choice and press Alt+Left: the
   browser goes Back to your characters, and the choice stays.
5. **Show's and the Actions layout's arrow keys** (what rests on Jest's page for the layout, and on
   Chromium alone for Show; item 153): on a character's Spells tab with five spells or more, one of
   them not prepared, Tab from the search reaches Show once, on the choice made; on All, Right
   chooses Prepared, the spells not prepared going at once, and Left brings them back; Tab goes on
   to the spells. On the Actions tab of a sheet wide enough for a table, in the cog, Tab reaches the
   Actions layout once, on the layout chosen; the arrows step through those offered, wrapping, the
   Actions tab laid out anew behind the cog at each step, the page not scrolling.

Outside the table, as the end-to-end checks run in Chromium alone (optional):

- **Screen readers** (item 153): on a phone with VoiceOver or TalkBack, Show on the Spells tab reads
  as a radio group, All named with its count of spells, as "All, 12 spells", and checked while
  chosen; a swipe goes from All to Prepared and a double tap chooses. On a tablet, or the phone
  turned sideways, the Actions layout in the cog reads as a radio group too, the layout chosen
  checked: held upright, the phone offers no layouts.

## v0.61 (released, to check at the table)

Released on 2026-12-19: what it holds is in [CHANGELOG.md](CHANGELOG.md)'s v0.61.0 entry, batch 20's
work, the module's and the app's together, released beside batches 17 and 19, the app's alone. v0.61
is the release candidate for v1.0 after v0.60: it runs at the table for a while before v1.0 is
tagged. Batches 17 and 19 changed none of the module's files, so their checks are the app's, made
with the module Foundry has: batch 17's were written with module 0.60.0 in Foundry, and module
0.61.0 changes none of them or batch 19's. Batch 20's nine, the last of the second list, are made
with module 0.61.0 in Foundry, which every one of its items needs but the switch that turns off Cast
with no slots left, the app's alone. Of batch 17, only lending a character, with its Help, the
twelve buttons that ask through `ConfirmDialog` saying they open a dialog, and the campaign page's
toasts and rows on a phone change anything at the table; of batch 19, only the turn's card's place,
its step and hold, the roll results' place, and the seven menus, popovers and tips over the toasts;
of batch 20, what its items cast, post, ask and say. The migration, the tests, the e2e, the module's
harness and the refactors add no check. Each list is numbered on its own: a check that names
another, as check 15 of the second names check 7, means one of its own list.

**Batch 17's checks** (built and tested against stand-ins only), with dnd5e 5.3.3 and Midi-QOL
v14.0.x where a check says so; each needs a campaign with two players besides the Gamemaster: Alice
plays Thorin, and Bob Vex:

1. **Foundry's card for a guest's roll** (what rests on reading the module's `authorFor`, not on
   trying it; item 107): the Gamemaster lends Thorin to Bob; Bob rolls a check from Thorin's page.
   Foundry's card carries Alice's name, as Alice's own roll's would, and the roll shows on both
   their pages.
2. **Both pages count as at the table** (what rests on reading the app's `openActorIds`, unchanged,
   which tells the module which characters' pages are open; item 107): with only Bob's Vex page
   open, a save asked of Thorin under Midi-QOL waits for Bob's answer rather than rolling for
   Thorin, and Bob follows Vex's page's strip to Thorin's page and answers it there.
3. **The Gamemaster lends and takes back** (item 107): on the campaign page, Lend on Thorin's row,
   the form, "Played by Bob", Take back with its words; on a phone, the form as a sheet from the
   bottom, a toast as wide as its words, and the row's chips and buttons on a line of their own
   where they don't fit beside Alice's name. With a screen reader on, Take back is said to open a
   dialog, as Lend is, and so is each of the eleven other buttons that ask through the same confirm,
   such as Clear chat.
4. **The absent player's line, Take back and Help** (item 107): Alice's Thorin page says "Vex’s
   player is playing Thorin for you, lent by your Gamemaster."; Alice takes Thorin back there while
   Bob is on Thorin's page, and Bob's Thorin page says Thorin's player took it back. Help's "Lending
   a character" reads right at a player's seat and at the Gamemaster's. With a screen reader on,
   Alice has Thorin's page open as the Gamemaster lends Thorin: the line is said as the next read
   brings it. (The line comes as a status with its words already in it, as Wild Shape's ended banner
   does, which some screen readers don't say; if it isn't said, it wants a live line drawn before
   it, as Also playing's.)
5. **A roll on its way dropped** (item 107): with Foundry closed a moment, Bob rolls from Thorin's
   page; Thorin is taken back; once Foundry is open again, no card for that roll is made.
6. **The guest's switch, news on a phone, and the taken-back page** (item 107): on a phone, Bob's
   strip on Vex's page links to Thorin; Thorin's turn shows on it, and a save asked, but where both
   come at once the line is cut short and the turn lost, as chosen; a tap goes there and back, focus
   on the link back; when the Gamemaster takes Thorin back, Bob's Thorin page says "Your Gamemaster
   took Thorin back" and links back to Vex.

**Batches 19 and 20's checks** (built and tested in Chromium against stand-ins only), with dnd5e
5.3.3, and 6.0.5 or Midi-QOL v14.0.x where a check says so; the first six are batch 19's, the other
nine batch 20's:

1. **The card on a phone's Combat tab** (item 147): on a phone, an attack made and its result
   waiting for its damage, End turn on the Combat tab: the card comes up below the turn panel, its
   heading and what it says next in sight, and the result below the card, its Roll damage in reach.
   Where the Combat pane scrolls, as with two encounters on a small phone, a scroll of it while the
   card shows: the card follows the panel up, past the encounters' tabs.
2. **The card on a tablet** (item 147): at 768 px on Combat, where a companion is next, End turn:
   "Next:" and End turn are clear of the card.
3. **The card on a wide screen** (item 147): at 1280 px or wider, a character with companions, End
   turn by its button: the card comes below the companion's or the character's tabs, on the sheet's
   side; a roll made then comes up under it in one column, not over the combat column; the cog's
   settings and the Rolls list still open over both.
4. **A phone turned sideways** (item 147): on Combat, the card below the header, as before, and a
   waiting result under it, wholly in sight; on the character's tab, the card below the header too,
   over the tabs, for its 5 to 8 seconds, as chosen, unless the keyboard's focus is on a tab under
   it.
5. **The keyboard** (what rests on Chromium alone; item 147): at 1280 px, the window short enough
   for the sheet to scroll, as 1280 × 560, and the sheet scrolled until the header card's first
   buttons lie under the card, Tab onto one within the card's 8 seconds: the card steps just below
   it, and comes back as focus leaves. Tab onto it again, then click Undo where the card stepped:
   the card stays put under the press, and the turn is taken back.
6. **Menus on top** (item 148): where a roll result shows, a row's menu, the hit points popover and
   a condition's tip open over it; a result that doesn't wait goes at its time, covered or not; a
   waiting one is still there once the menu is closed, still waiting, its Roll damage in reach.
7. **The 2024 Conjure Animals, cast and finished from its card** (items 174 and 139, Q2): on
   Thorin's sheet in the app, its row reads "Gamemaster finishes"; cast at the 4th, its slot is
   spent and dnd5e's own summoning card appears in Foundry for the Gamemaster to finish. Then,
   straight after the cast, its Save while Thorin concentrates on it: where its picker opens, it
   reads "As cast at the 4th level · no slot spent" and offers no slot. No slot goes, and under
   Midi-QOL (the owner's table) Thorin's concentration on it stays, as do the creatures, and no
   second concentration appears: the one real test of how Midi begins the concentration it puts off,
   which the module knows only from its stand-in.
8. **A homebrew spell, cast and finished from its card** (item 174): under Midi-QOL with Requires
   Targets on, a spell made at a creature, of a kind the app can't use, such as a homebrew one that
   read "Used in Foundry" before: its row reads "Gamemaster finishes", with Cast. Cast at a target,
   its card is posted in Foundry as dnd5e posts it with nothing chosen, the Gamemaster's targets set
   to the player's pick while it's used; cast at no one, it's refused before any card, "it had no
   target, too many, or one that can’t be picked".
9. **Place area under Midi-QOL's Auto Target** (item 175): with Auto Target on (the owner's table),
   a Fireball from the app at three picks, one of them away from where the area goes: once its
   damage is rolled, the card has Place area; placed, it says "Area placed at" and the time, then
   "In it:" naming two and "Outside it:" the third; Select those inside targets the two.
10. **Place area elsewhere** (item 175): with Auto Target off, Place area stands beside Midi-QOL's
    Place Measured Template, with the line "Place area checks who the area catches; Place Measured
    Template only draws it."; without Midi-QOL, in a test world, it stands in place of dnd5e's.
    Under dnd5e 5.3.3, a placed area moved is checked again; a token whose corner the area clips
    counts as in it; and on a hex grid a Large token counts only where the area reaches one of its
    hexes.
11. **Turn off Cast with no slots left** (item 139): on a phone, under dnd5e 5.3.3 with and without
    Midi-QOL, then 6.0.5, the switch turned on in the cog: a spell with no slot left at its level or
    above greys, titled "No slots left", its damage on its own still going; Mirror Image, with only
    a 3rd-level slot left, asks "Cast with a 3rd-level spell slot?" before it's cast. At the
    Gamemaster's page of the character, the switch is off until turned on there, and its hint names
    the character.
12. **Font of Magic** (item 144): under dnd5e 5.3.3, then 6.0.5, its row reads "Regains a spell
    slot"; its picker's Slot to regain shows each level's cost in Sorcery Points, a full level
    marked, and one the points left don't cover greyed; used, the slot comes back in Foundry at the
    level chosen. Under Midi-QOL, the points spent are that level's cost, not 2.
13. **Polymorph's creature at the Gamemaster's page** (item 135): on the Gamemaster's page of a
    character, in a world without Midi-QOL, Polymorph's Creature row says "Or leave it to Foundry."
    with Choose…, which lists the creatures that fit; one chosen and cast, the target becomes that
    creature from its card's Transform. Under Midi-QOL the row says "Choose the creature: the game
    transforms them as it’s cast.", and the target becomes the creature chosen as it's cast.
14. **dnd5e 6's cards** (item 176): in a dnd5e 6.0.5 world without Midi-QOL, the Gamemaster's own
    targets on someone else: a use from the app at two picks names those two on its card, as do its
    attack roll and its damage rolled later.
15. **A held spell's damage on its own** (item 181): the 2024 Conjure Animals cast at the 4th from
    the app, as in check 7; while Thorin concentrates on it, its Save's damage on its own offers no
    slot and rolls 4d10; with Spend on, no slot goes and the concentration stays. Its row's chip
    still shows 3d10, the spell's own level's (item 184).

## v0.62 (released, to check at the table)

Released on 2026-12-23: what it holds is in [CHANGELOG.md](CHANGELOG.md)'s v0.62.0 entry, batch 22's
work, the module's and the app's together. v0.62 is the release candidate for v1.0 after v0.61: it
runs at the table for a while before v1.0 is tagged. Of its checks, the first three, items 178, 180
and 179, the toasts' holds, are the app's alone, made with the module Foundry has, and module 0.62.0
changes none of them; the other five are made with module 0.62.0 in Foundry, which each of their
items needs, item 182's picker an app that reads its mark too. Of batch 22, only where the roll
results and the turn's card lie under a press, a resting pointer and a resize, what a transformation
Midi-QOL makes only at its targets asks and posts, an attack's Hit or Miss under dnd5e 6, a held
part's damage chip, a constant companion's tabs and the words and places in Foundry's settings
window change anything at the table. The tests, the e2e and the module's harness add no check. With
module 0.62.0, v0.61's check 15 ends otherwise: the row's chip shows 4d10, the level held's, as
check 6 says.

**To check at the table** (built and tested in Chromium against stand-ins only), with dnd5e 5.3.3,
and 6.0.5 or Midi-QOL v14.0.x where a check says so:

1. **A press on a stepped roll result** (item 178): on a laptop with Chrome, Tab onto a control
   under a waiting roll result, so that the results step below it; then click its Roll damage, and
   another's ×: each click lands, and the results stay where they stepped until the button is let
   go.
2. **A press the moment the pointer reaches the card** (item 180): with the turn's card stepped
   below a control with keyboard focus, move the mouse onto its words and click at once: the card
   stays where it stepped. A quick tap on its words on a tablet with a keyboard attached: the tap
   lands on the card, and the card doesn't move until the finger lifts.
3. **The turn's card under a resting pointer** (item 179): with the pointer resting on the turn's
   card, have the game ask a save that comes under the sheet's tabs: the card moves down below it,
   its buttons in reach, the prompt's button now under the pointer where Undo was. With focus on
   Undo instead, the card stays put. Turn a phone with the card held: it's placed at once, below the
   header. Choose a companion's tab for the first time while the card shows: it comes below the
   companions' row.
4. **A transformation Midi-QOL makes only at its targets** (item 182), with Midi-QOL (the owner's
   table): one of Midi's own, marked to be finished in Foundry (its row reads "Gamemaster
   transforms"), out of a fight: its picker offers no No target and says "No encounter, so there’s
   no one to target."; in a fight, at a target, it's posted. Under dnd5e 6.0.5, one of mode "form"
   that can be aimed at others goes with no one picked, and its card's Transform, clicked in
   Foundry, turns the caster, as dnd5e 6 does; cast so at no one, watch its slot or use: if Midi
   transforms no one and spends it all the same, Q3 of batch 22's questions is to be answered anew.
   A marked one on its caster alone, as Wild Shape is, is cast at the caster, under Requires Targets
   too.
5. **An attack under dnd5e 6** (item 183), in a dnd5e 6.0.5 world: an attack from the app at two
   targets shows Hit or Miss on each in the app's chat, and one at a target under total cover shows
   Miss. The app's table view names the attack's row and its damage's by their action and the item,
   as in a dnd5e 5.3.3 world. With Midi-QOL there too, its activities in dnd5e's place, as by
   default, the attack is Midi's, whose card tells each target's Hit or Miss where Midi shows its
   hits, which item 183 doesn't change; with Midi's Replace dnd5e activities off, a setting that
   14.7 no longer has, it's told as dnd5e's own attack is with Midi-QOL: at one target by its
   total's highlight, at two each target's only where players are told every result, as in a dnd5e
   5.3.3 world with Midi-QOL.
6. **A held spell's damage chip** (item 184): the 2024 Conjure Animals cast at the 4th from the app;
   while its caster concentrates on it, its Save's row's damage chip says 4d10, not 3d10, and with
   this device not sending rolls to the game, a tap on the chip throws 4d10. Once the concentration
   ends, the chip says 3d10 again.
7. **A constant companion's one tab** (item 188): with last session's Steel Defender token left on
   another scene, press Use in the app: one tab, the pin on the new token, its hit points the new
   token's; delete the new one and the pin goes back to the old. Then drag the marked NPC from the
   Actors sidebar onto the scene in play: one tab, the pin on the one dragged. Two on one scene: one
   tab, the newer; hide it and the pin moves to the one in view; show it again and reload the app's
   page and Foundry's: the newer still; relaunch the world (Return to Setup, then launch it): the
   newer still, else Foundry's order isn't the order placed. In a fight with the Steel Defender in
   the combat tracker, summon it again: the pin moves to the new token, and on the old token's turn
   End Turn in the app is refused, as chosen on 2026-12-22. Give another character's player Owner of
   one more token of it, placed last: the pin stays on its own player's, and that token is on the
   other character's row.
8. **The settings window** (item 194): in Foundry, open Sending Stone's settings on your campaign's
   Player actions tab: one list and one box, at your window's width, each setting as you had it.
   Change one, save, and open it again: it's kept.

## v0.63 (released, to check at the table)

Released on 2026-12-25: what it holds is in [CHANGELOG.md](CHANGELOG.md)'s v0.63.0 entry, batch 23's
work, the module's and the app's together. v0.63 is the release candidate for v1.0 after v0.62: it
runs at the table for a while before v1.0 is tagged. Of its checks, 1, 2, 6, 7, 8 and 9 are the
app's alone, made with the module Foundry has; 3, 4 and 5 are made with module 0.63.0 in Foundry.

**To check at the table** (built and tested in Chromium against stand-ins only), with dnd5e 5.3.3 or
6.0.5, and Midi-QOL where a check says so:

1. **What a use came to, under its row** (item 190): on a phone, cast a healing spell such as Cure
   Wounds from its row's number, and leave the row closed: the line under it says it's being sent,
   then what it healed, as "9 Healing · At the table", the number on its card in Foundry. Use
   something else: the line goes with it. With Enter dice results manually on, cast a spell whose
   damage isn't an attack's, such as Fireball: the line says "Cast at the table, its damage to
   follow" and has Roll damage, and no dialog opens by itself. Press it, then Cancel in the dialog:
   the button is still there, and opens the dialog again. A phone has no room for that button beside
   the words, so the line is taller while it's there, and the rows beneath move up once as the
   damage is rolled.
2. **Dice in a spell's text** (item 191): open the False Life whose text has its dice and press
   them: the menu offers to cast it, for a slot, or to roll them alone. Try each: the first spends a
   slot, the second spends nothing and says so. Then, with a character of 5th to 10th level, press
   the 1d8 in Sacred Flame's text: the menu offers to cast it, or to roll 2d8 alone.
3. **A spell's later rolls** (item 192): cast the 2024 Moonbeam with a 3rd-level slot and roll its
   damage. Its closed row then has Damage again, 3d10. Press it twice in one spot: it rolls both
   times, no slot is spent, and it goes when the concentration ends. Then cast Hex and roll its 1d6
   from the closed row. End the concentration: the roll goes. Then cast the 2024 Heroism, and press
   Healing again in its closed row: its temporary hit points are on a card in Foundry, and no slot
   is spent. With Midi-QOL on, cast the Moonbeam with a 3rd-level slot again: Damage again says
   3d10. Then delete the spell's card in Foundry's chat: Damage again says the spell's own 2d10, and
   asks the level.
4. **A constant companion marked by its copy** (item 189): mark dnd5e's copy of a Steel Defender
   summoned from a compendium (its row on your campaign's Companions tab, in Sending Stone's
   settings, says "dnd5e's copy for a summon"), then drag onto the map the world's own NPC of that
   entry, of the same name, which its player owns: one tab, on that token. Then, with a companion
   made in the world, Link Actor Data on in its prototype token, that a character summons with an
   item from the Items sidebar: summon it, mark dnd5e's copy of it, take the item off the character,
   give it again from the sidebar and summon: one tab, on the new summon. And with another such
   companion, one its character's player doesn't own in Foundry, as one they own keeps a tab of its
   own beside the Duplicate: Duplicate it, mark the Duplicate without renaming it, and summon the
   original: one tab. Rename the Duplicate, put it on the map, and summon the original again: two.
5. **A held spell's later part's own roll** (item 187): in Foundry, make a 1st-level spell with the
   Concentration property and two activities, a Utility that spends the slot, then a Utility with
   the formula `1d8 + @item.level`, and give it to a character with a 3rd-level slot. Its second
   part's chip says 1d8 + 1. Cast it from the app with the 3rd-level slot: the chip says 1d8 + 3,
   and a tap on it rolls 1d8 + 3 on Foundry's card, with the die thrown in the app. End the
   concentration: the chip says 1d8 + 1 again.
6. **A long name on a phone** (item 168): on a phone, open the sheet of a character whose name is
   one unbroken word of 60 letters at the Gamemaster's seat: the note under the header breaks it,
   none of it past the screen's edge. The same of a companion named so, in its note while it is on
   another scene; and of a party named so, in the line over its sheet once an item is taken from it.
7. **Curly apostrophes** (item 169): a character whose sheet hasn't come: the title and the line
   under it have curly apostrophes.
8. **Three buttons that ask first** (item 171): with a screen reader, reach Heroic Inspiration, a
   spell slot's dot and a journal note's Delete: each is said to open a dialog.
9. **The Magical Recipe Book as the sheet comes** (item 172): with a character whose sheet hasn't
   come, open Configure Magical Cookbook, then have the Gamemaster's game send the sheet: the book
   closes, and Enter opens the cog.

## v0.64 (released, to check at the table)

Released on 2026-12-29: what it holds is in [CHANGELOG.md](CHANGELOG.md)'s v0.64.0 entry, the first
two stages of batch 18 and the fixes of batches 24 and 25. Batch 25 gives it its module release,
0.64.0. The app works with an older module too; what needs the new one says so there. One check in
Foundry was to come before the tag, and what it showed isn't written down yet: one spell is cast,
and one line run in the console, which only reads the newest chat message
([worked-out-dice.md](docs/plans/batch-25/worked-out-dice.md), "What only the owner's Foundry can
show"). Should it show otherwise, item 197 comes out again in a 0.64.1. A page left open from before
has to be loaded again once. To go back, deploy the version before, then load every open page again,
as one left open goes on asking every second; the module can go back alone. No column or setting
changes, and nothing is stored in another form. It runs at the table for a while, as every version
before it did, and it's the last for dnd5e 5: v0.65.0 runs on dnd5e 6.1 and later alone (batch 26,
on the owner's word of 2026-12-29). What one person can check of it alone, in order, before their
world is moved, is in [before-the-move.md](docs/plans/batch-26/before-the-move.md).

**To check at the table, on its first evening** (built and tested in Chromium against stand-ins
only: never on the live site, with a real Foundry or on a real phone), with whatever dnd5e and
Midi-QOL the table uses:

1. **Changes come sooner:** with two devices side by side, make a roll on one: the other's chat has
   it about a second after the press, now and then two, usually before the dice have stopped on the
   first. Deal damage in Foundry: it's on the character's page within about a second.
2. **"Reconnecting" on every page in one house at once,** while a phone with its Wi-Fi turned off
   opens the app as usual, is the sign that the app's host takes six quick pages in one house for an
   attack, which nobody could try beforehand. A page asks once a second while people play, and once
   more for a party's panel and for a journal open over it. What to do then is in
   [docs/plans/batch-18/](docs/plans/batch-18/README.md), under "The order of work, the release and
   the first evening". Where that phone can't open it either, the app or its database is down
   instead.
3. **Foundry loaded again in the middle of play:** once it's back, make a save in the app at once:
   it's made. Then load Foundry again, and make one within a few seconds, while it's still loading:
   it should be made once Foundry is back, if that's within 30 seconds. Do each two or three times,
   as either can pass by luck. The second needs the app's host to tell the app that the old page has
   gone, which only the live site can show: if its player is told that there was no answer, over a
   minute later, the host doesn't. Before, either could be lost so.
4. **After a break:** with every phone locked and the app closed on every computer for ten minutes,
   unlock one and roll: the roll is in Foundry at once, not after up to 20 seconds.
5. **A phone put away, and weak Wi-Fi:** lock a phone while the others play, and unlock it a few
   minutes later: its page shows what happened within a second or so. Lock one about a second after
   a roll, and wake it two minutes later: the roll, in the list that the button beside the cog
   opens, says "At the table" once the phone has its network back, and never "Not made at the table"
   of a roll the game made. With its mobile data off, walk out of the Wi-Fi's reach and back: the
   page says that it's reconnecting, then is current again within a few seconds of the phone finding
   its network, or about half a minute at most. Try both on an iPhone and on an Android phone.
6. **How far the chat was read, on two devices:** with one character open on a phone and a computer,
   read the chat on one, then leave it: the other's unread count comes right with the next change at
   the table, such as a roll, not before (item 206). On a wide screen, choose Combat to see a count.
   Until the chat is left, the count may be up to a minute's lines too high, never too low. So may
   that phone's own once its tab was closed and the page is opened again.
7. **A party hidden from its players:** with a party's journal open at the Gamemaster's seat, take
   every player's permission on the party away in Foundry: within a few seconds the journal says
   that no player can see it and has no New note, Edit or Delete. Give one player theirs back: the
   buttons are back too.
8. **What an evening costs:** Prisma's count of that evening, beside one of an evening before the
   release (0.3 to 0.5 million is what was worked out): a quarter to a third less, or only a little
   less if someone had a character lent to them open all evening.

**To check at the table once batch 24 is in too,** with the same table:

9. **Which kind of damage:** hit with a Chromatic Orb, or with a weapon under Shillelagh or True
   Strike, and tap the red number in its row. A menu opens at the number with a line for each kind;
   the one chosen is what Foundry's card says, and the tray no longer offers it. Tap beside the menu
   instead, and nothing is rolled: it's still owed. An ordinary longsword's number rolls at once, as
   before.
10. **Dice in a feature's text:** a rogue of the 3rd level or more taps the 1d6 in Sneak Attack's
    text. A menu offers to use it, or to roll its number's dice alone: "Roll 2d6 alone" at the 3rd
    level, "Roll 3d6 alone" at the 5th. With the 2024 rogue, that second choice then asks which
    kind.
11. **A spell that ends under its list:** in a fight, with its encounter up in Foundry, a caster who
    concentrates on Call Lightning presses "Damage", 4d10, under its row, so that the list of
    targets opens and says that no slot is spent. ("Damage again", 3d10, asks for no targets, and
    out of a fight neither does.) The Gamemaster ends the concentration in Foundry, and a few
    seconds later the caster ticks a target and presses "Use at 1 target": nothing is cast, no slot
    is spent, and the tray says why. With module 0.64.0, try it once more with the caster waiting at
    that button: the Gamemaster ends the concentration and says "now", and the caster presses at
    once. The tray says that the concentration has ended, no slot is gone, and nothing is
    held.
12. **Out of touch:** on a phone with a party's panel open, and then with a journal open, turn
    airplane mode on: within several seconds "Reconnecting" stands under the party's name, or in
    place of the journal's "Synced". Off again, it goes within several more. Then open a companion's
    tab and cut the router's internet for half a minute, its Wi-Fi left on: the header's
    "Reconnecting" goes about as soon as on the character's own tab. Cut it once more with a journal
    left open for some minutes on a computer: "Reconnecting" goes from the journal as it goes from
    the page's header behind it.
13. **A party hidden, then shown again:** with a player at the party's page or panel, take away that
    player's permission on the party in Foundry: the app says "This party sheet isn't available".
    Give it back: the sheet is there again by itself within half a minute, or at once as they unlock
    their phone.
14. **A renamed character:** rename one in Foundry, and its player's list of characters and its page
    have the new name once they're loaded again. One renamed long ago has its new name once Foundry
    has been loaded.
15. **The row of creatures, on a phone:** load the page of a character with a companion again. The
    row over the sheet is empty for a moment, then shows the creatures as they stay: tap one the
    moment it's seen, and it opens.
16. **A druid's bar, on a phone:** in Wild Shape, the bar over the tabs takes two or three lines,
    however long the druid's name, and its button says "Return". Tapped, its question says by name
    whom they return to.
17. **Signing in:** open one character in two tabs, sign out in one, and sign in again in the other,
    which goes to Sign in by itself: it comes back to that character. Then, on a computer in Chrome,
    at least a day after a table was last open there, load a character's page and open F12,
    Application, Cookies: the one whose name ends in "session_token" ends 30 days from today. (Where
    a table was open there within the last day, it may be a day less.) In the long run, a player who
    plays every week isn't asked to sign in again.

**To check at the table once batch 25 is in too,** with module 0.64.0 in Foundry:

18. **Damage rolled in Foundry first:** look in the module's settings, under General: Chat messages
    has to be ticked for the app to hear of such a roll. It's off by default, and then the button
    stays. A player hits from the app, and the Gamemaster presses Damage on that card in Foundry.
    Within a second or two the player's Roll damage gives way to "damage rolled in the game", for a
    few seconds in a toast, and after that in the list of their rolls. Try it with Midi-QOL on, as
    the table plays, and once with it off. With it off, roll one as a private roll too: the button
    stays, and pressed says "Not made at the table: it was already rolled in the game", with no
    second roll in Foundry.
19. **A number alone:** with "Damage on its own" on, in the cog, tap an Unarmed Strike's number with
    no attack made: the tray says that it went to the table "on its own", for the Gamemaster to
    apply, and Foundry has a damage card of it. With "Turn off Cast with no slots left" on instead,
    and no slot left, tap Aid's 5, at the 2nd level if it asks: the same, and a healing card.
20. **Dice whose number is worked out:** cast the 2014 Sleep with a 2nd-level slot. A second or so
    later its number says 5d8 + 2d8 and rolls seven d8, also once the Gamemaster's page is loaded
    again; after any other use, or a rest, it says 5d8. Then the 2024 Mirror Image: its number says
    3d6kh with three images, 2d6kh with two, and with none there's no number.
21. **A note where the signal comes and goes:** save a new note there, type on, and save until it
    says Saved: Foundry's journal has it once. And save one that ends in a space: the app should say
    that the player changed it last. If it says "Gamemaster in Foundry", that's an older fault: item
    222 has it, and how to mend it.

## v0.65 (release candidate)

Built: what it holds is in [CHANGELOG.md](CHANGELOG.md)'s v0.65.0-rc entry, batch 26's work, the
module's and the app's together. Module 0.65.0 runs on dnd5e 6.1 and later alone; v0.64.0 is the
last for dnd5e 5. The app is merged first and is live at once: with module 0.64.0 on dnd5e 5.3.3 it
works as before, until the world is moved and again if it goes back, and there's nothing to do in
the database. The module is tagged on the day of the move, before the world is touched: from then on
Foundry offers it to every world. On an older dnd5e Foundry keeps it off, by its own pages; where
it's loaded all the same, it does nothing but say what it needs. The app gets tags of its own,
`v0.64.0` on 0f40c4f, what was live before this, and `v0.65.0` on what's merged. Should v0.64.0 need
a mend first, a 0.64.1 is made from it and tagged before 0.65.0, and is then the last for dnd5e 5.
How a world is moved, step by step, and how it goes back, is in
[the-move.md](docs/plans/batch-26/the-move.md). A small 0.65.1 in the days after is likely: nobody
here has seen a card of Midi-QOL 14.7.

**To check at the table** once the world is moved, before anyone plays, the most telling first
(built and tested against stand-ins only: never with a real Foundry, nor with Midi-QOL's or DAE's
own code), with Foundry 14.371, dnd5e 6.1.2, DAE 14.6.14 and Midi-QOL 14.7.5. The Gamemaster's
computer and one phone are enough, with the test character of
[before-the-move.md](docs/plans/batch-26/before-the-move.md) at a player's seat. Give it Ice Knife,
prepared, and a dagger; give its player two wolves, their tokens named apart; and have a creature at
hand that can cast Bless:

1. **An attack from the phone** (item 225), with Midi-QOL on: Hit or Miss comes in the chat, and
   Roll damage within a second or two. Once it's rolled, the target's hit points go down once.
2. **A hidden roll** (item 225): with Midi-QOL's _GM Attack Roll Display_ on "Hidden", a monster
   attacks: the phone's chat shows no number of it. Then choose a skill under _Which skill checks
   are rolled blind_, set _Blind roll display_ to "Obscured (card shown, result ??)", and roll that
   skill in Foundry: where a player's own window, as in 5, shows "??", the phone shows no number
   either. Then set all three back.
3. **A monster's save spell** (items 219 and 225) at the test character: the phone asks once, not
   twice. Answered there, Midi-QOL goes on, and the chat says Saved or Failed. Then a monster whose
   bite asks a save as well, until it misses: the chat says Miss, and of nobody that they failed. In
   Foundry's chat, too, the save made on the phone has Sending Stone's mark, on a card of its own or
   on the spell's.
4. **Concentration** (item 219): hurt the character while it concentrates: the phone asks once and
   names the spell; failed, the spell ends. Then press the request icon beside a save's link in a
   journal: the phone is asked for that too.
5. **A player's own Foundry** (item 225): in a private window, as the character's player, attack
   until there's been a hit and a miss: the app's chat says both.
6. **Typed dice** (item 219): with the player typing their own, cast Bless on them, then attack,
   then cast Ice Knife: the phone asks for Bless's d4 with the attack, and later for Ice Knife's
   2d6.
7. **The right ability** (item 226): in Foundry, attack once with the dagger, by the other of its
   two abilities; then attack with it from the phone: the attack and its damage have the sheet's
   numbers.
8. **A description** (item 219): tap "2d6 fire" in one: a damage card with its tray stands in
   Foundry. Then ask the table for a save that a description names: its card stands there too, the
   chat says what was asked, and no phone is asked.
9. **A druid's exhaustion** (items 134 and 229), with dnd5e's _Auto-Apply Downed_ on "Always": a
   druid with a level of exhaustion gains another as a beast, drops to 0 hit points in a fight and
   comes back: two levels. Once healed, they're awake; after a long rest, one level. Then set
   _Auto-Apply Downed_ back.
10. **A dish and two wolves** (items 220 and 230): where the table has the Magical Recipe Book,
    serve the character a dish and press Apply… on its card in Foundry: its effect is on the sheet
    at once. Then, before a fight begins, the two wolves: each rolls an initiative of its own, and a
    save made on the phone for one of them is told under its token's name.

The checks of the versions above were written for dnd5e 5.3.3 and 6.0.5: those still to be made are
made on 6.1.2 from the move on.

**What only the move itself can show,** and what to do meanwhile where it isn't so. For the first
three, the second of "The two lines" in [midi-qol.md](docs/plans/batch-26/midi-qol.md), run in
Foundry's console, prints what's needed to mend it:

- **Whether Midi-QOL's card is as its author describes it.** If not, the app's chat lacks Hit, Miss,
  Saved or Failed, and the table can play on.
- **Whether an attack comes to its damage,** and whether Midi-QOL goes on with a save made on the
  phone. If not: the damage by hand, from Foundry's card; and _Auto check Saves_ on "Off", so that
  dnd5e's own card asks the phone.
- **Whether a roll shown as "??" is still marked as it was.** If not, its number reaches the phones,
  as it does with module 0.64.0: set _Blind roll display_ to "Hidden", which is held back either
  way.
- **What dnd5e's migration does to this very world:** homebrew, and numbers that drop until an item
  is used. The numbers written down before the move show it.

## Before v1.0

All the work planned before v1.0, by number, kept under where each item came from. The owner's plan
of 2026-11-13 takes it in batches, in this order; feedback from the table, bugs found and tweaks
needed may change it as it goes. Batches 1 to 6, 8 to 17, 19, 20 and 22 to 26 are done (14 as reset
on 2026-12-01), and so is what was to be built now of 18, whose third stage, Ably, waits until
enough tables play (item 106); 7 moved to v1.x; 15 to 18 were set on 2026-11-30, 15 and 16 gained
items on 2026-12-03, 15 one more on 2026-12-07, and on 2026-12-08, 15 six more and 16 one, and 19 to
21 were set, on the owner's word. On 2026-12-09, 16 gained eight more and item 87 from v1.x, its
item 4 then, and on 2026-12-10 one more, item 153, each on the owner's word. On 2026-12-14, on the
owner's word, 19 to 21 were moved ahead of 18, and then 21's items and item 174 joined 20, as did
items 175 and 176 on 2026-12-15, so the batches left were to come 19, 20 and then 18, as usage
allows. On 2026-12-21, on the owner's word, 22 was set, the fix-ups found building 19 and 20, to be
built next; 18 waited on the owner's calls. Item 188 joined 22 that day, and item 194 on 2026-12-23,
each on the owner's word. That day too, with 22 released, 23 was set on the owner's word, to be
built next, ahead of 18. On 2026-12-26, with 18's first two stages merged, 24 was set on the owner's
word, the leftovers players notice most, and what was v1.x's item 4 moved into it. On 2026-12-27,
with 24 merged, the owner had v1.0 come with dnd5e 6: what was v2.0's list is batch 26, to be
planned toward the end of the week of 2026-12-28. 25 was set that day too, the fixes that take both
the app and the module, to be built first, from 2026-12-28. On 2026-12-29, with 25 released, the
owner had 26 planned, for dnd5e 6.1 alone, and built as soon as the plan was ready: it's v0.65.0,
dnd5e 5 isn't supported after it, and v1.0 comes later on dnd5e 6, on their word.

1. Item 24, the module's import cycle: done, in [CHANGELOG.md](CHANGELOG.md)'s v0.48.0.
2. Items 23, 29, 47, 41, 42, 57, 56, 70, 71, 67 and 68, Midi-QOL's reaction checks, effects carried
   back from Wild Shape, Move up and Move down for every favorite, the three e2e races under load,
   the stone as the installed app opens, two more e2e checks under load, and coins added, taken away
   and handed out from the sheet: done, in [CHANGELOG.md](CHANGELOG.md)'s v0.49.0.
3. Items 18, 36 and 91, companions and sidekicks wherever they are, two encounters at once, and Give
   to parties and characters alike: done, in [CHANGELOG.md](CHANGELOG.md)'s v0.51.0.
4. Items 61, 62, 58 and 89, quieter polling, fewer sign-in reads, non-allies' health, and one Give
   and Add or remove for a character's coins: done, in [CHANGELOG.md](CHANGELOG.md)'s v0.50.0.
5. Items 64, 65 and 66, any ability or skill the game has, named as the game names it, checks on any
   ability, and eight abilities laid out: done, in [CHANGELOG.md](CHANGELOG.md)'s v0.52.0.
6. Items 59, 60 and 98, summon activities, known forms from anywhere and constant companions: done,
   in [CHANGELOG.md](CHANGELOG.md)'s v0.54.0.
7. Item 63, offline mode: moved back to v1.x on 2026-11-25, on the owner's word, to come after v1.0
   (v1.x's item 3).
8. Items 72, 83, 84, 92, 93 and 97, the module's fixes; 75, 82 and 96, the app's looks; and 73, 74
   and 85, keyboard and focus: done, in [CHANGELOG.md](CHANGELOG.md)'s v0.53.0.
9. Off Prisma Accelerate, retired on 2026-12-01, onto the database's pooler, before 7: done, in
   [CHANGELOG.md](CHANGELOG.md)'s v0.55.0.
10. Items 79, 80, 86, 90 and 95, End turn's timer and e2e checks under load; and 103 and 104, a
    favorite's Move up and Move down: done, in [CHANGELOG.md](CHANGELOG.md)'s v0.55.0. Item 81,
    the launch page, closed on 2026-11-27: the owner saw the stone on both phones and nothing needs
    to change.
11. Items 111 to 115, the session of 2026-11-27's feedback: Midi-QOL's names kept from players,
    spell slots spent and restored from the Actions tab, prepared or all spells, how many targets an
    upcast spell takes said in the picker, and an area under Midi-QOL used only at those picked:
    done, in [CHANGELOG.md](CHANGELOG.md)'s v0.55.0.
12. Items 121 and 122, the owner's feedback of 2026-11-29: a soft limit on the picker's targets, and
    All first with its count on the Spells tab: done, in [CHANGELOG.md](CHANGELOG.md)'s v0.56.0.
13. Items 116, 117, 101 and 124, Midi-QOL's targeting edges: its Place Template on an area cast from
    the app, an area's damage after the Gamemaster changes scenes, and its Requires targets "in
    combat" with two encounters on one scene, at no one and past a count: done, in
    [CHANGELOG.md](CHANGELOG.md)'s v0.57.0.
14. Items 127 to 130, the owner's summoning feedback of 2026-12-01: Wild Companion's Use spending
    Wild Shape, a use restored from the app, a Cast for what Foundry must finish, and the player
    choosing the creature a summoning brings; and items 76, 77 and 78, what the end of Wild Shape
    keeps and leaves: done, in [CHANGELOG.md](CHANGELOG.md)'s v0.58.0.
15. Items 109, 110 and 119, focus and the picker: a toast over the control that has focus, focus
    lost when a favorite's move isn't made, and the picker saying nothing of who can't be ticked;
    items 123, 131, 132 and 133, the picker's chip rows and the arrow keys, a feature's spell-slot
    way at a higher level, transformations with a choice from the app, and a spell's card from Wild
    Shape after the return; item 140, a public device's sign-in that asks who is signing in every
    time; and items 141, 142, 143, 145, 146 and 151, added on 2026-12-08, on the owner's word: the
    theme's and Roll results' arrow keys, two flaws of the checks' own, the slot a fixed spell level
    spends, and Jest's waits and casts: done, in [CHANGELOG.md](CHANGELOG.md)'s v0.59.0.
16. Items 69, 99, 100 and 102, the module's tidy-ups: what the import cycle left over, the checks of
    commands that aren't rolls, a description's hash, and its "a" or "an"; items 94, 108, 118 and
    120, fixes to the harness and the e2e alone; items 125 and 136, added on 2026-12-03, on the
    owner's word: the module harness's later-dice rows that cross a minute, under load, and tidy-ups
    found building item 130; item 149, added on 2026-12-08, on the owner's word: one switch for the
    app's switches; items 152 and 155 to 161, and item 87 from v1.x, its item 4 then, added on
    2026-12-09, on the owner's word: a radio group's arrow keys with a modifier held, the module
    harness's fixed waits and clock races, the e2e's races and fixed waits, the dnd5e release tags
    typed by hand, the module's small rules kept in several copies, the app's unused exports and
    copies, its config and packages, module.zip's CLAUDE.md, and default.env's session lifetime;
    and item 153, added on 2026-12-10, on the owner's word: Show and the Actions layout as radio
    groups: done, in [CHANGELOG.md](CHANGELOG.md)'s v0.60.0.
17. Item 107, guest access to another player's character: done, in [CHANGELOG.md](CHANGELOG.md)'s
    v0.61.0.
18. Item 106, Ably, changes pushed to the pages and the module instead of polled: set on 2026-11-30,
    on the owner's word, before v1.0, and on 2026-12-14 moved after 19 to 21, on the owner's word,
    while the owner weighs its calls. Begun on 2026-12-24, on the owner's word ("Both merged start
    next batch of work"), and planned in [docs/plans/batch-18/](docs/plans/batch-18/README.md): the
    app's own questions made cheaper and then asked sooner, which is most of what Ably would bring,
    and Ably itself once enough tables play for it to pay. The owner answered its choices on
    2026-12-25 (1A, 2A and 3A). The first two, the cheaper questions and their quicker pace, are
    done, in [CHANGELOG.md](CHANGELOG.md)'s v0.64.0; and Ably waits, on the owner's word.
19. Items 147 and 148, the toasts and the layers: the turn's toast over the rows of tabs, and menus
    and popovers under the toasts: done, in [CHANGELOG.md](CHANGELOG.md)'s v0.61.0.
20. Items 150 and 135, a transformation's or a summoning's creature at each seat: the tray's words
    for a set creature chosen as a transformation's Form, and a creature chosen at the Gamemaster's
    seat: set on 2026-12-08, on the owner's word; and items 144 and 139, spell slots: a slot given
    back at a higher level, and a setting that turns a spell's Cast off when no slot is left for it:
    set on 2026-12-08 as batch 21, and joined to 20 on 2026-12-14, on the owner's word, so that the
    two batches that change the module share one module release and one round of checks; and item
    174, a spell used in Foundry cast from the app, its card posted there for the Gamemaster: asked
    for and set in 20 on 2026-12-14, on the owner's word; and item 175, an area cast from the app
    placed and checked by the Gamemaster: asked for and set in 20 on 2026-12-15, on the owner's
    word; and item 176, under dnd5e 6 a card from the app naming the player's picks, not the
    Gamemaster's targets: found while looking into item 175 and joined to 20 on 2026-12-15, on the
    owner's word, in item 175's lane; and item 181, a held spell's later part's damage on its own at
    the level held, found in review of item 174's later parts and set in 20 on 2026-12-17, on the
    owner's word: done, in [CHANGELOG.md](CHANGELOG.md)'s v0.61.0.
21. Joined to 20 on 2026-12-14, on the owner's word: its items, 144 and 139, are in 20.
22. Items 178, 179 and 180 (the toasts' holds), 182 (a transformation finished in Foundry under
    Midi-QOL refused at no one), 183 (a roll's kind under dnd5e 6 where the module's own flags are
    on its message) and 184 (a held part's damage chip at the spell's own level): the fix-ups found
    in batches 19 and 20, set on 2026-12-21, on the owner's word, planned in
    [docs/plans/batch-22/](docs/plans/batch-22/README.md). Item 188 (a constant companion given a
    second tab), asked for after the last session, joined it on 2026-12-21, on the owner's word,
    planned in [docs/plans/batch-22/constant-tab.md](docs/plans/batch-22/constant-tab.md). Item 194
    (the Foundry settings' words short, the Player actions tab one list) joined it on 2026-12-23, on
    the owner's word, once its pull requests were open. Done, in [CHANGELOG.md](CHANGELOG.md)'s
    v0.62.0.
23. Items 190, 191 and 192, what a spell does after it's pressed: a use's result kept under the row
    it was used from, a description's roll link that repeats its row's own roll, and a rolling
    activity kept behind the expand; items 187 and 189, what batch 22 left of a held spell's later
    parts and of a constant companion's one tab; and items 168, 169, 171 and 172, four small fixes:
    a long name running off a phone's screen, straight apostrophes, three buttons that ask first and
    don't say so, and focus as the Magical Recipe Book closes. Set on 2026-12-23, on the owner's
    word ("Start batch 23"), ahead of 18, planned in
    [docs/plans/batch-23/](docs/plans/batch-23/README.md). On 2026-12-23 the owner chose how 191 and
    192 work ("1A and 2A") and added cantrips to 191 ("Include cantrips"). Done, in
    [CHANGELOG.md](CHANGELOG.md)'s v0.63.0.
24. Items 195, 203, 204, 211 and 167, one of item 206's misses (a character renamed in Foundry), and
    what was v1.x's item 4, item 88 before (sign-ins that end after 30 days, whatever the use): the
    leftovers players notice most, with small ones in the same files (164, 165, 166, 170, 193, 199
    and 201, and parts of 185, 200, 205 and 206). Set on 2026-12-26, on the owner's word ("Start
    batch 24"), the app alone, planned in [docs/plans/batch-24/](docs/plans/batch-24/README.md).
    Done, in [CHANGELOG.md](CHANGELOG.md)'s v0.64.0, but for what items 185, 200, 204 and 206
    still list; what 203 and 205 still had went to batch 25.
25. Items 214, 196, 197, 202 and 203, damage that Foundry has rolled already still offered in the
    app, dice whose number is worked out, a number alone on its own, and the last second of a held
    spell; and small ones, 163, 210, 215, 216 and 217, and one part of 218. Set on 2026-12-27, on
    the owner's word ("Then start planning out the work for tomorrow"), and built from 2026-12-28,
    with the module release of v0.64, planned in
    [docs/plans/batch-25/](docs/plans/batch-25/README.md). Done, in [CHANGELOG.md](CHANGELOG.md)'s
    v0.64.0; what 205 and 218 had besides left the list with it, not built.
26. Items 219 and 220, dnd5e 6 and dishes under it, which were v2.0's list, with the older ones that
    waited for it, 134, 186 and 209, and what planning it found, 225 to 231. Set on 2026-12-27, on
    the owner's word, and planned on 2026-12-29
    ([docs/plans/batch-26/](docs/plans/batch-26/README.md)): one batch, for dnd5e 6.1 and later
    alone, released as v0.65.0. It isn't v1.0, as it was to be until that day. Done, in
    [CHANGELOG.md](CHANGELOG.md)'s v0.65.0-rc; what it leaves is items 232 and 233.

**Found while untangling the module's imports**

Item 69, what the module's import cycle left over, is done, in [CHANGELOG.md](CHANGELOG.md)'s
v0.60.0.

**Moved from the next slice**

Items 18 and 36, companions and sidekicks wherever they are and two encounters at once, are done, in
[CHANGELOG.md](CHANGELOG.md)'s v0.51.0.

**Found while building Batch 2**

Items 72 to 75, Midi-QOL's check of a Gamemaster's own use asking for its dice twice, a roll's
button dropping the first Enter after its menu was opened from the keyboard, keyboard focus after a
favorite moves from one list to the other, and the favorites in one list once Reorder has been
opened, are done, in [CHANGELOG.md](CHANGELOG.md)'s v0.53.0.

Items 76 to 78, what a druid begins in Wild Shape, an effect changed in place in Wild Shape, and
status effects that are no condition in Wild Shape, are done, in [CHANGELOG.md](CHANGELOG.md)'s
v0.58.0.

Items 79 and 80, End turn's 600 ms counted from when the turn is drawn, and e2e's focus, 600 ms and
hydration reads made sure under load, are done, in [CHANGELOG.md](CHANGELOG.md)'s v0.55.0.

Item 81, what the launch page leaves to the phones, closed on 2026-11-27: the owner saw the stone on
an Android phone and an iPhone, and both looked fine, so nothing changes.

Items 82 to 85, the header's Help moving as a sheet hydrates, a spell prepared's check, coins moved
or distributed keeping their fractions, and keyboard focus after a move is sent from a character's
sheet, are done, in [CHANGELOG.md](CHANGELOG.md)'s v0.53.0.

Item 86, e2e's toasts tap check under load, is done, in [CHANGELOG.md](CHANGELOG.md)'s v0.55.0.

**Found while building Batch 4**

Items 87 and 88, default.env's session lifetime and a session in daily use likely to end 30 days
after its cookie was last set, moved to v1.x on 2026-11-27, as its items 4 and 5. Item 87 is done,
in [CHANGELOG.md](CHANGELOG.md)'s v0.60.0, and item 88 in its v0.64.0.

**Moved from v1.x on 2026-11-13**

Item 58, non-allies' health, is done, in [CHANGELOG.md](CHANGELOG.md)'s v0.50.0.

Items 59 and 60, summon activities used from the app and known forms from anywhere, are done, in
[CHANGELOG.md](CHANGELOG.md)'s v0.54.0.

Items 61 and 62, quieter polling and fewer sign-in reads, are done, in
[CHANGELOG.md](CHANGELOG.md)'s v0.50.0.

Item 63, offline mode, moved back to v1.x on 2026-11-25, as its item 3.

Items 64, 65 and 66, any ability or skill the game has, named as the game names it, checks on any
ability, and eight abilities laid out, are done, in [CHANGELOG.md](CHANGELOG.md)'s v0.52.0.

**Asked for on 2026-11-17**

Item 89, Add or remove, one Give for a character's coins, and the Currency row's buttons below its
coins, is done, in [CHANGELOG.md](CHANGELOG.md)'s v0.50.0.

**Found in Batch 4's last checks**

Item 90, e2e's next read of the table after a recharge under load, is done, in
[CHANGELOG.md](CHANGELOG.md)'s v0.55.0.

**Asked for on 2026-11-18**

Item 91, Give coins to parties and characters alike (on a character's Give of its coins the parties
are checkboxes, as the characters are, and one give may go to any of them together, each given the
same), is done, in [CHANGELOG.md](CHANGELOG.md)'s v0.51.0.

**Found while building Batch 3**

Items 92 and 93, Midi-QOL's checks in an encounter the Gamemaster doesn't have up and a Gamemaster's
message past the twentieth, are done, in [CHANGELOG.md](CHANGELOG.md)'s v0.53.0.

Item 94, the module harness's wait for a druid's copy made late under load, is done, in
[CHANGELOG.md](CHANGELOG.md)'s v0.60.0.

**Found in Batch 3's last checks**

Item 95, the companions e2e's time limit under load, is done, in [CHANGELOG.md](CHANGELOG.md)'s
v0.55.0.

**Found while building Batch 5**

Items 96 and 97, "an" before a "u" that sounds like "you" and a world's own tools in a description's
hash, are done, in [CHANGELOG.md](CHANGELOG.md)'s v0.53.0.

**Asked for on 2026-11-20**

Item 98, constant companions, is done, in [CHANGELOG.md](CHANGELOG.md)'s v0.54.0.

**Found while building Batch 8**

Items 99 and 100, the checks of commands that aren't rolls letting other kinds' fields by and a
description's hash missing labels changed in place, are done, in [CHANGELOG.md](CHANGELOG.md)'s
v0.60.0.

Item 101, Midi-QOL's Requires targets "in combat" with two encounters on one scene, is done, in
[CHANGELOG.md](CHANGELOG.md)'s v0.57.0.

Item 102, the module's "a" or "an", is done, in [CHANGELOG.md](CHANGELOG.md)'s v0.60.0.

Items 103 and 104, Move up and Move down only on a favorite's own row, and a favorite's move shown
in the list rather than in a toast, are done, in [CHANGELOG.md](CHANGELOG.md)'s v0.55.0.

**Asked for on 2026-11-25**

Item 105, the quick wins, moved to v1.x on 2026-11-27, as its item 6, now its item 4.

106. **Ably, changes pushed to the pages and the module instead of polled.** Planned on 2026-12-25
     in [docs/plans/batch-18/](docs/plans/batch-18/README.md), whose design and figures, measured on
     working copies of the app, take the place of those below: in it Ably only says that something
     changed, none of its scripts are needed, and the module stays as it is. On 2026-12-25 the owner
     chose the cheaper questions, asked every second while people play, before v1.0, and Ably once
     enough tables play for it to pay (1A, 2A and 3A there). The first two are done, in
     [CHANGELOG.md](CHANGELOG.md)'s v0.64.0. What's left is Ably itself, that plan's third stage
     ([docs/plans/batch-18/instant.md](docs/plans/batch-18/instant.md)), which would save money from
     about 13 weekly tables in light play or 8 in heavy. As first designed, the app publishes each
     change to Ably after its database write, rendered for each seat on a channel only that seat's
     token may open, and the pages and the module are told instead of asking. Ably's presence (its
     list of who is connected) replaces the "seen" writes and the heartbeats' writes, though
     heartbeats are still sent for the app's features. An older module or app goes on polling.
     Projected, light / heavy: stage A, Ably for changes and presence with the writes as today, 10k
     to 14k / 46k to 61k; stage B, with leaner writes, 5k to 7k / 22k to 29k; stage C, with each
     roll as one read and one write and its result and chat line in one batch, 4k to 5k / 13k to
     19k. Each range runs from a session of saves alone, the profile the stand-in drove, to the
     real-play estimate. These count Prisma calls: if Prisma bills statements (the baseline of item
     105, v1.x's item 4), stage A is about 1.3 times as much, and stage C built the plain Prisma way
     about 28k to 31k at heavy. Under 25k a session at heavy in real play needs stage C, though
     stage B with item 105's card-edit change comes near it; under 12k at heavy is not robust with
     any transport, as the writes alone for 2,400 rolls come to about 10k. Since v0.61, these
     figures leave out what lending added: a player's seat's loans (`seatLoans`), read on each whole
     table read; a guest's loan (`heldLoan`), read at every poll; and the writes of a guest's own
     chat-read mark for a lent character. The design keeps these safeguards:
     - the database claim stays, as the module claims each pushed command by its id before making
       it, so two Gamemaster tabs never make one twice and a reload doesn't lose one still waiting;
     - publishes are retried, and each page checks its version every 2 minutes and on waking;
     - states that change with time (live or offline, a roll lost or expired) are worked out on the
       page;
     - a write a minute marks the module live, so the app's own checks never wait on Ably;
     - a fallback polls every 15 to 30 s, not every 3, and raises an alert;
     - who is who comes only from the client id the server puts on each token;
     - tokens are revocable, and revoked on leave, removal or a seat change, and from v0.61 a
       guest's for a lent character as its loan ends, however it ends;
     - the chat-read mark, and from v0.61 a guest's own for a lent character
       (`markLentChatReadUpTo`, `src/app/characters/actions.ts`), is written when the page hides or
       at most every 5 minutes, from a Route Handler on the cookie session, so another device's
       unread count lags up to 5 minutes.

     About six to ten weeks for stage A across both repositories, and a few weeks more for each of
     stages B and C (a rougher estimate): an Ably fake in both test harnesses first, then the pages
     in the app alone, then the module, with Ably's browser library vendored into it as a second
     script, which changes two rules in the module's `CLAUDE.md` (one entry, and nothing but
     `module.mjs` runs as a script loads), and additions to `PROTOCOL.md`. Ably Free is for trying
     it out; Pro is $29 a month billed yearly ($35 monthly), and a heavy session is an estimated 65k
     messages (81k with combat views pushed) of Free's 6M a month. Prisma Postgres Free is 200k
     operations a month, Starter $10 with 1M then $8 a million, and Pro $49 with 10M: today each
     weekly group needs Starter, and after stage C several groups fit Free. It comes after item 105,
     whose changes also make its polling fallback cheap; the roll and result writes as single
     statements come after it, and keep stage C near its figures if statements are billed. The
     vendor and plan, settled on 2026-12-21 on the owner's word: Ably and Prisma Postgres, each on
     its Pro plan the owner already has (Prisma Pro's 10M operations a month), the owner weighing
     use beyond their own table. The owner's calls then open are settled by the plan: the module's
     rules stay, as Ably needs no script; the chat-read mark keeps its sign-in check; and Ably comes
     once enough tables play (3A). Weighed and not taken: Vercel's Runtime Cache as a shared cache
     the pages read instead of the database, where two changes at once can overwrite each other,
     entries are dropped, and on Vercel's free Hobby plan it pauses at its limit, landing near
     Ably's figures without the push; and Cloudflare Durable Objects (one live copy of each
     campaign's table, held by Cloudflare), which would go lower (0.3k to 2k) but is the largest
     rewrite. In batch 18.

Item 107, guest access to another player's character, is done, in [CHANGELOG.md](CHANGELOG.md)'s
v0.61.0.

**Found while building Batch 10**

Item 108, e2e's first focus in alone part 17's picker under load, is done, in
[CHANGELOG.md](CHANGELOG.md)'s v0.60.0.

Items 109 and 110, a toast over the control that has focus and focus lost when a favorite's move
isn't made, are done, in [CHANGELOG.md](CHANGELOG.md)'s v0.59.0.

**Asked for on 2026-11-28, after the session of 2026-11-27**

Items 111 to 115, the session of 2026-11-27's feedback, are done, in
[CHANGELOG.md](CHANGELOG.md)'s v0.55.0.

**Found while building Batch 11**

Items 116 and 117, Midi-QOL's Place Template on an area cast from the app and its area damage after
the Gamemaster changes scenes, are done, in [CHANGELOG.md](CHANGELOG.md)'s v0.57.0.

Item 118, the module's stand-ins finding no item for a chat card, is done, in
[CHANGELOG.md](CHANGELOG.md)'s v0.60.0.

Item 119, the picker saying nothing of who can't be ticked, is done, in
[CHANGELOG.md](CHANGELOG.md)'s v0.59.0.

Item 120, uses MIDI=1's Fireball check counting below 0 HP, is done, in
[CHANGELOG.md](CHANGELOG.md)'s v0.60.0.

**Asked for on 2026-11-29, after testing Bless in Foundry**

Items 121 and 122, the soft limit on the picker's targets and All first on the Spells tab, are done,
in [CHANGELOG.md](CHANGELOG.md)'s v0.56.0.

**Found while building Batch 12**

Item 123, the picker's chip rows and the arrow keys, is done, in [CHANGELOG.md](CHANGELOG.md)'s
v0.59.0.

Item 124, Midi-QOL's Requires Targets "in combat" past a count, read as Midi reads it, is done, in
[CHANGELOG.md](CHANGELOG.md)'s v0.57.0.

**Found while building Batch 13**

Item 125, the module harness's later-dice rows that cross a minute under load, is done, in
[CHANGELOG.md](CHANGELOG.md)'s v0.60.0.

126. **Midi-QOL's damage at targets on a scene the Gamemaster has left, where Midi keeps the
     cast's:** a single target, an area attack, and an area under Midi's Auto Target on keep the
     Token placeables Midi took as the use was made, and their damage is made as before. Once the
     Gamemaster views another scene those are torn down, and whether Midi still asks their saves and
     applies the damage to them isn't read (Foundry's own code isn't on disk) or tried; coming back
     doesn't change what Midi holds. v0.57's check 4 at the table would show it. Found planning
     item 117. In no batch yet.

**Asked for on 2026-12-01, after testing summoning at the table**

Items 127 to 130, Wild Companion's Use spending a spell slot the sheet never names, a use restored
from the app, a Cast for what Foundry must finish, and the player choosing the creature a summoning
brings, are done, in [CHANGELOG.md](CHANGELOG.md)'s v0.58.0.

**Found while building Batch 14**

Items 131 to 133, a feature's spell-slot way at a higher level, transformations with a choice from
the app, and a spell's card from Wild Shape after the return, are done, in
[CHANGELOG.md](CHANGELOG.md)'s v0.59.0.

Item 134, a druid who could stay Unconscious once healed after Wild Shape, under dnd5e 6's
Auto-Apply Downed, is done, in [CHANGELOG.md](CHANGELOG.md)'s v0.65.0-rc.

Item 135, a summoning's or a transformation's creature chosen at the Gamemaster's seat, is done, in
[CHANGELOG.md](CHANGELOG.md)'s v0.61.0.

Item 136, the tidy-ups found building item 130, is done, in [CHANGELOG.md](CHANGELOG.md)'s
v0.60.0.

Item 137, Wild Shape's return clashing with dnd5e's own Prone where the beast was put to Sleep or
knocked Unconscious, which could lose the rest of the return, found building item 78, is done, in
[CHANGELOG.md](CHANGELOG.md)'s v0.58.0.

**Asked for on 2026-12-05**

Item 139, a setting that turns a spell's Cast off when no slot is left for it, is done, in
[CHANGELOG.md](CHANGELOG.md)'s v0.61.0.

**Asked for on 2026-12-07**

Item 140, a public device's sign-in that asks who is signing in every time, is done, in
[CHANGELOG.md](CHANGELOG.md)'s v0.59.0.

**Found while building Batch 15**

Items 141 to 143, the theme's and Roll results' radio groups answering the arrow keys (by the
picker's one stop and arrows, now in `src/utils/arrows.ts`), cookbook's count of dishes within the
minute, and companionsaves' part 8 straight after part 7's card, under load, are done, in
[CHANGELOG.md](CHANGELOG.md)'s v0.59.0.

Item 144, a slot given back at a higher level, is done, in [CHANGELOG.md](CHANGELOG.md)'s
v0.61.0.

Items 145 and 146, a fixed spell level on anything but a spell naming the wrong slot, and
character-pane's Bardic Inspiration test under load, are done, in [CHANGELOG.md](CHANGELOG.md)'s
v0.59.0.

Items 147 and 148, the turn's toast over the sheet's row of tabs, and menus and popovers under the
toasts, are done, in [CHANGELOG.md](CHANGELOG.md)'s v0.61.0.

Item 149, one switch drawn five times, is done, in [CHANGELOG.md](CHANGELOG.md)'s v0.60.0.

Item 150, the tray's words for a set creature chosen as a transformation's Form, is done, in
[CHANGELOG.md](CHANGELOG.md)'s v0.61.0.

Item 151, a transformation's request and tray words, pinned by the e2e alone, is done, in
[CHANGELOG.md](CHANGELOG.md)'s v0.59.0.

Items 152 and 153, a radio group's arrow keys with a modifier held, and Show and the Actions layout
as radio groups, are done, in [CHANGELOG.md](CHANGELOG.md)'s v0.60.0.

**Found while building Batch 16**

154. **The switches' keys and names, not alike:** Spend and Public device turn with Enter as with
     Space, and Engulf in Flames, a button, with either; the sheet's settings' four don't, as
     nothing handles Enter there; and Modify damage's Maximum and Critical hit are named with their
     hint, "Critical hit Every die twice.", where the others' hints describe them, and Enter there
     rolls, as in any field of its form (read, not tried in a browser). Item 149 kept each as it
     was. They could turn alike, and be named alike. The owner's to say. Found planning item 149. In
     no batch yet.

Items 155 to 161, the module harness's fixed waits and clock races left after items 94 and 125, the
e2e's races and fixed waits, the dnd5e release tags typed by hand outside `test/pins.env`, the
module's small rules kept in several copies, the app's unused exports and copies, the app's config
and packages, and `module.zip` shipping the contributors' `CLAUDE.md`, are done, in
[CHANGELOG.md](CHANGELOG.md)'s v0.60.0.

162. **The sheet's roll and damage, past the cognitive complexity allowed:** `roll` and `rollDamage`
     in `src/features/rolling/hooks/use-sheet-roller.ts` (`:164`, `:389`) are each over the 15
     `sonarjs/cognitive-complexity` allows (`eslint.config.mjs:354`); ESLint without their
     suppressions (`:165`, `:390`) counts 32 and 19. The reason they gave, "held: v0.44 item 1
     rewrites it", isn't true: the refactor of v0.43.0 held both over 15 for v0.44's item 1, typed
     dice for every roll an item makes, which shipped in v0.44.0 and left them over 15. Item 159
     rewords the reasons to point here. Each holds the whole way of a roll from the sheet in one
     callback, its dice, extras, effects and the request, so a change to one step is read beside
     every other. Each could be split into its steps, the rules among them moved to utilities beside
     the hook and tested alone, until neither needs its suppression. Found sweeping for cleanup on
     2026-12-09. In no batch yet.

Items 163 to 167, the companions harness's averaged-damage rows that pinned nothing of the module's,
the app's tree that didn't pass Prettier whole, titles of tests of the arrow keys
that said otherwise than the tests, the `uses` suite's world with no enricher, and a tap on a
creature's tab lost as its page loads, are done, in [CHANGELOG.md](CHANGELOG.md)'s v0.64.0.

**Found while building Batch 17**

Items 168 and 169, a long name running off a phone's screen in two notices, and straight apostrophes
under why there's no sheet and in Not connected, are done, in [CHANGELOG.md](CHANGELOG.md)'s
v0.63.0.

Item 170, Jest's companions integration file past its timeout under load, is done, in
[CHANGELOG.md](CHANGELOG.md)'s v0.64.0.

Items 171 and 172, three buttons that ask first and didn't say they open a dialog, and focus dropped
as the sheet comes under the Magical Recipe Book, are done, in [CHANGELOG.md](CHANGELOG.md)'s
v0.63.0.

173. **Focus after Give back from the lent page is left to the navigation:** a guest's Give back
     from a lent character's page, in its cog or under why there's no sheet, ends the loan and
     leaves by `giveBackAndLeave`'s redirect, replacing the page's address with their own
     character's (`src/app/characters/actions.ts:104-113`), and the app gives focus nowhere there,
     so it is wherever Next's navigation leaves it. `useSwitchFocus`
     (`src/features/loans/hooks/use-switch-focus.ts`) focuses the link back only where a strip's
     link was followed in the tab, which notes the page it left, and Give back notes nothing. The
     prototype put focus on the guest's own page, on the switch's place, else its heading, so that a
     keyboard or screen-reader user starts there. Found in batch 17's documents pass, against the
     prototype's spec. In no batch yet.

**Asked for on 2026-12-14**

Item 174, a spell used in Foundry cast from the app, its card posted there, is done, in
[CHANGELOG.md](CHANGELOG.md)'s v0.61.0. Three facts asked of the owner are still owed: the
versions of the module, dnd5e and Midi-QOL at the table, Conjure Animals' first activity type and
summon profile there, and Midi-QOL's Requires Targets setting. Whether a feature's activities the
app can't use itself should follow the same rule is the owner's to say; until then they keep "Used
in Foundry". Both are in [docs/plans/batch-20/README.md](docs/plans/batch-20/README.md)'s "Owner
questions".

**Asked for on 2026-12-15**

Item 175, an area cast from the app placed and checked by the Gamemaster, is done, in
[CHANGELOG.md](CHANGELOG.md)'s v0.61.0.

**Found while looking into item 175**

Item 176, a use's card under dnd5e 6 without Midi-QOL naming the Gamemaster's targets, is done, in
[CHANGELOG.md](CHANGELOG.md)'s v0.61.0.

**Found while planning Batch 20**

177. **A companion's summoning or transformation choosing its creature in the app:** a familiar's or
     a sidekick's summoning by Challenge Rating, or its transformation, can't have its creature
     chosen in the app, at either seat, as batch 20 lets a character's own be (item 135). The module
     sends a companion's summonings and transformations never marked `choosable`
     (`scripts/creature-sync.mjs:335-337`, `:346-348`), so a transformation by Challenge Rating that
     Midi-QOL makes as it's cast isn't used from the app for one (`transformInPlay`,
     `scripts/sheet-transform.mjs:177`); never takes a use naming a companion as a transformation
     with a choice (`transformable`'s `choosable`, `scripts/command-uses.mjs:267-269`); and refuses
     a listing of a summoning's creatures for one with `of` (`summonCreatures` in
     `COMPANION_UNTAKEN`, `scripts/constants.mjs:534-537`, refused at
     `scripts/command-rolls.mjs:318`). The app lists creatures at a character's own pane, at the
     player's seat and, from module 0.61.0 where the hello says `gmCreatures`, at the Gamemaster's
     (item 135; `choosesCreatures`,
     `src/features/sheet/components/character-pane/character-pane.tsx:106-107`): at a companion's
     pane, at either seat, a summoning asks how many only and a transformation its profile, the
     Gamemaster choosing the creature in Foundry from the card. The owner chose on 2026-12-15 to
     leave it to an item of its own ("Not now (Recommended)", Q8 of batch 20's questions). In no
     batch yet.

Item 183, under dnd5e 6 a roll's kind lost where the module's own dnd5e flags are on its message,
seen while planning too and held by batch 20's plan for its documents pass
(`docs/plans/batch-20/README.md:430-435`), is done, in [CHANGELOG.md](CHANGELOG.md)'s v0.62.0.

**Found while building Batch 19**

Items 178, 179 and 180, a mouse's press on a stepped roll result lost, what comes under the turn's
card while it holds left under it, and a press the moment the pointer reaches a stepped card sending
it back, are done, in [CHANGELOG.md](CHANGELOG.md)'s v0.62.0.

**Found while building Batch 20**

Item 181, damage on its own of a held spell's later part not rolled at the level held (its picker
offering slots above the spell's own, and Spend spending one and beginning the concentration again),
found in review of item 174's later parts (`docs/plans/batch-20/cast.md`'s risks) and answered on
2026-12-17 (Eastern), "Fix it in batch 20", is done, in [CHANGELOG.md](CHANGELOG.md)'s v0.61.0.

Item 182, a transformation finished from its card refused at no one under Midi-QOL, is done, in
[CHANGELOG.md](CHANGELOG.md)'s v0.62.0.

Item 183, seen while planning batch 20, is under "Found while planning Batch 20".

Item 184, a held part's row showing its damage chip at the spell's own level, is done, in
[CHANGELOG.md](CHANGELOG.md)'s v0.62.0.

**Found while planning Batch 22**

185. **Requires Targets in the mark:** a use that Midi-QOL's Requires Targets would refuse at no one
     isn't marked as needing someone, as batch 22 marks a transformation that Midi-QOL makes only at
     its targets (`targets.someone`, item 182), so the picker offers No target and the refusal comes
     once it's sent. The owner chose on 2026-12-21 to leave it to an item of its own (Q2 of batch
     22's questions, `docs/plans/batch-22/midi-someone.md`). Since v0.64.0 the refusal's own
     words are true of it: "it had no target, too many, or one that can’t be picked". In no batch
     yet.

Item 186, the module's harness posting dnd5e 5's cards on dnd5e 6 too, is done, in
[CHANGELOG.md](CHANGELOG.md)'s v0.65.0-rc.

Item 187, a held spell's later part's own roll sent at the spell's own level, is done, in
[CHANGELOG.md](CHANGELOG.md)'s v0.63.0.

**Asked for on 2026-12-21, after the last session**

Item 188, a constant companion given a second tab when another token of it is placed, is done, in
[CHANGELOG.md](CHANGELOG.md)'s v0.62.0.

**Found while planning item 188**

Item 189, three rarer setups in which a constant companion still got a second tab, is done, in
[CHANGELOG.md](CHANGELOG.md)'s v0.63.0.

**Asked for on 2026-12-21, after the last session, about a spell row**

Item 190, a use's result kept under the row it was used from, is done, in
[CHANGELOG.md](CHANGELOG.md)'s v0.63.0.

**Found while looking into item 190**

Items 191 and 192, a description's roll link that repeats its row's own roll, and a rolling activity
kept behind the expand, are done, in [CHANGELOG.md](CHANGELOG.md)'s v0.63.0.

**Found while building Batch 22**

Item 193, Jest's spells tab and manual dice files past their timeout under load, is done, in
[CHANGELOG.md](CHANGELOG.md)'s v0.64.0.

**Asked for on 2026-12-23, with batch 22's pull requests open**

Item 194, the module's settings window made concise, a campaign's Player actions tab one list with
one box for its creatures and nothing changed in what can be set, is done, in
[CHANGELOG.md](CHANGELOG.md)'s v0.62.0.

**Found while building Batch 23**

Items 195 to 197, a feature's text that says fewer dice than its row's number, a number of dice
that's worked out, and a casting part's own roll at the level it was cast at, are done, in
[CHANGELOG.md](CHANGELOG.md)'s v0.64.0.

198. **Five rarer setups of a constant companion's one tab:** each is as 0.62.0 had it, and was left
     by item 189, which mended three others. A renamed Duplicate of an NPC that came from a
     compendium loses its tab to the summon; so does a renamed Duplicate of dnd5e's marked copy,
     whose tab then acts on it; a player's linked NPC, marked for another player's character, leaves
     its own player's row once its copy is another creature; with the NPC itself marked, a pack
     placed by a one-use item takes the constant one's tab; and with it marked, the summons of two
     items still there share the one tab. Steps for each are in `docs/plans/batch-23/lineage.md`'s
     "Found, for the roadmap". In no batch yet.

Item 199, an enchantment's switch that said On again once its tab was left and come back to, is
done, in [CHANGELOG.md](CHANGELOG.md)'s v0.64.0.

200. **What batch 23's four small fixes left:** a long name still runs off a phone's screen in some
     titles, plain lines and what opens over the page (item 168); 67 lines of the app's words still
     have a straight apostrophe (item 169); no menu item that opens a dialog says so (item 171); and
     where the Magical Recipe Book is opened from the cog and the sheet then goes, focus is left on
     the page (item 172's other way round). Each is listed in `docs/plans/batch-23/fixes.md`. A
     fifth, the name in Wild Shape's bar over the tabs, is done, in [CHANGELOG.md](CHANGELOG.md)'s
     v0.64.0. In no batch yet.

Items 201 to 203, a key held on a row's own number casting it again and again, a number alone on its
own where no spell is held, and a later roll pressed just as its spell ends casting the spell anew,
are done, in [CHANGELOG.md](CHANGELOG.md)'s v0.64.0.

204. **A row names the first kind alone where its player chooses the kind:** "Necrotic" for the 2024
     Spirit Guardians, as the sheet does. And while nothing goes to the game, as with its Foundry
     closed or "Send to the table" off, such a row's number is rolled in the app as that first kind,
     without asking, and the dice in a feature's text roll as they're written, as the 2024 Sneak
     Attack's 1d6 does. What the item was first for, damage that a hit or a use owes rolled so for
     the game, is done, in [CHANGELOG.md](CHANGELOG.md)'s v0.64.0. And where a row has two rolls
     or more that offer different kinds to choose from, which none in dnd5e's own packs has, its
     number and the tray ask for the first's alone, and the dice in its description are rolled as
     they're written. Where they offer the same kinds, as a homebrew Chaos Bolt's do, a leveled
     spell's or a weapon's description asks once for all only where it has them as one roll: in two
     parts, as dnd5e's bare `[[/damage]]` writes them, or in plain words, they're still rolled
     apart; and a cantrip's or a feature's with such dice in two links rolls the whole number from
     each, or, for a feature, from the bigger. That last came with batch 24; the rest is older than
     batch 23. Found joining items 190, 191 and 192. In no batch yet.

Item 205, what the reviews of batch 23 left besides, is done, in [CHANGELOG.md](CHANGELOG.md)'s
v0.64.0, but for its two e2e checks, not built, as the module's own harness holds both
([docs/plans/batch-25/](docs/plans/batch-25/README.md)).

**Found while planning Batch 18**

206. **What an open page misses until something else changes.** Each of these is written without
     moving the version a page compares, so the page is told that nothing is new: how far the chat
     was read on another device (`markChatRead`, `src/db/characters.ts`); whether a character may
     still write its notes, on an open journal, once it leaves or joins the campaign's list; which
     character is marked as one's own on an open party sheet, once another is chosen on another
     device (since batch 18 that moves the version, but an unchanged party sheet is left out of the
     answer: `getGroupView`, `src/db/party.ts`); and, in the strip of characters also played, a
     linked character's typed-dice switch, and an ask that waits as Foundry closes. Two more last
     until the page is loaded again, whatever else changes: a character renamed in Foundry keeps its
     old name in the header of a page left open and, at the Gamemaster's seat, in the note and the
     avatar, as the page has it from when it was loaded (`getGmSeat`, `src/db/seats.ts`), while the
     words about a loan follow at once, or at the next change where the page asked in the few
     milliseconds before the name was written (`renameCharacters`, `src/db/campaign-events.ts`); and
     a second device open at a character that plays nobody is sent the new table once its player has
     chosen on the first, but goes on showing the choice. All of these are older than batch 18. Two
     more came with it, at pages that were sent the whole table each time and are now told that
     nothing is new: what runs out by time alone stays until the next change, such as other
     characters' news at the page of a character Foundry no longer lists, and a roll the Gamemaster
     made for a character once it's a day old. Four others are done, in
     [CHANGELOG.md](CHANGELOG.md)'s v0.64.0: a character given another actor in another tab; a
     party hidden from its players or shown to them, on its open journal; a party hidden from a
     player, then shown to them again; and a renamed character's old name at its player's seat,
     which stayed however often the page was loaded. Found planning item 106. In no batch yet.
207. **An answered save that stays on the page:** once the game answers a roll, its result is
     written first, and then, in no transaction with it, the save that was asked is closed and the
     campaign's version moved (`recordCommandResult` and `recordRollResult`,
     `src/db/roll-requests.ts`). Where one of the later writes fails, the open pages aren't told,
     and nothing makes up for it: the module sends the result again, but the roll is no longer
     waiting, so nothing more is written. A Gamemaster's roll isn't marked as theirs then either.
     Rare; read from the code, not tried. Found planning item 106. In no batch yet.
208. **Two small ones:** rows of the very same millisecond can change places from one read to the
     next, as each kind is put in order by its time alone. So can two chat messages (`readTable`,
     `src/db/table.ts`), and two fights that one hello told of, which it writes at one time: where
     both are under way at once, the one a sheet shows as current can change (`pickCombat`,
     `src/utils/table-view.ts`; seen in a run of made-up campaigns, rarely); and a server started by
     `next start` makes two database clients, as `src/clients/prisma.ts` keeps its one across
     reloads only in development (read, not tried). Found planning item 106. In no batch yet.

Item 209, the module's harness on dnd5e 6.1, is done, in [CHANGELOG.md](CHANGELOG.md)'s v0.65.0-rc.

**Found while building Batch 18**

Items 210 and 211, two sentences of the module's documents that app v0.64.0 made untrue, and a
party's side panel and an open journal that didn't say they had lost the app, with a companion's tab
that went on saying so, are done, in [CHANGELOG.md](CHANGELOG.md)'s v0.64.0.

Item 212, only one of a Gamemaster's open Foundry tabs speaking for the table, left this list on
2026-12-28, not built: the owner's Gamemaster account can't be logged in to a second time, so it
doesn't come up at their table.

213. **A line on which every answer takes longer than six seconds:** batch 18's pages give up on a
     question after six seconds, then twelve and more, and an answer starts that over, so that about
     every other question is given up on. Such a page says "Reconnecting" more than half the time,
     and shows a change later than it did: after 20.8 seconds on average, not 13.7, at 13 an answer
     (worked out in simulated time). With a companion's tab open it says so nearly all the time,
     where it was nine tenths of it before batch 24, as the tab is asked again each time its table
     is answered (item 211). From 12 seconds an answer on, the tab is also read less often than
     before that batch (25 times in half an hour at 12, where it was 37); and on a weak line, where
     questions are lost besides, a sheet that takes 20 seconds to come opens there after 95 to 179
     seconds on average, where it was 69 to 97. Where an answer takes more than 30, nothing new is
     shown at all, where it still was. `questionSignal` (`src/utils/polling.ts`) could keep, for
     each of a page's polls, the longer limit that its last answer needed, until one comes within
     six seconds: an idea, not tried. Another, tried in simulated time and not built: the tab told
     by the window that its page is answered again, as an open journal is (`ANSWERED_AGAIN`), its
     question given up only where nothing of its answer has come. It then opened sooner than before
     batch 24 on every weak line tried, but was well again later where the question asked as its
     page came back was lost too. In no batch yet.

**Found while building Batch 24**

Items 214 to 218, damage rolled from its card in Foundry still offered in the app, other buttons
whose words were hard to read under the pointer, what batch 24 left besides, two quick taps on a
creature's picture that chose the one beside it, and a new note kept twice, are done, in
[CHANGELOG.md](CHANGELOG.md)'s v0.64.0. What else 218 listed left with it, not built: none of it
is worth its lines ([docs/plans/batch-25/small-ones.md](docs/plans/batch-25/small-ones.md)).

**Moved from v2.0 on 2026-12-27**

Items 219 and 220, dnd5e 6 and dishes under it, are done, for dnd5e 6.1 and later, in
[CHANGELOG.md](CHANGELOG.md)'s v0.65.0-rc; what they leave is in items 232 and 233.

**Found while planning Batch 25**

221. **A changed note whose Save got no answer is refused as someone else's change:** where the app
     keeps a note's change but its answer is lost on the way back, as on weak Wi-Fi, Save pressed
     again is refused with "It changed while you were editing", though the words kept are the
     player's own (`changeStanding`, `src/db/notes.ts`, as the note's stamp has moved on). Nothing
     is lost, as the text stays in the editor. A new note's Save was mended in batch 25 (item 218).
     Older than batch 24. In no batch yet.

**Found while building Batch 25**

222. **Two rare holes in a note's revision, and a line that may name the wrong person,** all older
     than the batch: a note moved to another chapter keeps the revision it had, as that covers its
     title and its text alone (`pageRev`, the module's `scripts/journals.mjs`), so a page that saw
     it before the move can still save over it, and the older chapter comes back; no text is lost.
     And where the game's answer to a new note is lost, so that the note is handed to it again, and
     the Gamemaster has changed its page in Foundry meanwhile, and the journal that the module then
     posts is lost too, the app shows its own words as if they were theirs, and the next change from
     the app writes over theirs unseen (`mirrorMade`, `src/db/note-sync.ts`), until the journal is
     next posted. Both were seen in a model of the two projects' functions, the second once in its
     12,000 runs, and neither was tried in a browser. The line: a player's own note that ends in a
     space, as a phone's keyboard often leaves it, may say "Last changed by Gamemaster in Foundry",
     as the module marks its page by the text as sent, and Foundry trims what it keeps. Sent
     trimmed, as the title is, it should name the player (`inputOf` and `changeOf`,
     `src/features/notes/utils/editor.ts`). It isn't proved, as the suites' stand-in Foundry doesn't
     trim; check 21 above looks for it. In no batch yet.
223. **A number pressed just as what it owes is rolled uses its row again.** While a use still owes
     its healing or damage, its row's number rolls that; once it's rolled, the number uses the row.
     So where nothing has to be chosen, as a potion out of a fight, a press at the moment that the
     page hears of a roll made from the card in Foundry spends a second potion, or a second Second
     Wind; and so does a second quick tap on a number alone, such as a draught's 7, which the first
     tap had rolled. It takes a player who types in their dice, as other healing is rolled at once.
     The second tap is older than batch 25; before its item 214, the press as Foundry rolled it
     asked for the same dice a second time instead. The number could take no press for half a second
     after what it owed has gone (`onUse`,
     `src/features/sheet/components/character-pane/roll-actions.ts`), but nothing in the app keeps
     that moment yet. Found reviewing batch 25. In no batch yet.
224. **What the reviews of batch 25 left besides,** none of which rolls or spends anything twice. A
     menu or "Modify damage…" opened from a Roll damage button closes by itself once that damage is
     rolled from its card in Foundry, as its button goes: a press at that moment lands on the row
     behind it, and keyboard focus goes to the page
     (`src/features/rolling/components/damage-due/damage-button.tsx`). The line under the row gets
     shorter then too, and the rows beneath it move up by as much as 36 pixels, as they do once the
     player's own roll is made; kept in place, they would leave a gap until the row is used again.
     With "Turn off Cast with no slots left" on, the number of a spell let go turns gray as a button
     of its own, so that keyboard focus on it goes to the page
     (`src/features/sheet/components/action-chips/damage-chip.tsx`; so before this batch, where the
     spell ended with nothing owed). Damage left for more than ten minutes is turned down with "it
     can't be found in the game any more", though its card is still in the chat: it needs a reason
     of its own (`checkDamage`, `src/utils/requests/check-damage.ts`; older). And as the Gamemaster
     clears the whole chat log, the module asks each use's and each rest's card in it whose it is,
     for which Foundry builds the creature of each token that isn't linked to its actor, once until
     it's loaded again (its `scripts/character-sync.mjs`): how long that takes in a long log wasn't
     measured. In no batch yet.

**Found while planning Batch 26**

Items 225 to 231, Midi-QOL's new card, an attack made with another ability than its damage, what
players can't see in Foundry leaving it, what the app's chat left out, exhaustion and the Circle of
the Moon, small ones, and nothing said where a world's dnd5e is too old for the module, are done, in
[CHANGELOG.md](CHANGELOG.md)'s v0.65.0-rc. They, and the two below, were read and tried on
2026-12-29 against dnd5e 6.1.2's own code in a stand-in Foundry
([docs/plans/batch-26/](docs/plans/batch-26/README.md)); none has been seen in a real Foundry yet.

232. **Advantage that a character's own effects give, on dnd5e 6:** where an effect gives it on
     every attack or every save, for which 6.1 ships effects ready-made, the app's sheet doesn't say
     so. The roll is right, but a player who types their dice has Foundry throw the second d20. The
     first to take up after batch 26. In no batch yet.
233. **What batch 26 leaves besides.** In dnd5e 6 alone: a bonus for one kind of damage goes by the
     kind last rolled, not by the one picked in the app; a die that a new bonus rule adds, or that
     an effect puts on the attacks of one ability, is thrown by Foundry and not asked for; Teleport
     on a feature or an item is used in Foundry, as is a feature into one of dnd5e 6's own forms; a
     description's damage of two kinds has no "Critical hit", nor, under _Powerful Critical_, has
     that of a weapon that adds dice on one; and of an item with several rarities the first is
     shown. In dnd5e 5 too: a later part of a spell that has ended, used on purpose, ends the spell
     held now, as Foundry's own card does; and a check that an item's card asks for isn't asked of
     the others, nor a save that a party's own request asks for. In no batch yet.

**Found while building Batch 26**

Each of these is older than the batch, and more than a line or two.

234. **A roll can be said not to be made though it was.** Where a phone's connection drops after the
     app took a roll and before its answer came back, the page says "Not made at the table: Sending
     Stone couldn't be reached" (`post`, `src/utils/lifecycle.ts`). The roll is made all the same,
     and its player may send it again: a second attack. Other words won't do, as some thirty kinds
     of request share these, and the page then offers the same roll again: it takes asking the app,
     once it can be reached, whether it has the roll. A save that the game asked for is safe, as
     it's asked no more once it's answered. In no batch yet.
235. **What was drawn from a rollable table isn't in the app's chat.** It shows the d100 and "Draws
     a result from the Trinkets table", and never what was drawn (`toTableMessage`,
     `src/utils/table-view.ts`), at any seat. The module would have to say that a message is a draw,
     and send its words without the dice that Foundry's own card may have among them; a real card
     has to be looked at first. Bastions, v1.x's item 5, want it too. In no batch yet.
236. **What the reviews of batch 26 left besides.** A proficiency in a whole kind of tools, such as
     Artisan's Tools, is on the sheet with its total and has a number to press among the favorites,
     but the game turns its roll down: "your character in the game can't make it". dnd5e's own roll
     of one is a bare ability check, another number than the sheet's (`checkCommand`, the module's
     `scripts/command-rolls.mjs`). A concentration check that the phone asked for by that name is a
     "Constitution save" in the chat, as the module sends it as one. A check that Midi-QOL rolls for
     a Gamemaster's creature from its card would be shown whole where it hides the same creature's
     save: whether Midi-QOL 14.7 posts one so is to be seen in a real game (`rollsShown`, the
     module's `scripts/chat-data.mjs`). For each damage on a sheet dnd5e copies all of the
     character's numbers, about half of what a sheet costs the Gamemaster's computer: a mend was
     tried, and made six sheets the same to the letter in about half the time (`damageRollsFor`, the
     module's `scripts/dice-plan.mjs`). A rest for which dice are rolled, such as a night in which a
     wand regains charges, shows "Long Rest (overnight)" and the dice in the app's chat, and not the
     sentence that says what they were for (`toTableMessage`, `src/utils/table-view.ts`). A check on
     a concentration that a druid began as a beast is refused where they answer it once they're
     back, as Foundry makes that effect anew as they return, later than the card that asks
     (`concentratesSince`, the module's `scripts/prompts.mjs`). And a Gamemaster's page left open
     while a new version of the app goes live fails at the first button that changes something
     there, such as Lend, with "This page couldn't load", until it's loaded again. In no batch yet.

## v1.0

The major release of the app and the module, on dnd5e 6, on the owner's word: once v0.65.0 is out
and the latest release candidate holds up at the table, before work starts on v1.x. It's the first
meant for other tables. Before it, from [docs/plans/batch-26/](docs/plans/batch-26/README.md),
"Before v1.0": a license in both repositories, a page on running one's own app, and what's still
read for dnd5e 5 and for versions before v0.64.0 taken out.

The module keeps its id, `sending-stone`, though its title changed in v0.37: Foundry keeps the
campaigns, their secrets and every flag under it, and installs follow its manifest URL.

## v1.x

1. **Critical hit options.** App criticals double only the dice; choices such as dnd5e's Critical
   Damage Modifiers or Midi-QOL's critical options could come back as a per-campaign setting.
2. **Inactive characters:** a campaign's character can be marked inactive. The owner's gist
   (2026-11-14), to flesh out later: an inactive character gets no updates in the app and can't
   do anything from it, and its name shows in none of the app's lists (such as the characters
   offered for item 68's hand-out); it's read-only, though its owner can still open its sheet.
3. **Offline mode** (item 63 before v1.0, moved back on 2026-11-25): the app keeps working on a
   device without a connection, such as a phone that loses signal at the table: a player's
   characters, their last-seen sheets, notes and journal kept on the device and readable offline,
   with what's out of date marked; notes written offline sent once the device is back online; and
   rolls, moves and anything else the game must answer refused plainly until then. Item 56's launch
   worker (`/launch-worker.js`) keeps to `/launch` and its one page; offline mode's worker is its
   own, for which `/sw.js` is left free. A fairly large update: what's kept on a device and for whom
   (cleared on sign-out, so a shared device keeps nothing), how long it's kept, and how a note
   changed both offline and in Foundry meanwhile is settled.
4. **The quick wins, fewer database calls without a new service** (item 105 before v1.0, moved on
   2026-11-27, on the owner's word). Batch 18's first stage did most of it, some of it built
   otherwise, in [CHANGELOG.md](CHANGELOG.md)'s v0.64.0
   ([docs/plans/batch-18/questions.md](docs/plans/batch-18/questions.md)): the module's wait, a
   table page's question and its open mark are one statement each; each running copy of the app
   proves the module's secret once; how far the chat was read is saved at most once a minute; a
   seat's old rows go at most every ten minutes; and a card's edit that changes nothing the app
   shows tells nobody. Two parts were turned around on purpose: the app looks for what Foundry
   should fetch, and a page asks after its own roll, twice as often, not less. What an evening takes
   now is in [docs/plans/batch-18/](docs/plans/batch-18/README.md), counted in SQL statements, which
   is what Prisma bills. What's left, each with its cost to players; what they would save was
   projected from the app before batch 18, and has to be worked out again:
   - The session cookie cache at 15 minutes, not 60 s (`AUTH_CACHE_MAX_AGE=900`, an environment
     variable read in `src/auth-session.ts`); a session ended elsewhere still reads pages for up to
     15 minutes, loosening v0.50's sign-in checks (owner's call).
   - The module's heartbeat every 5 minutes, not 30 s, while the game is fetching, gated on the
     app's `features` (`HEARTBEAT_AFTER`, the module's `scripts/heartbeat.mjs`), with its
     `PROTOCOL.md` entry, in a later module release; an app deployed mid-session is noticed within 5
     minutes, not 30 s.
   - The seat remembered 60 s by each running copy (`getPlayerSeat` and `getGmSeat`,
     `src/db/seats.ts`). A table page told that nothing is new looks no seat up any more, so this is
     left for whole reads and for the questions of a guest's page, a companion's, a party's and a
     journal's; a removed player still sees the table for up to 60 s (owner's call), and so does a
     guest whose loan has ended, its taken-back page, which waits on the poll's 404, coming up to 60
     s late (`heldLoan`, read by `getPlayerSeat`); and another device's typed-dice switch and
     chat-read mark show up to 60 s late.
   - The page's open mark and the players' present mark written less often (`TABLE_SEEN_EVERY` from
     5 s to 30 s, `OPEN_WITHIN` from 15 s to 75 s and `PLAYERS_SEEN_EVERY` from 30 s to 60 s, in
     `src/constants/sending-stone.ts`), and the table marked closed as the page closes (`pagehide`);
     Midi-QOL's saves and the dice asked of a player typing theirs wait up to their full 60 s
     (`MIDI_PROMPT_WAIT`, the module's `scripts/midi-prompts.mjs`; `DICE_ASK_WAIT`,
     `scripts/later-dice.mjs`), not about 15, for a page closed without that mark. Batch 18 left it
     out for that.
   - A guest's page at a character lent to them asked in one statement, as its player's own is
     (`checkPlayerTable`, `src/db/table-check.ts`): it goes by the seat, so each question takes
     eight statements, where a player's takes one; none to players.
   - The party poll reading the group's access once (`access`, `src/db/party.ts`, read by
     `getPartyStatus` and `getGroupView`); none.
   - The companion and notes panes each read in one statement with the seat remembered, and the
     recipe card checking for a change before it reads its view (`getCompanionStatus`,
     `src/db/companions.ts`; `notesResponse`, `src/lib/routes/notes-routes.ts`;
     `cookbookViewResponse`, `src/lib/routes/cookbook-routes.ts`); none. The card's own poll, every
     15 s, is also the one that neither gives up a question whose answer doesn't come nor asks as
     the browser finds its network again.
5. **Bastions,** the strongholds that the 2024 rules give a character from the 5th level. Asked for
   on 2026-12-27; to flesh out when it's planned. dnd5e keeps a bastion on its character, in 5.3.3
   and 6.0.5 alike: its name and description, and its facilities as items, basic and special, each
   with its size, its hirelings and defenders, the order it carries out with the days done of it,
   and what it crafts, harvests or trades. The Gamemaster advances everyone's Bastion turn in
   Foundry, seven days long unless set otherwise (under dnd5e 6 with its calendar on, orders go by
   the calendar's days instead), and dnd5e posts a card for each character with the orders done and
   the gold and items to claim. The Gamemaster can also have a bastion attacked. The app shows none
   of this today, but for a facility kept among a character's favorites. On 2026-12-29 the owner
   said what it's to be. It has two halves, refined when it's planned, when the owner also brings
   the rule sets it's to follow:
   - **In words, to run the bastion:** everything in view, timers among it; what there is to manage,
     managed there; its features and unique rooms as text; and its rollable tables to use.
   - **As a map, to make it one's own:** an interactive canvas seen from straight above, on a 5x5
     grid, where players drag and drop kinds of rooms and give them different themes, so that it
     feels like their own structure. Its look is fantasy, in painted styles, "but still artsy".

   To settle then: whether 5x5 means squares of 5 feet, as on a battle map, or five squares by five
   (dnd5e gives a cramped facility 4 squares, a roomy one 16 and a vast one 36); and where the map
   is kept, as dnd5e has no place and no theme for a facility.

   What the first half could do, each step useful without the next:
   - a Bastion tab on the sheet, where dnd5e has one: its facilities, their orders under way and who
     works there, to read;
   - orders given from the app: what dnd5e's own dialog asks, such as what to craft or trade, and
     what it costs in gold and days;
   - a turn's gold and items claimed from the app; and at the Gamemaster's seat the turn advanced
     for everyone, and an attack resolved.

## Known limits

- When typing in dice, damage's dice an effect adds, such as Divine Favor's, are asked for among the
  damage's own dice, unnamed, with no Skip.
- When typing in dice, a die bonus no effect explains, typed into the character in Foundry, or a
  bonus the table narrates without applying it, is rolled by Foundry, or added with Modify Roll.
- When typing in dice, an effect's die on only some kinds of attack (melee or ranged, weapon or
  spell), or on the attacks of one ability, is rolled by Foundry, and so is one that a bonus rule of
  dnd5e 6 adds (item 233); Bless's and Bane's are on every attack.
- When typing in dice under dnd5e 6, the second d20 of the advantage that the character's own
  effects give on every attack or every save is thrown by Foundry, as the sheet doesn't say that
  it's there (item 232).
- When typing in dice with Elven Accuracy's third d20 skipped, the app's own total, and its
  "Natural 1" or "Natural 20", read the two d20s typed; the game's total, hit or miss are the
  tray's "· table" ones.
- When typing in dice, Bardic Inspiration's die is the bard's as the inspired character's sheet last
  read it, not as it was when given; it follows the bard's within a turn in combat.
- When typing in dice, Bardic Inspiration can't be added to a roll from the app once Done is
  pressed: the Gamemaster adds it in Foundry.
- When typing in dice with Bless's, Bane's or Elven Accuracy's die skipped, the dialog's total
  leaves out a die only the game rolls, so whether the roll fails can't be told before Done: type
  that die in to use Bardic Inspiration on the roll.
- When typing in dice, a spent Bardic Inspiration's Inspired that the app may not remove (the
  campaign doesn't let players remove their own effects, a companion, a druid in Wild Shape, or a
  bard who isn't a player's character) isn't offered again on that page until it's removed, but is
  once the page is reloaded; and a bard's Inspire given again before it's removed isn't offered, as
  dnd5e refreshes the same effect: the Gamemaster removes it first.
- When typing in dice, Bardic Inspiration added to a roll the game took too long to make stays
  spent until that roll is made, or until the page is reloaded: it isn't offered again meanwhile,
  and nothing says it's spent until the roll is made.
- When typing in dice in a world on the legacy (2014) rules, a Bardic Inspiration feature that
  doesn't say which rules it's for counts as 2014's and isn't offered; dnd5e's 2024 compendium
  feature, which says, is.
- An exploding die typed in still has Foundry throw its extra die with a module before 0.44.0, or
  under dnd5e 6 with one before 0.65.0; else its player is asked for it.
- Midi-QOL's optional bonuses, its Bardic Inspiration among them, are offered on the Gamemaster's
  screen after the roll, with Foundry's dice.
- When typing in dice, two players' attacks awaiting the same Midi-QOL bonus damage at once, such
  as two Hunter's Marks, have it rolled by Foundry for both, until each has rolled its bonus
  damage; a bonus only one of them awaits, such as Sneak Attack, is still asked.
- With a module before 0.55.0, Midi-QOL's names for an activity's kind, such as "Midi Use", show in
  the app, as does in chat an item's one activity's stored name, such as the 2014 Bless's "Cast";
  and a spell whose area spreads from its caster under Midi-QOL is used, with Midi's Auto Target
  on, at whom Midi targets, which can include the caster; with it off, at those ticked, but, with
  no damage or healing, at whom Midi targets for its emanation without a template, and, for one
  Midi places, at no one when upcast under dnd5e 5.
- Under Midi-QOL, a spell whose area spreads from its caster is cast from the app at the creatures
  ticked; its aura, such as Spirit Guardians', acts on later turns as Midi has it set.
- With a module before 0.61.0, under Midi-QOL, the card of an area cast from the app while Midi's
  Auto Target is on has no Place Template button: the Gamemaster draws the area by hand to see it.
  Auto Target is read as the area is cast: turned on after, the card keeps its button, and pressing
  it before the damage has Midi target whoever is in the template. From 0.61.0 the card has Place
  area at once where the app rolls none of the damage, as with no damage at all, and otherwise Place
  area once the damage is rolled (item 175).
- Under Midi-QOL, the picker's line above the list where the player ticks those in an area, "Your
  Gamemaster can check in Foundry who the area catches.", and Help's Areas. show too for an
  emanation with no template and for a Self area of a radius or a square radius that Midi places
  around its caster, such as Spirit Guardians'; neither's card gets Place area.
- Under Midi-QOL with Auto Target off, its default, the damage of an area that isn't an attack can't
  be rolled from the app while the Gamemaster views another scene, or another level than one of its
  targets', unless Allow targets off your screen is on; then Midi applies it only to those their
  screen shows, and the rest are applied from the card.
- Place area, from module 0.61.0, reads neither a token's elevation nor the scene's levels: an area
  placed on one level catches a token below it, which its card's line names as in it.
- The picker lists only the combatants of the encounter shown, and says so: a party member who isn't
  in it can't be targeted from the app, and with no encounter an attack or a spell goes without a
  target, or at its user where it's made there by default; under Midi-QOL, where its Requires
  Targets applies, one that needs a target is refused. One with nothing else to choose goes at once
  out of an encounter, and only an attack's card says No target.
- A spell cast from a free-casting row, such as a feat's Bless, is cast at its own level, as dnd5e
  casts a free casting: the picker names that level and offers no slot; cast the spell's own row to
  use one.
- A one-target spell cast higher whose targets grow by the rules but not in Foundry, such as dnd5e's
  own 2014 Hold Person or Charm Person, takes one at every level in Foundry: cast higher from the
  app, its picker says "Up to 1" at the level chosen, and a second can be ticked with the warning;
  with a module before 0.56.0, or while Midi-QOL's Requires Targets is set to always, it stays a tap
  at one target, and the Gamemaster writes its target count as a formula of its level in Foundry.
- Under Midi-QOL, a spell whose target count is written as a formula, as dnd5e's own Bless's is,
  takes no more than its count, nor does any spell, feature or item while Midi's Requires Targets is
  set to always: the picker stops at the count there, as Midi does in Foundry. (A feature's or an
  item's count is a plain number to Midi unless its activity overrides the item's target.) Set to
  apply only in a fight or only with tokens on the scene, which the app can't know beforehand, the
  picker lets more be ticked with the warning, and where the setting then applies the game refuses
  the cast ("it had no target, too many, or one that can’t be picked"). With a module before 0.57.0,
  in a fight Sending Stone looks only at the encounter the Gamemaster has up, where Midi looks at
  every encounter on the scene they view and every one linked to no scene: a creature only in
  another of those is let through, and Midi refuses the cast after its card is made ("your
  Gamemaster’s game stopped it").
- With a module before 0.56.0, the picker stops at as many targets as a spell or feature takes, and
  a spell that takes one is a tap at every level, though Foundry takes more.
- A feature or item that takes one target, but for a spell an item casts, and a spell that takes one
  at its own level, is a single tap: it can't be used at two from the app, though Foundry takes
  more.
- Moving several items at once isn't planned unless it's asked for.
- Sending Stone 0.65.0 needs D&D Fifth Edition 6.1 or later: a game that stays on dnd5e 5 keeps
  0.64.0, without what [CHANGELOG.md](CHANGELOG.md)'s v0.65.0-rc says needs the newer one. A game on
  dnd5e 6 needs 0.65.0: with an older one, among other things, nobody is asked in the app for the
  saves that dnd5e's own cards and the Gamemaster's requests call for, and dishes do nothing.
- Midi-QOL 14.8 isn't supported yet: it drops the old marks on its cards, and the call by which an
  area cast from the app goes on with no template placed. With 14.7, what's here was made from its
  author's notes, and nobody here has seen one of its cards.
- A copy of a world opened with Sending Stone on, at the same address and in the same browser,
  speaks for the real table: its characters, chat and notes take the place of the real ones in the
  app. Keep the module off in it ([the-move.md](docs/plans/batch-26/the-move.md), "Trying it on a
  copy first").
- With a module before 0.65.0, a blind roll that Midi-QOL shows players as "??" is sent to the app
  with its number: there, set Midi's _Blind roll display_ to "Hidden".
- With Midi-QOL 14.7's _Auto check if attack hits target_ off, of an attack whose hit asks a save
  the app's chat names those who saved, and nobody as failed, as Midi then lists nobody as hit.
- While Midi-QOL's _GM Attack Roll Display_ or _GM Damage Roll Display_ hides something, what a
  Gamemaster's macro posts with an attack, damage or a d20 of no known kind comes to the app without
  its card's text, and without the numbers that they hide, as nothing tells it from Midi's own; a
  macro's plain roll keeps both.
- Hits that Midi-QOL whispers to the Gamemaster, for a private roll with _Auto check if attack hits
  target_ on "Check - all see result", may be told in the app once the Gamemaster has loaded Foundry
  again and the card changes.
- An attack from the app that Midi-QOL hands on to a use for each target, by an option of its own,
  fails there, though Foundry goes on to make it.
- Under dnd5e 6, a bonus for one kind of damage alone goes by the kind last rolled, not by the one
  picked in the app (item 233).
- A later part of a spell that has ended, used on purpose, ends the spell held now, as Foundry's own
  card does (item 233).
- Damage in a description has no "Critical hit" under dnd5e 6 where it's of two kinds, or, under
  _Powerful Critical_, where its weapon adds dice on one: its item's row has it (item 233).
- A check that an item's card asks for, and a save that a party's own request asks for, aren't asked
  in the app: they're rolled from the sheet (item 233). Nor does a player's Ask the table ask anyone
  there: it's answered on its card in Foundry.
- Teleport on a feature or an item is used in Foundry; a spell's is used from the app and finished
  there (item 233).
- Of an item with several rarities, the sheet shows the first (item 233).
- An award that the Gamemaster posts in Foundry is told in the app's chat without its coin, as
  "awarded 20 .", as the card has a picture of it.
- Under dnd5e 6, in a world that shows a coin's decimals, dnd5e floors each coin to them as it reads
  the sheet, so a few amounts stored as written read a hundredth low, in Foundry and in the
  app: 4.56 gp reads 4.55.
- A summon activity cast from the app places nothing: the Gamemaster places the creature in Foundry,
  from the Summon button on its card, and it shows as the character's companion once placed.
- A summoning by Challenge Rating places as many of one creature as it summons, as dnd5e does: a mix
  is placed in Foundry by hand. Its creature is chosen from the campaign's Summoned and transformed
  creatures come from, never a world actor; with a module before 0.58.0, the Gamemaster picks it in
  dnd5e's compendium browser.
- A companion's summoning, one cast from an item, and one used through another feature ask how many
  only: the Gamemaster picks the creature in Foundry.
- Choosing a summoning's creature from the app needs Sending Stone 0.58.0 in Foundry, and a
  transformation's form or creature 0.59.0.
- Players choosing a summoning's or a transformation's creature see every creature that fits in the
  compendiums ticked under Summoned and transformed creatures come from, whatever Foundry's sharing
  of them.
- A summoning whose creature isn't in Foundry is cast from the app, but its card's Summon button
  can't find the creature: the Gamemaster places one by hand.
- A transformation with a choice, such as Polymorph, is cast from the app only with Sending
  Stone 0.59.0 in Foundry; since 0.58.0, one into one set creature is used from the app as it
  is. Wild Shape's own, one into one of dnd5e 6's forms, and one used through another feature are
  still used in Foundry.
- Under dnd5e, a transformation into one set creature that isn't in Foundry is used from the app as
  it is, but its card's Transform can't find the creature: fix the creature in Foundry. Midi-QOL's
  own such transformation is used in Foundry.
- Under dnd5e, a transformation cast from the app transforms no one as it's cast: the Gamemaster
  selects the tokens and presses Transform on its card, as when it's cast in Foundry. Under
  Midi-QOL, Midi transforms the targets as it's cast, so one by Challenge Rating isn't cast without
  its creature.
- A transformation's creature is chosen in the app at the player's own seat and, with Sending Stone
  0.61.0 in Foundry, at the Gamemaster's. At a companion's pane and from an item, one by Challenge
  Rating is cast with its form alone, the Gamemaster choosing the creature from the card, and
  Midi-QOL's own by Challenge Rating is used in Foundry (item 177).
- Midi-QOL's own transformation on its user alone is cast at the character's token, and refused
  where the Gamemaster's Foundry doesn't show that token, or there's none.
- Under dnd5e, with a module before 0.61.0, the tray doesn't name a set creature chosen as a
  transformation's Form.
- A spell's transformation into one creature, cast from the app at a level where it offers none, is
  turned down, and with Sending Stone 0.58.0 at one where it offers several too: cast it in Foundry.
- An activity that uses another the app can't make is still used in Foundry.
- With Midi-QOL's Auto Remove Summoned Creature, a creature placed from a card's Summon button isn't
  removed as the concentration ends, as in Foundry.
- A creature a companion summons isn't listed as a companion.
- A companion shared by several characters is asked a save card's save only where every one of
  their players can read the card.
- A Gamemaster's request for a save posted in chat asks the campaign's characters, not their
  companions.
- After the Gamemaster clears a campaign's chat in the app, a message posted in Foundry before the
  clear still shows if it reaches the app only after it, as it can when Foundry was out of touch.
- Whether a change to a message brings it back after a clear is told by Foundry's time for the
  message against the app's: where the Gamemaster's computer clock is well off, a message posted
  just before the clear can come back, or one posted just after it stay out.
- Companions are found on every scene, but no level is read: one on another level of the active
  scene counts as there. With a module before 0.51.0, companions show while on the active scene; a
  linked NPC its player owns shows always.
- A constant companion that a summon makes as an unlinked creature, as a Steel Defender often is,
  has with no token on a scene the numbers of its actor in Foundry's Actors sidebar, not those its
  summon adds, and not its last token's hit points or spent uses. One summoned as a linked creature
  keeps dnd5e's linked copy's.
- With no token on a scene, a constant companion's attacks and spells go without a target, its
  initiative isn't rolled into a fight, and it isn't asked the saves a card asks of the tokens it
  targets; it's still asked its concentration saves, as Foundry's card asks the actor.
- A linked NPC its player owns, once marked a constant companion, is offered no targets while no
  token of it is on a scene; unmarked, it's offered its campaign's fight as before.
- From Sending Stone 0.62.0, a constant companion is one tab: its other tokens, on any scene, and
  those of dnd5e's copies of it made for a summon, fold into it, and it acts on one of them: one not
  given another player on the token first, then one not of several summoned at once, then the active
  scene's, then Foundry's order of scenes; within a scene, one in view before a hidden one, then the
  newest placed. A token folded in is no one's companion: it isn't seated after its character in
  Foundry's initiative, isn't asked the saves a card asks of it in the app, and its chat lines
  aren't marked as the companion's; so a token summoned again mid-fight takes the tab from the one
  in the combat tracker, on whose turn End Turn in the app is refused. A summon of several keeps a
  tab for each, its summoner's own, and a summon's count written as a formula is read as several,
  though it may place one, so that its token keeps a tab of its own beside the constant one. A token
  another character summoned stays on that character's row, and so does one another character's
  player owns, unless only such tokens can hold the tab, when the first of them in that order holds
  it and the one tab acts on it; but a summon by one of the constant companion's own characters
  folds into the one tab even where its token gives another player Owner, ranked after the rest, so
  that an older token on another scene can hold the tab, away from the scene in play. A player who
  owns the creature marked but plays none of the characters it's marked for has it on their
  character's row too, and there it can be two tabs: the constant one, and one for each token of it
  listed for their character, their character's summon of it or an unlinked token of it they own.
  From 0.63.0, where dnd5e's copy of it is the one marked, for the character who summoned it, the
  NPC that copy was made from and dnd5e's other copies of that NPC fold in too, and where a
  Duplicate of an NPC is marked, not renamed, so do dnd5e's copies of that NPC, though not the NPC
  itself, which keeps a tab of its own where the character's player owns it. With either of these
  marked, and the NPC made in the world, what may be another creature keeps a tab of its own too,
  such as what a one-use item summons, the second of two items' summons, or the NPC's summon beside
  a renamed Duplicate; dnd5e's copies of one that came from a compendium share the one tab in each
  of these, as in 0.62.0 (item 198 has the setups still left, where one that may be another creature
  loses its tab). With a module before 0.62.0, a constant companion with tokens on several scenes
  uses one, on the active scene first, and its other tokens show as companions of their own only
  where they would anyway.
- A summon whose profile names another creature than the NPC marked as a constant companion (a
  compendium's entry while the NPC marked was made by hand or from another compendium, or a
  Challenge Rating card's pick) isn't a token of it: it shows as a summoned tab of its own beside
  the constant one, not as its token. From 0.63.0 there's one exception: where the one marked is a
  Duplicate, not renamed, of an NPC made in the world whose token is linked, dnd5e's copy of that
  NPC is a token of it. For a profile naming a creature, point it at the NPC marked, or mark the NPC
  imported from the pack entry it names. A Challenge Rating summon picks from a compendium each
  time, so a hand-made NPC marked for it stays two tabs; mark the NPC imported from the pack entry
  it picks.
- A copy of a constant companion Foundry makes alone, a sidebar Duplicate of the NPC marked or a
  compendium drag of its creature, isn't a token of it: where a player is given Owner of it, it
  shows as that player's own tab beside the constant one. Drag the NPC marked from the Actors
  sidebar instead. From 0.63.0, where the one marked is dnd5e's copy straight from the compendium, a
  compendium drag folds in where it has that copy's name and the character's player alone owns it,
  while no other NPC in the world is of that entry and name.
- An NPC and dnd5e's copy of it for a summon, both marked for a character, are two constant
  companions: a token of the copy goes to the copy first, its linked token before any unlinked one,
  whatever the scene; the NPC takes a token of its own or an unlinked token of the copy, else shows
  without one; every linked token of a linked copy is that one copy.
- A mark of dnd5e's linked copy isn't shown in the app while a linked token of that copy is another
  constant companion's; its row on the Companions tab says whose that token is.
- Constant companions need Sending Stone 0.54.0 in Foundry, under D&D Fifth Edition.
- Damage on its own from a spell an item casts, such as a wand's Magic Missile, isn't offered: Cast
  it for its damage. Only while the character concentrates on one, such as the Insect Plague of a
  2024 Staff of Swarming Insects, does the item's row have its Damage again (item 192).
- Dice in the text of a leveled spell or an item that are fewer than its row's number's roll just
  those, at once, with nothing used: there they can be another roll altogether, as Wall of Ice's
  later 5d6 are beside its 10d6. So do those of the Fireball and Lightning Bolt that the Staffs of
  Power and of the Magi cast above their own level. A cantrip's and a feature's do what the number
  does.
- Damage again (item 192) rolls a held spell's damage or healing alone: nobody is asked to save
  again, the Gamemaster applies it, and it's offered for damage dealt once, as Wind Wall's, as it is
  for damage dealt each turn. It's left out where the spell has a later roll of its own that's
  always free, as the 2024 Wall of Fire has. The attack a spell is cast with, such as the 2024
  Vampiric Touch's, made again each turn, isn't kept under its closed row, as an attack from the app
  would spend another slot; nor are a feature's later rolls.
- The line under a row that says what a use came to (item 190) goes as the page is loaded again, as
  the dice tray's rolls do.
- Damage on its own never spends the action itself, and with Spend off it counts nothing. Its card
  in Foundry says neither that it was rolled on its own nor what was spent: its player's tray does.
- Damage rolled with no attack asks whether to spend its spell slot, uses or charges only with
  "Damage on its own" on (in the cog; off on each device until it's turned on). Off, a spell's,
  potion's or feature's damage or healing chip that the game uses casts or uses it in Foundry,
  spending as a use does, without asking; an attack's damage is rolled in the app alone. On, a save
  spell's damage chip rolls its damage only: cast it with its save chip or Use. It does so while a
  cast of it still owes its damage too, which the toast, the tray and the line under its row roll.
- Damage on its own's Spend switch calls a charge or a potion "a use of" its row, such as "Spend a
  use of Potion of Healing", where "a charge of" the item, or "a Potion of Healing", would read
  better (polish).
- Damage whose request was lost (the module's answer never came) isn't offered again from the app,
  so it's never rolled twice: the Gamemaster rolls it in Foundry.
- Undo takes a turn back only from the app that ended it, for a few seconds, while Foundry's
  tracker is where it left it; what happened as the turn changed stays done (uses recovered, a
  recharge rolled, effects that ended with the turn, Midi-QOL's saves and damage over time,
  initiative Midi-QOL rerolled at a new round), and so does whatever the next to act did meanwhile.
- Undo isn't offered when the next to act is hidden from players.
- Notes deleted or reordered in Foundry while no Gamemaster is connected don't move the journal's
  "Last changed by" line.
- A favorite added from the app goes last; with a module before 0.47.0, favorites are put in order
  in Foundry only.
- Skills, tools and spell slots are made favorites, and removed, in Foundry: the app only puts them
  in order. No plan to change that unless it's asked for.
- Spell slots are spent and restored from the app one at a time: several are several taps, each
  asked first.
- Restore gives back uses, charges and old-style resources, not spell slots (the Spell slots box
  does), a potion's or scroll's quantity, or a companion's.
- A feature with uses whose activities name nothing to spend spends none when used from the app, as
  when it's used in Foundry: tap its uses to spend one, or add the spending to its activity in
  Foundry.
- A feature's way that spends a spell slot, such as Wild Companion's, may spend a higher one from
  the app only where its activity allows it as dnd5e's usage dialog does: on its Consumption tab in
  Foundry, Allow Scaling on and the spell slot's Scaling at Slot Level. Otherwise it spends a slot
  of its own level, refused with none of that level left, as in Foundry; with a module before 0.59.0
  it always does, and the sheet doesn't name the slot. An item at a fixed spell level, as a scroll
  written above its spell's, is offered no higher one: it spends its slot as dnd5e raises its use,
  at a higher level or more of them, which the sheet names with module 0.59.0, though dnd5e's own
  usage dialog in Foundry names the slot unraised.
- Damage on its own from a feature's way that spends a spell slot is rolled, and with Spend on
  spends its slot, at the feature's own level: Use it for a higher one.
- With a module before 0.61.0, a way that gives a spell slot back, such as Font of Magic's Regain
  Spell Slot, is used from the app at its own level: use it in Foundry for a higher one (item 144).
- With a module before 0.64.0, a roll whose number of dice is worked out, such as the 2024 Mirror
  Image's or the 2014 Sleep's, is shown with its sum in brackets and can't be rolled from the app.
- A number of dice over 20, below 0 or not whole, or one that is itself rolled, as in (1d4)d6, is
  shown and can't be rolled from the app. In a description most dice whose number is worked out are
  text.
- A spell's own roll at the level it was last cast at, such as the 2014 Sleep's, is at the spell's
  own level again once the character uses anything newer, or another module makes a use of theirs. A
  rest that posts no chat card, a Wild Shape made from the app, or, with no token of theirs on the
  scene, a use of a form's own items doesn't end it. A homebrew spell without concentration whose
  casting and dice are two activities has those dice at its own level, whatever slot it was cast
  with.
- Where the 2024 Mirror Image's last image falls between the press and the roll, the tray says that
  it can't be used from Sending Stone.
- A spell slot's dots can be tapped on the Spells tab, in the Actions tab's Spell slots and on a
  spell-slots favorite; a companion's sheet, a pool of more than nine slots and a pool a module adds
  under a key of its own show the count only.
- Spell slots can't be changed from the app while Send to the table is off on that device, with a
  module before 0.42.1, where the Gamemaster doesn't let players attack and cast from the app, or
  while the character is in Wild Shape: the slots wait, as the Spells tab's note says.
- A spell slot is spent or restored from the app only from the count its dots showed: where Foundry
  changed it meanwhile, it's refused ("the slots changed in Foundry; look again"). The confirm shows
  the counts as the dots showed them when it opened.
- Nothing stops a character preparing more spells than a class may, as Foundry's own menu doesn't:
  the count then reads past the limit, such as "Prepared 7 / 6", as Foundry's sheet does. A class
  that counts none, such as a 2014 Sorcerer's, shows no count.
- On the Actions tab a spell's menu offers Unprepare only, as the tab lists only spells that can be
  cast: a spell is prepared on the Spells tab or among the favorites. One unprepared on the Actions
  tab leaves it with the next sheet.
- Cantrips, always-prepared spells, spells cast at will, innately or as rituals, and spells an item
  casts aren't prepared or unprepared from the app.
- Spells are prepared and unprepared from the player's own sheet only, with module 0.42.1, where
  the Gamemaster has players' rolls and Attacks, spells and features on and the dice check has
  passed: never from the Gamemaster's page or a companion's sheet, nor while the character is in
  Wild Shape. Where any of these is missing the menu simply lacks Prepare and Unprepare, with no
  word why.
- Spells are prepared from the app only while the Gamemaster has the game open in Foundry, as every
  roll from the app is made there: between sessions they're changed in Foundry.
- Only spells already on the character's sheet are prepared from the app. dnd5e keeps no class
  spell list on the character: a cleric's, druid's or paladin's whole list, or a spell a wizard has
  just copied into the book, is added in Foundry first, and "Always prepared" stays a setting there.
  A wizard's book works as it is. A 2014 domain spell added by hand comes in not prepared, is
  offered Prepare, and counts toward the cleric's prepared spells once prepared.
- After Prepare or Unprepare, where the next sheet draws the spell's row anew (a utility spell such
  as Bless, or a spell unprepared on the Actions tab, which leaves it), keyboard focus goes to the
  page, as after Remove from favorites among the favorites; among the favorites, a spell drawn anew,
  as one turned from a spell's row to an action's, keeps it. Under the Spells tab's Prepared, a
  spell unprepared leaves the list and focus goes to the next spell's row.
- Under the Spells tab's Prepared, a wizard's ritual left unprepared, which the rules let them cast
  from their book, is hidden, as dnd5e's own Prepared filter hides it; one set to Ritual Only in
  Foundry stays.
- Under the Spells tab's Prepared, a spell not prepared that has uses of its own left is hidden too,
  though the Actions tab may list it.
- The Spells tab's All or Prepared, and whether the Actions tab's Spell slots is folded, are kept
  for each character on each device: another device starts at All, unfolded.
- A roll's toast steps below the control with keyboard focus, but not below one clicked or tapped:
  at about 1296 to 1435 px a click's toast lies over the first favorite of each list, centred on the
  sheet's side (item 147), for its 4 seconds.
- On a screen too short for a toast below the control with keyboard focus, as a phone turned
  sideways, the toasts stay over it.
- With focus in the turn's card, it stays where it's drawn, over anything that comes under it, until
  focus leaves, as the owner ruled on 2026-12-14. With the pointer alone resting on it, it follows a
  start lower than where it lies, as when the game's prompts come under the sheet's tabs, but never
  a higher one until the pointer leaves. A window resized or a phone turned places it at once
  through either (items 147 and 179).
- After a click in the roll results, focus stays in them, so they stay where they stepped to until
  focus moves, the next Tab or click measuring them; they still follow the turn's card and the
  game's prompts meanwhile, so one may move from under the pointer as the card comes or goes
  (item 178).
- A start that settles after a resize's last two frames, as a companions' row wrapping anew at the
  new width, isn't measured through a hold: with focus in the turn's card, the card can sit off its
  new start until focus leaves; with the pointer alone on it, it follows that start down, not up
  (item 179).
- On a phone turned sideways, the turn's card stays below the header, over the sheet's tabs, for its
  5 to 8 seconds, as chosen, unless the keyboard's focus is on a tab under it (item 147).
- Where the window crosses the width at which the favorites take a column of their own (about 1436
  px with Combat and Chat beside), they're drawn anew, beside the tab or at its top, and keyboard
  focus on one goes to the page.
- A dish's effect ends with world time: a table that never advances time keeps it until the next
  dish replaces it or the Gamemaster deletes it.
- Players change only the effects their party put on their own character and their items' temporary
  ones: never a monster's, one made on the sheet, a condition, a concentration (End ends that) or a
  companion's.
- A dish's card is whispered to the campaign's players as it's posted: a player who joins later
  doesn't see earlier ones.
- The campaign page says what was so when it loaded; reload it for the latest. Kept as is unless
  it's asked for.
- A party sheet has no Report a bug or Request a feature link. Kept as is unless it's asked for.
- Only the 2024 Wild Shape is used from the app: a 2014 druid's Wild Shape is used in Foundry, and
  the app follows the form. Kept as is.
- What a druid begins in Wild Shape comes back with her: a spell cast as a beast and concentrated
  on, with its time left and what it keeps up, and effects others put on the form; those taken off
  it, or run out on it, are taken off her; one of hers changed on it comes back as changed, and one
  of hers that had already run out before Wild Shape is left as it was. An effect of the form's own
  features, and anything on the form's items, end with it. Burrowing, Flying and Hovering stay the
  beast's. A spell cast as a beast goes on, and with Sending Stone 0.59.0 the cards it left before
  the return are pointed at her own spell as the form goes, where a Gamemaster's Foundry is
  connected, so their buttons find it; with an older one, or with none connected, they don't, and
  the Gamemaster rolls its later saves and damage by hand. The app's Damage for a use made as a
  beast is refused while she is another form, and under Midi-QOL after the return too; sent straight
  after the return, before Foundry has written the card, it can be refused once and tapped again.
  Where a form is deleted by hand from the sidebar, what a spell begun in it kept up may have gone
  with it. Under Midi-QOL's auto undo transformations, Midi ends every concentration of the druid's
  after its return.
- Bonus Actions are counted only under Midi-QOL's Enforce bonus actions, in a fight: elsewhere
  Change and Return say they take one. A return or an ending made in Foundry isn't counted, as
  Midi-QOL counts none.
- A dish served while a character is in Wild Shape goes on the character's own actor: its effect
  waits for the return; its healing, and any other change to the character's own hit points
  meanwhile, is kept on the return, added to what the form took.
- Uses spent by a module's consumption hooks, such as Midi-QOL's, aren't run for a change from the
  app, which spends the use itself.
- A known form put on a druid's Wild Shape in Foundry from outside the campaign's compendiums is
  used from the app only where each of the druid's players could use it in Foundry: the druid
  theirs, the form shared with them, dnd5e's Allow Transformation on and the Create New Actors
  permission. One outside the rules, from anywhere, is used only in Foundry.
- Beasts are learned from the app only from the campaign's compendiums: a form from anywhere else is
  put on the druid's Wild Shape in Foundry.
- A session ended from outside the app, such as one deleted from the database or revoked through
  Better Auth's own endpoints, still reads the table, the party sheet and the journal, and still
  sends what the table sends the game (rolls, moves, hit points, coins and ending a turn among them)
  and notes, for up to a minute (`AUTH_CACHE_MAX_AGE`); joining, choosing, leaving or deleting a
  character and every change on the campaign page ask the database and are refused at once.
- Signing out of Sending Stone doesn't sign anyone out of Discord or Google, and Discord can't be
  made to ask for a password. On a shared device, the next player sees whose account Discord or
  Google offers, and changes it there.
- Public device changes only the sign-in screens. A player who hands a device on without signing out
  leaves the next player signed in as them, as on any device. The sheet has no Sign out of its own:
  it's on All characters, behind the sheet's arrow.
