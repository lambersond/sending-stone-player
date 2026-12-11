'use client'

import { useState } from 'react'
import { useFocusOnLeave } from './use-focus-on-leave'
import { characterLinkId } from './utils'
import { LoanConfirm } from '@/features/loans/components/loan-confirm/loan-confirm'
import { LOAN_BUTTON, TAKE_BACK } from '@/features/loans/constants'
import type { TakeBackButtonProps } from './types'

/**
 * Take back, under one of the player's own characters their Gamemaster has lent out, in their
 * characters list (item 107, P6): it asks first, Cancel focused, then takes back the loan the row
 * was drawn for, and no other. Its strip goes as the list is read again, focus going to the
 * character's link; where it ended nothing, the loan gone and the character lent anew, it goes as
 * the row comes back with the new loan, its list drawing one anew for each loan. Named with the
 * character to a screen reader, as Delete is.
 */
export function TakeBackButton({
  characterId,
  name,
  lentTo,
  describedBy,
  takeBack,
}: Readonly<TakeBackButtonProps>) {
  const [open, setOpen] = useState(false)
  const leave = useFocusOnLeave(characterLinkId(characterId))
  return (
    <>
      <button
        type='button'
        aria-haspopup='dialog'
        aria-describedby={describedBy}
        onClick={() => setOpen(true)}
        className={LOAN_BUTTON}
      >
        {TAKE_BACK}
        <span className='sr-only'> {name}</span>
      </button>
      <LoanConfirm
        name={name}
        guest={lentTo.name}
        open={open}
        onClose={() => setOpen(false)}
        onConfirm={async () => {
          leave()
          await takeBack(characterId, lentTo.loanId)
        }}
      />
    </>
  )
}
