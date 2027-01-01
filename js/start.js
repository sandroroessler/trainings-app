// Startseite: nächstes Training, diese Woche mit der Muskelfigur, letztes Training und Bestwert
import * as p from './protokoll.js';
import * as m from './modell.js';
import { $, neu, aendere, melde, zustand, heute, uebungMit, alleUebungen } from './basis.js';
import { zeigeErinnerung } from './sicherung.js';
import { starteTraining } from './training.js';
import { neuesWorkout, umfang } from './workouts.js';
import { offeneTermine, verpasst, holeNach, lasseAus } from './termine.js';
import { zeigeKontrollHinweis } from './kontrollblatt.js';
import { terminText } from './planen.js';
import { MUSKELN, alsListe, zaehleMuskeln } from './muskeln.js';
import { figurBild, staerkenAus, saetzeText } from './muskelbild.js';

const WOCHENTAGE = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
const GRENZE = 10; // Sätze pro Woche, ab denen ein Muskel als stark trainiert gilt
// Wo ein Muskel auf dem Standbild liegt: Anteil der Breite und der Höhe
const PUNKTE = [
  { brust: [0.65, 0.215], schultern: [0.76, 0.2], bizeps: [0.79, 0.28], unterarme: [0.88, 0.385], bauch: [0.6, 0.35], vorne: [0.69, 0.58], waden: [0.72, 0.8] },
  { ruecken: [0.63, 0.27], schultern: [0.77, 0.2], trizeps: [0.82, 0.29], unterarme: [0.9, 0.39], gesaess: [0.6, 0.455], hinten: [0.62, 0.62], waden: [0.66, 0.78] },
];
const GRENZE_PLAN = 4; // dasselbe für ein einzelnes Training
let anzeige = null; // 'plan', 'woche' oder null: passend zum Tag
let gewaehlt = null; // 0 vorne, 1 hinten, null: die Seite mit mehr Sätzen

// Das nächste geplante Training, sonst das Workout, das als Nächstes an der Reihe ist
function naechstes() {
  const { daten } = zustand;
  const termin = offeneTermine(daten, heute()).find((t) => daten.workouts.some((x) => x.id === t.workoutId && x.uebungen.length));
  return { termin, w: termin ? daten.workouts.find((x) => x.id === termin.workoutId) : m.naechstesWorkout(daten) };
}

function zeigeNaechstes() {
  const { daten } = zustand;
  const { training } = daten;
  const { termin, w } = naechstes();
  const block = (oben, titel, unten, knopf) => [neu('div', {}, neu('p', {}, oben), neu('h1', { tabindex: '-1' }, titel), neu('p', {}, unten)), knopf];
  if (training) {
    const { erledigt, gesamt } = m.stand(training, daten.saetze);
    $('start-training').replaceChildren(...block('Läuft gerade', training.name, `${erledigt} von ${gesamt} Sätzen`, neu('a', { class: 'haupt', href: '#/training' }, 'Weiter')));
  } else if (w) {
    $('start-training').replaceChildren(...block(termin ? `Geplant: ${terminText(termin)}` : 'Nächstes Training', w.name, umfang(w), neu('button', { class: 'haupt', onclick: () => starteTraining(w) }, 'Starten')));
  } else {
    $('start-training').replaceChildren(...block('Nächstes Training', 'Noch keines', 'Stelle dein erstes Workout zusammen.', neu('button', { class: 'haupt', onclick: neuesWorkout }, 'Erstellen')));
  }
}

function zeigeVerpasst() {
  const t = verpasst(zustand.daten, heute());
  $('start-verpasst').hidden = !t;
  if (!t) return;
  const { termine, verschoben } = holeNach(zustand.daten.termine, t.id, heute());
  const folge = verschoben.length ? ` ${verschoben.map((x) => `«${x.name}» rückt auf ${p.tagText(x.datum, heute()).replace('Morgen', 'morgen')}`).join(', ')}.` : '';
  $('start-verpasst').replaceChildren(
    neu('p', {}, neu('strong', {}, 'Training verpasst'), neu('small', {}, `«${t.name}» von ${p.tagText(t.datum, heute()).replace('Gestern', 'gestern')}.${folge}`)),
    neu('div', { class: 'reihe' },
      neu('button', { class: 'betont', onclick: () => { if (aendere((d) => { d.termine = termine; })) melde(`«${t.name}» ist jetzt heute geplant`); } }, 'Heute nachholen'),
      neu('button', { onclick: () => { if (aendere((d) => { d.termine = lasseAus(d.termine, heute()); })) melde('Ausgelassen. Weiter geht es nach Plan.'); } }, 'Auslassen')));
}

