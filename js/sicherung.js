// Sicherung als Notiz in Obsidian: ein Tipp, mit Datum und Uhrzeit im Namen.
// Eine Web-App läuft auf dem iPhone nicht im Hintergrund. Darum erinnert die Startseite, statt selbst zu sichern.
import * as p from './protokoll.js';
import { $, neu, aendere, melde, zustand, heute, imBeispiel } from './basis.js';
import { ANFANG, packe } from './uebernahme.js';

const LANG = 30000; // Längere Notizen gehen über die Zwischenablage, sonst wird die Adresse zu lang

export const nachObsidian = () => Boolean(zustand.daten.einstellungen.vault) && !imBeispiel;

// Schon vor dem Antippen packen. Das iPhone erlaubt Zwischenablage und App-Wechsel nur unmittelbar danach.
let bereit = null;
export async function bereiteVor() {
  if (!nachObsidian() || bereit?.von === zustand.daten) return;
  const von = zustand.daten;
  try {
    const link = `${location.origin}${location.pathname}${ANFANG}${await packe(von)}`;
    if (von === zustand.daten) bereit = { von, link };
  } catch (fehler) { console.error(fehler); }
}

export async function sichere() {
  if (bereit?.von !== zustand.daten) { bereiteVor(); melde('Wird vorbereitet. Tippe gleich nochmals.'); return; }
  const jetzt = new Date();
  const { einstellungen } = zustand.daten;
  const text = p.sicherungsText(zustand.daten, bereit.link, jetzt);
  const lang = text.length > LANG;
  if (lang) {
    try { await navigator.clipboard.writeText(text); } catch { melde('Kopieren hat nicht geklappt. Nimm «Als Datei sichern».'); return; }
  }
  // Erst wenn das iPhone wirklich zu Obsidian wechselt, gilt es als gesichert
  const gewechselt = () => {
    if (!document.hidden) return;
    document.removeEventListener('visibilitychange', gewechselt);
    aendere((d) => { d.einstellungen.letzteSicherung = jetzt.toISOString(); });
  };
  document.addEventListener('visibilitychange', gewechselt);
  setTimeout(() => document.removeEventListener('visibilitychange', gewechselt), 30000);
  neu('a', { href: p.sicherungsAdresse(einstellungen, lang ? null : text, jetzt) }).click();
}

export const letzteSicherung = () => {
  const { letzteSicherung: zeit } = zustand.daten.einstellungen;
  if (!zeit) return 'Noch keine Sicherung in Obsidian.';
  const d = new Date(zeit);
  return `Zuletzt nach Obsidian geschickt: ${p.tagText(p.lokalesDatum(d), heute())}, ${p.uhrzeit(d)}.`;
};

export function zeigeErinnerung() {
  const { daten } = zustand;
  const faellig = nachObsidian() && !daten.training && (daten.saetze.length > 0 || daten.essen.length > 0) && p.sicherungFaellig(daten.einstellungen);
  $('start-sicherung').hidden = !faellig;
  if (!faellig) return;
  bereiteVor();
  $('start-sicherung').replaceChildren(neu('p', {}, neu('strong', {}, 'Zeit für die Sicherung'), neu('small', {}, letzteSicherung())), neu('button', { class: 'zweit', onclick: sichere }, 'Sichern'));
}
