// The Gamemaster's Lend and Take back on a character's row (item 107): their words, made of the
// names in them, the one refusal the lend form says, and how their icons look.

import { ICON_TARGET } from '@/constants/buttons'
import type { LendOffer } from '@/types/loans'

/**
 * Lend and Take back: the shape of Remove's icon (`ICON_BUTTON`), 36 px square on a phone and 44
 * from `sm`, quiet on hover, as neither is for what can't be undone.
 */
export const QUIET_ICON_BUTTON = `${ICON_TARGET} size-9 rounded-lg text-text-secondary transition-colors hover:bg-primary/10 hover:text-text-primary`

/** Lend's name, on hover and to a screen reader, and its form's title and button. */
export const lendName = (name: string) => `Lend ${name}`

/** What lending does, atop the form, in the Gamemaster's words: `player` plays the character. */
export const lendLead = (name: string, player: string) =>
  `Choose who plays ${name} for ${player}. They see everything ${player} sees at ${name}’s sheet, and can do everything there but delete ${name} or set up its cookbook, until one of you takes ${name} back. Their rolls are made in your game as ${player}’s.`

/** The form's question, over the players offered. */
export const lendQuestion = (name: string) => `Who plays ${name}?`

/** A player offered, by their account and their own character. */
export const offerName = ({
  player,
  character,
}: Pick<LendOffer, 'player' | 'character'>) => `${player} as ${character}`

/** What a player offered already plays for others, beside them: each, and whose it is. */
export const alsoPlayingWords = (holds: LendOffer['holds']) =>
  `Also playing ${holds.map(({ name, player }) => `${name} for ${player}`).join(', ')}`

/** The toast once lent, naming the guest by their account. */
export const lentToast = (name: string, guest: string) =>
  `${name} lent to ${guest}`

/**
 * The form's refusal where the player chosen can no longer be the guest, the one it says, as
 * someone else can be chosen: a character lent meanwhile, or gone, closes the form instead.
 */
export const guestGoneWords = (player: string, campaign: string) =>
  `${player} has left ${campaign}. Choose someone else.`

/** Take back's name, on hover and to a screen reader; its confirm's title asks it. */
export const takeBackName = (name: string, guest: string) =>
  `Take back ${name} from ${guest}`

/** What taking back does, in its confirm: `player` plays the character, `guest` for them. */
export const takeBackWords = (name: string, guest: string, player: string) =>
  `${guest} stops playing ${name} for ${player}. Rolls ${guest} has sent that haven’t reached your game yet are dropped.`

/** The toast once taken back. */
export const takenBackToast = (name: string, guest: string) =>
  `${name} taken back from ${guest}`

/** What removing a player ends besides, where their character is lent: its guest's play. */
export const lentEndsWords = (name: string, guest: string) =>
  `${guest} stops playing ${name} too.`

/** What removing a player ends besides, for each character lent to them through theirs. */
export const heldEndsWords = (
  player: string,
  held: { name: string; player: string },
) => `${player} stops playing ${held.name} for ${held.player} too.`
