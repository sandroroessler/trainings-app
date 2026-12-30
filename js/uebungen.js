// Übungsliste und einzelne Übung mit 3D-Figur und Satz-Protokoll
import * as p from './protokoll.js';
import { $, neu, aendere, melde, zustand, heute, gehe, uebungMit, uebungsZeile } from './basis.js';
import { startePause } from './timer.js';

const GRUPPEN = ['Beine', 'Brust', 'Rücken', 'Schultern', 'Arme', 'Rumpf'];
let filter = 'Alle';
let uebung = null;

const letzterTag = (id) => p.gruppiereNachTag(zustand.daten.saetze.filter((s) => s.uebungId === id && s.datum !== heute())).at(-1);

// Wird auch im Plan zum Hinzufügen gebraucht
export function uebungsListe(zeile, nurGruppe = 'Alle') {
  return GRUPPEN.filter((g) => nurGruppe === 'Alle' || g === nurGruppe).map((g) => neu('section', {},
    neu('h2', {}, g), neu('ul', { class: 'liste' }, zustand.uebungen.filter((u) => u.gruppe === g).map((u) => neu('li', {}, zeile(u))))));
}

export function zeigeListe() {
  $('filter').replaceChildren(...['Alle', ...GRUPPEN].map((g) => neu('button', {
    'aria-pressed': String(g === filter), onclick: () => { filter = g; zeigeListe(); },
  }, g)));
  $('uebungen-liste').replaceChildren(...uebungsListe((u) => neu('a', { href: `#/uebung/${u.id}`, class: 'zeile' }, uebungsZeile(u)), filter));
}

// ---------- Einzelne Übung

let figur;
let laeuft = !matchMedia('(prefers-reduced-motion: reduce)').matches;

async function starteFigur() {
  const { erstelleFigur } = await import('./figur.js');
  const f = await erstelleFigur($('buehne'), (text) => { $('phase').textContent = text; });
  $('lade-hinweis').hidden = true;
  $('muskeln-zeigen').hidden = false;
  const schalter = (id, wirkung) => $(id).addEventListener('click', () => {
    const an = $(id).getAttribute('aria-pressed') !== 'true';
    $(id).setAttribute('aria-pressed', String(an));
    wirkung(an);
  });
  schalter('muskeln-zeigen', (an) => f.setzeNurTrainierte(an));
  schalter('langsam', (an) => f.setzeTempo(an ? 0.4 : 1));
  $('pause').addEventListener('click', () => { laeuft = !laeuft; setzeLauf(f); });
  return f;
}

function setzeLauf(f) {
  f.setzeLaeuft(laeuft);
  $('pause').textContent = laeuft ? 'Pause' : 'Weiter';
}

async function zeigeFigur(u) {
  try {
    figur ??= starteFigur();
    const f = await figur;
    if (uebung !== u) return; // inzwischen weitergeblättert
    f.zeigeUebung(u);
    setzeLauf(f);
    for (const punkt of document.querySelectorAll('[data-teil]')) punkt.style.background = f.farbe(punkt.dataset.teil);
  } catch (fehler) {
    console.error(fehler);
    $('buehne-fehler').hidden = false;
    $('lade-hinweis').hidden = true;
    document.querySelector('.steuerung').hidden = true;
  }
}

function muskelListe(muskeln) {
  return muskeln.map(({ name, figurTeile }) => neu('li', {}, ...figurTeile.map((t) => neu('i', { 'data-teil': t })), neu('span', {}, name)));
}

export function zeigeUebung(id) {
  const u = uebungMit(id);
  if (!u) return false;
  uebung = u;
  $('uebung-name').textContent = u.name;
  $('uebung-zusatz').textContent = u.zusatz;
  $('technik').replaceChildren(...u.technik.flatMap(({ titel, text }) => [neu('dt', {}, titel), neu('dd', {}, text)]));
  $('technik-hinweis').textContent = u.hinweis ?? '';
  $('muskeln-haupt').replaceChildren(...muskelListe(u.muskeln.haupt));
  $('muskeln-neben').replaceChildren(...muskelListe(u.muskeln.unterstuetzend));
  $('neben-block').hidden = !u.muskeln.unterstuetzend.length;

  const letzter = zustand.daten.saetze.filter((s) => s.uebungId === u.id).at(-1) ?? u.eingabe;
  $('gewicht').value = p.formatiereZahl(letzter.gewicht);
  $('wiederholungen').value = letzter.wiederholungen;
  $('gewicht-name').textContent = u.messung === 'gewicht' ? (u.animation.geraete?.some((g) => g.typ === 'kurzhanteln') ? 'kg pro Hantel' : 'Gewicht in kg') : 'Zusatzgewicht in kg';
  $('wiederholungen-name').textContent = u.messung === 'zeit' ? 'Sekunden' : 'Wiederholungen';
  $('satz-fehler').textContent = '';
  zeigeSaetze();
  zeigeFigur(u);
  return true;
}

