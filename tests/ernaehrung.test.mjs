import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as e from '../js/ernaehrung.js';
import * as p from '../js/protokoll.js';
import * as m from '../js/modell.js';

const datei = JSON.parse(readFileSync(new URL('../data/naehrwerte.json', import.meta.url)));
const liste = datei.lebensmittel.map(([id, name, auch, kcal, eiweiss, kh, fett]) => ({ id, name, auch, pro: { kcal, eiweiss, kh, fett } }));
const banane = { kcal: 90, eiweiss: 1.1, kh: 19.7, fett: 0.2 };

test('Nährwertliste: vollständig, eindeutig und glaubhaft', () => {
  assert.ok(liste.length > 1200);
  assert.equal(new Set(liste.map((x) => x.id)).size, liste.length);
  for (const x of liste) {
    assert.ok(x.name && e.WERTE.every((w) => typeof x.pro[w] === 'number' && x.pro[w] >= 0), x.name);
    assert.equal(e.pruefeWerte(x.pro), null, x.name);
  }
});

test('Mengen: pro 100 g, pro 100 ml und pro Portion', () => {
  assert.equal(e.werteVon({ pro: banane, menge: 120, einheit: 'g' }).kcal, 108);
  assert.equal(e.werteVon({ pro: { ...banane, kcal: 430 }, menge: 2, einheit: 'Portion' }).kcal, 860);
  const s = e.summe([{ pro: banane, menge: 100, einheit: 'g' }, { pro: banane, menge: 50, einheit: 'g' }]);
  assert.equal(s.kcal, 135);
  assert.deepEqual(e.summe([]), { kcal: 0, eiweiss: 0, kh: 0, fett: 0 });
});

test('Eingaben: Komma erlaubt, Unsinn abgelehnt', () => {
  assert.equal(e.leseMenge('12,5', 'g'), 12.5);
  assert.equal(e.leseMenge('0,5', 'Portion'), 0.5);
  for (const x of ['', '0', '-3', 'abc', '5001', '1e3']) assert.equal(e.leseMenge(x, 'g'), null, x);
  assert.equal(e.leseMenge('21', 'Portion'), null);
  assert.equal(e.leseZahl('0', 100), 0);
  assert.match(e.pruefeWerte({ kcal: 300, eiweiss: 50, kh: 50, fett: 20 }), /100 g/);
  assert.match(e.pruefeWerte({ kcal: 2252, eiweiss: 6, kh: 57, fett: 31 }), /kJ/);
});

test('Suche: findet mit und ohne Umlaute, das Naheliegende zuerst', () => {
  assert.equal(e.suche(liste, 'banane')[0].name, 'Banane, roh');
  assert.equal(e.suche(liste, 'haferflocken')[0].name, 'Haferflocken');
  assert.ok(e.suche(liste, 'poulet brust').length);
  assert.deepEqual(e.suche(liste, 'olivenoel').map((x) => x.id), e.suche(liste, 'Olivenöl').map((x) => x.id));
  assert.ok(e.suche(liste, 'olivenoel').length);
  assert.ok(e.suche(liste, 'pouletschnitzel').some((x) => x.name.startsWith('Poulet, Brust')));
  assert.deepEqual(e.suche(liste, '   '), []);
  assert.deepEqual(e.suche(liste, 'xyzxyz'), []);
});

test('Zuletzt gegessen: jedes nur einmal, mit der letzten Menge', () => {
  const x = (ref, menge) => ({ ref, name: ref, menge, einheit: 'g' });
  assert.deepEqual(e.zuletzt([x('a', 1), x('b', 2), x('a', 3)]).map((y) => [y.ref, y.menge]), [['a', 3], ['b', 2]]);
});

test('Barcode: Prüfziffer', () => {
  assert.equal(e.pruefeBarcode('3017620422003'), '3017620422003');
  assert.equal(e.pruefeBarcode('3017620422004'), null);
  assert.equal(e.pruefeBarcode('036000291452'), '0036000291452');
  assert.equal(e.pruefeBarcode('96385074'), '96385074');
  assert.equal(e.pruefeBarcode('123'), null);
});

