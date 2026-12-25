# Feature Specification: Lineup Roster Management

**Feature Branch**: `002-lineup-roster-management`

**Created**: 2026-12-25

**Status**: Draft

**Input**: User description: "feat/edit-lineup. I want a way to edit names in the lineup, their eligibility for positions which affects the selection rules, and add a way to set who is present on the day to affect the selection rules and only those who are present should be in the pool for lineup suggestions"

## Clarifications

### Session 2026-12-25

- Q: How should player attendance be initialized at the start of each tournament day? → A: All players are present by default; the user marks absent players.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Update Player Names and Eligibility (Priority: P1)

The user updates a roster player's name or the positions that player can fill so the roster and
future lineup suggestions reflect current information.

**Why this priority**: Accurate names and position eligibility are necessary for meaningful
lineups and selection rules.

**Independent Test**: Change one player's name and eligible positions, then request a lineup.
Verify the roster shows the updated details and the suggestion uses only eligible assignments.

**Acceptance Scenarios**:

1. **Given** a roster player, **When** the user changes the player's name, **Then** the roster
   shows the new name and the player's existing records remain associated with that player.
2. **Given** a roster player with editable position eligibility, **When** the user changes the
   positions the player can fill, **Then** future lineup suggestions respect the updated
   eligibility.
3. **Given** a name is blank or duplicates another roster player's name regardless of letter
   case, **When** the user tries to save it, **Then** the change is rejected with clear feedback
   and the roster remains unchanged.
4. **Given** a suggestion is displayed, **When** the user changes a name, eligibility, or
   attendance setting, **Then** the displayed suggestion is no longer presented as valid under
   the updated roster rules.

### User Story 2 - Set Daily Attendance (Priority: P1)

The user marks which roster players are present for the current tournament day so the lineup
generator considers today's attendance.

**Why this priority**: Players who are not present cannot be selected for today's lineup.

**Independent Test**: Mark a roster player absent and verify that the player is excluded from a
new lineup suggestion for that day.

**Acceptance Scenarios**:

1. **Given** the current day's roster, **When** the user marks a player present or absent,
   **Then** the attendance setting is visible for that day.
2. **Given** a player is absent, **When** a lineup is suggested, **Then** the absent player is
   not included, even if that player won the previous round.
3. **Given** the user starts a new tournament day, **When** the day's roster is initialized,
   **Then** all roster players are marked present until the user changes their attendance.
4. **Given** the user changes attendance, **When** past round results and history are viewed,
   **Then** those saved records remain unchanged.

### User Story 3 - Generate Suggestions from the Available Roster (Priority: P1)

The user requests a lineup suggestion based only on present players and their current position
eligibility, while retaining the existing selection rules for players who remain available.

**Why this priority**: Suggestions must be usable with the actual players present that day.

**Independent Test**: Set attendance and eligibility for a roster, generate a suggestion, and
verify all five positions are filled by distinct present players who are eligible for their
assigned positions, or a clear explanation is shown when that is not possible.

**Acceptance Scenarios**:

1. **Given** at least one valid five-player lineup exists, **When** the user requests a
   suggestion, **Then** it contains five distinct present players, each eligible for the
   assigned position.
2. **Given** a previous round has winners who are present and players who lost, **When** the
   user requests a suggestion, **Then** present winners remain, prior-round losers are
   replaced, and the existing selection preferences are applied.
3. **Given** a previous-round winner is absent, **When** the user requests a suggestion,
   **Then** that absent player is excluded and the remaining selection rules are applied to
   available players.
4. **Given** fewer than five present players can fill distinct positions, **When** the user
   requests a suggestion, **Then** no invalid lineup is shown and the user receives a clear
   explanation that the available roster cannot fill all positions.
5. **Given** the user changes a player's eligibility or attendance after generating a
   suggestion, **When** the user requests a new suggestion, **Then** it is evaluated using the
   latest settings.
6. **Given** the device is offline, **When** the user edits the roster, sets attendance, or
   generates a suggestion, **Then** the requested action remains available.

### Edge Cases

- Fewer than five players are present, or available players cannot cover all five positions:
  explain that no valid lineup can be formed.
- A present player is eligible for no positions: keep the player on the roster but do not select
  them for a lineup.
- An absent player was in the previous lineup or won the previous round: do not include that
  player in a suggestion; apply winner retention only to winners who are present.
- A requested name is blank or duplicates another roster name: reject the change and retain the
  prior name.
- Attendance is changed after a suggestion is displayed: do not treat the old suggestion as
  valid under the changed settings.
- The device is offline: roster editing, attendance settings, and lineup suggestions remain
  available.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The user MUST be able to change the name of each existing roster player.
- **FR-002**: The user MUST be able to change which of the five lineup positions each roster
  player is eligible to fill.
- **FR-003**: The system MUST reject blank or duplicate player names and provide clear feedback.
  Name comparisons MUST ignore letter case.
- **FR-004**: A player's saved records MUST remain associated with that player when the player
  is renamed; saved round results and history MUST NOT otherwise be changed by roster edits.
- **FR-005**: The user MUST be able to mark each roster player present or absent for the current
  tournament day.
- **FR-006**: When a new tournament day begins, all roster players MUST be considered present;
  the user may mark any players absent. Attendance changes MUST apply only to the current day
  and MUST NOT change past results or carry forward to another day.
- **FR-007**: Every generated lineup suggestion MUST contain five distinct players who are
  present that day and eligible for their assigned positions.
- **FR-008**: The existing winner-stays rule MUST retain previous-round winners who are present
  when a valid lineup is possible, replace prior-round losers, and exclude all absent players.
- **FR-009**: Existing selection preferences other than attendance and position eligibility
  MUST remain unchanged.
- **FR-010**: When no valid lineup can be formed from present, eligible players, the system MUST
  explain why rather than display an invalid suggestion or appear to do nothing.
- **FR-011**: A displayed suggestion MUST be reconsidered after a roster name, eligibility, or
  attendance change; an outdated suggestion MUST NOT be accepted as valid under changed rules.
- **FR-012**: The user MUST be able to edit the roster, set attendance, and generate suggestions
  while offline.
### Key Entities *(include if feature involves data)*

- **Roster player**: An existing player with a name, position eligibility, and records that
  remain associated with that player if renamed.
- **Daily attendance**: Whether each roster player is present for the current tournament day.
- **Position eligibility**: The positions a roster player can fill.
- **Lineup suggestion**: A proposed assignment of five distinct, present roster players to
  eligible positions, evaluated under the existing selection rules.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: In all tested cases, a saved rename is reflected in the roster and the player's
  prior records remain associated with that player.
- **SC-002**: In all tested cases, a generated suggestion includes only present players, uses
  five distinct players, and assigns each player to an eligible position.
- **SC-003**: In all tested cases where attendance or eligibility makes a valid lineup
  impossible, the user receives a clear explanation and no invalid suggestion.
- **SC-004**: In all tested new-day flows, every roster player starts marked present, and
  attendance changes for that day do not alter past results.
- **SC-005**: Users can complete roster editing, attendance setting, and suggestion generation
  without network access.

## Assumptions

- The feature applies to the existing roster; creating or removing roster players is out of
  scope.
- A roster rename changes the displayed identity of the same player, preserving that player's
  existing records.
- Attendance is specific to a tournament day and resets to all present at the start of a new
  day; the prior day's attendance is not carried forward.
- Absent previous-round winners are excluded from suggestions; winner retention applies only to
  winners who are present.
- Existing selection preferences and lineup behavior remain in effect except where current
  eligibility and attendance restrict the available players.
