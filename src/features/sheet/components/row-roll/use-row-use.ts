import { use } from 'react'
import { RowRollContext } from './context'
import { shownUseOf } from './utils'
import type { RowUse } from './types'
import type { OtherActivity } from '../action-entry/types'
import type { SheetAction } from '@/types/sending-stone'

/**
 * What this row made of the pane's uses, for it to say in its line, as `shownUseOf` has it; none
 * for any other row, nor once the player has closed the line.
 */
export function useRowUse(
  action: SheetAction,
  others: readonly OtherActivity[],
): RowUse | undefined {
  return shownUseOf(use(RowRollContext), action, others)
}
