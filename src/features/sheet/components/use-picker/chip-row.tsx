'use client'

import { useId, type Ref } from 'react'
import { Chip } from './chip'
import { arrows, stopOf } from '@/features/sheet/utils/arrows'
import type { ChipOption } from './types'

/**
 * A row of choices, of which one is made: as narrow as the picker, so a chip that cuts its name
 * short does, a fieldset being otherwise as wide as what's in it. From item 123 it's a radio group,
 * named by its legend, with one Tab stop: its chosen chip, or where that can't be chosen, or none
 * is, the first that can. The arrow keys choose the next chip that can be chosen, or the one
 * before, wrapping, and move focus to it, from the stop, so that a row with nothing chosen moves on
 * from its first; a click, Space or Enter still choose.
 * @param chosenRef - Lands on the stop, as damage on its own's first row takes focus as it opens.
 */
export function ChipRow({
  label,
  chips,
  chosen,
  onChoose,
  tall = false,
  chosenRef,
}: Readonly<{
  label: string
  chips: ChipOption[]
  chosen?: string
  onChoose: (id: string) => void
  /** Whether its chips are as tall as a finger on a phone. */
  tall?: boolean
  chosenRef?: Ref<HTMLElement>
}>) {
  const legend = useId()
  const ids = chips.filter(({ disabled }) => !disabled).map(({ id }) => id)
  const stop = stopOf(ids, chosen)
  return (
    <fieldset
      role='radiogroup'
      aria-labelledby={legend}
      onKeyDown={event => arrows(event, ids, stop, onChoose, 'data-chip')}
      className='min-w-0'
    >
      <legend
        id={legend}
        className='mb-1.5 text-xs font-semibold text-text-secondary'
      >
        {label}
      </legend>
      <div className='flex flex-wrap gap-1.5'>
        {chips.map(chip => (
          <Chip
            key={chip.id}
            ref={chip.id === stop ? chosenRef : undefined}
            chip={chip}
            stop={chip.id === stop}
            tall={tall}
            selected={chip.id === chosen}
            onSelect={() => onChoose(chip.id)}
          />
        ))}
      </div>
    </fieldset>
  )
}
