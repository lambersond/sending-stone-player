'use client'

import { useState } from 'react'
import {
  FloatingPortal,
  safePolygon,
  useClick,
  useDismiss,
  useFocus,
  useHover,
  useInteractions,
} from '@floating-ui/react'
import { TriangleAlert } from 'lucide-react'
import { usePopover } from '@/hooks/use-popover'

/**
 * The warning beside the button once more are ticked than it takes, from module 0.56.0: its words
 * its name, shown on hover, a tap or keyboard focus, which Escape or a tap elsewhere hides, and
 * only it, inside the dialog.
 */
export function OverLimit({ words }: Readonly<{ words: string }>) {
  const [open, setOpen] = useState(false)
  const { setReference, setFloating, floatingStyles, context, root } =
    usePopover({ open, onOpenChange: setOpen, placement: 'top', gap: 6 })
  // No tooltip role: the words are the button's name already, and a description would say them
  // twice. A tap toggles them; one opened by hover or focus stays open when clicked.
  const { getReferenceProps, getFloatingProps } = useInteractions([
    useHover(context, {
      mouseOnly: true,
      delay: { open: 250 },
      handleClose: safePolygon(),
    }),
    useFocus(context, { visibleOnly: true }),
    useClick(context),
    useDismiss(context),
  ])
  return (
    <>
      <button
        ref={setReference}
        type='button'
        aria-label={words}
        className='inline-flex size-11 shrink-0 items-center justify-center rounded-xl text-warning transition-colors hover:bg-warning/10'
        {...getReferenceProps()}
      >
        <TriangleAlert aria-hidden className='size-5' />
      </button>
      {open && (
        <FloatingPortal root={root}>
          <div
            ref={setFloating}
            style={floatingStyles}
            aria-hidden
            className='z-50 max-w-xs rounded-xl border border-border bg-card p-3 text-sm text-text-primary shadow-xl'
            {...getFloatingProps()}
          >
            {words}
          </div>
        </FloatingPortal>
      )}
    </>
  )
}
