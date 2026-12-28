import { damageRollOf } from '@/features/rolling/utils/damage-due'
import {
  alonePicks,
  alonePlan,
  aloneSelection,
  madeAlone,
} from '@/utils/alone-choices'
import type { AloneChoice } from './types'
import type { SheetDamageRoll, AloneRow } from '@/types/roll'

/*
 * An action's damage or healing on its own (module 0.36.0): rolled from the dice the game said it
 * throws, as an attack's due damage is, for the game to make dnd5e's card of it with no targets,
 * for the Gamemaster to apply. From module 0.41.0, where the game sends its choices, at the spell
 * slot, in the attack mode and with the ammunition chosen, from the plan of those, and spending
 * what its use would where the player asks.
 */

/**
 * Damage or healing on its own, to roll as the game said it will: each of its rolls a part, with
 * its dice as the game will throw them, a critical hit's already doubled, as the kind chosen, if
 * any, and changed as the player chose, as an attack's due damage is rolled; called "Longsword
 * damage" or "Cure Wounds healing". A critical hit's only where the game makes one of it: a plan
 * with none never makes one. None where the game said nothing of its dice, or that it can't say
 * them. From module 0.41.0, where the game sends the row's choices and the row is given, from the
 * plan its choices pick, naming them, the slot where the spell has a pool to cast it with, but none
 * from module 0.61.0 for a held spell's later part, as `aloneSelection` has it, and spending what
 * its use would where the player asks and it spends anything; from item 139, free where its Cast is
 * turned off, spending nothing; naming the slot it's given with, where its level is settled
 * already, as a held spell's own is (`againTarget`); and rolled again, where it is, for its spell's
 * row to say what came of it. A number alone, where the game makes none on its own, as before
 * module 0.63.0, is rolled for the player alone: as where a weapon's other ammunition throws dice
 * and this doesn't.
 * @param name - What it's of, such as "Longsword".
 * @param alone - Its item and activity, and the game's plan of its dice.
 * @param row - The row it's of, and the spellbook, for its choices; none rolls the row's own plan.
 */
export function aloneRollOf(
  name: string,
  alone: NonNullable<SheetDamageRoll['alone']>,
  choice: AloneChoice = {},
  row?: AloneRow,
): SheetDamageRoll | undefined {
  const { plan } = alone
  if (!plan) return undefined
  // What the game sends its choices for, from module 0.41.0, with their defaults; none otherwise.
  const chosen = row ? aloneSelection(plan, row, choice) : {}
  const picked = row
    ? alonePlan(plan, alonePicks(row.action, row.spells, chosen))
    : plan
  const critical = choice.critical === true && !!picked.critical
  const damage = critical && picked.critical ? picked.critical : picked.normal
  if (!damage.plannable) return undefined
  const slot = chosen.slot ?? alone.slot
  // As an attack's due damage is rolled, but following no attack or use.
  const roll = damageRollOf(
    name,
    { use: '', damage },
    choice.type,
    choice.modifiers,
  )
  delete roll.use
  if (!madeAlone(damage, !!alone.numbers)) return roll
  // A use's whose Cast is turned off spends nothing (item 139), nor a held spell's rolled again.
  const consume =
    !alone.free &&
    choice.consume === true &&
    !!row &&
    !!plan.choices &&
    (plan.spends ?? []).length > 0
  return {
    ...roll,
    alone: {
      item: alone.item,
      activity: alone.activity,
      critical,
      ...(slot && { slot }),
      ...(chosen.attackMode && { attackMode: chosen.attackMode }),
      ...(chosen.ammunition && { ammunition: chosen.ammunition }),
      ...(consume && { consume: true as const }),
      ...(alone.free && { free: true as const }),
      ...(alone.again && { again: true as const }),
    },
  }
}
