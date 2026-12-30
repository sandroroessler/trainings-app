// Start der App, Hauptmenü und Wechsel zwischen den Ansichten
import * as p from './protokoll.js';
import { $, neu, melde, zustand, heute, uebungMit } from './basis.js';
import { zeigeListe, zeigeUebung, zeigeSaetze, verlasseUebung, richteUebungEin, starteTraining, beendeTraining } from './uebungen.js';
import { zeigePlaene, zeigePlan, neuerPlan } from './plaene.js';
import { zeigeVerlauf, richteVerlaufEin } from './verlauf.js';
import { zeigeMehr, richteMehrEin, richteOfflineEin } from './mehr.js';
import { richteTimerEin } from './timer.js';

function zeigeStart() {
  const { saetze, plaene, training } = zustand.daten;
  const montag = p.wochenbeginn(heute());
  const woche = saetze.filter((s) => s.datum >= montag && s.datum <= heute());
  const tage = new Set(woche.map((s) => s.datum)).size;
  $('start-woche').textContent = tage ? `Diese Woche: ${tage === 1 ? '1 Training' : `${tage} Trainings`}, ${woche.length === 1 ? '1 Satz' : `${woche.length} Sätze`}` : 'Diese Woche noch kein Training';

  const block = $('start-training');
  if (training) {
    const u = uebungMit(training.uebungen[training.stelle].uebungId);
    block.replaceChildren(neu('h2', {}, training.name), neu('p', {}, `Übung ${training.stelle + 1} von ${training.uebungen.length}: ${u.name}`),
      neu('div', { class: 'reihe' }, neu('a', { class: 'knopf betont', href: `#/uebung/${u.id}` }, 'Training fortsetzen'), neu('button', { onclick: beendeTraining }, 'Beenden')));
  } else if (plaene.length) {
    block.replaceChildren(neu('h2', {}, 'Training starten'), ...plaene.map((plan) => neu('button', { class: 'plan-start', onclick: () => starteTraining(plan) },
      neu('strong', {}, plan.name), neu('small', {}, plan.uebungen.length === 1 ? '1 Übung' : `${plan.uebungen.length} Übungen`))));
  } else {
    block.replaceChildren(neu('h2', {}, 'Dein erster Trainingsplan'), neu('p', {}, 'Stelle Übungen und Sätze selbst zusammen oder übernimm einen fertigen Vorschlag.'),
      neu('div', { class: 'reihe' }, neu('button', { class: 'betont', onclick: neuerPlan }, 'Plan erstellen'), neu('a', { class: 'knopf', href: '#/plaene' }, 'Vorschläge')));
  }
  $('menue-uebungen').textContent = `${zustand.uebungen.length} Bewegungen in 3D`;
  $('menue-plaene').textContent = plaene.length ? (plaene.length === 1 ? '1 Plan' : `${plaene.length} Pläne`) : 'Selbst zusammenstellen';
}

// Adresse #/uebung/kniebeuge … → Ansicht «uebung» mit Kennung
const ANSICHTEN = {
  start: { zeige: zeigeStart, reiter: 'start' },
  uebungen: { zeige: zeigeListe, reiter: 'uebungen' },
  uebung: { zeige: zeigeUebung, reiter: 'uebungen', zurueck: 'uebungen' },
  plaene: { zeige: zeigePlaene, reiter: 'plaene' },
  plan: { zeige: zeigePlan, reiter: 'plaene' },
  verlauf: { zeige: zeigeVerlauf, reiter: 'verlauf' },
  mehr: { zeige: zeigeMehr, reiter: 'mehr' },
};
let aktuell = {};
const rollstand = {};

function wechsle(erstes = false) {
  const [, name = 'start', id] = location.hash.split('/').map(decodeURIComponent);
  const ansicht = Object.hasOwn(ANSICHTEN, name) ? name : 'start';
  if (aktuell.ansicht) rollstand[aktuell.ansicht] = scrollY;
  if (ansicht !== 'uebung') verlasseUebung();
  for (const e of document.querySelectorAll('[data-ansicht]')) e.hidden = e.dataset.ansicht !== ansicht;
  if (ANSICHTEN[ansicht].zeige(id) === false) {
    location.replace(`#/${ansicht === 'plan' ? 'plaene' : 'uebungen'}`);
    return;
  }
  aktuell = { ansicht, id };
  for (const a of document.querySelectorAll('#reiter a')) {
    if (a.dataset.reiter === ANSICHTEN[ansicht].reiter) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  }
  // In Listen dort weitermachen, wo man war. Alles andere beginnt oben.
  scrollTo(0, ansicht === 'uebungen' ? rollstand.uebungen ?? 0 : 0);
  if (!erstes) document.querySelector(`[data-ansicht="${ansicht}"] h1`).focus({ preventScroll: true });
}

async function start() {
  try {
    const antwort = await fetch('data/uebungen.json');
    if (!antwort.ok) throw new Error(String(antwort.status));
    Object.assign(zustand, await antwort.json());
  } catch {
    $('ladefehler').hidden = false;
    return;
  }
  // Ein vergessenes Training vom Vortag nicht weiterführen
  if (zustand.daten.training && (zustand.daten.training.datum !== heute() || !zustand.daten.training.uebungen.every((u) => uebungMit(u.uebungId)))) zustand.daten.training = null;
  $('neuer-plan').addEventListener('click', neuerPlan);
  $('auswahl-zu').addEventListener('click', () => $('auswahl').close());
  richteUebungEin();
  richteVerlaufEin();
  richteMehrEin();
  richteTimerEin();
  const frische = () => {
    if (aktuell.ansicht === 'uebung') zeigeSaetze();
    else if (aktuell.ansicht !== 'mehr') ANSICHTEN[aktuell.ansicht].zeige(aktuell.id);
  };
  document.addEventListener('daten-geaendert', frische);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) frische(); });
  addEventListener('hashchange', () => wechsle());
  history.scrollRestoration = 'manual';
  wechsle(true);
  richteOfflineEin();
}

start().catch((fehler) => { console.error(fehler); melde('Etwas ist schiefgelaufen. Öffne die App nochmals.'); });
