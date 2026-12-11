// The controls on a campaign's page (round 0.39.0), which the server draws: each confirms with a
// toast the page shows, beside its own confirmation, and where what it acted on is gone with the
// refreshed page, has focus go next where its Gamemaster can carry on. Each dialog opens on its
// Cancel.

import type { LendOffer, LendRefusal } from '@/types/loans'

export type CharacterControl = {
  campaignId: string
  campaignTitle: string
  /** The character's id in the campaign, as its sheet link has it. */
  actorId: string
  name: string
  player: string
  /** The player's character's own id. */
  characterId: string
}

/**
 * Lend a character (item 107), where another of the campaign's players can be chosen: to whom,
 * from `offers`, in a form; `lend` lends it to the one chosen, by their own character's id, true
 * once lent, else why not.
 */
export type LendCharacterProps = CharacterControl & {
  offers: LendOffer[]
  lend: (
    characterId: string,
    guestCharacterId: string,
  ) => Promise<true | LendRefusal>
}

/**
 * The lend form, which its owner opens and closes. `player` plays the character; `onLend` lends it
 * to the player chosen, answering the words of a refusal the form says, or none once it's done.
 */
export type LendFormProps = {
  open: boolean
  onClose: () => void
  name: string
  player: string
  offers: LendOffer[]
  onLend: (offer: LendOffer) => Promise<string | undefined>
}

/**
 * Take back a character lent (item 107): the loan the row was drawn for, by its id, and its guest's
 * account; `takeBack` ends that loan alone, answering whether it did.
 */
export type TakeBackCharacterProps = CharacterControl & {
  lentTo: { loanId: string; player: string }
  takeBack: (characterId: string, loanId: string) => Promise<boolean>
}
