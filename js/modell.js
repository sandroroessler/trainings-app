// Aufbau der Daten und Regeln für Workouts und Trainings. Ohne Bildschirm, wird in tests/ geprüft.
//
// workout:  { id, name, archiviert, uebungen: [eintrag] }
// eintrag:  { id, uebungId, pause?, bereich?: [von, bis], mitVoriger?, saetze: [{ art: 'normal' | 'aufwaermen', gewicht?, wiederholungen? }] }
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
  einstellungen: { vault: '', notiz: '', sicherungsOrdner: '', sicherungsZeit: 20, letzteSicherung: null, kontrolle: null, pauseSekunden: 90, geraete: ['kurzhantel', 'bank', 'band', 'velo'], stangen: { langhantel: 20, sz: 10, kurzhantel: 0 }, scheiben: {}, baender: ['leicht', 'mittel', 'schwer'], design: 'auto', aufwaermTausch: {}, geprueft: [], ernaehrung: { ziel: null, angaben: null } },
  termine: [], // geplante Trainings, siehe termine.js
  essen: [], // was gegessen wurde, siehe ernaehrung.js
  lebensmittel: [], // eigene und gescannte
  mahlzeiten: [], // gespeicherte, zum schnellen Eintragen
  essensplan: [], // was an einem Tag geplant ist
  aktiv: [], // aktive Kalorien von der Uhr
  koerper: [], // [{ id, art, datum, wert }], Arten in koerper.js
  favoriten: [],
  eigeneUebungen: [],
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

// Vorschlag für heute: das Workout, das in der Liste nach dem zuletzt trainierten steht. Leere und archivierte zählen nicht.
export function naechstesWorkout({ workouts, trainings }) {
  const letztes = [...trainings].sort((a, b) => a.start.localeCompare(b.start)).filter((t) => workouts.some((w) => w.id === t.workoutId)).at(-1);
  const stelle = letztes ? workouts.findIndex((w) => w.id === letztes.workoutId) + 1 : 0;
  return [...workouts.slice(stelle), ...workouts.slice(0, stelle)].find((w) => !w.archiviert && w.uebungen.length) ?? null;
}

// Ersetzt eine Übung überall in der Liste. Feste Gewichte galten für die alte und fallen weg.
export const tauscheUebung = (uebungen, alt, neu, bereichPasst = true) => uebungen.map((e) => {
  if (e.uebungId !== alt) return e;
  const { bereich, gesteigert, ...rest } = e;
  return { ...rest, uebungId: neu, ...(bereich && bereichPasst && { bereich }), saetze: e.saetze.map(({ gewicht, wiederholungen, ...s }) => s) };
});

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

// Angestrebter Bereich, zum Beispiel 8–12 Wiederholungen oder 20–45 Sekunden
export const istBereich = (b) => Array.isArray(b) && b.length === 2 && b.every((n) => Number.isInteger(n) && n >= 1 && n <= 999) && b[0] <= b[1];
export function bereichText(b, messung = 'gewicht', kurz = false) {
  const [eins, viele] = messung === 'zeit' ? ['Sekunde', kurz ? 's' : 'Sekunden'] : messung === 'minuten' ? ['Minute', kurz ? 'Min.' : 'Minuten'] : ['Wiederholung', kurz ? 'Wdh.' : 'Wiederholungen'];
  return `${b[0] === b[1] ? b[0] : `${b[0]}–${b[1]}`} ${b[1] === 1 && !kurz ? eins : viele}`;
}
const imBereich = (n, b) => (b ? Math.min(b[1], Math.max(b[0], n)) : n);

// Vorausgefüllte Werte. Reihenfolge: feste Vorgabe, letztes Mal, voriger Satz von heute, Startwert der Übung.
// Stange und Scheiben, die für eine Übung zählen. Ohne Angabe ist «stange» undefined.
// Zwei Kurzhanteln teilen sich die Scheiben, jede bekommt die Hälfte der Paare.
const EINE_HANTEL = /einarmig|Kurzhantel(?!n)/i;
export function hantel(uebung, { stangen = {}, scheiben = {} } = {}) {
  const stange = stangen[uebung.geraet] || undefined;
  if (uebung.geraet !== 'kurzhantel' || EINE_HANTEL.test(`${uebung.name} ${uebung.zusatz ?? ''}`)) return { stange, scheiben };
  const halb = Object.fromEntries(Object.entries(scheiben).map(([kg, n]) => [kg, Math.floor(n / 2)]).filter(([, n]) => n > 0));
  return { stange, scheiben: Object.keys(halb).length ? halb : scheiben };
}

// «stange» ist das Gewicht der leeren Stange. Leichter geht es mit ihr nicht.
export function vorschlag(eintrag, stelle, uebung, saetze, trainingId, stange = 0) {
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
    const arbeit = schwer >= 0 ? vorschlag(eintrag, schwer, uebung, saetze, trainingId, stange).gewicht : uebung.eingabe.gewicht;
    gewicht = Math.round(arbeit * (anteil ?? 0.5) / uebung.eingabe.gewichtSchritt) * uebung.eingabe.gewichtSchritt;
    gewicht = Math.max(gewicht, Math.min(stange, arbeit));
  }
  // Zum ersten Mal mit der Lang- oder SZ-Stange: leere Stange
  const start = stange && ['langhantel', 'sz'].includes(uebung.geraet) ? stange : Math.max(uebung.eingabe.gewicht, stange);
  return { gewicht: gewicht ?? start, wiederholungen: plan.wiederholungen ?? basis?.wiederholungen ?? imBereich(uebung.eingabe.wiederholungen, art(plan) === 'normal' && eintrag.bereich), ...(basis?.band && { band: basis.band }), zuletzt };
}

