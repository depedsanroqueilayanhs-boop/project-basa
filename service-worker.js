
const CACHE_NAME = "project-basa-offline-v4";

const APP_FILES = [
  "./",
  "./index.html",
  "./manifest.json",
  "./PROJECT_BASA_FINAL_CHOICES_WRAP_FIXED.html",
  "./PROJECT_BASA_KOMPETENSI_G9_TERM2_FOLDER_SIBLING_PREVIEW.html",
  "./PROJECT_BASA_TERM3_GRADE9_FOLDER_ONLY_ADD.html"
];

// INSTALL: Cache all required files for offline use
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_FILES))
      .then(() => self.skipWaiting())
  );
});

// ACTIVATE: Remove old PROJECT BASA caches
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) =>
            key.startsWith("project-basa-") &&
            key !== CACHE_NAME
          )
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

// FETCH: Network first, cache fallback for offline use
self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);

  if (
    request.method !== "GET" ||
    url.origin !== self.location.origin
  ) {
    return;
  }

  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response && response.status === 200) {
          const responseCopy = response.clone();

          caches.open(CACHE_NAME).then((cache) => {
            cache.put(request, responseCopy);
          });
        }

        return response;
      })
      .catch(() =>
        caches.match(request).then((cachedResponse) => {
          if (cachedResponse) {
            return cachedResponse;
          }

          if (request.mode === "navigate") {
            return caches.match("./index.html");
          }

          return new Response("Hindi available offline.", {
            status: 503,
            headers: {
              "Content-Type": "text/plain; charset=utf-8"
            }
          });
        })
      )
  );
});

// CHECK FOR SERVICE WORKER UPDATE
self.addEventListener("message", (event) => {
  if (event.data === "SKIP_WAITING") {
    self.skipWaiting();
  }
});
