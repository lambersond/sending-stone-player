/**
 * A word's first letter, whole: its first code point, so one beyond the first UTF-16 unit, as an
 * emoji, is never cut in half. Empty for an empty word.
 */
export function firstLetter(word: string): string {
  return [...word][0] ?? ''
}

/**
 * Up to two letters from a name, the first of each of its first two words, in capitals: for a
 * speaker's avatar, a creature's tab, a portrait with no image, or a player's seat. `none` for a
 * name with no letters, `?` unless said.
 */
export function initials(name: string, none = '?'): string {
  const letters = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(word => firstLetter(word).toUpperCase())
    .join('')
  return letters || none
}
