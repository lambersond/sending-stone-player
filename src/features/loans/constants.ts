import type { AlsoLink } from '@/types/loans'

// A character its campaign's Gamemaster lends to another of its players (item 107): the looks and
// words that the guest's and the absent player's pieces share, on the table, in the sheet's cog and
// in the characters list.

/**
 * The pill after a lent character's name, as the GM pill stands after the name at the
 * Gamemaster's seat (`GM_PILL`): its word, and what a screen reader hears after it.
 */
export const LENT_PILL = { word: 'Lent', said: ' to you' } as const

/** The "Also playing" strip under a guest's table's header (P1): what a screen reader calls it. */
export const ALSO_PLAYING = 'Also playing'

/** What a strip's link says of its character while it has no news: whose it is to the guest. */
export const LINK_STATUS: Record<AlsoLink['status'], string> = {
  own: 'Your character',
  lent: 'Lent to you',
}

/**
 * The strip's box and its row, as the creature switcher's (`CreatureSwitcher`), and its skeleton's
 * while the table is read, so that the lent page keeps the strip's room as it loads.
 */
export const ALSO_PLAYING_BOX =
  'relative shrink-0 border-b border-border bg-card'

export const ALSO_PLAYING_ROW =
  'flex gap-1.5 overflow-x-auto px-3 py-1 md:px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'

/** One of the strip's links, shaped as a switch tab (`SWITCH_TAB`), at least 44 px tall. */
export const ALSO_PLAYING_LINK =
  'flex min-h-11 min-w-0 items-center gap-2 rounded-xl border px-2.5 transition-colors'

/**
 * Where a strip's link notes the page it was followed from, for this browser tab, so that the next
 * page's strip focuses its link back to it (choice 5).
 */
export const SWITCHED_FROM_KEY = 'sending-stone:switched-from'
