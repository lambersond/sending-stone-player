import type {
  SheetAction,
  SheetSlotBack,
  SheetSlotSpend,
  SheetSpellSection,
  ActionGroup,
  SlotPool,
} from '@/types/sending-stone'

/** The kinds of things a character carries, as dnd5e's inventory names and orders them. */
const ITEM_KINDS: Record<string, { id: string; label: string }> = {
  weapon: { id: 'weapons', label: 'Weapons' },
  equipment: { id: 'equipment', label: 'Equipment' },
  consumable: { id: 'consumables', label: 'Consumables' },
  tool: { id: 'tools', label: 'Tools' },
  container: { id: 'containers', label: 'Containers' },
  loot: { id: 'loot', label: 'Loot' },
}
const ITEM_ORDER = Object.keys(ITEM_KINDS)

/**
 * Where groups come within a section: what's carried, then spells in the spellbook's order, then
 * spells cast from items, then features.
 */
const ORDER = { items: 0, spells: 100, castFrom: 200, features: 300 }

/**
 * A section's actions in groups of a kind, so that an item's kind and a spell's level show, as
 * Tidy 5e groups a sheet by where things come from. First what the character carries, by kind:
 * weapons, equipment, consumables and so on. Then spells, as the spellbook groups them, such as
 * Cantrips, Pact Magic or each level, with their slots; then spells cast from an item, under its
 * name; then features. Each keeps its actions in the player's order.
 */
export function groupActions(
  actions: SheetAction[],
  spellbook: SheetSpellSection[],
): ActionGroup[] {
  const groups = new Map<string, { group: ActionGroup; order: number }>()
  for (const action of actions) {
    const { order, ...kind } = groupOf(action, spellbook)
    const entry = groups.get(kind.id) ?? {
      group: { ...kind, actions: [] },
      order,
    }
    entry.group.actions.push(action)
    groups.set(kind.id, entry)
  }
  // Groups that come in the same place, such as spells from several items, keep their order.
  return [...groups.values()]
    .toSorted((a, b) => a.order - b.order)
    .map(({ group }) => group)
}

/** The group an action goes in, and where that group comes. */
function groupOf(
  action: SheetAction,
  spellbook: SheetSpellSection[],
): Omit<ActionGroup, 'actions'> & { order: number } {
  if (action.type === 'spell') return spellGroupOf(action, spellbook)
  if (action.type === 'feat') {
    return {
      id: 'features',
      label: 'Features',
      slots: null,
      order: ORDER.features,
    }
  }
  // An item used up, such as a scroll, or a necklace whose beads never come back, is a consumable.
  const type = action.consumable ? 'consumable' : action.type
  const kind = ITEM_KINDS[type]
  return kind
    ? {
        ...kind,
        slots: null,
        order: ORDER.items + ITEM_ORDER.indexOf(type),
      }
    : {
        id: 'items',
        label: 'Items',
        slots: null,
        order: ORDER.items + ITEM_ORDER.length,
      }
}

/**
 * A spell's group: the item it's cast from, if it's cast from one; otherwise its section of the
 * spellbook, such as 1st Level or Pact Magic, with its slots.
 */
function spellGroupOf(
  action: SheetAction,
  spellbook: SheetSpellSection[],
): Omit<ActionGroup, 'actions'> & { order: number } {
  if (action.castFrom) {
    return {
      id: `from-${action.castFrom.id}`,
      label: action.castFrom.name,
      slots: null,
      order: ORDER.castFrom,
    }
  }
  const index = spellbook.findIndex(section =>
    section.spells.some(spell => spell.id === action.id),
  )
  if (index !== -1) {
    const { id, label, slots } = spellbook[index]
    return {
      id: `spells-${id}`,
      label,
      slots:
        slots && slots.max > 0 ? { value: slots.value, max: slots.max } : null,
      order: ORDER.spells + index,
    }
  }
  // A spell the spellbook doesn't show is one cast from an item, from a module before 0.8.2,
  // which doesn't say which. It goes with the spells from items the spellbook does show, as
  // dnd5e names them.
  const items = spellbook.findIndex(section => section.id === 'item')
  return {
    id: 'spells-item',
    label: items === -1 ? 'Additional Spells' : spellbook[items].label,
    slots: null,
    order: items === -1 ? ORDER.castFrom : ORDER.spells + items,
  }
}

/**
 * The slots a spell can be cast with, as dnd5e offers them when it's cast: every spell level's
 * and pact magic's at the spell's level or higher, of which the character has any, lowest first.
 * Null for a spell cast without slots: a cantrip, or one cast at will, innately, as a ritual or
 * from an item; or through an activity that uses another, such as a free casting, which dnd5e casts
 * at its own level without a slot, whatever slot is chosen.
 */
