'use client'

import { useState } from 'react'
import { HandHelping } from 'lucide-react'
import {
  guestGoneWords,
  lendName,
  lentToast,
  QUIET_ICON_BUTTON,
} from './constants'
import { LendForm } from './lend-form'
import { toLoanControl } from './utils'
import { useCampaignChoice } from '@/features/campaigns/hooks/use-campaign-choice'
import { useToast } from '@/features/campaigns/hooks/use-toast'
import { loanControlId } from '@/features/campaigns/utils/campaign-ids'
import type { LendCharacterProps } from './types'
import type { LendOffer } from '@/types/loans'

/**
 * Lend a character (item 107): a hand on its row, named on hover and to a screen reader, which
 * opens the lend form, drawn afresh each time. Once lent, a toast says to whom, and focus goes to
 * the Take back drawn in its place. Where the character was lent meanwhile or has gone, the form
 * closes without a word, the page refreshed to show what's so; where the player chosen can't be
 * the guest, the form says so and stays open.
 */
export function LendCharacter({
  campaignId,
  campaignTitle,
  actorId,
  name,
  player,
  characterId,
  offers,
  lend,
}: Readonly<LendCharacterProps>) {
  const toast = useToast()
  const { focusNext } = useCampaignChoice()
  const [open, setOpen] = useState(false)
  // Each opening's own form, as its key, so that nothing chosen or refused before is kept.
  const [opened, setOpened] = useState(0)

  const lendTo = async (offer: LendOffer) => {
    const next = toLoanControl(campaignId, actorId)
    const lent = await lend(characterId, offer.characterId)
    if (lent === 'guest-gone')
      return guestGoneWords(offer.player, campaignTitle)
    focusNext(next)
    setOpen(false)
    if (lent === true) toast(lentToast(name, offer.player))
    return
  }

  return (
    <>
      <button
        id={loanControlId(campaignId, actorId)}
        type='button'
        aria-haspopup='dialog'
        aria-label={lendName(name)}
        title={lendName(name)}
        onClick={() => {
          setOpened(count => count + 1)
          setOpen(true)
        }}
        className={QUIET_ICON_BUTTON}
      >
        <HandHelping aria-hidden className='size-4' />
      </button>
      <LendForm
        key={opened}
        open={open}
        onClose={() => setOpen(false)}
        name={name}
        player={player}
        offers={offers}
        onLend={lendTo}
      />
    </>
  )
}
