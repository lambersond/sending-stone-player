import { useState } from 'react'
import { useSummonChoices } from './use-summon-choices'
import { useTransformChoices } from './use-transform-choices'
import {
  backChips,
  backPoints,
  choicesOf,
  defaultSlot,
  optionsOf,
  overOf,
  picked,
  poolChips,
  poolRow,
  selfTarget,
  startSlot,
  whomOf,
} from './utils'
import { enchantOf, offeredProfiles } from '@/features/sheet/utils/enchantments'
import { offeredSummons, summonOf } from '@/features/sheet/utils/summons'
import {
  offeredTransforms,
  someoneOf,
  transformOf,
} from '@/features/sheet/utils/transforms'
import { slotBackOf } from '@/utils/action-groups'
import { castAtLevel, castOf } from '@/utils/casts'
import { friendly, selfDefault } from '@/utils/uses'
import type { Options, Picked, Picking, Targeting } from './types'
import type { ShownCounter } from '@/types/counters'
import type { CastIndex, SheetSpellSection } from '@/types/sending-stone'
import type { TableCombat, TableCombatant } from '@/types/table'

/**
 * An attack's or a use's choices as they're made: the slot, or the level, the ammunition and the
 * attack mode, each preset as the game would have it, and the slots' row as `poolRow` has it, its
 * chips as `poolChips` has them, or from module 0.61.0 for a slot given back as `backChips` has
 * them, held while none is chosen, as where every level costs more than is left; for one that
 * enchants, the way it enchants, of those offered at the level chosen; for one that summons, from
 * module 0.54.0, the creature, type and size, as `useSummonChoices` has them; for a transformation
 * with a choice, from module 0.59.0, the way and creature, as `useTransformChoices` has them, made
 * with what's chosen, and where the game makes it as it's cast at someone, as from module 0.62.0
 * where a use finished in Foundry says the game makes it only at someone (`someoneOf`); and whom
 * at, as `whomOf` has it, picked by its `targeting`: those ticked, a use made at its user by
 * default with them ticked already, as Self, and what the targets are searched by; and from module
 * 0.56.0 the warning where more are ticked than it takes (`overOf`). Where it lists no one though
 * it would pick, `whom` says why (item 119), a constant companion with no token (`targetless`)
 * being on no scene.
 */
