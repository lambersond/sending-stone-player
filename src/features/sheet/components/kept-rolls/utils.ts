import { joinParts } from '../../utils/join-parts'
import {
  againTarget,
  spellCopyOf,
  usedFromApp,
  viewOf,
} from '../action-entry/utils'
import { asks, defaultSlot } from '../use-picker/utils'
import { damageDue } from '@/features/rolling/utils/damage-due'
import { slotPools } from '@/utils/action-groups'
import { onItsWay } from '@/utils/lifecycle'
import type { AgainRoll, KeptRoll, RowKept } from './types'
import type {
  ActionRows,
  DamageTarget,
  OtherActivity,
} from '../action-entry/types'
import type { RowRolls } from '../row-roll/types'
import type { AttackSource, SpellCast } from '@/types/roll'
import type {
  CastIndex,
  SheetAction,
  SheetActivity,
  SheetConcentrationEffect,
  SheetSpellSection,
} from '@/types/sending-stone'

/*
 * A spell's later rolls (ROADMAP item 192): what it rolls once it's cast, such as Hex's damage on
 * each hit, and those its row keeps beneath it while the spell lasts. Each is told by what the
 * sheet says of its activities, never by a spell's name, so that homebrew's and another book's are
 * told as dnd5e's are.
 */

/** The most rolls a spell keeps. */
const MOST_KEPT = 2

/** What the rule reads of what every row needs. */
type Rows = Pick<ActionRows, 'spellbook' | 'casts' | 'held' | 'use' | 'damage'>

/** What it reads of the pane's rolls. */
type Rolls = Pick<RowRolls, 'last' | 'made' | 'takesDamage' | 'closed'>

/** A roll a spell keeps, whichever of its rows draws it: its key there, and what it throws. */
type SpellRoll = { key: string; throws: string; again?: AgainRoll }

/**
 * A later roll as it's pressed, its item and activity, wherever its row is, read in the whole of
 * its spell; nothing for any other use, one that casts its spell among them. Asked as it's pressed,
 * as the sheet can't say it after: Wall of Fire's Create Ring casts the spell when it's pressed,
 * and is a free roll once the spell is held.
 */
export function laterRollOf(
  { id, activity }: SheetAction,
  spellbook: SheetSpellSection[],
): AttackSource | undefined {
  const spell = spellCopyOf(id, spellbook)
  const later =
    spell &&
    laterRollsOf(spell, spellbook).find(each => each.id === activity?.id)
  return later && { item: id, activity: later.id }
}

/**
 * A spell's later rolls: its activities after the first that roll something and spend nothing more.
 * No slot: one says it spends none, or its spell takes none, as a cantrip; but of the copy of a
 * spell an item casts, whose activities cast it from the item again, only where it says so. No use,
 * charge or Hit Die either, nor a cost the sheet can't count. One used through another, such as a
 * free casting, is a way to cast the spell, never a later roll.
 */
function laterRollsOf(
  spell: SheetAction,
  spellbook: SheetSpellSection[],
): SheetActivity[] {
  const slotless = !spell.castFrom && !slotPools(spell, spellbook)
  return (spell.activities ?? []).slice(1).filter(activity => {
    const { consumesSlot, forward, activity: use, tableDamage } = activity
    const spends =
      use?.spends?.some(({ amount }) => amount !== 0) ||
      !!tableDamage?.spends?.length
    const free = (slotless || consumesSlot === false) && !spends
    return free && !forward && rollsSomething(activity)
  })
}

/** Does an activity roll what the app can make: an attack, damage, healing or a formula? */
function rollsSomething(activity: SheetActivity): boolean {
  return (
    usedFromApp(activity) &&
    (activity.toHit !== null ||
      activity.damage.length > 0 ||
      !!activity.rollFormula)
  )
}

/**
 * The rolls a row keeps beneath it, there with the row still closed and ready to make again for
 * nothing, and the rest of its other activities. They're worked out from the whole of each spell
 * the row is of, its own or its item's, and it keeps those it has: on the Actions tab a spell has a
 * row for each kind of action it takes, and its own damage is rolled again from the one that casts
 * it.
 * @param action - The row, as it's shown.
 * @param others - Its other activities (`otherActivities`).
 */
export function keptRolls(
  action: SheetAction,
  others: OtherActivity[],
  rows: Rows,
  rolls: Rolls,
): RowKept {
  const kept = spellIdsOf(action, others)
    .filter(id => lasts(id, rows, rolls))
    .flatMap((id): KeptRoll[] => {
      const spell = spellCopyOf(id, rows.spellbook)
      if (!spell) return []
      const first = { item: id, activity: spell.activity?.id }
      if (firstRollDue(first, rolls)) return []
      const casts = rowCasts(action, others, first)
      return keptOf(spell, action, rows).flatMap(
        ({ key, again }): KeptRoll[] => {
          if (!again) return others.filter(other => other.key === key)
          return casts ? [again] : []
        },
      )
    })
  const drawn = new Set(kept.map(({ key }) => key))
  return { kept, rest: others.filter(({ key }) => !drawn.has(key)) }
}

