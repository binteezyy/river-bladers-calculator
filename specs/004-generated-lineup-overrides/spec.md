# Feature Specification: Generated Lineup Overrides

**Feature Branch**: `004-generated-lineup-overrides`

**Created**: 2026-12-25

**Status**: Draft

**Input**: User description: "the user should be able to override the lineup once it is generated. lineup generator should be select fields containing the options of the roster. when the generator runs, it populates the determined roster lineup while making sure user can still override the selection"

## Clarifications

### Session 2026-12-25

- Q: When manually adjusting a generated lineup, may you replace a previous-round winner or keep a previous-round loser, or must the winner-stays rule still apply? → A: Manual overrides may replace any generated player assignment with any present, eligible roster player, regardless of prior round outcome.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Override a Generated Lineup (Priority: P1)

After the generator suggests a lineup, the user changes one or more positions to choose a
different valid lineup from the available roster, then uses the lineup they selected.

**Why this priority**: Users need to retain control over the generated suggestion and make
judgment-based adjustments before using it.

**Independent Test**: Generate a lineup, change a position to another eligible present roster
player, and use the selection. Verify the chosen lineup becomes active.

**Acceptance Scenarios**:

1. **Given** a valid lineup can be generated, **When** the user runs the generator, **Then**
   each position is populated with the generator's determined player and the user can change
   those selections.
2. **Given** a generated lineup, **When** the user chooses another available player for a
   position, **Then** the selected player is shown in that position and the generated lineup
   remains unaccepted until the user uses it.
3. **Given** the user has changed one or more generated selections to form a valid lineup,
   **When** the user uses that lineup, **Then** the selected lineup becomes active for the
   current next round.
4. **Given** the user has not accepted a generated or manually adjusted lineup, **When** they
   leave the generator or continue using the app, **Then** the active lineup and saved results
   remain unchanged.
5. **Given** a generated lineup based on prior-round results, **When** the user manually
   chooses a different present and eligible roster player, **Then** that choice may replace a
   prior-round winner or include a prior-round loser.

### User Story 2 - Choose from Available Roster Players (Priority: P1)

When adjusting a generated lineup, the user sees roster-player choices for each position and
can select only players who can legally fill that position under current roster settings.

**Why this priority**: Overrides must offer meaningful choices without producing lineups that
break current roster rules.

**Independent Test**: Change roster eligibility and attendance, generate a lineup, and inspect
the choices for each position. Verify unavailable or ineligible players cannot be used to make
an accepted lineup.

**Acceptance Scenarios**:

1. **Given** a position selector, **When** the user views its choices, **Then** it offers
   present roster players eligible for that position.
2. **Given** a player is absent or ineligible for a position, **When** the user selects a
   player for that position, **Then** that player cannot be used in the lineup.
3. **Given** the user selects the same player for multiple positions, **When** the user tries
   to use the lineup, **Then** the duplicate assignment is rejected with clear feedback and
   the active lineup remains unchanged.
4. **Given** there are not enough available players to form a valid five-position lineup,
   **When** the user generates or adjusts a lineup, **Then** no invalid lineup is applied and
   the user receives a clear explanation.

## Edge Cases

- The generated lineup contains all eligible present players needed to fill the positions:
  selectors still show the generated choices and do not imply that another valid player exists.
- A roster or attendance change makes an already displayed selection invalid: the selection
  must be revalidated, and the user must be told what needs to change before using it.
- A user creates duplicate assignments while changing positions: the lineup cannot be used
  until all positions have distinct players.
- The user generates another lineup after making manual changes: the new generator result
  replaces the unaccepted suggestion, and the user can adjust the new result.
- No valid lineup can be generated from the currently eligible and present roster: show a
  clear explanation and do not change the active lineup.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: After generating a lineup, the user MUST be able to change the selected player
  for each position before using the lineup.
- **FR-002**: The generator MUST populate the position selections with its determined lineup
  whenever it successfully generates a lineup.
- **FR-003**: Each position's selection MUST offer roster players who are present and eligible
  for that position under the current roster settings.
- **FR-004**: A lineup MUST contain five distinct players, each assigned to a position they
  are eligible to fill; a lineup that fails these conditions MUST NOT be used.
- **FR-005**: The user MUST receive clear feedback when a manual selection or roster change
  prevents the lineup from being used.
- **FR-006**: A generated or manually adjusted lineup MUST remain a suggestion until the user
  explicitly chooses to use it; until then, the active lineup and saved round results MUST
  remain unchanged.
- **FR-007**: When the user chooses to use a valid adjusted lineup, it MUST become the active
  lineup for the next round without changing the round counter.
- **FR-008**: Generating a new lineup after manual changes MUST replace the current unaccepted
  suggestion with the newly generated lineup, which the user may again adjust.
- **FR-009**: This feature MUST preserve existing lineup-generation, position-eligibility,
  attendance, and scoring rules for automatically generated suggestions. Manual choices MAY
  replace any generated player assignment with any present and position-eligible roster player,
  regardless of prior-round outcome, but MUST NOT bypass player uniqueness or alter saved
  results.
- **FR-010**: Lineup generation and manual adjustment MUST remain available offline.

### Key Entities *(include if feature involves data)*

- **Roster player**: A player with current attendance and position eligibility settings.
- **Position selection**: The roster player assigned to one of the five lineup positions.
- **Lineup suggestion**: A generated lineup that may be manually adjusted before the user
  chooses to make it active.
- **Active lineup**: The lineup currently in use for a round, distinct from an unaccepted
  suggestion.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: In all tested successful generation flows, every position is populated with the
  generator's selected player and can be changed before the lineup is used.
- **SC-002**: In all tested adjustment flows, a valid selection of five distinct, present,
  eligible roster players can be used as the active lineup.
- **SC-003**: In all tested invalid or incomplete lineup flows, the user receives clear
  feedback and the active lineup and saved results remain unchanged.
- **SC-004**: In all tested flows, generating a new lineup replaces the unaccepted suggestion,
  and accepting a lineup does not advance the round counter.
- **SC-005**: Users can generate and manually adjust lineups without network access.

## Assumptions

- The roster, five lineup positions, eligibility, attendance, and explicit “use this lineup”
  action are provided by the existing application.
- Manual overrides select from roster players who are present and eligible for the chosen
  position; they do not change roster membership or position eligibility.
- Existing generator rankings and rules determine the generated suggestion. Manual choices may
  replace any generated player assignment with any present and eligible roster player,
  regardless of prior-round outcome, while retaining the uniqueness requirement.
- Generating again replaces any unaccepted manual changes with the new generated suggestion.
- A valid lineup must contain five distinct players, consistent with the existing lineup rules.
