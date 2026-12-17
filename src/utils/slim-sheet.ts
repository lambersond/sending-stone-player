import { MAX_ENVELOPE_BYTES } from '@/constants/sending-stone'

/*
 * The smaller sheet the module sends from 0.22.0, to a listener that says it reads one, made whole
 * again: the sheet the module built, exactly, so that everything reading a held sheet reads what
 * it always has. It leaves these out (PROTOCOL.md, "Slim sheets"):
 * - an action listed in Spells, Inventory or Features too is sent by reference to that row, with
 *   only what differs from it, and the keys the row has that the action lacks named in `drop`;
 * - in those rows, their activities, whom they're used at and their damage, a key whose value is
 *   its default, as the tables below have them;
 * - from module 0.41.0, in each choice of damage on its own, what it holds alike with its row's own
 *   plans ("Choices' plans").
 */

type Json = Record<string, unknown>

/** The keys a kind of object leaves out at their defaults, with each default. */
const DEFAULTS = {
  spell: {
    img: null,
    level: 0,
    school: null,
    components: null,
    materials: null,
    concentration: false,
    ritual: false,
    activation: null,
    range: null,
    duration: null,
    target: null,
    prepared: null,
    uses: null,
    castFrom: null,
    text: null,
  },
  item: {
    img: null,
    quantity: 1,
    weight: null,
    price: null,
    equipped: null,
    attunement: null,
    attuned: false,
    uses: null,
    rarity: null,
    properties: [],
    identified: true,
    text: null,
  },
  // A container's, besides an item's. Contents held but none are kept, as []: it isn't hidden.
  container: { capacity: null, contents: null },
  feature: {
    img: null,
    kind: null,
    requirements: null,
    activation: null,
    passive: false,
    uses: null,
    text: null,
  },
  // Each of an item's activities, as a row, an action or an activity favorite lists them.
  entry: {
    activation: null,
    activationType: null,
    range: null,
    target: null,
    uses: null,
    toHit: null,
    attackId: null,
    activity: null,
    attackModes: null,
    ammunition: null,
    save: null,
    damage: [],
  },
  // Whom an activity is used at.
  targets: {
    self: false,
    area: false,
    count: null,
    perLevel: null,
    affects: null,
  },
  // A part of damage or healing.
  part: { type: null, healing: false },
} as const

type Kind = keyof typeof DEFAULTS
type RowKind = 'spell' | 'item' | 'feature'
/** Count what a slim sheet adds as it's made whole, failing past the most it may. */
type Grow = (by: number) => void

/** What a row rolls, besides its damage, which is there only in a row that rolls. */
const ROLLS = [
  'toHit',
  'attackId',
  'activity',
  'attackModes',
  'ammunition',
  'save',
]

/**
 * A row that rolls keeps its damage, even none, and leaves out the rest of what it rolls at its
 * defaults: false for concentration, null for the others. A row that rolls nothing has none of it.
 */
const ROLL_GROUPS: Record<RowKind, string[]> = {
  spell: ROLLS,
  item: ['activation', 'range', 'target', 'concentration', ...ROLLS],
  feature: ['range', 'target', 'concentration', ...ROLLS],
}

/**
 * What an action by reference takes from its row, unless it has its own, or drops it: since module
 * 0.36.0 its damage on its own too, which goes once, with its row, not again with each action.
 */
const ACTION_KEYS = [
  'name',
  'img',
  'type',
  'activityName',
  'activation',
  'activationType',
  'range',
  'target',
  ...ROLLS,
  'damage',
  'tableDamage',
  'attackArea',
  'rollFormula',
  'check',
  'consumesSlot',
  'heldAt',
  'cast',
  'spellId',
  'forward',
  'activities',
  'uses',
  'level',
  'castFrom',
  'concentration',
  'identified',
  'consumable',
  'enchantments',
  'text',
]
const ACTION_KEY_SET = new Set(['id', 'ref', 'drop', ...ACTION_KEYS])

/**
 * From module 0.41.0, the keys of a plan of damage on its own, and of each of its rolls, that a
 * choice's plan leaves out where they hold what its row's own does, in the order the module builds
 * them; and a choice's plans, which follow its picks, each left out where it is the row's own.
 */
