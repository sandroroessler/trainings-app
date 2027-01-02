import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import * as p from '../js/protokoll.js';
import { laden, speichern } from '../js/speicher.js';
import * as m from '../js/modell.js';
import { offeneTermine, uebliche, googleAdresse, kalenderDatei } from '../js/termine.js';
import { beispielDaten } from '../js/beispiel.js';
import { ANFANG, packe, entpacke } from '../js/uebernahme.js';
import * as a from '../js/aufwaermen.js';
import { MUSKELN, teilFarbe, toene, alsListe, zaehleMuskeln, staerkeVon } from '../js/muskeln.js';

const satz = (datum, gewicht, wiederholungen, uebungName = 'Kniebeuge') =>
  ({ id: `${datum}-${gewicht}-${wiederholungen}`, datum, gewicht, wiederholungen, uebungName, uebungId: uebungName });

test('Gewicht mit Komma, Punkt und ungültige Werte', () => {
  assert.equal(p.leseGewicht('12,5'), 12.5);
  assert.equal(p.leseGewicht(' 20.25 '), 20.25);
  assert.equal(p.leseGewicht('0'), 0);
  for (const x of ['', '-5', 'abc', '501', '1e3', '1,2,3']) assert.equal(p.leseGewicht(x), null, x);
});

test('Wiederholungen nur als ganze Zahl ab 1', () => {
  assert.equal(p.leseWiederholungen('10'), 10);
  for (const x of ['', '0', '2,5', '-1', '1000']) assert.equal(p.leseWiederholungen(x), null, x);
});

test('Datum folgt der Gerätezeit, nicht UTC', () => {
  assert.equal(p.lokalesDatum(new Date(2026, 0, 5, 0, 10)), '2026-01-05');
  assert.equal(p.lokalesDatum(new Date(2026, 0, 5, 23, 50)), '2026-01-05');
});

test('Obsidian-Text gruppiert nach Tag und Übung', () => {
  const text = p.obsidianText([satz('2026-12-31', 12.5, 8), satz('2026-12-30', 10, 10), satz('2026-12-30', 10, 9)]);
  assert.equal(text, '## 30.12.2026\n- Kniebeuge: 10 kg × 10, 10 kg × 9\n\n## 31.12.2026\n- Kniebeuge: 12,5 kg × 8');
});

test('Obsidian-Adresse hängt an und überschreibt nie', () => {
  const adresse = p.obsidianAdresse({ vault: 'Mein Vault', notiz: '/01 Ordner/Log & Co.md' }, 'a × b\nc+d');
  assert.ok(adresse.startsWith('obsidian://new?'));
  assert.ok(!adresse.includes('+') && !adresse.includes('overwrite'));
  const q = new URL(adresse).searchParams;
  assert.equal(q.get('append'), 'true');
  assert.equal(q.get('vault'), 'Mein Vault');
  assert.equal(q.get('file'), '01 Ordner/Log & Co');
  assert.equal(q.get('content'), 'a × b\nc+d');
});

test('Speicher: hin und zurück, defekte Daten bleiben als Kopie', () => {
  const m = new Map();
  const ablage = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) };
  const daten = laden(ablage);
  daten.saetze.push(satz('2026-12-30', 10, 10));
  speichern(daten, ablage);
  assert.deepEqual(laden(ablage), daten);
  m.set('trainings-app.daten.v2', '{kaputt');
  assert.deepEqual(laden(ablage).saetze, []);
  assert.ok([...m.entries()].some(([k, v]) => k.includes('defekt') && v === '{kaputt'));
});

test('Offline-Liste enthält nur vorhandene Dateien und alle App-Dateien', () => {
  const wurzel = new URL('../', import.meta.url);
  const sw = readFileSync(new URL('sw.js', wurzel), 'utf8');
  const liste = [...sw.matchAll(/'\.\/([^']*)'/g)].map((t) => t[1]);
  for (const d of liste.filter(Boolean)) assert.ok(existsSync(new URL(d, wurzel)), d);
  for (const d of ['index.html', 'css/style.css', ...readdirSync(new URL('js/', wurzel)).map((n) => `js/${n}`), 'data/vorschau.json',
    ...readdirSync(new URL('data/figur/', wurzel)).map((n) => `data/figur/${n}`), 'data/uebungen.json', 'lib/three.min.js']) assert.ok(liste.includes(d), d);
});

test('Texte verwenden ss statt Eszett', () => {
  for (const d of ['index.html', 'data/uebungen.json', ...readdirSync(new URL('../js/', import.meta.url)).map((n) => `js/${n}`)]) {
    assert.ok(!readFileSync(new URL(`../${d}`, import.meta.url), 'utf8').includes('\u00df'), d);
  }
});

import * as k from '../js/katalog.js';
const grosserKatalog = JSON.parse(readFileSync(new URL('../data/katalog.json', import.meta.url), 'utf8'));
const ablaeufe = JSON.parse(readFileSync(new URL('../data/ablaeufe.json', import.meta.url), 'utf8'));
const katalog = JSON.parse(readFileSync(new URL('../data/uebungen.json', import.meta.url), 'utf8'));

test('Jede Übung ist vollständig', () => {
  const ids = katalog.uebungen.map((u) => u.id);
  assert.equal(new Set(ids).size, ids.length);
  const gruppen = JSON.parse(readFileSync(new URL('../data/figur/figur.json', import.meta.url), 'utf8')).gruppen.map((g) => g.name);
  for (const u of katalog.uebungen) {
    assert.ok(['Beine', 'Brust', 'Rücken', 'Schultern', 'Arme', 'Rumpf'].includes(u.gruppe), u.id);
    assert.ok(['gewicht', 'koerper', 'zeit'].includes(u.messung), u.id);
    assert.ok(u.technik.length >= 3 && u.technik.every((t) => t.titel && t.text), u.id);
    assert.ok(u.muskeln.haupt.length, u.id);
    for (const m of [...u.muskeln.haupt, ...u.muskeln.unterstuetzend]) for (const t of m.figurTeile) assert.ok(gruppen.includes(t), `${u.id}: ${t}`);
    if (u.animation) assert.ok(u.animation.phasen.every((x) => x.text && x.sekunden > 0), u.id);
    assert.ok(existsSync(new URL(`../data/vorschau/${u.id}.webp`, import.meta.url)), u.id);
  }
});

