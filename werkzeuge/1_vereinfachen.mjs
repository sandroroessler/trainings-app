// Schritt 1: liest ecorche.glb, lässt verdeckte Teile weg und verringert die Dreiecke.
// Aufruf: node 1_vereinfachen.mjs ecorche.glb zwischenstand   (braucht das Paket meshoptimizer)
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
const laden = createRequire(process.cwd() + '/');
const { MeshoptSimplifier: M } = await import(pathToFileURL(laden.resolve('meshoptimizer')));
await M.ready;
const [quelle, ziel] = process.argv.slice(2);
const b = readFileSync(quelle);
const jl = b.readUInt32LE(12);
const j = JSON.parse(b.subarray(20, 20 + jl));
const bin = b.subarray(28 + jl);
const TYP = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array };
const N = { SCALAR: 1, VEC3: 3, VEC4: 4 };
function lies(i) {
  const a = j.accessors[i], v = j.bufferViews[a.bufferView], K = TYP[a.componentType], n = N[a.type], g = K.BYTES_PER_ELEMENT;
  const start = (v.byteOffset ?? 0) + (a.byteOffset ?? 0), schritt = v.byteStride ?? n * g, aus = new K(a.count * n);
  const d = new DataView(bin.buffer, bin.byteOffset, bin.byteLength);
  const f = { 5120: 'getInt8', 5121: 'getUint8', 5122: 'getInt16', 5123: 'getUint16', 5125: 'getUint32' }[a.componentType];
  for (let k = 0; k < a.count; k++) for (let c = 0; c < n; c++) aus[k * n + c] = d[f](start + k * schritt + c * g, true);
  return aus;
}
// Von aussen nicht sichtbar
const WEG = /rotatores|multifidus|semispinalis (thoracis|cervicis)|spinalis thoracis|iliocostalis|longissimus|transversus abdominis|internal oblique|quadratus lumborum|serratus posterior|psoas|iliacus|obturator internus|pterygoid|subclavius|pectoralis minor|Ethmoid|Vomer|palatine|concha|lacrimal|disk of (?!axis)|gemellus|scalenus posterior|splenius cervicis/i;
const teile = [], P = [], F = [], I = [];
let punkte = 0, dreiecke = 0;
for (const k of j.nodes) {
  if (k.mesh === undefined || WEG.test(k.extras.name)) continue;
  const pr = j.meshes[k.mesh].primitives[0];
  const pos = Float32Array.from(lies(pr.attributes.POSITION), (x) => x / 10000);
  const farbe = lies(pr.attributes.COLOR_0);
  const index = Uint32Array.from(lies(pr.indices));
  const e = k.extras;
  // Kleine Teile bleiben fast unverändert, grosse werden stark vereinfacht
  const soll = Math.min(index.length, 3 * Math.round((e.layer === 'skeleton' ? 7 : 14) * Math.sqrt(index.length / 3) + 60));
  const [neu] = M.simplify(index, pos, 3, soll, e.layer === 'skeleton' ? 0.02 : 0.012, []);
  const karte = new Map();
  const start = I.length;
  for (const v of neu) {
    if (!karte.has(v)) { karte.set(v, punkte + karte.size); P.push(pos[3 * v], pos[3 * v + 1], pos[3 * v + 2]); F.push(farbe[4 * v], farbe[4 * v + 1], farbe[4 * v + 2]); }
    I.push(karte.get(v));
  }
  teile.push({ name: e.name, schicht: e.layer, seite: e.side, gewebe: e.tissue, punkte: [punkte, karte.size], index: [start, neu.length] });
  punkte += karte.size; dreiecke += neu.length / 3;
}
writeFileSync(ziel + '.json', JSON.stringify(teile));
writeFileSync(ziel + '.p.bin', Buffer.from(Float32Array.from(P).buffer));
writeFileSync(ziel + '.f.bin', Buffer.from(Uint8Array.from(F).buffer));
writeFileSync(ziel + '.i.bin', Buffer.from(Uint32Array.from(I).buffer));
console.log(teile.length, 'Teile', punkte, 'Punkte', dreiecke, 'Dreiecke');