/**
 * The spells a row is of, by their ids: its own, for a spell's, and the copy of each its item
 * casts, whichever of its activities does.
 */
function spellIdsOf(
  action: SheetAction,
  others: readonly OtherActivity[],
): string[] {
  const casts = [action, ...others.map(({ activity }) => activity)]
  return [
    ...(action.type === 'spell' ? [action.id] : []),
    ...new Set(casts.flatMap(({ spellId }) => spellId ?? [])),
  ]
}

/**
 * Does a row cast this spell: its own, where the row is led by the activity that casts it, its
 * first; or one of its item's, whatever the row leads with?
 * @param spell - Its id, or its copy's, and its first activity's.
 */
export function rowCasts(
  action: SheetAction,
  others: readonly OtherActivity[],
  { item, activity }: { item: string; activity?: string },
): boolean {
  return action.id === item
    ? action.activity?.id === activity
    : spellIdsOf(action, others).includes(item)
}

/**
 * Does a spell last: the character concentrates on it, as the sheet says now, or nothing else has
 * been used from this page since it was? One that takes concentration keeps nothing without it
 * (`keptOf`).
 */
function lasts(id: string, { held }: Rows, { made }: Rolls): boolean {
  return !!held?.has(id) || made?.spell === id
}

/**
 * Has a spell this page cast last still to make its first roll: its use on its way to the game, or
 * the roll that follows it owed, on its way, or its dice in the air? The sheet may say the spell is
 * held before, and a second tap on Roll damage must never meet a kept roll come in under it. Once
 * its player has closed its line, nothing of it is waited for: Moonbeam is often cast on nobody,
 * and its damage wanted a turn later.
 * @param first - The spell, and its first activity, which casts it even where it's said to spend no
 *   slot, as a homebrew spell's may be.
 */
function firstRollDue(
  { item, activity }: { item: string; activity?: string },
  { last, takesDamage, closed }: Rolls,
): boolean {
  if (last?.use.kind !== 'use' || last.state.cast?.spell !== item) return false
  const { use, state, after } = last
  const casts = use.spell || state.source?.activity === activity
  if (!casts || closed.has(use.id)) return false
  const rolls = !!takesDamage || damageDue(use, state)
  return (
    onItsWay(state) ||
    (!!state.damage && !state.damaged && rolls) ||
    (!!after && (!after.damage || onItsWay(after.state)))
  )
}

/**
 * What a spell that lasts keeps, two at most: the later rolls that are free by its own data,
 * whether it's held or not; or where a held one has none of those, its own damage or healing again,
 * then the rolls that are free only while it's held, as another way to cast it is.
 * @param row - The row they're for, the spell's or its item's.
 */
function keptOf(spell: SheetAction, row: SheetAction, rows: Rows): SpellRoll[] {
  const held = rows.held?.get(spell.id)
  if (!held && spell.concentration) return []
  const own = ownRollsOf(spell, rows.spellbook, held)
  if (!held || own.length > 0) return own
  const again = againOf(spell, row, rows)
  const later = laterRollsOf(spell, rows.spellbook).map(each =>
    rollOf(spell, each),
  )
  const rolls = unlike(again ? [again, ...later] : later)
  // Where the row's number rolls the same already, neither it nor what repeats it is kept.
  const first = again && numberRolls(again, spell, row, rows) ? 1 : 0
  return rolls.slice(first, first + MOST_KEPT)
}

/** A spell's later rolls that are free by its own data, whether it's held or not, two at most. */
function ownRollsOf(
  spell: SheetAction,
  spellbook: SheetSpellSection[],
  held?: SheetConcentrationEffect,
): SpellRoll[] {
  return unlike(
    laterRollsOf(spell, spellbook)
      .filter(activity => !heldOnly(activity, held))
      .map(activity => rollOf(spell, activity)),
  ).slice(0, MOST_KEPT)
}

/**
 * Is an activity free only as its spell is held, and a way to cast it otherwise? From module 0.63.0
 * the sheet says which; before, any it marks as used at the level held may be.
 */
function heldOnly(
  { id, heldAt }: SheetActivity,
  held?: SheetConcentrationEffect,
): boolean {
  return held?.spendsSlot ? held.spendsSlot.includes(id) : !!heldAt
}

/** One of a spell's activities as a roll it keeps, by the key it has in a row. */
function rollOf(
  { id }: SheetAction,
  { id: activity, damage, rollFormula, toHit }: SheetActivity,
): SpellRoll {
  const formula = damage.map(part => part.formula).join(' + ')
  return {
    key: `${id}:${activity}`,
    throws: throwsOf(formula || (rollFormula?.formula ?? ''), damage, toHit),
  }
}

