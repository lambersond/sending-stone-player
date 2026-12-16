import { useLayoutEffect, useState, type ReactNode } from 'react'
import { render } from '@testing-library/react'
import { ToastPlaceContext, useHandSheetPlace } from './use-toast-place'
import type { SheetPlace } from '@/types/toasts'

/*
 * The shown pane's row of tabs and its prompts, handed up to the page for the turn's card
 * (ROADMAP item 147): each pane hands up its own while it's the one shown.
 */

/** What the page holds as handed up, as each render commits. */
let held: SheetPlace | undefined

/** The page: what it's handed, kept as its state, as `useToastShare` keeps it. */
function Page({ children }: Readonly<{ children: ReactNode }>) {
  const [sheet, setSheet] = useState<SheetPlace>()
  useLayoutEffect(() => {
    held = sheet
  }, [sheet])
  return (
    <ToastPlaceContext value={{ panel: null, bar: null, setSheet }}>
      {children}
    </ToastPlaceContext>
  )
}

/** A pane, handing up its row and prompts while shown. */
function Pane({
  shown,
  tabs,
  prompts = null,
}: Readonly<{
  shown: boolean
  tabs: HTMLElement
  prompts?: HTMLElement | null
}>) {
  useHandSheetPlace(shown, tabs, prompts)
  return null
}

describe('hooks/use-toast-place', () => {
  const own = document.createElement('div')
  const ownPrompts = document.createElement('section')
  const companion = document.createElement('div')

  afterEach(() => {
    held = undefined
  })

  it('hands up the pane’s row of tabs and its prompts while it’s shown, and takes them back as it’s hidden', () => {
    const { rerender } = render(
      <Page>
        <Pane shown tabs={own} prompts={ownPrompts} />
      </Page>,
    )
    expect(held).toEqual({ tabs: own, prompts: ownPrompts })

    // The prompts answered: the row alone.
    rerender(
      <Page>
        <Pane shown tabs={own} />
      </Page>,
    )
    expect(held).toEqual({ tabs: own, prompts: null })

    rerender(
      <Page>
        <Pane shown={false} tabs={own} />
      </Page>,
    )
    expect(held).toBeUndefined()
  })

  it('keeps the place of a pane shown as another is hidden, in one render or after it', () => {
    const { rerender } = render(
      <Page>
        <Pane shown tabs={own} />
        <Pane shown={false} tabs={companion} />
      </Page>,
    )
    expect(held?.tabs).toBe(own)

    // The companion's tab chosen: the character's pane hidden as the companion's is shown.
    rerender(
      <Page>
        <Pane shown={false} tabs={own} />
        <Pane shown tabs={companion} />
      </Page>,
    )
    expect(held?.tabs).toBe(companion)

    // The character's shown again a render before the companion's is hidden: the companion's
    // takes back nothing that isn't its own.
    rerender(
      <Page>
        <Pane shown tabs={own} />
        <Pane shown tabs={companion} />
      </Page>,
    )
    expect(held?.tabs).toBe(own)
    rerender(
      <Page>
        <Pane shown tabs={own} />
        <Pane shown={false} tabs={companion} />
      </Page>,
    )
    expect(held?.tabs).toBe(own)
  })
})
