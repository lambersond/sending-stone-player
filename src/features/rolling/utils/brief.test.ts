import { cameTo, tableLine } from './brief'
import type { LocalDamage, LocalExtra, TableRollState } from '@/types/roll'

// What a sheet's row says of the damage or healing that followed its use, from the words of its
// toast (ROADMAP item 190); the toasts' own words are pinned by `roll-toasts.test.ts`.

const die = (text: string, ...values: number[]): LocalExtra => ({
  text,
  values,
  value: values.reduce((sum, value) => sum + value, 0),
})
const damage = (fields: Partial<LocalDamage> = {}): LocalDamage => ({
  kind: 'damage',
  id: 'd1',
  label: 'Flame Strike damage',
  total: 9,
  critical: false,
  healing: false,
  parts: [{ type: 'Fire', total: 9, terms: [die('2d6', 4, 5)] }],
  at: 0,
  ...fields,
})
const parts = [
  { type: 'Fire', total: 9, terms: [die('2d6', 4, 5)] },
  { type: 'Radiant', total: 5, terms: [die('1d6', 5)] },
]
const made: TableRollState = { status: 'done', visible: true, total: 14 }

describe('features/rolling/utils/brief', () => {
  it.each<
    [string, LocalDamage, TableRollState | undefined, string | undefined]
  >([
    ['its total and its kind', damage(), undefined, '9 Fire'],
    [
      'its total alone where it has no kind',
      damage({ parts: [{ type: null, total: 9, terms: [die('2d6', 4, 5)] }] }),
      undefined,
      '9',
    ],
    [
      'its parts, where it has more than one',
      damage({ total: 14, parts }),
      undefined,
      '14 · 9 Fire + 5 Radiant',
    ],
    [
      'its marks, as its toast has them',
      damage({ critical: true, maximized: true }),
      undefined,
      '9 Fire · Critical hit · Maximum',
    ],
    [
      'the game’s total and no parts, where the game threw them',
      damage({
        total: 0,
        parts: parts.map(part => ({ ...part, total: 0, terms: [] })),
      }),
      made,
      '14',
    ],
    [
      'the game’s total and no parts, where it throws a die again itself',
      damage({
        total: 14,
        parts: [
          {
            type: 'Fire',
            total: 9,
            terms: [
              {
                ...die('2d6r1', 4, 5),
                thrown: [{ value: 1, active: false, rerolled: true }],
              },
            ],
          },
          parts[1],
        ],
      }),
      { ...made, total: 11 },
      '11',
    ],
    [
      'nothing, until the game that threw them says',
      damage({ total: 0, parts: [{ type: 'Fire', total: 0, terms: [] }] }),
      { status: 'rolling' },
      undefined,
    ],
  ])('says what damage came to: %s', (_, roll, state, words) => {
    expect(cameTo(roll, state)).toBe(words)
  })

  it('leaves the total at the table out where it was said, but not one that differs', () => {
    const roll = damage({ total: 14, parts })
    const line = (said?: number | string) =>
      tableLine(roll, made, 'player', undefined, said)?.text
    expect(line()).toBe('At the table: 14')
    expect(line(14)).toBe('At the table')
    expect(line(12)).toBe('At the table: 14')
  })
})
