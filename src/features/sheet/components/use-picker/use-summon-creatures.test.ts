import { act, renderHook } from '@testing-library/react'
import { useSummonCreatures } from './use-summon-creatures'
import type { SummonCreatureList } from '@/features/rolling/types'
import type { SummonCreaturesInput } from '@/types/roll'

/** A listing of Conjure Animals' creatures at a level, as the picker asks for one. */
const at = (level: number): SummonCreaturesInput => ({
  item: 'conjureAnimals',
  activity: 'caSummon',
  profile: 'caCr100000000000',
  level,
})

/** What the game lists at a band, one creature named for it. */
const listOf = (name: string, cr: number): SummonCreatureList => ({
  creatures: [
    {
      uuid: `Compendium.dnd5e.monsters.Actor.${name.padEnd(16, '0')}`,
      name,
      img: null,
      size: 'Medium',
      type: 'Beast',
      cr,
      ac: 12,
      speeds: ['Walk 40 ft'],
      source: 'Monsters (SRD)',
    },
  ],
  more: false,
  cr,
})

/** A reader whose answers come when the test gives them, each to its own ask. */
function heldReader() {
  const answers: Array<(list: SummonCreatureList) => void> = []
  const read = jest.fn(
    () =>
      new Promise<SummonCreatureList>(resolve => {
        answers.push(resolve)
      }),
  )
  return { read, answers }
}

describe('features/sheet/use-picker/use-summon-creatures, from module 0.58.0 (item 130)', () => {
  it('keeps the latest ask’s answer, an earlier one coming after it dropped', async () => {
    const { read, answers } = heldReader()
    const { result } = renderHook(() => useSummonCreatures(read))
    act(() => result.current.load(at(3)))
    act(() => result.current.load(at(5)))
    expect(read.mock.calls).toEqual([[at(3)], [at(5)]])
    expect(result.current.listing).toEqual({ status: 'loading' })
    await act(async () => answers[1](listOf('Brown Bear', 2)))
    expect(result.current.listing).toEqual({
      status: 'done',
      list: listOf('Brown Bear', 2),
    })
    await act(async () => answers[0](listOf('Wolf', 1)))
    expect(result.current.listing).toEqual({
      status: 'done',
      list: listOf('Brown Bear', 2),
    })
  })

  it('says why the game didn’t list them, unless a later ask is still out', async () => {
    const { read, answers } = heldReader()
    const { result } = renderHook(() => useSummonCreatures(read))
    act(() => result.current.load(at(3)))
    await act(async () => answers[0]({ reason: 'activity' }))
    expect(result.current.listing).toEqual({
      status: 'failed',
      reason: 'activity',
    })
    act(() => result.current.load(at(5)))
    act(() => result.current.load(at(7)))
    await act(async () => answers[1]({ reason: 'creature' }))
    expect(result.current.listing).toEqual({ status: 'loading' })
  })
})
