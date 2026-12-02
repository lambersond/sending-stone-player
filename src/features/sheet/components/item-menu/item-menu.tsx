'use client'

import { isRestoreId, restoredKey } from './utils'
import { ChoiceMenu } from '@/features/rolling/components/roll-menu/choice-menu'
import type { ItemMenuId, Opened } from './types'
import type { EffectChoice } from '../effect-controls/types'
import type { FavoriteChoice, FavoriteMoves } from '../favoriting/types'
import type { PrepareChoice } from '../preparing/types'
import type { RestoreChoice } from '../restoring/types'
import type { MenuItem } from '@/features/rolling/types'

/**
 * A row's own menu, opened where `useItemMenu` says: each item does what its row offers, the row
 * taking focus first, so that a dialog an item opens gives it back to the row once it closes.
 */
export function ItemMenu({
  opened,
  name,
  items,
  onClose,
  favorite,
  moves,
  prepare,
  restore,
  send,
  remove,
  effect,
  onDelete,
}: Readonly<{
  opened: Opened
  name: string
  items: MenuItem<ItemMenuId>[]
  onClose: () => void
  favorite?: FavoriteChoice
  /** Where it may move among the favorites, from module 0.47.0, as `useItemMenu` has it. */
  moves?: FavoriteMoves
  prepare?: PrepareChoice
  /** What a Use spends, and the row's own uses, restored, from module 0.58.0. */
  restore?: RestoreChoice
  send?: () => void
  remove?: { open: () => void; waiting: boolean }
  effect?: EffectChoice
  onDelete?: () => void
}>) {
  return (
    <ChoiceMenu
      anchor={opened.anchor}
      point={opened.point}
      title={name}
      items={items}
      onClose={onClose}
      onChoose={choice => {
        // The row has focus as the dialog opens, so that the browser gives it back to the row,
        // not to the menu item that's gone, once the dialog closes.
        opened.anchor.focus({ preventScroll: true })
        onClose()
        switch (choice) {
          case 'favorite': {
            favorite?.choose()
            break
          }
          // Among the favorites, from module 0.47.0.
          case 'up': {
            moves?.up?.()
            break
          }
          case 'down': {
            moves?.down?.()
            break
          }
          case 'send': {
            send?.()
            break
          }
          case 'remove': {
            remove?.open()
            break
          }
          case 'delete': {
            onDelete?.()
            break
          }
          case 'prepare':
          case 'unprepare': {
            prepare?.choose()
            break
          }
          default: {
            // From module 0.58.0: Restore, by its counter's key.
            if (isRestoreId(choice)) restore?.choose(restoredKey(choice))
            else effect?.choose(choice)
          }
        }
      }}
    />
  )
}
