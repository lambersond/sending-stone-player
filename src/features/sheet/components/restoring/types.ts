import type { SheetCounter, SheetUses } from '@/types/sending-stone'

/**
 * A counter a row's menu may restore some of (module 0.58.0): its key, the counter as the module
 * names it, what it's called, how many one Use spends of it, the uses left the sheet shows, which
 * the game restores them only from, and those uses.
 */
export type RestoreOffer = {
  key: string
  counter: SheetCounter
  name: string
  count: number
  from: number
  uses: SheetUses
}

/** What a row's menu restores: each offer, choosing one by its key, and whether it waits. */
export type RestoreChoice = {
  offers: RestoreOffer[]
  choose: (key: string) => void
  waiting: (key: string) => boolean
}
