import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import * as p from '../js/protokoll.js';
import { laden, speichern } from '../js/speicher.js';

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
  m.set('trainings-app.daten', '{kaputt');
  assert.deepEqual(laden(ablage).saetze, []);
  assert.ok([...m.entries()].some(([k, v]) => k.includes('defekt') && v === '{kaputt'));
});

test('Offline-Liste enthält nur vorhandene Dateien und alle App-Dateien', () => {
  const wurzel = new URL('../', import.meta.url);
  const sw = readFileSync(new URL('sw.js', wurzel), 'utf8');
  const liste = [...sw.matchAll(/'\.\/([^']*)'/g)].map((t) => t[1]);
  for (const d of liste.filter(Boolean)) assert.ok(existsSync(new URL(d, wurzel)), d);
  for (const d of ['index.html', 'css/style.css', ...['js', 'data/vorschau'].flatMap((o) => readdirSync(new URL(`${o}/`, wurzel)).map((n) => `${o}/${n}`)),
    ...readdirSync(new URL('data/figur/', wurzel)).map((n) => `data/figur/${n}`), 'data/uebungen.json', 'lib/three.min.js']) assert.ok(liste.includes(d), d);
});

test('Texte verwenden ss statt Eszett', () => {
  for (const d of ['index.html', 'data/uebungen.json', ...readdirSync(new URL('../js/', import.meta.url)).map((n) => `js/${n}`)]) {
    assert.ok(!readFileSync(new URL(`../${d}`, import.meta.url), 'utf8').includes('\u00df'), d);
  }
});

const katalog = JSON.parse(readFileSync(new URL('../data/uebungen.json', import.meta.url), 'utf8'));

test('Jede Übung ist vollständig, Vorlagen verweisen auf vorhandene Übungen', () => {
  const ids = katalog.uebungen.map((u) => u.id);
  assert.equal(new Set(ids).size, ids.length);
  const gruppen = JSON.parse(readFileSync(new URL('../data/figur/figur.json', import.meta.url), 'utf8')).gruppen.map((g) => g.name);
  for (const u of katalog.uebungen) {
    assert.ok(['Beine', 'Brust', 'Rücken', 'Schultern', 'Arme', 'Rumpf'].includes(u.gruppe), u.id);
    assert.ok(['gewicht', 'koerper', 'zeit'].includes(u.messung), u.id);
    assert.ok(u.technik.length >= 3 && u.technik.every((t) => t.titel && t.text), u.id);
    assert.ok(u.muskeln.haupt.length, u.id);
    for (const m of [...u.muskeln.haupt, ...u.muskeln.unterstuetzend]) for (const t of m.figurTeile) assert.ok(gruppen.includes(t), `${u.id}: ${t}`);
    assert.ok(u.animation.phasen.every((x) => x.text && x.sekunden > 0), u.id);
    assert.ok(existsSync(new URL(`../data/vorschau/${u.id}.webp`, import.meta.url)), u.id);
  }
  for (const v of katalog.vorlagen) for (const u of v.uebungen) assert.ok(ids.includes(u.uebungId), u.uebungId);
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

test('Sicherung einlesen ergänzt und überschreibt nie', () => {
  const alt = { version: 1, saetze: [satz('2026-12-30', 10, 10)], plaene: [{ id: 'p1', name: 'Mein', uebungen: [] }], einstellungen: { vault: 'A', notiz: '', pauseSekunden: 60 } };
  const datei = { version: 1, saetze: [{ ...satz('2026-12-30', 10, 10), wiederholungen: 99 }, satz('2026-12-29', 8, 12), { id: 'x', gewicht: 'viel' }],
    plaene: [{ id: 'p1', name: 'Fremd', uebungen: [] }, { id: 'p2', name: 'Neu', uebungen: [{ uebungId: 'crunch', saetze: 3, boese: 1 }] }], einstellungen: { vault: 'B', notiz: 'N' } };
  const s = p.leseSicherung(JSON.stringify(datei));
  assert.equal(s.uebersprungen, 1);
  const r = p.fuehreZusammen(alt, s);
  assert.equal(r.neueSaetze, 1);
  assert.equal(r.neuePlaene, 1);
  assert.deepEqual(r.daten.saetze.map((x) => [x.datum, x.wiederholungen]), [['2026-12-29', 12], ['2026-12-30', 10]]);
  assert.equal(r.daten.plaene[0].name, 'Mein');
  assert.deepEqual(r.daten.plaene[1].uebungen, [{ uebungId: 'crunch', saetze: 3 }]);
  assert.deepEqual(r.daten.einstellungen, { vault: 'A', notiz: 'N', pauseSekunden: 60 });
  for (const x of ['kein json', '{}', '{"version":2,"saetze":[]}', 'null']) assert.throws(() => p.leseSicherung(x), x);
});
