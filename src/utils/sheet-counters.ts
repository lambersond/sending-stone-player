import { atLeast } from '@/utils/module-version'
import { sameCounter } from '@/utils/requests/status'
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
 * A counter as the sheet shows it, by how the module names it: the first count of it that may be
 * spent from here, `spendable`; none where none is shown so.
 */
export function counterOf(
  sheet: Parameters<typeof shownCounters>[0],
  counter: SheetCounter | undefined,
): ShownCounter | undefined {
  return shownCounters(sheet).find(
    shown =>
      shown.uses.spendable === true && sameCounter(shown.uses.counter, counter),
  )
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
