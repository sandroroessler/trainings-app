// Jede Muskelgruppe hat überall in der App ihre feste Farbe.
// Bewusst gedeckt, damit sie zum neutralen Rest passen.
// «teile» sind die Bereiche der 3D-Figur, die dazugehören.
export const MUSKELN = {
  brust: { name: 'Brust', farbe: '#c0625a', teile: ['brust'] },
  ruecken: { name: 'Rücken', farbe: '#5f7cb0', teile: ['trapez', 'latissimus', 'ruecken_unten'] },
  schultern: { name: 'Schultern', farbe: '#cf955c', teile: ['schultern'] },
  bizeps: { name: 'Bizeps', farbe: '#8a75a8', teile: ['bizeps'] },
  trizeps: { name: 'Trizeps', farbe: '#ba7f97', teile: ['trizeps'] },
  unterarme: { name: 'Unterarme', farbe: '#5fa19c', teile: ['unterarme'] },
  bauch: { name: 'Bauch und Rumpf', kurz: 'Bauch', farbe: '#c4a855', teile: ['bauch', 'schraege'] },
  gesaess: { name: 'Gesäss', farbe: '#96735a', teile: ['gesaess'] },
  vorne: { name: 'Oberschenkel vorne', kurz: 'Beine vorne', farbe: '#6b9a6d', teile: ['quadrizeps'] },
  hinten: { name: 'Oberschenkel hinten', kurz: 'Beine hinten', farbe: '#4f828d', teile: ['beinbeuger', 'adduktoren'] },
  waden: { name: 'Waden', farbe: '#989a5c', teile: ['waden', 'schienbein'] },
};

const zuTeil = new Map(Object.values(MUSKELN).flatMap((m) => m.teile.map((t) => [t, m.farbe])));

// Stark beansprucht dunkel, mittel normal, wenig hell
const MISCHUNG = { stark: ['#000000', 0.16], mittel: ['#ffffff', 0], wenig: ['#ffffff', 0.45] };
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
