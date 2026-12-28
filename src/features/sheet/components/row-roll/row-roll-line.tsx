'use client'

import { use, useRef, type ReactNode, type RefObject } from 'react'
import clsx from 'clsx'
import {
  HeartPulse,
  LoaderCircle,
  Send,
  Swords,
  TriangleAlert,
  X,
} from 'lucide-react'
import { RowRollContext } from './context'
import { useFocusToName } from './use-focus-to-name'
import { useLineInView } from './use-line-in-view'
import { lineOf, wholeWords } from './utils'
import { ICON_TARGET } from '@/constants/buttons'
import { DamageButton } from '@/features/rolling/components/damage-due/damage-button'
import { damageDue } from '@/features/rolling/utils/damage-due'
import { useCreature } from '@/hooks/use-creature'
import { useNoShorter } from '@/hooks/use-no-shorter'
import { useTableRole } from '@/hooks/use-table-api'
import type { RowLine, RowUse } from './types'

/**
 * What came of the pane's last use, in a line under the row it was made from, the row still closed
 * (ROADMAP item 190): on its way; made, with a button for what it still owes; what that came to;
 * or not made, and why. Where another of the row's activities was used, it's named. It's as tall
 * for two lines of words as for one, and cut to two while it's on its way, so that a new result
 * taking its place moves nothing beneath. It's taller only with that button beneath its words, as
 * on a phone, and where its words take more: why something wasn't made, as that's said in full, or
 * the longest of results on a narrow phone. A word too long for it, such as a name typed in
 * Foundry, breaks, so as never to widen the row. No live region, as the toasts and the banner say
 * it aloud, all but that damage whose roll from here wasn't made was then rolled in Foundry, which
 * only this and the list of rolls say (ROADMAP item 214). Focus goes to the row's name with ×, and
 * with the button once it's pressed.
 */
export function RowRollLine({
  used: { last, part },
  nameRef,
  above = 0,
  className,
}: Readonly<{
  used: RowUse
  /** The row's name, the button that opens it. */
  nameRef: RefObject<HTMLElement | null>
  /** How many rolls its row keeps, which come in between them (ROADMAP item 192). */
  above?: number
  className?: string
}>) {
  const { onClose, rollDue, takesDamage, modifies } = use(RowRollContext)
  const line = lineOf(last, useTableRole(), useCreature())
  const own = useRef<HTMLDivElement>(null)
  useFocusToName(own, nameRef)
  const { id, label } = last.use
  // While its roll is on its way, as its button goes and its words are fewer, and what's beneath
  // would come up; or at the very end of a page, the roll pressed above it come down (item 192).
  // Before the page moves for it, which goes by how tall it is.
  useNoShorter(own, line.tone === 'pending')
  const later = !!last.state.later
  useLineInView(
    own,
    nameRef,
    later && !line.owed ? undefined : id,
    above,
    later,
  )
  // What the game turned down is offered again only while it takes any, as it would be the player's
  // alone otherwise, and its line no different; what the tray offers is offered here all the same.
  const offered = takesDamage || damageDue(last.use, last.state)
  return (
    <div
      ref={own}
      data-row-roll={line.tone}
      className={clsx(
        'flex w-fit max-w-full items-start gap-1 rounded-lg py-0.5 pr-0.5 pl-2.5 text-sm/4.5',
        line.tone === 'not' ? 'bg-warning/10' : 'bg-primary/5',
        className,
      )}
    >
      <div className='flex min-h-9 min-w-0 flex-wrap items-center gap-x-3 gap-y-1'>
        <p className='flex min-w-0 items-start gap-2'>
          <LineIcon line={line} />
          <span
            className={clsx(
              'min-w-0 wrap-anywhere',
              line.tone === 'pending' && 'line-clamp-2',
            )}
          >
            {part && `${part}: `}
            {line.came && (
              <>
                <span
                  className={clsx(
                    'font-semibold tabular-nums',
                    CAME[line.came.badge],
                  )}
                >
                  {line.came.words}
                </span>
                {' · '}
              </>
            )}
            <span
              className={
                line.tone === 'not' ? 'text-warning' : 'text-text-secondary'
              }
            >
              {wholeWords(line.says)}
            </span>
          </span>
        </p>
        {line.owed && offered && rollDue && (
          <Owed nameRef={nameRef}>
            <DamageButton
              name={label}
              state={last.state}
              onRollDamage={rollDue}
              modifies={modifies}
              onTint={line.tone === 'not'}
              inRow
            />
          </Owed>
        )}
      </div>
      <button
        type='button'
        aria-label={`Close ${label}’s result`}
        title='Close'
        onClick={() => onClose(id)}
        className={clsx(
          ICON_TARGET,
          'size-9 rounded-lg text-text-secondary transition-colors hover:bg-primary/10 hover:text-text-primary sm:-my-1',
        )}
      >
        <X aria-hidden className='size-4' />
      </button>
    </div>
  )
}

/** The colour of what its damage or healing came to, as its total's badge has it. */
const CAME: Record<NonNullable<RowLine['came']>['badge'], string> = {
  healing: 'text-primary-text',
  damage: 'text-damage',
  critical: 'text-gold-label',
}

/** What's still owed, to roll, which hands focus to the row's name as it goes. */
function Owed({
  nameRef,
  children,
}: Readonly<{
  nameRef: RefObject<HTMLElement | null>
  children: ReactNode
}>) {
  const own = useRef<HTMLDivElement>(null)
  useFocusToName(own, nameRef)
  return <div ref={own}>{children}</div>
}

/** The line's icon: on its way, not made, what it rolled, or the mark of being sent. */
function LineIcon({ line: { tone, came } }: Readonly<{ line: RowLine }>) {
  const icon = 'mt-px size-4 shrink-0'
  if (tone === 'pending') {
    return (
      <LoaderCircle
        aria-hidden
        className={clsx(icon, 'text-text-secondary motion-safe:animate-spin')}
      />
    )
  }
  if (tone === 'not') {
    return <TriangleAlert aria-hidden className={clsx(icon, 'text-warning')} />
  }
  if (!came) {
    return <Send aria-hidden className={clsx(icon, 'text-primary')} />
  }
  const Rolled = came.badge === 'healing' ? HeartPulse : Swords
  return <Rolled aria-hidden className={clsx(icon, CAME[came.badge])} />
}
