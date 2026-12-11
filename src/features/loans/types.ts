import type { AlsoLink } from '@/types/loans'
import type { Ref } from 'react'

// A character its campaign's Gamemaster lends to another of its players (item 107): the props of
// the pieces the guest's pages draw, and its player's.

/** The "Also playing" strip under a guest's table's header (P1). */
export type AlsoPlayingProps = {
  /** The strip's box, while it's drawn, which the table's toasts start below. */
  ref?: Ref<HTMLElement>
  /** The page's own character, which a link followed from it notes for the next page's strip. */
  characterId: string
  /** The seat's other characters, from its view; with none, only the live line is drawn. */
  links: AlsoLink[]
}

/** What Give back, or Take back, asks first, in a modal of its own, opened by its owner. */
export type LoanConfirmProps = {
  /** The lent character's name. */
  name: string
  /**
   * Where its player takes it back, the name of the character it's held through, which Take back's
   * words say; else it asks Give back.
   */
  guest?: string
  open: boolean
  onClose: () => void
  /** Gives the character back, or takes it back, the modal waiting on it. */
  onConfirm: () => Promise<void>
}
