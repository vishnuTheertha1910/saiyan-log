// Keeps the app working with no signal. Change VERSION whenever any file changes.
const VERSION = 'saiyan-11';
const FILES = ['./', 'index.html', 'style.css', 'core.js', 'forms.js', 'letters.js', 'fighter.js', 'more.js', 'app.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'fonts/Jura-Light.ttf', 'fonts/Jura-Medium.ttf', 'fonts/InstrumentSans-Regular.ttf', 'fonts/InstrumentSans-Bold.ttf'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('saiyan-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { if (e.request.method === 'GET') e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request))); });
