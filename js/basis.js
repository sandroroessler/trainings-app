// Gemeinsames für alle Ansichten: Daten, Meldungen und kleine Bausteine
import { laden, speichern } from './speicher.js';
import { ausEigener } from './katalog.js';
import { lokalesDatum, leseGewicht, leseWiederholungen, formatiereZahl } from './protokoll.js';

export const $ = (id) => document.getElementById(id);
export const heute = () => lokalesDatum();
export const zustand = { daten: laden(), uebungen: [], aufwaermen: [] };

// Das Beispiel gilt für genau einen Start. Wird die App neu geöffnet, sind immer die eigenen Einträge da.
const BEISPIEL = 'trainings-app.beispiel';
// Die Adresse …/#/beispiel öffnet es direkt, ausser ein echtes Training läuft.
const perAdresse = location.hash === '#/beispiel';
// Die Adresse …/?beispiel zeigt immer das Beispiel, auch nach dem Neuladen und vom Home-Bildschirm aus. Zum Weitergeben gedacht.
export const nurBeispiel = new URLSearchParams(location.search).has('beispiel');
if (nurBeispiel) {
  document.querySelector('link[rel="manifest"]').href = 'manifest-beispiel.webmanifest';
  document.querySelector('meta[name="apple-mobile-web-app-title"]').content = 'Stemmo Beispiel';
}
export const imBeispiel = nurBeispiel || sessionStorage.getItem(BEISPIEL) === '1' || (perAdresse && !zustand.daten.training);
sessionStorage.removeItem(BEISPIEL);
if (perAdresse) history.replaceState(null, '', '#/start');
export function wechsleBeispiel(an) {
  if (an) sessionStorage.setItem(BEISPIEL, '1');
  history.replaceState(null, '', '#/start');
  location.reload();
}

// Mitgelieferte und eigene Übungen zusammen. Wird nur neu gebaut, wenn sich etwas geändert hat.
let liste = { uebungen: [], mitId: new Map() };
function verzeichnis() {
  const { uebungen: basis, daten: { eigeneUebungen: eigene } } = zustand;
  if (liste.basis !== basis || liste.eigene !== eigene) {
    const uebungen = [...eigene.map(ausEigener), ...basis];
    liste = { basis, eigene, uebungen, mitId: new Map(uebungen.map((u) => [u.id, u])) };
  }
  return liste;
}
export const alleUebungen = () => verzeichnis().uebungen;
export const uebungMit = (id) => verzeichnis().mitId.get(id);
export const gehe = (ziel) => { location.hash = `#/${ziel}`; };

// neu('button', { class: 'zweit', onclick }, 'Text', andereElemente …)
export function neu(tag, eigenschaften = {}, ...kinder) {
  const e = document.createElement(tag);
  for (const [k, w] of Object.entries(eigenschaften ?? {})) {
    if (w === undefined || w === null || w === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), w);
    else e.setAttribute(k, w === true ? '' : w);
  }
  if (tag === 'button' && !e.type.includes('submit')) e.type = 'button';
  if (tag === 'button' && !eigenschaften?.type) e.type = 'button';
  e.append(...kinder.flat().filter((k) => k !== null && k !== undefined && k !== false));
  return e;
}

// Helles oder dunkles Design. «auto» richtet sich nach dem Gerät.
const dunkelGewuenscht = matchMedia('(prefers-color-scheme: dark)');
export function setzeDesign() {
  const { design } = zustand.daten.einstellungen;
  document.documentElement.dataset.design = design === 'auto' ? (dunkelGewuenscht.matches ? 'dunkel' : 'hell') : design;
  faerbeLeiste();
  document.dispatchEvent(new Event('design-geaendert'));
}
// Die Leiste mit Uhrzeit und Akku bekommt dieselbe Farbe wie der obere Rand der Seite
export function faerbeLeiste() {
  const oben = imBeispiel ? $('beispiel') : document.body.dataset.seite === 'uebung' ? $('buehne') : document.body;
  document.querySelector('meta[name="theme-color"]').content = getComputedStyle(oben).backgroundColor;
}
dunkelGewuenscht.addEventListener('change', setzeDesign);
setzeDesign();

let uhr;
export function melde(text) {
  $('meldung').textContent = imBeispiel && /gespeichert/i.test(text) ? 'Nur im Beispiel, nicht gespeichert' : text;
  clearTimeout(uhr);
  uhr = setTimeout(() => { $('meldung').textContent = ''; }, 3500);
}

// Erst speichern, dann übernehmen. So zeigt die App nie etwas an, das nicht gespeichert ist.
// «still» zeichnet die Ansicht nicht neu, zum Beispiel während einer Eingabe.
export function aendere(aenderung, still = false) {
  const kopie = structuredClone(zustand.daten);
  const ersatz = aenderung(kopie);
  const daten = ersatz && typeof ersatz === 'object' ? ersatz : kopie;
  try {
    if (!imBeispiel) speichern(daten);
  } catch {
    melde('Speichern hat nicht geklappt. Ist der Gerätespeicher voll?');
    return false;
  }
  zustand.daten = daten;
  if (!still) document.dispatchEvent(new Event('daten-geaendert'));
  return true;
}

