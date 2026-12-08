'use client'

import { useId } from 'react'
import clsx from 'clsx'
import { usePublicDevice } from './use-public-device'
import type { PublicDeviceSwitchProps } from './types'

/**
 * Sign in's Public device switch (ROADMAP item 140), under the "Continue with" buttons, drawn as
 * the picker's Spend switch is: named for what it is, which its hint says more of. Space or Enter
 * turns it, as a tap does. While it's on, a note says to sign out before handing the device on, and
 * what Sending Stone can't do about Discord's and Google's own sign-ins.
 */
export function PublicDeviceSwitch({ on }: Readonly<PublicDeviceSwitchProps>) {
  const hint = useId()
  const note = useId()
  const device = usePublicDevice(on)
  const described = device.on ? `${hint} ${note}` : hint
  return (
    <div className='mt-6 flex flex-col gap-1 border-t border-border pt-4'>
      {/* A target as tall as a finger on a phone, as the switch inside it is small. */}
      <label className='flex min-h-11 cursor-pointer items-center gap-3 text-sm font-medium sm:min-h-9'>
        <input
          type='checkbox'
          role='switch'
          checked={device.on}
          onChange={event => device.turn(event.target.checked)}
          onKeyDown={event => {
            if (event.key !== 'Enter') return
            event.preventDefault()
            device.turn(!device.on)
          }}
          aria-describedby={described}
          className='peer sr-only'
        />
        <span
          aria-hidden
          className={clsx(
            'relative h-5 w-9 shrink-0 rounded-full transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-primary',
            device.on ? 'bg-primary' : 'bg-border',
          )}
        >
          <span
            className={clsx(
              'absolute top-0.5 size-4 rounded-full bg-card shadow-sm transition-[left]',
              device.on ? 'left-4.5' : 'left-0.5',
            )}
          />
        </span>
        Public device
      </label>
      <p id={hint} className='pl-12 text-xs text-text-secondary'>
        For a phone or tablet the table shares. Discord and Google ask every
        time you sign in.
      </p>
      {device.on && (
        <p
          id={note}
          className='mt-2 rounded-xl border border-border p-3 text-xs text-text-secondary'
        >
          Sign out before you hand the device on, or the next player is in as
          you. Signing out of Sending Stone doesn&apos;t sign you out of Discord
          or Google. Their screen shows whose account they&apos;ll use. If it
          isn&apos;t yours, switch account there, or sign out on their own site
          first.
        </p>
      )}
      {device.failed && (
        <p role='alert' className='mt-1 text-sm text-danger'>
          Couldn&apos;t save that. Try again.
        </p>
      )}
    </div>
  )
}
