import { createHash } from 'node:crypto'
import { rollStatus } from '@/utils/requests/status'
import { toGmRollView } from '@/utils/requests/views'
import type { RollStatus } from '@/types/roll'
import type { TableView } from '@/types/table'
import type { HeldRollRequest } from '@/utils/requests/types'

// The rolls the campaign's Gamemaster made as a player's character (#156) that its player is shown,
// beside their own, and what tells them apart (src/db/table.ts, src/db/companions.ts). Server-side:
// the key is a node:crypto digest.

/** Where one of the Gamemaster's rolls has ended. One lost hasn't: its answer may still come. */
const ENDED: ReadonlySet<RollStatus> = new Set(['done', 'failed', 'expired'])

/**
 * What changes whenever any of the Gamemaster's rolls a player is shown does: its status, as time
 * moves it too, or what the game said of it. None once each has ended, as for no rolls: what may
 * still come of them, a late answer or another roll, moves the campaign's version by itself
 * (`recordCommandResult`, `holdCommand`), so there's nothing left that only this would tell.
 */
export function gmRollsKey(
  rolls: (Pick<HeldRollRequest, 'id' | 'status' | 'createdAt' | 'claimedAt'> & {
    completedAt: Date | null
  })[],
  now: number,
): string | undefined {
  if (rolls.every(roll => ENDED.has(rollStatus(roll, now)))) return undefined
  const states = rolls.map(
    roll =>
      `${roll.id}:${rollStatus(roll, now)}:${roll.completedAt?.getTime() ?? ''}`,
  )
  return createHash('sha256')
    .update(states.join(','))
    .digest('base64url')
    .slice(0, 16)
}

/**
 * The Gamemaster's rolls as the character its player is shown (#156), with what tells them
 * apart until each has ended.
 * @param made - The Gamemaster's rolls as the character, newest first, as kept.
 * @param heals - The attacks and uses their damage follows that the game said healing follows.
 */
export function gmRollParts(
  made: (HeldRollRequest & {
    label: string | null
    useId: string | null
    completedAt: Date | null
  })[],
  heals: ReadonlySet<string>,
  now: number,
): Pick<TableView, 'gmRolls' | 'gmRollsKey'> {
  if (made.length === 0) return {}
  const key = gmRollsKey(made, now)
  return {
    gmRolls: made.map(roll =>
      toGmRollView(roll, now, !!roll.useId && heals.has(roll.useId)),
    ),
    ...(key && { gmRollsKey: key }),
  }
}
