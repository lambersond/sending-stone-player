'use client'

import { ConfirmModal } from '@/components/modal/confirm-modal'
import { giveBackWords } from '@/features/loans/utils'
import type { LoanConfirmProps } from '@/features/loans/types'

/**
 * Give back, asked first (item 107, choice 12): in a modal of its own, Cancel focused, in the plain
 * colours, as nothing is lost that the Gamemaster can't lend again.
 */
export function LoanConfirm({
  name,
  open,
  onClose,
  onConfirm,
}: Readonly<LoanConfirmProps>) {
  const words = giveBackWords(name)
  return (
    <ConfirmModal
      open={open}
      onClose={onClose}
      title={words.title}
      confirmLabel={words.confirm}
      onConfirm={onConfirm}
      focusCancel
    >
      <p>{words.body}</p>
    </ConfirmModal>
  )
}
