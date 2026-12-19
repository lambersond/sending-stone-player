import { act, renderHook } from '@testing-library/react'
import { useSlotConfirm } from './use-slot-confirm'
import { sheetAction, sheetSpell } from '@/mocks/sending-stone'
import type { Picked, Picking } from './types'
import type { SheetSpellSection } from '@/types/sending-stone'

/** A wizard's slots: none of the 2nd left, one 3rd. */
const spellbook: SheetSpellSection[] = [
  {
    id: 'spell2',
    label: '2nd Level',
    slots: { value: 0, max: 2, level: 2 },
    spells: [sheetSpell({ id: 'mirror', name: 'Mirror Image', level: 2 })],
  },
  {
    id: 'spell3',
    label: '3rd Level',
    slots: { value: 1, max: 2, level: 3 },
    spells: [],
  },
]
const mirrorImage: Picking = {
  kind: 'use',
  action: sheetAction({
    id: 'mirror',
    name: 'Mirror Image',
    type: 'spell',
    level: 2,
  }),
}
const atThird: Picked = { targets: [], self: true, slot: 'spell3' }

const confirming = (castOff: boolean, picking = mirrorImage) => {
  const onPick = jest.fn()
  const hook = renderHook(
    ({ picking: shown }) =>
      useSlotConfirm({ picking: shown, spellbook, castOff, onPick }),
    { initialProps: { picking } },
  )
  return { onPick, ...hook }
}

describe('useSlotConfirm (item 139)', () => {
  it.each<[string, boolean, Picked]>([
    ['the switch off', false, atThird],
    [
      'a slot of its own level',
      true,
      { targets: [], self: true, slot: 'spell2' },
    ],
  ])('sends a pick at once with %s', (_, castOff, picked) => {
    const { result, onPick } = confirming(castOff)

    act(() => result.current.pick(picked))

    expect(onPick).toHaveBeenCalledWith(picked)
    expect(result.current.open).toBe(false)
  })

  it('holds a pick of a higher slot while the switch is on, with its words', () => {
    const { result, onPick } = confirming(true)

    act(() => result.current.pick(atThird))

    expect(onPick).not.toHaveBeenCalled()
    expect(result.current).toMatchObject({
      open: true,
      verb: 'Cast',
      words: {
        title: 'Cast with a 3rd-level spell slot?',
        body: 'No 2nd-level spell slots are left for Mirror Image. 1 of 2 left, 0 once it’s spent.',
      },
    })
  })

  it('sends the pick held, once, on its verb', async () => {
    const { result, onPick } = confirming(true)
    act(() => result.current.pick(atThird))

    await act(() => result.current.onConfirm())

    expect(onPick).toHaveBeenCalledTimes(1)
    expect(onPick).toHaveBeenCalledWith(atThird)
  })

  it('sends nothing on Back, and closes', () => {
    const { result, onPick } = confirming(true)
    act(() => result.current.pick(atThird))

    act(() => result.current.onBack())

    expect(onPick).not.toHaveBeenCalled()
    expect(result.current.open).toBe(false)
  })

  it('asks nothing of a new picking for a pick held for an earlier one', () => {
    const { result, rerender } = confirming(true)
    act(() => result.current.pick(atThird))

    rerender({ picking: { ...mirrorImage } })

    expect(result.current.open).toBe(false)
  })
})
