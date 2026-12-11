'use client'

import { useId, useRef } from 'react'
import clsx from 'clsx'
import { HandHelping, LoaderCircle } from 'lucide-react'
import {
  alsoPlayingWords,
  lendLead,
  lendName,
  lendQuestion,
  offerName,
} from './constants'
import { useLendForm } from './use-lend-form'
import { Avatar } from '@/components/avatar/avatar'
import { Modal } from '@/components/modal/modal'
import {
  CHOOSER_CHOICES,
  CHOOSER_OPEN,
  CHOOSER_OPTION,
} from '@/constants/choosers'
import type { LendFormProps } from './types'

/**
 * The Gamemaster's lend form (item 107): who plays a character for its player, chosen from the
 * campaign's other players as a character is chosen from an invite, in a sheet from the bottom of
 * a phone and a dialog from `sm`. It opens on the first player, or on Lend where the only one is
 * chosen already, Lend saying whom it lends to. While it lends, nothing in it can be pressed and it
 * can't be closed; a refusal it can do something about shows above its buttons, the form open to
 * choose someone else, and focus back on the first player.
 */
export function LendForm({
  open,
  onClose,
  name,
  player,
  offers,
  onLend,
}: Readonly<LendFormProps>) {
  const formId = useId()
  const first = useRef<HTMLInputElement>(null)
  const lend = useRef<HTMLButtonElement>(null)
  const { chosen, choose, sending, refusal, submit } = useLendForm({
    offers,
    onLend,
    first,
  })
  // Where focus lands as it opens, kept as a player is chosen: Lend where they were chosen already.
  const opensOn = offers.length === 1 ? lend : first
  const close = () => {
    if (!sending) onClose()
  }
  // An offer's names, by which Lend says whom it lends to: opened on Lend, a screen reader heard
  // the dialog's title and Lend's alone, and Enter lent with no one's name said.
  const nameIdOf = (characterId: string) => `${formId}-${characterId}`

  return (
    <Modal
      open={open}
      onClose={close}
      title={lendName(name)}
      placement='sheet'
      initialFocus={opensOn}
      footer={
        <div className='flex w-full flex-col gap-3'>
          {refusal && (
            <p role='alert' className='text-sm text-danger'>
              {refusal}
            </p>
          )}
          <div className='flex flex-wrap justify-end gap-2'>
            <button
              type='button'
              onClick={close}
              disabled={sending}
              className='h-10 rounded-xl border border-border px-4 text-sm font-medium transition-colors hover:border-primary/50 hover:bg-primary/5 disabled:opacity-60'
            >
              Cancel
            </button>
            <button
              ref={lend}
              type='submit'
              form={formId}
              disabled={sending || chosen === undefined}
              aria-describedby={
                chosen === undefined ? undefined : nameIdOf(chosen)
              }
              className='inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-hover disabled:opacity-60'
            >
              {sending ? (
                <LoaderCircle aria-hidden className='size-4 animate-spin' />
              ) : (
                <HandHelping aria-hidden className='size-4' />
              )}
              {sending ? 'Lending…' : lendName(name)}
            </button>
          </div>
        </div>
      }
    >
      <form id={formId} onSubmit={submit} className='grid gap-5'>
        <p className='text-sm text-text-secondary'>{lendLead(name, player)}</p>
        <fieldset className={CHOOSER_CHOICES} disabled={sending}>
          <legend className='mb-2 text-sm font-medium'>
            {lendQuestion(name)}
          </legend>
          {offers.map((offer, index) => (
            <label
              key={offer.characterId}
              className={clsx(
                CHOOSER_OPTION,
                'transition-colors',
                CHOOSER_OPEN,
              )}
            >
              <input
                ref={index === 0 ? first : undefined}
                type='radio'
                name='guest'
                value={offer.characterId}
                checked={chosen === offer.characterId}
                onChange={() => choose(offer.characterId)}
                required
                className='size-4 accent-primary'
              />
              <Avatar name={offer.character} className='size-9' />
              {/* Its names whole, wrapping as the chooser's do; what it plays for others on
                  their right where both fit, else under them, as a card's row drops its right
                  group under its name. Beside them on a phone, the words took the row and left
                  the names none, a letter to a line. Read after the names, apart from them. */}
              <span className='flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-3 gap-y-0.5'>
                <span
                  id={nameIdOf(offer.characterId)}
                  className='font-medium wrap-anywhere'
                >
                  {offerName(offer)}
                </span>
                {offer.holds.length > 0 && (
                  <>
                    <span className='sr-only'>, </span>
                    <span className='text-xs text-text-secondary'>
                      {alsoPlayingWords(offer.holds)}
                    </span>
                  </>
                )}
              </span>
            </label>
          ))}
        </fieldset>
      </form>
    </Modal>
  )
}
