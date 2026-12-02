import { joinParts } from '../../utils/join-parts'
import {
  activityDetail,
  finishingOf,
  inFoundryNote,
  ledAction,
  otherActivities,
  waysOf,
} from './utils'
import {
  sheetAction,
  summonUse,
  wildCompanionAction,
} from '@/mocks/sending-stone'
import type { SheetAction, SheetActivity } from '@/types/sending-stone'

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
    }
    const led = ledAction(row)
    expect(led.rollFormula).toBeUndefined()
    expect(led.consumesSlot).toBeUndefined()
    expect([led.text, led.uses]).toEqual(['companion-text', row.uses])
  })
})

// Module 0.58.0 (item 129): what a row says of a use made as it is, and what the tray says is left.
describe('inFoundryNote and finishingOf', () => {
  const marked = (type: 'summon' | 'transform') => ({
    ...summonUse('use'),
    type,
    summon: undefined,
    inFoundry: true as const,
  })

  it.each([
    [
      'a summoning marked',
      marked('summon'),
      'No creature in Foundry',
      'summon',
    ],
    [
      'a transformation marked',
      marked('transform'),
      'Gamemaster transforms',
      'transform',
    ],
    [
      'a summoning that places its creature',
      summonUse('use'),
      undefined,
      undefined,
    ],
    ['nothing', null, undefined, undefined],
  ])('says of %s: %p, leaving %p', (_name, use, note, finishing) => {
    expect(inFoundryNote(use)).toBe(note)
    expect(finishingOf(use)).toBe(finishing)
  })
})

// Module 0.58.0 (item 129): an activity listed beneath a row says who finishes a use made as it is,
// as the row itself does, in place of "Used in Foundry".
describe('activityDetail of a use made as it is', () => {
  const marked = (type: 'summon' | 'transform') => ({
    ...summonUse('way'),
    type,
    summon: undefined,
    inFoundry: true as const,
  })
  const parent = rowOf([slotWay])
  const detailOf = (activity: SheetActivity['activity']) =>
    joinParts(...activityDetail({ ...slotWay, activity }, parent, false)) ?? ''

  it.each([
    ['a transformation marked', marked('transform'), 'Gamemaster transforms'],
    ['a summoning marked', marked('summon'), 'No creature in Foundry'],
    ['a summoning that places its creature', summonUse('way'), ''],
    ['one the app leaves to Foundry', null, 'Used in Foundry'],
  ])('says of %s: %p', (_name, activity, said) => {
    const detail = detailOf(activity)
    for (const words of [
      'Gamemaster transforms',
      'No creature in Foundry',
      'Used in Foundry',
    ]) {
      expect(detail.includes(words)).toBe(words === said)
    }
  })
})