export function slotPools(
  action: SheetAction,
  spellbook: SheetSpellSection[],
): SlotPool[] | null {
  if (action.type !== 'spell' || !action.level || action.forward) return null
  const own = spellbook.find(section =>
    section.spells.some(spell => spell.id === action.id),
  )
  if (!own?.slots) return null
  const spellLevel = action.level
  return spellbook
    .flatMap(({ id, label, slots }) => {
      if (!slots || slots.max <= 0) return []
      const level = slots.level ?? spellLevelOf(id)
      // A pool whose level an older module didn't send may serve, so it's offered.
      if (level !== null && level < spellLevel) return []
      return [{ id, label, level, value: slots.value, max: slots.max }]
    })
    .toSorted((a, b) => (a.level ?? 10) - (b.level ?? 10))
}

/**
 * Has a spell no slot left to be cast with, and no use of its own left? Then it can't be cast
 * until the character rests. One of its activities used without spending a slot, such as Hex's
 * Bonus Hex Damage, is never out of them. Uses an activity that uses another spends, such as a
 * free casting's, are no use of its own: that activity has its own row, and casting the spell with
 * a slot still takes one.
 */
export function outOfSlots(
  action: SheetAction,
  pools: SlotPool[] | null,
): boolean {
  if (!pools || action.consumesSlot === false) return false
  const forwarded = action.activities?.some(entry => entry.forward) === true
  if (!forwarded && action.uses && action.uses.value > 0) return false
  return pools.every(pool => pool.value === 0)
}

/**
 * The slots a spell is cast with when the player chooses none, as dnd5e's usage dialog picks them:
 * its own, as the spellbook lists it, if any are left; otherwise the lowest spell level's with any
 * left, then pact magic's. Null for a spell cast without slots, or with none left. One of its
 * activities used without spending a slot is used at its own level's, left or not.
 */
export function defaultPool(
  action: SheetAction,
  spellbook: SheetSpellSection[],
): SlotPool | null {
  const pools = slotPools(action, spellbook)
  if (!pools) return null
  const own = spellbook.find(section =>
    section.spells.some(spell => spell.id === action.id),
  )
  const spends = action.consumesSlot !== false
  const inOrder = [
    ...pools.filter(({ id }) => id !== 'pact'),
    ...pools.filter(({ id }) => id === 'pact'),
  ]
  return (
    pools.find(pool => pool.id === own?.id && (pool.value > 0 || !spends)) ??
    inOrder.find(pool => pool.value > 0 || !spends) ??
    null
  )
}

/**
 * The level a spell is cast at: the chosen slots', or else those dnd5e picks; or its own, when it's
 * cast without slots. Null for anything that isn't a spell.
 */
export function castAtLevel(
  action: SheetAction,
  spellbook: SheetSpellSection[],
  slot?: string | null,
): number | null {
  const pool = slot
    ? slotPools(action, spellbook)?.find(({ id }) => id === slot)
    : defaultPool(action, spellbook)
  return pool?.level ?? action.level
}

/**
 * The spell slot an activity of anything but a spell spends, from module 0.59.0 (`spellSlot`), such
 * as Wild Companion's "Summon with Spell Slot"; none for a spell, or an activity that spends none.
 */
function featureSlotOf(action: SheetAction): SheetSlotSpend | undefined {
  return action.type === 'spell' ? undefined : action.activity?.spellSlot
}

/**
 * The slots an activity of anything but a spell may spend, from module 0.59.0 (item 131), as dnd5e
 * spends them: the spellbook's spell level sections of each level it may spend at, its own alone
 * where its activity doesn't scale by the slot's level, of which the character has any, lowest
 * first. Never pact magic's, which dnd5e never spends for one. Null for a spell, or anything that
 * spends no slot; none where the character has no slots of those levels.
 */
export function featureSlotPools(
  action: SheetAction,
  spellbook: SheetSpellSection[],
): SlotPool[] | null {
  const spend = featureSlotOf(action)
  if (!spend) return null
  return levelPools(spellbook, new Set(spend.levels ?? [spend.level]))
}

/**
 * The spellbook's spell level sections of these levels, of which the character has any, lowest
 * first: the slots an activity of anything but a spell spends or gives back. Never pact magic's.
 */
function levelPools(
  spellbook: SheetSpellSection[],
  levels: ReadonlySet<number>,
): SlotPool[] {
  return spellbook
    .flatMap(({ id, label, slots }) => {
      const level = spellLevelOf(id)
      if (!slots || slots.max <= 0 || level === null || !levels.has(level)) {
        return []
      }
      return [{ id, label, level, value: slots.value, max: slots.max }]
    })
    .toSorted((a, b) => a.level - b.level)
}

/**
 * Has an activity of anything but a spell, from module 0.59.0, no pool with as many slots left as
 * it spends, or none at all? Then the game refuses it, as dnd5e does: no slots of that level, none
 * left, or too few. Never for anything that spends no slot.
 */
export function featureSlotsOut(
  action: SheetAction,
  pools: SlotPool[] | null,
): boolean {
  const spend = featureSlotOf(action)
  if (!spend || !pools) return false
  return pools.every(pool => pool.value < spend.amount)
}

