'use client'

import clsx from 'clsx'
import { ArrowLeft, CircleQuestionMark, Trash2 } from 'lucide-react'
import Link from 'next/link'
import { FullscreenButton } from '@/components/fullscreen-button/fullscreen-button'
import { LiveStatus } from '@/components/live-status/live-status'
import { ConfirmDialog } from '@/components/modal/confirm-dialog'
import {
  HEADER_ICON_BUTTON,
  TABLE_HEADER_BOX,
  TABLE_HEADER_BUTTON,
} from '@/constants/buttons'
import { GM_PILL } from '@/constants/pills'
import { DeleteCharacterWarning } from '@/features/characters/components/character-list/delete-character-warning'
import { deleteEnds } from '@/features/characters/components/character-list/utils'
import { HELP_TITLE } from '@/features/help/constants'
import {
  GM_NAME_PAIR,
  TABLE_HEADER_BAR,
  TABLE_HEADER_BUTTONS,
  TABLE_HEADER_LEAD,
  TABLE_NAME,
  TABLE_NAME_ROW,
} from '@/features/table/constants'
import {
  campaignAndGame,
  headerLine,
  liveState,
  namePill,
  subtitle,
} from '@/features/table/utils/header'
import type { ShowHelp } from '@/features/help/types'
import type { Tab } from '@/features/table/types'
import type { Character } from '@/types/character'
import type { Connection, TableCombat, TableView } from '@/types/table'
import type { Ref } from 'react'

/**
 * The table's header: back to the character's campaigns or characters; its name, with the GM pill
 * at the Gamemaster's seat (#156), or from item 107 the Lent pill at a character lent to the
 * seat's user, and what's happening in the tab shown; the live state, Help (ROADMAP item 12), full
 * screen, and for its player, a way to delete it, which from item 107 says the loans it ends.
 * @param ref - The header, which the sheet's roll toasts start below where nothing under it takes
 *   them: not the sheet's tabs or the prompts under them, nor from item 147 the turn panel's strip
 *   where it leaves room (`resultsStart`).
 * @param playing - Whether the character plays one of its campaign's characters.
 * @param lent - Whether the character is lent to the seat's user (item 107), as a player: it has
 *   no Delete then, as `deleteCharacter` isn't given, and goes back to their own characters.
 * @param onHelp - Opens Help, focus coming back to its button once it closes.
 * @param encounter - The encounter the Combat tab shows (item 36), which its line reads there.
 */
export function TableHeader({
  ref,
  character,
  gm,
  playing,
  view,
  tab,
  encounter,
  connection,
  onHelp,
  deleteCharacter,
  lent = false,
}: Readonly<{
  ref: Ref<HTMLElement>
  character: Character
  gm: boolean
  lent?: boolean
  playing: boolean
  view: TableView
  tab: Tab
  encounter?: TableCombat
  connection: Connection
  onHelp: ShowHelp
  deleteCharacter?: () => Promise<void>
}>) {
  const pill = namePill(gm, lent)
  // At the player's own seat, where Delete is, the strip's links are those lent to them through it.
  const ends = deleteEnds(character.name, view.lentTo, view.alsoPlaying ?? [])
  return (
    <header ref={ref} className={TABLE_HEADER_BAR}>
      <div className={TABLE_HEADER_LEAD}>
        <Link
          // Back to the campaign it was opened from, chosen on the campaigns page (round
          // 0.39.0).
          href={
            gm
              ? `/campaigns?campaign=${encodeURIComponent(character.campaignId ?? '')}`
              : '/characters'
          }
          aria-label={gm ? 'Your campaigns' : 'All characters'}
          className={`-ml-1.5 sm:-ml-3 ${HEADER_ICON_BUTTON}`}
        >
          <ArrowLeft aria-hidden className='size-5' />
        </Link>
        <div className='min-w-0'>
          {/* On a wide screen, the class and subclass follow the name, cut short before it
            is. Narrower, the line under the name has them, on the Character tab. */}
          <div className={TABLE_NAME_ROW}>
            {pill ? (
              // The name and its pill stand where the name alone does, and only the name is cut
              // short, so a long one on a phone never pushes the pill out of view.
              <div className={GM_NAME_PAIR}>
                <h1 className={clsx('min-w-0', TABLE_NAME)}>
                  {character.name}
                </h1>
                <span className={GM_PILL}>
                  {pill.word}
                  <span className='sr-only'>{pill.said}</span>
                </span>
              </div>
            ) : (
              <h1 className={clsx('max-w-full shrink-0', TABLE_NAME)}>
                {character.name}
              </h1>
            )}
            {playing && view.sheet && (
              <p className='hidden min-w-0 truncate text-sm text-text-secondary lg:block'>
                {headerLine(view.sheet)}
              </p>
            )}
          </div>
          <p
            className={clsx(
              'truncate text-sm text-text-secondary',
              playing && 'lg:hidden',
            )}
          >
            {subtitle(tab, view, character, encounter)}
          </p>
          {playing && (
            <p className='hidden truncate text-sm text-text-secondary lg:block'>
              {campaignAndGame(view, character)}
            </p>
          )}
        </div>
      </div>
      <div className={TABLE_HEADER_BUTTONS}>
        <LiveStatus state={liveState(playing, view, connection)} />
        <button
          type='button'
          aria-label={HELP_TITLE}
          title={HELP_TITLE}
          aria-haspopup='dialog'
          onClick={event => onHelp(event.currentTarget)}
          className={TABLE_HEADER_BUTTON}
        >
          <CircleQuestionMark aria-hidden className='size-4' />
        </button>
        <FullscreenButton />
        {!gm && deleteCharacter && (
          <ConfirmDialog
            trigger={<Trash2 aria-hidden className='size-4' />}
            triggerLabel={`Delete ${character.name}`}
            triggerClassName={`${TABLE_HEADER_BOX} rounded-lg text-text-secondary transition-colors hover:bg-danger/10 hover:text-danger`}
            title={`Delete ${character.name}?`}
            confirmLabel='Delete'
            onConfirm={deleteCharacter}
            danger
          >
            <DeleteCharacterWarning name={character.name} ends={ends} />
          </ConfirmDialog>
        )}
      </div>
    </header>
  )
}
