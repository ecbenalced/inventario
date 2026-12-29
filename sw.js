// Guarda la app y el catálogo en el celular para que abra sin internet.
const CACHE = "inventario-v2";
const BASE = ["./", "index.html", "catalogo.json", "manifest.json", "icon.svg"];
const ZXING = "https://cdn.jsdelivr.net/npm/@zxing/library@0.21/umd/index.min.js";

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET") return;
  const propio = url.origin === location.origin;
  if (!propio && e.request.url !== ZXING) return;   // Supabase y otros: siempre a la red
  // Red primero (para recibir cambios), y si no hay internet, lo guardado.
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok) { const copia = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copia)); }
      return r;
    }).catch(() => caches.match(e.request, {ignoreSearch: true}).then(r => r || caches.match("index.html")))
  );
});
