'use client'

import clsx from 'clsx'
import { RollButton } from '@/features/rolling/components/roll-button/roll-button'
import { ROLL_HOVERS, ROLL_TINTS } from '@/features/rolling/constants'
import { formatModifier } from '@/utils/format-modifier'
import type { RollActions } from '@/features/rolling/types'
import type { RollSource } from '@/types/roll'

/** An attack's bonus, as a button that rolls it, or offers advantage and the like. */
export function AttackChip({
  name,
  toHit,
  d20,
  source,
}: Readonly<{
  name: string
  toHit: number
  d20: RollActions
  source?: RollSource
}>) {
  return (
    <RollButton
      target={{ label: `${name} attack`, modifier: toHit, mode: 0, source }}
      {...d20}
      label={`${name} attack, ${formatModifier(toHit)}`}
      className={clsx(
        'shrink-0 rounded-lg px-2 py-1 text-sm font-bold tabular-nums',
        ROLL_TINTS.attack,
        ROLL_HOVERS.attack,
      )}
    >
      {formatModifier(toHit)}
    </RollButton>
  )
}
