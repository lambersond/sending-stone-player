import { createElement, type ReactNode } from 'react'
import { describedRow } from '../action-entry/described-row'
import { viewOf } from '../action-entry/utils'
import { useDescriptionActions } from '../description-actions/use-description-actions'
import { ActionInfo } from './action-info'
import { actionNow, spellOf } from './utils'
import { featureSlotPools, slotBackPools } from '@/utils/action-groups'
import type { ActivityInfo } from './types'
import type { ActionRows } from '../action-entry/types'
import type { sheetActions } from '@/utils/sheet-actions'

/**
 * What there is to read of one of an item's activities folded beneath it, in a dialog, with no
 * roll buttons of its own, which stay on its row: its spell's, where it casts one the Spells tab
 * lists under the item, or else what its row has; from module 0.59.0 with the spell slots it may
 * spend, where it spends one (item 131), and from module 0.61.0 those it may give back, where it
 * gives one back (item 144). Its description's links act as they do on the sheet, its row's own
 * dice as its row's number does (ROADMAP item 191), and once one throws dice, casts or uses it, or
 * asks the table, the dialog closes, for the dice and the tray behind it to be seen: its links by
 * `onClose`, and its row's own dice by what `rows` does. The dialog, to be put on the page.
 * @param info - What it tells of, while it's open.
 * @param rows - What each row needs, for its number's own dice.
 */
export function useActionInfo({
  info,
  onClose,
  rows,
  sheet,
}: Readonly<{
  info: ActivityInfo | undefined
  onClose: () => void
  rows: Omit<ActionRows, 'about'>
  sheet: Parameters<typeof sheetActions>[0]
}>): ReactNode {
  const actions = useDescriptionActions()
  const { characterId, spellbook } = rows
  const spell = info && spellOf(info, spellbook)
  const pools =
    info &&
    (featureSlotPools(info.action, spellbook) ??
      slotBackPools(info.action, spellbook))
  return createElement(ActionInfo, {
    info,
    spell,
    pools,
    row: info && rowOf(info, rows, sheet),
    characterId,
    actions,
    onClose,
  })
}

/**
 * The activity's own damage or healing, as the sheet has it now, for its description's dice; told
 * as it's cast or used from there, for the row the dialog tells of (`info.onUse`).
 */
function rowOf(
  info: ActivityInfo,
  rows: Omit<ActionRows, 'about'>,
  sheet: Parameters<typeof sheetActions>[0],
) {
  const action = actionNow(info, sheet)
  const { use } = rows
  const own = {
    ...rows,
    ...(use && {
      use: {
        ...use,
        onUse: (...given: Parameters<typeof use.onUse>) => {
          info.onUse?.()
          use.onUse(...given)
        },
      },
    }),
  }
  return describedRow(action, viewOf(action, own), own, info.activity.spellId)
}
