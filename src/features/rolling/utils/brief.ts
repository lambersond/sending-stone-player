import { NOT_MADE } from '@/constants/lifecycle'
import {
  GM_WORDS,
  GM_WORDS_AFTER,
  LEFT_WORDS,
} from '@/features/rolling/constants'
import { missed } from '@/features/rolling/utils/damage-due'
import { gmBadge, gmLine, gmShape } from '@/features/rolling/utils/gm-words'
import {
  againWords,
  askedWords,
  byTheGame,
  damageBadge,
  leastOf,
  leftAgain,
  leftSome,
  madeOf,
  notMadeAtTable,
  outcomeOf,
  reasonOf,
  rechargeTitle,
  savedAt,
  savedHere,
  thrownAgainThere,
  toneOf,
  usedWords,
  wayWords,
} from '@/features/rolling/utils/tray-words'
import { EFFECT_WORDS } from '@/utils/effect-words'
import { formatModifier } from '@/utils/format-modifier'
import { PREPARE_WORDS } from '@/utils/prepare-words'
import { seatWords } from '@/utils/seat-words'
import { WILD_SHAPE_WORDS, wildShapeToast } from '@/utils/wild-shape-words'
import type { Creature, RollBrief } from '@/features/rolling/types'
import type {
  TableRollState,
  LocalCheck,
  LocalRoll,
  LocalGmRoll,
  LocalFormula,
  LocalDamage,
  LocalMove,
  LocalUse,
  FavoriteOp,
} from '@/types/roll'
import type { SeatRole } from '@/types/seats'

/** The colour damage's toast takes, as its total shows (`damageBadge`). */
const DAMAGE_ACCENTS: Record<
  ReturnType<typeof damageBadge>,
  RollBrief['accent']
> = {
  healing: 'primary',
  critical: 'gold',
  damage: 'damage',
}

/**
 * What items or coins moved did, in a word, as its line says it, from module 0.31.0; and from
 * module 0.49.0 what coins added, removed or given to several characters did.
 */
const MOVED: Record<LocalMove['verb'], string> = {
  give: 'given',
  take: 'taken',
  send: 'sent',
  distribute: 'distributed',
  remove: 'removed',
  receive: 'received',
  pay: 'paid',
  handOut: 'given',
}

/** What was done to the favorites (module 0.37.0), or from module 0.47.0 to their order. */
const FAVORITED: Record<FavoriteOp, string> = {
  add: 'added to favorites',
  remove: 'removed from favorites',
  order: 'reordered',
}

/** What a use did, in a word or two, as its line says it. */
function usedWord(roll: LocalUse): string {
  if (roll.move) return MOVED[roll.move.verb]
  // A favorite added or removed, from module 0.37.0, or from 0.47.0 the favorites put in order,
  // as its line says it.
  if (roll.favorite) return FAVORITED[roll.favorite]
  // One of the character's own effects changed, from module 0.39.0, as its line says it.
  if (roll.effect) return EFFECT_WORDS[roll.effect].short
  // A spell prepared or unprepared, from module 0.42.1, as its line says it.
  if (roll.prepare) return PREPARE_WORDS[roll.prepare].short
  // Wild Shape from here, from module 0.40.0, as its line says it.
  if (roll.wildShape) return WILD_SHAPE_WORDS[roll.wildShape.op].short
  if (roll.ending) return 'ended'
  // A spell slot from the dots, from module 0.42.1, as its line says it.
  if (roll.slot) return roll.slot === 'spend' ? 'spent' : 'restored'
  if (roll.spent !== undefined) return `spent ${roll.spent}`
  // Charges restored, from module 0.58.0.
  if (roll.restored !== undefined) return `restored ${roll.restored}`
  if (roll.inspiration === 'gain') return 'gained'
  return roll.spell ? 'cast' : 'used'
}

/**
 * A formula's terms, each but the first with its sign, and the least it came to, if it says. Of the
 * dice the game asked for (module 0.44.0), those the player left to it have no number here: "left
 * to the game" where they left it every one, else "the rest left to the game" after those typed.
 */
