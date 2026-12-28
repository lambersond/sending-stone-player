import { describedRow } from './described-row'
import { viewOf } from './utils'
import { chromaticOrb, longsword, usedBy } from '@/mocks/alone'
import {
  burningHandsAction,
  potionAction,
  sheetAction,
  sheetSpell,
  utilityUse,
  WAND_LEVELS,
} from '@/mocks/sending-stone'
import type { ActionRows, UseActions } from './types'
import type { AttackSource } from '@/types/roll'
import type {
  SheetAction,
  SheetSpell,
  SheetSpellSection,
  SheetSpend,
} from '@/types/sending-stone'

/** The game's plan of one roll, such as 3d10. */
const plan = (count: number, faces: number, type = 'Radiant') => ({
  critical: false,
  plannable: true,
  rolls: [
    {
      formula: `${count}d${faces}`,
      type,
      dice: [{ faces, number: count }],
    },
  ],
})

/**
 * A roll of the game's plan whose player chooses its kind, such as 1d6 fire or cold: the game names
 * the first all the same.
 */
const chosen = (formula: string, ...kinds: string[]) => {
  const [number, faces] = formula.split('d').map(Number)
  return {
    formula,
    type: kinds[0],
    types: kinds.map(key => ({ key, label: key })),
    dice: [{ faces, number }],
  }
}

/** Sacred Flame as its character has it from 5th level, 2d8. */
const sacredFlame = (fields: Partial<SheetAction> = {}): SheetAction =>
  sheetAction({
    id: 'flame',
    name: 'Sacred Flame',
    type: 'spell',
    level: 0,
    activity: usedBy('flameSave', 'save'),
    damage: [{ formula: '2d8', type: 'Radiant', healing: false }],
    tableDamage: {
      normal: plan(2, 8),
      critical: null,
      choices: [],
      spends: [],
    },
    ...fields,
  })

/** Moonbeam, a 2nd-level spell that's held: 2d10, and 3d10 at the 3rd. */
const moonbeam = (fields: Partial<SheetAction> = {}): SheetAction =>
  sheetAction({
    id: 'moonbeam',
    name: 'Moonbeam',
    type: 'spell',
    level: 2,
    concentration: true,
    activity: usedBy('moonbeamSave', 'save'),
    damage: [{ formula: '2d10', type: 'Radiant', healing: false }],
    tableDamage: {
      normal: plan(2, 10),
      critical: null,
      choices: [{ level: 3, normal: plan(3, 10), critical: null }],
      spends: ['slot'],
    },
    ...fields,
  })

/** A Moon Rod, which casts Moonbeam from its charges: the Cast's row, with none of its plans. */
const moonRod = (fields: Partial<SheetAction> = {}): SheetAction =>
  sheetAction({
    id: 'rod',
    name: 'Moon Rod',
    type: 'equipment',
    activity: usedBy('rodCast', 'save'),
    damage: [{ formula: '2d10', type: 'Radiant', healing: false }],
    tableDamage: null,
    cast: { level: 2, concentration: true, charges: 1, short: false },
    spellId: 'rodCopy',
    ...fields,
  })

/** Second Wind: a feature's healing, one of its two uses spent as it's used, unless said. */
const secondWind = (
  value = 2,
  spends: SheetSpend[] = [{ counter: { item: 'wind' }, amount: 1 }],
): SheetAction =>
  sheetAction({
    id: 'wind',
    name: 'Second Wind',
    activity: { ...usedBy('windHeal', 'heal'), spends },
    damage: [{ formula: '1d10 + 5', type: 'Healing', healing: true }],
    tableDamage: {
      normal: plan(1, 10, 'Healing'),
      critical: null,
      choices: [],
      spends: ['uses'],
    },
    uses: { value, max: 2, recovery: null, counter: { item: 'wind' } },
  })

