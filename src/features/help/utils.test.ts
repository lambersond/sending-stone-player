import { HELP_SECTIONS } from './constants'
import { helpBox, helpSections } from './utils'
import { druidSheet, shapedSheet } from '@/mocks/sending-stone'
import { toTableSheet } from '@/utils/table-view'
import type { HelpFacts } from './types'
import type { TableView } from '@/types/table'

const GAME = 'https://my-game.forge-vtt.com'

/** A campaign that takes nothing from its players, live. */
const quiet = (fields: Partial<TableView> = {}): TableView => ({
  version: 1,
  live: true,
  campaign: { title: 'The Lonely Mountain' },
  connected: true,
  messages: [],
  ...fields,
})

/**
 * One that takes everything module 0.44.0 does, with dice asks, under dnd5e 5, its hello saying it
 * asks for the dice an item rolls later.
 */
const everything = (fields: Partial<TableView> = {}): TableView =>
  quiet({
    rollsToTable: [
      'skill',
      'save',
      'attack',
      'use',
      'plainRoll',
      'endTurn',
      'dice',
    ],
    rollFeatures: ['prompts', 'effectDice'],
    moves: { parties: [], characters: [] },
    coins: { change: true },
    removes: true,
    favorites: true,
    effects: true,
    wildShape: true,
    hitPoints: true,
    laterDice: true,
    // Changed on purpose (item 58): from module 0.50.0, how hurt other creatures are.
    health: 'health',
    ...fields,
  })

const facts = (fields: Partial<HelpFacts> = {}): HelpFacts => ({
  gm: false,
  name: 'Thorin',
  playing: true,
  view: quiet(),
  send: true,
  ...fields,
})

/** The box's rows as "label: says", a filled or hollow dot first. */
const rowsOf = (shown: HelpFacts) =>
  helpBox(shown)?.rows.map(
    ({ label, says, on }) => `${on ? '●' : '○'} ${label}: ${says}`,
  )

