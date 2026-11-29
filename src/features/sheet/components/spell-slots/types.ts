import type { SpellSlotPool } from '@/features/sheet/utils/types'
import type { SpellSlotOp } from '@/types/sending-stone'

/** What a dot's confirm was opened to do, as the dots showed the pool when it was tapped. */
export type Asked = {
  pool: SpellSlotPool
  op: SpellSlotOp
  from: number
  max: number
}

/**
 * Which side the lines of a pool's dots keep to where they wrap: the start, as on the Spells tab's
 * headings and a spell-slots favorite; or the end, as in the Actions tab's Spell slots, whose
 * counts stand in one column at the right of their rows (v0.55).
 */
export type DotsAlign = 'start' | 'end'
