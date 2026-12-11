import clsx from 'clsx'
import { ChevronRight } from 'lucide-react'
import Link from 'next/link'
import {
  CHARACTER_AVATAR,
  CHARACTER_LIST,
  CHARACTER_ROW,
  CHARACTER_ROW_LINK,
} from './constants'
import { LentRow } from './lent-row'
import { RemoveCharacterButton } from './remove-character-button'
import { characterLinkId, listRows, rowLine } from './utils'
import { Avatar } from '@/components/avatar/avatar'
import type { CharacterListProps } from './types'
import type { Character } from '@/types/character'

/**
 * The player's characters, each a link to its page with its Delete; from item 107, after each,
 * those lent to them through it, with Give back.
 */
export function CharacterList({
  characters,
  onRemove,
  giveBack,
}: Readonly<CharacterListProps>) {
  return (
    <ul className={CHARACTER_LIST}>
      {listRows(characters).map(row =>
        row.kind === 'own' ? (
          <OwnRow
            key={row.character.id}
            character={row.character}
            onRemove={onRemove}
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

/** One of the player's own characters: its link, by an id focus can be given to, and its Delete. */
function OwnRow({
  character,
  onRemove,
}: Readonly<{
  character: Character
  onRemove: CharacterListProps['onRemove']
}>) {
  return (
    <li
      className={clsx(
        CHARACTER_ROW,
        'group pr-2 transition-colors hover:border-primary/50',
      )}
    >
      <Link
        id={characterLinkId(character.id)}
        href={`/characters/${character.id}`}
        className={clsx(CHARACTER_ROW_LINK, 'rounded-l-2xl')}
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
        onRemove={onRemove}
      />
    </li>
  )
}
