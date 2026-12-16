import { act, renderHook } from '@testing-library/react'
import { useCastOff } from './use-cast-off'
import { useSendChoice } from '@/features/rolling/hooks/use-send-choice'

// "Turn off Cast with no slots left" (item 139, Q1): each player's own, per device, the
// Gamemaster's apart, and greying only while Send to the table is on.

describe('features/sheet/hooks/use-cast-off', () => {
  afterEach(() => {
    localStorage.clear()
    jest.restoreAllMocks()
  })

  it.each([
    { who: "a player's", gm: false, key: 'sending-stone:cast-off' },
    { who: "the Gamemaster's", gm: true, key: 'sending-stone:cast-off:gm' },
  ])(
    'keeps $who switch, off until turned on, under its own key',
    ({ gm, key }) => {
      const { result } = renderHook(() => useCastOff(gm))
      expect(result.current).toMatchObject({ on: false, greys: false })

      act(() => result.current.setOn(true))
      expect(result.current).toMatchObject({ on: true, greys: true })
      expect(localStorage.getItem(key)).toBe('on')
      expect(localStorage.length).toBe(1)

      act(() => result.current.setOn(false))
      expect(result.current).toMatchObject({ on: false, greys: false })
      expect(localStorage.getItem(key)).toBe('off')
    },
  )

  it("keeps the player's and the Gamemaster's apart on one device", () => {
    const player = renderHook(() => useCastOff(false))
    const gm = renderHook(() => useCastOff(true))

    act(() => player.result.current.setOn(true))
    expect(player.result.current.on).toBe(true)
    expect(gm.result.current.on).toBe(false)

    act(() => gm.result.current.setOn(true))
    act(() => player.result.current.setOn(false))
    expect(player.result.current.on).toBe(false)
    expect(gm.result.current.on).toBe(true)
  })

  it.each([false, true])(
    'greys only while Send to the table is on, its own choice kept (gm %s)',
    gm => {
      const { result } = renderHook(() => ({
        castOff: useCastOff(gm),
        send: useSendChoice(gm),
      }))
      act(() => result.current.castOff.setOn(true))
      act(() => result.current.send[1]('off'))
      expect(result.current.castOff).toMatchObject({ on: true, greys: false })

      act(() => result.current.send[1]('on'))
      expect(result.current.castOff).toMatchObject({ on: true, greys: true })
    },
  )

  it('keeps the choice for the page where the browser keeps none', () => {
    jest.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    const { result } = renderHook(() => useCastOff(false))
    expect(result.current.on).toBe(false)

    act(() => result.current.setOn(true))
    expect(result.current).toMatchObject({ on: true, greys: true })
  })
})
