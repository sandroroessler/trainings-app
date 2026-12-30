// Gemeinsames für alle Ansichten: Daten, Meldungen und kleine Bausteine
import { laden, speichern } from './speicher.js';
import { lokalesDatum } from './protokoll.js';

export const $ = (id) => document.getElementById(id);
export const heute = () => lokalesDatum();
export const zustand = { daten: laden(), uebungen: [], vorlagen: [] };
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

let uhr;
export function melde(text) {
  $('meldung').textContent = text;
  clearTimeout(uhr);
  uhr = setTimeout(() => { $('meldung').textContent = ''; }, 3500);
}

// Erst speichern, dann übernehmen. So zeigt die App nie etwas an, das nicht gespeichert ist.
export function aendere(aenderung) {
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
  document.dispatchEvent(new Event('daten-geaendert'));
  return true;
}

export const vorschaubild = (u) => neu('img', { src: `data/vorschau/${u.id}.webp`, alt: '', width: 72, height: 72, loading: 'lazy' });

export function uebungsZeile(u, inhalt, rechts) {
  return [vorschaubild(u), neu('span', { class: 'text' }, neu('strong', {}, u.name), neu('small', {}, inhalt ?? u.zusatz)), rechts ?? neu('span', { class: 'pfeil', 'aria-hidden': 'true' })];
}
