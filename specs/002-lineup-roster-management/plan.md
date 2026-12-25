# Implementation Plan: Lineup Roster Management

**Branch**: `002-lineup-roster-management` | **Date**: 2026-12-25 | **Spec**: [spec.md](./spec.md)

## Summary

Add name and position eligibility editing for existing roster players, current-day attendance
controls, and attendance-aware lineup suggestions. Preserve existing winner-stays and ranking
behavior for eligible players. Use local browser state and keep all core interactions available
offline. On rename, update all references to that player in current state and historical records
so existing stats remain associated with them.

## Technical Context

**Language/Version**: Browser-native JavaScript, HTML, and CSS

**Primary Dependencies**: None

**Storage**: Existing local browser storage (`rbpd-v1`); no database or migration

**Testing**: Node.js built-in test runner; focused tests in `tests/lineup-generator.test.js`

**Target Platform**: Current browsers and installed offline web app, including iOS Safari

**Project Type**: Static client-side web application

**Performance Goals**: Keep local roster edits and lineup generation responsive for the
existing nine-player roster.

**Constraints**: Offline-first; preserve existing winner, scoring, and ranking rules; no
runtime dependencies or backend; retain saved records when player names change.

**Scale/Scope**: Existing roster and lineup, standings, round history, and day-reset flows.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- Side-project simplicity: PASS. Use existing single-page app patterns and add no framework,
  backend, or runtime dependency.
- Minimal, risk-based testing: PASS. Add focused coverage for rename association, input
  validation, daily attendance defaults, and attendance-filtered suggestions.
- Sensitive information: PASS. Use synthetic roster data in tests.
- Offline iOS availability: PASS. Store settings locally and update the service-worker cache
  version when static assets change.
- No database requirement: PASS. Continue using the existing local storage state.

## Project Structure

### Documentation (this feature)

```text
specs/002-lineup-roster-management/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
└── tasks.md              # Generated separately by /speckit-tasks
```

### Source Code (repository root)

```text
app.js
index.html
sw.js
tests/
└── lineup-generator.test.js
```

**Structure Decision**: Keep implementation in the existing root-level single-page app and
extend its focused Node test harness. No external API contract or `contracts/` directory is
needed.

## Complexity Tracking

No constitution violations or additional complexity require justification.
