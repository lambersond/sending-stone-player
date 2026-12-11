import { giveBackAction, removeCharacter, takeBackAction } from './actions'
import { listCharacters } from '@/db/characters'
import { CharacterList } from '@/features/characters/components/character-list/character-list'

/**
 * The player's characters to choose from, or that they have none yet (v0.48.0: read once the page
 * has its user, their outline shimmering until then); from item 107, with those lent to them, each
 * to be given back, and those of theirs lent out, each to be taken back.
 */
export async function CharacterChoices({
  userId,
}: Readonly<{ userId: string }>) {
  const characters = await listCharacters(userId)

  return characters.length > 0 ? (
    <CharacterList
      characters={characters}
      onRemove={removeCharacter}
      giveBack={giveBackAction}
      takeBack={takeBackAction}
    />
  ) : (
    <p className='rounded-2xl border border-dashed border-border p-6 text-center text-text-secondary'>
      You have no characters yet. Join a campaign below to choose one.
    </p>
  )
}