function formulaBreakdown(roll: LocalFormula): string {
  const typed = roll.terms.filter(({ left }) => !left)
  const left = typed.length < roll.terms.length
  if (left && typed.length === 0) return LEFT_WORDS
  const terms = typed
    .map(({ value }, index) =>
      index === 0 ? String(value) : formatModifier(value),
    )
    .join(' ')
  const shown = left ? `${terms}, the rest ${LEFT_WORDS}` : terms
  return roll.minimum === undefined ? shown : `${shown}, ${leastOf(roll)}`
}

/** Damage's parts, each with its kind; or, for damage the game rolls itself, that it does. */
function damageBreakdown(roll: LocalDamage): string {
  if (byTheGame(roll)) return 'rolled at the table'
  return roll.parts
    .map(part => (part.type ? `${part.total} ${part.type}` : part.total))
    .join(' + ')
}

/** What damage's total is besides: a critical hit's, or every die's highest. */
function damageMarks(roll: LocalDamage): string {
  return [
    roll.critical ? ' · Critical hit' : '',
    roll.maximized ? ' · Maximum' : '',
  ].join('')
}

/**
 * What damage or healing came to, in one line, in the words of its toast's total and dice, saying
 * no number twice: its total and its kind, "8 Temporary Hit Points"; or of more than one part, its
 * total and theirs, "14 · 9 Fire + 5 Radiant", but where the game threw them, whose parts have no
 * numbers here. None while its total is only the game's to say, until it does.
 */
export function cameTo(
  roll: LocalDamage,
  state?: TableRollState,
): string | undefined {
  const total = shownTotal(roll, state)
  if (typeof total === 'string') return undefined
  const [part, ...others] = roll.parts
  let parts = ''
  if (others.length === 0) {
    if (part?.type) parts = ` ${part.type}`
  } else if (!byTheGame(roll) && !thrownAgainThere(roll, state)) {
    parts = ` · ${damageBreakdown(roll)}`
  }
  return `${total}${parts}${damageMarks(roll)}`
}

/** A check's d20 that counted, its modifier and its extras' values. */
function checkBreakdown(roll: LocalCheck): string {
  return [
    roll.natural,
    formatModifier(roll.modifier),
    ...roll.extras.map(({ value }) => formatModifier(value)),
  ].join(' ')
}

/**
 * What a roll came to, in brief, as its row among the earlier rolls and its toast say it: its dice
 * or terms, those of the dice the game asked for that the player left to it (module 0.44.0) said
 * so; what a use, an ask or one of the Gamemaster's as the character (#156) did; or for one the
 * game throws dice again for, that it does.
 */
export function breakdown(roll: LocalRoll, state?: TableRollState): string {
  if (roll.kind === 'gm') return GM_WORDS_AFTER
  if (roll.kind === 'use') return usedWord(roll)
  if (roll.kind === 'ask') return 'asked'
  if (thrownAgainThere(roll, state)) return 'thrown again at the table'
  if (roll.kind === 'formula') return formulaBreakdown(roll)
  if (roll.kind === 'damage') return damageBreakdown(roll)
  return checkBreakdown(roll)
}

/**
 * The total a damage roll, a hit die or a formula shows: its own, or the game's where the game
 * throws its dice, or some of them again, or adds them up as only it can, or throws those of the
 * dice it asked for that the player left to it (module 0.44.0), once it says; "…" until then,
 * where its own isn't it. A die thrown again (module 0.44.0) shows the die typed, never its roll's
 * total, and none where the player left it to the game: "?".
 */
export function shownTotal(
  roll: LocalDamage | LocalFormula,
  state?: TableRollState,
): number | string {
  if (leftAgain(roll)) return '?'
  const told = state?.status === 'done' && state.visible
  if (
    (roll.kind === 'damage' && byTheGame(roll)) ||
    thrownAgainThere(roll, state) ||
    leftSome(roll)
  ) {
    return told ? (state.total ?? '?') : '…'
  }
  if (roll.gameTotal && told) return state.total ?? '?'
  return roll.total
}

