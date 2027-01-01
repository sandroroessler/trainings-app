// Workouts zusammenstellen, ordnen, archivieren und starten
import * as p from './protokoll.js';
import * as m from './modell.js';
import { $, neu, aendere, melde, zustand, heute, gehe, uebungMit, alleUebungen, uebungsZeile, vorschaubild } from './basis.js';
import { waehleUebung } from './uebungsliste.js';
import { starteTraining } from './training.js';
import { plane, terminText } from './planen.js';
import { offeneTermine, nachTermin } from './termine.js';
import { ersatzFuer, passtZuGeraeten } from './katalog.js';
import { zeigeMuskelbild } from './muskelbild.js';

const PAUSEN = [[0, 'Ohne Pause'], [30, '30 Sekunden'], [45, '45 Sekunden'], [60, '1 Minute'], [90, '1 Minute 30'], [120, '2 Minuten'], [180, '3 Minuten'], [240, '4 Minuten']];
const saetzeText = (n) => (n === 1 ? '1 Satz' : `${n} Sätze`);
const uebungenText = (n) => (n === 1 ? '1 Übung' : `${n} Übungen`);
export const umfang = (w) => `${uebungenText(w.uebungen.length)}, ${saetzeText(w.uebungen.reduce((n, e) => n + e.saetze.length, 0))}`;
let sortiert = false;

function legeAn(name, uebungen = []) {
  const workout = { id: p.neueId(), name, archiviert: false, uebungen };
  return aendere((d) => { d.workouts.push(workout); }) ? workout : null;
}

const bilder = (uebungen) => neu('div', { class: 'bilder' }, uebungen.map((e) => uebungMit(e.uebungId)).filter(Boolean).slice(0, 6).map(vorschaubild));

// «termin»: wann das Workout das nächste Mal dran ist. Nur das allernächste bekommt den dunklen Knopf.
function karte(w, sichtbare, i, termin, dran) {
  const letztes = zustand.daten.trainings.filter((t) => t.workoutId === w.id).at(-1);
  const info = `${uebungenText(w.uebungen.length)}, ${letztes ? `zuletzt am ${p.formatiereDatum(letztes.datum)}` : 'noch nie trainiert'}`;
  const tausche = (j) => aendere((d) => {
    const [a, b] = [w.id, sichtbare[j].id].map((id) => d.workouts.findIndex((x) => x.id === id));
    [d.workouts[a], d.workouts[b]] = [d.workouts[b], d.workouts[a]];
  });
  return neu('article', { class: 'karte' },
    termin && neu('p', { class: dran ? 'geplant-am dran' : 'geplant-am' }, termin.datum === heute() ? `Heute geplant, ${termin.zeit}` : `${dran ? 'Als Nächstes' : 'Geplant'}: ${terminText(termin)}`),
    neu('a', { class: 'karten-link', href: `#/workout/${w.id}` }, neu('span', {}, neu('strong', {}, w.name), neu('small', {}, info)), neu('span', { class: 'pfeil', 'aria-hidden': 'true' })),
    bilder(w.uebungen),
    sortiert
      ? neu('div', { class: 'reihe' },
        neu('button', { disabled: i === 0, 'aria-label': `${w.name} nach oben`, onclick: () => tausche(i - 1) }, '↑ Nach oben'),
        neu('button', { disabled: i === sichtbare.length - 1, 'aria-label': `${w.name} nach unten`, onclick: () => tausche(i + 1) }, '↓ Nach unten'))
      : neu('button', { class: dran === false ? 'zweit' : dran ? 'haupt dran' : 'haupt', onclick: () => starteTraining(w) }, 'Training starten'));
}