test('Satztext je nach Art der Übung', () => {
  assert.equal(p.satzText({ gewicht: 12.5, wiederholungen: 10 }), '12,5 kg × 10');
  assert.equal(p.satzText({ gewicht: 0, wiederholungen: 10, messung: 'koerper' }), '10 Wdh.');
  assert.equal(p.satzText({ gewicht: 5, wiederholungen: 10, messung: 'koerper' }), '5 kg × 10');
  assert.equal(p.satzText({ gewicht: 0, wiederholungen: 40, messung: 'zeit' }), '40 s');
});

test('Fortschritt: ein Wert pro Tag, bester Satz', () => {
  const s = [satz('2026-12-28', 10, 10), satz('2026-12-28', 12, 6), satz('2026-12-30', 12, 8)];
  const f = p.fortschritt(s, 'Kniebeuge', 'gewicht');
  assert.deepEqual(f.punkte, [{ datum: '2026-12-28', wert: 12 }, { datum: '2026-12-30', wert: 12 }]);
  assert.equal(f.bester.wiederholungen, 8);
  assert.equal(p.fortschritt([satz('2026-12-28', 0, 15)], 'Kniebeuge', 'koerper').einheit, 'Wdh.');
});

test('Woche beginnt am Montag, auch über den Jahreswechsel', () => {
  assert.equal(p.wochenbeginn('2026-12-30'), '2026-12-28');
  assert.equal(p.wochenbeginn('2027-01-03'), '2026-12-28');
  assert.equal(p.wochenbeginn('2027-01-04'), '2027-01-04');
});

test('Reihenfolge im Plan ändern', () => {
  assert.deepEqual(p.verschiebe(['a', 'b', 'c'], 2, 0), ['c', 'a', 'b']);
  assert.deepEqual(p.verschiebe(['a', 'b'], 0, -1), ['a', 'b']);
});

const alteDaten = () => ({
  version: 1, saetze: [satz('2026-12-29', 10, 10), { ...satz('2026-12-30', 12, 8), zeit: '2026-12-30T10:00:00.000Z' }],
  plaene: [{ id: 'p1', name: 'Mein', uebungen: [{ uebungId: 'Kniebeuge', saetze: 2 }] }],
  training: { name: 'Mein', uebungen: [{ uebungId: 'Kniebeuge', saetze: 2 }], stelle: 0, datum: '2026-12-30' },
  einstellungen: { vault: 'A', notiz: 'N', pauseSekunden: 60 }, wartetAufBestaetigung: ['x'],
});

test('Alte Daten werden vollständig übernommen, das Original bleibt liegen', () => {
  const alt = alteDaten();
  const roh = JSON.stringify(alt);
  const ablage = new Map([['trainings-app.daten', roh]]);
  const zugriff = { getItem: (k) => ablage.get(k) ?? null, setItem: (k, v) => ablage.set(k, v) };
  const neu = laden(zugriff);
  assert.deepEqual(neu.saetze, alt.saetze);
  assert.deepEqual(neu.einstellungen, { ...m.leer().einstellungen, ...alt.einstellungen });
  assert.deepEqual(neu.wartetAufBestaetigung, ['x']);
  assert.equal(neu.workouts[0].name, 'Mein');
  assert.equal(neu.workouts[0].uebungen[0].saetze.length, 2);
  assert.deepEqual(m.stand(neu.training, neu.saetze), { erledigt: 1, gesamt: 2 });
  assert.equal(ablage.get('trainings-app.daten'), roh);
  assert.deepEqual(laden(zugriff), neu, 'zweiter Start liefert dasselbe');
});

const uebung = { eingabe: { gewicht: 10, gewichtSchritt: 1, wiederholungen: 12 } };
test('Vorausgefüllte Werte: Vorgabe, letztes Mal, heute, Startwert', () => {
  const e = { uebungId: 'k', saetze: [{ art: 'aufwaermen' }, { art: 'normal' }, { art: 'normal' }, { art: 'normal', gewicht: 30 }] };
  assert.equal(m.vorschlag(e, 1, uebung, [], 't').gewicht, 10);
  assert.equal(m.vorschlag(e, 0, uebung, [], 't').gewicht, 5);
  const alt = [{ id: 'a', uebungId: 'k', datum: '2026-12-01', trainingId: 'alt', gewicht: 20, wiederholungen: 8 }, { id: 'b', uebungId: 'k', datum: '2026-12-01', trainingId: 'alt', gewicht: 22, wiederholungen: 6 }];
  assert.deepEqual([1, 2, 3].map((j) => m.vorschlag(e, j, uebung, alt, 't').gewicht), [20, 22, 30]);
  assert.equal(m.vorschlag(e, 0, uebung, alt, 't').gewicht, 10);
  const heute = [{ id: 'c', uebungId: 'k', datum: '2026-12-02', trainingId: 't', gewicht: 14, wiederholungen: 9 }];
  e.saetze[1].satzId = 'c';
  assert.equal(m.vorschlag(e, 2, uebung, heute, 't').gewicht, 14);
});

test('Supersatz: abwechselnd ohne Pause, nach der Runde Pause', () => {
  const s = [];
  const t = { uebungen: [{ saetze: [{}, {}] }, { mitVoriger: true, saetze: [{}, {}] }, { saetze: [{}] }] };
  const hake = (i, j) => { t.uebungen[i].saetze[j].satzId = `${i}${j}`; s.push({ id: `${i}${j}` }); };
  hake(0, 0); assert.equal(m.naechsteImSupersatz(t, 0, s), 1);
  hake(1, 0); assert.equal(m.naechsteImSupersatz(t, 1, s), null);
  hake(2, 0); assert.equal(m.naechsteImSupersatz(t, 2, s), null);
});

test('Training abschliessen und mit dem letzten Mal vergleichen', () => {
  const d = m.leer();
  const w = { id: 'w', name: 'A', uebungen: [m.neuerEintrag('k', 2)] };
  const mache = (tag, gewicht) => {
    d.training = m.beginne(w, tag, new Date(`${tag}T10:00:00Z`));
    d.saetze.push({ id: tag, trainingId: d.training.id, datum: tag, zeit: `${tag}T10:05:00.000Z`, uebungId: 'k', uebungName: 'K', gewicht, wiederholungen: 10, messung: 'gewicht' });
    d.training.uebungen[0].saetze[0].satzId = tag;
    return m.schliesseAb(d, `${tag}T10:30:00.000Z`);
  };
  mache('2026-12-01', 10);
  const b = m.bericht(d, mache('2026-12-03', 12));
  assert.equal(b.minuten, 30);
  assert.equal(b.volumen, 120);
  assert.equal(b.vorher.volumen, 100);
  assert.equal(b.uebungen[0].vergleich, 'mehr');
  assert.equal(d.training, null);
  assert.ok(!('satzId' in w.uebungen[0].saetze[0]), 'Workout bleibt unverändert');
  d.training = m.beginne(w, '2026-12-04');
  assert.equal(m.schliesseAb(d), null);
  assert.equal(d.trainings.length, 2);
});

