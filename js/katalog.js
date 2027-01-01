// Macht aus den Datendateien eine einzige Übungsliste. Dazu Suche, Filter und Ersatzübungen.
// Ohne Bildschirm, wird in tests/ geprüft.
import { MUSKELN } from './muskeln.js';
import { GERAETE } from './geraeteliste.js';

export const ARTEN = { kraft: 'Kraft', band: 'Band', mobilitaet: 'Mobilität', aufwaermen: 'Aufwärmen', dehnen: 'Dehnen', ausdauer: 'Ausdauer' };
export const STUFEN = { 1: 'leicht', 2: 'mittel', 3: 'schwer' };
export const MESSUNGEN = { gewicht: 'Gewicht und Wiederholungen', koerper: 'Wiederholungen', zeit: 'Sekunden', minuten: 'Minuten' };
export const geraetName = (g) => (g === 'ohne' ? 'Ohne Gerät' : GERAETE[g]);
export const geraeteText = (liste) => liste.filter((g) => g !== 'ohne' || liste.length === 1).map(geraetName).join(', ');

const TEILNAMEN = {
  brust: 'Brust', trapez: 'Oberer Rücken und Nacken', latissimus: 'Breiter Rückenmuskel', ruecken_unten: 'Unterer Rücken', schultern: 'Schultern', bizeps: 'Oberarm vorne (Bizeps)', trizeps: 'Oberarm hinten (Trizeps)', unterarme: 'Unterarme und Griff',
  bauch: 'Bauch', schraege: 'Seitlicher Bauch', gesaess: 'Gesäss', quadrizeps: 'Oberschenkel vorne', beinbeuger: 'Oberschenkel hinten', adduktoren: 'Oberschenkel innen', waden: 'Waden', schienbein: 'Schienbein',
};
const alsMuskeln = (haupt, neben = []) => {
  const m = (teile) => teile.map((t) => ({ name: TEILNAMEN[t], figurTeile: [t] }));
  return { haupt: m(haupt), unterstuetzend: m(neben) };
};
const ausGruppen = (gruppen) => gruppen.map((g) => ({ name: MUSKELN[g].name, figurTeile: MUSKELN[g].teile }));

// Womit die Eingabe beim allerersten Mal beginnt: [Gewicht, Schritt]
const START = { langhantel: [20, 2.5], sz: [10, 2.5], kurzhantel: [5, 1], kettlebell: [8, 2], kabel: [10, 2.5], maschine: [20, 5], scheibe: [5, 2.5], ball: [3, 1] };
function eingabe(messung, geraet) {
  const [gewicht, gewichtSchritt] = START[geraet] ?? [0, 1];
  return { gewicht: messung === 'gewicht' ? gewicht : 0, gewichtSchritt, wiederholungen: { zeit: 30, minuten: 20 }[messung] ?? 10 };
}

export function ausEigener(x) {
  return {
    ...x, quelle: 'du', englisch: '', geraete: [x.geraet], zusatz: `Eigene Übung, ${geraetName(x.geraet)}`, nameImProtokoll: x.name, schritte: x.text ? x.text.split('\n').filter((z) => z.trim()) : [],
    muskeln: { haupt: ausGruppen(x.haupt), unterstuetzend: ausGruppen(x.neben) }, eingabe: eingabe(x.messung, x.geraet),
  };
}

// ablaeufe: 3D-Abläufe nach Kennung. Wer dort einen Eintrag ergänzt, gibt der Übung ihre Bewegung.
// Viele Bänke sind nur flach. Übungen auf der schrägen Bank brauchen darum ein eigenes Gerät.
const mitSchraegbank = (u) => (/Schrägbank|Negativbank/i.test(u.name) && !u.geraete.includes('schraegbank') ? { ...u, geraete: [...u.geraete, 'schraegbank'] } : u);

export function baueKatalog(grund, katalog, warm, ablaeufe = {}) {
  const mit3D = (u) => (ablaeufe[u.id] ? { ...u, animation: ablaeufe[u.id] } : u);
  return [
    ...grund.map((u) => ({ ...u, geraet: u.geraete[0], quelle: 'eigen' })),
    ...katalog.uebungen.map((u) => ({
      ...katalog.muster[u.muster], ...u, geraet: u.geraete[0], zusatz: u.zusatz ?? geraeteText(u.geraete), nameImProtokoll: u.name,
      muskeln: alsMuskeln(u.haupt, u.neben), eingabe: eingabe(u.messung, u.geraete[0]),
    })),
    ...warm.map((u) => ({
      ...u, art: 'aufwaermen', geraete: [u.geraet], zusatz: `Aufwärmen, ${geraetName(u.geraet)}`, nameImProtokoll: u.name, messung: 'zeit', stufe: 1, quelle: 'eigen',
      muskeln: { haupt: ausGruppen(u.gruppen.slice(0, 1)), unterstuetzend: ausGruppen(u.gruppen.slice(1)) }, eingabe: { gewicht: 0, gewichtSchritt: 1, wiederholungen: 40 },
    })),
  ].map(mit3D).map(mitSchraegbank);
}

