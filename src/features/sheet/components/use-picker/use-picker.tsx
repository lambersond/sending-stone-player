'use client'

import { useRef, useState } from 'react'
import { actionTitle } from '../action-entry/utils'
import { AloneChoices } from './alone-choices'
import { Choices } from './choices'
import { ALONE_SPEND_KEY } from './constants'
import { useSlotConfirm } from './use-slot-confirm'
import { NO_CASTS } from './utils'
import { ConfirmModal } from '@/components/modal/confirm-modal'
import { Modal } from '@/components/modal/modal'
import { noSlotLeft } from '@/utils/action-groups'
import type { Picked, Picking } from './types'
import type { SummonCreatureList } from '@/features/rolling/types'
import type { Belonging } from '@/features/sheet/types'
import type { ShownCounter } from '@/types/counters'
import type { SummonCreaturesInput } from '@/types/roll'
import type { CastIndex, SheetSpellSection } from '@/types/sending-stone'
import type { TableCombat } from '@/types/table'

/*
 * What an attack or the use of a spell or feature is made with, chosen as it's made: whom at, and
 * with which spell slot, ammunition or attack mode, or at which level a spell an item casts is
 * cast, where there's a choice, or from module 0.61.0 the level a slot is given back at; and for
 * one that enchants, how, and which item. And since module 0.41.0 damage on its own, at the level
 * chosen, in the attack mode and with the ammunition chosen, and whether it spends what its use
 * would.
 */

/** Nothing of the character's to enchant, as for a sheet that lists nothing. */
const NO_BELONGINGS: ReadonlyMap<string, Belonging> = new Map()

/** No counters spent from here, as for a sheet that shows none. */
const NO_COUNTERS: ReadonlyMap<string, ShownCounter> = new Map()

/**
 * What an attack, or a spell or feature used, is made with, chosen as it's made: the spell slot,
 * or the level a spell an item casts is cast at, with the item's charges it spends there,
 * ammunition and attack mode, where there's more than one, each preset as the game would have it;
 * and whom at. An attack, or a use at one target, is made at the one tapped, or at no one; a use at
 * more, or at an area, at those ticked, as many as it takes at the level it's cast at, or from
 * module 0.56.0 more, with a warning, where the game takes them, as is an area attack where the
 * game makes it so; one with no one to pick, at once. A use may be made at
 * its user, as Self, where it's offered: first, and marked the default, or ticked already, for one
 * made there by default, as a potion. One that enchants is used at no one: with the way it
 * enchants, of those it offers at the level chosen, and for one that enchants another item, the
 * item tapped, or none, to leave on its card. From module 0.58.0, where a summoning's player may
 * choose its creature (`readCreatures`), the same dialog turns to its list, "Choose a creature",
 * and Back turns it back, the choices made kept. From item 139, while "Turn off Cast with no slots
 * left" greys a use with none left for it (`castOff`), nothing is made from its choices; and while
 * it's on, one made with a slot above its own level, its own level having none left, asks first,
 * its Back leaving the choices as they were (`useSlotConfirm`).
 */
