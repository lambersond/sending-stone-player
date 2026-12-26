import { Dices, Sparkles } from 'lucide-react'
import { DAMAGE_TYPE_LABELS } from '@/constants/dnd5e'
import { formulaTerms } from '@/utils/formulas'
import type { LinkMenus, RowLink } from './types'
import type { DescribedRow } from '../description-actions/types'
import type { DamageLink, RollLink } from '@/types/sending-stone'

/*
 * Dice in a description that are the very dice its row's number rolls (ROADMAP item 191), such as
 * False Life's 1d4 + 4: told so by the dice and their kind alone, never by a name, and pressed as
 * the number is, but asking first where that casts the spell or uses the item.
 */

/** How a text's dice are its row's: the same, or for a cantrip, less, and all among them. */
type Match = 'same' | 'less'

/** One of a row's parts, as the sheet has it. */
type RowPart = DescribedRow['parts'][number]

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
  const { press, formula, cantrip } = row
  // The number's dice, where the text says less; or a held spell's, at the level it's held at, but
  // never for a plain roll, which rolls the dice it says.
  const again =
    press.kind === 'rolls' && link.kind === 'damage' ? press.roll : undefined
  const roll = match === 'less' ? cantrip : again
  if (press.kind === 'rolls' && !roll) return undefined
  return {
    press,
    formula,
    roll,
    doing: doingOf(link, row, match, roll),
    popup:
      press.kind === 'asks' ||
      (press.kind === 'owed' && press.asksKind === true),
  }
}

/**
 * How a link's dice are its row's, if they are: as many parts and, part by part, the same dice, the
 * same number added and the same kind. A cantrip's text goes on saying its 1st-level dice as its
 * number grows, so its damage is the row's too where that's all among the number's, whatever the
 * number has besides; but not a plain roll, which may be for something else, such as a table.
 */
function matchOf(
  link: DamageLink | RollLink,
  label: string,
  { parts, cantrip }: DescribedRow,
): Match | undefined {
  const texts =
    link.kind === 'damage' ? link.parts : [{ formula: link.formula, types: [] }]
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
  return cantrip && link.kind === 'damage' ? 'less' : undefined
}

/**
 * Is a part of a link of the kind its row's is: healing for healing, or the same kind of damage,
 * where both say one? Never one that offers a choice. A link says its kind by the game's key, such
 * as "fire", and a row by its name, such as "Fire"; one that's none of dnd5e's names in English, as
 * in a game in another language, is the same where the link's own words say it too.
 */
function sameKind(
  link: DamageLink | RollLink,
  types: string[],
  label: string,
  own: RowPart,
): boolean {
  if (types.length > 1) return false
  if (link.kind === 'damage' && link.healing !== own.healing) return false
  const [key] = types
  if (own.healing || !key || !own.type) return true
  const name = own.type.toLowerCase()
  return (
    name === key ||
    (!Object.hasOwn(DAMAGE_TYPE_LABELS, name) &&
      label.toLowerCase().includes(name))
  )
}

/** How a text's dice are a number's: the same, however written; or less, and all among them. */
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

/** What a formula throws, however it's written: how many of each die, and what it adds in all. */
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
    const die = `${term.sign}d${term.sides}${term.modifiers?.join('') ?? ''}`
    dice.set(die, (dice.get(die) ?? 0) + term.count)
  }
  return { dice, flat }
}

/**
 * What a press on a row's own dice does, as the link's name ends with it: such as "cast False Life
 * or roll healing", "roll damage at the 3rd level", or for a cantrip whose text says less than its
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
 * first; opens a menu that asks whether to cast or use the row, or to roll its dice alone; or rolls
 * them alone.
 * @param rollOwn - Rolls the text's own dice, as any other link's.
 */
export function pressRowLink(
  { press, formula, roll }: RowLink,
  anchor: HTMLElement,
  { open }: Pick<LinkMenus, 'open'>,
  rollOwn: () => void,
): void {
  const rollAlone = () => (roll ? roll.onRoll(anchor) : rollOwn())
  if (press.kind === 'owed') {
    press.onRoll(anchor)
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
