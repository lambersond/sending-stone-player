import type { FoundrySnapshot } from '@/types/foundry-settings'

/** Is a version, such as "0.44.0", this one or a later one, by its numbers? One without is not. */
export function atLeast(
  version: string | null | undefined,
  from: readonly number[],
): boolean {
  const parts = String(version ?? '')
    .split('.')
    .map(part => Number.parseInt(part, 10))
  for (const [index, least] of from.entries()) {
    const part = parts[index] ?? 0
    if (Number.isNaN(part)) return false
    if (part !== least) return part > least
  }
  return true
}

/**
 * Is a game's system a D&D Fifth Edition later than any the module was tried on, 6 for now? Under
 * one it takes no dishes and asks for no later dice, as its hello says (module 0.65.0).
 */
export function untriedDnd5e(system: FoundrySnapshot['system']): boolean {
  return system?.id === 'dnd5e' && atLeast(system.version, [7])
}
