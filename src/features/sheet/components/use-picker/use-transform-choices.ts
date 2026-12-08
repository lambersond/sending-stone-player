import { useState } from 'react'
import { transformPicks } from './utils'
import {
  needsCreature,
  offeredTransforms,
  transformLabels,
} from '@/features/sheet/utils/transforms'
import type { ChosenCreature, ProfileOption } from './types'
import type { SheetTransform } from '@/types/sending-stone'

/**
 * A transformation's choices as they're made, from module 0.59.0: the ways it offers at the level
 * chosen, as chips labelled as dnd5e's dialog labels them there; the way chosen, the first offered
 * by default, as dnd5e presets it; and for one by Challenge Rating whose player chooses its
 * creature, the creature chosen from the list, dropped as the way or level changes. What's chosen
 * goes to the game as `transform` (`picks`), with the creature's name for the tray; nothing where
 * it offers no way at that level. Where the game transforms its targets as it's cast and needs the
 * creature (`needed`), it's cast only once one is chosen.
 */
export function useTransformChoices(
  transform: SheetTransform | undefined,
  level: number | null,
) {
  const offered = transform ? offeredTransforms(transform, level) : []
  const labels = transformLabels(offered, level)
  const options: ProfileOption[] = offered.map((profile, index) => ({
    id: profile.id,
    name: labels[index],
  }))
  const [chosen, setProfile] = useState<string>()
  // The creature its player chose from the list: kept only while its way and level are the ones
  // chosen, as it may not fit another.
  const [picked, setPicked] = useState<ChosenCreature>()
  const index = Math.max(
    offered.findIndex(({ id }) => id === chosen),
    0,
  )
  const profile = offered[index]
  const creature =
    picked && picked.profile === profile?.id && picked.level === level
      ? picked
      : undefined
  const needed = needsCreature(transform)
  return {
    transform,
    options,
    profile: profile?.id,
    level,
    creature,
    needed,
    held: needed && !creature,
    picks:
      transform && profile
        ? transformPicks(transform, profile.id, labels[index], creature)
        : {},
    chooseCreature: setPicked,
    dropCreature: () => setPicked(undefined),
    setProfile,
  }
}
