import test from 'node:test';
import assert from 'node:assert/strict';
import * as k from '../js/kontrolle.js';
import * as t from '../js/termine.js';
import * as m from '../js/modell.js';
import * as p from '../js/protokoll.js';

const heute = '2030-02-10'; // ein Sonntag
const vor = (n) => k.plusTage(heute, -n);
const kg = (n, wert) => ({ id: `g${n}`, art: 'gewicht', datum: vor(n), wert });
const cm = (n, wert) => ({ id: `b${n}`, art: 'bauch', datum: vor(n), wert });
const daten = (koerper, mehr = {}) => { const d = { ...m.leer(), koerper, ...mehr }; d.einstellungen.ernaehrung = { ziel: { kcal: 2400, eiweiss: 180, kh: 250, fett: 70 }, angaben: null }; return d; };
const verlauf = (proWoche, seit = 40) => [0, 2, 4, 12, 14, 16, seit].map((n) => kg(n, Math.round((90 - (proWoche * n) / 7) * 100) / 100));

test('Kontrolle: Rat nach Gewicht, Bauch und Kraft', () => {
  const rat = (koerper, mehr, wahl) => { const r = k.pruefe(daten(koerper, mehr), heute, wahl); return [r.art, r.limit]; };
  assert.deepEqual(rat([]), ['offen', undefined]);
  assert.deepEqual(rat(verlauf(-0.5)), ['gut', undefined]);
  assert.deepEqual(rat(verlauf(-0.2)), ['gut', undefined]);
  assert.deepEqual(rat(verlauf(-1.5)), ['mehr', 2650]);
  assert.deepEqual(rat(verlauf(-1.5, 16)), ['gut', undefined], 'am Anfang ist es Wasser');
  assert.deepEqual(rat(verlauf(0)), ['offen', undefined], 'ohne Bauchumfang');
  assert.deepEqual(rat([...verlauf(0), cm(1, 91), cm(15, 92)]), ['gut', undefined], 'Bauch schmaler');
  assert.deepEqual(rat([...verlauf(0), cm(1, 92), cm(15, 92)]), ['weniger', 2250]);
  assert.deepEqual(rat(verlauf(-0.5), {}, { schlapp: true }), ['mehr', 2650]);
  const viel = Array.from({ length: 10 }, (_, i) => ({ id: `e${i}`, datum: vor(i + 1), mahlzeit: 'abend', name: 'x', menge: 1, einheit: 'Portion', pro: { kcal: 2700, eiweiss: 1, kh: 1, fett: 1 } }));
  assert.deepEqual(rat([...verlauf(0), cm(1, 92), cm(15, 92)], { essen: viel }), ['limit', undefined], 'erst einhalten, dann senken');
  const r = k.pruefe(daten(verlauf(-0.5)), heute);
  assert.ok(Math.abs(r.gewicht.proWoche + 0.5) < 0.05, String(r.gewicht.proWoche));
});

test('Kontrolle: senkt nie unter die Grenze und rät nur fürs Abnehmen', () => {
  const d = daten([...verlauf(0), cm(1, 92), cm(15, 92)]);
  d.einstellungen.ernaehrung.ziel.kcal = 2100;
  assert.deepEqual([k.pruefe(d, heute).art, k.pruefe(d, heute).limit], ['offen', undefined]);
  d.einstellungen.ernaehrung = { ziel: { kcal: 2400, eiweiss: 1, kh: 1, fett: 1 }, angaben: { geschlecht: 'm', alter: 30, groesse: 180, aktivitaet: 'leicht', richtung: 'aufbauen' } };
  assert.equal(k.pruefe(d, heute).art, 'offen');
  d.einstellungen.ernaehrung.angaben = { ...d.einstellungen.ernaehrung.angaben, richtung: 'abnehmen', groesse: 215 };
  assert.match(k.pruefe(d, heute).titel, /Nicht weiter senken/, 'schon leicht');
});

test('Kontrolle: Kraft vergleicht erstes und letztes Training, ohne Aufwärmen', () => {
  const s = (n, gewicht, wiederholungen, mehr = {}) => ({ id: `${n}-${gewicht}-${wiederholungen}`, datum: vor(n), uebungId: 'a', messung: 'gewicht', gewicht, wiederholungen, ...mehr });
  const trend = (saetze) => k.pruefe(daten([], { saetze }), heute).kraft.trend;
  assert.equal(trend([s(14, 20, 10), s(1, 22.5, 10)]), 'mehr');
  assert.equal(trend([s(14, 20, 10), s(1, 20, 10), s(1, 60, 10, { art: 'aufwaermen' })]), 'gleich');
  assert.equal(trend([s(14, 20, 10), s(1, 15, 10)]), 'weniger');
  assert.equal(trend([s(2, 20, 10), s(1, 25, 10)]), null, 'zu nahe beieinander');
});

