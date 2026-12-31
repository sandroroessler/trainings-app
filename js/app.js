// Start der App und Wechsel zwischen den Ansichten
import { $, aendere, melde, zustand, faerbeLeiste, uebungMit, imBeispiel, wechsleBeispiel } from './basis.js';
import { schliesseAb } from './modell.js';
import { zeigeListe, zeigeUebung, zeigeSaetze, verlasseUebung, richteUebungEin } from './uebungen.js';
import { zeigeWorkouts, zeigeWorkout, neuesWorkout } from './workouts.js';
import { zeigeTraining, zeigeBericht, richteTrainingEin, haltWach } from './training.js';
import { beispielDaten } from './beispiel.js';
import { zeigeStart, richteStartEin } from './start.js';
import { zeigeVerlauf, richteVerlaufEin } from './verlauf.js';
import { zeigeMehr, richteMehrEin, richteOfflineEin } from './mehr.js';
import { richtePlanenEin } from './planen.js';
import { baueKatalog } from './katalog.js';
import { richteEigeneEin } from './eigene.js';
import { richteTimerEin } from './timer.js';
import { zeigeKoerper, richteKoerperEin } from './koerper.js';

// Adresse #/uebung/kniebeuge … → Ansicht «uebung» mit Kennung
const ANSICHTEN = {
  start: { zeige: zeigeStart, reiter: 'start' },
  workouts: { zeige: zeigeWorkouts, reiter: 'workouts' },
  workout: { zeige: zeigeWorkout, reiter: 'workouts' },
  training: { zeige: zeigeTraining, reiter: 'workouts' },
  bericht: { zeige: zeigeBericht, reiter: 'verlauf' },
  uebungen: { zeige: zeigeListe, reiter: 'uebungen' },
  uebung: { zeige: zeigeUebung, reiter: 'uebungen' },
  verlauf: { zeige: zeigeVerlauf, reiter: 'verlauf' },
  mehr: { zeige: zeigeMehr, reiter: 'start' },
  koerper: { zeige: zeigeKoerper, reiter: 'start' },
};
let aktuell = {};
const rollstand = {};

function wechsle(erstes = false) {
  const [, gewuenscht = 'start', id] = location.hash.split('/').map(decodeURIComponent);
  const name = gewuenscht === 'analyse' ? 'verlauf' : gewuenscht; // Die Analyse gehört jetzt zum Verlauf
  const ansicht = Object.hasOwn(ANSICHTEN, name) ? name : 'start';
  if (aktuell.ansicht) rollstand[aktuell.ansicht] = scrollY;
  if (ansicht !== 'uebung') verlasseUebung();
  haltWach(Boolean(zustand.daten.training));
  for (const d of document.querySelectorAll('dialog[open]')) d.close();
  for (const e of document.querySelectorAll('[data-ansicht]')) e.hidden = e.dataset.ansicht !== ansicht;
  document.body.dataset.seite = ansicht;
  faerbeLeiste();
  if (ANSICHTEN[ansicht].zeige(id) === false) {
    location.replace(`#/${{ uebung: 'uebungen', bericht: 'verlauf', workout: 'workouts' }[ansicht] ?? 'start'}`);
    return;
  }
  aktuell = { ansicht, id };
  for (const a of document.querySelectorAll('#reiter a')) {
    if (a.dataset.reiter === ANSICHTEN[ansicht].reiter) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  }
  // In Listen dort weitermachen, wo man war. Alles andere beginnt oben.
  scrollTo(0, ['uebungen', 'training', 'verlauf'].includes(ansicht) ? rollstand[ansicht] ?? 0 : 0);
  if (!erstes) document.querySelector(`[data-ansicht="${ansicht}"] h1`).focus({ preventScroll: true });
}

async function start() {
  try {
    const lade = async (datei) => {
      const antwort = await fetch(`data/${datei}.json`);
      if (!antwort.ok) throw new Error(String(antwort.status));
      return antwort.json();
    };
    const [grund, katalog, warm, ablaeufe] = await Promise.all(['uebungen', 'katalog', 'aufwaermen', 'ablaeufe'].map(lade));
    Object.assign(zustand, { uebungen: baueKatalog(grund.uebungen, katalog, warm.uebungen, ablaeufe), aufwaermen: warm.uebungen });
  } catch {
    $('ladefehler').hidden = false;
    return;
  }
  if (imBeispiel) {
    zustand.daten = beispielDaten(uebungMit, zustand.daten.einstellungen);
    document.body.dataset.beispiel = '';
    $('beispiel').hidden = false;
    // Wer das Beispiel vergisst und darin trainiert, soll seine Sätze nicht unbemerkt verlieren
    const eigeneSaetze = () => zustand.daten.saetze.some((s) => !s.id.startsWith('beispiel-'));
    const beende = () => { if (!eigeneSaetze() || confirm('Du hast im Beispiel Sätze eingetragen. Beim Beenden gehen sie verloren. Trotzdem beenden?')) wechsleBeispiel(false); };
    for (const id of ['beispiel-ende', 'beispiel-knopf']) $(id).addEventListener('click', beende);
    $('beispiel-knopf').textContent = 'Beispiel beenden';
    let weg = 0;
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) weg = Date.now();
      else if (Date.now() - weg > 10 * 60e3 && !eigeneSaetze()) wechsleBeispiel(false);
    });
  }
  // Aus einem Link, während die App schon offen ist
  addEventListener('hashchange', () => { if (location.hash === '#/beispiel') location.reload(); });
  // Ein vergessenes Training nach 12 Stunden abschliessen. Eingetragene Sätze bleiben erhalten.
  const { training } = zustand.daten;
  if (training && Date.now() - Date.parse(training.start) > 12 * 3600e3) aendere((d) => { schliesseAb(d); });
  $('neues-workout').addEventListener('click', neuesWorkout);
  $('auswahl-zu').addEventListener('click', () => $('auswahl').close());
  richteStartEin();
  richteTrainingEin();
  richteUebungEin();
  richteVerlaufEin();
  richtePlanenEin();
  richteMehrEin();
  richteTimerEin();
  richteKoerperEin();
  richteEigeneEin();
  const frische = () => {
    if (aktuell.ansicht === 'uebung') zeigeSaetze();
    else if (aktuell.ansicht !== 'mehr') ANSICHTEN[aktuell.ansicht].zeige(aktuell.id);
  };
  document.addEventListener('daten-geaendert', frische);
  document.addEventListener('visibilitychange', () => { haltWach(Boolean(zustand.daten.training)); if (!document.hidden) frische(); });
  addEventListener('hashchange', () => wechsle());
  history.scrollRestoration = 'manual';
  wechsle(true);
  richteOfflineEin();
}

start().catch((fehler) => { console.error(fehler); melde('Etwas ist schiefgelaufen. Öffne die App nochmals.'); });
