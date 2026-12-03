import {
  isRestoreId,
  menuItems,
  moveExtras,
  restoredKey,
  restoreItems,
} from './utils'
import { counted } from '@/mocks/sending-stone'
import type { RestoreChoice, RestoreOffer } from '../restoring/types'

// Module 0.58.0 (item 128): what Restore's items are made from.
/** Restoring so many of Wild Shape, with these uses left of 2. */
const offer = (value: number, count = 1): RestoreOffer => ({
  key: 'item:phbdrdWildShape0:',
  counter: { item: 'phbdrdWildShape0' },
  name: 'Wild Shape',
  count,
  from: value,
  uses: counted(value, 2, { item: 'phbdrdWildShape0' }),
})
const choiceOf = (offers: RestoreOffer[], waiting = false): RestoreChoice => ({
  offers,
  choose: jest.fn(),
  waiting: () => waiting,
})
const shown = (choice: RestoreChoice) =>
  restoreItems(choice).map(({ id, label, hint, disabled }) => ({
    id,
    label,
    hint,
    disabled,
  }))

describe('features/sheet/components/item-menu/utils', () => {
  // ROADMAP item 47: a skill's or a tool's roll menu among the favorites. The first that moves has
  // no Move up and the last no Move down, as `stepOrders` leaves each out; what's offered does the
  // move it was handed.
  const up = jest.fn()
  const down = jest.fn()

  it.each([
    ['no move where the favorite may not move', undefined, []],
    ['Move down alone on the first of them', { down }, [['Move down', down]]],
    ['Move up alone on the last', { up }, [['Move up', up]]],
    [
      'Move up, then Move down, on one between, each doing its own',
      { up, down },
      [
        ['Move up', up],
        ['Move down', down],
      ],
    ],
  ])('hands a roll’s menu %s', (_, moves, offered) => {
    expect(
      moveExtras(moves).map(({ label, onChoose }) => [label, onChoose]),
    ).toEqual(offered)
  })

  // Module 0.58.0 (item 128): Restore on a row's menu, one item a counter, after Prepare.
  describe('restoreItems', () => {
    it('names each counter restored, how many, and how many are left, by an id of its key', () => {
      expect(shown(choiceOf([offer(1)]))).toEqual([
        {
          id: 'restore:item:phbdrdWildShape0:',
          label: 'Restore 1 · Wild Shape',
          hint: '1 of 2 left',
          disabled: undefined,
        },
      ])
      const [{ id }] = restoreItems(choiceOf([offer(1)]))
      expect(isRestoreId(id)).toBe(true)
      expect(restoredKey(id)).toBe('item:phbdrdWildShape0:')
      expect(isRestoreId('favorite')).toBe(false)
    })

    it.each([
      ['none used', offer(2), false, 'None used'],
      ['more than are used', offer(1, 2), false, 'None used'],
      ['one on its way', offer(0), true, 'It’s on its way already'],
    ])('greys one out with %s', (_name, given, waiting, why) => {
      expect(shown(choiceOf([given], waiting))[0].disabled).toBe(why)
    })

    it('offers none without a choice', () => {
      expect(restoreItems(undefined)).toEqual([])
    })

    it('comes after Prepare, before Send to…', () => {
      expect(
        menuItems({
          favorite: { op: 'add', waiting: false, choose: jest.fn() },
          prepare: { op: 'prepare', waiting: false, choose: jest.fn() },
          restore: choiceOf([offer(1)]),
          send: jest.fn(),
          effects: [],
        }).map(({ label }) => label),
      ).toEqual([
        'Add to favorites',
        'Prepare',
        'Restore 1 · Wild Shape',
        'Send to…',
      ])
    })
  })
})
