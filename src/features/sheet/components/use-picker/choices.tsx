'use client'

import { chargesOf } from '../action-info/utils'
import { Chip } from './chip'
import { ChipRow } from './chip-row'
import { EnchantWhat } from './enchant-what'
import { Go } from './go'
import { ProfileChoice } from './profile-choice'
import { SummonChoices } from './summon-choices'
import { SummonCreatureList } from './summon-creature-list'
import { SummonGo } from './summon-go'
import { TargetList } from './target-list'
import { TickList } from './tick-list'
import { useChoices } from './use-choices'
import { useListFocus } from './use-list-focus'
import { useSummonCreatures } from './use-summon-creatures'
import {
  creatureChooser,
  leadFor,
  levelLabel,
  poolLabel,
  sectionsOf,
  tickedOf,
  tickGo,
} from './utils'
import { creatureLineWords } from '@/features/sheet/utils/summons'
import { ordinal, poolName } from '@/utils/action-groups'
import type { Picked, Picking, Targeting, Whom } from './types'
import type { SummonCreatureList as CreatureList } from '@/features/rolling/types'
import type { Belonging } from '@/features/sheet/types'
import type { SummonCreaturesInput } from '@/types/roll'
import type {
  CastIndex,
  SheetEnchantProfile,
  SheetSpellSection,
} from '@/types/sending-stone'
import type { TableCombat } from '@/types/table'

/** No reader of a summoning's creatures, at a seat that lists none. */
const NO_READ = async (): Promise<CreatureList> => ({ reason: 'unavailable' })

/**
 * An attack's or a use's choices: the slot, or the level a spell an item casts is cast at, the
 * ammunition, the way it enchants, from module 0.54.0 the creature it summons and its type and
 * size, and the attack mode, each a row of chips where there's a choice; then whom at, as `whomOf`
 * has it; and, from module 0.56.0, a live line saying the warning where more are ticked than it
 * takes, kept here so that it stays put as the list beneath changes. From module 0.58.0, where a
 * summoning's player may choose its creature, its list in their place while `listing`, the
 * choices kept, hidden, as they were.
 */
export function Choices({
  picking,
  combat,
  spellbook,
  casts,
  belongings,
  last,
  areas,
  selfTargets,
  moreTargets,
  listing = false,
  onListing,
  readCreatures,
  onPick,
}: Readonly<{
  picking: Exclude<Picking, { kind: 'alone' }>
  combat?: TableCombat
  spellbook: SheetSpellSection[]
  casts: CastIndex
  belongings: ReadonlyMap<string, Belonging>
  last?: string
  areas: boolean
  selfTargets: boolean
  moreTargets: boolean
  /** Whether a summoning's creatures are listed in place of its choices (module 0.58.0). */
  listing?: boolean
  onListing?: (open: boolean) => void
  /** Lists a summoning's creatures, at a seat that may choose them (module 0.58.0). */
  readCreatures?: (input: SummonCreaturesInput) => Promise<CreatureList>
  onPick: (picked: Picked) => void
}>) {
  const {
    pools,
    levels,
    ammunition,
    modes,
    slot,
    setSlot,
    ammo,
    setAmmo,
    mode,
    setMode,
    enchant,
    options,
    spends,
    offered,
    profile,
    setChosen,
    summoning,
    choosableAt,
    whom,
    targeting,
    over,
  } = useChoices({
    picking,
    combat,
    spellbook,
    casts,
    last,
    areas,
    selfTargets,
    moreTargets,
    onPick,
  })
  // From module 0.58.0, the creature of a summoning by Challenge Rating, chosen from its list.
  const creatures = useSummonCreatures(readCreatures ?? NO_READ)
  const focus = useListFocus(listing)
  const chooses = creatureChooser(summoning.summon, readCreatures !== undefined)
  const activity = picking.action.activity
  const listed: SummonCreaturesInput | undefined =
    chooses && summoning.choice && activity
      ? {
          item: picking.action.id,
          activity: activity.id,
          profile: summoning.choice.profile,
          level:
            summoning.level !== null && summoning.level > 0
              ? summoning.level
              : null,
        }
      : undefined
  const openList = () => {
    if (!listed) return
    creatures.load(listed)
    onListing?.(true)
  }

  return (
    <>
      <div hidden={listing}>
        <div className='flex flex-col gap-4'>
          {pools.length > 0 && (
            <ChipRow label={spends ? 'Cast at' : 'At level'}>
              {pools.map(pool => (
                <Chip
                  key={pool.id}
                  selected={pool.id === slot}
                  disabled={
                    (spends && pool.value === 0) || !choosableAt(pool.level)
                  }
                  onSelect={() => setSlot(pool.id)}
                  label={spends ? poolLabel(pool) : pool.label}
                >
                  {poolName(pool)}
                  {spends && (
                    <span className='font-normal text-text-secondary'>
                      {' '}
                      · {pool.value} left
                    </span>
                  )}
                </Chip>
              ))}
            </ChipRow>
          )}
          {levels.length > 0 && (
            <ChipRow label={spends ? 'Cast at' : 'At level'}>
              {levels.map(level => (
                <Chip
                  key={level.level}
                  selected={`spell${level.level}` === slot}
                  disabled={
                    (spends && level.short) || !choosableAt(level.level)
                  }
                  onSelect={() => setSlot(`spell${level.level}`)}
                  label={levelLabel(level, spends)}
                >
                  {ordinal(level.level)}
                  {spends && level.charges !== null && (
                    <span className='font-normal text-text-secondary'>
                      {' '}
                      · {chargesOf(level.charges)}
                    </span>
                  )}
                </Chip>
              ))}
            </ChipRow>
          )}
          {ammunition.length > 0 && (
            <ChipRow label='Ammunition'>
              {ammunition.map(({ id, name, quantity }) => (
                <Chip
                  key={id}
                  selected={id === ammo}
                  disabled={quantity <= 0}
                  onSelect={() => setAmmo(id)}
                  label={`${name}, ${quantity} left`}
                >
                  {name}{' '}
                  <span className='font-normal text-text-secondary'>
                    · {quantity}
                  </span>
                </Chip>
              ))}
            </ChipRow>
          )}
          {enchant && (enchant.profiles.length > 1 || offered.length === 0) && (
            <ProfileChoice
              label='Enchantment'
              empty='It can’t enchant anything at this level.'
              profiles={offered}
              chosen={profile?.id}
              onChoose={setChosen}
            />
          )}
          <SummonChoices
            summoning={summoning}
            chooser={
              listed
                ? {
                    choose: focus.choose,
                    change: focus.change,
                    onChoose: openList,
                  }
                : undefined
            }
          />
          {modes.length > 0 && (
            <ChipRow label='Mode'>
              {modes.map(({ value, label }) => (
                <Chip
                  key={value}
                  selected={value === mode}
                  onSelect={() => setMode(value)}
                  label={label}
                >
                  {label}
                </Chip>
              ))}
            </ChipRow>
          )}
          <WhomChoice
            whom={whom}
            targeting={targeting}
            over={over}
            options={options}
            profile={profile}
            summon={summoning.choice}
            creature={summoning.creature?.name}
            combat={combat}
            belongings={belongings}
            onPick={onPick}
          />
          <p aria-live='polite' className='sr-only'>
            {over}
          </p>
        </div>
      </div>
      {listing && listed && (
        <SummonCreatureList
          listing={creatures.listing}
          initial={summoning.creature?.uuid}
          onRetry={() => creatures.load(listed)}
          onTake={each => {
            summoning.chooseCreature({
              uuid: each.uuid,
              name: each.name,
              line: creatureLineWords(each.size, each.type, each.cr),
              profile: listed.profile,
              level: summoning.level,
            })
            onListing?.(false)
          }}
        />
      )}
    </>
  )
}

