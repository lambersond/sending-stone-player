import type { SheetSpellSection, SlotPool } from '@/types/sending-stone'

/**
 * The pools of spell slots the Actions tab's Spell slots box lists: each spellbook section with a
 * slot of its own, in the spellbook's order, as the Spells tab lists them, Pact Magic among them;
 * a level whose slots are all used is listed too, and one with none at all, or a section with no
 * slots, as cantrips or innate spells, is not.
 */
export function poolsOf(spellbook: SheetSpellSection[]): SlotPool[] {
  return spellbook.flatMap(({ id, label, slots }) =>
    slots && slots.max > 0
      ? [
          {
            id,
            label,
            level: slots.level ?? null,
            value: slots.value,
            max: slots.max,
          },
        ]
      : [],
  )
}
