import { joinParts } from '../../utils/join-parts'
import {
  activityDetail,
  finishingOf,
  formOf,
  inFoundryNote,
  ledAction,
  otherActivities,
  rowNotes,
  slotNote,
  viewOf,
  waysOf,
} from './utils'
import {
  burningHandsAction,
  sheetAction,
  sheetSpell,
  summonUse,
  transformUse,
  utilityUse,
  wildCompanionAction,
} from '@/mocks/sending-stone'
import type { UseActions } from './types'
import type {
  SheetAction,
  SheetActivity,
  SheetSpellSection,
} from '@/types/sending-stone'

// A feature with more than one way to use it leads with the way that spends a use (ROADMAP item
// 127): Wild Companion's Use summons with Wild Shape, its spell-slot way beneath it.

const companion = wildCompanionAction()
const [slotWay, shapeWay] = companion.activities!

/** One of a row's activities, used from here as a save. */
const saveWay = (id: string, fields: Partial<SheetActivity> = {}) => ({
  ...slotWay,
  id,
  name: id,
  type: 'save',
  activity: {
    id,
    type: 'save' as const,
    targets: {
      self: false,
      area: false,
      count: 1,
      perLevel: null,
      affects: null,
    },
  },
  ...fields,
})

/** A row of these activities, its row-level fields the first's. */
const rowOf = (
  activities: SheetActivity[],
  fields: Partial<SheetAction> = {},
): SheetAction =>
  sheetAction({
    id: 'row',
    name: 'Row',
    activity: activities[0]?.activity ?? null,
    activities,
    ...fields,
  })

describe('waysOf', () => {
  it.each<[string, SheetAction, number]>([
    ["Wild Companion's two summons", companion, 2],
    ['one activity', rowOf([slotWay]), 0],
    ['a save and a summon', rowOf([saveWay('save'), shapeWay]), 0],
    ["a spell's two summons", rowOf([slotWay, shapeWay], { type: 'spell' }), 0],
    [
      'a Cast among them',
      rowOf([slotWay, { ...shapeWay, type: 'cast', spellId: 'copy' }]),
      0,
    ],
    [
      'a use of another among them',
      rowOf([slotWay, { ...shapeWay, forward: { charges: 1, short: false } }]),
      0,
    ],
    [
      'one used after a spell is cast',
      rowOf([slotWay, { ...shapeWay, consumesSlot: false }]),
      0,
    ],
    [
      'one used only in Foundry',
      rowOf([slotWay, { ...shapeWay, activity: null }]),
      0,
    ],
  ])('%s: %i ways', (_, action, count) => {
    expect(waysOf(action)).toHaveLength(count)
  })
})

describe('ledAction', () => {
  it('leads Wild Companion with the Wild Shape way, the spell-slot way first beneath it', () => {
    const led = ledAction(companion)
    expect(led.activity).toBe(shapeWay.activity)
    expect(led.activity?.spends).toEqual([
      { counter: { item: 'phbdrdWildShape0' }, amount: 1 },
    ])
    expect(led.activityName).toBe('Summon with Wild Shape')
    expect([led.id, led.name, led.uses]).toEqual([
      companion.id,
      'Wild Companion',
      null,
    ])
    expect(led.activities?.map(way => way.id)).toEqual([
      shapeWay.id,
      slotWay.id,
    ])
    expect(otherActivities(led, []).map(other => other.name)).toEqual([
      'Summon with Spell Slot',
    ])
  })

  it('keeps a row whose first way spends a use already, or none of whose ways does', () => {
    const first = rowOf([shapeWay, slotWay])
    expect(ledAction(first)).toBe(first)
    const neither = rowOf([
      slotWay,
      { ...slotWay, id: 'other', activity: summonUse('other') },
    ])
    expect(ledAction(neither)).toBe(neither)
    const spellRow = { ...companion, type: 'spell' }
    expect(ledAction(spellRow)).toBe(spellRow)
  })

  it("drops what only the first way had, and keeps the row's own uses and description", () => {
    const row = {
      ...companion,
      text: 'companion-text',
      uses: { value: 1, max: 1, recovery: 'Long Rest' },
      rollFormula: { formula: '1d4', name: null },
      consumesSlot: false,
      heldAt: 3,
    }
    const led = ledAction(row)
    expect(led.rollFormula).toBeUndefined()
    expect(led.consumesSlot).toBeUndefined()
    // From module 0.62.0 (Q2): a held spell's later part's level, as its first way's alone.
    expect(led.heldAt).toBeUndefined()
    expect([led.text, led.uses]).toEqual(['companion-text', row.uses])
  })
})