/**
 * A roll in brief, for its toast: what the tray says of it, in words, but for the d20 that didn't
 * count; and the colour its toast takes. The targets of an area attack, and the damage to roll
 * that follows a roll, the toast shows as the tray does. At a creature's pane, why one wasn't made
 * is said as its own (module 0.36.0).
 */
export function briefOf(
  roll: LocalRoll,
  state?: TableRollState,
  role: SeatRole = 'player',
  creature?: Creature,
): RollBrief {
  const table = tableLine(roll, state, role, creature)
  const brief = {
    label: rechargeTitle(roll, state),
    table,
    accent: accentOf(roll, state, table),
  }
  switch (roll.kind) {
    case 'check': {
      let badge: RollBrief['badge'] = 'plain'
      if (roll.natural === 20) badge = 'critical'
      if (roll.natural === 1) badge = 'fumble'
      return {
        ...brief,
        badge,
        total: roll.total,
        dice: checkDice(roll, state),
      }
    }
    case 'damage': {
      return {
        ...brief,
        badge: damageBadge(roll.healing, roll.critical),
        total: shownTotal(roll, state),
        dice: `${breakdown(roll, state)}${damageMarks(roll)}`,
      }
    }
    case 'formula': {
      return {
        ...brief,
        badge: 'plain',
        total: shownTotal(roll, state),
        dice: breakdown(roll, state),
      }
    }
    case 'use': {
      // One taken with nothing to follow it by says only that it went (`unfollowed`).
      if (roll.wildShape && state?.status === 'done' && !state.unfollowed) {
        return wildShapeBrief(brief, roll.wildShape, state)
      }
      return { ...brief, badge: 'use' }
    }
    case 'ask': {
      return { ...brief, badge: 'ask' }
    }
    case 'gm': {
      return { ...brief, ...gmBadge(roll, state), dice: GM_WORDS, gm: true }
    }
  }
}

/**
 * Wild Shape made, from module 0.40.0, in brief: what the character is now, and what it gave, in
 * place of its way to the game.
 */
function wildShapeBrief(
  brief: Pick<RollBrief, 'label' | 'table' | 'accent'>,
  logged: NonNullable<LocalUse['wildShape']>,
  state: TableRollState,
): RollBrief {
  const told = wildShapeToast(
    madeOf(logged, state),
    state.wildShaped?.op === 'transform' ? state.wildShaped : undefined,
  )
  return {
    ...brief,
    label: told.title,
    ...(told.line && { dice: told.line }),
    table: undefined,
    badge: 'use',
  }
}

/**
 * The colour a roll's toast takes, the first that fits: the warning's for one not made at the
 * table; gold for a natural 20, a critical hit, or a critical hit's damage; ruby for a natural 1, a
 * miss, or a saving throw or check that failed; the damage colour for other damage; and the accent
 * for healing, and anything else, as the tray colours them.
 */
function accentOf(
  roll: LocalRoll,
  state: TableRollState | undefined,
  table: RollBrief['table'],
): RollBrief['accent'] {
  if (table?.tone === 'not') return 'warning'
  if (roll.kind === 'damage') {
    return DAMAGE_ACCENTS[damageBadge(roll.healing, roll.critical)]
  }
  // What the game made of it, where the player may see it.
  const seen = state?.status === 'done' && state.visible ? state : undefined
  if (roll.kind === 'gm') return gmAccent(roll, seen)
  if (roll.kind !== 'check') return 'primary'
  if (roll.natural === 20 || seen?.attack?.critical) return 'gold'
  if (roll.natural === 1 || missed(seen) || madeIt(roll, state) === false) {
    return 'ruby'
  }
  return 'primary'
}

/**
 * The colour a roll of the Gamemaster's as the character takes (#156), as one of the player's own
 * of its kind, by what the game made of it where the player may see it: gold for a critical, or a
 * critical hit's damage; ruby for a fumble, a miss or a save that failed; the damage colour for
 * other damage, never healing.
 */
