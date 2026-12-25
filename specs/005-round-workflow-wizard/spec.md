# Feature Specification: Round Workflow Wizard

**Feature Branch**: `005-round-workflow-wizard`

**Created**: 2026-12-25

**Status**: Draft

**Input**: User description: "let's upgrade the user experience. lets make a homepage a step wizard. I don't want to be scrolling up and down and switching over tabs when it is 1 overall workflow.

On the home screen:
- we can keep the tournament day section
- the first step of the workflow is to assign the first 5 of the lineup if it is the first round of the day or there are no previous round records. if it is the suceeding rounds, I want to be able to click generate lineup on the same screen, and also be able to override the generated lineup
- next step would be to input scores of the current set lineup. after submission only will the round incremenet. saving a lineup should not increment the round.
- lineup should be editable/generated again until all the scores are submitted for the current round and the round increments."

## Clarifications

### Session 2026-12-25

- Q: If the lineup is edited or regenerated after score entry has begun but before all scores are submitted, what should happen to entered scores? → A: Clear all entered scores whenever the lineup changes.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Set Up a Round on the Home Screen (Priority: P1)

The user selects or keeps the current tournament day, then prepares the current round's lineup
in the first step of the home-screen workflow. For the first round of a day, or when no prior
round records exist, the user assigns the five lineup positions manually.

**Why this priority**: A valid lineup is necessary before the user can enter scores, and the
opening lineup has no prior-round results to generate from.

**Independent Test**: Start a tournament day with no round records, assign five eligible
players, and save the lineup. Verify that the lineup is active for the round and the round
number does not change.

**Acceptance Scenarios**:

1. **Given** the home screen and a tournament day, **When** the user begins the workflow,
   **Then** the tournament-day section remains available and the lineup step is presented
   before score entry.
2. **Given** this is the first round of the tournament day or no prior round records exist,
   **When** the user prepares the lineup, **Then** they can assign the five lineup positions
   without generating a suggestion.
3. **Given** the user saves a valid lineup, **When** the lineup becomes active for the round,
   **Then** the round number remains unchanged and the user can proceed to enter scores.

---

### User Story 2 - Generate and Adjust a Subsequent Round's Lineup (Priority: P1)

For a subsequent round with saved prior-round records, the user generates a lineup suggestion
from the home screen, reviews it, and overrides any assignments they choose before using it.

**Why this priority**: Keeping generation, review, and lineup selection in the same workflow
removes the need to switch tabs and lets the user prepare the next round from its prior results.

**Independent Test**: Save a round's results, generate the next lineup from the home screen,
change one or more assignments, and save the adjusted lineup. Verify that the chosen lineup is
active and the round number has not advanced.

**Acceptance Scenarios**:

1. **Given** at least one prior round has saved records for the current tournament day,
   **When** the user reaches the lineup step for the succeeding round, **Then** they can
   generate a suggestion on the home screen.
2. **Given** a generated suggestion, **When** the user changes an assignment to a valid
   roster player, **Then** the override is reflected in the lineup before it becomes active.
3. **Given** a generated or adjusted lineup is saved, **When** the user proceeds to score
   entry, **Then** the round number remains unchanged.
4. **Given** the user generates again before completing the round, **When** another lineup is
   available, **Then** the new suggestion replaces the prior unsubmitted lineup and remains
   editable.
5. **Given** an override creates duplicate or position-ineligible assignments, **When** the
   user tries to use that lineup, **Then** it is rejected with clear feedback and the active
   lineup remains unchanged.

---

### User Story 3 - Submit the Current Round's Scores (Priority: P1)

The user enters scores for the active lineup in the next workflow step. The round advances
only after all scores required for the current round have been submitted.

**Why this priority**: Scores complete the round and are the sole event that should advance the
round counter.

**Independent Test**: Save a lineup, enter an incomplete set of scores, and attempt submission;
verify the round does not advance. Complete and submit all required scores; verify it advances
exactly once.

**Acceptance Scenarios**:

1. **Given** a saved active lineup, **When** the user advances to the score step, **Then** the
   score-entry controls correspond to that lineup and current round.
2. **Given** some required scores are missing, **When** the user submits the scores, **Then**
   the submission is not complete, the user is told what remains, and the round does not
   advance.
3. **Given** all required scores have been entered, **When** the user submits them, **Then**
   the scores are saved and the round advances exactly once.
4. **Given** the current round has not advanced, **When** the user returns to the lineup step,
   **Then** they can edit or regenerate the lineup. After complete score submission advances
   the round, that completed round's lineup can no longer be changed.
5. **Given** all required scores have been submitted, **When** the round advances, **Then**
   the new round becomes current and its lineup step is ready in the home-screen workflow.
