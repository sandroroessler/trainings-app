// Erfundene Trainings aus zwei Monaten, um die App gefüllt anzusehen.
// Sie leben nur im Arbeitsspeicher: aendere() in basis.js speichert im Beispiel nichts.
import { leer } from './modell.js';
import { lokalesDatum } from './protokoll.js';

// [Übung, Startgewicht, Wiederholungen oder Sekunden am Anfang]
const PLAENE = [
  ['Oberkörper', [['bankdruecken', 14, 8], ['rudern-einarmig', 16, 8], ['schulterdruecken', 9, 8], ['seitheben', 5, 10], ['bizepscurl', 8, 9], ['trizepsstrecken', 9, 9]]],
  ['Beine und Rumpf', [['kniebeuge-kurzhantel-brust', 14, 8], ['rumaenisches-kreuzheben', 16, 8], ['ausfallschritt-rueckwaerts', 8, 8], ['wadenheben', 12, 12], ['unterarmstuetz', 0, 35]]],
  ['Ganzkörper', [['kniebeuge-kurzhantel-brust', 14, 8], ['bankdruecken', 14, 8], ['rudern-vorgebeugt', 12, 8], ['liegestuetz', 0, 9], ['dead-bug', 0, 8], ['hammercurl', 8, 9]]],
];
const WOCHEN = 9;
const AUSGELASSEN = [7, 16, 17]; // Niemand trainiert immer
const LEICHT = 5; // eine ruhigere Woche

// Was gegessen wurde: [Mahlzeit, Kennung und Name aus data/naehrwerte.json, Gramm, kcal, Eiweiss, Kohlenhydrate, Fett pro 100 g]
const TELLER = [
  [['morgen', 'ch-198', 'Haferflocken', 70, 381, 13.5, 59.5, 7.5], ['morgen', 'ch-52', 'Joghurt, nature', 180, 66, 3.9, 4.5, 3.6], ['morgen', 'ch-381', 'Banane, roh', 120, 90, 1.1, 19.7, 0.2],
    ['mittag', 'ch-22', 'Poulet, Brust, ohne Haut, roh', 180, 107, 24.6, 0, 1], ['mittag', 'ch-427', 'Reis poliert, trocken', 90, 352, 7.4, 78, 0.9], ['mittag', 'ch-351', 'Broccoli, roh', 200, 39, 3.6, 3.2, 0.6],
    ['snack', 'ch-273', 'Mandel', 30, 624, 25.6, 7.8, 52.1], ['abend', 'ch-194', 'Lachs, Zucht, roh', 150, 223, 19.9, 0, 15.9], ['abend', 'ch-800', 'Teigwaren ohne Ei, trocken', 90, 353, 12.6, 70.5, 1.2]],
  [['morgen', 'ch-198', 'Haferflocken', 60, 381, 13.5, 59.5, 7.5], ['morgen', 'ch-52', 'Joghurt, nature', 200, 66, 3.9, 4.5, 3.6], ['morgen', 'ch-378', 'Apfel, roh', 150, 52, 0.3, 11.6, 0.3],
    ['mittag', 'ch-800', 'Teigwaren ohne Ei, trocken', 120, 353, 12.6, 70.5, 1.2], ['mittag', 'ch-22', 'Poulet, Brust, ohne Haut, roh', 150, 107, 24.6, 0, 1], ['mittag', 'ch-591', 'Olivenöl', 10, 900, 0, 0, 100],
    ['snack', 'ch-381', 'Banane, roh', 120, 90, 1.1, 19.7, 0.2], ['abend', 'ch-22', 'Poulet, Brust, ohne Haut, roh', 200, 107, 24.6, 0, 1], ['abend', 'ch-427', 'Reis poliert, trocken', 80, 352, 7.4, 78, 0.9]],
];

