const BUILD_VERSION = "__BUILD_VERSION__";
const DEVELOPMENT_BUILD = BUILD_VERSION.startsWith("__BUILD_");
const CACHE_PREFIX = "river-bladers-pd-";
const CACHE = `${CACHE_PREFIX}${BUILD_VERSION}`;
const FILES = [
  "./",
  "./index.html",
  "./app.js",
  "./manifest.webmanifest",
  "./icon-192.png",
  "./icon-512.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) =>
      cache.addAll(FILES).catch(async (error) => {
        await caches.delete(CACHE);
        throw error;
      }),
    ).then(() => DEVELOPMENT_BUILD ? self.skipWaiting() : undefined),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim())
      .then(async () => {
        if (!DEVELOPMENT_BUILD) return;
        const clients = await self.clients.matchAll({ type: "window" });
        await Promise.all(clients.map((client) => client.navigate(client.url)));
      }),
  );
});

self.addEventListener("message", (event) => {
  if (event.data?.type === "ACTIVATE_UPDATE") {
    event.waitUntil(self.skipWaiting());
  }
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);

  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  if (DEVELOPMENT_BUILD) {
    event.respondWith(
      caches.open(CACHE).then(async (cache) => {
        try {
          const response = await fetch(request, { cache: "no-store" });
          if (response.ok) await cache.put(request, response.clone());
          return response;
        } catch (error) {
          const cachedResponse = await cache.match(request);
          if (cachedResponse) return cachedResponse;
          if (request.mode === "navigate") {
            const offlinePage = await cache.match("./index.html");
            if (offlinePage) return offlinePage;
          }
          throw error;
        }
      }),
    );
    return;
  }

  event.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const cachedResponse = await cache.match(request);
      if (cachedResponse) return cachedResponse;

      try {
        const response = await fetch(request);
        if (response.ok) await cache.put(request, response.clone());
        return response;
      } catch (error) {
        if (request.mode === "navigate") {
          const offlinePage = await cache.match("./index.html");
          if (offlinePage) return offlinePage;
        }
        throw error;
      }
    }),
  );
});
