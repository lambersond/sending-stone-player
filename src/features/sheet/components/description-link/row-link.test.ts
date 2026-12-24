import { rowLinkOf } from './row-link'
import type {
  DescribedPress,
  DescribedRoll,
  DescribedRow,
} from '../description-actions/types'
import type { DamageLink, RollLink, SheetAction } from '@/types/sending-stone'

type RowParts = SheetAction['damage']

/** A description's damage: each part's formula, and the kinds it may be, by the game's keys. */
const damage = (
  ...parts: [formula: string, ...types: string[]][]
): DamageLink => ({
  kind: 'damage',
  n: 0,
  parts: parts.map(([formula, ...types]) => ({ formula, types })),
  healing: false,
})

/** A description's healing, as `[[/heal]]` writes it. */
const heal = (formula: string, ...types: string[]): DamageLink => ({
  ...damage([formula, ...types]),
  healing: true,
})

/** A description's own roll, as `[[/r]]` writes it. */
const plain = (formula: string): RollLink => ({ kind: 'roll', n: 0, formula })

/** A row's damage: each part's formula, and its kind, by the game's name for it. */
const deals = (...parts: [formula: string, type: string | null][]): RowParts =>
  parts.map(([formula, type]) => ({ formula, type, healing: false }))

const heals = (formula: string, type: string): RowParts => [
  { formula, type, healing: true },
]

/** A press that asks whether to cast it, as a row whose number casts. */
const casting = (name: string): DescribedPress => ({
  kind: 'asks',
  name,
  verb: 'Cast',
  alone: 'Nothing cast or spent',
  onUse: jest.fn(),
})

const rolling = (level?: string): DescribedRoll => ({
  level,
  onRoll: jest.fn(),
})

/** What a press on this link does, in the text of a row with these parts; none for not its own. */
const doingOf = (
  link: DamageLink | RollLink,
  parts: RowParts,
  fields: Partial<DescribedRow> = {},
  label = 'the link’s words',
) =>
  rowLinkOf(link, label, {
    formula: parts.map(({ formula }) => formula).join(' + '),
    healing: parts.every(({ healing }) => healing),
    parts,
    press: casting('It'),
    ...fields,
  })?.doing

const FALSE_LIFE = heals('1d4 + 4', 'Temporary Hit Points')
const ICE_STORM = deals(['2d8', 'Bludgeoning'], ['4d6', 'Cold'])