// Übungen ohne 3D-Ablauf zeigen kein erfundenes Bild, sondern die Figur mit ihrem Hauptmuskel
export function vorschaubild(u) {
  const bild = u.animation ? u.id : `muskel-${u.muskeln.haupt[0].figurTeile[0]}`;
  return neu('img', { src: `data/vorschau/${bild}.webp`, alt: '', width: 72, height: 72, loading: 'lazy' });
}

export function uebungsZeile(u, inhalt, rechts) {
  return [vorschaubild(u), neu('span', { class: 'text' }, neu('strong', {}, u.name), neu('small', {}, inhalt ?? u.zusatz)), rechts ?? neu('span', { class: 'pfeil', 'aria-hidden': 'true' })];
}

// ---------- Fehler in Formularen

// Zeigt die Meldung und markiert die betroffenen Felder. Ohne Text wird alles wieder normal.
export function zeigeFehler(id, text = '', felder = []) {
  $(id).textContent = text;
  for (const f of $(id).closest('form').querySelectorAll('[aria-invalid]')) f.removeAttribute('aria-invalid');
  for (const f of felder) {
    $(f).setAttribute('aria-invalid', 'true');
    $(f).setAttribute('aria-describedby', id);
  }
  // Bei Datum und Uhrzeit nicht hinspringen, sonst klappt das iPhone ungefragt die Auswahl auf
  const erstes = felder[0] && $(felder[0]);
  if (erstes && !['date', 'time'].includes(erstes.type)) erstes.focus();
}
document.addEventListener('input', (e) => e.target.removeAttribute('aria-invalid'));

// ---------- Eingabe von Gewicht und Wiederholungen (Übungsseite und Eingabeblatt im Training)

const ANZAHL = { zeit: 'Sekunden', minuten: 'Minuten' };

export function setzeFelder(vor, u, werte) {
  $(`${vor}gewicht`).value = formatiereZahl(werte.gewicht);
  $(`${vor}wiederholungen`).value = werte.wiederholungen;
  $(`${vor}gewicht-name`).textContent = u.messung === 'gewicht' ? ((u.animation ? u.animation.geraete?.some((g) => g.typ === 'kurzhanteln') : u.geraet === 'kurzhantel') ? 'kg pro Hantel' : 'Gewicht in kg') : 'Zusatzgewicht in kg';
  $(`${vor}wiederholungen-name`).textContent = ANZAHL[u.messung] ?? 'Wiederholungen';
  // Beim Band zählt, welches du nimmst, nicht ein Gewicht
  const mitBand = u.geraete?.includes('band');
  $(`${vor}gewicht`).closest('.feld').hidden = mitBand || u.messung === 'minuten';
  $(`${vor}band-feld`).hidden = !mitBand;
  const baender = [...new Set(['', ...zustand.daten.einstellungen.baender, werte.band ?? ''])];
  $(`${vor}band`).replaceChildren(...baender.map((b) => neu('option', { value: b, selected: b === (werte.band ?? '') }, b || 'ohne Angabe')));
  zeigeFehler(`${vor}fehler`);
}

export function liesFelder(vor, u) {
  const gewicht = leseGewicht($(`${vor}gewicht`).value);
  const wiederholungen = leseWiederholungen($(`${vor}wiederholungen`).value);
  if (gewicht !== null && wiederholungen !== null) {
    const band = $(`${vor}band-feld`).hidden ? '' : $(`${vor}band`).value;
    zeigeFehler(`${vor}fehler`);
    return { gewicht, wiederholungen, band: band || undefined };
  }
  zeigeFehler(`${vor}fehler`, gewicht === null ? 'Gib das Gewicht als Zahl von 0 bis 500 ein, zum Beispiel 12,5.' : `Gib die ${ANZAHL[u.messung] ?? 'Wiederholungen'} als ganze Zahl von 1 bis 999 ein.`,
    [gewicht === null && `${vor}gewicht`, wiederholungen === null && `${vor}wiederholungen`].filter(Boolean));
  return null;
}

export function richteZaehlerEin(bereich, uebung) {
  for (const knopf of bereich.querySelectorAll('.zaehler button')) {
    knopf.addEventListener('click', () => {
      const feld = $(knopf.dataset.feld);
      const istGewicht = knopf.dataset.feld.endsWith('gewicht');
      const u = uebung();
      const jetzt = (istGewicht ? leseGewicht : leseWiederholungen)(feld.value) ?? 0;
      const schritt = Number(knopf.dataset.richtung) * (istGewicht ? u.eingabe.gewichtSchritt : u.messung === 'zeit' ? 5 : 1);
      feld.value = formatiereZahl(Math.min(istGewicht ? 500 : 999, Math.max(istGewicht ? 0 : 1, Math.round((jetzt + schritt) * 100) / 100)));
      feld.removeAttribute('aria-invalid');
    });
  }
}

// Auf dem iPhone öffnet sich das Teilen-Menü, sonst ist es ein normaler Download. Dann ergibt es true.
export async function teileDatei(datei) {
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [datei] })) {
    try {
      await navigator.share({ files: [datei] });
      return false;
    } catch (fehler) {
      if (fehler.name === 'AbortError') return false;
    }
  }
  const link = neu('a', { href: URL.createObjectURL(datei), download: datei.name });
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60000);
  return true;
}
