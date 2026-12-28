import { Dices, Sparkles } from 'lucide-react'
import { DAMAGE_TYPE_LABELS } from '@/constants/dnd5e'
import { formulaDice, formulaTerms } from '@/utils/formulas'
import type { LinkMenus, RowLink } from './types'
import type {
  DescribedPart,
  DescribedRoll,
  DescribedRow,
} from '../description-actions/types'
import type { LinkPart } from '@/components/description/types'
import type { DamageLink, RollLink } from '@/types/sending-stone'

/*
 * Dice in a description that are the very dice its row's number rolls (ROADMAP item 191), such as
 * False Life's 1d4 + 4: told so by the dice and their kind alone, never by a name, and pressed as
 * the number is, but asking first where that casts the spell or uses the item. A cantrip's and a
 * feature's (item 195) may be fewer, as the number grows with its character and the text doesn't.
 */

/** How a text's dice are its row's: the same; or for one that grows, less, and all among them. */
type Match = 'same' | 'less'

/**
 * A row as its text has it (ROADMAP item 195): for a feature, with how many dice the biggest of the
 * text's rolls that may be its number's throws, as only that stands for the number once it's grown.
 * A creature's own features say another, smaller roll of the same die beside it, and so may
 * homebrew's, such as "4d6 fire damage, then 1d6 each turn".
 * @param links - The text's links, as `linksIn` reads them.
 */
export function rowIn(
  links: Pick<LinkPart, 'link' | 'label'>[],
  row: DescribedRow | undefined,
): DescribedRow | undefined {
  if (row?.grows !== 'feature') return row
  const counts = links.flatMap(({ link, label }) =>
    (link.kind === 'damage' || link.kind === 'roll') &&
    matchOf(link, label, { ...row, most: 0 })
      ? [diceIn(link)]
      : [],
  )
  return { ...row, most: Math.max(0, ...counts) }
}

/**
 * A description's dice as its row's own roll, and what a press on them does; none where they aren't
 * the row's, or where a press only rolls them, to be pressed as any other link's.
 * @param label - The link's own words, such as "1d8 radiant damage".
 */
export function rowLinkOf(
  link: DamageLink | RollLink,
  label: string,
  row: DescribedRow | undefined,
): RowLink | undefined {
  const match = row && matchOf(link, label, row)
  if (!row || !match) return undefined
  const { press, formula } = row
  const type = kindNamed(link, row)
  const roll = link.kind === 'damage' ? ownRoll(row, match, type) : undefined
  if (press.kind === 'rolls' && !roll) return undefined
  // Which kind, of its own roll or of what it owes, where its player chooses it.
  const asksKind =
    press.kind === 'owed'
      ? press.asksKind
      : row.parts.some(({ kinds }) => kinds)
  return {
    press,
    formula,
    roll,
    type,
    doing: doingOf(link, row, match, roll),
    popup: press.kind === 'asks' || (!type && asksKind === true),
  }
}

/** The kind a text's damage names, of those its row's player chooses among, where it's only one. */
function kindNamed(
  link: DamageLink | RollLink,
  { parts }: DescribedRow,
): string | undefined {
  const chosen = parts.findIndex(({ kinds }) => kinds)
  const [type, ...others] = textsOf(link)[chosen]?.types ?? []
  return others.length > 0 ? undefined : type
}

/**
 * What a text's damage rolls with nothing cast or used, where that isn't the text's own dice: the
 * number's, where the text says less, or its player chooses its kind, of the kind that the text
 * names (`type`), if any; or a held spell's, at the level it's held at. Never for a plain roll,
 * which rolls the dice it says.
 */
function ownRoll(
  { press, parts, own }: DescribedRow,
  match: Match,
  type: string | undefined,
): DescribedRoll | undefined {
  if (match === 'same' && parts.every(({ kinds }) => !kinds)) {
    return press.kind === 'rolls' ? press.roll : undefined
  }
  if (!own || !type) return own
  return {
    ...own,
    onRoll: (anchor, way) => own.onRoll(anchor, { ...way, type }),
  }
}

/**
 * How a link's dice are its row's, if they are: as many parts and, part by part, the same dice, the
 * same number added and the same kind. A cantrip's or a feature's text goes on saying its 1st-level
 * dice as its number grows, so its damage is the row's too where that's all among the number's,
 * whatever the number has besides, but for a feature's smaller roll beside a bigger (`rowIn`); but
 * not a plain roll, which may be for something else, such as a table.
 */
function matchOf(
  link: DamageLink | RollLink,
  label: string,
  { parts, grows, most = 0, own }: DescribedRow,
): Match | undefined {
  const texts = textsOf(link)
  if (texts.length !== parts.length) return undefined
  const matches = new Set(
    texts.map(({ formula, types }, index) =>
      sameKind(link, types, label, parts[index])
        ? diceMatch(formula, parts[index].formula)
        : undefined,
    ),
  )
  if (matches.has(undefined)) return undefined
  if (!matches.has('less')) return 'same'
  const stands = grows && own && link.kind === 'damage' && diceIn(link) >= most
  return stands ? 'less' : undefined
}

/** A link's dice, part by part, each with the kinds it may be; a plain roll's, of none. */
function textsOf(link: DamageLink | RollLink): DamageLink['parts'] {
  return link.kind === 'damage'
    ? link.parts
    : [{ formula: link.formula, types: [] }]
}

