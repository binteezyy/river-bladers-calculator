# Implementation Plan: Fix Lineup Generation

**Branch**: `001-fix-lineup-generation` | **Date**: 2026-12-25 | **Spec**: [spec.md](./spec.md)

## Summary

Reproduce why generating a next-round lineup appears to do nothing, then make the smallest
targeted correction so a suggestion or an actionable explanation is clearly visible. Preserve
the current winner-retention, loser-replacement, eligibility, scoring, and tie-break rules.
Regeneration advances through distinct replacement-player sets in the existing ranking order,
then wraps to the top. Accepting a Round 2 suggestion keeps the app on Round 2; saving its
results advances the round to 3.

## Technical Context

**Language/Version**: Browser-native JavaScript, HTML, and CSS

**Primary Dependencies**: None

**Storage**: Existing local browser storage; no data model migration

**Testing**: Node.js built-in test runner for focused regressions; manual iOS/offline smoke
checks for the installed web app

**Target Platform**: Current iOS Safari and browsers supporting the existing offline web app

**Project Type**: Static client-side web application

**Performance Goals**: No independent latency target; the existing nine-player roster must
produce a visible outcome without appearing unresponsive

**Constraints**: Core lineup generation remains offline; preserve game rules; add no database,
network service, or runtime dependency; use synthetic test data; refresh the offline asset cache
to deliver the updated app

**Scale/Scope**: One existing lineup page, round-result flow, and client-side generator

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- Side-project simplicity: PASS. Keep the repair within the existing client app and add no
  runtime dependency or infrastructure.
- Minimal, risk-based testing: PASS. Add focused regression checks for the reported flow and
  perform a small offline smoke check; no broad suite is needed.
- Sensitive information: PASS. Test with synthetic player and score data only.
- Offline iOS availability: PASS. The generator remains client-side and uses already stored
  round data; the service-worker cache version is advanced to deliver the updated shell offline.
- No database requirement: PASS. Existing local state remains in use.

## Project Structure

### Documentation (this feature)

```text
specs/001-fix-lineup-generation/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
└── tasks.md              # Produced by /speckit-tasks
```

No contracts directory is needed: the app has no external service or public API contract.

### Source Code (repository root)

```text
app.js
index.html
sw.js
tests/
└── lineup-generator.test.js
```

**Structure Decision**: Keep the client app at the repository root and add only the focused
Node test needed for the lineup flow. Do not introduce source modules, services, or frameworks.

## Complexity Tracking

No constitution violations. No additional complexity requires justification.
