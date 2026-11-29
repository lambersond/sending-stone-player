import { poolsOf } from './utils'
import type { SheetSpellSection } from '@/types/sending-stone'

// The pools of slots the Actions tab's Spell slots box lists (v0.55).

// Nothing here is stored, but each test starts with this browser's storage empty all the same.
afterEach(() => localStorage.clear())

const section = (
  id: string,
  label: string,
  slots: SheetSpellSection['slots'],
  spells: SheetSpellSection['spells'] = [],
): SheetSpellSection => ({ id, label, slots, spells })

describe('actions-tab utils', () => {
  it('lists each section with a slot of its own, in the spellbook’s order, and no other', () => {
    expect(
      poolsOf([
        section('spell0', 'Cantrips', null),
        // As the spellbook gives them, Pact Magic before the spell levels.
        section('pact', 'Pact Magic — 3rd Level', {
          value: 1,
          max: 2,
          level: 3,
        }),
        section('spell1', '1st Level', { value: 0, max: 4, level: 1 }),
        // A level with no slots at all, as dnd5e registers for a spell of it.
        section('spell2', '2nd Level', { value: 0, max: 0, level: 2 }),
        section('innate', 'Innate', null),
        // A module's own pool, its level not sent.
        section('psi3', 'Psionics', { value: 3, max: 5 }),
      ]),
    ).toEqual([
      {
        id: 'pact',
        label: 'Pact Magic — 3rd Level',
        level: 3,
        value: 1,
        max: 2,
      },
      // All used, and none of its spells listed: it has its row.
      { id: 'spell1', label: '1st Level', level: 1, value: 0, max: 4 },
      { id: 'psi3', label: 'Psionics', level: null, value: 3, max: 5 },
    ])
    expect(poolsOf([])).toEqual([])
  })
})
