import { useEffect, useRef } from 'react'

/**
 * Where focus goes as a summoning's list of creatures turns back to its choices, from module
 * 0.58.0: to Change… once a creature is chosen, else to Choose…, the button that opened it. Focus
 * is outside React, so it's moved as the list closes, once its choices show again.
 */
export function useListFocus(listing: boolean) {
  const choose = useRef<HTMLButtonElement>(null)
  const change = useRef<HTMLButtonElement>(null)
  const was = useRef(listing)
  useEffect(() => {
    if (was.current && !listing) (change.current ?? choose.current)?.focus()
    was.current = listing
  }, [listing])
  return { choose, change }
}
