import { Dices } from 'lucide-react'
import { ROLLING_WORDS } from '@/features/rolling/constants'

/** That a roll's dice are in the air, in its place until they land. */
export function RollingLine() {
  return (
    <p className='flex items-center gap-2 text-sm font-semibold'>
      <Dices
        aria-hidden
        className='size-5 shrink-0 text-primary motion-safe:animate-spin'
      />
      {ROLLING_WORDS}
    </p>
  )
}
