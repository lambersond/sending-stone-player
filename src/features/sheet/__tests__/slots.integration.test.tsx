import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CharacterPane } from '../components/character-pane/character-pane'
import { TOASTS_KEY } from '@/features/rolling/utils/roll-toasts'
import { chargingSheet, counted } from '@/mocks/sending-stone'
import { toTableSheet } from '@/utils/table-view'
import type { CharacterSheet } from '@/types/sending-stone'

/*
 * A slot given back, from module 0.62.0 (item 144): Ember's Font of Magic, from its row to the use
 * sent with the slot chosen, each of her levels named with what it costs in Sorcery Points.
 */

// Without WebGL the renderer is never ready, so rolls resolve at once, without dice.
jest.mock(
  '@lambersond/3d-dice-react',
  () => jest.requireActual('@/mocks/dice-renderer').NO_DICE_RENDERER,
)

const GAME = 'https://my-game.forge-vtt.com'

/** The game, which takes each request and never answers it: everything posted, in order. */
const answering = () => {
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
    return {
      ok: true,
      status: 200,
      json: async () => ({ id, status: 'pending' }),
    } as Response
  }) as typeof fetch
  return posted
}

/** Ember's sheet, sending uses to the table. */
const renderEmber = (sheet: CharacterSheet = chargingSheet()) =>
  render(
    <CharacterPane
      characterId='char-ember'
      name='Ember'
      sheet={toTableSheet(sheet, GAME)}
      rollsToTable={['use']}
    />,
  )

/** Ember's sheet with only so many Sorcery Points left, her feature's count and her action's. */
const withPoints = (left: number) => {
  const sheet = chargingSheet()
  const sorcery = counted(left, 20, { item: 'sorcery' })
  sheet.features[0].features[0].uses = sorcery
  sheet.actions[0].actions[0].uses = sorcery
  return sheet
}

/** Font of Magic's picker, opened from its row's Use. */
const openFont = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.click(screen.getByRole('tab', { name: /^Actions/ }))
  const row = screen
    .getByRole('button', { name: 'Use Font of Magic' })
    .closest('li')!
  expect(row).toHaveTextContent('Regains a spell slot')
  await user.click(
    within(row).getByRole('button', { name: 'Use Font of Magic' }),
  )
  const picker = screen.getByRole('dialog', { name: 'Font of Magic' })
  return {
    picker,
    slots: within(picker).getByRole('radiogroup', { name: 'Slot to regain' }),
  }
}

/** Her chips' names that are greyed, and that are chosen. */
const greyedAndChosen = (slots: HTMLElement) => {
  const chips = within(slots).getAllByRole('radio')
  const named = (of: HTMLElement[]) =>
    of.map(chip => chip.getAttribute('aria-label'))
  return {
    greyed: named(chips.filter(chip => chip.matches(':disabled'))),
    chosen: named(
      chips.filter(chip => chip.getAttribute('aria-checked') === 'true'),
    ),
  }
}

beforeEach(() => {
  globalThis.localStorage.clear()
  globalThis.localStorage.setItem(TOASTS_KEY, 'off')
})

describe('a slot given back, from module 0.62.0', () => {
  it('gives back the slot chosen for Font of Magic, each level with its cost', async () => {
    const user = userEvent.setup()
    const posted = answering()
    renderEmber()

    const { picker, slots } = await openFont(user)
    const chips = within(slots).getAllByRole('radio')
    expect(chips.map(chip => chip.getAttribute('aria-label'))).toEqual([
      '1st Level, full, costs 2',
      '2nd Level, costs 3',
      '3rd Level, costs 5',
    ])
    expect(chips.map(chip => chip.textContent)).toEqual([
      '1st · full · costs 2',
      '2nd · costs 3',
      '3rd · costs 5',
    ])
    // Her lowest with a slot used that her 8 points pay for; a full one may still be chosen.
    expect(chips[1]).toBeChecked()
    for (const chip of chips) expect(chip).toBeEnabled()

    await user.click(chips[2])
    await user.click(within(picker).getByRole('button', { name: 'Use' }))
    expect(posted).toHaveLength(1)
    expect(posted[0]).toMatchObject({
      kind: 'use',
      item: 'fontOfMagic',
      activity: 'fmRegain',
      targets: [],
      slot: 'spell3',
    })
  })

  it.each([
    {
      left: 4,
      greyed: ['3rd Level, costs 5'],
      chosen: '2nd Level, costs 3',
      slot: 'spell2',
    },
    // Her only level she can pay for is full, and is chosen all the same.
    {
      left: 2,
      greyed: ['2nd Level, costs 3', '3rd Level, costs 5'],
      chosen: '1st Level, full, costs 2',
      slot: 'spell1',
    },
  ])(
    'with $left Sorcery Points left, greys $greyed and gives back $slot',
    async ({ left, greyed, chosen, slot }) => {
      const user = userEvent.setup()
      const posted = answering()
      renderEmber(withPoints(left))

      const { picker, slots } = await openFont(user)
      expect(greyedAndChosen(slots)).toEqual({ greyed, chosen: [chosen] })

      await user.click(within(picker).getByRole('button', { name: 'Use' }))
      expect(posted[0]).toMatchObject({ kind: 'use', slot })
    },
  )

  it('chooses none and holds Use where her points pay for no level', async () => {
    const user = userEvent.setup()
    const posted = answering()
    renderEmber(withPoints(1))

    const { picker, slots } = await openFont(user)
    expect(greyedAndChosen(slots)).toEqual({
      greyed: [
        '1st Level, full, costs 2',
        '2nd Level, costs 3',
        '3rd Level, costs 5',
      ],
      chosen: [],
    })
    const use = within(picker).getByRole('button', { name: 'Use' })
    expect(use).toBeDisabled()
    await user.click(use)
    expect(posted).toHaveLength(0)
  })

  // As a sorcerer of the 2nd level, her slots all of the 1st, one used: her one level is offered
  // all the same, with what it costs, and greyed where her points don't pay for it.
  it.each([
    {
      left: 8,
      greyed: [],
      chosen: ['1st Level, costs 2'],
      held: false,
      sent: [{ kind: 'use', item: 'fontOfMagic', slot: 'spell1' }],
    },
    {
      left: 1,
      greyed: ['1st Level, costs 2'],
      chosen: [],
      held: true,
      sent: [],
    },
  ])(
    'with 1st-level slots alone and $left Sorcery Points left, offers the 1st, greyed $greyed',
    async ({ left, greyed, chosen, held, sent }) => {
      const user = userEvent.setup()
      const posted = answering()
      const sheet = withPoints(left)
      sheet.spells = [
        {
          id: 'spell1',
          label: '1st Level',
          slots: { value: 2, max: 3 },
          spells: [],
        },
      ]
      renderEmber(sheet)

      const { picker, slots } = await openFont(user)
      expect(greyedAndChosen(slots)).toEqual({ greyed, chosen })

      const use = within(picker).getByRole('button', { name: 'Use' })
      expect(use.matches(':disabled')).toBe(held)
      await user.click(use)
      expect(posted).toMatchObject(sent)
    },
  )
})
