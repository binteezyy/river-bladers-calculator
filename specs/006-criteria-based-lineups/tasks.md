# Tasks: Criteria-Based Lineups

**Input**: Design documents from `/specs/006-criteria-based-lineups/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/criteria-ui.md, quickstart.md

**Tests**: Focused Node tests are included because criterion migration, independent eligibility,
generation, and live filtering are important failure cases in this feature.

**Organization**: Tasks are grouped by user story so each P1 story is independently testable.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Maps tasks to [US1], [US2], or [US3]
- Every task includes an exact repository-relative file path

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Confirm the existing app baseline and feature paths

- [X] T001 Verify the static app entry points and existing test command in README.md, app.js, and tests/lineup-generator.test.js
- [X] T002 [P] Review the criterion contract and data constraints in specs/006-criteria-based-lineups/contracts/criteria-ui.md and specs/006-criteria-based-lineups/data-model.md

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Add the shared state model and criterion helpers required by every user story

**Warning**: No user story work can begin until these tasks are complete.

- [X] T003 Normalize legacy player `eligible` values into independent PD and Bin arrays in app.js, using `eligiblePD` and `eligibleBin` as defined by data-model.md under RosterPlayer
- [X] T004 Persist `selectedCriterion` as `pd` or `bin` with a `pd` default in app.js, as defined by data-model.md under SelectedGenerationCriterion
- [X] T005 [P] Add criterion constants and label helpers for PD and Bin position names in app.js
- [X] T006 [P] Add one shared criterion-aware eligibility lookup in app.js that validates only integer positions 1-5 and distinct values for RosterPlayer.eligiblePD and RosterPlayer.eligibleBin in data-model.md
- [X] T007 [P] Extend the synthetic DOM state fixture and test helpers in tests/lineup-generator.test.js for PD/Bin arrays and selected criterion
- [X] T008 Run the baseline test suite in tests/lineup-generator.test.js and record any existing failures before story implementation

**Checkpoint**: Foundation ready. Criterion state and helpers are available to all stories.

---

## Phase 3: User Story 1 - Configure Criteria-Specific Roster Eligibility (Priority: P1) MVP

**Goal**: Let users maintain independent PD and Bin eligibility for every roster player.

**Independent Test**: Edit one player's PD and Bin arrays separately and verify saving one array
does not change the other; verify manual and generated eligibility uses the selected array.

### Tests for User Story 1

- [X] T009 [P] [US1] Add migration tests for copying legacy RosterPlayer.eligible into both RosterPlayer.eligiblePD and RosterPlayer.eligibleBin in tests/lineup-generator.test.js
- [X] T010 [P] [US1] Add independent-save tests proving edits to RosterPlayer.eligiblePD do not alter RosterPlayer.eligibleBin and vice versa in tests/lineup-generator.test.js

### Implementation for User Story 1

- [X] T011 [US1] Replace the single roster eligibility field in updatePlayer/savePlayerEdits in app.js with independent `eligiblePD` and `eligibleBin` arrays for RosterPlayer in data-model.md
- [X] T012 [P] [US1] Render separate PD and Bin eligibility checkbox groups for each player in index.html and app.js
- [X] T013 [US1] Save only the edited criterion array and clear stale suggestions in app.js
- [X] T014 [US1] Apply selected-criterion eligibility to manual opening lineup selectors in app.js and index.html
- [X] T015 [US1] Revalidate manual and accepted lineups against RosterPlayer.eligiblePD or RosterPlayer.eligibleBin from data-model.md in app.js

**Checkpoint**: US1 is complete; PD and Bin eligibility are independent and manual setup follows
the currently selected criterion.

---

## Phase 4: User Story 2 - Choose the Criterion Used for Lineup Generation (Priority: P1)

**Goal**: Let users persistently choose PD or Bin for generation and lineups.

**Independent Test**: Choose PD or Bin, generate and accept a lineup, and verify every assignment
matches the selected criterion; reload and verify the selection remains.

### Tests for User Story 2

- [X] T016 [P] [US2] Add tests for PD-only and Bin-only generated lineup eligibility in tests/lineup-generator.test.js
- [X] T017 [P] [US2] Add tests proving selected-criterion persistence and invalidation of stale suggestions in tests/lineup-generator.test.js

### Implementation for User Story 2

- [X] T018 [US2] Add PD/Bin criterion controls to the lineup generator UI in index.html
- [X] T019 [US2] Wire criterion selection to persist SelectedGenerationCriterion.selectedCriterion and invalidate pending suggestions in app.js
- [X] T020 [US2] Replace generator and override eligibility checks with the selected-criterion lookup in app.js
- [X] T021 [US2] Preserve existing winner-stays, attendance, uniqueness, and ranking behavior while filtering candidates through the selected criterion in app.js
- [X] T022 [US2] Label generated and accepted lineups with the active criterion in index.html and app.js

**Checkpoint**: US2 is complete; a persisted single criterion controls lineup generation and
manual overrides without changing existing ranking rules.

---

## Phase 5: User Story 3 - Identify and Filter Criteria in Live Tournament Mode (Priority: P1)

**Goal**: Distinguish PD and Bin positions visually and support combined criterion-plus-position filtering.

**Independent Test**: Set distinct PD/Bin eligibility, filter live players by PD position 2 and Bin
position 4, and verify badges and no-match behavior.

### Tests for User Story 3

- [X] T023 [P] [US3] Add live filter tests for criterion-only, criterion-plus-position, all-position, and no-match states in tests/lineup-generator.test.js
- [X] T024 [P] [US3] Add visual contract tests that PD and Bin badges include text labels and separate visual classes in tests/lineup-generator.test.js

### Implementation for User Story 3

- [X] T025 [US3] Add separate criterion and position controls to live tournament mode in index.html
- [X] T026 [US3] Implement the LiveCriterionFilter.criterion and LiveCriterionFilter.position behavior in app.js, including all-position and no-match states per data-model.md
- [X] T027 [US3] Render separate text-labeled PD and Bin badges with distinct visual classes in app.js and index.html
- [X] T028 [US3] Update live-filter messaging and empty states in app.js and index.html

**Checkpoint**: US3 is complete; live eligibility and filtering distinguish PD and Bin without
relying on color alone.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Complete focused validation and ensure offline and migration behavior remain intact

- [X] T029 [P] Update offline/persistence documentation in specs/006-criteria-based-lineups/quickstart.md and README.md if user-facing setup changed
- [X] T030 [P] Run syntax checks and the focused test suite from specs/006-criteria-based-lineups/quickstart.md
- [X] T031 Verify all criterion UI states against the browser contract in specs/006-criteria-based-lineups/contracts/criteria-ui.md
- [X] T032 [P] Check final state normalization, local persistence, and backward compatibility in app.js and tests/lineup-generator.test.js

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies; can start immediately
- **Foundational (Phase 2)**: Depends on Setup; blocks every user story
- **User Stories (Phase 3+)**: Depend on Foundational and may proceed sequentially or in parallel
- **Polish (Phase 6)**: Depends on all selected user stories

### User Story Dependencies

- **US1**: Starts after Foundation; no dependency on US2 or US3
- **US2**: Starts after Foundation; integrates with US1 eligibility data
- **US3**: Starts after Foundation; integrates with US1 eligibility data

### Within Each User Story

- Write test tasks first and confirm they fail before implementation
- Add or normalize data fields before UI and generator integration
- Complete core behavior before visual integration
- Stop at each checkpoint and test that story independently

---

## Parallel Opportunities

- T002 can run with no dependency on Setup implementation
- T005-T007 can run in parallel after the state model tasks are identified
- US1 tests T009-T010 can run together
- US1 UI tasks T012 can run independently of the app save task T013
- US2 tests T016-T017 can run together
- US3 tests T023-T024 can run together
- US1, US2, and US3 implementation can proceed concurrently after Foundation

## Parallel Example: User Story 1

```text
Task: "T009 [P] [US1] Add migration tests in tests/lineup-generator.test.js"
Task: "T010 [P] [US1] Add independent-save tests in tests/lineup-generator.test.js"
Task: "T012 [P] [US1] Render separate PD and Bin eligibility groups in index.html and app.js"
```

## Parallel Example: User Story 2

```text
Task: "T016 [P] [US2] Add PD-only and Bin-only generation tests"
Task: "T017 [P] [US2] Add persistence and stale-suggestion tests"
```

## Parallel Example: User Story 3

```text
Task: "T023 [P] [US3] Add live filter tests"
Task: "T024 [P] [US3] Add badge visual contract tests"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1 setup
2. Complete Phase 2 foundational migration and helpers
3. Complete Phase 3 US1
4. Stop and validate independent eligibility editing and migration
5. Deploy if the criteria feature's MVP is limited to roster setup

### Incremental Delivery

1. Foundation ready
2. Add US1 roster eligibility
3. Add US2 criterion-aware generation
4. Add US3 live display and filtering
5. Complete polish and offline validation

### Parallel Team Strategy

1. Complete Setup and Foundation together
2. Assign US1 to roster UI and state work
3. Assign US2 to generator and persisted criterion work
4. Assign US3 to live badges and filters

---

## Notes

- [P] tasks affect different files or have no dependency on incomplete tasks
- [US1], [US2], and [US3] map implementation and tests to the specification
- Citations to data-model.md Entity.field constraints are explicit in data-state tasks
- Commit after each task or logical group
- Avoid changes outside app.js, index.html, tests/lineup-generator.test.js, and feature documentation
