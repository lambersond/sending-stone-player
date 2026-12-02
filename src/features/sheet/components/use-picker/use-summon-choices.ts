import { useState } from 'react'
import { summonChoiceOf } from './utils'
import {
  labelAt,
  offeredSummons,
  summonAria,
  summonLabels,
} from '@/features/sheet/utils/summons'
import type { ChosenCreature, ProfileOption } from './types'
import type { SheetSummon } from '@/types/sending-stone'

/**
 * A summoning's choices as they're made, from module 0.54.0: the creatures it offers at the level
 * chosen, as chips labelled as dnd5e's dialog labels them there, each told a screen reader without
 * the "×"; the creature chosen, the first offered by default, as dnd5e presets it; and the type and
 * size, where it offers a choice, the first by default. What's chosen goes to the game as `choice`,
 * none where it offers no creature at that level. From module 0.58.0, for a summoning by Challenge
 * Rating, the creature its player chose from the list, dropped as the band or level changes.
 */
export function useSummonChoices(
  summon: SheetSummon | undefined,
  level: number | null,
) {
  const offered = summon ? offeredSummons(summon, level) : []
  const labels = summonLabels(offered, level)
  const options: ProfileOption[] = offered.map((profile, index) => ({
    id: profile.id,
    name: labels[index],
    label: summonAria(labelAt(profile, level)),
  }))
  const [chosen, setCreature] = useState<string>()
  const [type, setType] = useState<string>()
  const [size, setSize] = useState<string>()
  // From module 0.58.0, the creature its player chose from the list: kept only while its profile
  // and level are the ones chosen, as it may not fit another.
  const [picked, setPicked] = useState<ChosenCreature>()
  const profile = offered.find(({ id }) => id === chosen) ?? offered[0]
  const creature =
    picked && picked.profile === profile?.id && picked.level === level
      ? picked
      : undefined
  const choice =
    summon && profile
      ? summonChoiceOf(summon, profile.id, {
          type,
          size,
          creature: creature?.uuid,
        })
      : undefined
  return {
    summon,
    options,
    choice,
    level,
    creature,
    chooseCreature: setPicked,
    dropCreature: () => setPicked(undefined),
    setCreature,
    setType,
    setSize,
  }
}
