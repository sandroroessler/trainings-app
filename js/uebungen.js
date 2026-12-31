// Übungsliste und einzelne Übung mit 3D-Figur und Satz-Protokoll
import * as p from './protokoll.js';
import { erstelleListe } from './uebungsliste.js';
import { ARTEN, STUFEN, geraeteText, ersatzFuer } from './katalog.js';
import { oeffneEigene } from './eigene.js';
import { $, neu, aendere, melde, zustand, heute, uebungMit, alleUebungen, uebungsZeile, setzeFelder, liesFelder, richteZaehlerEin } from './basis.js';
import { teilFarbe, belastung } from './muskeln.js';
import { startePause } from './timer.js';
import { oeffneGespeicherten } from './training.js';
import { holeFigur } from './figurbuehne.js';

let uebung = null;
let liste;

const letzterTag = (id) => p.gruppiereNachTag(zustand.daten.saetze.filter((s) => s.uebungId === id && s.datum !== heute())).at(-1);

export function zeigeListe() {
  liste ??= erstelleListe($('uebungen-liste'), (u) => neu('a', { href: `#/uebung/${u.id}`, class: 'zeile' }, uebungsZeile(u)));
  liste.zeichne();
}

// ---------- Einzelne Übung

let bereit = false;
let laeuft = !matchMedia('(prefers-reduced-motion: reduce)').matches;

function richteFigurEin(f) {
  if (bereit) return;
  bereit = true;
  $('lade-hinweis').hidden = true;
  $('muskeln-zeigen').hidden = false;
  const schalter = (id, wirkung) => $(id).addEventListener('click', () => {
    const an = $(id).getAttribute('aria-pressed') !== 'true';
    $(id).setAttribute('aria-pressed', String(an));
    wirkung(an);
  });
  schalter('muskeln-zeigen', (an) => f.setzeAlleMuskeln(an));
  schalter('langsam', (an) => f.setzeTempo(an ? 0.4 : 1));
  $('figur-vorne').addEventListener('click', () => f.dreheZu(0));
  $('figur-hinten').addEventListener('click', () => f.dreheZu(180));
  $('pause').addEventListener('click', () => { laeuft = !laeuft; setzeLauf(f); });
}

function setzeLauf(f) {
  f.setzeLaeuft(laeuft);
  $('pause').textContent = laeuft ? 'Pause' : 'Weiter';
}

