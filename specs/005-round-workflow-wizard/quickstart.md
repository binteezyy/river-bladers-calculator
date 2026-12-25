# Quickstart: Round Workflow Wizard

## Prerequisites

- Node.js 22 for the repository's automated checks.
- A browser to exercise the local static app. Use synthetic scores when validating.

## Automated validation

From the repository root:

```sh
node --check app.js
node --check sw.js
node --test tests/lineup-generator.test.js
```

Expected result: both JavaScript syntax checks succeed and the focused tests pass for
generation, manual overrides, score validation, score-draft clearing, and round progression.

## Manual workflow validation

1. Open the app and select a tournament day with no saved round results.
2. On Home, assign five valid players in the lineup step and save the lineup. Confirm the
   current round remains Round 1 and the score-entry step is available.
3. Enter some, but not all, required scores and attempt submission. Confirm the app explains
   what is missing and remains on the same round.
4. Return to the lineup step and change an assignment. Confirm every entered score value is
   cleared.
5. Complete all required scores and submit. Confirm the result is saved, the round advances
   exactly once, and Home shows the new round's lineup step.
6. Generate the succeeding round's lineup, override one or more positions with valid players,
   and save it. Confirm the round number does not change and the score step uses the saved
   lineup.
7. Enter scores, return to the lineup step, and use **Edit current lineup** to change an
   assignment; confirm the entire score draft is cleared. Repeat using **Generate next lineup**
   and confirm regeneration also clears the draft. Submit complete scores and confirm the next
   round becomes current.
8. Confirm the roster view remains available for attendance and eligibility changes, and
   standings and history still display the saved results.
9. With the app installed and its assets cached, disable network access and repeat lineup
   preparation and score submission. Confirm the core workflow remains available offline.
