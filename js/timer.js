// Timer für Pausen und Aufwärmübungen. Er rechnet mit der Uhrzeit, darum stimmt er auch, wenn die App kurz im Hintergrund war.
import { $, zustand } from './basis.js';

let ende = 0;
let lauf = {}; // { text, halbzeit?, fertigText, fertigZeit, fertig?, abbruch? }
let takt;
let ton;
let wach;

// iPhones erlauben Töne nur, wenn sie bei einem Fingertipp vorbereitet wurden.
function bereiteTonVor() {
  try {
    ton ??= new AudioContext();
    ton.resume();
  } catch { /* ohne Ton geht es auch */ }
}

function pieps() {
  if (ton?.state !== 'running') return;
  for (const [start, hoehe] of [[0, 660], [0.22, 660], [0.44, 880]]) {
    const o = ton.createOscillator();
    const laut = ton.createGain();
    o.frequency.value = hoehe;
    laut.gain.setValueAtTime(0.25, ton.currentTime + start);
    laut.gain.exponentialRampToValueAtTime(0.001, ton.currentTime + start + 0.18);
    o.connect(laut).connect(ton.destination);
    o.start(ton.currentTime + start);
    o.stop(ton.currentTime + start + 0.2);
  }
}

const zeit = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

function zeige() {
  const rest = Math.ceil((ende - Date.now()) / 1000);
  if (rest > 0) {
    $('timer-zeit').textContent = zeit(rest);
    if (lauf.halbzeit && Date.now() >= lauf.mitte) {
      $('timer-text').textContent = `${lauf.text}: ${lauf.halbzeit}`;
      $('timer-ansage').textContent = lauf.halbzeit;
      lauf.halbzeit = null;
      pieps();
    }
    return;
  }
  // Nach langer Zeit im Hintergrund nicht mehr nachträglich piepsen
  if (rest > -3) pieps();
  beende();
  $('timer').classList.add('fertig');
  $('timer').hidden = false;
  $('timer-text').textContent = lauf.fertigText;
  $('timer-zeit').textContent = lauf.fertigZeit;
  $('timer-ansage').textContent = `${lauf.fertigText}. ${lauf.fertigZeit}`;
  takt = setTimeout(verstecke, 6000);
  lauf.fertig?.();
}

function beende() {
  clearInterval(takt);
  clearTimeout(takt);
  wach?.release().catch(() => {});
  wach = null;
}

function verstecke() {
  beende();
  $('timer').hidden = true;
}

// Beendet, was gerade läuft, ohne dessen «abbruch» aufzurufen
export function stoppeUhr() {
  ende = 0;
  verstecke();
}

export function starteUhr({ sekunden, ...neu }) {
  const vorher = ende > Date.now() ? lauf : null;
  beende();
  bereiteTonVor();
  ende = Date.now() + sekunden * 1000;
  lauf = { ...neu, mitte: Date.now() + sekunden * 500 };
  vorher?.abbruch?.();
  $('timer').classList.remove('fertig');
  $('timer').hidden = false;
  $('timer-text').textContent = lauf.text;
  $('timer-ansage').textContent = '';
  zeige();
  takt = setInterval(zeige, 250);
  // Bildschirm anlassen, solange die Zeit läuft, falls das Gerät es kann
  navigator.wakeLock?.request('screen').then((w) => { if (ende > Date.now()) wach = w; else w.release(); }).catch(() => {});
}

// Ohne Angabe gilt die Pause aus den Einstellungen
export function startePause(sekunden = zustand.daten.einstellungen.pauseSekunden) {
  if (sekunden) starteUhr({ sekunden, text: 'Pause', fertigText: 'Pause vorbei', fertigZeit: 'Weiter geht’s' });
}

export function richteTimerEin() {
  $('timer-plus').addEventListener('click', () => { if (ende > Date.now()) { ende += 30000; zeige(); } });
  $('timer-ende').addEventListener('click', () => {
    const { abbruch } = ende > Date.now() ? lauf : {};
    stoppeUhr();
    abbruch?.();
  });
}