/** A feature's smite, which spends so many 1st-level spell slots. */
const smite = (amount: number): SheetAction =>
  sheetAction({
    id: 'smite',
    name: 'Smite',
    activity: {
      ...usedBy('smiteDamage', 'damage'),
      spellSlot: { level: 1, amount },
    },
    damage: [{ formula: '2d8', type: 'Radiant', healing: false }],
    // What the module says of anything it's told to spend, a slot among it.
    tableDamage: {
      normal: plan(2, 8),
      critical: null,
      choices: [],
      spends: ['uses'],
    },
  })

/** A spell's copy, by this id, as the Spells tab lists it under the rod that casts it. */
const copyOf = (id: string, spell: SheetAction): SheetSpell => ({
  ...sheetSpell({ id, name: spell.name, level: spell.level ?? 0 }),
  activity: spell.activity,
  damage: spell.damage,
  tableDamage: spell.tableDamage,
  castFrom: { id: 'rod', name: 'Moon Rod' },
})

/** Two slots of the 1st level, or so many, one each of the 2nd and 3rd, and the spells above. */
const book = (first = 2, higher = 1): SheetSpellSection[] => [
  {
    id: 'spell0',
    label: 'Cantrips',
    slots: null,
    spells: [sheetSpell({ id: 'flame', name: 'Sacred Flame', level: 0 })],
  },
  {
    id: 'spell1',
    label: '1st Level',
    slots: { value: first, max: 2, level: 1 },
    spells: [
      sheetSpell({ id: 'hands', name: 'Burning Hands' }),
      sheetSpell({ id: 'orb', name: 'Chromatic Orb' }),
    ],
  },
  {
    id: 'spell2',
    label: '2nd Level',
    slots: { value: higher, max: 1, level: 2 },
    spells: [sheetSpell({ id: 'moonbeam', name: 'Moonbeam', level: 2 })],
  },
  {
    id: 'spell3',
    label: '3rd Level',
    slots: { value: higher, max: 1, level: 3 },
    spells: [],
  },
  {
    id: 'item',
    label: 'Moon Rod',
    slots: null,
    spells: [
      copyOf('rodCopy', moonbeam()),
      copyOf('flameCopy', sacredFlame()),
      copyOf('orbCopy', chromaticOrb()),
    ],
  },
]

const DAMAGE: ActionRows['damage'] = {
  onRoll: jest.fn(),
  onMenu: jest.fn(),
  menuOf: jest.fn(),
  goesAlone: () => true,
  owes: () => false,
  asksKind: () => false,
}

const USING: UseActions = { onUse: jest.fn(), sendsAlone: false }

/** Concentrating on a spell, at the level the sheet says, if it does. */
const holding = (item: string, level?: number): ActionRows['held'] =>
  new Map([[item, { id: 'effect', name: 'A spell', item, level }]])

/** A row as its description has it, in a game that takes uses, unless said. */
const described = (action: SheetAction, fields: Partial<ActionRows> = {}) => {
  const rows = {
    spellbook: book(),
    casts: new Map(),
    damage: DAMAGE,
    use: USING,
    ...fields,
  }
  return describedRow(action, viewOf(action, rows), rows)
}

/** The game waiting for what this attack or use rolls. */
const owing = ({ item, activity }: AttackSource): ActionRows['damage'] => ({
  ...DAMAGE,
  owes: source => source.item === item && source.activity === activity,
})

afterEach(() => jest.clearAllMocks())