/**
 * Whom at, as `whomOf` has it: those to tick, with the warning where more are ticked than it takes
 * (`over`, from module 0.56.0), one to tap, what to enchant, no one for one that summons, or no one
 * to pick.
 */
function WhomChoice({
  whom,
  targeting,
  over,
  options,
  profile,
  summon,
  creature,
  combat,
  belongings,
  onPick,
}: Readonly<{
  whom: Whom
  targeting: Targeting
  over?: string
  options: Pick<Picked, 'slot' | 'ammunition' | 'attackMode'>
  profile?: SheetEnchantProfile
  summon?: Picked['summon']
  /** The name of the creature its player chose, from module 0.58.0. */
  creature?: string
  combat?: TableCombat
  belongings: ReadonlyMap<string, Belonging>
  onPick: (picked: Picked) => void
}>) {
  const { search, pick } = targeting
  switch (whom.kind) {
    case 'tick': {
      return (
        <TickStep
          whom={whom}
          targeting={targeting}
          over={over}
          combat={combat}
        />
      )
    }
    case 'tap': {
      return (
        <TargetList
          lead={whom.lead}
          sections={whom.sections}
          {...search}
          last={whom.last}
          preset={whom.preset}
          onTap={combatant => pick([combatant])}
          onNone={() => pick([])}
        />
      )
    }
    case 'enchant': {
      return (
        <EnchantWhat
          enchant={whom.enchant}
          verb={whom.verb}
          belongings={belongings}
          ready={!!profile}
          onGo={item =>
            profile &&
            onPick({
              targets: [],
              ...options,
              enchant: { profile: profile.id, ...(item && { item }) },
            })
          }
        />
      )
    }
    case 'summon': {
      return (
        <SummonGo
          verb={whom.verb}
          ready={!!summon}
          onGo={() =>
            summon &&
            onPick({
              targets: [],
              ...options,
              summon,
              ...(creature && { creature }),
            })
          }
        />
      )
    }
    case 'attack': {
      return <Go label='Attack' onGo={() => pick([])} />
    }
    case 'use': {
      const { at } = whom
      return (
        <>
          {at && <p className='text-sm text-text-secondary'>At: Self</p>}
          <Go
            label={whom.verb}
            onGo={() => onPick({ ...(at ?? { targets: [] }), ...options })}
          />
        </>
      )
    }
  }
}

/**
 * Those to tick, as many as a use or an area attack takes at the slot chosen, or the level, named
 * where it's a spell's, or from module 0.56.0 more, with a warning beside the button, where the
 * game takes them; then made at those ticked.
 */
function TickStep({
  whom: { targets, area, most: takes, level, soft, verb, helps },
  targeting: { ticked, setTicked, search, pick },
  over,
  combat,
}: Readonly<{
  whom: Extract<Whom, { kind: 'tick' }>
  targeting: Targeting
  over?: string
  combat?: TableCombat
}>) {
  const { most, cap, chosen } = tickedOf(ticked, targets, takes, soft)
  return (
    <TickList
      lead={leadFor(area, most, level)}
      sections={sectionsOf(targets, combat, { helpful: helps })}
      {...search}
      ticked={chosen}
      full={chosen.length >= cap}
      onToggle={id =>
        setTicked(
          chosen.includes(id)
            ? chosen.filter(other => other !== id)
            : [...chosen, id],
        )
      }
      go={tickGo(verb, chosen.length)}
      over={over}
      onGo={() => pick(targets.filter(({ id }) => chosen.includes(id)))}
    />
  )
}