/**
 * Is no spell slot left for a use, one rule for its row, its chips, its attack and its picker: a
 * spell with none at its level or above, nor a use of its own (`outOfSlots`), or from module 0.59.0
 * an activity of anything but a spell with too few at any level it may spend (`featureSlotsOut`).
 * Never for one that spends none, nor one that gives a slot back (item 144).
 */
export function noSlotLeft(
  action: SheetAction,
  spellbook: SheetSpellSection[],
): boolean {
  return (
    outOfSlots(action, slotPools(action, spellbook)) ||
    featureSlotsOut(action, featureSlotPools(action, spellbook))
  )
}

/**
 * The slots an activity of anything but a spell is preset to spend, from module 0.59.0: its own
 * level's where it has as many left as it spends, else the lowest with enough, else none, which the
 * game is then asked to use at its own level, and refuses. Null for anything that spends no slot.
 */
export function featureDefaultPool(
  action: SheetAction,
  spellbook: SheetSpellSection[],
): SlotPool | null {
  const spend = featureSlotOf(action)
  const pools = featureSlotPools(action, spellbook)
  if (!spend || !pools) return null
  const enough = pools.filter(pool => pool.value >= spend.amount)
  return enough.find(pool => pool.level === spend.level) ?? enough[0] ?? null
}

/**
 * The spell slot an activity of anything but a spell gives back, from module 0.61.0 (`slotBack`),
 * such as Font of Magic's "Regain Spell Slot"; none for a spell, or an activity that gives none.
 */
export function slotBackOf(action: SheetAction): SheetSlotBack | undefined {
  return action.type === 'spell' ? undefined : action.activity?.slotBack
}

/**
 * The slots an activity of anything but a spell may give back, from module 0.61.0 (item 144): the
 * spellbook's spell level sections of each level it may give one back at, of which the character
 * has any, lowest first, full ones too. Never pact magic's. Null for a spell, or anything that
 * gives none back.
 */
export function slotBackPools(
  action: SheetAction,
  spellbook: SheetSpellSection[],
): SlotPool[] | null {
  const back = slotBackOf(action)
  return back ? levelPools(spellbook, new Set(back.levels)) : null
}

/**
 * What else a slot given back at a level costs, from module 0.61.0: the level's own cost, such as 5
 * Sorcery Points for the 3rd; undefined where the module says none, every level costing the same,
 * or a cost that throws dice (null).
 */
export function backCost(
  slotBack: SheetSlotBack,
  level: number | null,
): number | undefined {
  const at = level === null ? -1 : slotBack.levels.indexOf(level)
  return slotBack.costs?.[at] ?? undefined
}

/**
 * Can a slot given back at a level be paid for with what's left, such as 5 Sorcery Points with 4
 * left? Always where what it costs, or what's left, isn't known.
 */
export function canPayBack(
  slotBack: SheetSlotBack,
  level: number | null,
  left: number | undefined,
): boolean {
  const cost = backCost(slotBack, level)
  return left === undefined || cost === undefined || cost <= left
}

/**
 * The slot an activity of anything but a spell is preset to give back, from module 0.61.0: the
 * lowest level with a slot used whose cost can be paid with what's left, else the lowest that can
 * be paid, a full one, else none. Null for anything that gives none back.
 */
export function backDefaultPool(
  action: SheetAction,
  pools: SlotPool[] | null,
  left: number | undefined,
): SlotPool | null {
  const back = slotBackOf(action)
  if (!back || !pools) return null
  const payable = pools.filter(pool => canPayBack(back, pool.level, left))
  return payable.find(pool => pool.value < pool.max) ?? payable[0] ?? null
}

/**
 * What a row of slots is called, the picker's and an action's facts alike: "Spell slot" for
 * anything but a spell, which isn't cast, from module 0.59.0; "Cast at" for a spell.
 */
export function slotRowLabel(
  action: Pick<SheetAction, 'type'>,
): 'Spell slot' | 'Cast at' {
  return action.type === 'spell' ? 'Cast at' : 'Spell slot'
}

/** A pool's short name, such as "3rd" for a spell level's or "Pact 3rd" for pact magic's. */
export function poolName(pool: SlotPool): string {
  if (spellLevelOf(pool.id) !== null && pool.level !== null) {
    return ordinal(pool.level)
  }
  if (pool.id === 'pact') {
    return pool.level === null ? 'Pact' : `Pact ${ordinal(pool.level)}`
  }
  return pool.label
}

/** Such as 1st, 2nd, 3rd, 4th or 11th: a spell level, or any count. */
export function ordinal(level: number): string {
  const teen = level % 100 >= 11 && level % 100 <= 13
  const suffix = teen
    ? 'th'
    : ({ 1: 'st', 2: 'nd', 3: 'rd' }[level % 10] ?? 'th')
  return `${level}${suffix}`
}

/** The level of a spell level's spellbook section, such as 3 for "spell3"; null for any other. */
function spellLevelOf(id: string): number | null {
  const match = /^spell([1-9])$/.exec(id)
  return match ? Number(match[1]) : null
}
