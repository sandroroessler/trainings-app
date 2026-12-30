// Start der App und Wechsel zwischen den Ansichten
import { $, aendere, melde, zustand } from './basis.js';
import { schliesseAb } from './modell.js';
import { zeigeListe, zeigeUebung, zeigeSaetze, verlasseUebung, richteUebungEin } from './uebungen.js';
import { zeigeWorkouts, zeigeWorkout, neuesWorkout } from './workouts.js';
import { zeigeTraining, zeigeBericht, richteTrainingEin, haltWach } from './training.js';
import { zeigeAnalyse } from './analyse.js';
import { zeigeVerlauf, richteVerlaufEin } from './verlauf.js';
import { zeigeMehr, richteMehrEin, richteOfflineEin } from './mehr.js';
import { baueKatalog } from './katalog.js';
import { richteEigeneEin } from './eigene.js';
import { richteTimerEin } from './timer.js';
import { zeigeKoerper, richteKoerperEin } from './koerper.js';

// Adresse #/uebung/kniebeuge … → Ansicht «uebung» mit Kennung
const ANSICHTEN = {
  workouts: { zeige: zeigeWorkouts, reiter: 'workouts' },
  workout: { zeige: zeigeWorkout, reiter: 'workouts' },
  training: { zeige: zeigeTraining, reiter: 'workouts' },
  bericht: { zeige: zeigeBericht, reiter: 'verlauf' },
  uebungen: { zeige: zeigeListe, reiter: 'uebungen' },
  uebung: { zeige: zeigeUebung, reiter: 'uebungen' },
  verlauf: { zeige: zeigeVerlauf, reiter: 'verlauf' },
  analyse: { zeige: zeigeAnalyse, reiter: 'analyse' },
  mehr: { zeige: zeigeMehr, reiter: 'mehr' },
  koerper: { zeige: zeigeKoerper, reiter: 'mehr' },
};
let aktuell = {};
const rollstand = {};

function wechsle(erstes = false) {
  const [, name = 'workouts', id] = location.hash.split('/').map(decodeURIComponent);
  const ansicht = Object.hasOwn(ANSICHTEN, name) ? name : 'workouts';
  if (aktuell.ansicht) rollstand[aktuell.ansicht] = scrollY;
  if (ansicht !== 'uebung') verlasseUebung();
  haltWach(Boolean(zustand.daten.training));
  for (const d of document.querySelectorAll('dialog[open]')) d.close();
  for (const e of document.querySelectorAll('[data-ansicht]')) e.hidden = e.dataset.ansicht !== ansicht;
  if (ANSICHTEN[ansicht].zeige(id) === false) {
    location.replace(`#/${{ uebung: 'uebungen', bericht: 'verlauf' }[ansicht] ?? 'workouts'}`);
    return;
  }
  aktuell = { ansicht, id };
  for (const a of document.querySelectorAll('#reiter a')) {
    if (a.dataset.reiter === ANSICHTEN[ansicht].reiter) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  }
  // In Listen dort weitermachen, wo man war. Alles andere beginnt oben.
  scrollTo(0, ['uebungen', 'training'].includes(ansicht) ? rollstand[ansicht] ?? 0 : 0);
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
    Object.assign(zustand, { uebungen: baueKatalog(grund.uebungen, katalog, warm.uebungen, ablaeufe), vorlagen: grund.vorlagen, aufwaermen: warm.uebungen });
  } catch {
    $('ladefehler').hidden = false;
    return;
  }
  // Ein vergessenes Training nach 12 Stunden abschliessen. Eingetragene Sätze bleiben erhalten.
  const { training } = zustand.daten;
  if (training && Date.now() - Date.parse(training.start) > 12 * 3600e3) aendere((d) => { schliesseAb(d); });
  $('neues-workout').addEventListener('click', neuesWorkout);
  $('auswahl-zu').addEventListener('click', () => $('auswahl').close());
  richteTrainingEin();
  richteUebungEin();
  richteVerlaufEin();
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
