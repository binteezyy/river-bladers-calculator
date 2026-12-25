# Data Model: Criteria-Based Lineups

No database or new persistent collection is required. The existing `rbpd-v1` local-storage
object is extended with criterion eligibility fields and a selected criterion.

## Criterion

The criterion identifier is one of:

- `pd`: 1 Opener, 2 Anchor, 3 Closer, 4 Hail Mary, 5 Ice-Cold Finisher.
- `bin`: 1 Opener/RNG, 2 Anchor/RNG, 3 Anchor, 4 RNG, 5 Finisher.

Position numbers 1 through 5 remain lineup slots. Criterion names affect labels and eligibility
sets, not the number or uniqueness of lineup positions.

## RosterPlayer

Extends the existing player record:

- **`name`**: existing player identity.
- **`present`**: whether the player is available today.
- **`eligiblePD`**: position numbers 1-5 under PD criteria.
- **`eligibleBin`**: position numbers 1-5 under Bin criteria.

Legacy `eligible` is not an independent source after normalization. Existing records use
`eligible` as the initial value for both `eligiblePD` and `eligibleBin`; the two arrays are
then saved and edited independently.

### Validation rules

- Both criterion arrays contain only distinct integers from 1 through 5.
- A player may be eligible for no positions under either criterion.
- Criteria do not alter name, attendance, or uniqueness rules.
- Saving one criterion does not change the other criterion.

## SelectedGenerationCriterion

Top-level persisted state:

- **`selectedCriterion`**: `pd` or `bin`.
- Default: `pd` for records that do not contain a valid value.
- Persistence: survives reloads and tournament-day changes.
- Scope: controls manual opening options, generator eligibility, unaccepted suggestions,
  accepted-lineup validation, and criterion-aware live display/filtering.

## LineupSuggestion

The existing unaccepted suggestion gains no new persistent entity. Its five ordered names must
be distinct, present, and eligible for their slot under `selectedCriterion`.

When `selectedCriterion` changes:

1. Existing pending suggestions are invalid until revalidated or regenerated.
2. The criterion label is updated for display.
3. Manual choices remain subject to the new criterion's eligibility.

## LiveCriterionFilter

Transient UI state:

- **`criterion`**: `pd` or `bin`.
- **`position`**: one position 1-5 or all positions.

If a position is selected, only players eligible for that position under the chosen criterion
are shown. If no position is selected, players eligible for at least one position under the
chosen criterion are shown. A no-match state is displayed when the result is empty.

## CriterionBadge

Presentation state derived from eligibility:

- PD eligibility badges use a PD label and one visual color.
- Bin eligibility badges use a Bin label and a separate visual color.
- Text and position names accompany the visual cue so accessibility is not color-only.

## Migration and state transitions

1. Load `rbpd-v1`.
2. Normalize the top-level `selectedCriterion` to `pd` or preserve `bin`.
3. For every player:
   - Preserve `eligiblePD` if valid.
   - Preserve `eligibleBin` if valid.
   - If `eligiblePD` is absent, initialize it from legacy `eligible`.
   - If `eligibleBin` is absent, initialize it from legacy `eligible`.
   - Set `present` as before.
4. Use the selected criterion for all subsequent eligibility checks.
5. Saving roster edits updates only the edited criterion array.
