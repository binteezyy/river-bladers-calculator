# Research: Round Workflow Wizard

## Existing application

- The app is a static, offline-capable browser application. `index.html` contains separate
  Home, Lineup, Results, Standings, and History views with fixed bottom-tab navigation.
- The Home view already contains tournament-day and round controls, summary statistics, a live
  tournament board, the current lineup, and quick links to Lineup and Results.
- The Lineup view contains the manual opening-five selectors, generated-lineup controls, and
  roster eligibility and attendance settings.
- The Results view renders points-for and points-against inputs for the current five players.
  `saveResults` validates all five scores, stores daily and tournament records, increments
  `state.round`, and navigates away from the entry form.
- `app.js` persists tournament state in local storage under `rbpd-v1`. The current lineup,
  generated suggestion, daily rounds, history, and statistics already have representations;
  there is no backend or database.
- The focused tests run with Node's built-in test runner in `tests/lineup-generator.test.js`.
  The Pages workflow uses Node.js 22 and runs syntax checks and that test file.

## Decisions

### Put the complete round flow on Home

- **Decision**: Place the tournament-day controls first, followed immediately by one workflow
  card with a lineup step and a score-entry step. Show one step at a time and allow the user
  to return to lineup preparation before submitting scores.
- **Rationale**: The user can complete one round without navigating between the current
  Lineup and Results tabs or moving between disconnected workflow sections.
- **Alternatives considered**: Keep generation and score entry on their existing pages and
  link between them; this preserves the reported tab-switching problem.

### Keep roster management separate from the round workflow

- **Decision**: Keep the existing Lineup view for roster, eligibility, and attendance
  management. Remove the separate Results navigation and place its score inputs in the Home
  workflow. Keep standings and history as separate views.
- **Rationale**: Roster management is supporting setup, while lineup and score entry are the
  consecutive actions in the requested round workflow. A duplicate Results entry point would
  split the primary path again.
- **Alternatives considered**: Duplicate the same controls on Home and Results; duplicate
  forms risk inconsistent values and round state.

### Select manual setup or generation from current-day round state

- **Decision**: Use manual assignment when the current day is at Round 1 or has no saved round
  records. For a succeeding round with saved records, expose the existing generator on Home
  and allow valid overrides using the existing roster restrictions.
- **Rationale**: This follows the specification and prevents results from another day from
  controlling whether today's opening lineup is manual.
- **Alternatives considered**: Always show generation; without current-day results the existing
  generator has no completed round from which to generate the next-round suggestion.

### Keep the score draft transient and clear it on lineup changes

- **Decision**: Retain entered score values while switching between the two steps in the same
  open workflow. Clear all unsubmitted values whenever a lineup is edited, regenerated, or
  otherwise changed. Persist scores only through the existing complete-results submission.
- **Rationale**: Step navigation should not lose work, but the clarified behavior prevents
  scores from being mistaken for results for a changed lineup. No new local-storage migration
  is necessary.
- **Alternatives considered**: Persist every partial score across app restarts; this adds
  recovery and association behavior not requested. Carry scores to matching players after a
  lineup change; the user explicitly chose to clear all entered scores.

### Make complete score submission the only round-advance action

- **Decision**: Keep the current round visible in the tournament-day section but remove its
  direct manual setter. On valid submission, use the existing save path to record results and
  increment the round once, then return Home to the next lineup step.
- **Rationale**: The existing “Set round” control can bypass score submission, conflicting
  with the specified round lifecycle. A visible read-only round number preserves day context
  without creating a second advancement path.
- **Alternatives considered**: Keep direct round setting alongside submission; it allows a
  round to be advanced without saving its required scores.

### Reuse existing application and test infrastructure

- **Decision**: Keep generation, validation, score checks, and persistence in the current
  browser-native code. Extend the existing Node DOM harness and add no runtime dependency.
- **Rationale**: The workflow handles five positions and the existing small roster entirely
  with local data, and the project already has focused tests and offline support.
- **Alternatives considered**: Add a UI framework, server, database, or new test runner; none
  is needed for the existing local workflow.

## External research

None required. The project has no external services or public interface for this feature, and
the implementation choices follow existing application patterns.
