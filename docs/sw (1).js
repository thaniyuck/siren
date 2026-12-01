// Offline cache: after the first visit the viewer opens with no signal.
// The patient data is in the URL fragment, which is never part of a request,
// so nothing patient-related is ever cached or sent. Bump CACHE on each release.
const CACHE = "siren-qr-v5";
const FILES = ["./", "index.html", "app.js", "decode.js", "style.css", "icon.svg", "logo.svg", "logo-dark.svg",
  "fonts/plus-jakarta-sans-latin-wght-normal.woff2", "manifest.webmanifest"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("siren-qr-") && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

// Network first (so fixes reach phones), cache when offline.
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  // The photobooth in photobooth/ is a separate app with its own cache: leave its requests alone.
  if (event.request.method !== "GET" || url.origin !== location.origin || url.pathname.includes("/photobooth/")) return;
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        const copy = response.clone();
        caches.open(CACHE).then((c) => c.put(event.request, copy));
        return response;
      })
      .catch(() => caches.match(event.request, { ignoreSearch: true }).then((hit) => hit || caches.match("index.html"))),
  );
});
