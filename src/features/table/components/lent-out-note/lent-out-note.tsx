'use client'

import { useId } from 'react'
import clsx from 'clsx'
import { HandHelping } from 'lucide-react'
import { LOAN_BUTTON, LOAN_WORDS, TAKE_BACK } from '@/features/loans/constants'
import { lentOutWords } from '@/features/loans/utils'
import { GM_NOTE } from '@/features/table/constants'

/**
 * The line on the absent player's own page while their character is lent (item 107, P5), first
 * under the header: who plays it, lent by their Gamemaster, and Take back, which asks first. The
 * Gamemaster's note's box in the primary colours, laid out as Wild Shape's ended banner, and like
 * it a status, for a loan made while the page is open to be said as the next read brings it. The
 * box is drawn with its line already in it, and some screen readers say a status only as its words
 * change once it's drawn: whether this one is said is for a check at the table.
 * @param guest - The name of the character it's held through.
 * @param name - The character's name.
 * @param onTakeBack - Opens Take back's confirm.
 */
export function LentOutNote({
  guest,
  name,
  onTakeBack,
}: Readonly<{ guest: string; name: string; onTakeBack: () => void }>) {
  const lineId = useId()
  return (
    <div
      role='status'
      className={clsx(
        GM_NOTE,
        'flex items-start gap-2 border-primary/30 bg-primary/5',
      )}
    >
      <HandHelping
        aria-hidden
        className='mt-0.5 size-4 shrink-0 text-primary-text'
      />
      <p id={lineId} className={LOAN_WORDS}>
        {lentOutWords(guest, name)}
      </p>
      <button
        type='button'
        aria-haspopup='dialog'
        aria-describedby={lineId}
        onClick={onTakeBack}
        className={clsx(LOAN_BUTTON, '-my-1')}
      >
        {TAKE_BACK}
      </button>
    </div>
  )
}
