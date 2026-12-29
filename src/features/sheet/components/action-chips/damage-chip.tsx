'use client'

import clsx from 'clsx'
import { RollButton } from '@/features/rolling/components/roll-button/roll-button'
import { ROLL_HOVERS, ROLL_TINTS } from '@/features/rolling/constants'
import { NO_SLOTS_LEFT } from '@/features/sheet/constants'
import type {
  DamageActions,
  DamageTarget,
  UsePress,
} from '../action-entry/types'

/**
 * The damage or healing an action rolls, as a button that rolls it, which a right-click or
 * long-press offers other ways to roll: as a critical hit's, at its highest, or changed. A formula
 * the app can't read is shown, but not rolled. While the Gamemaster's game takes the spell or
 * feature it's of, it uses it there, and its damage or healing follows; its menu then uses it
 * with its damage changed; or while a use of it still owes that, both roll it. Where it will go to
 * the table on its own, from module 0.36.0, it looks the same, but its name says so; and that it's
 * a held spell's own rolled again, where it is (`again`). From item 139, a concentration spell's is
 * greyed, doing nothing, where "Turn off Cast with no slots left" greys its Cast, no attack or use
 * of it still owes any and the character no longer concentrates on it (`turnedOff`).
 */
export function DamageChip({
  name,
  formula,
  healing,
  target,
  damage,
  onUse,
  asksKind = false,
  verb,
  turnedOff = false,
  again = false,
}: Readonly<{
  name: string
  formula: string
  healing: boolean
  target: DamageTarget | undefined
  damage: DamageActions
  onUse?: UsePress
  /** Whether using it asks first which kind of damage a use of it still owes (item 204). */
  asksKind?: boolean
  /** What using it is called, such as "Cast" for a spell; none while its damage is owed. */
  verb?: string
  /** Whether the switch greys it, its spell no longer held (item 139). */
  turnedOff?: boolean
  /** Whether it rolls a held spell's own again, from beneath its row (item 192). */
  again?: boolean
}>) {
  const kind = healing ? 'healing' : 'damage'
  const chip = clsx(
    'max-w-36 shrink-0 truncate rounded-lg px-2 py-1 text-sm font-semibold tabular-nums',
    ROLL_TINTS[kind],
  )
  const alone = !!target && damage.goesAlone(target)
  const label = `${name} ${kind}${again ? ' again' : ''}, ${formula}${alone ? ', goes to the table on its own' : ''}`
  const hover = ROLL_HOVERS[kind]
  if (turnedOff) {
    return (
      <button
        type='button'
        aria-label={label}
        aria-disabled
        title={NO_SLOTS_LEFT}
        className={clsx(chip, 'cursor-not-allowed opacity-50')}
      >
        {formula}
      </button>
    )
  }
  if (onUse && target) {
    return (
      <RollButton
        target={target}
        onRoll={(_at, anchor) => onUse(anchor)}
        onMenu={(anchor, at, point) =>
          damage.onMenu(anchor, at, point, {
            verb,
            onUse: modifiers => onUse(anchor, modifiers),
          })
        }
        label={label}
        className={clsx(chip, hover)}
      >
        {formula}
      </RollButton>
    )
  }
  if (onUse) {
    return (
      <button
        type='button'
        aria-label={label}
        aria-haspopup={asksKind ? 'menu' : undefined}
        title={formula}
        onClick={({ currentTarget }) => onUse(currentTarget)}
        className={clsx(chip, hover)}
      >
        {formula}
      </button>
    )
  }
  if (!target) {
    return (
      <span className={chip} title={formula}>
        {formula}
      </span>
    )
  }
  return (
    <RollButton
      target={target}
      onRoll={damage.onRoll}
      onMenu={damage.onMenu}
      label={label}
      className={clsx(chip, hover)}
    >
      {formula}
    </RollButton>
  )
}
