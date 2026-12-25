# Research: Automatic Home-Screen App Updates

## Decision 1: Use the existing service worker lifecycle for update delivery

**Decision**: Retain the existing service worker registration and use the browser's standard
update mechanism, with explicit update checks when an installed app starts online, when
connectivity returns, and hourly during a long-running foreground session. Stamp the deployed
worker with the GitHub Pages deployment revision so changes to app files also change the worker
script that browsers compare. Show the user a prompt only after the replacement worker and its
required assets are ready. Do not add a server, build service, or dependency.

**Rationale**: The project is a static HTTPS site with a service worker already registered by
`app.js`. The Service Worker API exposes `ServiceWorkerRegistration.update()` to fetch and
compare the worker script. Embedding the deployment revision in the published worker makes
each Pages deployment detectable even when `sw.js` source itself did not change. The existing
GitHub Pages deployment makes the updated worker and assets available at the same URLs.

**Alternatives considered**:

- Add a backend or remote version API: unnecessary for a static site whose deployment already
  publishes the assets.
- Require users to reinstall or manually download updates: conflicts with the feature
  requirements.
- Rely only on periodic browser update checks: leaves update timing more dependent on browser
  scheduling than an online check when the user opens or reconnects to the app.
- Check only at app launch: may leave a long-running session unaware of an update that was
  published after launch. The hourly foreground interval follows web.dev's recommendation for
  apps expected to remain open without navigation.

## Decision 2: Apply updates according to the user's choice

**Decision**: Keep the replacement worker waiting after installation. If the user chooses
“Update now”, activate it immediately and reload the app. If the user chooses “Later” or
dismisses the prompt, leave the current session uninterrupted; the waiting worker follows the
normal lifecycle after current clients close, so the update is available on the next app launch.
Stage new static assets separately from the active version, and remove only obsolete caches
owned by this app after activation.

**Rationale**: The Service Worker lifecycle installs a changed worker alongside the active
worker and normally waits for existing clients to close before activation. The standard
`skipWaiting()` mechanism can be triggered in response to a user action for immediate
activation. If installation fails, the new worker is discarded and the active worker remains
in service. Version-specific caches keep the old worker's assets available during this process.
Cache cleanup must be scoped to this app because multiple GitHub Pages projects can share an
origin.

**Alternatives considered**:

- Activate immediately without user confirmation: conflicts with the requested user choice and
  can interrupt a user's current work.
- Never offer immediate activation: does not honor a user's explicit choice to update now.
- Reuse one cache for both active and candidate versions: could overwrite assets still needed
  by the active worker before the replacement is ready.
- Delete every cache on the origin: could remove data belonging to other sites hosted on the
  same origin.

## Decision 3: Preserve offline functionality and local tournament data

**Decision**: Keep the current static app-shell assets available offline, retain the active
version if a download or installation fails, and leave tournament storage untouched during
worker activation and cache cleanup.

**Rationale**: The app's core calculator behavior is required to work offline by the project
constitution. Existing tournament records are stored separately in `localStorage`; app asset
updates must not clear or migrate this data as part of the worker lifecycle.

**Alternatives considered**:

- Require network connectivity to launch or use the app: conflicts with the offline-first
  requirement.
- Clear all browser storage when updating: would discard tournament data and possibly other
  sites' caches.

## Platform and verification notes

- Service workers require a secure context; the deployed GitHub Pages site is HTTPS. Local
  development can use a secure local origin supported by browsers.
- Browser update scheduling and installation UI vary by platform. The product behavior should
  rely on standard service-worker lifecycle guarantees and be manually verified on each target
  installation class rather than promising immediate background delivery while the app is
  closed.
- Preserve relative worker and asset URLs so deployment continues to work under the repository's
  GitHub Pages project path.
- Update-check and registration failures should leave the installed version usable and be
  reported through non-blocking diagnostics; they must not produce a false success or an
  update-ready prompt.

## Sources

- MDN, `ServiceWorkerRegistration.update()`: https://developer.mozilla.org/en-US/docs/Web/API/ServiceWorkerRegistration/update
- web.dev, Service worker lifecycle, including update checks, waiting, failed installation, and versioned caches: https://web.dev/articles/service-worker-lifecycle
- Chrome Developers, Workbox service worker lifecycle overview: https://developer.chrome.com/docs/workbox/service-worker-lifecycle
