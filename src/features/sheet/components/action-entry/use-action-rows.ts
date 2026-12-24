import { createElement, Fragment, useMemo, type ReactNode } from 'react'
import { useActionInfo } from '../action-info/use-action-info'
import { useDescriptionActions } from '../description-actions/use-description-actions'
import { useLinkMenus } from '../description-link/use-link-menus'
import { useDamageRolls } from './use-damage-rolls'
import { useD20Rolls } from '@/features/rolling/components/d20-rolls/use-d20-rolls'
import { useCastOff } from '@/features/sheet/hooks/use-cast-off'
import { useShownCounter } from '@/features/sheet/hooks/use-shown-counter'
import { useTableRole } from '@/hooks/use-table-api'
import { castIndex } from '@/utils/casts'
import type { TableDamage, ActionRows } from './types'
import type {
  SheetRoll,
  SheetDamageRoll,
  SheetFormulaRoll,
  DamageModifiers,
} from '@/types/roll'
import type { CharacterSheet, SheetAction } from '@/types/sending-stone'

/**
 * What every action's row needs, on a tab or among the favorites, with the menus and dialogs its
 * rolls open in `dialogs`, to be put on the page.
 */
export function useActionRows({
  characterId,
  sheet,
  onRoll,
  onRollDamage,
  onRollFormula,
  onUse,
  tableDamage,
}: Readonly<{
  characterId: string
  /**
   * Its spellbook, and wherever a spell an item casts is listed with how it's cast, or one of an
   * item's activities is, for the dialog that says what there is to read of it; what the character
   * concentrates on, for each row to know the spells held; and a creature's legendary actions.
   */
  sheet: Pick<
    CharacterSheet,
    | 'spells'
    | 'actions'
    | 'inventory'
    | 'features'
    | 'favorites'
    | 'classes'
    | 'effects'
    | 'skills'
    | 'concentration'
    | 'creature'
  >
  onRoll: (roll: SheetRoll) => void
  onRollDamage: (roll: SheetDamageRoll) => void
  /** Rolls an activity's own formula, such as a light's radius. */
  onRollFormula?: (roll: SheetFormulaRoll) => void
  /** Uses a spell or feature in the Gamemaster's game, while it takes them. */
  onUse?: (action: SheetAction, modifiers?: DamageModifiers) => void
  /** What the game does with damage, while it takes it. */
  tableDamage?: TableDamage
}>): { rows: ActionRows; dialogs: ReactNode } {
  const spellbook = sheet.spells
  const casts = useMemo(() => castIndex(sheet), [sheet])
  // The counters a row's menu restores, from module 0.58.0, found as the sheet shows them, read
  // once for the sheet whatever the number of rows.
  const counter = useShownCounter(sheet)
  const { actions: d20, dialogs } = useD20Rolls(onRoll)
  // A check an activity asks for rolls as a description's does, against its DC; and damage on its
  // own asks its kind from its chip, as a description's damage does.
  const { menus, dialogs: checks } = useLinkMenus(useDescriptionActions())
  const { actions: damage, dialogs: damageMenu } = useDamageRolls(
    onRollDamage,
    tableDamage,
    menus,
    spellbook,
  )
  // "Turn off Cast with no slots left", this seat's on this device (item 139).
  const castOff = useCastOff(useTableRole() === 'gm').greys
  const { concentration } = sheet
  const held = useMemo(
    () =>
      concentration &&
      new Map(
        concentration.effects.flatMap(effect =>
          effect.item ? [[effect.item, effect] as const] : [],
        ),
      ),
    [concentration],
  )
  const rows = {
    characterId,
    spellbook,
    casts,
    d20,
    damage,
    held,
    ...(onUse && {
      use: {
        onUse,
        sendsAlone: tableDamage?.sendsAlone === true,
        castOff,
      },
    }),
    ...(onRollFormula && { formula: onRollFormula }),
    menus,
    recharges: tableDamage?.recharges === true,
    counter,
    legendary: !!sheet.creature?.legendary,
  }
  const { show: about, dialog: info } = useActionInfo(rows, sheet)
  return {
    rows: { ...rows, about },
    dialogs: createElement(Fragment, null, dialogs, damageMenu, info, checks),
  }
}
