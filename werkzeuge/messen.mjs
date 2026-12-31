// Misst jeden 3D-Ablauf durchgehend und meldet Auffälliges: Durchdringungen, unmögliche Gelenke, Rucke.
// Aufruf: node werkzeuge/messen.mjs [Kennung …], oder in Teilen gleichzeitig mit --teil=0/6 bis --teil=5/6. Eine Meldung ist ein Hinweis zum Nachsehen, nicht immer ein Fehler.
import { readFileSync } from 'node:fs';
import * as T from '../lib/three.min.js';
import * as G from '../js/geraete.js';
import { baueBewegung, posenVon, mische, FAUST } from '../js/bewegung.js';
import { baueKatalog } from '../js/katalog.js';

const lies = (n) => JSON.parse(readFileSync(new URL(`../data/${n}.json`, import.meta.url), 'utf8'));
const [grund, katalog, warm, ablaeufe, bau] = ['uebungen', 'katalog', 'aufwaermen', 'ablaeufe', 'figur/figur'].map(lies);
const nur = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const [teil, teile] = (process.argv.find((a) => a.startsWith('--teil='))?.slice(7) ?? '0/1').split('/').map(Number);
const alle = baueKatalog(grund.uebungen, katalog, warm.uebungen, ablaeufe).filter((u) => u.animation && (!nur.length || nur.includes(u.id))).filter((_, i) => i % teile === teil);
const knochen = {};
const ruhe = {};
for (const b of bau.knochen) {
  const k = (knochen[b.name] = new T.Bone());
  ruhe[b.name] = new T.Vector3(...b.kopf);
  k.position.copy(ruhe[b.name]);
  const e = bau.knochen[b.eltern];
  if (e) { k.position.sub(ruhe[e.name]); knochen[e.name].add(k); }
}
const bewegung = baueBewegung(bau, knochen, ruhe);
const ort = (n) => knochen[n].getWorldPosition(new T.Vector3());
const weich = (t) => t * t * (3 - 2 * t);
const TAKT = { gleich: (t) => t, an: (t) => t * t, aus: (t) => t * (2 - t) };
const V = (a) => new T.Vector3(...a);

// Kürzester Abstand zweier Strecken
const strecken = (p1, q1, p2, q2) => {
  const d1 = q1.clone().sub(p1); const d2 = q2.clone().sub(p2); const r = p1.clone().sub(p2);
  const a = d1.dot(d1); const e = d2.dot(d2); const f = d2.dot(r); const c = d1.dot(r); const b = d1.dot(d2);
  const k = (x) => Math.max(0, Math.min(1, x)); const n = a * e - b * b;
  let s = n > 1e-9 ? k((b * f - c * e) / n) : 0; let t = (b * s + f) / e;
  if (t < 0) { t = 0; s = k(-c / a); } else if (t > 1) { t = 1; s = k((b - c) / a); }
  return p1.clone().addScaledVector(d1, s).distanceTo(p2.clone().addScaledVector(d2, t));
};
// Liegt ein Punkt in einem festen Gerät? Strahl nach schräg oben, ungerade Zahl Treffer = innen
const FEST = { bank: 'baueBank', staender: 'baueStaender', klimmzugstange: 'baueKlimmzugstange', dipstaender: 'baueDipstaender', pfosten: 'bauePfosten', box: 'baueBox', stuhl: 'baueStuhl', wand: 'baueWand', kabelturm: 'baueKabelturm', pult: 'bauePult', sitz: 'baueSitz', saeule: 'baueSaeule', laufband: 'baueLaufband', velo: 'baueVelo', polster: 'bauePolster' };
const netzeVon = (g) => {
  const o = G[FEST[g.typ]](g); o.updateMatrixWorld(true); const aus = [];
  o.traverse((m) => {
    if (!m.geometry) return;
    const p = m.geometry.attributes.position; const ix = m.geometry.index;
    const v = Array.from({ length: p.count }, (_, i) => new T.Vector3(p.getX(i), p.getY(i), p.getZ(i)).applyMatrix4(m.matrixWorld));
    const lo = V([9, 9, 9]); const hi = V([-9, -9, -9]); for (const x of v) { lo.min(x); hi.max(x); }
    const d = []; const n = ix ? ix.count : p.count; for (let i = 0; i < n; i += 3) d.push([0, 1, 2].map((j) => v[ix ? ix.getX(i + j) : i + j]));
    aus.push({ lo, hi, d, typ: g.typ });
  });
  return aus;
};
const R = V([0.31, 0.83, 0.46]).normalize();
const innen = (p, m) => {
  if (p.x < m.lo.x || p.y < m.lo.y || p.z < m.lo.z || p.x > m.hi.x || p.y > m.hi.y || p.z > m.hi.z) return false;
  let n = 0;
  for (const [a, b, c] of m.d) {
    const e1 = b.clone().sub(a); const e2 = c.clone().sub(a); const h = R.clone().cross(e2); const det = e1.dot(h);
    if (Math.abs(det) < 1e-12) continue;
    const s = p.clone().sub(a); const u = s.dot(h) / det; if (u < 0 || u > 1) continue;
    const q = s.cross(e1); const v = R.dot(q) / det; if (v < 0 || u + v > 1) continue;
    if (e2.dot(q) / det > 0) n++;
  }
  return n % 2 === 1;
};
const grad = (a, b) => (a.angleTo(b) * 180) / Math.PI;