// Told by its dice and their kind alone, never by a name (ROADMAP item 191): a miss is only what a
// press does today.
describe('rowLinkOf', () => {
  it.each<[string, DamageLink | RollLink, RowParts, string]>([
    [
      'False Life’s temporary hit points',
      heal('1d4 + 4', 'temphp'),
      FALSE_LIFE,
      'healing',
    ],
    ['healing with no kind said', heal('1d4 + 4'), FALSE_LIFE, 'healing'],
    ['a plain roll of its dice', plain('1d4 + 4'), FALSE_LIFE, 'it'],
    [
      'the same dice written otherwise',
      damage(['2 + d6 + 3 + 1d6', 'fire']),
      deals(['2d6 + 5', 'Fire']),
      'damage',
    ],
    [
      'the same dice with the same done to them',
      damage(['2d6r<=2', 'slashing']),
      deals(['2d6r<=2', 'Slashing']),
      'damage',
    ],
    [
      'damage with no kind said',
      damage(['8d6']),
      deals(['8d6', 'Fire']),
      'damage',
    ],
    [
      'damage whose row says no kind',
      damage(['8d6', 'fire']),
      deals(['8d6', null]),
      'damage',
    ],
    [
      'both of Ice Storm’s parts',
      damage(['2d8', 'bludgeoning'], ['4d6', 'cold']),
      ICE_STORM,
      'damage',
    ],
    ['a number with no dice', heal('70'), heals('70', 'Healing'), 'healing'],
  ])('is %s', (_name, link, parts, what) => {
    expect(doingOf(link, parts)).toBe(`cast It or roll ${what}`)
  })

  it.each<[string, DamageLink | RollLink, RowParts]>([
    ['the same dice as damage', damage(['1d4 + 4']), FALSE_LIFE],
    ['the same dice as healing', heal('8d6'), deals(['8d6', 'Fire'])],
    ['another number added', heal('1d4 + 5', 'temphp'), FALSE_LIFE],
    ['no number added', heal('1d4', 'temphp'), FALSE_LIFE],
    ['the same number taken away', heal('1d4 - 4', 'temphp'), FALSE_LIFE],
    ['another die', damage(['8d8', 'fire']), deals(['8d6', 'Fire'])],
    [
      'fewer of the same dice, as a Fireball a staff casts higher',
      damage(['8d6']),
      deals(['10d6', 'Fire']),
    ],
    ['more of the same dice', damage(['10d6']), deals(['8d6', 'Fire'])],
    [
      'the same dice taken away',
      damage(['2 - 1d4', 'fire']),
      deals(['1d4 + 2', 'Fire']),
    ],
    [
      'the same dice with nothing done to them',
      damage(['2d6', 'slashing']),
      deals(['2d6r<=2', 'Slashing']),
    ],
    ['another kind', damage(['8d6', 'cold']), deals(['8d6', 'Fire'])],
    ['one of Ice Storm’s two parts', damage(['2d8', 'bludgeoning']), ICE_STORM],
    [
      'Ice Storm’s two parts the other way about',
      damage(['4d6', 'cold'], ['2d8', 'bludgeoning']),
      ICE_STORM,
    ],
    [
      'a choice of kinds',
      damage(['3d8', 'radiant', 'necrotic']),
      deals(['3d8', 'Radiant']),
    ],
    ['dice the app can’t read', plain('(2)d6'), deals(['(2)d6', 'Fire'])],
  ])('is not %s', (_name, link, parts) => {
    expect(doingOf(link, parts)).toBeUndefined()
  })

  // A link's kind is the game's key; a row's is its name, in the game's language, as in the link's
  // own words.
  it.each<[string, string, string, string | undefined]>([
    [
      'another language, by the link’s words',
      'Feuer',
      '8d6 Feuer',
      'cast It or roll damage',
    ],
    ['another, where they say another kind', 'Feuer', '8d6 Kälte', undefined],
    ['English, by its key alone', 'Cold', '8d6 Fire, never Cold', undefined],
  ])('is told its kind in %s', (_name, type, label, doing) => {
    expect(
      doingOf(damage(['8d6', 'fire']), deals(['8d6', type]), {}, label),
    ).toBe(doing)
  })

  // Its text goes on saying its 1st-level dice as its number grows with its character.
  describe('of a cantrip', () => {
    const cantripOf = (link: DamageLink | RollLink, parts: RowParts) =>
      doingOf(link, parts, { cantrip: rolling() })

    it.each<[string, DamageLink, RowParts, string]>([
      [
        'Sacred Flame’s 1d8 at 1st level',
        damage(['1d8', 'radiant']),
        deals(['1d8', 'Radiant']),
        'damage',
      ],
      [
        'at 5th',
        damage(['1d8', 'radiant']),
        deals(['2d8', 'Radiant']),
        '2d8 damage',
      ],
      [
        'at 17th',
        damage(['1d8', 'radiant']),
        deals(['4d8', 'Radiant']),
        '4d8 damage',
      ],
      [
        'with a number its character adds',
        damage(['1d8', 'radiant']),
        deals(['2d8 + 4', 'Radiant']),
        '2d8 + 4 damage',
      ],
      [
        'with dice its character adds',
        damage(['1d8', 'radiant']),
        deals(['2d8 + 1d4', 'Radiant']),
        '2d8 + 1d4 damage',
      ],
      [
        'with the number its text adds',
        damage(['1d8 + 2', 'radiant']),
        deals(['2d8 + 2', 'Radiant']),
        '2d8 + 2 damage',
      ],
      [
        'Eldritch Blast’s 1d10 with a warlock’s Charisma',
        damage(['1d10', 'force']),
        deals(['1d10 + 4', 'Force']),
        '1d10 + 4 damage',
      ],
      [
        'two parts, one of which has grown',
        damage(['1d6', 'fire'], ['1d4', 'cold']),
        deals(['2d6', 'Fire'], ['1d4', 'Cold']),
        '2d6 + 1d4 damage',
      ],
    ])('is %s', (_name, link, parts, what) => {
      expect(cantripOf(link, parts)).toBe(`cast It or roll ${what}`)
    })

    it.each<[string, DamageLink | RollLink, RowParts]>([
      [
        'a plain roll, as a d8 for a table of its own',
        plain('1d8'),
        deals(['2d8', 'Radiant']),
      ],
      [
        'the dice of a higher level',
        damage(['3d8']),
        deals(['2d8', 'Radiant']),
      ],
      ['another die', damage(['1d6']), deals(['2d8', 'Radiant'])],
      ['another kind', damage(['1d8', 'fire']), deals(['2d8', 'Radiant'])],
      ['healing', heal('1d8'), deals(['2d8', 'Radiant'])],
      ['another number', damage(['1d8 + 2']), deals(['2d8 + 4', 'Radiant'])],
      ['a number with no dice', damage(['4']), deals(['1d8 + 4', 'Radiant'])],
      [
        'a choice of kinds',
        damage(['1d8', 'fire', 'cold']),
        deals(['2d8', 'Fire']),
      ],
      [
        'one of two parts',
        damage(['1d6', 'fire']),
        deals(['2d6', 'Fire'], ['1d4', 'Cold']),
      ],
    ])('is not %s', (_name, link, parts) => {
      expect(cantripOf(link, parts)).toBeUndefined()
    })
  })

  // What a press does where it doesn't ask, as its name says it.
  it.each<[string, DamageLink | RollLink, DescribedPress, string | undefined]>([
    [
      'nothing of its own, where the number only rolls',
      heal('1d4 + 4'),
      { kind: 'rolls' },
      undefined,
    ],
    [
      'the healing owed',
      heal('1d4 + 4'),
      { kind: 'owed', onRoll: jest.fn() },
      'roll healing',
    ],
    [
      'the healing owed, from a plain roll',
      plain('1d4 + 4'),
      { kind: 'owed', onRoll: jest.fn() },
      'roll healing',
    ],
    [
      'a held spell’s, at its own level',
      heal('1d4 + 4'),
      { kind: 'rolls', roll: rolling() },
      'roll healing',
    ],
    [
      'a held spell’s, at the level it’s held at',
      heal('1d4 + 4'),
      { kind: 'rolls', roll: rolling('3rd') },
      'roll healing at the 3rd level',
    ],
    [
      'nothing of a held spell’s, from a plain roll',
      plain('1d4 + 4'),
      { kind: 'rolls', roll: rolling('3rd') },
      undefined,
    ],
  ])('says %s', (_name, link, press, doing) => {
    expect(doingOf(link, FALSE_LIFE, { press })).toBe(doing)
  })

  it('is nothing in a text opened from no row', () => {
    expect(rowLinkOf(heal('1d4 + 4'), '1d4 + 4', undefined)).toBeUndefined()
  })
})
