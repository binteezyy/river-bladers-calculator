# Research: Lineup Roster Management

## Decision: Keep roster state in existing local storage

- **Decision**: Store eligibility and attendance with the existing locally persisted roster
  state; do not add a backend, database, or dependency.
- **Rationale**: The app is a static offline-first tool and already persists tournament data in
  browser storage. The roster is small and all calculations are local.
- **Alternatives considered**: A server-side roster or database would violate the offline-first
  and no-database constraints without providing value for this feature.

## Decision: Represent current-day attendance on roster players

- **Decision**: Persist a boolean present/absent setting with each roster player, defaulting
  missing values to present when loading existing saved state and setting all players present
  on a new tournament day.
- **Rationale**: Attendance applies to exactly the current day, and the day-change flow already
  resets day-scoped state. This remains simple, readable, and backward compatible.
- **Alternatives considered**: A separate attendance history or per-day map is unnecessary
  because only current-day attendance is requested.

## Decision: Preserve player records by updating name references

- **Decision**: When a name changes, update the player roster entry, current lineup state,
  suggestions, stats/streak keys, and every saved round/history lineup and result reference.
  Reject blank names and case-insensitive duplicates.
- **Rationale**: Existing data is keyed by player name. Updating every reference keeps the same
  data representation and avoids an ID migration.
- **Alternatives considered**: Adding stable player IDs is more robust for future roster
  membership changes but requires migrating existing persisted and backup data and is outside
  the approved scope.

## Decision: Restrict candidates before applying existing selection rules

- **Decision**: Exclude absent players from the candidate pool, then preserve existing winner
  retention for winners who are present, prior-loser replacement, position eligibility,
  ranking, and suggestion regeneration behavior. Discard an existing suggestion when name,
  eligibility, or attendance changes.
- **Rationale**: Attendance is a hard constraint on who can play, while the feature explicitly
  preserves the rest of the selection behavior. No invalid suggestion should survive changed
  selection inputs.
- **Alternatives considered**: Retaining absent winners conflicts with the requirement that
  only present players are available.
