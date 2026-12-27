import {
  Backpack,
  BookOpen,
  ChessKnight,
  Feather,
  ListChecks,
  Sparkles,
  UserRound,
} from 'lucide-react'
import {
  needsCreature,
  transformOf,
  transformUsableAt,
} from '@/features/sheet/utils/transforms'
import { isItemCast } from '@/utils/casts'
import { rollsAny } from '@/utils/favorites'
import { reasons, untaken } from '@/utils/roll-reasons'
import { sheetActions } from '@/utils/sheet-actions'
import { listed } from '@/utils/word-lists'
import type { PaneTable, PressedPart, SheetTab, TabEntry } from './types'
import type { SheetSettingsProps } from '../sheet-settings/types'
import type { Picked, Picking } from '../use-picker/types'
import type { useCookbookEntry } from '@/features/cookbook/hooks/use-cookbook-entry'
import type { LocalUse, RollKind, RollSource, SheetRoll } from '@/types/roll'
import type { SeatRole } from '@/types/seats'
import type {
  FavoriteEntry,
  SheetAction,
  SheetContainer,
  SheetItem,
  SheetUse,
} from '@/types/sending-stone'
import type { CreatureFacts, TableCombat, TableSheet } from '@/types/table'

/**
 * Why the table can't be asked from here now for what a description calls for, as the tray says
 * why a roll wasn't made: a saving throw or check (`ask`), or a spell or feature used in the game
 * (`use`), as an activity's check asks the table by using it; nothing while it can be.
 * @param kinds - The rolls the game takes now.
 */
export function blockedReason(
  kind: 'ask' | 'use',
  table: Pick<PaneTable, 'sending'>,
  role: SeatRole,
  kinds: readonly RollKind[] = [],
): string | undefined {
  const why = untaken(kind, kinds, table.sending)
  return why && reasons(role)[why]
}

/**
 * An attack of a spell an item casts, such as a staff's Guiding Bolt, marked as one: it's cast at a
 * level the item offers, not with a slot, which the tray says where the game refuses it.
 */
export function itemCastOf(action: SheetAction): { itemCast?: true } {
  return isItemCast(action) ? { itemCast: true } : {}
}

/** An attack or a use the picker is asked for, as it was pressed: an attack, by its chip. */
export function pressedPart(
  asking: Exclude<Picking, { kind: 'alone' }>,
): PressedPart | undefined {
  if (asking.kind === 'attack') {
    const { source } = asking.request
    return source?.kind === 'attack' ? source : undefined
  }
  const { id, activity, heldAt } = asking.action
  return { item: id, activity: activity?.id, held: !!heldAt }
}

/**
 * Why one of a held spell's later parts isn't made, by its key in `reasons`, where its spell has
 * ended since it was pressed (ROADMAP item 203): it spent no slot then, as its list said, and would
 * now cast the spell anew. Nothing for one that never spends a slot, such as what a spell does once
 * it ends; nor for anything else, nor where the sheet doesn't surely say so, by every row it has of
 * the part: one it no longer lists, as while a druid is in a form without the spell, is the game's
 * to answer.
 */
export function endedReason(
  pressed: PressedPart | undefined,
  sheet: TableSheet,
): string | undefined {
  if (!pressed?.held) return undefined
  const rows = sheetActions(sheet).filter(
    ({ id, attackId, activity }) =>
      id === pressed.item && (attackId ?? activity?.id) === pressed.activity,
  )
  const ended =
    rows.length > 0 &&
    rows.every(({ heldAt, consumesSlot }) => !heldAt && consumesSlot !== false)
  return ended ? 'concentration' : undefined
}

/** Damage on its own's choices as picked (module 0.41.0): those made, and no others. */
export function alonePicked({ slot, attackMode, ammunition, consume }: Picked) {
  return {
    ...(slot && { slot }),
    ...(attackMode && { attackMode }),
    ...(ammunition && { ammunition }),
    ...(consume && { consume }),
  }
}