function gmAccent(
  roll: LocalGmRoll,
  seen: TableRollState | undefined,
): RollBrief['accent'] {
  const shape = gmShape(roll)
  if (!seen || shape === 'use' || shape === 'ask') return 'primary'
  if (shape === 'damage') {
    return DAMAGE_ACCENTS[damageBadge(roll.healing, seen.critical)]
  }
  if (seen.d20 === 'critical' || seen.attack?.critical) return 'gold'
  if (seen.d20 === 'fumble' || missed(seen) || savedAt(seen) === false) {
    return 'ruby'
  }
  return 'primary'
}

/**
 * Whether a saving throw or check against a DC made it, as the tray says: at the table, as the game
 * says or by its total there, where the game made it and the player may see it; else by this roll,
 * where the game didn't make it, or it wasn't sent. Nothing while it's on its way, or hidden.
 */
function madeIt(roll: LocalCheck, state?: TableRollState): boolean | undefined {
  if (state?.status === 'done') {
    return state.visible ? savedAt(state, roll.dc) : undefined
  }
  if (roll.dc === undefined || (state && !NOT_MADE.has(state.status))) return
  // Nor by this roll where a die its effects add was skipped, which its total leaves out.
  if (roll.skipped) return
  return roll.total >= roll.dc
}

/**
 * A check's dice in a line, as the tray shows them but for the d20 that didn't count: such as
 * "d20 14 +3 · Advantage · DC 15 · Saved".
 */
function checkDice(roll: LocalCheck, state?: TableRollState): string {
  const here = savedHere(roll, state)
  return [
    `d20 ${roll.natural} ${formatModifier(roll.modifier)}`,
    ...roll.extras.map(
      ({ text, values }) =>
        ` ${text}${values.length > 0 ? ` (${values.join(', ')})` : ''}`,
    ),
    roll.advantage === 'adv' ? ' · Advantage' : '',
    roll.advantage === 'dis' ? ' · Disadvantage' : '',
    roll.natural === 20 ? ' · Natural 20' : '',
    roll.natural === 1 ? ' · Natural 1' : '',
    roll.dc === undefined ? '' : ` · DC ${roll.dc}`,
    here ? ` · ${here}` : '',
  ].join('')
}

/**
 * A roll's way to the game as the tray's status line says it, but for its icon, an area attack's
 * targets, and the hit dice sent one after another asking that the page be kept open. None for a
 * roll never sent; an ask never sent wasn't posted, as the tray says.
 * @param said - The roll's total, where it's said beside this already: then the game's isn't said
 *   again, unless it's another.
 */
export function tableLine(
  roll: LocalRoll,
  state: TableRollState | undefined,
  role: SeatRole,
  creature?: Creature,
  said?: number | string,
): RollBrief['table'] {
  if (roll.kind === 'ask') {
    return { tone: toneOf(state), text: askedWords(state, role, creature) }
  }
  if (roll.kind === 'gm') return gmLine(roll, state, role, creature)
  if (!state) return undefined
  const tone = toneOf(state)
  if (roll.kind === 'use') {
    return { tone, text: usedWords(roll, state, role, creature) }
  }
  const words = {
    doing: 'Rolling',
    done: madeAtTable(roll, state, role, said),
    not: notMadeAtTable(state, role),
  }
  return {
    tone,
    text: wayWords(state, role, words, reasonOf(state, role, creature)),
  }
}

/**
 * What the game made of a roll, as its total and what came of it; of a die thrown again (module
 * 0.44.0), what became of it in its roll (`againWords`); or that it's hidden. Its total isn't said
 * where it's `said` already.
 */
function madeAtTable(
  roll: LocalRoll,
  state: TableRollState,
  role: SeatRole,
  said?: number | string,
): string {
  if (!state.visible) return seatWords(role).hidden
  const again = againWords(roll)
  if (again) return again.made
  const outcome =
    roll.kind === 'check'
      ? outcomeOf(state, role, roll.dc, roll.verdict)
      : outcomeOf(state, role)
  const isSaid = said !== undefined && state.total === said
  const total = isSaid ? 'At the table' : `At the table: ${state.total ?? '?'}`
  return outcome ? `${total} · ${outcome}` : total
}
