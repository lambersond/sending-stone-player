'use client'

import { chargesOf } from '../action-info/utils'
import { Chip } from './chip'
import { ChipRow } from './chip-row'
import { EnchantWhat } from './enchant-what'
import { Go } from './go'
import { ProfileChoice } from './profile-choice'
import { SummonChoices } from './summon-choices'
import { SummonGo } from './summon-go'
import { TargetList } from './target-list'
import { TickList } from './tick-list'
import { useChoices } from './use-choices'
import {
  heldNote,
  leadFor,
  levelLabel,
  poolLabel,
  sectionsOf,
  tickedOf,
  tickGo,
} from './utils'
import { useTableRole } from '@/hooks/use-table-api'
import { ordinal, poolName } from '@/utils/action-groups'
import type { Picked, Picking, Targeting, Whom } from './types'
import type { Belonging } from '@/features/sheet/types'
import type {
  CastIndex,
  SheetEnchantProfile,
  SheetSpellSection,
} from '@/types/sending-stone'
import type { TableCombat } from '@/types/table'

/**
 * An attack's or a use's choices: the slot, or the level a spell an item casts is cast at, the
 * ammunition, the way it enchants, from module 0.54.0 the creature it summons and its type and
 * size, and the attack mode, each a row of chips where there's a choice; then whom at, as `whomOf`
 * has it.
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
  } = useChoices({
    picking,
    combat,
    spellbook,
    casts,
    last,
    areas,
    selfTargets,
    onPick,
  })

  return (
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
              disabled={(spends && level.short) || !choosableAt(level.level)}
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
      <SummonChoices summoning={summoning} />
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
        options={options}
        profile={profile}
        summon={summoning.choice}
        combat={combat}
        belongings={belongings}
        onPick={onPick}
      />
    </div>
  )
}

/**
 * Whom at, as `whomOf` has it: those to tick, one to tap, what to enchant, no one for one that
 * summons, or no one to pick.
 */
function WhomChoice({
  whom,
  targeting,
  options,
  profile,
  summon,
  combat,
  belongings,
  onPick,
}: Readonly<{
  whom: Whom
  targeting: Targeting
  options: Pick<Picked, 'slot' | 'ammunition' | 'attackMode'>
  profile?: SheetEnchantProfile
  summon?: Picked['summon']
  combat?: TableCombat
  belongings: ReadonlyMap<string, Belonging>
  onPick: (picked: Picked) => void
}>) {
  const { search, pick } = targeting
  switch (whom.kind) {
    case 'tick': {
      return <TickStep whom={whom} targeting={targeting} combat={combat} />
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
          onGo={() => summon && onPick({ targets: [], ...options, summon })}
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
 * where it's a spell's; then made at those ticked. Where a spell is cast higher and Foundry has it
 * take no more for it, a line beneath says so, and who can make it take more, as the seat reads it.
 */
function TickStep({
  whom: { targets, area, most: takes, level, held, verb, helps },
  targeting: { ticked, setTicked, search, pick },
  combat,
}: Readonly<{
  whom: Extract<Whom, { kind: 'tick' }>
  targeting: Targeting
  combat?: TableCombat
}>) {
  const role = useTableRole()
  const { most, chosen } = tickedOf(ticked, targets, takes)
  return (
    <TickList
      lead={leadFor(area, most, level)}
      note={held && heldNote(held, role)}
      sections={sectionsOf(targets, combat, { helpful: helps })}
      {...search}
      ticked={chosen}
      full={chosen.length >= most}
      onToggle={id =>
        setTicked(
          chosen.includes(id)
            ? chosen.filter(other => other !== id)
            : [...chosen, id],
        )
      }
      go={tickGo(verb, chosen.length)}
      onGo={() => pick(targets.filter(({ id }) => chosen.includes(id)))}
    />
  )
}
