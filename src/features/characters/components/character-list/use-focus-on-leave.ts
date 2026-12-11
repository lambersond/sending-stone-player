import { useEffect, useRef } from 'react'

/**
 * Focus for what goes with its row once its action is done (item 107): once `leave` has been
 * called, the element with the id given takes focus as the component unmounts with its row, or the
 * strip under it, whether that went before the action resolved or after. Nothing as it unmounts
 * otherwise.
 * @param id - The id of what takes focus.
 * @returns `leave`, called as the action that takes the row away starts.
 */
export function useFocusOnLeave(id: string): () => void {
  const leaving = useRef(false)
  useEffect(
    () => () => {
      if (leaving.current) {
        document.querySelector<HTMLElement>(`#${CSS.escape(id)}`)?.focus()
      }
    },
    [id],
  )
  return () => {
    leaving.current = true
  }
}