test('Aufwärmsätze zählen nicht als Bestwert, Notizen gehen an Obsidian mit', () => {
  const s = [{ ...satz('2026-12-30', 50, 5), art: 'aufwaermen' }, { ...satz('2026-12-30', 40, 5), notiz: 'lief\ngut' }];
  assert.equal(p.fortschritt(s, 'Kniebeuge', 'gewicht').bester.gewicht, 40);
  assert.equal(p.obsidianText(s), '## 30.12.2026\n- Kniebeuge: 50 kg × 5 (Aufwärmen), 40 kg × 5 (lief gut)');
});

const warm = JSON.parse(readFileSync(new URL('../data/aufwaermen.json', import.meta.url), 'utf8')).uebungen;
const uebungMit = (id) => katalog.uebungen.find((u) => u.id === id);

test('Aufwärmübungen sind vollständig und eindeutig', () => {
  assert.equal(new Set(warm.map((x) => x.id)).size, warm.length);
  assert.equal(new Set(warm.map((x) => x.name)).size, warm.length);
  for (const x of warm) {
    assert.ok(['kreislauf', 'dynamisch'].includes(x.art) && ['ohne', 'band', 'velo', 'seil'].includes(x.geraet), x.id);
    assert.ok(x.schritte.length >= 3 && x.schritte.length <= 5, x.id);
    assert.ok(x.englisch && x.fehler && x.leichter && x.schwerer, x.id);
    for (const g of x.gruppen) assert.ok(MUSKELN[g], `${x.id} ${g}`);
    assert.ok(!JSON.stringify(x).includes('ß'), x.id);
  }
});

test('Aufwärmen dauert bei jeder Übung 5 bis 8 Minuten, gekürzt mindestens 4, auch ohne Geräte', () => {
  const listen = katalog.uebungen.map((u) => [{ uebungId: u.id, saetze: 3 }]);
  for (const geraete of [[], ['band', 'velo', 'seil']]) for (const l of listen) {
    const t = m.beginne({ name: 'x', uebungen: l.map((u) => m.neuerEintrag(u.uebungId, u.saetze)) }, '2026-12-30');
    a.ergaenzeAufwaermen(t, { katalog: warm, uebungMit, geraete });
    const arten = t.aufwaermen.teile.map((x) => warm.find((y) => y.id === x.uebungId));
    assert.equal(arten.filter((x) => x.art === 'kreislauf').length, 1);
    assert.ok(arten.filter((x) => x.art === 'dynamisch').length >= 3);
    assert.ok(arten.every((x) => x.geraet === 'ohne' || geraete.includes(x.geraet)));
    const lang = a.aufwaermSekunden(t);
    const vorher = JSON.stringify(t);
    a.setzeKurz(t, true);
    assert.ok(lang >= 300 && lang <= 480 && a.aufwaermSekunden(t) >= 240 && a.aufwaermSekunden(t) < lang, `${lang}`);
    a.setzeKurz(t, false);
    assert.equal(JSON.stringify(t), vorher, 'Kürzen lässt sich ganz zurücknehmen');
  }
});

test('Leichte Sätze richten sich nach dem Arbeitsgewicht, Tausch bleibt gemerkt', () => {
  const u = katalog.uebungen.find((x) => x.messung === 'gewicht');
  const alt = [{ id: 'a', uebungId: u.id, datum: '2026-12-01', trainingId: 'alt', gewicht: 40, wiederholungen: 8 }, { id: 'b', uebungId: u.id, datum: '2026-12-01', trainingId: 'alt', gewicht: 5, wiederholungen: 8, art: 'aufwaermen' }];
  const w = { name: 'x', uebungen: [m.neuerEintrag(u.id, 2)] };
  const umfeld = { katalog: warm, uebungMit, geraete: [] };
  const t = m.beginne(w, '2026-12-30');
  a.ergaenzeAufwaermen(t, umfeld);
  assert.deepEqual([0, 1, 2].map((j) => m.vorschlag(t.uebungen[0], j, u, alt, t.id).gewicht), [20, 28, 40]);
  assert.equal(w.uebungen[0].saetze.length, 2, 'Workout bleibt unverändert');
  const andere = a.alternativen(t, 1, umfeld)[0];
  const nochmals = m.beginne(w, '2026-12-31');
  a.ergaenzeAufwaermen(nochmals, { ...umfeld, tausch: { [t.aufwaermen.teile[1].von]: andere.id } });
  assert.equal(nochmals.aufwaermen.teile[1].uebungId, andere.id);
});

test('Scheiben pro Seite', () => {
  assert.deepEqual(m.scheibenProSeite(60, 20), { liste: [20], fehlt: 0 });
  assert.deepEqual(m.scheibenProSeite(72.5, 20), { liste: [20, 5, 1.25], fehlt: 0 });
  assert.deepEqual(m.scheibenProSeite(20, 20), { liste: [], fehlt: 0 });
  assert.equal(m.scheibenProSeite(15, 20), null);
  assert.deepEqual(m.scheibenProSeite(50, 20, { 10: 1, 5: 1, 2.5: 0 }), { liste: [10, 5], fehlt: 0 });
  assert.deepEqual(m.scheibenProSeite(56, 20, { 15: 1, 10: 2 }), { liste: [15], fehlt: 6 });
  // Die grösste Scheibe zuerst wäre hier falsch: 20 lässt 10 offen, 15 + 15 passt genau
  assert.deepEqual(m.scheibenProSeite(80, 20, { 20: 1, 15: 2 }), { liste: [15, 15], fehlt: 0 });
  const start = Date.now();
  m.scheibenProSeite(499.3, 20, { 25: 10, 20: 10, 15: 10, 10: 10, 5: 10, 2.5: 10, 1.25: 10, 0.5: 10 });
  assert.ok(Date.now() - start < 500, 'bleibt schnell');
});