/** How many dice a link throws in all. */
function diceIn(link: DamageLink | RollLink): number {
  return textsOf(link)
    .flatMap(({ formula }) => formulaDice(formula) ?? [])
    .reduce((all, { count }) => all + count, 0)
}

/**
 * Is a part of a link of the kind its row's is: healing for healing, or the same kind of damage,
 * where both say one; or for one whose kind its player chooses, among those they choose from, if it
 * says any? Never one that offers a choice otherwise. A link says its kind by the game's key, such
 * as "fire", and a row by its name, such as "Fire"; one that's none of dnd5e's names in English, as
 * in a game in another language, is the same where the link's own words say it too.
 */
function sameKind(
  link: DamageLink | RollLink,
  types: string[],
  label: string,
  own: DescribedPart,
): boolean {
  if (link.kind === 'damage' && link.healing !== own.healing) return false
  const { kinds } = own
  if (kinds) return types.every(type => kinds.includes(type))
  if (types.length > 1) return false
  const [key] = types
  if (own.healing || !key || !own.type) return true
  const name = own.type.toLowerCase()
  return (
    name === key ||
    (!Object.hasOwn(DAMAGE_TYPE_LABELS, name) &&
      label.toLowerCase().includes(name))
  )
}

/**
 * How a text's dice are a number's: the same, however written; or less, and all among them, where a
 * die the text says bare may be one the number does more with, such as 1d8x4=8, which throws
 * another at each 8 (ROADMAP item 216).
 */
function diceMatch(text: string, number: string): Match | undefined {
  const said = tallyOf(text)
  const rolled = tallyOf(number)
  if (!said || !rolled) return undefined
  // How many more of each die the number has.
  const more = [...said.dice].map(
    ([die, count]) => (rolled.dice.get(die) ?? 0) - count,
  )
  if (
    said.flat === rolled.flat &&
    said.dice.size === rolled.dice.size &&
    more.every(count => count === 0)
  ) {
    return 'same'
  }
  const among =
    more.length > 0 &&
    more.every(count => count >= 0) &&
    (said.flat === 0 || said.flat === rolled.flat)
  return among ? 'less' : undefined
}

/**
 * What a formula throws, however it's written: how many of each die, by what's done to them, such
 * as 1d6r<=2, and by their size alone, bare; and what it adds in all.
 */
function tallyOf(
  formula: string,
): { dice: Map<string, number>; flat: number } | undefined {
  const terms = formulaTerms(formula)
  if (!terms) return undefined
  const dice = new Map<string, number>()
  let flat = 0
  for (const term of terms) {
    if ('flat' in term) {
      flat += term.sign * term.flat
      continue
    }
    const bare = `${term.sign}d${term.sides}`
    const thrown = `${bare}${term.modifiers?.join('') ?? ''}`
    for (const die of new Set([bare, thrown])) {
      dice.set(die, (dice.get(die) ?? 0) + term.count)
    }
  }
  return { dice, flat }
}

/**
 * What a press on a row's own dice does, as the link's name ends with it: such as "cast False Life
 * or roll healing", "roll damage at the 3rd level", or for a text that says less than its row's
 * number rolls, "cast Sacred Flame or roll 2d8 damage".
 */
function doingOf(
  link: DamageLink | RollLink,
  { formula, healing, press }: DescribedRow,
  match: Match,
  roll: RowLink['roll'],
): string {
  const kind = healing ? 'healing' : 'damage'
  // A plain roll's own dice are of no kind; what's owed is.
  const what = link.kind === 'roll' && press.kind !== 'owed' ? 'it' : kind
  const dice = match === 'less' ? `${formula} ` : ''
  const level = roll?.level ? ` at the ${roll.level} level` : ''
  const rolls = `roll ${dice}${what}${level}`
  return press.kind === 'asks'
    ? `${press.verb.toLowerCase()} ${press.name} or ${rolls}`
    : rolls
}

/**
 * A press on a row's own dice: rolls what's owed, as the row's number does, which may ask its kind
 * first, where the text doesn't name it; opens a menu that asks whether to cast or use the row, or
 * to roll its dice alone; or rolls them alone, which may ask their kind so too.
 * @param rollOwn - Rolls the text's own dice, as any other link's.
 */
export function pressRowLink(
  { press, formula, roll, type }: RowLink,
  anchor: HTMLElement,
  { open }: Pick<LinkMenus, 'open'>,
  rollOwn: () => void,
): void {
  const rollAlone = () => (roll ? roll.onRoll(anchor) : rollOwn())
  if (press.kind === 'owed') {
    press.onRoll(anchor, type)
  } else if (press.kind === 'rolls') {
    rollAlone()
  } else {
    const { name, verb, cost, alone, onUse } = press
    open({
      anchor,
      title: `${name} · ${formula}`,
      items: [
        {
          id: 'use',
          label: `${verb} ${name}`,
          icon: Sparkles,
          tint: 'text-primary',
          hint: cost,
        },
        {
          id: 'roll',
          label: `Roll ${formula} alone`,
          icon: Dices,
          tint: 'text-text-secondary',
          hint: alone,
        },
      ],
      onChoose: id => (id === 'use' ? onUse(anchor) : rollAlone()),
    })
  }
}
