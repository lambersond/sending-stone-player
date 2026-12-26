'use client'

import { actionTitle } from '../action-entry/utils'
import { useEnchanting } from '../enchantments/use-enchanting'
import { useHeld } from './use-held'
import { profileName } from './utils'
import { SwitchTrack } from '@/components/switch-track/switch-track'
import { onItsWay } from '@/utils/lifecycle'
import type { UsePress } from '../action-entry/types'
import type { SheetAction, SheetEnchant } from '@/types/sending-stone'

/**
 * An enchant activity that enchants its own item and spends nothing, such as Engulf in Flames, as
 * a switch: on while the item is enchanted by it, as the sheet says, or as the game said it left
 * it once it used it or ended it, until the sheet says otherwise than it did then; turned on, it's
 * used in the game, in the way chosen, where there's more than one; turned off, what it applied is
 * ended, with nothing to say so, as it costs nothing. While it's on its way, it can't be turned.
 */
export function EnchantSwitch({
  action,
  enchant,
  onUse,
  onEnd,
}: Readonly<{
  action: SheetAction
  enchant: SheetEnchant
  onUse: UsePress
  /** Told as it's turned off (ROADMAP item 190). */
  onEnd?: () => void
}>) {
  const { end, latestFor } = useEnchanting()
  const source = { item: action.id, activity: action.activity?.id ?? '' }
  const latest = latestFor?.(source)
  const pending = onItsWay(latest)
  // What the game left it as: on where it applied it, off where it ended it.
  const outcome = latest?.status === 'done' ? latest.enchantment : undefined
  const told = outcome?.enchanted ?? undefined
  let said: boolean | undefined
  if (told) said = true
  else if (outcome?.ended) said = false
  const sheetOn = enchant.applied.length > 0
  const on = useHeld(
    said === undefined ? undefined : `${latest?.requestId}:${said}`,
    said,
    sheetOn,
    JSON.stringify(enchant.applied),
  )
  const [applied] = enchant.applied
  const effect = told?.effect ?? applied?.effect
  const turn = (anchor: HTMLElement) => {
    if (!on) {
      onUse(anchor)
      return
    }
    if (!effect) return
    onEnd?.()
    end?.(
      action.id,
      {
        id: effect,
        name:
          told?.name ?? profileName(enchant, applied?.profile ?? '', action),
      },
      source,
    )
  }
  return (
    <button
      type='button'
      role='switch'
      aria-checked={on}
      aria-label={actionTitle(action)}
      title={on ? 'On: tap to end it' : 'Off: tap to use it'}
      disabled={pending || (on && (!end || !effect))}
      onClick={({ currentTarget }) => turn(currentTarget)}
      className='flex shrink-0 items-center rounded-lg p-1.5 transition-colors hover:bg-primary/5 disabled:opacity-40'
    >
      <SwitchTrack on={on} />
    </button>
  )
}
