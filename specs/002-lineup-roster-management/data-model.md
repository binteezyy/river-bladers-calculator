# Data Model: Lineup Roster Management

No database or new top-level storage system is required. Existing local state remains the
persisted source of tournament data.

## RosterPlayer

An existing player in `state.players`.

- `name`: Required display name; must be non-empty after trimming and unique without regard to
  letter case.
- `eligible`: Existing set of eligible position numbers from 1 through 5; user-editable.
- `present`: Boolean for the current tournament day. New and legacy players default to `true`.

## Player references and records

Names currently act as keys and references throughout local state. Renaming a player updates
all occurrences of the old name to the new name in:

- `initialLineup`, `currentLineup`, and `suggested`.
- Keys of `dayStats`, `dayStreaks`, `tournamentStats`, and `tournamentStreaks`.
- `lineup` and `results[].name` fields in `rounds`, `dailyRounds`, and `history`.

The rename preserves each associated statistic and result and must not change score values,
winner flags, dates, round order, or other players' data.

## Lineup suggestion

- Five distinct roster players.
- Every selected player is present for the current day and eligible for their assigned
  position.
- Absent players are excluded even if they won the prior round.
- Existing winner-stays and selection ranking behavior applies to the remaining candidates.
- Any name, eligibility, or attendance edit clears a generated suggestion so it cannot be
  accepted using stale inputs.

## State transitions

1. Existing saved roster entries without `present` are treated as present during loading.
2. User attendance changes persist for the current day only.
3. Switching to a new tournament day sets every roster player's `present` to true.
4. Name, eligibility, or attendance edits invalidate the current suggestion.
5. Generating a suggestion does not change saved round results or the active lineup.