function tagZeile(datum, i) {
  const { saetze, trainings } = zustand.daten;
  const ist = datum === heute();
  const eigene = saetze.filter((s) => s.datum === datum);
  const vom = trainings.filter((t) => t.datum === datum);
  const geplant = !eigene.length && offeneTermine(zustand.daten, heute()).find((t) => t.datum === datum);
  const inhalt = [ist ? 'Heute' : WOCHENTAGE[i], eigene.length > 0 && neu('small', {}, vom.length ? vom.map((t) => t.name).join(', ') : saetzeText(eigene.length)), geplant && neu('small', {}, geplant.name)];
  return neu('li', { class: `${eigene.length ? 'ja' : ''}${ist ? ' heute' : ''}${geplant ? ' plan' : ''}` }, vom.length ? neu('a', { href: `#/bericht/${vom.at(-1).id}` }, inhalt) : neu('span', {}, inhalt));
}

// Verteilt die Beschriftungen untereinander, ohne dass sie sich berühren
export function verteile(wunsch, abstand, bis) {
  const y = [];
  wunsch.forEach((w, i) => { y[i] = Math.max(w, i ? y[i - 1] + abstand : 0); });
  for (let i = y.length - 1; i >= 0; i--) y[i] = Math.max(0, Math.min(y[i], i === y.length - 1 ? bis : y[i + 1] - abstand));
  return y;
}

function drehPfeil() {
  const pfeil = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  for (const [k, w] of Object.entries({ class: 'i', viewBox: '0 0 24 24', 'aria-hidden': 'true' })) pfeil.setAttribute(k, w);
  const p = document.createElementNS(pfeil.namespaceURI, 'path');
  p.setAttribute('d', 'M4 12.500c0 2.800 3.600 4.500 8 4.500s8-1.700 8-4.500S16.400 8 12 8M15 5l-3 3 3 3');
  pfeil.append(p);
  return pfeil;
}

function zeigeWoche() {
  const montag = new Date(`${p.wochenbeginn(heute())}T12:00`);
  const tage = WOCHENTAGE.map((_, i) => p.lokalesDatum(new Date(montag.getFullYear(), montag.getMonth(), montag.getDate() + i)));
  const diese = zustand.daten.saetze.filter((s) => s.datum >= tage[0] && s.datum <= tage[6]);
  const { termin, w } = naechstes();
  const plan = zustand.daten.training ?? w;
  // Vor dem Training zeigt die Figur, was drankommt, danach die ganze Woche. Umschalten geht immer.
  const geplant = Boolean(plan) && (anzeige ?? (!zustand.daten.training && !diese.some((s) => s.datum === heute()) ? 'plan' : 'woche')) === 'plan';
  $('held-wahl').hidden = !plan;
  $('held-wahl').replaceChildren(...[['plan', zustand.daten.training || termin?.datum === heute() ? 'Heute dran' : 'Nächstes Training'], ['woche', 'Diese Woche']].map(([art, name]) => neu('button', { 'aria-pressed': String(geplant === (art === 'plan')), onclick: () => { anzeige = art; gewaehlt = null; zeigeWoche(); $('held-wahl').querySelector('[aria-pressed="true"]').focus({ preventScroll: true }); } }, name)));
  const liste = geplant ? plan.uebungen.map((e) => ({ uebungId: e.uebungId, saetze: e.saetze.filter((s) => s.art !== 'aufwaermen').length })) : alsListe(diese);
  const { teile, gruppen } = zaehleMuskeln(liste, uebungMit);
  const summe = (seite) => Object.keys(PUNKTE[seite]).reduce((n, g) => n + (gruppen[g] ?? 0), 0);
  const seite = gewaehlt ?? (summe(1) > summe(0) ? 1 : 0);
  const staerken = staerkenAus(teile, geplant ? GRENZE_PLAN : GRENZE);
  const namen = ['vorne', 'hinten'];

  // Platz aufteilen: links die Tage, in der Mitte die Figur, rechts die Namen der Muskeln
  const held = $('held');
  const breite = held.clientWidth;
  const eng = breite < 360;
  const rechts = breite - (eng ? 86 : 98);
  const links = eng ? 100 : breite >= 500 ? 166 : 118;
  const b = Math.min(190, rechts - links - 6);
  const h = b * 2.5;
  const hoehe = Math.max(h + 22, 414);
  const x0 = links + (rechts - links - 6 - b) / 2;
  const y0 = (hoehe - h) / 2 - 6;
  held.style.height = `${hoehe}px`;
  const setze = (e, stil) => { for (const [k, w] of Object.entries(stil)) e.style[k] = typeof w === 'number' ? `${w}px` : w; return e; };

  const gezeigt = Object.entries(gruppen).filter(([g]) => PUNKTE[seite][g]).sort(([, a], [, c]) => c - a).slice(0, 3)
    .map(([g, n]) => ({ g, n, x: x0 + PUNKTE[seite][g][0] * b, y: y0 + PUNKTE[seite][g][1] * h })).sort((a, c) => a.y - c.y);
  const oben = verteile(gezeigt.map((e) => e.y - 24), 56, hoehe - 130);
  const linien = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  linien.setAttribute('aria-hidden', 'true');
  gezeigt.forEach((e, i) => {
    const form = (tag, a) => { const f = document.createElementNS(linien.namespaceURI, tag); for (const [k, w] of Object.entries(a)) f.setAttribute(k, w); linien.append(f); };
    form('path', { d: `M${e.x} ${e.y}L${rechts - 22} ${oben[i] + 10}H${rechts - 5}` });
    form('circle', { cx: e.x, cy: e.y, r: 2.5 });
  });
  held.replaceChildren(
    neu('h2', { class: 'vh' }, 'Diese Woche'),
    neu('ol', { class: 'woche' }, tage.map(tagZeile)),
    setze(neu('div', { class: 'boden' }), { left: x0 + b * 0.1, top: y0 + h - 20, width: b * 0.8, height: 26 }),
    setze(figurBild(seite, staerken, `Figur von ${namen[seite]} mit den Muskeln ${geplant ? `von ${plan.name}` : 'dieser Woche'}`), { left: x0, top: y0, width: b, height: h }),
    linien,
    ...gezeigt.map((e, i) => setze(neu('p', { class: 'marke' }, neu('strong', {}, MUSKELN[e.g].kurz ?? MUSKELN[e.g].name), saetzeText(e.n)), { left: rechts, top: oben[i] })),
    ...(Object.keys(gruppen).length ? [] : [setze(neu('p', { class: 'marke' }, 'Was du trainierst, wird hier farbig.'), { left: rechts, top: 60 })]),
    setze(neu('button', { class: 'drehen', 'aria-label': `Figur von ${namen[1 - seite]} zeigen`, onclick: () => { gewaehlt = 1 - seite; zeigeWoche(); document.querySelector('.drehen').focus({ preventScroll: true }); } },
      drehPfeil(), neu('span', {}, seite ? 'Vorne' : 'Rücken')), { left: rechts }));
}

