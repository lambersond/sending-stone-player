import { usedFromApp } from '../action-entry/utils'
import { slotPools } from '@/utils/action-groups'
import { spellAction } from '@/utils/sheet-actions'
import type { AttackSource } from '@/types/roll'
import type {
  SheetAction,
  SheetActivity,
  SheetSpellSection,
} from '@/types/sending-stone'

/*
 * A spell's later rolls (ROADMAP item 192): what it rolls once it's cast, such as Hex's damage on
 * each hit. Each is told by what the sheet says of its activities, never by a spell's name, so that
 * homebrew's and another book's are told as dnd5e's are.
 */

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
  const listed = spellbook
    .flatMap(section => section.spells)
    .find(each => each.id === id)
  const spell = listed && spellAction(listed)
  if (!spell) return undefined
  const later = spell.activities
    ?.slice(1)
    .find(each => each.id === activity?.id)
  return later && isLaterRoll(later, spell, spellbook)
    ? { item: id, activity: later.id }
    : undefined
}

/**
 * Is an activity after a spell's first a later roll: one that rolls something, and spends nothing
 * more? No slot: it says it spends none, or its spell takes none, as a cantrip; but the copy of a
 * spell an item casts, whose activities cast it from the item again, only where it says so. No use,
 * charge or Hit Die either, nor a cost the sheet can't count. One used through another, such as a
 * free casting, is a way to cast the spell, never a later roll.
 */
function isLaterRoll(
  activity: SheetActivity,
  spell: SheetAction,
  spellbook: SheetSpellSection[],
): boolean {
  if (!rollsSomething(activity) || activity.forward) return false
  const noSlot =
    activity.consumesSlot === false ||
    (!spell.castFrom && !slotPools(spell, spellbook))
  const spends =
    activity.activity?.spends?.some(({ amount }) => amount !== 0) ||
    !!activity.tableDamage?.spends?.length
  return noSlot && !spends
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
