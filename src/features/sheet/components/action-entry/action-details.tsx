'use client'

import { Facts } from '../action-info/facts'
import { castAs, spellFacts } from '../action-info/utils'
import { EnchantmentList } from '../enchantments/enchantment-list'
import { SheetText } from '../sheet-text/sheet-text'
import { describedRow } from './described-row'
import { metaOf, originOf, viewOf } from './utils'
import { itemSpellOf } from '@/utils/sheet-actions'
import type { ActionRows, EntryLook } from './types'
import type { UsesSpending } from '../action-info/types'
import type { SheetAction } from '@/types/sending-stone'

/**
 * All there is to know of an action once it's open: what it is, its facts, its description, whose
 * dice do as its row's number does where they're the same (ROADMAP item 191). An item listed for a
 * spell it casts opens to the spell: in full, as the Spells tab has it, where it lists it under the
 * item.
 */
export function ActionDetails({
  action,
  view,
  rows,
  look = {},
  spending,
}: Readonly<{
  action: SheetAction
  /** As its row shows it. */
  view: ReturnType<typeof viewOf>
  rows: ActionRows
  look?: EntryLook
  /** Where its row's count is folded away in a narrow list, how its uses are spent from here. */
  spending?: UsesSpending
}>) {
  const { cast } = action
  const spell = cast?.text
    ? itemSpellOf(rows.spellbook, action.id, {
        name:
          action.activityName ?? action.activities?.[0]?.name ?? action.name,
        text: cast.text,
        casts: true,
        resolved: true,
      })
    : undefined
  const meta = look.meta ?? metaOf(action, spell)
  const text = cast?.text ?? action.text
  return (
    <>
      {meta && <p className='text-xs text-text-secondary'>{meta}</p>}
      {look.lead}
      <Facts
        action={spell ? castAs(action, spell) : action}
        uses={look.uses}
        pools={view.pools}
        spending={spending}
        casting={!!spell}
        more={[
          ...(spell ? spellFacts(spell, cast) : []),
          ...(look.facts ?? []),
        ]}
      />
      <EnchantmentList
        item={action.id}
        itemName={action.name}
        enchantments={action.enchantments}
      />
      {look.moves}
      {text && (
        <SheetText
          characterId={rows.characterId}
          hash={text}
          origin={{
            ...originOf(action, spell),
            row: describedRow(action, view, rows),
          }}
        />
      )}
    </>
  )
}
