// Geplante Trainings und ihre Übergabe an einen Kalender. Ohne Bildschirm, wird in tests/ geprüft.
// termin: { id, workoutId, name, datum: '2027-01-04', zeit: '18:00', minuten }

// Was noch ansteht, das Nächste zuerst. Erledigt ist ein Termin, sobald sein Workout an dem Tag trainiert wird.
// Auch eine andere Variante zählt, wenn es an dem Tag so viele Trainings wie Termine gibt.
export function offeneTermine({ termine, trainings, training }, heute) {
  const alle = [...trainings, ...(training ? [training] : [])];
  const gemacht = new Set(alle.map((t) => `${t.datum} ${t.workoutId}`));
  const wieViele = (liste, datum) => liste.filter((t) => t.datum === datum).length;
  const genug = (datum) => wieViele(alle, datum) >= wieViele(termine, datum);
  return termine.filter((t) => t.datum >= heute && !gemacht.has(`${t.datum} ${t.workoutId}`) && !genug(t.datum)).sort((a, b) => `${a.datum}${a.zeit}`.localeCompare(`${b.datum}${b.zeit}`));
}

const zwei = (n) => String(n).padStart(2, '0');
const plusTage = (datum, n) => { const [j, m, t] = datum.split('-').map(Number); const d = new Date(j, m - 1, t + n); return `${d.getFullYear()}-${zwei(d.getMonth() + 1)}-${zwei(d.getDate())}`; };

// Das letzte verpasste Training der vergangenen Woche. Wurde seither trainiert, ist es erledigt.
export function verpasst({ termine, trainings, training, workouts }, heute) {
  if (training) return null;
  return termine.filter((t) => t.datum < heute && t.datum >= plusTage(heute, -7) && !t.ausgelassen && workouts.some((w) => w.id === t.workoutId && w.uebungen.length) && !trainings.some((x) => x.datum >= t.datum))
    .sort((a, b) => a.datum.localeCompare(b.datum)).at(-1) ?? null;
}

// Holt ein Training heute nach. Ist heute schon eines geplant, rückt es auf den nächsten Tag, und so weiter. Die Reihenfolge bleibt.
export function holeNach(termine, id, heute) {
  let traeger = [termine.find((t) => t.id === id)];
  const neu = new Map();
  for (let tag = heute; traeger.length; tag = plusTage(tag, 1)) {
    const dort = termine.filter((t) => t.datum === tag && t.id !== id);
    for (const t of traeger) neu.set(t.id, { ...t, datum: tag, ...(dort[0] && { zeit: dort[0].zeit }) });
    traeger = dort;
  }
  return { termine: termine.map((t) => neu.get(t.id) ?? t), verschoben: [...neu.values()].filter((t) => t.id !== id) };
}
export const lasseAus = (termine, heute) => termine.map((t) => (t.datum < heute && !t.ausgelassen ? { ...t, ausgelassen: true } : t));

// Für die Liste: zuerst, was als Nächstes geplant ist, dann der Rest in der eigenen Reihenfolge. [{ w, termin }]
export function nachTermin(workouts, offene) {
  const stelle = (x) => (x.termin ? offene.indexOf(x.termin) : offene.length);
  return workouts.map((w) => ({ w, termin: offene.find((t) => t.workoutId === w.id) ?? null }))
    .sort((a, b) => stelle(a) - stelle(b));
}

// So lange dauerte das Workout zuletzt, auf Viertelstunden aufgerundet. Sonst eine Stunde.
export function uebliche({ trainings }, workoutId) {
  const letztes = trainings.filter((t) => t.workoutId === workoutId).at(-1);
  const minuten = letztes ? (Date.parse(letztes.ende) - Date.parse(letztes.start)) / 60000 : 60;
  return Math.min(180, Math.max(15, Math.ceil(minuten / 15) * 15));
}

function spanne({ datum, zeit, minuten }) {
  const [j, mo, t] = datum.split('-').map(Number);
  const [h, min] = zeit.split(':').map(Number);
  return [new Date(j, mo - 1, t, h, min), new Date(j, mo - 1, t, h, min + minuten)];
}
const titel = (t) => `Training: ${t.name}`;

// Öffnet bei Google einen ausgefüllten, noch nicht gespeicherten Termin. Nur Name, Datum und Uhrzeit gehen mit.
export function googleAdresse(termin, zone = Intl.DateTimeFormat().resolvedOptions().timeZone) {
  const ortszeit = (d) => `${d.getFullYear()}${zwei(d.getMonth() + 1)}${zwei(d.getDate())}T${zwei(d.getHours())}${zwei(d.getMinutes())}00`;
  return `https://calendar.google.com/calendar/render?${new URLSearchParams({ action: 'TEMPLATE', text: titel(termin), dates: spanne(termin).map(ortszeit).join('/'), ctz: zone })}`;
}

// Dasselbe als Datei für jeden anderen Kalender (iCalendar, RFC 5545)
export function kalenderDatei(termin, jetzt = new Date()) {
  const weltzeit = (d) => d.toISOString().replace(/[-:]|\.\d{3}/g, '');
  const [von, bis] = spanne(termin);
  const text = titel(termin).replace(/[\\;,]/g, '\\$&').replace(/\s+/g, ' ');
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Trainings-App//DE', 'BEGIN:VEVENT', `UID:${termin.id}@trainings-app`, `DTSTAMP:${weltzeit(jetzt)}`,
    `DTSTART:${weltzeit(von)}`, `DTEND:${weltzeit(bis)}`, `SUMMARY:${text}`, 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
}
