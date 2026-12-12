'use client'

import { useState } from 'react'
import { ConfirmModal } from './confirm-modal'
import type { ConfirmDialogProps } from './types'

/** A button for something hard to undo, which asks in a modal before acting. */
export function ConfirmDialog({
  trigger,
  triggerLabel,
  triggerId,
  triggerClassName,
  ...asked
}: Readonly<ConfirmDialogProps>) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        id={triggerId}
        type='button'
        // Says it opens a dialog, which a screen reader tells from a button that acts at once.
        aria-haspopup='dialog'
        aria-label={triggerLabel}
        title={triggerLabel}
        onClick={() => setOpen(true)}
        className={triggerClassName}
      >
        {trigger}
      </button>
      <ConfirmModal {...asked} open={open} onClose={() => setOpen(false)} />
    </>
  )
}