/** Her slots of the 1st and the 2nd, so many left of each. */
const book = (first: number, second: number): SheetSpellSection[] =>
  [
    ['spell1', '1st Level', 1, first],
    ['spell2', '2nd Level', 2, second],
  ].map(([id, label, level, value]) => ({
    id: id as string,
    label: label as string,
    slots: { value: value as number, max: 4, level: level as number },
    spells: [],
  }))

// Module 0.59.0 (item 131): what a feature's way says of the spell slot it spends, and whether any
// is left that it can spend.
describe('slotNote and viewOf for a feature’s spell slot', () => {
  it.each([
    ['one of its own level', { level: 1, amount: 1 }, '1st-level slot'],
    ['two of its own level', { level: 2, amount: 2 }, '2 2nd-level slots'],
    [
      'one of its own level or higher',
      { level: 1, amount: 1, levels: [1, 2, 3] },
      '1st-level slot or higher',
    ],
  ])('says %s', (_name, spellSlot, words) => {
    expect(slotNote({ ...slotWay.activity!, spellSlot })).toBe(words)
  })

  it('says nothing for a way that spends none', () => {
    expect(slotNote(shapeWay.activity)).toBeUndefined()
    expect(slotNote(null)).toBeUndefined()
  })

  it('is spent with none left at any level it may spend, and not with one left at a higher', () => {
    const view = viewOf(companion, book(0, 1))
    expect(view.pools?.map(({ id }) => id)).toEqual(['spell1', 'spell2'])
    expect(view.spent).toBe(false)
    expect(viewOf(companion, book(0, 0)).spent).toBe(true)
    expect(viewOf(ledAction(companion), book(0, 0))).toMatchObject({
      pools: null,
      spent: false,
    })
  })

  // Where a spell would still be cast: some slots left, or uses of its own.
  it.each<[string, SheetAction, SheetSpellSection[]]>([
    [
      'two at a time, with one left of each level',
      {
        ...companion,
        activity: {
          ...slotWay.activity!,
          spellSlot: { level: 1, amount: 2, levels: [1, 2] },
        },
      },
      book(1, 1),
    ],
    [
      'none left, with uses of its own',
      { ...companion, uses: { value: 2, max: 2, recovery: 'Long Rest' } },
      book(0, 0),
    ],
  ])('is spent by the slots it spends: %s', (_name, action, spellbook) => {
    expect(viewOf(action, spellbook).spent).toBe(true)
  })
})

// Module 0.62.0 (item 144): a feature's way that gives a slot back says so, and is never out of
// slots, as it spends none.
describe('slotNote and viewOf for a slot given back', () => {
  const fontOfMagic = sheetAction({
    id: 'fontOfMagic',
    name: 'Font of Magic',
    activity: {
      ...utilityUse('fmRegain', [
        { counter: { item: 'sorcery' }, amount: null },
      ]),
      slotBack: { levels: [1, 2], costs: [2, 3] },
    },
  })

  it('says "Regains a spell slot"', () => {
    expect(slotNote(fontOfMagic.activity)).toBe('Regains a spell slot')
  })

  it.each([
    ['every slot used', book(0, 0)],
    ['every slot full', book(4, 4)],
  ])(
    'lists the slots it gives back, and is not spent, with %s',
    (_name, spellbook) => {
      const view = viewOf(fontOfMagic, spellbook)
      expect(view.pools?.map(({ id }) => id)).toEqual(['spell1', 'spell2'])
      expect(view.spent).toBe(false)
    },
  )
})

/** Her slots, as `book` has them, with Burning Hands listed at the 1st. */
const handsBook = (first: number, second: number) =>
  book(first, second).map(section =>
    section.id === 'spell1'
      ? {
          ...section,
          spells: [sheetSpell({ id: 'hands', name: 'Burning Hands' })],
        }
      : section,
  )