test('Nachträglich ändern, nachtragen und Training verschieben', () => {
  const d = m.leer();
  d.saetze = [{ ...satz('2026-12-01', 10, 10), id: 'a', zeit: '2026-12-01T10:00:00.000Z', trainingId: 't' }, { ...satz('2026-12-05', 12, 10), id: 'b', zeit: '2026-12-05T10:00:00.000Z' }];
  d.trainings = [{ id: 't', name: 'A', start: '2026-12-01T09:50:00.000Z', ende: '2026-12-01T10:20:00.000Z', datum: '2026-12-01', notizen: {} }];
  m.aendereSatz(d, 'b', { gewicht: 14, wiederholungen: 8, notiz: 'gut', art: 'aufwaermen', datum: '2026-12-05' });
  assert.equal(d.saetze[1].gewicht, 14);
  assert.equal(d.saetze[1].art, 'aufwaermen');
  m.trageNach(d, { ...satz('2026-12-03', 11, 10), id: 'c' });
  assert.deepEqual(d.saetze.map((s) => s.id), ['a', 'c', 'b']);
  m.aendereTraining(d, 't', { name: 'B', datum: '2026-12-10', minuten: 45 });
  assert.deepEqual(d.saetze.map((s) => s.id), ['c', 'b', 'a']);
  assert.equal(d.saetze[2].datum, '2026-12-10');
  assert.equal(p.lokalesDatum(new Date(d.trainings[0].start)), '2026-12-10');
  assert.equal(m.bericht(d, 't').minuten, 45);
  m.aendereSatz(d, 'a', { datum: '2026-12-02' });
  assert.equal(d.saetze[0].trainingId, undefined);
  assert.equal(d.saetze[0].gewicht, 10);
});

test('Muskelübersicht zählt Hauptmuskeln ganz und Hilfsmuskeln halb, ohne Aufwärmsätze', () => {
  const s = [{ uebungId: 'liegestuetz' }, { uebungId: 'liegestuetz' }, { uebungId: 'liegestuetz', art: 'aufwaermen' }];
  assert.deepEqual(alsListe(s).map(({ uebungId, saetze }) => ({ uebungId, saetze })), [{ uebungId: 'liegestuetz', saetze: 2 }]);
  const { teile, gruppen } = zaehleMuskeln(alsListe(s), uebungMit);
  assert.equal(teile.brust, 2);
  assert.equal(gruppen.brust, 2);
  assert.equal(gruppen.schultern, 1);
  assert.deepEqual([10, 5, 4].map((n) => staerkeVon(n, 10)), ['stark', 'mittel', 'wenig']);
});

test('Körperwerte und Planung überstehen Sicherung und Einlesen', () => {
  const d = m.leer();
  d.koerper = [{ id: 'k', art: 'gewicht', datum: '2026-12-01', wert: 74.5 }];
  d.trainings = [{ id: 't', workoutId: null, name: 'A', start: '2026-12-01T09:50:00.000Z', ende: '2026-12-01T10:20:00.000Z', datum: '2026-12-01', notizen: {}, geplant: [{ uebungId: 'crunch', saetze: 3 }] }];
  const r = p.fuehreZusammen(m.leer(), p.leseSicherung(JSON.stringify(d))).daten;
  assert.deepEqual(r.koerper, d.koerper);
  assert.deepEqual(r.trainings, d.trainings);
  const anders = m.leer();
  anders.koerper = [{ id: 'x', art: 'gewicht', datum: '2026-12-01', wert: 80 }];
  assert.deepEqual(p.fuehreZusammen(anders, p.leseSicherung(JSON.stringify(d))).daten.koerper, anders.koerper, 'vorhandener Tag bleibt');
});

const alleUebungen = k.baueKatalog(katalog.uebungen, grosserKatalog, warm, ablaeufe);

test('Grosse Übungsliste ist vollständig und ohne Doppelte', () => {
  const original = JSON.parse(readFileSync(new URL('../data/original.json', import.meta.url), 'utf8'));
  assert.equal(new Set(alleUebungen.map((u) => u.id)).size, alleUebungen.length);
  assert.equal(new Set(alleUebungen.map((u) => `${u.name} ${u.zusatz}`)).size, alleUebungen.length);
  const zahl = (f) => alleUebungen.filter(f).length;
  assert.ok(zahl((u) => u.geraete.includes('band')) >= 60 && zahl((u) => u.art === 'mobilitaet') >= 60 && zahl((u) => u.art === 'aufwaermen') >= 40);
  for (const u of alleUebungen) {
    assert.ok(u.name && u.englisch && k.ARTEN[u.art] && k.STUFEN[u.stufe] && k.MESSUNGEN[u.messung] && u.fehler && u.leichter && u.schwerer, u.id);
    const schritte = u.schritte ?? u.technik;
    assert.ok(schritte.length >= 3 && schritte.length <= 7 && schritte.every(Boolean), u.id);
    for (const g of u.geraete) assert.ok(k.geraetName(g), `${u.id} ${g}`);
    assert.ok(u.muskeln.haupt.length, u.id);
    for (const m of [...u.muskeln.haupt, ...u.muskeln.unterstuetzend]) assert.ok(m.name && m.figurTeile.every((x) => teilFarbe(x)), u.id);
    if (u.quelle === 'fedb') assert.ok(original[u.id].length, u.id);
  }
  assert.ok(!JSON.stringify(grosserKatalog).includes('ß'));
});

test('Suche, Filter und Ersatz, auch mit über 1000 Übungen schnell', () => {
  const namen = (f, w) => k.filtere(alleUebungen, f, w).map((u) => u.name);
  assert.ok(namen({ text: 'rudern band' }).length >= 4);
  assert.deepEqual(namen({ text: 'hueftheben' }), namen({ text: 'Hüftheben' }));
  assert.ok(namen({ text: 'face pull' }).some((n) => n.includes('Band')));
  assert.ok(namen({ text: 'deadlift' }).includes('Kreuzheben'), 'findet auch englisch');
  assert.deepEqual(namen({ nurFavoriten: true }, { favoriten: ['crunch'] }), ['Crunch']);
  assert.ok(k.filtere(alleUebungen, { nurMeine: true, art: 'kraft' }, { geraete: ['kurzhantel'] }).every((u) => u.geraete.every((g) => ['ohne', 'kurzhantel'].includes(g))));
  assert.ok(k.filtere(alleUebungen, { muskel: 'waden' }).length > 5);
  const viele = [...alleUebungen, ...alleUebungen.map((u) => ({ ...u, id: `${u.id}-2` }))];
  k.filtere(viele, {});
  const start = performance.now();
  for (const text of ['b', 'ba', 'ban', 'bank']) k.filtere(viele, { text });
  assert.ok(performance.now() - start < 200);
  for (const u of alleUebungen) assert.ok(k.ersatzFuer(u, alleUebungen, ['kurzhantel']).every((x) => x.id !== u.id));
  assert.ok(alleUebungen.filter((u) => !k.ersatzFuer(u, alleUebungen, []).length).length < 25);
});

