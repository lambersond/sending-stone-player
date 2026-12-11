# Batch 17, `help`: Help's words for lending (item 107)

Planned on 2026-12-10 (Eastern), from the app at 8786ad0 and the module at 60b3af0, read only, as
README.md says. Cited lines are the app's at 8786ad0. The app's alone; words only, no new
component. It can be built at any time and lands after `owner`, so that its words describe what the
app then does.

## The item

The prototype left two things out, and the owner was told so on its page: "Not shown: Help's words
for a guest, and its note telling the Gamemaster not to make a guest an Owner in Foundry." Both are
the batch's to build. Why the note: ROADMAP item 107's reading of the module, that a guest made an
Owner of the character in Foundry would put every whisper to the guest on the absent player's page
(`charactersSeenBy`, `scripts/characters.mjs`), list the guest's own companions as the absent
character's (`companionsOf`, `scripts/creatures.mjs`) and give it the guest's party access
(`accessFor`, `scripts/groups.mjs`). Nothing in Foundry needs to change for a loan; the note says
not to change it.

## What happens now

- **Help's sections** (`src/features/help/constants.ts:30-323`, `HELP_SECTIONS`): nine, "Signing
  in and out" last (`:309-322`); the comment above them says "The nine sections" (`:26`). Each part
  is a bold lead and its text; a part's `gm` (`src/features/help/types.ts:20-21`) is what it says
  in place of its text at the Gamemaster's seat, which `helpSections` (`utils.ts:37-54`) swaps in.
- **The Gamemaster reads Help** at their seat at a character's sheet, after the seat's note
  (`GM_NOTE`, `constants.ts:22-23`), the same sections under "What your player sees"
  (`HELP_SUBTITLE`, `:10-13`); the panel (`help-panel/help-panel.tsx:19-55`) says "the nine
  sections" in its comment (`:16`).
- **What pins the count:** `help-panel.test.tsx:52` ("…the Go to chips and the nine sections");
  `constants.test.ts:147` (the last is "Signing in and out"); `e2e/help-e2e.mjs`'s `SECTIONS`
  (`:64`) and its words "nine" (`:8`, `:205`, `:250`, `:256`, `:433`).

## The plan

### At the table

A player opens Help: after "What your Gamemaster turns on", a new section, "Lending a character",
with its chip among the others. Its three parts, the third differing at the Gamemaster's seat.

### `src/features/help/constants.ts`

A tenth section, `id: 'lending'`, `title: 'Lending a character'`, before `signing-in`, its parts:

1. **"If you can't come."** " Your Gamemaster can lend your character to another player in your
   campaign, from their campaign page. That player then sees everything you see at its sheet, and
   can do everything there but delete it or set up its cookbook, until you or your Gamemaster take
   it back, they give it back, or one of you leaves the campaign. Their rolls are made in your
   Gamemaster's game as yours. A line on its page says who plays it: take it back there, from its
   cog, or from your characters list."
2. **"Lent to you."** " A character lent to you has a Lent pill beside its name, and follows your
   own in your characters list. The strip under the header goes between them, and says when one has
   its turn or is asked for a roll. Your place in its chat, and your switch for typing in its dice,
   are your own, though its dice can be typed in only where its own player has Make Manual Rolls in
   Foundry. Give it back from its cog or your characters list."
3. **"In Foundry."** " Nothing changes there: the character stays its own player's, and the rolls
   made for it are theirs." At the Gamemaster's seat (`gm`): " Nothing changes there: the character
   stays its own player's, and its guest's rolls are made as its own player's. Don't make the guest
   an Owner of it in Foundry: every whisper to the guest would then show on its own player's page
   too, the guest's companions would be listed as its, and it would have the guest's party access."

Written with the app's typographic apostrophe (’), as the file's other words are. The comment above
`HELP_SECTIONS` says ten; `help-panel.tsx`'s comment too. Changed on 2026-12-11 to match the build,
three sentences as the lane worded them at review, for you to read on the pull request: in the first
part, a loan also ends as one of them leaves the campaign, and its rolls are a sentence of their
own; in the second, the guest's switch, and that its dice are typed in only where the character's
own player has Make Manual Rolls in Foundry, in the words of Help's section on typing dice; and in
the third, at the Gamemaster's seat, "its own player's" for "theirs", which could be read as the
guest's.

### Not changed

`GM_NOTE`, the box, `HELP_SUBTITLE`, `HelpFacts`: the lent page's Help is the player's, its box
saying the guest's own typed switch and Send to the table, as the view and this device say them.

### Commits, in order

1. `feat(help): Lending a character (item 107)`: the constants, the comments, the Jest cases and
   `help-e2e.mjs`' words.

It passes Jest, `tsc` and ESLint alone, and ends with the batch's two attribution lines.

## Protocol and older versions

None: Help's words are the app's.

## Calls made in planning

- **A section, not a note at one seat:** the absent player needs to know they can take back, the
  guest what the strip and the pill are, and the Gamemaster what not to do in Foundry; one section
  says all three, the third in its Gamemaster's words where they differ, by the `gm` field that
  module 0.58.0's section already uses.
- **No module version gates it:** lending is the app's alone, so every campaign shows it.
- **The words are the planner's,** drawn from the decisions; the owner reads them in the build's
  Help screenshots, as the prototype didn't show them (README.md, Open points).

## Questions for the owner

None.

## Tests

### Jest, colocated

- **`constants.test.ts`** (exists): the section's three parts, their leads, the `gm` words naming
  Owner, whispers, companions and party access; "Signing in and out" still last.
- **`utils.test.ts`** (exists): `helpSections` swaps the third part's words at the Gamemaster's seat
  alone.
- **`help-panel.test.tsx`** (exists): `:52`'s title says ten, its list of headings gains "Lending a
  character".

### The e2e

`help-e2e.mjs`: `SECTIONS` (`:64`) gains "Lending a character" before "Signing in and out"; "nine"
becomes "ten" in its comments and check words (`:8`, `:205`, `:250`, `:256`, `:433`). Each check
stays one check: its want, 30, and its other runs' (4 and 4), are unchanged
(`e2e/regress.sh:288-290`). Changed on 2026-12-11 to match the build: it also shoots the section at
390, at a player's seat (`help-lending-player`) and at the Gamemaster's (`help-lending-gm`), its
heading scrolled to the top of the panel's content (`lendingInView`), for the owner's read of its
words; neither shot adds a check, so the wants are as above.

## To check at the table

None of its own; README.md's check 4 opens Help once.

## Risks

- **A phone's "Go to" chips** wrap to one more line with ten; `help-e2e`'s layout check reads every
  section whole and the panel scrolling, at 390 wide.

## Overlaps with the other areas

None in files. Its words describe `guest`'s and `owner`'s pieces, so it lands after them.

## Size

**S.** One section of three parts, two comments, three Jest files' cases and one suite's words.
