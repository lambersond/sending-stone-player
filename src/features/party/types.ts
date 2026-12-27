/**
 * Where a party sheet stands: being fetched for the first time, shown, or not the seat's to see
 * now, as while its access is taken away in Foundry, or its group is out of the campaign.
 */
export type PartyState = 'loading' | 'ready' | 'gone'
