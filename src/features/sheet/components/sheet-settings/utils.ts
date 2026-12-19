import type { SheetSettingsProps } from './types'

/**
 * What Damage on its own does, beneath its switch: that Send to the table must be on first, while
 * it's off; else where it goes, and for whom to apply; and from module 0.41.0, where the game takes
 * its choices, that they're made as it's rolled (round 0.41.0 §2.4.3).
 * @param gm - At the Gamemaster's seat, who applies it.
 */
export function aloneHint(
  game: string,
  gm: boolean,
  { disabled, choices }: NonNullable<SheetSettingsProps['alone']>,
): string {
  if (disabled) return 'Turn on Send to the table first.'
  const goes = `Damage you roll goes to ${game} with no attack or saving throw made there, for ${gm ? 'you' : 'your Gamemaster'} to apply.`
  return choices
    ? `${goes} You choose a spell’s level, a weapon’s mode and its ammunition as you roll, and whether to spend what it uses.`
    : goes
}

/**
 * What "Turn off Cast with no slots left" does, beneath its switch (item 139): that Send to the
 * table must be on first, while it's off; else what greys and what still goes, at the Gamemaster's
 * seat naming the character, whose spells they are.
 * @param gm - At the Gamemaster's seat.
 * @param name - The character's.
 */
export function castOffHint(
  gm: boolean,
  name: string,
  disabled: boolean,
): string {
  if (disabled) return 'Turn on Send to the table first.'
  return gm
    ? `Cast greys on ${name}’s spells and features with no spell slot left for them. Damage still goes to Foundry, and while ${name} concentrates on a spell its later parts are free.`
    : 'Cast greys on a spell or feature with no spell slot left for it. Damage still goes to Foundry, and while you concentrate on a spell its later parts are free.'
}