/**
 * An attack's roll as picked: an area attack, where the game makes it at those picked, at those in
 * its area (`area`); any other at the combatant picked. A combat that ended while they picked
 * leaves no one to attack.
 */
export function pickedAttack(
  asked: Extract<Picking, { kind: 'attack' }>,
  source: Extract<RollSource, { kind: 'attack' }>,
  { targets, slot, ammunition, attackMode }: Picked,
  combat: TableCombat | undefined,
  area: boolean,
): SheetRoll {
  if (area) {
    const caught = combat ? targets : []
    return {
      ...asked.request,
      source: {
        ...source,
        targets: combat
          ? caught.map(({ id }) => ({ combatId: combat.id, combatantId: id }))
          : [],
        slot,
        ammunition,
        attackMode,
      },
      targetNames: Object.fromEntries(caught.map(({ id, name }) => [id, name])),
      ...itemCastOf(asked.action),
    }
  }
  const [combatant] = targets
  const target =
    combatant && combat
      ? { combatId: combat.id, combatantId: combatant.id }
      : undefined
  return {
    ...asked.request,
    source: { ...source, target, slot, ammunition, attackMode },
    ...itemCastOf(asked.action),
  }
}

/**
 * The parts of the sheet, in the order Tidy 5e's character sheet has them, with dnd5e's icons for
 * them where it has them, and Tidy's for Actions. Spells is only for a character who casts them.
 */
const TABS: TabEntry[] = [
  { id: 'character', label: 'Character', icon: UserRound },
  { id: 'actions', label: 'Actions', icon: ChessKnight },
  { id: 'inventory', label: 'Inventory', icon: Backpack },
  { id: 'spells', label: 'Spells', icon: BookOpen },
  { id: 'features', label: 'Features', icon: ListChecks },
  { id: 'effects', label: 'Effects', icon: Sparkles },
  { id: 'biography', label: 'Biography', icon: Feather },
]

/**
 * The sheet's tabs: Spells only for a character who casts them; a creature's, from module 0.36.0,
 * only where its sheet has something for them.
 */
export function visibleTabs(
  sheet: TableSheet,
  creature: CreatureFacts | undefined,
): TabEntry[] {
  const casts =
    sheet.spellcasting !== null ||
    sheet.spells.some(section => section.spells.length > 0)
  return TABS.filter(
    ({ id }) => (id !== 'spells' || casts) && (!creature || hasFor(sheet, id)),
  )
}

/**
 * Whether a creature's sheet has something for one of its tabs (module 0.36.0): Inventory where it
 * lists an item or a container, or has a coin, as the module lists every coin, at none too;
 * Effects where it has an effect or a condition; Biography where it has more than its alignment,
 * which the creature line already says. The rest always, Spells as a character's.
 */
function hasFor(sheet: TableSheet, tab: SheetTab): boolean {
  const { inventory, details } = sheet
  switch (tab) {
    case 'inventory': {
      return (
        inventory.sections.length > 0 ||
        inventory.containers.length > 0 ||
        inventory.currency.some(({ value }) => value > 0)
      )
    }
    case 'effects': {
      return (
        sheet.effects.some(({ effects }) => effects.length > 0) ||
        sheet.conditions.length > 0
      )
    }
    case 'biography': {
      return (
        Boolean(details.biography) ||
        Boolean(details.appearance) ||
        details.personality.length > 0 ||
        details.about.some(({ id }) => id !== 'alignment')
      )
    }
    default: {
      return true
    }
  }
}

/**
 * What the sheet's settings, behind its cog, offer: Send to the table, while the game takes any of
 * the player's rolls; where the game takes damage on its own, from module 0.36.0, this device's
 * switch, and from module 0.41.0 whether it takes its choices, which its hint says; with Send to
 * the table, from item 139, this device's "Turn off Cast with no slots left", disabled while Send
 * is off, the character's name for the Gamemaster's hint (`castOff`); where the game lets the
 * player type in their own dice, from module 0.32.0; toasts; from v0.44, whether the Character tab
 * shows the favorites too, where the character has any (`hasFavorites`); the Actions tab's layouts,
 * where the sheet is wide enough for more than one and has actions; the player's Magical Recipe
 * Book, at their own seat (`cookbookOn`), read again as the cog opens; and from item 107 the
 * character's loan, at its own pane.
 */
