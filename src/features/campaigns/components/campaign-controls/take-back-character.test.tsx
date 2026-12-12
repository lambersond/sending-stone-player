import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Link from 'next/link'
import { TakeBackCharacter } from './take-back-character'
import { CampaignChoiceContext } from '@/features/campaigns/hooks/use-campaign-choice'
import { ToastContext } from '@/features/campaigns/hooks/use-toast'
import type { TakeBackCharacterProps } from './types'
import type { Find } from '@/features/campaigns/types'
import type { ReactNode } from 'react'

// jsdom shows a dialog without focusing anything in it. A browser's showModal() runs the dialog's
// focusing steps, focusing its first control, the header's Close: stood in for here.
class FocusingDialog extends HTMLDialogElement {
  override showModal() {
    this.open = true
    this.querySelector('button')?.focus()
  }
}
const showModal = HTMLDialogElement.prototype.showModal
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = FocusingDialog.prototype.showModal
})
afterAll(() => {
  HTMLDialogElement.prototype.showModal = showModal
})

/**
 * Thorin's Take back on its campaign's page, lent to Bob under loan-1, beside its sheet link, with
 * the page's toasts and its focus to come; `redraw` draws the row's control as the refreshed page
 * would.
 */
const renderTakeBack = (takeBack: TakeBackCharacterProps['takeBack']) => {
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
      <TakeBackCharacter
        campaignId='c1'
        campaignTitle='The Lonely Mountain'
        actorId='thorin'
        name='Thorin'
        player='Alice'
        characterId='char-1'
        lentTo={{ loanId: 'loan-1', player: 'Bob' }}
        takeBack={takeBack}
      />,
    ),
  )
  return {
    toast,
    focusNext,
    redraw: (control?: ReactNode) => rerender(page(control)),
  }
}

const arrow = () =>
  screen.getByRole('button', { name: 'Take back Thorin from Bob' })
const confirm = () =>
  screen.getByRole('dialog', { name: 'Take back Thorin from Bob?' })

describe('components/campaigns/take-back-character (item 107)', () => {
  it('is an undo arrow, named and titled "Take back Thorin from Bob", quiet, under the id its Lend takes after it', () => {
    renderTakeBack(jest.fn())

    expect(arrow()).toHaveAttribute('title', 'Take back Thorin from Bob')
    expect(arrow()).toHaveAttribute('id', 'campaign-c1-loan-thorin')
    expect(arrow().querySelector('svg')).toHaveClass('lucide-undo-2')
    expect(arrow()).toHaveClass('size-9', 'sm:size-11', 'hover:bg-primary/10')
    expect(arrow()).not.toHaveClass('hover:bg-danger/10')
  })

  it('asks first, opening on Cancel, in words that say whose play ends and what of it is dropped', async () => {
    const user = userEvent.setup()
    const takeBack = jest.fn(async () => true)
    renderTakeBack(takeBack)

    await user.click(arrow())
    expect(
      within(confirm()).getByRole('button', { name: 'Cancel' }),
    ).toHaveFocus()
    expect(confirm()).toHaveTextContent(
      'Bob stops playing Thorin for Alice. Rolls Bob has sent that haven’t reached your game yet are dropped.',
    )
    // Not for what can't be undone: the Gamemaster can lend it again.
    const take = within(confirm()).getByRole('button', { name: 'Take back' })
    expect(take).toHaveClass('bg-primary')
    expect(take).not.toHaveClass('bg-danger')
    expect(takeBack).not.toHaveBeenCalled()
  })

  it('takes back the loan it was drawn for, says so in a toast, and has focus go to the Lend drawn in its place', async () => {
    const user = userEvent.setup()
    const takeBack = jest.fn(async () => true)
    const { toast, focusNext, redraw } = renderTakeBack(takeBack)

    await user.click(arrow())
    await user.click(
      within(confirm()).getByRole('button', { name: 'Take back' }),
    )
    expect(takeBack).toHaveBeenCalledWith('char-1', 'loan-1')
    expect(toast).toHaveBeenCalledWith('Thorin taken back from Bob')

    expect(focusNext).toHaveBeenCalledTimes(1)
    const [[find]] = focusNext.mock.calls
    // Passed over while the page hasn't drawn what takes its place.
    expect(find()).toBeUndefined()
    redraw(
      <button id='campaign-c1-loan-thorin' type='button'>
        Lend Thorin
      </button>,
    )
    expect(find()).toBe(screen.getByRole('button', { name: 'Lend Thorin' }))
    // The sheet link where the row has neither now.
    redraw()
    expect(find()).toBe(screen.getByRole('link', { name: 'Thorin' }))
  })

  it('says nothing where that loan had ended already, focus still going to what the refreshed row draws', async () => {
    const user = userEvent.setup()
    const { toast, focusNext, redraw } = renderTakeBack(
      jest.fn(async () => false),
    )

    await user.click(arrow())
    await user.click(
      within(confirm()).getByRole('button', { name: 'Take back' }),
    )
    expect(toast).not.toHaveBeenCalled()
    const [[find]] = focusNext.mock.calls
    // Lent anew from another tab: its own Take back.
    redraw(
      <button id='campaign-c1-loan-thorin' type='button'>
        Take back Thorin from Carol
      </button>,
    )
    expect(find()).toBe(
      screen.getByRole('button', { name: 'Take back Thorin from Carol' }),
    )
  })
})