export function useChoices({
  picking,
  combat,
  spellbook,
  casts,
  counters,
  last,
  areas,
  selfTargets,
  targetless,
  moreTargets,
  asIsTargets,
  onPick,
}: {
  picking: Exclude<Picking, { kind: 'alone' }>
  combat?: TableCombat
  spellbook: SheetSpellSection[]
  casts: CastIndex
  /** The counters the sheet shows spent from here, by key, which pay for a slot given back. */
  counters: ReadonlyMap<string, ShownCounter>
  last?: string
  areas: boolean
  selfTargets: boolean
  targetless: boolean
  moreTargets: boolean
  /**
   * Whether the game takes the player's targets on a use finished in Foundry, from module 0.61.0.
   */
  asIsTargets: boolean
  onPick: (picked: Picked) => void
}) {
  const { action } = picking
  const { pools, levels, ammunition, modes } = choicesOf(
    picking,
    spellbook,
    casts,
  )
  // A spell an item casts is cast at the level it's cast at by default, unless chosen otherwise.
  const cast = castOf(action, casts)
  // From module 0.61.0, what's left to pay for a slot given back with, such as Sorcery Points.
  const slotBack = slotBackOf(action)
  const left = slotBack && backPoints(action, counters)
  const [slot, setSlot] = useState(
    startSlot(picking, { pools, levels }) ??
      defaultSlot(action, spellbook, casts, left),
  )
  const [ammo, setAmmo] = useState(
    ammunition.find(({ quantity }) => quantity > 0)?.id,
  )
  const [mode, setMode] = useState(modes[0]?.value)
  // A use made at its user by default has them ticked already, as Self. Such a use offers Self
  // whether or not the game takes the player's targets on a use finished in Foundry (`offersSelf`),
  // so `asIsTargets` has no say in it.
  const usable = picking.kind === 'use'
  const self = usable ? selfTarget(action, combat, selfTargets) : undefined
  const preset = self && selfDefault(action) ? self : undefined
  const [ticked, setTicked] = useState<string[]>(() =>
    preset ? [preset.id] : [],
  )
  // What the targets are searched by: kept here, as are those ticked, as a slot chosen may turn a
  // list to tap into one to tick: a count that grows with the level, or from module 0.56.0 a
  // spell that takes one cast higher, where the game takes more (`tapsOne`).
  const [query, setQuery] = useState('')
  const search = { query, onQuery: setQuery }
  // A use that helps, or one made at its user by default, lists the player and their allies first.
  const helpful =
    usable &&
    !!action.activity &&
    (friendly(action.activity) || selfDefault(action))
  // One that enchants, or summons, is cast with the slot it's cast with, or at the level, even
  // where there's no choice of it, as the ways it may enchant, or what it summons, may hang on it.
  const enchant =
    picking.kind === 'use' ? enchantOf(action.activity) : undefined
  const summon = picking.kind === 'use' ? summonOf(action.activity) : undefined
  const transform =
    picking.kind === 'use' ? transformOf(action.activity) : undefined
  const made = optionsOf(
    { pools, levels, ammunition, modes },
    { slot, ammo, mode, levelled: !!enchant || !!summon || !!transform },
  )
  // An activity used without spending a slot, such as Spirit Guardians' save each turn, is used at
  // the level chosen, whether any slot is left or not.
  const spends = action.consumesSlot !== false

  // Those ticked, as many as a use or an area attack takes at the slot chosen, or the level, as
  // the game takes them: no more than it's sent. A spell an item casts takes more for each level
  // above the one it's cast at by default.
  const castAt = castAtLevel(action, spellbook, slot, casts)
  const base = cast?.level ?? action.level
  // The ways it may enchant at the level chosen.
  const offered = enchant ? offeredProfiles(enchant, castAt) : []
  const [chosen, setChosen] = useState<string>()
  const profile = offered.find(({ id }) => id === chosen) ?? offered[0]
  // The creatures it may summon at the level chosen, from module 0.54.0.
  const summoning = useSummonChoices(summon, castAt)
  // The ways it may transform at the level chosen, and its creature, from module 0.59.0, made with
  // what's chosen.
  const transforming = useTransformChoices(transform, castAt)
  const options: Options = { ...made, ...transforming.picks }
  const pick = (targets: TableCombatant[]) =>
    onPick({ ...picked(targets), ...options })
  // A level it may enchant no way at, or summon nothing at, isn't one, where what it's used with
  // hangs on the level; from module 0.59.0 a feature's creatures don't hang on the slot it spends.
  const row = poolRow(action)
  const choosableAt = (level: number | null) =>
    !row.levelled ||
    ((!enchant || offeredProfiles(enchant, level).length > 0) &&
      (!summon || offeredSummons(summon, level).length > 0) &&
      (!transform || offeredTransforms(transform, level).length > 0))
  const chips = slotBack
    ? backChips(pools, slotBack, left)
    : poolChips(pools, spends, choosableAt, row.least)
  // A slot given back waits for its level, where there's a choice and none could be chosen.
  const slotHeld = !!slotBack && pools.length > 0 && !slot
  // Whom at.
  const whom = whomOf({
    picking,
    combat,
    last,
    areas,
    enchant,
    selfTargets,
    targetless,
    moreTargets,
    asIsTargets,
    preset,
    helpful,
    base,
    castAt,
    someone: someoneOf(transform, action.activity?.targets),
  })
  const targeting: Targeting = { search, ticked, setTicked, pick }
  // The warning, from module 0.56.0, worked out here, above the switch between a list to tap and
  // one to tick, so that the live line saying it stays put while the list beneath changes.
  const over = whom.kind === 'tick' ? overOf(whom, ticked) : undefined
  return {
    pools,
    levels,
    ammunition,
    modes,
    slot,
    setSlot,
    ammo,
    setAmmo,
    mode,
    setMode,
    enchant,
    options,
    spends,
    offered,
    profile,
    setChosen,
    summoning,
    transforming,
    row,
    choosableAt,
    chips,
    slotHeld,
    whom,
    targeting,
    over,
  }
}
