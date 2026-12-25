# Research: Criteria-Based Lineups

## Existing application

- The app is a static, offline-capable PWA with browser-native JavaScript, HTML, and CSS.
- `app.js` persists tournament and roster state in local storage under `rbpd-v1`.
- Roster players currently have one `eligible` array of position numbers.
- `makeSuggestion`, `lineupValidationError`, manual opening selectors, and live-board filtering
  consume that single eligibility array.
- The focused Node test harness evaluates `app.js` in a synthetic DOM and already verifies
  generation, attendance, eligibility, overrides, and round behavior.

## Decisions

### Store independent eligibility fields

- **Decision**: Represent player eligibility as `eligiblePD` and `eligibleBin`, while preserving
  `eligible` only as an internal compatibility alias or normalizing it away once migration is
  complete.
- **Rationale**: Separate arrays prevent edits or generation under one criterion from changing
  the other criterion.
- **Alternatives considered**: A nested object keyed by criterion; rejected for unnecessary
  migration and DOM complexity. Keep both arrays at the roster-player level for the smallest
  change.

### Migrate existing rosters by copying PD eligibility

- **Decision**: During state normalization, copy existing `eligible` values into `eligiblePD`
  and `eligibleBin` for existing or newly normalized players that lack criterion fields.
- **Rationale**: This implements the clarified migration and makes every existing lineup valid
  immediately in both criteria until the user customizes Bin eligibility.
- **Alternatives considered**: Start Bin with no positions or infer Bin mappings; neither
  preserves existing roster behavior, and both would cause avoidable no-lineup states.

### Persist the selected generation criterion

- **Decision**: Store `selectedCriterion` in the top-level local tournament state and default
  it to `pd` when absent.
- **Rationale**: The clarified behavior requires persistence across reloads and tournament-day
  changes. Top-level state is already persisted in `rbpd-v1`.
- **Alternatives considered**: Persist a separate local-storage key; unnecessary because
  `rbpd-v1` is already the app's state boundary.

### Apply one criterion everywhere

- **Decision**: Use `selectedCriterion` for manual opening options, generated lineup validation,
  accepted-lineup validation, and score-lineup position display. Criterion selection invalidates
  the pending suggestion and requires generation or revalidation before use.
- **Rationale**: A single selected rule set makes lineup setup and validation consistent and
  directly satisfies the clarified manual-lineup behavior.
- **Alternatives considered**: Mixed PD/Bin eligibility in one lineup or requiring separate
  criteria per position; excluded because the specification defines one criterion per lineup.

### Add a combined live filter

- **Decision**: Add separate criterion and position controls. An empty position option means
  all positions for the selected criterion. Filter by that criterion's eligibility array.
- **Rationale**: This combines both requested axes while retaining an easy all-positions view.
- **Alternatives considered**: One dropdown containing criterion-position combinations;
  rejected because it is less clear and duplicates every position label.

### Keep existing ranking and validation behavior

- **Decision**: Replace only the eligibility lookup in existing generator and validation
  functions with a criterion-aware lookup. Preserve winner retention, attendance, uniqueness,
  ranking, manual overrides, and round advancement.
- **Rationale**: Criteria change position eligibility, not the rest of lineup selection.
- **Alternatives considered**: Rebuild ranking for each criterion; not required because
  eligibility is the only changed input to candidate generation.

## External research

None required. No external API, backend, database, or public protocol is involved.
