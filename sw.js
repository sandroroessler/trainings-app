// Legt alle App-Dateien auf dem Gerät ab, damit die App ohne Internet läuft.
// Bei jeder Änderung an der App die Nummer erhöhen, sonst bleibt die alte Fassung aktiv.
const VERSION = 31;
const VORRAT = `trainings-app-v${VERSION}`;
const DATEIEN = [
  './',
  './index.html',
  './manifest.webmanifest',
  './manifest-beispiel.webmanifest',
  './css/style.css',
  './js/app.js',
  './js/start.js',
  './js/essen.js',
  './js/ernaehrung.js',
  './js/scanner.js',
  './js/uebernahme.js',
  './js/sicherung.js',
  './js/online.js',
  './js/onlineblatt.js',
  './js/auftakt.js',
  './js/beispiel.js',
  './js/termine.js',
  './js/planen.js',
  './js/protokoll.js',
  './js/speicher.js',
  './js/diagramm.js',
  './js/figur.js',
  './js/figurbuehne.js',
  './js/geraeteliste.js',
  './js/koerper.js',
  './js/kontrolle.js',
  './js/kontrollblatt.js',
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
  './data/figur/ruhe-vorne.webp',
  './data/figur/ruhe-hinten.webp',
  './data/figur/ruhe-vorne-dunkel.webp',
  './data/figur/ruhe-hinten-dunkel.webp',
  './data/aufwaermen.json',
  './data/katalog.json',
  './data/ablaeufe.json',
  './data/original.json',
  './data/vorschau.json',
  './data/figur/figur.bin',
  './data/figur/figur.json',
  './lib/three.min.js',
  './lib/zxing.min.js',
  './lib/zxing_reader.wasm',
  './data/naehrwerte.json',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
];

self.addEventListener('install', (e) => {
  // Erst wenn alles da ist, sofort übernehmen. Die Seite lädt sich danach selbst neu (mehr.js).
  e.waitUntil(caches.open(VORRAT).then((c) => c.addAll(DATEIEN.map((d) => new Request(d, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

// Die vielen Vorschaubilder kommen erst nach dem Start dazu, in kleinen Gruppen.
// Bricht das Laden ab, holt der nächste Start mit Internet die fehlenden nach.
async function ladeBilder() {
  const vorrat = await caches.open(VORRAT);
  const liste = await (await vorrat.match('./data/vorschau.json'))?.json() ?? [];
  const da = new Set((await vorrat.keys()).map((k) => new URL(k.url).pathname.split('/').pop()));
  const fehlt = liste.filter((n) => !da.has(`${n}.webp`));
  for (let i = 0; i < fehlt.length; i += 12) {
    const klappt = await Promise.all(fehlt.slice(i, i + 12).map((n) => vorrat.add(new Request(`./data/vorschau/${n}.webp`, { cache: 'no-cache' })).then(() => true, () => false)));
    if (!klappt.includes(true)) return; // kein Internet
  }
}
let laedt;
self.addEventListener('message', (e) => {
  if (e.data === 'bilder') e.waitUntil(laedt ??= ladeBilder().finally(() => { laedt = null; }));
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
    if (treffer) return treffer;
    const antwort = await fetch(e.request);
    if (antwort.ok && e.request.url.includes('/data/vorschau/')) e.waitUntil(vorrat.put(e.request, antwort.clone()).catch(() => {}));
    return antwort;
  })());
});
