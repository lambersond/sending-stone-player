import type { HelpSection } from './types'

// Help's words (ROADMAP item 12): the owner's final text, the draft text of the Help panel's brief
// unchanged, and the "In this game" box's rows as the brief has them. `{name}` is the character's.

/** The panel's title, and the header's Help button's name. */
export const HELP_TITLE = 'Help'

/** Under the title: the player's, and at the Gamemaster's seat what Help is there (H3 B). */
export const HELP_SUBTITLE = {
  player: 'Playing from Sending Stone',
  gm: 'What your player sees',
} as const

/** Help's entry in the settings menu's Help group, first (H1 B). */
export const HOW_TO_USE = 'How to use Sending Stone'

/** The row of chips, each going to a section (D1), and what's said above it. */
export const GO_TO = { label: 'Go to a section', caption: 'Go to' } as const

/** At the Gamemaster's seat only, above the box (H3 B). */
export const GM_NOTE =
  'At your player’s sheet. This is the help your player sees. Here, you roll as {name}, and your rolls are marked GM; the box below says where they go. You can send and remove their items, and add, remove and give their coins too. Ending their turn, favorites, Prepare, effects, Wild Shape, hit points and typing in dice are your player’s alone, from their own page.'

/**
 * The ten sections (H4 B), each part a bold lead and what follows it, which carries its own
 * punctuation. "Dice an item rolls later" is the campaign's module's alone (`later`, H6 B), and
 * restoring a use too, from module 0.58.0 (`restore`), and "Areas.", from module 0.61.0 (`area`).
 */
