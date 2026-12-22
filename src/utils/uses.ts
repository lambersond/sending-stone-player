import type {
  KnownUseKind,
  SheetAction,
  SheetUse,
  SheetUseKind,
  SheetUseTargets,
} from '@/types/sending-stone'

/**
 * Spells and features a player has used in the Gamemaster's game, other than attacks: whom they're
 * used at.
 */

/** The kinds of target a heal or a utility's own side: the player's allies, and them. */
const FRIENDLY = new Set(['ally', 'willing'])

/**
 * The kinds of activity used at no one, their user neither: one that enchants an item, and from
 * module 0.54.0 one that summons a creature, which the Gamemaster places.
 */
const AT_NO_ONE: ReadonlySet<SheetUseKind> = new Set<KnownUseKind>([
  'enchant',
  'summon',
])

/**
 * The most targets a use, or an area attack, takes when cast at a level: none for one used on its
 * user alone; the number it affects, and more for each level above its own where it says so, as
 * Bless; or any number.
 * @param targets - A use's targets, or an area attack's area.
 * @param spellLevel - The spell's own level; null for anything but a spell.
 * @param castAt - The level it's cast at.
 */
export function mostTargets(
  {
    self = false,
    count,
    perLevel,
  }: Partial<Pick<SheetUseTargets, 'self'>> &
    Pick<SheetUseTargets, 'count' | 'perLevel'>,
  spellLevel: number | null,
  castAt: number | null,
): number {
  if (self) return 0
  if (count === null) return Number.POSITIVE_INFINITY
  const above =
    spellLevel !== null && castAt !== null
      ? Math.max(0, castAt - spellLevel)
      : 0
  return count + (perLevel ?? 0) * above
}

/**
 * Does the game take a use, or an area attack, at more targets than its count: from module 0.56.0
 * where it says so (`moreTargets`), but where it holds it to its count, as Midi-QOL may (`capped`).
 * @param targets - A use's targets, or an area attack's area.
 * @param moreTargets - Whether the game takes more, as its hello says, from this device now.
 */
export function takesMore(
  targets: Pick<SheetUseTargets, 'capped'>,
  moreTargets: boolean,
): boolean {
  return moreTargets && !targets.capped
}

/**
 * Does a use have targets to pick: not one used on its user alone, and one that affects someone,
 * or everyone in an area? A use that affects no one, such as Action Surge, has none; nor has one
 * that enchants an item, or from module 0.54.0 one that summons a creature, whatever dnd5e says
 * it affects, as either is used at no one. From module 0.62.0 one the game makes only at someone
 * (`someone`) has, whatever it affects.
 * @param asIsTargets - Whether the game takes the player's targets on a use finished in Foundry
 * (`inFoundry`), from module 0.61.0, as its hello says.
 */
export function picksTargets(use: SheetUse, asIsTargets = false): boolean {
  const { self, area, affects, someone } = use.targets
  // From module 0.58.0, one used as it is is used at no one: its card is finished in Foundry; from
  // module 0.61.0, at the player's targets where the game takes them, as any use of its targets.
  if (self || AT_NO_ONE.has(use.type) || (use.inFoundry && !asIsTargets)) {
    return false
  }
  // From module 0.62.0, one the game makes only at someone, as Midi-QOL's own transformation that
  // names no kind it affects, is made at those picked: it's refused at no one.
  return (
    area ||
    someone === true ||
    (affects !== null && !['object', 'space'].includes(affects))
  )
}

/**
 * Is a use finished from its card in Foundry, by the Gamemaster: one used from here as it is
 * (`inFoundry`), from module 0.58.0 a summoning whose creature isn't in Foundry, and from module
 * 0.61.0 any spell's activity the app can't use itself; but not a transformation, which the
 * Gamemaster transforms.
 */
export function finishedFromCard(
  use: Pick<SheetUse, 'type' | 'inFoundry'> | null | undefined,
): boolean {
  return !!use?.inFoundry && use.type !== 'transform'
}

/**
 * Is a use made at its user's side, so that its targets are picked from them and their allies:
 * healing, or one that affects allies or the willing?
 */
export function friendly(use: SheetUse): boolean {
  return (
    use.type === 'heal' ||
    FRIENDLY.has(use.targets.affects ?? '') ||
    (use.type === 'utility' && use.targets.affects === null)
  )
}

/** The kinds of activity a range of Self makes at their user unless the player picks otherwise. */
const AT_SELF: ReadonlySet<SheetUseKind> = new Set<KnownUseKind>([
  'heal',
  'utility',
])

/**
 * Is a use's range Self, as a potion's or Wild Shape's: as the sheet says, from module 0.22.0;
 * before, as its action's range reads.
 */
export function fromSelf(action: Pick<SheetAction, 'range' | 'activity'>) {
  return (
    action.activity?.targets.fromSelf ??
    action.range?.trim().toLowerCase() === 'self'
  )
}

/**
 * Is a use made at its user unless the player picks otherwise: one used on its user alone, as
 * Second Wind; or healing or a utility whose range is Self, with no area, though it may take
 * another target, as a potion or Wild Shape. Never one that enchants or summons, which is used at
 * no one, nor one that saves, deals damage or asks for a check, whose range of Self is where it
 * starts from.
 */
export function selfDefault(
  action: Pick<SheetAction, 'range' | 'activity'>,
): boolean {
  const use = action.activity
  if (!use || AT_NO_ONE.has(use.type)) return false
  if (use.targets.self) return true
  return fromSelf(action) && !use.targets.area && AT_SELF.has(use.type)
}

/**
 * May a use be made at its user, as Self among its targets: one made there by default, or one with
 * targets to pick that doesn't affect only enemies. An attack never is, as its range of Self is
 * where its area starts from.
 * @param asIsTargets - Whether the game takes the player's targets on a use finished in Foundry,
 * from module 0.61.0.
 */
export function offersSelf(
  action: Pick<SheetAction, 'range' | 'activity'>,
  asIsTargets = false,
): boolean {
  const use = action.activity
  if (!use) return false
  return (
    selfDefault(action) ||
    (picksTargets(use, asIsTargets) && use.targets.affects !== 'enemy')
  )
}
