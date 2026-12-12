# Batch 17, `lend`: the Gamemaster's Lend and Take back (item 107)

Planned on 2026-12-10 (Eastern), from the app at 8786ad0 and the module at 60b3af0, read only, as
README.md says. Cited lines are the app's at 8786ad0. The app's alone. Built on `loans`, once it has
landed: this area draws on the Gamemaster's campaign page what `loans` stores, and adds the one way
a loan begins.

## The item

- **Who lends:** the owner's words at about 11:00 PM on 2026-12-10, under the prototype's choice 8:
  "We only need to be able to lend a character on the campaign page from the GM. A player does not
  need to be able to lend their character to another player. A player can take back their
  character, though." So Lend is on the Gamemaster's campaign page alone, on a character's row
  (prototype screens 05 and 06), and the Gamemaster can take back there too (23, 29a).
- **The choices kept,** as the prototype has them: Lend shows only where there's someone to lend to
  (choices 9 and 10, as the owner's answer to 8 left them); when only one player can be picked,
  they're picked already (11); Take back asks first, Cancel focused (12); the all-campaigns list
  says "played by Bob" to a screen reader only, its card looking as it does today (15); Lend and
  Take back on the row are icons, as Remove player is, named on hover and to a screen reader (16); a
  player whose own character is lent out is still offered as a guest (17, "17. yes.").
- **What the Gamemaster sees:** account names, as the row shows its player's now ("Played by Bob").

## What happens now

- **The campaign card's characters** (`Characters`, `campaign-card.tsx:247-342`, in
  `src/features/campaigns/components/campaign-card/`): each row a link to the sheet (`:269-278`, its
  id `sheetLinkId`), its companions under the name, and on the right (`:310-338`) the player's name,
  "Cookbook linked" (`:322-326`), Revoke (`:327-334`) and Remove player (`:335-337`), all acting on
  `control` (`:280-290`), set once a player has chosen the character.
- **Remove player** (`campaign-controls/remove-player.tsx:13-46`): a `ConfirmDialog` whose trigger
  is a `UserMinus` icon drawn by `ICON_BUTTON` (`src/features/campaigns/constants.ts:16`), named
  "Remove {player} as {name}" on hover and to a screen reader, `danger`, `focusCancel`, its words
  at `:40-43`; focus then goes to the sheet link (`focusNext(toSheetLink(...))`).
