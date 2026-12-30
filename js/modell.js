// Aufbau der Daten und Regeln für Workouts und Trainings. Ohne Bildschirm, wird in tests/ geprüft.
//
// workout:  { id, name, archiviert, uebungen: [eintrag] }
// eintrag:  { id, uebungId, pause?, mitVoriger?, saetze: [{ art: 'normal' | 'aufwaermen', gewicht?, wiederholungen? }] }
//           Ohne Gewicht oder Wiederholungen gelten die Werte vom letzten Mal.
// training: { id, workoutId, name, start, datum, notizen, uebungen: [eintrag, dessen Sätze zusätzlich satzId haben] }
//           Dazu aufwaermen, siehe aufwaermen.js. Sätze mit «anteil» gehören zum Aufwärmteil.
// trainings: abgeschlossene, { id, workoutId, name, start, ende, datum, notizen }

export const neueId = (jetzt = Date.now()) => `${jetzt}-${Math.random().toString(36).slice(2, 8)}`;

export const leer = () => ({
  version: 2,
  saetze: [],
  workouts: [],
  trainings: [],
  training: null,
  einstellungen: { vault: '', notiz: '', pauseSekunden: 90, aufwaermGeraete: ['band', 'velo'], aufwaermTausch: {}, geprueft: [] },
  wartetAufBestaetigung: [],
});

export const neuerEintrag = (uebungId, anzahl = 3) => ({ id: neueId(), uebungId, saetze: Array.from({ length: anzahl }, () => ({ art: 'normal' })) });
const ausPlan = (plan) => (plan.uebungen ?? []).map((u) => neuerEintrag(u.uebungId, u.saetze));

// Macht aus den Daten der ersten Fassung die neue Form. Sätze bleiben, wie sie sind.
export function migriere(alt) {
  if (alt.version === 2) return alt;
  const { plaene = [], training, ...rest } = alt;
  const daten = {
    ...leer(), ...rest, version: 2, training: null,
    workouts: plaene.map((p) => ({ id: p.id, name: p.name, archiviert: false, uebungen: ausPlan(p) })),
  };
  if (training?.uebungen?.length) {
    const heutige = daten.saetze.filter((s) => s.datum === training.datum);
    const uebungen = ausPlan(training);
    for (const e of uebungen) {
      const erledigt = heutige.filter((s) => s.uebungId === e.uebungId);
      erledigt.forEach((s, i) => { e.saetze[i] = { ...(e.saetze[i] ?? { art: 'normal' }), satzId: s.id }; });
    }
    daten.training = { id: neueId(), workoutId: null, name: training.name, start: heutige[0]?.zeit ?? new Date().toISOString(), datum: training.datum, notizen: {}, uebungen };
  }
  return daten;
}

// ---------- Laufendes Training

export function beginne(workout, datum, zeit = new Date()) {
  return { id: neueId(), workoutId: workout.id ?? null, name: workout.name, start: zeit.toISOString(), datum, notizen: {}, uebungen: structuredClone(workout.uebungen).map((e) => ({ ...e, saetze: e.saetze.map(({ satzId, ...s }) => s) })) };
}

// Ein Satz gilt nur als erledigt, wenn sein Eintrag noch im Verlauf steht
export const erledigterSatz = (saetze, platz) => (platz.satzId ? saetze.find((s) => s.id === platz.satzId) : undefined);

export function stand(training, saetze) {
  const ids = new Set(saetze.map((s) => s.id));
  const alle = training.uebungen.flatMap((e) => e.saetze);
  return { erledigt: alle.filter((s) => ids.has(s.satzId)).length, gesamt: alle.length };
}

// Alle Sätze einer Übung vom letzten Mal, ohne das laufende Training
export function letztesMal(saetze, uebungId, trainingId = null, vorDatum = null) {
  const eigene = saetze.filter((s) => s.uebungId === uebungId && (!trainingId || s.trainingId !== trainingId) && (!vorDatum || s.datum < vorDatum));
  const letzter = eigene.at(-1);
  return letzter ? eigene.filter((s) => (letzter.trainingId ? s.trainingId === letzter.trainingId : s.datum === letzter.datum && !s.trainingId)) : [];
}

const art = (s) => s.art ?? 'normal';

