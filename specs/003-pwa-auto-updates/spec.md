# Feature Specification: Automatic Home-Screen App Updates

**Feature Branch**: `003-pwa-auto-updates`

**Created**: 2026-12-25

**Status**: Draft

**Input**: User description: "let the apps saved to homescreen from the github pages site receive auto updates when they are available."

## Clarifications

### Session 2026-12-25

- Q: Which device types should the auto-update feature support for apps installed from the home screen? → A: All platforms that support installing the site as an app, including desktop browsers.
- Q: When users accept an available update, should the app restart immediately to apply it, or wait until the current session ends? → A: “Update now” applies immediately and reloads; “Later” defers until the next app launch.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Receive Published Updates Automatically (Priority: P1)

A user who installed the site as an app gets the latest published version without having to
remove and reinstall the app, manually download an update, or clear stored site data.

**Why this priority**: Users need current features and fixes in the installed app without losing
the convenience of launching it from their home screen.

**Independent Test**: Install the site as an app on a supported platform, publish a newer
version, and open the installed app while online. Verify that it offers the ready update and
applies it when the user chooses “Update now”, without reinstallation or manual download.

**Acceptance Scenarios**:

1. **Given** a newer version has been completely received and is ready to apply, **When** the
   user is using the installed app, **Then** the app offers a non-blocking “Update now” and
   “Later” prompt without requiring reinstallation or a manual download.
2. **Given** the update prompt is displayed, **When** the user chooses “Update now”, **Then**
   the app applies the update immediately, reloads, and makes the new version available.
3. **Given** the update prompt is displayed, **When** the user chooses “Later” or dismisses it,
   **Then** the current session continues without interruption and the update is applied on the
   next app launch.
4. **Given** the app was opened while offline and an update is available, **When** the device
   reconnects and the update is received, **Then** the app offers the update automatically.

---

### User Story 2 - Continue Using the App and Saved Data (Priority: P1)

A user can continue using the last working installed app version when offline or when an update
cannot be received, and keeps their saved tournament data through successful updates.

**Why this priority**: The calculator must remain dependable offline, and installed updates must
not erase the user's locally saved tournament information.

**Independent Test**: Use the installed app offline, then update it after reconnecting. Verify
that core calculator features remain available offline and that saved data remains unchanged.

**Acceptance Scenarios**:

1. **Given** the device has no internet connection, **When** the user opens the installed app,
   **Then** the last working version remains available for core calculator use.
2. **Given** an update download fails or is interrupted, **When** the user opens the app again
   with an internet connection, **Then** the prior working version remains usable and the app
   retries receiving the update automatically.
3. **Given** an update is successfully applied, **When** the user views tournament data saved
   before the update, **Then** the saved data and settings remain available and unchanged.

### Edge Cases

- The device is offline when the update is published: keep the installed version usable and
  receive the update after connectivity returns and the app is used again.
- An update download is interrupted or unavailable: do not replace the working version with an
  incomplete or unusable update; retry automatically when online.
- An update becomes available while a user is entering or viewing tournament information:
  show the non-blocking prompt without interrupting the activity; choosing “Later” keeps the
  session running.
- The user chooses “Update now” with unsaved information on screen: make clear that the app
  will reload and may discard unsaved changes before applying the update.
- The user has saved data on the device: updating the app must not reset or discard that data.
- The user dismisses the update prompt: treat this as choosing “Later”; do not interrupt the
  current session, and apply the update on the next app launch.
- The site has no newer published version: continue using the current version without prompting
  the user to update.
- The user has not installed the site as an app: this feature does not change how they access the
  site in a regular browser.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: An app installed from the GitHub Pages site MUST automatically check for
  a newer published version when opened while online.
- **FR-002**: The app MUST automatically receive an available published update without requiring
  the user to reinstall the app, manually download an update, or clear stored site data.
- **FR-003**: When a complete update is ready to apply, the app MUST offer the user a
  non-blocking prompt with the choices “Update now” and “Later”.
- **FR-004**: The update prompt MUST clearly state that choosing “Update now” reloads the app
  and may discard unsaved changes.
- **FR-005**: When the user chooses “Update now”, the app MUST apply the update immediately and
  reload to the updated version.
- **FR-006**: When the user chooses “Later” or dismisses the prompt, the app MUST keep the
  current session uninterrupted and apply the update on the next app launch.
- **FR-007**: If an update is available while the app is offline, the app MUST remain usable with
  its last working version and automatically receive the update after connectivity returns and
  the app is used online; it MUST then offer the user the update.
- **FR-008**: If receiving an update fails or is interrupted, the app MUST retain the last
  working version and retry automatically on a subsequent online use.
- **FR-009**: Updating the app MUST preserve tournament records and settings saved on the
  device.
- **FR-010**: The app MUST continue to support core calculator features offline before and after
  an update.
- **FR-011**: The app MUST NOT show an update prompt when no newer published version is ready.
- **FR-012**: This feature MUST cover installations of this site's GitHub Pages deployment on
  every platform that supports installing the site as an app, including desktop browsers;
  separately distributed native applications and unrelated websites are out of scope.

### Key Entities *(include if feature involves data)*

- **Installed app version**: The version currently available to a user from an installed copy of
  the site, including a working version retained for offline use.
- **Published update**: A newer version made available to users through the site's deployment.
- **Saved tournament data**: Tournament records and settings stored on the user's device and
  retained across app updates.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: In all tested online update flows on supported platforms, users can apply an
  available update by choosing “Update now” without reinstallation, manual download, or clearing
  stored data.
- **SC-002**: In all tested offline flows, users can open the installed app and complete core
  calculator tasks using the last working version.
- **SC-003**: In all tested successful update flows, 100% of saved tournament records and
  settings remain available and unchanged after the update.
- **SC-004**: In all tested update flows, choosing “Update now” applies the update immediately;
  choosing “Later” or dismissing the prompt does not interrupt the current session and applies
  the update on the next app launch.
- **SC-005**: In all tested interrupted-update flows, the prior working version remains
  available and the app retries the update on a subsequent online use.

## Assumptions

- "Apps saved to homescreen" refers to this website installed as an app from any browser and
  platform that supports app installation, including desktop browsers; it does not refer to a
  separately distributed native application.
- A newer version is available only after it has been successfully published to the GitHub Pages
  site.
- An internet connection is required to discover and receive a new version; existing core
  calculator features must remain usable offline.
- An update may wait until the user's current app session ends to avoid interrupting data entry
  or other active use when the user chooses “Later” or dismisses the prompt.
- The update prompt appears only after the new version and its required app files are ready to
  apply; “Update now” makes the reload explicit, while “Later” defers to the next app launch.
- Tournament data and settings are stored locally and must remain intact when app files are
  updated.
