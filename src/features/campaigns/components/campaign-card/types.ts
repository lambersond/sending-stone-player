import type { OwnedCampaign, SecretFormState } from '@/types/campaign'
import type { LendOffer, LendRefusal } from '@/types/loans'

export type CampaignCardProps = {
  campaign: OwnedCampaign
  inviteUrl: string
  changeSecret: (
    state: SecretFormState,
    formData: FormData,
  ) => Promise<SecretFormState>
  resetInvite: () => Promise<void>
  /** Remove the player's character with this id from the campaign. */
  removePlayer: (characterId: string) => Promise<void>
  /**
   * Revoke the link from its player's Magical Recipe Book to the character with this id, from
   * module 0.38.0. Without it, the card offers no revoke.
   */
  revokeCookbookLink?: (characterId: string) => Promise<void>
  /**
   * Lend the player's character with this id to another of the campaign's players, who plays it
   * through their own character with this id (item 107): true once lent, else why not. Without it,
   * the card offers no Lend.
   */
  lend?: (
    characterId: string,
    guestCharacterId: string,
  ) => Promise<true | LendRefusal>
  /**
   * Take the player's character with this id back from its guest: the loan with this id alone, and
   * whether it ended it (item 107). Without it, the card offers no Take back.
   */
  takeBack?: (characterId: string, loanId: string) => Promise<boolean>
  /** Clear the campaign's chat in the app, for every player (v0.44). */
  clearChat: () => Promise<void>
  remove: () => Promise<void>
}

/** One of the card's characters, as its row draws it. */
export type CharacterRow = OwnedCampaign['characters'][number]

/**
 * Which of a loan's controls a character's row draws (item 107): Take back, for the loan it's lent
 * under; or Lend, to one of those it offers.
 */
export type LoanControl =
  | { kind: 'take-back'; lentTo: NonNullable<CharacterRow['lentTo']> }
  | { kind: 'lend'; offers: LendOffer[] }
