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
 * only it, inside the dialog. They open above it from its start, as it sits at the dialog's left,
 * and stay inside the dialog, no wider than it, so that they lie over it rather than past its edge
 * on a desk or the narrowest phone.
 */
export function OverLimit({ words }: Readonly<{ words: string }>) {
  const [open, setOpen] = useState(false)
  const { setReference, setFloating, floatingStyles, context, root } =
    usePopover({
      open,
      onOpenChange: setOpen,
      placement: 'top-start',
      gap: 6,
      inside: true,
    })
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
            className='z-50 max-w-[min(20rem,calc(100%-1rem))] rounded-xl border border-border bg-card p-3 text-sm text-text-primary shadow-xl'
            {...getFloatingProps()}
          >
            {words}
          </div>
        </FloatingPortal>
      )}
    </>
  )
}
