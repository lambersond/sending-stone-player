import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Charging } from '../charging/charging'
import { UsesButton } from './uses-button'
import { counted } from '@/mocks/sending-stone'
import type { ChargeActions } from '../charging/types'

// The uses button, from module 0.58.0 (ROADMAP item 128), where the game takes charges restored
// from here as well as spent: a button with none left too, its popover then restoring alone; under
// Spend, Restore 1, not to be pressed where none is used.

const WILD_SHAPE = { item: 'phbdrdWildShape0' }

const usesOf = (value: number) => counted(value, 2, WILD_SHAPE)

const shown = (value: number, actions: ChargeActions) =>
  render(
    <Charging actions={actions}>
      <UsesButton uses={usesOf(value)} name='Wild Shape' />
    </Charging>,
  )

describe('UsesButton', () => {
  it('is a button with none left where the game takes uses restored, its popover restoring one alone', async () => {
    const user = userEvent.setup()
    const restore = jest.fn()
    shown(0, { spend: jest.fn(), restore })

    await user.click(
      screen.getByRole('button', { name: 'Restore Wild Shape: 0 of 2 left' }),
    )
    const popover = screen.getByRole('dialog', { name: 'Restore Wild Shape' })
    expect(within(popover).queryByRole('button', { name: /^Spend/ })).toBeNull()
    expect(
      within(popover).queryByRole('button', { name: 'One more' }),
    ).toBeNull()
    const restoring = within(popover).getByRole('button', {
      name: 'Restore 1',
    })
    // As the popover's focus manager moves it, once open.
    await waitFor(() => expect(restoring).toHaveFocus())
    await user.click(restoring)
    expect(restore).toHaveBeenCalledWith(WILD_SHAPE, 1, 0, 'Wild Shape')
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('is only its count with none left where the game takes none restored, as before module 0.58.0', () => {
    shown(0, { spend: jest.fn() })
    expect(screen.queryByRole('button')).toBeNull()
    expect(screen.getByText('0/2')).toBeInTheDocument()
  })

  it('offers both with some used, Restore 1 under Spend', async () => {
    const user = userEvent.setup()
    const spend = jest.fn()
    const restore = jest.fn()
    shown(1, { spend, restore })

    await user.click(
      screen.getByRole('button', {
        name: 'Spend or restore Wild Shape: 1 of 2 left',
      }),
    )
    const popover = screen.getByRole('dialog', { name: 'Spend Wild Shape' })
    expect(popover).toHaveClass('z-[100002]')
    expect(
      within(popover)
        .getAllByRole('button')
        .map(button => button.textContent),
    ).toEqual(['', '', 'Spend 1', 'Restore 1'])
    await user.click(within(popover).getByRole('button', { name: 'Restore 1' }))
    expect(restore).toHaveBeenCalledWith(WILD_SHAPE, 1, 1, 'Wild Shape')
    expect(spend).not.toHaveBeenCalled()
  })

  it.each([
    ['none is used', 2, false, 'None used'],
    ['one is on its way already', 1, true, 'It’s on its way already'],
  ])(
    'greys Restore 1 out where %s, saying why, and restores nothing',
    async (_name, value, waiting, why) => {
      const user = userEvent.setup()
      const restore = jest.fn()
      shown(value, { spend: jest.fn(), restore, restoreWaiting: () => waiting })

      await user.click(screen.getByRole('button', { name: /Wild Shape:/ }))
      const restoring = screen.getByRole('button', { name: 'Restore 1' })
      expect(restoring).toHaveAttribute('aria-disabled', 'true')
      expect(restoring).toHaveAccessibleDescription(why)
      await user.click(restoring)
      expect(restore).not.toHaveBeenCalled()
    },
  )

  it('is named for spending alone at full, where none can be restored', () => {
    shown(2, { spend: jest.fn(), restore: jest.fn() })
    expect(
      screen.getByRole('button', { name: 'Spend Wild Shape: 2 of 2 left' }),
    ).toBeInTheDocument()
  })
})
