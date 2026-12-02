import { act, renderHook } from '@testing-library/react'
import { useCounterWaits } from './use-counter-waits'
import { chargingSheet, counted } from '@/mocks/sending-stone'
import type { TableRollState } from '@/types/roll'
import type { CharacterSheet } from '@/types/sending-stone'

// A counter restored from here (module 0.58.0, ROADMAP item 128) waits for the game, as a pool of
// spell slots does: useSettle's own rules are pinned beside it; this pins what the counters add, a
// wait kept for each counter, and the sheet showing that counter at another count than it was sent
// from as the game's answer.

const LUCKY = { item: 'lucky' } as const

/** The charging sheet with Lucky at `value` of 3 left, as the game sends it. */
function luckyAt(value: number): CharacterSheet {
  const sheet = chargingSheet()
  for (const feature of sheet.features[0].features) {
    if (feature.id === 'lucky') feature.uses = counted(value, 3, LUCKY)
  }
  return sheet
}

const stateOf = (status: TableRollState['status']) =>
  new Map<string, TableRollState>([['line-1', { status }]])

type Props = {
  states: ReadonlyMap<string, TableRollState>
  sheet: CharacterSheet
}

const waits = () => {
  const initialProps: Props = { states: new Map(), sheet: luckyAt(0) }
  return renderHook(
    ({ states, sheet }: Props) => useCounterWaits(states, sheet),
    { initialProps },
  )
}

describe('features/sheet/components/character-pane/use-counter-waits', () => {
  beforeEach(() => {
    jest.useFakeTimers()
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it('waits for a counter restored until the sheet shows it at another count than it was sent from', () => {
    const { result, rerender } = waits()
    expect(result.current.waiting(LUCKY)).toBe(false)
    act(() => result.current.sent({ id: 'line-1', counter: LUCKY, from: 0 }))
    expect(result.current.waiting(LUCKY)).toBe(true)
    rerender({ states: stateOf('done'), sheet: luckyAt(0) })
    expect(result.current.waiting(LUCKY)).toBe(true)
    expect(result.current.waiting({ item: 'sorcery' })).toBe(false)
    rerender({ states: stateOf('done'), sheet: luckyAt(1) })
    expect(result.current.waiting(LUCKY)).toBe(false)
  })
})
