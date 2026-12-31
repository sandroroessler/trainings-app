// Muskelübersicht: ruhig stehende Figur, nur die trainierten Muskelgruppen farbig
import { neu, uebungMit } from './basis.js';
import { MUSKELN, toene, zaehleMuskeln, staerkeVon } from './muskeln.js';
import { holeFigur, ladeFigur } from './figurbuehne.js';

const WORTE = { stark: 'stark', mittel: 'mittel', wenig: 'wenig' };
export const saetzeText = (n) => (n === 1 ? '1 Satz' : `${String(n).replace('.', ',')} Sätze`);

export const staerkenAus = (teile, grenze) => Object.fromEntries(Object.entries(teile).map(([t, n]) => [t, staerkeVon(n, grenze)]));

// ---------- Standbilder: zeigen die Muskeln, ohne dass die 3D-Figur ständig rechnet

const GROESSE = { width: 400, height: 1000 };
const fotos = new Map(); // Muskelstärken → { fertig: [vorne, hinten] } oder { laeuft }

async function fotografiere(schluessel, staerken) {
  const bilder = [0, 180].map((winkel) => ({ winkel, leinwand: Object.assign(document.createElement('canvas'), GROESSE) }));
  (await ladeFigur()).fotografiere(staerken, bilder);
  const fertig = bilder.map((x) => x.leinwand);
  fotos.set(schluessel, { fertig });
  if (fotos.size > 4) fotos.delete(fotos.keys().next().value);
  return fertig;
}

// seite: 0 vorne, 1 hinten. Zuerst erscheint die graue Figur, die farbige folgt, sobald sie gezeichnet ist.
export function figurBild(seite, staerken, text) {
  const grau = neu('img', { ...GROESSE, class: 'figurbild', src: `data/figur/ruhe-${seite ? 'hinten' : 'vorne'}.webp`, alt: text });
  if (!Object.keys(staerken).length) return grau;
  const schluessel = JSON.stringify(Object.entries(staerken).sort());
  const farbig = (fertig) => {
    const e = neu('canvas', { ...GROESSE, class: 'figurbild', role: 'img', 'aria-label': text });
    if (!text) e.setAttribute('aria-hidden', 'true');
    e.style.cssText = grau.style.cssText;
    e.getContext('2d').drawImage(fertig[seite], 0, 0);
    return e;
  };
  const da = fotos.get(schluessel);
  if (da?.fertig) return farbig(da.fertig);
  const laeuft = da?.laeuft ?? fotografiere(schluessel, staerken);
  if (!da) fotos.set(schluessel, { laeuft });
  laeuft.then((fertig) => grau.replaceWith(farbig(fertig))).catch((fehler) => { console.error(fehler); fotos.delete(schluessel); });
  return grau;
}

// Kurzfassung: Figur von vorne und hinten, daneben die meisttrainierten Muskeln
export function zeigeKurzbild(ort, liste, grenze, leer) {
  const { teile, gruppen } = zaehleMuskeln(liste, uebungMit);
  const staerken = staerkenAus(teile, grenze);
  const eintraege = Object.entries(gruppen).sort(([, a], [, b]) => b - a).slice(0, 5);
  ort.replaceChildren(neu('div', { class: 'kurzbild' }, neu('div', { class: 'figuren' }, figurBild(0, staerken, 'Trainierte Muskeln vorne'), figurBild(1, staerken, 'Trainierte Muskeln hinten')),
    eintraege.length ? neu('ul', { class: 'muskeln' }, eintraege.map(([g, n]) => { const punkt = neu('i'); punkt.style.background = MUSKELN[g].farbe; return neu('li', {}, punkt, neu('span', { class: 'name' }, MUSKELN[g].name), neu('small', {}, saetzeText(n))); })) : neu('p', { class: 'hinweis' }, leer)));
}

// ---------- Drehbare 3D-Figur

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
  const staerken = staerkenAus(teile, z.grenze);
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