export function UsePicker({
  picking,
  combat,
  spellbook,
  casts = NO_CASTS,
  belongings = NO_BELONGINGS,
  counters = NO_COUNTERS,
  last,
  areas = false,
  selfTargets = false,
  targetless = false,
  moreTargets = false,
  asIsTargets = false,
  areaCheck = false,
  spendKey = ALONE_SPEND_KEY,
  castOff = false,
  readCreatures,
  onPick,
  onClose,
}: Readonly<{
  picking?: Picking
  combat?: TableCombat
  spellbook: SheetSpellSection[]
  /** How each spell an item casts is cast, by its copy's id. */
  casts?: CastIndex
  /** What the character has that an enchantment may be put on, by id. */
  belongings?: ReadonlyMap<string, Belonging>
  /**
   * The counters the sheet shows spent from here, by key (`spendableCounters`): from module 0.61.0
   * what pays for a slot given back, such as Sorcery Points.
   */
  counters?: ReadonlyMap<string, ShownCounter>
  /** The combatant last attacked, if any. */
  last?: string
  /** Whether the game makes an area attack at the combatants picked. */
  areas?: boolean
  /** Whether the game makes a use at its user as asked, from module 0.22.0. */
  selfTargets?: boolean
  /**
   * Whether it's a constant companion's with no token on any scene, from module 0.54.0, which its
   * picker says where it would otherwise list whom (item 119).
   */
  targetless?: boolean
  /**
   * Whether the game makes a use, or an area attack, at more targets than its count, from module
   * 0.56.0.
   */
  moreTargets?: boolean
  /**
   * Whether the game takes the player's targets on a use finished in Foundry, from module 0.61.0.
   */
  asIsTargets?: boolean
  /**
   * Whether an area use's or area attack's card gets Place area for the Gamemaster, from module
   * 0.61.0, which its tick list says above its rows (item 175).
   */
  areaCheck?: boolean
  /**
   * Where this device keeps the Spend switch of damage on its own for this character, from module
   * 0.41.0: `ALONE_SPEND_KEY`, then its seat and pane.
   */
  spendKey?: string
  /** Whether the seat's switch greys a use with no spell slot left for it (item 139). */
  castOff?: boolean
  /**
   * Lists a summoning's creatures, from module 0.58.0, at the seat of a player who may choose one;
   * none elsewhere, where the Gamemaster chooses in Foundry.
   */
  readCreatures?: (input: SummonCreaturesInput) => Promise<SummonCreatureList>
  onPick: (picked: Picked) => void
  onClose: () => void
}>) {
  // The picking whose summoning's creatures are listed, from module 0.58.0: a new picking is never
  // listing, as it's derived from the one it was opened for.
  const [listingOf, setListingOf] = useState<Picking>()
  const listing = picking !== undefined && listingOf === picking
  // Damage on its own's picker gives focus to its first row of chips' stop: the choice made, or
  // the first chip that can be chosen; else to its switch where it shows none (module 0.41.0).
  const first = useRef<HTMLElement>(null)
  const confirm = useSlotConfirm({ picking, spellbook, castOff, onPick })
  let title = ''
  if (picking) {
    title =
      picking.kind === 'attack'
        ? picking.request.label
        : actionTitle(picking.action)
  }
  return (
    <Modal
      open={picking !== undefined}
      onClose={onClose}
      title={listing ? 'Choose a creature' : title}
      back={
        listing
          ? { label: 'Back', onClick: () => setListingOf(undefined) }
          : undefined
      }
      initialFocus={picking?.kind === 'alone' ? first : undefined}
    >
      {picking?.kind === 'alone' && (
        <AloneChoices
          picking={picking}
          spellbook={spellbook}
          spendKey={spendKey}
          first={first}
          onPick={confirm.pick}
        />
      )}
      {picking && picking.kind !== 'alone' && (
        <Choices
          picking={picking}
          combat={combat}
          spellbook={spellbook}
          casts={casts}
          belongings={belongings}
          counters={counters}
          last={last}
          areas={areas}
          selfTargets={selfTargets}
          targetless={targetless}
          moreTargets={moreTargets}
          asIsTargets={asIsTargets}
          areaCheck={areaCheck}
          turnedOff={castOff && noSlotLeft(picking.action, spellbook)}
          listing={listing}
          onListing={open => setListingOf(open ? picking : undefined)}
          readCreatures={readCreatures}
          onPick={confirm.pick}
        />
      )}
      <ConfirmModal
        open={confirm.open}
        onClose={confirm.onBack}
        title={confirm.words.title}
        confirmLabel={confirm.verb}
        cancelLabel='Back'
        focusCancel
        onConfirm={confirm.onConfirm}
      >
        <p>{confirm.words.body}</p>
      </ConfirmModal>
    </Modal>
  )
}
