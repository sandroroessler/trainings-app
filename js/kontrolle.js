// Kontrolle alle zwei Wochen: Gewicht, Bauchumfang und Kraft zusammen ansehen. Ohne Bildschirm, wird in tests/ geprüft.
// Die Regeln gelten für das Ziel «abnehmen und dabei Muskeln behalten oder aufbauen».
import { lokalesDatum } from './protokoll.js';

const mittag = (datum) => new Date(`${datum}T12:00`);
export const plusTage = (datum, n) => { const d = mittag(datum); d.setDate(d.getDate() + n); return lokalesDatum(d); };
const abstand = (von, bis) => Math.round((mittag(bis) - mittag(von)) / 86400e3);
const schnitt = (zahlen) => zahlen.reduce((n, x) => n + x, 0) / zahlen.length;
const rund = (x, n = 1) => Math.round(x * 10 ** n) / 10 ** n;

export const TAGE = 14;
const SCHRITT = { weniger: -150, mehr: 250 };
const TIEFSTES = 2000; // Ohne Angaben zur Person rät die App nie zu weniger

// Erste Kontrolle: am Sonntag nach zwei Wochen. Danach alle 14 Tage, das Datum lässt sich ändern.
export function naechsteKontrolle({ einstellungen, koerper, saetze, essen }) {
  if (einstellungen.kontrolle) return einstellungen.kontrolle;
  const erster = [...koerper, ...saetze, ...essen].reduce((n, x) => (!n || x.datum < n ? x.datum : n), '');
  if (!erster) return null;
  const tag = plusTage(erster, TAGE);
  return plusTage(tag, (7 - mittag(tag).getDay()) % 7);
}
export function danach(geplant, heute) {
  let tag = plusTage(geplant ?? heute, TAGE);
  while (tag <= heute) tag = plusTage(tag, TAGE);
  return tag;
}

// Mittel der letzten sieben Tage gegen das Mittel von vor etwa zwei Wochen
function gewicht(koerper, heute) {
  const zwischen = (von, bis) => koerper.filter((x) => x.art === 'gewicht' && x.datum >= plusTage(heute, -von) && x.datum <= plusTage(heute, -bis));
  const [jetzt, damals] = [zwischen(6, 0), zwischen(20, 11)];
  const mitte = (liste) => schnitt(liste.map((x) => mittag(x.datum).getTime()));
  return {
    jetzt: jetzt.length ? rund(schnitt(jetzt.map((x) => x.wert))) : null, damals: damals.length ? rund(schnitt(damals.map((x) => x.wert))) : null,
    wenige: jetzt.length < 2 || damals.length < 2,
    proWoche: jetzt.length && damals.length ? rund((schnitt(jetzt.map((x) => x.wert)) - schnitt(damals.map((x) => x.wert))) / ((mitte(jetzt) - mitte(damals)) / (7 * 86400e3)), 2) : null,
  };
}
function bauch(koerper, heute) {
  const letzter = (von, bis) => koerper.filter((x) => x.art === 'bauch' && x.datum >= plusTage(heute, -von) && x.datum <= plusTage(heute, -bis)).sort((a, b) => a.datum.localeCompare(b.datum)).at(-1)?.wert ?? null;
  const [jetzt, damals] = [letzter(8, 0), letzter(24, 9)];
  return { jetzt, damals, anders: jetzt === null || damals === null ? null : rund(jetzt - damals) };
}

// Bester Satz vom ersten und vom letzten Training der letzten vier Wochen, auf eine Wiederholung umgerechnet
function kraft(saetze, heute) {
  const ab = plusTage(heute, -28);
  const jeUebung = {};
  for (const s of saetze) {
    if (s.datum < ab || s.datum > heute || s.art === 'aufwaermen' || s.band) continue;
    const wert = s.messung === 'gewicht' && s.gewicht > 0 ? s.gewicht * (1 + s.wiederholungen / 30) : s.gewicht > 0 ? null : s.wiederholungen;
    if (wert === null) continue;
    const tage = jeUebung[s.uebungId] ??= {};
    tage[s.datum] = Math.max(tage[s.datum] ?? 0, wert);
  }
  const n = { staerker: 0, gleich: 0, schwaecher: 0 };
  for (const tage of Object.values(jeUebung)) {
    const daten = Object.keys(tage).sort();
    if (daten.length < 2 || abstand(daten[0], daten.at(-1)) < 5) continue;
    const mal = tage[daten.at(-1)] / tage[daten[0]];
    n[mal > 1.02 ? 'staerker' : mal < 0.98 ? 'schwaecher' : 'gleich']++;
  }
  const gesamt = n.staerker + n.gleich + n.schwaecher;
  return { ...n, gesamt, trend: !gesamt ? null : n.staerker > n.schwaecher ? 'mehr' : n.schwaecher > n.staerker ? 'weniger' : 'gleich' };
}

