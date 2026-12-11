import type { HeldLoan, ListedCharacter } from '@/types/loans'

/**
 * Gives back a character lent to the player (item 107): the loan its row was drawn for, then the
 * list read again without it.
 */
export type GiveBack = (characterId: string, loanId: string) => Promise<void>

export type CharacterListProps = {
  /** The player's own characters, each with those lent to them through it. */
  characters: ListedCharacter[]
  onRemove: (characterId: string) => Promise<void>
  giveBack: GiveBack
}

/**
 * One of the list's rows, in its order: one of the player's own characters, or from item 107 one
 * lent to them, after their own character it's held through (`backId`), where focus goes once it's
 * given back.
 */
export type ListRow =
  | { kind: 'own'; character: ListedCharacter }
  | { kind: 'lent'; loan: HeldLoan; backId: string }

export type LentRowProps = {
  loan: HeldLoan
  /** The player's own character it's held through. */
  backId: string
  giveBack: GiveBack
}

export type GiveBackButtonProps = {
  characterId: string
  loanId: string
  name: string
  /** The id of the line it gives back what it says of. */
  describedBy: string
  /** The player's own character it's held through, whose link takes focus once its row has gone. */
  backId: string
  giveBack: GiveBack
}

export type RemoveCharacterButtonProps = {
  characterId: string
  name: string
  onRemove: (characterId: string) => Promise<void>
}
