'use client'

import { Trash2 } from 'lucide-react'
import { DeleteCharacterWarning } from './delete-character-warning'
import { ConfirmDialog } from '@/components/modal/confirm-dialog'
import { ICON_TARGET } from '@/constants/buttons'
import type { RemoveCharacterButtonProps } from './types'

/**
 * Delete, on one of the player's own characters in their characters list, after asking; from item
 * 107, saying the loans it ends besides.
 */
export function RemoveCharacterButton({
  characterId,
  name,
  ends,
  onRemove,
}: Readonly<RemoveCharacterButtonProps>) {
  return (
    <ConfirmDialog
      trigger={<Trash2 aria-hidden className='size-4' />}
      triggerLabel={`Delete ${name}`}
      triggerClassName={`${ICON_TARGET} rounded-lg p-2.5 text-text-secondary transition-colors hover:bg-danger/10 hover:text-danger`}
      title={`Delete ${name}?`}
      confirmLabel='Delete'
      onConfirm={() => onRemove(characterId)}
      danger
    >
      <DeleteCharacterWarning name={name} ends={ends} />
    </ConfirmDialog>
  )
}
