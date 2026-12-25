# Quickstart: Validate Automatic App Updates

See the [installed-app update contract](./contracts/installed-app-update.md) for expected
browser-facing behavior.

## Prerequisites

- The site is deployed over HTTPS to GitHub Pages.
- An installation-capable browser on each target platform is available.
- The test app has a way to distinguish the currently published version, such as a temporary
  test-only label that can be changed between deployments.
- A disposable tournament record can be created for the data-preservation check.

## Automated checks

From the repository root, run syntax checks for the application and service worker, then run
the existing test suite:

```sh
node --check app.js
node --check sw.js
node --test tests/lineup-generator.test.js
```

Expected result: both JavaScript files pass syntax validation and the existing lineup-generator
tests pass. Validate update installation, offline fallback, failed downloads, and saved-data
preservation using the installed-app flows below.

## Installed-app update flow

1. Deploy version A to GitHub Pages and install the site as an app in a supported browser.
2. Open the installed app online and confirm version A is shown.
3. Create a tournament record and confirm it is visible.
4. Deploy version B with a changed test-only version label. The deployment must also change
   the worker's embedded build version even if the worker source did not otherwise change.
5. With the app online, open it or restore its network connection. Wait until version B is
   ready and confirm the app offers “Update now” and “Later”.
6. Choose “Later” and confirm version A remains usable for the current session. Close and reopen
   the app; confirm version B appears.
7. Confirm the tournament record from step 3 remains unchanged.

## Update-now and long-running-session flows

1. Deploy a newer version while the app is open and online.
2. Wait up to an hour for the scheduled foreground update check and confirm the update prompt
   appears without interrupting current use.
3. Choose “Update now”. Confirm the app reloads immediately into the updated version and the
   saved tournament record remains unchanged. Confirm the prompt warned that the reload may
   discard unsaved changes.
4. Repeat and choose “Later” (or dismiss the prompt). Confirm the current session continues and
   the update is applied on the next app launch.

## Offline and failed-update flows

1. After version A is installed and cached, disable network access and reopen the app. Confirm
   core calculator features and saved tournament data remain available.
2. With a newer version available, interrupt or block its asset download during installation.
   Confirm the previous working version remains available and no incomplete version is shown.
3. Restore network access and use the app again. Confirm it retries, offers the update only
   after it is ready, and serves the new version after the user chooses “Update now” or opens
   the app again after choosing “Later”.
4. Launch with no newer deployment available. Confirm the current version works without an
   update prompt.

## Platform coverage

Repeat the installed-app flow on representative supported installation classes: iOS/iPadOS,
Android, and desktop browsers that offer app installation. Record any browser-specific
installation or lifecycle limitation; do not treat a regular browser tab as an installed-app
test.
