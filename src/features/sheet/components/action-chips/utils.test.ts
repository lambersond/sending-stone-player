import { askBlocked } from './utils'
import { NO_SLOTS_LEFT } from '@/features/sheet/constants'
import { REASONS } from '@/utils/roll-reasons'

// Why a check's menu can't ask the table for it: from item 139, no slot left with the switch on.
describe('askBlocked', () => {
  it.each<[string, boolean, boolean, string | undefined, string | undefined]>([
    ['nothing, where the game may use it', true, false, undefined, undefined],
    [
      'no slot left, while the switch greys it',
      true,
      true,
      undefined,
      NO_SLOTS_LEFT,
    ],
    [
      'no slot left before why the pane says',
      false,
      true,
      'Locked',
      NO_SLOTS_LEFT,
    ],
    ['why the pane says, where it can’t', false, false, 'Locked', 'Locked'],
    [
      'that it takes no activities, else',
      false,
      false,
      undefined,
      REASONS.activity,
    ],
  ])('says %s', (_name, usable, turnedOff, useBlocked, said) => {
    expect(askBlocked(usable, turnedOff, useBlocked)).toBe(said)
  })
})
