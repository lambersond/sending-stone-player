# Roadmap

Sending Stone is two projects released together: this app and the Foundry module
[fvtt-sending-stone](https://github.com/lambersond/fvtt-sending-stone). Each module version below
ships with the app deployed for it, the app first. The app has no version numbers of its own:
app-only work ships with its next deploy.

The further out a version is, the less settled it is, and that's expected: each one is planned in
full when work on it starts. Open questions stay with their version until then. Any version may
gain items from feedback or bugs. Done work moves to [CHANGELOG.md](CHANGELOG.md), under its
version.

Released: module v0.59.0 and its app, with v0.58.0, v0.57.0, v0.56.0, v0.55.0, v0.54.0, v0.53.0,
v0.52.0, v0.51.0, v0.50.0, v0.49.0, v0.48.0, v0.47.0, v0.46.0, v0.45.0 and v0.44.0 before it.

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
  app for a few minutes, the campaign's line in Sending Stone's settings window says the app is
  asked every 20 seconds; a player who then opens their character is noticed within about 20
  seconds, their first roll reaching the game then and the next at once, and the line goes back to
  its usual words; a dish from the Magical Recipe Book reaches you within about 20 seconds. The same
  with Foundry's tab in the background, where a browser slows a page's timers.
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
   its Requires Targets): with the Bless the table casts, its count a plain 3, and four creatures
   in a fight, cast it from the app at all four, at 1st and then at 2nd level. With Midi's Requires
   Targets off, the picker lets a fourth be ticked, the warning just left of "Cast at 4 targets",
   and Foundry blesses all four. Set it to "always": within moments the picker stops at 3, with no
   warning, and set back, it lets a fourth be ticked again. Set it to "in combat", with the caster
   in the encounter the Gamemaster has up: the cast at four is refused beforehand ("a target can’t
   be picked, or there are too many"), and nothing is spent, as Midi refuses four cast in Foundry.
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
   refused at once, "a target can’t be picked, or there are too many", with nothing spent and no
   card. In Foundry, cast the same Bless from the caster's own sheet with the four targeted: Midi
   refuses it ("You must target at most 3 token(s)"), as the app did. Again under dnd5e 6.0.5, where
   the table has it.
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
   with it, as dnd5e's own does (else item 134).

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

## Before v1.0

All the work planned before v1.0, by number, kept under where each item came from. The owner's plan
of 2026-11-13 takes it in batches, in this order; feedback from the table, bugs found and tweaks
needed may change it as it goes. Batches 1 to 6 and 8 to 15 are done (14 as reset on 2026-12-01); 7
moved to v1.x; 15 to 18 were set on 2026-11-30, 15 and 16 gained items on 2026-12-03, 15 one more on
2026-12-07, and on 2026-12-08, 15 six more and 16 one, and 19 to 21 were set, on the owner's word.
On 2026-12-09, 16 gained eight more and v1.x's item 4, on the owner's word. The week of 2026-11-30
aims at batches 12 and 13, and 14 and 15 as usage allows; the next week's are planned from where it
ends.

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
    commands that aren't rolls, a description's hash, and its "a" or "an"; and items 94, 108, 118
    and 120, fixes to the harness and the e2e alone: set on 2026-11-30, on the owner's word. With
    them, items 125 and 136, added on 2026-12-03, on the owner's word: the module harness's
    later-dice rows that cross a minute, under load, and tidy-ups found building item 130; item 149,
    added on 2026-12-08, on the owner's word: one switch for the app's switches; and items 152, 155
    to 161 and v1.x item 4, added on 2026-12-09, on the owner's word: a radio group's arrow keys
    with a modifier held, the module harness's fixed waits and clock races, the e2e's races and
    fixed waits, the dnd5e release tags typed by hand, the module's small rules kept in several
    copies, the app's unused exports and copies, its config and packages, module.zip's CLAUDE.md,
    and default.env's session lifetime. Planned on 2026-12-08, and its added lanes on 2026-12-09:
    [docs/plans/batch-16/README.md](docs/plans/batch-16/README.md).
17. Item 107, guest access to another player's character: set on 2026-11-30, on the owner's word.
18. Item 106, Ably, changes pushed to the pages and the module instead of polled: set on 2026-11-30,
    on the owner's word, before v1.0.
19. Items 147 and 148, the toasts and the layers: the turn's toast over the rows of tabs, and menus
    and popovers under the toasts: set on 2026-12-08, on the owner's word.
20. Items 150 and 135, a transformation's or a summoning's creature at each seat: the tray's words
    for a set creature chosen as a transformation's Form, and a creature chosen at the Gamemaster's
    seat: set on 2026-12-08, on the owner's word.
21. Items 144 and 139, spell slots: a slot given back at a higher level, and a setting that turns a
    spell's Cast off when no slot is left for it: set on 2026-12-08, on the owner's word.

**Found while untangling the module's imports**

69. **Left over from the module's import cycle:** small things item 24 left as they were, as it
    moved code without rewriting it; none changes what the module does; they are in batch 16.
    `summarizeCharacter` (`character-sync.mjs`) is called by nothing and could go. Twenty
    names are still exported that nothing outside their own script reads now: eleven kinds' checks
    and `isKey`, `isOptional` and `isRolled` in `command-rolls.mjs`, and `castFromItem`,
    `dnd5eEnchant`, `midiEnchantNow`, `workflowSettled`, `currentTargets` and `setTargets` in
    `command-uses.mjs`, which also imports two names it never uses (`DND5E_ACTIVITIES` and
    `ownDamageConfig`, unused before the move too). Two things made to keep a script out of the
    loop are no longer needed for that: `findLink`'s two `import()` in `command-links.mjs` could be
    plain imports, and the hello could read the open dice asks by a plain import in place of the
    slot `later-dice.mjs` fills (`registerDiceAsks` in `dice-plan.mjs`). And the guard,
    `test/import-layers.mjs`, reads text, not syntax, and its header says what that costs. It
    reads only `.mjs` files under `scripts/` and the forms of import Node 22 reads (`import defer`
    and `import source` are to be tried again when `.nvmrc` moves). It fails on some text that
    imports nothing, such as an import spelt out in a comment or a JSDoc type, or `import's`
    before a later apostrophe on its line, which is answered by rewording the text. A failure can
    name the line of a comment above the import it means. Its time grows as the square of the text
    in three ways, none near the module's scripts (the 77 of item 24 took 0.04 seconds), one with a
    fix tried and not taken. And it doesn't check two rules the module's `CLAUDE.md` keeps by review
    alone: state written in one script, and nothing run as a script loads outside `module.mjs`.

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
after its cookie was last set, moved to v1.x on 2026-11-27, as its items 4 and 5.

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

94. **The module harness's wait for a druid's copy made late, under load:**
    `test/fvtt/wildshape.mjs` (line 1171), under `MIDI=1`, "her copy made too late: Rowan's
    concentration gone, and nothing of it left on her", turns the wolf back into Elowen with the
    copy of an effect Rowan concentrates on held back eight turns (`port.faults.slowEffects = 8`),
    then waits a fixed 160 ms (`settle(160)`) for the bridge to sweep the copy off her. It found the
    copy still on her once (`[false, 1]`, where it wants `[false, 0]`; 16 of 33), in the companions
    landing's full harness, run beside that landing's e2e on three lanes, a load average near 6 on
    four cores, and passed when the full harness ran again at once on the same head (122 of 122),
    and alone three times (33 of 33 each). Neither the check nor the module's Wild Shape scripts
    have changed since v0.50.0. Of a kind with item 90. The check could wait until the sweep has
    run, or allow more than its 160 ms. Found landing item 18. In batch 16.

**Found in Batch 3's last checks**

Item 95, the companions e2e's time limit under load, is done, in [CHANGELOG.md](CHANGELOG.md)'s
v0.55.0.

**Found while building Batch 5**

Items 96 and 97, "an" before a "u" that sounds like "you" and a world's own tools in a description's
hash, are done, in [CHANGELOG.md](CHANGELOG.md)'s v0.53.0.

**Asked for on 2026-11-20**

Item 98, constant companions, is done, in [CHANGELOG.md](CHANGELOG.md)'s v0.54.0.

**Found while building Batch 8**

99. **The checks of commands that aren't rolls let other kinds' fields by:** `prepare`, `hitPoints`
    and `coins`, whose own words say they name nothing else, let a roll's `use`, `types`,
    `modifiers`, `critical`, `combatId`, `denomination`, `hitDice`, `attackMode`, `ammunition` and
    `consume`, and a dice answer's `diceAsk`, by. The older checks refuse only the kinds that came
    before them: `effect`, `wildShape`, `favorite` and `remove` let most later kinds' fields by.
    `spellSlot`, `inspiration`, `endConcentration` and `spend` call only `namesRollFields` and let
    nearly every field by. The module makes the command and ignores them (the module's
    `scripts/command-rolls.mjs`, each `check<Kind>Command` and its list of other kinds' fields; hit
    points' in `scripts/command-checks.mjs`). The app's request schemas refuse every one first, so
    no player meets it. Found planning item 83. In batch 16.
100. **A description's hash misses labels changed in place:** a description's hash holds the keys of
     the game's abilities, skills, tools, kinds of vehicle, and damage and healing types
     (`textFormat`, the module's `scripts/sheet-texts.mjs`), never their labels. So a module that
     renames an ability, skill or damage type in place moves which plain English text is a link and
     renumbers every later link under the same hash. A condition type added or renamed changes which
     text is a condition, though no number moves: condition spans carry no `data-n`. Found planning
     item 97. In batch 16.

Item 101, Midi-QOL's Requires targets "in combat" with two encounters on one scene, is done, in
[CHANGELOG.md](CHANGELOG.md)'s v0.57.0.

102. **The module's "a" or "an":** Wild Shape's lines in Foundry's chat ("… uses Wild Shape and
     becomes {aForm}.", "… is no longer {aForm}: Wild Shape ends.") put "an" before every vowel and
     "a" before everything else (`articled`, the module's `scripts/command-wildshape.mjs`), so a
     world's Unicorn form reads "becomes an Unicorn", and one named for Honor "a Honor". The app's
     rule (`articleOf`, `src/utils/articles.ts`) could be the module's too. Module only, small.
     Found building item 96. In batch 16.

Items 103 and 104, Move up and Move down only on a favorite's own row, and a favorite's move shown
in the list rather than in a toast, are done, in [CHANGELOG.md](CHANGELOG.md)'s v0.55.0.

**Asked for on 2026-11-25**

Item 105, the quick wins, moved to v1.x on 2026-11-27, as its item 6.

106. **Ably, changes pushed to the pages and the module instead of polled:** the app publishes each
     change to Ably after its database write, rendered for each seat on a channel only that seat's
     token may open, and the pages and the module are told instead of asking. Ably's presence (its
     list of who is connected) replaces the "seen" writes and the heartbeats' writes, though
     heartbeats are still sent for the app's features. An older module or app goes on polling.
     Projected, light / heavy: stage A, Ably for changes and presence with the writes as today, 10k
     to 14k / 46k to 61k; stage B, with leaner writes, 5k to 7k / 22k to 29k; stage C, with each
     roll as one read and one write and its result and chat line in one batch, 4k to 5k / 13k to
     19k. Each range runs from a session of saves alone, the profile the stand-in drove, to the
     real-play estimate. These count Prisma calls: if Prisma bills statements (the baseline of
     item 105, v1.x's item 6), stage A is about 1.3 times as much, and stage C built the plain
     Prisma way about 28k to 31k at heavy. Under 25k a session at heavy in real play needs stage C,
     though stage B with item 105's card-edit change comes near it; under 12k at heavy is not robust
     with any transport, as the writes alone for 2,400 rolls come to about 10k. The design keeps
     these safeguards:
     - the database claim stays, as the module claims each pushed command by its id before making
       it, so two Gamemaster tabs never make one twice and a reload doesn't lose one still waiting;
     - publishes are retried, and each page checks its version every 2 minutes and on waking;
     - states that change with time (live or offline, a roll lost or expired) are worked out on the
       page;
     - a write a minute marks the module live, so the app's own checks never wait on Ably;
     - a fallback polls every 15 to 30 s, not every 3, and raises an alert;
     - who is who comes only from the client id the server puts on each token;
     - tokens are revocable, and revoked on leave, removal or a seat change;
     - the chat-read mark is written when the page hides or at most every 5 minutes, from a Route
       Handler on the cookie session, so another device's unread count lags up to 5 minutes.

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
     owner's calls: the vendor and plan (not a hard-capped free plan for both the database and
     Ably); the module's rules; the chat-read sign-in change, like item 105's; and whether it comes
     before or after v1.0. Weighed and not taken: Vercel's Runtime Cache as a shared cache the pages
     read instead of the database, where two changes at once can overwrite each other, entries are
     dropped, and on Vercel's free Hobby plan it pauses at its limit, landing near Ably's figures
     without the push; and Cloudflare Durable Objects (one live copy of each campaign's table, held
     by Cloudflare), which would go lower (0.3k to 2k) but is the largest rewrite. In batch 18.

107. **Guest access to another player's character:** the owner asks that a player who can't come at
     all can have another player run their character's sheet easily, without moving back and forth
     and without the Gamemaster taking it from its own player. The app can't today: a character is
     one player's (`@@unique([campaignId, actorId])` on `Character`, `prisma/schema.prisma`), and
     every sheet route finds a player's seat through their own `Character` (`getPlayerSeat`,
     `src/db/seats.ts`). A player takes one from the invite link (`joinCampaign`,
     `src/db/characters.ts`), where one another player has taken shows "Taken" and can't be chosen
     (`CharacterChooser`,
     `src/features/characters/components/character-chooser/character-chooser.tsx`), and the second
     of two choosing at once is told "Another player has just chosen that character"
     (`src/app/characters/actions.ts`). A player may already play several of a campaign's characters
     no one else has taken, each on its own page. The ways round it now are the Gamemaster removing
     the player (`removePlayer`, `src/db/campaigns.ts`) or the player removing their own
     (`deleteCharacter`, `src/db/characters.ts`); either deletes their `Character` with its rolls,
     its recipe-book link and its chat-read mark. The Gamemaster's seat reaches any character
     without taking it, but only the campaign's owner opens it (`getGmSeat`, `src/db/seats.ts`), its
     rolls are marked the Gamemaster's (`by: "gm"`), and it is refused a player's own kinds
     (`createCommand`, `src/db/commands.ts`), so a guest needs a player's seat. What a seat is shown
     privately is kept by the character, not the player: whispers (`readers`, `src/db/table.ts`),
     the Gamemaster's rolls shown to its player (`gmRollsOf`, the same file) and its journal
     (`@@unique([campaignId, kind, actorId])` on `JournalBook`), so a second seat on it would see
     them all unless that changes. A player's rolls carry no sender (`toCommand`,
     `src/utils/requests/commands.ts`), so Foundry would make a guest's as the character's own
     player. In Foundry the module takes a character's players from its ownership, else its assigned
     player (`characterPlayers`, the module's `scripts/characters.mjs`), which decides which seats a
     whisper reaches (`chatAudience`, `scripts/chat-data.mjs`) and gates such as a Wild Shape form's
     "Not your character in Foundry" (`foundryOnlyWhy`, `scripts/wild-shape.mjs`). So giving the
     guest Owner, Foundry's usual way to share a sheet, would also put every whisper to the guest on
     the absent player's page (`charactersSeenBy`, `scripts/characters.mjs`), list the guest's own
     companions as the absent character's (`companionsOf`, `scripts/creatures.mjs`) and give it the
     guest's party access (`accessFor`, `scripts/groups.mjs`). Its cards carry its assigned
     player's name, else its one owner's, else the Gamemaster's (`authorFor`,
     `scripts/command-rolls.mjs`), and who may type its dice looks to its assigned player first
     (`primaryPlayers`, `scripts/typed-dice.mjs`). Read from the code, not tried. The likely
     reading, for the owner to confirm: the guest plays the absent player's character beside their
     own from one page, on a tab as a companion is, and the absent player keeps their seat
     untouched. To settle before planning:
     - who grants it (the Gamemaster in the app, the module's settings window, or the absent
       player);
     - for how long (one session, until taken back, or to an end date);
     - what the guest may see that is the absent player's alone (whispers, the Gamemaster's rolls
       shown to that player, private notes or journal);
     - whether the guest has their own chat-read mark, typed-dice switch and mark that their page is
       open on that character, or shares the absent player's;
     - whose name Foundry's cards carry (the character's own player, the guest, or both);
     - whether Foundry's ownership checks should know the guest, as Wild Shape's would then need
       the guest's Create New Actors too, or go on treating every roll as the character's own
       player's;
     - whether a guest may hold several characters;
     - whether the absent player is told.

     Likely two to four weeks (an estimate), in the app, and in the module and `PROTOCOL.md` only if
     Foundry is to know the guest. In batch 17.

