'use client'

import clsx from 'clsx'
import { actionTitle, verbOf } from '../action-entry/utils'
import { NONE_LEFT } from '../hit-dice/constants'
import { usePressMenu } from '../press-menu/press-menu'
import { spendsToo } from '../uses-button/utils'
import { ROLL_HOVERS, ROLL_TINTS } from '@/features/rolling/constants'
import { NO_SLOTS_LEFT } from '@/features/sheet/constants'
import type { UsePress } from '../action-entry/types'
import type { MenuPoint } from '@/features/rolling/types'
import type { SheetAction, SheetUses } from '@/types/sending-stone'

/**
 * A spell or feature that rolls nothing of its own, such as Bless, Shield or Action Surge, as a
 * button that casts or uses it in the Gamemaster's game. Where the module says it spends the very
 * counter its row shows, from 0.29.0, and none of it is left, it can't be: it says so, and a tap
 * does nothing, as the game would only turn it down. From item 139, so too where "Turn off Cast
 * with no slots left" greys it (`turnedOff`), saying there's no slot left.
 * @param uses - The uses its row shows.
 * @param onMenu - From module 0.58.0, opens its row's menu, as a right-click, a long-press, the
 *   context menu key or Shift+F10 on the button opens it, a press that opens it using nothing.
 */
export function PlainUseChip({
  action,
  onUse,
  asksKind = false,
  uses,
  onMenu,
  turnedOff = false,
}: Readonly<{
  action: SheetAction
  onUse?: UsePress
  /** Whether using it asks first which kind of damage a use of it still owes (item 204). */
  asksKind?: boolean
  uses?: SheetUses | null
  onMenu?: (anchor: HTMLElement, point?: MenuPoint) => void
  /** Whether the switch greys it, no spell slot being left for it (item 139). */
  turnedOff?: boolean
}>) {
  const press = usePressMenu(onMenu)
  const verb = verbOf(action)
  const spent =
    !!uses &&
    uses.value === 0 &&
    spendsToo(action.activity?.spends, uses.counter)
  const blocked = turnedOff || spent
  return (
    <button
      type='button'
      aria-label={`${verb} ${actionTitle(action)}`}
      aria-haspopup={asksKind && !blocked ? 'menu' : undefined}
      aria-disabled={blocked || undefined}
      title={(turnedOff && NO_SLOTS_LEFT) || (spent && NONE_LEFT) || undefined}
      onClick={({ currentTarget }) => {
        if (!blocked) onUse?.(currentTarget)
      }}
      {...press.props}
      className={clsx(
        'shrink-0 rounded-lg px-2 py-1 text-sm font-semibold',
        ROLL_TINTS.use,
        blocked ? 'cursor-not-allowed opacity-50' : ROLL_HOVERS.use,
        press.className,
      )}
    >
      {verb}
    </button>
  )
}
