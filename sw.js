importScripts('./release.js')
const prefix = 'neko-island-'
const cacheName = prefix + RELEASE.version
const files = ['index.html','release.js','app.js','art.js','questions.js','lesson.js','review.js','coach.js','usage.js','updates.js',
  'style.css','app.webmanifest','icon.png','small.png']

self.addEventListener('install', event => event.waitUntil((async () => {
  // Fetch a complete release before retiring the previous offline copy.
  const entries = await Promise.all(files.map(async name => {
    const url = new URL(name, self.registration.scope)
    url.searchParams.set('release', RELEASE.version)
    const response = await fetch(url, {cache:'no-store'})
    if (!response.ok) throw new Error(name)
    return [name, response]
  }))
  const cache = await caches.open(cacheName)
  await Promise.all(entries.map(([name, response]) => cache.put('./'+name,response)))
  await self.skipWaiting()
})()))

self.addEventListener('activate', event => event.waitUntil((async () => {
  await self.clients.claim()
  const keys = await caches.keys()
  await Promise.all(keys.filter(k => k.startsWith(prefix) && k !== cacheName)
    .map(k => caches.delete(k)))
})()))

self.addEventListener('message', event => {
  if (event.data === 'release') event.ports[0]?.postMessage(RELEASE)
})

self.addEventListener('fetch', event => {
  const request = event.request
  const scope = self.registration.scope
  if (request.method !== 'GET' || !request.url.startsWith(scope)) return
  const name = request.url.slice(scope.length).split('?')[0] || 'index.html'
  if (!files.includes(name)) return
  event.respondWith(caches.open(cacheName).then(async cache =>
    (await cache.match('./'+name)) || fetch(request)))
})
