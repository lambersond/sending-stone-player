'use client'

import { Ticket } from 'lucide-react'
import Link from 'next/link'
import { NO_TABLE_BLOCK, NO_TABLE_LINK } from '@/features/table/constants'

/** For a character from before invite links, or whose campaign was removed. */
export function NoCampaign({ name }: Readonly<{ name: string }>) {
  return (
    <div className={NO_TABLE_BLOCK}>
      <Ticket aria-hidden className='size-8 text-primary' />
      <h2 className='mt-4 text-lg font-semibold'>
        {name} isn&apos;t in a campaign
      </h2>
      <p className='mt-1 text-sm text-text-secondary'>
        Ask your Gamemaster for their campaign&apos;s invite link and open it to
        choose your character there. You can then remove this one from your
        characters.
      </p>
      <Link href='/characters' className={NO_TABLE_LINK}>
        Your characters
      </Link>
    </div>
  )
}
