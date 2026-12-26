import {
  chooseActor,
  deleteCharacterAndLeave,
  giveBackAndLeave,
  makeCookbookCode,
  markChatReadUpTo,
  markLentChatReadUpTo,
  revokeCookbookCode,
  setLentManualDice,
  setManualDice,
  takeBackAction,
} from '../actions'
import { getCampaignChoice } from '@/db/campaigns'
import { characterOf } from '@/db/seats'
import { getTableView } from '@/db/table'
import { GameTable } from '@/features/table/components/game-table/game-table'
import type { SheetSeat } from '@/types/character'

/**
 * A player's character's table (v0.48.0: read once the page has found the seat theirs, its outline
 * shimmering until then). At a character lent to them (item 107), its chat's place and typed-dice
 * switch are the guest's own, its player's Delete, choice and Magical Recipe Book aren't there, and
 * Give back is; at their own, Take back is, for while their Gamemaster has lent it out.
 */
export async function CharacterTable({ seat }: Readonly<{ seat: SheetSeat }>) {
  const character = characterOf(seat)
  // A character in a campaign but not yet one of its characters chooses which it is.
  const { campaignId, actorId } = character
  const [view, choice] = await Promise.all([
    getTableView(seat),
    campaignId && !actorId
      ? getCampaignChoice(campaignId, seat.userId, character.id)
      : undefined,
  ])
  const bound = seat.guest
    ? {
        markChatRead: markLentChatReadUpTo.bind(undefined, character.id),
        setManualDice: setLentManualDice.bind(undefined, character.id),
        // The loan the page was drawn for, and the guest's own character to go to after.
        giveBack: giveBackAndLeave.bind(
          undefined,
          character.id,
          seat.guest.loanId,
          seat.guest.via.id,
        ),
      }
    : {
        chooseActor: chooseActor.bind(undefined, character.id),
        deleteCharacter: deleteCharacterAndLeave.bind(undefined, character.id),
        markChatRead: markChatReadUpTo.bind(undefined, character.id),
        setManualDice: setManualDice.bind(undefined, character.id),
        makeCookbookCode: makeCookbookCode.bind(undefined, character.id),
        revokeCookbookCode: revokeCookbookCode.bind(undefined, character.id),
        // The page sends the loan it shows, while it's lent.
        takeBack: takeBackAction.bind(undefined, character.id),
      }
  // A table goes on from the view it began with. Once its player has chosen who the character is,
  // its key has it begin again, from the view read here: what it had was of one that plays nobody,
  // and a question on its way as they chose may have brought that with the campaign's newest
  // version, after which nothing would be new (item 106).
  return (
    <GameTable
      key={actorId}
      character={character}
      initialView={view}
      choice={choice}
      {...bound}
    />
  )
}
