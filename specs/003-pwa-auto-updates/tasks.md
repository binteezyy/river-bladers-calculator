# Tasks: Automatic Home-Screen App Updates

**Input**: Design documents from `specs/003-pwa-auto-updates/`

**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`,
`contracts/installed-app-update.md`, `quickstart.md`

**Tests**: No separate automated test tasks are included because the feature specification does
not explicitly request new tests. Use the existing test suite, syntax checks, and the manual
flows in `quickstart.md`.

**Organization**: Tasks are grouped by the two P1 user stories. The update-ready prompt is the
MVP; offline fallback, retry, and safe cache cleanup complete the second story.

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Extend the current deployment check to cover the service worker without adding
dependencies or scaffolding.

- [X] T001 Add a `BUILD_VERSION` placeholder in `sw.js`, replace it with `GITHUB_SHA` in the deployed worker through `.github/workflows/deploy-pages.yml`, and syntax-check both source and generated worker; follow `data-model.md` `Published update.Worker script` and `Published update.Build version marker`.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Make worker updates detectable and stage a complete app version without replacing
the currently working version on an incomplete install.

- [X] T002 [P] Stage each app shell in its own app-scoped versioned cache in `sw.js`; use `data-model.md` `Published update.Build version marker` for the cache version and `Published update.App shell assets` for the complete asset set, and preserve the prior active cache if installation fails, following `Installed app version.Versioned asset cache` and `Installed app version.Worker state`.
- [X] T003 [P] Keep startup service-worker registration and request an online update check in `app.js`; report registration/check failures through non-blocking diagnostics without preventing app use.

**Checkpoint**: A complete candidate version can install alongside the current version, and app startup can discover it.

---

## Phase 3: User Story 1 - Receive Published Updates Automatically (Priority: P1) 🎯 MVP

**Goal**: Offer users a non-blocking prompt when an update is ready, with immediate “Update now”
and deferred “Later” choices.

**Independent Test**: Install the site as an app, publish a newer version, and verify a ready
update prompt appears. “Update now” reloads into the new version; “Later” keeps the current
session running and applies the update at the next launch.

### Implementation for User Story 1

- [X] T004 [P] Add a non-blocking, accessible update prompt with “Update now” and “Later” actions and a warning about reload/unsaved changes in `index.html`.
- [X] T005 [P] Handle the `ACTIVATE_UPDATE` message in `sw.js` by calling `skipWaiting()` only after explicit user acceptance, following `data-model.md` `Installed app version.Update choice`.
- [X] T006 Wire the ready-worker state to the prompt in `app.js`; make “Later” or dismissal hide the prompt for the current session, and make “Update now” send `ACTIVATE_UPDATE` and reload once on controller change. Follow `data-model.md` `Installed app version.Worker state` and `Installed app version.Update choice`, plus `contracts/installed-app-update.md`.

**Checkpoint**: A user can accept an update immediately or defer it without interrupting current use.

---

## Phase 4: User Story 2 - Continue Using the App and Saved Data (Priority: P1)

**Goal**: Preserve offline calculator use, retry update checks after connectivity returns, and
keep tournament data and unrelated origin caches intact.

**Independent Test**: Use the installed app offline and verify core calculator actions still
work. Restore connectivity, receive an update prompt, then apply or defer the update and confirm
saved tournament records and settings remain unchanged.

### Implementation for User Story 2

- [X] T007 [P] Add update checks on the browser `online` event and hourly while the app is foregrounded in `app.js`; retry transient failures without blocking calculator use and show the prompt only after the candidate is ready.
- [X] T008 [P] After successful activation, remove only obsolete caches with this app's cache prefix in `sw.js`; preserve `data-model.md` `Installed app version.Versioned asset cache` and never clear or alter `Saved tournament data.Existing local state` or unrelated origin caches.

**Checkpoint**: Offline use and saved data survive update checks, failed downloads, deferrals, and successful activation.

---

## Phase 5: Polish & Cross-Cutting Concerns

Use the platform coverage and update/offline flows in `quickstart.md` for final acceptance. No
additional implementation work is identified outside the two user stories.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No prerequisites; run the deployment syntax-check update first.
- **Foundational (Phase 2)**: Depends on Setup; T002 and T003 can run in parallel.
- **User Story 1 (Phase 3)**: Depends on the foundational worker cache and startup check.
- **User Story 2 (Phase 4)**: Follows User Story 1 because reconnect/retry behavior must integrate with its update-ready prompt; T007 and T008 can run in parallel after the User Story 1 prompt and activation flow are complete.
- **Polish (Phase 5)**: Run the documented manual acceptance flows after both stories are complete.

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Phase 2; delivers the update prompt and user choices.
- **User Story 2 (P1)**: Depends on User Story 1's prompt and activation behavior for end-to-end retry, offline, and data-preservation flows.

### Parallel Opportunities

- T002 (`sw.js`) and T003 (`app.js`) can run in parallel after T001.
- T004 (`index.html`) and T005 (`sw.js`) can run in parallel after Phase 2; T006 integrates both.
- T007 (`app.js`) and T008 (`sw.js`) can run in parallel after User Story 1.

---

## Parallel Example: User Story 1

```text
Task: T004 Add the update prompt in index.html
Task: T005 Add the accepted-update message handler in sw.js
```

Complete T006 after both tasks to connect the prompt to the worker lifecycle.

## Parallel Example: User Story 2

```text
Task: T007 Add reconnect and foreground update checks in app.js
Task: T008 Scope post-activation cache cleanup in sw.js
```

---

## Implementation Strategy

### MVP First (User Story 1)

1. Complete Setup and Foundational phases.
2. Complete User Story 1 and validate the prompt, immediate update, and deferral flows independently.
3. Deliver the update-choice experience without requiring users to reinstall the app.

### Incremental Delivery

1. Add User Story 1 to deliver the update-ready prompt and user-controlled activation.
2. Add User Story 2 to complete reconnect checks, retry, offline continuity, and safe cache cleanup.
3. Run the `quickstart.md` platform, offline, failed-update, and saved-data scenarios.
