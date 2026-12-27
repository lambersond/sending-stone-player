import { cache, Suspense } from 'react'
import { notFound } from 'next/navigation'
import { CharacterTable } from './character-table'
import { loanEnd } from '@/db/loans'
import { getPlayerSeat } from '@/db/seats'
import { GameTableSkeleton } from '@/features/table/components/game-table/game-table-skeleton'
import { TakenBack } from '@/features/table/components/taken-back/taken-back'
import { requireUser } from '@/lib/session'
import { characterPath } from '@/utils/seat-urls'
import type { Metadata } from 'next'

/**
 * The signed-in player's seat at a character, once per request: their own character's, or from
 * item 107 one lent to them through their own character in its campaign. Signed out, to the login
 * page and back here.
 */
const findSeat = cache(async (characterId: string) => {
  const user = await requireUser(characterPath(characterId))
  return getPlayerSeat(user.id, characterId)
})

/**
 * From item 107, who last took the character back from the signed-in player, once per request:
 * read only where they have no seat at it.
 */
const findEnd = cache(async (characterId: string) => {
  const user = await requireUser(characterPath(characterId))
  return loanEnd(user.id, characterId)
})

export async function generateMetadata({
  params,
}: PageProps<'/characters/[id]'>): Promise<Metadata> {
  const { id } = await params
  const seat = await findSeat(id)
  if (seat) return { title: seat.name }
  const end = await findEnd(id)
  return { title: end?.name ?? 'Character' }
}

/**
 * A player's character's table, or from item 107 one lent to them, played as its player. Signed
 * out, to the login page and back; a character neither theirs nor lent to them, not found, unless
 * it was lent to them and taken back, which the page then says: all before anything is sent. Then
 * its table's outline, with its name, and the Lent pill and the strip's room where it's lent to
 * them, while the table is read (v0.48.0).
 */
export default async function CharacterPage({
  params,
}: PageProps<'/characters/[id]'>) {
  const { id } = await params
  const seat = await findSeat(id)
  if (!seat) {
    const end = await findEnd(id)
    if (!end) notFound()
    return <TakenBack end={end} />
  }

  return (
    <Suspense
      fallback={
        <GameTableSkeleton name={seat.name} lent={seat.guest !== undefined} />
      }
    >
      <CharacterTable seat={seat} />
    </Suspense>
  )
}
