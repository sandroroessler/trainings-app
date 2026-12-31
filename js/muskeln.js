// Jede Muskelgruppe hat überall in der App ihre feste Farbe.
// «teile» sind die Bereiche der 3D-Figur, die dazugehören.
export const MUSKELN = {
  brust: { name: 'Brust', farbe: '#d8322b', teile: ['brust'] },
  ruecken: { name: 'Rücken', farbe: '#2b62d4', teile: ['trapez', 'latissimus', 'ruecken_unten'] },
  schultern: { name: 'Schultern', farbe: '#f07d14', teile: ['schultern'] },
  bizeps: { name: 'Bizeps', farbe: '#8445c9', teile: ['bizeps'] },
  trizeps: { name: 'Trizeps', farbe: '#e9559f', teile: ['trizeps'] },
  unterarme: { name: 'Unterarme', farbe: '#1fbcb2', teile: ['unterarme'] },
  bauch: { name: 'Bauch und Rumpf', kurz: 'Bauch', farbe: '#ecc516', teile: ['bauch', 'schraege'] },
  gesaess: { name: 'Gesäss', farbe: '#8d5a33', teile: ['gesaess'] },
  vorne: { name: 'Oberschenkel vorne', kurz: 'Beine vorne', farbe: '#3da63a', teile: ['quadrizeps'] },
  hinten: { name: 'Oberschenkel hinten', kurz: 'Beine hinten', farbe: '#12798a', teile: ['beinbeuger', 'adduktoren'] },
  waden: { name: 'Waden', farbe: '#8f931f', teile: ['waden', 'schienbein'] },
};

const zuTeil = new Map(Object.values(MUSKELN).flatMap((m) => m.teile.map((t) => [t, m.farbe])));

// Stark beansprucht dunkel, mittel normal, wenig hell
const MISCHUNG = { stark: ['#000000', 0.3], mittel: ['#000000', 0], wenig: ['#ffffff', 0.5] };
const kanaele = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

export function toene(farbe, staerke) {
  const [ziel, anteil] = MISCHUNG[staerke];
  const z = kanaele(ziel);
  return `#${kanaele(farbe).map((w, i) => Math.round(w + (z[i] - w) * anteil).toString(16).padStart(2, '0')).join('')}`;
}

// Farbe eines Bereichs der Figur, null wenn er zu keiner Muskelgruppe gehört
export const teilFarbe = (teil, staerke = 'mittel') => (zuTeil.has(teil) ? toene(zuTeil.get(teil), staerke) : null);

// Bereiche einer Übung mit ihrer Stärke: Hauptmuskeln stark, Hilfsmuskeln wenig
export function belastung({ muskeln }) {
  const teile = {};
  for (const m of muskeln.unterstuetzend) for (const t of m.figurTeile) teile[t] = 'wenig';
  for (const m of muskeln.haupt) for (const t of m.figurTeile) teile[t] = 'stark';
  return teile;
}

// ---------- Zusammenzählen für die Muskelübersicht

const gruppeVon = new Map(Object.entries(MUSKELN).flatMap(([g, m]) => m.teile.map((t) => [t, g])));

// Gespeicherte Sätze als Liste [{ uebungId, saetze, kilo }]. Aufwärmsätze zählen nicht.
// kilo ist Gewicht mal Wiederholungen. Gehaltene Zeit und das eigene Körpergewicht zählen nicht mit.
export function alsListe(saetze) {
  const n = new Map();
  for (const s of saetze) {
    if (s.art === 'aufwaermen') continue;
    const e = n.get(s.uebungId) ?? { uebungId: s.uebungId, saetze: 0, kilo: 0 };
    e.saetze++;
    if (s.messung !== 'zeit' && s.messung !== 'minuten') e.kilo += (s.gewicht ?? 0) * s.wiederholungen;
    n.set(s.uebungId, e);
  }
  return [...n.values()];
}

// Ein Satz und sein Gewicht zählen für Hauptmuskeln ganz, für Hilfsmuskeln halb
export function zaehleMuskeln(liste, uebungMit) {
  const teile = {};
  const gruppen = {};
  const kilo = {};
  for (const { uebungId, saetze, kilo: last = 0 } of liste) {
    const u = uebungMit(uebungId);
    if (!u) continue;
    const g = {};
    for (const [t, staerke] of Object.entries(belastung(u))) {
      const n = saetze * (staerke === 'stark' ? 1 : 0.5);
      teile[t] = (teile[t] ?? 0) + n;
      if (gruppeVon.has(t)) g[gruppeVon.get(t)] = Math.max(g[gruppeVon.get(t)] ?? 0, n);
    }
    for (const [k, n] of Object.entries(g)) {
      gruppen[k] = (gruppen[k] ?? 0) + n;
      kilo[k] = (kilo[k] ?? 0) + last * (n / saetze);
    }
  }
  return { teile, gruppen, kilo };
}

export const staerkeVon = (saetze, grenze) => (saetze >= grenze ? 'stark' : saetze >= grenze / 2 ? 'mittel' : 'wenig');
