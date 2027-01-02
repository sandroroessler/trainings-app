// Einstellungen, Sicherung und Offline-Betrieb
import * as p from './protokoll.js';
import { $, neu, aendere, teileDatei, melde, zustand, heute, setzeDesign, imBeispiel, zeigeFehler } from './basis.js';
import { entpacke } from './uebernahme.js';
import { zeigeOnline, richteOnlineBlattEin } from './onlineblatt.js';
import { nachObsidian, bereiteVor, oeffneApp, sichere, letzteSicherung } from './sicherung.js';
import { GERAETE, SCHEIBEN } from './geraeteliste.js';

export function zeigeMehr() {
  const { vault, notiz, pauseSekunden } = zustand.daten.einstellungen;
  $('vault').value = vault;
  $('notiz').value = notiz;
  $('sicherungs-ordner').value = zustand.daten.einstellungen.sicherungsOrdner;
  $('sicherungs-zeit').value = String(zustand.daten.einstellungen.sicherungsZeit ?? '');
  zeigeSicherung();
  zeigeOnline();
  $('pause-dauer').value = String(pauseSekunden);
  for (const k of document.querySelectorAll('[data-geraet]')) k.checked = zustand.daten.einstellungen.geraete.includes(k.dataset.geraet);
  const { stangen, scheiben, baender, design } = zustand.daten.einstellungen;
  for (const k of document.querySelectorAll('[data-stange]')) k.value = stangen[k.dataset.stange] ? p.formatiereZahl(stangen[k.dataset.stange]) : '';
  for (const k of document.querySelectorAll('[data-scheibe]')) k.value = String(scheiben[k.dataset.scheibe] ?? 0);
  $('baender').value = baender.join(', ');
  $('design').value = design;
}

function zeigeSicherung() {
  const da = nachObsidian();
  $('sicherungs-stand').textContent = da ? letzteSicherung() : 'Trage unten bei «Obsidian-Ziel» deinen Vault ein, dann landet die Sicherung direkt dort.';
  $('export-datei').hidden = !da;
  $('sicherungs-zeit-feld').hidden = !da;
  bereiteVor();
}

async function exportiere() {
  const name = `training-sicherung-${heute()}.json`;
  const datei = new File([JSON.stringify({ exportiertAm: new Date().toISOString(), ...zustand.daten }, null, 2)], name, { type: 'application/json' });
  if (await teileDatei(datei)) melde('Sicherung erstellt');
}

const zaehle = (n, eins, viele) => n > 0 && (n === 1 ? `1 ${eins}` : `${n} ${viele}`);

async function lies(datei) {
  try {
    if (datei.size > 20e6) throw new Error('zu gross');
    uebernimm(await datei.text());
  } catch {
    $('import-ergebnis').textContent = 'Diese Datei ist keine Sicherung dieser App. Es wurde nichts geändert.';
  }
}

// Ergänzt, was in der App noch fehlt. Wirft einen Fehler, wenn der Text keine Sicherung ist.
function uebernimm(text) {
  const sicherung = p.leseSicherung(text);
  const n = p.fuehreZusammen(zustand.daten, sicherung);
  const zeige = (t) => { $('import-ergebnis').textContent = t; melde(t); };
  if (!n.neueSaetze && !n.neueWorkouts && !n.neueTrainings && !n.anderes) { zeige('Alles daraus ist schon in der App.'); return; }
  const teile = [zaehle(n.neueSaetze, 'Satz', 'Sätze'), zaehle(n.neueWorkouts, 'Workout', 'Workouts'), zaehle(n.neueTermine, 'geplantes Training', 'geplante Trainings'), zaehle(n.neueBereiche, 'Übung mit Zielbereich', 'Übungen mit Zielbereich'), zaehle(n.neuesEssen, 'Eintrag beim Essen', 'Einträge beim Essen'),
    zaehle(n.neueMahlzeiten, 'gespeicherte Mahlzeit', 'gespeicherte Mahlzeiten'), zaehle(n.neuePlantage, 'Tag mit Essensplan', 'Tage mit Essensplan'), n.neueEinstellungen && 'deine Einstellungen', n.neuerVault && 'der genaue Name deines Vaults', n.neuerOrdner && 'der Ordner für Sicherungen', n.neuesZiel && `ein Limit von ${n.neuesZiel.kcal} kcal pro Tag`].filter(Boolean);
  const was = teile.length > 1 ? `${teile.slice(0, -1).join(', ')} und ${teile.at(-1)}` : teile[0] ?? 'Weitere Einträge';
  if (!confirm(`Neu gefunden: ${was}. Hinzufügen? Deine vorhandenen Einträge bleiben unverändert.`)) return;
  if (!aendere(() => n.daten)) return;
  zeigeMehr();
  setzeDesign();
  zeige(`Hinzugefügt: ${was}.${sicherung.uebersprungen ? ` ${sicherung.uebersprungen} unlesbare Einträge wurden ausgelassen.` : ''}`);
}

export async function uebernimmLink(link) {
  if (imBeispiel) { melde('Im Beispiel geht das nicht.'); return false; }
  try {
    uebernimm(await entpacke(link));
    return true;
  } catch {
    melde('Dieser Link lässt sich nicht lesen. Kopiere ihn nochmals ganz.');
    return false;
  }
}

export function richteMehrEin() {
  $('export').addEventListener('click', () => (nachObsidian() ? sichere() : exportiere()));
  $('vault-test').addEventListener('click', () => {
    if (!$('vault').value.trim()) { zeigeFehler('einstellungen-fehler', 'Trage zuerst den Namen des Vaults ein.', ['vault']); return; }
    oeffneApp(p.vaultAdresse($('vault').value));
  });
  $('export-datei').addEventListener('click', exportiere);
  richteOnlineBlattEin(async (text) => uebernimm(await entpacke(text)));
  $('sicherungs-zeit').addEventListener('change', (e) => {
    if (aendere((d) => { d.einstellungen.sicherungsZeit = e.target.value === '' ? null : Number(e.target.value); })) melde('Erinnerung gespeichert');
  });
  document.addEventListener('daten-geaendert', () => { if (!document.querySelector('[data-ansicht="mehr"]').hidden) zeigeSicherung(); });
  $('import').addEventListener('click', () => $('import-datei').click());
  $('import-datei').addEventListener('change', async (e) => {
    const [datei] = e.target.files;
    if (datei) await lies(datei);
    e.target.value = '';
  });
  $('link-formular').addEventListener('submit', async (e) => {
    e.preventDefault();
    if ($('link-text').value.trim() && await uebernimmLink($('link-text').value)) $('link-text').value = '';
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
      const wert = k.value.trim() ? p.leseGewicht(k.value) : 0;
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
    const vault = $('vault').value.trim() && $('vault').value; // Leerzeichen am Ende gehören bei Obsidian zum Namen
    const notiz = p.bereinigeNotizpfad($('notiz').value);
    zeigeFehler('einstellungen-fehler', vault && notiz ? '' : 'Fülle beide Felder aus.', [!vault && 'vault', !notiz && 'notiz'].filter(Boolean));
    if (!vault || !notiz) return;
    document.activeElement?.blur();
    if (aendere((d) => { Object.assign(d.einstellungen, { vault, notiz, sicherungsOrdner: p.bereinigeNotizpfad($('sicherungs-ordner').value) }); })) melde('Ziel gespeichert');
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