test('Kontrolle: erster Termin am Sonntag nach zwei Wochen, dann alle 14 Tage', () => {
  const d = { ...m.leer(), essen: [{ datum: '2027-01-01' }] };
  assert.equal(k.naechsteKontrolle(d), '2027-01-17');
  assert.equal(k.danach('2027-01-17', '2027-01-17'), '2027-01-31');
  assert.equal(k.danach('2027-01-17', '2027-02-20'), '2027-02-28');
  assert.equal(k.naechsteKontrolle(m.leer()), null);
});

test('Verpasstes Training: nachholen hält die Reihenfolge, auslassen und spätere Trainings räumen auf', () => {
  const termin = (id, datum, zeit = '19:00') => ({ id, workoutId: id, name: id, datum, zeit, minuten: 60 });
  const basis = { ...m.leer(), workouts: ['a', 'b', 'c'].map((id) => ({ id, name: id, uebungen: [{}] })), termine: [termin('a', '2030-02-04'), termin('b', '2030-02-06', '18:00'), termin('c', '2030-02-07')] };
  const tage = (x) => x.map((y) => `${y.id} ${y.datum.slice(-2)}`);
  assert.equal(t.verpasst(basis, '2030-02-04'), null, 'heute ist noch nicht verpasst');
  assert.equal(t.verpasst(basis, '2030-02-05').id, 'a');
  assert.deepEqual(tage(t.holeNach(basis.termine, 'a', '2030-02-05').termine), ['a 05', 'b 06', 'c 07']);
  const r = t.holeNach(basis.termine, 'a', '2030-02-06');
  assert.deepEqual(tage(r.termine), ['a 06', 'b 07', 'c 08']);
  assert.deepEqual(tage(r.verschoben), ['b 07', 'c 08']);
  assert.equal(t.verpasst({ ...basis, trainings: [{ datum: '2030-02-05', workoutId: 'x' }] }, '2030-02-06'), null, 'seither trainiert');
  assert.equal(t.verpasst({ ...basis, termine: t.lasseAus(basis.termine, '2030-02-05') }, '2030-02-05'), null);
  assert.equal(t.verpasst(basis, '2030-02-20'), null, 'zu lange her');
  const s = p.leseSicherung(JSON.stringify({ ...m.leer(), termine: t.lasseAus(basis.termine, '2030-02-05') }));
  assert.deepEqual(s.termine.map((x) => x.ausgelassen), [true, undefined, undefined]);
});

test('Steigern: nur wenn alle Sätze oben waren, und nur mit Gewicht, das sich auflegen lässt', () => {
  const u = { messung: 'gewicht', geraet: 'langhantel', eingabe: { gewicht: 20, gewichtSchritt: 2.5, wiederholungen: 10 } };
  const e = { uebungId: 'x', bereich: [8, 12], saetze: [] };
  const s = (w, gewicht = 20, mehr = {}) => ({ id: `${w}${gewicht}`, datum: '2030-01-01', uebungId: 'x', gewicht, wiederholungen: w, ...mehr });
  const neu = (saetze, einst = { stangen: { langhantel: 20 } }, eintrag = e, uebung = u) => m.steigerung(eintrag, uebung, saetze, null, einst)?.neu;
  assert.equal(neu([s(12), s(12)]), 22.5);
  assert.equal(neu([s(12), s(13)], { stangen: { langhantel: 20 }, scheiben: { 5: 1, 0.5: 1 } }), 21);
  assert.equal(neu([s(12), s(12)], { stangen: { langhantel: 20 }, scheiben: { 5: 1 } }), 30);
  assert.equal(neu([s(12), s(11)]), undefined);
  assert.equal(neu([s(12)]), undefined, 'ein Satz reicht nicht');
  assert.equal(neu([s(12), s(12, 22.5)]), undefined, 'verschiedene Gewichte');
  assert.equal(neu([s(12), s(12), s(5, 10, { art: 'aufwaermen' })]), 22.5);
  assert.equal(neu([s(12), s(12)], {}, { ...e, bereich: undefined }), undefined);
  assert.equal(neu([s(12), s(12)], {}, { ...e, gesteigert: true }), undefined);
  assert.equal(neu([s(12, 10), s(12, 10)], { scheiben: { 1.25: 2 } }, e, { ...u, geraet: 'kurzhantel' }), 12.5);
  assert.equal(neu([s(45, 0), s(45, 0)], {}, { ...e, bereich: [20, 45] }, { ...u, messung: 'zeit' }), null, 'ohne Gewicht gibt es einen Hinweis');
});

