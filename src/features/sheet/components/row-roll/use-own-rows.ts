import { use, type RefObject } from 'react'
import { RowRollContext } from './context'
import type { ActionRows } from '../action-entry/types'

/**
 * What every row needs, for one row's own: a use made by it, from the dialog that tells of one of
 * its activities too, or an enchantment ended from it, is noted as pressed in this row, and where
 * the row stood then, for the page to be held there and its line brought into view
 * (`useLineInView`), and in no other place it's drawn.
 * @param nameRef - The row's name, the button that opens it.
 */
export function useOwnRows(
  rows: ActionRows,
  nameRef: RefObject<HTMLElement | null>,
): ActionRows {
  const { pressed } = use(RowRollContext)
  const { use: using, about } = rows
  if (!using || !pressed) return rows
  const note = () => {
    const name = nameRef.current
    pressed.current = name && { name, at: name.getBoundingClientRect() }
  }
  const onUse: typeof using.onUse = (...given) => {
    note()
    using.onUse(...given)
  }
  return {
    ...rows,
    use: { ...using, onUse, onEnd: note },
    about: info => about({ ...info, onUse: note }),
  }
}
