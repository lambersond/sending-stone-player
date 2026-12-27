'use client'

import clsx from 'clsx'
import { useDescriptionActions } from '../description-actions/use-description-actions'
import { NO_SLOTS_LEFT } from '@/features/sheet/constants'
import { abilityAbbreviation, gameNames } from '@/utils/game-names'
import type { UsePress } from '../action-entry/types'
import type { SheetAction } from '@/types/sending-stone'

/**
 * The saving throw an action calls for, such as DEX 14, by the sheet's abbreviation of its ability,
 * as its grid shows it, such as SAG in French; while the Gamemaster's game takes spells and
 * features, a button that uses it there, calling for it; from item 139 greyed, doing nothing,
 * where "Turn off Cast with no slots left" greys it (`turnedOff`).
 */
export function SaveChip({
  name,
  save,
  onUse,
  asksKind = false,
  turnedOff = false,
}: Readonly<{
  name: string
  save: NonNullable<SheetAction['save']>
  onUse?: UsePress
  /** Whether using it asks first which kind of damage a use of it still owes (item 204). */
  asksKind?: boolean
  /** Whether the switch greys it, no spell slot being left for it (item 139). */
  turnedOff?: boolean
}>) {
  const chip =
    'shrink-0 rounded-lg border border-border px-2 py-1 text-xs font-semibold whitespace-nowrap tabular-nums'
  const ability = abilityAbbreviation(
    gameNames(useDescriptionActions()),
    save.ability,
  )
  const title = `${ability.toUpperCase()} saving throw`
  const content = (
    <>
      <span className='text-text-secondary uppercase'>{ability}</span>
      {save.dc !== null && ` ${save.dc}`}
    </>
  )
  if (onUse || turnedOff) {
    return (
      <button
        type='button'
        aria-label={`${name}, ${title}${save.dc === null ? '' : ` DC ${save.dc}`}`}
        aria-haspopup={asksKind ? 'menu' : undefined}
        aria-disabled={turnedOff || undefined}
        title={turnedOff ? NO_SLOTS_LEFT : title}
        onClick={({ currentTarget }) => {
          if (!turnedOff) onUse?.(currentTarget)
        }}
        className={clsx(
          chip,
          'transition-colors hover:bg-primary/5 aria-disabled:cursor-not-allowed aria-disabled:opacity-50 aria-disabled:hover:bg-transparent',
        )}
      >
        {content}
      </button>
    )
  }
  return (
    <span className={chip} title={title}>
      {content}
    </span>
  )
}
