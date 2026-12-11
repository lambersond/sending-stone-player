import { gameHost } from '@/utils/game-host'
import type { ListRow } from './types'
import type { Character } from '@/types/character'
import type { ListedCharacter } from '@/types/loans'

// The player's characters list: the order of its rows, what each says under its name, and the id
// of an own character's link, where focus goes once a character lent through it is given back.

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

/** The id of the link to one of the player's own characters, in their characters list. */
export function characterLinkId(characterId: string): string {
  return `character-link-${characterId}`
}
