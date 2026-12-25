'use client'

import { LinkPill } from './link-pill'
import { pressRowLink, rowLinkOf } from './row-link'
import { formulaTerms } from '@/utils/formulas'
import type { LinkMenus } from './types'
import type {
  DescriptionActions,
  DescriptionOrigin,
} from '../description-actions/types'
import type { RollLink } from '@/types/sending-stone'

/**
 * A description's own roll, such as a d4 of luck, which a tap rolls with the player's dice, named
 * for where it's from; or where it's the very dice of the row it's opened from, does what
 * `rowLinkOf` says. One whose formula the app can't read is only its text.
 */
export function FormulaButton({
  link,
  label,
  hash,
  origin,
  actions,
  menus,
}: Readonly<{
  link: RollLink
  label: string
  hash: string
  origin: DescriptionOrigin
  actions: DescriptionActions
  menus: LinkMenus
}>) {
  const terms = formulaTerms(link.formula)
  if (!terms) return label
  const row = rowLinkOf(link, label, origin.row)
  const roll = () => {
    actions.rollFormula({
      label: `${origin.name} roll`,
      terms,
      source: { kind: 'textRoll', text: hash, link: link.n },
    })
  }
  return (
    <LinkPill
      label={`${label}, ${row?.doing ?? 'roll it'}`}
      popup={row?.press.kind === 'asks'}
      tint='bg-primary/12 hover:bg-primary/20'
      onClick={({ currentTarget }) => {
        if (row) pressRowLink(row, currentTarget, menus, roll)
        else roll()
      }}
    >
      {label}
    </LinkPill>
  )
}
