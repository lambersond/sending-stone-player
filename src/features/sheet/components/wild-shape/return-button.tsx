'use client'

import { use } from 'react'
import { Undo2 } from 'lucide-react'
import { GHOST } from './constants'
import { WildShapeContext } from './context'
import { Spinner } from './spinner'

/**
 * Return, on the ribbon or the row: opens its confirm; "Returning…" while it's on its way. While a
 * change or a Beast learned is on its way, it's not offered either, as the game would refuse it.
 * @param to - Whom it returns to, said after it on the ribbon: on a phone to a screen reader alone,
 *   so that a long name leaves the ribbon's own words their room (ROADMAP item 200).
 */
export function ReturnButton({ to }: Readonly<{ to?: string }>) {
  const { waiting, openReturn } = use(WildShapeContext)
  const returning = waiting === 'revert'
  return (
    <button
      type='button'
      aria-haspopup='dialog'
      aria-disabled={waiting ? true : undefined}
      onClick={event => {
        if (waiting) return
        openReturn(event.currentTarget)
      }}
      className={GHOST}
    >
      {returning ? <Spinner /> : <Undo2 aria-hidden className='size-4' />}
      {returning ? (
        'Returning…'
      ) : (
        <span>
          Return
          {to && <span className='max-sm:sr-only'> to {to}</span>}
        </span>
      )}
    </button>
  )
}
