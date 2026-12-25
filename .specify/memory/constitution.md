<!--
Sync Impact Report:
- Version change: template/unversioned -> 1.0.0
- Modified principles: none (initial constitution)
- Added sections: Core Principles; Constraints and Scope; Development Workflow; Governance
- Removed sections: none
- Follow-up TODOs: RATIFICATION_DATE is unknown and is recorded as a TODO.
-->

# river-bladers-calculator Constitution

## Core Principles

### I. Side-Project Simplicity

Implementation MUST remain appropriately simple for a small side project. Prefer existing
project conventions and the smallest complete solution over speculative abstractions,
frameworks, or infrastructure. Every new dependency or architectural layer MUST have a clear,
current benefit.

### II. Minimal, Risk-Based Testing

Heavy testing is not required. Changes MUST be validated with the smallest set of tests or checks
that directly cover the behavior changed and important failure cases. Tests MUST be added for
non-trivial logic or fixes only when they reduce meaningful risk.

### III. Secret and Sensitive Information Protection

No passwords, API keys, tokens, personal data, credentials, or other sensitive information MUST
be committed to the repository or pushed to its remote. Configuration MUST use documented,
non-secret placeholders and local or platform-provided secret mechanisms. Security reviews MUST
focus on accidental disclosure in source, fixtures, logs, builds, and documentation.

### IV. Offline-First iOS Availability

The application MUST be usable in iOS offline mode for all core calculator features. Network
availability MUST NOT be required for local calculations or normal use of already available
application data. Remote services MAY be used only for optional enhancements that do not prevent
core functionality from working offline.

### V. No Database Requirement

The project MUST NOT require a database unless a future approved amendment establishes a
material need. Local state MUST use the simplest appropriate platform storage or in-memory
representation available to the implementation. Temporary, cache, and persisted data MUST avoid
storing sensitive information.

## Constraints and Scope

- The project MUST remain a side-project-scale implementation: no database-backed services,
  distributed infrastructure, or other operationally heavy components are required.
- iOS compatibility MUST include offline behavior for core features.
- Secrets, credentials, personal data, and sensitive application data MUST NOT be included in
  source control, build artifacts, fixtures, logs, or documentation.
- External dependencies SHOULD be avoided unless they provide a clear benefit that outweighs
  their maintenance and offline-support costs.

## Development Workflow

- Before implementation, contributors MUST identify the direct scope and the smallest
  verification appropriate to the change.
- Pull requests and reviews MUST verify that no sensitive information is introduced and that
  offline iOS core functionality remains available.
- Validation SHOULD favor targeted checks over broad or expensive test suites.
- Any amendment to a database requirement, sensitive-data policy, or offline iOS requirement
  MUST include the rationale and migration or compatibility impact.

## Governance

This constitution supersedes conflicting project conventions. Project maintainers may amend it
by documenting the proposed change, approving it, updating this document, and applying a
semantic-version bump.

- A MAJOR bump is required for backward-incompatible governance or principle removals.
- A MINOR bump is required for new principles or materially expanded requirements.
- A PATCH bump is required for clarifications, corrections, or non-semantic wording changes.
- Compliance MUST be reviewed for changes that affect project scope, sensitive data handling,
  testing expectations, offline availability, or data storage.

**Version**: 1.0.0 | **Ratified**: TODO(RATIFICATION_DATE): set the original adoption date | **Last Amended**: 2026-12-25
