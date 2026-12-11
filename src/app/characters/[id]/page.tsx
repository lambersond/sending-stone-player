import { cache, Suspense } from 'react'
import { notFound } from 'next/navigation'
import { CharacterTable } from './character-table'
import { getPlayerSeat } from '@/db/seats'
import { GameTableSkeleton } from '@/features/table/components/game-table/game-table-skeleton'
import { requireUser } from '@/lib/session'
import type { Metadata } from 'next'

/**
 * The signed-in player's seat at a character, once per request: their own character's, or from
 * item 107 one lent to them through their own character in its campaign.
 */
const findSeat = cache(async (characterId: string) => {
  const user = await requireUser()
  return getPlayerSeat(user.id, characterId)
})

export async function generateMetadata({
  params,
}: PageProps<'/characters/[id]'>): Promise<Metadata> {
  const { id } = await params
  const seat = await findSeat(id)
  return { title: seat?.name ?? 'Character' }
}

/**
 * A player's character's table, or from item 107 one lent to them, played as its player. Signed
 * out, to the login page; a character neither theirs nor lent to them, not found: both before
 * anything is sent. Then its table's outline, with its name, and the Lent pill where it's lent to
 * them, while the table is read (v0.48.0).
 */
export default async function CharacterPage({
  params,
}: PageProps<'/characters/[id]'>) {
  const { id } = await params
  const seat = await findSeat(id)
  if (!seat) notFound()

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