**Found while building Batch 10**

108. **e2e's first focus in alone part 17's picker, under load:** part 17 of `e2e/alone-e2e.mjs`,
     its deferred "as it opens, focus on the chip picked in its first row", can find focus on the
     Spend switch. `openPicker` takes the picker as ready once a look at it shows two levels, but
     the focus it reads was given as the picker opened, on the page's sheet from before Thorin's
     2nd-level slot reached it: one level, so no row of levels, where the switch takes focus. Seen
     under load in the plain, `MIDI=1` and `DND5E6=1` runs; `e2e/README.md` lists it among the known
     load races. Batch 10 saw it twice: in `timing-load-1`'s `MIDI=1` run and in the review's
     `timing-rv1-load` plain run. It passed in the area's four other load runs, `timing-load-2` and
     `timing-load-3` among them. The check could close and reopen the picker once the sheet with
     both levels is in, before its first look, so that the focus it reads is the one the picker gave
     with the rows there. Found in batch 10's load runs. In batch 16.

Items 109 and 110, a toast over the control that has focus and focus lost when a favorite's move
isn't made, are done, in [CHANGELOG.md](CHANGELOG.md)'s v0.59.0.

**Asked for on 2026-11-28, after the session of 2026-11-27**

Items 111 to 115, the session of 2026-11-27's feedback, are done, in
[CHANGELOG.md](CHANGELOG.md)'s v0.55.0.

