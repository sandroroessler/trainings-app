// Übungsliste und einzelne Übung mit 3D-Figur und Satz-Protokoll
import * as p from './protokoll.js';
import * as m from './modell.js';
import { erstelleListe } from './uebungsliste.js';
import { ARTEN, STUFEN, geraeteText, ersatzFuer } from './katalog.js';
import { oeffneEigene } from './eigene.js';
import { $, neu, aendere, melde, zustand, heute, uebungMit, alleUebungen, uebungsZeile, setzeFelder, liesFelder, richteZaehlerEin } from './basis.js';
import { teilFarbe, belastung } from './muskeln.js';
import { startePause } from './timer.js';
import { oeffneGespeicherten, oeffneSatz, satzName, speichereSatz } from './training.js';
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
  $('pause').classList.toggle('steht', !laeuft);
  $('pause').setAttribute('aria-label', laeuft ? 'Figur anhalten' : 'Figur weiterlaufen lassen');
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
    document.querySelector('#buehne + .steuerung').hidden = true;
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
  for (const k of ['langsam', 'pause']) $(k).hidden = !u.animation;
  for (const k of ['figur-vorne', 'figur-hinten']) $(k).hidden = Boolean(u.animation);
  $('original').open = false;
  $('uebung-merkmale').textContent = [ARTEN[u.art], geraeteText(u.geraete), STUFEN[u.stufe] && `Schwierigkeit ${STUFEN[u.stufe]}`].filter(Boolean).join(', ');
  $('technik').hidden = !u.technik;
  $('technik').replaceChildren(...(u.technik ?? []).flatMap(({ titel, text }) => [neu('dt', {}, titel), neu('dd', {}, text)]));
  $('schritte').replaceChildren(...(u.schritte ?? []).map((s) => neu('li', {}, s)));
  $('varianten').replaceChildren(...[['Häufiger Fehler', u.fehler], ['Leichter', u.leichter], ['Schwerer', u.schwerer]].filter(([, t]) => t).flatMap(([titel, t]) => [neu('dt', {}, titel), neu('dd', {}, t)]));
  $('figur-hinweis').textContent = `${u.animation ? 'Die Figur zeigt den Ablauf vereinfacht. ' : ''}Bei stechendem Schmerz, Schwindel oder Druck auf der Brust sofort aufhören und ärztlich abklären lassen. Bist du bei der Technik unsicher, frag eine Fachperson.`;
  $('ersatz').replaceChildren(...ersatzFuer(u, alleUebungen(), zustand.daten.einstellungen.geraete).map((x) => neu('li', {}, neu('a', { href: `#/uebung/${x.id}`, class: 'zeile' }, uebungsZeile(x)))));
  $('ersatz-bereich').hidden = !$('ersatz').children.length;
  zeigeHerkunft();
  $('technik-hinweis').textContent = u.hinweis ?? '';
  $('muskeln-haupt').replaceChildren(...muskelListe(u.muskeln.haupt, 'stark'));
  $('muskeln-neben').replaceChildren(...muskelListe(u.muskeln.unterstuetzend, 'wenig'));
  $('neben-block').hidden = !u.muskeln.unterstuetzend.length;

  gefuellt = '';
  zeigeSaetze();
  zeigeFigur(u);
  return true;
}

