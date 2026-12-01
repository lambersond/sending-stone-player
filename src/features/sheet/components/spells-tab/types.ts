import type { SheetSpellSection } from '@/types/sending-stone'

/** What the Spells tab lists (v0.55): every spell, or only those not sent as not prepared. */
export type SpellsShown = 'all' | 'prepared'

/**
 * A spellbook section as the Spells tab lists it: `hidden`, how many of its spells the search
 * matches that Prepared hides, counted whether Prepared is chosen or not.
 */
export type ListedSection = SheetSpellSection & { hidden: number }

/**
 * What the Spells tab lists, and how many spells the search matches that Prepared hides, every
 * section's, those not listed among them.
 */
export type Listed = { sections: ListedSection[]; hidden: number }

/** What the Spells tab says with nothing to list, and whether it offers Show all. */
export type EmptyList = { words: string; showAll: boolean }

/**
 * A figure as it's shown, and as a screen reader is told it: "5 / 6" read "5 of 6", "All (12)"
 * read "All, 12 spells".
 */
export type Worded = { shown: string; said: string }