const PLAN_KEYS = ['critical', 'plannable', 'healing', 'rolls']
const ROLL_KEYS = ['formula', 'type', 'types', 'dice', 'perDie']
const CHOICE_PLANS = new Set(['normal', 'critical'])

/**
 * The most a sheet is let grow, in characters of JSON: a post of empty rows, or of references to
 * one wide row, stops here, rather than growing a hundredfold. The module's own add a third.
 */
const MOST_ADDED = 3 * MAX_ENVELOPE_BYTES

/**
 * How deep in containers an item may be, a container in the inventory being 1 deep and what each
 * holds one deeper. The module sends 6 at most.
 */
const DEEPEST = 8

/** What adding a key at its default costs: `"key":value,`. */
const cost = (key: string, value: unknown) =>
  JSON.stringify(key).length + JSON.stringify(value).length + 2

/** Each kind's defaults, with what adding each costs. */
const FILLS = Object.fromEntries(
  Object.entries(DEFAULTS).map(([kind, defaults]) => [
    kind,
    Object.entries(defaults).map(
      ([key, value]) => [key, value, cost(key, value)] as const,
    ),
  ]),
) as Record<Kind, (readonly [string, unknown, number])[]>

const GROUP_FILLS = Object.fromEntries(
  Object.entries(ROLL_GROUPS).map(([kind, keys]) => [
    kind,
    keys.map(key => {
      const value = key === 'concentration' ? false : null
      return [key, value, cost(key, value)] as const
    }),
  ]),
) as Record<RowKind, (readonly [string, unknown, number])[]>

const isObject = (value: unknown): value is Json =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

/** The objects in a list, skipping anything else, as the sheet's schema drops it. */
const objectsIn = (value: unknown): Json[] =>
  Array.isArray(value) ? value.filter(entry => isObject(entry)) : []

/** The objects listed under a key of each of a list's objects, such as each section's spells. */
const listedIn = (sections: unknown, key: string): Json[] =>
  objectsIn(sections).flatMap(section => objectsIn(section[key]))

/**
 * A sheet as the module built it, from the smaller shape it sends a listener that reads it.
 * @param raw - A sheet as it came, of any shape.
 * @returns The same, untouched, unless it says it's slim format 1 (`slim: 1`); then a new sheet,
 *   made whole. Null for one in a format this app doesn't read, or that grows too large or too
 *   deep in the making: never the slim sheet, which nothing here reads.
 */
export function expandSheet(raw: unknown): unknown {
  try {
    if (!isObject(raw) || raw.slim === undefined) return raw
    return raw.slim === 1 ? expand(raw) : null
  } catch {
    return null
  }
}

function expand(raw: Json): Json {
  // A copy by JSON, as a sheet is JSON: what isn't, such as a cycle, fails here, as it would where
  // it's kept. structuredClone isn't in every runtime this runs in, such as its tests'.
  // eslint-disable-next-line unicorn/prefer-structured-clone -- as above
  const sheet = JSON.parse(JSON.stringify(raw)) as Json
  delete sheet.slim

  let added = 0
  const grow: Grow = (by: number) => {
    added += by
    if (added > MOST_ADDED) throw new Error('A slim sheet grew too large')
  }

  // From module 0.41.0, before the rest, so that an action by reference copies its row's choices
  // whole: damage on its own's choices, wherever a tableDamage holds them, as the module walks the
  // sheet to leave out what they hold alike with it. A list of what's left to look in, not
  // recursion, so that a sheet nested deep can't run out of stack here.
  const unwalked: unknown[] = [sheet]
  while (unwalked.length > 0) {
    const value = unwalked.pop()
    if (Array.isArray(value)) {
      for (const entry of value) unwalked.push(entry)
    } else if (isObject(value)) {
      for (const child of choicesBack(value, grow)) unwalked.push(child)
    }
  }

  // S2: the defaults, first, so that an action by reference copies its row whole.
  const { rows, containers } = rowsOf(sheet)
  fillDefaults(sheet, rows, containers, grow)

  // S1: actions by reference, each the first row of its id, Spells', then Inventory's, then
  // Features'.
  actionsBack(sheet, rows, grow)
  return sheet
}

