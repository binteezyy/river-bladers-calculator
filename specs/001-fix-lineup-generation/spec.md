# Feature Specification: Fix Lineup Generation

**Feature Branch**: `001-fix-lineup-generation`

**Created**: 2026-12-25

**Status**: Draft

**Input**: User description: "fix the lineup generator. I have entered round 1 with my own lineup and entered their scores. However, when I click to generate lineup for round 2, nothing happens.

Inspect the current rules set, no need to change any rules. This is how was this built:

https://chatgpt.com/share/6b2dfaab-fa48-83ec-88c6-f52b0aefd8ad"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Generate the Next Lineup (Priority: P1)

After saving results for the user-selected opening lineup, the user generates a suggested lineup
for the next round and can see the suggestion and its explanation.

**Why this priority**: Generating the next lineup is the reported broken core task.

**Independent Test**: Save valid results for an opening lineup, open the lineup generator, and
request a suggestion. Verify that a next-round lineup or a clear explanation appears.

**Acceptance Scenarios**:

1. **Given** a saved first-round lineup and results, **When** the user requests a next-round
   lineup, **Then** the suggested five players and the reason for the selection are displayed.
2. **Given** a saved first-round result with no possible lineup under the existing eligibility
   rules, **When** the user requests a next-round lineup, **Then** a clear explanation is
   displayed instead of leaving the user without feedback.
3. **Given** a generated suggestion, **When** the user has not accepted it, **Then** the
   currently active lineup and saved round results remain unchanged.
4. **Given** a saved round with both wins and losses, **When** the user generates the next
   lineup, **Then** all winners remain, all players who lost are replaced, and each replacement
   meets the existing position eligibility rules.
5. **Given** a suggestion has already been generated and another valid ranked lineup exists,
   **When** the user regenerates it, **Then** the next ranked set of replacement players is
   shown while retaining winners, replacing losers, and respecting eligibility.
6. **Given** there is only one valid replacement set or the user reaches the end of the ranked
   options, **When** the user regenerates it, **Then** the app explains that only one option
   exists or that it has returned to the highest-ranked option.

---

### User Story 2 - Accept a Suggested Lineup (Priority: P2)

The user reviews a generated lineup and explicitly chooses to use it for the next round.

**Why this priority**: The generator is useful only if the user can apply a suggestion after
reviewing it.

**Independent Test**: Generate a valid suggestion, accept it, and verify that it becomes the
active lineup for the next round.

**Acceptance Scenarios**:

1. **Given** a displayed lineup suggestion, **When** the user accepts it, **Then** it becomes
   the active lineup for the next round without advancing the round counter.
2. **Given** no suggestion has been generated, **When** the user attempts to accept a lineup,
   **Then** the user receives clear feedback and the active lineup is unchanged.
3. **Given** the user accepts the suggestion for Round 2, **When** the lineup is saved,
   **Then** the app remains on Round 2 until Round 2 results are saved.

### Edge Cases

- No round results have been saved: keep the existing opening lineup and explain that there are
  no results to base a new suggestion on.
- No valid five-player lineup can retain all winners and meet existing position eligibility:
  explain why generation cannot provide a suggestion; do not silently fail or alter the rules.
- The user has not accepted a displayed suggestion: do not replace the active lineup or alter
  saved scores.
- The device is offline: lineup generation remains available without network access.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: After a round's results are saved, the user MUST be able to request a lineup for
  the next round and receive either a five-player suggestion or a clear explanation why none is
  available.
- **FR-002**: A suggested lineup MUST contain five different roster players, with each player
  eligible for the position assigned under the current eligibility settings.
- **FR-003**: The existing winner-stays rule MUST remain unchanged: every player who won their
  saved matchup MUST remain in the suggested lineup, and every player who lost MUST be replaced
  when a valid lineup is possible.
- **FR-004**: Existing selection preferences MUST remain unchanged, including previous lineup
  continuity and current performance as tie-breakers. This feature MUST NOT revise lineup,
  eligibility, score, or winner rules.
- **FR-005**: The generator MUST provide visible feedback for success and for cases where no
  suggestion can be produced; a user action MUST NOT appear to do nothing.
- **FR-006**: A suggestion MUST NOT become the active lineup until the user accepts it.
  Accepting a suggestion MUST make it the active lineup for the next round without advancing
  the round counter; saving results for that round advances the counter once.
- **FR-007**: The user MUST be able to generate and review a lineup while offline.
- **FR-008**: When the user regenerates an existing suggestion, the generator MUST display the
  next distinct set of replacement players in the existing ranking order, using the highest
  ranked eligible position assignment for that set. After the final ranked set, it MUST return
  to the highest-ranked set with visible feedback. If only one valid replacement set exists, it
  MUST explain that the same option is being shown again.

### Key Entities

- **Round result**: The saved matchup result for a player, including whether that player won.
- **Lineup**: Five distinct roster players assigned to the five existing positions.
- **Position eligibility**: The current set of positions a roster player may fill.
- **Lineup suggestion**: A proposed lineup for the next round that the user may review and
  accept.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: In 100% of tested cases with saved results, requesting a lineup produces either a
  valid five-player suggestion or a visible, actionable explanation.
- **SC-002**: In 100% of generated suggestions, all saved-round winners are retained when a
  valid lineup exists, all saved-round losers are excluded, all five players are unique, and
  every player meets current position eligibility.
- **SC-003**: In 100% of cases where the user does not accept a suggestion, the active lineup
  and saved results remain unchanged.
- **SC-004**: Users can complete generation and review with the device offline.
- **SC-005**: In 100% of accepted-suggestion flows, the app remains on that round until its
  results are saved, then advances to the following round once.
- **SC-006**: In 100% of repeated-generation cases, the page advances to the next distinct
  replacement set or visibly explains that only one set remains or the ranking has wrapped.

## Assumptions

- The user has saved valid results for Round 1 and expects the generator to use those results
  for the next-round suggestion.
- “Generate lineup” refers to the existing action for recalculating a suggestion.
- The rules currently represented in the application are authoritative and must be preserved.
- The supplied shared-chat link did not expose its conversation contents; no rules are inferred
  from it beyond the user's instruction not to change the existing rules.
