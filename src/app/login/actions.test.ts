import { cookies } from 'next/headers'
import { setPublicDevice } from './actions'
import { auth } from '@/auth'

jest.mock('@/auth', () => ({
  auth: {
    $context: Promise.resolve({
      authCookies: { sessionToken: { attributes: { secure: false } } },
    }),
  },
}))
jest.mock('next/headers', () => {
  const store = { set: jest.fn(), delete: jest.fn() }
  return { cookies: jest.fn(async () => store) }
})

/** The cookie store the action writes to. */
const store = async () => jest.mocked(await cookies())
/** Better Auth's own session cookie, Secure or not. */
const sessionCookieSecure = (secure: boolean) => {
  auth.$context = Promise.resolve({
    authCookies: { sessionToken: { attributes: { secure } } },
  }) as unknown as typeof auth.$context
}

describe('app/login/actions', () => {
  describe('setPublicDevice', () => {
    it.each([true, false])(
      'turned on, sets its cookie, Secure %p as Better Auth’s session cookie is',
      async secure => {
        sessionCookieSecure(secure)

        await setPublicDevice(true)

        const { set, delete: remove } = await store()
        expect(set).toHaveBeenCalledWith('sending-stone.public-device', '1', {
          httpOnly: true,
          sameSite: 'lax',
          path: '/',
          maxAge: 400 * 24 * 60 * 60,
          secure,
        })
        expect(remove).not.toHaveBeenCalled()
      },
    )

    it('turned off, deletes its cookie', async () => {
      await setPublicDevice(false)

      const { set, delete: remove } = await store()
      expect(remove).toHaveBeenCalledWith('sending-stone.public-device')
      expect(set).not.toHaveBeenCalled()
    })

    it.each(['true', 1, null, undefined, {}])(
      'changes nothing for %p, which is no boolean',
      async value => {
        await setPublicDevice(value as unknown as boolean)

        const { set, delete: remove } = await store()
        expect(set).not.toHaveBeenCalled()
        expect(remove).not.toHaveBeenCalled()
      },
    )
  })
})