// Item 139: while "Turn off Cast with no slots left" is on, a use with no slot left for it uses
// nothing: the chips that would are greyed, and its damage goes on its own with nothing spent.
describe('viewOf while Cast is turned off with no slots left', () => {
  const using = (fields: Partial<UseActions> = {}): UseActions => ({
    onUse: jest.fn(),
    sendsAlone: false,
    castOff: true,
    ...fields,
  })

  it('greys the save of a spell with no slot left, its damage going free', () => {
    const view = viewOf(burningHandsAction(), handsBook(0, 0), using())
    expect(view.spent).toBe(true)
    expect(view.uses.save).toBeUndefined()
    expect(view.off).toEqual({ save: true, chip: false, damage: false })
    expect(view.target?.alone).toMatchObject({ item: 'hands', free: true })
  })

  it.each<[string, SheetAction, SheetSpellSection[], Partial<UseActions>]>([
    [
      'with the switch off',
      burningHandsAction(),
      handsBook(0, 0),
      { castOff: false },
    ],
    ['with a slot left', burningHandsAction(), handsBook(0, 1), {}],
    [
      'for a use that spends none',
      burningHandsAction({ consumesSlot: false }),
      handsBook(0, 0),
      {},
    ],
  ])('greys nothing %s', (_name, action, spellbook, fields) => {
    const view = viewOf(action, spellbook, using(fields))
    expect(view.uses.save).toBeDefined()
    expect(view.off).toEqual({ save: false, chip: false, damage: false })
    expect(view.target?.alone).not.toHaveProperty('free')
  })

  it('greys nothing of a way that gives a slot back', () => {
    const fontOfMagic = sheetAction({
      id: 'fontOfMagic',
      name: 'Font of Magic',
      activity: {
        ...utilityUse('fmRegain', []),
        slotBack: { levels: [1, 2], costs: [2, 3] },
      },
    })
    const view = viewOf(fontOfMagic, book(0, 0), using())
    expect(view.uses.chip).toBeDefined()
    expect(view.off.chip).toBe(false)
  })

  it('greys a feature’s own chip with no slot of its way left', () => {
    const view = viewOf(companion, book(0, 0), using())
    expect(view.uses.chip).toBeUndefined()
    expect(view.off.chip).toBe(true)
  })

  // Item 174 with it: a spell finished from its card in Foundry greys as any other, its row still
  // saying who finishes it.
  it('greys the Cast of a spell finished from its card, its row saying both', () => {
    const command = sheetAction({
      id: 'command',
      name: 'Command',
      type: 'spell',
      level: 1,
      activity: { ...utilityUse('order'), type: 'order', inFoundry: true },
    })
    const spellbook = book(0, 0).map(section =>
      section.id === 'spell1'
        ? {
            ...section,
            spells: [sheetSpell({ id: 'command', name: 'Command' })],
          }
        : section,
    )
    const view = viewOf(command, spellbook, using())
    expect(view.off.chip).toBe(true)
    expect(
      rowNotes(command, {
        spent: view.spent,
        foundry: false,
        role: 'player',
      }).filter(Boolean),
    ).toEqual(['No slots left', 'Gamemaster finishes'])
  })

  // A concentration spell's later damage is rolled while it's held, which no slot is spent on.
  it.each<[string, boolean, readonly string[] | undefined, boolean]>([
    ['held', true, ['hands'], false],
    ['no longer held', true, [], true],
    ['where the sheet says nothing of concentration', true, undefined, false],
    ['that takes no concentration', false, [], false],
  ])(
    'greys the damage of a concentration spell %s',
    (_name, concentration, concentrating, greyed) => {
      const view = viewOf(
        burningHandsAction({ concentration }),
        handsBook(0, 0),
        using({ concentrating }),
      )
      expect(view.off.damage).toBe(greyed)
    },
  )
})

