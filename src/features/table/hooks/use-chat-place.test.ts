import { act, renderHook } from '@testing-library/react'
import { useChatPlace } from './use-chat-place'

const save = jest.fn()
const line = (minute: number) =>
  `2026-12-10T20:${String(minute).padStart(2, '0')}:00.000Z`

let visibility: DocumentVisibilityState = 'visible'

const read = (place: string, chatInView = true) =>
  renderHook(props => useChatPlace({ saved: line(0), save, ...props }), {
    initialProps: { place, chatInView },
  })

describe('table/hooks/use-chat-place', () => {
  beforeEach(() => {
    jest.useFakeTimers()
    visibility = 'visible'
    jest
      .spyOn(document, 'visibilityState', 'get')
      .mockImplementation(() => visibility)
    save.mockResolvedValue(undefined)
  })
  afterEach(() => {
    jest.useRealTimers()
    jest.restoreAllMocks()
  })

  it('saves at once, then at most once a minute, how far they have read by then', () => {
    const { rerender } = read(line(0))
    expect(save).not.toHaveBeenCalled()

    rerender({ place: line(1), chatInView: true })
    expect(save.mock.calls).toEqual([[line(1)]])

    rerender({ place: line(2), chatInView: true })
    jest.advanceTimersByTime(30_000)
    rerender({ place: line(3), chatInView: true })
    jest.advanceTimersByTime(29_999)
    expect(save).toHaveBeenCalledTimes(1)
    jest.advanceTimersByTime(1)
    expect(save.mock.calls).toEqual([[line(1)], [line(3)]])

    jest.advanceTimersByTime(300_000)
    expect(save).toHaveBeenCalledTimes(2)
  })

  it('counts the minute from the last save, though the chat going out of view made it', () => {
    const { rerender } = read(line(0))
    rerender({ place: line(1), chatInView: true })
    rerender({ place: line(2), chatInView: true })
    jest.advanceTimersByTime(40_000)
    rerender({ place: line(2), chatInView: false })
    rerender({ place: line(3), chatInView: true })

    jest.advanceTimersByTime(59_999)
    expect(save.mock.calls).toEqual([[line(1)], [line(2)]])
    jest.advanceTimersByTime(1)
    expect(save).toHaveBeenLastCalledWith(line(3))
  })

  it.each([
    [
      'the chat goes out of view',
      (page: ReturnType<typeof read>) =>
        page.rerender({ place: line(2), chatInView: false }),
    ],
    [
      'the page is hidden',
      () => {
        visibility = 'hidden'
        act(() => document.dispatchEvent(new Event('visibilitychange')))
      },
    ],
    ['the page goes', () => globalThis.dispatchEvent(new Event('pagehide'))],
    ['the table is left', (page: ReturnType<typeof read>) => page.unmount()],
  ])('saves what is not saved yet as %s', (_, leave) => {
    const page = read(line(0))
    page.rerender({ place: line(1), chatInView: true })
    page.rerender({ place: line(2), chatInView: true })
    expect(save).toHaveBeenCalledTimes(1)

    leave(page)
    expect(save.mock.calls).toEqual([[line(1)], [line(2)]])
  })
})