export const HELP_SECTIONS: HelpSection[] = [
  {
    id: 'rolling',
    title: 'Rolling',
    parts: [
      {
        lead: 'Checks and saves.',
        text: ' Tap an ability, a saving throw or a skill on the Character tab to roll it, and Initiative and Death saves the same way. It rolls with the advantage or disadvantage your conditions and features give.',
      },
      {
        lead: 'Attacks.',
        text: ' Your attacks are on the Actions tab, and on the Spells, Inventory and Features tabs too. Tap an attack’s bonus, such as +5. Where your Gamemaster’s game makes your attacks, you first choose a spell slot or ammunition where there’s a choice, then tap who you attack, or No target. Only those in the encounter can be picked, so out of one there’s no one to tap. The attack is made there, with the same dice.',
      },
      {
        lead: 'Damage.',
        text: ' When the game waits for your damage, Roll damage shows with the attack’s result, in its toast or in the banner at the foot of the sheet: tap it. Tap a damage or healing number on its own to roll just that. Where your Gamemaster’s game casts your spells and uses your features and items, the number casts or uses it instead, unless its row has an attack bonus, or Cast or Use, beside it, or Damage on its own is on in Settings.',
      },
      {
        lead: 'Spells and features.',
        text: ' Tap a spell’s saving throw, such as DEX 14, to cast it: the game asks its targets for their saves. After a use, a line under its row says what came of it, with Roll damage or Roll healing while that’s still yours to roll; it stays until you use something else or close it. A spell or feature that rolls nothing, such as Bless, has a button that uses it. Where a feature can be used more than one way, such as Wild Companion, its button uses the way that spends a use; the others are listed beneath it. A way that spends a spell slot says which, and where Foundry lets it spend a higher one, Use asks which. On the Spells tab, and in Spell slots at the top of the Actions tab, tap a filled spell slot dot to spend it, or a hollow one to get it back; it asks first. While you concentrate on a spell, up to two rolls it can make again for nothing stay under its row. Damage again rolls its damage alone, asking nobody to save, for your Gamemaster to apply. A spell that needs no concentration keeps its later rolls only until you use something else.',
      },
      {
        text: 'Hold a spell’s, feature’s or item’s row or its button, such as Use or Cast, or right-click either, to restore a use it spent. A summoning whose creature isn’t in Foundry, a transformation into one creature, or any spell Sending Stone can’t use itself, such as one another module adds (Sending Stone 0.61.0 or later), has a button too: your Gamemaster finishes it in Foundry from its card. A transformation such as Polymorph, where it has Cast, is cast from here too: choose its form and, by Challenge Rating, its creature, and your Gamemaster transforms them from the card, or under Midi-QOL the game as it’s cast.',
        gm: 'Hold a spell’s, feature’s or item’s row or its button, such as Use or Cast, or right-click either, to restore a use it spent. A summoning whose creature isn’t in Foundry, a transformation into one creature, or any spell Sending Stone can’t use itself, such as one another module adds (Sending Stone 0.61.0 or later), has a button too: you finish it in Foundry from its card. A transformation such as Polymorph, where it has Cast, is cast from here too: choose its form and, by Challenge Rating, its creature (Sending Stone 0.61.0 or later; before it, in Foundry), and you transform them from the card, or under Midi-QOL the game as it’s cast.',
        restore: true,
      },
      {
        lead: 'Areas.',
        text: ' Where your Gamemaster’s game makes a spell or feature with an area, such as Fireball, at those you tick, your Gamemaster can place the area in Foundry from its card and see which of them it catches. The damage goes to those you ticked; your Gamemaster puts right by hand anyone it shows was missed or caught by mistake.',
        gm: ' Where your game makes a spell or feature with an area, such as Fireball, at those your player ticks, you can place the area in Foundry from its card and see which of them it catches. The damage goes to those they ticked; you put right by hand anyone it shows was missed or caught by mistake.',
        area: true,
      },
      {
        lead: 'Hit dice.',
        text: ' On the Character tab, Use in the Hit dice tile spends one die and gives you back hit points. Hold Use to spend several at once. You can’t spend one at full hit points, or with none left.',
      },
      {
        lead: 'What the game asks.',
        text: ' When your Gamemaster’s game asks you for a save, such as a concentration save, it waits at the top of the sheet. Tap it to roll. One Midi-QOL asks, which may be a check too, shows how long you have: roll it in time, or it’s rolled for you in Foundry.',
      },
      {
        lead: 'Where your roll went.',
        text: ' Each roll says what it came to, and whether it was made in your Gamemaster’s game. “Only you see this roll” means it stayed here.',
      },
      {
        lead: 'Companions and conditions.',
        text: ' A companion has its own tab above the sheet: roll for it there. Tap a condition to read its rules.',
      },
      {
        lead: 'Companions elsewhere.',
        text: ' A companion on another scene in your Gamemaster’s game says so on its tab and its sheet. You can still roll for it, but an attack may need your Gamemaster to view its target.',
        away: true,
      },
      {
        lead: 'Constant companions.',
        text: ' A companion your Gamemaster keeps beside your character, such as a Steel Defender, has a pin on its tab and shows whether or not it’s on a scene. While it isn’t on a scene, a dashed ring marks it, its attacks and spells go without a target, its initiative isn’t rolled into a fight, and it isn’t asked a save your Gamemaster asks of the tokens on a scene; it’s still asked its concentration saves, as Foundry asks them.',
        constant: true,
      },
    ],
  },
  {
    id: 'hold',
    title: 'Hold for more',
    parts: [
      {
        text: 'Hold a button for half a second to see more ways to use it. With a mouse, right-click it. With a keyboard, press the menu key or Shift+F10. Escape, or a tap anywhere else, closes the menu. The Combat tab is different: see below.',
      },
      {
        lead: 'Checks, saves and attacks.',
        text: ' Roll with advantage, Roll with disadvantage, or Modify roll…, to add dice or a number first, such as Bless’s +1d4. A save the game asks has them too, except one Midi-QOL asks, which takes a tap.',
      },
      {
        lead: 'Damage and healing.',
        text: ' Roll critical damage, Roll maximum damage, or Modify damage…, to add dice or change a die’s size first. Healing has Roll maximum healing and Modify healing…. On a spell or feature your Gamemaster’s game casts or uses for you, they begin Cast with or Use with instead, such as Cast with maximum damage, unless its damage is still yours to roll. Only what the game takes is offered.',
      },
      {
        lead: 'Hit dice.',
        text: ' Hold Use to choose how many to spend of each size, up to 20 in all, and see what they give back.',
      },
      {
        lead: 'A row, such as an item, a spell, a feature or an effect',
        text: ': Add to favorites or Remove from favorites; for a spell, Prepare or Unprepare; for an item, Send to… and Remove…; for one of your own effects, Turn off or Turn on, and Delete…. Among your favorites, Move up and Move down put them in order: a skill or a tool has them after its ways to roll, and spell slots when you hold their name. Each is there only where your Gamemaster’s game takes it.',
      },
      {
        lead: 'The Combat tab.',
        text: ' Press and hold to end your turn: hold the tab for a second with a finger, a pen or the mouse’s main button. A right-click or the keyboard just opens the tab; use End turn there instead. See Combat.',
      },
      {
        lead: 'A description’s links',
        text: ', such as a saving throw it names, open their menu with a tap: roll it yourself, or Ask the table, where your Gamemaster’s game takes it. Dice there that are the same as the row’s own button, where that casts the spell or uses the feature or item, ask first: cast or use it, or roll the dice alone. While you concentrate on that spell, they roll at once and spend nothing, asking only which kind of damage where you choose it. The text of a cantrip or a feature may say fewer dice than its button once you’ve leveled up; its button’s are rolled instead.',
      },
    ],
  },
  {
    id: 'tray',
    title: 'Dice tray',
    parts: [
      {
        text: 'For a roll your Gamemaster asks for that isn’t on your sheet. Open the Chat tab (on a wide screen, Chat beside the sheet) and tap Roll dice under the chat. Tap a die to add one, from d4 to d100. Use − and + to change how many, and set a number to add. Then tap Roll. Clear empties the tray; otherwise your dice stay for the next roll. Where your Gamemaster’s game takes it, the roll is made there too, as your character, and its card comes into the chat.',
      },
    ],
  },
  {
    id: 'typing',
    title: 'Typing in your own dice',
    parts: [
      {
        lead: 'Turning it on.',
        text: ' Your Gamemaster allows it in Foundry (Allow Players to enter dice results manually, with the Manual Dice module on) and gives your Foundry player Make Manual Rolls. Then turn on Enter dice results manually in Settings. It’s kept for you on every device.',
      },
      {
        lead: 'The dice dialog.',
        text: ' Each roll you make asks for its dice in a dialog marked Manual Dice. Type each die into its box with the keypad: Next die moves on, and Delete takes a digit back. The total shows as you go. Done keeps the roll; Cancel makes none.',
      },
      {
        lead: 'Dice your effects add.',
        text: ' In some games, the dialog also asks for a die one of your effects adds, such as Bless’s d4, after your own. Type it in, or Skip it and the game rolls it. Where the dialog doesn’t ask, the game rolls those dice itself. The In this game box at the top says which.',
      },
      {
        lead: 'A die you may add.',
        text: ' In some games, a die you’ve been given, such as Bardic Inspiration’s, waits beside Done. Add it if your Gamemaster says the roll fails; otherwise Leave out.',
      },
      {
        lead: 'Rerolls at the table.',
        text: ' Where a feature lets you reroll, such as Great Weapon Fighting, reroll at the table and type in the die you keep. The dialog says so.',
      },
      {
        lead: 'A save the game asks',
        text: ' shows how long you have, and closes when the time is up.',
      },
      {
        lead: 'Dice an item rolls later.',
        text: ' When an item rolls more after its first roll, such as Ice Knife’s 2d6 cold after its d10, or extra damage Midi-QOL adds such as Sneak Attack, the game waits for your dice. The dice dialog opens by itself on the device you rolled from, and a banner shows on your others. It names the roll and counts down from a minute. Type the dice in, skip one, or let the game roll them. When the minute is up, or your Gamemaster rolls them for you in Foundry, the game rolls them. A die that explodes asks for its extra die too. If you roll with the app’s own 3D dice instead of typing, the game rolls these later dice itself.',
        later: true,
      },
      {
        lead: 'In Foundry’s chat',
        text: ', the rolls you type in are marked as entered by hand.',
      },
    ],
  },
  {
    id: 'rests',
    title: 'Hit points and rests',
    parts: [
      {
        lead: 'Hit points.',
        text: ' Where your Gamemaster allows it, tap the Hit points tile to set your hit points and temporary hit points, for what the rolls don’t do, such as a fall. Save sends them, and the tile waits for the game. Your companions’ and your Wild Shape form’s tiles work the same way. Losing hit points while you concentrate asks you for a concentration save. Nothing is posted in chat.',
      },
      {
        lead: 'Short and long rests are your Gamemaster’s.',
        text: ' They rest you in Foundry, and your hit points, hit dice, spell slots and uses come back here when they do. There’s no rest button in the app. During a short rest, spend your hit dice from the Hit dice tile.',
      },
      {
        text: 'If your Gamemaster sends a rest request to the chat instead, its button works only in Foundry: ask them to rest the party with Auto Rest.',
      },
    ],
  },
  {
    id: 'combat',
    title: 'Combat',
    parts: [
      {
        text: 'The Combat tab shows the initiative order and whose turn it is; on a wide screen it’s beside the sheet. Roll Initiative from the Character tab when the encounter starts. Where your Gamemaster’s game takes your rolls, the Combat tab has End turn on your turn, and Undo shows in a toast for 8 seconds after. Or press and hold the Combat tab for a second, from any tab: a toast says your turn is ending, and if you let go early, nothing happens. On a companion’s turn, the same ends its turn. A companion rolls its own initiative from its tab, unless your Gamemaster puts companions right after their character, when it isn’t rolled at all.',
      },
      {
        text: 'When your character and a companion fight in two encounters at once, as on two scenes, the Combat tab has a tab for each, named for the encounter, or else for who of yours is in it, with a dot where it’s your turn or a companion’s. End turn ends the turn in the encounter shown. Pressing and holding the Combat tab ends yours, or a companion’s, in the encounter shown, or else in the other where it is. Each rolls initiative into its own encounter, a companion from its tab, while your Gamemaster has it up; with a newer Sending Stone module, also once that encounter has begun. An encounter shows while it’s under way: begun, and the one its scene’s tracker shows.',
      },
      {
        text: 'Where your Gamemaster allows it, each creature that isn’t one of the party shows how hurt it is: Unhurt, Hurt, Bloodied (at about half its hit points or less, by the game’s own rule) or Down (at 0). If they allow it, its hit points show instead, as the party’s do.',
      },
    ],
  },
  {
    id: 'settings',
    title: 'Settings',
    parts: [
      {
        text: 'The cog beside the sheet’s tabs. Each setting stays on this device, except Enter dice results manually, which is kept for you on every device.',
      },
      {
        lead: 'Send to the table.',
        text: ' Your rolls here are made in your Gamemaster’s game too, with the same dice. Off, only you see them. It shows while the game takes your rolls.',
      },
      {
        lead: 'Damage on its own.',
        text: ' Damage you roll by itself goes to the game for your Gamemaster to apply, with no attack or save made there. It needs Send to the table.',
      },
      {
        lead: 'Turn off Cast with no slots left.',
        text: ' Cast greys on a spell or feature with no spell slot left for it; its damage still goes, and a spell with only a higher slot left asks first. It needs Send to the table.',
      },
      {
        lead: 'Enter dice results manually.',
        text: ' Type in what your own dice show. See Typing in your own dice.',
      },
      {
        lead: 'Roll results.',
        text: ' Toasts pop up at the top for 4 seconds, below anything you’ve reached there with the keyboard, and one you need to act on stays; the button beside the cog lists your recent rolls. Banner keeps them at the foot of the sheet.',
      },
      { lead: 'Theme.', text: ' Light, Dark, or System, as your device is.' },
      {
        lead: 'Favorites on the Character tab.',
        text: ' Shows your favorites between Skills and Traits.',
      },
      {
        lead: 'Actions layout.',
        text: ' List, Table or Columns, where the screen is wide enough.',
      },
      {
        lead: 'Configure Magical Cookbook.',
        text: ' Your Magical Recipe Book, where your Gamemaster takes dishes.',
      },
      {
        lead: 'Help.',
        text: ' How to use Sending Stone (this help), Report a bug, and Request a feature.',
      },
    ],
  },
  {
    id: 'switches',
    title: 'What your Gamemaster turns on',
    parts: [
      {
        text: 'Your Gamemaster sets these in Foundry, on the Player actions tab of Sending Stone’s settings. If something in this help is missing for you, it may be off there, their game may be closed, or their setup may not allow it yet: an older Sending Stone module, another module, or their version of the game system. Ask them.',
      },
      {
        lead: 'Players roll in the app',
        text: ': your checks, saves, initiative, death saves, hit dice and the dice tray are made in their game.',
      },
      {
        lead: 'Attacks, spells and features',
        text: ': made in their game at the targets you pick, spending slots, uses and ammunition there. With Midi-QOL, they also turn on Run players’ attacks through Midi.',
      },
      {
        lead: 'Save and concentration prompts',
        text: ': the saves their game asks of you are asked here.',
      },
      {
        lead: 'Allow Players to enter dice results manually',
        text: ': typing in your own dice (Sending Stone 0.32.0 or later, with Manual Dice).',
      },
      {
        lead: 'Players move items and coins',
        text: ': Send to…, Take and Give (0.31.0), Give to several characters at once (0.49.0), and to parties and characters together (0.51.0).',
      },
      {
        lead: 'Allow Players to add and take away coins from the app',
        text: ': Add or remove, on the Inventory tab’s Currency row; on unless they turn it off (0.49.0).',
      },
      {
        lead: 'Pay with other coins when a character is short of one',
        text: ': removing more of a coin than you hold, or giving more of it, breaks a larger coin, then uses smaller ones; on unless they turn it off (0.49.0; giving to a party, 0.51.0).',
      },
      {
        lead: 'Allow Players to disable & remove their own active effects',
        text: ': Turn off, Turn on and Delete… (0.39.0).',
      },
      {
        lead: 'Allow Players to use Wild Shape from the app',
        text: ': a 2024 druid’s Wild Shape (0.40.0).',
      },
      {
        lead: 'Allow Players to change their hit points from the app',
        text: ': the Hit points tile; on unless they turn it off (0.43.0).',
      },
      {
        lead: 'Dishes from the Magical Recipe Book',
        text: ': your cookbook’s dishes, in some games (0.38.0).',
      },
      {
        lead: 'Companions’ initiative',
        text: ': whether your companions roll their own, or go right after you.',
      },
      {
        lead: 'Allow Players to see other creatures’ health in the app',
        text: ': Unhurt, Hurt, Bloodied or Down beside each creature on the Combat tab that isn’t the party’s (0.50.0).',
      },
      {
        lead: 'Show their hit points too',
        text: ': their hit points there instead (0.50.0).',
      },
      {
        lead: 'No switch, but a recent module',
        text: ': End turn (0.36.0), Remove… (0.33.0), favorites (0.37.0) and putting them in order (0.47.0), Prepare and spell slot dots (0.42.1), the dice tray made in their game (0.43.0), dice an item rolls later (0.44.0), restoring a use (0.58.0), a feature’s spell slot (0.59.0), and a spell slot given back at the level you choose (0.61.0).',
      },
    ],
  },
  // A character the Gamemaster lends to another player (ROADMAP item 107): to its own player, to
  // the player it's lent to, and what changes in Foundry, at the Gamemaster's seat what not to do.
  {
    id: 'lending',
    title: 'Lending a character',
    parts: [
      {
        lead: 'If you can’t come.',
        text: ' Your Gamemaster can lend your character to another player in your campaign, from their campaign page. That player then sees everything you see at its sheet, and can do everything there but delete it or set up its cookbook, until you or your Gamemaster take it back, they give it back, or one of you leaves the campaign. Their rolls are made in your Gamemaster’s game as yours. A line on its page says who plays it: take it back there, from its cog, or from your characters list.',
      },
      {
        lead: 'Lent to you.',
        text: ' A character lent to you has a Lent pill beside its name, and follows your own in your characters list. The strip under the header goes between them, and says when one has its turn or is asked for a roll. Your place in its chat, and your switch for typing in its dice, are your own, though its dice can be typed in only where its own player has Make Manual Rolls in Foundry. Give it back from its cog or your characters list.',
      },
      {
        lead: 'In Foundry.',
        text: ' Nothing changes there: the character stays its own player’s, and the rolls made for it are theirs.',
        gm: ' Nothing changes there: the character stays its own player’s, and its guest’s rolls are made as its own player’s. Don’t make the guest an Owner of it in Foundry: every whisper to the guest would then show on its own player’s page too, the guest’s companions would be listed as its, and it would have the guest’s party access.',
      },
    ],
  },
  // A public device's sign-in (ROADMAP item 140).
  {
    id: 'signing-in',
    title: 'Signing in and out',
    parts: [
      {
        lead: 'Handing the device on.',
        text: ' Sign out first, or the next player is signed in as you. The arrow at the top of your sheet goes to All characters, and Sign out is at the top there.',
      },
      {
        lead: 'Public device.',
        text: ' On a phone or tablet the table shares, turn on Public device on the Sign in page. On a device that’s signed in now, sign out first. Discord then shows its screen and Google its account chooser every time you sign in. It doesn’t sign you out: do that yourself when you’re done. Signing out here doesn’t sign you out of Discord or Google.',
      },
    ],
  },
]