export function paneSettings({
  table,
  manualDice,
  toasts,
  characterFavorites,
  hasFavorites,
  actionsLayout,
  hasActions,
  cookbookOn,
  cookbookEntry,
  loan,
  castOff,
}: Readonly<{
  table: PaneTable
  manualDice?: SheetSettingsProps['manualDice']
  toasts: NonNullable<SheetSettingsProps['toasts']>
  characterFavorites: NonNullable<SheetSettingsProps['characterFavorites']>
  hasFavorites: boolean
  actionsLayout: NonNullable<SheetSettingsProps['layouts']>
  hasActions: boolean
  cookbookOn: boolean
  cookbookEntry: Pick<
    ReturnType<typeof useCookbookEntry>,
    'shown' | 'onCogOpenChange' | 'open'
  >
  loan?: SheetSettingsProps['loan']
  castOff: { on: boolean; setOn: (on: boolean) => void; name: string }
}>): SheetSettingsProps {
  return {
    send: table.available
      ? { on: table.sending, onChange: table.setSending }
      : undefined,
    alone: table.aloneOffered
      ? {
          on: table.aloneOn,
          onChange: table.setAlone,
          disabled: !table.sending,
          choices: table.aloneChoices,
        }
      : undefined,
    castOff: table.available
      ? {
          on: castOff.on,
          onChange: castOff.setOn,
          disabled: !table.sending,
          name: castOff.name,
        }
      : undefined,
    manualDice,
    toasts,
    characterFavorites: hasFavorites ? characterFavorites : undefined,
    layouts:
      actionsLayout.offered.length > 1 && hasActions
        ? actionsLayout
        : undefined,
    onOpenChange: cookbookOn ? cookbookEntry.onCogOpenChange : undefined,
    cookbook: cookbookEntry.shown ? { onOpen: cookbookEntry.open } : undefined,
    loan,
  }
}

/** The tabs things are rolled from, which the rolls are shown with. */
const ROLLING = new Set<SheetTab>([
  'character',
  'actions',
  'inventory',
  'spells',
  'features',
])

/**
 * Whether the tray shows the rolls, where the player has it rather than toasts: rolls are made
 * from the Character, Actions, Inventory, Spells and Features tabs, and from favorites, so it
 * shows there; and on any tab once something there made a roll or a command (`triggered`). The
 * rolls stay.
 */
export function showsRolls({
  tab,
  toasting,
  showsFavorites,
  entries,
  triggered,
}: Readonly<{
  tab: SheetTab
  toasting: boolean
  showsFavorites: boolean
  entries: FavoriteEntry[]
  triggered: boolean
}>): boolean {
  return (
    !toasting &&
    (ROLLING.has(tab) || (showsFavorites && rollsAny(entries)) || triggered)
  )
}

/**
 * What the pane offers its seat's player of the character, as the game takes each and the
 * campaign lets them: never at a creature's pane, and none of favorites, spells prepared and
 * effects changed while the character is transformed (`shaped`), as by Wild Shape (module 0.40.0),
 * whose form's sheet can't keep them; spells, effects and Wild Shape the player's alone, never the
 * Gamemaster's page's. But from module 0.44.0 hit points set at a creature's pane too, the
 * companion's own, and while shaped, the form's, which the game sets them on: the player's alone.
 * @param prepares - Whether the game takes spells prepared from here (module 0.42.1).
 */