// Favorit, Quelle und ob du die Übung selbst geprüft hast
function zeigeHerkunft() {
  const u = uebung;
  const lieb = zustand.daten.favoriten.includes(u.id);
  $('favorit').setAttribute('aria-pressed', String(lieb));
  $('eigene-aendern').hidden = u.quelle !== 'du';
  $('herkunft').hidden = u.quelle === 'du';
  if (u.quelle === 'du') return;
  $('geprueft').checked = zustand.daten.einstellungen.geprueft.includes(u.id);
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

// Gehört die Übung zum laufenden Training, zählt jeder Satz dort mit. j ist der nächste offene Satz, -1 heisst: alle erledigt.
function platzImTraining() {
  const { training: t, saetze } = zustand.daten;
  const offen = (e) => e.saetze.findIndex((s) => !m.erledigterSatz(saetze, s));
  const stellen = (t?.uebungen ?? []).map((e, i) => ({ e, i, j: offen(e) })).filter((x) => x.e.uebungId === uebung.id);
  return stellen.find((x) => x.j >= 0) ?? stellen.at(-1) ?? null;
}

let gefuellt = ''; // Für welchen Satz die Felder zuletzt vorausgefüllt wurden

const kaestchen = (titel, text, klasse, onclick) => neu('li', { class: klasse, 'aria-current': klasse === 'jetzt' && 'step' }, onclick
  ? neu('button', { onclick, 'aria-label': `${titel}, ${text}, ändern` }, neu('span', {}, `${titel} ✓`), neu('strong', {}, text))
  : neu('div', {}, neu('span', {}, titel), neu('strong', {}, text)));

function zeigeStreifen(platz) {
  const { training, saetze } = zustand.daten;
  let zeilen;
  if (platz) {
    const { e, i, j } = platz;
    zeilen = e.saetze.map((s, k) => {
      const satz = m.erledigterSatz(saetze, s);
      return satz ? kaestchen(satzName(e, k), p.satzText(satz), 'fertig', () => oeffneSatz(i, k)) : kaestchen(satzName(e, k), k === j ? 'Jetzt' : 'Offen', k === j ? 'jetzt' : '');
    });
    $('satz-titel').textContent = j < 0 ? 'Alle Sätze erledigt' : satzName(e, j);
    // Nächste Übung mit offenen Sätzen, zuerst die folgenden
    const reihe = [...training.uebungen.slice(i + 1), ...training.uebungen.slice(0, i)];
    const naechste = reihe.find((x) => uebungMit(x.uebungId) && x.uebungId !== uebung.id && x.saetze.some((s) => !m.erledigterSatz(saetze, s)));
    $('uebung-weiter').href = naechste ? `#/uebung/${naechste.uebungId}` : '#/training';
    $('uebung-weiter').textContent = naechste ? `Weiter: ${uebungMit(naechste.uebungId).name}` : 'Zurück zum Training';
  } else {
    const jetzt = saetze.filter((s) => s.datum === heute() && s.uebungId === uebung.id);
    zeilen = [...jetzt.map((s, k) => kaestchen(`Satz ${k + 1}`, p.satzText(s), 'fertig', () => oeffneGespeicherten(s))), kaestchen(`Satz ${jetzt.length + 1}`, 'Jetzt', 'jetzt')];
    $('satz-titel').textContent = `Satz ${jetzt.length + 1}`;
  }
  const alleFertig = platz?.j === -1;
  $('uebung-weiter').hidden = !alleFertig;
  $('satz-speichern').textContent = alleFertig ? 'Weiteren Satz speichern' : 'Satz speichern';
  $('satz-speichern').className = alleFertig ? 'zweit' : 'haupt';
  $('satz-streifen').replaceChildren(...zeilen);
  const dran = $('satz-streifen').querySelector('.jetzt') ?? $('satz-streifen').lastChild;
  $('satz-streifen').scrollLeft = dran.offsetLeft - $('satz-streifen').clientWidth + dran.offsetWidth + 24;
}

export function zeigeSaetze() {
  if (!uebung) return;
  if (uebung !== uebungMit(uebung.id)) { if (uebungMit(uebung.id)) zeigeUebung(uebung.id); return; } // eigene Übung geändert
  zeigeHerkunft();
  const { training, saetze } = zustand.daten;
  const platz = platzImTraining();
  const vorher = letzterTag(uebung.id);
  $('letztes-mal').textContent = vorher ? `Zuletzt ${p.tagText(vorher.datum, heute()).replace('Gestern', 'gestern')}: ${p.saetzeZeile(vorher.uebungen[0].saetze)}` : uebung.zusatz;
  const fuer = platz ? `${training.id} ${platz.i} ${platz.j}` : uebung.id;
  if (gefuellt !== fuer) {
    gefuellt = fuer;
    setzeFelder('', uebung, platz && platz.j >= 0 ? m.vorschlag(platz.e, platz.j, uebung, saetze, training.id, m.hantel(uebung, zustand.daten.einstellungen).stange) : saetze.filter((s) => s.uebungId === uebung.id && s.art !== 'aufwaermen').at(-1) ?? uebung.eingabe);
  }
  zeigeStreifen(platz);
  $('uebung-stelle').textContent = platz ? `Übung ${platz.i + 1} von ${training.uebungen.length}` : '';
  $('uebung-zurueck').href = platz ? '#/training' : '#/uebungen';
  $('uebung-zurueck').setAttribute('aria-label', platz ? 'Zurück zum Training' : 'Alle Übungen');
  $('trainings-leiste').hidden = !training || Boolean(platz);
  $('trainings-name').textContent = training?.name ?? '';
}

function speichere(werte) {
  const platz = platzImTraining();
  if (platz) {
    let { j } = platz;
    if (j < 0) {
      j = platz.e.saetze.length;
      if (!aendere((d) => { d.training.uebungen[platz.i].saetze.push({ art: 'normal' }); }, true)) return;
    }
    speichereSatz(platz.i, j, werte);
    return;
  }
  const jetzt = new Date();
  const gespeichert = aendere((d) => { d.saetze.push({
    id: p.neueId(jetzt.getTime()), datum: p.lokalesDatum(jetzt), zeit: jetzt.toISOString(),
    uebungId: uebung.id, uebungName: uebung.nameImProtokoll, messung: uebung.messung, ...werte, gesendet: false,
  }); });
  if (gespeichert) {
    melde('Satz gespeichert');
    startePause();
  }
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
    speichere(werte);
  });
}

// Verlässt man die Übung, steht die Figur still. Das schont den Akku.
export function verlasseUebung() { uebung = null; }
