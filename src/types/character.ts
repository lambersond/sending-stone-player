import type { CompanionEntry } from '@/types/sending-stone'

export type Character = {
  id: string
  name: string
  gameUrl: string
  campaignTitle: string
  /**
   * The campaign the character is in. Unset for one made before invite links, or whose campaign
   * was removed.
   */
  campaignId: string | null
  /** The campaign's Foundry actor that this character is. Unset until its player chooses one. */
  actorId: string | null
  /** When its player last had the chat in view, as an ISO timestamp. Unset until they have. */
  chatReadAt?: string
  /** Whether its player types in their own dice for it, on every device. Unset reads as off. */
  manualDice?: boolean
}

/**
 * Who is at a character's sheet (#156): its player, or its campaign's Gamemaster rolling as it,
 * or from item 107 another player it's lent to, as its player. A Gamemaster's seat has no Character
 * of its own, so no `characterId` and no `chatReadAt`, but always a campaign and an actor.
 */
export type SheetSeat = Pick<
  Character,
  | 'name'
  | 'gameUrl'
  | 'campaignTitle'
  | 'campaignId'
  | 'actorId'
  | 'chatReadAt'
  | 'manualDice'
> & {
  role: 'player' | 'gm'
  /** The signed-in user at the sheet. */
  userId: string
  /** The player's character; null for the Gamemaster's seat. */
  characterId: string | null
  /**
   * At a companion's sheet (module 0.36.0): the campaign character it's a companion of, whose
   * player, chat and limits the seat's are; `actorId` is then the companion's key.
   */
  companion?: { of: string; entry: CompanionEntry }
  /**
   * At a character lent to the seat's user (item 107): the loan, and the guest's own character in
   * the campaign it's held through, whose page the lent one's strip goes back to. `characterId`
   * is then the lent character's, and `chatReadAt` and `manualDice` the loan's.
   */
  guest?: {
    loanId: string
    via: { id: string; name: string; actorId: string; manualDice: boolean }
  }
}

/**
 * A table page's seat, as its browser code needs it: whose it is, the API base it reads and rolls
 * through, and the prefix of what it keeps in the browser: the character's id for its player, so
 * what they kept before stays, or `gm:<campaignId>:<actorId>` for the Gamemaster.
 */
export type TableSeat = { role: 'player' | 'gm'; api: string; key: string }
