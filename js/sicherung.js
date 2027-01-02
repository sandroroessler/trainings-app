// Sicherung als Notiz in Obsidian: ein Tipp, mit Datum und Uhrzeit im Namen.
// Eine Web-App läuft auf dem iPhone nicht im Hintergrund. Darum erinnert die Startseite, statt selbst zu sichern.
import * as p from './protokoll.js';
import { $, neu, aendere, melde, zustand, heute, imBeispiel } from './basis.js';
import { onlineStand, fehlerText } from './online.js';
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

// Ein Link, der nicht auf der Seite steht, wird nicht überall geöffnet. Darum kurz einsetzen.
export function oeffneApp(adresse) {
  const link = neu('a', { href: adresse, hidden: true });
  document.body.append(link);
  link.click();
  link.remove();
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
  // Ob die Notiz da ist, weiss nur der Mensch. Darum nach der Rückkehr fragen, sonst wiegt man sich in falscher Sicherheit.
  let war = false;
  const zurueck = () => {
    if (document.hidden) { war = true; return; }
    if (!war) return;
    document.removeEventListener('visibilitychange', zurueck);
    setTimeout(() => {
      if (confirm('Ist in Obsidian die neue Notiz «Stemmo Sicherung» erschienen?')) {
        if (aendere((d) => { d.einstellungen.letzteSicherung = jetzt.toISOString(); })) melde('Sicherung bestätigt');
      } else melde('Nicht gesichert. Teste in den Einstellungen unter «Obsidian-Ziel» die Verbindung.');
    }, 300);
  };
  document.addEventListener('visibilitychange', zurueck);
  setTimeout(() => { if (!war) document.removeEventListener('visibilitychange', zurueck); }, 30000);
  oeffneApp(p.sicherungsAdresse(einstellungen, lang ? null : text, jetzt));
}

export const letzteSicherung = () => {
  const { letzteSicherung: zeit } = zustand.daten.einstellungen;
  if (!zeit) return 'Noch keine Sicherung in Obsidian.';
  const d = new Date(zeit);
  return `Zuletzt in Obsidian gesichert: ${p.tagText(p.lokalesDatum(d), heute())}, ${p.uhrzeit(d)}.`;
};

export function zeigeErinnerung() {
  const { daten } = zustand;
  // Läuft die Online-Sicherung, braucht es keine Erinnerung. Stockt sie, schon.
  const online = onlineStand();
  if (online) {
    const stockt = online.offen && !daten.training && (Boolean(online.fehler) && online.fehler !== 'netz' || (online.zuletzt && Date.now() - Date.parse(online.zuletzt) > 3 * 86400e3));
    $('start-sicherung').hidden = !stockt;
    if (stockt) $('start-sicherung').replaceChildren(neu('p', {}, neu('strong', {}, 'Online-Sicherung stockt'), neu('small', {}, fehlerText(online.fehler))), neu('a', { class: 'zweit', href: '#/mehr' }, 'Ansehen'));
    return;
  }
  const faellig = nachObsidian() && !daten.training && (daten.saetze.length > 0 || daten.essen.length > 0) && p.sicherungFaellig(daten.einstellungen);
  $('start-sicherung').hidden = !faellig;
  if (!faellig) return;
  bereiteVor();
  $('start-sicherung').replaceChildren(neu('p', {}, neu('strong', {}, 'Zeit für die Sicherung'), neu('small', {}, letzteSicherung())), neu('button', { class: 'zweit', onclick: sichere }, 'Sichern'));
}