export function zeigeWorkouts() {
  const { workouts, training, saetze } = zustand.daten;
  $('weiter-training').hidden = !training;
  if (training) {
    const { erledigt, gesamt } = m.stand(training, saetze);
    $('weiter-training').replaceChildren(neu('h2', {}, training.name), neu('p', {}, `Läuft gerade, ${erledigt} von ${gesamt} Sätzen`), neu('div', { class: 'reihe' }, neu('a', { class: 'knopf betont', href: '#/training' }, 'Weiter trainieren')));
  }
  const aktive = workouts.filter((w) => !w.archiviert);
  const offene = offeneTermine(zustand.daten, heute());
  const reihe = sortiert ? aktive.map((w) => ({ w, termin: null })) : nachTermin(aktive, offene);
  // Ohne Termine sehen alle gleich aus
  const dran = (x, i) => (reihe[0].termin ? i === 0 : undefined);
  $('workouts-liste').replaceChildren(...(aktive.length ? reihe.map((x, i) => karte(x.w, aktive, i, x.termin, dran(x, i))) : [neu('p', { class: 'hinweis' }, 'Noch kein Workout. Stelle dein erstes zusammen.')]));
  if (aktive.length < 2) sortiert = false;
  $('workouts-sortieren').hidden = aktive.length < 2;
  $('workouts-sortieren').textContent = sortiert ? 'Fertig sortiert' : 'Sortieren';
  $('workouts-sortieren').onclick = () => { sortiert = !sortiert; zeigeWorkouts(); };

  const alte = workouts.filter((w) => w.archiviert);
  $('archiv').hidden = !alte.length;
  $('archiv-titel').textContent = `Archiv (${alte.length})`;
  $('archiv-liste').replaceChildren(...alte.map((w) => neu('article', { class: 'karte' }, neu('strong', {}, w.name), neu('div', { class: 'reihe' },
    neu('button', { onclick: () => aendereWorkout(w.id, (x) => { x.archiviert = false; }) }, 'Zurückholen'),
    neu('button', { onclick: () => loesche(w) }, 'Löschen')))));
}

export function neuesWorkout() {
  const w = legeAn(`Mein Workout ${zustand.daten.workouts.length + 1}`);
  if (w) gehe(`workout/${w.id}`);
}

const aendereWorkout = (id, wie, still) => aendere((d) => { wie(d.workouts.find((x) => x.id === id)); }, still);

function loesche(w) {
  if (!confirm(`«${w.name}» löschen? Deine Sätze im Verlauf bleiben erhalten.`)) return;
  gehe('workouts');
  aendere((d) => { d.workouts = d.workouts.filter((x) => x.id !== w.id); });
}

// ---------- Übung tauschen

// «schon»: Übungen, die im Workout bereits vorkommen
export function oeffneTausch(alt, schon, dann) {
  const waehle = (neue) => { $('tausch-blatt').close(); dann(neue); };
  const meine = zustand.daten.einstellungen.geraete;
  const passende = ersatzFuer(alt, alleUebungen().filter((u) => passtZuGeraeten(u, meine) && !schon.includes(u.id)), meine, 40)
    .sort((a, b) => (b.geraet === alt.geraet) - (a.geraet === alt.geraet)).slice(0, 6); // mit demselben Gerät zuerst, sonst bleibt die Reihenfolge
  $('tausch-titel').textContent = `${alt.name} tauschen`;
  $('tausch-liste').replaceChildren(...passende.map((u) => neu('li', {}, neu('button', { class: 'zeile', onclick: () => waehle(u) }, uebungsZeile(u)))));
  $('tausch-suchen').onclick = () => { $('tausch-blatt').close(); waehleUebung(dann); };
  $('tausch-blatt').showModal();
  $('tausch-blatt').scrollTop = 0;
}

function tausche(w, i) {
  const alt = uebungMit(w.uebungen[i].uebungId);
  if (!alt) return;
  oeffneTausch(alt, w.uebungen.map((e) => e.uebungId), (neue) => {
    const andere = zustand.daten.workouts.filter((x) => x.id !== w.id && x.uebungen.some((e) => e.uebungId === alt.id));
    const alle = andere.length > 0 && confirm(`Auch in ${andere.map((x) => `«${x.name}»`).join(', ')} tauschen?`);
    const betroffen = new Set([w.id, ...(alle ? andere.map((x) => x.id) : [])]);
    if (aendere((d) => { for (const x of d.workouts) if (betroffen.has(x.id)) x.uebungen = m.tauscheUebung(x.uebungen, alt.id, neue.id, alt.messung === neue.messung); })) melde(`Getauscht gegen ${neue.name}`);
  });
}

// ---------- Ein Workout bearbeiten

const offene = new Set();