// ---------- Suche und Filter

const ohneZeichen = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const umschrift = (t) => t.toLowerCase().replaceAll('ä', 'ae').replaceAll('ö', 'oe').replaceAll('ü', 'ue');
const gruppenVon = (liste) => Object.keys(MUSKELN).filter((g) => liste.some((m) => m.figurTeile.some((t) => MUSKELN[g].teile.includes(t))));

const merkzettel = new WeakMap();
function merkmale(u) {
  if (!merkzettel.has(u)) {
    const haupt = gruppenVon(u.muskeln.haupt);
    const text = [u.name, u.zusatz, u.englisch, ARTEN[u.art], ...u.geraete.map(geraetName), ...haupt.map((g) => MUSKELN[g].name)].join(' ');
    merkzettel.set(u, { haupt, name: ohneZeichen(u.name), text: `${ohneZeichen(text)} ${umschrift(text)}` });
  }
  return merkzettel.get(u);
}

export const passtZuGeraeten = (u, meine) => u.geraete.every((g) => g === 'ohne' || meine.includes(g));

// f: { text, muskel, geraet, art, nurFavoriten, nurMeine }
export function filtere(uebungen, f, { favoriten = [], geraete = [] } = {}) {
  const worte = ohneZeichen(f.text ?? '').split(/\s+/).filter(Boolean);
  const lieb = new Set(favoriten);
  // Treffer im Namen zuerst, dann eigene Übungen und solche mit 3D-Ablauf
  const rang = (u) => (!worte.length || merkmale(u).name.startsWith(worte.join(' ')) ? 0 : worte.every((w) => ` ${merkmale(u).name}`.includes(` ${w}`)) ? 2 : worte.every((w) => merkmale(u).name.includes(w)) ? 4 : 6) + (u.animation || u.quelle === 'du' ? 0 : 1);
  return uebungen.filter((u) => (!f.art || u.art === f.art) && (!f.geraet || u.geraete.includes(f.geraet)) && (!f.nurFavoriten || lieb.has(u.id)) && (!f.nurMeine || passtZuGeraeten(u, geraete))
    && (!f.muskel || merkmale(u).haupt.includes(f.muskel)) && worte.every((w) => merkmale(u).text.includes(w)))
    .map((u) => [rang(u), merkmale(u).name, u]).sort((a, b) => a[0] - b[0] || (a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0)).map(([, , u]) => u);
}

// Bewegungen, die sich gegenseitig gut ersetzen
const VERWANDT = ['kb kf bp as st', 'kh rk gm hh sw re', 'bd bs bn bf lg dp', 'rv rs rh', 'kz lz ua', 'sd ar', 'sh vh', 'rd', 'cu ca', 'ts tl tu tk', 'cr su bh hb', 'pl ro ap', 'ru sb', 'um rn sj', 'hg hr'];
const familie = Object.fromEntries(VERWANDT.flatMap((z, i) => z.split(' ').map((k) => [k, i])));

// Gleiche Art und ein gemeinsamer Hauptmuskel. Ähnlicher Ablauf und vorhandene Geräte zuerst.
export function ersatzFuer(u, uebungen, meine, anzahl = 4) {
  const teile = (x) => x.muskeln.haupt.map((m) => m.figurTeile[0]);
  const ziel = teile(u);
  const wert = (x) => (passtZuGeraeten(x, meine) ? 4 : 0) + (u.muster && x.muster ? (x.muster === u.muster ? 5 : familie[x.muster] !== undefined && familie[x.muster] === familie[u.muster] ? 3.5 : 0) : 0) + (x.animation ? 1 : 0) + (teile(x)[0] === ziel[0] ? 2 : 0) - Math.abs((x.stufe ?? 1) - (u.stufe ?? 1)) * 0.5;
  return uebungen.filter((x) => x.id !== u.id && x.art === u.art && teile(x).some((t) => ziel.includes(t))).map((x) => [wert(x), x]).sort((a, b) => b[0] - a[0]).slice(0, anzahl).map(([, x]) => x);
}
