import {
  autoUpdate,
  flip,
  offset,
  shift,
  size,
  useFloating,
  type Placement,
  type UseFloatingOptions,
} from '@floating-ui/react'
import { usePortalRoot } from '@/components/modal/use-portal-root'
import { useTopmostEscape } from '@/components/modal/use-topmost-escape'

/**
 * A menu's, popover's or tooltip's place beside what it's opened from, as floating-ui places it,
 * kept there as either moves, and left there once its `anchor` has gone from the page: `gap` away
 * on the `placement` side, flipped and shifted to stay 8px inside the screen, and shifted to stay
 * 8px inside the dialog it opens in too where `inside`, shifted along the other axis too where
 * `across`, and no taller than the room there where `fit` says how (floating-ui's `size`). It opens
 * inside the dialog its `anchor` is in, if any, as a menu opened from an activity's dialog does;
 * else where `usePortalRoot` says. While it's open, Escape closes only it, unless `escape` is
 * false. Its `anchor`, where it's given, is what it's opened from; else the element given
 * `setReference`. What it does on a click, a hover or a key stays with each one.
 */
export function usePopover({
  open,
  onOpenChange,
  anchor,
  placement,
  gap,
  inside,
  across,
  fit,
  escape = true,
}: {
  open: boolean
  onOpenChange: NonNullable<UseFloatingOptions['onOpenChange']>
  anchor?: HTMLElement
  placement: Placement
  gap?: Parameters<typeof offset>[0]
  inside?: boolean
  across?: boolean
  fit?: Parameters<typeof size>[0]
  escape?: boolean
}) {
  const around = usePortalRoot()
  const root = anchor?.closest('dialog') ?? around
  useTopmostEscape(escape && open)
  const { refs, floatingStyles, context } = useFloating({
    open,
    onOpenChange,
    ...(anchor && { elements: { reference: anchor } }),
    placement,
    // A browser has what isn't on the page at the screen's corner, and it would follow it there.
    whileElementsMounted: (reference, floating, update) =>
      autoUpdate(reference, floating, () => {
        if (anchor?.isConnected !== false) update()
      }),
    middleware: [
      offset(gap),
      flip({ padding: 8 }),
      shift({
        padding: 8,
        ...(inside && root ? { boundary: root } : {}),
        ...(across !== undefined && { crossAxis: across }),
      }),
      ...(fit ? [size(fit)] : []),
    ],
  })
  const { setReference, setFloating, setPositionReference } = refs
  return {
    setReference,
    setFloating,
    setPositionReference,
    floatingStyles,
    context,
    root,
  }
}