test('Open Food Facts: vollständige, unvollständige und falsche Angaben', () => {
  const n = { 'energy-kcal_100g': 539, proteins_100g: 6.3, carbohydrates_100g: 57.5, fat_100g: 30.9 };
  const gut = e.leseProdukt({ product: { product_name: 'Nutella', brands: 'Ferrero, Nutella', quantity: '400 g', nutriments: n } }, '3017620422003');
  assert.deepEqual([gut.name, gut.marke, gut.einheit, gut.ganz, gut.pro.kcal], ['Nutella', 'Ferrero', 'g', true, 539]);
  const { 'energy-kcal_100g': weg, ...ohne } = n;
  assert.equal(e.leseProdukt({ product: { product_name: 'X', nutriments: { ...ohne, 'energy-kj_100g': 2252 } } }, '1').pro.kcal, 538);
  const halb = e.leseProdukt({ product: { product_name: 'X', quantity: '5 dl', nutriments: { proteins_100g: 3 } } }, '1');
  assert.deepEqual([halb.ganz, halb.einheit, halb.pro.kcal, halb.pro.eiweiss], [false, 'ml', null, 3]);
  assert.equal(e.leseProdukt({ product: { product_name: 'X', nutriments: { ...n, fat_100g: 90 } } }, '1').ganz, false);
  assert.equal(e.leseProdukt({ status: 'failure' }, '1'), null);
});

test('Tagesziel: glaubhaft, nie unter dem Grundumsatz, nichts für Minderjährige', () => {
  const a = { geschlecht: 'm', alter: 30, groesse: 180, gewicht: 90, aktivitaet: 'leicht', richtung: 'abnehmen' };
  const z = e.schlageZielVor(a);
  assert.ok(z.kcal > 2000 && z.kcal < 2900, String(z.kcal));
  assert.ok(Math.abs(e.kcalAus(z) - z.kcal) < 60, 'Nährstoffe ergeben die Kalorien');
  assert.ok(e.schlageZielVor({ ...a, richtung: 'aufbauen' }).kcal > e.schlageZielVor({ ...a, richtung: 'halten' }).kcal);
  assert.equal(e.schlageZielVor({ ...a, alter: 16 }), null);
  const leicht = { geschlecht: 'w', alter: 25, groesse: 170, gewicht: 52, aktivitaet: 'wenig' };
  assert.deepEqual([e.schlageZielVor({ ...leicht, richtung: 'abnehmen' }).kcal, e.schlageZielVor({ ...leicht, richtung: 'abnehmen' }).zuLeicht], [e.schlageZielVor({ ...leicht, richtung: 'halten' }).kcal, true]);
  assert.ok(e.schlageZielVor({ geschlecht: 'w', alter: 80, groesse: 150, gewicht: 48, aktivitaet: 'wenig', richtung: 'abnehmen' }).kcal >= 1200);
});

test('Woche: der Durchschnitt zählt nur Tage mit Einträgen', () => {
  const x = (datum, menge) => ({ datum, pro: banane, menge, einheit: 'g' });
  const w = e.woche([x('2026-12-30', 100), x('2026-12-31', 300)], ['2026-12-29', '2026-12-30', '2026-12-31']);
  assert.equal(w.anzahl, 2);
  assert.equal(w.schnitt.kcal, 180);
  assert.equal(w.tage[0].leer, true);
});

