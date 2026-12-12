const FILES = ["./","index.html","style.css","taals.js","sounds.js","audio.js","app.js","manifest.json","icon.svg","icon-192.png","icon-512.png"];
self.addEventListener("install", e => e.waitUntil(caches.open("tabla-v2").then(c => c.addAll(FILES))));
// પહેલા network, ન મળે તો cache (offline)
self.addEventListener("fetch", e => e.respondWith(
 fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); caches.open("tabla-v2").then(c => c.put(e.request, copy)); } return r; })
 .catch(() => caches.match(e.request))));
