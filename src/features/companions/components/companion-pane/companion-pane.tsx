'use client'

import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import clsx from 'clsx'
import { LoaderCircle, Package } from 'lucide-react'
import { useCompanionView } from '@/features/companions/hooks/use-companion-view'
import {
  awayWords,
  relationOf,
  unplacedWords,
} from '@/features/companions/utils'
import { CharacterPane } from '@/features/sheet/components/character-pane/character-pane'
import { TableApiContext } from '@/hooks/use-table-api'
import { TableReadContext } from '@/hooks/use-table-read'
import { useHandSheetPlace } from '@/hooks/use-toast-place'
import { megabytes } from '@/utils/format-amount'
import { seatWords } from '@/utils/seat-words'
import type { TableSeat } from '@/types/character'
import type { SheetWithheld } from '@/types/sending-stone'
import type { Connection, CreatureFacts, RowCompanion } from '@/types/table'

/**
 * The box of a note under a companion's sheet's tabs: that it's gone, on no scene, or on another. A
 * name too long for a line, the companion's or its character's, is broken to fit.
 */
const NOTE =
  'shrink-0 border-b border-warning/40 bg-warning/10 px-4 py-2.5 text-sm wrap-break-word md:px-8'

/**
 * A companion's pane beside its character's, as its tab's panel (module 0.36.0): its own sheet,
 * read through its own routes, rolling as itself, its tray and toasts its own, its dice thrown on
 * the page's one renderer. Its view is asked for as it mounts, then kept current only while it's
 * shown. While its sheet hasn't come, or was too large to send, it says so, and takes focus itself,
 * handing it to its sheet's tabs once the sheet comes; and while shown so, it hands up the
 * companions' row as its tabs, for the turn's card to start below (ROADMAP item 179). Once the
 * companion is no longer the character's, its sheet stays as it was, a note under its tabs saying
 * so, and nothing on it rolls. From module 0.41.0, the saves the game asks of it are asked on its
 * own banner, as a character's are, with its own modifiers. From module 0.51.0, while it's on
 * another scene, a note under its tabs says so, and it rolls as ever. From module 0.54.0, a
 * constant companion with no token on any scene says so in its note, its portrait ringed in dashes,
 * and its attacks and uses are offered at no one in the encounter.
 * @param companion - As the row has it.
 * @param name - Its name as the row says it, numbered where repeated, such as "Bat 2".
 * @param character - The character's name.
 * @param shown - Whether it's the pane shown.
 * @param version - The campaign's version, as the table has it: the pane is read at once as the
 *   table hears of a later one.
 * @param tableConnection - Whether the table can be read, by its own poll alone: the pane is read
 *   at once as it can be again.
 * @param switcher - The companions' row of tabs above it.
 * @param gone - Whether the row marks it gone.
 * @param manualDice - The character's own way of typing in their dice, which a companion's follow.
 */
