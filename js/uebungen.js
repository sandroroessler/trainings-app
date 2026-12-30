// Übungsliste und einzelne Übung mit 3D-Figur und Satz-Protokoll
import * as p from './protokoll.js';
import { $, neu, aendere, melde, zustand, heute, uebungMit, uebungsZeile, uebungsListe, GRUPPEN, setzeFelder, liesFelder, richteZaehlerEin } from './basis.js';
import { teilFarbe } from './muskeln.js';
import { startePause } from './timer.js';

let filter = 'Alle';
let uebung = null;

const letzterTag = (id) => p.gruppiereNachTag(zustand.daten.saetze.filter((s) => s.uebungId === id && s.datum !== heute())).at(-1);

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
  schalter('muskeln-zeigen', (an) => f.setzeAlleMuskeln(an));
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
  } catch (fehler) {
    console.error(fehler);
    $('buehne-fehler').hidden = false;
    $('lade-hinweis').hidden = true;
    document.querySelector('.steuerung').hidden = true;
  }
}

function muskelListe(muskeln, staerke) {
  return muskeln.map(({ name, figurTeile }) => {
    const punkt = neu('i');
    punkt.style.background = teilFarbe(figurTeile[0], staerke);
    return neu('li', {}, punkt, neu('span', {}, name));
  });
}

export function zeigeUebung(id) {
  const u = uebungMit(id);
  if (!u) return false;
  uebung = u;
  $('uebung-name').textContent = u.name;
  $('uebung-zusatz').textContent = u.zusatz;
  $('technik').replaceChildren(...u.technik.flatMap(({ titel, text }) => [neu('dt', {}, titel), neu('dd', {}, text)]));
  $('technik-hinweis').textContent = u.hinweis ?? '';
  $('muskeln-haupt').replaceChildren(...muskelListe(u.muskeln.haupt, 'stark'));
  $('muskeln-neben').replaceChildren(...muskelListe(u.muskeln.unterstuetzend, 'wenig'));
  $('neben-block').hidden = !u.muskeln.unterstuetzend.length;

  const letzter = zustand.daten.saetze.filter((s) => s.uebungId === u.id && s.art !== 'aufwaermen').at(-1) ?? u.eingabe;
  setzeFelder('', u, letzter);
  zeigeSaetze();
  zeigeFigur(u);
  return true;
}

export function satzListe(saetze) {
  let nr = 0;
  return neu('ol', { class: 'saetze' }, saetze.map((satz, i) => {
    const wert = p.satzText(satz);
    return neu('li', {}, neu('span', { class: 'nr' }, satz.art === 'aufwaermen' ? 'Aufw.' : `Satz ${++nr}`), neu('span', { class: 'wert' }, wert, satz.notiz && neu('small', {}, satz.notiz)), neu('button', {
      'aria-label': `Eintrag ${i + 1}, ${wert}, löschen`,
      onclick: () => { if (confirm(`${wert} löschen?`)) aendere((d) => { d.saetze = d.saetze.filter((s) => s.id !== satz.id); }); },
    }, 'Löschen'));
  }));
}

export function zeigeSaetze() {
  if (!uebung) return;
  const jetzt = zustand.daten.saetze.filter((s) => s.datum === heute() && s.uebungId === uebung.id);
  $('satz-titel').textContent = `Satz ${jetzt.length + 1}`;
  const vorher = letzterTag(uebung.id);
  $('letztes-mal').textContent = vorher ? `Letztes Mal am ${p.formatiereDatum(vorher.datum)}: ${vorher.uebungen[0].saetze.map(p.satzText).join(', ')}` : '';
  $('saetze-heute').replaceChildren(...(jetzt.length ? [neu('h3', {}, 'Heute'), satzListe(jetzt)] : []));
  // Gehört die Übung zum laufenden Training, wird dort eingetragen. So stimmt der Fortschritt.
  const { training } = zustand.daten;
  const imTraining = Boolean(training?.uebungen.some((e) => e.uebungId === uebung.id));
  $('trainings-leiste').hidden = !training;
  $('trainings-name').textContent = training?.name ?? '';
  $('satz-bereich').hidden = imTraining;
}

export function richteUebungEin() {
  richteZaehlerEin($('satz-formular'), () => uebung);
  $('satz-formular').addEventListener('submit', (e) => {
    e.preventDefault();
    const werte = liesFelder('', uebung);
    if (!werte) return;
    document.activeElement?.blur();
    const jetzt = new Date();
    const gespeichert = aendere((d) => { d.saetze.push({
      id: p.neueId(jetzt.getTime()), datum: p.lokalesDatum(jetzt), zeit: jetzt.toISOString(),
      uebungId: uebung.id, uebungName: uebung.nameImProtokoll, messung: uebung.messung, ...werte, gesendet: false,
    }); });
    if (gespeichert) {
      melde('Satz gespeichert');
      startePause();
    }
  });
}

// Verlässt man die Übung, steht die Figur still. Das schont den Akku.
export function verlasseUebung() { uebung = null; }
