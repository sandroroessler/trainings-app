// Legt alle App-Dateien auf dem Gerät ab, damit die App ohne Internet läuft.
// Bei jeder Änderung an der App die Nummer erhöhen, sonst bleibt die alte Fassung aktiv.
const VERSION = 2;
const VORRAT = `trainings-app-v${VERSION}`;
const DATEIEN = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/style.css',
  './js/app.js',
  './js/protokoll.js',
  './js/speicher.js',
  './js/figur.js',
  './data/uebungen.json',
  './data/figur/figur.bin',
  './data/figur/figur.json',
  './lib/three.min.js',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VORRAT).then((c) => c.addAll(DATEIEN.map((d) => new Request(d, { cache: 'reload' })))));
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith('trainings-app-') && name !== VORRAT) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith((async () => {
    const vorrat = await caches.open(VORRAT);
    const treffer = await vorrat.match(e.request, { ignoreSearch: true });
    return treffer ?? fetch(e.request);
  })());
});
