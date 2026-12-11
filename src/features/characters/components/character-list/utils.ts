import { gameHost } from '@/utils/game-host'
import type { ListRow } from './types'
import type { Character } from '@/types/character'
import type { ListedCharacter } from '@/types/loans'

// The player's characters list: the order of its rows, what each says under its name, the id of an
// own character's link, where focus goes once a character lent through it is given back, and what
// deleting one of their own ends besides, which the table's Delete says too.

/**
 * The list's rows: each of the player's own characters, in the order read, then, from item 107
 * (choice 13), those lent to them through it, by name.
 */
export function listRows(characters: ListedCharacter[]): ListRow[] {
  return characters.flatMap(character => [
    { kind: 'own', character } as const,
    ...character.held
      .toSorted((a, b) => a.name.localeCompare(b.name))
      .map(loan => ({ kind: 'lent', loan, backId: character.id }) as const),
  ])
}

/** A row's line under its character's name: its campaign, or none, and its game's host. */
export function rowLine(character: Character): string {
  return `${character.campaignTitle || 'No campaign'} · ${gameHost(character.gameUrl)}`
}

/**
 * What deleting one of the player's own characters ends besides (item 107), a sentence each after
 * Delete's words: its guest's play, where it's lent, then the player's own of each character lent
 * to them through it, as the Gamemaster's Remove says them.
 * @param name - The character's name.
 * @param lentTo - Its loan, while it's lent: the name of the character it's held through.
 * @param held - The characters lent to the player through it.
 */
export function deleteEnds(
  name: string,
  lentTo: { name: string } | undefined,
  held: readonly { name: string }[],
): string[] {
  return [
    ...(lentTo ? [`${lentTo.name}’s player stops playing ${name} too.`] : []),
    ...held.map(loan => `You stop playing ${loan.name} too.`),
  ]
}

/** The id of the link to one of the player's own characters, in their characters list. */
export function characterLinkId(characterId: string): string {
  return `character-link-${characterId}`
}
