// Hanteln, Bank und Matte
import * as T from '../lib/three.min.js';

const eisen = new T.MeshStandardMaterial({ color: 0x15181b, roughness: 0.55, metalness: 0.15, flatShading: true });
const chrom = new T.MeshStandardMaterial({ color: 0xc4c8c9, roughness: 0.28, metalness: 0.9 });
const polster = new T.MeshStandardMaterial({ color: 0x2a2d31, roughness: 0.6 });
const gestell = new T.MeshStandardMaterial({ color: 0x8d949b, roughness: 0.4, metalness: 0.7 });
const matte = new T.MeshStandardMaterial({ color: 0x1f5f73, roughness: 0.9 });

function netz(gruppe, form, material, x, y, z) {
  const n = new T.Mesh(form, material);
  n.position.set(x, y, z);
  n.castShadow = true;
  n.receiveShadow = true;
  gruppe.add(n);
  return n;
}
const v2 = ([r, y]) => new T.Vector2(r, y);

// Kurzhantel, der Griff liegt auf der y-Achse
export function baueKurzhantel(laenge = 0.25, radius = 0.052) {
  const hantel = new T.Group();
  const kopf = laenge * 0.29;
  const griff = laenge / 2 - kopf;
  netz(hantel, new T.LatheGeometry([[0.0135, -griff], [0.0135, -griff * 0.75], [0.0165, 0], [0.0135, griff * 0.75], [0.0135, griff]].map(v2), 24), chrom, 0, 0, 0);
  // Sechskant-Köpfe mit gebrochenen Kanten
  const k = kopf / 2;
  const f = radius * 0.16;
  const form = new T.LatheGeometry([[0, -k], [radius - f, -k], [radius - f, -k], [radius, -k + f], [radius, -k + f],
    [radius, k - f], [radius, k - f], [radius - f, k], [radius - f, k], [0, k]].map(v2), 6);
  for (const y of [-1, 1]) netz(hantel, form, eisen, 0, y * (griff + k), 0);
  return hantel;
}

export const BANK_HOEHE = 0.44;

// Flachbank, längs in Blickrichtung oder quer dazu
export function baueBank({ mitte = [0, 0], quer = false, laenge = 1.15 } = {}) {
  const bank = new T.Group();
  const b = 0.28;
  const d = 0.075;
  // Polster mit runden Kanten: Rechteck mit Radius, als Körper gezogen
  const r = 0.03;
  const kanten = [];
  for (const [ex, ey, w] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) {
    for (let i = 0; i <= 4; i++) {
      const a = (w + i / 4) * (Math.PI / 2);
      kanten.push([ex * (b / 2 - r) + Math.cos(a) * r, ey * (d / 2 - r) + Math.sin(a) * r]);
    }
  }
  const n = kanten.length;
  const punkte = [];
  const index = [];
  for (const z of [-laenge / 2, laenge / 2]) for (const [x, y] of kanten) punkte.push(x, y, z);
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    index.push(i, j, i + n, j, j + n, i + n);
    if (i > 0 && i < n - 1) index.push(0, i + 1, i, n, n + i, n + i + 1);
  }
  const form = new T.BufferGeometry();
  form.setAttribute('position', new T.BufferAttribute(new Float32Array(punkte), 3));
  form.setIndex(index);
  const flach = form.toNonIndexed();
  flach.computeVertexNormals();
  netz(bank, flach, polster, 0, BANK_HOEHE - d / 2, 0);
  const stab = (l) => new T.CylinderGeometry(0.02, 0.02, l, 12);
  netz(bank, stab(laenge * 0.8), gestell, 0, BANK_HOEHE - d - 0.02, 0).rotation.x = Math.PI / 2;
  for (const z of [-1, 1]) {
    netz(bank, stab(BANK_HOEHE - d - 0.02), gestell, 0, (BANK_HOEHE - d) / 2, z * laenge * 0.36);
    netz(bank, stab(0.4), gestell, 0, 0.02, z * laenge * 0.36).rotation.z = Math.PI / 2;
  }
  bank.position.set(mitte[0], 0, mitte[1]);
  if (quer) bank.rotation.y = Math.PI / 2;
  return bank;
}

export function baueMatte({ mitte = [0, 0] } = {}) {
  const g = new T.Group();
  const m = netz(g, new T.PlaneGeometry(0.68, 1.95), matte, mitte[0], 0.004, mitte[1]);
  m.rotation.x = -Math.PI / 2;
  m.castShadow = false;
  return g;
}
