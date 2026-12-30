// Legt alle App-Dateien auf dem Gerät ab, damit die App ohne Internet läuft.
// Bei jeder Änderung an der App die Nummer erhöhen, sonst bleibt die alte Fassung aktiv.
const VERSION = 6;
const VORRAT = `trainings-app-v${VERSION}`;
const DATEIEN = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/style.css',
  './js/app.js',
  './js/protokoll.js',
  './js/speicher.js',
  './js/diagramm.js',
  './js/figur.js',
  './js/figurbuehne.js',
  './js/geraeteliste.js',
  './js/koerper.js',
  './js/muskelbild.js',
  './js/basis.js',
  './js/katalog.js',
  './js/uebungsliste.js',
  './js/eigene.js',
  './js/bewegung.js',
  './js/geraete.js',
  './js/mehr.js',
  './js/analyse.js',
  './js/aufwaermblock.js',
  './js/aufwaermen.js',
  './js/modell.js',
  './js/muskeln.js',
  './js/training.js',
  './js/workouts.js',
  './js/timer.js',
  './js/uebungen.js',
  './js/verlauf.js',
  './data/uebungen.json',
  './data/aufwaermen.json',
  './data/katalog.json',
  './data/original.json',
  './data/figur/figur.bin',
  './data/figur/figur.json',
  './data/vorschau/kniebeuge-kurzhantel-brust.webp',
  './data/vorschau/kniebeuge-frei.webp',
  './data/vorschau/ausfallschritt-rueckwaerts.webp',
  './data/vorschau/bulgarische-kniebeuge.webp',
  './data/vorschau/rumaenisches-kreuzheben.webp',
  './data/vorschau/beckenheben.webp',
  './data/vorschau/hueftheben-bank.webp',
  './data/vorschau/wadenheben.webp',
  './data/vorschau/liegestuetz.webp',
  './data/vorschau/liegestuetz-erhoeht.webp',
  './data/vorschau/bankdruecken.webp',
  './data/vorschau/fliegende.webp',
  './data/vorschau/rudern-einarmig.webp',
  './data/vorschau/rudern-vorgebeugt.webp',
  './data/vorschau/ueberzug.webp',
  './data/vorschau/rueckenstrecker.webp',
  './data/vorschau/schulterdruecken.webp',
  './data/vorschau/seitheben.webp',
  './data/vorschau/seitheben-vorgebeugt.webp',
  './data/vorschau/bizepscurl.webp',
  './data/vorschau/hammercurl.webp',
  './data/vorschau/trizepsstrecken.webp',
  './data/vorschau/dips-bank.webp',
  './data/vorschau/unterarmstuetz.webp',
  './data/vorschau/dead-bug.webp',
  './data/vorschau/crunch.webp',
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