export function satzListe(saetze) {
  return neu('ol', { class: 'saetze' }, saetze.map((satz, i) => {
    const wert = p.satzText(satz);
    return neu('li', {}, neu('span', { class: 'nr' }, `Satz ${i + 1}`), neu('span', { class: 'wert' }, wert), neu('button', {
      'aria-label': `Satz ${i + 1}, ${wert}, löschen`,
      onclick: () => { if (confirm(`${wert} löschen?`)) aendere((d) => { d.saetze = d.saetze.filter((s) => s.id !== satz.id); }); },
    }, 'Löschen'));
  }));
}

export function zeigeSaetze() {
  if (!uebung) return;
  const { training } = zustand.daten;
  const jetzt = zustand.daten.saetze.filter((s) => s.datum === heute() && s.uebungId === uebung.id);
  const platz = training?.uebungen[training.stelle];
  const geplant = platz?.uebungId === uebung.id ? platz.saetze : 0;
  $('satz-titel').textContent = geplant ? `Satz ${jetzt.length + 1} von ${Math.max(geplant, jetzt.length + 1)}` : `Satz ${jetzt.length + 1}`;
  const vorher = letzterTag(uebung.id);
  $('letztes-mal').textContent = vorher ? `Letztes Mal am ${p.formatiereDatum(vorher.datum)}: ${vorher.uebungen[0].saetze.map(p.satzText).join(', ')}` : '';
  $('saetze-heute').replaceChildren(...(jetzt.length ? [neu('h3', {}, 'Heute'), satzListe(jetzt)] : []));

  const leiste = $('trainings-leiste');
  leiste.hidden = !geplant;
  if (!geplant) return;
  const letzte = training.stelle === training.uebungen.length - 1;
  leiste.replaceChildren(
    neu('p', {}, neu('strong', {}, training.name), neu('span', {}, `Übung ${training.stelle + 1} von ${training.uebungen.length}, ${Math.min(jetzt.length, geplant)} von ${geplant} Sätzen`)),
    neu('div', { class: 'reihe' },
      neu('button', { disabled: training.stelle === 0, onclick: () => blaettere(-1) }, 'Zurück'),
      neu('button', { class: jetzt.length >= geplant ? 'betont' : '', onclick: () => (letzte ? beendeTraining() : blaettere(1)) }, letzte ? 'Training beenden' : 'Nächste Übung')),
  );
}

function blaettere(richtung) {
  if (aendere((d) => { d.training.stelle += richtung; })) {
    const { training } = zustand.daten;
    gehe(`uebung/${training.uebungen[training.stelle].uebungId}`);
  }
}

export function starteTraining({ name, uebungen }) {
  const bekannte = uebungen.filter((u) => uebungMit(u.uebungId));
  if (!bekannte.length) return melde('Füge zuerst eine Übung hinzu.');
  if (zustand.daten.training && !confirm(`Das laufende Training «${zustand.daten.training.name}» beenden und ein neues starten?`)) return undefined;
  if (aendere((d) => { d.training = { name, uebungen: bekannte, stelle: 0, datum: heute() }; })) gehe(`uebung/${bekannte[0].uebungId}`);
  return undefined;
}

export function beendeTraining() {
  if (aendere((d) => { d.training = null; })) {
    melde('Training beendet. Deine Sätze sind gespeichert.');
    gehe('verlauf');
  }
}

export function richteUebungEin() {
  for (const knopf of document.querySelectorAll('.zaehler button')) {
    knopf.addEventListener('click', () => {
      const istGewicht = knopf.dataset.feld === 'gewicht';
      const feld = $(knopf.dataset.feld);
      const jetzt = (istGewicht ? p.leseGewicht : p.leseWiederholungen)(feld.value) ?? 0;
      const schritt = Number(knopf.dataset.richtung) * (istGewicht ? uebung.eingabe.gewichtSchritt : uebung.messung === 'zeit' ? 5 : 1);
      const wert = Math.min(istGewicht ? 500 : 999, Math.max(istGewicht ? 0 : 1, Math.round((jetzt + schritt) * 100) / 100));
      feld.value = p.formatiereZahl(wert);
    });
  }
  $('satz-formular').addEventListener('submit', (e) => {
    e.preventDefault();
    const gewicht = p.leseGewicht($('gewicht').value);
    const wiederholungen = p.leseWiederholungen($('wiederholungen').value);
    $('satz-fehler').textContent = gewicht === null ? 'Gib das Gewicht als Zahl von 0 bis 500 ein, zum Beispiel 12,5.'
      : wiederholungen === null ? `Gib die ${uebung.messung === 'zeit' ? 'Sekunden' : 'Wiederholungen'} als ganze Zahl von 1 bis 999 ein.` : '';
    if (gewicht === null || wiederholungen === null) {
      $(gewicht === null ? 'gewicht' : 'wiederholungen').focus();
      return;
    }
    document.activeElement?.blur();
    const jetzt = new Date();
    const gespeichert = aendere((d) => { d.saetze.push({
      id: p.neueId(jetzt.getTime()), datum: p.lokalesDatum(jetzt), zeit: jetzt.toISOString(),
      uebungId: uebung.id, uebungName: uebung.nameImProtokoll, messung: uebung.messung, gewicht, wiederholungen, gesendet: false,
    }); });
    if (gespeichert) {
      melde('Satz gespeichert');
      startePause();
    }
  });
}

// Verlässt man die Übung, steht die Figur still. Das schont den Akku.
export function verlasseUebung() { uebung = null; }
