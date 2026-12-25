# Implementation Plan: Round Workflow Wizard

**Branch**: `005-round-workflow-wizard` | **Date**: 2026-12-25 | **Spec**: [spec.md](./spec.md)

## Summary

Bring lineup preparation and score entry into a two-step workflow directly below the existing
tournament-day section on Home. Reuse the current generator, roster validation, scoring, local
storage, and result-history behavior. A valid lineup save keeps the current round; only a
complete, valid score submission records results and advances the round once.

## Technical Context

**Language/Version**: Browser-native JavaScript, HTML, and CSS; Node.js 22 for automated tests

**Primary Dependencies**: None

**Storage**: Existing browser local storage key `rbpd-v1`; no persisted schema change is
required. The in-progress score draft and selected workflow step are transient.

**Testing**: Node.js built-in test runner using `tests/lineup-generator.test.js`; CI also runs
`node --check` for `app.js` and `sw.js`.

**Target Platform**: Current browsers and the installed offline web app, including iOS Safari

**Project Type**: Static client-side web application

**Performance Goals**: Keep the five-position workflow responsive for the existing nine-player
roster; no server or network request is part of the round flow.

**Constraints**: Preserve existing lineup generation, eligibility, scoring, and result rules.
Core use must remain offline. Add no database, backend, or runtime dependency. A lineup change
or regeneration clears all unsubmitted score entries. The round control must not provide a
second way to advance the round outside successful score submission.

**Scale/Scope**: One current tournament day, five lineup positions, the existing nine-player
roster, and the current Home, roster, standings, and history views.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Side-project simplicity: PASS.** Extend the existing single-page app and DOM event
  handling; do not add a framework, service, or dependency.
- **Minimal, risk-based testing: PASS.** Extend the existing Node test harness for workflow
  transitions, score validation/reset, and the round counter.
- **Sensitive information protection: PASS.** Use synthetic player and score values in tests;
  no sensitive data is required.
- **Offline-first iOS availability: PASS.** Keep lineup generation, validation, and score
  submission local and usable from the installed app without network access.
- **No database requirement: PASS.** Keep existing `rbpd-v1` local state and existing saved
  result collections; workflow navigation and score drafts are transient.

## Project Structure

### Documentation (this feature)

```text
specs/005-round-workflow-wizard/
├── plan.md
├── research.md
├── data-model.md
└── quickstart.md
```

### Source Code (repository root)

```text
index.html
app.js
sw.js
tests/
└── lineup-generator.test.js
```

The Home workflow will use the existing page and client-side state. `index.html` will place
the two steps immediately after the tournament-day controls. `app.js` will coordinate step
visibility, lineup and score events, and the existing save behavior. The existing Lineup view
will remain available for roster and attendance management; the separate Results navigation
will be removed because score entry is part of the Home workflow. Standings and history remain
separate views. The test harness will cover the integrated interactions without introducing
new test tooling.

**Structure Decision**: Keep the feature in the existing root-level static application and
extend its current test file. Do not create modules, a backend, a database, or external
contracts.

## Phase 0: Research

See [research.md](./research.md). Repository inspection resolved the technical and integration
questions from the existing application; there are no unresolved technology choices or
external dependencies requiring separate research.

## Phase 1: Design & Contracts

- [data-model.md](./data-model.md) documents existing saved entities and the transient
  workflow and score-draft state.
- No `contracts/` directory is needed because the app exposes no public API and this feature
  introduces no external interface.
- [quickstart.md](./quickstart.md) provides focused automated and manual validation steps.

## Constitution Check (Post-Design)

- **Side-project simplicity: PASS.** The design reuses the existing page, state, controls, and
  local test harness.
- **Minimal, risk-based testing: PASS.** Tests focus on lineup edits, cleared score drafts,
  incomplete submissions, exactly-once advancement, and next-round readiness.
- **Sensitive information protection: PASS.** Validation uses synthetic local test data.
- **Offline-first iOS availability: PASS.** No workflow step depends on a remote service.
- **No database requirement: PASS.** No migration or new persistent entity is needed.

No constitution violations or additional complexity require justification.
