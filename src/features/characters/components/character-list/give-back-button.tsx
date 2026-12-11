'use client'

import { useState } from 'react'
import { useFocusOnLeave } from './use-focus-on-leave'
import { characterLinkId } from './utils'
import { LoanConfirm } from '@/features/loans/components/loan-confirm/loan-confirm'
import { GIVE_BACK, LOAN_BUTTON } from '@/features/loans/constants'
import type { GiveBackButtonProps } from './types'

/**
 * Give back, under a character lent to the player in their characters list (item 107, P6): it
 * asks first, Cancel focused, then gives back the loan the row was drawn for. Its row goes as the
 * list is read again, focus going to the link of the player's own character it was held through.
 * Named with the character to a screen reader, as Delete is.
 */
export function GiveBackButton({
  characterId,
  loanId,
  name,
  describedBy,
  backId,
  giveBack,
}: Readonly<GiveBackButtonProps>) {
  const [open, setOpen] = useState(false)
  const leave = useFocusOnLeave(characterLinkId(backId))
  return (
    <>
      <button
        type='button'
        aria-haspopup='dialog'
        aria-describedby={describedBy}
        onClick={() => setOpen(true)}
        className={LOAN_BUTTON}
      >
        {GIVE_BACK}
        <span className='sr-only'> {name}</span>
      </button>
      <LoanConfirm
        name={name}
        open={open}
        onClose={() => setOpen(false)}
        onConfirm={async () => {
          leave()
          await giveBack(characterId, loanId)
        }}
      />
    </>
  )
}
