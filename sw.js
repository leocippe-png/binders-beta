// Binders · uso senza rete: i file dell'app vengono dalla cache, poi si aggiornano in sottofondo
const CACHE = "binders-0.5.1";
const FILES = ["./", "index.html", "store.js", "templates.js", "catalog.js", "importa.js", "flags.js", "firebase-config.js", "manifest.webmanifest", "icon.svg", "info.js", "qrcode.js", "firebase-app-compat.js", "firebase-auth-compat.js", "firebase-firestore-compat.js", "fonts.css", "bricolage.woff2", "inter-400.woff2", "inter-500.woff2", "inter-600.woff2", "inter-700.woff2", "jbmono-400.woff2", "newsreader-italic.woff2"];
// all'installazione si scaricano sempre i file freschi (senza la cache del browser), così le versioni non si mescolano
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith(caches.match(e.request).then(hit => {
    const net = fetch(e.request).then(r => { if (r.ok) caches.open(CACHE).then(c => c.put(e.request, r.clone())); return r; }).catch(() => hit);
    return hit || net;
  }));
});