test('Sicherung: Essen kommt vollständig zurück, Unsinn bleibt draussen', () => {
  const d = m.leer();
  d.essen = [{ id: 'e1', datum: '2026-12-31', mahlzeit: 'morgen', name: 'Banane, roh', menge: 120, einheit: 'g', pro: banane, ref: 'ch-381' }];
  d.lebensmittel = [{ id: 'l1', name: 'Quark', marke: 'Hof', barcode: '3017620422003', einheit: 'g', pro: banane, portion: 250, quelle: 'off' }];
  d.mahlzeiten = [{ id: 'm1', name: 'Mein Müesli', pro: { kcal: 430, eiweiss: 20, kh: 60, fett: 10 } }];
  d.einstellungen.ernaehrung = { ziel: { kcal: 2200, eiweiss: 150, kh: 220, fett: 70 }, angaben: { geschlecht: 'm', alter: 30, groesse: 180, aktivitaet: 'leicht', richtung: 'abnehmen' } };
  const text = JSON.stringify(d);
  const r = p.fuehreZusammen(m.leer(), p.leseSicherung(text));
  for (const k of ['essen', 'lebensmittel', 'mahlzeiten']) assert.deepEqual(r.daten[k], d[k], k);
  assert.deepEqual(r.daten.einstellungen.ernaehrung, d.einstellungen.ernaehrung);
  assert.ok(r.anderes >= 3);
  const nochmals = p.fuehreZusammen(r.daten, p.leseSicherung(text));
  assert.equal(nochmals.daten.essen.length, 1, 'nichts doppelt');
  const eigenes = m.leer();
  eigenes.einstellungen.ernaehrung = { ziel: { kcal: 1800, eiweiss: 1, kh: 1, fett: 1 }, angaben: null };
  assert.equal(p.fuehreZusammen(eigenes, p.leseSicherung(text)).daten.einstellungen.ernaehrung.ziel.kcal, 1800, 'eigenes Ziel bleibt');
  const boese = { ...d, essen: [{ ...d.essen[0], menge: -5 }, { ...d.essen[0], pro: { kcal: 'x' } }, { ...d.essen[0], mahlzeit: 'constructor' }, null, 7] };
  assert.equal(p.leseSicherung(JSON.stringify(boese)).essen.length, 0);
  assert.deepEqual(p.leseSicherung(JSON.stringify({ version: 2, saetze: [] })).essen, [], 'alte Sicherung ohne Essen');
});

test('Essensplan und Uhr: Geplantes verschwindet beim Essen, Sicherung bringt alles zurück', () => {
  const d = m.leer();
  const pro = { kcal: 100, eiweiss: 5, kh: 10, fett: 2 };
  d.mahlzeiten = [{ id: 'brot', name: 'Brot', pro }, { id: 'suppe', name: 'Suppe', pro }];
  const t = '2030-01-02';
  d.essensplan = [{ datum: t, mahlzeit: 'mittag', ref: 'brot' }, { datum: t, mahlzeit: 'abend', ref: 'brot' }, { datum: t, mahlzeit: 'abend', ref: 'suppe' }, { datum: t, mahlzeit: 'abend', ref: 'geloescht' }];
  d.aktiv = [{ datum: t, kcal: 520 }];
  d.einstellungen.ernaehrung.ziel = { kcal: 2000, eiweiss: 100, kh: 200, fett: 80 };
  const offen = (essen) => e.offenGeplant({ ...d, essen }, t).map((x) => `${x.mahlzeit} ${x.name}`);
  assert.deepEqual(offen([]), ['mittag Brot', 'abend Brot', 'abend Suppe']);
  assert.deepEqual(offen([{ datum: t, mahlzeit: 'abend', ref: 'brot' }]), ['mittag Brot', 'abend Suppe']);
  assert.deepEqual(offen([{ datum: t, mahlzeit: 'snack', ref: 'suppe' }]), ['mittag Brot', 'abend Brot'], 'zu anderer Zeit gegessen');
  const text = JSON.stringify(d);
  const r = p.fuehreZusammen(m.leer(), p.leseSicherung(text));
  for (const k of ['essensplan', 'aktiv', 'mahlzeiten']) assert.deepEqual(r.daten[k], d[k], k);
  assert.deepEqual([r.neueMahlzeiten, r.neuePlantage, r.neuesZiel.kcal], [2, 1, 2000]);
  assert.equal(p.fuehreZusammen(r.daten, p.leseSicherung(text)).anderes, 0);
  const s = p.leseSicherung(JSON.stringify({ ...d, aktiv: [{ datum: t, kcal: -4 }, { datum: 'x', kcal: 5 }], essensplan: [{ datum: t, mahlzeit: 'nacht', ref: 'brot' }] }));
  assert.deepEqual([s.aktiv, s.essensplan], [[], []]);
});
