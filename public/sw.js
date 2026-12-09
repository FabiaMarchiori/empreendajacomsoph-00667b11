const SHELL_CACHE_PREFIX = "empreendaja-shell-";
const SHELL_CACHE = `${SHELL_CACHE_PREFIX}v2`;
const MANIFEST = "/manifest.webmanifest";
const APP_SHELL = [
  "/",
  MANIFEST,
  "/favicon.ico",
  "/favicon-16.png",
  "/favicon-32.png",
  "/favicon-48.png",
  "/favicon-64.png",
  "/apple-touch-icon.png?v=2",
  "/pwa-192.png",
  "/pwa-512.png",
  "/pwa-maskable-512.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) => cache.addAll(APP_SHELL.map((url) => new Request(url, { cache: "reload" }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith(SHELL_CACHE_PREFIX) && key !== SHELL_CACHE)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(fetch(request).catch(() => caches.match("/", { cacheName: SHELL_CACHE })));
    return;
  }

  if (url.pathname === MANIFEST) {
    event.respondWith(
      caches.open(SHELL_CACHE).then(async (cache) => {
        try {
          const response = await fetch(request, { cache: "no-cache" });
          if (response.ok) {
            await cache.put(MANIFEST, response.clone()).catch(() => {});
            return response;
          }
          return (await cache.match(MANIFEST)) ?? response;
        } catch {
          return (await cache.match(MANIFEST)) ?? Response.error();
        }
      })
    );
    return;
  }

  if (APP_SHELL.includes(url.pathname + url.search)) {
    event.respondWith(
      caches.match(request, { cacheName: SHELL_CACHE }).then((cached) => cached ?? fetch(request))
    );
  }
});
