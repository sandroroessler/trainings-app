// Prüft jeden 3D-Ablauf ohne Bildschirm: Hände an der Stange, Füsse am Boden, nichts im Boden.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import * as T from '../lib/three.min.js';
import { baueBewegung, posenVon, mische, FAUST } from '../js/bewegung.js';
import { baueKatalog } from '../js/katalog.js';
import { MUSKELN } from '../js/muskeln.js';

const lies = (n) => JSON.parse(readFileSync(new URL(`../data/${n}.json`, import.meta.url), 'utf8'));
const [grund, katalog, warm, ablaeufe, bau] = ['uebungen', 'katalog', 'aufwaermen', 'ablaeufe', 'figur/figur'].map(lies);
const alle = baueKatalog(grund.uebungen, katalog, warm.uebungen, ablaeufe);
const mit3D = alle.filter((u) => u.animation);

const knochen = {};
const ruhe = {};
for (const b of bau.knochen) {
  const k = (knochen[b.name] = new T.Bone());
  ruhe[b.name] = new T.Vector3(...b.kopf);
  k.position.copy(ruhe[b.name]);
  if (bau.knochen[b.eltern]) { k.position.sub(ruhe[bau.knochen[b.eltern].name]); knochen[bau.knochen[b.eltern].name].add(k); }
}
knochen.root.updateMatrixWorld(true);
const bewegung = baueBewegung(bau, knochen, ruhe);
const ort = (n) => knochen[n].getWorldPosition(new T.Vector3());

test('Jeder Ablauf gehört zu einer Übung und hat ein Vorschaubild, das offline bereitliegt', () => {
  const liste = lies('vorschau');
  for (const id of Object.keys(ablaeufe)) assert.ok(alle.some((u) => u.id === id), id);
  for (const u of mit3D) {
    assert.ok(existsSync(new URL(`../data/vorschau/${u.id}.webp`, import.meta.url)), u.id);
    assert.ok(liste.includes(u.id), u.id);
    assert.ok(u.animation.phasen.every((p) => p.text && p.sekunden > 0), u.id);
    assert.ok(!/ß/.test(JSON.stringify(u.animation)), u.id);
  }
});

test('Übungen ohne 3D-Ablauf haben ein Bild ihres Hauptmuskels, die Bilderliste ist vollständig', () => {
  const liste = lies('vorschau');
  for (const u of alle.filter((x) => !x.animation)) assert.ok(liste.includes(`muskel-${u.muskeln.haupt[0].figurTeile[0]}`), u.id);
  for (const g of Object.values(MUSKELN)) for (const t of g.teile) assert.ok(liste.includes(`muskel-${t}`), t);
  assert.deepEqual(readdirSync(new URL('../data/vorschau/', import.meta.url)).map((n) => n.replace('.webp', '')).sort(), [...liste].sort());
});

test('Hände bleiben am Griff, Füsse am Platz und nichts sinkt in den Boden', () => {
  const fehler = [];
  for (const u of mit3D) {
    const posen = posenVon(u.animation);
    for (let i = 0; i < posen.length - 1; i++) for (const t of [0, 0.25, 0.5, 0.75, 1]) {
      const p = mische(posen[i], posen[i + 1], t);
      bewegung.setzePose(p);
      const wo = `${u.id} Phase ${i} bei ${t}`;
      for (const s of bewegung.seiten) {
        const a = p[`arm${s.n}`];
        const lage = knochen[s.r('wrist')].getWorldQuaternion(new T.Quaternion());
        const griff = ort(s.r('wrist')).addScaledVector(s.handRichtung.clone().applyQuaternion(lage), FAUST.laengs).addScaledVector(s.flaeche.clone().applyQuaternion(lage), FAUST.tief);
        const ziel = !a.von && (a.stange || a.griffort) && s.griffziel;
        if (ziel) {
          const d = griff.distanceTo(ziel);
          // Eine freie Stange hängt an gestreckten Armen und folgt ihnen. An festen Geräten und am Körper muss es genau passen.
          const fest = a.bezug || u.animation.geraete.some((g) => ['klimmzugstange', 'dipstaender'].includes(g.typ));
          if (d > (fest ? 0.015 : 0.1)) fehler.push(`${wo}: Hand ${s.n} ${Math.round(d * 1000)} mm neben dem Griff`);
        }
        const b = p[`bein${s.n}`];
        if (b.fuss && !b.ober) {
          const d = ort(s.r('toe')).distanceTo(new T.Vector3(b.fuss[0] * s.s, b.fuss[1] + s.ballenHoehe, b.fuss[2]));
          if (d > 0.015) fehler.push(`${wo}: Fuss ${s.n} ${Math.round(d * 1000)} mm neben dem Platz`);
        }
        for (const [k, tief] of [['toe', -0.02], ['foot', 0.03], ['lowerleg01', 0.03], ['wrist', 0.015], ['lowerarm01', 0.02]]) if (ort(s.r(k)).y < tief) fehler.push(`${wo}: ${k} im Boden`);
      }
    }
  }
  assert.equal(fehler.length, 0, [...new Set(fehler.map((f) => f.replace(/ bei .*:/, ':').replace(/ [LR] /, ' ').replace(/\d+ mm/, (m) => `über ${Math.floor(parseInt(m) / 20) * 20} mm`)))].join('\n'));
});
