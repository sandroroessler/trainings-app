// Muskelübersicht: ruhig stehende Figur, nur die trainierten Muskelgruppen farbig
import { neu, uebungMit } from './basis.js';
import { MUSKELN, toene, zaehleMuskeln, staerkeVon } from './muskeln.js';
import { holeFigur } from './figurbuehne.js';

const WORTE = { stark: 'stark', mittel: 'mittel', wenig: 'wenig' };
const saetzeText = (n) => (n === 1 ? '1 Satz' : `${String(n).replace('.', ',')} Sätze`);

// daten: { Geplant: [{ uebungId, saetze }], Gemacht: […] } oder nur eine Liste. grenze: ab so vielen Sätzen gilt «stark».
export function zeigeMuskelbild(ort, daten, { grenze = 6, leer = 'Hier sind noch keine Sätze.' } = {}) {
  const z = ort.muskelbild ??= baue(ort);
  Object.assign(z, { daten, grenze, leer });
  if (!(z.wahl in daten)) z.wahl = Object.keys(daten).at(-1);
  zeichne(z);
}

function baue(ort) {
  const z = { winkel: 0 };
  z.hinweis = neu('p', { class: 'buehne-fehler' }, 'Figur wird geladen …');
  z.buehne = neu('div', { class: 'buehne klein' }, z.hinweis);
  z.umschalter = neu('div', { class: 'umschalter', role: 'group', 'aria-label': 'Anzeige' });
  const seite = (text, winkel) => neu('button', { onclick: () => { z.winkel = winkel; holeFigur(z.buehne).then((f) => f.dreheZu(winkel)).catch(() => {}); } }, text);
  z.liste = neu('ul', { class: 'muskeln muskel-saetze' });
  ort.replaceChildren(z.umschalter, z.buehne, neu('div', { class: 'steuerung' }, neu('p', {}, 'Mit dem Finger drehen'), seite('Vorne', 0), seite('Hinten', 180)), z.liste);
  return z;
}

async function zeichne(z) {
  const namen = Object.keys(z.daten);
  z.umschalter.hidden = namen.length < 2;
  z.umschalter.replaceChildren(...namen.map((n) => neu('button', { 'aria-pressed': String(n === z.wahl), onclick: () => { z.wahl = n; zeichne(z); } }, n)));
  const { teile, gruppen } = zaehleMuskeln(z.daten[z.wahl], uebungMit);
  const eintraege = Object.entries(gruppen).sort(([, a], [, b]) => b - a);
  z.liste.replaceChildren(...(eintraege.length ? eintraege.map(([g, n]) => {
    const staerke = staerkeVon(n, z.grenze);
    const punkt = neu('i');
    punkt.style.background = toene(MUSKELN[g].farbe, staerke);
    return neu('li', {}, punkt, neu('span', { class: 'name' }, MUSKELN[g].name), neu('small', {}, `${saetzeText(n)}, ${WORTE[staerke]}`));
  }) : [neu('li', { class: 'hinweis' }, z.leer)]));
  const staerken = Object.fromEntries(Object.entries(teile).map(([t, n]) => [t, staerkeVon(n, z.grenze)]));
  try {
    const f = await holeFigur(z.buehne);
    // Inzwischen kann eine andere Seite offen sein. Dann gehört die Figur schon dorthin.
    if (!z.buehne.offsetParent) return;
    z.hinweis.hidden = true;
    f.zeigeMuskeln(staerken, z.winkel);
  } catch (fehler) {
    console.error(fehler);
    z.hinweis.textContent = 'Die 3D-Figur lässt sich auf diesem Gerät nicht anzeigen.';
  }
}