function zeigeUnten() {
  const { daten } = zustand;
  const kasten = (ziel, titel, wert, zusatz) => neu('a', { href: `#/${ziel}` }, neu('small', {}, titel), neu('strong', {}, wert), neu('small', {}, zusatz));
  const letztes = [...daten.trainings].sort((a, b) => a.start.localeCompare(b.start)).at(-1);
  const b = letztes && m.bericht(daten, letztes.id);
  const trainiert = new Set(daten.saetze.map((s) => s.uebungId));
  const best = p.letzterBestwert(daten.saetze, alleUebungen().filter((u) => trainiert.has(u.id)));
  const gewicht = daten.koerper.filter((x) => x.art === 'gewicht').sort((x, y) => x.datum.localeCompare(y.datum)).at(-1);
  const tag = (d) => p.tagText(d, heute());
  $('start-unten').replaceChildren(...[
    best && kasten('verlauf', 'Letzter Bestwert', p.satzText(best.satz), `${best.uebung.name}, ${tag(best.satz.datum)}`),
    gewicht && kasten('koerper', 'Körpergewicht', `${p.formatiereZahl(gewicht.wert)} kg`, tag(gewicht.datum)),
    b && kasten(`bericht/${letztes.id}`, 'Letztes Training', b.name, `${tag(b.datum)}, ${b.minuten} Min.`),
  ].filter(Boolean).slice(0, 2));
}

export function zeigeStart() {
  $('start-datum').textContent = new Date().toLocaleDateString('de-CH', { weekday: 'long', day: 'numeric', month: 'long' });
  zeigeNaechstes();
  zeigeVerpasst();
  zeigeKontrollHinweis();
  zeigeErinnerung();
  // Immer nur ein Hinweis aufs Mal, der wichtigste zuerst
  const hinweise = ['start-verpasst', 'start-kontrolle', 'start-sicherung'].map($).filter((e) => !e.hidden);
  for (const e of hinweise.slice(1)) e.hidden = true;
  zeigeWoche();
  zeigeUnten();
}

export function richteStartEin() {
  let breite = 0;
  new ResizeObserver(([e]) => {
    if (!e.contentRect.width || e.contentRect.width === breite) return;
    breite = e.contentRect.width;
    zeigeWoche();
  }).observe($('held'));
}
