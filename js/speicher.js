// Speichert alles nur auf diesem Gerät (localStorage). Es gibt keinen Server.
import { leer, migriere } from './modell.js';

const SCHLUESSEL = 'trainings-app.daten.v2';
// Daten der ersten Fassung. Sie werden nur gelesen und bleiben als Sicherheitskopie liegen.
const ALT = 'trainings-app.daten';

function lies(ablage, schluessel, version) {
  const roh = ablage.getItem(schluessel);
  if (roh === null) return null;
  try {
    const daten = JSON.parse(roh);
    if (daten?.version !== version || !Array.isArray(daten.saetze)) throw new Error('Unbekanntes Format');
    const basis = leer();
    const neu = migriere(daten);
    const { aufwaermGeraete, ...e } = neu.einstellungen ?? {};
    // Kurzzeitig gab es eine eigene Liste nur für das Aufwärmen
    neu.einstellungen = aufwaermGeraete && !e.geraete ? { ...e, geraete: ['kurzhantel', 'bank', ...aufwaermGeraete] } : e;
    return { ...basis, ...neu, einstellungen: { ...basis.einstellungen, ...neu.einstellungen, stangen: { ...basis.einstellungen.stangen, ...neu.einstellungen.stangen } } };
  } catch {
    // Unlesbare Daten nicht verlieren: Kopie behalten, bevor neu begonnen wird.
    ablage.setItem(`${schluessel}.defekt.${Date.now()}`, roh);
    return null;
  }
}

export function laden(ablage = localStorage) {
  const daten = lies(ablage, SCHLUESSEL, 2);
  if (daten) return daten;
  const alte = lies(ablage, ALT, 1);
  if (alte) {
    // Gleich festhalten. Klappt es nicht, wird beim nächsten Start nochmals übernommen.
    try { speichern(alte, ablage); } catch { /* aendere() meldet einen vollen Speicher */ }
    return alte;
  }
  return leer();
}

// Wirft einen Fehler, wenn das Gerät nicht speichern kann. basis.js zeigt ihn an.
export function speichern(daten, ablage = localStorage) {
  ablage.setItem(SCHLUESSEL, JSON.stringify(daten));
}
