import {
  createElement,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { LoanConfirm } from '@/features/loans/components/loan-confirm/loan-confirm'
import { lentCogWords } from '@/features/loans/utils'
import type { SheetSettingsProps } from '@/features/sheet/components/sheet-settings/types'

/** The cog of the character's own pane, which offers the loan once its sheet has come. */
const ownCog = () =>
  document.querySelector<HTMLElement>(
    '#creature-panel-self button[aria-label="Settings"]',
  )

/**
 * The lent page's loan in its cog (item 107), or with no sheet under why there's none: "Thorin is
 * lent to you." and Give back Thorin, which asks first, Cancel focused, its confirm waiting on
 * `giveBack`, which leaves the page. What opened it, the cog or the button, has focus as the
 * confirm opens, and the browser gives it back once it closes; this does where it didn't, focus
 * left on the page or in the dialog: to what opened it, or where that has gone, as the button under
 * why there's no sheet once the sheet comes, to the cog that offers the loan in its place. Nothing
 * where nothing is lent.
 * @param name - The character's name.
 * @param giveBack - Gives the character back and leaves its page, at a character lent to the
 *   seat's user alone.
 */
export function useLoanEntry(
  name: string,
  giveBack?: () => Promise<void>,
): { loan?: SheetSettingsProps['loan']; confirm: ReactNode } {
  const [open, setOpen] = useState(false)
  // What had focus as it opened, the cog or the button under why there's no sheet.
  const opener = useRef<HTMLElement>(undefined)
  useEffect(() => {
    const back = opener.current
    if (open || !back) return
    opener.current = undefined
    const active = document.activeElement
    if (active && active !== document.body && !active.closest('dialog')) return
    ;(back.isConnected ? back : ownCog())?.focus()
  }, [open])
  if (!giveBack) return { confirm: null }
  return {
    loan: {
      ...lentCogWords(name),
      onOpen: () => {
        opener.current =
          document.activeElement instanceof HTMLElement
            ? document.activeElement
            : undefined
        setOpen(true)
      },
    },
    confirm: createElement(LoanConfirm, {
      name,
      open,
      onClose: () => setOpen(false),
      onConfirm: giveBack,
    }),
  }
}
