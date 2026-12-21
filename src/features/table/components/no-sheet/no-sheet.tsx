'use client'

import { useId } from 'react'
import { CookingPot, Undo2, UserRound } from 'lucide-react'
import { EmptyState } from '@/components/empty-state/empty-state'
import { Scroller } from '@/components/scroller/scroller'
import { CONFIGURE_COOKBOOK } from '@/features/cookbook/constants'
import { JournalCard } from '@/features/notes/components/journal-card/journal-card'
import { PartySheetList } from '@/features/sheet/components/party-sheets/party-sheet-list'
import { tooLargeLine } from '@/features/table/utils/header'
import { useHandSheetPlace } from '@/hooks/use-toast-place'
import type { NotesPlace } from '@/features/notes/types'
import type { SheetSettingsProps } from '@/features/sheet/components/sheet-settings/types'
import type { CookbookEntry } from '@/features/table/types'
import type { CookbookPlace } from '@/types/cookbook'
import type { TableGroup } from '@/types/party'
import type { SeatWords } from '@/types/seats'
import type { TableView } from '@/types/table'

/** A button under why there's no sheet that opens something of its own, as the cog's do. */
const NO_SHEET_ACTION =
  'inline-flex min-h-11 items-center gap-2 rounded-xl border border-border px-4 text-sm font-medium transition-colors hover:border-primary/50 hover:bg-primary/5'

/**
 * The character's pane while it has no sheet: why, and what needs none, the party sheets it may
 * open, its journal, and in one block what the cog offers at the end of its settings: from item
 * 107 the character's loan, and the Magical Recipe Book. While it's shown, it hands up the
 * companions' row above it as its tabs, for the turn's card to start below (ROADMAP item 179).
 * @param shown - Whether it's the pane shown, of the character's and its companions'.
 * @param switcher - The companions' row of tabs above it, where the character has companions.
 * @param parties - The party sheets it may open, where there are any.
 * @param playing - Whether the character plays one of its campaign's characters, with a journal.
 * @param cookbook - Where the Magical Recipe Book is offered: the player's own seat alone.
 * @param entry - The Magical Recipe Book's button and dialog, as `useCookbookEntry` has them.
 * @param loan - From item 107, a character lent to the seat's user, as its cog says it where
 *   there's a sheet: its line, and Give back Thorin, which asks first. Never its player's Take
 *   back, which the line under the header offers, sheet or none.
 */
export function NoSheet({
  shown,
  switcher,
  name,
  withheld,
  words,
  parties,
  onOpenParty,
  playing,
  notes,
  cookbook,
  entry,
  loan,
}: Readonly<{
  shown: boolean
  switcher: HTMLElement | null
  name: string
  withheld?: TableView['sheetWithheld']
  words: SeatWords
  parties?: TableGroup[]
  onOpenParty: (id: string) => void
  playing: boolean
  notes: NotesPlace
  cookbook?: CookbookPlace
  entry: CookbookEntry
  loan?: SheetSettingsProps['loan']
}>) {
  const loanId = useId()
  useHandSheetPlace(shown, switcher, null)
  const cookbookShown = cookbook !== undefined && entry.shown
  return (
    <Scroller>
      <WhyNoSheet
        name={name}
        withheld={withheld}
        told={words.told}
        coming={words.noSheet}
      />
      {parties && (
        <div className='mx-auto w-full max-w-md px-4 pb-8'>
          <PartySheetList groups={parties} onOpen={onOpenParty} />
        </div>
      )}
      {/* The journal, which needs no sheet, nor Foundry. */}
      {playing && (
        <div className='mx-auto w-full max-w-2xl px-4 pb-8'>
          <JournalCard kind='personal' look='sheet' {...notes} />
        </div>
      )}
      {/* The character's loan (item 107) and the Magical Recipe Book (round 0.39.0), which need
          no sheet either: offered as the cog offers them, in one block. */}
      {(loan || cookbookShown) && (
        <div className='mx-auto flex w-full max-w-2xl flex-col items-start gap-2 px-4 pb-8'>
          {loan && (
            <>
              <p id={loanId} className='text-sm text-text-secondary'>
                {loan.line}
              </p>
              <button
                type='button'
                aria-haspopup='dialog'
                aria-describedby={loanId}
                onClick={loan.onOpen}
                className={NO_SHEET_ACTION}
              >
                <Undo2 aria-hidden className='size-4 shrink-0' />
                {loan.label}
              </button>
            </>
          )}
          {cookbookShown && (
            <button
              type='button'
              aria-haspopup='dialog'
              onClick={entry.open}
              className={NO_SHEET_ACTION}
            >
              <CookingPot aria-hidden className='size-4 shrink-0' />
              {CONFIGURE_COOKBOOK}
            </button>
          )}
        </div>
      )}
      {entry.modal}
    </Scroller>
  )
}

/**
 * For a character whose sheet hasn't arrived, as under a system other than dnd5e; or from module
 * 0.22.0, one the module held back for being larger than this app takes, which its Gamemaster has
 * been told.
 */
function WhyNoSheet({
  name,
  withheld,
  told,
  coming,
}: Readonly<{
  name: string
  withheld?: TableView['sheetWithheld']
  /** Who was told it was held back. */
  told: string
  /** How a sheet comes. */
  coming: string
}>) {
  if (withheld?.reason === 'tooLarge') {
    return (
      <EmptyState
        icon={UserRound}
        title={`${name}'s sheet is too large to send`}
      >
        {tooLargeLine(withheld)}
        {told}
      </EmptyState>
    )
  }
  return (
    <EmptyState icon={UserRound} title={`${name}'s sheet hasn't arrived`}>
      {coming}
    </EmptyState>
  )
}