test('Eigene Übungen, Favoriten, Band und Minuten überstehen die Sicherung', () => {
  const d = m.leer();
  const x = { id: 'eigene-1', name: 'Test', art: 'kraft', geraet: 'band', messung: 'koerper', haupt: ['brust'], neben: [], text: 'Eins\nZwei' };
  d.eigeneUebungen = [x];
  d.favoriten = ['crunch'];
  d.saetze = [{ ...satz('2026-12-01', 0, 12), id: 'a', messung: 'koerper', band: 'mittel' }, { ...satz('2026-12-02', 0, 25), id: 'b', messung: 'minuten' }];
  const r = p.fuehreZusammen(m.leer(), p.leseSicherung(JSON.stringify(d))).daten;
  assert.deepEqual([r.eigeneUebungen, r.favoriten], [[x], ['crunch']]);
  assert.deepEqual(r.saetze.map(p.satzText), ['12 Wdh., Band mittel', '25 Min.']);
  const u = k.ausEigener(x);
  assert.deepEqual(u.schritte, ['Eins', 'Zwei']);
  assert.equal(k.filtere([u], { muskel: 'brust', geraet: 'band' }).length, 1);
  assert.equal(p.leseSicherung(JSON.stringify({ ...d, eigeneUebungen: [{ ...x, geraet: 'rakete' }, { ...x, haupt: ['nase'] }] })).eigeneUebungen.length, 0);
});

test('Jede Muskelgruppe hat eine eigene Farbe, jeder Übungsmuskel gehört zu einer', () => {
  const farben = Object.values(MUSKELN).map((x) => x.farbe);
  assert.equal(new Set(farben).size, 11);
  assert.equal(toene('#808080', 'mittel'), '#808080');
  for (const u of katalog.uebungen) for (const x of [...u.muskeln.haupt, ...u.muskeln.unterstuetzend]) for (const t of x.figurTeile) assert.ok(teilFarbe(t), t);
});

test('Sicherung einlesen ergänzt und überschreibt nie', () => {
  const alt = { ...m.leer(), saetze: [satz('2026-12-30', 10, 10)], workouts: [{ id: 'p1', name: 'Mein', archiviert: false, uebungen: [] }], einstellungen: { vault: 'A', notiz: '', pauseSekunden: 60 } };
  const datei = { version: 1, saetze: [{ ...satz('2026-12-30', 10, 10), wiederholungen: 99 }, satz('2026-12-29', 8, 12), { id: 'x', gewicht: 'viel' }],
    plaene: [{ id: 'p1', name: 'Fremd', uebungen: [] }, { id: 'p2', name: 'Neu', uebungen: [{ uebungId: 'crunch', saetze: 3, boese: 1 }] }], einstellungen: { vault: 'B', notiz: 'N' } };
  const s = p.leseSicherung(JSON.stringify(datei));
  assert.equal(s.uebersprungen, 1);
  const r = p.fuehreZusammen(alt, s);
  assert.equal(r.neueSaetze, 1);
  assert.equal(r.neueWorkouts, 1);
  assert.deepEqual(r.daten.saetze.map((x) => [x.datum, x.wiederholungen]), [['2026-12-29', 12], ['2026-12-30', 10]]);
  assert.equal(r.daten.workouts[0].name, 'Mein');
  assert.equal(r.daten.workouts[1].uebungen[0].uebungId, 'crunch');
  assert.equal(r.daten.workouts[1].uebungen[0].saetze.length, 3);
  const voll = JSON.stringify(r.daten);
  const nochmals = p.fuehreZusammen(m.leer(), p.leseSicherung(voll)).daten;
  assert.deepEqual(nochmals.workouts, r.daten.workouts, 'neue Sicherung geht verlustfrei hin und zurück');
  assert.deepEqual(r.daten.einstellungen, { vault: 'A', notiz: 'N', pauseSekunden: 60, geprueft: [], aufwaermTausch: {}, ernaehrung: { ziel: null, angaben: null } });
  for (const x of ['kein json', '{}', '{"version":3,"saetze":[]}', 'null']) assert.throws(() => p.leseSicherung(x), x);
});

test('Startseite schlägt das nächste Workout der Reihe nach vor', () => {
  const w = (id, mehr) => ({ id, name: id, archiviert: false, uebungen: [{}], ...mehr });
  const t = (workoutId, start) => ({ workoutId, start });
  const workouts = [w('a'), w('leer', { uebungen: [] }), w('b'), w('alt', { archiviert: true })];
  const naechstes = (trainings, liste = workouts) => m.naechstesWorkout({ workouts: liste, trainings })?.id;
  assert.equal(naechstes([]), 'a');
  assert.equal(naechstes([t('a', '2026-12-01')]), 'b');
  assert.equal(naechstes([t('b', '2026-12-03'), t('a', '2026-12-01')]), 'a', 'die Reihenfolge der Einträge spielt keine Rolle');
  assert.equal(naechstes([t('alt', '2026-12-03')]), 'a');
  assert.equal(naechstes([t('geloescht', '2026-12-03')]), 'a');
  assert.equal(naechstes([t('a', '2026-12-03')], [w('a')]), 'a');
  assert.equal(naechstes([], []), undefined);
});

test('Letzter Bestwert zählt nur, wenn er ein früheres Training übertrifft', () => {
  const u = [{ id: 'Kniebeuge', messung: 'gewicht' }, { id: 'Rudern', messung: 'gewicht' }];
  assert.equal(p.letzterBestwert([satz('2026-12-01', 50, 8)], u), null);
  assert.equal(p.letzterBestwert([satz('2026-12-01', 50, 8), satz('2026-12-05', 50, 8)], u), null, 'gleich ist kein Bestwert');
  const s = [satz('2026-12-01', 50, 8), satz('2026-12-05', 55, 8), satz('2026-12-02', 20, 8, 'Rudern'), satz('2026-12-08', 20, 10, 'Rudern'), satz('2026-12-09', 50, 8)];
  assert.equal(p.letzterBestwert(s, u).uebung.id, 'Rudern');
  assert.equal(p.letzterBestwert(s.slice(0, 2), u).satz.gewicht, 55);
});

