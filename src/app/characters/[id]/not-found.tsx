import { UserRound } from 'lucide-react'
import Link from 'next/link'

/**
 * For a character that isn't the player's to open, or is no longer there, as for the next player
 * who signs in at another's page: the same for every cause, so that it says nothing of whose it is.
 */
export default function NotFound() {
  return (
    <div className='mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center px-4 py-12 text-center'>
      <UserRound aria-hidden className='size-8 text-primary' />
      <h1 className='mt-4 text-lg font-semibold'>
        This character isn’t open here.
      </h1>
      <Link
        href='/characters'
        className='mt-6 rounded-lg px-3 py-1.5 text-sm font-medium text-primary-text transition-colors hover:bg-primary/10'
      >
        All characters
      </Link>
    </div>
  )
}
