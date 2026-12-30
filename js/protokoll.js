// Reine Protokoll-Logik ohne Bildschirm und ohne Speicher. Wird in tests/ geprüft.

export function leseGewicht(text) {
  const t = String(text).trim().replace(',', '.');
  if (!/^\d{1,3}(\.\d{1,2})?$/.test(t)) return null;
  const zahl = Number(t);
  return zahl <= 500 ? zahl : null;
}

export function leseWiederholungen(text) {
  const t = String(text).trim();
  if (!/^\d{1,3}$/.test(t)) return null;
  const zahl = Number(t);
  return zahl >= 1 ? zahl : null;
}

export function formatiereZahl(zahl) {
  return String(zahl).replace('.', ',');
}

// «zeit»: gehaltene Sekunden. «koerper»: eigenes Körpergewicht, Zusatzgewicht nur wenn vorhanden.
export function satzText({ gewicht, wiederholungen, messung = 'gewicht' }) {
  const last = gewicht > 0 || messung === 'gewicht' ? `${formatiereZahl(gewicht)} kg` : '';
  if (messung === 'zeit') return last ? `${wiederholungen} s mit ${last}` : `${wiederholungen} s`;
  return last ? `${last} × ${wiederholungen}` : `${wiederholungen} Wdh.`;
}

// Datum in der Zeitzone des Geräts, z. B. 2026-12-30
export function lokalesDatum(zeit = new Date()) {
  const zwei = (n) => String(n).padStart(2, '0');
  return `${zeit.getFullYear()}-${zwei(zeit.getMonth() + 1)}-${zwei(zeit.getDate())}`;
}

export function formatiereDatum(datum) {
  const [jahr, monat, tag] = datum.split('-');
  return `${tag}.${monat}.${jahr}`;
}

// Ergibt [{ datum, uebungen: [{ uebungId, uebungName, saetze }] }], ältestes Datum zuerst
export function gruppiereNachTag(saetze) {
  const tage = new Map();
  for (const satz of saetze) {
    if (!tage.has(satz.datum)) tage.set(satz.datum, new Map());
    const uebungen = tage.get(satz.datum);
    if (!uebungen.has(satz.uebungId)) {
      uebungen.set(satz.uebungId, { uebungId: satz.uebungId, uebungName: satz.uebungName, saetze: [] });
    }
    uebungen.get(satz.uebungId).saetze.push(satz);
  }
  return [...tage.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([datum, uebungen]) => ({ datum, uebungen: [...uebungen.values()] }));
}

export function obsidianText(saetze) {
  return gruppiereNachTag(saetze)
    .map(({ datum, uebungen }) => {
      const zeilen = uebungen.map(({ uebungName, saetze: liste }) =>
        `- ${uebungName}: ${liste.map(satzText).join(', ')}`);
      return `## ${formatiereDatum(datum)}\n${zeilen.join('\n')}`;
    })
    .join('\n\n');
}

export function bereinigeNotizpfad(pfad) {
  return String(pfad).trim().replace(/\\/g, '/').replace(/\/{2,}/g, '/').replace(/^\/|\/$/g, '').replace(/\.md$/i, '');
}

// Immer append, nie overwrite: Bestehende Notizen werden nur ergänzt.
// encodeURIComponent statt URLSearchParams, weil Obsidian Leerzeichen als %20 erwartet.
export function obsidianAdresse({ vault, notiz }, text) {
  const felder = { vault: vault.trim(), file: bereinigeNotizpfad(notiz), append: 'true', content: text };
  return 'obsidian://new?' + Object.entries(felder).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&');
}

// ---------- Fortschritt

// Ein Wert pro Trainingstag. Mit Gewicht zählt das schwerste Gewicht, sonst die meisten Wiederholungen oder Sekunden.
export function fortschritt(saetze, uebungId, messung) {
  const eigene = saetze.filter((s) => s.uebungId === uebungId);
  const nachGewicht = messung === 'gewicht' || (messung === 'koerper' && eigene.some((s) => s.gewicht > 0));
  const wert = (s) => (nachGewicht ? s.gewicht : s.wiederholungen);
  const punkte = gruppiereNachTag(eigene).map(({ datum, uebungen }) => ({ datum, wert: Math.max(...uebungen[0].saetze.map(wert)) }));
  const besser = (a, b) => wert(b) - wert(a) || b.wiederholungen - a.wiederholungen;
  return { einheit: nachGewicht ? 'kg' : messung === 'zeit' ? 's' : 'Wdh.', punkte, bester: [...eigene].sort(besser)[0] ?? null, saetze: eigene.length };
}

