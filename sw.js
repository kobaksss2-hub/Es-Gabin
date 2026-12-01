const CACHE_NAME = "es-gabin-netlify-v1";
const ASSETS_TO_CACHE = [
  "./",
  "./index.html",
  "./pesan.html",
  "./manifest.json?v=1",
  "./qris.jpg",
  "./icon-192.png",
  "./icon-512.png",
  "./assets/base.css",
  "./assets/home.css",
  "./assets/pesan.css",
  "./assets/gabin.js",
  "./assets/pesan.js"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS_TO_CACHE))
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
  const url = new URL(event.request.url);

  // Data kuota & pesanan dari Google Apps Script selalu ambil terbaru dari internet
  if (url.hostname.includes("script.google.com") || url.hostname.includes("googleusercontent.com")) {
    event.respondWith(fetch(event.request));
    return;
  }

  // Untuk halaman web: utamakan versi terbaru online, pakai cadangan jika sinyal lemah
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
