/* ==========================================================
   Smart Finance Dashboard — Service Worker
   Caches the static app shell for fast loads and basic offline
   access to the UI. API requests always go to the network — this
   app now needs a live backend for real data, so we don't try to
   fake offline transactions.
   ========================================================== */

const CACHE_NAME = "smart-finance-shell-v4";

const urlsToCache = [
  "./",
  "./index.html",
  "./login.html",
  "./register.html",
  "./style.css",
  "./manifest.json",
  "./frontend/js/api.js",
  "./frontend/js/ui.js",
  "./frontend/js/app.js",
  "./frontend/js/login.js",
  "./frontend/js/register.js",
  "./frontend/js/config.js",
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(urlsToCache))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const { request } = event;
  if (request.method !== "GET") return;

  // Never cache API calls — they need live, authenticated data
  if (request.url.includes("/api/")) return;

  event.respondWith(
    caches.match(request).then(cached => {
      if (cached) return cached;
      return fetch(request).then(response => {
        if (response && response.status === 200) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(request, clone));
        }
        return response;
      }).catch(() => {
        if (request.mode === "navigate") return caches.match("./login.html");
      });
    })
  );
});
