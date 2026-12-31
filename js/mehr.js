// Einstellungen, Sicherung und Offline-Betrieb
import * as p from './protokoll.js';
import { $, neu, aendere, melde, zustand, heute, setzeDesign, imBeispiel, wechsleBeispiel } from './basis.js';
import { GERAETE, SCHEIBEN } from './geraeteliste.js';

export function zeigeMehr() {
  const { vault, notiz, pauseSekunden } = zustand.daten.einstellungen;
  $('vault').value = vault;
  $('notiz').value = notiz;
  $('pause-dauer').value = String(pauseSekunden);
  for (const k of document.querySelectorAll('[data-geraet]')) k.checked = zustand.daten.einstellungen.geraete.includes(k.dataset.geraet);
  const { stangen, scheiben, baender, design } = zustand.daten.einstellungen;
  for (const k of document.querySelectorAll('[data-stange]')) k.value = p.formatiereZahl(stangen[k.dataset.stange]);
  for (const k of document.querySelectorAll('[data-scheibe]')) k.value = String(scheiben[k.dataset.scheibe] ?? 0);
  $('baender').value = baender.join(', ');
  $('design').value = design;
}

async function exportiere() {
  const name = `training-sicherung-${heute()}.json`;
  const datei = new File([JSON.stringify({ exportiertAm: new Date().toISOString(), ...zustand.daten }, null, 2)], name, { type: 'application/json' });
  // Auf dem iPhone öffnet sich das Teilen-Menü mit «In Dateien sichern», sonst ein normaler Download.
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [datei] })) {
    try {
      await navigator.share({ files: [datei] });
      return;
    } catch (fehler) {
      if (fehler.name === 'AbortError') return;
    }
  }
  const link = neu('a', { href: URL.createObjectURL(datei), download: name });
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60000);
  melde('Sicherung erstellt');
}

async function lies(datei) {
  let sicherung;
  try {
    if (datei.size > 20e6) throw new Error('zu gross');
    sicherung = p.leseSicherung(await datei.text());
  } catch {
    $('import-ergebnis').textContent = 'Diese Datei ist keine Sicherung dieser App. Es wurde nichts geändert.';
    return;
  }
  const neuStand = p.fuehreZusammen(zustand.daten, sicherung);
  const anzahl = `${neuStand.neueSaetze === 1 ? '1 neuer Satz' : `${neuStand.neueSaetze} neue Sätze`} und ${neuStand.neueWorkouts === 1 ? '1 neues Workout' : `${neuStand.neueWorkouts} neue Workouts`}`;
  if (!neuStand.neueSaetze && !neuStand.neueWorkouts && !neuStand.neueTrainings && !neuStand.anderes) {
    $('import-ergebnis').textContent = 'Alles aus dieser Sicherung ist schon in der App.';
    return;
  }
  if (!confirm(`${anzahl} gefunden. Hinzufügen? Deine vorhandenen Einträge bleiben unverändert.`)) return;
  if (aendere(() => neuStand.daten)) {
    $('import-ergebnis').textContent = `${anzahl} hinzugefügt.${sicherung.uebersprungen ? ` ${sicherung.uebersprungen} unlesbare Einträge wurden ausgelassen.` : ''}`;
  }
}

