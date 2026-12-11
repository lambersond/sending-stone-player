'use client'

import { GmNote } from '../gm-note/gm-note'
import { LentOutNote } from '../lent-out-note/lent-out-note'
import { NotConnected } from '../not-connected/not-connected'
import { WildShapeEnded } from '@/features/sheet/components/wild-shape/wild-shape-ended'
import type { Character } from '@/types/character'
import type { TableView } from '@/types/table'

/**
 * What the table says under its header: first, from item 107, at its player's own page while the
 * character is lent, who plays it, with Take back; at the Gamemaster's seat (#156), where their
 * rolls go; for a character no longer in its campaign's game, that only public messages show; and
 * a Wild Shape the game ended.
 * @param playing - Whether the character plays one of its campaign's characters.
 * @param seatKey - The seat's key, as its table page has it.
 * @param addBack - How the seat's words say the character is added back to the game.
 * @param panels - The panel shown under the notices, as `shownPanels` finds it, where focus goes as
 *   one is dismissed.
 * @param onTakeBack - Opens Take back's confirm, at the player's own page alone, while the view
 *   says the character is lent (`lentTo`).
 */
export function TableNotices({
  gm,
  playing,
  view,
  character,
  seatKey,
  addBack,
  panels,
  onTakeBack,
}: Readonly<{
  gm: boolean
  playing: boolean
  view: TableView
  character: Character
  seatKey: string
  addBack: string
  panels: readonly string[]
  onTakeBack?: () => void
}>) {
  return (
    <>
      {view.lentTo && onTakeBack && (
        <LentOutNote
          guest={view.lentTo.name}
          name={character.name}
          onTakeBack={onTakeBack}
        />
      )}
      {gm && <GmNote name={character.name} rolls={view.gm?.rolls ?? 'off'} />}
      {playing && view.campaign && !view.connected && (
        <NotConnected
          name={character.name}
          campaign={view.campaign.title}
          addBack={addBack}
        />
      )}
      {/* The game ended a Wild Shape (module 0.40.0): why, until dismissed. */}
      {playing && (
        <WildShapeEnded
          sheet={view.sheet}
          name={character.name}
          seat={seatKey}
          panels={panels}
        />
      )}
    </>
  )
}