**Found while building Batch 11**

Items 116 and 117, Midi-QOL's Place Template on an area cast from the app and its area damage after
the Gamemaster changes scenes, are done, in [CHANGELOG.md](CHANGELOG.md)'s v0.57.0.

118. **The module's stand-ins find no item for a chat card:** dnd5e always finds the item a card is
     of (`getAssociatedItem`, in its `module/documents/chat-message.mjs` under 5.3.3 and 6.0.5),
     whose name the module sends and the app labels the card by. The module's stand-ins give their
     messages none unless a harness or suite asks. The module's harnesses find none but
     `chat-rolls.mjs`, which calls `associateItems()` (`test/fvtt/dice-core.mjs`); the rest read
     cards with no item name, labeled by their flavor or title as they never are at the table
     (`chat6.mjs` asserts `name: null`). In the app's e2e, the suites that build their world with
     `foundryWorld()` (`e2e/world-030.mjs`) find one by its id on the actor, as `damagecard` and
     `feedback` do by a patch of their own; `gm` and `layout` give their messages one, and `midi`
     finds one as dnd5e does, through `associateItems()`. Any other suite, such as `rolls`, `uses`
     or `prompts`, finds none. Putting dnd5e's on every message means rerunning every harness and
     the whole e2e regress, adjusting any check that reads a card's label from its flavor or its
     item's name as null, and dropping the e2e's own patches. Found reviewing item 111. In batch 16.

Item 119, the picker saying nothing of who can't be ticked, is done, in
[CHANGELOG.md](CHANGELOG.md)'s v0.59.0.

120. **uses MIDI=1's Fireball check counts below 0 HP:** `e2e/uses-e2e.mjs`'s "Midi has the goblins
     save, and applies the damage" expects the goblin at its 40 HP (`foe()`) less all of Alice's
     nine d6 for Fireball at 4th level, with no floor. The Midi-QOL stand-in, like Foundry, stops at
     0 (`hp.value = Math.max(0, hp.value - amount)`, `WorkflowState_AllRollsComplete` in
     `test/fvtt/midi-fake.mjs`). So the check fails whenever the dice come to 41 or more, in 3.9% of
     runs, whatever the load. Batch 11's final pass did so with 41 ([6,5,3,3,5,4,5,5,5]); its rerun
     threw 34 and passed. `e2e/README.md` had called it a race of the check against the stand-in's
     damage, but probes at the check found the HP set 278–586 ms before the app marked the damage
     done, the workflow already ended; module 0.54.0 with the app before batch 11 fails the same way
     with the dice forced to sixes. The check could expect `Math.max(0, gobBefore - fireTotal)`,
     and, to keep the amount exact at 0, check that `midi.applied` since the cast is `fireTotal` for
     `tok-goblin` and half for `tok-hobgoblin`, naming both HPs in its message. `e2e/midi-e2e.mjs`'s
     "saved with 19 + 1, Thorin takes half…" has the same flaw for its 40-HP goblin shaman, should
     it fail its save under Fireball's 8d6 at 41 or more. Proof: with Fireball's d6 forced to sixes,
     the old check fails every time and the new one passes, with RETRY=0 under load; then unforced
     runs. No product change. Found in batch 11's final e2e pass; batch 15's transform pass saw it
     once more, with 41 ([5,6,5,6,2,4,6,6,1]), and passed in its next three. In batch 16.

**Asked for on 2026-11-29, after testing Bless in Foundry**

Items 121 and 122, the soft limit on the picker's targets and All first on the Spells tab, are done,
in [CHANGELOG.md](CHANGELOG.md)'s v0.56.0.

**Found while building Batch 12**

Item 123, the picker's chip rows and the arrow keys, is done, in [CHANGELOG.md](CHANGELOG.md)'s
v0.59.0.

Item 124, Midi-QOL's Requires Targets "in combat" past a count, read as Midi reads it, is done, in
[CHANGELOG.md](CHANGELOG.md)'s v0.57.0.

**Found while building Batch 13**

125. **The module harness's later-dice rows that cross a minute, under load:**
     `test/fvtt/later-dice.mjs` runs the module's clock at 100 times real time (`SCALE`), so its
     "What waits" row, an ask open across the use's minute and answered 58 seconds after it was
     asked, can find the ask expired before the answer lands on a loaded machine. In two of
     batch 13's full harness runs its `MIDI=1 LIBWRAPPER=1` run failed so ("never a timeout
     first", 22 of its 61), and in the full run after each it passed, 61 of 61. It failed so once
     more in batch 14's final checks, run while the whole e2e pass loaded the machine, and passed
     all of its 61 run again alone on the same commit and in the whole harness on a quiet machine.
     A clock the harness moves itself, or a smaller scale for the rows that cross a minute, would
     hold. Found building items 101 and 124. In batch 16.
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