export function richteMehrEin() {
  $('export').addEventListener('click', exportiere);
  $('import').addEventListener('click', () => $('import-datei').click());
  if (!imBeispiel) $('beispiel-knopf').addEventListener('click', () => (zustand.daten.training ? melde('Beende zuerst dein laufendes Training.') : wechsleBeispiel(true)));
  $('import-datei').addEventListener('change', async (e) => {
    const [datei] = e.target.files;
    if (datei) await lies(datei);
    e.target.value = '';
  });
  $('pause-dauer').addEventListener('change', (e) => {
    if (aendere((d) => { d.einstellungen.pauseSekunden = Number(e.target.value); })) melde('Pausendauer gespeichert');
  });
  $('geraete-liste').replaceChildren(...Object.entries(GERAETE).filter(([g]) => g !== 'anderes').map(([g, name]) => neu('label', { class: 'schalter' }, neu('input', {
    type: 'checkbox', 'data-geraet': g, onchange: (e) => aendere((d) => {
      d.einstellungen.geraete = d.einstellungen.geraete.filter((x) => x !== g).concat(e.target.checked ? g : []);
    }),
  }), neu('span', {}, name))));
  $('scheiben-liste').replaceChildren(...SCHEIBEN.map((kg) => neu('label', {}, `${p.formatiereZahl(kg)} kg`, neu('select', {
    'data-scheibe': kg, onchange: (e) => aendere((d) => { d.einstellungen.scheiben[kg] = Number(e.target.value); }),
  }, Array.from({ length: 11 }, (_, n) => neu('option', { value: n }, n === 0 ? 'keine' : n === 1 ? '1 Paar' : `${n} Paare`))))));
  for (const k of document.querySelectorAll('[data-stange]')) {
    k.addEventListener('change', () => {
      const wert = p.leseGewicht(k.value);
      if (wert === null) { melde('Das ist kein gültiges Gewicht.'); zeigeMehr(); return; }
      if (aendere((d) => { d.einstellungen.stangen[k.dataset.stange] = wert; })) melde('Stange gespeichert');
    });
  }
  $('baender').addEventListener('change', (e) => {
    const liste = [...new Set(e.target.value.split(',').map((x) => x.trim().slice(0, 30)).filter(Boolean))];
    if (aendere((d) => { d.einstellungen.baender = liste; })) { zeigeMehr(); melde('Bänder gespeichert'); }
  });
  $('design').addEventListener('change', (e) => { if (aendere((d) => { d.einstellungen.design = e.target.value; })) setzeDesign(); });
  $('einstellungen').addEventListener('submit', (e) => {
    e.preventDefault();
    const vault = $('vault').value.trim();
    const notiz = p.bereinigeNotizpfad($('notiz').value);
    $('einstellungen-fehler').textContent = vault && notiz ? '' : 'Fülle beide Felder aus.';
    if (!vault || !notiz) return;
    document.activeElement?.blur();
    if (aendere((d) => { Object.assign(d.einstellungen, { vault, notiz }); })) melde('Ziel gespeichert');
  });
}

export async function richteOfflineEin() {
  const status = $('offline-status');
  // Vorschau am PC: nichts zwischenspeichern, damit Änderungen sofort sichtbar sind.
  if (location.hostname === 'localhost') {
    status.textContent = 'Vorschau am PC, ohne Offline-Speicher.';
    return;
  }
  if (!('serviceWorker' in navigator)) {
    status.textContent = 'Offline-Betrieb geht nur über eine https-Adresse.';
    return;
  }
  try {
    // Eine neue Fassung zeigt sich von selbst, aber nie mitten in einer Eingabe oder im Training
    let beruehrt = false;
    let neueDa = false;
    addEventListener('pointerdown', () => { beruehrt = true; }, { once: true });
    const ladeNeu = () => { if (neueDa && !imBeispiel && !zustand.daten.training && !document.querySelector('dialog[open]')) location.reload(); };
    if (navigator.serviceWorker.controller) {
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        neueDa = true;
        if (!beruehrt) ladeNeu();
        else melde('Neue Version geladen. Sie erscheint beim nächsten Öffnen.');
      }, { once: true });
    }
    const anmeldung = await navigator.serviceWorker.register('sw.js');
    // Das iPhone holt die App oft nur aus dem Hintergrund zurück. Auch dann nach Neuem suchen.
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) return;
      ladeNeu();
      anmeldung.update().catch(() => {});
    });
    (await navigator.serviceWorker.ready).active?.postMessage('bilder');
    const fassung = (await caches.keys()).map((k) => Number(k.match(/^trainings-app-v(\d+)$/)?.[1] ?? 0));
    status.textContent = `Bereit für den Offline-Betrieb. Fassung ${Math.max(...fassung)}.`;
  } catch {
    status.textContent = 'Offline-Betrieb konnte nicht eingerichtet werden. Öffne die App nochmals mit Internet.';
  }
  navigator.storage?.persist?.().catch(() => {});
}
