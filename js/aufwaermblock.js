// Aufwärmteil auf der Trainingsseite: starten, abhaken, ansehen, austauschen
import * as a from './aufwaermen.js';
import { $, neu, aendere, melde, zustand, uebungMit } from './basis.js';
import { starteUhr, stoppeUhr } from './timer.js';

export const GERAETE = { band: 'mit Band', velo: 'Velo auf der Rolle', seil: 'mit Springseil' };
const katalogMit = (id) => zustand.aufwaermen.find((x) => x.id === id);
const umfeld = () => {
  const { aufwaermGeraete, aufwaermTausch } = zustand.daten.einstellungen;
  return { katalog: zustand.aufwaermen, uebungMit, geraete: aufwaermGeraete, tausch: aufwaermTausch };
};
export const mitAufwaermen = (training) => { a.ergaenzeAufwaermen(training, umfeld()); return training; };

const dauer = (s) => (s >= 120 ? `${s % 60 ? `${Math.floor(s / 60)} Min. ${s % 60} s` : `${s / 60} Min.`}` : `${s} s`);
const minuten = (s) => `${Math.round(s / 60)} Min.`;
const laufendes = () => zustand.daten.training?.aufwaermen;
export const aufwaermenOffen = (training) => Boolean(training.aufwaermen) && a.sichtbareTeile(training.aufwaermen).some((t) => !t.erledigt);

let laeuft = null; // Kennung der Übung, deren Zeit gerade läuft
let offen = 0; // Stelle im geöffneten Blatt

function hakeAb(uebungId, erledigt = true) {
  aendere((d) => {
    const t = d.training?.aufwaermen?.teile.find((x) => x.uebungId === uebungId);
    if (t) t.erledigt = erledigt;
  });
}

function starte(teil) {
  const x = katalogMit(teil.uebungId);
  laeuft = teil.uebungId;
  starteUhr({
    sekunden: a.teilSekunden(laufendes(), teil), text: x.name, halbzeit: x.proSeite && 'Seite wechseln', fertigText: 'Aufgewärmt', fertigZeit: 'Weiter geht’s',
    fertig: () => { laeuft = null; hakeAb(x.id); },
    abbruch: () => { laeuft = null; document.dispatchEvent(new Event('daten-geaendert')); },
  });
  document.dispatchEvent(new Event('daten-geaendert'));
}

function tippe(teil) {
  if (teil.erledigt) return hakeAb(teil.uebungId, false);
  if (laeuft !== teil.uebungId) return starte(teil);
  laeuft = null;
  stoppeUhr();
  return hakeAb(teil.uebungId);
}

function zeile(teil, stelle, dran) {
  const x = katalogMit(teil.uebungId);
  const name = x?.name ?? 'Unbekannte Übung';
  const s = a.teilSekunden(laufendes(), teil);
  const zusatz = [dauer(s), x?.proSeite && 'nach der Hälfte Seite wechseln', GERAETE[x?.geraet] !== name && GERAETE[x?.geraet]].filter(Boolean).join(', ');
  const aktiv = laeuft === teil.uebungId;
  return neu('li', { class: `satz-zeile${teil.erledigt ? ' erledigt' : ''}${dran || aktiv ? ' dran' : ''}` },
    neu('button', { class: 'satz-werte', 'aria-label': `${name}, ${zusatz}, Anleitung`, onclick: () => oeffne(stelle) }, neu('span', {}, neu('strong', {}, name), neu('small', {}, zusatz))),
    neu('button', { class: 'haken', 'aria-label': teil.erledigt ? `${name} erledigt, wieder öffnen` : aktiv ? `${name} fertig` : `${name} starten`, onclick: () => tippe(teil) }, teil.erledigt ? '✓' : aktiv ? 'Fertig' : 'Start'));
}