/** What a roll throws, as two are told to be the same: its dice and kinds, and its attack's. */
function throwsOf(
  formula: string,
  parts: readonly { type: string | null }[],
  toHit: number | null = null,
): string {
  return JSON.stringify([formula, parts.map(({ type }) => type), toHit])
}

/** Rolls, with each that throws the same as one before it left out. */
function unlike(rolls: SpellRoll[]): SpellRoll[] {
  const thrown = rolls.map(({ throws }) => throws)
  return rolls.filter(({ throws }, index) => thrown.indexOf(throws) === index)
}

/**
 * A held spell's own damage or healing to roll again, as this row calls it: where its first
 * activity deals it and isn't an attack, whatever the row leads with. None the game can't make on
 * its own, as before module 0.36.0, or before 0.63.0 a number alone; and none of one its item casts
 * at a choice of levels, as the sheet doesn't say which it's held at.
 */
function againOf(
  spell: SheetAction,
  row: SheetAction,
  rows: Rows,
): (SpellRoll & { again: AgainRoll }) | undefined {
  const { spellbook, casts } = rows
  const target = againTarget(spell, rows)
  const levels = casts.get(spell.id)?.levels ?? []
  if (!target?.alone || spell.toHit !== null || levels.length > 0) {
    return undefined
  }
  const key = `${spell.id}:again`
  return {
    key,
    throws: throwsOf(target.formula, target.parts),
    again: {
      key,
      name: againName(target, row.id === spell.id),
      detail: joinParts(
        viewOf(spell, { spellbook }).types.join(', '),
        slotPools(spell, spellbook) ? 'no slot spent' : 'nothing spent',
      ),
      spell: spell.name,
      target: { ...target, alone: { ...target.alone, again: true } },
    },
  }
}

/**
 * What a held spell's own damage or healing rolled again is called, by its button and by the row's
 * line: "Damage again"; or in its item's row, by the spell too, as its other activities there are,
 * "Wall of Fire (Damage again)".
 * @param roll - What it is as it's rolled, such as "Wall of Fire damage".
 * @param own - Whether the row is the spell's own.
 */
export function againName(
  { label, healing }: Pick<DamageTarget, 'label' | 'healing'>,
  own: boolean,
): string {
  const again = healing ? 'Healing again' : 'Damage again'
  return own ? again : `${label.replace(/ (damage|healing)$/, '')} (${again})`
}

/**
 * Does the number beside a row roll a held spell's own dice already, with nothing cast, spent or
 * asked? As where this device sends no rolls, for one held at its own level.
 */
function numberRolls(
  { throws }: SpellRoll,
  spell: SheetAction,
  row: SheetAction,
  rows: Rows,
): boolean {
  const action = row.id === spell.id ? spell : row
  const { target, uses, healing } = viewOf(action, rows)
  if (!target || uses.damage) return false
  if (throwsOf(target.formula, target.parts) !== throws) return false
  const { alone } = target
  if (!alone?.plan?.choices || !rows.damage.goesAlone(target)) return true
  const { free } = alone
  return !asks(
    { kind: 'alone', action, healing, choice: {}, ...(free && { free }) },
    undefined,
    rows.spellbook,
  )
}

/**
 * The spell an attack or a use is of, kept with it as it's sent, and the slot it's cast with: the
 * one chosen, or else the one the game takes, as the picker presets it. One used once its spell is
 * cast is at the slot that was, where the spell was used last from this page. None for anything but
 * a spell.
 * @param made - The spell used last from this page, as the game has made it (`madeLast`).
 * @param chosen - The slot its player chose, or an item's level.
 */
export function spellCastOf(
  action: SheetAction,
  spellbook: SheetSpellSection[],
  casts: CastIndex,
  made?: SpellCast,
  chosen?: string,
): SpellCast | undefined {
  const spell = action.type === 'spell' ? action.id : action.spellId
  if (!spell) return undefined
  // A free casting, through another activity, spends no slot, but casts it all the same.
  if (action.consumesSlot === false && !action.forward) {
    return made?.spell === spell ? made : { spell }
  }
  const slot = chosen ?? defaultSlot(action, spellbook, casts)
  return { spell, ...(slot && { slot }) }
}

/**
 * The slot one of the rolls a spell with no concentration keeps starts at, where its level's asked:
 * the one the spell was cast with from this page, so that Ice Knife's burst starts at the level of
 * its attack. None for any other roll, which starts as ever; a held spell's is at the level held.
 * @param made - The spell used last from this page, as the game has made it (`madeLast`).
 */
export function startsAt(
  { id, activity, attackId }: SheetAction,
  spellbook: SheetSpellSection[],
  made: SpellCast | undefined,
): string | undefined {
  const spell = spellCopyOf(id, spellbook)
  if (!spell || spell.concentration || made?.spell !== id) return undefined
  const key = `${id}:${attackId ?? activity?.id}`
  return ownRollsOf(spell, spellbook).some(roll => roll.key === key)
    ? made.slot
    : undefined
}
