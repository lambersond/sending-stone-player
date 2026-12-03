import { renderHook } from '@testing-library/react'
import { useShownCounter } from './use-shown-counter'
import { chargingSheet } from '@/mocks/sending-stone'
import type { CharacterSheet } from '@/types/sending-stone'

// A row's menu looks up the counters its Use spends (module 0.58.0, item 128): every row's lookup,
// and every check of a restore sent, reads the sheet's counters as they were read once for it.

/** The sheet, counting how many times its features are walked. */
function countingSheet(): { sheet: CharacterSheet; walks: () => number } {
  const sheet = chargingSheet()
  const { features } = sheet
  let walks = 0
  Object.defineProperty(sheet, 'features', {
    get: () => {
      walks += 1
      return features
    },
  })
  return { sheet, walks: () => walks }
}

describe('useShownCounter', () => {
  it('reads the sheet once however many counters its rows look up, and again for another sheet', () => {
    const { sheet, walks } = countingSheet()
    const { result, rerender } = renderHook(
      ({ shown }: { shown: CharacterSheet }) => useShownCounter(shown),
      { initialProps: { shown: sheet } },
    )
    const found = [
      result.current({ item: 'sorcery' }),
      result.current({ item: 'lucky' }),
      result.current({ resource: 'primary' }),
      result.current({ item: 'potion' }),
    ]
    rerender({ shown: sheet })
    result.current({ item: 'sorcery' })

    expect(found.map(shown => shown?.name)).toEqual([
      'Sorcery Points',
      'Lucky',
      'Superiority Dice',
      undefined,
    ])
    expect(walks()).toBe(1)

    const next = chargingSheet()
    next.features[0].features[0].uses = {
      ...next.features[0].features[0].uses!,
      value: 2,
    }
    rerender({ shown: next })
    expect(result.current({ item: 'sorcery' })?.uses.value).toBe(2)
  })
})
