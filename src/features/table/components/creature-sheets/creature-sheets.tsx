'use client'

import { useState, type ReactNode } from 'react'
import clsx from 'clsx'
import { NoSheet } from '../no-sheet/no-sheet'
import { CompanionAskNotice } from '@/features/companions/components/companion-ask-notice/companion-ask-notice'
import { CompanionPane } from '@/features/companions/components/companion-pane/companion-pane'
import { CreatureSwitcher } from '@/features/companions/components/creature-switcher/creature-switcher'
import { CharacterPane } from '@/features/sheet/components/character-pane/character-pane'
import { switcherCreatures } from '@/features/table/utils/creatures'
import type { NotesPlace } from '@/features/notes/types'
import type { SheetSettingsProps } from '@/features/sheet/components/sheet-settings/types'
import type {
  CompanionRow,
  CookbookEntry,
  DiceSwitch,
} from '@/features/table/types'
import type { Character, TableSeat } from '@/types/character'
import type { CookbookPlace } from '@/types/cookbook'
import type { TableGroup } from '@/types/party'
import type { SeatWords } from '@/types/seats'
import type { Connection, TableView } from '@/types/table'

/**
 * The character's own pane, and the companions' mounted, in the row's order, with the row of tabs
 * that switches between them above, from module 0.36.0, where the character has companions.
 * @param connection - Whether the table can be read, by its own poll alone, not a companion's.
 * @param companions - The row of companions, as `useCompanionRow` keeps it.
 * @param asking - Whether the game asks a save of the character, or its player's dice, that still
 *   waits.
 * @param header - The table's header, which the sheets' roll toasts start below where nothing under
 *   it takes them (item 147, `resultsStart`).
 * @param parties - The party sheets the character may open, where there are any.
 * @param playing - Whether the character plays one of its campaign's characters.
 * @param entry - The Magical Recipe Book's button and dialog with no sheet, as `useCookbookEntry`
 *   has them.
 * @param loan - From item 107, the character's loan, in its own pane's cog.
 * @param noSheetLoan - From item 107, the character's loan with no sheet, under why there's none:
 *   the guest's Give back, as the absent player's Take back is under the header already.
 */
export function CreatureSheets({
  character,
  seat,
  view,
  connection,
  companions,
  words,
  asking,
  header,
  diceSwitch,
  notes,
  cookbook,
  loan,
  noSheetLoan,
  entry,
  parties,
  onOpenParty,
  playing,
}: Readonly<{
  character: Character
  seat: TableSeat
  view: TableView
  connection: Connection
  companions: CompanionRow
  words: SeatWords
  asking: boolean
  header: HTMLElement | null
  diceSwitch?: DiceSwitch
  notes: NotesPlace
  cookbook?: CookbookPlace
  loan?: SheetSettingsProps['loan']
  noSheetLoan?: SheetSettingsProps['loan']
  entry: CookbookEntry
  parties?: TableGroup[]
  onOpenParty: (id: string) => void
  playing: boolean
}>) {
  const {
    row,
    names,
    numbers,
    generations,
    waiting,
    waitingKeys,
    chosen,
    choose,
    paneMarks,
    reportersOf,
    panes,
    openCompanion,
  } = companions
  // From module 0.36.0, the character's companions, each with a tab above the sheet.
  const switching = row.length > 0
  const creatures = switcherCreatures({
    character: character.name,
    view,
    asking,
    asksForRoll: words.asksForRoll,
    row,
    numbers,
    waitingKeys,
    paneMarks,
  })
  const selfShown = chosen === 'self'
  // The row's element, which a pane shown with no sheet hands up as its tabs (ROADMAP item 179).
  const [switcher, setSwitcher] = useState<HTMLElement | null>(null)
  return (
    <>
      {switching && (
        <CreatureSwitcher
          creatures={creatures}
          chosen={chosen}
          onChoose={choose}
          mounted={new Set(panes)}
          character={character.name}
          role={seat.role}
          ref={setSwitcher}
        />
      )}
      <div
        id='creature-panel-self'
        {...(switching && {
          role: 'tabpanel',
          'aria-labelledby': 'creature-tab-self',
        })}
        hidden={switching && !selfShown}
        // With no sheet, and so no sheet's panel, it takes focus where that would (`shownPanels`),
        // as after its player's Take back (item 107).
        tabIndex={view.sheet ? undefined : -1}
        className={clsx(
          'min-h-0 min-w-0 flex-1 flex-col outline-none',
          switching && !selfShown ? 'hidden' : 'flex',
        )}
      >
        {view.sheet ? (
          <OwnSheet
            shown={selfShown}
            seat={seat}
            character={character}
            view={view}
            sheet={view.sheet}
            header={header}
            onOpenParty={onOpenParty}
            diceSwitch={diceSwitch}
            notes={notes}
            cookbook={cookbook}
            loan={loan}
            companionNotice={
              waiting.length > 0 && (
                <CompanionAskNotice asked={waiting} onShow={openCompanion} />
              )
            }
          />
        ) : (
          <NoSheet
            shown={selfShown}
            switcher={switcher}
            name={character.name}
            withheld={view.sheetWithheld}
            words={words}
            parties={parties}
            onOpenParty={onOpenParty}
            playing={playing}
            notes={notes}
            cookbook={cookbook}
            entry={entry}
            loan={noSheetLoan}
          />
        )}
      </div>
      {row
        .filter(({ key }) => panes.includes(key))
        .map(companion => (
          <CompanionPane
            // Mounted afresh when it comes back after it had gone, as its view stops for good.
            key={`${companion.key}:${generations.get(companion.key) ?? 0}`}
            seat={seat}
            companion={companion}
            name={names.get(companion.key) ?? companion.name}
            character={character.name}
            shown={chosen === companion.key}
            version={view.version}
            tableConnection={connection}
            switcher={switcher}
            gone={companion.gone === true}
            {...reportersOf(companion.key)}
            header={header}
            manualDice={diceSwitch}
          />
        ))}
    </>
  )
}

