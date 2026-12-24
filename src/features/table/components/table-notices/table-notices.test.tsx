import { render, screen } from '@testing-library/react'
import { TableNotices } from './table-notices'
import type { Character } from '@/types/character'
import type { TableView } from '@/types/table'

const thorin: Character = {
  id: 'char-1',
  name: 'Thorin',
  gameUrl: 'https://my-game.forge-vtt.com',
  campaignTitle: 'Erebor',
  campaignId: 'c1',
  actorId: 'thorin',
}

/** Thorin's view, in his campaign's game or gone from it. */
const view = (connected: boolean): TableView => ({
  version: 1,
  live: true,
  campaign: { title: 'Erebor' },
  connected,
  messages: [],
})

describe('components/table-notices', () => {
  it.each([
    ['the Gamemaster’s note', true, /as the Gamemaster/],
    ['Not connected', false, /is no longer one of/],
  ])(
    'breaks a name too long for a line to fit in %s (ROADMAP item 168)',
    (_, gm, words) => {
      render(
        <TableNotices
          gm={gm}
          playing
          view={view(gm)}
          character={thorin}
          seatKey='char-1'
          addBack='Ask your Gamemaster.'
          panels={[]}
        />,
      )

      expect(screen.getByText(words)).toHaveClass('wrap-break-word')
    },
  )
})
