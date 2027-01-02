// Macht die App offline startbar. Notizen selbst liegen in der IndexedDB, nie hier.
const VERSION = 'noto-ee4fcb7c4b'
const FILES = ['./', 'app.js', 'style.css', 'installieren.js', 'installieren.css', 'start.js', 'config.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-180.png']
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())))
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('noto-ee4fcb7c4b') && x !== VERSION).map(x => caches.delete(x)))).then(() => self.clients.claim())))
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url)
  if (e.request.method !== 'GET' || u.origin !== location.origin || /^\/(auth|rest|realtime|storage|post|_)/.test(u.pathname)) return
  if (e.request.mode === 'navigate') { const p = new URL(self.registration.scope).pathname; if (u.pathname !== p && u.pathname !== p + 'index.html') return; e.respondWith(caches.open(VERSION).then(c => c.match('./')).then(r => r || fetch(e.request))); return }
  e.respondWith(caches.open(VERSION).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)))
})
self.addEventListener('notificationclick', e => { e.notification.close(); const h = e.notification.data || '#/'
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(l => { if (l[0]) { l[0].postMessage({ open: h }); return l[0].focus() } return self.clients.openWindow('./' + h) })) })