export function beispielDaten(uebungMit, einstellungen, jetzt = new Date()) {
  const daten = leer();
  // Ohne Obsidian-Ziel, damit Erfundenes nie in einer echten Notiz landet
  daten.einstellungen = { ...structuredClone(einstellungen), vault: '', notiz: '' };
  const tagVor = (n, stunde = 0, minute = 0) => new Date(jetzt.getFullYear(), jetzt.getMonth(), jetzt.getDate() - n, stunde, minute);
  daten.workouts = PLAENE.map(([name, uebungen], i) => ({
    id: `beispiel-w${i}`, name, archiviert: false,
    uebungen: uebungen.filter(([id]) => uebungMit(id)).map(([id]) => ({ id: `beispiel-w${i}-${id}`, uebungId: id, saetze: Array.from({ length: 3 }, () => ({ art: 'normal' })) })),
  }));

  // Drei Trainings pro Woche, das letzte gestern. Am Montag heute, sonst wäre die laufende Woche leer.
  const naeher = jetzt.getDay() === 1 && jetzt.getHours() >= 2 ? 1 : 0;
  const mal = {}; // wie oft eine Übung schon dran war
  let nummer = 0;
  for (let i = 0; i < WOCHEN * 3; i++) {
    if (AUSGELASSEN.includes(i)) continue;
    const woche = Math.floor(i / 3);
    const vor = (WOCHEN - 1 - woche) * 7 + [5, 3, 1][i % 3] - naeher;
    const start = new Date(Math.min(tagVor(vor, 18, (i * 7) % 30), jetzt - 65 * 60e3));
    const datum = lokalesDatum(start);
    const w = nummer++ % PLAENE.length;
    const id = `beispiel-t${i}`;
    let minute = 6;
    let ende = start;
    PLAENE[w][1].forEach(([uebungId, startGewicht, anfang], stelle) => {
      const u = uebungMit(uebungId);
      if (!u) return;
      const n = mal[uebungId] = (mal[uebungId] ?? -1) + 1;
      const leicht = woche === LEICHT;
      const { gewichtSchritt } = u.eingabe;
      // Erst mehr Wiederholungen, dann mehr Gewicht. Ohne Gewicht steigen nur die Wiederholungen oder Sekunden.
      const last = startGewicht && startGewicht + Math.floor(n / 3) * gewichtSchritt - (leicht ? 2 * gewichtSchritt : 0);
      const menge = startGewicht ? anfang + (n % 3) * 2 : anfang + n * (u.messung === 'zeit' ? 5 : 1) - (leicht ? 3 : 0);
      const reihe = [...(stelle === 0 ? [['aufwaermen', Math.round(last / 2), 10]] : []), ...[0, 0, (n + stelle) % 2].map((weniger) => ['normal', last, menge - weniger])];
      reihe.forEach(([art, gewicht, wiederholungen], k) => {
        ende = new Date(+start + minute * 60e3);
        minute += 2.5;
        daten.saetze.push({
          id: `${id}-${stelle}-${k}`, datum, zeit: ende.toISOString(), trainingId: id, uebungId, uebungName: u.nameImProtokoll, messung: u.messung,
          gewicht, wiederholungen, ...(art === 'aufwaermen' && { art }), gesendet: false,
        });
      });
    });
    daten.trainings.push({ id, workoutId: `beispiel-w${w}`, name: PLAENE[w][0], start: start.toISOString(), ende: ende.toISOString(), datum, notizen: {}, geplant: daten.workouts[w].uebungen.map((e) => ({ uebungId: e.uebungId, saetze: 3 })) });
  }

  // Zwei geplante Trainings
  for (const [i, tage] of [[0, 1], [1, 3]]) {
    const w = daten.workouts[(nummer + i) % PLAENE.length];
    daten.termine.push({ id: `beispiel-p${i}`, workoutId: w.id, name: w.name, datum: lokalesDatum(tagVor(-tage)), zeit: '18:00', minuten: 60 });
  }

  // Körperwerte: Gewicht zweimal pro Woche, Taille alle zwei Wochen
  for (let t = 60, i = 0; t >= 0; t -= 3, i++) {
    daten.koerper.push({ id: `beispiel-k${i}`, art: 'gewicht', datum: lokalesDatum(tagVor(t)), wert: Math.round((81.4 - i * 0.12 + [0, 0.4, -0.2, 0.2, -0.3][i % 5]) * 10) / 10 });
    if (i % 5 === 0) daten.koerper.push({ id: `beispiel-b${i}`, art: 'taille', datum: lokalesDatum(tagVor(t)), wert: 88 - i * 0.1 });
  }
  // Drei Wochen Essen. Heute fehlt noch das Abendessen.
  for (let t = 20; t >= 0; t--) {
    if (t === 9) continue;
    TELLER[t % 2].forEach(([mahlzeit, ref, name, gramm, kcal, eiweiss, kh, fett], i) => {
      if (t === 0 && ['abend', 'snack'].includes(mahlzeit)) return;
      daten.essen.push({ id: `beispiel-e${t}-${i}`, datum: lokalesDatum(tagVor(t)), mahlzeit, name, ref, menge: Math.round((gramm * (1 + ((t * 7 + i) % 5 - 2) * 0.06)) / 5) * 5, einheit: 'g', pro: { kcal, eiweiss, kh, fett } });
    });
  }
  daten.aktiv = Array.from({ length: 21 }, (_, i) => ({ datum: lokalesDatum(tagVor(21 - i)), kcal: 430 + ((i * 97) % 260) }));
  daten.mahlzeiten.push({ id: 'beispiel-m1', name: 'Mein Müesli', pro: { kcal: 494, eiweiss: 18, kh: 74, fett: 12 } });
  for (const [tage, wert] of [[16, 92.5], [2, 91.4]]) daten.koerper.push({ id: `beispiel-u${tage}`, art: 'bauch', datum: lokalesDatum(tagVor(tage)), wert });
  daten.einstellungen.kontrolle = lokalesDatum(tagVor(-9));
  daten.einstellungen.ernaehrung = { ziel: { kcal: 2200, eiweiss: 145, kh: 240, fett: 75 }, angaben: null };
  return daten;
}
