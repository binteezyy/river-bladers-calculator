# Installed-App Update Contract

This is the browser-facing behavior contract for the installed site. The feature exposes no
server API; the user controls when a ready update is applied.

## Preconditions

- The user installed this site's GitHub Pages deployment as an app in a browser that supports
  service workers and app installation.
- The site is served securely over HTTPS.

## Update behavior

| Condition | Required behavior |
|---|---|
| The app opens while online | Check whether a newer published app version is available without blocking core app use; show a prompt only after the update is ready. |
| Connectivity returns while the app is open | Check for an update; if unavailable, keep the current version usable. |
| The app remains open during a long-running online session | Check hourly for a published update without interrupting the current session. |
| A complete update is ready | Offer a non-blocking “Update now” and “Later” prompt; explain that “Update now” reloads the app and may discard unsaved changes. |
| The user chooses “Update now” | Activate the ready version immediately and reload the app. |
| The user chooses “Later” or dismisses the prompt | Keep the current session uninterrupted; apply the update on the next app launch. |
| An update download or installation fails | Keep serving the last working version and retry during a later online use. |
| The app is offline | Serve the last working cached version and preserve core calculator functionality. |
| A version becomes active | Preserve local tournament records and settings; remove only obsolete caches owned by this app. |
| No newer version is published | Continue without showing an update prompt. |

The browser may control exact installation UI and update scheduling. The site must not offer the
update as ready until the replacement worker and required app assets have installed successfully.
