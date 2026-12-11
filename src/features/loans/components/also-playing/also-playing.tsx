'use client'

import clsx from 'clsx'
import { ArrowLeftRight } from 'lucide-react'
import Link from 'next/link'
import { EdgeFades } from '@/components/edge-fades/edge-fades'
import {
  ALSO_PLAYING,
  ALSO_PLAYING_BOX,
  ALSO_PLAYING_LINK,
  ALSO_PLAYING_ROW,
} from '@/features/loans/constants'
import { useEdgeFades } from '@/features/loans/hooks/use-edge-fades'
import { useSaidNews } from '@/features/loans/hooks/use-said-news'
import { useSwitchFocus } from '@/features/loans/hooks/use-switch-focus'
import { linkLabel, statusLine } from '@/features/loans/utils'
import { initials } from '@/utils/initials'
import { characterPath } from '@/utils/seat-urls'
import type { AlsoPlayingProps } from '@/features/loans/types'
import type { AlsoLink } from '@/types/loans'
import type { MouseEvent } from 'react'

/**
 * The switch at the top of each of a guest's pages (item 107, P1): a strip of its own under the
 * header, one link to each other character the guest plays, its own first on a lent one's page,
 * with its news (its turn, a roll the game asks of it) in place of whose it is, tinted while it
 * has any. Drawn as the creature switcher's row, each link shaped as a switch tab, hugging its
 * content: one, its name at most 9rem; several side by side, each at most 11rem, scrolling inside
 * the strip with a fade at an edge a link runs past. Its live line, always drawn, even with no
 * links, says new news once, politely, and a link gone; nothing as the page first draws it.
 * @param ref - The strip's box, set only while it's drawn, which the table's toasts start below.
 */
export function AlsoPlaying({
  ref,
  characterId,
  links,
}: Readonly<AlsoPlayingProps>) {
  // What the links draw, which their widths, and so the fades, follow.
  const faces = links
    .map(link => `${link.name}\n${statusLine(link)}`)
    .join('\n')
  const { row, fades, measure } = useEdgeFades(faces)
  const onSwitch = useSwitchFocus(row, characterId)
  const said = useSaidNews(links)
  const several = links.length > 1

  return (
    <>
      {links.length > 0 && (
        <nav ref={ref} aria-label={ALSO_PLAYING} className={ALSO_PLAYING_BOX}>
          <ul ref={row} onScroll={measure} className={ALSO_PLAYING_ROW}>
            {links.map(link => (
              <li
                key={link.characterId}
                className={clsx('flex', several ? 'shrink-0' : 'min-w-0')}
              >
                <StripLink link={link} several={several} onSwitch={onSwitch} />
              </li>
            ))}
          </ul>
          <EdgeFades {...fades} />
        </nav>
      )}
      {/* Outside the strip, there before what it says, as the strip comes and goes. */}
      <p aria-live='polite' className='sr-only'>
        {said}
      </p>
    </>
  )
}

/**
 * One of the strip's links: the character's initials, with a dot while it has news; its name over
 * its status line, each cut short, the line titled with its whole words; and the swap arrow.
 * Tinted while it has news. Its accessible name is its name and status line, in words.
 * @param several - Whether it's one of several, each then at most 11rem, its name not cut at 9rem.
 * @param onSwitch - Notes the page it's followed from in this tab, for the next page's strip.
 */
function StripLink({
  link,
  several,
  onSwitch,
}: Readonly<{
  link: AlsoLink
  several: boolean
  onSwitch: (event: MouseEvent) => void
}>) {
  const news = link.news.length > 0
  const status = statusLine(link)
  return (
    <Link
      href={characterPath(link.characterId)}
      aria-label={linkLabel(link)}
      data-character={link.characterId}
      onClick={onSwitch}
      className={clsx(
        ALSO_PLAYING_LINK,
        several ? 'max-w-44' : 'max-w-full',
        news
          ? 'border-primary/30 bg-primary/5 hover:bg-primary/10'
          : 'border-transparent hover:bg-primary/5',
      )}
    >
      <span aria-hidden className='relative shrink-0'>
        <span className='flex size-7 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-on-primary'>
          {initials(link.name)}
        </span>
        {news && (
          <span className='absolute -top-0.5 -right-0.5 size-2.5 rounded-full bg-primary ring-2 ring-card' />
        )}
      </span>
      <span className='flex min-w-0 flex-1 flex-col leading-tight'>
        <span
          className={clsx(
            'truncate text-sm font-semibold text-text-primary',
            !several && 'max-w-[9rem]',
          )}
        >
          {link.name}
        </span>
        <span
          title={status}
          className={clsx(
            'truncate text-xs',
            news ? 'font-semibold text-primary-text' : 'text-text-secondary',
          )}
        >
          {status}
        </span>
      </span>
      <ArrowLeftRight
        aria-hidden
        className='size-4 shrink-0 text-text-secondary'
      />
    </Link>
  )
}