test('Tage in Worten und gleiche Sätze zusammengefasst', () => {
  assert.equal(p.tagText('2027-01-07', '2027-01-07'), 'Heute');
  assert.equal(p.tagText('2026-12-31', '2027-01-01'), 'Gestern');
  assert.equal(p.tagText('2027-01-04', '2027-01-07'), 'Mo 4. Januar');
  assert.equal(p.tagText('2026-12-28', '2027-01-07'), 'Mo 28. Dezember 2026');
  assert.equal(p.saetzeZeile([satz('x', 20, 8), satz('x', 20, 8)]).replaceAll('\u00a0', ' '), '20 kg × 8 (2 Sätze)');
  assert.equal(p.saetzeZeile([satz('x', 20, 8), satz('x', 22.5, 6)]).replaceAll('\u00a0', ' '), '20 kg × 8, 22,5 kg × 6');
});

test('Alle Dateien der App stehen im Offline-Vorrat', () => {
  const sw = readFileSync('sw.js', 'utf8');
  for (const f of readdirSync('js')) assert.ok(sw.includes(`'./js/${f}'`), f);
  for (const f of readdirSync('data/figur')) assert.ok(sw.includes(`'./data/figur/${f}'`), f);
});

test('Beispiel: zwei Monate, nichts in der Zukunft, kein Obsidian-Ziel', () => {
  const grund = JSON.parse(readFileSync('data/uebungen.json', 'utf8')).uebungen;
  const mit = (id) => grund.find((u) => u.id === id);
  // Verschiedene Wochentage und Uhrzeiten, auch kurz nach Mitternacht und über die Zeitumstellung
  for (const jetzt of [new Date(2026, 11, 31, 16), new Date(2027, 0, 4, 9), new Date(2027, 0, 4, 1), new Date(2027, 0, 3, 0, 5), new Date(2027, 3, 5, 12), new Date(2027, 1, 28, 23, 59)]) {
    const einstellungen = { ...m.leer().einstellungen, vault: 'Meiner', notiz: 'Log' };
    const d = beispielDaten(mit, einstellungen, jetzt);
    assert.equal(d.einstellungen.vault + d.einstellungen.notiz, '');
    assert.equal(einstellungen.vault, 'Meiner');
    assert.equal(d.trainings.length, 24);
    assert.ok(d.trainings[0].datum <= p.lokalesDatum(new Date(jetzt.getFullYear(), jetzt.getMonth(), jetzt.getDate() - 60)));
    assert.equal(new Set(d.saetze.map((s) => s.id)).size, d.saetze.length);
    assert.equal(new Set(d.trainings.map((t) => t.datum)).size, 24, 'ein Training pro Tag');
    for (const w of d.workouts) for (const e of w.uebungen) assert.ok(mit(e.uebungId));
    assert.deepEqual(d.workouts.map((w) => w.uebungen.length), [6, 5, 6]);
    for (const s of d.saetze) {
      assert.ok(new Date(s.zeit) <= jetzt, `${s.zeit} liegt in der Zukunft`);
      assert.equal(p.lokalesDatum(new Date(s.zeit)), s.datum);
      assert.ok(Number.isInteger(s.wiederholungen) && s.wiederholungen >= 5 && s.gewicht >= 0 && s.gewicht < 30);
    }
    const zeiten = d.saetze.map((s) => s.zeit);
    assert.deepEqual(zeiten, [...zeiten].sort());
    if (jetzt.getDay() !== 1 || jetzt.getHours() >= 2) assert.ok(d.saetze.some((s) => s.datum >= p.wochenbeginn(p.lokalesDatum(jetzt))), 'laufende Woche nicht leer');
  }
});

test('Bewegtes Gewicht pro Muskel: Hilfsmuskeln halb, Zeit und Aufwärmen gar nicht', () => {
  const teil = (t) => [{ figurTeile: [t] }];
  const uebungen = { druecken: { muskeln: { haupt: teil('brust'), unterstuetzend: teil('trizeps') } }, stuetz: { muskeln: { haupt: teil('bauch'), unterstuetzend: [] } } };
  const s = (uebungId, gewicht, wiederholungen, mehr) => ({ uebungId, gewicht, wiederholungen, messung: 'gewicht', ...mehr });
  const liste = alsListe([s('druecken', 20, 10), s('druecken', 22.5, 8), s('druecken', 10, 10, { art: 'aufwaermen' }), s('stuetz', 5, 60, { messung: 'zeit' })]);
  assert.deepEqual(zaehleMuskeln(liste, (id) => uebungen[id]).kilo, { brust: 380, trizeps: 190, bauch: 0 });
  // Geplante Sätze haben kein Gewicht
  assert.deepEqual(zaehleMuskeln([{ uebungId: 'druecken', saetze: 3 }], (id) => uebungen[id]).kilo, { brust: 0, trizeps: 0 });
});

test('Geplante Trainings: Reihenfolge, erledigt, Dauer', () => {
  const t = (id, workoutId, datum, zeit = '18:00') => ({ id, workoutId, name: workoutId, datum, zeit, minuten: 60 });
  const d = { ...m.leer(), termine: [t('3', 'b', '2027-01-08'), t('2', 'a', '2027-01-04', '19:00'), t('1', 'b', '2027-01-04', '07:30'), t('0', 'a', '2027-01-03')] };
  assert.deepEqual(offeneTermine(d, '2027-01-04').map((x) => x.id), ['1', '2', '3']);
  d.trainings = [{ workoutId: 'a', datum: '2027-01-04', start: '2027-01-04T17:00:00Z', ende: '2027-01-04T17:51:00Z' }];
  assert.deepEqual(offeneTermine(d, '2027-01-04').map((x) => x.id), ['1', '3']);
  assert.deepEqual(offeneTermine({ ...d, training: { workoutId: 'b', datum: '2027-01-04' } }, '2027-01-04').map((x) => x.id), ['3']);
  assert.equal(uebliche(d, 'a'), 60);
  assert.equal(uebliche(d, 'nie'), 60);
  assert.equal(p.tagText('2027-01-05', '2027-01-04'), 'Morgen');
});