/** The box's title, at either seat (H2 B). */
export const BOX_TITLE = 'In this game, for {name}'

/** A row's own words: what it's about, and what it says while on and off. */
const FROM_HERE = { on: 'From here', off: 'Not from here' } as const

/** Where rolls made here stay while the game takes none from this device, at either seat. */
const ONLY_YOU = 'Stay here: only you see them'

/** The typed dice the game asks for, of no roll kept here, while Send to the table is off here. */
const NOT_WHILE_UNSENT = 'Not while Send is off'

/**
 * The rows at the player's seat, in their order. Those about something this device sends the game,
 * its rolls and their dice, the saves the game asks answered and End turn, say their off words, or
 * the words they have for it (`unsent`), while this device's Send to the table is off.
 */
export const PLAYER_ROWS = {
  rolls: {
    label: 'Your rolls',
    on: 'Made in your Gamemaster’s game too',
    off: ONLY_YOU,
  },
  attacks: {
    label: 'Attacks, spells and features',
    on: 'Made in the game',
    off: 'Stay here',
  },
  prompts: {
    label: 'Saves the game asks',
    on: 'Asked here',
    off: 'Asked in Foundry',
  },
  tray: {
    label: 'Dice tray',
    on: 'Rolled in the game too',
    off: 'Rolls here only',
  },
  endTurn: { label: 'End turn', ...FROM_HERE },
  typing: {
    label: 'Typing in your dice',
    on: 'On',
    allowed: 'Allowed: turn it on in Settings',
    off: 'Not in this game',
  },
  effectDice: {
    label: 'Dice your effects add',
    on: 'Asked for',
    off: 'Rolled by the game',
    unsent: NOT_WHILE_UNSENT,
  },
  laterDice: {
    label: 'Dice an item rolls later',
    on: 'Asked for',
    off: 'Rolled by the game',
    unsent: NOT_WHILE_UNSENT,
  },
  hitPoints: {
    label: 'Hit points',
    on: 'Set from here',
    off: 'Not from here',
  },
  moves: { label: 'Moving items and coins', ...FROM_HERE },
  coins: { label: 'Adding and removing coins', ...FROM_HERE },
  removes: { label: 'Removing items', ...FROM_HERE },
  favorites: { label: 'Favorites', ...FROM_HERE },
  effects: { label: 'Your own effects', ...FROM_HERE },
  wildShape: { label: 'Wild Shape', ...FROM_HERE },
  // From module 0.50.0, at either seat: how hurt the creatures not of the party are, or their hit
  // points, as the Gamemaster shows them.
  health: {
    label: 'Other creatures’ health',
    on: 'How hurt they are',
    hitPoints: 'Their hit points',
    off: 'Not shown',
  },
} as const

/**
 * The rolls' row at the Gamemaster's seat, by where their rolls go (`TableView['gm']`), and while
 * the game would make them but their Send to the table is off here (`unsent`).
 */
export const GM_ROLLS_ROW = {
  label: 'Your rolls here',
  made: 'Made in your game as {name}, marked GM',
  unsent: ONLY_YOU,
  update: 'Stay here until your Sending Stone module is updated',
  off: 'Stay here: your game takes no rolls now',
} as const

/**
 * Under the rows: the player's, then while their Gamemaster's game isn't connected; and the
 * Gamemaster's.
 */
export const BOX_NOTES = {
  player:
    'Missing something? Most of these are your Gamemaster’s switches in Foundry. Some need a newer Sending Stone module, or a different setup there. Ask them.',
  offline:
    'Your Gamemaster’s game isn’t connected right now, so nothing is made there.',
  gm: 'Your switches are on the Player actions tab of Sending Stone’s settings in Foundry.',
} as const
