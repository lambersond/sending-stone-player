import { useId } from 'react'
import clsx from 'clsx'
import { ChevronRight } from 'lucide-react'
import Link from 'next/link'
import {
  CHARACTER_AVATAR,
  CHARACTER_CARD,
  CHARACTER_CARD_ROW,
  CHARACTER_LIST,
  CHARACTER_ROW,
  CHARACTER_ROW_LINK,
} from './constants'
import { LentRow } from './lent-row'
import { RemoveCharacterButton } from './remove-character-button'
import { TakeBackButton } from './take-back-button'
import { characterLinkId, deleteEnds, listRows, rowLine } from './utils'
import { Avatar } from '@/components/avatar/avatar'
import { LOAN_STRIP, LOAN_WORDS } from '@/features/loans/constants'
import { lentOutWords } from '@/features/loans/utils'
import type { CharacterListProps } from './types'
import type { ListedCharacter } from '@/types/loans'

/**
 * The player's characters, each a link to its page with its Delete; from item 107, under one of
 * theirs the Gamemaster has lent out, who plays it, with Take back, and after each, those lent to
 * them through it, with Give back.
 */
export function CharacterList({
  characters,
  onRemove,
  giveBack,
  takeBack,
}: Readonly<CharacterListProps>) {
  return (
    <ul className={CHARACTER_LIST}>
      {listRows(characters).map(row =>
        row.kind === 'own' ? (
          <OwnRow
            key={row.character.id}
            character={row.character}
            onRemove={onRemove}
            takeBack={takeBack}
          />
        ) : (
          <LentRow
            key={row.loan.loanId}
            loan={row.loan}
            backId={row.backId}
            giveBack={giveBack}
          />
        ),
      )}
    </ul>
  )
}

/**
 * One of the player's own characters: its link, by an id focus can be given to, and its Delete,
 * which from item 107 says the loans it ends; while it's lent, beneath them inside its card, who
 * plays it, and Take back (P6).
 */
function OwnRow({
  character,
  onRemove,
  takeBack,
}: Readonly<{
  character: ListedCharacter
  onRemove: CharacterListProps['onRemove']
  takeBack: CharacterListProps['takeBack']
}>) {
  const lineId = useId()
  const { lentTo } = character
  const row = (
    <>
      <Link
        id={characterLinkId(character.id)}
        href={`/characters/${character.id}`}
        className={clsx(
          CHARACTER_ROW_LINK,
          lentTo ? 'rounded-tl-2xl' : 'rounded-l-2xl',
        )}
      >
        <Avatar
          name={character.name}
          className={clsx(CHARACTER_AVATAR, 'text-lg')}
        />
        <span className='min-w-0 flex-1'>
          <span className='block truncate font-medium'>{character.name}</span>
          <span className='block truncate text-sm text-text-secondary'>
            {rowLine(character)}
          </span>
        </span>
        <ChevronRight
          aria-hidden
          className='size-5 text-text-secondary transition-colors group-hover:text-primary'
        />
      </Link>
      <RemoveCharacterButton
        characterId={character.id}
        name={character.name}
        ends={deleteEnds(character.name, lentTo, character.held)}
        onRemove={onRemove}
      />
    </>
  )
  if (!lentTo) {
    return (
      <li
        className={clsx(
          CHARACTER_ROW,
          'group pr-2 transition-colors hover:border-primary/50',
        )}
      >
        {row}
      </li>
    )
  }
  return (
    <li className={CHARACTER_CARD}>
      <div className={CHARACTER_CARD_ROW}>{row}</div>
      <div className={LOAN_STRIP}>
        <p id={lineId} className={LOAN_WORDS}>
          {lentOutWords(lentTo.name, character.name)}
        </p>
        {/* Drawn anew for each loan, so that focus leaves for the link only as the strip it was
            asked from goes, though Take back ended nothing and the row came back with another. */}
        <TakeBackButton
          key={lentTo.loanId}
          characterId={character.id}
          name={character.name}
          lentTo={lentTo}
          describedBy={lineId}
          takeBack={takeBack}
        />
      </div>
    </li>
  )
}
