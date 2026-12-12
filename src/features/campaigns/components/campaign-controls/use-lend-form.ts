import {
  useEffect,
  useState,
  useTransition,
  type FormEvent,
  type RefObject,
} from 'react'
import { useTopmostEscape } from '@/components/modal/use-topmost-escape'
import type { LendFormProps } from './types'

/**
 * The lend form's state (item 107): the player chosen, the only one offered chosen already;
 * whether the lend is on its way, while Escape is kept from closing the form, which can't close
 * then; and the words of a refusal it can do something about, cleared as it lends again, focus
 * going back to `first`, the first player's radio, once they're shown, to choose someone else.
 */
export function useLendForm({
  offers,
  onLend,
  first,
}: Pick<LendFormProps, 'offers' | 'onLend'> & {
  first: RefObject<HTMLInputElement | null>
}) {
  const [chosen, setChosen] = useState(
    offers.length === 1 ? offers[0].characterId : undefined,
  )
  const [refusal, setRefusal] = useState<string>()
  const [sending, startSending] = useTransition()
  // The browser's own close on Escape, cancelled, as a menu's is: the form waits for its answer.
  useTopmostEscape(sending)
  // Pressing Lend disabled it, and the browser gave focus to the page: back into the form once it
  // can be used again, where the next step is.
  useEffect(() => {
    if (refusal && !sending) first.current?.focus()
  }, [refusal, sending, first])

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const offer = offers.find(({ characterId }) => characterId === chosen)
    if (!offer) return
    setRefusal(undefined)
    startSending(async () => {
      setRefusal(await onLend(offer))
    })
  }

  return { chosen, choose: setChosen, sending, refusal, submit }
}
