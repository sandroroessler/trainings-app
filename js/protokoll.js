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
        `- ${uebungName}: ${liste.map((s) => `${formatiereZahl(s.gewicht)} kg × ${s.wiederholungen}`).join(', ')}`);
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