/**
 * Of an object's values, make each tableDamage's choices whole (`choiceBack`), and hand back the
 * others, in order, to be looked in.
 */
function choicesBack(value: Json, grow: Grow): unknown[] {
  const rest: unknown[] = []
  for (const [key, child] of Object.entries(value)) {
    if (
      key === 'tableDamage' &&
      isObject(child) &&
      Array.isArray(child.choices)
    ) {
      child.choices = child.choices.map((choice: unknown) =>
        choiceBack(choice, child, grow),
      )
    } else rest.push(child)
  }
  return rest
}

/**
 * Each key a slim sheet leaves out at its default: its rows' (and, where they have damage, their
 * groups'), their uses', its containers', and its actions' and activity favorites' uses.
 */
function fillDefaults(
  sheet: Json,
  rows: [Json, RowKind][],
  containers: Json[],
  grow: Grow,
) {
  for (const [row, kind] of rows) {
    fill(row, FILLS[kind], grow)
    if (Object.hasOwn(row, 'damage')) fill(row, GROUP_FILLS[kind], grow)
    fillUses(row, grow)
  }
  for (const container of containers) fill(container, FILLS.container, grow)
  for (const action of listedIn(sheet.actions, 'actions')) {
    fillUses(action, grow)
  }
  for (const favorite of objectsIn(sheet.favorites)) {
    if (favorite.type === 'activity') fillUses(favorite, grow)
  }
}

/** Add each key a kind leaves out at its default. */
function fill(object: Json, fills: (typeof FILLS)[Kind], grow: Grow) {
  for (const [key, value, size] of fills) {
    if (Object.hasOwn(object, key)) continue
    object[key] = Array.isArray(value) ? [] : value
    grow(size)
  }
}

/** Whom a row's, an action's or an activity's use is at, and its damage's parts. */
function fillUse(object: Json, grow: Grow) {
  const use = object.activity
  if (isObject(use) && isObject(use.targets)) {
    fill(use.targets, FILLS.targets, grow)
  }
  for (const part of objectsIn(object.damage)) fill(part, FILLS.part, grow)
}

/** Those, and each of its activities, with theirs. */
function fillUses(object: Json, grow: Grow) {
  fillUse(object, grow)
  for (const entry of objectsIn(object.activities)) {
    fillUse(entry, grow)
    fill(entry, FILLS.entry, grow)
  }
}

/** A copy of what a row's own damage on its own holds under a key, counted as added. */
function ownCopy(key: string, value: unknown, grow: Grow) {
  const json = JSON.stringify(value)
  grow(JSON.stringify(key).length + json.length + 2)
  return JSON.parse(json) as unknown
}

/** An object with each of these keys it lacks copied from its own, in order, then its others. */
function withOwn(object: Json, own: Json, keys: string[], grow: Grow): Json {
  const entries: [string, unknown][] = []
  for (const key of keys) {
    if (Object.hasOwn(object, key)) entries.push([key, object[key]])
    else if (Object.hasOwn(own, key)) {
      entries.push([key, ownCopy(key, own[key], grow)])
    }
  }
  for (const [key, value] of Object.entries(object)) {
    if (!keys.includes(key)) entries.push([key, value])
  }
  return Object.fromEntries(entries)
}

/**
 * A choice of damage on its own made whole from its row's `tableDamage`: its picks, then each of
 * its plans, the row's where it lacks one; and where both are plans, each plan key it lacks, and
 * in each of its rolls each roll key it lacks, from the row's own roll at the same place.
 */
function choiceBack(choice: unknown, own: Json, grow: Grow): unknown {
  if (!isObject(choice)) return choice
  const entries = Object.entries(choice).filter(
    ([key]) => !CHOICE_PLANS.has(key),
  )
  for (const key of CHOICE_PLANS) {
    const plan = choice[key]
    const ownPlan = own[key]
    if (!Object.hasOwn(choice, key)) {
      if (Object.hasOwn(own, key)) {
        entries.push([key, ownCopy(key, ownPlan, grow)])
      }
    } else if (isObject(plan) && isObject(ownPlan)) {
      entries.push([key, planBack(plan, ownPlan, grow)])
    } else entries.push([key, plan])
  }
  return Object.fromEntries(entries)
}

