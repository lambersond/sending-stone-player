import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Link from 'next/link'
import { LendCharacter } from './lend-character'
import { CampaignChoiceContext } from '@/features/campaigns/hooks/use-campaign-choice'
import { ToastContext } from '@/features/campaigns/hooks/use-toast'
import type { LendCharacterProps } from './types'
import type { Find } from '@/features/campaigns/types'
import type { LendOffer } from '@/types/loans'
import type { ReactNode } from 'react'

const VEX: LendOffer = {
  characterId: 'char-vex',
  player: 'Bob',
  character: 'Vex',
  holds: [],
}
const BRAM: LendOffer = {
  characterId: 'char-bram',
  player: 'Carol',
  character: 'Bram',
  holds: [],
}

/**
 * Thorin's Lend on its campaign's page, beside its sheet link, with the page's toasts and its focus
 * to come; `redraw` draws the row's control as the refreshed page would, to be awaited, as React
 * draws it only once the form has done with its answer, which may be a moment after it closes.
 */
const renderLend = (
  lend: LendCharacterProps['lend'],
  offers: LendOffer[] = [VEX],
) => {
  const toast = jest.fn()
  const focusNext = jest.fn<void, [Find]>()
  const page = (control: ReactNode) => (
    <ToastContext value={toast}>
      <CampaignChoiceContext value={{ choose: jest.fn(), focusNext }}>
        <Link
          id='campaign-c1-sheet-thorin'
          href='/campaigns/c1/characters/thorin'
        >
          Thorin
        </Link>
        {control}
      </CampaignChoiceContext>
    </ToastContext>
  )
  const { rerender } = render(
    page(
      <LendCharacter
        campaignId='c1'
        campaignTitle='The Lonely Mountain'
        actorId='thorin'
        name='Thorin'
        player='Alice'
        characterId='char-1'
        offers={offers}
        lend={lend}
      />,
    ),
  )
  return {
    toast,
    focusNext,
    redraw: (control?: ReactNode) => act(async () => rerender(page(control))),
  }
}

const hand = () => screen.getByRole('button', { name: 'Lend Thorin' })
const form = () => screen.queryByRole('dialog', { name: 'Lend Thorin' })

/** Opens the form and lends to the one chosen already. */
const lendToBob = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.click(hand())
  await user.click(
    within(form() as HTMLElement).getByRole('button', { name: 'Lend Thorin' }),
  )
}

describe('components/campaigns/lend-character (item 107)', () => {
  it('is a hand, named and titled "Lend Thorin", quiet as nothing it does is for good, under the id its Take back takes after it', () => {
    renderLend(jest.fn())

    expect(hand()).toHaveAttribute('title', 'Lend Thorin')
    expect(hand()).toHaveAttribute('aria-haspopup', 'dialog')
    expect(hand()).toHaveAttribute('id', 'campaign-c1-loan-thorin')
    expect(hand().querySelector('svg')).toHaveClass('lucide-hand-helping')
    // Remove's shape, quiet on hover.
    expect(hand()).toHaveClass(
      'size-9',
      'sm:size-11',
      'hover:bg-primary/10',
      'hover:text-text-primary',
    )
    expect(hand()).not.toHaveClass('hover:bg-danger/10')
    expect(form()).toBeNull()
  })

  it('lends to the player chosen, says so in a toast, and has focus go to the Take back drawn in its place', async () => {
    const user = userEvent.setup()
    const lend = jest.fn(async () => true as const)
    const { toast, focusNext, redraw } = renderLend(lend)

    await lendToBob(user)
    expect(lend).toHaveBeenCalledWith('char-1', 'char-vex')
    expect(toast).toHaveBeenCalledWith('Thorin lent to Bob')
    expect(form()).toBeNull()

    expect(focusNext).toHaveBeenCalledTimes(1)
    const [[find]] = focusNext.mock.calls
    // Passed over while the page hasn't drawn what takes its place.
    expect(find()).toBeUndefined()
    await redraw(
      <button id='campaign-c1-loan-thorin' type='button'>
        Take back Thorin from Bob
      </button>,
    )
    expect(find()).toBe(
      screen.getByRole('button', { name: 'Take back Thorin from Bob' }),
    )
    // The sheet link where the row has neither now.
    await redraw()
    expect(find()).toBe(screen.getByRole('link', { name: 'Thorin' }))
  })

  it.each(['lent', 'gone'] as const)(
    'closes the form without a word where the character was %s meanwhile, focus going to what the refreshed row draws',
    async refusal => {
      const user = userEvent.setup()
      const { toast, focusNext, redraw } = renderLend(
        jest.fn(async () => refusal),
      )

      await lendToBob(user)
      expect(form()).toBeNull()
      expect(screen.queryByRole('alert')).toBeNull()
      expect(toast).not.toHaveBeenCalled()
      const [[find]] = focusNext.mock.calls
      await redraw()
      expect(find()).toBe(screen.getByRole('link', { name: 'Thorin' }))
    },
  )

  it('says where the player chosen can no longer be the guest, the form open to choose someone else', async () => {
    const user = userEvent.setup()
    const { toast, focusNext } = renderLend(
      jest.fn(async () => 'guest-gone' as const),
    )

    await lendToBob(user)
    expect(within(form() as HTMLElement).getByRole('alert')).toHaveTextContent(
      'Bob has left The Lonely Mountain. Choose someone else.',
    )
    expect(toast).not.toHaveBeenCalled()
    expect(focusNext).not.toHaveBeenCalled()
  })

  it('draws the form afresh each time it opens, with nothing chosen or refused before', async () => {
    const user = userEvent.setup()
    renderLend(
      jest.fn(async () => 'guest-gone' as const),
      [VEX, BRAM],
    )

    await user.click(hand())
    await user.click(screen.getByRole('radio', { name: 'Carol as Bram' }))
    await user.click(
      within(form() as HTMLElement).getByRole('button', {
        name: 'Lend Thorin',
      }),
    )
    expect(screen.getByRole('alert')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(form()).toBeNull()

    await user.click(hand())
    expect(screen.queryByRole('alert')).toBeNull()
    expect(
      screen.getByRole('radio', { name: 'Carol as Bram' }),
    ).not.toBeChecked()
  })
})
