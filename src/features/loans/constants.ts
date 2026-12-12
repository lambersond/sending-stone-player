import type { AlsoLink } from '@/types/loans'

// A character its campaign's Gamemaster lends to another of its players (item 107): the looks and
// words that the guest's and the absent player's pieces share, on the table, in the sheet's cog and
// in the characters list.

/**
 * The pill after a lent character's name, as the GM pill stands after the name at the
 * Gamemaster's seat (`GM_PILL`): its word, and what a screen reader hears after it.
 */
export const LENT_PILL = { word: 'Lent', said: ' to you' } as const

/** Give back's word, on its buttons and its confirm's. */
export const GIVE_BACK = 'Give back'

/** Take back's word, the absent player's, on its buttons and its confirm's. */
export const TAKE_BACK = 'Take back'

/** What a guest's characters list says under a character lent to them (P6). */
export const LENT_BY_GM = 'Lent to you by your Gamemaster.'

/**
 * The strip under a lent character's row in a characters list (P6), the guest's or its player's.
 * Its words take what the button leaves (`LOAN_WORDS`), so the button stays on the right, the words
 * wrapping beside it.
 */
export const LOAN_STRIP =
  'flex items-center gap-3 rounded-b-2xl border-t border-border bg-primary/5 px-4 py-2 text-sm'

/**
 * The words beside Give back or Take back, in a characters list's strip and in the line on the
 * absent player's page: no word left alone on a line, and a name too long for one broken to fit.
 */
export const LOAN_WORDS = 'min-w-0 flex-1 text-pretty wrap-break-word'

/**
 * Give back or Take back as a word, drawn as the companion ask notice's Show: a finger tall on a
 * phone.
 */
export const LOAN_BUTTON =
  'inline-flex min-h-11 shrink-0 items-center rounded-xl border border-primary/40 px-3 text-sm font-semibold text-primary-text transition-colors hover:bg-primary/10 sm:min-h-9'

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