/**
 * The character's own sheet, its rolls shared with its companions' on the table's one renderer;
 * what the game takes from it only while the character is in its campaign's game.
 * @param sheet - Its sheet, as the view has it.
 */
function OwnSheet({
  shown,
  seat,
  character,
  view,
  sheet,
  header,
  onOpenParty,
  diceSwitch,
  notes,
  cookbook,
  loan,
  companionNotice,
}: Readonly<{
  shown: boolean
  seat: TableSeat
  character: Character
  view: TableView
  sheet: NonNullable<TableView['sheet']>
  header: HTMLElement | null
  onOpenParty: (id: string) => void
  diceSwitch?: DiceSwitch
  notes: NotesPlace
  cookbook?: CookbookPlace
  loan?: SheetSettingsProps['loan']
  companionNotice: ReactNode
}>) {
  return (
    <CharacterPane
      shown={shown}
      characterId={seat.key}
      name={character.name}
      sheet={sheet}
      combat={view.combat}
      // A character no longer in the campaign's game has no rolls made there.
      rollsToTable={view.connected ? view.rollsToTable : undefined}
      rollFeatures={view.connected ? view.rollFeatures : undefined}
      prompts={view.connected ? view.prompts : undefined}
      // The dice the game asks for later in its player's typed rolls' runs (module 0.44.0).
      diceAsks={view.connected ? view.diceAsks : undefined}
      gmRolls={view.gmRolls}
      header={header}
      // Nor its items and coins moved there (module 0.31.0), by either seat.
      moves={view.connected ? view.moves : undefined}
      // Nor its items removed there (module 0.33.0), by either seat.
      removes={view.connected && view.removes === true}
      // Nor its coins added or taken away there (module 0.49.0), by either seat.
      coins={view.connected ? view.coins : undefined}
      favorites={view.connected && view.favorites === true}
      favoriteOrders={view.connected && view.favoriteOrders === true}
      // Its own effects turned off, on and deleted (module 0.39.0): the player's alone, at the
      // character's own pane, never a companion's.
      effects={view.effects}
      // Wild Shape from here (module 0.40.0): the player's alone, at the character's own
      // pane, never a companion's.
      wildShape={view.wildShape}
      // Its hit points set from here (module 0.44.0): the player's alone, whatever the rolls, its
      // form's while shaped.
      hitPoints={view.connected ? view.hitPoints : undefined}
      actorId={character.actorId ?? undefined}
      // The party sheets it may open, on its Inventory tab (module 0.30.0).
      parties={view.groups && { groups: view.groups, onOpen: onOpenParty }}
      manualDice={diceSwitch}
      notes={notes}
      cookbook={cookbook}
      loan={loan}
      // Which of its companions the game asks a save of, from module 0.41.0.
      companionNotice={companionNotice}
    />
  )
}
