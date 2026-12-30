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
  for (const d of ['index.html', 'css/style.css', 'js/app.js', 'js/figur.js', 'js/protokoll.js', 'js/speicher.js',
    ...readdirSync(new URL('data/figur/', wurzel)).map((n) => `data/figur/${n}`), 'data/uebungen.json', 'lib/three.min.js']) assert.ok(liste.includes(d), d);
});

test('Texte verwenden ss statt Eszett', () => {
  for (const d of ['index.html', 'data/uebungen.json', 'js/app.js', 'js/figur.js']) {
    assert.ok(!readFileSync(new URL(`../${d}`, import.meta.url), 'utf8').includes('\u00df'), d);
  }
});