// Montag der Woche, in der das Datum liegt
export function wochenbeginn(datum) {
  const [j, m, t] = datum.split('-').map(Number);
  const tag = new Date(j, m - 1, t);
  tag.setDate(tag.getDate() - ((tag.getDay() + 6) % 7));
  return lokalesDatum(tag);
}

// ---------- Trainingspläne

export const neueId = (jetzt = Date.now()) => `${jetzt}-${Math.random().toString(36).slice(2, 8)}`;

export function verschiebe(liste, von, nach) {
  if (nach < 0 || nach >= liste.length) return liste;
  const neu = [...liste];
  neu.splice(nach, 0, ...neu.splice(von, 1));
  return neu;
}

// ---------- Sicherung einlesen

const istText = (w, max = 200) => typeof w === 'string' && w.length > 0 && w.length <= max;
const istGanz = (w, von, bis) => Number.isInteger(w) && w >= von && w <= bis;

// Prüft eine Sicherungsdatei und behält nur bekannte, gültige Felder. Wirft einen Fehler, wenn es keine Sicherung ist.
export function leseSicherung(text) {
  const roh = JSON.parse(text);
  if (roh?.version !== 1 || !Array.isArray(roh.saetze)) throw new Error('Keine Sicherung dieser App');
  const saetze = roh.saetze.filter((s) => s && istText(s.id) && /^\d{4}-\d{2}-\d{2}$/.test(s.datum) && istText(s.uebungId) && istText(s.uebungName)
    && typeof s.gewicht === 'number' && s.gewicht >= 0 && s.gewicht <= 500 && istGanz(s.wiederholungen, 1, 999))
    .map(({ id, datum, zeit, uebungId, uebungName, gewicht, wiederholungen, messung, gesendet }) => ({
      id, datum, ...(istText(zeit) && { zeit }), uebungId, uebungName, gewicht, wiederholungen,
      ...(['gewicht', 'koerper', 'zeit'].includes(messung) && { messung }), gesendet: gesendet === true,
    }));
  const plaene = (Array.isArray(roh.plaene) ? roh.plaene : [])
    .filter((x) => x && istText(x.id) && istText(x.name) && Array.isArray(x.uebungen))
    .map(({ id, name, uebungen }) => ({
      id, name, uebungen: uebungen.filter((u) => u && istText(u.uebungId) && istGanz(u.saetze, 1, 20)).map(({ uebungId, saetze: n }) => ({ uebungId, saetze: n })),
    }));
  const e = roh.einstellungen ?? {};
  const einstellungen = { vault: istText(e.vault) ? e.vault : '', notiz: istText(e.notiz, 500) ? e.notiz : '' };
  return { saetze, plaene, einstellungen, uebersprungen: roh.saetze.length - saetze.length };
}

// Ergänzt nur, was fehlt. Vorhandene Einträge bleiben immer unverändert.
export function fuehreZusammen(daten, sicherung) {
  const fehlend = (alt, neu) => {
    const ids = new Set(alt.map((x) => x.id));
    return neu.filter((x) => !ids.has(x.id) && ids.add(x.id));
  };
  const saetze = fehlend(daten.saetze, sicherung.saetze);
  const plaene = fehlend(daten.plaene, sicherung.plaene);
  const { vault, notiz } = daten.einstellungen;
  return {
    neueSaetze: saetze.length,
    neuePlaene: plaene.length,
    daten: {
      ...daten,
      saetze: [...daten.saetze, ...saetze].sort((a, b) => (a.zeit ?? a.datum).localeCompare(b.zeit ?? b.datum)),
      plaene: [...daten.plaene, ...plaene],
      einstellungen: { ...daten.einstellungen, vault: vault || sicherung.einstellungen.vault, notiz: notiz || sicherung.einstellungen.notiz },
    },
  };
}
