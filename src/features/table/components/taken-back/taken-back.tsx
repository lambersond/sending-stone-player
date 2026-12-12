import clsx from 'clsx'
import { ArrowLeft, Undo2 } from 'lucide-react'
import Link from 'next/link'
import { TakenBackHeading } from './taken-back-heading'
import { FullscreenButton } from '@/components/fullscreen-button/fullscreen-button'
import { Scroller } from '@/components/scroller/scroller'
import { HEADER_ICON_BUTTON } from '@/constants/buttons'
import { takenBackWords } from '@/features/loans/utils'
import {
  NO_TABLE_BLOCK,
  NO_TABLE_LINK,
  TABLE_COLUMN,
  TABLE_FRAME,
  TABLE_HEADER_BAR,
  TABLE_HEADER_BUTTONS,
  TABLE_HEADER_LEAD,
  TABLE_NAME,
  TABLE_NAME_ROW,
} from '@/features/table/constants'
import { characterPath } from '@/utils/seat-urls'
import type { LoanEnd } from '@/types/loans'

/**
 * A guest's page for a character lent to them once it was taken back (item 107, P8), in the
 * table's place, as the page that no longer opens says why: the table's header, its back arrow to
 * All characters, the character's name and Full screen, but not its class line nor Help, which
 * read the seat's sheet and view, which a page with no seat hasn't; then, drawn as `NoCampaign`,
 * who took it back, its heading taking focus as the page comes, that the guest's rolls still on
 * their way were dropped, and the way back to their own character.
 * @param end - The loan taken back, as `loanEnd` reads it.
 */
export function TakenBack({ end }: Readonly<{ end: LoanEnd }>) {
  const words = takenBackWords(end)
  return (
    <div className={TABLE_FRAME}>
      <div className={TABLE_COLUMN}>
        <header className={TABLE_HEADER_BAR}>
          <div className={TABLE_HEADER_LEAD}>
            <Link
              href='/characters'
              aria-label='All characters'
              className={`-ml-1.5 sm:-ml-3 ${HEADER_ICON_BUTTON}`}
            >
              <ArrowLeft aria-hidden className='size-5' />
            </Link>
            <div className={clsx('min-w-0', TABLE_NAME_ROW)}>
              <h1 className={clsx('max-w-full shrink-0', TABLE_NAME)}>
                {end.name}
              </h1>
            </div>
          </div>
          <div className={TABLE_HEADER_BUTTONS}>
            <FullscreenButton />
          </div>
        </header>
        <Scroller>
          <div className={NO_TABLE_BLOCK}>
            <Undo2 aria-hidden className='size-8 text-primary' />
            <TakenBackHeading heading={words.heading} />
            <p className='mt-1 text-sm text-text-secondary'>{words.body}</p>
            <Link href={characterPath(end.back.id)} className={NO_TABLE_LINK}>
              {words.back}
            </Link>
          </div>
        </Scroller>
      </div>
    </div>
  )
}
