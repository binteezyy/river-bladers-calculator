# Research: Generated Lineup Overrides

## Current application flow

- The app is a static, offline-capable browser application. Its lineup page already has a
  generated-lineup container and a separate action for accepting the suggestion.
- `app.js` generates a five-player suggestion in `state.suggested`, displays it as read-only
  markup, and copies it to `state.currentLineup` only when the user accepts it.
- The generator filters absent players, enforces position eligibility, and applies the
  existing result-based ranking and winner-stays rules.
- The current selector helper is used for initial lineup entry and filters only for attendance;
  generated lineup choices must additionally be filtered by the selected position's eligibility.
- `tests/lineup-generator.test.js` uses Node's built-in test runner and a lightweight DOM
  harness. The deployment workflow runs this test file and injects the commit hash into the
  service-worker cache version.
- The raw local preview leaves `__BUILD_VERSION__` unchanged, so the service worker's cache
  key stays constant across source edits and can keep serving an older app shell.
- There are no public APIs, external integrations, package dependencies, or database.

## Decisions

### Use per-position selectors for the generated draft

- **Decision**: Render an accessible, position-labeled selector for each generated lineup
  slot. Preselect the generated player and offer all players who are present and eligible for
  that position.
- **Rationale**: This exposes the generator's result while allowing a direct override using the
  roster the user already manages. Filtering the choices reflects hard attendance and
  eligibility constraints.
- **Alternatives considered**: A separate manual-entry flow would duplicate the existing
  lineup controls and make it harder to compare the generated and adjusted lineups.

### Keep generated rules distinct from manual overrides

- **Decision**: Leave automatic generation and its ranking unchanged. Manual selections may
  choose any present, eligible roster player regardless of the prior result, while the final
  lineup must still contain five unique players.
- **Rationale**: This implements the clarified override behavior without changing the
  generator's winner-stays behavior or permitting invalid position assignments.
- **Alternatives considered**: Locking winners would prevent the explicitly requested manual
  override; allowing absent or ineligible players would violate roster constraints.

### Keep the suggestion separate from the active lineup

- **Decision**: Store edits in the existing unaccepted suggestion state. Validate it when the
  user accepts it, and only then copy it to the active lineup and persist the accepted result.
  Keep the last generator-produced lineup as the regeneration cursor so manual edits do not
  disrupt the existing ranking progression.
- **Rationale**: This preserves the current explicit-acceptance flow, protects the active
  lineup and results from accidental changes, and ensures that regenerating discards manual
  edits in favor of the next generated option.
- **Alternatives considered**: Applying edits immediately would change the active lineup
  without acceptance; using the edited lineup as the ranking cursor could restart or skip the
  deterministic option sequence.

### Reuse existing local behavior and test tooling

- **Decision**: Keep all generation, candidate filtering, validation, and interaction local in
  the current JavaScript application. Extend the existing Node test harness; add no new
  persistence format, external interface, or runtime dependency.
- **Rationale**: The roster is small, existing state already carries suggestions, and this
  keeps the feature usable offline in line with project requirements.
- **Alternatives considered**: A server, database, or new test framework adds maintenance and
  does not improve this local five-position workflow.

### Keep local previews fresh without changing deployed caching

- **Decision**: Treat an unreplaced build-version placeholder as a development preview. Use
  network-first shell requests with cached fallbacks, activate an updated preview worker
  immediately, and reload its open pages. Keep deployed builds on their commit-specific
  cache-first path.
- **Rationale**: Local edits to `app.js` do not change the raw service-worker cache key. A
  stale cache can make the preview show the older read-only lineup even when the workspace
  contains editable selectors.
- **Alternatives considered**: Relying on users to clear browser storage or bump a local
  cache constant for every edit is error-prone and undermines reliable offline testing.
