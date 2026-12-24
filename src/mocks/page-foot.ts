// jsdom lays nothing out: a stand-in for tests, of pages whose rows' lines (ROADMAP items 190 and
// 192) come in past their foot, as those of the last rows in view do on a phone.

const box = (y: number, height: number) => DOMRect.fromRect({ y, height })

/**
 * Tells what watches a size of it as it begins, as a browser does before it paints:
 * `ResizeObserver` is its caller's to put back.
 */
export function tellSizes(): void {
  globalThis.ResizeObserver = jest.fn((told: (entries: []) => void) => ({
    observe: () => told([]),
    unobserve: jest.fn(),
    disconnect: jest.fn(),
  })) as unknown as typeof ResizeObserver
}

/**
 * Lays each page out 773 pixels tall, as a phone's is above its bottom bar, every row's name at its
 * top and every line ending 36 past its foot, until it's scrolled; and each lower by 46 for a line
 * that has come in above it, and by 40 for a roll that's kept there. What watches a size is told it
 * (`tellSizes`).
 * @param kept - The rolls that rows keep, as they are now.
 */
export function atTheFoot(kept: () => Element[] = () => []): void {
  const rect = jest.spyOn(Element.prototype, 'getBoundingClientRect')
  rect.mockImplementation(() => {
    const element = rect.mock.contexts.at(-1) as Element
    const page = element.closest('[data-scroller]')
    if (!page || page === element) return box(0, 773)
    const above = (others: Iterable<Element>) =>
      [...others].filter(
        other =>
          page.contains(other) &&
          other.compareDocumentPosition(element) ===
            Node.DOCUMENT_POSITION_FOLLOWING,
      ).length
    const lower =
      46 * above(page.querySelectorAll('[data-row-roll]')) +
      40 * above(kept()) -
      page.scrollTop
    return element.matches('[data-row-roll]')
      ? box(769 + lower, 40)
      : box(lower, 48)
  })
  tellSizes()
}