test('Übergabe an den Kalender, auch über Mitternacht und mit Sonderzeichen', () => {
  const t = { id: 'x1', workoutId: 'geheim', name: 'Brust & Rücken, schwer', datum: '2027-01-31', zeit: '23:30', minuten: 60 };
  const u = new URL(googleAdresse(t, 'Europe/Zurich'));
  assert.equal(u.origin + u.pathname, 'https://calendar.google.com/calendar/render');
  assert.deepEqual(Object.fromEntries(u.searchParams), { action: 'TEMPLATE', text: 'Training: Brust & Rücken, schwer', dates: '20270131T233000/20270201T003000', ctz: 'Europe/Zurich' });
  const datei = kalenderDatei(t, new Date(0));
  assert.ok(datei.includes('SUMMARY:Training: Brust & Rücken\\, schwer\r\n'));
  assert.match(datei, /DTSTART:\d{8}T\d{6}Z\r\nDTEND:\d{8}T\d{6}Z/);
  assert.ok(!datei.includes('geheim'));
});

test('Sicherung nimmt geplante Trainings mit, alte Sicherungen gehen weiter', () => {
  const t = { id: 'x1', workoutId: 'w', name: 'A', datum: '2027-01-31', zeit: '18:00', minuten: 60 };
  const d = { ...m.leer(), termine: [t, { ...t, id: 'kaputt', zeit: '25:00' }] };
  const s = p.leseSicherung(JSON.stringify(d));
  const r = p.fuehreZusammen(m.leer(), s);
  assert.deepEqual(r.daten.termine, [t]);
  assert.equal(r.anderes, 1);
  assert.equal(p.fuehreZusammen(r.daten, s).anderes, 0);
  const { termine, ...alt } = m.leer();
  assert.deepEqual(p.fuehreZusammen(m.leer(), p.leseSicherung(JSON.stringify(alt))).daten.termine, []);
});