134. **Wild Shape at 0 hit points under dnd5e 6's Auto-Apply Downed:** healed, the druid can stay
     Unconscious. Under dnd5e 6 with Auto-Apply Downed set to Always (its default is Never), a form
     dropped to 0 hit points in a fight is made Unconscious by dnd5e, as the form keeps the
     character's actor type, with dnd5e's mark (`flags.dnd5e.autoDowned`), by which dnd5e takes it
     off again as hit points rise above 0. The druid comes back at 0 hit points, as the 2024 Wild
     Shape keeps her own, and so Unconscious, as the rules have it. But where dnd5e's Unconscious
     reaches the form before the return reads its effects (dnd5e makes it unawaited, and the return
     reads them at once where there's no concentration to end first), the module can put it on her
     as a condition gained in form, without dnd5e's mark: healed, she then stays Unconscious until
     the Gamemaster takes it off her token. Since module 0.40.0. The module could carry the mark
     over with it, so that healing lifts it as it lifts dnd5e's own; v0.58's check 5 at the table
     would show it. Found building item 76. In no batch yet.
135. **A summoning's or a transformation's creature chosen at the Gamemaster's seat:** at a
     character's sheet in the app, the Gamemaster casts a summoning by Challenge Rating with no
     creature to choose (its bands read Creature, as before), and picks its creature in Foundry, as
     listing a summoning's creatures (`summonCreatures`) is the player's alone. Since batch 15 a
     transformation by Challenge Rating is the same: under dnd5e it's cast there with its form
     alone, its Creature row saying "You choose in Foundry from the card.", and the Gamemaster picks
     the creature in dnd5e's browser from the card's Transform; under Midi-QOL, which transforms the
     targets as it's cast, it has no Cast there and is used in Foundry. The picker could list them
     at the Gamemaster's seat as it does at the player's. Its Creature row's "Let your Gamemaster
     choose" and "Your Gamemaster chooses in Foundry." (`summon-creature-row.tsx`) would then need
     the Gamemaster's own words, as they don't follow the seat. Found building items 130 and 132. In
     batch 20.
136. **Tidy-ups found building item 130:** Wild Shape's list of Beasts keeps the latest ask's answer
     by a guard no test pins (`wild-shape/use-beasts.ts`), where the summoning's like guard is
     pinned (`use-summon-creatures.test.ts`); and words capitalized by hand outside the summoning
     (`description-link/utils.ts`, `end-turn.ts`, `move-words.ts`, `table-view.ts`, and a second
     helper, `capitalize`, in `favorites/utils.ts`) could use the shared `capitalized`
     (`src/utils/wild-shape-words.ts`). Found building item 130. In batch 16.

Item 137, Wild Shape's return clashing with dnd5e's own Prone where the beast was put to Sleep or
knocked Unconscious, which could lose the rest of the return, found building item 78, is done, in
[CHANGELOG.md](CHANGELOG.md)'s v0.58.0.

**Asked for on 2026-12-05**

139. **A setting that turns a spell's Cast off when no slot is left for it:** "the ability for a
     user to enable a setting to disable the cast action when no spell slots at that level are
     available", the owner asked, but not so as to stop "damage from concentration spells where the
     player can apply damage on meeting a condition in later rounds". Today a leveled spell with no
     slot left at its level or above is faded, "No slots left" (`action-entry/utils.ts`), but its
     attack, save, damage and Cast chips and the picker's Cast stay pressable, and the app's server
     refuses the cast before Foundry is asked: "Not cast at the table: you have no spell slots left
     for it" (`checkSlot`, `src/utils/requests/checks.ts`). One whose own level is empty but a
     higher one isn't is cast with the higher slot, preset. A switch keyed on being out of slots
     (`outOfSlots`) would leave alone the later damage made today without casting again: a spell's
     activity that spends no slot (Spirit Guardians' save in some of dnd5e's builds, and under
     dnd5e 6 the 2014 Moonbeam's and Call Lightning's saves), a summoned sphere's own features,
     Damage on its own with Spend off, and Send to the table off. But where dnd5e puts a spell's
     later damage only in activities that cast it, spending a slot (Moonbeam and Call Lightning
     under dnd5e 5, and their 2024 builds under dnd5e 6, among others), or marks a later round's own
     activity as spending one (dnd5e 6's 2014 Heat Metal's Scorch Object and Moonbeam's Move
     Moonbeam), turning the Cast off turns those off too: the row could keep its damage, rolled with
     nothing spent, while the character concentrates on the spell. Left to its planning: whose
     setting it is (each player's, in the sheet's settings, or the Gamemaster's, for the campaign),
     whether "at that level" turns off a spell whose own level is empty but a higher one isn't, and
     the Gamemaster's seat. Item 131 (batch 15) fades a feature's spell-slot way with none left too,
     by `featureSlotsOut`, not `outOfSlots`. In batch 21.

**Asked for on 2026-12-07**

Item 140, a public device's sign-in that asks who is signing in every time, is done, in
[CHANGELOG.md](CHANGELOG.md)'s v0.59.0.

**Found while building Batch 15**

Items 141 to 143, the theme's and Roll results' radio groups answering the arrow keys (by the
picker's one stop and arrows, now in `src/utils/arrows.ts`), cookbook's count of dishes within the
minute, and companionsaves' part 8 straight after part 7's card, under load, are done, in
[CHANGELOG.md](CHANGELOG.md)'s v0.59.0.

144. **A slot given back at a higher level:** a way that gives a spell slot back, such as Font of
     Magic's Regain Spell Slot (Sorcery Points into a slot of the 1st to the 5th), is used from the
     app at its own level, the 1st: the sheet names no slot for it (`spentSlotOf`, the module's
     `scripts/sheet-rolls.mjs`, names only a slot spent), and a use's slot is taken only where its
     activity spends one. Its row could say it regains a 1st-level slot or higher, and its picker
     ask the level, with no slot left needed, only slots of that level, and its Sorcery Points' cost
     by level shown; Midi-QOL's handling of it isn't read. The owner chose, on 2026-12-03, spent
     slots only for batch 15. Found planning item 131. In batch 21.

Items 145 and 146, a fixed spell level on anything but a spell naming the wrong slot, and
character-pane's Bardic Inspiration test under load, are done, in [CHANGELOG.md](CHANGELOG.md)'s
v0.59.0.

147. **The turn's toast over the sheet's row of tabs:** it starts just below the page's header
     (`turn-toast.tsx`), at 100001, as the roll toasts are, so from 1024 px it lies for its 5
     seconds, or 8 with Undo, over the companions' row of tabs where a character has companions,
     each companion's tab under it, and otherwise over the sheet's row of tabs; on a phone, over the
     top of the Combat pane, where End turn's heading takes focus and is half hidden; and at 768 px
     over "Next:" and the top of End turn. A tab reached by the keyboard meanwhile is under it. Item
     109 moves the roll toasts alone. Found planning item 109. In batch 19.
148. **Menus and popovers under the toasts:** seven are drawn at `z-50`, under the toasts' and the
     turn's toast's 100001 and the dice's 100000: the menu of a row, a roll, concentration and a
     description's link (`choice-menu.tsx`), the uses', hit points' and hit dice's popovers, Wild
     Shape's Return, the holdings', and a condition's tip; the notes' Move, at `z-50` too, opens in
     the journal's dialog, over the toasts. So one of the seven opened where a toast lies, by a
     click, a tap, a right-click or a long-press, or a condition's tip shown there on hover, is
     partly under it until the toast goes, or, for one that waits, until its × is pressed. Item 109
     moves the toasts only for one opened from the keyboard: below a row's whole menu, but below
     only the control with focus in the uses', hit points', hit dice's, Return's and holdings'
     popovers, dialogs whose lower part a toast can still lie over. The cog's settings and the Rolls
     popover are over them, at 100002. The owner chose, on 2026-12-03, to leave raising them to a
     later item. Found planning item 109. In batch 19.
149. **One switch, drawn five times:** the app's switches, a track and a knob, are each drawn where
     they're used: as a hidden checkbox (`peer sr-only`), Public device on Sign in
     (`src/app/login/public-device-switch.tsx`), the picker's Spend (`spend-switch.tsx`), the
     sheet's settings' four (`sheet-settings.tsx`) and Modify Damage's Maximum and Critical hit
     (`modify-damage.tsx`); and as a button, Engulf in Flames' (`enchant-switch.tsx`). The
     distribute dialog's and the recipient list's are radio and checkbox cards, not switches. One
     small shared switch component, or its track and knob alone, could draw them all, alike; nothing
     at the table would change, so long as each keeps what it does now with Enter, its name, its
     height and its disabled look. Found building item 140. In batch 16.
150. **The tray's words for a set creature chosen as a transformation's Form:** under dnd5e, the
     tray doesn't name it, where under Midi-QOL it does. `summons` part 11 casts its Shapes of the
     Pack as the Riding Horse at no one, and the tray reads "your Gamemaster transforms the targets
     from the card", without "into a Riding Horse". No suite casts it at a target, where it would
     read "your Gamemaster transforms Gorrak from the card". The app can't tell a transformation
     into set creatures from one by Challenge Rating, whose way's name, "Challenge Rating of 4 or
     lower", is no creature: the sheet's `transform` names no mode, and a companion's Polymorph, or
     a Cast row's, as a staff's, comes without `choosable`, as Shapes of the Pack does. The tray
     alone leaves it out: the module's card names it ("Chosen on Sending Stone: Riding Horse"). The
     module could send the mode, an addition to the protocol, for the tray to name a set creature,
     both where the picker asks (`transformPicks`) and where it asks nothing and the use is preset
     (`transformPresets`), a second path to the tray, where `transforms.integration.test.tsx`'s
     Shape of the Wolf, used with nothing to pick (item 151), now pins the words without "into a
     Wolf". Found building item 132. In batch 20.

Item 151, a transformation's request and tray words, pinned by the e2e alone, is done, in
[CHANGELOG.md](CHANGELOG.md)'s v0.59.0.

152. **A radio group's arrow keys with a modifier held:** `arrows` (`src/utils/arrows.ts`) reads
     only the key, never whether Alt, Ctrl or Meta is held, and keeps the key from doing anything
     else: Alt+Left or Alt+Right on a focused choice, Back and Forward in Chrome on Windows and
     Linux, moves the choice instead, and may keep the browser from going back. It's older than
     item 141, in the picker's rows and lists, Wild Shape's forms and Beasts and a summoning's
     creatures; since then the theme, in the site's header on every page but a character's and in a
     character's cog, and the cog's Roll results do the same. Not tried in a browser. `arrows` could
     leave a key with a modifier held alone. Found reviewing item 141. In batch 16.
153. **Show's All and Prepared, and the Actions layout, drawn as pressed buttons:** the Spells
     tab's Show (`spells-tab/shown-picker.tsx`) and the cog's Actions layout
     (`actions-layout/layout-picker.tsx`) are each a choice of one drawn as a group of buttons, the
     one chosen pressed, every button a Tab stop, with no arrow keys, where the theme and Roll
     results beside the layout are radio groups with one stop since item 141. By the owner's choice
     for item 123 on 2026-12-03, that a choice of one is a radio group, one Tab stop, the arrows
     choosing as they move, they could be too; `e2e/uses-e2e.mjs` checks All and Prepared as two Tab
     stops. Left out of item 141 by its plan: the owner's to say. Found planning item 141. In no
     batch yet.

**Found while building Batch 16**

154. **The switches' keys and names, not alike:** Spend and Public device turn with Enter as with
     Space, and Engulf in Flames, a button, with either; the sheet's settings' four don't, as
     nothing handles Enter there; and Modify damage's Maximum and Critical hit are named with their
     hint, "Critical hit Every die twice.", where the others' hints describe them, and Enter there
     rolls, as in any field of its form (read, not tried in a browser). Item 149 kept each as it
     was. They could turn alike, and be named alike. The owner's to say. Found planning item 149. In
     no batch yet.
155. **The module harness's fixed waits and clock races left after items 94 and 125:** the module's
     `test/fvtt/later-dice.mjs` runs the module on a clock a hundred times as fast (`SCALE`, `:57`),
     so an ask's minute is 600 ms of real time, and three of its rows don't stop that clock while
     they wait on the module. "Answers refused" (`:1295-1340`) makes twenty refusals and then two
     answers, the use's ask open throughout. The "computer threw" loop (`:1242-1258`) gives each ask
     5 seconds, 50 ms of real time, in which each case must see its ask and set Foundry's computer
     dice, and its "skipped" answer (`:1245`) come through a fetch. "Never asked while a typed use
     waits" (`:1104-1149`) awaits seven rolls and the Gamemaster's use, then `pass(20_000)`
     (`:1137`), all within its first ask's 600 ms. `test/fvtt/wildshape.mjs` waits a fixed real
     `settle(160)` after each of its three deletions by hand (`:1009`; `everyEnding`'s, `:1352`,
     with `:1365` and `:2116`; `:1534`) for the sweep that notes the ending. And seven harnesses ask
     whether the module fetches commands by counting the stand-in app's polls over a fixed 150 ms
     (`polling`: `coins.mjs:778`, `effects.mjs:292`, `favoriting.mjs:448`, `hitpoints.mjs:287`,
     `removals.mjs:531`, `transfers.mjs:486`, `wildshape.mjs:3002`), nineteen of their checks
     wanting a poll or two more. Each passes on a quiet machine and can fail on a loaded one: with
     each fetch 30 ms late, "Answers refused" fails "still waiting", its ask closed as expired, and
     with each 120 ms late the "skipped" close fails as expired. A run that fails so is run again by
     hand, and a run-for-run comparison of `npm test` can show a difference that isn't one. The
     later-dice rows could stop the clock short of the ask's end, or run it at real time, until the
     module has closed the ask, as item 125's four rows do with `stopAt`, `goOn` and `answerAt`; the
     wildshape rows could wait for the ending the sweep notes, as item 94's own row does (`:2443`);
     and the nineteen could wait for their polls, up to each harness's `until` of 4 seconds, while
     the nineteen that want none keep their 150 ms. Found sweeping for cleanup on 2026-12-09. In
     batch 16.
156. **The e2e's races and fixed waits:** manualdice's wait for the hello after its switch is saved
     (`e2e/manualdice-e2e.mjs:353`) timed out once, and e2e/README.md's known race puts it down to a
     hello resent from before the tick finishing after the new one. That can't happen: the module
     posts one event at a time and awaits each (its `scripts/transport.mjs:478-523`), and the
     suite's wrapper records a hello (`manualdice-e2e.mjs:101`) before the module's fetch of it
     returns, so `hello()` reads the hello sent last. Its cause isn't known, and the suite logs
     nothing that would show it. transfers waits a fixed 1.5 s after the hello's answer
     (`transfers-e2e.mjs:296`), then counts a fetch for commands begun within 3 s of it
     (`:299-301`): under `DND5E6=1` and load none had begun by 1.5 s and none had been told to wait
     60 s, the module slow, not held (e2e/README.md:202-205), and the check failed short of the 3 s
     it names. Five suites read a long-press's menu once, 750 ms after the finger goes down, where
     the page opens it from its own 500 ms timer (`LONG_PRESS`,
     `src/features/rolling/constants.ts:5`): `sheet-e2e.mjs:211-214`, `favorites-e2e.mjs:500-503`
     and the `longPress` helpers of attacks (`:537-546`), links (`:845-855`) and rolling
     (`:407-416`), where removals and givetake wait for theirs (`removals-e2e.mjs:307`,
     `givetake-e2e.mjs:355`). sheet checks, 800 ms after the chat shows, only that some chat read is
     saved (`sheet-e2e.mjs:264-266`), which the page's first visit saved already, the epoch for an
     empty chat (`src/features/table/hooks/use-chat-read.ts:6`, `:40-46`): the check passes whether
     or not opening the chat saves anything. step1 waits on a function that is true at once
     (`step1-e2e.mjs:370`), which waits for nothing. And seven suites that import `world-030.mjs`
     keep their own copy of its `capital` (such as `alone-e2e.mjs:108`), quiet its own `same`
     (`quiet-e2e.mjs:81`), and uses declares its `same` at `:1241`, far below its other helpers. A
     race or a fixed wait fails a pass under load on the check, not on the app, or spends time for
     nothing, and a check true from the start proves nothing. manualdice's wait could log what it
     saw when it times out; transfers could wait up to the 3 s it names; each menu could be waited
     for, with a bound, and sheet's check could read the click's own save, waited for; the no-op
     could go, and the suites import the shared helpers. Found sweeping for cleanup on 2026-12-09.
     In batch 16.
157. **The dnd5e release tags typed by hand outside test/pins.env:** the module's `test/pins.env`
     pins dnd5e's two releases by tag (`:5`, `:7`), and `test/dnd5e.sh` fetches each into
     `.cache/dnd5e/<tag>`, but three readers of that folder type the tags themselves:
     `test/harness-all.sh:10`, whose check that dnd5e is there `test/run.sh` makes too;
     `test/fvtt/paths.mjs:11` and `:13`, the `DND5E5` and `DND5E6` that 42 of the harness's
     scripts import, as do 18 of the app's e2e files through `e2e/fvtt`; and the app's
     `e2e/env.sh:23`, in `module_ready`. So a pin moved in `pins.env` alone, as the module's
     test/README.md ("Moving a pin") and CLAUDE.md say it is, has `npm run test:setup` fetch the
     new release while the old one stays in `.cache`: the checks pass on it, and every harness and
     e2e suite loads the old dnd5e, with nothing to say so. Each reader could take the tags from
     `pins.env`: the two shell scripts by sourcing it, as `dnd5e.sh` and `old-module.sh` do (env.sh
     in a subshell, so that its names stay out of the scripts that source env.sh), and `paths.mjs`
     by reading its `KEY=value` lines beside it. Found sweeping for cleanup on 2026-12-09. In
     batch 16.
158. **The module's small rules kept in several copies:** five small rules are written more than
     once in the module's `scripts/`. dnd5e's generation: `dnd5eGeneration()`
     (`dnd5e-generation.mjs:16`) has five importers, while seven scripts parse `game.system.version`
     by hand, three ways (`sheet-rolls.mjs:1209`, `command-texts.mjs:75`,
     `sheet-effect-dice.mjs:126`, `later-dice.mjs:286`, `chat-data.mjs:828`,
     `foundry-settings.mjs:263`, and `wild-shape.mjs:812`, by `startsWith("6")`). `isObject`,
     exported by `command-checks.mjs:114`, has private copies at `journals.mjs:1332` and
     `tidy-journal.mjs:446`, and `command-summon.mjs:272` spells it out. `isCreature` is there
     twice, word for word (`command-summon.mjs:289`, `command-transform.mjs:172`). `midiAverages` is
     there twice (`later-dice.mjs:651`, `command-uses.mjs:1479`), the second without the first's
     check that Midi-QOL is active. And an error's text,
     `(err instanceof Error) ? err.message : String(err)`, is five functions named `messageOf`
     (`command-transfers.mjs:990` exported for command-coins) and twelve inline sites in the
     commands' layer. Every copy answers alike today, but a rule changed in one stays as it was in
     the rest, as the generation's three spellings and `midiAverages`' check already show. Each
     could be kept once, no higher than its lowest reader, and imported, with no script moving
     between layers: `dnd5eGeneration` everywhere, reading `game.system?.version` as three of the
     seven do; `isObject` from command-checks; one `isCreature`, exported by command-transform; one
     `midiAverages`, exported by later-dice; and an error's text beside `failedResult` in
     `command-rolls.mjs`. `sheet-slim.mjs:334`'s `isObject`, kept so that the script imports
     nothing, and `dice-plan.mjs`'s and `transport.mjs`'s error texts, below the commands' layer,
     could stay as they are. Found sweeping for cleanup on 2026-12-09. In batch 16.
159. **The app's unused exports, a dead test helper and copies of small helpers:** fourteen exports
     are read only in their own file: `HelpPart` (`src/features/help/types.ts:11`), `plainRollOf`
     (`dice-tray/utils.ts:56`), `RESTORE_REASONS` (`tray-words.ts:67`), `poolLabel` and `levelLabel`
     (`use-picker/utils.ts:786`, `:794`), `isTurnOf` (`table/utils/combat.ts:72`),
     `SheetTransformLabel` and `DiceAskTerm` (`src/types/sending-stone.ts:1023`, `:2010`),
     `ABILITY_KEY` (`src/utils/game-names.ts:13`), `tidyTitle` (`src/utils/notes/tidy.ts:19`), and
     `LONGEST_TEXT`, `inventorySchema`, `rollSchema` and `combatantSchema`
     (`src/schemas/sending-stone.ts:162`, `:918`, `:1601`, `:2497`). The test kit's `markup`
     (`src/utils/test-utils.ts:209-210`) is called by nothing, and `normalizeIds` (`:147-165`) is
     read only by it and its own test. `src/types/table.ts:654` declares a second `SaveOutcome`, the
     same as `src/types/sending-stone.ts:2224`'s. Small helpers are written more than once: `listed`
     (`src/utils/roll-reasons.ts:5-9`, which doesn't read it) again as `joinedAnd`
     (`feature-words.ts:263-266`), `namesOf` (`cookbook-dish-list/utils.ts:45-48`) and inline in
     `hit-dice/utils.ts:84-87`; `ordinal` (`src/utils/action-groups.ts:297-299`, right up to 20)
     beside Wild Shape's words' own (`wild-shape-words.ts:95-101`); `initials`
     (`src/utils/initials.ts:10-18`) beside sheet-tiles' (`sheet-tiles/utils.ts:20-27`) and
     `initialsOf` (`campaign-order.ts:97-106`); `formatModifier` by hand in `attackWords`
     (`wild-shape-words.ts:231-237`); `pause` in the commands route (`route.ts:309-319`) and
     `src/utils/lifecycle.ts:193-203`; `isTaken` in `src/db/characters.ts:144-146`,
     `cookbook.ts:148-150` and `notes.ts:346-348`; `pick` and `classesOf` in
     `src/lib/note-html.ts:124-132` and `sheet-html.ts:201-203` and `:254-258`; and `rethrown`
     (`local-rolls.ts:286-290`) as `tray-words.ts`' `thrownAgain` (`:639-643`). Engulf in Flames'
     test reads the switch's `aria-checked` and never its track
     (`enchantments.integration.test.tsx:343`, `:356`), so a track drawn the wrong way passes. And
     `use-sheet-roller.ts:165` and `:390` give their `sonarjs/cognitive-complexity` suppressions the
     reason "held: v0.44 item 1 rewrites it", where that item, typed dice for every roll an item
     makes, shipped in v0.44.0 and left both functions over the rule's 15. Dead code is read and
     kept for nothing, copies drift apart, and a reason that isn't true hides the real one. The
     exports could be dropped, the dead helper deleted, one copy of each helper kept where all its
     readers can reach it, the track pinned and the reasons reworded. Found sweeping for cleanup
     on 2026-12-09. In batch 16.
160. **The app's config and packages:** no `.prettierignore` leaves out the e2e's `.mjs`, which
     ESLint leaves out (`eslint.config.mjs:477-478`) and which are written in another style, so
     `prettier --check` on the repo warns on them. Tailwind reads every file of the checkout for
     class names (`src/app/globals.css:1` names no source), `docs/` and the Markdown too: the built
     CSS holds `left-[1.125rem]`, which only `docs/plans/batch-16/tidy.md` names. `next.config.ts`
     allows images from `lh3.googleusercontent.com` (`:34-43`), and nothing uses `next/image`;
     `tsconfig.json`'s `@/prisma/*` (`:23`) is imported by nothing. Twelve packages are neither
     imported nor run: `@hookform/resolvers`, `@vercel/analytics`, `@vercel/speed-insights`,
     `lodash` and `react-hook-form` (`package.json:30`, `:35`, `:36`, `:39`, `:45`), and
     `@types/js-cookie`, `@types/lodash`, `eslint-config-prettier`, `lint-staged`,
     `node-mocks-http`, `tailwind-scrollbar` and `ts-jest` (`:58`, `:59`, `:68`, `:83`, `:84`,
     `:88`, `:90`), with lint-staged's block (`:95-97`) and no git hook to run it. `db:seed` (`:9`)
     runs a `prisma/seed.ts` that isn't there, and `vercel-build:seed` (`:25`) runs `db:seed`; `dev`
     (`:10`) passes `--turbopack`, Next 16's default. Each is read, installed or scanned for
     nothing, and says the app uses what it doesn't. A `.prettierignore` could leave out the e2e's
     scripts and Tailwind's sources `docs/` and the Markdown; the image host, the alias, the twelve
     packages, the two scripts and the flag could go, the lockfile regenerated by npm and `npm ci`
     run in every checkout after. Found sweeping for cleanup on 2026-12-09. In batch 16.
161. **module.zip ships the contributors' CLAUDE.md:** the module's
     `.github/workflows/release.yml:40-42` zips its whole tree less what it lists, `.git`,
     `.github`, `tools`, `test`, the package files, `node_modules` and `.cache` among them, the
     harness and its package files named as development tools (`:39`). CLAUDE.md, the rules for
     changing the module, isn't listed, so every release's module.zip, and every install, has it
     beside module.json. Foundry reads none of it, a Gamemaster has no use for it, and it goes stale
     as a release ages. `CLAUDE.md` could join the `-x` list, the comment naming it a development
     tool too. Found sweeping for cleanup on 2026-12-09. In batch 16.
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

## v1.0

The major release of the app and the module, once the work planned before it is done and the
latest release candidate holds up at the table, before work starts on v1.x.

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
4. **default.env's session lifetime** (item 87 before v1.0, moved on 2026-11-27, on the owner's
   word): its note says a session lasts 7 days unless `AUTH_MAX_AGE` says otherwise, with 604800 as
   its example; `src/auth.ts` has made it 30 days since 81a8278 (now `src/auth-session.ts`). The
   note could say 30 days, with 2592000. Found planning item 62. In batch 16, on the owner's word
   (2026-12-09).
5. **A session in daily use is likely to end 30 days after its cookie was last set** (item 88 before
   v1.0, moved on 2026-11-27, on the owner's word): Better Auth pushes a session's end back once a
   day, on whichever read of it comes first. After a day away that is usually a page opened afresh,
   a Server Component, which can't set a cookie (Next allows that only in a Server Action or Route
   Handler; Better Auth's `nextCookies` skips the push-back only for a client navigation's RSC
   request, and swallows the error). So the new end is written to the database, the browser keeps
   the old cookie and its Max-Age, and the table's polls, finding the session fresh, never set it
   again. Read from Better Auth 1.7.7's `api/routes/session.mjs:198-214` and
   `integrations/next-js.mjs:67-69, 91-95`, not tried. It was so before item 62; since it, a Server
   Action no longer pushes the end back either (its read passes `disableRefresh`), and the table's
   polls still do. Found planning item 62.
6. **The quick wins, fewer database calls without a new service** (item 105 before v1.0, moved on
   2026-11-27, on the owner's word): the owner's figure is 400k to 1M Prisma Postgres operations for
   a 4-hour session of six. Today's code, measured live against the stand-in Foundry with the real
   module and projected to 4 hours, makes 207k Prisma calls light and 337k to 367k heavy (five
   players' tables and the Gamemaster's seat page open all session, a party sheet for an hour; light
   is 20 rolls a player and one group request an hour, heavy 120 and 10). Of those, about 177k at
   either profile are asking for news while nothing happens: 77k is the module's wait for commands,
   held open by the app while it checks the database every second, and 99k the pages' polls that
   find nothing new. Real play, with about one more change a roll (attack and damage cards, uses
   spent), combat, more follow reads, and at heavy extra phones, long waits and presence marks from
   several running copies of the app, is estimated at about 245k light and 415k to 580k heavy. The
   owner's figures fit code from before v0.48, whose real play projects to about 370k light and 540k
   to 740k heavy. Before this is planned, the owner baselines a real session at the table on Friday
   2026-11-27: the Prisma console's count for it against its projection. That can also settle
   whether Prisma bills SQL statements (about 1.29 a Prisma call, measured) or Prisma calls, as the
   app has been on the database's pooler since v0.55.0's work went live (through Accelerate a
   Prisma call was one operation), but only if the app counts its own calls, which it doesn't today;
   without that count, Friday may only narrow it. The changes take light from 207k to 68k, and heavy
   from 337k (367k at most) to 165k (187k at most), projected; in real play about 100k light and
   233k heavy, the heavy figure before extra phones and long waits. Each change below gives its
   saving on top of those before it (light / heavy, projected), then its cost to players:
   - The session cookie cache at 15 minutes, not 60 s (`AUTH_CACHE_MAX_AGE=900`, an environment
     variable read in `src/auth-session.ts`): 2.8k / 2.8k; a session ended elsewhere still reads
     pages for up to 15 minutes, loosening v0.50's sign-in checks (owner's call).
   - The module's wait checking the database in one SQL statement (`claimAll` and `holdForCommands`,
     `src/app/api/bridge/commands/route.ts`): 60.7k / 62.2k; none to players, but the statement must
     skip commands this game can't take, or while one waits (up to 30 s) every check costs what it
     does today.
   - That check every 2 s, not every second (`COMMANDS_CHECK_EVERY`, now 1000 ms, in
     `src/constants/sending-stone.ts`): 7.2k / 7.2k; a roll reaches Foundry half a second later on
     average, a second at worst.
   - The module's secret check remembered 60 s by each running copy of the app (`findEventCampaign`,
     `src/db/campaigns.ts`): 2.3k / 8.5k; a changed secret still works for up to 60 s.
   - The module's heartbeat every 5 minutes, not 30 s, while the game is fetching, gated on the
     app's `features` (`HEARTBEAT_AFTER`, the module's `scripts/heartbeat.mjs`): 0.5k / 0.5k; an app
     deployed mid-session is noticed within 5 minutes, not 30 s.
   - Table status and the Gamemaster's recent rolls in one SQL statement (`getCampaignStatus`,
     `src/db/table.ts`): 24.0k / 24.0k; none.
   - The seat remembered 60 s by each running copy (`getPlayerSeat` and `getGmSeat`,
     `src/db/seats.ts`): 27.8k / 31.7k; a removed player still sees the table for up to 60 s
     (owner's call), and another device's typed-dice switch and chat-read mark show up to 60 s late.
   - The page's open mark and the players' present mark written less often (`TABLE_SEEN_EVERY` from
     5 s to 30 s, `OPEN_WITHIN` from 15 s to 75 s and `PLAYERS_SEEN_EVERY` from 30 s to 60 s, in
     `src/constants/sending-stone.ts`), and the table marked closed as the page closes
     (`pagehide`): 9.4k / 9.4k; Midi-QOL's saves and the dice asked of a player typing theirs wait
     up to their full 60 s (`MIDI_PROMPT_WAIT`, the module's `scripts/midi-prompts.mjs`;
     `DICE_ASK_WAIT`, `scripts/later-dice.mjs`), not about 15, for a page closed without that mark.
   - The chat-read mark (`markChatReadUpTo`, `src/app/characters/actions.ts`) on the cookie cache
     and written at most every 15 s a page: 3.6k / 22.6k; another device's unread count lags up to
     15 s, and the mark leaves v0.50's rule that every Server Action checks the session against the
     database (`requireCheckedUser`, `src/lib/session.ts`; owner's call).
   - The 24-hour prune of a seat's rows every 10 minutes, not on every send (`holdCommand`,
     `src/db/commands.ts`): 0.4k / 2.6k; none.
   - A followed roll, checked every second (`follow`, `src/utils/lifecycle.ts`), backing off to
     every 2 s after 5 s and every 5 s after 30 s: nothing at either profile but about 7k in heavy
     real play; a roll that waits long shows its result up to 5 s late.
   - The party poll reading the group's access once (`access`, `src/db/party.ts`, now read by
     `getPartyStatus` and `getGroupView`): 0.1k / 0.5k; none.
   - The companion and notes panes each read in one statement with the seat remembered, and the
     recipe card checking for a change before it reads its view (`getCompanionStatus`,
     `src/db/companions.ts`; `notesResponse`, `src/lib/routes/notes-routes.ts`;
     `cookbookViewResponse`, `src/lib/routes/cookbook-routes.ts`): from about 82 calls a minute open
     (measured), 62 and 16 (read from the code), to a projected 22, 22 and 4, outside the profiles;
     none.
   - Card edits that change nothing the app shows: making a use or an attack, and then rolling its
     damage, each set a flag on its card (`storeUse` and `runDamageCommand`, the module's
     `scripts/command-uses.mjs`), sent as `chat.message.updated` (`onUpdateMessage`,
     `scripts/chat.mjs`) though the message sent reads neither flag, and each bumps the campaign's
     version (`applyCampaignEvent`, `src/db/campaign-events.ts`), so every open page reads its table
     again: about 45 calls an edit in all today. The module could leave them out, or the app skip
     the bump for a message equal to the one it holds (`changeMessage`, the same file) with no
     module release. Not measured: the rolls measured were saves, which edit no card. Read from the
     code, not tried.

   Raw SQL beside Prisma for the two single statements is the owner's call too. About one to two
   weeks, in the app alone but for the heartbeat and a module-side cure for card edits, each with
   its `PROTOCOL.md` entry, in a later module release. Item 106 comes after it.

