# Data Model: Automatic Home-Screen App Updates

This feature adds no server-side records or database. It updates the static assets and cache
lifecycle already used by the browser-installed app.

## Entities

### Installed app version

The version of the site currently available to a user through an installed app.

| Attribute | Description |
|---|---|
| Versioned asset cache | A cache containing the complete static asset set for one app version. |
| Worker state | Whether the worker for this version is installing, waiting, active, or discarded after a failed installation. |
| Update choice | Whether the user has chosen “Update now” or “Later” for a ready candidate. |

**Lifecycle**:

1. The currently active version serves the app, including when offline.
2. When a newer worker is found, it installs into a separate versioned asset cache.
3. If installation fails, the candidate version is discarded and the current version remains
   active.
4. If installation succeeds, the candidate waits while clients of the active worker remain
   open and the user is offered “Update now” or “Later”.
5. “Update now” activates the candidate immediately and reloads the app. “Later” keeps the
   current session running; after clients close, the candidate activates for the next app launch.
6. After activation, obsolete app-owned caches may be removed. Caches belonging to another site
   on the same origin must not be removed.

### Published update

A newer app version successfully deployed to GitHub Pages.

| Attribute | Description |
|---|---|
| Worker script | The published script whose changed contents allow the browser to detect a new worker version. |
| Build version marker | The GitHub Pages deployment revision embedded in the published worker and used to distinguish app cache versions. |
| App shell assets | The HTML, JavaScript, manifest, and icons needed for the installed app. |

The update is eligible for installation only when its required app shell assets can be fetched.
The update is checked when the app opens online, after connectivity returns, and hourly while
the app remains in a long-running foreground session.

### Saved tournament data

Tournament records and settings persisted on the user's device, independently of cached app
files.

| Attribute | Description |
|---|---|
| Existing local state | Data read and written by the current application. |

Worker installation, activation, and obsolete app-cache cleanup MUST NOT clear or alter this
state.

## Relationships

- A published update creates a candidate installed-app version.
- An installed app uses one active version at a time; an update-ready candidate awaits the
  user's choice and then activates immediately or at the next app launch.
- Saved tournament data is associated with the device/app origin, not with an individual
  versioned asset cache, and survives transitions between versions.