// What a press on the dice in a row's text does, the first of these that fits (ROADMAP item 191):
// rolls what's owed, rolls a held spell's, asks, or only rolls.
describe('describedRow, what a press does', () => {
  it('casts a spell as its number does, or offers its dice alone', () => {
    const { press } = described(burningHandsAction())!

    expect(press).toMatchObject({
      kind: 'asks',
      verb: 'Cast',
      name: 'Burning Hands',
    })
    if (press.kind === 'asks') press.onUse(document.body)
    expect(USING.onUse).toHaveBeenCalledWith(
      burningHandsAction(),
      document.body,
      undefined,
    )
  })

  // Where the row's number only rolls, so does its text, as it did.
  it.each<[string, SheetAction, Partial<ActionRows>]>([
    ['of an attack', longsword(), {}],
    ['where the game takes no uses', burningHandsAction(), { use: undefined }],
    [
      'where this device sends damage on its own',
      burningHandsAction(),
      { use: { ...USING, sendsAlone: true } },
    ],
    [
      'where it does so while a use still owes them',
      burningHandsAction(),
      {
        use: { ...USING, sendsAlone: true },
        damage: owing({ item: 'hands', activity: 'handsSave' }),
      },
    ],
    [
      'where Cast is turned off with no slots left',
      burningHandsAction(),
      { spellbook: book(0, 0), use: { ...USING, castOff: true } },
    ],
  ])('only rolls the dice %s', (_name, action, fields) => {
    expect(described(action, fields)?.press).toEqual({ kind: 'rolls' })
  })

  it.each<[string, SheetAction, AttackSource, Partial<ActionRows>]>([
    [
      'a use, though its spell is held,',
      moonbeam(),
      { item: 'moonbeam', activity: 'moonbeamSave' },
      { held: holding('moonbeam', 3) },
    ],
    [
      'a use, its Cast turned off as it took the last slot,',
      burningHandsAction(),
      { item: 'hands', activity: 'handsSave' },
      { spellbook: book(0, 0), use: { ...USING, castOff: true } },
    ],
    [
      'an attack',
      longsword(),
      { item: 'longsword', activity: 'longswordAttack' },
      {},
    ],
  ])(
    'rolls what %s still owes, of the kind its text names, if any',
    (_name, action, source, fields) => {
      const { press } = described(action, { damage: owing(source), ...fields })!

      expect(press).toMatchObject({ kind: 'owed', asksKind: false })
      if (press.kind !== 'owed') return
      press.onRoll(document.body)
      press.onRoll(document.body, 'fire')
      const owed = expect.objectContaining({ source })
      expect(jest.mocked(DAMAGE.onRoll).mock.calls).toEqual([
        [owed, document.body, {}],
        [owed, document.body, { type: 'fire' }],
      ])
      expect(USING.onUse).not.toHaveBeenCalled()
    },
  )

  it.each<
    [string, SheetAction, string, number | undefined, string, string | null]
  >([
    ['at the level it’s held at', moonbeam(), 'moonbeam', 3, '3d10', '3rd'],
    [
      'at its own, which it doesn’t say',
      moonbeam(),
      'moonbeam',
      2,
      '2d10',
      null,
    ],
    [
      'with its own dice, where the sheet doesn’t say the level',
      moonbeam(),
      'moonbeam',
      undefined,
      '2d10',
      null,
    ],
    [
      'of the copy an item casts, which has none of the plan',
      moonRod(),
      'rodCopy',
      2,
      '2d10',
      null,
    ],
  ])(
    'rolls a held spell’s own %s',
    (_name, action, item, level, formula, said) => {
      const { press } = described(action, { held: holding(item, level) })!

      expect(press.kind).toBe('rolls')
      const roll = press.kind === 'rolls' ? press.roll : undefined
      expect(roll?.level ?? null).toBe(said)
      roll?.onRoll(document.body, { critical: true })
      expect(jest.mocked(DAMAGE.onRoll).mock.calls).toEqual([
        [
          expect.objectContaining({
            formula,
            alone: expect.objectContaining({ free: true }),
          }),
          document.body,
          { critical: true },
        ],
      ])
    },
  )

  it('rolls the text’s own dice of a held spell the sheet plans none of', () => {
    const row = described(moonbeam({ tableDamage: undefined }), {
      held: holding('moonbeam', 3),
    })
    expect(row?.press).toEqual({ kind: 'rolls', roll: undefined })
  })

  it('casts one spell while another is held', () => {
    const row = described(burningHandsAction(), { held: holding('moonbeam') })
    expect(row?.press.kind).toBe('asks')
  })
})