## v2.0

1. **dnd5e system 6.x support.** Much already runs on dnd5e 6.0.5: critical damage, moving items,
   typed dice, removing items and party sheets. A known gap: the Gamemaster's "ask the table" save
   and check cards aren't read under dnd5e 6. If dnd5e 6 becomes the stable release sooner, this
   may move up.
2. **Dishes under dnd5e 6:** the Magical Recipe Book's dishes, which need dnd5e 5 for now.

## Known limits

- When typing in dice, damage's dice an effect adds, such as Divine Favor's, are asked for among the
  damage's own dice, unnamed, with no Skip.
- When typing in dice, a die bonus no effect explains, typed into the character in Foundry, or a
  bonus the table narrates without applying it, is rolled by Foundry, or added with Modify Roll.
- When typing in dice, an effect's die on only some kinds of attack (melee or ranged, weapon or
  spell) is rolled by Foundry; Bless's and Bane's are on every attack.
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
- An exploding die typed in still has Foundry throw its extra die under dnd5e 6, or with a module
  before 0.44.0: with 0.44.0 under dnd5e 5, its player is asked for it.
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
- Under Midi-QOL, the card of an area cast from the app while Midi's Auto Target is on has no Place
  Template button: the Gamemaster draws the area by hand to see it. Auto Target is read as the area
  is cast: turned on after, the card keeps its button, and pressing it before the damage has Midi
  target whoever is in the template.