- **Its data:** `listOwnedCampaigns` (`src/db/campaigns.ts:95-`) selects each campaign's players
  (`:133-141`: `id`, `actorId`, the user's `name`, the cookbook link) and maps the roster to rows
  (`:220-251`: `player` is the account's name, `characterId` the player's `Character`). The row's
  type is `OwnedCampaign['characters']` (`src/types/campaign.ts:87-104`).
- **Its actions:** `src/app/campaigns/actions.ts`, each `requireCheckedUser(PAGE)`, then an
  owner-scoped data call, then `refresh()` (`removePlayerAction`, `:88-95`). `YourCampaigns` binds
  each to the campaign (`src/app/campaigns/your-campaigns.tsx:40-52`).
- **The all-campaigns list:** `seatsOf` (`src/features/campaigns/utils/campaign-order.ts:98-115`)
  gives each row up to five `Seat`s (`src/features/campaigns/types.ts:53-57`); `SeatAvatars`
  (`seat-avatars/seat-avatars.tsx:10-46`) draws them `aria-hidden`, each titled "{player} as
  {character}", and says "N of M characters chosen" for the eye and a screen reader alike.

## The plan

### At the table

Erebor's Gamemaster opens their campaign page. Thorin's row, Alice Adventurer's, has a hand icon
after Alice's name, "Lend Thorin" on hover. It opens "Lend Thorin", a sheet from the bottom of a
phone and a dialog from `sm`: "Choose who plays Thorin for Alice Adventurer. They see everything
Alice Adventurer sees at Thorin's sheet, and can do everything there but delete Thorin or set up its
cookbook, until one of you takes Thorin back. Their rolls are made in your game as Alice
Adventurer's." Under "Who plays Thorin?", one radio per other player's character, "Bob as Vex", with
"Also playing Bram for Carol" on its right where Bob holds one already and both fit, else under it,
as on a phone. The only one is chosen already. Lend Thorin says "Lending…" while it goes; then a
toast "Thorin lent to Bob", the row shows "Played by Bob" after Alice Adventurer's name, and the
hand has become an undo arrow, "Take back Thorin from Bob", which has focus. It asks "Take back
Thorin from Bob?": "Bob stops playing Thorin for Alice Adventurer. Rolls Bob has sent that haven't
reached your game yet are dropped." Take back, a toast "Thorin taken back from Bob" on one line at
390, and the hand is back, with focus. A row with no one else to lend to has no hand, nor has a row
the Gamemaster plays themselves. In the all-campaigns list, a screen reader hears "2 of 3 characters
chosen, Thorin played by Bob". Changed on 2026-12-11 to match the build: "Also playing" goes under
the offer's name where both don't fit, where this said on its right, which on a phone left the name
a letter to a line.

### `src/db/campaigns.ts`

- **`listOwnedCampaigns`**: its players' select (`:133-141`) gains `userId`, the character's `loan`
  (`id` and `guestCharacter: { select: { user: { select: { name } } } }`) and `loansHeld`
  (`character: { select: { name, user: { select: { name } } } }`). The rows (`:220-251`) gain
  `lentTo?: { loanId: string; player: string }` (the loan, which Take back sends back, and the
  guest's account name), `holds?: { name: string; player: string }[]` (what the row's character is
  used to play, for Remove's words) and `offers?: LendOffer[]`, from `lendOffers`
  (`src/utils/loans.ts`, `loans`' plan) over the campaign's players: none on a row the owner plays,
  and the owner's characters never offered, `userId` being the owner's. Still one query; no N+1.
  `removePlayer`, in the same file, is `loans`' (its end's steps), landed first. Changed on
  2026-12-11 to match the build: `lentTo` names the guest by their account alone, as the row, the
  toasts and Take back do, so neither the guest character's id nor its name is selected, where this
  gave `lentTo` a `character` too.

### `src/types/campaign.ts`

`OwnedCampaign['characters']` (`:87-104`) gains the three fields above, each documented.
`LendOffer` is `loans`' (`src/types/loans.ts`).

### `src/app/campaigns/actions.ts`

- **`lendCharacterAction(campaignId, characterId, guestCharacterId)`**: `requireCheckedUser(PAGE)`;
  `'gone'` at once unless `areIds(campaignId, characterId, guestCharacterId)` (`loans`), so only
  strings reach a `where`; then `lendCharacter(user.id, ...)`, then `refresh()` unless the answer
  is `'guest-gone'`, which the form shows; returns the answer (`true` or a `LendRefusal`). The ids
  are checked by `lendCharacter` against the campaign the user owns, never trusted.
- **`takeBackCharacterAction(campaignId, characterId, loanId)`**: `requireCheckedUser(PAGE)`;
  `false` at once unless `areIds(campaignId, characterId, loanId)`; then
  `takeBackAsGm(user.id, campaignId, characterId, loanId)`, `refresh()`, and returns whether it
  ended the loan: a row left stale by a second tab, whose loan has been taken back and lent anew,
  ends nothing, and the refreshed row shows what's so.
- `YourCampaigns` binds both to the campaign, as `removePlayer` is (`:45`).

### `src/constants/choosers.ts` (new)

`CHOOSER_CHOICES` and `CHOOSER_OPTION` move here from
`src/features/characters/components/character-chooser/constants.ts:5`, `:8`, unchanged, as a
second feature now draws them: the chooser, the invite's skeleton
(`src/app/join/[code]/invite-skeleton.tsx:6-7`) and the lend form import them from here. The old
file keeps its header for what stays, or goes if nothing does.

### `src/features/campaigns/components/campaign-controls/`

- **`lend-character.tsx`** (new, `'use client'`): the hand (`HandHelping`) drawn by
  `QUIET_ICON_BUTTON`, `aria-haspopup='dialog'`, named and titled "Lend {name}", its id
  `loanControlId(campaignId, actorId)`; opens the form, drawn afresh each time by its key. On a
  lend: the toast "{name} lent to {player}", where `player` is the guest's account, and
  `focusNext(byId(loanControlId(...)))`, the Take back that took its place once the page has it.
  On `'lent'` or `'gone'`: the form closes with no toast, the action having refreshed the page, and
  focus goes to the control with the same id, or the sheet link where the row has none now.
- **`lend-form.tsx`** (new, `'use client'`): the `Modal` (`src/components/modal/modal.tsx:17`) with
  `placement='sheet'` and the words above. Its state is `use-lend-form.ts`'s (new hook beside it):
  the one chosen (the only offer pre-chosen), whether it's sending, and the refusal's words. The
  form: the lead, a `fieldset` (`CHOOSER_CHOICES`) with its `legend` "Who plays {name}?", a `label`
  per offer (`CHOOSER_OPTION`, with the chooser's hover and checked classes) holding its radio
  (`name='guest'`, `required`), an `Avatar` of the character and "{player} as {character}", kept
  whole, and on its right where both fit, else under it, "Also playing {name} for {player}", joined
  by commas for more than one. Focus opens on the first radio, or on Lend where one is chosen
  already. The footer: the refusal, `role='alert'`, `text-danger`, above Cancel and "Lend {name}"
  (`HandHelping`), which becomes a spinner and "Lending…" and disables the fieldset and both buttons
  while it goes. Cancel, Escape and the backdrop close it, but not while it sends. Changed on
  2026-12-11 to match the build: "Also playing" under the name where both don't fit, where this put
  it on its right alone.
- **`take-back-character.tsx`** (new, `'use client'`): a `ConfirmDialog` as `RemovePlayer` is, not
  `danger`: the `Undo2` icon by `QUIET_ICON_BUTTON`, its id `loanControlId(...)`, named "Take back
  {name} from {guest}", titled "Take back {name} from {guest}?", confirm "Take back",
  `focusCancel`; its words "{guest} stops playing {name} for {player}. Rolls {guest} has sent that
  haven't reached your game yet are dropped." It was drawn for one loan, and its confirm sends that
  loan's id, `lentTo.loanId`. Where the action answers `true`: the toast "{name} taken back from
  {guest}". Either way focus then goes to the control that takes its place, which carries the same
  `loanControlId` (a Lend, or a Take back where the row was lent anew from another tab), or the
  sheet link where there's none.
- **`remove-player.tsx`** (`:40-43`): its words gain, where the row is lent, "{guest} stops playing
  {name} too.", and for each the row's character holds, "{player} stops playing {held} for {held's
  player} too." `RemovePlayer` takes them as one `ends?: string[]` prop.
- **`constants.ts`** (new): the words above as functions of their names, the one refusal shown
  (`'guest-gone'`: "{player} has left {campaign}. Choose someone else."; `'lent'` and `'gone'` close
  the form, as said, and have no words), and `QUIET_ICON_BUTTON`, Remove's shape (`ICON_BUTTON`,
  built on `ICON_TARGET`, `src/constants/buttons.ts:6-7`) with a quiet hover: `ICON_TARGET` with
  `size-9 rounded-lg text-text-secondary transition-colors`, then
  `hover:bg-primary/10 hover:text-text-primary`.
- **`types.ts`** gains the props' types; **`utils.ts`** gains `toLoanControl(campaignId, actorId)`
  beside `toSheetLink`. `src/features/campaigns/utils/campaign-ids.ts` gains `loanControlId`.

### `src/features/campaigns/components/campaign-card/campaign-card.tsx`

`Characters` (`:247-342`): after the player's name (`:311-320`), "Played by {guest}" where the row
is lent, drawn as "Cookbook linked" is (`:323`); then the cookbook chip and Revoke as now; then Take
back where lent, else Lend where the row has offers; then Remove player. `Characters` takes `lend`
and `takeBack` with the rest (`CampaignCardProps`, `campaign-card/types.ts:3-21`, gains both,
optional, as `revokeCookbookLink` is). The row's JSX stays a list of conditions on `control`; the
loan's pick of which button is a small pure `loanControl(row)` in a new `campaign-card/utils.ts`.
The row's parts after its player's name wrap onto a line of their own where they don't fit beside
it, the name kept whole where it fits, and a name too long for the row wraps. Changed on 2026-12-11
to match the build: on a phone the name wrapped first, beside the row's chips and buttons.

### `src/features/campaigns/components/page-toast/page-toast.tsx`

The pill (`:46-53`) gains `w-max` in its classes (`:50`). As it stands, `left-1/2` leaves it half
the screen to fill before it wraps, so "Thorin taken back from Bob" takes two lines at 390 (the
prototype's screen 29b, its caption "a fix for the build"). With `w-max` it is as wide as its
words, `max-w-[calc(100vw-2rem)]` still its limit, and long words still wrap there.

### The all-campaigns list

- **`seatsOf`** (`campaign-order.ts:98-115`) gains `lent: { character; guest }[]`, from every row
  lent, not only the five shown; each shown `Seat` (`types.ts:53-57`) gains `guest?: string`.
- **`SeatAvatars`** (`seat-avatars.tsx:10-46`): after "N of M characters chosen", an `sr-only`
  span ", {character} played by {guest}" for each lent. The circles and their titles are unchanged:
  nothing drawn changes (choice 15), and the circles stay `aria-hidden`.

### Not changed

The Gamemaster's sheet at a character (`/campaigns/<id>/characters/<actor>`) and its seat: a lent
character's sheet there is as before, the Gamemaster's rolls marked GM. No Lend anywhere else: not
in a cog, not for a player.

### Commits, in order

1. `refactor(characters): the chooser's boxes in src/constants (item 107)`: the move alone.
2. `feat(campaigns): the Gamemaster lends and takes back a character (item 107)`: the data, the
   actions, the controls, the card, the Remove words and the toast's width, with their Jest.
3. `feat(campaigns): the all-campaigns list says who plays a lent character (item 107)`.

Each passes Jest, `tsc` and ESLint alone, and ends with the batch's two attribution lines.

## Protocol and older versions

None: nothing sent or taken changes. A lend is the app's alone.

## Authorization

At the one boundary each control crosses, the server action: `requireCheckedUser(PAGE)` first, then
`areIds` over every id it was handed, so that nothing but a string reaches a `where`, then
`lendCharacter` and `takeBackAsGm` scoped by `ownerId` and the campaign, each id checked against the
campaign's own rows in the same transaction (`loans`' plan). The props bound in `YourCampaigns` are
the campaign's id; the character ids and the loan's come from the client and are trusted for
nothing: an id of another campaign's row matches nothing, and a loan's id ends only the loan it
names, of that character, in that campaign. A player calling either action by hand gets nothing: no
campaign of theirs matches.

## Calls made in planning

- **"…haven't reached your game yet"** in place of the prototype's "…that your game hasn't made
  yet": a roll Foundry has fetched is made all the same, so only the words that say what is dropped
  are true (`loans`' Calls). The same change is made in `owner`'s confirm.
- **No "No one else is playing…" form:** Lend isn't drawn without an offer (choice 10), so the
  prototype's empty form, drawn for the player's lending, is dropped with it.
- **Remove says the loans it ends,** a sentence each, as removing a player ends them (decision:
  "when its structure goes").
- **`'lent'` closes the form as `'gone'` does,** with no words: either says the Gamemaster's page
  is stale (the character lent from another tab, or gone), and the refreshed row shows what's so,
  where words naming a guest the page hasn't drawn would only puzzle. Only `'guest-gone'` keeps the
  form open, with its words, as another guest can still be chosen.
- **The Gamemaster's own characters are neither lent nor offered** (`loans`' Calls): the owner's
  row has no hand, and the owner is in no form.
- **Every `ConfirmDialog` button says it opens a dialog** (a call made in the build, at review):
  Take back, a `ConfirmDialog`, was to say so as Lend does, and the app's other buttons that open a
  dialog do (the transfers' Give and Take, Hit Points' tile, a sheet's cog). So `ConfirmDialog`'s
  button (`src/components/modal/confirm-dialog.tsx`) carries `aria-haspopup='dialog'` for every
  caller, not Take back's alone, and eleven buttons outside item 107 say it too: Revoke, Remove,
  Reset link, Clear chat and Delete campaign on the campaign page; End on a sheet's concentration
  and on an enchantment; Delete in the characters list and in the table's header; and the cookbook
  card's Make a new code and Revoke. A screen reader says each opens a dialog, which each does (a
  `ConfirmModal`); nothing else about them changes, and no e2e or Jest case reads it of them. Three
  buttons that ask first through a `ConfirmModal` of their own, Heroic Inspiration's, the spell
  slots' dots and a journal note's Delete, don't say so yet: ROADMAP.md item 171. Changed on
  2026-12-11 to match the build, which gave `aria-haspopup` to every `ConfirmDialog` button, where
  this said every confirm's button had it.

## Questions for the owner

None.

## Tests

### Jest, colocated

- **`lend-form.test.tsx`** (new): the words; the only offer pre-chosen and Lend focused (choice 11);
  with two, the first radio focused and Lend disabled until one is chosen; "Lending…" and everything
  disabled while it sends; `'guest-gone'`'s words shown by `role='alert'`, the form open; Escape
  ignored while sending; an offer's "Also playing" words.
- **`lend-character.test.tsx`**, **`take-back-character.test.tsx`** (new): the icons' names and
  titles; the toasts; `'lent'` and `'gone'` closing the form with no toast; the loan's id sent by
  the confirm; no toast where the take back answers `false`; focus to the control with the same id,
  or the sheet link; Cancel focused; the confirm's words.
- **`campaign-card.test.tsx`** (exists; its rows at `:477-506`, `:969-985`, `:1174-1195`): the
  wiring only, `loanControl`'s cases being its own: each existing row unchanged; one row with a
  hand; one lent, "Played by Bob" and Take back; Remove's words with each kind of loan it ends.
- **`campaign-card/utils.test.ts`** (new): `loanControl` table-driven, the owner's row among them.
- **`campaign-order.test.ts`** and **`seat-avatars.test.tsx`** (exist): `lent` from every row; the
  `sr-only` words; the titles unchanged.
- **`page-toast.test.tsx`** (exists): the pill's `w-max`, beside its width's limit.
- **`src/db/campaigns.test.ts`** (exists): the select and the rows' three fields; no offers on the
  owner's row and the owner offered on no row.
- **`src/app/campaigns/actions.test.ts`** (exists): each action's `requireCheckedUser`; a non-string
  id refused before any data call (`'gone'`, `false`); the call with the user's id and the loan's;
  `refresh()` as said; the take back's `true` or `false` returned.

### The e2e

`guests` parts G1, G8, G10 and G11 (e2e.md).

## To check at the table

README.md's check 3.

## Risks

- **Existing suites' rows:** in several, the Gamemaster also plays a character (`campaigns`,
  `campaigns-e2e.mjs:205-208`; `gm`, `gm-e2e.mjs:210-236`; `givetake`, `givetake-e2e.mjs:151-157`;
  `cookbook`, `cookbook-e2e.mjs:7-10`, whose row-fit check is at `:866-912`; `coins`,
  `coins-e2e.mjs:5`), and Carol, the account `e2e` adds, joins only `guests`' campaign. As the
  owner's row has no offers and the owner is offered on no row, no row in those suites gains a hand:
  Bob's only other player is the Gamemaster. `campaigns`, `cookbook`, `gm`, `gmroll` and `removals`
  are run at the landing to see it. Changed on 2026-12-11 to match the build: Carol also joins
  `wildshape`'s campaign, which takes the seed's Carol in place of the one it inserted, its wants
  unchanged; `wildshape` was run at the e2e landing, at its wants.
- **Focus after `refresh()`:** `focusNext` waits for the element to exist (`CampaignChoice`,
  `src/features/campaigns/types.ts:15-26`), as Remove's does.

## Overlaps with the other areas

- **`loans`**: this area calls its functions and reads its types, and widens
  `src/db/campaigns.ts` and its test after `loans`' `removePlayer` end; it lands after it.
- **`guest` and `owner`** share no file with this one.

## Size

**M.** One select widened, two actions, three small controls with a hook, a moved constant, the
card's row, the list's words and the toast's width, and about 35 Jest cases.
