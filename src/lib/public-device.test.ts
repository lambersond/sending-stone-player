import { cookies } from 'next/headers'
import { isPublicDevice } from './public-device'

jest.mock('next/headers', () => ({ cookies: jest.fn() }))

/** The request's cookies, as `cookies()` gives them. */
const withCookies = (values: Record<string, string>) => {
  const store = new Map(
    Object.entries(values).map(([name, value]) => [name, { name, value }]),
  )
  jest.mocked(cookies).mockResolvedValue({
    get: (name: string) => store.get(name),
    has: (name: string) => store.has(name),
  } as unknown as Awaited<ReturnType<typeof cookies>>)
}

describe('lib/public-device', () => {
  it('is a public device with its cookie at 1, as the switch sets it', async () => {
    withCookies({ 'sending-stone.public-device': '1' })

    await expect(isPublicDevice()).resolves.toBe(true)
  })

  it.each(['0', 'true', ''])(
    'is no public device with its cookie at %p',
    async value => {
      withCookies({ 'sending-stone.public-device': value })

      await expect(isPublicDevice()).resolves.toBe(false)
    },
  )

  it('is no public device without its cookie, whatever others say', async () => {
    withCookies({ 'better-auth.session_token': '1' })

    await expect(isPublicDevice()).resolves.toBe(false)
  })
})
