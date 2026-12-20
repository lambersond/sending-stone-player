'use client'

import { useCallback, useId, useRef, useState, type ReactNode } from 'react'
import {
  FloatingFocusManager,
  FloatingPortal,
  useClick,
  useDismiss,
  useInteractions,
  useRole,
} from '@floating-ui/react'
import clsx from 'clsx'
import {
  CircleQuestionMark,
  CookingPot,
  PanelBottom,
  PanelTop,
  Settings,
  Undo2,
} from 'lucide-react'
import { LayoutPicker } from '../actions-layout/layout-picker'
import { COG_ACTION } from './constants'
import { aloneHint, castOffHint } from './utils'
import { HelpLinks } from '@/components/help-links/help-links'
import { SwitchTrack } from '@/components/switch-track/switch-track'
import { ThemeToggle } from '@/components/theme-toggle/theme-toggle'
import { ICON_TARGET } from '@/constants/buttons'
import { CONFIGURE_COOKBOOK } from '@/features/cookbook/constants'
import { HOW_TO_USE } from '@/features/help/constants'
import { useShowHelp } from '@/features/help/hooks/use-show-help'
import { usePopover } from '@/hooks/use-popover'
import { useTableRole } from '@/hooks/use-table-api'
import { arrows } from '@/utils/arrows'
import { seatWords } from '@/utils/seat-words'
import type { SheetSettingsProps } from './types'

/**
 * The sheet's settings, behind a cog beside its tabs, so that they're at hand from every tab
 * without taking room from them: whether this device sends the player's rolls to the table, and
 * beneath it, where the game takes it, whether their damage goes there on its own, and from item
 * 139 whether Cast is turned off on a spell or feature with no spell slot left for it; where the
 * game lets them, typing in what their own dice show; whether rolls show as toasts or in a banner,
 * the theme, from v0.44 whether the Character tab shows the favorites too, and how the Actions tab
 * is laid out; and since round 0.39.0, at the player's own seat, Configure Magical Cookbook, which
 * opens their Magical Recipe Book in a modal, and above it, from item 107, what's said of a
 * character's loan, with its button, as the guest's Give back, or its player's Take back, which
 * asks first; and last, in every cog, Help: How to use Sending Stone, which opens the page's Help,
 * where it has one (ROADMAP item 12), then Report a bug and Request a feature. It opens as
 * `ExactAmount`'s popover does, by a click or tap, or Enter or Space, its first setting taking
 * focus; Escape, a click or tap elsewhere, or the cog again closes it. It stays open as settings
 * change, for several to be changed at once.
 */
