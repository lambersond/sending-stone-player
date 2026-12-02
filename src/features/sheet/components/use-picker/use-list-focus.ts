import { useEffect, useRef } from 'react'

/**
 * Where focus goes as a summoning's list of creatures opens and closes, from module 0.58.0: to the
 * dialog's Back as the list opens, as the button that opened it hides with the choices; and as it
 * turns back to its choices, to Change… once a creature is chosen, else to Choose…. Focus is
 * outside React, so it's moved once the dialog shows what it moved to.
 */
export function useListFocus(listing: boolean) {
  const choose = useRef<HTMLButtonElement>(null)
  const change = useRef<HTMLButtonElement>(null)
  const was = useRef(listing)
  useEffect(() => {
    const opener = change.current ?? choose.current
    if (!was.current && listing) {
      opener
        ?.closest('dialog')
        ?.querySelector<HTMLButtonElement>('button[aria-label="Back"]')
        ?.focus()
    }
    if (was.current && !listing) opener?.focus()
    was.current = listing
  }, [listing])
  return { choose, change }
}
