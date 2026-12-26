/**
 * @jest-environment node
 */
import { seenOf, tableQuery } from './table-query'
import type { TableView } from '@/types/table'

const view: TableView = {
  version: 7,
  live: true,
  campaign: { title: 'The Lonely Mountain' },
  connected: true,
  messages: [],
}

// What it says of everything else is the poll's own cases' (use-table-view.test.tsx).
describe('features/table/utils/table-query', () => {
  it.each<[string, Partial<TableView>, string]>([
    [
      'a character that its campaign no longer lists',
      { connected: false },
      'version=7&live=1&out=1',
    ],
    ['a listed one', {}, 'version=7&live=1'],
    [
      'a character in no campaign, which lists nobody',
      { campaign: undefined, connected: false },
      'version=7&live=1',
    ],
    [
      'the Gamemaster’s page, whose seat is found by the list itself',
      { gm: { rolls: 'made' }, connected: false },
      'version=7&live=1&gm=made',
    ],
  ])('says whether the character is listed for %s', (_, fields, query) => {
    expect(tableQuery(seenOf({ ...view, ...fields })).toString()).toBe(query)
  })
})
