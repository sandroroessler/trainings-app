// Barcode lesen: mit der Kamera, von einem Foto oder von Hand. Bilder verlassen das Gerät nie.
import { $ } from './basis.js';
import { pruefeBarcode } from './ernaehrung.js';

const ARTEN = ['ean_13', 'ean_8', 'upc_a', 'upc_e'];

// Manche Geräte können Barcodes selbst lesen. Das iPhone nicht, dort hilft ZXing.
let leser;
async function ladeLeser() {
  if ('BarcodeDetector' in window) {
    try {
      const kann = await window.BarcodeDetector.getSupportedFormats();
      if (kann.includes('ean_13')) {
        const d = new window.BarcodeDetector({ formats: ARTEN.filter((a) => kann.includes(a)) });
        return async (bild) => (await d.detect(bild)).map((x) => x.rawValue);
      }
    } catch { /* dann eben ZXing */ }
  }
  const zxing = await import('../lib/zxing.min.js');
  await zxing.prepareZXingModule({ overrides: { locateFile: () => new URL('../lib/zxing_reader.wasm', import.meta.url).href }, fireImmediately: true });
  return async (bild) => (await zxing.readBarcodes(bild.getContext('2d').getImageData(0, 0, bild.width, bild.height), { formats: ['EAN13', 'EAN8', 'UPCA', 'UPCE'], tryHarder: true, maxNumberOfSymbols: 1 })).map((x) => x.text);
}
const holeLeser = () => { leser ??= ladeLeser().catch((e) => { leser = null; throw e; }); return leser; };
const ersterCode = (texte) => texte.map(pruefeBarcode).find(Boolean) ?? null;

let strom = null;
let lauf = 0; // zählt hoch, damit ein altes Lesen nach dem Schliessen nichts mehr tut
let beiCode = () => {};

const hinweis = (text) => { $('scan-hinweis').textContent = text; };

function stoppe() {
  lauf++;
  strom?.getTracks().forEach((t) => t.stop());
  strom = null;
  $('scan-bild').srcObject = null;
  $('scan-rahmen').classList.remove('an');
}

function fertig(code) {
  $('scan-blatt').close();
  navigator.vibrate?.(60);
  beiCode(code);
}

async function starteKamera() {
  const dieser = ++lauf;
  hinweis('Kamera wird gestartet …');
  try {
    if (!navigator.mediaDevices?.getUserMedia) throw new Error('keine Kamera');
    const neuer = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } } });
    if (dieser !== lauf) { neuer.getTracks().forEach((t) => t.stop()); return; }
    strom = neuer;
    $('scan-bild').srcObject = strom;
    await $('scan-bild').play();
  } catch (fehler) {
    if (dieser !== lauf) return;
    hinweis(fehler.name === 'NotAllowedError' ? 'Die App darf die Kamera nicht benutzen. Du kannst ein Foto machen oder die Nummer eintippen.' : 'Die Kamera lässt sich nicht starten. Mach ein Foto oder tippe die Nummer ein.');
    return;
  }
  let lies;
  try {
    lies = await holeLeser();
  } catch {
    if (dieser === lauf) hinweis('Der Scanner lässt sich nicht laden. Tippe die Nummer unter dem Strichcode ein.');
    return;
  }
  if (dieser !== lauf) return;
  hinweis('Halte den Strichcode in den Rahmen.');
  $('scan-rahmen').classList.add('an');
  const bild = $('scan-bild');
  const flaeche = document.createElement('canvas');
  const stift = flaeche.getContext('2d', { willReadFrequently: true });
  const beginn = Date.now();
  let vorher = null;
  let gemahnt = false;
  while (dieser === lauf) {
    if (bild.videoWidth) {
      // Nur die Mitte lesen, das ist schneller und trifft den Code im Rahmen
      const b = Math.round(bild.videoWidth * 0.9);
      const h = Math.round(bild.videoHeight * 0.6);
      flaeche.width = Math.min(b, 1000);
      flaeche.height = Math.round((h * flaeche.width) / b);
      stift.drawImage(bild, (bild.videoWidth - b) / 2, (bild.videoHeight - h) / 2, b, h, 0, 0, flaeche.width, flaeche.height);
      const code = ersterCode(await lies(flaeche).catch(() => []));
      if (dieser !== lauf) return;
      // Zweimal hintereinander gleich gelesen, dann stimmt er
      if (code && code === vorher) { fertig(code); return; }
      vorher = code;
    }
    if (!gemahnt && Date.now() - beginn > 9000) {
      gemahnt = true;
      hinweis('Klappt es nicht? Geh etwas weiter weg, sorge für Licht oder mach ein Foto.');
    }
    await new Promise((weiter) => { setTimeout(weiter, vorher ? 30 : 120); });
  }
}

let liest = false; // ein Foto wird gerade ausgewertet
async function liesFoto(datei) {
  liest = true;
  stoppe();
  hinweis('Foto wird gelesen …');
  try {
    const bild = await createImageBitmap(datei);
    const lies = await holeLeser();
    const flaeche = document.createElement('canvas');
    const stift = flaeche.getContext('2d', { willReadFrequently: true });
    for (const breite of [1600, 900, 2600]) {
      const mass = Math.min(1, breite / Math.max(bild.width, bild.height));
      flaeche.width = Math.round(bild.width * mass);
      flaeche.height = Math.round(bild.height * mass);
      stift.drawImage(bild, 0, 0, flaeche.width, flaeche.height);
      const code = ersterCode(await lies(flaeche));
      if (code) { fertig(code); return; }
    }
  } catch (fehler) { console.error(fehler); } finally { liest = false; }
  hinweis('Auf dem Foto ist kein Strichcode zu erkennen. Versuch es näher und gerade von vorne.');
}

export function scanne(auf) {
  beiCode = auf;
  $('scan-nummer').value = '';
  $('scan-blatt').showModal();
  starteKamera();
}

export function richteScannerEin() {
  $('scan-blatt').addEventListener('close', stoppe);
  // Kamera aus, solange die App nicht zu sehen ist. Das Blatt bleibt offen, denn beim Fotografieren verschwindet sie auch kurz.
  document.addEventListener('visibilitychange', () => {
    if (!$('scan-blatt').open) return;
    if (document.hidden) stoppe();
    else if (!liest) starteKamera();
  });
  $('scan-foto').addEventListener('click', () => $('scan-datei').click());
  $('scan-datei').addEventListener('change', (e) => { const [datei] = e.target.files; e.target.value = ''; if (datei) liesFoto(datei); });
  $('scan-formular').addEventListener('submit', (e) => {
    e.preventDefault();
    const code = pruefeBarcode($('scan-nummer').value);
    if (code) fertig(code);
    else { hinweis('Diese Nummer stimmt nicht. Unter dem Strichcode stehen 8 oder 13 Ziffern.'); $('scan-nummer').focus(); }
  });
}

// Nur die Nummer des Barcodes geht hinaus, sonst nichts.
export async function frageProdukt(code) {
  const antwort = await fetch(`https://world.openfoodfacts.org/api/v3/product/${code}?fields=product_name,product_name_de,brands,quantity,product_quantity_unit,serving_quantity,nutriments`, { credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(9000) });
  if (antwort.status === 404) return null;
  if (!antwort.ok) throw new Error(String(antwort.status));
  return antwort.json();
}
