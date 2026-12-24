import { laterRollOf } from './utils'
import { usedBy } from '@/mocks/alone'
import { activityOf, bookOf, dealing, FREE, spellOf } from '@/mocks/later-rolls'
import { sheetAction } from '@/mocks/sending-stone'
import type { SheetActivity, SheetSpell } from '@/types/sending-stone'

/** An activity of an item's pressed, as its row, or a favorite of it, has it. */
const press = (item: string, activity: string) =>
  sheetAction({
    id: item,
    name: 'Pressed',
    activity: usedBy(activity, 'save'),
  })

describe('features/sheet/components/kept-rolls/utils', () => {
  describe('laterRollOf', () => {
    /** What a press on a spell's later activity is, both as the sheet says them. */
    const pressed = (
      later: Partial<SheetActivity>,
      spell: Partial<SheetSpell>,
      [item, activity] = ['spell', 'later'],
    ) =>
      laterRollOf(
        press(item, activity),
        bookOf([
          spellOf(
            'spell',
            'Spell',
            [
              activityOf('first', 'Cast', 'save', {
                ...FREE,
                ...dealing('5d8', 'Fire'),
              }),
              activityOf('later', 'Later', 'save', { ...FREE, ...later }),
            ],
            spell,
          ),
        ]),
      )
    const fire = dealing('5d8', 'Fire')
    const spending = (amount: number | null) => ({
      ...fire,
      activity: {
        ...usedBy('later', 'save'),
        spends: [{ counter: { item: 'spell' }, amount }],
      },
    })
    const staff = { castFrom: { id: 'staff', name: 'Staff of Fire' } }

    it.each<[string, Partial<SheetActivity>, Partial<SheetSpell>]>([
      ['damage that spends no slot', fire, {}],
      ['a formula', { rollFormula: { formula: '1d4', name: null } }, {}],
      ['a cantrip’s', { ...fire, consumesSlot: undefined }, { level: 0 }],
      ['one of an item’s copy that says it spends nothing', fire, staff],
      ['one whose cost comes to none', spending(0), {}],
    ])('is %s', (_, later, spell) => {
      expect(pressed(later, spell)).toEqual({
        item: 'spell',
        activity: 'later',
      })
    })

    it.each<[string, Partial<SheetActivity>, Partial<SheetSpell>]>([
      ['one that rolls nothing, as Hex’s Curse New Creature', {}, {}],
      [
        'another way to cast it, for a slot, as Wall of Fire’s Create Ring',
        { ...fire, consumesSlot: undefined },
        {},
      ],
      [
        'one of an item’s copy that casts it from the item again',
        { ...fire, consumesSlot: undefined },
        staff,
      ],
      [
        'a free casting',
        { ...fire, forward: { charges: 1, short: false } },
        {},
      ],
      ['one that spends a use', spending(1), {}],
      ['one whose cost can’t be counted', spending(null), {}],
      [
        'one that spends Hit Dice, which only its plan says',
        {
          ...fire,
          tableDamage: { ...fire.tableDamage!, spends: ['uses' as const] },
        },
        {},
      ],
      [
        'one used only in Foundry',
        { ...fire, type: 'transform', activity: null },
        {},
      ],
    ])('isn’t %s', (_, later, spell) => {
      expect(pressed(later, spell)).toBeUndefined()
    })

    it('isn’t what casts the spell, nor anything of another item', () => {
      expect(pressed(fire, {}, ['spell', 'first'])).toBeUndefined()
      expect(pressed(fire, {}, ['feature', 'later'])).toBeUndefined()
    })
  })
})
