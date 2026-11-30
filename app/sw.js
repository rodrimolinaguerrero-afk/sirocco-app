/* App de restaurante · funciona sin conexión y se actualiza sola */
const CACHE = "{{SITIO}}-v{{VERSION}}";
const FILES = ["./", "./index.html", "./manifest.json", "./css/app.css?v=1", "./js/data.js?v=1", "./js/app.js?v=1", "./img/icon-192.png"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== CACHE).map((x) => caches.delete(x))))); self.clients.claim(); });
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin && !url.host.includes("fonts.g")) return; // la nube (Firebase) va siempre directa
  // La página: primero internet (para ver siempre la última versión), si no hay, la guardada
  if (e.request.mode === "navigate") {
    e.respondWith(fetch(e.request).then((r) => { const c = r.clone(); caches.open(CACHE).then((x) => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request).then((r) => r || caches.match("./index.html"))));
    return;
  }
  e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request).then((res) => {
    if (res.ok && (url.origin === location.origin || url.host.includes("fonts.g"))) { const c = res.clone(); caches.open(CACHE).then((x) => x.put(e.request, c)); }
    return res;
  })));
});
