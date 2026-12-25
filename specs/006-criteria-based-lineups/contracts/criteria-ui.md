# Criteria-Based Lineups UI Contract

This is a browser-facing behavior contract. The app exposes no server API.

## Roster setup

| Condition | Required behavior |
|---|---|
| User opens a player record | Show separate PD and Bin eligibility groups. |
| User edits PD eligibility | Change only `eligiblePD`; do not change `eligibleBin`. |
| User edits Bin eligibility | Change only `eligibleBin`; do not change `eligiblePD`. |
| User saves a player | Persist both independent arrays and confirm success. |
| Existing record is loaded | Copy legacy eligibility into both `eligiblePD` and `eligibleBin` once. |

## Criterion selection

| Condition | Required behavior |
|---|---|
| Lineup generator is displayed | Show PD and Bin as explicit alternatives, one of which is selected. |
| PD is selected | Manual choices and generation use `eligiblePD`. |
| Bin is selected | Manual choices and generation use `eligibleBin`. |
| Selection changes | Persist the new criterion and invalidate or regenerate the pending suggestion. |
| App reloads or tournament day changes | Restore the previously selected criterion. |

The lineup or suggestion must identify the active criterion in its heading or nearby text.

## Manual and generated lineups

| Condition | Required behavior |
|---|---|
| Opening lineup has no prior results | Offer only present players eligible under the selected criterion for each position. |
| Generated lineup is produced | Assign five distinct present players eligible under the selected criterion. |
| User manually overrides a position | Offer only eligible present players under the selected criterion and reject duplicates or invalid positions. |
| No valid lineup exists | Show a criterion-specific explanation and do not activate an invalid lineup. |
| Existing winner-stays behavior applies | Preserve it using the selected criterion to restrict eligible winners and replacements. |

## Live tournament display

| Condition | Required behavior |
|---|---|
| Player has PD eligibility | Show a labeled PD position badge using the PD visual cue. |
| Player has Bin eligibility | Show a labeled Bin position badge using the Bin visual cue. |
| Both eligibility sets overlap | Show separate PD and Bin badges, not one merged badge. |
| User selects a criterion | Set the first filter axis to PD or Bin. |
| User selects a position | Restrict live players to the matching criterion eligibility. |
| User selects all positions | Show players eligible for at least one position under the selected criterion. |
| No players match | Show a clear no-match message. |

Both text labels and position names must identify the badge; color must not be the sole cue.
