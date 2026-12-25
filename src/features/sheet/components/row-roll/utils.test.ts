import {
  lastUse,
  laterRolls,
  lineOf,
  madeLast,
  rowUseOf,
  shownUseOf,
  wholeWords,
} from './utils'
import { sheetAction } from '@/mocks/sending-stone'
import type { RowLine } from './types'
import type { DueDamage } from '@/features/rolling/types'
import type {
  LocalCheck,
  LocalDamage,
  LocalRoll,
  LocalUse,
  TableRollState,
} from '@/types/roll'
import type { SheetAction } from '@/types/sending-stone'

const falseLife = (fields: Partial<LocalUse> = {}): LocalUse => ({
  kind: 'use',
  id: 'u1',
  label: 'False Life',
  spell: true,
  at: 0,
  ...fields,
})
const damage = (fields: Partial<LocalDamage> = {}): LocalDamage => ({
  kind: 'damage',
  id: 'd1',
  label: 'False Life healing',
  total: 7,
  critical: false,
  healing: true,
  parts: [
    {
      type: 'Temporary Hit Points',
      total: 7,
      terms: [
        { text: '1d4', values: [3], value: 3 },
        { text: '+4', values: [], value: 4 },
      ],
    },
  ],
  at: 0,
  ...fields,
})
const attack: LocalCheck = {
  kind: 'check',
  id: 'a1',
  label: 'Mace attack',
  modifier: 5,
  extras: [],
  d20s: [12],
  natural: 12,
  total: 17,
  at: 0,
}

/** Its activity, on the sheet. */
const FALSE_LIFE = { item: 'false-life', activity: 'ward' }

/** What the game says it will roll of a use's healing, its kinds to choose from if any. */
const due = (types?: string[]): DueDamage['damage'] => ({
  critical: false,
  healing: true,
  plannable: true,
  rolls: [
    {
      formula: '1d4 + 4',
      type: 'temphp',
      dice: [{ faces: 4, number: 1 }],
      ...(types && { types: types.map(key => ({ key, label: key })) }),
    },
  ],
})

/** False Life, cast: the game makes it as `req-1`. */
const cast = (fields: Partial<TableRollState> = {}): TableRollState => ({
  status: 'done',
  requestId: 'req-1',
  source: FALSE_LIFE,
  visible: true,
  ...fields,
})

/** Its healing, sent as it's due, made there. */
const healed = (fields: Partial<TableRollState> = {}): TableRollState => ({
  status: 'done',
  requestId: 'req-2',
  follows: 'req-1',
  visible: true,
  total: 7,
  ...fields,
})

/** Cast, and its healing turned down by the game once it was rolled, for this reason. */
const turnedDown = (reason: string) => ({
  use: falseLife(),
  state: cast({ damage: due() }),
  after: { state: healed({ status: 'refused', reason }), damage: damage() },
})

/** Hex as one of its activities: its curse, or its bonus damage, used on its own. */
const hexAs = (activity: string) =>
  sheetAction({
    id: 'hex',
    name: 'Hex',
    type: 'spell',
    activity: {
      id: activity,
      type: 'damage',
      targets: {
        self: false,
        area: false,
        count: null,
        perLevel: null,
        affects: null,
      },
    },
  })

/** A use the game made of this item's activity. */
const made = (item: string, activityId: string) => ({
  use: falseLife(),
  state: cast({ source: { item, activity: activityId } }),
})

/** This spell's own damage rolled again, as the game made it: its item and first activity. */
const againOf = (item: string, activityId: string) => ({
  use: damage({
    label: 'Hex damage',
    healing: false,
    parts: [{ type: 'Necrotic', total: 7, terms: [] }],
  }),
  state: healed({
    follows: undefined,
    alone: true,
    later: { item, activity: activityId },
  }),
})

const last = (
  rolls: LocalRoll[],
  states: Record<string, TableRollState>,
): ReturnType<typeof lastUse> => lastUse(rolls, new Map(Object.entries(states)))

