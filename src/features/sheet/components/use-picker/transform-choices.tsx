'use client'

import { ProfileChoice } from './profile-choice'
import { SummonCreatureRow } from './summon-creature-row'
import { transformCreatureWords } from './utils'
import { atOnceOf, transformChoosable } from '@/features/sheet/utils/transforms'
import { useTableRole } from '@/hooks/use-table-api'
import type { useTransformChoices } from './use-transform-choices'
import type { RefObject } from 'react'

/**
 * A transformation's choices, from module 0.59.0: the Form, among the ways it offers at the level
 * chosen, where it offers more than one, or saying it can't transform into anything there; and
 * for one by Challenge Rating whose player chooses its creature, the Creature row, as a
 * summoning's, Choose… opening the list (`chooser`), with no way to leave it to the Gamemaster
 * where the game transforms them as it's cast; at a seat that can't list them, why not. Then the
 * line saying who transforms them, unless `line` is left out.
 */
export function TransformChoices({
  transforming: {
    transform,
    options,
    profile,
    creature,
    dropCreature,
    setProfile,
  },
  chooser,
  line,
}: Readonly<{
  transforming: ReturnType<typeof useTransformChoices>
  /** The Creature row's buttons and what Choose… does, at a seat that can list the creatures. */
  chooser?: {
    choose: RefObject<HTMLButtonElement | null>
    change: RefObject<HTMLButtonElement | null>
    onChoose: () => void
  }
  /** Who transforms them, said beneath. */
  line?: string
}>) {
  const role = useTableRole()
  if (!transform) return null
  const atOnce = atOnceOf(transform)
  const empty = transformCreatureWords(atOnce, !!chooser, role)
  return (
    <>
      {(transform.profiles.length > 1 || options.length === 0) && (
        <ProfileChoice
          label='Form'
          empty='It can’t transform into anything at this level.'
          profiles={options}
          chosen={profile}
          onChoose={setProfile}
        />
      )}
      {transformChoosable(transform) &&
        profile &&
        (chooser ? (
          <SummonCreatureRow
            creature={creature}
            chooseRef={chooser.choose}
            changeRef={chooser.change}
            onChoose={chooser.onChoose}
            onDrop={atOnce ? undefined : dropCreature}
            empty={empty}
          />
        ) : (
          <fieldset className='min-w-0'>
            <legend className='mb-1.5 text-xs font-semibold text-text-secondary'>
              Creature
            </legend>
            <p className='text-sm text-text-secondary'>{empty}</p>
          </fieldset>
        ))}
      {line && <p className='text-sm text-text-secondary'>{line}</p>}
    </>
  )
}
