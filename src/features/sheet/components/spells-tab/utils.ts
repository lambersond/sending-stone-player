import { matchesSearch, searchKey } from '@/utils/search'
import type { EmptyList, Listed, ListedSection, Worded } from './types'
import type {
  SheetCastFrom,
  SheetSpellSection,
  SheetSpellcasting,
} from '@/types/sending-stone'
import type { TableSheet } from '@/types/table'

/**
 * How many spells a spellbook lists: cantrips, spells prepared or not, those always prepared,
 * those cast at will, innately or as rituals, and those an item casts (v0.56).
 */
export function spellCount(spellbook: SheetSpellSection[]): number {
  return spellbook.reduce((total, section) => total + section.spells.length, 0)
}

/**
 * How many spells a search found, in words; and, where Prepared hides some it matches (v0.55), how
 * many, as "2 spells found, 1 hidden".
 */
export function foundOf(sections: TableSheet['spells'], hidden = 0): string {
  const found = spellCount(sections)
  const words = found === 1 ? '1 spell found' : `${found} spells found`
  const said = found === 0 ? 'No spells found' : words
  return hidden > 0 ? `${said}, ${hidden} hidden` : said
}

/** Whether a spell is sent as not prepared, so that the Spells tab offers All or Prepared. */
export function anyUnprepared(spellbook: SheetSpellSection[]): boolean {
  return spellbook.some(section =>
    section.spells.some(spell => spell.prepared === 0),
  )
}

/**
 * What the Spells tab lists: the spells a search matches by name, or every spell; under Prepared
 * (v0.55), none sent as not prepared, and every other kept, cantrips, those always prepared and
 * those cast at will, innately or from an item among them. A section is listed with a spell left,
 * or, while nothing is searched, with slots of its own, as they can cast a lower level's. How many
 * Prepared hides is counted of what the search matches, whether it's chosen or not.
 */
export function listedOf(
  spellbook: SheetSpellSection[],
  { query, prepared }: { query: string; prepared: boolean },
): Listed {
  const search = searchKey(query) !== ''
  const all: ListedSection[] = spellbook.map(section => {
    const matched = search
      ? section.spells.filter(spell => matchesSearch([spell.name], query))
      : section.spells
    return {
      ...section,
      spells: prepared
        ? matched.filter(spell => spell.prepared !== 0)
        : matched,
      hidden: matched.filter(spell => spell.prepared === 0).length,
    }
  })
  return {
    sections: all.filter(
      section =>
        section.spells.length > 0 || (!search && (section.slots?.max ?? 0) > 0),
    ),
    hidden: all.reduce((total, section) => total + section.hidden, 0),
  }
}

/** How many spells Prepared hides, as a screen reader is told, such as "9 spells hidden". */
export function hiddenOf(hidden: number): string {
  return `${hidden} ${hidden === 1 ? 'spell' : 'spells'} hidden`
}

/**
 * What Show's All reads (v0.56): how many spells the tab lists under it, shown as "All (12)" and
 * read "All, 12 spells", whatever is chosen or searched.
 */
export function allLabelOf(total: number): Worded {
  return {
    shown: `All (${total})`,
    said: `All, ${total} ${total === 1 ? 'spell' : 'spells'}`,
  }
}

/**
 * What a spell level listed with none of its spells says: that none is prepared, where Prepared
 * hid them all; else that it has none.
 */
export function emptyLevelOf(section: ListedSection): string {
  return section.hidden > 0
    ? 'No prepared spells of this level.'
    : 'No spells of this level.'
}

/**
 * What the Spells tab says with nothing to list: that no spell prepared matches a search, or none
 * is prepared, where Prepared hides some, with Show all; that no spell matches it; or that there
 * are none yet.
 */
export function emptyOf({
  search,
  query,
  prepared,
  hidden,
}: {
  search: boolean
  query: string
  prepared: boolean
  hidden: number
}): EmptyList {
  const hides = prepared && hidden > 0
  if (search) {
    const what = hides ? 'prepared spells' : 'spells'
    return { words: `No ${what} match “${query.trim()}”.`, showAll: hides }
  }
  return hides
    ? { words: 'No prepared spells.', showAll: true }
    : { words: 'No spells to show yet.', showAll: false }
}

/**
 * How many of a class's spells are prepared, of how many it may prepare, as dnd5e's sheet shows it
 * (module 0.42.1): "5 / 6", read "5 of 6", and past the limit as it is, "7 / 6", as dnd5e never
 * refuses one more; the count alone where the class may prepare none, as a homebrew one; nothing
 * where it counts none, as a 2014 Sorcerer, or the module doesn't say.
 */
export function preparedCount(
  prepared: SheetSpellcasting['classes'][number]['prepared'],
): Worded | undefined {
  if (!prepared || (prepared.value === 0 && prepared.max === 0)) return
  const { value, max } = prepared
  return max > 0
    ? { shown: `${value} / ${max}`, said: `${value} of ${max}` }
    : { shown: String(value), said: String(value) }
}

/** The item a spell is cast from, such as "From Wand of Fireballs". */
export function fromNote(castFrom: SheetCastFrom): string {
  return `From ${castFrom.name}`
}

/** The facts there are of these, each with its label. */
export function factsOf(
  specifics: [string, string | null][],
): { label: string; value: string }[] {
  return specifics.flatMap(([label, value]) =>
    value ? [{ label, value }] : [],
  )
}
