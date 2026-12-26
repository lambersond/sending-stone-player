import { act, renderHook } from '@testing-library/react'
import { useChatPlace } from './use-chat-place'

const save = jest.fn()
const line = (minute: number) =>
  `2026-12-10T20:${String(minute).padStart(2, '0')}:00.000Z`

let visibility: DocumentVisibilityState = 'visible'

/** The chat in view, read up to a line, its character saying up to the first. */
const at = (
  place: string,
  fields: { saved?: string; chatInView?: boolean } = {},
) => ({ place, saved: line(0), chatInView: true, ...fields })

const read = (place: string) =>
  renderHook(props => useChatPlace({ save, ...props }), {
    initialProps: at(place),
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

    rerender(at(line(1)))
    expect(save.mock.calls).toEqual([[line(1)]])

    rerender(at(line(2)))
    jest.advanceTimersByTime(30_000)
    rerender(at(line(3)))
    jest.advanceTimersByTime(29_999)
    expect(save).toHaveBeenCalledTimes(1)
    jest.advanceTimersByTime(1)
    expect(save.mock.calls).toEqual([[line(1)], [line(3)]])

    jest.advanceTimersByTime(300_000)
    expect(save).toHaveBeenCalledTimes(2)
  })

  it('counts the minute from the last save, though the chat going out of view made it', () => {
    const { rerender } = read(line(0))
    rerender(at(line(1)))
    rerender(at(line(2)))
    jest.advanceTimersByTime(40_000)
    rerender(at(line(2), { chatInView: false }))
    rerender(at(line(3)))

    jest.advanceTimersByTime(59_999)
    expect(save.mock.calls).toEqual([[line(1)], [line(2)]])
    jest.advanceTimersByTime(1)
    expect(save).toHaveBeenLastCalledWith(line(3))
  })

  it('never saves back a place that came with the view, as read on another device, but the next line read after it', () => {
    const { rerender } = read(line(0))
    rerender(at(line(1), { saved: line(1) }))
    rerender(at(line(1), { saved: line(1), chatInView: false }))
    expect(save).not.toHaveBeenCalled()

    rerender(at(line(2), { saved: line(1) }))
    expect(save.mock.calls).toEqual([[line(2)]])
  })

  it.each([
    [
      'the chat goes out of view',
      (page: ReturnType<typeof read>) =>
        page.rerender(at(line(2), { chatInView: false })),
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
  ])('saves what is not saved yet as %s, once', (_, leave) => {
    const page = read(line(0))
    page.rerender(at(line(1)))
    page.rerender(at(line(2)))
    expect(save).toHaveBeenCalledTimes(1)

    leave(page)
    expect(save.mock.calls).toEqual([[line(1)], [line(2)]])

    globalThis.dispatchEvent(new Event('pagehide'))
    expect(save).toHaveBeenCalledTimes(2)
  })
})