/**
 * A plan made whole from the row's own: each plan key it lacks, and each roll key its rolls
 * lack.
 */
function planBack(plan: Json, ownPlan: Json, grow: Grow): Json {
  const whole = withOwn(plan, ownPlan, PLAN_KEYS, grow)
  const ownRolls = ownPlan.rolls
  if (Array.isArray(plan.rolls) && Array.isArray(ownRolls)) {
    whole.rolls = plan.rolls.map((roll: unknown, index: number) => {
      const ownRoll: unknown = ownRolls[index]
      return isObject(roll) && isObject(ownRoll)
        ? withOwn(roll, ownRoll, ROLL_KEYS, grow)
        : roll
    })
  }
  return whole
}

/** Each action by reference, made whole from the first row of its id. */
function actionsBack(sheet: Json, rows: [Json, RowKind][], grow: Grow) {
  const byId = new Map<unknown, Json>()
  for (const [row] of rows) if (!byId.has(row.id)) byId.set(row.id, row)
  const copies = new WeakMap<Json, Map<string, string>>()
  /** A copy of a row's value, its JSON kept for the next action that takes it. */
  const copyOf = (row: Json, key: string) => {
    const held = copies.get(row) ?? new Map<string, string>()
    copies.set(row, held)
    const json = held.get(key) ?? JSON.stringify(row[key])
    held.set(key, json)
    grow(JSON.stringify(key).length + json.length + 2)
    return JSON.parse(json) as unknown
  }
  for (const section of objectsIn(sheet.actions)) {
    if (!Array.isArray(section.actions)) continue
    section.actions = section.actions.flatMap((action: unknown) =>
      actionBack(action, byId, copyOf),
    )
  }
}

/**
 * An action by reference made whole from its row: its own keys, else the row's but those it drops,
 * in order, then its others. One whose row isn't found can't be made whole, and is left out.
 */
function actionBack(
  action: unknown,
  byId: Map<unknown, Json>,
  copyOf: (row: Json, key: string) => unknown,
): unknown[] {
  if (!isObject(action) || action.ref !== true) return [action]
  const row = typeof action.id === 'string' ? byId.get(action.id) : undefined
  if (!row) return []
  const dropped = new Set(Array.isArray(action.drop) ? action.drop : [])
  const entries: [string, unknown][] = [['id', action.id]]
  for (const key of ACTION_KEYS) {
    if (Object.hasOwn(action, key)) entries.push([key, action[key]])
    else if (Object.hasOwn(row, key) && !dropped.has(key)) {
      entries.push([key, copyOf(row, key)])
    }
  }
  for (const [key, value] of Object.entries(action)) {
    if (!ACTION_KEY_SET.has(key)) entries.push([key, value])
  }
  return [Object.fromEntries(entries)]
}

/**
 * The rows a slim sheet leaves defaults out of, with their kinds, in the order an action's row is
 * looked for: Spells', Inventory's sections', its containers' and what they hold, at any depth,
 * then Features'; and the containers among them, each an item too.
 * @throws {Error} For contents deeper than the module sends.
 */
function rowsOf(sheet: Json): { rows: [Json, RowKind][]; containers: Json[] } {
  const rows: [Json, RowKind][] = listedIn(sheet.spells, 'spells').map(row => [
    row,
    'spell',
  ])
  const containers: Json[] = []
  const inventory = isObject(sheet.inventory) ? sheet.inventory : {}
  for (const item of listedIn(inventory.sections, 'items')) {
    rows.push([item, 'item'])
  }
  const holding = (container: Json, depth: number) => {
    rows.push([container, 'item'])
    containers.push(container)
    for (const item of objectsIn(container.contents)) {
      if (depth >= DEEPEST) throw new Error('Containers nested too deep')
      if (item.type === 'container') holding(item, depth + 1)
      else rows.push([item, 'item'])
    }
  }
  for (const container of objectsIn(inventory.containers)) holding(container, 1)
  for (const feature of listedIn(sheet.features, 'features')) {
    rows.push([feature, 'feature'])
  }
  return { rows, containers }
}
