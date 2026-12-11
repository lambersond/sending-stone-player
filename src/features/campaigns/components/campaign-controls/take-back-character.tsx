'use client'

import { Undo2 } from 'lucide-react'
import {
  QUIET_ICON_BUTTON,
  takeBackName,
  takeBackWords,
  takenBackToast,
} from './constants'
import { toLoanControl } from './utils'
import { ConfirmDialog } from '@/components/modal/confirm-dialog'
import { useCampaignChoice } from '@/features/campaigns/hooks/use-campaign-choice'
import { useToast } from '@/features/campaigns/hooks/use-toast'
import { loanControlId } from '@/features/campaigns/utils/campaign-ids'
import type { TakeBackCharacterProps } from './types'

/**
 * Take back a character lent (item 107), after asking: the loan its row was drawn for, and no
 * other, so that one taken back and lent anew from another tab is left be. Where it was ended, a
 * toast says so; either way, focus goes to what's drawn in its place, a Lend, or a Take back for
 * the loan that replaced it, or the sheet link where there's neither.
 */
export function TakeBackCharacter({
  campaignId,
  actorId,
  name,
  player,
  characterId,
  lentTo,
  takeBack,
}: Readonly<TakeBackCharacterProps>) {
  const toast = useToast()
  const { focusNext } = useCampaignChoice()
  const guest = lentTo.player
  return (
    <ConfirmDialog
      trigger={<Undo2 aria-hidden className='size-4' />}
      triggerLabel={takeBackName(name, guest)}
      triggerId={loanControlId(campaignId, actorId)}
      triggerClassName={QUIET_ICON_BUTTON}
      title={`${takeBackName(name, guest)}?`}
      confirmLabel='Take back'
      onConfirm={async () => {
        const next = toLoanControl(campaignId, actorId)
        const ended = await takeBack(characterId, lentTo.loanId)
        focusNext(next)
        if (ended) toast(takenBackToast(name, guest))
      }}
      focusCancel
    >
      <p>{takeBackWords(name, guest, player)}</p>
    </ConfirmDialog>
  )
}
