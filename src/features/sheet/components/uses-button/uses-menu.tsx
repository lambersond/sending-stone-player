'use client'

import { useId, useRef } from 'react'
import {
  FloatingFocusManager,
  FloatingPortal,
  useDismiss,
  useInteractions,
  useRole,
} from '@floating-ui/react'
import { Minus, Plus, RotateCcw } from 'lucide-react'
import { useUsesStep } from './use-uses-step'
import { STEP_BUTTON } from '@/constants/buttons'
import { placing } from '@/features/rolling/utils/menu-points'
import { usePopover } from '@/hooks/use-popover'

/**
 * How many of a counter's charges to spend directly, opened from its count as hit dice's popover
 * opens from their Use: from 1, as it opens, to as many as are left, and a button that spends
 * them; nothing is spent until it's pressed. Where using the row's activity spends the same
 * counter, it says so, as spending here and using it there would spend it twice. Escape, or a
 * click or tap elsewhere, closes it. Inside a modal dialog, it opens in the dialog, as the page
 * behind it is inert, and Escape closes only it. From module 0.58.0, where the game takes charges
 * restored from here, a Restore 1 button under it, not to be pressed where none is used; with none
 * left to spend, that alone, which takes the focus.
 */
export function UsesMenu({
  anchor,
  name,
  left,
  usedToo,
  onSpend,
  restore,
  onClose,
}: Readonly<{
  /** The count it opened from. */
  anchor: HTMLElement
  /** What the counter is called, such as "Sorcery Points". */
  name: string
  /** How many are left: as many as may be spent. */
  left: number
  /** Whether using what its row uses spends this counter too. */
  usedToo: boolean
  /** Spends this many; none where none is left to spend. */
  onSpend?: (count: number) => void
  /**
   * From module 0.58.0, restores one, and why it can't now, such as "None used", where it can't.
   */
  restore?: { onRestore: () => void; disabled?: string }
  onClose: () => void
}>) {
  const { chosen, most, step, submit } = useUsesStep(left, count =>
    onSpend?.(count),
  )
  const more = useRef<HTMLButtonElement>(null)
  const spend = useRef<HTMLButtonElement>(null)
  const restoring = useRef<HTMLButtonElement>(null)
  const why = useId()
  const title = useId()
  const { placement, gap, across } = placing()
  const { setFloating, floatingStyles, context, root } = usePopover({
    open: true,
    onOpenChange: open => {
      if (!open) onClose()
    },
    anchor,
    placement,
    gap,
    across,
  })
  const { getFloatingProps } = useInteractions([
    useDismiss(context),
    useRole(context, { role: 'dialog' }),
  ])
  // One more, as what's spent is chosen up from 1, unless there's no more to spend; with none to
  // spend, Restore 1.
  let first = restoring
  if (onSpend) first = most > 1 ? more : spend
  return (
    <FloatingPortal root={root}>
      <FloatingFocusManager
        context={context}
        initialFocus={first}
        modal={false}
      >
        {/* Over the toasts, 100001, and the dice, 100000, as the cog's settings are (item 148). */}
        <form
          ref={setFloating}
          style={floatingStyles}
          aria-labelledby={title}
          onSubmit={submit}
          noValidate
          className='z-[100002] flex max-w-[calc(100vw-1rem)] min-w-56 flex-col gap-3 rounded-xl border border-border bg-card p-3 text-text-primary shadow-xl'
          {...getFloatingProps()}
        >
          <p id={title} className='text-xs font-semibold text-text-secondary'>
            {onSpend ? 'Spend' : 'Restore'} {name}
          </p>
          {onSpend && (
            <>
              <div className='flex items-center gap-3'>
                <button
                  type='button'
                  aria-label='One fewer'
                  aria-disabled={chosen <= 1}
                  onClick={() => step(-1)}
                  className={STEP_BUTTON}
                >
                  <Minus aria-hidden className='size-4' />
                </button>
                <span className='min-w-12 text-center text-lg font-bold tabular-nums'>
                  <output aria-live='polite'>{chosen}</output>
                  <span className='text-sm font-normal text-text-secondary'>
                    {' '}
                    of {left}
                  </span>
                </span>
                <button
                  ref={more}
                  type='button'
                  aria-label='One more'
                  aria-disabled={chosen >= most}
                  onClick={() => step(1)}
                  className={STEP_BUTTON}
                >
                  <Plus aria-hidden className='size-4' />
                </button>
              </div>
              {usedToo && (
                <p className='text-xs text-text-secondary'>
                  Use spends this too
                </p>
              )}
              <button
                ref={spend}
                type='submit'
                className='h-10 rounded-xl bg-primary px-4 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-hover'
              >
                Spend {chosen}
              </button>
            </>
          )}
          {restore && (
            <div className='flex flex-col gap-1'>
              <button
                ref={restoring}
                type='button'
                aria-disabled={!!restore.disabled}
                aria-describedby={restore.disabled ? why : undefined}
                onClick={() => {
                  if (!restore.disabled) restore.onRestore()
                }}
                className='flex h-10 items-center justify-center gap-2 rounded-xl border border-border px-4 text-sm font-semibold transition-colors hover:border-primary/50 hover:bg-primary/5 aria-disabled:cursor-not-allowed aria-disabled:opacity-50 aria-disabled:hover:border-border aria-disabled:hover:bg-transparent'
              >
                <RotateCcw aria-hidden className='size-4' />
                Restore 1
              </button>
              {restore.disabled && (
                <p id={why} className='text-center text-xs text-text-secondary'>
                  {restore.disabled}
                </p>
              )}
            </div>
          )}
        </form>
      </FloatingFocusManager>
    </FloatingPortal>
  )
}