// Module 0.58.0 (item 129): what a row says of a use made as it is, and what the tray says is left.
describe('inFoundryNote and finishingOf', () => {
  const marked = (type: string) => ({
    ...summonUse('use'),
    type,
    summon: undefined,
    inFoundry: true as const,
  })

  // Changed on purpose (item 174, Q12): a use finished from its card says who finishes it, by the
  // seat, where a summoning said "No creature in Foundry"; from module 0.62.0 one of any kind is.
  it.each([
    [
      'a summoning marked',
      marked('summon'),
      'Gamemaster finishes',
      'You finish',
      'card',
    ],
    [
      'a homebrew kind marked',
      marked('order'),
      'Gamemaster finishes',
      'You finish',
      'card',
    ],
    [
      'a transformation marked',
      marked('transform'),
      'Gamemaster transforms',
      'Gamemaster transforms',
      'transform',
    ],
    [
      'a summoning that places its creature',
      summonUse('use'),
      undefined,
      undefined,
      undefined,
    ],
    ['nothing', null, undefined, undefined, undefined],
    // Module 0.59.0 (item 132): one with a choice is cast from here, its row's Cast as any other;
    // the Gamemaster transforms from its card, but where the game does as it's cast.
    [
      'a transformation with a choice',
      transformUse('use'),
      undefined,
      undefined,
      'transform',
    ],
    [
      'a transformation with a choice the game makes as it’s cast',
      transformUse('use', { atOnce: true }),
      undefined,
      undefined,
      undefined,
    ],
  ])(
    'says of %s: %p at the player’s seat, %p at the Gamemaster’s, leaving %p',
    (_name, use, playerNote, gmNote, finishing) => {
      expect(inFoundryNote(use, 'player')).toBe(playerNote)
      expect(inFoundryNote(use, 'gm')).toBe(gmNote)
      expect(finishingOf(use)).toBe(finishing)
    },
  )

  // Item 174: a use finished in Foundry is cast from here, whatever its kind and damage; its row's
  // chip is Cast, not a damage chip, as for an enchantment.
  it.each([
    ['unmarked, rolls its damage', undefined, true],
    ['marked, is cast', true as const, false],
  ])('a homebrew use with damage, %s', (_name, inFoundry, damage) => {
    const action = sheetAction({
      id: 'row',
      name: 'Row',
      damage: [{ formula: '2d6', type: 'Fire', healing: false }],
      activity: { ...marked('order'), inFoundry },
    })
    const { uses } = viewOf(action, [], {
      onUse: jest.fn(),
      sendsAlone: false,
    })
    expect([!!uses.damage, !!uses.chip]).toEqual([damage, !damage])
  })

  // Module 0.62.0 (item 150): the one creature a transformation used as it is turns into, for the
  // tray, where the sheet names it.
  it.each([
    [
      'a transformation marked, naming its creature',
      { ...marked('transform'), form: 'Wolf' },
      'Wolf',
    ],
    ['a transformation marked, naming none', marked('transform'), undefined],
    [
      'a summoning marked, as no transformation',
      { ...marked('summon'), form: 'Wolf' },
      undefined,
    ],
    [
      'a transformation with a choice, not marked',
      { ...transformUse('use'), form: 'Wolf' },
      undefined,
    ],
    ['nothing', null, undefined],
  ])('names the creature of %s: %p', (_name, use, form) => {
    expect(formOf(use)).toBe(form)
  })
})

// Module 0.58.0 (item 129): an activity listed beneath a row says who finishes a use made as it is,
// as the row itself does, in place of "Used in Foundry".
describe('activityDetail of a use made as it is', () => {
  const marked = (type: string) => ({
    ...summonUse('way'),
    type,
    summon: undefined,
    inFoundry: true as const,
  })
  const parent = rowOf([slotWay])
  const detailOf = (activity: SheetActivity['activity']) =>
    joinParts(
      ...activityDetail({ ...slotWay, activity }, parent, false, {
        role: 'player',
      }),
    ) ?? ''

  // Changed on purpose (item 174, Q12): a summoning marked says who finishes it.
  it.each([
    ['a transformation marked', marked('transform'), 'Gamemaster transforms'],
    ['a summoning marked', marked('summon'), 'Gamemaster finishes'],
    ['a summoning that places its creature', summonUse('way'), ''],
    ['one the app leaves to Foundry', null, 'Used in Foundry'],
  ])('says of %s: %p', (_name, activity, said) => {
    const detail = detailOf(activity)
    for (const words of [
      'Gamemaster transforms',
      'Gamemaster finishes',
      'Used in Foundry',
    ]) {
      expect(detail.includes(words)).toBe(words === said)
    }
  })
})