describe('features/help/utils', () => {
  describe('helpBox', () => {
    it('is there only while the character plays in its campaign', () => {
      expect(helpBox(facts({ playing: false }))).toBeUndefined()
      expect(helpBox(facts())?.title).toBe('In this game, for Thorin')
    })

    it.each<[string, HelpFacts, string[]]>([
      [
        'a campaign that takes everything, typing on',
        facts({ view: everything(), typing: { on: true } }),
        [
          '● Your rolls: Made in your Gamemaster’s game too',
          '● Attacks, spells and features: Made in the game',
          '● Saves the game asks: Asked here',
          '● Dice tray: Rolled in the game too',
          '● End turn: From here',
          '● Typing in your dice: On',
          '● Dice your effects add: Asked for',
          '● Dice an item rolls later: Asked for',
          '● Hit points: Set from here',
          '● Moving items and coins: From here',
          '● Adding and removing coins: From here',
          '● Removing items: From here',
          '● Favorites: From here',
          '● Your own effects: From here',
          // Changed on purpose (item 58): last, from module 0.50.0.
          '● Other creatures’ health: How hurt they are',
        ],
      ],
      [
        'a campaign that takes everything, typing on, while this device’s Send to the table is off, a druid’s',
        facts({
          view: everything({ sheet: toTableSheet(druidSheet(), GAME) }),
          typing: { on: true },
          send: false,
        }),
        [
          '○ Your rolls: Stay here: only you see them',
          '○ Attacks, spells and features: Stay here',
          '○ Saves the game asks: Asked in Foundry',
          '○ Dice tray: Rolls here only',
          '○ End turn: Not from here',
          '● Typing in your dice: On',
          '○ Dice your effects add: Not while Send is off',
          '○ Dice an item rolls later: Not while Send is off',
          '● Hit points: Set from here',
          '● Moving items and coins: From here',
          '● Adding and removing coins: From here',
          '● Removing items: From here',
          '● Favorites: From here',
          '● Your own effects: From here',
          '● Wild Shape: From here',
          // Changed on purpose (item 58): after Wild Shape, from module 0.50.0.
          '● Other creatures’ health: How hurt they are',
        ],
      ],
      [
        'a campaign that takes nothing, typing not offered',
        facts(),
        [
          '○ Your rolls: Stay here: only you see them',
          '○ Attacks, spells and features: Stay here',
          '○ Saves the game asks: Asked in Foundry',
          '○ Dice tray: Rolls here only',
          '○ End turn: Not from here',
          '○ Typing in your dice: Not in this game',
          '○ Hit points: Not from here',
          '○ Moving items and coins: Not from here',
          '○ Adding and removing coins: Not from here',
          '○ Removing items: Not from here',
          '○ Favorites: Not from here',
          '○ Your own effects: Not from here',
          // Changed on purpose (item 58): last, from module 0.50.0.
          '○ Other creatures’ health: Not shown',
        ],
      ],
    ])('says what %s allows the player', (_case, shown, rows) => {
      expect(rowsOf(shown)).toEqual(rows)
    })

    it.each<[string, HelpFacts['typing'], string[]]>([
      ['not offered', undefined, ['○ Typing in your dice: Not in this game']],
      [
        'allowed but off',
        { on: false },
        ['● Typing in your dice: Allowed: turn it on in Settings'],
      ],
      [
        'on',
        { on: true },
        [
          '● Typing in your dice: On',
          '○ Dice your effects add: Rolled by the game',
          '● Dice an item rolls later: Asked for',
        ],
      ],
    ])(
      'says typing is %s, and the dice it asks for only while it is on',
      (_case, typing, rows) => {
        const view = quiet({ rollsToTable: ['skill', 'dice'], laterDice: true })
        const shown = rowsOf(facts({ view, typing }))
        expect(shown?.filter(row => /Typing|Dice (your|an)/.test(row))).toEqual(
          rows,
        )
      },
    )

    it.each<[string, TableView, string[]]>([
      [
        'is one that asks for them, and takes the answer now',
        everything(),
        ['● Dice an item rolls later: Asked for'],
      ],
      [
        'is one that asks for them, but takes none now, as its switches or a game not polling leave it',
        everything({ rollsToTable: [], rollFeatures: [] }),
        ['○ Dice an item rolls later: Rolled by the game'],
      ],
      ['is none that asks for them', everything({ laterDice: undefined }), []],
    ])(
      'has the row for the dice an item rolls later only where the campaign’s module %s',
      (_case, view, rows) => {
        const shown = rowsOf(facts({ view, typing: { on: true } }))
        expect(shown?.filter(row => row.includes('an item rolls'))).toEqual(
          rows,
        )
      },
    )

    it('takes nothing as made in the game for a character no longer among its campaign’s', () => {
      const rows = rowsOf(facts({ view: everything({ connected: false }) }))
      expect(rows?.slice(0, 5).every(row => row.startsWith('○'))).toBe(true)
    })

    it.each([
      ['a druid with Wild Shape', druidSheet(), '● Wild Shape: From here'],
      ['one shaped now', shapedSheet(), '● Wild Shape: From here'],
    ])('has Wild Shape’s row for %s alone', (_case, sheet, row) => {
      // Changed on purpose (item 58): other creatures' health comes after it, last.
      const view = everything({ sheet: toTableSheet(sheet, GAME) })
      expect(rowsOf(facts({ view }))?.at(-2)).toBe(row)
      expect(
        rowsOf(
          facts({
            view: everything({ wildShape: undefined, sheet: view.sheet }),
          }),
        )?.at(-2),
      ).toBe('○ Wild Shape: Not from here')
    })

    it.each<[string, TableView['health'], string]>([
      [
        'how hurt they are',
        'health',
        '● Other creatures’ health: How hurt they are',
      ],
      [
        'their hit points',
        'hitPoints',
        '● Other creatures’ health: Their hit points',
      ],
      ['nothing', undefined, '○ Other creatures’ health: Not shown'],
    ])(
      'says other creatures’ health shows %s at either seat (module 0.50.0)',
      (_case, health, row) => {
        const view = everything({ health, gm: { rolls: 'made' } })
        expect(rowsOf(facts({ view }))?.at(-1)).toBe(row)
        expect(rowsOf(facts({ view, gm: true }))?.at(-1)).toBe(row)
      },
    )

    it('says why something may be missing, and while the game is not connected that nothing is made there', () => {
      expect(helpBox(facts())?.notes).toEqual([
        {
          text: 'Missing something? Most of these are your Gamemaster’s switches in Foundry. Some need a newer Sending Stone module, or a different setup there. Ask them.',
        },
      ])
      expect(
        helpBox(facts({ view: quiet({ live: false }) }))?.notes[1],
      ).toEqual({
        text: 'Your Gamemaster’s game isn’t connected right now, so nothing is made there.',
        warn: true,
      })
    })

    it.each([
      [
        'made',
        true,
        '● Your rolls here: Made in your game as Thorin, marked GM',
      ],
      ['made', false, '○ Your rolls here: Stay here: only you see them'],
      [
        'update',
        true,
        '○ Your rolls here: Stay here until your Sending Stone module is updated',
      ],
      [
        'off',
        true,
        '○ Your rolls here: Stay here: your game takes no rolls now',
      ],
    ] as const)(
      'tells the Gamemaster where their rolls go, %s, Send to the table on here: %s, and what they may move, change and remove',
      (rolls, send, row) => {
        const shown = facts({
          gm: true,
          send,
          view: everything({ gm: { rolls }, removes: undefined }),
        })
        expect(rowsOf(shown)).toEqual([
          row,
          '● Moving items and coins: From here',
          // Changed on purpose (item 67): coins added and taken away, from module 0.49.0.
          '● Adding and removing coins: From here',
          '○ Removing items: Not from here',
          // Changed on purpose (item 58): other creatures' health, from module 0.50.0.
          '● Other creatures’ health: How hurt they are',
        ])
        expect(helpBox(shown)?.notes).toEqual([
          {
            text: 'Your switches are on the Player actions tab of Sending Stone’s settings in Foundry.',
          },
        ])
      },
    )
  })

  describe('the dice an item rolls later (H6 B)', () => {
    it('describes them only where the game asks for them, every other part kept', () => {
      const typingOf = (laterDice: boolean) =>
        helpSections({
          laterDice,
          companionsAway: true,
          companionsConstant: true,
          restoresUses: true,
          areaCheck: true,
        })
          .find(({ id }) => id === 'typing')
          ?.parts.map(({ lead }) => lead)
      expect(typingOf(true)).toContain('Dice an item rolls later.')
      expect(typingOf(false)).toEqual(
        typingOf(true)?.filter(lead => lead !== 'Dice an item rolls later.'),
      )
      // Changed on purpose (item 58): Combat's part on other creatures' health, and its two
      // switches, from module 0.50.0; and (item 36) Combat's part on two encounters at once.
      // Changed on purpose (item 18): and the rolls' part on companions elsewhere, from module
      // 0.51.0.
      // Changed on purpose (item 98): and its part on constant companions, from module 0.54.0.
      // Changed on purpose (item 128): and Rolling's part on restoring a use, from module 0.58.0.
      // Changed on purpose (item 140): and the last section, Signing in and out, with its two.
      // Changed on purpose (item 107): and Lending a character, with its three, before it.
      // Changed on purpose (item 139): and Settings' part on turning off Cast with no slots left.
      // Changed on purpose (item 175): and Rolling's part on areas, from module 0.62.0.
      expect(
        helpSections({
          laterDice: false,
          companionsAway: true,
          companionsConstant: true,
          restoresUses: true,
          areaCheck: true,
        }).map(({ parts }) => parts.length),
      ).toEqual([12, 7, 1, 7, 3, 3, 11, 16, 3, 2])
    })
  })

  // Module 0.51.0 (item 18): "Companions elsewhere." where the module lists companions on every
  // scene, after "Companions and conditions.", whatever the dice an item rolls later.
  describe('companions on another scene', () => {
    it.each([true, false])(
      'describes them only where the module lists them there, the dice an item rolls later %p',
      laterDice => {
        const leadsOf = (companionsAway: boolean) =>
          helpSections({
            laterDice,
            companionsAway,
            companionsConstant: true,
            restoresUses: true,
            areaCheck: true,
          }).flatMap(({ parts }) => parts.map(({ lead }) => lead))
        const shown = leadsOf(true)
        expect(shown[shown.indexOf('Companions and conditions.') + 1]).toBe(
          'Companions elsewhere.',
        )
        expect(leadsOf(false)).toEqual(
          shown.filter(lead => lead !== 'Companions elsewhere.'),
        )
        expect(shown.includes('Dice an item rolls later.')).toBe(laterDice)
      },
    )
  })

  // Module 0.54.0 (item 98): "Constant companions." where the module lists the Gamemaster's
  // constant companions, after the companions' other parts, whatever the other two say.
  describe('constant companions', () => {
    it.each([
      [true, true],
      [true, false],
      [false, true],
      [false, false],
    ])(
      'describes them only where the module lists them, the dice an item rolls later %p and companions elsewhere %p',
      (laterDice, companionsAway) => {
        const leadsOf = (companionsConstant: boolean) =>
          helpSections({
            laterDice,
            companionsAway,
            companionsConstant,
            restoresUses: true,
            areaCheck: true,
          }).flatMap(({ parts }) => parts.map(({ lead }) => lead))
        const shown = leadsOf(true)
        const before = companionsAway
          ? 'Companions elsewhere.'
          : 'Companions and conditions.'
        expect(shown[shown.indexOf(before) + 1]).toBe('Constant companions.')
        expect(leadsOf(false)).toEqual(
          shown.filter(lead => lead !== 'Constant companions.'),
        )
        expect(shown.includes('Companions elsewhere.')).toBe(companionsAway)
      },
    )
  })
  // Module 0.58.0 (item 128): restoring a use, after "Spells and features.", only where the module
  // restores a counter's uses spent from here, whatever the others say.
  describe('restoring a use', () => {
    // Changed on purpose (item 174): from module 0.62.0 any spell Sending Stone can't use itself
    // has a button too, which the bracket says, finished from its card.
    const HOW =
      'Hold a spell’s, feature’s or item’s row or its button, such as Use or Cast, or right-click either, to restore a use it spent. A summoning whose creature isn’t in Foundry, a transformation into one creature, or any spell Sending Stone can’t use itself, such as one another module adds (Sending Stone 0.62.0 or later), has a button too:'
    // Changed on purpose (module 0.59.0, item 132): a transformation with a choice is cast from
    // here, where it has Cast, which the same part says after it, by the seat: its creature chosen
    // here at the player's alone, so under Midi-QOL one by Challenge Rating is used in Foundry at
    // the Gamemaster's.
    const CAST =
      'A transformation such as Polymorph, where it has Cast, is cast from here too: choose its form'
    const RESTORE = `${HOW} your Gamemaster finishes it in Foundry from its card. ${CAST} and, by Challenge Rating, its creature, and your Gamemaster transforms them from the card, or under Midi-QOL the game as it’s cast.`
    it.each([true, false])(
      'describes it only where the module restores them, every other switch %p',
      others => {
        const rollingOf = (restoresUses: boolean) =>
          helpSections({
            laterDice: others,
            companionsAway: others,
            companionsConstant: others,
            restoresUses,
            areaCheck: others,
          }).find(({ id }) => id === 'rolling')?.parts ?? []
        const shown = rollingOf(true)
        const after = shown.findIndex(
          ({ lead }) => lead === 'Spells and features.',
        )
        expect(shown[after + 1]).toMatchObject({ text: RESTORE, restore: true })
        expect(rollingOf(false)).toEqual(
          shown.filter(({ text }) => text !== RESTORE),
        )
      },
    )

    // Module 0.58.0 (item 129): at the Gamemaster's seat, it's they who finish one in Foundry.
    it('says who finishes a use in Foundry by the seat', () => {
      const partAt = (gm: boolean) =>
        helpSections({
          laterDice: true,
          companionsAway: true,
          companionsConstant: true,
          restoresUses: true,
          areaCheck: true,
          gm,
        })
          .flatMap(({ parts }) => parts)
          .find(({ text }) => text.startsWith(HOW))?.text
      expect(partAt(false)).toBe(RESTORE)
      // Changed on purpose (item 135): from module 0.62.0 the Gamemaster chooses the creature here
      // too, which the bracket says, as Help isn't told the module's version.
      expect(partAt(true)).toBe(
        `${HOW} you finish it in Foundry from its card. ${CAST} and, by Challenge Rating, its creature (Sending Stone 0.62.0 or later; before it, in Foundry), and you transform them from the card, or under Midi-QOL the game as it’s cast.`,
      )
    })
  })

  // Module 0.62.0 (item 175): "Areas.", after the part on restoring a use and before "Hit dice.",
  // only where the module draws Place area on an area use's card, in the seat's words.
  describe('areas (item 175)', () => {
    it.each([
      [
        'player’s',
        false,
        ' Where your Gamemaster’s game makes a spell or feature with an area, such as Fireball, at those you tick, your Gamemaster can place the area in Foundry from its card and see which of them it catches. The damage goes to those you ticked; your Gamemaster puts right by hand anyone it shows was missed or caught by mistake.',
      ],
      [
        'Gamemaster’s',
        true,
        ' Where your game makes a spell or feature with an area, such as Fireball, at those your player ticks, you can place the area in Foundry from its card and see which of them it catches. The damage goes to those they ticked; you put right by hand anyone it shows was missed or caught by mistake.',
      ],
    ])(
      'at the %s seat, describes them in its words only where the module checks an area',
      (_seat, gm, words) => {
        const rollingOf = (areaCheck: boolean) =>
          helpSections({
            laterDice: true,
            companionsAway: true,
            companionsConstant: true,
            restoresUses: true,
            areaCheck,
            gm,
          }).find(({ id }) => id === 'rolling')?.parts ?? []
        const shown = rollingOf(true)
        const at = shown.findIndex(({ lead }) => lead === 'Areas.')
        expect(shown[at]).toMatchObject({ text: words, area: true })
        expect(shown[at - 1]?.restore).toBe(true)
        expect(shown[at + 1]?.lead).toBe('Hit dice.')
        expect(rollingOf(false)).toEqual(
          shown.filter(({ lead }) => lead !== 'Areas.'),
        )
      },
    )
  })

  // Item 107: Lending a character's In Foundry tells the Gamemaster, at their seat alone, not to
  // make the guest an Owner there; its other two parts are the player's at either seat.
  describe('lending a character (item 107)', () => {
    const [own, lent, foundry] =
      HELP_SECTIONS.find(({ id }) => id === 'lending')?.parts ?? []
    it.each([
      ['player’s seat', false, foundry?.text],
      ['player’s seat, gm left out', undefined, foundry?.text],
      ['Gamemaster’s seat', true, foundry?.gm],
    ])(
      'at the %s, says In Foundry in that seat’s words, its other parts the player’s',
      (_seat, gm, words) => {
        const texts = helpSections({
          laterDice: true,
          companionsAway: true,
          companionsConstant: true,
          restoresUses: true,
          areaCheck: true,
          gm,
        })
          .find(({ id }) => id === 'lending')
          ?.parts.map(({ text }) => text)
        expect(texts).toEqual([own?.text, lent?.text, words])
      },
    )
  })
})
