# Research: Fix Lineup Generation

## Current application flow

- Saving results records the round, advances the round number, clears any old suggestion, and
  navigates to standings.
- The lineup page's existing generator derives a suggestion from the latest saved daily round.
- The generator already enforces winner retention, distinct players, and position eligibility;
  selection preferences also use prior lineup continuity and current performance. It did not
  exclude players who lost the latest round, despite the UI describing winner-stays replacements.
- The service worker caches the app shell and JavaScript for offline use.
- The service worker only replaces its cached assets when its cache version changes; the cache
  version must advance with this app update so installed offline clients receive the fix.
- The lineup ranking is deterministic: unchanged round data and rules produce the same ordered
  set of candidates on repeated generation.
- No package manifest or pre-existing automated test suite is present; use Node's built-in test
  runner without adding dependencies.

## Decisions

### Keep the generator client-side and rule-preserving

- **Decision**: Retain the existing local state and lineup algorithm; repair action feedback,
  enforce replacement of prior-round losers, fix the directly related round transition, and
  advance the service-worker cache version.
- **Rationale**: The app is offline-first, has a nine-player roster, and already contains the
  required rules and generator behavior, except that previous losers were still eligible for
  the next lineup.
- **Alternatives considered**: A network service, database, or replacement selection algorithm
  would add operational complexity and risk changing rules without helping the reported flow.

### Show generation outcomes persistently in the page

- **Decision**: Clearly identify the current lineup versus a generated suggestion and expose
  success or failure in an accessible status region.
- **Rationale**: A valid suggestion may match the current lineup, making the old display look
  unchanged; inline status also keeps a no-suggestion explanation available after the action.
- **Alternatives considered**: Transient alerts alone do not clearly distinguish a successful
  unchanged lineup from a failed action.

### Advance through deterministic regeneration options

- **Decision**: Keep the existing ranking deterministic, group lineups by replacement-player
  set, and show the next set on regeneration using its highest-ranked position assignment.
  Wrap to the top after the last set; explain when only one set is valid.
- **Rationale**: The user expects regeneration to offer the next eligible replacement player.
  Traversing distinct replacement sets honors that request without randomizing selection or
  changing winner, loser, or eligibility constraints.
- **Alternatives considered**: Advancing to another position arrangement with the same
  replacement players would not offer the next replacement alternative.

### Advance rounds only after result entry

- **Decision**: Accepting a suggestion changes the active lineup but leaves the app on that
  round; saving its results advances the round once.
- **Rationale**: The accepted suggestion is for the already displayed next round, so incrementing
  again at acceptance skips its result-entry round.
- **Alternatives considered**: Keeping both existing increments would move from R2 to R3 before
  R2 results are entered.

### Use focused, dependency-free regression validation

- **Decision**: Use Node's built-in test runner for the targeted state/interaction regression and
  perform a short offline browser smoke check when an iOS/browser environment is available.
- **Rationale**: This verifies the corrected flow without installing a test framework or adding
  project runtime dependencies.
- **Alternatives considered**: A broad test framework or end-to-end platform harness is
  disproportionate for the static side-project app.
