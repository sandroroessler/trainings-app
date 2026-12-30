// Alle Geräte als eigene Modelle in echten Massen (Meter), neutral und ohne Marken
import * as T from '../lib/three.min.js';

const eisen = new T.MeshStandardMaterial({ color: 0x15181b, roughness: 0.55, metalness: 0.15, flatShading: true });
const chrom = new T.MeshStandardMaterial({ color: 0xc4c8c9, roughness: 0.28, metalness: 0.9 });
const polster = new T.MeshStandardMaterial({ color: 0x2a2d31, roughness: 0.6 });
const gestell = new T.MeshStandardMaterial({ color: 0x8d949b, roughness: 0.4, metalness: 0.7 });
const gummi = new T.MeshStandardMaterial({ color: 0x1b1e21, roughness: 0.6, metalness: 0.1, side: T.DoubleSide });
const band = new T.MeshStandardMaterial({ color: 0xe0a21a, roughness: 0.65 });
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

// Körper aus einem Umriss in x/y, entlang z gezogen
function zieheKoerper(kanten, laenge) {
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
  return flach;
}

// Rechteck mit runden Ecken
function polsterForm(laenge, b = 0.28, d = 0.075, r = 0.03) {
  const kanten = [];
  for (const [ex, ey, w] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) {
    for (let i = 0; i <= 4; i++) {
      const a = (w + i / 4) * (Math.PI / 2);
      kanten.push([ex * (b / 2 - r) + Math.cos(a) * r, ey * (d / 2 - r) + Math.sin(a) * r]);
    }
  }
  return zieheKoerper(kanten, laenge);
}

const D = 0.075; // Dicke des Polsters
const rohrform = (l, r = 0.02) => new T.CylinderGeometry(r, r, l, 16);

// Gerades Rohr zwischen zwei Punkten
function strebe(gruppe, von, bis, r = 0.02, material = gestell) {
  const a = new T.Vector3(...von);
  const b = new T.Vector3(...bis);
  const n = netz(gruppe, rohrform(a.distanceTo(b), r), material, 0, 0, 0);
  n.position.copy(a).add(b).multiplyScalar(0.5);
  n.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.sub(a).normalize());
  return n;
}

// Trainingsbank, längs in Blickrichtung oder quer dazu.
// winkel: 0 flach, positiv = Rückenlehne hoch (Schrägbank), negativ = Kopf tiefer (Negativbank)
// Bei der Schrägbank ist «mitte» der Knick zwischen Sitz und Lehne.
export function baueBank({ mitte = [0, 0], quer = false, laenge = 1.15, winkel = 0 } = {}) {
  const bank = new T.Group();
  const w = (winkel * Math.PI) / 180;
  if (winkel > 0) {
    const lehne = 0.82;
    netz(bank, polsterForm(0.36), polster, 0, BANK_HOEHE - D / 2, 0.185);
    // Die Oberfläche der Lehne geht genau durch den Knick
    const l = netz(bank, polsterForm(lehne), polster, 0, BANK_HOEHE + Math.sin(w) * (lehne / 2) - Math.cos(w) * (D / 2), -Math.cos(w) * (lehne / 2) - Math.sin(w) * (D / 2));
    l.rotation.x = w;
    strebe(bank, [0, BANK_HOEHE - D - 0.02, 0.34], [0, BANK_HOEHE - D - 0.02, -0.42]);
    strebe(bank, [0, BANK_HOEHE - D - 0.02, -0.36], [0, BANK_HOEHE + Math.sin(w) * 0.5 - 0.09, -Math.cos(w) * 0.5 - 0.02]);
    for (const z of [0.3, -0.4]) {
      strebe(bank, [0, 0.02, z], [0, BANK_HOEHE - D - 0.02, z]);
      strebe(bank, [-0.2, 0.02, z], [0.2, 0.02, z]);
    }
  } else {
    const p = netz(bank, polsterForm(laenge), polster, 0, BANK_HOEHE - (D / 2) * Math.cos(w), (D / 2) * Math.sin(-w));
    p.rotation.x = w;
    const unten = (z) => BANK_HOEHE - D / Math.cos(w) - 0.02 - Math.tan(w) * z; // Höhe des Rahmens unter dem Polster
    strebe(bank, [0, unten(-laenge * 0.4), -laenge * 0.4], [0, unten(laenge * 0.4), laenge * 0.4]);
    for (const z of [-laenge * 0.36, laenge * 0.36]) {
      strebe(bank, [0, 0.02, z], [0, unten(z), z]);
      strebe(bank, [-0.2, 0.02, z], [0.2, 0.02, z]);
    }
    if (winkel < 0) {
      // Rollen, die Knie und Füsse halten
      const vorne = laenge * 0.36;
      strebe(bank, [0, unten(vorne), vorne], [0, 0.6, 0.6]);
      strebe(bank, [0, 0.6, 0.6], [0, 0.36, 0.83]);
      for (const [y, z] of [[0.6, 0.6], [0.36, 0.83]]) {
        strebe(bank, [-0.24, y, z], [0.24, y, z], 0.012);
        for (const s of [-1, 1]) strebe(bank, [s * 0.05, y, z], [s * 0.23, y, z], 0.045, polster);
      }
    }
  }
  bank.position.set(mitte[0], 0, mitte[1]);
  if (quer) bank.rotation.y = Math.PI / 2;
  return bank;
}

