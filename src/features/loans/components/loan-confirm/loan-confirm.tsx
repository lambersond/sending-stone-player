'use client'

import { ConfirmModal } from '@/components/modal/confirm-modal'
import { giveBackWords, takeBackWords } from '@/features/loans/utils'
import type { LoanConfirmProps } from '@/features/loans/types'

/**
 * Give back, or the absent player's Take back, asked first (item 107, choice 12): in a modal of its
 * own, Cancel focused, in the plain colours, as nothing is lost that the Gamemaster can't lend
 * again.
 */
export function LoanConfirm({
  name,
  guest,
  open,
  onClose,
  onConfirm,
}: Readonly<LoanConfirmProps>) {
  const words =
    guest === undefined ? giveBackWords(name) : takeBackWords(guest, name)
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
