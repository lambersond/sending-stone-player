import { useEffect, useState } from 'react'
import { newlySaid, newsKey } from '@/features/loans/utils'
import type { AlsoLink } from '@/types/loans'

/** How long what the live line says stays in it once said, in milliseconds. */
const SAID_FOR = 6000

/**
 * What a strip's live line says (P1): each piece of news as it comes, once, and each link as it
 * goes; nothing as the page first draws the strip, nor as the view is read again with the same
 * news, nor as news goes. Held from one change to the next, so that a reading of the same view
 * never says it again, and cleared a while after, as the combat tracker's live lines are
 * (`useTurnSaid`), so that a screen reader reading through the page doesn't hear it again.
 * @param links - The strip's links, as the view has them now.
 */
export function useSaidNews(links: AlsoLink[]): string {
  const [before, setBefore] = useState(links)
  const [said, setSaid] = useState('')
  if (newsKey(links) !== newsKey(before)) {
    setBefore(links)
    setSaid(newlySaid(before, links))
  }
  useEffect(() => {
    if (!said) return
    const timer = setTimeout(() => setSaid(''), SAID_FOR)
    return () => clearTimeout(timer)
  }, [said])
  return said
}
