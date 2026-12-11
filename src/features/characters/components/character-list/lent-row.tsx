import { useId } from 'react'
import clsx from 'clsx'
import { ChevronRight } from 'lucide-react'
import Link from 'next/link'
import { CHARACTER_AVATAR, CHARACTER_ROW_LINK } from './constants'
import { GiveBackButton } from './give-back-button'
import { rowLine } from './utils'
import { Avatar } from '@/components/avatar/avatar'
import { GM_PILL } from '@/constants/pills'
import {
  LENT_BY_GM,
  LENT_PILL,
  LOAN_STRIP,
  LOAN_WORDS,
} from '@/features/loans/constants'
import { characterPath } from '@/utils/seat-urls'
import type { LentRowProps } from './types'

/**
 * A character lent to the player, in their characters list after their own character it's held
 * through (item 107, P6): its link to its page, with the Lent pill after its name, as on that
 * page, and no Delete; beneath it, inside its card, who lent it, and Give back.
 */
export function LentRow({ loan, backId, giveBack }: Readonly<LentRowProps>) {
  const lineId = useId()
  return (
    <li className='group rounded-2xl border border-border bg-card transition-colors hover:border-primary/50'>
      <div className='flex items-center pr-2'>
        <Link
          href={characterPath(loan.id)}
          className={clsx(CHARACTER_ROW_LINK, 'rounded-tl-2xl')}
        >
          <Avatar
            name={loan.name}
            className={clsx(CHARACTER_AVATAR, 'text-lg')}
          />
          <span className='min-w-0 flex-1'>
            <span className='flex min-w-0 items-baseline gap-2'>
              <span className='truncate font-medium'>{loan.name}</span>
              <span className={GM_PILL}>
                {LENT_PILL.word}
                <span className='sr-only'>{LENT_PILL.said}</span>
              </span>
            </span>
            <span className='block truncate text-sm text-text-secondary'>
              {rowLine(loan)}
            </span>
          </span>
          <ChevronRight
            aria-hidden
            className='size-5 text-text-secondary transition-colors group-hover:text-primary'
          />
        </Link>
      </div>
      <div className={LOAN_STRIP}>
        <p id={lineId} className={LOAN_WORDS}>
          {LENT_BY_GM}
        </p>
        <GiveBackButton
          characterId={loan.id}
          loanId={loan.loanId}
          name={loan.name}
          describedBy={lineId}
          backId={backId}
          giveBack={giveBack}
        />
      </div>
    </li>
  )
}
