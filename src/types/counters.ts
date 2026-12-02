import type { SheetUses } from '@/types/sending-stone'

/**
 * A count of uses a character's sheet shows, and what it's called there, as `shownCounters` reads
 * them: what a counter spent, or from module 0.58.0 restored, from here is named by.
 */
export type ShownCounter = { name: string; uses: SheetUses }
