# Quickstart: Criteria-Based Lineups

## Prerequisites

- Node.js 22 for automated checks.
- A browser to exercise the static app.

## Automated validation

From the repository root:

```sh
node --check app.js
node --check sw.js
node --test tests/lineup-generator.test.js
```

Expected result: syntax checks pass and focused tests cover the existing lineup behavior plus
criterion migration, independent eligibility, criterion selection, and live filtering.

## Manual validation

1. Open an existing roster with known legacy eligibility.
2. Open a player and verify PD and Bin both begin with the player's existing eligibility.
3. Change only the player's PD eligibility and save. Reopen the player and verify Bin unchanged.
4. Change only the player's Bin eligibility and save. Reopen and verify PD unchanged.
5. Select PD as the generation criterion, generate a manual or automatic lineup, and verify
   every assigned player is eligible under PD.
6. Reload the app and verify PD or the last chosen criterion remains selected.
7. Select Bin, switch tournament day, and verify Bin remains selected.
8. Generate a Bin lineup and verify every assignment is eligible under Bin. Change to PD and
   confirm an existing pending suggestion is invalidated or revalidated before use.
9. For a manual opening lineup, verify each position offers only present players eligible under
   the selected criterion.
10. Open live tournament mode and use the combined criterion-plus-position filter:
    - PD + position 2 shows PD Anchors.
    - Bin + position 4 shows Bin RNG players.
    - All positions shows players eligible for at least one position under the selected criterion.
11. Confirm PD and Bin badges are visually distinct and identify their criterion in text.
12. Apply a filter with no matching player and confirm a clear no-match state appears.
13. Disable network access after the app is installed/cached and repeat eligibility editing,
    criterion selection, generation, and live filtering.
