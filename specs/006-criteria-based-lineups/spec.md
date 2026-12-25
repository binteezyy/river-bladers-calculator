# Feature Specification: Criteria-Based Lineups

**Feature Branch**: `006-criteria-based-lineups`

**Created**: 2026-12-25

**Status**: Draft

**Input**: User description: "let's label the first criteria (1-opener, 2 anchor, 3, closer, 4 hail mary, 5 ice cold finisher) as the PD criteria. let's introduce another criteria - bin criteria (1-opener/rng, 2-anchor/rng, 3-anchor, 4-rng, 5-finisher).

in the roster setup, we just need the user to separately select position eligibility of the user based on the criteria.

in the roster generator, we should let user set which criteria will be used in the generation.

in the home live tournament mode, distinguish position display from different criteria based on color, maybe. for filter, distinguish criteria+pos filter.

we can clarify stuff if I missed something"

## Clarifications

### Session 2026-12-25

- Q: What should existing players receive for Bin eligibility when the feature is first enabled? → A: Copy their current PD eligibility.
- Q: Should the selected generation criterion remain selected across app reloads and tournament-day changes? → A: Remember the last selected criterion everywhere.
- Q: When a manual opening lineup is assigned, should each player be eligible under the currently selected criterion? → A: Yes, use the selected criterion.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Configure Criteria-Specific Roster Eligibility (Priority: P1)

The user opens roster setup and, for each player, chooses eligibility separately for the PD
criteria and the Bin criteria. Each criterion keeps an independent set of position selections
instead of combining or overwriting the other criterion.

**Why this priority**: Criteria-specific eligibility is the source of truth for every later
generator, live display, and filter behavior.

**Independent Test**: Edit one player's eligibility under both criteria, save the player, and
verify that changing eligibility under one criterion does not change eligibility under the
other.

**Acceptance Scenarios**:

1. **Given** a roster player, **When** the user views roster setup, **Then** the player's
   eligibility is presented in separate PD and Bin groups.
2. **Given** a player is eligible for PD Anchor, **When** the user leaves the player Bin
   eligibility unchanged, **Then** the player's Bin eligibility remains independent.
3. **Given** a PD eligibility change, **When** the user saves the player, **Then** future PD
   generation and PD live filtering use the saved positions.
4. **Given** a Bin eligibility change, **When** the user saves the player, **Then** future Bin
   generation and Bin live filtering use the saved positions.
5. **Given** a player is ineligible for every position under a criterion, **When** that
   criterion is used for generation, **Then** the player is not offered or selected for that
   criterion.
6. **Given** a manual opening lineup is being assigned, **When** the user chooses a position,
   **Then** only players eligible for that position under the currently selected criterion are
   offered.

---

### User Story 2 - Choose the Criteria Used for Lineup Generation (Priority: P1)

The user chooses whether the next lineup suggestion will use PD criteria or Bin criteria. The
generator evaluates player eligibility using only the selected criterion and clearly identifies
which criterion produced the suggestion.

**Why this priority**: The same roster may produce different valid or preferred assignments
under PD and Bin rules, so the user must control which rule set applies.

**Independent Test**: Configure different eligibility for one player under PD and Bin, select
each criterion, and verify that generation follows the currently selected criterion.

**Acceptance Scenarios**:

1. **Given** the lineup generator, **When** the user opens it, **Then** the user can select PD
   criteria or Bin criteria.
2. **Given** PD criteria are selected, **When** the user generates a lineup, **Then** the
   suggestion assigns every player to a position where that player is eligible under PD.
3. **Given** Bin criteria are selected, **When** the user generates a lineup, **Then** the
   suggestion assigns every player to a position where that player is eligible under Bin.
4. **Given** a suggestion is displayed, **When** the user changes the selected criterion,
   **Then** the displayed criterion selection is updated and an old suggestion is invalidated
   until a new lineup is generated.
5. **Given** no valid lineup exists under the selected criterion, **When** the user generates,
   **Then** no lineup is applied and the user receives an explanation tied to the selected
   criterion.

---

### User Story 3 - Identify and Filter Criteria in Live Tournament Mode (Priority: P1)

On the home live tournament display, the user sees PD and Bin position eligibility distinctly,
using separate visual cues, and can filter the live player list by both criterion and position.

**Why this priority**: Live tournament users need to distinguish which lineup role a player
matches under each scoring format before making choices.

**Independent Test**: Set a player eligible for a position under PD but not under Bin, open
live tournament mode, and verify that the two criteria are visually distinguishable and the
combined criterion-and-position filter shows the correct player set.

**Acceptance Scenarios**:

1. **Given** a player's positions are displayed live, **When** both criteria have eligible
   positions, **Then** PD positions and Bin positions are visually distinct.
2. **Given** a live tournament filter, **When** the user chooses PD and position 2, **Then**
   the list shows only players eligible for PD Anchor.
3. **Given** a live tournament filter, **When** the user chooses Bin and position 4, **Then**
   the list shows only players eligible for Bin RNG.
4. **Given** the user chooses only a criterion without a position, **When** the filter is
   applied, **Then** the list shows players eligible for at least one position under that
   criterion.
5. **Given** no players match the selected criterion-and-position filter, **When** the filter
   is applied, **Then** the live board shows a clear no-match message.

---

### Edge Cases

- A player has different eligibility sets under PD and Bin: both sets must remain independent
  and must not leak into the wrong criterion.