export function aufwaermBlock(training) {
  const w = training.aufwaermen;
  if (!w) return null;
  const teile = a.sichtbareTeile(w);
  const fertig = teile.filter((t) => t.erledigt).length;
  const naechster = teile.find((t) => !t.erledigt);
  const e = training.uebungen.find((x) => x.saetze.some((s) => s.anteil));
  const saetze = e?.saetze.filter((s) => s.anteil).length;
  const kuerze = () => aendere((d) => { a.setzeKurz(d.training, !w.kurz); });
  return neu('article', { class: 'uebungs-block aufwaermen' },
    neu('details', { open: Boolean(naechster) },
      neu('summary', {}, neu('h2', {}, 'Aufwärmen'), neu('span', {}, naechster ? `etwa ${minuten(a.aufwaermSekunden(training))}, ${fertig} von ${teile.length}` : 'Erledigt ✓')),
      neu('ol', { class: 'satz-liste' }, teile.map((t) => zeile(t, w.teile.indexOf(t), t === naechster && !laeuft))),
      e && neu('p', { class: 'hinweis' }, `Danach ${saetze === 1 ? 'ein leichter Aufwärmsatz' : `${saetze} leichte Aufwärmsätze`} ${uebungMit(e.uebungId)?.name ?? ''}. Das Gewicht rechnet die App aus.`),
      naechster && neu('div', { class: 'reihe still' }, neu('button', { onclick: kuerze }, w.kurz ? 'Wieder in voller Länge' : 'Wenig Zeit? Kürzen'))));
}

// ---------- Anleitung und Austausch

function oeffne(stelle) {
  offen = stelle;
  const teil = laufendes().teile[stelle];
  const x = katalogMit(teil.uebungId);
  if (!x) return zeigeTausch();
  const geprueft = zustand.daten.einstellungen.geprueft.includes(x.id);
  $('warm-titel').textContent = x.name;
  $('warm-inhalt').replaceChildren(
    neu('p', { class: 'hinweis' }, `Englisch: ${x.englisch}`),
    neu('ol', { class: 'schritte' }, x.schritte.map((s) => neu('li', {}, s))),
    neu('dl', { class: 'tipps' }, [['Häufiger Fehler', x.fehler], ['Leichter', x.leichter], ['Schwerer', x.schwerer]].flatMap(([t, w]) => [neu('dt', {}, t), neu('dd', {}, w)])),
    neu('label', { class: 'schalter' }, neu('input', { type: 'checkbox', checked: geprueft, onchange: (ev) => {
      aendere((d) => { d.einstellungen.geprueft = d.einstellungen.geprueft.filter((i) => i !== x.id).concat(ev.target.checked ? x.id : []); }, true);
    } }), neu('span', {}, 'Von mir geprüft. Ohne Haken gilt der Text als ungeprüft.')),
    neu('button', { class: 'zweit', onclick: zeigeTausch }, 'Andere Übung wählen'));
  if (!$('warm-blatt').open) $('warm-blatt').showModal();
  $('warm-blatt').scrollTop = 0;
  return undefined;
}

function zeigeTausch() {
  const { training, einstellungen } = zustand.daten;
  $('warm-titel').textContent = 'Andere Übung wählen';
  $('warm-inhalt').replaceChildren(
    neu('p', { class: 'hinweis' }, 'Die passendsten stehen oben. Die App merkt sich deine Wahl für das nächste Mal.'),
    neu('ul', { class: 'liste' }, a.alternativen(training, offen, umfeld()).map((x) => neu('li', {}, neu('button', { class: 'zeile', onclick: () => tausche(x) },
      neu('span', { class: 'text' }, neu('strong', {}, x.name), x.geraet !== 'ohne' && neu('small', {}, `${GERAETE[x.geraet]}${einstellungen.aufwaermGeraete.includes(x.geraet) ? '' : ', nicht als vorhanden markiert'}`)))))));
  if (!$('warm-blatt').open) $('warm-blatt').showModal();
  $('warm-blatt').scrollTop = 0;
}

function tausche(x) {
  $('warm-blatt').close();
  if (laeuft === laufendes().teile[offen].uebungId) { laeuft = null; stoppeUhr(); }
  if (aendere((d) => {
    const t = d.training.aufwaermen.teile[offen];
    Object.assign(t, { uebungId: x.id, erledigt: false });
    if (x.id === t.von) delete d.einstellungen.aufwaermTausch[t.von];
    else d.einstellungen.aufwaermTausch[t.von] = x.id;
  })) melde(`${x.name} gewählt`);
}
