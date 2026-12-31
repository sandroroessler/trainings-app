// Geplante Trainings und ihre Übergabe an einen Kalender. Ohne Bildschirm, wird in tests/ geprüft.
// termin: { id, workoutId, name, datum: '2027-01-04', zeit: '18:00', minuten }

// Was noch ansteht, das Nächste zuerst. Erledigt ist ein Termin, sobald sein Workout an dem Tag trainiert wird.
export function offeneTermine({ termine, trainings, training }, heute) {
  const gemacht = new Set([...trainings, ...(training ? [training] : [])].map((t) => `${t.datum} ${t.workoutId}`));
  return termine.filter((t) => t.datum >= heute && !gemacht.has(`${t.datum} ${t.workoutId}`)).sort((a, b) => `${a.datum}${a.zeit}`.localeCompare(`${b.datum}${b.zeit}`));
}

// So lange dauerte das Workout zuletzt, auf Viertelstunden aufgerundet. Sonst eine Stunde.
export function uebliche({ trainings }, workoutId) {
  const letztes = trainings.filter((t) => t.workoutId === workoutId).at(-1);
  const minuten = letztes ? (Date.parse(letztes.ende) - Date.parse(letztes.start)) / 60000 : 60;
  return Math.min(180, Math.max(15, Math.ceil(minuten / 15) * 15));
}

const zwei = (n) => String(n).padStart(2, '0');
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
