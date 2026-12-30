// Speichert alles nur auf diesem Gerät (localStorage). Es gibt keinen Server.
const SCHLUESSEL = 'trainings-app.daten';

const leer = () => ({
  version: 1,
  saetze: [],
  plaene: [],
  training: null, // laufendes Training: { name, uebungen, stelle, datum }
  einstellungen: { vault: '', notiz: '', pauseSekunden: 90 },
  wartetAufBestaetigung: [],
});

export function laden(ablage = localStorage) {
  const roh = ablage.getItem(SCHLUESSEL);
  if (roh === null) return leer();
  try {
    const daten = JSON.parse(roh);
    if (daten?.version !== 1 || !Array.isArray(daten.saetze)) throw new Error('Unbekanntes Format');
    const basis = leer();
    return { ...basis, ...daten, einstellungen: { ...basis.einstellungen, ...daten.einstellungen } };
  } catch {
    // Unlesbare Daten nicht verlieren: Kopie behalten, bevor neu begonnen wird.
    ablage.setItem(`${SCHLUESSEL}.defekt.${Date.now()}`, roh);
    return leer();
  }
}

// Wirft einen Fehler, wenn das Gerät nicht speichern kann. app.js zeigt ihn an.
export function speichern(daten, ablage = localStorage) {
  ablage.setItem(SCHLUESSEL, JSON.stringify(daten));
}