test('Kurzhanteln: eigene Stange, Scheiben auf zwei Hanteln verteilt', () => {
  const einst = { stangen: { langhantel: 20, sz: 0, kurzhantel: 2 }, scheiben: { 5: 1, 2.5: 2, 1.25: 4 } };
  const zwei = { name: 'Seitheben', zusatz: 'mit Kurzhanteln', geraet: 'kurzhantel', messung: 'gewicht', eingabe: { gewichtSchritt: 1 } };
  const eine = { ...zwei, name: 'Kniebeuge', zusatz: 'Kurzhantel vor der Brust' };
  assert.deepEqual(m.hantel(zwei, einst), { stange: 2, scheiben: { 2.5: 1, 1.25: 2 } });
  assert.deepEqual(m.hantel(eine, einst), { stange: 2, scheiben: einst.scheiben });
  assert.equal(m.hantel({ geraet: 'sz', name: 'x' }, einst).stange, undefined, 'nicht vorhanden');
  assert.deepEqual(m.scheibenProSeite(9.5, 2, m.hantel(zwei, einst).scheiben), { liste: [2.5, 1.25], fehlt: 0 });
  const s = (gewicht) => [1, 2].map((i) => ({ id: `${i}`, datum: '2030-01-01', uebungId: 'x', gewicht, wiederholungen: 15 }));
  assert.equal(m.steigerung({ uebungId: 'x', bereich: [12, 15] }, zwei, s(4.5), null, einst).neu, 7);
  assert.equal(m.steigerung({ uebungId: 'x', bereich: [12, 15] }, zwei, s(5), null, { stangen: {}, scheiben: {} }).neu, 6, 'ohne Angaben wie bisher');
});

test('Übung tauschen: Sätze, Pause und Bereich bleiben, feste Gewichte nicht', () => {
  const e = { id: 'e1', uebungId: 'alt', pause: 90, bereich: [8, 12], gesteigert: true, saetze: [{ art: 'aufwaermen', gewicht: 5 }, { art: 'normal', gewicht: 20, wiederholungen: 8 }] };
  const andere = { id: 'e2', uebungId: 'x', saetze: [] };
  assert.deepEqual(m.tauscheUebung([e, andere], 'alt', 'neu'), [{ id: 'e1', uebungId: 'neu', pause: 90, bereich: [8, 12], saetze: [{ art: 'aufwaermen' }, { art: 'normal' }] }, andere]);
  assert.equal(m.tauscheUebung([e], 'alt', 'neu', false)[0].bereich, undefined, 'Wiederholungen passen nicht zu Sekunden');
});

test('Erstes Mal mit der Langhantel: leere Stange', () => {
  const u = { geraet: 'langhantel', eingabe: { gewicht: 20, gewichtSchritt: 2.5, wiederholungen: 10 } };
  const e = { uebungId: 'x', saetze: [{ art: 'aufwaermen', anteil: 0.5 }, { art: 'normal' }] };
  assert.deepEqual([0, 1].map((i) => m.vorschlag(e, i, u, [], null, 10).gewicht), [10, 10]);
});

test('Workout-Liste: das nächste geplante zuerst, ohne Termin in der eigenen Reihenfolge', () => {
  const ids = (liste) => liste.map((x) => `${x.w.id}${x.termin ? ` ${x.termin.datum.slice(-2)}` : ''}`);
  const w = ['a', 'b', 'c', 'd'].map((id) => ({ id }));
  const offene = [{ workoutId: 'c', datum: '2030-01-04' }, { workoutId: 'b', datum: '2030-01-06' }, { workoutId: 'c', datum: '2030-01-09' }];
  assert.deepEqual(ids(t.nachTermin(w, offene)), ['c 04', 'b 06', 'a', 'd']);
  assert.deepEqual(ids(t.nachTermin(w, [])), ['a', 'b', 'c', 'd']);
});

test('Termine: eine andere Variante am selben Tag erledigt das geplante Training', () => {
  const termine = [{ id: '1', workoutId: 'kurz', datum: '2030-01-04', zeit: '19:00' }, { id: '2', workoutId: 'x', datum: '2030-01-06', zeit: '19:00' }];
  const offen = (trainings, mehr = []) => t.offeneTermine({ termine: [...termine, ...mehr], trainings, training: null }, '2030-01-04').map((y) => y.id);
  assert.deepEqual(offen([]), ['1', '2']);
  assert.deepEqual(offen([{ datum: '2030-01-04', workoutId: 'lang' }]), ['2']);
  assert.deepEqual(offen([{ datum: '2030-01-04', workoutId: 'kurz' }], [{ id: '3', workoutId: 'y', datum: '2030-01-04', zeit: '20:00' }]), ['3', '2'], 'zwei am selben Tag');
});
