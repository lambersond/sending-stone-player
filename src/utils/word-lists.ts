// Words listed as a sentence lists them, for the words of every feature that lists names or dice.

/** Words listed as a sentence has them: "a, b and c". */
export function listed(words: readonly string[], last = 'and'): string {
  return words.length > 1
    ? `${words.slice(0, -1).join(', ')} ${last} ${words.at(-1)}`
    : words.join('')
}