// Das nächste Gewicht, das sich wirklich auflegen lässt: auf jeder Seite die kleinste Scheibe mehr
export function naechstesGewicht(gewicht, { stange, scheiben = {}, schritt = 1 }) {
  const eigene = Object.entries(scheiben).filter(([, n]) => n > 0).map(([kg]) => Number(kg));
  if (stange === undefined) return Math.round((gewicht + (eigene.length ? 2 * Math.min(...eigene) : schritt)) * 100) / 100;
  for (let w = gewicht + 0.5; w <= gewicht + 20; w += 0.5) {
    if (w >= stange && scheibenProSeite(w, stange, scheiben).fehlt === 0) return w;
  }
  return null;
}

// Wer letztes Mal in allen Sätzen die obere Zahl geschafft hat, nimmt heute etwas mehr. Sonst null.
export function steigerung(eintrag, uebung, saetze, trainingId, einstellungen) {
  if (!eintrag.bereich || eintrag.gesteigert) return null;
  const letzte = letztesMal(saetze, eintrag.uebungId, trainingId).filter((s) => art(s) === 'normal');
  const [von, bis] = eintrag.bereich;
  if (letzte.length < 2 || letzte.some((s) => s.wiederholungen < bis || s.gewicht !== letzte[0].gewicht)) return null;
  const { gewicht } = letzte[0];
  const neu = uebung.messung === 'gewicht' && gewicht > 0 ? naechstesGewicht(gewicht, { ...hantel(uebung, einstellungen), schritt: uebung.eingabe.gewichtSchritt }) : null;
  return { anzahl: letzte.length, geschafft: bis, gewicht, neu, wiederholungen: von };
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
  const geplant = t.uebungen.map((e) => ({ uebungId: e.uebungId, saetze: e.saetze.filter((s) => art(s) === 'normal').length })).filter((e) => e.saetze);
  daten.trainings.push({ id, workoutId, name, start, ende: ende ?? eigene.at(-1)?.zeit ?? start, datum, notizen, geplant });
  return id;
}

// ---------- Nachträglich ändern

const nachZeit = (a, b) => (a.zeit ?? a.datum).localeCompare(b.zeit ?? b.datum);
export const verlegeZeit = (zeit, datum) => {
  const alt = zeit ? new Date(zeit) : new Date(`${datum}T12:00`);
  const [j, mo, t] = datum.split('-').map(Number);
  return new Date(j, mo - 1, t, alt.getHours(), alt.getMinutes(), alt.getSeconds(), alt.getMilliseconds()).toISOString();
};

// Ändert einen gespeicherten Satz. Bekommt er ein anderes Datum, gehört er nicht mehr zu seinem Training.
export function aendereSatz(daten, id, { datum, notiz, art: neueArt, ...werte }) {
  const s = daten.saetze.find((x) => x.id === id);
  Object.assign(s, werte);
  if (notiz) s.notiz = notiz; else delete s.notiz;
  if (neueArt === 'aufwaermen') s.art = neueArt; else if (neueArt) delete s.art;
  if (datum && datum !== s.datum) {
    s.zeit = verlegeZeit(s.zeit, datum);
    s.datum = datum;
    delete s.trainingId;
    daten.saetze.sort(nachZeit);
  }
}

export function trageNach(daten, satz) {
  daten.saetze.push({ ...satz, zeit: verlegeZeit(null, satz.datum) });
  daten.saetze.sort(nachZeit);
}

// Name, Datum und Dauer eines abgeschlossenen Trainings. Die Sätze ziehen mit um.
export function aendereTraining(daten, id, { name, datum, minuten }) {
  const t = daten.trainings.find((x) => x.id === id);
  t.name = name;
  if (datum !== t.datum) {
    for (const s of daten.saetze) if (s.trainingId === id) Object.assign(s, { zeit: verlegeZeit(s.zeit, datum), datum });
    Object.assign(t, { start: verlegeZeit(t.start, datum), datum });
    daten.saetze.sort(nachZeit);
  }
  t.ende = new Date(Date.parse(t.start) + minuten * 60000).toISOString();
  daten.trainings.sort((a, b) => a.start.localeCompare(b.start));
}

// ---------- Scheiben

// Welche Scheiben kommen auf jede Seite? vorrat: { '20': Paare, … }, leer heisst: alles vorhanden.
export function scheibenProSeite(gewicht, stange, vorrat = {}) {
  const eigene = Object.entries(vorrat).filter(([, n]) => n > 0).map(([kg, n]) => [Number(kg), n]);
  const da = (eigene.length ? eigene : [20, 15, 10, 5, 2.5, 1.25].map((kg) => [kg, 99])).sort(([a], [b]) => b - a);
  if (gewicht < stange) return null;
  // In Viertelkilos rechnen: beste[n] ist die kürzeste Belegung, die genau n Viertelkilos ergibt
  const ziel = ((gewicht - stange) / 2) * 4;
  const grenze = Math.floor(ziel + 1e-6);
  const beste = [[]];
  for (const [kg, n] of da) {
    const schritt = Math.round(kg * 4);
    for (let k = 0; k < Math.min(n, Math.floor(grenze / schritt)); k++) {
      for (let w = grenze; w >= schritt; w--) {
        const vorher = beste[w - schritt];
        if (!vorher) continue;
        const neu = [...vorher, kg];
        // Gleich viele Scheiben: die mit der grösseren zuerst
        const i = beste[w]?.findIndex((x, n) => x !== neu[n]);
        if (!beste[w] || neu.length < beste[w].length || (neu.length === beste[w].length && i >= 0 && neu[i] > beste[w][i])) beste[w] = neu;
      }
    }
  }
  let w = grenze;
  while (!beste[w]) w--;
  return { liste: beste[w], fehlt: Math.round(((ziel - w) / 2) * 100) / 100 };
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
