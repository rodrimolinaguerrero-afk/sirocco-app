/* Sirocco · funciona sin conexión y se actualiza sola */
const CACHE = "sirocco-v13";
const FILES = ["./", "./index.html", "./manifest.json", "./css/app.css?v=2", "./js/data.js?v=7", "./js/app.js?v=6",
  "./img/logo-light.png", "./img/logo-dark.png", "./img/terraza.jpg", "./img/azulejo.jpg", "./img/paella.jpg", "./img/pulpo.jpg",
  "./img/burrata.jpg", "./img/calamar.jpg", "./img/ilu-entrantes.png", "./img/ilu-pasta.png", "./img/ilu-pescado.png", "./img/ilu-postre.png",
  "./img/icon-192.png", "./img/icon-512.png", "./panel.html", "./css/panel.css?v=8", "./js/panel.js?v=11"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== CACHE).map((x) => caches.delete(x))))); self.clients.claim(); });
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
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
