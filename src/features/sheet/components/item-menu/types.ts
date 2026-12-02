import type { FavoriteChoiceId } from '../favoriting/types'
import type { MenuPoint } from '@/features/rolling/types'
import type { EffectOp, PrepareOp } from '@/types/sending-stone'

/** Where the menu was opened: the row, and where on it, if a pointer opened it. */
export type Opened = { anchor: HTMLElement; point?: MenuPoint }

/** A Restore item's id, from module 0.58.0: `restore:` and its counter's key. */
export type RestoreId = `restore:${string}`

/** What a row's menu's items are: each offer of it, by what it does. */
export type ItemMenuId =
  FavoriteChoiceId | PrepareOp | 'send' | 'remove' | EffectOp | RestoreId
