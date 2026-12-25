'use client'

import { HelpGuide } from '../help-guide/help-guide'
import { InThisGame } from '../in-this-game/in-this-game'
import { SidePanel } from '@/components/side-panel/side-panel'
import { GM_NOTE, HELP_SUBTITLE, HELP_TITLE } from '@/features/help/constants'
import { helpBox, helpSections, named } from '@/features/help/utils'
import { useSendChoice } from '@/features/rolling/hooks/use-send-choice'
import type { HelpPanelProps } from '@/features/help/types'

/**
 * Help (ROADMAP item 12), in the page's side panel, 448 px wide from `sm` (D2), its title taking
 * focus as it opens: the player's guide, the same words at the Gamemaster's seat, there "What your
 * player sees", after the seat's note (H3 B); the "In this game" box at the top while the character
 * plays (H2 B, D3), as this device's Send to the table has the seat's rolls made in the game or
 * not; then the "Go to" chips and the ten sections, "Dice an item rolls later" among them where
 * the campaign's module is one that asks for those dice, whatever its switches (H6 B).
 */
export function HelpPanel({
  open,
  onClose,
  ...facts
}: Readonly<HelpPanelProps>) {
  const [send] = useSendChoice(facts.gm)
  const note = facts.gm ? named(GM_NOTE, facts.name) : undefined
  const box = helpBox({ ...facts, send: send === 'on' })
  const sections = helpSections({
    laterDice: facts.view.laterDice === true,
    companionsAway: facts.view.companionsAway === true,
    // The Gamemaster's constant companions, from module 0.54.0.
    companionsConstant: facts.view.companionsConstant === true,
    // Restoring a use, from module 0.58.0, and who finishes one in Foundry.
    restoresUses: facts.view.restoresUses === true,
    // Place area on an area use's card, and who it catches, from module 0.61.0.
    areaCheck: facts.view.areaCheck === true,
    gm: facts.gm,
  })
  return (
    <SidePanel
      open={open}
      onClose={onClose}
      title={HELP_TITLE}
      subtitle={HELP_SUBTITLE[facts.gm ? 'gm' : 'player']}
      focusTitle
    >
      <div className='flex flex-col gap-5'>
        {note && (
          <p className='rounded-xl border border-primary/30 bg-primary/5 p-3 text-sm leading-normal wrap-break-word'>
            {note}
          </p>
        )}
        {box && <InThisGame box={box} />}
        <HelpGuide sections={sections} />
      </div>
    </SidePanel>
  )
}
