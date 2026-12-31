// Start der App und Wechsel zwischen den Ansichten
import { $, aendere, melde, zustand, faerbeLeiste, uebungMit, imBeispiel, nurBeispiel, wechsleBeispiel } from './basis.js';
import { schliesseAb } from './modell.js';
import { zeigeListe, zeigeUebung, zeigeSaetze, verlasseUebung, richteUebungEin } from './uebungen.js';
import { zeigeWorkouts, zeigeWorkout, neuesWorkout } from './workouts.js';
import { zeigeTraining, zeigeBericht, richteTrainingEin, haltWach } from './training.js';
import { ANFANG } from './uebernahme.js';
import { beispielDaten } from './beispiel.js';
import { zeigeStart, richteStartEin } from './start.js';
import { zeigeVerlauf, richteVerlaufEin } from './verlauf.js';
import { zeigeMehr, richteMehrEin, richteOfflineEin, uebernimmLink } from './mehr.js';
import { richtePlanenEin } from './planen.js';
import { baueKatalog } from './katalog.js';
import { richteEigeneEin } from './eigene.js';
import { richteTimerEin } from './timer.js';
import { zeigeEssen, richteEssenEin } from './essen.js';
import { beginneAuftakt } from './auftakt.js';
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
  essen: { zeige: zeigeEssen, reiter: 'essen' },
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
  scrollTo(0, ['uebungen', 'training', 'verlauf', 'essen'].includes(ansicht) ? rollstand[ansicht] ?? 0 : 0);
  if (!erstes) document.querySelector(`[data-ansicht="${ansicht}"] h1`).focus({ preventScroll: true });
}

// Beim Neuzeichnen verschwindet der eben benutzte Knopf. Darum merken, wo er stand, und dort weitermachen.
// Sonst beginnen VoiceOver und Tastatur nach jedem abgehakten Satz wieder ganz oben.
const BEDIENBAR = 'button, a[href], summary';
function mitFokus(zeichne) {
  const alt = document.activeElement;
  const wurzel = alt?.matches(BEDIENBAR) && alt.closest('[data-ansicht]');
  const weg = [];
  if (wurzel) for (let e = alt; e !== wurzel; e = e.parentElement) weg.unshift([...e.parentElement.children].indexOf(e));
  zeichne();
  if (!wurzel || alt.isConnected || document.querySelector('dialog[open]')) return;
  // Gibt es die Stelle nicht mehr, zählt die nächstliegende
  let ziel = wurzel;
  for (const i of weg) ziel = ziel.children[i] ?? ziel.lastElementChild ?? ziel;
  if (!ziel.matches(BEDIENBAR)) ziel = ziel.querySelector(BEDIENBAR) ?? ziel.closest('article, section')?.querySelector(BEDIENBAR);
  ziel?.focus({ preventScroll: true });
  if (ziel && document.activeElement !== ziel) ziel.closest('details')?.querySelector('summary').focus({ preventScroll: true }); // zugeklappt
}
function richteFokusEin() {
  // Auf dem iPhone bekommt ein angetippter Knopf von sich aus keinen Fokus. Eine offene Tastatur bleibt offen.
  document.addEventListener('click', (e) => {
    const knopf = e.target.closest('main button');
    if (knopf && document.activeElement === document.body) knopf.focus({ preventScroll: true });
  }, true);
  // Der Rahmen um den Knopf hilft nur an der Tastatur
  addEventListener('pointerdown', () => { document.documentElement.dataset.finger = ''; }, true);
  addEventListener('keydown', () => { delete document.documentElement.dataset.finger; }, true);
}

const auftakt = beginneAuftakt();

let danach = null; // was erst nach dem Auftakt kommen soll

async function start() {
  try {
    const lade = async (datei) => {
      const antwort = await fetch(`data/${datei}.json`);
      if (!antwort.ok) throw new Error(String(antwort.status));
      await auftakt.oben;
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
    if (nurBeispiel) {
      for (const id of ['beispiel-ende', 'beispiel-knopf']) $(id).hidden = true;
      document.querySelector('#beispiel-bereich .hinweis').textContent = 'Diese Adresse zeigt immer nur erfundene Trainings. Nichts wird gespeichert.';
    }
    let weg = 0;
    document.addEventListener('visibilitychange', () => {
      if (nurBeispiel) return;
      if (document.hidden) weg = Date.now();
      else if (Date.now() - weg > 10 * 60e3 && !eigeneSaetze()) wechsleBeispiel(false);
    });
  }
  // Aus einem Link, während die App schon offen ist
  addEventListener('hashchange', () => { if (location.hash === '#/beispiel' || location.hash.startsWith(ANFANG)) location.reload(); });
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
  richteEssenEin();
  richteFokusEin();
  const frische = () => {
    if (aktuell.ansicht === 'uebung') mitFokus(zeigeSaetze);
    else if (aktuell.ansicht !== 'mehr') mitFokus(() => ANSICHTEN[aktuell.ansicht].zeige(aktuell.id));
  };
  document.addEventListener('daten-geaendert', frische);
  document.addEventListener('design-geaendert', frische);
  document.addEventListener('visibilitychange', () => { haltWach(Boolean(zustand.daten.training)); if (!document.hidden) frische(); });
  addEventListener('hashchange', () => wechsle());
  history.scrollRestoration = 'manual';
  // Persönlicher Link: erst die Startseite zeigen, dann nachfragen
  const link = location.hash.startsWith(ANFANG) ? location.hash : null;
  if (link) history.replaceState(null, '', '#/start');
  wechsle(true);
  richteOfflineEin();
  if (link) danach = () => uebernimmLink(link);
}

start().catch((fehler) => { console.error(fehler); melde('Etwas ist schiefgelaufen. Öffne die App nochmals.'); }).finally(auftakt.beende).then(() => danach?.());