- The selected criterion changes while a generated or manually adjusted lineup is displayed:
  the lineup must be revalidated under the newly selected criterion before it can be used.
- A player is present but eligible only under a criterion not selected for generation: the
  player can appear only if they are eligible under the selected criterion.
- A Bin position is combined in the name (for example, Opener/RNG or Anchor/RNG): it represents
  a single selectable Bin position rather than separate overlapping positions.
- Attendance and lineup uniqueness remain unchanged; a criterion controls position eligibility
  only.
- The device is offline: roster eligibility edits, criterion selection, generation, and live
  filtering remain available.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST identify the existing five-position set as **PD criteria** and
  display its positions as 1 Opener, 2 Anchor, 3 Closer, 4 Hail Mary, and 5 Ice-Cold Finisher.
- **FR-002**: The system MUST provide **Bin criteria** with 1 Opener/RNG, 2 Anchor/RNG,
  3 Anchor, 4 RNG, and 5 Finisher.
- **FR-003**: Roster setup MUST store an independent position-eligibility set for each player
  under PD criteria and under Bin criteria.
- **FR-004**: Roster setup MUST allow the user to change PD eligibility and Bin eligibility
  separately for each player.
- **FR-005**: Saving a player's eligibility for one criterion MUST NOT alter the player's saved
  eligibility for the other criterion.
- **FR-005A**: When Bin criteria are introduced for an existing roster, each player's initial
  Bin eligibility MUST copy the player's current PD eligibility, after which the two sets remain
  independently editable.
- **FR-006**: The lineup generator MUST provide a clear PD or Bin criterion selection before
  generating a lineup.
- **FR-007**: The generator MUST evaluate each player under the selected criterion only and
  assign players only to positions for which they are eligible under that criterion.
- **FR-008**: The generator MUST keep distinct players for all five positions and preserve
  present-player and existing winner-stays behavior.
- **FR-009**: Changing the selected generation criterion MUST invalidate an existing
  unaccepted suggestion or regenerate it under the newly selected criterion before it is used.
- **FR-009A**: The selected generation criterion MUST persist across app reloads and tournament-day
  changes.
- **FR-010**: The system MUST clearly indicate the criterion used by a generated or accepted
  lineup.
- **FR-010A**: Manual opening-lineup assignments MUST offer and require players who are eligible
  for the assigned position under the currently selected criterion.
- **FR-011**: Live tournament mode MUST display PD and Bin position eligibility with visually
  distinct cues, such as separate colors or labels.
- **FR-012**: Live tournament mode MUST provide a combined filter that selects one criterion
  and optionally one position within that criterion.
- **FR-013**: The combined criterion-and-position filter MUST show only matching players and
  must provide a clear no-match state when no player matches.
- **FR-014**: Roster eligibility changes, criterion selection, lineup generation, and live
  filtering MUST remain available offline.

### Key Entities *(include if feature involves data)*

- **PD criteria**: The five existing lineup positions named Opener, Anchor, Closer, Hail Mary,
  and Ice-Cold Finisher.
- **Bin criteria**: An independent set of five lineup positions named Opener/RNG, Anchor/RNG,
  Anchor, RNG, and Finisher.
- **Criteria-specific position eligibility**: The positions a roster player is eligible to fill
  under one criterion, stored separately for PD and Bin.
- **Generation criterion**: The PD or Bin rule set selected by the user for a lineup suggestion.
- **Live criterion filter**: A filter using one selected criterion and optionally one position
  number within that criterion.
- **Criteria-labeled position display**: A live tournament display that identifies each
  position eligibility with a criterion-specific visual cue.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: In 100 percent of tested eligibility edits, changing one criterion does not
  change the stored eligibility of the other criterion for the same player.
- **SC-002**: In 100 percent of tested generated lineups, every player is present, distinct,
  and eligible for their assigned position under the selected criterion.
- **SC-003**: In 100 percent of tested live filter combinations, the displayed players match
  the selected criterion and position or the system shows a clear no-match state.
- **SC-004**: In 100 percent of tested live-board cases, PD and Bin position badges are
  visually distinguishable without relying on color alone.
- **SC-005**: Users can complete roster eligibility changes, criterion selection, generation,
  and live filtering without network access.
- **SC-006**: At least 90 percent of test users can identify the selected generation criterion
  and find the matching criterion-and-position filter on their first attempt.

## Assumptions

- PD criteria is the default selected generation criterion to preserve existing lineup behavior
  while users transition to Bin criteria.
- Existing roster players begin with a copy of their PD eligibility for Bin criteria when the
  feature is introduced; users must explicitly edit Bin eligibility to change the copied values.
- The selected PD or Bin criterion persists as a local user preference across app reloads and
  tournament-day changes.
- For manual opening lineups, the currently selected criterion determines position eligibility;
  it does not default to PD eligibility independently of the selected criterion.
- The generator uses one criterion at a time. Simultaneous or combined use of PD and Bin
  eligibility is out of scope for this feature.
- Position numbers 1 through 5 remain the common lineup slots across both criteria; only the
  position names and eligibility mappings differ.
- Existing winner-stays, attendance, lineup uniqueness, manual override, and round workflow
  behavior remain in effect.
- Visual criterion distinctions use both color and a text label or icon so the information is
  not dependent on color perception.
- The live filter retains a clear all-positions option for users who do not need a position
  restriction within a criterion.
