// Blatt zum Planen eines Trainings und zum Eintragen in einen Kalender
import * as p from './protokoll.js';
import { $, neu, aendere, melde, zustand, heute, imBeispiel, teileDatei, zeigeFehler } from './basis.js';
import { googleAdresse, kalenderDatei, uebliche } from './termine.js';
import { starteTraining } from './training.js';

const waehlbar = () => zustand.daten.workouts.filter((w) => !w.archiviert && w.uebungen.length);
export const terminText = (t) => `${p.tagText(t.datum, heute())}, ${t.zeit}`;
let offen = null; // der Termin, der gerade geändert wird
let dauerGewaehlt = false;

const setzeDauer = (minuten) => $('plan-dauer').replaceChildren(...[...new Set([15, 30, 45, 60, 75, 90, 105, 120, 150, 180, minuten])].sort((a, b) => a - b).map((n) => neu('option', { value: n, selected: n === minuten }, `${n} Min.`)));

export function plane({ datum = heute(), workoutId, termin = null } = {}) {
  const workouts = waehlbar();
  if (!workouts.length) return melde('Erstelle zuerst ein Workout mit Übungen.');
  offen = termin;
  dauerGewaehlt = Boolean(termin);
  $('plan-titel').textContent = termin ? 'Termin ändern' : 'Training planen';
  $('plan-workout').replaceChildren(...workouts.map((w) => neu('option', { value: w.id, selected: w.id === (termin?.workoutId ?? workoutId) }, w.name)));
  $('plan-datum').min = heute();
  $('plan-datum').value = termin?.datum ?? datum;
  $('plan-zeit').value = termin?.zeit ?? zustand.daten.termine.at(-1)?.zeit ?? '18:00';
  setzeDauer(termin?.minuten ?? uebliche(zustand.daten, $('plan-workout').value));
  zeigeFehler('plan-fehler');
  $('plan-formular').hidden = false;
  $('plan-fertig').hidden = true;
  if (!$('plan-blatt').open) $('plan-blatt').showModal();
  return undefined;
}

export function zeigeTermin(t) {
  const w = waehlbar().find((x) => x.id === t.workoutId);
  $('plan-titel').textContent = t.name;
  $('plan-formular').hidden = true;
  $('plan-fertig').hidden = false;
  $('plan-fertig').replaceChildren(...[
    neu('p', {}, `${terminText(t)}, ${t.minuten} Minuten`),
    t.datum === heute() && w && neu('button', { class: 'haupt', onclick: () => { $('plan-blatt').close(); starteTraining(w); } }, 'Training starten'),
    ...(imBeispiel ? [neu('p', { class: 'hinweis' }, 'Im Beispiel wird nichts an einen Kalender übergeben.')] : [
      neu('a', { class: t.datum === heute() && w ? 'zweit' : 'haupt', href: googleAdresse(t), target: '_blank', rel: 'noopener noreferrer' }, 'In Google Kalender eintragen'),
      neu('button', { class: 'zweit', onclick: () => teileDatei(new File([kalenderDatei(t)], 'training.ics', { type: 'text/calendar' })) }, 'Als Kalenderdatei teilen'),
      neu('p', { class: 'hinweis' }, 'Google öffnet den ausgefüllten Termin, dort tippst du auf Speichern. Dabei gehen nur Name, Datum und Uhrzeit an Google. Fehlen die Angaben, nimm die Kalenderdatei.'),
    ]),
    neu('div', { class: 'reihe' }, w && neu('button', { onclick: () => plane({ termin: t }) }, 'Ändern'),
      neu('button', { onclick: () => {
        if (!confirm(`«${t.name}» am ${p.formatiereDatum(t.datum)} aus der App entfernen?${imBeispiel ? '' : ' Im Google Kalender löschst du den Termin selbst.'}`)) return;
        $('plan-blatt').close();
        aendere((d) => { d.termine = d.termine.filter((x) => x.id !== t.id); });
      } }, 'Entfernen')),
  ].filter(Boolean));
  if (!$('plan-blatt').open) $('plan-blatt').showModal();
}

export function richtePlanenEin() {
  $('plan-workout').addEventListener('change', (e) => { if (!dauerGewaehlt) setzeDauer(uebliche(zustand.daten, e.target.value)); });
  $('plan-dauer').addEventListener('change', () => { dauerGewaehlt = true; });
  $('plan-formular').addEventListener('submit', (e) => {
    e.preventDefault();
    const w = zustand.daten.workouts.find((x) => x.id === $('plan-workout').value);
    const [datum, zeit] = [$('plan-datum').value, $('plan-zeit').value.slice(0, 5)];
    if (!datum || !zeit) { zeigeFehler('plan-fehler', 'Wähle Datum und Uhrzeit.', [!datum && 'plan-datum', !zeit && 'plan-zeit'].filter(Boolean)); return; }
    if (datum < heute()) { zeigeFehler('plan-fehler', 'Das Datum liegt in der Vergangenheit.', ['plan-datum']); return; }
    zeigeFehler('plan-fehler');
    const geaendert = Boolean(offen);
    const t = { id: offen?.id ?? p.neueId(), workoutId: w.id, name: w.name, datum, zeit, minuten: Number($('plan-dauer').value) };
    if (!aendere((d) => { d.termine = [...d.termine.filter((x) => x.id !== t.id), t]; })) return;
    offen = null;
    zeigeTermin(t);
    melde(geaendert && !imBeispiel ? 'Geändert. Passe auch den Termin im Google Kalender an.' : 'Training geplant');
  });
}
