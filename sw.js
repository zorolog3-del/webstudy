const CACHE_NAME = "hns-re2sd-shell-v9";
const SHELL_ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./data.js",
  "./app.js",
  "./atelier_ux.js",
  "./newton_hero.js",
  "./lab3d.js",
  "./periodic.js",
  "./labs_plus.js",
  "./projectile.js",
  "./analysis.js",
  "./physics_extra.js",
  "./math_extra.js",
  "./chem_games.js",
  "./study_tools.js",
  "./calculator.js",
  "./gamify.js",
  "./ambient.js",
  "./pdf_mobile.js",
  "./pdf.min.js",
  "./pdf.worker.min.js",
  "./manifest.json",
  "./icon.svg",
  "./icon-192.png",
  "./icon-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_ASSETS).catch(() => {}))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  // Network-first for app shell so updates arrive right away, fallback to cache offline
  if (!url.pathname.toLowerCase().endsWith(".pdf")) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy));
          return res;
        })
        .catch(() => caches.match(req))
    );
  }
});
