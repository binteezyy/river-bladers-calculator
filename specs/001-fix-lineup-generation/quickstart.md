# Quickstart: Fix Lineup Generation

## Prerequisites

- Node.js 18 or newer for the focused regression test.
- A browser with the existing app available. Use synthetic data; do not use or export personal
  tournament data for validation.

## Automated checks

From the repository root:

```sh
node --check app.js
node --test tests/lineup-generator.test.js
```

Expected result: JavaScript syntax passes and all four focused lineup generator tests pass.

## Manual offline smoke check

1. Open the app in iOS Safari while online and add it to the Home Screen if needed for offline
   use.
2. Select and save a valid opening lineup using synthetic scores.
3. Save R1 results, then open the lineup page. The heading should identify the current R2
   lineup and the action should say **Generate next lineup**.
4. Generate a suggestion. The page should clearly announce that the R2 suggestion was generated,
   even if some lineup positions are unchanged. Confirm every R1 winner stays, every R1 loser
   is replaced, and all players satisfy current position eligibility.
5. Choose **Regenerate suggestion** without changing results or rules. Confirm a different
   replacement-player set appears, with every winner retained, every loser replaced, and
   eligibility preserved. Keep regenerating until the app explains it has wrapped to the
   top-ranked set, or says only one replacement set exists.
6. Accept the suggestion. The current lineup should update, and the app must remain on R2.
   Save R2 results and confirm the next round becomes R3.
7. Repeat with an eligibility setup that makes a winner-retaining lineup impossible. The page
   should show a clear explanation without changing the active lineup.
8. With the app cached, disable network access and repeat generation. It must still produce a
   suggestion or the same explanatory status. On an updated deployment, confirm the service
   worker installs the new cache and removes the prior cache.