function satzEditor(w, i, j) {
  const e = w.uebungen[i];
  const u = uebungMit(e.uebungId);
  const s = e.saetze[j];
  const name = `Satz ${j + 1}`;
  const setze = (wie, still) => aendereWorkout(w.id, (x) => wie(x.uebungen[i].saetze[j]), still);
  // Leer heisst: Wert vom letzten Mal. Gespeichert wird ohne neu zu zeichnen, damit der Fokus bleibt.
  const feld = (k, einheit, lies) => neu('label', { class: 'mini' }, neu('input', {
    inputmode: k === 'gewicht' ? 'decimal' : 'numeric', autocomplete: 'off', placeholder: 'zuletzt', 'aria-label': `${name}, ${einheit}`, value: s[k] === undefined ? '' : p.formatiereZahl(s[k]),
    onchange: (ev) => {
      const wert = ev.target.value.trim() ? lies(ev.target.value) : undefined;
      if (wert === null) { melde('Das ist keine gültige Zahl.'); ev.target.value = ''; }
      setze((x) => { if (wert === null || wert === undefined) delete x[k]; else x[k] = wert; }, true);
    },
  }), neu('span', {}, einheit));
  return neu('li', {},
    neu('button', { class: 'art', 'aria-label': `${name}, ${s.art === 'aufwaermen' ? 'Aufwärmsatz' : 'normaler Satz'}, umschalten`, onclick: () => setze((x) => { x.art = x.art === 'aufwaermen' ? 'normal' : 'aufwaermen'; }) }, s.art === 'aufwaermen' ? 'Aufw.' : 'Normal'),
    feld('gewicht', 'kg', p.leseGewicht), feld('wiederholungen', u?.messung === 'zeit' ? 's' : 'Wdh.', p.leseWiederholungen),
    neu('button', { class: 'weg', 'aria-label': `${name} entfernen`, disabled: e.saetze.length < 2, onclick: () => aendereWorkout(w.id, (x) => { x.uebungen[i].saetze.splice(j, 1); }) }, '×'));
}

// Zwei Felder «von» und «bis». Sind beide leer, gibt es keinen Bereich.
function bereichFelder(w, i, u) {
  const einheit = u?.messung === 'zeit' ? 'Sekunden' : u?.messung === 'minuten' ? 'Minuten' : 'Wiederholungen';
  const felder = ['von', 'bis'].map((name, k) => neu('input', { inputmode: 'numeric', autocomplete: 'off', placeholder: name, 'aria-label': `${einheit} ${name}`, value: w.uebungen[i].bereich?.[k] ?? '', onchange: () => {
    const texte = felder.map((f) => f.value.trim());
    if (texte.every((t) => !t)) { aendereWorkout(w.id, (x) => { delete x.uebungen[i].bereich; }, true); return; }
    if (texte.some((t) => !t)) return; // das zweite Feld kommt noch
    const bereich = texte.map(p.leseWiederholungen);
    if (!m.istBereich(bereich)) { melde('Der Bereich stimmt nicht. Trage zuerst die kleinere Zahl ein, zum Beispiel 8 und 12.'); return; }
    aendereWorkout(w.id, (x) => { x.uebungen[i].bereich = bereich; }, true);
  } }));
  return neu('div', { class: 'bereich-felder', role: 'group', 'aria-label': `Ziel pro Satz in ${einheit}` }, neu('span', {}, `Ziel pro Satz (${einheit})`), felder[0], neu('span', { 'aria-hidden': 'true' }, '–'), felder[1]);
}