describe('features/sheet/components/row-roll/utils', () => {
  describe('lastUse', () => {
    it('is the newest use a row made, whatever has been rolled since that no row used', () => {
      const states = {
        u0: cast({ requestId: 'req-0' }),
        u1: cast(),
        // Charges spent are a use here too, but of no activity; an attack is of one, but no use.
        spent: { status: 'done' as const, spend: true as const },
        a1: { status: 'done' as const, source: FALSE_LIFE },
      }
      const rolls = [
        attack,
        damage({ id: 'alone' }),
        falseLife({ id: 'spent' }),
        falseLife(),
        falseLife({ id: 'u0' }),
      ]
      expect(last(rolls, states)).toEqual({
        use: falseLife(),
        state: states.u1,
      })
      expect(last([attack], states)).toBeUndefined()
      expect(last([], {})).toBeUndefined()
    })

    it('is an enchantment ended with its row’s switch, not the use that applied it', () => {
      const states = { u1: cast(), off: cast({ requestId: 'req-2' }) }
      const off = falseLife({ id: 'off', ending: true })
      expect(last([off, falseLife()], states)).toEqual({
        use: off,
        state: states.off,
      })
    })

    it('has the roll that follows it: once its dice land, the last sent of them, never another use’s', () => {
      const states = {
        u1: cast(),
        d1: healed({ status: 'refused' }),
        d2: healed({ requestId: 'req-4' }),
        // Newer, but another's.
        d3: healed({ follows: 'req-9' }),
        d4: { status: 'done' as const },
      }
      // Its dice are in the air: it isn't among the rolls yet.
      expect(last([falseLife()], states)?.after).toEqual({ state: states.d2 })
      const again = damage({ id: 'd2', total: 5 })
      expect(
        last([damage({ id: 'd4' }), again, damage(), falseLife()], states)
          ?.after,
      ).toEqual({ state: states.d2, damage: again })
    })

    it('has none while the use itself is on its way, with nothing to be followed by', () => {
      // A roll that follows no use says so as this use does: the two aren't a pair.
      const states = {
        u1: cast({ status: 'sending', requestId: undefined }),
        d1: healed({ follows: undefined }),
      }
      expect(last([damage(), falseLife()], states)?.after).toBeUndefined()
    })
  })

  // What a spell with no concentration keeps its later rolls until (ROADMAP item 192).
  describe('madeLast', () => {
    const LIFE = cast({ cast: { spell: 'false-life', slot: 'spell2' } })
    const knife = {
      status: 'done' as const,
      source: { item: 'knife', activity: 'throw' },
      cast: { spell: 'knife', slot: 'spell1' },
    }

    it.each<[string, TableRollState[], TableRollState['cast'] | undefined]>([
      ['a spell used, with its slot', [LIFE], LIFE.cast],
      ['one attacked with', [LIFE, knife], knife.cast],
      [
        'none once a weapon or a feature is used',
        [LIFE, cast({ source: { item: 'mace', activity: 'strike' } })],
        undefined,
      ],
      [
        'the one before what isn’t made yet, or is turned down',
        [
          LIFE,
          { ...knife, status: 'refused' },
          { ...knife, status: 'rolling' },
        ],
        LIFE.cast,
      ],
      [
        'the one before a later roll, a check and damage on its own',
        [
          LIFE,
          cast({
            later: { item: 'hex', activity: 'bonus' },
            cast: { spell: 'hex' },
          }),
          { status: 'done' },
          healed({ follows: undefined, alone: true }),
        ],
        LIFE.cast,
      ],
      ['none before any', [], undefined],
    ])('is %s', (_, states, spell) => {
      expect(
        madeLast(new Map(states.map((state, index) => [`r${index}`, state]))),
      ).toEqual(spell)
    })
  })

  const hex = hexAs('curse')
  const bonus = hexAs('bonus')
  /** Hex's bonus damage, beneath its row. */
  const others = [
    {
      key: 'hex:bonus',
      name: 'Bonus Hex Damage',
      action: bonus,
      activity: { ...bonus, id: 'bonus', name: 'Bonus Hex Damage' },
    },
  ]

  describe('rowUseOf', () => {
    it.each([
      ['its own', made('hex', 'curse'), { part: undefined }],
      [
        'another of its activities, named',
        made('hex', 'bonus'),
        { part: 'Bonus Hex Damage' },
      ],
    ])("is the row's where it was %s", (_, roll, { part }) => {
      expect(rowUseOf(roll, hex, others)).toEqual({ last: roll, part })
    })

    it.each([
      ['another item’s, its activity called the same', made('bane', 'curse')],
      ['an activity of the item’s that the row hasn’t', made('hex', 'gone')],
      ['none yet', undefined],
    ])("isn't the row's where it was %s", (_, roll) => {
      expect(rowUseOf(roll, hex, others)).toBeUndefined()
    })

    // ROADMAP item 192: a held spell's own rolled again, called as its button there is.
    it.each<[string, SheetAction, string[], string | undefined]>([
      ['the spell’s own', hex, [], 'Damage again'],
      [
        'the one its item leads with its Cast in',
        sheetAction({ id: 'staff', name: 'Staff', spellId: 'hex' }),
        [],
        'Hex (Damage again)',
      ],
      [
        'the one its item has its Cast beneath',
        sheetAction({ id: 'staff', name: 'Staff' }),
        ['bane', 'hex'],
        'Hex (Damage again)',
      ],
      ['no row that a later roll of it leads', bonus, [], undefined],
      [
        'no other item’s',
        sheetAction({ id: 'staff', name: 'Staff' }),
        ['bane'],
        undefined,
      ],
    ])('has damage rolled again in %s', (_, row, casts, part) => {
      const [other] = others
      const beneath = casts.map(spellId => ({
        ...other,
        activity: { ...other.activity, spellId },
      }))
      const roll = againOf('hex', 'curse')
      expect(rowUseOf(roll, row, beneath)).toEqual(part && { last: roll, part })
    })
  })

  // A spell's later roll takes no other row's line away (ROADMAP item 192).
  describe('shownUseOf', () => {
    const life = sheetAction({
      id: FALSE_LIFE.item,
      name: 'False Life',
      activity: { ...hex.activity!, id: FALSE_LIFE.activity },
    })
    const LIFE = cast()
    const HEX = cast({ source: { item: 'hex', activity: 'curse' } })
    const damaging = { item: 'hex', activity: 'bonus' }
    const LATER = cast({ source: damaging, later: damaging })

    it.each<
      [
        string,
        [string, TableRollState][],
        string[],
        [string | undefined, string | undefined],
      ]
    >([
      [
        'a later roll leaves another row’s there',
        [
          ['u1', LIFE],
          ['u2', LATER],
        ],
        [],
        ['u1', 'u2'],
      ],
      [
        'a later roll takes the place of its own row’s',
        [
          ['u1', HEX],
          ['u2', LATER],
          ['u3', LATER],
        ],
        [],
        [undefined, 'u3'],
      ],
      [
        'a use clears every other',
        [
          ['u1', HEX],
          ['u2', LATER],
          ['u3', LIFE],
        ],
        [],
        ['u3', undefined],
      ],
      [
        'a later roll with no use before it has one',
        [['u1', LATER]],
        [],
        [undefined, 'u1'],
      ],
      [
        '× closes one alone',
        [
          ['u1', LIFE],
          ['u2', LATER],
        ],
        ['u2'],
        ['u1', undefined],
      ],
      [
        '× brings back no older one of its row’s',
        [
          ['u1', HEX],
          ['u2', LATER],
        ],
        ['u2'],
        [undefined, undefined],
      ],
    ])('False Life’s line and Hex’s: %s', (_, made, closed, shown) => {
      const rolls = made.map(([id]) => falseLife({ id })).toReversed()
      const states = new Map(made)
      const rows = {
        last: lastUse(rolls, states),
        later: laterRolls(rolls, states),
        closed: new Set(closed),
      }
      expect([
        shownUseOf(rows, life, [])?.last.use.id,
        shownUseOf(rows, hex, others)?.last.use.id,
      ]).toEqual(shown)
    })
  })

  describe('lineOf', () => {
    it.each<
      [
        string,
        TableRollState,
        { state: TableRollState; damage?: LocalDamage } | undefined,
        RowLine,
      ]
    >([
      [
        'on its way',
        cast({ status: 'sending', requestId: undefined }),
        undefined,
        {
          tone: 'pending',
          says: 'Sending to your Gamemaster’s game…',
          owed: false,
        },
      ],
      [
        'made, with nothing to roll',
        cast(),
        undefined,
        { tone: 'made', says: 'Cast at the table', owed: false },
      ],
      [
        'made, its dice in the air',
        cast({ damage: due(), damaged: true }),
        { state: healed({ status: 'sending' }) },
        {
          tone: 'pending',
          says: 'Cast at the table · Rolling…',
          owed: false,
        },
      ],
      [
        'turned down with its dice in the air, owing nothing until they land',
        cast({ damage: due() }),
        { state: healed({ status: 'refused', reason: 'off' }) },
        {
          tone: 'pending',
          says: 'Cast at the table · Rolling…',
          owed: false,
        },
      ],
      [
        'rolled, its total said once',
        cast({ damage: due(), damaged: true }),
        { state: healed(), damage: damage() },
        {
          tone: 'made',
          came: { words: '7 Temporary Hit Points', badge: 'healing' },
          says: 'At the table',
          owed: false,
        },
      ],
      [
        'rolled, and hidden there',
        cast({ damage: due(), damaged: true }),
        { state: healed({ visible: false }), damage: damage() },
        {
          tone: 'made',
          came: { words: '7 Temporary Hit Points', badge: 'healing' },
          says: 'Rolled at the table, hidden by your Gamemaster',
          owed: false,
        },
      ],
      [
        'rolled, the table’s total another, which is said',
        cast({ damage: due(), damaged: true }),
        { state: healed({ total: 9 }), damage: damage() },
        {
          tone: 'made',
          came: { words: '7 Temporary Hit Points', badge: 'healing' },
          says: 'At the table: 9',
          owed: false,
        },
      ],
      [
        'rolled by the game, before it says what it came to',
        cast({ damage: due(), damaged: true }),
        {
          state: healed({ status: 'rolling', total: undefined }),
          damage: damage({
            parts: [{ type: 'Temporary Hit Points', total: 0, terms: [] }],
          }),
        },
        {
          tone: 'pending',
          says: 'Rolling in your Gamemaster’s game…',
          owed: false,
        },
      ],
      [
        'rolled, and turned down there, so owed again',
        turnedDown('off').state,
        turnedDown('off').after,
        {
          tone: 'not',
          came: { words: '7 Temporary Hit Points', badge: 'healing' },
          says: 'Not made at the table: your Gamemaster’s game isn’t taking rolls now',
          owed: true,
        },
      ],
      [
        'refused',
        cast({ status: 'refused', reason: 'slot', requestId: undefined }),
        undefined,
        {
          tone: 'not',
          says: 'Not cast at the table: that spell slot can’t cast it',
          owed: false,
        },
      ],
    ])('%s', (_, state, after, line) => {
      expect(
        lineOf({ use: falseLife(), state, ...(after && { after }) }, 'player'),
      ).toEqual(line)
    })

    it.each<[string, TableRollState, boolean]>([
      ['its dice typed in', cast({ damage: due(), offer: true }), true],
      ['its kind to choose', cast({ damage: due(['fire', 'cold']) }), true],
      ['about to be rolled at once', cast({ damage: due() }), false],
      ['rolled', cast({ damage: due(), offer: true, damaged: true }), false],
    ])('owes its roll, or not: %s', (_, state, owed) => {
      expect(lineOf({ use: falseLife(), state }, 'player').owed).toBe(owed)
    })

    it('owes nothing once what was turned down is sent again, or had been made there already', () => {
      const { state, ...roll } = turnedDown('damaged')
      expect(
        lineOf({ ...roll, state: { ...state, damaged: true } }, 'player').owed,
      ).toBe(false)
    })

    // ROADMAP item 192: it's on its own, for whoever runs the game to apply.
    it.each([
      ['player', 'your Gamemaster'],
      ['gm', 'you'],
    ] as const)(
      'says what a held spell’s damage rolled again came to, and who applies it: %s',
      (role, who) => {
        expect(lineOf(againOf('hex', 'curse'), role)).toEqual({
          tone: 'made',
          came: { words: '7 Necrotic', badge: 'damage' },
          says: `At the table · on its own, for ${who} to apply`,
          owed: false,
        })
      },
    )

    it('says why a roll was turned down in the words of the seat, and of the creature', () => {
      expect(lineOf(turnedDown('off'), 'gm').says).toBe(
        'Not made at the table: your game isn’t taking rolls now',
      )
      expect(
        lineOf(turnedDown('unknown'), 'player', {
          name: 'Brakka',
          relation: { kind: 'owned', of: 'Ari' },
          character: 'Ari',
        }).says,
      ).toBe(
        'Not made at the table: Brakka isn’t one of Ari’s companions in your Gamemaster’s game now',
      )
    })
  })

  it('never breaks "at the table" across two lines, wherever it stands', () => {
    expect(wholeWords('Cast at the table · healing to follow')).toBe(
      'Cast at\u00A0the\u00A0table · healing to follow',
    )
    expect(wholeWords('At the table: 9')).toBe('At\u00A0the\u00A0table: 9')
    expect(wholeWords('Sending to your Gamemaster’s game…')).toBe(
      'Sending to your Gamemaster’s game…',
    )
  })
})
