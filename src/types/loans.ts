import type { Character } from '@/types/character'

// A character its campaign's Gamemaster lends to another of the campaign's players (item 107), who
// plays it at its own page through their own character there, until it's taken back or given
// back: what more than one layer reads of loans.

/**
 * News of a character a strip's link goes to: its turn, as its seat sees the combat; or the game
 * asking it for a save, in words, or for dice, by the ask's label, as a companion's asks are said
 * (`companionAsks`).
 */
export type LinkNews =
  { kind: 'turn' } | { kind: 'ask'; label?: string; dice?: true }

/** One of a seat's other characters, its "Also playing" strip's link to it. */
export type AlsoLink = {
  characterId: string
  name: string
  /** The guest's own character, or one lent to them. */
  status: 'own' | 'lent'
  /** Its news, its asks first, then its turn. */
  news: LinkNews[]
}

/**
 * A strip's link before its news, as a seat's loans give it (`seatLoans`): its character's actor,
 * whose turn and asks are its news, and the typed-dice switch the seat has for it, which says
 * whether the dice its game asks are news.
 */
export type LoanLink = Omit<AlsoLink, 'news'> & {
  actorId: string
  manualDice: boolean
}

/**
 * A loan taken back from the signed-in user (`loanEnd`), for its page to say so: the lent
 * character's name, whether the Gamemaster took it back rather than its player, and the user's own
 * character to go back to.
 */
export type LoanEnd = {
  name: string
  byGm: boolean
  back: { id: string; name: string }
}

/**
 * A character's loan, as its player is shown it: the loan, which a Take back sends back so that
 * it ends that loan and no other, and the name of the guest's character it's held through.
 */
export type LentTo = { loanId: string; name: string }

/** A character lent to the user, as their characters list shows it, by its loan. */
export type HeldLoan = Character & { loanId: string }

/**
 * One of the user's characters in their characters list: lent to another player or not, and the
 * characters lent to the user through it.
 */
export type ListedCharacter = Character & {
  lentTo?: LentTo
  held: HeldLoan[]
}

/**
 * A campaign's player, as Lend's offers read them (`lendOffers`): their character, by its id, actor
 * and name, their account, and the characters lent to them through it, each with its player's
 * account.
 */
export type LendPlayer = {
  id: string
  actorId: string | null
  name: string
  userId: string
  user: { name: string }
  loansHeld: { character: { name: string; user: { name: string } } }[]
}

/**
 * A player the Gamemaster's Lend offers: their character, by its id and name, their account's
 * name, and the characters they already play for others, each with its player's account.
 */
export type LendOffer = {
  characterId: string
  player: string
  character: string
  holds: { name: string; player: string }[]
}

/**
 * Why a lend wasn't made: the character is lent already, the guest's character has gone from the
 * campaign, or the character, or the campaign, has.
 */
export type LendRefusal = 'lent' | 'guest-gone' | 'gone'