async function zeigeFigur(u) {
  try {
    const f = await holeFigur($('buehne'), (text) => { $('phase').textContent = uebung?.animation ? text : 'Nur die Muskeln, noch kein 3D-Ablauf'; });
    if (uebung !== u) return; // inzwischen weitergeblättert
    richteFigurEin(f);
    if (u.animation) f.zeigeUebung(u);
    else {
      f.zeigeMuskeln(belastung(u));
      $('phase').textContent = 'Nur die Muskeln, noch kein 3D-Ablauf';
    }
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
  $('uebung-name').classList.toggle('lang', u.name.length > 22 || /[^\s-]{14}/.test(u.name));
  $('uebung-zusatz').textContent = u.zusatz;
  for (const k of ['langsam', 'pause']) $(k).hidden = !u.animation;
  for (const k of ['figur-vorne', 'figur-hinten']) $(k).hidden = Boolean(u.animation);
  $('original').open = false;
  $('uebung-merkmale').textContent = [ARTEN[u.art], geraeteText(u.geraete), STUFEN[u.stufe] && `Schwierigkeit ${STUFEN[u.stufe]}`].filter(Boolean).join(', ');
  $('technik').hidden = !u.technik;
  $('technik').replaceChildren(...(u.technik ?? []).flatMap(({ titel, text }) => [neu('dt', {}, titel), neu('dd', {}, text)]));
  $('schritte').replaceChildren(...(u.schritte ?? []).map((s) => neu('li', {}, s)));
  $('varianten').replaceChildren(...[['Häufiger Fehler', u.fehler], ['Leichter', u.leichter], ['Schwerer', u.schwerer]].filter(([, t]) => t).flatMap(([titel, t]) => [neu('dt', {}, titel), neu('dd', {}, t)]));
  $('figur-hinweis').textContent = u.animation ? 'Die Figur zeigt den Ablauf vereinfacht. Bei Schmerzen aufhören und die Technik von einer Fachperson prüfen lassen.' : 'Bei Schmerzen aufhören und die Technik von einer Fachperson prüfen lassen.';
  $('ersatz').replaceChildren(...ersatzFuer(u, alleUebungen(), zustand.daten.einstellungen.geraete).map((x) => neu('li', {}, neu('a', { href: `#/uebung/${x.id}`, class: 'zeile' }, uebungsZeile(x)))));
  $('ersatz-bereich').hidden = !$('ersatz').children.length;
  zeigeHerkunft();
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

// Favorit, Quelle und ob du die Übung selbst geprüft hast
function zeigeHerkunft() {
  const u = uebung;
  const lieb = zustand.daten.favoriten.includes(u.id);
  $('favorit').textContent = lieb ? '★ Favorit' : '☆ Favorit';
  $('favorit').setAttribute('aria-pressed', String(lieb));
  $('eigene-aendern').hidden = u.quelle !== 'du';
  $('herkunft').hidden = u.quelle === 'du';
  if (u.quelle === 'du') return;
  const geprueft = zustand.daten.einstellungen.geprueft.includes(u.id);
  $('ungeprueft').hidden = geprueft;
  $('geprueft').checked = geprueft;
  $('quelle').textContent = u.quelle === 'fedb'
    ? 'Quelle: free-exercise-db auf GitHub, frei verwendbar (Unlicense). Deutscher Name, Schritte und Varianten sind von der App ergänzt. Die Schritte beschreiben die Bewegungsart allgemein.'
    : 'Quelle: für diese App selbst geschrieben, frei verwendbar.';
  $('original').hidden = u.quelle !== 'fedb';
  $('original-name').textContent = `Englische Beschreibung: ${u.englisch}`;
}

let originale;
async function ladeOriginal() {
  if (!$('original').open) return;
  const u = uebung;
  try {
    originale ??= await (await fetch('data/original.json')).json();
    if (u === uebung) $('original-text').replaceChildren(...originale[u.id].map((s) => neu('li', {}, s)));
  } catch {
    $('original-text').replaceChildren(neu('li', {}, 'Lässt sich gerade nicht laden.'));
  }
}

const umschalten = (feld, id) => (feld.includes(id) ? feld.filter((x) => x !== id) : [...feld, id]);

export function satzListe(saetze) {
  let nr = 0;
  return neu('ol', { class: 'saetze' }, saetze.map((satz, i) => {
    const wert = p.satzText(satz);
    return neu('li', {}, neu('span', { class: 'nr' }, satz.art === 'aufwaermen' ? 'Aufw.' : `Satz ${++nr}`), neu('span', { class: 'wert' }, wert, satz.notiz && neu('small', {}, satz.notiz)), neu('button', { 'aria-label': `Eintrag ${i + 1}, ${wert}, ändern`, onclick: () => oeffneGespeicherten(satz) }, 'Ändern'));
  }));
}

export function zeigeSaetze() {
  if (!uebung) return;
  if (uebung !== uebungMit(uebung.id)) { if (uebungMit(uebung.id)) zeigeUebung(uebung.id); return; } // eigene Übung geändert
  zeigeHerkunft();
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
  $('favorit').addEventListener('click', () => aendere((d) => { d.favoriten = umschalten(d.favoriten, uebung.id); }));
  $('geprueft').addEventListener('change', () => aendere((d) => { d.einstellungen.geprueft = umschalten(d.einstellungen.geprueft, uebung.id); }));
  $('eigene-aendern').addEventListener('click', () => oeffneEigene(zustand.daten.eigeneUebungen.find((x) => x.id === uebung.id)));
  $('original').addEventListener('toggle', ladeOriginal);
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
