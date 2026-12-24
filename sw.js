/* A.U.T.M.S app service worker — shell cache, offline fallback */
var CACHE = "autms-app-v1";
var FILES = [
  "./",
  "index.html",
  "styles.css",
  "app.css",
  "app.js",
  "manifest.webmanifest",
  "images/seal-96.webp",
  "images/seal-192.webp",
  "images/seal-384.webp",
  "images/icon-192.png",
  "images/icon-512.png",
  "images/apple-touch-icon.png",
  "images/favicon-32.png",
  "fonts/playfair-display-latin-800-normal.lwhkvH_6.woff2",
  "fonts/playfair-display-latin-700-normal.CuDiGg7c.woff2",
  "fonts/playfair-display-latin-600-normal.CZLGqjJe.woff2",
  "fonts/inter-latin-400-normal.C38fXH4l.woff2",
  "fonts/inter-latin-500-normal.Cerq10X2.woff2",
  "fonts/inter-latin-600-normal.LgqL8muc.woff2",
  "fonts/inter-latin-700-normal.Yt3aPRUw.woff2"
];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;

  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req).catch(function () { return caches.match("index.html"); })
    );
    return;
  }

  e.respondWith(
    caches.match(req).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        if (res && res.status === 200 && res.type === "basic") {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copy); });
        }
        return res;
      });
    })
  );
});
