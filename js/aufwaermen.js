// Stellt den Aufwärmteil zusammen. Ohne Bildschirm, wird in tests/ geprüft.
//
// training.aufwaermen: { kurz, teile: [{ uebungId, von, sekunden, kurzSekunden, nurLang?, erledigt }] }
// Dazu kommen 1–2 leichte Sätze der ersten Übung mit Gewicht. Sie stehen bei der Übung selbst (anteil = Teil des Arbeitsgewichts).
import { MUSKELN } from './muskeln.js';

const SATZ_SEKUNDEN = 60; // leichter Satz mit kurzer Pause
export const AUFWAERM_PAUSE = 45;
const SAETZE = [{ art: 'aufwaermen', anteil: 0.5, wiederholungen: 10 }, { art: 'aufwaermen', anteil: 0.7, wiederholungen: 6 }];

const gruppeVon = Object.fromEntries(Object.entries(MUSKELN).flatMap(([g, m]) => m.teile.map((t) => [t, g])));

// Wie stark jede Muskelgruppe im Training drankommt
export function bedarf(eintraege, uebungMit) {
  const n = {};
  for (const e of eintraege) {
    const u = uebungMit(e.uebungId);
    if (!u) continue;
    const zaehle = (liste, wert) => {
      for (const g of new Set(liste.flatMap((m) => m.figurTeile.map((t) => gruppeVon[t])))) n[g] = (n[g] ?? 0) + wert * e.saetze.length;
    };
    zaehle(u.muskeln.haupt, 1);
    zaehle(u.muskeln.unterstuetzend, 0.15);
  }
  return n;
}

const punkte = (x, n) => x.gruppen.reduce((s, g, i) => s + (n[g] ?? 0) * (i ? 0.6 : 1), 0);

// Die erste Gruppe ist die wichtigste. Kommt sie im Training kaum vor, passt die Übung nicht.
const passt = (x, n) => x.art === 'kreislauf' || (n[x.gruppen[0]] ?? 0) >= 0.2 * Math.max(...Object.values(n));

// Nimmt immer die passendste Übung und gewichtet danach, was schon aufgewärmt ist, weniger
function waehle(liste, n, anzahl) {
  const rest = { ...n };
  const passende = liste.filter((x) => passt(x, n));
  const offen = passende.length >= anzahl ? passende : [...liste];
  const gewaehlt = [];
  while (gewaehlt.length < anzahl && offen.length) {
    offen.sort((a, b) => punkte(b, rest) - punkte(a, rest));
    const x = offen.shift();
    gewaehlt.push(x);
    for (const g of x.gruppen) if (rest[g]) rest[g] *= 0.35;
  }
  return gewaehlt;
}

export const ersteSchwere = (eintraege, uebungMit) => eintraege.findIndex((e) => uebungMit(e.uebungId)?.messung === 'gewicht');

// Ergänzt ein eben begonnenes Training um den Aufwärmteil. «tausch» merkt sich, was du früher ausgetauscht hast.
export function ergaenzeAufwaermen(training, { katalog, uebungMit, geraete, tausch = {} }) {
  const n = bedarf(training.uebungen, uebungMit);
  const da = katalog.filter((x) => x.geraet === 'ohne' || geraete.includes(x.geraet));
  const schwer = ersteSchwere(training.uebungen, uebungMit);
  const dynamisch = schwer >= 0 ? 4 : 5;
  const teile = [
    ...waehle(da.filter((x) => x.art === 'kreislauf'), n, 1).map((x) => ({ uebungId: x.id, sekunden: 150, kurzSekunden: 120 })),
    ...waehle(da.filter((x) => x.art === 'dynamisch'), n, dynamisch).map((x, i) => ({ uebungId: x.id, sekunden: 40, kurzSekunden: 35, ...(i === dynamisch - 1 && { nurLang: true }) })),
  ].map((t) => ({ ...t, von: t.uebungId, erledigt: false }));
  for (const t of teile) {
    const neu = tausch[t.von];
    if (neu && katalog.some((x) => x.id === neu) && !teile.some((x) => x.uebungId === neu)) t.uebungId = neu;
  }
  training.aufwaermen = { kurz: false, teile };
  // Hat das Workout dort schon eigene Aufwärmsätze, gelten diese
  if (schwer >= 0 && !training.uebungen[schwer].saetze.some((s) => s.art === 'aufwaermen')) training.uebungen[schwer].saetze.unshift(...structuredClone(SAETZE));
}

export const sichtbareTeile = ({ kurz, teile }) => teile.filter((t) => !kurz || !t.nurLang || t.erledigt);
export const teilSekunden = ({ kurz }, t) => (kurz ? t.kurzSekunden : t.sekunden);

export function aufwaermSekunden(training) {
  const a = training.aufwaermen;
  const saetze = training.uebungen.flatMap((e) => e.saetze).filter((s) => s.anteil).length;
  return sichtbareTeile(a).reduce((s, t) => s + teilSekunden(a, t), 0) + saetze * SATZ_SEKUNDEN;
}

// Bei wenig Zeit wird gekürzt, nie gestrichen. Lässt sich wieder umschalten.
export function setzeKurz(training, kurz) {
  training.aufwaermen.kurz = kurz;
  const e = training.uebungen.find((x) => x.saetze.some((s) => s.anteil));
  if (!e) return;
  const zweiter = e.saetze.findIndex((s) => s.anteil === SAETZE[1].anteil);
  if (kurz && zweiter >= 0 && !e.saetze[zweiter].satzId) e.saetze.splice(zweiter, 1);
  if (!kurz && zweiter < 0) e.saetze.splice(e.saetze.findLastIndex((s) => s.anteil) + 1, 0, { ...SAETZE[1] });
}

// Passende Alternativen zuerst
export function alternativen(training, stelle, { katalog, uebungMit, geraete }) {
  const teile = training.aufwaermen.teile;
  const jetzt = katalog.find((x) => x.id === teile[stelle].uebungId);
  const n = bedarf(training.uebungen, uebungMit);
  const fehlt = (x) => Number(x.geraet !== 'ohne' && !geraete.includes(x.geraet));
  return katalog.filter((x) => x.art === (jetzt?.art ?? 'dynamisch') && !teile.some((t) => t.uebungId === x.id))
    .sort((a, b) => fehlt(a) - fehlt(b) || punkte(b, n) - punkte(a, n));
}
