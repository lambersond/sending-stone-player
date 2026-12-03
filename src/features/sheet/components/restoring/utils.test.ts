import { ledAction } from '../action-entry/utils'
import { restoreOffers, whyNotRestored } from './utils'
import { counted, utilityUse, wildCompanionAction } from '@/mocks/sending-stone'
import { counterKey } from '@/utils/sheet-counters'
import type { ShownCounter } from '@/types/counters'
import type { SheetAction, SheetCounter } from '@/types/sending-stone'

// What a row's menu restores, from module 0.58.0 (ROADMAP item 128): the counters its Use spends,
// then its own, each once, as many as one Use spends.

/** Wild Shape, 1 of 2 left, as the druid's sheet shows it. */
const WILD_SHAPE: ShownCounter = {
  name: 'Wild Shape',
  uses: counted(1, 2, { item: 'phbdrdWildShape0' }),
}

/** The sheet's counters, these shown, by how the module names them. */
const shownOf =
  (...shown: ShownCounter[]) =>
  (counter: SheetCounter) =>
    shown.find(
      each =>
        each.uses.counter &&
        counterKey(each.uses.counter) === counterKey(counter),
    )

/** A row whose Use spends these, with its own uses where given. */
const rowOf = (
  spends: { counter: SheetCounter; amount: number | null }[],
  uses: SheetAction['uses'] = null,
): Pick<SheetAction, 'activity' | 'uses'> => ({
  activity: utilityUse('use', spends),
  uses,
})

describe('restoreOffers', () => {
  it("offers Wild Shape on Wild Companion's row, as its led Use spends it", () => {
    expect(
      restoreOffers(ledAction(wildCompanionAction()), shownOf(WILD_SHAPE)),
    ).toEqual([
      {
        key: counterKey({ item: 'phbdrdWildShape0' }),
        counter: { item: 'phbdrdWildShape0' },
        name: 'Wild Shape',
        count: 1,
        from: 1,
        uses: WILD_SHAPE.uses,
      },
    ])
  })

  it('offers what a Use spends first, then the row’s own, each once, as many as one Use spends', () => {
    const own = counted(3, 5, { item: 'staff' })
    const sorcery = {
      name: 'Sorcery Points',
      uses: counted(8, 20, { item: 'sorcery' }),
    }
    const offers = restoreOffers(
      rowOf(
        [
          { counter: { item: 'sorcery' }, amount: 2 },
          { counter: { item: 'staff' }, amount: 3 },
        ],
        own,
      ),
      shownOf(sorcery, { name: 'Staff of Power', uses: own }),
    )
    expect(offers.map(({ name, count, from }) => [name, count, from])).toEqual([
      ['Sorcery Points', 2, 8],
      ['Staff of Power', 3, 3],
    ])
  })

  it.each([
    ['a formula', null, 1],
    ['a part', 1.5, 1],
    ['none, as a row’s own its Use spends not', undefined, 1],
  ])('offers 1 of a counter whose cost is %s', (_name, amount, count) => {
    const own = counted(1, 4, { item: 'staff' })
    const spends =
      amount === undefined ? [] : [{ counter: { item: 'staff' }, amount }]
    expect(
      restoreOffers(
        rowOf(spends, own),
        shownOf({ name: 'Staff', uses: own }),
      ).map(offer => offer.count),
    ).toEqual([count])
  })

  it('offers none of a counter a Use gives back or costs nothing of, nor one the sheet shows not', () => {
    expect(
      restoreOffers(
        rowOf([
          { counter: { item: 'phbdrdWildShape0' }, amount: -1 },
          { counter: { item: 'phbdrdWildShape0' }, amount: 0 },
          { counter: { item: 'nowhere' }, amount: 1 },
        ]),
        shownOf(WILD_SHAPE),
      ),
    ).toEqual([])
  })
})

describe('whyNotRestored', () => {
  it.each([
    ['one used', 1, 2, 1, false, undefined],
    ['none used', 2, 2, 1, false, 'None used'],
    ['more than are used', 1, 2, 2, false, 'None used'],
    ['one on its way already', 1, 2, 1, true, 'It’s on its way already'],
    ['none used, one on its way', 2, 2, 1, true, 'None used'],
  ])('says of %s: %p', (_name, value, max, count, waiting, why) => {
    expect(whyNotRestored({ value, max }, count, waiting)).toBe(why)
  })
})
