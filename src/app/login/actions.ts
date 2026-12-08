'use server'

import { cookies } from 'next/headers'
import { auth } from '@/auth'
import { PUBLIC_DEVICE_COOKIE, publicDeviceCookie } from '@/auth-public-device'

/**
 * Marks this browser a public device, or not (ROADMAP item 140): its cookie set for 400 days,
 * Secure as Better Auth's own session cookie is, or deleted. It needs no session, as the setting
 * belongs to the browser and holds nothing of anyone's; anything but a boolean changes nothing.
 * Its answer draws Sign in again with the cookie as it is now.
 */
export async function setPublicDevice(on: boolean): Promise<void> {
  if (typeof on !== 'boolean') return
  const store = await cookies()
  if (!on) {
    store.delete(PUBLIC_DEVICE_COOKIE)
    return
  }
  const context = await auth.$context
  const { secure } = context.authCookies.sessionToken.attributes
  const { name, value, attributes } = publicDeviceCookie(secure === true)
  store.set(name, value, attributes)
}
