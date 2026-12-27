import { HELP_SECTIONS } from './constants'
import { CONFIGURE_COOKBOOK } from '@/features/cookbook/constants'
import { LONG_PRESS } from '@/features/rolling/constants'
import { choiceItem } from '@/features/rolling/utils/menu-points'
import { TOAST_FOR } from '@/features/rolling/utils/roll-toasts'
import { END_TURN_HOLD, TURN_UNDO_FOR } from '@/features/table/utils/end-turn'
import { EFFECT_WORDS } from '@/utils/effect-words'
import { PREPARE_WORDS } from '@/utils/prepare-words'
import type { RollChoice } from '@/features/rolling/types'

// What Help's text must keep, as its brief asks (ROADMAP item 12): every long-press menu and its
// items, every setting, every campaign switch, and four numbers. The app's own words where it keeps
// them in one place; the rest as the app and the module show them.

/** A section's text, leads and all, by its title. */
const textOf = (title: string) =>
  HELP_SECTIONS.find(section => section.title === title)
    ?.parts.map(({ lead = '', text }) => lead + text)
    .join('\n') ?? ''

const CHOICES: RollChoice[] = [
  'adv',
  'dis',
  'modify',
  'critical',
  'maximize',
  'modify-damage',
]

describe('features/help/constants', () => {
  it('names every long-press menu and its items in Hold for more', () => {
    const hold = textOf('Hold for more')
    const items = [
      ...CHOICES.map(choice => choiceItem(choice).label),
      // A heal's (action-entry, description links), and a cast's or use's (round 0.41.0).
      'Roll maximum healing',
      'Modify healing…',
      'Cast with',
      'Use with',
      // A row's (item-menu): favorites, a spell's, an item's and an effect's.
      'Add to favorites',
      'Remove from favorites',
      // Among the favorites, from module 0.47.0.
      'Move up',
      'Move down',
      PREPARE_WORDS.prepare.menu,
      PREPARE_WORDS.unprepare.menu,
      'Send to…',
      'Remove…',
      EFFECT_WORDS.disable.button,
      EFFECT_WORDS.enable.button,
      EFFECT_WORDS.delete.button,
      // The hit dice's, the Combat tab's hold, and a description's links'.
      'Hold Use',
      'end your turn',
      'Ask the table',
    ]
    expect(items.filter(item => !hold.includes(item))).toEqual([])
  })

  it('names every setting in Settings, Help itself among them', () => {
    const settings = textOf('Settings')
    const entries = [
      'Send to the table',
      'Damage on its own',
      // Changed on purpose (item 139): the switch to turn off Cast, after Damage on its own.
      'Turn off Cast with no slots left',
      'Enter dice results manually',
      'Roll results',
      'Theme',
      'Favorites on the Character tab',
      'Actions layout',
      CONFIGURE_COOKBOOK,
      'How to use Sending Stone',
      'Report a bug',
      'Request a feature',
    ]
    expect(entries.filter(entry => !settings.includes(entry))).toEqual([])
  })

  it('names every campaign switch, as Foundry labels it, in What your Gamemaster turns on', () => {
    const switches = textOf('What your Gamemaster turns on')
    const labels = [
      'Players roll in the app',
      'Attacks, spells and features',
      'Save and concentration prompts',
      'Allow Players to enter dice results manually',
      'Players move items and coins',
      // From module 0.49.0: the Coins box's two.
      'Allow Players to add and take away coins from the app',
      'Pay with other coins when a character is short of one',
      'Allow Players to disable & remove their own active effects',
      'Allow Players to use Wild Shape from the app',
      'Allow Players to change their hit points from the app',
      'Dishes from the Magical Recipe Book',
      'Companions’ initiative',
      // Changed on purpose (item 58): from module 0.50.0, the Other creatures' health box's two.
      'Allow Players to see other creatures’ health in the app',
      'Show their hit points too',
    ]
    expect(labels.filter(label => !switches.includes(label))).toEqual([])
  })

  it('says in Combat how two encounters at once show, and whose initiative goes where (item 36)', () => {
    const combat = textOf('Combat')
    const words = [
      'two encounters at once',
      'a tab for each, named for the encounter, or else for who of yours is in it',
      'End turn ends the turn in the encounter shown.',
      'Each rolls initiative into its own encounter, a companion from its tab, while your Gamemaster has it up; with a newer Sending Stone module, also once that encounter has begun.',
      'An encounter shows while it’s under way',
    ]
    expect(words.filter(part => !combat.includes(part))).toEqual([])
  })

  it('says in Attacks who can be picked, and so no one out of an encounter (item 119)', () => {
    expect(textOf('Rolling')).toContain(
      'Only those in the encounter can be picked, so out of one there’s no one to tap.',
    )
  })

  it('says when a number rolls just that and when it casts or uses, and where what came of a use is said (item 190)', () => {
    const rolling = textOf('Rolling')
    expect(rolling).toContain(
      'Tap a damage or healing number on its own to roll just that. Where your Gamemaster’s game casts your spells and uses your features and items, the number casts or uses it instead, unless its row has an attack bonus, or Cast or Use, beside it, or Damage on its own is on in Settings.',
    )
    expect(rolling).toContain(
      'After a use, a line under its row says what came of it, with Roll damage or Roll healing while that’s still yours to roll; it stays until you use something else or close it.',
    )
  })

  it('says that a description’s dice that are the row’s own ask first, and which don’t (items 191 and 195)', () => {
    expect(textOf('Hold for more')).toContain(
      'Dice there that are the same as the row’s own button, where that casts the spell or uses the feature or item, ask first: cast or use it, or roll the dice alone. While you concentrate on that spell, they roll at once and spend nothing, asking only which kind of damage where you choose it. The text of a cantrip or a feature may say fewer dice than its button once you’ve leveled up; its button’s are rolled instead.',
    )
  })

  it('says in Spells and features how a way that spends a spell slot is used, and that it needs module 0.59.0 (item 131)', () => {
    expect(textOf('Rolling')).toContain(
      'A way that spends a spell slot says which, and where Foundry lets it spend a higher one, Use asks which.',
    )
    expect(textOf('What your Gamemaster turns on')).toContain(
      'a feature’s spell slot (0.59.0)',
    )
  })

  it('says in Spells and features’ module line that a slot given back at the level chosen needs module 0.61.0 (item 144)', () => {
    expect(textOf('What your Gamemaster turns on')).toContain(
      'a feature’s spell slot (0.59.0), and a spell slot given back at the level you choose (0.61.0).',
    )
  })

  it('says in Spells and features which rolls stay under a spell’s row, and until when (item 192)', () => {
    expect(textOf('Rolling')).toContain(
      'While you concentrate on a spell, up to two rolls it can make again for nothing stay under its row. Damage again rolls its damage alone, asking nobody to save, for your Gamemaster to apply. A spell that needs no concentration keeps its later rolls only until you use something else.',
    )
  })

  it('says in Settings what turning off Cast with no slots left does, after Damage on its own (item 139)', () => {
    const parts = HELP_SECTIONS.find(({ id }) => id === 'settings')?.parts ?? []
    const damage = parts.findIndex(({ lead }) => lead === 'Damage on its own.')
    expect(parts[damage + 1]).toEqual({
      lead: 'Turn off Cast with no slots left.',
      text: ' Cast greys on a spell or feature with no spell slot left for it; its damage still goes, and a spell with only a higher slot left asks first. It needs Send to the table.',
    })
  })

  it('says in Settings that the toasts keep below what the keyboard reached (item 109)', () => {
    expect(textOf('Settings')).toContain(
      'Toasts pop up at the top for 4 seconds, below anything you’ve reached there with the keyboard,',
    )
  })

  it('says in Signing in and out what Public device does, and to sign out before handing the device on (item 140)', () => {
    const signing = textOf('Signing in and out')
    const words = [
      'Handing the device on. Sign out first, or the next player is signed in as you.',
      'The arrow at the top of your sheet goes to All characters, and Sign out is at the top there.',
      'turn on Public device on the Sign in page',
      'On a device that’s signed in now, sign out first.',
      'Discord then shows its screen and Google its account chooser every time you sign in.',
      'It doesn’t sign you out',
      'Signing out here doesn’t sign you out of Discord or Google.',
    ]
    expect(words.filter(part => !signing.includes(part))).toEqual([])
    expect(HELP_SECTIONS.at(-1)?.title).toBe('Signing in and out')
  })

  it('says in Lending a character what a loan is to the character’s player, to the player it’s lent to, and in Foundry, at the Gamemaster’s seat what not to do there (item 107)', () => {
    const lending = HELP_SECTIONS.find(({ id }) => id === 'lending')
    expect(lending?.title).toBe('Lending a character')
    // After the Gamemaster's switches, Signing in and out still last.
    expect(HELP_SECTIONS.slice(-3).map(({ title }) => title)).toEqual([
      'What your Gamemaster turns on',
      'Lending a character',
      'Signing in and out',
    ])
    // Pinned whole, so that a sentence added or changed edits this on purpose.
    expect(lending?.parts).toEqual([
      // To the character's own player: who lends, what the guest may do, how it ends, and where.
      {
        lead: 'If you can’t come.',
        text: ' Your Gamemaster can lend your character to another player in your campaign, from their campaign page. That player then sees everything you see at its sheet, and can do everything there but delete it or set up its cookbook, until you or your Gamemaster take it back, they give it back, or one of you leaves the campaign. Their rolls are made in your Gamemaster’s game as yours. A line on its page says who plays it: take it back there, from its cog, or from your characters list.',
      },
      // To the guest: the pill, the list, the strip and its news, their own place in its chat and
      // switch for its dice, and whose Foundry permission typing them in rests on.
      {
        lead: 'Lent to you.',
        text: ' A character lent to you has a Lent pill beside its name, and follows your own in your characters list. The strip under the header goes between them, and says when one has its turn or is asked for a roll. Your place in its chat, and your switch for typing in its dice, are your own, though its dice can be typed in only where its own player has Make Manual Rolls in Foundry. Give it back from its cog or your characters list.',
      },
      // Nothing changes in Foundry; the Gamemaster alone is told not to make the guest an Owner
      // there, and why.
      {
        lead: 'In Foundry.',
        text: ' Nothing changes there: the character stays its own player’s, and the rolls made for it are theirs.',
        gm: ' Nothing changes there: the character stays its own player’s, and its guest’s rolls are made as its own player’s. Don’t make the guest an Owner of it in Foundry: every whisper to the guest would then show on its own player’s page too, the guest’s companions would be listed as its, and it would have the guest’s party access.',
      },
    ])
  })

  it('never says Owner at a player’s seat in Lending a character (item 107)', () => {
    expect(textOf('Lending a character')).not.toContain('Owner')
  })

  it.each([
    ['opening a menu', LONG_PRESS, 500, 'Hold for more', 'half a second'],
    ['ending a turn', END_TURN_HOLD, 1000, 'Combat', 'for a second'],
    ['Undo', TURN_UNDO_FOR, 8000, 'Combat', '8 seconds'],
    ['a toast', TOAST_FOR, 4000, 'Settings', '4 seconds'],
  ])(
    'says how long %s takes as the app times it',
    (_what, constant, ms, title, words) => {
      expect(constant).toBe(ms)
      expect(textOf(title)).toContain(words)
    },
  )
})
