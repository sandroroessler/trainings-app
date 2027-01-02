// Automatische Online-Sicherung in einen eigenen, privaten GitHub-Speicher.
// Nach jeder Änderung lädt die App kurz darauf die Sicherung des Tages hoch, beim Verlassen schickt sie den Rest.
// Der Schlüssel liegt getrennt von den Einträgen. So kommt er nie in eine Sicherung.
import * as p from './protokoll.js';
import { zustand, imBeispiel } from './basis.js';
import { ANFANG, packe, alsBase64 } from './uebernahme.js';

const ABLAGE = 'trainings-app.online';
const SPEICHER = 'stemmo-sicherung';
const ORDNER = 'Sicherungen';
const WARTEN = 5000; // nach der letzten Änderung
const ABSTAND = 60000; // höchstens einmal pro Minute, sonst gibt es im Training für jeden Satz eine Fassung
const GRENZE_BEIM_VERLASSEN = 60000; // mehr nimmt der Browser beim Verlassen nicht mit

const lies = () => { try { return JSON.parse(localStorage.getItem(ABLAGE)); } catch { return null; } };
const merke = (neu) => {
  const alt = lies();
  if (!alt) return; // inzwischen getrennt
  localStorage.setItem(ABLAGE, JSON.stringify({ ...alt, ...neu }));
  document.dispatchEvent(new Event('online-geaendert'));
};
export const onlineStand = () => (imBeispiel ? null : lies());

const FEHLER = {
  schluessel: 'GitHub nimmt den Schlüssel nicht an. Er ist falsch oder abgelaufen. Erstelle dort einen neuen und verbinde neu.',
  speicher: `Der Speicher «${SPEICHER}» fehlt, oder der Schlüssel gilt nicht für ihn.`,
  offen: `Der Speicher «${SPEICHER}» ist öffentlich. Stell ihn bei GitHub auf privat, vorher lädt die App nichts hoch.`,
  netz: 'Keine Verbindung. Die Sicherung wird nachgeholt.',
};
export const fehlerText = (art) => FEHLER[art] ?? FEHLER.netz;
class Panne extends Error { constructor(art) { super(art); this.art = art; } }

