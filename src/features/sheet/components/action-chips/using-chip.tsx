'use client'

import { enchantOf } from '../../utils/enchantments'
import { viewOf } from '../action-entry/utils'
import { CheckChip } from './check-chip'
import { EnchantChip } from './enchant-chip'
import { PlainUseChip } from './plain-use-chip'
import type { ActionRows } from '../action-entry/types'
import type { MenuPoint } from '@/features/rolling/types'
import type { SheetAction, SheetUses } from '@/types/sending-stone'

/**
 * Using an action in the game, as a chip: its check's, for an activity that asks for one, such as
 * Fast Hands' Sleight of Hand; for one that enchants, as `EnchantChip` has it; or else, while the
 * game takes spells and features, one that uses it. From item 139, where "Turn off Cast with no
 * slots left" greys it, its check's or its own, greyed (`view.off`).
 */
export function UsingChip({
  action,
  view,
  rows,
  uses,
  onMenu,
}: Readonly<{
  action: SheetAction
  view: ReturnType<typeof viewOf>
  rows: ActionRows
  /** The uses its row shows. */
  uses?: SheetUses | null
  /** From module 0.58.0, opens its row's menu, from a plain Use too. */
  onMenu?: (anchor: HTMLElement, point?: MenuPoint) => void
}>) {
  if (action.check) {
    return (
      <CheckChip
        action={action}
        check={action.check}
        rows={rows}
        onUse={view.uses.chip}
        turnedOff={view.off.chip}
      />
    )
  }
  const enchant = enchantOf(action.activity)
  if (enchant && view.uses.chip) {
    return (
      <EnchantChip
        action={action}
        enchant={enchant}
        onUse={view.uses.chip}
        onEnd={rows.use?.onEnd}
        uses={uses}
      />
    )
  }
  return (
    (view.uses.chip || view.off.chip) && (
      <PlainUseChip
        action={action}
        onUse={view.uses.chip}
        asksKind={view.asksKind}
        uses={uses}
        onMenu={onMenu}
        turnedOff={view.off.chip}
      />
    )
  )
}
