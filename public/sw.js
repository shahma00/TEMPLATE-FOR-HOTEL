/* Hotel Vishnu Vihar — Service Worker
   Lightweight PWA shell cache: opens fast + works offline.
   Strategy:
   - Precache the app shell (HTML, CSS, JS, icons, key assets)
   - Navigations: network-first, fall back to cached shell when offline
   - Static assets: stale-while-revalidate (instant load, updates in bg)
   - Skip cross-origin (GoatCounter, maps, fonts CDN) — let them pass through
*/
const CACHE = 'gr-intl-v1'
const SHELL = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/favicon.png',
  '/favicon.svg',
  '/logo.png',
  '/logo.svg',
  '/browserconfig.xml',
]

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  // Only handle same-origin requests; let others (analytics, maps) pass.
  if (url.origin !== self.location.origin) return

  if (request.mode === 'navigate') {
    // Network-first for pages, fall back to cached shell offline.
    event.respondWith(
      fetch(request)
        .then((res) => {
          const copy = res.clone()
          caches.open(CACHE).then((c) => c.put('/index.html', copy))
          return res
        })
        .catch(() => caches.match('/index.html').then((r) => r || caches.match('/index.html')))
    )
    return
  }

  // Stale-while-revalidate for static assets.
  event.respondWith(
    caches.match(request).then((cached) => {
      const network = fetch(request)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone()
            caches.open(CACHE).then((c) => c.put(request, copy))
          }
          return res
        })
        .catch(() => cached)
      return cached || network
    })
  )
})
