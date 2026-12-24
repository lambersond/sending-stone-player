import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CharacterPane } from '../components/character-pane/character-pane'
import { TOASTS_KEY } from '@/features/rolling/utils/roll-toasts'
import { activityOf, bookOf, dealing, FREE, spellOf } from '@/mocks/later-rolls'
import { DONE_HEAD } from '@/mocks/results'
import { characterSheet } from '@/mocks/sending-stone'
import { toTableSheet } from '@/utils/table-view'
import type { SheetSpell } from '@/types/sending-stone'
import type { ComponentProps } from 'react'

/*
 * A spell's later rolls (ROADMAP item 192): what a press on one leaves on the sheet. Which rolls
 * those are is their unit's to pin (`kept-rolls/utils.test.ts`).
 */

// Without WebGL the renderer is never ready, so rolls resolve at once, without dice.
jest.mock(
  '@lambersond/3d-dice-react',
  () => jest.requireActual('@/mocks/dice-renderer').NO_DICE_RENDERER,
)

const GAME = 'https://my-game.forge-vtt.com'

const falseLife = spellOf('life', 'False Life', [
  activityOf('ward', 'Heal', 'heal', {
    damage: [
      { formula: '1d4 + 4', type: 'Temporary Hit Points', healing: true },
    ],
  }),
])
const hex = spellOf(
  'hex',
  'Hex',
  [
    activityOf('curse', 'Cast', 'utility'),
    activityOf('bonus', 'Bonus Hex Damage', 'damage', {
      ...FREE,
      ...dealing('1d6', 'Necrotic'),
    }),
  ],
  { concentration: true },
)
/** Wall of Fire, its Create Ring spending a slot as its first does, or nothing once it's held. */
const wallOfFire = (held = false) =>
  spellOf(
    'wall',
    'Wall of Fire',
    [
      activityOf('line', 'Cast', 'save', dealing('5d8', 'Fire')),
      activityOf('ring', 'Create Ring', 'save', {
        ...(held && FREE),
        ...dealing('5d8', 'Fire'),
      }),
    ],
    { level: 4, concentration: true },
  )

/**
 * Ari, a caster with these spells, concentrating on one of them or on none; with slots of the 4th
 * alone, so that nothing asks at which level.
 */
const caster = (spells: SheetSpell[], held?: SheetSpell) =>
  toTableSheet(
    characterSheet({
      spells: bookOf(spells, [4]),
      concentration: {
        effects: held ? [{ id: 'effect', name: held.name, item: held.id }] : [],
      },
    }),
    GAME,
  )

/** The game, which makes everything it's sent: what was posted, in order. */
const playing = () => {
  const posted: Record<string, unknown>[] = []
  globalThis.fetch = jest.fn(async (url: string, init?: RequestInit) => {
    if (init?.method === 'POST') {
      posted.push(JSON.parse(String(init.body)) as Record<string, unknown>)
      return {
        ok: true,
        status: 202,
        json: async () => ({ id: `req-${posted.length}` }),
      } as Response
    }
    const id = String(url).split('/').at(-1) ?? ''
    const { kind } = posted[Number(id.replace('req-', '')) - 1]
    const made =
      kind === 'use' ? { rolls: [], use: { type: 'utility' } } : { total: 7 }
    return {
      ok: true,
      status: 200,
      json: async () => ({ id, ...DONE_HEAD, visible: true, ...made }),
    } as Response
  }) as typeof fetch
  return posted
}

type Pane = Partial<ComponentProps<typeof CharacterPane>>

const pane = (props: Pane) => (
  <CharacterPane
    characterId='char-1'
    name='Ari'
    sheet={caster([])}
    rollsToTable={['use', 'attack', 'damage']}
    {...props}
  />
)

type User = ReturnType<typeof userEvent.setup>
/** The player, by the tests' clock, which waiting for something turns on. */
const player = () =>
  userEvent.setup({ advanceTimers: jest.advanceTimersByTime })
const show = (user: User, tab: string) =>
  user.click(screen.getByRole('tab', { name: new RegExp(`^${tab}`) }))
const press = (user: User, name: string) =>
  user.click(screen.getByRole('button', { name }))
/** Opens a row by its name, for the rolls beneath it. */
const open = (user: User, name: string) =>
  user.click(
    screen.getByRole('button', {
      name: new RegExp(`^${name}`),
      expanded: false,
    }),
  )

/** Each line there is, by its row's name, with what it's of where that's named, in order. */
const lines = () =>
  [...document.querySelectorAll<HTMLElement>('[data-row-roll]')].map(line => {
    const row = line.closest('li')?.textContent ?? ''
    const [name] = /^(?:False Life|Hex|Wall of Fire)/.exec(row) ?? []
    const [, part] = /^([^:]+): /.exec(line.textContent ?? '') ?? []
    return [name, part]
  })

// The game is asked after a request once a second.
const SOON = { timeout: 5000 }

beforeEach(() => {
  jest.useFakeTimers()
  globalThis.localStorage.clear()
  // These read the lines, whose words the toasts would say again.
  globalThis.localStorage.setItem(TOASTS_KEY, 'off')
})

afterEach(() => {
  jest.useRealTimers()
  jest.restoreAllMocks()
})

describe('a spell’s later rolls (ROADMAP item 192)', () => {
  it('leave other rows’ lines there, as they were when each was pressed', async () => {
    const user = player()
    playing()
    const spells = [falseLife, hex, wallOfFire()]
    const { rerender } = render(pane({ sheet: caster(spells) }))
    await show(user, 'Spells')
    await open(user, 'Hex')
    await open(user, 'Wall of Fire')

    await press(user, 'False Life healing, 1d4 + 4')
    await press(user, 'Hex (Bonus Hex Damage) damage, 1d6')
    const both = [
      ['False Life', undefined],
      ['Hex', 'Bonus Hex Damage'],
    ]
    expect(lines()).toEqual(both)

    // Another way to cast a spell is a use, which clears them.
    await press(user, 'Wall of Fire (Create Ring) damage, 5d8')
    const ring = [['Wall of Fire', 'Create Ring']]
    expect(lines()).toEqual(ring)
    // Held, that way spends nothing: it was the spell's casting as it was pressed, all the same.
    const held = wallOfFire(true)
    rerender(pane({ sheet: caster([falseLife, hex, held], held) }))
    expect(lines()).toEqual(ring)
    await press(user, 'Hex (Bonus Hex Damage) damage, 1d6')
    expect(lines()).toEqual([['Hex', 'Bonus Hex Damage'], ...ring])

    // Each is closed on its own.
    await press(user, 'Close Wall of Fire (Create Ring)’s result')
    await waitFor(
      () => expect(lines()).toEqual([['Hex', 'Bonus Hex Damage']]),
      SOON,
    )
  })
})