describe('describedRow, what casting or using it costs', () => {
  const NO_SLOT = 'Nothing cast, no slot spent'
  const NOT_CAST = 'Nothing cast or spent'
  const NOT_USED = 'Nothing used or spent'

  it.each<
    [string, SheetAction, Partial<ActionRows>, string | undefined, string]
  >([
    ['a spell slot', burningHandsAction(), {}, 'Spends a spell slot', NO_SLOT],
    [
      'a slot with none left',
      burningHandsAction(),
      { spellbook: book(0, 0) },
      'No slots left',
      NO_SLOT,
    ],
    [
      'a use of its own, with no slot left',
      burningHandsAction({
        uses: { value: 1, max: 1, recovery: null, counter: { item: 'hands' } },
        activity: {
          ...burningHandsAction().activity!,
          spends: [{ counter: { item: 'hands' }, amount: 1 }],
        },
      }),
      { spellbook: book(0, 0) },
      'Spends 1 use',
      NO_SLOT,
    ],
    ['nothing, as a cantrip', sacredFlame(), {}, 'Spends nothing', NOT_CAST],
    ['an item’s charge', moonRod(), {}, 'Spends 1 charge', NOT_CAST],
    [
      'more of them, cast higher',
      moonRod({
        cast: { ...moonRod().cast!, levels: WAND_LEVELS },
      }),
      {},
      'Spends 1–3 charges',
      NOT_CAST,
    ],
    [
      'charges it hasn’t left',
      moonRod({ cast: { ...moonRod().cast!, short: true } }),
      {},
      'No charges left',
      NOT_CAST,
    ],
    ['a use', secondWind(), {}, 'Spends 1 use', NOT_USED],
    [
      'a use, of a creature with legendary actions',
      secondWind(),
      { legendary: true },
      'Spends 1 use',
      NOT_USED,
    ],
    ['a use with none left', secondWind(0), {}, 'No uses left', NOT_USED],
    [
      'a use, giving some of another back',
      secondWind(2, [
        { counter: { item: 'wind' }, amount: 1 },
        { counter: { item: 'monk' }, amount: -2 },
      ]),
      {},
      'Spends 1 use',
      NOT_USED,
    ],
    [
      'two uses, one of them counted by its activity too, and one of another',
      secondWind(2, [
        { counter: { item: 'wind' }, amount: 2 },
        { counter: { item: 'wind', activity: 'windHeal' }, amount: 1 },
        { counter: { item: 'monk' }, amount: 1 },
      ]),
      {},
      'Spends 3 uses',
      NOT_USED,
    ],
    [
      'uses of another',
      secondWind(2, [{ counter: { item: 'monk' }, amount: 2 }]),
      {
        counter: () => ({
          name: 'Focus',
          uses: { value: 1, max: 5, recovery: null },
        }),
      },
      'No uses left',
      NOT_USED,
    ],
    [
      'a free casting’s use, not a slot',
      burningHandsAction({ forward: { charges: 1, short: false } }),
      {},
      'Spends 1 use',
      NOT_CAST,
    ],
    ['a feature’s spell slot', smite(1), {}, 'Spends a spell slot', NOT_USED],
    ['two of them', smite(2), {}, 'Spends 2 spell slots', NOT_USED],
    [
      'two, with one left',
      smite(2),
      { spellbook: book(1) },
      'No slots left',
      NOT_USED,
    ],
    [
      'a slot and a use',
      burningHandsAction({
        activity: {
          ...burningHandsAction().activity!,
          spends: [{ counter: { item: 'monk' }, amount: 1 }],
        },
      }),
      {},
      'Spends a spell slot and 1 use',
      NO_SLOT,
    ],
  ])('says %s', (_name, action, fields, cost, alone) => {
    expect(described(action, fields)?.press).toMatchObject({ cost, alone })
  })

  // No words beneath it, rather than wrong ones.
  it.each<[string, SheetAction]>([
    [
      'the Hit Dice a spell spends, beside its slot',
      burningHandsAction({
        tableDamage: {
          ...burningHandsAction().tableDamage!,
          spends: ['slot', 'uses'],
        },
      }),
    ],
    [
      'a use, and as many of another as a formula makes',
      secondWind(2, [
        { counter: { item: 'wind' }, amount: 1 },
        { counter: { item: 'monk' }, amount: null },
      ]),
    ],
    [
      'an item’s spell with no charges said',
      moonRod({ cast: { ...moonRod().cast!, charges: null } }),
    ],
    [
      'a use of a sheet that doesn’t say what it spends',
      potionAction({ activity: usedBy('drink', 'heal'), tableDamage: null }),
    ],
  ])('says nothing of %s', (_name, action) => {
    const press = described(action)?.press
    expect(press?.kind).toBe('asks')
    expect(press).toMatchObject({ cost: undefined })
  })

  it('says nothing of what might spend a creature’s legendary actions', () => {
    expect(described(sacredFlame(), { legendary: true })?.press).toMatchObject({
      kind: 'asks',
      cost: undefined,
    })
  })

  // Such as Hex's Bonus Hex Damage, of a character with slots, or of an item that costs a charge.
  it.each<[string, Partial<SheetAction>]>([
    ['their own', { id: 'hands' }],
    [
      'one an item casts',
      { id: 'rodCopy', castFrom: { id: 'rod', name: 'Moon Rod' } },
    ],
  ])(
    'says that what’s used after a spell is cast, %s, spends nothing',
    (_name, fields) => {
      const { tableDamage } = burningHandsAction()
      const later = burningHandsAction({
        ...fields,
        consumesSlot: false,
        tableDamage: { ...tableDamage!, spends: [] },
      })
      const casts = new Map([['rodCopy', moonRod().cast!]])
      expect(described(later, { casts })?.press).toMatchObject({
        verb: 'Use',
        cost: 'Spends nothing',
        alone: NOT_USED,
      })
    },
  )
})

