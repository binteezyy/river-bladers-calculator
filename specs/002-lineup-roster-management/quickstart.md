# Quickstart: Lineup Roster Management

## Prerequisites

- Node.js available for the focused test runner.
- Use synthetic player and score data; no personal tournament data is required.

## Automated validation

From the repository root:

```sh
node --check app.js
node --test tests/lineup-generator.test.js
```

Expected result: JavaScript syntax is valid and the focused tests pass for roster edits,
attendance, name-reference preservation, and suggestion constraints.

## Manual roster and selection check

1. Open the app and select the Lineup page.
2. Rename one player and save. Confirm the new name appears in roster displays and that the
   player's pre-existing standings and history remain attached to the renamed player.
3. Try a blank name and a name matching another player's name with different capitalization.
   Confirm both are rejected with clear feedback.
4. Change a player's eligible positions and confirm the displayed eligibility updates.
5. Mark a player absent and generate a suggestion. Confirm the player is not selected, even if
   they won the last round.
6. Configure fewer than five usable present players and generate a suggestion. Confirm the app
   explains why no lineup can be formed and displays no invalid suggestion.
7. Change eligibility or attendance after generating a suggestion. Confirm the stale suggestion
   is cleared and cannot be accepted.
8. Change the tournament day. Confirm all players default to present for the new day and
   previous round history remains unchanged.
9. With the installed app cached, disable network access and repeat the roster and lineup
   workflows. Confirm they remain available offline.