// ---------- Stangen. Sie liegen auf der x-Achse, die Mitte ist der Nullpunkt.

// Rohr entlang einer Linie aus Punkten in der x/y-Ebene
function rohr(punkte, r) {
  const seiten = 14;
  const orte = [];
  const index = [];
  punkte.forEach(([x, y], i) => {
    const [ax, ay] = punkte[Math.max(0, i - 1)];
    const [bx, by] = punkte[Math.min(punkte.length - 1, i + 1)];
    const l = Math.hypot(bx - ax, by - ay);
    for (let k = 0; k < seiten; k++) {
      const a = (k / seiten) * 2 * Math.PI;
      orte.push(x - ((by - ay) / l) * Math.cos(a) * r, y + ((bx - ax) / l) * Math.cos(a) * r, Math.sin(a) * r);
      if (i) index.push((i - 1) * seiten + k, i * seiten + k, (i - 1) * seiten + ((k + 1) % seiten), i * seiten + k, i * seiten + ((k + 1) % seiten), (i - 1) * seiten + ((k + 1) % seiten));
    }
  });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(orte), 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

const liegend = (n) => { n.rotation.z = -Math.PI / 2; return n; };

// Hantelscheibe, die Achse liegt auf y
function scheibenForm(radius, dicke, loch = 0.026) {
  const h = dicke / 2;
  return new T.LatheGeometry([[loch, -h], [radius * 0.3, -h], [radius * 0.3, -h], [radius * 0.34, -h * 0.55], [radius * 0.34, -h * 0.55], [radius * 0.8, -h * 0.55], [radius * 0.8, -h * 0.55], [radius * 0.84, -h], [radius * 0.84, -h], [radius - 0.004, -h], [radius, -h + 0.004],
    [radius, h - 0.004], [radius - 0.004, h], [radius * 0.84, h], [radius * 0.84, h], [radius * 0.8, h * 0.55], [radius * 0.8, h * 0.55], [radius * 0.34, h * 0.55], [radius * 0.34, h * 0.55], [radius * 0.3, h], [radius * 0.3, h], [loch, h]].map(v2), 48);
}
export function baueScheibe(radius = 0.19) {
  const g = new T.Group();
  netz(g, scheibenForm(radius, 0.035), gummi, 0, 0, 0);
  netz(g, new T.LatheGeometry([[0.026, 0.0185], [0.036, 0.0185], [0.036, 0.0185], [0.036, -0.0185], [0.036, -0.0185], [0.026, -0.0185], [0.026, -0.0185], [0.026, 0.0185]].map(v2), 32), chrom, 0, 0, 0);
  return g;
}

// Hülsen aussen, darauf auf jeder Seite eine Scheibe
function huelsen(stange, innen, aussen, radius) {
  for (const s of [-1, 1]) {
    const l = aussen - innen;
    liegend(netz(stange, rohrform(l, 0.025), chrom, s * (innen + l / 2), 0, 0));
    liegend(netz(stange, rohrform(0.014, 0.036), chrom, s * (innen + 0.007), 0, 0));
    const dicke = radius > 0.2 ? 0.06 : 0.035;
    liegend(netz(stange, scheibenForm(radius, dicke), gummi, s * (innen + 0.016 + dicke / 2), 0, 0));
    liegend(netz(stange, rohrform(0.03, 0.034), gestell, s * (innen + 0.016 + dicke + 0.016), 0, 0));
  }
}

// Langhantel: 2,20 m lang, Griff 28 mm dick, zwischen den Hülsen 1,31 m. Grosse Scheiben haben 45 cm Durchmesser.
export function baueLanghantel({ scheibe = 0.225 } = {}) {
  const g = new T.Group();
  liegend(netz(g, rohrform(1.31, 0.014), chrom, 0, 0, 0));
  huelsen(g, 0.655, 1.1, scheibe);
  return g;
}

// SZ-Stange: 1,20 m lang. Die Griffstücke sind geknickt, damit die Handgelenke weniger verdreht sind.
export const SZ_GRIFF = 0.135; // Mitte des Griffstücks
export const SZ_WINKEL = 18;
export function baueSzStange({ scheibe = 0.13 } = {}) {
  const g = new T.Group();
  const h = Math.tan((SZ_WINKEL * Math.PI) / 180) * 0.055;
  const halb = [[0.055, -h], [0.07, -h], [0.08, -h], [0.19, h], [0.2, h], [0.21, h], [0.285, 0], [0.3, 0], [0.41, 0]];
  netz(g, rohr([...halb.map(([x, y]) => [-x, y]).reverse(), ...halb], 0.0135), chrom, 0, 0, 0);
  huelsen(g, 0.41, 0.6, scheibe);
  return g;
}

// Kettlebell: Griff auf der x-Achse, die Kugel hängt darunter. 16 kg, etwa 28 cm hoch.
export function baueKettlebell({ radius = 0.1 } = {}) {
  const g = new T.Group();
  const kugel = [];
  for (let i = 0; i <= 24; i++) {
    const a = -Math.PI / 2 + (i / 24) * Math.PI;
    kugel.push([Math.max(0, Math.cos(a) * radius), Math.max(-radius * 0.9, Math.sin(a) * radius)]);
  }
  const mitte = -(radius + 0.062);
  netz(g, new T.LatheGeometry(kugel.map(v2), 40), gummi, 0, mitte, 0);
  const b = [];
  const halb = [[0.06, -0.095], [0.08, -0.055], [0.083, -0.03], [0.076, -0.01], [0.058, 0]];
  b.push(...halb.map(([x, y]) => [-x, y]), ...halb.reverse());
  netz(g, rohr(b, 0.0165), gummi, 0, 0, 0);
  return g;
}

// ---------- Ständer

// Kniebeugenständer mit Ablagen für die Stange. «hoehe» ist die Höhe der Stange, wenn sie abgelegt ist.
export function baueStaender({ z = 0.45, hoehe = 1.42, richtung = -1 } = {}) {
  const g = new T.Group();
  const oben = hoehe + 0.16;
  for (const s of [-1, 1]) {
    const x = s * 0.56;
    strebe(g, [x, 0.03, z], [x, oben, z], 0.03);
    strebe(g, [x, 0.03, z - 0.32], [x, 0.03, z + 0.32], 0.03);
    // Ablage: Auflage mit hochgezogener Kante
    strebe(g, [x, hoehe - 0.035, z], [x, hoehe - 0.035, z + richtung * 0.1], 0.016, eisen);
    strebe(g, [x, hoehe - 0.035, z + richtung * 0.1], [x, hoehe + 0.035, z + richtung * 0.115], 0.012, eisen);
  }
  strebe(g, [-0.56, 0.03, z - richtung * 0.3], [0.56, 0.03, z - richtung * 0.3], 0.025);
  return g;
}

// Klimmzugstange, 30 mm dick, an einem freien Gestell
export function baueKlimmzugstange({ hoehe = 2.32, z = 0 } = {}) {
  const g = new T.Group();
  strebe(g, [-0.62, hoehe, z], [0.62, hoehe, z], 0.015, chrom);
  for (const s of [-1, 1]) {
    strebe(g, [s * 0.62, 0.03, z], [s * 0.62, hoehe + 0.03, z], 0.03);
    strebe(g, [s * 0.62, 0.03, z - 0.45], [s * 0.62, 0.03, z + 0.45], 0.03);
  }
  strebe(g, [-0.62, 0.03, z - 0.42], [0.62, 0.03, z - 0.42], 0.025);
  return g;
}

// Dipständer: zwei Holme, 40 mm dick
export function baueDipstaender({ hoehe = 1.2, breite = 0.27 } = {}) {
  const g = new T.Group();
  for (const s of [-1, 1]) {
    const x = s * breite;
    strebe(g, [x, hoehe, -0.4], [x, hoehe, 0.28], 0.02, chrom);
    strebe(g, [x, hoehe, -0.38], [x, 0.03, -0.38], 0.025);
    strebe(g, [x, 0.03, -0.42], [x, 0.03, 0.4], 0.025);
    strebe(g, [x, 0.03, 0.2], [x, hoehe * 0.55, -0.37], 0.018);
  }
  strebe(g, [-breite, 0.03, -0.38], [breite, 0.03, -0.38], 0.025);
  return g;
}

// Pfosten, an dem ein Band befestigt ist
export function bauePfosten({ ort = [0, 1.05, 1.1] } = {}) {
  const g = new T.Group();
  strebe(g, [ort[0], 0, ort[2]], [ort[0], 1.9, ort[2]], 0.035);
  netz(g, new T.CylinderGeometry(0.24, 0.26, 0.03, 40), gestell, ort[0], 0.015, ort[2]);
  netz(g, new T.CylinderGeometry(0.042, 0.042, 0.05, 24), eisen, ort[0], ort[1], ort[2]);
  return g;
}

// Trainingsband: ein Stück zwischen zwei Punkten, das sich mitdehnt
export function baueBandstueck() {
  const n = new T.Mesh(rohrform(1, 1), band);
  n.castShadow = true;
  n.spanne = (a, b) => {
    const l = a.distanceTo(b);
    const r = 0.0075 / Math.sqrt(Math.max(0.5, l * 1.6)); // gedehnt wird es dünner
    n.position.copy(a).add(b).multiplyScalar(0.5);
    n.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.clone().sub(a).normalize());
    n.scale.set(r, l, r);
  };
  return n;
}

export function baueMatte({ mitte = [0, 0] } = {}) {
  const g = new T.Group();
  const m = netz(g, new T.PlaneGeometry(0.68, 1.95), matte, mitte[0], 0.004, mitte[1]);
  m.rotation.x = -Math.PI / 2;
  m.castShadow = false;
  return g;
}