async function frage(pfad, schluessel, { art = 'vnd.github+json', ...mehr } = {}) {
  let antwort;
  try {
    antwort = await fetch(`https://api.github.com${pfad}`, { cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer', ...mehr, headers: { Accept: `application/${art}`, Authorization: `Bearer ${schluessel}`, 'X-GitHub-Api-Version': '2022-11-28' } });
  } catch { throw new Panne('netz'); }
  if (antwort.status === 401) throw new Panne('schluessel');
  return antwort;
}
const inhalt = (konto, pfad) => `/repos/${konto}/${SPEICHER}/contents/${pfad.split('/').map(encodeURIComponent).join('/')}`;

// Prüft Schlüssel und Speicher, bevor etwas gespeichert oder gesendet wird
export async function verbinde(schluessel) {
  const wer = await frage('/user', schluessel);
  if (!wer.ok) throw new Panne('schluessel');
  const konto = (await wer.json()).login;
  const antwort = await frage(`/repos/${konto}/${SPEICHER}`, schluessel);
  if (!antwort.ok) throw new Panne(antwort.status >= 500 ? 'netz' : 'speicher');
  const speicher = await antwort.json();
  if (speicher.private !== true) throw new Panne('offen');
  if (speicher.permissions?.push === false) throw new Panne('speicher');
  localStorage.setItem(ABLAGE, JSON.stringify({ schluessel, konto, offen: true, zuletzt: null, fehler: null, datei: null }));
  document.dispatchEvent(new Event('online-geaendert'));
}
export function trenne() {
  clearTimeout(uhr);
  localStorage.removeItem(ABLAGE);
  document.dispatchEvent(new Event('online-geaendert'));
}

// Die neuste Sicherung als Text, oder null, wenn noch keine da ist
export async function holeNeuste() {
  const { schluessel, konto } = lies();
  const liste = await frage(inhalt(konto, ORDNER), schluessel);
  if (liste.status === 404) return null;
  if (!liste.ok) throw new Panne('speicher');
  const name = (await liste.json()).map((x) => x.name).filter((n) => /^Stemmo Sicherung \d{4}-\d{2}-\d{2}\.md$/.test(n)).sort().at(-1);
  if (!name) return null;
  const datei = await frage(inhalt(konto, `${ORDNER}/${name}`), schluessel, { art: 'vnd.github.raw+json' });
  if (!datei.ok) throw new Panne('speicher');
  return datei.text();
}

// ---------- Hochladen

const leer = ({ saetze, essen, koerper, trainings }) => !saetze.length && !essen.length && !koerper.length && !trainings.length;
let bereit = null; // { von, text, pfad, zeit }, schon gepackt fürs Verlassen
async function packeEin() {
  const von = zustand.daten;
  if (bereit?.von === von && bereit.pfad.endsWith(`${p.lokalesDatum()}.md`)) return bereit;
  const zeit = new Date();
  const text = p.sicherungsText(von, `${location.origin}${location.pathname}${ANFANG}${await packe(von)}`, zeit);
  bereit = { von, zeit, pfad: `${ORDNER}/Stemmo Sicherung ${p.lokalesDatum(zeit)}.md`, text: alsBase64(new TextEncoder().encode(text)) };
  return bereit;
}

const schicke = ({ konto, schluessel }, paket, sha, verlassen) => {
  const body = JSON.stringify({ message: `Sicherung ${p.lokalesDatum(paket.zeit)} ${p.uhrzeit(paket.zeit)}`, content: paket.text, ...(sha && { sha }) });
  return frage(inhalt(konto, paket.pfad), schluessel, { method: 'PUT', body, keepalive: verlassen && body.length < GRENZE_BEIM_VERLASSEN });
};

let uhr;
let laeuft = false;
let begonnen = 0;

export async function ladeHoch({ verlassen = false } = {}) {
  const o = onlineStand();
  if (!o || !o.offen || laeuft || leer(zustand.daten)) return;
  clearTimeout(uhr);
  laeuft = true;
  begonnen = Date.now();
  try {
    // Beim Verlassen zählt jeder Augenblick. Ist schon gepackt, geht die Anfrage sofort hinaus.
    const paket = bereit?.von === zustand.daten ? bereit : await packeEin();
    let sha = o.datei?.pfad === paket.pfad ? o.datei.sha : undefined;
    const schau = async () => { const da = await frage(inhalt(o.konto, paket.pfad), o.schluessel); return da.ok ? (await da.json()).sha : undefined; };
    if (!sha && !verlassen) sha = await schau();
    let antwort = await schicke(o, paket, sha, verlassen);
    if (antwort.status === 409 || antwort.status === 422) antwort = await schicke(o, paket, await schau(), verlassen); // anderswo geändert
    if (!antwort.ok) throw new Panne([403, 404].includes(antwort.status) ? 'speicher' : 'netz');
    merke({ offen: zustand.daten !== paket.von, zuletzt: paket.zeit.toISOString(), fehler: null, datei: { pfad: paket.pfad, sha: (await antwort.json()).content.sha } });
  } catch (fehler) {
    merke({ fehler: fehler.art ?? 'netz' });
    if (!fehler.art) console.error(fehler);
  } finally {
    laeuft = false;
    if (lies()?.offen && !lies().fehler) plane();
  }
}
function plane() {
  clearTimeout(uhr);
  uhr = setTimeout(() => ladeHoch(), Math.max(WARTEN, begonnen + ABSTAND - Date.now()));
}

export function richteOnlineEin() {
  if (imBeispiel) return;
  document.addEventListener('daten-gespeichert', () => {
    const o = lies();
    if (!o) return;
    if (!o.offen) merke({ offen: true });
    plane();
    setTimeout(() => packeEin().catch(() => {}), 800);
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) ladeHoch({ verlassen: true }); else if (lies()?.offen) plane(); });
  addEventListener('online', () => { if (lies()?.offen) plane(); });
  if (lies()?.offen) plane();
}
