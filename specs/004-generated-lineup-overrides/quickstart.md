# Quickstart: Generated Lineup Overrides

## Prerequisites

- Node.js for the repository's built-in test runner.
- Use synthetic player and score data; no personal tournament data is needed.

## Automated validation

From the repository root:

```sh
node --check app.js
node --test tests/lineup-generator.test.js
```

Expected result: JavaScript syntax is valid and the focused lineup tests pass, including
generated selector choices, override validation, acceptance, and regeneration after edits.

## Manual interaction check

For a local HTTP preview, confirm the page is showing the current workspace build after the
service worker updates; the unbuilt preview should refresh its app shell from the local server.
Deployed builds use the commit-specific cache and should retain offline behavior.

1. Open the app and save a valid opening lineup using synthetic data.
2. Save round results and open the lineup page for the next round.
3. Generate a suggestion. Confirm each position is prefilled with the generated player and
   has a selector listing present players eligible for that position.
4. Change a position to another eligible present player, including a player whose prior-round
   result would not have been selected by the automatic generator.
5. Confirm the current lineup and saved results remain unchanged before acceptance.
6. Use the adjusted lineup. Confirm it becomes active without advancing the round.
7. Generate a suggestion, make an adjustment, then generate again. Confirm the adjustment is
   replaced and regeneration follows the next automatic ranking option.
8. Attempt to use a lineup with duplicate selections or a selection invalidated by roster
   changes. Confirm clear feedback appears and the active lineup remains unchanged.
9. With the installed app cached, disable network access and repeat generation and selection.
   Confirm the workflow remains available offline.
