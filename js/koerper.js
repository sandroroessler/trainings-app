// Körperwerte: Gewicht und Umfänge mit Kurve
import * as p from './protokoll.js';
import { $, neu, aendere, melde, zustand, heute, zeigeFehler } from './basis.js';
import { diagramm } from './diagramm.js';

export const WERTE = {
  gewicht: ['Körpergewicht', 'kg'], brust: ['Brustumfang', 'cm'], bauch: ['Bauchumfang', 'cm'], taille: ['Taille', 'cm'], huefte: ['Hüfte', 'cm'],
  oberarm: ['Oberarm', 'cm'], oberschenkel: ['Oberschenkel', 'cm'], wade: ['Wade', 'cm'],
};
let art = 'gewicht';
const eintraege = (a) => zustand.daten.koerper.filter((x) => x.art === a).sort((x, y) => x.datum.localeCompare(y.datum));

export function zeigeKoerper(gewuenscht) {
  // Der Wunsch aus der Adresse gilt nur beim Öffnen, danach wählst du selbst
  if (Object.hasOwn(WERTE, gewuenscht ?? '') && location.hash.endsWith(`/${gewuenscht}`)) {
    art = gewuenscht;
    history.replaceState(null, '', '#/koerper');
  }
  $('koerper-wahl').replaceChildren(...Object.entries(WERTE).map(([a, [name, einheit]]) => {
    const letzter = eintraege(a).at(-1);
    return neu('button', { 'aria-pressed': String(a === art), onclick: () => { art = a; zeigeKoerper(); } }, neu('span', {}, name), neu('strong', {}, letzter ? `${p.formatiereZahl(letzter.wert)} ${einheit}` : '–'));
  }));
  const [name, einheit] = WERTE[art];
  const liste = eintraege(art);
  $('koerper-titel').textContent = name;
  $('koerper-name').textContent = `${name} in ${einheit}`;
  zeigeFehler('koerper-fehler');
  if (!$('koerper-datum').value) $('koerper-datum').value = heute();
  $('koerper-datum').max = heute();
  const unterschied = liste.length > 1 ? Math.round((liste.at(-1).wert - liste[0].wert) * 10) / 10 : null;
  $('koerper-verlauf').replaceChildren(...(liste.length > 1 ? diagramm({ punkte: liste, einheit, rand: 0.01 }) : []),
    unterschied !== null && neu('p', { class: 'hinweis' }, `Seit dem ${p.formatiereDatum(liste[0].datum)}: ${unterschied > 0 ? '+' : ''}${p.formatiereZahl(unterschied)} ${einheit}`) || '',
    neu('ul', { class: 'saetze' }, [...liste].reverse().map((x) => neu('li', {}, neu('span', { class: 'nr breit' }, p.formatiereDatum(x.datum)), neu('span', { class: 'wert' }, `${p.formatiereZahl(x.wert)} ${einheit}`),
      neu('button', { 'aria-label': `${name} vom ${p.formatiereDatum(x.datum)} löschen`, onclick: () => { if (confirm(`${p.formatiereZahl(x.wert)} ${einheit} vom ${p.formatiereDatum(x.datum)} löschen?`)) aendere((d) => { d.koerper = d.koerper.filter((k) => k.id !== x.id); }); } }, 'Löschen')))));
}

export function richteKoerperEin() {
  $('koerper-formular').addEventListener('submit', (e) => {
    e.preventDefault();
    const wert = p.leseGewicht($('koerper-wert').value);
    const datum = $('koerper-datum').value;
    if (!wert) { zeigeFehler('koerper-fehler', 'Gib eine Zahl ein, zum Beispiel 74,5.', ['koerper-wert']); return; }
    if (!datum || datum > heute()) { zeigeFehler('koerper-fehler', 'Wähle ein Datum bis heute.', ['koerper-datum']); return; }
    const vorhanden = eintraege(art).find((x) => x.datum === datum);
    if (vorhanden && !confirm(`Für diesen Tag steht schon ${p.formatiereZahl(vorhanden.wert)}. Durch ${p.formatiereZahl(wert)} ersetzen?`)) return;
    document.activeElement?.blur();
    if (aendere((d) => {
      if (vorhanden) d.koerper.find((x) => x.id === vorhanden.id).wert = wert;
      else d.koerper.push({ id: p.neueId(), art, datum, wert });
    })) { $('koerper-wert').value = ''; melde(`${WERTE[art][0]} gespeichert`); }
  });
}
