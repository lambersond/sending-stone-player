import { useCallback, useState, type RefObject } from 'react'

/**
 * A fade at each edge of a row that scrolls sideways, where one of its children runs past the
 * edge, not where only the row's padding does: the creature switcher's tabs, and from item 107 a
 * guest's "Also playing" strip. `measure` reads the row as it's laid out now, keeping the fades as
 * they were where neither changed; its caller measures as the row is drawn, changes size and is
 * scrolled.
 * @param row - The row, whose first and last children are measured.
 * @returns Its fades, and what measures them.
 */
export function useRowFades(row: RefObject<HTMLElement | null>) {
  const [fades, setFades] = useState({ left: false, right: false })
  const measure = useCallback(() => {
    const element = row.current
    const first = element?.firstElementChild
    const last = element?.lastElementChild
    if (
      !element ||
      !(first instanceof HTMLElement) ||
      !(last instanceof HTMLElement)
    ) {
      return
    }
    const left = first.offsetLeft < element.scrollLeft - 1
    const right =
      last.offsetLeft + last.offsetWidth >
      element.scrollLeft + element.clientWidth + 1
    setFades(held =>
      held.left === left && held.right === right ? held : { left, right },
    )
  }, [row])
  return { fades, measure }
}
