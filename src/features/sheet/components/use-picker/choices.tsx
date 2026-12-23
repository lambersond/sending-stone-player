'use client'

import { useId } from 'react'
import { ChipRow } from './chip-row'
import { EnchantWhat } from './enchant-what'
import { Go } from './go'
import { ProfileChoice } from './profile-choice'
import { SummonChoices } from './summon-choices'
import { SummonCreatureList } from './summon-creature-list'
import { SummonGo } from './summon-go'
import { TargetList } from './target-list'
import { TickList } from './tick-list'
import { TransformChoices } from './transform-choices'
import { useChoices } from './use-choices'
import { useListFocus } from './use-list-focus'
import { useSummonCreatures } from './use-summon-creatures'
import {
  ammunitionChips,
  areaCheckLine,
  creatureChooser,
  creatureListing,
  finishLine,
  heldLine,
  leadFor,
  levelChips,
  modeChips,
  noCreatureWords,
  sectionsOf,
  tickedOf,
  tickGo,
  transformChooser,
  transformLine,
} from './utils'
import { creatureLineWords } from '@/features/sheet/utils/summons'
import { atOnceOf } from '@/features/sheet/utils/transforms'
import { useTableRole } from '@/hooks/use-table-api'
import { finishedFromCard } from '@/utils/uses'
import type { Options, Picked, Picking, Targeting, Whom } from './types'
import type { SummonCreatureList as CreatureList } from '@/features/rolling/types'
import type { Belonging } from '@/features/sheet/types'
import type { ShownCounter } from '@/types/counters'
import type { SummonCreaturesInput } from '@/types/roll'
import type {
  CastIndex,
  SheetAction,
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
 * choices kept, hidden, as they were; and from module 0.59.0 a transformation's way and creature
 * likewise, and who transforms them, made only at someone where the game makes it as it's cast.
 * A use finished from its card in Foundry (`finishedFromCard`) says who finishes it there, above
 * whom at; and from module 0.61.0 a held spell's later part says the level it's used at in place
 * of slots, which it offers none of (`choicesOf`).
 * From item 139, nothing is made while `turnedOff`, no slot being left for it with the switch on.
 * From module 0.61.0 (item 175), an area's tick list says above its rows who can check in Foundry
 * who the area catches, where the game draws Place area on its card (`areaCheck`).
 * @param targetless - Whether it's a constant companion's with no token on any scene, from module
 *   0.54.0, which lists no one, and says why.
 */
export function Choices({
  picking,
  combat,
  spellbook,
  casts,
  belongings,
  counters,
  last,
  areas,
  selfTargets,
  targetless,
  moreTargets,
  asIsTargets = false,
  areaCheck,
  turnedOff = false,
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
  /** The counters the sheet shows spent from here, by key, from module 0.61.0 (item 144). */
  counters: ReadonlyMap<string, ShownCounter>
  last?: string
  areas: boolean
  selfTargets: boolean
  targetless: boolean
  moreTargets: boolean
  /**
   * Whether the game takes the player's targets on a use finished in Foundry, from module 0.61.0.
   */
  asIsTargets?: boolean
  /** Whether an area use's or area attack's card gets Place area for the Gamemaster (0.61.0). */
  areaCheck: boolean
  /** Whether the switch greys it, no spell slot being left for it (item 139). */
  turnedOff?: boolean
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
    transforming,
    row,
    choosableAt,
    chips,
    slotHeld,
    whom,
    targeting,
    over,
  } = useChoices({
    picking,
    combat,
    spellbook,
    casts,
    counters,
    last,
    areas,
    selfTargets,
    targetless,
    moreTargets,
    asIsTargets,
    onPick,
  })
  const role = useTableRole()
  // From module 0.58.0, the creature of a summoning by Challenge Rating, chosen from its list; and
  // from module 0.59.0 a transformation's.
  const creatures = useSummonCreatures(readCreatures ?? NO_READ)
  const focus = useListFocus(listing)
  const canRead = readCreatures !== undefined
  const transforms = transformChooser(transforming.transform, canRead)
  const summonProfile = creatureChooser(summoning.summon, canRead)
    ? summoning.choice?.profile
    : undefined
  const listed = creatureListing(
    picking.action,
    transforms ? transforming.profile : summonProfile,
    transforms ? transforming.level : summoning.level,
  )
  const chosenCreature = transforms ? transforming.creature : summoning.creature
  const chooseCreature = transforms
    ? transforming.chooseCreature
    : summoning.chooseCreature
  const chooser = listed
    ? { choose: focus.choose, change: focus.change, onChoose: () => openList() }
    : undefined
  // Where the game transforms them as it's cast, its line is left out while no one is listed, as
  // Cast is held for that reason alone.
  const atOnce = atOnceOf(transforming.transform)
  const line =
    transforming.transform && !(whom.kind === 'use' && whom.someone)
      ? transformLine(role, atOnce)
      : undefined
  // From module 0.61.0, the line above an area's tick list (item 175).
  const check = areaCheckLine(whom, areaCheck, picking, role)
  const openList = () => {
    if (!listed) return
    creatures.load(listed)
    onListing?.(true)
  }

  return (
    <>
      <div hidden={listing}>
        <div className='flex flex-col gap-4'>
          <HeldLine action={picking.action} />
          {pools.length > 0 && (
            <ChipRow
              label={row.label}
              chips={chips}
              chosen={slot}
              onChoose={setSlot}
            />
          )}
          {levels.length > 0 && (
            <ChipRow
              label={spends ? 'Cast at' : 'At level'}
              chips={levelChips(levels, spends, choosableAt)}
              chosen={slot}
              onChoose={setSlot}
            />
          )}
          {ammunition.length > 0 && (
            <ChipRow
              label='Ammunition'
              chips={ammunitionChips(ammunition, true)}
              chosen={ammo}
              onChoose={setAmmo}
            />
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
            chooser={transforms ? undefined : chooser}
          />
          <TransformChoices
            transforming={transforming}
            chooser={transforms ? chooser : undefined}
            line={line}
          />
          {modes.length > 0 && (
            <ChipRow
              label='Mode'
              chips={modeChips(modes)}
              chosen={mode}
              onChoose={setMode}
            />
          )}
          <FinishLine picking={picking} />
          <WhomChoice
            whom={whom}
            targeting={targeting}
            over={over}
            note={check}
            options={options}
            profile={profile}
            summon={summoning.choice}
            creature={summoning.creature?.name}
            held={transforming.held || slotHeld || turnedOff}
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
          initial={chosenCreature?.uuid}
          empty={noCreatureWords(transforms && atOnce, role)}
          onRetry={() => creatures.load(listed)}
          onTake={each => {
            chooseCreature({
              uuid: each.uuid,
              name: each.name,
              line: creatureLineWords(each.size, each.type, each.cr),
              profile: listed.profile,
              level: transforms ? transforming.level : summoning.level,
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
 * to pick, saying why where it would pick (item 119), its button described by it. From module
 * 0.59.0, one that must be made at someone isn't made at no one, and none of it is made while
 * `held`, as a transformation the game makes as it's cast waits for its creature, and from module
 * 0.61.0 a slot given back for its level, and from item 139 one with no slot left while the switch
 * greys it. From module 0.61.0 (item 175), those to tick may have a line above them (`note`).
 */
function WhomChoice({
  whom,
  targeting,
  over,
  note,
  options,
  profile,
  summon,
  creature,
  held = false,
  combat,
  belongings,
  onPick,
}: Readonly<{
  whom: Whom
  targeting: Targeting
  over?: string
  /** The line above those to tick, from module 0.61.0 (item 175). */
  note?: string
  options: Options
  profile?: SheetEnchantProfile
  summon?: Picked['summon']
  /** The name of the creature its player chose, from module 0.58.0. */
  creature?: string
  /**
   * Whether it waits for its creature to be chosen, from module 0.59.0, or for the level of a slot
   * given back, from module 0.61.0.
   */
  held?: boolean
  combat?: TableCombat
  belongings: ReadonlyMap<string, Belonging>
  onPick: (picked: Picked) => void
}>) {
  const { search, pick } = targeting
  // The line saying why no one is listed, which describes the button beneath it.
  const reason = useId()
  switch (whom.kind) {
    case 'tick': {
      return (
        <TickStep
          whom={whom}
          targeting={targeting}
          over={over}
          note={note}
          held={held}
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
          held={held}
          onTap={combatant => pick([combatant])}
          onNone={whom.someone ? undefined : () => pick([])}
        />
      )
    }
    case 'enchant': {
      return (
        <EnchantWhat
          enchant={whom.enchant}
          verb={whom.verb}
          belongings={belongings}
          ready={!!profile && !held}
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
          ready={!!summon && !held}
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
      const { untargeted } = whom
      return (
        <>
          {untargeted && <Untargeted id={reason} words={untargeted} />}
          <Go
            label='Attack'
            disabled={held}
            describedBy={untargeted ? reason : undefined}
            onGo={() => pick([])}
          />
        </>
      )
    }
    case 'use': {
      const { at, untargeted } = whom
      return (
        <>
          {at && <p className='text-sm text-text-secondary'>At: Self</p>}
          {untargeted && <Untargeted id={reason} words={untargeted} />}
          <Go
            label={whom.verb}
            disabled={held || whom.someone}
            describedBy={untargeted ? reason : undefined}
            onGo={() => onPick({ ...(at ?? { targets: [] }), ...options })}
          />
        </>
      )
    }
  }
}

/**
 * Who finishes a use from its card in Foundry, by the seat, where it's one so used
 * (`finishedFromCard`): from module 0.58.0 a summoning whose creature isn't there, and from module
 * 0.61.0 any spell the app can't use itself; nothing for anything else.
 */
function FinishLine({
  picking,
}: Readonly<{ picking: Exclude<Picking, { kind: 'alone' }> }>) {
  const role = useTableRole()
  if (picking.kind !== 'use' || !finishedFromCard(picking.action.activity)) {
    return null
  }
  return <p className='text-sm text-text-secondary'>{finishLine(role)}</p>
}

/**
 * The level a held spell's later part is used at, from module 0.61.0 (Q2), where it's held
 * (`heldAt`), in place of the slots it offers none of; nothing for anything else.
 */
function HeldLine({ action }: Readonly<{ action: SheetAction }>) {
  if (!action.heldAt) return null
  return (
    <p className='text-sm text-text-secondary'>{heldLine(action.heldAt)}</p>
  )
}

/** Why no one is listed to pick (item 119), in "At: Self"'s look, by the id its button names. */
function Untargeted({ id, words }: Readonly<{ id: string; words: string }>) {
  return (
    <p id={id} className='text-sm text-text-secondary'>
      {words}
    </p>
  )
}

/**
 * Those to tick, as many as a use or an area attack takes at the slot chosen, or the level, named
 * where it's a spell's, or from module 0.56.0 more, with a warning beside the button, where the
 * game takes them; then made at those ticked. From module 0.59.0 not made at none where it must be
 * made at someone, nor while `held`. From module 0.61.0 (item 175), a line above them (`note`).
 */
function TickStep({
  whom: { targets, area, most: takes, level, soft, verb, helps, someone },
  targeting: { ticked, setTicked, search, pick },
  over,
  note,
  held,
  combat,
}: Readonly<{
  whom: Extract<Whom, { kind: 'tick' }>
  targeting: Targeting
  over?: string
  note?: string
  held: boolean
  combat?: TableCombat
}>) {
  const { most, cap, chosen } = tickedOf(ticked, targets, takes, soft)
  return (
    <TickList
      lead={leadFor(area, most, level)}
      note={note}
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
      held={held || (!!someone && chosen.length === 0)}
      over={over}
      onGo={() => pick(targets.filter(({ id }) => chosen.includes(id)))}
    />
  )
}
