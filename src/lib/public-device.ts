import { cookies } from 'next/headers'
import {
  PUBLIC_DEVICE_COOKIE,
  isPublicDeviceCookie,
} from '@/auth-public-device'

/**
 * Whether this browser is marked a public device (ROADMAP item 140), by the app's own cookie, which
 * the Sign in page's switch sets. Reading it makes the page dynamic.
 */
export async function isPublicDevice(): Promise<boolean> {
  const store = await cookies()
  return isPublicDeviceCookie(store.get(PUBLIC_DEVICE_COOKIE)?.value)
}
