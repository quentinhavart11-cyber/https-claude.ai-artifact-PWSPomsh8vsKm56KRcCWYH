const CV = "ho-v1.2.0";
const ASSETS = ["./", "./index.html", "./manifest.json", "./icon-192.png", "./icon-512.png", "./apple-touch-icon.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CV).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()).catch(() => {}));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CV).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  if (e.request.mode === "navigate") {
    e.respondWith(
      fetch(e.request).then(res => {
        try { const cp = res.clone(); caches.open(CV).then(c => c.put("./index.html", cp)); } catch (_) {}
        return res;
      }).catch(() => caches.match("./index.html").then(r => r || caches.match(e.request)))
    );
    return;
  }
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request).then(res => {
      try { const cp = res.clone(); caches.open(CV).then(c => c.put(e.request, cp)); } catch (_) {}
      return res;
    }).catch(() => caches.match("./index.html")))
  );
});
