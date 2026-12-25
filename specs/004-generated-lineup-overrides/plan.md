# Implementation Plan: Generated Lineup Overrides

**Branch**: `004-generated-lineup-overrides` | **Date**: 2026-12-25 | **Spec**: [spec.md](./spec.md)

## Summary

Render each generated lineup position as a labeled selector, prefilled with the generator's
choice and offering present roster players eligible for that position. Keep the automatic
ranking rules unchanged, but allow manual selection of any eligible present player regardless
of prior-round outcome. Treat edits as an unaccepted suggestion until the user accepts; validate
five distinct, currently eligible players before applying it. A later generation replaces the
edited suggestion and advances based on the last generated result, not the user's edits.

## Technical Context

**Language/Version**: Browser-native JavaScript, HTML, and CSS

**Primary Dependencies**: None

**Storage**: Existing browser local storage (`rbpd-v1`); no schema migration

**Testing**: Node.js built-in test runner; focused cases in `tests/lineup-generator.test.js`

**Target Platform**: Current browsers and the installed offline web app, including iOS Safari

**Project Type**: Static client-side web application

**Performance Goals**: Keep selector rendering and validation responsive for the existing
nine-player roster; no separate latency target is necessary.

**Constraints**: Preserve the automatic lineup ranking and scoring rules; manual selections
must use present, position-eligible, unique players; keep core use offline; add no database,
backend, or runtime dependency. Raw local previews must fetch the current app shell before
falling back to cached assets; deployed builds retain commit-versioned caching.

**Scale/Scope**: Five lineup positions and the existing nine-player roster; one lineup page and
its existing focused test harness.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- Side-project simplicity: PASS. Extend the existing single-page app without a framework,
  service, or dependency.
- Minimal, risk-based testing: PASS. Add focused tests for default selector values, eligible
  options, manual overrides, invalid selections, acceptance, and regeneration after edits.
- Sensitive information: PASS. Use synthetic roster and result data in tests.
- Offline iOS availability: PASS. All selection and validation remain local; the existing
  deployment injects a commit-specific service-worker cache version.
- No database requirement: PASS. Keep the existing local state and storage format.

## Project Structure

### Documentation (this feature)

```text
specs/004-generated-lineup-overrides/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
└── tasks.md              # Produced by /speckit-tasks
```

No contracts directory is needed: this feature adds no external API or system integration.

### Source Code (repository root)

```text
app.js
index.html
sw.js
tests/
└── lineup-generator.test.js
```

`index.html` already contains the lineup container and action controls. The implementation
extends the generated lineup rendering and event handling in `app.js`, then verifies it with
the existing Node test harness. The service worker uses network-first shell assets only when
running an unbuilt local preview; deployment injects a commit-specific version and retains
cache-first offline behavior.

**Structure Decision**: Keep the feature in the existing root-level client application and
extend its focused test file. Do not introduce modules, a backend, or an external contract.

## Complexity Tracking

No constitution violations or additional complexity require justification.
