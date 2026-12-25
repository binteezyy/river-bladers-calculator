# Implementation Plan: Automatic Home-Screen App Updates

**Branch**: `003-pwa-auto-updates` | **Date**: 2026-12-25 | **Spec**: [spec.md](./spec.md)

## Summary

Enable installed copies of the GitHub Pages app to receive published updates automatically
while letting users choose when to restart for an update. Reuse the existing service worker and
Cache Storage: check for updates when the app opens, returns online, or remains in a
long-running foreground session (hourly); install new static assets into a separate versioned
cache; prompt when the candidate is ready; activate immediately only after “Update now”; and
remove only obsolete caches belonging to this app. Choosing “Later” preserves the current
session and applies the update on the next app launch. Keep offline use, failed downloads,
prompt behavior, and saved-data preservation in the verification plan.
Stamp each deployed worker with the GitHub Pages deployment revision so app-only changes also
produce a detectable worker update.

## Technical Context

**Language/Version**: Browser JavaScript; Node.js 22 for the existing test and deployment checks

**Primary Dependencies**: Native Service Worker and Cache Storage browser APIs; GitHub Pages
static hosting; no new dependencies

**Storage**: Cache Storage for the static app shell; existing `localStorage` for tournament data

**Testing**: `node --check app.js`, `node --check sw.js`, the existing Node test suite, and
manual HTTPS testing of installed apps on supported mobile and desktop browsers

**Target Platform**: HTTPS browsers that support service workers and installing the site as an
app, including iOS/iPadOS, Android, and desktop browser installations

**Project Type**: Static browser application / installable web app

**Performance Goals**: Update checks MUST NOT block initial calculator use; no new quantitative
startup or download target is required

**Constraints**: Core calculator use remains offline-capable; “Update now” explicitly reloads
the app and “Later” does not interrupt current use; updates are served under the GitHub Pages
project path; app updates do not modify local tournament data; avoid new dependencies, services,
and databases

**Scale/Scope**: One static site and its installed copies; user data remains on each device; no
server-side state or user accounts

## Constitution Check

| Principle | Gate | Plan assessment |
|---|---|---|
| I. Side-Project Simplicity | Pass | Extend the existing worker and static asset cache; no framework, service, or package is needed. |
| II. Minimal, Risk-Based Testing | Pass | Use syntax checks, the existing test suite, and manual install, offline, and update-flow validation without adding test infrastructure. |
| III. Secret and Sensitive Information Protection | Pass | No credentials or user data are sent to a new service; tournament data remains local. |
| IV. Offline-First iOS Availability | Pass | Keep the last working version available offline; apply immediately only after “Update now”, and keep “Later” non-disruptive. |
| V. No Database Requirement | Pass | Use the existing browser cache for app assets and existing local storage for tournament state. |

**Gate result**: Pass. No constitution violations or unresolved product clarifications.

## Project Structure

### Documentation (this feature)

```text
specs/003-pwa-auto-updates/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── installed-app-update.md
├── checklists/
│   └── requirements.md
└── spec.md
```

### Source Code (repository root)

```text
index.html
app.js
sw.js
manifest.webmanifest
tests/
└── lineup-generator.test.js
.github/
└── workflows/
    └── deploy-pages.yml
```

**Structure Decision**: Keep the app in its existing single-project layout. Update
`index.html`, `app.js`, and `sw.js` in place; stamp the deployment revision into the worker in
the existing Pages workflow. Reuse the current Node test suite and document installed-browser
acceptance flows in `quickstart.md`.

## Complexity Tracking

No constitution violations; no complexity exceptions are required.
