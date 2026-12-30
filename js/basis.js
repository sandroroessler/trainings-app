// Gemeinsames für alle Ansichten: Daten, Meldungen und kleine Bausteine
import { laden, speichern } from './speicher.js';
import { lokalesDatum, leseGewicht, leseWiederholungen, formatiereZahl } from './protokoll.js';

export const $ = (id) => document.getElementById(id);
export const heute = () => lokalesDatum();
export const zustand = { daten: laden(), uebungen: [], vorlagen: [], aufwaermen: [] };
export const uebungMit = (id) => zustand.uebungen.find((u) => u.id === id);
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
}
dunkelGewuenscht.addEventListener('change', setzeDesign);
setzeDesign();

let uhr;
export function melde(text) {
  $('meldung').textContent = text;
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
    speichern(daten);
  } catch {
    melde('Speichern hat nicht geklappt. Ist der Gerätespeicher voll?');
    return false;
  }
  zustand.daten = daten;
  if (!still) document.dispatchEvent(new Event('daten-geaendert'));
  return true;
}

export const vorschaubild = (u) => neu('img', { src: `data/vorschau/${u.id}.webp`, alt: '', width: 72, height: 72, loading: 'lazy' });

export function uebungsZeile(u, inhalt, rechts) {
  return [vorschaubild(u), neu('span', { class: 'text' }, neu('strong', {}, u.name), neu('small', {}, inhalt ?? u.zusatz)), rechts ?? neu('span', { class: 'pfeil', 'aria-hidden': 'true' })];
}

// ---------- Eingabe von Gewicht und Wiederholungen (Übungsseite und Eingabeblatt im Training)

export function setzeFelder(vor, u, werte) {
  $(`${vor}gewicht`).value = formatiereZahl(werte.gewicht);
  $(`${vor}wiederholungen`).value = werte.wiederholungen;
  $(`${vor}gewicht-name`).textContent = u.messung === 'gewicht' ? (u.animation?.geraete?.some((g) => g.typ === 'kurzhanteln') ? 'kg pro Hantel' : 'Gewicht in kg') : 'Zusatzgewicht in kg';
  $(`${vor}wiederholungen-name`).textContent = u.messung === 'zeit' ? 'Sekunden' : 'Wiederholungen';
  $(`${vor}fehler`).textContent = '';
}

export function liesFelder(vor, u) {
  const gewicht = leseGewicht($(`${vor}gewicht`).value);
  const wiederholungen = leseWiederholungen($(`${vor}wiederholungen`).value);
  $(`${vor}fehler`).textContent = gewicht === null ? 'Gib das Gewicht als Zahl von 0 bis 500 ein, zum Beispiel 12,5.'
    : wiederholungen === null ? `Gib die ${u.messung === 'zeit' ? 'Sekunden' : 'Wiederholungen'} als ganze Zahl von 1 bis 999 ein.` : '';
  if (gewicht !== null && wiederholungen !== null) return { gewicht, wiederholungen };
  $(`${vor}${gewicht === null ? 'gewicht' : 'wiederholungen'}`).focus();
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
    });
  }
}

// ---------- Übungen nach Körperbereich

export const GRUPPEN = ['Beine', 'Brust', 'Rücken', 'Schultern', 'Arme', 'Rumpf'];

export function uebungsListe(zeile, nurGruppe = 'Alle') {
  return GRUPPEN.filter((g) => nurGruppe === 'Alle' || g === nurGruppe).map((g) => neu('section', {},
    neu('h2', {}, g), neu('ul', { class: 'liste' }, zustand.uebungen.filter((u) => u.gruppe === g).map((u) => neu('li', {}, zeile(u))))));
}

export function waehleUebung(danach) {
  $('auswahl-liste').replaceChildren(...uebungsListe((u) => neu('button', { class: 'zeile', onclick: () => { $('auswahl').close(); danach(u); } },
    uebungsZeile(u, undefined, neu('span', { class: 'plus', 'aria-hidden': 'true' }, '+')))));
  $('auswahl').showModal();
  $('auswahl').scrollTop = 0;
}
