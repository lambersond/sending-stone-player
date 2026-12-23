import { renderHook } from '@testing-library/react'
import { useRowRolls } from './use-row-rolls'
import type { LocalRoll, TableRollState } from '@/types/roll'

/** False Life, cast. */
const falseLife: LocalRoll = {
  kind: 'use',
  id: 'u1',
  label: 'False Life',
  spell: true,
  at: 0,
}
/** Its healing, as the game says it will roll it, still to be made there. */
const cast: TableRollState = {
  status: 'done',
  requestId: 'req-1',
  source: { item: 'false-life', activity: 'ward' },
  damage: {
    critical: false,
    healing: true,
    plannable: true,
    rolls: [
      {
        formula: '1d4 + 4',
        type: 'temphp',
        dice: [{ faces: 4, number: 1 }],
      },
    ],
  },
}
/** What was rolled of it, which the game turned down. */
const turnedDown: TableRollState = {
  status: 'refused',
  reason: 'off',
  follows: 'req-1',
}

describe('features/sheet/components/row-roll/use-row-rolls', () => {
  it.each<[string, Record<string, TableRollState>, boolean, boolean]>([
    [
      'what the game turned down, while it takes any',
      { u1: cast, d1: turnedDown },
      true,
      true,
    ],
    [
      'nothing of it while it takes none, as it would be the player’s alone',
      { u1: cast, d1: turnedDown },
      false,
      false,
    ],
    [
      'what the tray offers, whatever the game takes',
      { u1: { ...cast, offer: true } },
      false,
      true,
    ],
  ])('offers %s', (_, states, takesDamage, offered) => {
    const rollDue = jest.fn()
    const { result } = renderHook(() =>
      useRowRolls({
        rolls: [falseLife],
        states: new Map(Object.entries(states)),
        takesDamage,
        rollDue,
      }),
    )
    expect(result.current.rollDue).toBe(offered ? rollDue : undefined)
  })
})
