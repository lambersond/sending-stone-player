import { sameCounter } from '@/utils/requests/status'
import type { SheetCounter, SheetSpend, SheetUses } from '@/types/sending-stone'

/**
 * Does using an activity spend this counter too, as the module says what it spends? Not where it
 * costs none, or gives some back, as Staff of the Magi's Spell Absorption does the staff's charges,
 * which dnd5e uses however many are left; a formula's cost, which the sheet can't work out, is
 * taken as one.
 * @param spends - What the activity spends, as its `activity.spends` has it.
 */
export function spendsToo(
  spends: SheetSpend[] | undefined,
  counter: SheetCounter | undefined,
): boolean {
  return !!spends?.some(
    ({ counter: spent, amount }) =>
      (amount === null || amount > 0) && sameCounter(spent, counter),
  )
}

/**
 * What the uses button is called, by what its popover does: "Spend Sorcery Points", "Restore Wild
 * Shape" (module 0.58.0) where none is left to spend, or "Spend or restore Wild Shape" where both
 * can be done; then how many are left, ": 1 of 2 left".
 */
export function usesButtonName(
  name: string,
  uses: Pick<SheetUses, 'value' | 'max'>,
  can: { spend: boolean; restore: boolean },
): string {
  let doing = 'Spend or restore'
  if (!can.restore) doing = 'Spend'
  else if (!can.spend) doing = 'Restore'
  return `${doing} ${name}: ${uses.value} of ${uses.max} left`
}
