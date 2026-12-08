import { useOptimistic, useState, useTransition } from 'react'
import { setPublicDevice } from './actions'
import type { PublicDeviceState } from './types'

/**
 * Sign in's Public device switch (ROADMAP item 140): it turns at once, while the Server Action
 * saves it, whose answer draws the page again with the cookie as it is now. If saving fails, it
 * turns back, and says so until it's turned again.
 * @param on - Whether this browser's cookie marks it public, as the page was drawn.
 * @returns The switch as shown, whether saving failed, and its turn.
 */
export function usePublicDevice(on: boolean): PublicDeviceState {
  const [shown, show] = useOptimistic(on)
  const [failed, setFailed] = useState(false)
  const [, startTransition] = useTransition()
  const turn = (next: boolean) => {
    setFailed(false)
    startTransition(async () => {
      show(next)
      try {
        await setPublicDevice(next)
      } catch {
        setFailed(true)
      }
    })
  }
  return { on: shown, failed, turn }
}
