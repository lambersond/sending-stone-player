'use client'

import clsx from 'clsx'
import { allApplied } from '../../utils/enchantments'
import { EndButton } from '../enchantments/end-button'
import { useEnchanting } from '../enchantments/use-enchanting'
import { EnchantSwitch } from './enchant-switch'
import { PlainUseChip } from './plain-use-chip'
import { profileName } from './utils'
import { ROLL_HOVERS, ROLL_TINTS } from '@/features/rolling/constants'
import type { UsePress } from '../action-entry/types'
import type {
  SheetAction,
  SheetEnchant,
  SheetUses,
} from '@/types/sending-stone'

/**
 * Using an enchant activity in the game, while the game takes spells and features: for one that
 * enchants its own item and spends nothing, such as a Flame Tongue's Engulf in Flames, a switch,
 * on while it's enchanted, that applies it or ends it, as dnd5e uses it again to end it; for one
 * that enchants its own item in every way it may already, such as Dagger of Venom's Coat Blade
 * once the blade is coated, a button that ends it, as using it again would only end it at a cost,
 * saying the item as the sheet lists it, not as the activity's row is named, such as "Dagger of
 * Venom (Coat Blade)" beneath the dagger; or else one that uses it, as any other.
 */
export function EnchantChip({
  action,
  enchant,
  onUse,
  onEnd,
  uses,
}: Readonly<{
  action: SheetAction
  enchant: SheetEnchant
  onUse: UsePress
  /** Told as it's ended from here (ROADMAP item 190). */
  onEnd?: () => void
  uses?: SheetUses | null
}>) {
  const { belongings } = useEnchanting()
  if (enchant.toggle) {
    return (
      <EnchantSwitch
        action={action}
        enchant={enchant}
        onUse={onUse}
        onEnd={onEnd}
      />
    )
  }
  const [applied] = enchant.applied
  if (applied && action.activity && allApplied(enchant)) {
    return (
      <EndButton
        item={applied.item}
        itemName={belongings?.get(applied.item)?.name ?? action.name}
        enchantment={{
          id: applied.effect,
          name: profileName(enchant, applied.profile, action),
        }}
        source={{ item: action.id, activity: action.activity.id }}
        onEnd={onEnd}
        className={clsx(
          'shrink-0 rounded-lg px-2 py-1 text-sm font-semibold',
          ROLL_TINTS.use,
          ROLL_HOVERS.use,
        )}
      />
    )
  }
  return <PlainUseChip action={action} onUse={onUse} uses={uses} />
}
