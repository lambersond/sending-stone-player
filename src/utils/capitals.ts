// The app's one way to start a sentence with a capital, for the words of every feature.

/** A sentence's first letter in capitals, as "your Gamemaster’s game" starting one. */
export function capitalized(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1)
}
