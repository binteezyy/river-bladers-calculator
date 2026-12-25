# Implementation Plan: Criteria-Based Lineups

**Branch**: `006-criteria-based-lineups` | **Date**: 2026-12-25 | **Spec**: [spec.md](./spec.md)

## Summary

Add two independent roster eligibility sets (PD and Bin), let the user persistently select
which criterion drives manual assignments and generated lineups, and update live tournament
positions and filtering to distinguish both criteria. Reuse the existing static PWA, local
storage state, roster validation, lineup generator, and Node test harness.

## Technical Context

**Language/Version**: Browser-native JavaScript, HTML, and CSS; Node.js 22 for automated tests

**Primary Dependencies**: None

**Storage**: Existing browser local storage key `rbpd-v1`; extend the persisted roster and
selection state with criterion eligibility and the selected criterion.

**Testing**: Node.js built-in test runner using `tests/lineup-generator.test.js`

**Target Platform**: Current browsers and the installed offline web app, including iOS Safari

**Project Type**: Static client-side web application

**Performance Goals**: Keep roster editing, generation, and live filtering responsive for the
existing small roster and five lineup positions.

**Constraints**: Preserve offline use and existing winner-stays, attendance, uniqueness,
scoring, and round behavior. Add no server, database, framework, or runtime dependency.

**Scale/Scope**: One current roster, two criteria, five positions per criterion, and the
existing Home and Lineup views.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Side-project simplicity: PASS.** Extend the existing state, DOM controls, and test harness
  without introducing frameworks or infrastructure.
- **Minimal, risk-based testing: PASS.** Add focused tests for migration, independent
  eligibility, criterion selection, generation, manual setup, and live filtering.
- **Sensitive information protection: PASS.** Continue using local tournament data and synthetic
  test values only.
- **Offline-first iOS availability: PASS.** Criterion selection and validation remain local.
- **No database requirement: PASS.** Use the existing `rbpd-v1` local storage state.

## Project Structure

### Documentation (this feature)

```text
specs/006-criteria-based-lineups/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
└── contracts/
    └── criteria-ui.md
```

### Source Code (repository root)

```text
index.html
app.js
sw.js
tests/
└── lineup-generator.test.js
```

**Structure Decision**: Keep the feature entirely in the existing root-level static application.
Extend `app.js` for normalization, eligibility helpers, generation filtering, and live filtering;
extend `index.html` for criterion controls and labels; extend the existing test file. No new
modules or external contracts are needed.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| None | No constitution violations | Not applicable |

## Phase 0: Research

See [research.md](./research.md). Repository inspection resolved the application and migration
questions; no external technology choices or services are involved.

## Phase 1: Design & Contracts

- [data-model.md](./data-model.md) defines criterion names, eligibility, selection state,
  migration behavior, and live filtering.
- [criteria-ui.md](./contracts/criteria-ui.md) describes the browser-facing controls and
  validation behavior.
- [quickstart.md](./quickstart.md) provides focused automated and manual validation.

## Constitution Check (Post-Design)

- **Side-project simplicity: PASS.** The design adds no framework or persistent service.
- **Minimal, risk-based testing: PASS.** Tests cover migration and the two independent
  eligibility rule sets.
- **Sensitive information protection: PASS.** No sensitive data or remote storage is introduced.
- **Offline-first iOS availability: PASS.** All core behavior uses local browser state.
- **No database requirement: PASS.** The existing local-storage collection is reused.

No constitution violations or additional complexity require justification.
