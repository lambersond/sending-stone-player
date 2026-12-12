import { createElement, useEffect, useRef, useState } from 'react'
import { LoanConfirm } from '@/features/loans/components/loan-confirm/loan-confirm'
import { lentCogWords, lentOutCogWords } from '@/features/loans/utils'
import { firstPanel } from '@/utils/focus-beside'
import type { LoanEntry } from '@/features/table/types'
import type { LentTo } from '@/types/loans'

/** The cog of the character's own pane, which offers the loan once its sheet has come. */
const ownCog = () =>
  document.querySelector<HTMLElement>(
    '#creature-panel-self button[aria-label="Settings"]',
  )

/**
 * A character's loan at its page (item 107). At the guest's page for a character lent to them, in
 * its cog, or with no sheet under why there's none: "Thorin is lent to you." and Give back Thorin,
 * its confirm waiting on `giveBack`, which leaves the page. At its player's own page while it's
 * lent, in its cog and in the line under the header, sheet or none: "Vex's player is playing Thorin
 * for you, lent by your Gamemaster." and Take back, its confirm holding the loan the page showed as
 * it opened, so that a read bringing another meanwhile doesn't change which it ends; once done, the
 * view read again at once, so the line goes, and focus to the panel under the notices, as a
 * dismissed notice gives it. Each asks first, Cancel focused. What opened it, the cog or the
 * button, has focus as the confirm opens, and the browser gives it back once it closes; this does
 * where it didn't, focus left on the page or in the dialog: to what opened it, or where that has
 * gone, as the button under why there's no sheet once the sheet comes, to the cog that offers the
 * loan in its place. Nothing where nothing is lent.
 * @param name - The character's name.
 * @param giveBack - Gives the character back and leaves its page, at a character lent to the
 *   seat's user alone.
 * @param takeBack - Takes the character back, the loan by its id, at its player's own page alone.
 * @param lentTo - The loan, from the view, at its player's own page while it's lent.
 * @param panels - The panel shown under the notices, as `shownPanels` finds it.
 * @param readAgain - Reads the view again at once.
 */
export function useLoanEntry({
  name,
  giveBack,
  takeBack,
  lentTo,
  panels,
  readAgain,
}: Readonly<{
  name: string
  giveBack?: () => Promise<void>
  takeBack?: (loanId: string) => Promise<boolean>
  lentTo?: LentTo
  panels: readonly string[]
  readAgain: () => void
}>): LoanEntry {
  // What the confirm asks: Give back, or Take back of the loan the page showed as it opened.
  const [asked, setAsked] = useState<LentTo | 'give'>()
  const open = asked !== undefined
  // What had focus as it opened, the cog or the button under why there's no sheet, or the line's.
  const opener = useRef<HTMLElement>(undefined)
  // Whether the last asked was Take back, done, its line going with its button.
  const [taken, setTaken] = useState(false)
  useEffect(() => {
    const back = opener.current
    if (open || !back) return
    opener.current = undefined
    if (taken) {
      firstPanel(panels)?.focus()
      return
    }
    const active = document.activeElement
    if (active && active !== document.body && !active.closest('dialog')) return
    ;(back.isConnected ? back : ownCog())?.focus()
  }, [open, panels, taken])
  const ask = (what: LentTo | 'give') => {
    opener.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : undefined
    setTaken(false)
    setAsked(what)
  }
  const onClose = () => setAsked(undefined)

  if (giveBack) {
    const loan = { ...lentCogWords(name), onOpen: () => ask('give') }
    return {
      loan,
      noSheet: loan,
      confirm: createElement(LoanConfirm, {
        name,
        open,
        onClose,
        onConfirm: giveBack,
      }),
    }
  }
  if (!takeBack) return { confirm: null }
  // Drawn while it's open, whatever a read says meanwhile.
  const held = typeof asked === 'object' ? asked : undefined
  return {
    loan: lentTo && {
      ...lentOutCogWords(lentTo.name, name),
      onOpen: () => ask(lentTo),
    },
    onTakeBack: lentTo && (() => ask(lentTo)),
    confirm: createElement(LoanConfirm, {
      name,
      guest: held?.name ?? '',
      open,
      onClose,
      onConfirm: async () => {
        if (!held) return
        await takeBack(held.loanId)
        setTaken(true)
        readAgain()
      },
    }),
  }
}
