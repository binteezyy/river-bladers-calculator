# Data Model: Fix Lineup Generation

No persistent schema changes are required. The feature uses existing local tournament data and
an in-memory suggestion.

## Entities

### Round result

- `day`: tournament day the result belongs to.
- `label`: round label, such as R1 or R2.
- `lineup`: five players who played the round.
- `results`: one score result per lineup player, including points for, points against, and win
  outcome.
- Round result history and player records remain unchanged by generating or accepting a
  suggestion.

### Lineup

- Exactly five distinct roster players.
- Each player occupies one of the existing five positions.
- Every player must satisfy the current eligibility setting for the assigned position.
- When possible, every winner from the latest saved round remains in the suggested lineup and
  every player who lost that round is excluded.

### Lineup suggestion

- A proposed lineup for the current next round.
- Exists only in the active app session until accepted; generating it does not change the
  current lineup or saved results.
- Repeated generation advances to the next distinct replacement-player set in the deterministic
  ranking, using that set's highest-ranked position assignment. It wraps to the top with
  feedback. If there is only one valid replacement set, it remains selected with an explanation.
- On acceptance, becomes the current lineup for the current round. Acceptance does not advance
  the round number.

## State transitions

1. Saving R1 results records R1 and advances the next-round number to R2.
2. Generating a suggestion displays it without changing the active lineup or saved results.
3. Accepting the suggestion makes it active for R2 and leaves the round number at R2.
4. Saving R2 results records R2 and advances the next-round number to R3.
5. If no eligible winner-retaining lineup exists, show an explanation and retain the active
   lineup and saved results.