export function SheetSettings({
  send,
  alone,
  castOff,
  manualDice,
  toasts,
  characterFavorites,
  layouts,
  onOpenChange,
  cookbook,
  loan,
}: Readonly<SheetSettingsProps>) {
  const role = useTableRole()
  const showHelp = useShowHelp()
  const { game } = seatWords(role)
  const [open, setOpen] = useState(false)
  const change = useCallback(
    (next: boolean) => {
      setOpen(next)
      onOpenChange?.(next)
    },
    [onOpenChange],
  )
  const title = useId()
  const helpId = useId()
  const loanId = useId()
  const cog = useRef<HTMLButtonElement>(null)
  // What opens from the cog: the cog has focus as it opens, so that the browser gives it back to
  // the cog, not to the button, gone with the settings, once it closes.
  const fromCog = (open: () => void) => {
    cog.current?.focus({ preventScroll: true })
    change(false)
    open()
  }
  const { setReference, setFloating, floatingStyles, context, root } =
    usePopover({
      open,
      onOpenChange: change,
      placement: 'bottom-end',
      gap: 6,
      // No taller than the room below the cog, as on a phone turned sideways; it scrolls inside.
      fit: {
        padding: 8,
        apply: ({ availableHeight, elements }) => {
          elements.floating.style.maxHeight = `${Math.max(0, availableHeight)}px`
        },
      },
    })
  const { getReferenceProps, getFloatingProps } = useInteractions([
    useClick(context),
    useDismiss(context),
    useRole(context, { role: 'dialog' }),
  ])
  return (
    <>
      {/* A little tighter in the row of tabs on a phone under 390 pixels, as the rolls' button. */}
      <button
        ref={node => {
          setReference(node)
          cog.current = node
        }}
        type='button'
        aria-label='Settings'
        title='Settings'
        className={`${ICON_TARGET} rounded-lg p-2 text-text-secondary transition-colors @max-[366px]:p-1.5 hover:bg-primary/5 hover:text-text-primary aria-expanded:bg-primary/10 aria-expanded:text-primary`}
        {...getReferenceProps()}
      >
        <Settings aria-hidden className='size-4' />
      </button>
      {open && (
        <FloatingPortal root={root}>
          <FloatingFocusManager context={context} modal={false}>
            {/* Over the rolls' toasts, 100001, which start just below the cog, as it does. */}
            <div
              ref={setFloating}
              style={floatingStyles}
              aria-labelledby={title}
              className='z-[100002] flex w-72 max-w-[calc(100vw-1rem)] flex-col gap-3 overflow-y-auto overscroll-contain rounded-xl border border-border bg-card p-3 text-text-primary shadow-xl outline-none'
              {...getFloatingProps()}
            >
              <p
                id={title}
                className='text-xs font-semibold text-text-secondary'
              >
                Settings
              </p>
              {send && (
                <SwitchSetting
                  label='Send to the table'
                  hint={`Your rolls here are made in ${game} too, with the same dice.`}
                  {...send}
                />
              )}
              {/* Under Send to the table, as what it sends rides on it. */}
              {alone && (
                <SwitchSetting
                  label='Damage on its own'
                  hint={aloneHint(game, role === 'gm', alone)}
                  on={alone.on}
                  onChange={alone.onChange}
                  disabled={alone.disabled}
                  child
                />
              )}
              {/* After Damage on its own, Send to the table's child too (item 139). */}
              {castOff && (
                <SwitchSetting
                  label='Turn off Cast with no slots left'
                  hint={castOffHint(
                    role === 'gm',
                    castOff.name,
                    castOff.disabled,
                  )}
                  on={castOff.on}
                  onChange={castOff.onChange}
                  disabled={castOff.disabled}
                  child
                />
              )}
              {manualDice && (
                <SwitchSetting
                  label='Enter dice results manually'
                  hint='Type in what your own dice show, instead of rolling here.'
                  {...manualDice}
                />
              )}
              {toasts && <ResultsSetting {...toasts} />}
              <Setting label='Theme'>
                <ThemeToggle />
              </Setting>
              {/* After the theme, so whichever setting is first still takes focus as they open. */}
              {characterFavorites && (
                <SwitchSetting
                  label='Favorites on the Character tab'
                  hint='Shows the character’s favorites between Skills and Traits.'
                  {...characterFavorites}
                />
              )}
              {layouts && (
                <Setting label='Actions layout'>
                  <LayoutPicker
                    layouts={layouts.offered}
                    layout={layouts.layout}
                    onChange={layouts.choose}
                  />
                </Setting>
              )}
              {/* Last among the settings, so the first keeps taking focus as they open: one block,
                  the loan's line and its button, then the cookbook's. */}
              {(loan || cookbook) && (
                <div className='flex flex-col gap-1 border-t border-border pt-3'>
                  {loan && (
                    <>
                      <p
                        id={loanId}
                        className='px-2 text-xs text-text-secondary'
                      >
                        {loan.line}
                      </p>
                      <button
                        type='button'
                        aria-haspopup='dialog'
                        aria-describedby={loanId}
                        onClick={() => fromCog(loan.onOpen)}
                        className={COG_ACTION}
                      >
                        <Undo2 aria-hidden className='size-4 shrink-0' />
                        {loan.label}
                      </button>
                    </>
                  )}
                  {cookbook && (
                    <button
                      type='button'
                      aria-haspopup='dialog'
                      onClick={() => fromCog(cookbook.onOpen)}
                      className={COG_ACTION}
                    >
                      <CookingPot aria-hidden className='size-4 shrink-0' />
                      {CONFIGURE_COOKBOOK}
                    </button>
                  )}
                </div>
              )}
              {/* In every cog, at the end: the app's own issue forms. */}
              <div
                role='group'
                aria-labelledby={helpId}
                className='flex flex-col gap-1 border-t border-border pt-3'
              >
                <p
                  id={helpId}
                  className='text-xs font-semibold text-text-secondary'
                >
                  Help
                </p>
                {showHelp && (
                  <button
                    type='button'
                    aria-haspopup='dialog'
                    onClick={() => fromCog(() => showHelp(cog.current))}
                    className={COG_ACTION}
                  >
                    <CircleQuestionMark
                      aria-hidden
                      className='size-4 shrink-0'
                    />
                    {HOW_TO_USE}
                  </button>
                )}
                <HelpLinks />
              </div>
            </div>
          </FloatingFocusManager>
        </FloatingPortal>
      )}
    </>
  )
}

