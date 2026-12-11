'use client'

/**
 * What deleting a character means for its player; from item 107, then the loans it ends besides,
 * each a sentence of `ends` (`deleteEnds`).
 */
export function DeleteCharacterWarning({
  name,
  ends = [],
}: Readonly<{ name: string; ends?: readonly string[] }>) {
  return (
    <>
      <p>
        You stop following your campaign as {name}. Someone else can then choose{' '}
        {name} from the campaign’s invite link, and so can you.
      </p>
      {ends.length > 0 && <p>{ends.join(' ')}</p>}
    </>
  )
}
