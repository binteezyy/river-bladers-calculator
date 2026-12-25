# Tasks: Lineup Roster Management

**Input**: Design documents from `specs/002-lineup-roster-management/`

**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `quickstart.md`

**Organization**: Tasks are grouped by user story for traceability; shared app state remains in
the existing root-level client application.

## Phase 1: Foundational State Compatibility

**Purpose**: Preserve compatibility with already-saved local tournament state.

- [x] T001 Normalize missing roster attendance to present on load and reset all roster players to present on day change in `app.js`.

## Phase 2: User Story 1 - Update Player Names and Eligibility (Priority: P1)

**Goal**: Edit an existing player's name and eligible positions without detaching that player's
records.

**Independent Test**: Rename a player with prior stats and history, edit eligibility, and verify
the updated player retains those records and only receives eligible positions.

- [x] T002 [P] [US1] Add focused test cases for rename reference preservation, blank/duplicate-name rejection, and eligibility edits in `tests/lineup-generator.test.js`.
- [x] T003 [US1] Replace the read-only eligibility summary with editable name, position eligibility, and save controls in `index.html`.
- [x] T004 [US1] Implement name validation, complete old-name reference updates, eligibility persistence, and suggestion invalidation in `app.js`; follow `data-model.md` for `RosterPlayer.name` and `RosterPlayer.eligible`.

## Phase 3: User Story 2 - Set Daily Attendance (Priority: P1)

**Goal**: Let the user mark each roster member present or absent for the current day, defaulting
all players to present on each new day.

**Independent Test**: Mark a player absent, reload the app and verify they remain absent for the
current day; switch days and verify all players are present without changing past results.

- [x] T005 [P] [US2] Add focused test cases for persisted attendance, legacy defaults, and all-present day resets in `tests/lineup-generator.test.js`.
- [x] T006 [US2] Add present/absent controls and persist their changes for current-day roster players in `index.html` and `app.js`; follow `data-model.md` for `RosterPlayer.present`.

## Phase 4: User Story 3 - Generate Suggestions from the Available Roster (Priority: P1)

**Goal**: Suggest valid lineups using only present players while preserving existing selection
rules for the available roster.

**Independent Test**: Generate suggestions with absent winners and with too few usable players;
verify absent players are never selected and an impossible lineup produces clear feedback.

- [x] T007 [P] [US3] Add focused test cases for attendance-filtered candidates, absent previous-round winners, no-valid-lineup feedback, and stale-suggestion invalidation in `tests/lineup-generator.test.js`.
- [x] T008 [US3] Filter suggestion candidates by daily attendance, retain only available winners, preserve eligibility/ranking behavior, and reject stale suggestions in `app.js`.

## Phase 5: Polish and Cross-Cutting Validation

- [x] T009 [P] Refresh the static asset cache version in `sw.js` for the updated offline app.
- [x] T010 Run JavaScript syntax checks, `node --test tests/lineup-generator.test.js`, and verify the cached offline assets and service-worker version described in `specs/002-lineup-roster-management/quickstart.md`.

## Dependencies & Execution Order

### Phase Dependencies

- Foundational compatibility precedes attendance and generator work.
- User stories can be tested independently, but app changes share state and should be integrated
  sequentially in the order US1, US2, then US3.
- Cache refresh and final validation follow the application changes.

### Parallel Opportunities

- In each story, the test task can be prepared independently of the corresponding UI file task.
- T009 can proceed independently once the offline asset list is confirmed; validation T010 waits
  for all implementation tasks.

## Implementation Strategy

1. Complete the shared attendance-state compatibility behavior.
2. Deliver US1 as the MVP: edit identity and eligibility while keeping records intact.
3. Add daily attendance controls and defaults.
4. Restrict suggestions to present players and verify no-valid-lineup feedback.
5. Refresh offline caching and run focused automated and manual checks.