/**
 * A setting turned on or off by a switch, said more of beneath it; one that rides on the setting
 * above it set in beneath it, its `child`. A disabled one is drawn and announced off, whatever's
 * stored, which comes back once it's enabled again.
 */
function SwitchSetting({
  label,
  hint,
  on,
  onChange,
  child = false,
  disabled = false,
}: Readonly<{
  label: string
  hint: string
  on: boolean
  onChange: (on: boolean) => void
  child?: boolean
  disabled?: boolean
}>) {
  const hintId = useId()
  const shown = on && !disabled
  return (
    <div
      className={clsx(
        'flex flex-col gap-1',
        child
          ? 'ml-1 border-l border-border pl-4'
          : 'border-t border-border pt-3',
      )}
    >
      {/* A 44-pixel target, as the switch inside it is small. */}
      <label
        className={clsx(
          'flex min-h-11 items-center gap-3 text-sm font-medium',
          disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer',
        )}
      >
        <input
          type='checkbox'
          role='switch'
          checked={shown}
          disabled={disabled}
          onChange={event => onChange(event.target.checked)}
          aria-describedby={hintId}
          className='peer sr-only'
        />
        <SwitchTrack on={shown} />
        {label}
      </label>
      <p id={hintId} className='pl-12 text-xs text-text-secondary'>
        {hint}
      </p>
    </div>
  )
}

/** The ways the player's rolls are shown, one or the other: as toasts, or in the banner. */
const RESULTS = [
  {
    toasts: true,
    label: 'Toasts',
    icon: PanelTop,
    hint: 'Each roll pops up at the top of the screen for 4 seconds; one you need to act on stays until you do.',
  },
  {
    toasts: false,
    label: 'Banner',
    icon: PanelBottom,
    hint: 'Your rolls stay in a banner at the bottom of the sheet.',
  },
]

/** The ways, by name, in the order drawn, as the arrow keys step through them. */
const RESULT_LABELS = RESULTS.map(({ label }) => label)

/**
 * How the player's rolls are shown, as toasts or in the banner, drawn as the Actions tab's layouts
 * are, and said more of beneath, as the choice made shows them. A radio group, from item 141 with
 * one Tab stop, the way chosen, the arrow keys choosing the other and moving focus to it, as the
 * theme beneath it does.
 */
function ResultsSetting({
  on,
  onChange,
}: Readonly<{ on: boolean; onChange: (on: boolean) => void }>) {
  const hintId = useId()
  const chosen = RESULTS.find(({ toasts }) => toasts === on) ?? RESULTS[0]
  const choose = (label: string) => {
    const way = RESULTS.find(result => result.label === label)
    if (way) onChange(way.toasts)
  }
  return (
    <Setting label='Roll results'>
      <div
        role='radiogroup'
        aria-label='Roll results'
        aria-describedby={hintId}
        onKeyDown={event =>
          arrows(event, RESULT_LABELS, chosen.label, choose, 'data-results')
        }
        className='flex rounded-lg border border-border bg-card p-0.5'
      >
        {RESULTS.map(({ toasts, label, icon: Icon }) => (
          <button
            key={label}
            type='button'
            role='radio'
            aria-checked={on === toasts}
            tabIndex={label === chosen.label ? 0 : -1}
            data-results={label}
            onClick={() => onChange(toasts)}
            className={clsx(
              'flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors',
              on === toasts
                ? 'bg-primary/10 text-primary-text'
                : 'text-text-secondary hover:bg-primary/5 hover:text-text-primary',
            )}
          >
            <Icon aria-hidden className='size-4' />
            {label}
          </button>
        ))}
      </div>
      <p id={hintId} className='text-xs text-text-secondary'>
        {chosen.hint}
      </p>
    </Setting>
  )
}

/**
 * A setting under its caption, which only shows: the control it captions is named the same for
 * screen readers.
 */
function Setting({
  label,
  children,
}: Readonly<{ label: string; children: ReactNode }>) {
  return (
    <div className='flex flex-col items-start gap-1.5 border-t border-border pt-3'>
      <p aria-hidden className='text-xs font-semibold text-text-secondary'>
        {label}
      </p>
      {children}
    </div>
  )
}
