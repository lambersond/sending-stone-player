import { useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { actionTitle, finishingOf, formOf, verbOf } from '../action-entry/utils'
import { laterRollOf, spellCastOf, startsAt } from '../kept-rolls/utils'
import { madeLast } from '../row-roll/utils'
import {
  asks,
  enchantPicks,
  summonPicks,
  transformPresets,
} from '../use-picker/utils'
import { useEndedReason } from './use-ended-reason'
import { alonePicked, pickedAttack, pressedPart, transformingOf } from './utils'
import {
  creatureWords,
  labelAt,
  placingOf,
  summonOf,
} from '@/features/sheet/utils/summons'
import { transformOf } from '@/features/sheet/utils/transforms'
import { castAtLevel, isItemCast } from '@/utils/casts'
import { sheetActions } from '@/utils/sheet-actions'
import type { PaneRoller, PaneTable } from './types'
import type { AlonePick } from '../action-entry/types'
import type { Picked, Picking } from '../use-picker/types'
import type { DamageModifiers } from '@/types/roll'
import type {
  CastIndex,
  FavoriteEntry,
  SheetAction,
} from '@/types/sending-stone'
import type { TableCombat, TableSheet } from '@/types/table'

/**
 * An attack or a use made at the table, while its player picks whom at, and with what (`picking`,
 * which the picker shows). One open as the pane's rolls lock, as a companion's that has gone,
 * closes: nothing it picks is made.
 */
export function usePicking({
  locked,
  lockedNow,
  table,
  roller: { roll, logUse },
  sheet,
  entries,
  itemCasts,
  combat,
  choosing = false,
  name,
}: Readonly<{
  locked: boolean
  lockedNow: RefObject<boolean>
  table: PaneTable
  roller: Pick<PaneRoller, 'roll' | 'logUse'>
  sheet: TableSheet
  entries: FavoriteEntry[]
  itemCasts: CastIndex
  combat?: TableCombat
  /**
   * Whether a summoning's creature may be chosen here, from module 0.58.0: at the character's own
   * pane, at its player's seat, where the game lists them.
   */
  choosing?: boolean
  /** The character's name, as the tray names them where a use is made at them, from 0.59.0. */
  name: string
}>) {
  const [picking, setPicking] = useState<Picking>()
  if (locked && picking) setPicking(undefined)
  // Damage on its own whose choices are being picked, from module 0.41.0: how it goes on once
  // they are, and the chip it was rolled from, which has focus back once the picker closes
  // without a pick, as it does once the picker's dialog has closed.
  const aloneGoing = useRef<AlonePick>(undefined)
  const returnTo = useRef<HTMLElement>(undefined)
  useEffect(() => {
    if (picking || !returnTo.current) return
    if (returnTo.current.isConnected) returnTo.current.focus()
    returnTo.current = undefined
  }, [picking])
  const [lastTarget, setLastTarget] = useState<string>()
  // The spell an attack or a use is of, and the slot it's cast with, kept with it as it's sent; and
  // the slot a roll its spell's row keeps starts at, the one the spell was cast with (item 192).
  const castWith = (action: SheetAction, slot?: string) =>
    spellCastOf(action, sheet.spells, itemCasts, madeLast(table.states), slot)
  const startOf = (action: SheetAction) =>
    startsAt(action, sheet.spells, madeLast(table.states))
  const whyEnded = useEndedReason(sheet)
  // An attack or a use opens the picker where there's anything to pick, saying whether it did:
  // nothing, for a held spell's pressed in a menu left open as the spell ended, which isn't made.
  const ask = (asking: Exclude<Picking, { kind: 'alone' }>) => {
    if (
      whyEnded(pressedPart(asking)) ||
      !asks(
        asking,
        combat,
        sheet.spells,
        itemCasts,
        table.selfTargets,
        choosing,
        table.asIsTargets,
      )
    ) {
      return false
    }
    setPicking({ ...asking, startAt: startOf(asking.action) })
    return true
  }
  const makeUse = (
    action: SheetAction,
    chose: Picked,
    modifiers?: DamageModifiers,
  ) => {
    if (!action.activity) return
    const picked = withPresets(action, chose)
    const used = logUse(
      actionTitle(action),
      verbOf(action) === 'Cast',
      isItemCast(action),
      placingFor(action, picked),
      // From module 0.58.0, what a use made as it is leaves to the Gamemaster, for the tray.
      finishingOf(action.activity),
      // From module 0.58.0, the creature its player chose, as many as it summons, for the tray;
      // and from module 0.61.0 the one creature a transformation used as it is turns into.
      creatureFor(action, picked) ?? formOf(action.activity),
      // From module 0.59.0, what a transformation with a choice transforms, and whom, for the tray.
      transformingOf(action.activity, picked, name),
    )
    // Not sent where it's a held spell's and the spell ended while they picked. It's told as a
    // later roll all the same, as it was when it was pressed, so no other row's line goes.
    const reason = whyEnded(pressedPart({ kind: 'use', action }))
    const later = reason
      ? { item: action.id, activity: action.activity.id }
      : laterRollOf(action, sheet.spells)
    // A combat that ended while they picked leaves no one to target; its user, as Self, is still
    // its user, where the game makes a use at them as asked.
    const self =
      picked.self === true ||
      (!combat &&
        table.selfTargets &&
        picked.targets.some(({ side }) => side === 'me'))
    table.sendUse(
      used,
      {
        kind: 'use',
        item: action.id,
        activity: action.activity.id,
        targets: combat
          ? picked.targets.map(({ id }) => ({
              combatId: combat.id,
              combatantId: id,
            }))
          : [],
        ...(self && { self: true as const }),
        slot: picked.slot,
        ...(action.heldAt && { held: true as const }),
        ...(picked.enchant && { enchant: picked.enchant }),
        ...(picked.summon && { summon: picked.summon }),
        ...(picked.transform && { transform: picked.transform }),
      },
      modifiers,
      { later, cast: castWith(action, picked.slot), reason },
    )
  }
  // An enchant activity used without asking is used as dnd5e would use it, in the first way it
  // may enchant; and from module 0.54.0 a summon activity cast without asking, as dnd5e's dialog
  // presets it, its first creature at the level it's cast at; and from module 0.59.0 a
  // transformation with a choice, in the first way it offers there.
  const withPresets = (action: SheetAction, chose: Picked): Picked => {
    const type = action.activity?.type
    if (type === 'enchant' && !chose.enchant) {
      return { ...chose, ...enchantPicks(action, sheet.spells, itemCasts) }
    }
    if (type === 'summon' && !chose.summon) {
      return { ...chose, ...summonPicks(action, sheet.spells, itemCasts) }
    }
    if (transformOf(action.activity) && !chose.transform) {
      return { ...chose, ...transformPresets(action, sheet.spells, itemCasts) }
    }
    return chose
  }
  // Whether what a summoning casts is one creature, or more, for the tray, from module 0.54.0.
  const placingFor = (action: SheetAction, picked: Picked) => {
    const profile = summonOf(action.activity)?.profiles.find(
      ({ id }) => id === picked.summon?.profile,
    )
    const level = castAtLevel(action, sheet.spells, picked.slot, itemCasts)
    return profile && placingOf(profile, level)
  }
  // The creature its player chose for a summoning, as many as it summons there: "2 × Wolf".
  const creatureFor = (action: SheetAction, picked: Picked) => {
    const profile = summonOf(action.activity)?.profiles.find(
      ({ id }) => id === picked.summon?.profile,
    )
    if (!profile || !picked.creature || !picked.summon?.creature) return
    const level = castAtLevel(action, sheet.spells, picked.slot, itemCasts)
    return creatureWords(picked.creature, labelAt(profile, level).count)
  }
  // Damage on its own's choices, from module 0.41.0, where the game takes them: picked first where
  // there's anything to ask, as an attack's or a use's are, else it goes on at once.
  const pickAlone = (pick: AlonePick) => {
    if (lockedNow.current) return
    const asking: Picking = {
      kind: 'alone',
      action: pick.action,
      healing: pick.healing,
      choice: pick.choice,
      startAt: startOf(pick.action),
      ...(pick.free && { free: true as const }),
    }
    if (!asks(asking, combat, sheet.spells)) {
      pick.onPicked({}, { action: pick.action, spells: sheet.spells })
      return
    }
    aloneGoing.current = pick
    setPicking(asking)
  }
  // Damage on its own's row as the sheet has it now, from module 0.41.0: the page's next poll may
  // change it while its player picks, as a slot the Gamemaster gives brings the plan of that level,
  // so the picker draws its chips from the row as it is now, and what's picked is rolled from that
  // row. Where the sheet lists it more than once, the listing it was tapped on, by its name; as it
  // was, where the sheet no longer plans it.
  const aloneRow = useMemo(() => {
    if (picking?.kind !== 'alone') return
    const { action } = picking
    const activity = action.attackId ?? action.activity?.id
    const listed = sheetActions(sheet, entries).filter(
      each =>
        each.id === action.id &&
        (each.attackId ?? each.activity?.id) === activity &&
        !!each.tableDamage,
    )
    return (
      listed.find(
        each =>
          each.name === action.name &&
          each.activityName === action.activityName,
      ) ??
      listed[0] ??
      action
    )
  }, [picking, sheet, entries])
  const shownPicking: Picking | undefined =
    picking?.kind === 'alone' && aloneRow
      ? { ...picking, action: aloneRow }
      : picking
  const closePicker = () => {
    returnTo.current = aloneGoing.current?.anchor
    aloneGoing.current = undefined
    setPicking(undefined)
  }
  const pick = (picked: Picked) => {
    const asked = shownPicking
    const going = aloneGoing.current
    aloneGoing.current = undefined
    setPicking(undefined)
    // Nothing picked at a pane whose rolls have locked since is made (module 0.36.0).
    if (lockedNow.current) return
    if (asked?.kind === 'alone') {
      going?.onPicked(alonePicked(picked), {
        action: asked.action,
        spells: sheet.spells,
      })
      return
    }
    if (asked?.kind === 'use') {
      makeUse(asked.action, picked, asked.modifiers)
      return
    }
    const source = asked?.request.source
    if (!asked || source?.kind !== 'attack') return
    const area = !!table.areas && !!asked.action.attackArea
    const [combatant] = picked.targets
    if (!area && combatant) setLastTarget(combatant.id)
    void roll({
      ...pickedAttack(asked, source, picked, combat, area),
      cast: castWith(asked.action, picked.slot),
    })
  }
  return {
    picking: shownPicking,
    castWith,
    ask,
    makeUse,
    pickAlone,
    closePicker,
    pick,
    lastTarget,
  }
}
