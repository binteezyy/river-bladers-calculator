---
description: "Task list for Round Workflow Wizard"
---

# Tasks: Round Workflow Wizard

**Input**: Design documents from `specs/005-round-workflow-wizard/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md),
[data-model.md](./data-model.md), [quickstart.md](./quickstart.md)

**Tests**: Focused regression tests are included because lineup transitions, score invalidation,
and round advancement have meaningful state-management risk under the project constitution.

**Organization**: Tasks are grouped by user story to enable incremental implementation and
independent validation.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel because it changes different files and has no incomplete-task
  dependency.
- **[Story]**: User story label: `[US1]`, `[US2]`, or `[US3]`.
- Every task description names the file it changes or validates.

## Path Conventions

This is a single static web application at the repository root. Application code is in
`index.html` and `app.js`; focused tests are in `tests/lineup-generator.test.js`.

---

## Phase 1: Setup

**Purpose**: Project initialization.

The existing static application and Node.js test runner provide the required setup. No setup
tasks or dependency changes are needed.

---

## Phase 2: Foundational

**Purpose**: Shared blocking prerequisites.

No shared infrastructure is needed. The Home workflow shell and its state transitions are
implemented within the user-story phases.

---

## Phase 3: User Story 1 - Set Up a Round on the Home Screen (Priority: P1)

**Goal**: Keep the tournament-day section and let the user manually prepare and save the
opening lineup as the first Home workflow step without advancing the round.

**Independent Test**: With no current-day round records, assign five valid players on Home,
save the lineup, and verify it is active, editable before score submission, and the round
number is unchanged.

### Tests for User Story 1

- [X] T001 [US1] Add focused tests for Home's manual first-round setup, saving a valid five-player lineup without advancing `state.round`, and editing the lineup before score submission in `tests/lineup-generator.test.js`; run the focused test and confirm the new assertions fail before implementation.

### Implementation for User Story 1

- [X] T002 [US1] Add a two-step round-workflow shell immediately after the tournament-day section on Home and move the manual opening-lineup controls into its lineup step in `index.html`.
- [X] T003 [US1] Update lineup rendering and save handling in `app.js` to use manual setup when the round is 1 or current-day records are absent; enforce `ActiveLineup.players` and `TournamentDay.savedRounds` as defined in [data-model.md](./data-model.md), keep `TournamentDay.currentRound` unchanged, and proceed to `RoundWorkflow.step` for score entry only after a valid lineup is saved.

**Checkpoint**: A user can set and save a valid opening lineup on Home without changing the
round number.

---

## Phase 4: User Story 2 - Generate and Adjust a Subsequent Round's Lineup (Priority: P1)

**Goal**: For succeeding rounds with current-day results, generate a lineup on Home and let
the user override it before saving, while preserving existing generator rules.

**Independent Test**: With saved current-day results, generate a suggestion on Home, make a
valid override, save it, and verify the active lineup changes without advancing the round;
verify invalid assignments are rejected.

### Tests for User Story 2

- [X] T004 [US2] Add tests for subsequent-round generation on Home, valid overrides, invalid override rejection, and regeneration before score submission without changing `state.round` in `tests/lineup-generator.test.js`; run the focused test and confirm the new assertions fail before implementation.

### Implementation for User Story 2

- [X] T005 [US2] Move generated-lineup selectors, generator feedback, and use/regenerate actions into the Home lineup step while leaving roster eligibility and attendance controls in the separate roster view in `index.html`.
- [X] T006 [US2] Connect the Home lineup step to the existing generator and validation in `app.js`; enforce `LineupSuggestion.players`, `LineupSuggestion.generationCursor`, `ActiveLineup.players`, `TournamentDay.savedRounds`, and `TournamentDay.currentRound` as defined in [data-model.md](./data-model.md), allowing only valid overrides and keeping lineup saves and regeneration from advancing the round.

**Checkpoint**: Subsequent-round generation and valid overrides work from Home and leave the
current round unchanged.

---

## Phase 5: User Story 3 - Submit the Current Round's Scores (Priority: P1)

**Goal**: Enter scores as the next Home workflow step, allow lineup changes until completion,
and advance the round only after all required scores are validly submitted.

**Independent Test**: Enter an incomplete score set and verify the round does not change;
change or regenerate the lineup and verify all entered scores clear; then submit all valid
scores and verify results save and the round advances exactly once to the next Home lineup
step.

### Tests for User Story 3

- [X] T007 [US3] Add tests for score-step access from Home, incomplete and invalid submission feedback without round advancement, clearing all draft scores after a lineup change, and exactly-once advancement after complete submission in `tests/lineup-generator.test.js`; run the focused test and confirm the new assertions fail before implementation.

### Implementation for User Story 3

- [X] T008 [US3] Move the current score-entry form into the Home workflow's score step, remove the separate Results tab and page, and display the current round without a manual round-setting control in `index.html`.
- [X] T009 [US3] Update score rendering and submission in `app.js` to preserve `ScoreDraft.entries` across step navigation and clear them whenever the lineup changes; validate `RoundResult.day`, `RoundResult.label`, `RoundResult.lineup`, `RoundResult.results`, and `RoundResult.date` as defined in [data-model.md](./data-model.md), update `TournamentDay.dailyStats` and `TournamentDay.savedRounds` only on valid submission, advance `TournamentDay.currentRound` exactly once, return to `RoundWorkflow.step` for the new round, and remove the separate manual round-advance handler.

**Checkpoint**: Score entry, lineup changes, and round progression are part of one Home
workflow; only a complete valid score submission advances the round.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Validate the integrated workflow and offline availability.

- [ ] T010 Run the automated and manual scenarios in [quickstart.md](./quickstart.md), update that file if the final controls differ, and verify lineup preparation and score submission remain available offline.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No tasks; existing project setup is sufficient.
- **Foundational (Phase 2)**: No tasks; no shared infrastructure is required.
- **User Story 1 (Phase 3)**: Can begin immediately.
- **User Story 2 (Phase 4)**: Depends on User Story 1's Home workflow shell and saved active
  lineup behavior.
- **User Story 3 (Phase 5)**: Depends on User Story 1's active lineup and workflow shell.
  Score submission does not depend on the generator in User Story 2.
- **Polish (Phase 6)**: Depends on all three user stories.

### User Story Dependencies

- **User Story 1 (P1)**: No user-story dependency.
- **User Story 2 (P1)**: Depends on User Story 1.
- **User Story 3 (P1)**: Depends on User Story 1; it can be developed before or after User
  Story 2, but shares application files with it.

### Within Each User Story

- Add and run that story's focused tests before its implementation tasks; verify they fail
  before implementation.
- Complete User Story 1 in order: T001 → T002 → T003.
- Complete User Story 2 in order: T004 → T005 → T006.
- Complete User Story 3 in order: T007 → T008 → T009.
- Run T010 after all stories are complete.

### Parallel Opportunities

No safe parallel task pairs are identified. Each story's test, markup, and application tasks
depend on the preceding behavior, and the test tasks share `tests/lineup-generator.test.js`.
User Stories 2 and 3 both modify the shared Home workflow in `index.html` and `app.js`.

## Parallel Examples

### User Story 1

```text
No safe parallel split. Complete T001 before T002-T003; the markup and event handling share
the Home workflow controls.
```

### User Story 2

```text
No safe parallel split. Complete T004 before T005-T006; generated controls and generator
handling use the same Home lineup step.
```

### User Story 3

```text
No safe parallel split. Complete T007 before T008-T009; score inputs and their submission
behavior move together into the Home workflow.
```

## Implementation Strategy

### MVP First

Complete User Story 1 and User Story 3 to deliver a full manually prepared opening-round
workflow, from lineup assignment through score submission and round advancement. Complete
User Story 2 before considering the feature complete, so succeeding rounds can use the
existing generator and override flow.

### Incremental Delivery

1. Complete User Story 1 and validate manual opening-lineup setup without round advancement.
2. Complete User Story 2 and validate succeeding-round generation and overrides.
3. Complete User Story 3 and validate full score submission, score-draft reset, and
   exactly-once advancement.
4. Run T010 for integrated offline and quickstart validation.

## Notes

- No `[P]` markers are used because the identified tasks share files or depend on preceding
  story behavior.
- No contract, dependency, database, or deployment setup tasks are required.
- The task list has 10 tasks: 3 for each user story and 1 final validation task.
