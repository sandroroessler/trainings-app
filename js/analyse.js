// Fortschritt pro Übung, Muskelübersicht und Bestwerte
import * as p from './protokoll.js';
import { $, neu, zustand, heute, uebungMit, alleUebungen } from './basis.js';
import { diagramm } from './diagramm.js';
import { zeigeMuskelbild, zeigeKurzbild } from './muskelbild.js';
import { alsListe } from './muskeln.js';

let gewaehlt = null;
let raum = 'Woche';
let zurueck = 0;

// Zeitraum als [erster Tag, letzter Tag, Beschriftung]
function zeitraum() {
  const t = new Date(`${heute()}T12:00`);
  const tag = (d) => p.lokalesDatum(d);
  if (raum === 'Woche') {
    t.setDate(t.getDate() - ((t.getDay() + 6) % 7) - 7 * zurueck);
    const ende = new Date(t);
    ende.setDate(ende.getDate() + 6);
    return [tag(t), tag(ende), zurueck ? `${p.formatiereDatum(tag(t)).slice(0, 6)} bis ${p.formatiereDatum(tag(ende))}` : 'Diese Woche'];
  }
  const von = new Date(t.getFullYear(), t.getMonth() - zurueck, 1, 12);
  return [tag(von), tag(new Date(von.getFullYear(), von.getMonth() + 1, 0, 12)), zurueck ? von.toLocaleDateString('de-CH', { month: 'long', year: 'numeric' }) : 'Dieser Monat'];
}

function zeigeMuskeln(saetze) {
  const [von, bis, titel] = zeitraum();
  $('raum-wahl').replaceChildren(...['Woche', 'Monat'].map((r) => neu('button', { 'aria-pressed': String(r === raum), onclick: () => { raum = r; zurueck = 0; zeigeAnalyse(); } }, r)));
  $('raum-titel').textContent = titel;
  $('raum-vor').disabled = !zurueck;
  $('raum-zurueck').disabled = !saetze.some((s) => s.datum < von);
  $('raum-zurueck').onclick = () => { zurueck++; zeigeAnalyse(); };
  $('raum-vor').onclick = () => { zurueck--; zeigeAnalyse(); };
  const liste = alsListe(saetze.filter((s) => s.datum >= von && s.datum <= bis));
  const grenze = raum === 'Woche' ? 10 : 40;
  const leer = 'In dieser Zeit hast du keine Sätze eingetragen.';
  zeigeKurzbild($('muskel-kurz'), liste, grenze, leer);
  $('muskel-hinweis').hidden = !liste.length;
  // Die drehbare Figur erst laden, wenn man sie sehen will
  const drehbar = () => { if ($('muskel-alle').open) zeigeMuskelbild($('analyse-muskeln'), { Gemacht: liste }, { grenze, leer, inKilo: true }); };
  $('muskel-alle').ontoggle = drehbar;
  drehbar();
}

let alleBestwerte = false;
function zeigeBestwerte(saetze, bekannte) {
  $('bestwerte-alle').hidden = bekannte.length <= 5;
  $('bestwerte-alle').textContent = alleBestwerte ? 'Weniger' : 'Alle anzeigen';
  $('bestwerte-alle').onclick = () => { alleBestwerte = !alleBestwerte; zeigeAnalyse(); };
  $('bestwerte').replaceChildren(...bekannte.map((u) => ({ u, b: p.fortschritt(saetze, u.id, u.messung).bester })).filter((x) => x.b).sort((x, y) => y.b.datum.localeCompare(x.b.datum)).slice(0, alleBestwerte ? undefined : 5)
    .map(({ u, b }) => neu('li', {}, neu('span', { class: 'text' }, neu('strong', {}, u.nameImProtokoll), neu('small', {}, p.tagText(b.datum, heute()))), neu('span', { class: 'wert' }, p.satzText(b)))));
}

export function zeigeAnalyse() {
  const { saetze } = zustand.daten;
  $('muskel-bereich').hidden = !saetze.length;
  if (saetze.length) zeigeMuskeln(saetze);
  const trainiert = new Set(saetze.map((s) => s.uebungId));
  const bekannte = alleUebungen().filter((u) => trainiert.has(u.id));
  $('fortschritt').hidden = !bekannte.length;
  $('analyse-leer').hidden = bekannte.length > 0;
  $('bestwerte-bereich').hidden = !bekannte.length;
  if (!bekannte.length) return;
  zeigeBestwerte(saetze, bekannte);
  if (!bekannte.some((u) => u.id === gewaehlt)) {
    // Zuerst eine Übung zeigen, die schon eine Kurve hat
    const letzte = [...new Set([...saetze].reverse().map((s) => s.uebungId))].filter(uebungMit);
    gewaehlt = letzte.find((id) => p.fortschritt(saetze, id, uebungMit(id).messung).punkte.length > 1) ?? letzte[0];
  }
  $('fortschritt-wahl').replaceChildren(...bekannte.map((u) => neu('option', { value: u.id, selected: u.id === gewaehlt }, u.nameImProtokoll)));
  $('fortschritt-wahl').onchange = (e) => { gewaehlt = e.target.value; zeigeAnalyse(); };
  const f = p.fortschritt(saetze, gewaehlt, uebungMit(gewaehlt).messung);
  const was = { kg: 'Schwerstes Gewicht', s: 'Längste Zeit', 'Min.': 'Längste Zeit', 'Wdh.': 'Meiste Wiederholungen' }[f.einheit];
  $('fortschritt-inhalt').replaceChildren(
    neu('dl', { class: 'kennzahlen' },
      neu('div', {}, neu('dt', {}, 'Bester Satz'), neu('dd', {}, p.satzText(f.bester))),
      neu('div', {}, neu('dt', {}, 'Trainings'), neu('dd', {}, String(f.punkte.length))),
      neu('div', {}, neu('dt', {}, 'Sätze'), neu('dd', {}, String(f.saetze)))),
    neu('h3', {}, `${was} pro Training`),
    ...(f.punkte.length > 1 ? diagramm(f) : [neu('p', { class: 'hinweis' }, 'Ab dem zweiten Trainingstag mit dieser Übung siehst du hier deine Entwicklung.')]));
}
