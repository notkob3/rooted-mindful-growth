/* Rooted service worker — lets the installed app open offline.
 * Network first: always try for the newest files and keep a copy; only fall back to the
 * saved copy when offline. That way updates are never hidden behind an old cache.
 * It never touches your garden data, which lives in the browser's localStorage. */
const CACHE = "rooted-v5";
const CORE = [
  "./", "index.html", "app.html", "manifest.webmanifest",
  "css/base.css", "css/landing.css", "css/app.css",
  "js/art.js", "js/app.js", "js/views.js", "js/landing.js", "js/theme-toggle.js", "js/pwa.js", "js/notice.js",
  "privacy.html", "terms.html", "404.html",
  "assets/favicon.svg", "assets/icons/icon-192.png", "assets/icons/icon-512.png", "assets/icons/apple-touch-icon.png",
];

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).catch(() => {}));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    Promise.all([
      self.clients.claim(),
      caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))),
    ])
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || caches.match(req, { ignoreSearch: true })))
  );
});
