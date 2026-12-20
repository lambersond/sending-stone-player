'use client'

import { ChipRow } from './chip-row'
import { Go } from './go'
import { SpendSwitch } from './spend-switch'
import { useAloneChoices } from './use-alone-choices'
import { alonePicked, ammunitionChips, modeChips, poolChips } from './utils'
import { useTableRole } from '@/hooks/use-table-api'
import { seatWords } from '@/utils/seat-words'
import type { Picked, Picking } from './types'
import type { SheetSpellSection } from '@/types/sending-stone'
import type { Ref } from 'react'

/**
 * Damage on its own's choices, from module 0.41.0 (round 0.41.0 §2.3, §2.4, §2.11.2): said first
 * where it goes and for whom to apply; the slots it may be rolled at, each with how many are left
 * while the switch spends one, an empty one then not to be chosen; the ammunition, likewise, and
 * the weapon's modes; then a switch to spend what its use would, named for what it spends as
 * picked, kept on this device for the character, on the first time; and Roll damage, or Roll
 * healing, which goes on with what was picked, the slot where the spell is cast with one, none
 * from module 0.62.0 for a held spell's later part. A screen reader hears what the switch spends
 * once a pick changes it, as its name changes out of focus.
 * @param first - What takes focus as it opens: its first row of chips' stop, the choice made or
 *   the first chip that can be chosen; or the switch where it shows none.
 */
export function AloneChoices({
  picking,
  spellbook,
  spendKey,
  first,
  onPick,
}: Readonly<{
  picking: Extract<Picking, { kind: 'alone' }>
  spellbook: SheetSpellSection[]
  spendKey: string
  first: Ref<HTMLElement>
  onPick: (picked: Picked) => void
}>) {
  const { healing } = picking
  const role = useTableRole()
  const { game } = seatWords(role)
  const {
    pools,
    ammunition,
    modes,
    picks,
    choose,
    on,
    label,
    said,
    slotSpent,
    ammoSpent,
    turn,
  } = useAloneChoices({ picking, spellbook, spendKey })
  const what = healing ? 'healing' : 'damage'
  // The first row of chips shown takes focus as it opens, at its stop: the choice made, or the
  // first chip that can be chosen; else the switch.
  const rows = [
    pools.length > 0 && 'pools',
    ammunition.length > 0 && 'ammunition',
    modes.length > 0 && 'modes',
  ].filter(Boolean)
  const focusOf = (row: string) => (row === rows[0] ? first : undefined)
  return (
    <div className='flex flex-col gap-4'>
      <p className='text-sm text-text-secondary'>
        Its {what} goes to {game} on its own, for{' '}
        {role === 'gm' ? 'you' : 'your Gamemaster'} to apply.
      </p>
      {pools.length > 0 && (
        <ChipRow
          label='At level'
          tall
          chips={poolChips(pools, slotSpent)}
          chosen={picks.slot ?? undefined}
          onChoose={slot => choose({ slot })}
          chosenRef={focusOf('pools')}
        />
      )}
      {ammunition.length > 0 && (
        <ChipRow
          label='Ammunition'
          tall
          chips={ammunitionChips(ammunition, ammoSpent)}
          chosen={picks.ammunition}
          onChoose={id => choose({ ammunition: id })}
          chosenRef={focusOf('ammunition')}
        />
      )}
      {modes.length > 0 && (
        <ChipRow
          label='Mode'
          tall
          chips={modeChips(modes)}
          chosen={picks.attackMode}
          onChoose={attackMode => choose({ attackMode })}
          chosenRef={focusOf('modes')}
        />
      )}
      {label && (
        <SpendSwitch
          ref={rows.length === 0 ? first : undefined}
          label={label}
          on={on}
          onChange={turn}
        />
      )}
      <p aria-live='polite' className='sr-only'>
        {said}
      </p>
      <Go
        label={healing ? 'Roll healing' : 'Roll damage'}
        onGo={() => onPick(alonePicked(picks, { modes, label, on }))}
      />
    </div>
  )
}
