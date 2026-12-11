import { createElement, useState, type ReactNode } from 'react'
import { LoanConfirm } from '@/features/loans/components/loan-confirm/loan-confirm'
import { lentCogWords } from '@/features/loans/utils'
import type { SheetSettingsProps } from '@/features/sheet/components/sheet-settings/types'

/**
 * The lent page's loan in its cog (item 107), or with no sheet under why there's none: "Thorin is
 * lent to you." and Give back Thorin, which asks first, Cancel focused, its confirm waiting on
 * `giveBack`, which leaves the page. What opened it, the cog or the button, has focus as the
 * confirm opens, and the browser gives it back once it closes. Nothing where nothing is lent.
 * @param name - The character's name.
 * @param giveBack - Gives the character back and leaves its page, at a character lent to the
 *   seat's user alone.
 */
export function useLoanEntry(
  name: string,
  giveBack?: () => Promise<void>,
): { loan?: SheetSettingsProps['loan']; confirm: ReactNode } {
  const [open, setOpen] = useState(false)
  if (!giveBack) return { confirm: null }
  return {
    loan: { ...lentCogWords(name), onOpen: () => setOpen(true) },
    confirm: createElement(LoanConfirm, {
      name,
      open,
      onClose: () => setOpen(false),
      onConfirm: giveBack,
    }),
  }
}
