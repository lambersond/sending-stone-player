import { use } from 'react'
import { RowRollContext } from './context'
import { rowUseOf } from './utils'
import type { RowUse } from './types'
import type { OtherActivity } from '../action-entry/types'
import type { SheetAction } from '@/types/sending-stone'

/**
 * The pane's last use, for the row that made it to say in its line; none for any other row, nor
 * once the player has closed the line.
 */
export function useRowUse(
  action: SheetAction,
  others: readonly OtherActivity[],
): RowUse | undefined {
  const { last, closed } = use(RowRollContext)
  return closed ? undefined : rowUseOf(last, action, others)
}
