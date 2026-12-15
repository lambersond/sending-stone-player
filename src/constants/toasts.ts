/**
 * The toasts' right padding from 1024 px, where the sheet is beside the combat and chat column
 * (ROADMAP item 147): the column's width and the screen's own inset, so that the roll results and
 * the turn's card share one column centred over the sheet, clear of the column's tabs. It reads the
 * column's clamp in `ASIDE_BESIDE` (`src/features/table/constants.ts`) and changes with it. A
 * literal, as Tailwind generates only classes it finds written whole.
 */
export const TOASTS_BESIDE =
  'lg:pr-[calc(clamp(320px,40%,500px)_+_max(1rem,env(safe-area-inset-right)))]'
