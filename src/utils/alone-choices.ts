import { defaultPool, slotPools } from '@/utils/action-groups'
import { atLeast } from '@/utils/module-version'
import type { FoundrySnapshot } from '@/types/foundry-settings'
import type {
  AloneSelection,
  AlonePicks,
  AlonePlan,
  AloneRow,
} from '@/types/roll'
import type {
  DamagePreview,
  SheetAction,
  SheetConcentrationEffect,
  SheetSpellSection,
  TableDamagePlan,
} from '@/types/sending-stone'

/*
 * What of an action's damage the game makes on its own; and its choices, from module 0.41.0: the
 * spell slot it's rolled at, the weapon's attack mode and its ammunition, and the plan of its dice
 * they pick, by the one rule the module sends its plans by, which the page, the server's check and
 * the module share: a plan is looked up by the picks that change its dice, a slot's level where
 * it's above the spell's own, the attack mode, the ammunition; the plan named by exactly those,
 * else the row's own. Kept apart from the page's rolling, damage-alone.ts, so that the server reads
 * the same rules.
 */

/** The first module that makes a number alone on its own (ROADMAP item 202). */
const NUMBERS_ALONE_FROM = [0, 63, 0] as const

/**
 * Does the campaign's module make a number alone, which throws no dice, on its own, as a hello says
 * (its `module`): from module 0.63.0, whatever its switches? One before it refuses one.
 */
export function makesNumbersAlone(
  module?: FoundrySnapshot['module'] | null,
): boolean {
  return atLeast(module?.version, NUMBERS_ALONE_FROM)
}

/**
 * Does the game make a number alone of this row on its own: where its module does, as the campaign
 * keeps (`numbersAlone`); or where the row's spell is held and its entry has `spendsSlot`, which
 * only such a module sends, whatever version it says it is: one run from a checkout says 0.1.0.
 * @param held - What the sheet says of its spell, while the character concentrates on it.
 */
export function numberGoes(
  numbersAlone: boolean,
  held?: SheetConcentrationEffect,
): boolean {
  return numbersAlone || held?.spendsSlot !== undefined
}

/**
 * Does the game make this damage or healing on its own? Any it can say the dice of; but a number
 * alone, which throws none, such as an Unarmed Strike's or the 2024 Heroism's temporary hit points,
 * only where it takes one.
 * @param numbers - Whether it makes a number alone of this row on its own, as `numberGoes` has it.
 */
export function madeAlone(
  { plannable, rolls }: DamagePreview,
  numbers: boolean,
): boolean {
  return plannable && (numbers || rolls.some(({ dice }) => dice.length > 0))
}

/** May a row's damage go on its own, picked one way or another, or as a critical hit's? */
export function mayGoAlone(plan: TableDamagePlan, numbers: boolean): boolean {
  return [plan, ...(plan.choices ?? [])].some(
    ({ normal, critical }) =>
      madeAlone(normal, numbers) ||
      (!!critical && madeAlone(critical, numbers)),
  )
}

/**
 * The picks that change damage on its own's dice: the chosen slot's level, where it's above the
 * spell's own, as a pact slot's often is; the attack mode, where it's one of the weapon's, which
 * the sheet lists only where it has more than one; the ammunition, where it's one of the weapon's.
 * Nothing else changes them.
 */
export function alonePicks(
  action: SheetAction,
  spells: SheetSpellSection[],
  selection: AloneSelection,
): AlonePicks {
  const { slot, attackMode, ammunition } = selection
  const pool = slot
    ? slotPools(action, spells)?.find(({ id }) => id === slot)
    : undefined
  const level = pool?.level ?? 0
  const higher = !!action.level && level > action.level
  const moded =
    !!attackMode &&
    !!action.attackModes?.some(({ value }) => value === attackMode)
  const fired =
    !!ammunition && !!action.ammunition?.some(({ id }) => id === ammunition)
  return {
    ...(higher && { level }),
    ...(moded && { attackMode }),
    ...(fired && { ammunition }),
  }
}

/**
 * The plan of damage on its own's dice, as picked: the one the game named by exactly these picks,
 * else the row's own, which is the spell's own level's, the weapon's first mode's, with no
 * ammunition, and any pick that throws the same dice, which the game leaves out.
 */
export function alonePlan(plan: TableDamagePlan, picks: AlonePicks): AlonePlan {
  const picked =
    Object.keys(picks).length > 0
      ? plan.choices?.find(
          entry =>
            entry.level === picks.level &&
            entry.attackMode === picks.attackMode &&
            entry.ammunition === picks.ammunition,
        )
      : undefined
  const { normal, critical } = picked ?? plan
  return { normal, critical }
}

/**
 * What damage on its own is rolled with, as the player chose it or by default, where the game sends
 * its choices: the slot wherever the spell has a pool to cast it with, the chosen pool, else
 * the one dnd5e would pick, else, none being left, its own level's, so that its dice and what it
 * spends are at that slot's level, never the spell's own by mistake; none for a spell with no pool
 * at or above its level, such as a Magic Initiate spell of a character with no slots, which the
 * game rolls at its own level; and from module 0.61.0 none for a held spell's later part
 * (`heldAt`), which the game rolls at the level held, spending none, whatever slot is named; the
 * attack mode chosen, if any, none otherwise, which the game rolls in the weapon's first; the
 * ammunition chosen, else the first with any left, else the first, as the game fires none unnamed.
 * Nothing where the game sends no choices for the row, which rolls as before module 0.41.0.
 */
export function aloneSelection(
  plan: TableDamagePlan,
  row: AloneRow,
  selection: AloneSelection = {},
): AloneSelection {
  if (!plan.choices) return {}
  const { action, spells } = row
  // A held spell's later part names no slot: its level is the one held (module 0.61.0).
  const pools = action.heldAt ? null : slotPools(action, spells)
  const slot = pools
    ? (selection.slot ??
      (
        defaultPool(action, spells) ??
        // None left: its own level's, as dnd5e would pick were none spent.
        defaultPool({ ...action, consumesSlot: false }, spells)
      )?.id)
    : undefined
  const ammunition =
    selection.ammunition ??
    (
      action.ammunition?.find(({ quantity }) => quantity > 0) ??
      action.ammunition?.[0]
    )?.id
  return {
    ...(slot && { slot }),
    ...(selection.attackMode && { attackMode: selection.attackMode }),
    ...(ammunition && { ammunition }),
  }
}