export function CompanionPane({
  seat,
  companion,
  name,
  character,
  shown,
  version,
  tableConnection,
  switcher = null,
  gone,
  onPending,
  onBusy,
  onReconnecting,
  onLost,
  header,
  manualDice,
}: Readonly<{
  seat: TableSeat
  companion: RowCompanion
  name: string
  character: string
  shown: boolean
  version: number
  tableConnection?: Connection
  switcher?: HTMLElement | null
  gone: boolean
  onPending?: (pending: boolean) => void
  onBusy?: (busy: boolean) => void
  /** Told whether its view can't be read, so the page says it's reconnecting while it's shown. */
  onReconnecting?: (reconnecting: boolean) => void
  /**
   * Told once its route says it's gone (404), which the row may still list, as one that left and
   * came back between two of the page's polls: its view is asked for no more after.
   */
  onLost?: () => void
  /**
   * The table's header, which its toasts start below where nothing under it takes them: not its
   * tabs or the prompts under them, nor from item 147 the turn panel's strip where it leaves room.
   */
  header?: HTMLElement | null
  manualDice?: { on: boolean; onChange: (on: boolean) => void }
}>) {
  const { key } = companion
  const api = `${seat.api}/companions/${key}`
  const characterId = `${seat.key}:c:${key}`
  // Its rolls, texts and follows go through its own routes, under its own key.
  const own = useMemo(
    () => ({ role: seat.role, api, key: characterId }),
    [seat.role, api, characterId],
  )
  const {
    view,
    gone: lost,
    connection,
    readAgain,
  } = useCompanionView(api, { active: shown, version, tableConnection })
  const left = gone || lost || view?.connected === false
  // What a companion still its character's has made in the game; nothing once it's left.
  const live = left ? undefined : view
  // So that the page mounts it afresh, where its next view still lists the companion.
  useEffect(() => {
    if (lost) onLost?.()
  }, [lost, onLost])
  const reconnecting = connection === 'reconnecting'
  useEffect(() => {
    onReconnecting?.(reconnecting)
  }, [reconnecting, onReconnecting])
  const words = seatWords(seat.role)
  const { game } = words
  // Whose it is, for its header and the words its tray says; and from module 0.54.0, whether it's
  // a constant companion with no token on any scene, as its view last said.
  const { kind, from } = companion
  const unplaced = live?.companion?.unplaced === true
  const creature = useMemo<CreatureFacts>(
    () => ({
      name,
      relation: relationOf(kind, character, from),
      ...(unplaced && { unplaced: true as const }),
    }),
    [name, kind, from, character, unplaced],
  )

  // Focus on the panel while its sheet was on its way moves into the sheet's own tabs as it comes.
  const panel = useRef<HTMLDivElement>(null)
  const focused = useRef(false)
  const ready = view?.sheet !== undefined
  // With no sheet of its own yet, no tabs: the companions' row is what the card starts below.
  useHandSheetPlace(shown && !ready, switcher, null)
  useLayoutEffect(() => {
    if (!ready || !focused.current) return
    focused.current = false
    panel.current
      ?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')
      ?.focus()
  }, [ready])

  // Under the sheet's tab row, as the prototype draws it: gone first, then on no scene (module
  // 0.54.0), then away (module 0.51.0).
  let note
  if (left) note = <GoneNote name={name} character={character} game={game} />
  else if (unplaced) note = <AwayNote words={unplacedWords(name, words)} />
  else if (live?.companion?.away)
    note = <AwayNote words={awayWords(name, words)} />

  let body
  if (view?.sheet) {
    body = (
      <CharacterPane
        characterId={characterId}
        name={name}
        sheet={view.sheet}
        combat={view.combat}
        // A companion no longer the character's has nothing made in the game.
        rollsToTable={live?.rollsToTable}
        rollFeatures={live?.rollFeatures}
        // The saves the game asks of it, from module 0.41.0, on its own banner, answered here.
        prompts={live?.prompts}
        // The dice the game asks for later in its own typed rolls' runs, from module 0.44.0.
        diceAsks={live?.diceAsks}
        // Its hit points set from here, from module 0.44.0, its player's alone, whatever the rolls.
        hitPoints={live?.hitPoints}
        gmRolls={view.gmRolls}
        header={header}
        manualDice={view.manualDice?.offered ? manualDice : undefined}
        creature={creature}
        shown={shown}
        onPending={onPending}
        onBusy={onBusy}
        follows={view.initiative.after}
        locked={left}
        idPrefix={`creature-${key}-`}
        note={note}
        // With no token, from module 0.54.0, it attacks and uses at no one in the encounter.
        targetless={unplaced}
      />
    )
  } else if (left) {
    body = <GoneNote name={name} character={character} game={game} short />
  } else {
    body = <NoCreatureSheet name={name} withheld={view?.sheetWithheld} />
  }

  return (
    <TableApiContext value={own}>
      <div
        ref={panel}
        role='tabpanel'
        id={`creature-panel-${key}`}
        aria-labelledby={`creature-tab-${key}`}
        hidden={!shown}
        // With no sheet to show yet, the panel itself is in the Tab order.
        tabIndex={ready ? undefined : 0}
        onFocus={event => {
          if (event.target === event.currentTarget) focused.current = true
        }}
        onBlur={event => {
          if (event.target === event.currentTarget) focused.current = false
        }}
        className={clsx(
          'min-h-0 min-w-0 flex-1 flex-col',
          shown ? 'flex' : 'hidden',
        )}
      >
        {/* Its own view read again as the game answers one of its rolls (ROADMAP item 39). */}
        <TableReadContext value={readAgain}>{body}</TableReadContext>
      </div>
    </TableApiContext>
  )
}

/**
 * Says a companion is no longer its character's in the game, as a note under the tabs of its
 * sheet, kept as it was; or alone, where its sheet never came.
 * @param short - With no sheet under it.
 */
function GoneNote({
  name,
  character,
  game,
  short = false,
}: Readonly<{
  name: string
  character: string
  /** The game, in a sentence, as the seat says it. */
  game: string
  short?: boolean
}>) {
  return (
    <p role='note' className={NOTE}>
      {short
        ? `${name} is no longer with ${character} in ${game}.`
        : `${name} is no longer with ${character} in ${game}. Its sheet is as it was; nothing more can be rolled for it here.`}
    </p>
  )
}

/**
 * Says a companion is on another scene than the active one, from module 0.51.0, or from module
 * 0.54.0 on none, as a note under the tabs of its sheet, which still rolls.
 * @param words - Its sentence, as `awayWords` or `unplacedWords` makes it.
 */
function AwayNote({ words }: Readonly<{ words: string }>) {
  return (
    <p role='note' className={NOTE}>
      {words}
    </p>
  )
}

/**
 * In place of a companion's sheet, while it hasn't come; or for one the module held back, as too
 * large to send, how large it was, where it said. Its line, centred, is as wide as its longest
 * word under `wrap-break-word`: only `wrap-anywhere` breaks a long name to fit.
 */
function NoCreatureSheet({
  name,
  withheld,
}: Readonly<{ name: string; withheld?: SheetWithheld }>) {
  const large = withheld?.reason === 'tooLarge'
  let words = `${name}’s sheet hasn’t arrived yet.`
  if (large) {
    words =
      typeof withheld.bytes === 'number'
        ? `${name}’s sheet is too large to send (${megabytes(withheld.bytes, Math.ceil)}).`
        : `${name}’s sheet is too large to send.`
  }
  return (
    <div className='flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center'>
      {large ? (
        <span className='flex size-12 items-center justify-center rounded-2xl bg-warning/10 text-warning'>
          <Package aria-hidden className='size-6' />
        </span>
      ) : (
        <span className='flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary-text'>
          <LoaderCircle
            aria-hidden
            className='size-6 motion-safe:animate-spin'
          />
        </span>
      )}
      <p className={clsx('font-semibold wrap-anywhere', large && 'max-w-sm')}>
        {words}
      </p>
    </div>
  )
}
