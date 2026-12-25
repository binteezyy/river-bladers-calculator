# Data Model: Generated Lineup Overrides

No database, new persisted entity, or storage migration is required. The feature uses the
existing player records and lineup state.

## RosterPlayer

An existing entry in `state.players`.

- `RosterPlayer.name`: Player identity used by lineup selections.
- `RosterPlayer.eligible`: Position numbers from 1 through 5 that the player may fill.
- `RosterPlayer.present`: Boolean indicating whether the player is available today; absent
  players cannot be selected.

## LineupSuggestion

The pending five-position lineup in `state.suggested`.

- `LineupSuggestion.players`: Array of exactly five roster player names in position order.
  Each player must be present, eligible for the assigned position, and unique within the
  lineup.
- Initially contains the generator's determined lineup and may be edited before acceptance.
- Manual choices may differ from prior-round winner and loser outcomes.
- Remains separate from the active lineup until accepted.

## GeneratedRankingCursor

The most recent generator-produced lineup, retained in memory separately from the editable
suggestion.

- `GeneratedRankingCursor.players`: The five generator-produced roster player names used as
  the reference for selecting the next ranked automatic suggestion.
- Not changed by manual selector edits.
- Replaced when a new lineup is generated.
- Cleared when the pending suggestion is invalidated by roster or attendance changes.

## ActiveLineup

The lineup currently used for round results, represented by `state.currentLineup`.

- `ActiveLineup.players`: Five roster player names currently assigned to the lineup positions.
- Remains unchanged while the user generates or edits an unaccepted suggestion.
- On acceptance, becomes the selected five-player lineup.
- Round results and score history are not changed by suggestion edits.

## Validation and state transitions

1. Generation creates a suggestion and initializes each position to the generated player.
2. Changing a selector changes only that position in the unaccepted suggestion.
3. Before acceptance, verify that all five names identify present players, each player is
   eligible for the assigned position, and no player appears more than once.
4. An invalid lineup remains unaccepted, with clear feedback; the active lineup and saved
   results remain unchanged.
5. Acceptance copies the valid suggestion to the active lineup without advancing the round.
6. Regeneration discards manual edits, uses the last generated lineup as its ranking cursor,
   and initializes the new suggestion with the newly generated assignment.
