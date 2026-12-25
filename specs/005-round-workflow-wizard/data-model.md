# Data Model: Round Workflow Wizard

No persistent entity, local-storage migration, or database is required. The workflow reuses
the existing tournament state and adds only transient in-memory UI state.

## TournamentDay

The active tournament day, represented by existing `state.day` and day-specific collections.

- **`TournamentDay.currentRound`** (`state.round`): the round being prepared or scored. It
  does not change when a lineup is saved and advances exactly once after a valid complete
  score submission.
- **`TournamentDay.savedRounds`** (`state.dailyRounds`): saved results for the current day;
  used to determine whether this day has prior results for lineup generation.
- **`TournamentDay.dailyStats`** (`state.dayStats`, `state.dayStreaks`): updated only after a
  valid score submission.
- A new day starts at Round 1 with no daily round records and requires a manually assigned
  opening lineup.

## RoundWorkflow

Transient presentation state for the Home view; it is not persisted.

- **`RoundWorkflow.step`**: either lineup preparation or score entry.
- The lineup step is manual when `state.round` is 1 or there are no saved round records for
  the current day.
- For a succeeding round with current-day records, the lineup step offers generation and
  overrides using the existing selection rules.
- A valid lineup save keeps `state.round` unchanged and makes the saved lineup available to
  the score step.
- After successful score submission, the new round becomes current and the workflow returns
  to lineup preparation.

## ActiveLineup

The five ordered player assignments represented by existing `state.currentLineup` and
`state.initialLineup`.

- **`ActiveLineup.players`**: exactly five distinct roster players, each present and eligible
  for their assigned position.
- On the first round or when no current-day records exist, the user assigns the lineup
  manually.
- On succeeding rounds, the existing generator proposes a lineup. The user may override it
  before saving it as the active lineup.
- Editing or generating a different lineup does not advance the round.

## LineupSuggestion

An unaccepted generated lineup represented by existing `state.suggested` and its in-memory
generation cursor.

- **`LineupSuggestion.players`**: five distinct, present players, each eligible for the
  assigned position.
- **`LineupSuggestion.generationCursor`**: the latest generator-produced lineup used to
  continue the existing ranked-generation sequence; manual overrides do not replace it.
- Uses the existing winner-retention, replacement, ranking, and eligibility rules.
- Manual overrides remain subject to presence, eligibility, and uniqueness validation.
- Regeneration replaces the pending suggestion using the existing ranking progression.

## ScoreDraft

The transient, unsubmitted score values for the current lineup.

- **`ScoreDraft.entries`**: points-for and points-against values for each of the five
  assigned players while the user moves between workflow steps in the open app.
- Entries are not written to local storage or round history.
- All entries are cleared whenever the lineup is edited, regenerated, or otherwise changed,
  and after successful submission.
- An incomplete or invalid submission leaves the round unchanged and reports the validation
  issue.

## RoundResult

The saved result record created through the existing complete-score submission.

- **`RoundResult.day`**, **`RoundResult.label`**, **`RoundResult.lineup`**,
  **`RoundResult.results`**, and **`RoundResult.date`**: the current day, round label,
  five-player lineup, five player score results, and saved timestamp.
- **`RoundResult.results`** contains one valid non-tied score pair for each assigned player.
- A valid submission updates daily and tournament statistics, streaks, `dailyRounds`,
  `rounds`, and `history` through existing behavior.
- Only a complete, valid submission advances `state.round`, exactly once.
- Saved records and completed lineups are not changed by edits to a later round.

## State transitions

1. Start on Home with the current day and round visible.
2. For a first round or a day with no saved results, manually assign five valid players. For a
   succeeding round, generate and optionally override a suggestion.
3. Save a valid lineup; retain the current round number.
4. Enter score values. Step navigation preserves the in-memory draft.
5. If the lineup changes before submission, discard the entire score draft and require scores
   again for the changed lineup.
6. Reject incomplete or invalid scores without advancing the round.
7. On complete valid submission, save the round records, advance once, clear the draft, and
   return to the lineup step for the newly current round.
