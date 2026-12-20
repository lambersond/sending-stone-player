import { useState } from 'react'
import { verbOf } from '../action-entry/utils'
import { raisedPick, raisedWords } from './utils'
import type { Picked, Picking, RaisedPick } from './types'
import type { SheetSpellSection } from '@/types/sending-stone'

/** The prompt's words while it asks nothing. */
const NO_WORDS = { title: '', body: '' }

/**
 * The picker's pick, asking first before a slot above its use's own level is spent while its own
 * level has none left (item 139, Q3), only while the seat's "Turn off Cast with no slots left"
 * greys (`castOff`): the pick held, and the prompt's words and verb for it. Its verb sends the pick
 * held; Back sends nothing and leaves the picker as it was, its choices kept. With the switch off,
 * or a pick that asks nothing, it's sent at once.
 */
export function useSlotConfirm({
  picking,
  spellbook,
  castOff,
  onPick,
}: {
  picking?: Picking
  spellbook: SheetSpellSection[]
  castOff: boolean
  onPick: (picked: Picked) => void
}) {
  const [held, setHeld] = useState<RaisedPick>()
  // Only the picking it was held for: a new picking never asks what an earlier one did.
  const asked = held?.picking === picking ? held : undefined
  const pick = (picked: Picked) => {
    const pool =
      castOff && picking ? raisedPick(picking, spellbook, picked) : undefined
    if (picking && pool) setHeld({ picking, picked, pool })
    else onPick(picked)
  }
  return {
    pick,
    open: asked !== undefined,
    words: asked ? raisedWords(asked.picking.action, asked.pool) : NO_WORDS,
    verb: asked ? verbOf(asked.picking.action) : 'Cast',
    onConfirm: async () => {
      if (asked) onPick(asked.picked)
    },
    onBack: () => setHeld(undefined),
  }
}
