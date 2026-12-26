'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { PartySheetFor } from '../party-sheet-for/party-sheet-for'
import { Reconnecting } from '@/components/live-status/reconnecting'
import { SidePanel } from '@/components/side-panel/side-panel'
import { usePartySheet } from '@/features/party/hooks/use-party-sheet'
import type { PartyPanelProps } from './types'

/**
 * A party's sheet in a side panel over a character's sheet, as the same core as its own page, with
 * a link to open it as one. It's fetched only while open, and while it can't be, its header says
 * it's reconnecting, as its own page's does (ROADMAP item 211).
 */
export function PartyPanel({
  group,
  api,
  pageHref,
  role,
  ownSheetHref,
  takeInto,
  onClose,
}: Readonly<PartyPanelProps>) {
  const [reconnecting, setReconnecting] = useState(false)
  const kind = group?.primary ? 'Primary party' : 'Party'
  return (
    <SidePanel
      open={group !== undefined}
      onClose={onClose}
      title={group?.name ?? ''}
      // One or the other: a phone has no room for both, and what's below would move as it wraps.
      subtitle={reconnecting ? undefined : kind}
      status={<Reconnecting on={reconnecting} />}
      actions={
        group && (
          // Its name starts with the words it shows, as one speaking to their device says them.
          <Link
            href={pageHref}
            aria-label={`Open as page: ${group.name}`}
            className='rounded-lg px-2 py-1.5 text-sm font-medium whitespace-nowrap text-primary-text transition-colors hover:bg-primary/10'
          >
            Open as page
          </Link>
        )
      }
    >
      {group && (
        <PartyPanelSheet
          key={group.id}
          api={api}
          role={role}
          ownSheetHref={ownSheetHref}
          takeInto={takeInto}
          onReconnecting={setReconnecting}
        />
      )}
    </SidePanel>
  )
}

/**
 * The sheet inside the panel, which polls only while it's shown.
 * @param onReconnecting - Told whether it can't be read, for the panel's header to say: at once as
 *   the sheet is shown too, so that nothing said of the one before stays.
 */
function PartyPanelSheet({
  api,
  role,
  ownSheetHref,
  takeInto,
  onReconnecting,
}: Readonly<
  Pick<PartyPanelProps, 'api' | 'role' | 'ownSheetHref' | 'takeInto'> & {
    onReconnecting: (reconnecting: boolean) => void
  }
>) {
  const { view, state, connection } = usePartySheet(api)
  const reconnecting = connection === 'reconnecting'
  useEffect(() => {
    onReconnecting(reconnecting)
  }, [reconnecting, onReconnecting])
  return (
    <PartySheetFor
      api={api}
      role={role}
      view={view}
      state={state}
      ownSheetHref={ownSheetHref}
      takeInto={takeInto}
    />
  )
}
