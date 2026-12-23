import { offeredAt } from '@/features/sheet/utils/enchantments'
import type { TransformChoice } from '@/types/roll'
import type {
  SheetTransform,
  SheetTransformProfile,
  SheetUse,
  SheetUseTargets,
} from '@/types/sending-stone'

/*
 * Transformations with a choice, as dnd5e casts them, such as Polymorph or Shapes of the Pack,
 * from module 0.59.0: the ways each may transform at the level it's cast at, written as dnd5e's
 * usage dialog writes them there; the creature of one by Challenge Rating its player may choose;
 * and whether the game transforms its targets as it's cast (Midi-QOL's), or the Gamemaster from its
 * card.
 */

/** What an action is used through in the game, if it's a transformation with a choice. */
export function transformOf(
  use: SheetUse | null | undefined,
): SheetTransform | undefined {
  return use?.type === 'transform' ? use.transform : undefined
}

/**
 * The ways a transformation may transform at the spell level it's cast at, in dnd5e's order: one
 * offered only from a level on, as Shapes of the Pack's Riding Horse from the 3rd, there and above.
 */
export function offeredTransforms(
  transform: SheetTransform,
  level: number | null,
): SheetTransformProfile[] {
  return transform.profiles.filter(profile => offeredAt(profile, level))
}

/**
 * How dnd5e's dialog writes a way at a level: as it says it does there, for one written otherwise
 * above the spell's own level, as Polymorph's "Challenge Rating of 5 or lower" at the 5th; else as
 * at the spell's own.
 */
export function transformLabelAt(
  profile: SheetTransformProfile,
  level: number | null,
): string {
  return profile.higher.find(each => each.level === level)?.name ?? profile.name
}

/** The ways offered at a level as dnd5e's dialog labels them there. */
export function transformLabels(
  profiles: SheetTransformProfile[],
  level: number | null,
): string[] {
  return profiles.map(profile => transformLabelAt(profile, level))
}

/**
 * A transformation as the game is asked for it: the way chosen, and the creature its player chose,
 * where they chose one.
 */
export function transformChoiceOf(
  profile: string,
  creature?: string,
): TransformChoice {
  return { profile, ...(creature && { creature }) }
}

/**
 * Whether a transformation's player may choose its creature, from module 0.59.0: one by Challenge
 * Rating of the character's own, as its sheet marks it.
 */
export function transformChoosable(
  transform: SheetTransform | undefined,
): boolean {
  return transform?.choosable === true
}

/**
 * Whether the game transforms a transformation's targets as it's cast, from module 0.59.0:
 * Midi-QOL's own, rather than the Gamemaster from its card.
 */
export function atOnceOf(transform: SheetTransform | undefined): boolean {
  return transform?.atOnce === true
}

/**
 * Whether a use must be made at someone: from module 0.59.0 a transformation the game makes as it's
 * cast (`atOnceOf`); and from module 0.62.0 one used as it is, finished in Foundry, whose targets
 * say the game makes it only at someone (`someone`), as Midi-QOL's own transformations, which have
 * no `transform` to say so.
 */
export function someoneOf(
  transform: SheetTransform | undefined,
  targets: Pick<SheetUseTargets, 'someone'> | undefined,
): boolean {
  return atOnceOf(transform) || targets?.someone === true
}

/**
 * Whether a transformation needs its creature chosen before it's cast, from module 0.59.0: one by
 * Challenge Rating the game transforms its targets into as it's cast, which has no browser to pick
 * one from.
 */
export function needsCreature(transform: SheetTransform | undefined): boolean {
  return atOnceOf(transform) && transformChoosable(transform)
}

/**
 * Whether a transformation is cast from a seat, from module 0.59.0: any at a seat its player
 * chooses creatures at (`choosing`); elsewhere, as at a companion's pane, or the Gamemaster's
 * with a module before 0.61.0, all but one by Challenge Rating the game transforms its targets into
 * as it's cast, which is used in Foundry at a seat that lists no creatures.
 */
export function transformUsableAt(
  transform: SheetTransform | undefined,
  choosing: boolean,
): boolean {
  return choosing || !needsCreature(transform)
}