function uebungsEditor(w, i) {
  const e = w.uebungen[i];
  const u = uebungMit(e.uebungId);
  const name = u?.name ?? 'Unbekannte Übung';
  const wie = (f) => aendereWorkout(w.id, (x) => f(x.uebungen[i], x));
  const schiebe = (nach) => aendereWorkout(w.id, (x) => { x.uebungen = p.verschiebe(x.uebungen, i, nach); delete x.uebungen[0].mitVoriger; });
  const warm = e.saetze.filter((s) => s.art === 'aufwaermen').length;
  const info = [saetzeText(e.saetze.length - warm), e.bereich && m.bereichText(e.bereich, u?.messung, true), warm && `${warm} zum Aufwärmen`, e.pause !== undefined && `Pause ${PAUSEN.find(([s]) => s === e.pause)?.[1] ?? `${e.pause} s`}`].filter(Boolean).join(', ');
  const block = neu('details', { open: offene.has(e.id) },
    neu('summary', {}, neu('span', {}, info), neu('span', { class: 'link' }, 'Anpassen')),
    neu('p', { class: 'hinweis' }, 'Leere Felder übernehmen die Werte vom letzten Mal.'),
    neu('ol', { class: 'satz-editor' }, e.saetze.map((_, j) => satzEditor(w, i, j))),
    neu('div', { class: 'reihe still' },
      neu('button', { onclick: () => wie((x) => x.saetze.push({ ...x.saetze.at(-1), art: 'normal' })) }, 'Satz dazu'),
      neu('button', { onclick: () => wie((x) => x.saetze.splice(x.saetze.filter((s) => s.art === 'aufwaermen').length, 0, { art: 'aufwaermen' })) }, 'Aufwärmsatz dazu')),
    bereichFelder(w, i, u),
    neu('label', {}, 'Pause nach jedem Satz', neu('select', { onchange: (ev) => wie((x) => { if (ev.target.value === '') delete x.pause; else x.pause = Number(ev.target.value); }) },
      neu('option', { value: '', selected: e.pause === undefined }, 'Wie in den Einstellungen'), PAUSEN.map(([s, t]) => neu('option', { value: s, selected: e.pause === s }, t)))),
    i > 0 && neu('label', { class: 'schalter' }, neu('input', { type: 'checkbox', checked: Boolean(e.mitVoriger), onchange: (ev) => wie((x) => { if (ev.target.checked) x.mitVoriger = true; else delete x.mitVoriger; }) }), neu('span', {}, 'Supersatz mit der Übung davor')));
  block.addEventListener('toggle', () => { if (block.open) offene.add(e.id); else offene.delete(e.id); });
  return neu('li', { class: `plan-eintrag${e.mitVoriger && i ? ' verbunden' : ''}` },
    e.mitVoriger && i ? neu('p', { class: 'supersatz' }, 'Supersatz') : null,
    neu('div', { class: 'zeile' }, u ? uebungsZeile(u, undefined, neu('span', { class: 'schieber' },
      neu('button', { 'aria-label': `${name} nach oben`, disabled: i === 0, onclick: () => schiebe(i - 1) }, '↑'),
      neu('button', { 'aria-label': `${name} nach unten`, disabled: i === w.uebungen.length - 1, onclick: () => schiebe(i + 1) }, '↓'))) : name),
    block,
    u && neu('button', { class: 'weg', 'aria-label': `${name} gegen eine andere Übung tauschen`, onclick: () => tausche(w, i) }, 'Tauschen'),
    neu('button', { class: 'weg', 'aria-label': `${name} aus dem Workout entfernen`, onclick: () => aendereWorkout(w.id, (x) => { x.uebungen.splice(i, 1); if (x.uebungen[0]) delete x.uebungen[0].mitVoriger; }) }, 'Entfernen'));
}

export function zeigeWorkout(id) {
  const w = zustand.daten.workouts.find((x) => x.id === id);
  if (!w) return false;
  if (document.activeElement !== $('workout-name')) $('workout-name').value = w.name;
  $('workout-name').onchange = (e) => {
    const name = e.target.value.trim();
    if (name) aendereWorkout(id, (x) => { x.name = name; }, true);
    else e.target.value = zustand.daten.workouts.find((x) => x.id === id).name;
  };
  const summe = w.uebungen.reduce((n, e) => n + e.saetze.length, 0);
  $('workout-summe').textContent = w.uebungen.length ? `${uebungenText(w.uebungen.length)}, zusammen ${saetzeText(summe)}` : 'Füge deine erste Übung hinzu.';
  $('workout-uebungen').replaceChildren(...w.uebungen.map((_, i) => uebungsEditor(w, i)));
  $('workout-muskeln').hidden = !w.uebungen.length;
  if (w.uebungen.length) zeigeMuskelbild($('workout-muskelbild'), { Geplant: w.uebungen.map((e) => ({ uebungId: e.uebungId, saetze: e.saetze.filter((s) => s.art !== 'aufwaermen').length })) });
  $('workout-starten').onclick = () => starteTraining(zustand.daten.workouts.find((x) => x.id === id));
  $('workout-starten').disabled = !w.uebungen.length;
  $('workout-planen').hidden = !w.uebungen.length || w.archiviert;
  $('workout-planen').onclick = () => plane({ workoutId: id });
  $('workout-hinzufuegen').onclick = () => waehleUebung((u) => { if (aendereWorkout(id, (x) => { x.uebungen.push(m.neuerEintrag(u.id)); })) melde(`${u.name} hinzugefügt`); });
  $('workout-archivieren').onclick = () => {
    gehe('workouts');
    if (aendereWorkout(id, (x) => { x.archiviert = true; })) melde(`«${w.name}» ist im Archiv`);
  };
  $('workout-loeschen').onclick = () => loesche(w);
  return true;
}