// Vorausgefüllte Werte. Reihenfolge: feste Vorgabe, letztes Mal, voriger Satz von heute, Startwert der Übung.
export function vorschlag(eintrag, stelle, uebung, saetze, trainingId) {
  const plan = eintrag.saetze[stelle];
  // Leichte Sätze aus dem Aufwärmteil richten sich immer nach dem heutigen Arbeitsgewicht
  const anteil = plan.anteil;
  const nr = eintrag.saetze.slice(0, stelle).filter((s) => art(s) === art(plan)).length;
  const frueher = letztesMal(saetze, eintrag.uebungId, trainingId).filter((s) => art(s) === art(plan));
  const heute = eintrag.saetze.slice(0, stelle).filter((s) => art(s) === art(plan)).map((s) => erledigterSatz(saetze, s)).filter(Boolean).at(-1);
  const zuletzt = frueher[nr] ?? null;
  const basis = zuletzt ?? heute ?? frueher.at(-1);
  let gewicht = plan.gewicht ?? (anteil ? undefined : basis?.gewicht);
  if (gewicht === undefined && art(plan) === 'aufwaermen') {
    const schwer = eintrag.saetze.findIndex((s) => art(s) === 'normal');
    const arbeit = schwer >= 0 ? vorschlag(eintrag, schwer, uebung, saetze, trainingId).gewicht : uebung.eingabe.gewicht;
    gewicht = Math.round(arbeit * (anteil ?? 0.5) / uebung.eingabe.gewichtSchritt) * uebung.eingabe.gewichtSchritt;
  }
  return { gewicht: gewicht ?? uebung.eingabe.gewicht, wiederholungen: plan.wiederholungen ?? basis?.wiederholungen ?? uebung.eingabe.wiederholungen, zuletzt };
}

// Übungen, die als Supersatz zusammengehören: [von, bis]
export function supersatz(uebungen, i) {
  let von = i;
  let bis = i;
  while (von > 0 && uebungen[von].mitVoriger) von--;
  while (uebungen[bis + 1]?.mitVoriger) bis++;
  return [von, bis];
}

// Im Supersatz folgt ohne Pause die nächste Übung der Runde. null heisst: Runde fertig, Pause.
export function naechsteImSupersatz(training, i, saetze) {
  const [von, bis] = supersatz(training.uebungen, i);
  const normale = (e) => e.saetze.filter((s) => art(s) === 'normal'); // Aufwärmsätze zählen nicht zur Runde
  const fertig = (e) => normale(e).filter((s) => erledigterSatz(saetze, s)).length;
  const runde = fertig(training.uebungen[i]);
  for (let n = 1; n <= bis - von; n++) {
    const j = von + ((i - von + n) % (bis - von + 1));
    const e = training.uebungen[j];
    if (fertig(e) < runde && fertig(e) < normale(e).length) return j;
  }
  return null;
}

// Schliesst ein Training ab. Ohne einen einzigen Satz bleibt nichts zurück.
export function schliesseAb(daten, ende = null) {
  const t = daten.training;
  if (!t) return null;
  const eigene = daten.saetze.filter((s) => s.trainingId === t.id);
  const angehakt = t.uebungen.flatMap((e) => e.saetze).some((s) => erledigterSatz(daten.saetze, s));
  daten.training = null;
  if (!angehakt) return null;
  const { id, workoutId, name, start, datum, notizen } = t;
  daten.trainings.push({ id, workoutId, name, start, ende: ende ?? eigene.at(-1)?.zeit ?? start, datum, notizen });
  return id;
}

// ---------- Zusammenfassung

const summe = (saetze) => ({ saetze: saetze.length, volumen: Math.round(saetze.reduce((n, s) => n + s.gewicht * (s.messung === 'zeit' ? 0 : s.wiederholungen), 0) * 10) / 10 });
const bester = (saetze) => saetze.filter((s) => art(s) === 'normal').sort((a, b) => b.gewicht - a.gewicht || b.wiederholungen - a.wiederholungen)[0] ?? null;

export function bericht(daten, id) {
  const t = daten.trainings.find((x) => x.id === id);
  if (!t) return null;
  const von = (x) => daten.saetze.filter((s) => s.trainingId === x.id);
  const minuten = (x) => Math.max(1, Math.round((new Date(x.ende) - new Date(x.start)) / 60000));
  const vorher = t.workoutId ? daten.trainings.filter((x) => x.workoutId === t.workoutId && x.start < t.start).sort((a, b) => a.start.localeCompare(b.start)).at(-1) : null;
  const eigene = von(t);
  const uebungen = [...new Set(eigene.map((s) => s.uebungId))].map((uebungId) => {
    const jetzt = eigene.filter((s) => s.uebungId === uebungId);
    const alt = letztesMal(daten.saetze.filter((s) => s.zeit ? s.zeit < t.start : s.datum < t.datum), uebungId);
    const [a, b] = [bester(jetzt), bester(alt)];
    const vergleich = !a || !b ? 'neu' : a.gewicht === b.gewicht && a.wiederholungen === b.wiederholungen ? 'gleich' : a.gewicht > b.gewicht || (a.gewicht === b.gewicht && a.wiederholungen > b.wiederholungen) ? 'mehr' : 'weniger';
    return { uebungId, uebungName: jetzt[0].uebungName, saetze: jetzt, bester: a, vorher: b, vergleich, notiz: t.notizen?.[uebungId] };
  });
  return { ...t, ...summe(eigene), minuten: minuten(t), uebungen, vorher: vorher ? { datum: vorher.datum, ...summe(von(vorher)), minuten: minuten(vorher) } : null };
}
