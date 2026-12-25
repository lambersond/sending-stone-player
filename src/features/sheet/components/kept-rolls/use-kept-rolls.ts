import { use } from 'react'
import { RowRollContext } from '../row-roll/context'
import { keptRolls } from './utils'
import type { RowKept } from './types'
import type { ActionRows, OtherActivity } from '../action-entry/types'
import type { SheetAction } from '@/types/sending-stone'

/**
 * The rolls this row keeps beneath it while its spell lasts, and the rest of its other activities,
 * as `keptRolls` has them, by what the pane has rolled.
 */
export function useKeptRolls(
  action: SheetAction,
  others: OtherActivity[],
  rows: ActionRows,
): RowKept {
  return keptRolls(action, others, rows, use(RowRollContext))
}
