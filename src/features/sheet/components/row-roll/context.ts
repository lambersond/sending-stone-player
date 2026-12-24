import { createContext } from 'react'
import type { RowRolls } from './types'

/** None, as anywhere outside a pane. */
const NO_ROW_ROLLS: RowRolls = {
  later: [],
  closed: new Set(),
  onClose: () => {},
}

export const RowRollContext = createContext<RowRolls>(NO_ROW_ROLLS)