export function paneOffers({
  favorites,
  prepares,
  effects,
  wildShape,
  hitPoints,
  creature,
  role,
  shaped,
}: Readonly<{
  favorites?: boolean
  prepares: boolean
  effects?: true
  wildShape?: true
  hitPoints?: true
  creature?: CreatureFacts
  role: SeatRole
  shaped: boolean
}>) {
  const player = !creature && role === 'player'
  return {
    favorites: favorites === true && !creature && !shaped,
    prepare: prepares && player && !shaped,
    effects: effects === true && player && !shaped,
    wildShape: wildShape === true && player,
    hitPoints: hitPoints === true && role === 'player',
  }
}

/**
 * What the tray says of a transformation with a choice, from module 0.59.0, as it's cast: the
 * creature its player chose, or under Midi-QOL the one set creature it transforms into; those it's
 * cast at, by name, its user by the character's, as one on its user alone is (its target Self),
 * none where it's cast at no one; and whether the game transforms them as it's cast. None for any
 * other use.
 */
export function transformingOf(
  use: SheetUse | null | undefined,
  picked: Pick<Picked, 'targets' | 'self' | 'transform' | 'creature'>,
  name: string,
): LocalUse['transforming'] {
  const transform = transformOf(use)
  if (!transform || !picked.transform) return undefined
  const names = [
    ...(picked.self || use?.targets.self ? [name] : []),
    ...picked.targets.map(target => target.name),
  ]
  return {
    into: picked.creature ?? null,
    whom: names.length > 0 ? listed(names) : null,
    transformed: transform.atOnce === true,
  }
}

/** A row, or an activity beneath one, its use dropped where its seat can't cast it from here. */
function seatedUse<T extends Pick<SheetAction, 'activity'>>(
  row: T,
  choosing: boolean,
): T {
  return transformUsableAt(transformOf(row.activity), choosing)
    ? row
    : { ...row, activity: null }
}

/** A row and the activities beneath it, each as `seatedUse` has it. */
function seatedRow<T extends Pick<SheetAction, 'activity' | 'activities'>>(
  row: T,
  choosing: boolean,
): T {
  const seated = seatedUse(row, choosing)
  const activities = row.activities?.map(each => seatedUse(each, choosing))
  return activities ? { ...seated, activities } : seated
}

/** An item, and what a container holds, each as `seatedRow` has it. */
function seatedItem<T extends SheetItem | SheetContainer>(
  item: T,
  choosing: boolean,
): T {
  const seated = seatedRow(item, choosing)
  if (!('contents' in item) || !item.contents) return seated
  return {
    ...seated,
    contents: item.contents.map(inner => seatedItem(inner, choosing)),
  }
}

/**
 * The sheet as a seat uses it, from module 0.59.0: at one its player doesn't choose creatures at
 * (`choosing`), as the Gamemaster's or a companion's pane, a transformation by Challenge Rating the
 * game transforms its targets into as it's cast is used in Foundry, wherever the sheet lists it,
 * as it has no use here; as it came at any other, or where it has none.
 */
export function seatedSheet(sheet: TableSheet, choosing: boolean): TableSheet {
  if (choosing) return sheet
  const held = sheetActions(sheet).some(action =>
    needsCreature(transformOf(action.activity)),
  )
  if (!held) return sheet
  const { actions, spells, features, inventory, favorites } = sheet
  return {
    ...sheet,
    actions: actions.map(section => ({
      ...section,
      actions: section.actions.map(action => seatedRow(action, choosing)),
    })),
    spells: spells.map(section => ({
      ...section,
      spells: section.spells.map(spell => seatedRow(spell, choosing)),
    })),
    features: features.map(section => ({
      ...section,
      features: section.features.map(feature => seatedRow(feature, choosing)),
    })),
    inventory: {
      ...inventory,
      sections: inventory.sections.map(section => ({
        ...section,
        items: section.items.map(item => seatedItem(item, choosing)),
      })),
      containers: inventory.containers.map(container =>
        seatedItem(container, choosing),
      ),
    },
    favorites: favorites.map(favorite =>
      favorite.type === 'activity' ? seatedUse(favorite, choosing) : favorite,
    ),
  }
}
