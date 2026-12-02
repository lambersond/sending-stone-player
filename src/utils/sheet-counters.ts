import { atLeast } from '@/utils/module-version'
import { allItems } from '@/utils/sheet-texts'
import type { ShownCounter } from '@/types/counters'
import type { FoundrySnapshot } from '@/types/foundry-settings'
import type {
  CharacterSheet,
  SheetCounter,
  SheetUses,
} from '@/types/sending-stone'

/*
 * The counters of uses a character's sheet shows, each with what it's called, which the server's
 * checks and the sheet's own rows read alike: a counter spent or, from module 0.58.0, restored from
 * here is one of these.
 */

/** The first module that restores a counter's uses spent from here (ROADMAP item 128). */
const RESTORES_FROM = [0, 58, 0] as const

/**
 * Does the campaign's module restore a counter's uses spent from here, as a hello says (its
 * `module`): from module 0.58.0, whatever its switches, which say whether it takes them now.
 */
export function isRestoringModule(
  module?: FoundrySnapshot['module'] | null,
): boolean {
  return atLeast(module?.version, RESTORES_FROM)
}

/** A row that may show a count of uses, and its activities', each with its name. */
type CountingRow = {
  name: string
  uses?: SheetUses | null
  activities?: { name: string; uses?: SheetUses | null }[]
}

/**
 * Every count of uses the sheet shows, with what it's called: its features', items', spells' and
 * actions', each named as the row is; each of their activities', named for both, as "Fey Step
 * (Step)"; and its favorites', an activity's named for its item too, and a resource's by its label.
 */
export function shownCounters(
  sheet: Pick<
    CharacterSheet,
    'features' | 'inventory' | 'spells' | 'actions' | 'favorites'
  >,
): ShownCounter[] {
  const rows: CountingRow[] = [
    ...sheet.features.flatMap(section => section.features),
    ...allItems(sheet),
    ...sheet.spells.flatMap(section => section.spells),
    ...sheet.actions.flatMap(section => section.actions),
    ...sheet.favorites.flatMap((favorite): CountingRow[] => {
      if (favorite.type === 'activity') {
        const name = `${favorite.itemName} (${favorite.name})`
        return [{ name, uses: favorite.uses }]
      }
      return favorite.type === 'resource' ? [favorite] : []
    }),
  ]
  return rows.flatMap(row => [
    ...(row.uses ? [{ name: row.name, uses: row.uses }] : []),
    ...(row.activities ?? []).flatMap(activity =>
      activity.uses
        ? [{ name: `${row.name} (${activity.name})`, uses: activity.uses }]
        : [],
    ),
  ])
}

/**
 * Every counter the sheet shows that may be spent from here, `spendable`, by its key
 * (`counterKey`): the first count of each, read in one walk of the sheet, for those that look
 * many up, as a sheet's rows do.
 */
export function spendableCounters(
  sheet: Parameters<typeof shownCounters>[0],
): ReadonlyMap<string, ShownCounter> {
  const counters = new Map<string, ShownCounter>()
  for (const shown of shownCounters(sheet)) {
    const { counter, spendable } = shown.uses
    if (spendable !== true || !counter) continue
    const key = counterKey(counter)
    if (!counters.has(key)) counters.set(key, shown)
  }
  return counters
}

/**
 * A counter as the sheet shows it, by how the module names it: the first count of it that may be
 * spent from here, `spendable`; none where none is shown so.
 */
export function counterOf(
  sheet: Parameters<typeof shownCounters>[0],
  counter: SheetCounter | undefined,
): ShownCounter | undefined {
  return counter && spendableCounters(sheet).get(counterKey(counter))
}

/**
 * A counter as a key, the same for the same counter however it's named: its item's id and its
 * activity's, or its resource's.
 */
export function counterKey(counter: SheetCounter): string {
  return 'resource' in counter
    ? `resource:${counter.resource}`
    : `item:${counter.item}:${counter.activity ?? ''}`
}