test('Persönlicher Link: bringt Workouts, Termine und Geräte, nichts doppelt und nichts weg', async () => {
  const plan = { version: 2, saetze: [], workouts: [{ id: 'plan-a', name: 'Übung «A»', uebungen: [{ id: 'a1', uebungId: 'crunch', pause: 60, saetze: [{ art: 'normal' }, { art: 'normal' }] }] }],
    termine: [{ id: 'plan-t1', workoutId: 'plan-a', name: 'Übung «A»', datum: '2030-01-02', zeit: '19:00', minuten: 60 }], einstellungen: { geraete: ['langhantel', 'rakete'] } };
  const link = `https://beispiel.ch/app/${ANFANG}${await packe(plan)}`;
  assert.match(link, /^[\w:/.#-]+$/, 'nichts, was ein Link nicht verträgt');
  for (const x of [link, link.split(ANFANG)[1], ` ${link.slice(0, 40)}\n${link.slice(40)} `, `<${link}>`]) assert.deepEqual(JSON.parse(await entpacke(x)), plan);
  const r = p.fuehreZusammen(m.leer(), p.leseSicherung(await entpacke(link)));
  assert.deepEqual([r.neueWorkouts, r.neueTermine, r.daten.termine.length], [1, 1, 1]);
  assert.deepEqual(r.daten.einstellungen.geraete, [...m.leer().einstellungen.geraete, 'langhantel']);
  const nochmals = p.fuehreZusammen(r.daten, p.leseSicherung(await entpacke(link)));
  assert.deepEqual([nochmals.neueWorkouts, nochmals.neueTermine, nochmals.anderes], [0, 0, 0]);
  for (const x of ['', 'hallo', 'https://beispiel.ch', `${ANFANG}${'A'.repeat(50)}`]) await assert.rejects(entpacke(x), x);
});

test('Zielbereich: Text, Vorgabe beim ersten Mal, Sicherung und Nachtragen', () => {
  assert.equal(m.bereichText([8, 12]), '8–12 Wiederholungen');
  assert.equal(m.bereichText([20, 45], 'zeit', true), '20–45 s');
  assert.equal(m.bereichText([5, 5]), '5 Wiederholungen');
  for (const x of [[12, 8], [0, 5], [8], ['8', 12], null, [8, 1000]]) assert.equal(m.istBereich(x), false, JSON.stringify(x));
  const u = { eingabe: { gewicht: 5, gewichtSchritt: 1, wiederholungen: 15 } };
  const e = { id: 'e1', uebungId: 'crunch', bereich: [8, 12], saetze: [{ art: 'normal' }] };
  assert.equal(m.vorschlag(e, 0, u, []).wiederholungen, 12, 'erstes Mal: im Bereich');
  assert.equal(m.vorschlag(e, 0, u, [satz('2026-12-01', 5, 14, { uebungId: 'crunch' })].map((s) => ({ ...s, uebungId: 'crunch', wiederholungen: 14 }))).wiederholungen, 14, 'sonst gilt das letzte Mal');
  const { bereich, ...ohne } = e;
  const d = { ...m.leer(), workouts: [{ id: 'w1', name: 'Mein Name', archiviert: false, uebungen: [{ ...ohne, pause: 45 }] }] };
  const s = p.leseSicherung(JSON.stringify({ ...m.leer(), workouts: [{ id: 'w1', name: 'Anders', archiviert: false, uebungen: [{ ...e, pause: 90 }] }] }));
  const r = p.fuehreZusammen(d, s);
  assert.deepEqual([r.neueWorkouts, r.neueBereiche], [0, 1]);
  assert.deepEqual(r.daten.workouts, [{ ...d.workouts[0], uebungen: [{ ...ohne, pause: 45, bereich }] }], 'nur der Bereich kommt dazu');
  assert.equal(p.fuehreZusammen(r.daten, s).anderes, 0);
  assert.equal(p.leseSicherung(JSON.stringify({ ...m.leer(), workouts: [{ id: 'w', name: 'W', uebungen: [{ ...e, bereich: [12, 'x'] }] }] })).workouts[0].uebungen[0].bereich, undefined);
});

test('Sicherung in Obsidian: Name mit Datum und Uhrzeit, Notiz lässt sich wieder einlesen', async () => {
  const d = { ...m.leer(), saetze: [satz('2027-01-01', 20, 10)] };
  const jetzt = new Date(2027, 0, 1, 20, 5);
  const text = p.sicherungsText(d, `https://beispiel.ch/${ANFANG}${await packe(d)}`, jetzt);
  assert.match(text, /um 20:05 Uhr/);
  assert.equal(JSON.parse(await entpacke(text)).saetze.length, 1, 'ganze Notiz einfügen geht auch');
  assert.equal(JSON.parse(await entpacke(text.replace(/\s+/g, ' '))).saetze.length, 1, 'auch ohne Zeilenumbrüche');
  const felder = (a) => Object.fromEntries(new URL(a).searchParams);
  const e = { vault: 'Mein Vault', sicherungsOrdner: 'A/Sicherungen & mehr/' };
  assert.deepEqual(felder(p.sicherungsAdresse(e, 'x', jetzt)), { vault: 'Mein Vault', file: 'A/Sicherungen & mehr/Stemmo Sicherung 2027-01-01 20-05', content: 'x' });
  assert.deepEqual(felder(p.sicherungsAdresse({ vault: 'V' }, null, jetzt)), { vault: 'V', file: 'Stemmo Sicherungen/Stemmo Sicherung 2027-01-01 20-05', clipboard: 'true' });
});

test('Sicherung: Erinnerung ab der gewählten Uhrzeit, bis gesichert ist', () => {
  const um = (tag, h, min = 0) => new Date(2027, 0, tag, h, min);
  const f = (letzte, jetzt, zeit = 20) => p.sicherungFaellig({ sicherungsZeit: zeit, letzteSicherung: letzte?.toISOString() ?? null }, jetzt);
  assert.equal(f(um(5, 20, 30), um(6, 19, 59)), false, 'heute noch nicht soweit');
  assert.equal(f(um(5, 20, 30), um(6, 20)), true);
  assert.equal(f(um(6, 20, 1), um(6, 23)), false, 'eben gesichert');
  assert.equal(f(um(6, 9), um(6, 21)), true, 'am Morgen gesichert zählt am Abend nicht');
  assert.equal(f(um(4, 21), um(6, 8)), true, 'gestern verpasst');
  assert.equal(f(null, um(6, 8)), true);
  assert.equal(f(null, um(6, 21), null), false, 'abgeschaltet');
  const r = p.fuehreZusammen(m.leer(), p.leseSicherung(JSON.stringify({ version: 2, saetze: [], einstellungen: { sicherungsOrdner: 'X/Y' } })));
  assert.deepEqual([r.neuerOrdner, r.anderes, r.daten.einstellungen.sicherungsOrdner], ['X/Y', 1, 'X/Y']);
});

test('Aufwärmen mit der Langhantel: nie leichter als die leere Stange', () => {
  const u = { eingabe: { gewicht: 20, gewichtSchritt: 2.5, wiederholungen: 10 } };
  const e = { id: 'e', uebungId: 'x', saetze: [{ art: 'aufwaermen', anteil: 0.5, wiederholungen: 10 }, { art: 'aufwaermen', anteil: 0.7, wiederholungen: 6 }, { art: 'normal' }] };
  const g = (stange, schwer = []) => e.saetze.map((_, i) => m.vorschlag(e, i, u, schwer, null, stange).gewicht);
  assert.deepEqual(g(20), [20, 20, 20]);
  assert.deepEqual(g(25), [25, 25, 25], 'schwerere Stange als die Vorgabe');
  assert.deepEqual(g(20, [{ ...satz('2026-12-01', 60, 8), uebungId: 'x' }]), [30, 42.5, 60]);
  assert.deepEqual(g(undefined), [10, 15, 20], 'ohne Stange wie bisher');
});

test('Sicherung: Stangen, Scheiben, Pause und Design kommen auf ein neues Gerät mit, überschreiben aber nie', () => {
  const d = m.leer();
  Object.assign(d.einstellungen, { stangen: { langhantel: 12.5, sz: 8, kurzhantel: 2 }, scheiben: { 5: 2 }, baender: ['rot'], pauseSekunden: 60, design: 'dunkel', sicherungsZeit: 21 });
  const s = p.leseSicherung(JSON.stringify(d));
  const neu = p.fuehreZusammen(m.leer(), s);
  for (const k of ['stangen', 'scheiben', 'baender', 'pauseSekunden', 'design', 'sicherungsZeit']) assert.deepEqual(neu.daten.einstellungen[k], d.einstellungen[k], k);
  assert.equal(p.fuehreZusammen(neu.daten, s).anderes, 0);
  const benutzt = { ...m.leer(), saetze: [satz('2027-01-01', 10, 10)] };
  assert.equal(p.fuehreZusammen(benutzt, s).daten.einstellungen.pauseSekunden, 90, 'Gerät mit Einträgen bleibt, wie es ist');
  const boese = p.leseSicherung(JSON.stringify({ version: 2, saetze: [], einstellungen: { stangen: { langhantel: 'x' }, scheiben: 5, design: 'pink', pauseSekunden: -1, baender: 'x', sicherungsZeit: 99 } }));
  assert.deepEqual(boese.einstellungen.persoenlich, {});
});

test('Obsidian: Ein Leerzeichen am Ende des Vault-Namens bleibt erhalten', () => {
  const vault = (a) => /[?&]vault=([^&]*)/.exec(a)[1];
  const jetzt = new Date(2027, 0, 1, 20, 5);
  assert.equal(vault(p.sicherungsAdresse({ vault: 'Mein ' }, 'x', jetzt)), 'Mein%20');
  assert.equal(vault(p.obsidianAdresse({ vault: 'Mein ', notiz: 'A' }, 'x')), 'Mein%20');
  assert.equal(p.vaultAdresse('Mein '), 'obsidian://open?vault=Mein%20');
  const mit = (v) => ({ ...m.leer(), einstellungen: { ...m.leer().einstellungen, vault: v } });
  const s = p.leseSicherung(JSON.stringify(mit('Mein ')));
  assert.deepEqual([p.fuehreZusammen(mit('Mein'), s).daten.einstellungen.vault, p.fuehreZusammen(mit('Mein'), s).anderes], ['Mein ', 1]);
  assert.equal(p.fuehreZusammen(mit('Anderer'), s).daten.einstellungen.vault, 'Anderer', 'ein anderer Vault bleibt');
  assert.equal(p.fuehreZusammen(mit('Mein '), s).anderes, 0);
});

test('Sehr grosse Sicherungen lassen sich packen und wieder lesen', async () => {
  const d = { ...m.leer(), essen: Array.from({ length: 20000 }, (_, i) => ({ id: `${i}-${Math.random()}`, name: `Test ${Math.random()}` })) };
  const text = await packe(d);
  assert.ok(text.length > 300000);
  assert.equal(JSON.parse(await entpacke(text)).essen.length, 20000);
});