6. **Given** the device is offline and local tournament data is available, **When** the user
   prepares a lineup and submits the required scores, **Then** the workflow remains available.
7. **Given** scores have been entered but not all required scores have been submitted,
   **When** the user edits or regenerates the lineup, **Then** all scores already entered for
   that lineup are cleared and must be entered again for the changed lineup.

## Edge Cases

- A tournament day has no prior round records even if other tournament days have records:
  provide manual lineup assignment rather than requiring generation.
- The user tries to generate a lineup when no prior-round records are available: explain why
  generation is unavailable and leave the active lineup unchanged.
- The roster cannot form a valid five-position lineup: explain the issue and do not activate an
  invalid lineup.
- A user saves or changes a lineup multiple times before score submission: keep the round
  number unchanged and use the latest valid lineup for score entry.
- Scores are incomplete or invalid at submission: keep the current round active and identify
  what must be corrected.
- If the lineup is edited or regenerated after score entry begins but before the round is
  complete, clear every score already entered for that lineup; do not carry scores to the
  changed lineup.
- The user attempts to change or regenerate a lineup after complete score submission advances
  the round: do not alter the completed round's records.
- The device is offline: the user can complete the lineup and scoring workflow using available
  local data.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The home screen MUST retain the tournament-day section and present lineup
  preparation and score entry as ordered steps in one round workflow.
- **FR-002**: Users MUST be able to complete the lineup and score-entry steps on the home
  screen without switching to another tab or navigating between disconnected workflow
  sections.
- **FR-003**: When the current tournament day is at its first round, or no prior round records
  exist, the user MUST be able to assign the five lineup positions manually.
- **FR-004**: When a succeeding round has prior-round records for the current tournament day,
  the user MUST be able to generate a lineup suggestion from the home screen.
- **FR-005**: The user MUST be able to override generated lineup assignments before the lineup
  is used; the resulting lineup MUST satisfy the existing roster, uniqueness, and position
  eligibility rules.
- **FR-006**: Saving or activating a valid lineup MUST NOT advance the round.
- **FR-007**: The score step MUST allow the user to enter scores for the active lineup and
  current round.
- **FR-008**: The round MUST advance exactly once only after all scores required for the
  current round have been validly submitted. An incomplete or invalid submission MUST leave
  the round unchanged and provide actionable feedback.
- **FR-009**: Until the current round's complete score submission advances the round, the user
  MUST be able to edit or generate the lineup again. After advancement, the completed round's
  lineup and submitted records MUST remain unchanged. If the lineup is edited or regenerated
  before completion, all scores already entered for that lineup MUST be cleared and re-entered
  for the changed lineup.
- **FR-010**: A newly advanced round MUST become the current round in the same home-screen
  workflow, ready for lineup preparation.
- **FR-011**: The workflow MUST preserve existing lineup-generation, roster, scoring, and
  round-result rules except for the specified sequencing and round-advancement behavior.
- **FR-012**: Core lineup preparation and score entry MUST remain available offline using
  available local data.

### Key Entities *(include if feature involves data)*

- **Tournament day**: The selected day whose rounds and player participation are being
  managed.
- **Round**: The current numbered set of lineup assignments and scores for a tournament day.
- **Active lineup**: The five-position lineup used to enter scores for the current round; it
  may be manually assigned, generated, and adjusted before the round is completed.
- **Round score submission**: The complete set of valid scores that saves the round's results
  and advances the round counter.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: At least 90% of usability-test participants can complete lineup preparation and
  score submission without leaving the home screen or switching tabs.
- **SC-002**: In 100% of tested flows, saving or changing a lineup leaves the round number
  unchanged, and complete score submission advances it exactly once.
- **SC-003**: In 100% of tested succeeding-round flows, users can generate a lineup and make
  a valid override before submitting the round's scores.
- **SC-004**: At least 90% of usability-test participants correctly identify the current
  workflow step and whether the current lineup can still be edited.
- **SC-005**: In 100% of tested incomplete or invalid score submissions, the round remains
  unchanged and the user receives actionable feedback.

## Assumptions

- “Prior round records” means saved records from the current tournament day; results from
  another day do not prevent manual first-round lineup assignment.
- Existing lineup generation and scoring rules remain authoritative; this feature changes the
  placement and sequencing of their controls, not the rules themselves.
- “All scores” means every score required by the application's existing current-round scoring
  workflow.
- A valid lineup is saved as the active lineup for the current round; saving it is distinct
  from submitting scores and does not complete the round.
- When no prior round records exist, generation is unavailable and the user prepares the
  lineup manually.
