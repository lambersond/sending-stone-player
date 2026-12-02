'use client'

import { Chip } from './chip'
import { ChipRow } from './chip-row'
import { ProfileChoice } from './profile-choice'
import { SummonCreatureRow } from './summon-creature-row'
import type { useSummonChoices } from './use-summon-choices'
import type { RefObject } from 'react'

/**
 * A summoning's choices, from module 0.54.0: the creature, among those it offers at the level
 * chosen, where it offers more than one, or says it can't summon anything there; and the creature
 * type and size, each a row of chips, where it offers a choice of them, as dnd5e's dialog asks.
 * From module 0.58.0, where its player may choose the creature (`chooser`), the bands are How many,
 * and the Creature row follows them.
 */
export function SummonChoices({
  summoning: {
    summon,
    options,
    choice,
    creature,
    dropCreature,
    setCreature,
    setType,
    setSize,
  },
  chooser,
}: Readonly<{
  summoning: ReturnType<typeof useSummonChoices>
  /** From module 0.58.0, the Creature row's buttons and what Choose… does, where it shows. */
  chooser?: {
    choose: RefObject<HTMLButtonElement | null>
    change: RefObject<HTMLButtonElement | null>
    onChoose: () => void
  }
}>) {
  if (!summon) return null
  const rows = [
    { label: 'Type', options: summon.types, chosen: choice?.type, on: setType },
    { label: 'Size', options: summon.sizes, chosen: choice?.size, on: setSize },
  ].filter(row => row.options.length > 0)
  return (
    <>
      {(summon.profiles.length > 1 || options.length === 0) && (
        <ProfileChoice
          label={chooser ? 'How many' : 'Creature'}
          empty='It can’t summon anything at this level.'
          profiles={options}
          chosen={choice?.profile}
          onChoose={setCreature}
        />
      )}
      {chooser && choice && (
        <SummonCreatureRow
          creature={creature}
          chooseRef={chooser.choose}
          changeRef={chooser.change}
          onChoose={chooser.onChoose}
          onDrop={dropCreature}
        />
      )}
      {rows.map(row => (
        <ChipRow key={row.label} label={row.label}>
          {row.options.map(({ key, label }) => (
            <Chip
              key={key}
              selected={key === row.chosen}
              onSelect={() => row.on(key)}
              label={label}
            >
              {label}
            </Chip>
          ))}
        </ChipRow>
      ))}
    </>
  )
}
