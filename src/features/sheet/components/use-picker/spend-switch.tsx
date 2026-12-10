'use client'

import { useId, type Ref } from 'react'
import { SwitchTrack } from '@/components/switch-track/switch-track'

/**
 * Whether damage on its own spends what its use would, as the sheet's settings' switches are drawn:
 * named for what it spends, which says more beneath it. Space or Enter turns it, as a tap does.
 */
export function SpendSwitch({
  ref,
  label,
  on,
  onChange,
}: Readonly<{
  ref?: Ref<HTMLElement>
  label: string
  on: boolean
  onChange: (on: boolean) => void
}>) {
  const hint = useId()
  return (
    <div className='flex flex-col gap-1'>
      {/* A target as tall as a finger on a phone, as the switch inside it is small. */}
      <label className='flex min-h-11 cursor-pointer items-center gap-3 text-sm font-medium sm:min-h-9'>
        <input
          ref={ref as Ref<HTMLInputElement>}
          type='checkbox'
          role='switch'
          checked={on}
          onChange={event => onChange(event.target.checked)}
          onKeyDown={event => {
            if (event.key !== 'Enter') return
            event.preventDefault()
            onChange(!on)
          }}
          aria-describedby={hint}
          className='peer sr-only'
        />
        <SwitchTrack on={on} />
        {label}
      </label>
      <p id={hint} className='pl-12 text-xs text-text-secondary'>
        Turn it off where it was spent in Foundry already.
      </p>
    </div>
  )
}
