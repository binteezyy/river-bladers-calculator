# Tasks: Generated Lineup Overrides

**Input**: Design documents from `specs/004-generated-lineup-overrides/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md)

**Tests**: Add focused regression tests to the existing Node test file, as scoped in `plan.md`.

**Organization**: Tasks are grouped by user story. User Story 2 depends on the editable
suggestion and acceptance flow delivered in User Story 1.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel because it touches different files and has no incomplete-task dependency
- **[Story]**: User story label for story-specific tasks
- Every task names the file it changes or validates

## Phase 1: Setup

**Purpose**: Project initialization

The existing static application and Node test runner already provide the required setup. No
project initialization or dependency task is needed.

## Phase 2: Foundational

**Purpose**: Shared blocking prerequisites

No shared infrastructure is required. User Story 1 can begin immediately.

---

## Phase 3: User Story 1 - Override a Generated Lineup (Priority: P1) - MVP

**Goal**: Let the user adjust a generated lineup, leave it unaccepted without changing active
results, and explicitly apply a valid adjusted lineup.

**Independent Test**: Generate a lineup, verify all five positions show the generated choices,
change one position to a different present and eligible player, and confirm the active lineup
and saved results remain unchanged until acceptance. Accept the adjusted lineup and verify it
becomes active without advancing the round.

### Tests for User Story 1

- [X] T001 [US1] Add a regression test for generated selector defaults, editing a selection, keeping the active lineup and results unchanged before acceptance, accepting the edit without advancing the round, and replacing a winner or retaining a loser in `tests/lineup-generator.test.js`

### Implementation for User Story 1

- [X] T002 [US1] Render one labeled selector per generated position, prefilled from the suggestion and offering players allowed by `RosterPlayer.present` and `RosterPlayer.eligible` in [data-model.md](./data-model.md), in `app.js`
- [X] T003 [US1] Update `LineupSuggestion.players` and retain `GeneratedRankingCursor.players` from [data-model.md](./data-model.md) separately so selector edits update only the pending suggestion and regeneration advances from the last generated lineup in `app.js`; verify regeneration after edits in `tests/lineup-generator.test.js`
- [X] T004 [US1] Validate `LineupSuggestion.players` against `RosterPlayer.present` and `RosterPlayer.eligible` in [data-model.md](./data-model.md) before assigning it to `ActiveLineup.players`; preserve saved results and the round number in `app.js`

**Checkpoint**: A user can generate, edit, and explicitly accept a valid lineup without changing
the active lineup or results before acceptance.

---

## Phase 4: User Story 2 - Choose from Available Roster Players (Priority: P1)

**Goal**: Keep selector choices valid under current attendance and position eligibility, and
clearly reject duplicate or stale selections.

**Independent Test**: Verify selectors exclude absent and ineligible players; attempt duplicate
and roster-invalid selections; confirm the user receives feedback and the active lineup and
saved results remain unchanged.

### Tests for User Story 2

- [X] T005 [US2] Add regression tests for position-specific eligible choices, absent-player exclusion, duplicate-selection rejection, and roster changes invalidating an unaccepted suggestion in `tests/lineup-generator.test.js`

### Implementation for User Story 2

- [X] T006 [US2] Show clear status feedback when acceptance fails because `LineupSuggestion.players` violates the presence, eligibility, or uniqueness constraints defined in [data-model.md](./data-model.md), without changing `ActiveLineup.players` in `app.js`
- [X] T007 [US2] Clear the pending suggestion and `GeneratedRankingCursor.players` from [data-model.md](./data-model.md) when attendance or eligibility changes, then refresh the lineup controls and feedback in `app.js`

**Checkpoint**: Each selector reflects current roster settings, and invalid or stale edits
cannot be applied.

---

## Phase 5: Polish & Cross-Cutting Concerns

**Purpose**: Validate the complete feature and its offline workflow

- [X] T008 Run the syntax and focused test commands documented in `specs/004-generated-lineup-overrides/quickstart.md`, then verify generation and adjustment remain available offline
- [X] T009 Configure raw local-preview behavior in `sw.js` to refresh the app shell and activate updated preview clients while preserving deployed caching; document the distinction in `specs/004-generated-lineup-overrides/plan.md`, `research.md`, and `quickstart.md`
- [X] T010 Re-run syntax checks and `tests/lineup-generator.test.js` after the preview-cache change; verify the final quickstart behavior in `specs/004-generated-lineup-overrides/quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No tasks; existing project setup is sufficient.
- **Foundational (Phase 2)**: No tasks; no new shared infrastructure is needed.
- **User Story 1 (Phase 3)**: Can begin immediately; its tests precede its implementation.
- **User Story 2 (Phase 4)**: Depends on User Story 1's selectors and acceptance flow.
- **Polish (Phase 5)**: T008 follows both stories; T009 addresses local preview caching; T010 is the final validation after T009.

### User Story Dependencies

- **User Story 1 (P1)**: No user-story dependency.
- **User Story 2 (P1)**: Depends on User Story 1 because it verifies and hardens the same
  generated selectors, pending suggestion, and acceptance path.

### Within Each User Story

- Write and run regression tests before the corresponding implementation tasks.
- Complete User Story 1 tasks in order: T001 → T002 → T003 → T004.
- Complete User Story 2 tasks in order: T005 → T006 → T007.
- Run T008 after both stories, then complete T009 before final validation in T010.

### Parallel Opportunities

- No safe parallel implementation tasks are identified: story tasks modify the same application
  and test files, and each story's tests must establish expected behavior before implementation.
- User Story 2 cannot start until User Story 1 establishes the selector and acceptance flow.

---

## Parallel Example: User Story 1

```text
No parallel task pair is currently safe. Run T001 before T002-T004; those implementation
tasks share app.js and build on the test's generated-selector behavior.
```

## Parallel Example: User Story 2

```text
No parallel task pair is currently safe. Run T005 before T006-T007; both implementation
tasks update app.js state and rendering behavior.
```

---

## Implementation Strategy

### MVP First

1. Complete User Story 1 to deliver generated, editable selectors and explicit acceptance.
2. Complete User Story 2 before release to enforce current attendance, eligibility, and
   invalid-selection feedback across roster changes.
3. Apply the local-preview cache fix, then run the complete quickstart validation and offline check.

### Incremental Delivery

1. Add User Story 1 and verify generated defaults, edited draft state, and acceptance.
2. Add User Story 2 and verify filtered choices and invalid/stale selection handling.
3. Apply the local-preview cache fix and run the final validation and offline smoke check.

## Notes

- [P] is omitted because no tasks are independently parallelizable without editing the same
  files or depending on incomplete work.
- Every story task includes its required `[US1]` or `[US2]` label and a concrete file path.
- The task citations identify constrained canonical fields in `data-model.md`.
