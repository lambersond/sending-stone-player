import { useEffect, useLayoutEffect, useRef } from 'react'
import { focusRowIfLost } from './utils'
import type { FavoriteEntry } from '@/types/sending-stone'

/** The card's own rows, one a favorite, in order across its lists. */
const rowsOf = (card: HTMLElement) => [
  ...card.querySelectorAll(':scope > ul > li'),
]

/**
 * Keeps focus on a favorite the list draws anew while focus is in its row (ROADMAP item 110): its
 * move put back where its order isn't made, from the other of two lists, an order made in Foundry
 * or on another device, one added or removed before it, the card resized from two lists to one or
 * back, or a spell drawn as an action once it's prepared. The favorite is noted as focus comes
 * into its row, and forgotten as focus leaves the card for anywhere else, as it's no longer
 * listed, or as the card goes, as Reorder takes its place. After each of the list's commits, where
 * its row is another element than at the commit before, and focus was lost with it, its own
 * control takes focus (`focusRowIfLost`), the sheet scrolling to it. A row moved and not drawn
 * anew, as within one list, needs none: React gives focus back to the element it moves as it
 * commits. Its row compared with the last commit's, not with where focus was first noted, so that
 * a commit that leaves it where it was gives none.
 * @param card - The card the rows are in, each favorite one row of its lists, in order.
 * @param arranged - The favorites in the order the list draws them.
 */
export function useRowFocus(
  card: HTMLElement | null,
  arranged: readonly FavoriteEntry[],
): void {
  // The favorites as last drawn, by their places among the card's rows.
  const drawn = useRef(arranged)
  const noted = useRef<{ key?: string; row: Element }>(undefined)
  useLayoutEffect(() => {
    drawn.current = arranged
    const held = noted.current
    if (!held || !card) return
    const rows = rowsOf(card)
    // A row still drawn is its own favorite's: so is one noted as this commit gave it focus, by
    // item 74's move, before the favorites drawn were.
    const still = rows.indexOf(held.row)
    const key = still === -1 ? held.key : arranged[still]?.key
    const at = arranged.findIndex(entry => entry.key === key)
    if (at === -1) {
      noted.current = undefined
      return
    }
    const row = rows[at]
    if (row !== held.row) focusRowIfLost(row)
    noted.current = { key, row }
  })
  useEffect(() => {
    if (!card) return
    const note = (event: FocusEvent) => {
      const rows = rowsOf(card)
      const at = rows.findIndex(row => row.contains(event.target as Node))
      noted.current =
        at === -1 ? undefined : { key: drawn.current[at]?.key, row: rows[at] }
    }
    // A row that goes with focus in it is drawn anew, and given it back, by the commit that drops
    // it, before this looks: only focus gone elsewhere, or to the page by a click, forgets it.
    const leave = () => {
      queueMicrotask(() => {
        if (!card.contains(document.activeElement)) noted.current = undefined
      })
    }
    card.addEventListener('focusin', note)
    card.addEventListener('focusout', leave)
    return () => {
      card.removeEventListener('focusin', note)
      card.removeEventListener('focusout', leave)
      noted.current = undefined
    }
  }, [card])
}
