import { act, renderHook } from '@testing-library/react'
import { useBeasts } from './use-beasts'
import type { WildShapeForms } from '@/features/rolling/types'
import type { BeastEntry } from '@/types/sending-stone'

/** A Beast the game lists, named for it. */
const beastOf = (name: string): BeastEntry => ({
  uuid: `Compendium.dnd5e.monsters.Actor.${name.padEnd(16, '0')}`,
  name,
  img: null,
  size: 'Medium',
  cr: 0.25,
  ac: 12,
  speeds: ['Walk 40 ft'],
  known: false,
})

/** What the game lists, one Beast named for it, by the rules a 2nd-level druid learns by. */
const formsOf = (name: string): WildShapeForms => ({
  forms: [beastOf(name)],
  more: false,
  limits: { count: 4, cr: 0.25, fly: false },
})

/** A reader whose answers come when the test gives them, each to its own ask. */
function heldReader() {
  const answers: Array<(forms: WildShapeForms) => void> = []
  const read = jest.fn(
    () =>
      new Promise<WildShapeForms>(resolve => {
        answers.push(resolve)
      }),
  )
  return { read, answers }
}

describe('features/sheet/wild-shape/use-beasts, from module 0.40.0 (item 136)', () => {
  it('keeps the latest ask’s answer, an earlier one coming after it dropped', async () => {
    const { read, answers } = heldReader()
    const { result } = renderHook(() => useBeasts(read))
    act(() => result.current.loadBeasts())
    act(() => result.current.loadBeasts())
    expect(read).toHaveBeenCalledTimes(2)
    expect(result.current.beasts).toEqual({ status: 'loading' })
    await act(async () => answers[1](formsOf('Wolf')))
    const wolf = { status: 'done', forms: [beastOf('Wolf')], more: false }
    expect(result.current.beasts).toEqual(wolf)
    await act(async () => answers[0](formsOf('Panther')))
    expect(result.current.beasts).toEqual(wolf)
  })

  it('says why the game didn’t list them, unless a later ask is still out', async () => {
    const { read, answers } = heldReader()
    const { result } = renderHook(() => useBeasts(read))
    act(() => result.current.loadBeasts())
    await act(async () => answers[0]({ reason: 'unavailable' }))
    expect(result.current.beasts).toEqual({
      status: 'failed',
      reason: 'unavailable',
    })
    act(() => result.current.loadBeasts())
    act(() => result.current.loadBeasts())
    await act(async () => answers[1]({ reason: 'compendium' }))
    expect(result.current.beasts).toEqual({ status: 'loading' })
  })
})