for (const u of alle) {
  const plan = u.animation; const posen = posenVon(plan); const funde = new Map();
  const melde = (was, wert, phase, gross = true) => { const x = funde.get(was); if (!x || (gross ? wert > x.wert : wert < x.wert)) funde.set(was, { wert, phase }); };
  const fest = (plan.geraete ?? []).filter((g) => FEST[g.typ]).flatMap(netzeVon);
  const typen = new Set((plan.geraete ?? []).map((g) => g.typ));
  const stange = (plan.geraete ?? []).find((g) => ['langhantel', 'sz', 'stab'].includes(g.typ) && !g.ort);
  let vor = null;
  posen.slice(1).forEach((_, i) => {
    const ph = plan.phasen[i]; const n = Math.max(4, Math.round(ph.sekunden * 30));
    for (let j = i ? 1 : 0; j <= n; j++) {
      const wo = `${i}@${(j / n).toFixed(1)}`;
      const p = mische(posen[i], posen[i + 1], (TAKT[ph.takt] ?? weich)(j / n));
      bewegung.setzePose(p);
      const o = {}; for (const s of ['L', 'R']) for (const [k, b] of [['sch', 'upperarm01'], ['ell', 'lowerarm01'], ['hg', 'wrist'], ['fi', 'finger3-3'], ['mi', 'finger3-1'], ['hue', 'upperleg01'], ['kn', 'lowerleg01'], ['kno', 'foot'], ['ze', 'toe']]) o[k + s] = ort(`${b}.${s}`);
      const kopf = knochen.head.localToWorld(V([0, 0.07, 0.015])); const brust = knochen.brust; const becken = knochen.root;
      const rumpfTief = (x) => { // 1 = Oberfläche des Rumpfs, kleiner = innen
        let m = 9;
        for (const [k, y0, y1, hx, hz, z] of [[brust, 0.0, 0.2, 0.15, 0.1, 0.02], [knochen.lende, -0.03, 0.1, 0.125, 0.085, 0.01], [becken, -0.03, 0.17, 0.14, 0.09, 0]]) { const l = k.worldToLocal(x.clone()); if (l.y > y0 && l.y < y1) m = Math.min(m, Math.hypot(l.x / hx, (l.z - z) / hz)); }
        return m;
      };
      const bis = (a, b, zahl, von = 0) => Array.from({ length: zahl }, (_, q) => a.clone().lerp(b, von + ((1 - von) * q) / (zahl - 1)));
      for (const s of ['L', 'R']) {
        const a = s === 'L' ? 'R' : 'L';
        for (const x of [...bis(o[`ell${s}`], o[`hg${s}`], 4, 0.15), o[`mi${s}`]]) { const m = rumpfTief(x); if (m < 0.8) melde('Arm im Rumpf', 1 - m, wo); const d = x.distanceTo(kopf); if (d < 0.085) melde('Arm im Kopf', 0.085 - d, wo); }
        for (const e of ['L', 'R']) {
          const d = strecken(o[`ell${s}`].clone().lerp(o[`hg${s}`], 0.15), o[`mi${s}`], o[`hue${e}`].clone().lerp(o[`kn${e}`], 0.25), o[`kn${e}`]); if (d < 0.062) melde('Arm im Oberschenkel', 0.062 - d, wo);
          const d2 = strecken(o[`ell${s}`].clone().lerp(o[`hg${s}`], 0.15), o[`mi${s}`], o[`kn${e}`], o[`kno${e}`]); if (d2 < 0.045) melde('Arm im Unterschenkel', 0.045 - d2, wo);
        }
        const wk = (x, y, z) => 180 - grad(o[x].clone().sub(o[y]), o[z].clone().sub(o[y]));
        const eb = wk(`sch${s}`, `ell${s}`, `hg${s}`); if (eb > 152) melde('Ellbogen zu stark gebeugt', eb, wo);
        const kb = wk(`hue${s}`, `kn${s}`, `kno${s}`); if (kb > 156) melde('Knie zu stark gebeugt', kb, wo);
        const hb = grad(o[`hg${s}`].clone().sub(o[`ell${s}`]), o[`mi${s}`].clone().sub(o[`hg${s}`])); if (hb > 88) melde('Handgelenk geknickt', hb, wo);
        // Fuss zum Schienbein
        const fw = grad(o[`kn${s}`].clone().sub(o[`kno${s}`]), o[`ze${s}`].clone().sub(o[`kno${s}`])); if (fw < 72 || fw > 172) melde('Fussgelenk', fw, wo);
        // Unterarm verdreht: Hand gegen Ellbogenachse
        const q = knochen[`lowerarm01.${s}`].getWorldQuaternion(new T.Quaternion()).invert().multiply(knochen[`wrist.${s}`].getWorldQuaternion(new T.Quaternion())); const w = (2 * Math.acos(Math.min(1, Math.abs(q.w))) * 180) / Math.PI; if (w > 176) melde('Unterarm verdreht', w, wo);
        // Oberschenkel gegen Becken, Oberarm gegen Brust
        const ob = o[`kn${s}`].clone().sub(o[`hue${s}`]).applyQuaternion(becken.getWorldQuaternion(new T.Quaternion()).invert()).normalize();
        const v = s === 'L' ? 1 : -1; const beug = (Math.atan2(ob.z, -ob.y) * 180) / Math.PI; if (ob.z < 0 && beug < -38 && beug > -150 && Math.abs(ob.x) < 0.8) melde('Hüfte überstreckt', -beug, wo); if (ob.x * v < -0.62) melde('Bein zu weit nach innen', -ob.x * v, wo);
        const oa = o[`ell${s}`].clone().sub(o[`sch${s}`]).applyQuaternion(brust.getWorldQuaternion(new T.Quaternion()).invert()).normalize(); if (oa.z < -0.8) melde('Oberarm zu weit hinten', -oa.z, wo); if (oa.x * v < -0.72) melde('Oberarm zu weit innen', -oa.x * v, wo);
        const t = strecken(o[`hue${s}`].clone().lerp(o[`kn${s}`], 0.5), o[`kn${s}`], knochen.brust.localToWorld(V([0, 0, 0.03])), knochen.brust.localToWorld(V([0, 0.2, 0.03]))); if (t < 0.12) melde('Knie im Brustkorb', 0.12 - t, wo);
        for (const m of fest) {
          const teile = [['Oberarm', bis(o[`sch${s}`], o[`ell${s}`], 4)], ['Unterarm', bis(o[`ell${s}`], o[`hg${s}`], 4)], ['Oberschenkel', bis(o[`hue${s}`], o[`kn${s}`], 5)], ['Unterschenkel', bis(o[`kn${s}`], o[`kno${s}`], 5)], ['Fuss', [o[`ze${s}`]]]];
          for (const [name, pk] of teile) for (const x of pk) if (innen(x, m)) melde(`${name} in ${m.typ}`, 1, wo);
        }
      }
      for (const m of fest) for (const x of [kopf, ort('neck01'), ort('brust'), ort('root'), ort('lende')]) if (innen(x, m)) melde(`Rumpf/Kopf in ${m.typ}`, 1, wo);
      const u1 = strecken(o.ellL.clone().lerp(o.hgL, 0.3), o.hgL, o.ellR.clone().lerp(o.hgR, 0.3), o.hgR); if (u1 < 0.05) melde('Unterarme ineinander', 0.05 - u1, wo);
      const b1 = strecken(o.knL, o.knoL, o.knR, o.knoR); if (b1 < 0.06) melde('Unterschenkel ineinander', 0.06 - b1, wo);
      const b2 = strecken(o.hueL.clone().lerp(o.knL, 0.6), o.knL, o.hueR.clone().lerp(o.knR, 0.6), o.knR); if (b2 < 0.09) melde('Knie ineinander', 0.09 - b2, wo);
      if (stange) {
        const griff = (t) => { const q = knochen[t.r('wrist')].getWorldQuaternion(new T.Quaternion()); return ort(t.r('wrist')).addScaledVector(t.handRichtung.clone().applyQuaternion(q), FAUST.laengs).addScaledVector(t.flaeche.clone().applyQuaternion(q), FAUST.tief); };
        const [l, r] = bewegung.seiten.map(griff); const mi = l.clone().add(r).multiplyScalar(0.5); const q = l.clone().sub(r).normalize(); const h = stange.typ === 'langhantel' ? 0.6 : (stange.laenge ?? 1.1) / 2;
        const A = mi.clone().addScaledVector(q, -h); const B = mi.clone().addScaledVector(q, h);
        if (strecken(A, B, kopf, kopf.clone().add(V([0, 0.001, 0]))) < 0.095) melde('Stange im Kopf', 1, wo);
        for (let x = -1; x <= 1; x += 0.25) { const m = rumpfTief(mi.clone().addScaledVector(q, x * 0.14)); if (m < 0.85) melde('Stange im Rumpf', 1 - m, wo); }
        for (const s of ['L', 'R']) { const d = strecken(A, B, o[`hue${s}`], o[`kn${s}`]); if (d < 0.06) melde('Stange im Oberschenkel', 0.06 - d, wo); const d2 = strecken(A, B, o[`kn${s}`], o[`kno${s}`]); if (d2 < 0.04) melde('Stange im Unterschenkel', 0.04 - d2, wo); }
      }
      // Kettlebells und Kurzhanteln als Kugeln: [Mitte, Radius]
      const last = [];
      const hand = (t) => { const q = knochen[t.r('wrist')].getWorldQuaternion(new T.Quaternion()); const [finger, flaeche, quer] = [t.handRichtung, t.flaeche, t.fingerAchse].map((v) => v.clone().applyQuaternion(q)); return { finger, flaeche, quer, ort: ort(t.r('wrist')).addScaledVector(finger, FAUST.laengs).addScaledVector(flaeche, FAUST.tief) }; };
      for (const g of plan.geraete ?? []) {
        const beide = bewegung.seiten.filter((t) => !g.seite || g.seite === t.n);
        if (g.typ === 'kettlebell') { const [l, r] = bewegung.seiten.map(hand); const rad = g.radius ?? 0.1; last.push([l.ort.clone().lerp(r.ort, 0.5).addScaledVector(l.finger.clone().add(r.finger).normalize(), rad + 0.062), rad]); }
        if (g.typ === 'kettlebells') for (const t of beide) { const h = hand(t); const w = ((p[`kugel${t.n}`] ?? p.kugel ?? 0) * Math.PI) / 180; last.push([h.ort.clone().addScaledVector(h.finger, Math.cos(w) * 0.152).addScaledVector(h.flaeche, -Math.sin(w) * 0.152), g.radius ?? 0.09]); }
        if (g.typ === 'kurzhanteln' || g.typ === 'kurzhantel') for (const t of beide) { const h = hand(t); for (const v of [-0.1, 0.1]) last.push([h.ort.clone().addScaledVector(h.quer, v), 0.05]); }
      }
      for (const [m, rad] of last) {
        const x = rumpfTief(m); if (x < 1.1) melde('Gewicht im Rumpf', 1.1 - x, wo);
        const k = m.distanceTo(kopf) - 0.08 - rad * 0.7; if (k < 0) melde('Gewicht im Kopf', -k, wo);
        if (m.y < rad * 0.6) melde('Gewicht im Boden', rad - m.y, wo);
        for (const s of ['L', 'R']) for (const [n1, n2, dick, name] of [['hue', 'kn', 0.055, 'Oberschenkel'], ['kn', 'kno', 0.04, 'Unterschenkel']]) { const d = strecken(m, m.clone().add(V([0, 0.001, 0])), o[n1 + s], o[n2 + s]) - dick - rad * 0.6; if (d < 0) melde(`Gewicht im ${name}`, -d, wo); }
        for (const f of fest) if (innen(m, f)) melde(`Gewicht in ${f.typ}`, 1, wo);
      }
      for (const s of ['L', 'R']) o[`hd${s}`] = o[`mi${s}`].clone();
      const jetzt = {}; for (const k of ['upperarm01', 'lowerarm01', 'wrist', 'upperleg01', 'lowerleg01', 'foot']) for (const s of ['L', 'R']) jetzt[`${k}.${s}`] = knochen[`${k}.${s}`].getWorldQuaternion(new T.Quaternion());
      if (vor) for (const k in jetzt) { const w = (vor[k].angleTo(jetzt[k]) * 180) / Math.PI / (ph.sekunden / n) ; if (w > 1100) melde(`Ruck ${k.split('.')[0]}`, w, wo); }
      if (vor) for (const [k, grenze] of [['ell', 5], ['hg', 9], ['kn', 5], ['kno', 8]]) for (const s of ['L', 'R']) { const w = (vor.o[k + s].distanceTo(o[k + s]) * n) / ph.sekunden; if (w > grenze) melde(`Sprung ${k}`, w, wo); }
      vor = jetzt; vor.o = o;
    }
  });
  if (funde.size) console.log(`${u.id}: ${[...funde].map(([k, x]) => `${k} ${x.wert < 1 ? x.wert.toFixed(3) : Math.round(x.wert)} [${x.phase}]`).join('; ')}`);
}
