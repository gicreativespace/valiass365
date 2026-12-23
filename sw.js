const CACHE_NAME = "valiass-365-v5";

const REQUIRED_ASSETS = [
  "./",
  "./index.html",
  "./style.css",
  "./app.js",
  "./manifest.json",
  "./assets/icon-512.png",
  "./assets/valiass-logo.png",
  "./assets/suri.png",
  "./assets/subbu.png",
  "./assets/suri-subbu.png"
];

const OPTIONAL_DATA_FILES = [
  "./data/q1.json",
  "./data/q2.json",
  "./data/q3.json",
  "./data/q4.json"
];

// 1. Install: Cache core app files + any available quarterly JSON files
self.addEventListener("install", function(event) {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(async function(cache) {
      await cache.addAll(REQUIRED_ASSETS);
      for (let i = 0; i < OPTIONAL_DATA_FILES.length; i++) {
        try {
          const response = await fetch(OPTIONAL_DATA_FILES[i]);
          if (response.ok) {
            await cache.put(OPTIONAL_DATA_FILES[i], response);
          }
        } catch (err) {
          // Safely skip quarterly files not created yet
        }
      }
    })
  );
});

// 2. Activate: Remove old cache versions automatically
self.addEventListener("activate", function(event) {
  event.waitUntil(
    caches.keys().then(function(keys) {
      return Promise.all(
        keys.map(function(key) {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// 3. Fetch: Serve 100% offline-first, and cache online portrait images automatically
self.addEventListener("fetch", function(event) {
  event.respondWith(
    caches.match(event.request).then(function(cachedResponse) {
      if (cachedResponse) {
        return cachedResponse;
      }
      return fetch(event.request)
        .then(function(networkResponse) {
          if (
            networkResponse &&
            networkResponse.status === 200 &&
            event.request.method === "GET"
          ) {
            const responseClone = networkResponse.clone();
            caches.open(CACHE_NAME).then(function(cache) {
              cache.put(event.request, responseClone);
            });
          }
          return networkResponse;
        })
        .catch(function() {
          return cachedResponse;
        });
    })
  );
});