- Under Midi-QOL with Auto Target off, its default, the damage of an area that isn't an attack can't
  be rolled from the app while the Gamemaster views another scene, or another level than one of its
  targets', unless Allow targets off your screen is on; then Midi applies it only to those their
  screen shows, and the rest are applied from the card.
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
  the cast ("a target can’t be picked, or there are too many"). With a module before 0.57.0, in a
  fight Sending Stone looks only at the encounter the Gamemaster has up, where Midi looks at every
  encounter on the scene they view and every one linked to no scene: a creature only in another of
  those is let through, and Midi refuses the cast after its card is made ("your Gamemaster’s game
  stopped it").
- With a module before 0.56.0, the picker stops at as many targets as a spell or feature takes, and
  a spell that takes one is a tap at every level, though Foundry takes more.
- A feature or item that takes one target, but for a spell an item casts, and a spell that takes one
  at its own level, is a single tap: it can't be used at two from the app, though Foundry takes
  more.
- Moving several items at once isn't planned unless it's asked for.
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
- A transformation's creature is chosen in the app at the player's own seat alone. At the
  Gamemaster's seat, at a companion's pane and from an item, one by Challenge Rating is cast with
  its form alone, the Gamemaster choosing the creature from the card, and Midi-QOL's own by
  Challenge Rating is used in Foundry (item 135).
- Midi-QOL's own transformation on its user alone is cast at the character's token, and refused
  where the Gamemaster's Foundry doesn't show that token, or there's none.
- Under dnd5e, the tray doesn't name a set creature chosen as a transformation's Form (item 150).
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
- A constant companion with tokens on several scenes uses one, on the active scene first; its other
  tokens show as companions of their own only where they would anyway.
- An NPC and dnd5e's copy of it for a summon, both marked for a character, are two constant
  companions: a token of the copy goes to the copy first, its linked token before any unlinked one,
  whatever the scene; the NPC takes a token of its own or an unlinked token of the copy, else shows
  without one; every linked token of a linked copy is that one copy.
- A mark of dnd5e's linked copy isn't shown in the app while a linked token of that copy is another
  constant companion's; its row on the Companions tab says whose that token is.
- Constant companions need Sending Stone 0.54.0 in Foundry, under D&D Fifth Edition.
- Damage on its own from a spell an item casts, such as a wand's Magic Missile, isn't offered: Cast
  it for its damage.
- Damage on its own never spends the action itself, and with Spend off it counts nothing.
- Damage rolled with no attack asks whether to spend its spell slot, uses or charges only with
  "Damage on its own" on (in the cog; off on each device until it's turned on). Off, a spell's,
  potion's or feature's damage or healing chip that the game uses casts or uses it in Foundry,
  spending as a use does, without asking; an attack's damage is rolled in the app alone. On, a save
  spell's damage chip rolls its damage only: cast it with its save chip or Use.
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
- A way that gives a spell slot back, such as Font of Magic's Regain Spell Slot, is used from the
  app at its own level: use it in Foundry for a higher one (item 144).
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
  at about 1296 to 1435 px a click's toast lies over the first favorite of the second list for its 4
  seconds.
- On a screen too short for a toast below the control with keyboard focus, as a phone turned
  sideways, the toasts stay over it.
- The turn's toast, below the header, doesn't move for focus (item 147).
- Where the window crosses the width at which the favorites take a column of their own (about 1436
  px with Combat and Chat beside), they're drawn anew, beside the tab or at its top, and keyboard
  focus on one goes to the page.
- Dishes from the Magical Recipe Book need dnd5e 5 for now (dnd5e 6 is planned for v2.0).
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
