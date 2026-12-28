import { useState } from 'react'
import type { TableMessage } from '@/types/table'

/**
 * The attacks and uses whose damage or healing the page's chat says was rolled (ROADMAP item 214),
 * by their messages' ids: the same set while nothing changes. One stays in it once its message is
 * older than the chat goes back, and leaves it only where its message is there and says so no more,
 * that roll deleted in Foundry.
 */
export function useRolledFromChat(
  messages: readonly TableMessage[],
): ReadonlySet<string> {
  const [rolled, setRolled] = useState<ReadonlySet<string>>(() => new Set())
  const changed = messages.filter(
    ({ id, damageRolled = false }) => damageRolled !== rolled.has(id),
  )
  if (changed.length === 0) return rolled
  const next = new Set(rolled)
  for (const { id, damageRolled } of changed) {
    if (damageRolled) next.add(id)
    else next.delete(id)
  }
  setRolled(next)
  return next
}