// Tiefer soll das Limit nie gehen
function untergrenze(angaben, kg) {
  if (!angaben || !kg) return TIEFSTES;
  const grund = 10 * kg + 6.25 * angaben.groesse - 5 * angaben.alter + { m: 5, w: -161 }[angaben.geschlecht];
  return Math.max(grund, angaben.geschlecht === 'm' ? 1500 : 1200);
}

export function pruefe(daten, heute, { schlapp = false } = {}) {
  const g = gewicht(daten.koerper, heute);
  const b = bauch(daten.koerper, heute);
  const k = kraft(daten.saetze, heute);
  const { ziel, angaben } = daten.einstellungen.ernaehrung;
  const erstes = daten.koerper.filter((x) => x.art === 'gewicht').reduce((n, x) => (!n || x.datum < n ? x.datum : n), '');
  const werte = { gewicht: g, bauch: b, kraft: k };
  const rat = (art, titel, text, kcal = 0) => ({ ...werte, art, titel, text, ...(kcal && ziel && { limit: ziel.kcal + kcal }) });
  const mehr = (titel, grund) => rat('mehr', titel, `${grund} Iss 200 bis 300 kcal mehr pro Tag.`, SCHRITT.mehr);

  if (angaben && angaben.richtung !== 'abnehmen') return rat('offen', 'Deine Zahlen', 'Einen Rat zu den Kalorien gibt die App nur für das Ziel «Abnehmen».');
  if (schlapp) return mehr('Gönn dir etwas mehr', 'Wer sich schlapp fühlt, isst oft zu wenig. Achte auch auf genug Schlaf.');
  if (g.proWoche === null) return rat('offen', 'Noch zu wenig Messungen', 'Wiege dich dreimal pro Woche am Morgen und miss einmal pro Woche den Bauchumfang. Für den Vergleich braucht es Werte von dieser Woche und von vor zwei Wochen.');
  if (g.proWoche < -1) {
    return erstes > plusTage(heute, -21) ? rat('gut', 'Alles so lassen', 'In den ersten zwei Wochen verschwindet vor allem Wasser. Das pendelt sich ein.') : mehr('Etwas mehr essen', 'Du verlierst über 1 kg pro Woche. So schnell gehen auch Muskeln verloren.');
  }
  if (g.proWoche <= -0.3) return rat('gut', 'Alles so lassen', g.proWoche < -0.7 ? 'Du nimmst ab, eher etwas schnell. Bleib dabei und schau in zwei Wochen nochmals.' : 'Du nimmst genau im richtigen Tempo ab.');
  if (g.proWoche < -0.1) return rat('gut', 'Alles so lassen', 'Es geht langsam, aber in die richtige Richtung. Schau in zwei Wochen nochmals.');
  if (b.anders === null) return rat('offen', 'Bauchumfang fehlt', 'Dein Gewicht ist etwa gleich geblieben. Erst der Bauchumfang zeigt, ob du Muskeln aufbaust. Miss ihn einmal pro Woche.');
  if (b.anders <= -0.5 && k.trend !== 'weniger') return rat('gut', 'Alles so lassen', 'Der Bauch wird schmaler, das Gewicht bleibt: Du baust Muskeln auf.');
  const tage = new Set(daten.essen.filter((x) => x.datum > plusTage(heute, -TAGE) && x.datum < heute).map((x) => x.datum));
  const gegessen = tage.size >= 7 ? daten.essen.filter((x) => tage.has(x.datum)).reduce((n, x) => n + (x.pro.kcal * x.menge) / (x.einheit === 'Portion' ? 1 : 100), 0) / tage.size : null;
  if (ziel && gegessen > ziel.kcal + 100) return rat('limit', 'Zuerst das Limit einhalten', `Im Schnitt waren es ${Math.round(gegessen)} kcal pro Tag, das Limit ist ${ziel.kcal}. Halte es zwei Wochen ein, bevor du es senkst.`);
  const kg = g.jetzt;
  const leicht = angaben && kg / (angaben.groesse / 100) ** 2 < 20.5;
  if (leicht || (ziel && ziel.kcal + SCHRITT.weniger < untergrenze(angaben, kg))) return rat('offen', 'Nicht weiter senken', 'Gewicht und Bauch sind gleich geblieben, aber tiefer soll dein Limit nicht gehen. Besprich das mit einer Fachperson.');
  return rat('weniger', 'Etwas weniger essen', 'Gewicht und Bauch sind gleich geblieben. Iss 150 bis 200 kcal weniger pro Tag, am einfachsten bei Nüssen und Brot.', SCHRITT.weniger);
}