describe('describedRow, which dice are the row’s', () => {
  it('has the number’s, part by part, and a cantrip’s own roll, free', () => {
    const row = described(sacredFlame())

    expect(row).toMatchObject({
      formula: '2d8',
      healing: false,
      parts: [{ formula: '2d8', type: 'Radiant', healing: false }],
      grows: 'cantrip',
    })
    row?.own?.onRoll(document.body)
    expect(DAMAGE.onRoll).toHaveBeenCalledWith(
      expect.objectContaining({
        formula: '2d8',
        alone: expect.objectContaining({ item: 'flame', free: true }),
      }),
      document.body,
      undefined,
    )
  })

  it('has a cantrip’s own roll of one an item casts, from its copy', () => {
    const row = described(
      moonRod({
        damage: sacredFlame().damage,
        cast: { level: 0, concentration: false, charges: null, short: false },
        spellId: 'flameCopy',
      }),
    )

    expect(row?.grows).toBe('cantrip')
    row?.own?.onRoll(document.body)
    expect(DAMAGE.onRoll).toHaveBeenCalledWith(
      expect.objectContaining({
        alone: expect.objectContaining({ item: 'flameCopy', free: true }),
      }),
      document.body,
      undefined,
    )
  })

  it('has a feature’s own roll, free (ROADMAP item 195)', () => {
    const row = described(secondWind())

    expect(row?.grows).toBe('feature')
    row?.own?.onRoll(document.body)
    expect(DAMAGE.onRoll).toHaveBeenCalledWith(
      expect.objectContaining({
        formula: '1d10 + 5',
        alone: expect.objectContaining({ item: 'wind', free: true }),
      }),
      document.body,
      undefined,
    )
  })

  it.each<[string, SheetAction]>([
    ['a leveled spell', burningHandsAction()],
    ['a leveled spell an item casts', moonRod()],
    ['a leveled spell a feature casts', moonRod({ type: 'feat' })],
    ['a weapon', longsword()],
  ])('has no roll of its own for %s', (_name, action) => {
    const row = described(action)
    expect(row?.press).toBeDefined()
    expect(row).not.toHaveProperty('own')
    expect(row).not.toHaveProperty('grows')
  })

  // Its text's 1d8 still reaches the table there; its number's 2d8 would be rolled here alone.
  it('has none for a cantrip whose dice the sheet doesn’t plan, as before module 0.36.0', () => {
    const row = described(sacredFlame({ tableDamage: undefined }))
    expect(row?.press).toBeDefined()
    expect(row?.own).toBeUndefined()
  })

  // Its own roll asks which (ROADMAP item 195), or what it owes does, whatever it is (item 204).
  it.each<[string, SheetAction, Partial<ActionRows>, boolean]>([
    ['a feature', chromaticOrb({ type: 'feat', level: null }), {}, true],
    ['a cantrip', chromaticOrb({ level: 0 }), {}, true],
    [
      'a spell that’s held',
      chromaticOrb({ concentration: true }),
      { held: holding('orb', 1) },
      true,
    ],
    [
      'a leveled spell that owes it',
      chromaticOrb(),
      { damage: owing({ item: 'orb', activity: 'orbAttack' }) },
      false,
    ],
    [
      'an item’s spell that owes it',
      moonRod({ spellId: 'orbCopy', damage: chromaticOrb().damage }),
      { damage: owing({ item: 'rod', activity: 'rodCast' }) },
      false,
    ],
  ])(
    'has the kinds its player chooses among for %s',
    (_name, action, fields, own) => {
      const row = described(action, fields)

      expect(row?.parts).toEqual([
        {
          formula: '3d8',
          type: 'Fire or Cold',
          healing: false,
          kinds: ['fire', 'cold'],
        },
      ])
      expect(!!row?.own).toBe(own)
    },
  )

  // dnd5e's label adds up its rolls of one kind: the second's kinds are of no part of it.
  it('gives no part the kinds of a roll that the label adds to one with none to choose', () => {
    const { normal } = longsword().tableDamage!
    const row = described(
      longsword({
        damage: [
          { formula: '1d8 + 1d6 + 4', type: 'Slashing', healing: false },
          { formula: '1d4', type: 'Fire', healing: false },
        ],
        tableDamage: {
          normal: {
            ...normal,
            rolls: [
              ...normal.rolls,
              chosen('1d6', 'slashing', 'fire'),
              { formula: '1d4', type: 'Fire', dice: [{ faces: 4, number: 1 }] },
            ],
          },
          critical: null,
        },
      }),
      { damage: owing({ item: 'longsword', activity: 'longswordAttack' }) },
    )

    expect(row?.parts.map(({ kinds }) => kinds)).toEqual([undefined, undefined])
  })

  // One answer is for both, which dnd5e's label adds up: Chaos Bolt's 2d8 and 1d6, once it has hit.
  it('has one choice for two rolls that offer the same kinds, in whichever order', () => {
    const row = described(
      chromaticOrb({
        damage: [{ formula: '2d8 + 1d6', type: 'Acid', healing: false }],
        tableDamage: {
          normal: {
            critical: false,
            plannable: true,
            rolls: [
              chosen('2d8', 'acid', 'cold', 'fire'),
              chosen('1d6', 'fire', 'acid', 'cold'),
            ],
          },
          critical: null,
        },
      }),
      { damage: owing({ item: 'orb', activity: 'orbAttack' }) },
    )

    expect(row).toMatchObject({
      press: { kind: 'owed' },
      parts: [{ formula: '2d8 + 1d6', kinds: ['acid', 'cold', 'fire'] }],
    })
  })

  it.each<[string, SheetAction, Partial<ActionRows>]>([
    [
      'a row that deals and heals nothing',
      sheetAction({
        id: 'rage',
        name: 'Rage',
        activity: utilityUse('rageUse'),
      }),
      {},
    ],
    ['a leveled spell whose player chooses its kind', chromaticOrb(), {}],
    [
      'a weapon whose player chooses its kind',
      chromaticOrb({ type: 'weapon', level: null }),
      {},
    ],
    [
      'an item’s spell whose player chooses its kind',
      moonRod({ spellId: 'orbCopy', damage: chromaticOrb().damage }),
      {},
    ],
    // Only the first's kind can be asked, or taken from a text: the text's own dice say each.
    [
      'two rolls owed that offer different kinds',
      longsword({
        damage: [
          { formula: '1d8', type: 'Slashing', healing: false },
          { formula: '1d6', type: 'Fire', healing: false },
        ],
        tableDamage: {
          normal: {
            critical: false,
            plannable: true,
            rolls: [
              chosen('1d8', 'slashing', 'force'),
              chosen('1d6', 'fire', 'cold'),
            ],
          },
          critical: null,
        },
      }),
      { damage: owing({ item: 'longsword', activity: 'longswordAttack' }) },
    ],
    [
      'two rolls owed that offer different kinds, though the label adds them up',
      chromaticOrb({
        damage: [{ formula: '2d8 + 1d6', type: 'Fire', healing: false }],
        tableDamage: {
          normal: {
            critical: false,
            plannable: true,
            rolls: [
              chosen('2d8', 'fire', 'cold', 'acid'),
              chosen('1d6', 'fire', 'acid'),
            ],
          },
          critical: null,
        },
      }),
      { damage: owing({ item: 'orb', activity: 'orbAttack' }) },
    ],
    [
      'two rolls owed that offer the same kinds, added up with one that offers none',
      chromaticOrb({
        damage: [{ formula: '2d8 + 1d6 + 1d4', type: 'Fire', healing: false }],
        tableDamage: {
          normal: {
            critical: false,
            plannable: true,
            rolls: [
              chosen('2d8', 'fire', 'cold'),
              chosen('1d6', 'fire', 'cold'),
              { formula: '1d4', type: 'Fire', dice: [{ faces: 4, number: 1 }] },
            ],
          },
          critical: null,
        },
      }),
      { damage: owing({ item: 'orb', activity: 'orbAttack' }) },
    ],
    // Each was last rolled as a kind of its own, so the label keeps them apart, as the text may:
    // one answer for both would change one of them.
    [
      'two rolls owed that offer the same kinds, but which the label keeps apart',
      chromaticOrb({
        damage: [
          { formula: '2d8', type: 'Acid', healing: false },
          { formula: '1d6', type: 'Cold', healing: false },
        ],
        tableDamage: {
          normal: {
            critical: false,
            plannable: true,
            rolls: [
              chosen('2d8', 'acid', 'cold'),
              chosen('1d6', 'acid', 'cold'),
            ],
          },
          critical: null,
        },
      }),
      { damage: owing({ item: 'orb', activity: 'orbAttack' }) },
    ],
    // Its own roll would be the first of them, whichever its text names, or asks among.
    [
      'a feature whose player chooses its kind, where none of it goes to the game',
      chromaticOrb({ type: 'feat', level: null }),
      { damage: { ...DAMAGE, goesAlone: () => false } },
    ],
    [
      'a held spell whose player chooses its kind, where none of it does',
      chromaticOrb({ concentration: true }),
      {
        damage: { ...DAMAGE, goesAlone: () => false },
        held: holding('orb', 1),
      },
    ],
  ])('is none for %s', (_name, action, fields) => {
    expect(described(action, fields)).toBeUndefined()
  })
})
