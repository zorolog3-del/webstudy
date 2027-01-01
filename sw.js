const CACHE_NAME = "hns-re2sd-shell-v11";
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

  // Never intercept PDFs or mobile PDF.js files on desktop
  const p = url.pathname.toLowerCase();
  if (p.endsWith(".pdf") || p.endsWith("pdf_mobile.js") || p.endsWith("pdf.min.js") || p.endsWith("pdf.worker.min.js")) return;

  // Network-first for app shell so updates arrive right away, fallback to cache offline
  event.respondWith(
    fetch(req)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE_NAME).then((c) => c.put(req, copy));
        return res;
      })
      .catch(() => caches.match(req))
  );
});
