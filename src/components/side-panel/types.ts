import type { ReactNode } from 'react'

export type SidePanelProps = {
  open: boolean
  onClose: () => void
  title: string
  /** Under the title, such as where its content comes from. */
  subtitle?: string
  /** After the subtitle, on its line, such as that its content can't be read for now. */
  status?: ReactNode
  /** Beside the Close button, such as a link to open its content as a page. */
  actions?: ReactNode
  /** Whether opening it focuses its title, so that reading starts at the top. */
  focusTitle?: boolean
  children: ReactNode
}
