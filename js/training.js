// Das laufende Training auf einer Seite und die Zusammenfassung am Schluss
import * as p from './protokoll.js';
import * as m from './modell.js';
import { $, neu, aendere, melde, zustand, heute, gehe, uebungMit, uebungsZeile, vorschaubild, richteZaehlerEin, setzeFelder, liesFelder, zeigeFehler } from './basis.js';
import { waehleUebung } from './uebungsliste.js';
import { startePause, stoppeUhr } from './timer.js';
import { aufwaermBlock, aufwaermenOffen, mitAufwaermen } from './aufwaermblock.js';
import { AUFWAERM_PAUSE } from './aufwaermen.js';
import { zeigeMuskelbild } from './muskelbild.js';
import { alsListe } from './muskeln.js';

const laufend = () => zustand.daten.training;

export function starteTraining(workout) {
  const uebungen = workout.uebungen.filter((e) => uebungMit(e.uebungId));
  if (!uebungen.length) return melde('Füge zuerst eine Übung hinzu.');
  if (laufend() && !confirm(`«${laufend().name}» läuft noch. Beenden und «${workout.name}» starten? Deine Sätze bleiben gespeichert.`)) return undefined;
  if (aendere((d) => { m.schliesseAb(d, new Date().toISOString()); d.training = mitAufwaermen(m.beginne({ ...workout, uebungen }, heute())); })) gehe('training');
  return undefined;
}

// Bildschirm während des Trainings anlassen, falls das Gerät es kann
let wach;
let angefragt = false;
export async function haltWach(an) {
  if (!an || document.hidden) {
    wach?.release().catch(() => {});
    wach = null;
  } else if (!angefragt && (!wach || wach.released)) {
    angefragt = true;
    wach = await navigator.wakeLock?.request('screen').catch(() => null);
    angefragt = false;
  }
}

export function speichereSatz(i, j, werte) {
  const t = laufend();
  const e = t.uebungen[i];
  const u = uebungMit(e.uebungId);
  const jetzt = new Date();
  const id = p.neueId(jetzt.getTime());
  const ok = aendere((d) => {
    d.saetze.push({
      id, datum: p.lokalesDatum(jetzt), zeit: jetzt.toISOString(), trainingId: t.id, uebungId: u.id, uebungName: u.nameImProtokoll, messung: u.messung,
      gewicht: werte.gewicht, wiederholungen: werte.wiederholungen, ...(werte.band && { band: werte.band }), ...(e.saetze[j].art === 'aufwaermen' && { art: 'aufwaermen' }), ...(werte.notiz && { notiz: werte.notiz }), gesendet: false,
    });
    d.training.uebungen[i].saetze[j].satzId = id;
  });
  if (!ok) return;
  const { training, saetze } = zustand.daten;
  if (m.stand(training, saetze).erledigt === m.stand(training, saetze).gesamt) return melde('Alle Sätze geschafft');
  if (e.saetze[j].art === 'aufwaermen') return startePause(e.saetze[j].anteil ? Math.min(AUFWAERM_PAUSE, e.pause ?? AUFWAERM_PAUSE) : e.pause);
  const weiter = m.naechsteImSupersatz(training, i, saetze);
  if (weiter !== null) return melde(`Supersatz: weiter mit ${uebungMit(training.uebungen[weiter].uebungId).name}`);
  return startePause(e.pause);
}

// ---------- Eingabeblatt für einen Satz

let offen = null; // { i, j, satz } im Training, { satz } im Verlauf, { uebungId, datum } zum Nachtragen
const uebungImBlatt = () => {
  if (offen.i !== undefined) return uebungMit(laufend().uebungen[offen.i].uebungId);
  const { satz, uebungId } = offen;
  return uebungMit(satz?.uebungId ?? uebungId) ?? { id: satz.uebungId, name: satz.uebungName, messung: satz.messung ?? 'gewicht', eingabe: { gewichtSchritt: 1 } };
};
function fuelleBlatt(titel, werte) {
  const { satz, i } = offen;
  const frei = i === undefined;
  const u = uebungImBlatt();
  $('blatt-titel').textContent = titel;
  setzeFelder('blatt-', u, werte);
  $('blatt-notiz').value = satz?.notiz ?? '';
  $('blatt-frei').hidden = !frei;
  $('blatt-datum').value = satz?.datum ?? offen.datum ?? heute();
  $('blatt-datum').max = heute();
  $('blatt-aufwaermen').checked = satz?.art === 'aufwaermen';
  $('blatt-gesendet').hidden = !satz?.gesendet;
  $('blatt-speichern').textContent = satz ? 'Änderung speichern' : 'Satz speichern';
  $('blatt-loeschen').hidden = frei && !satz;
  $('blatt-loeschen').textContent = satz ? 'Eintrag löschen' : 'Satz aus dem Training entfernen';
  zeigeScheiben();
  const e = frei ? null : laufend().uebungen[i];
  $('blatt-bereich').textContent = e?.bereich && e.saetze[offen.j].art !== 'aufwaermen' ? `Ziel: ${m.bereichText(e.bereich, u.messung)}` : '';
  $('satz-blatt').showModal();
}

// Vom Verlauf aus: einen gespeicherten Satz ändern oder einen vergessenen nachtragen
export function oeffneGespeicherten(satz) {
  offen = { satz };
  fuelleBlatt(satz.uebungName, satz);
}
export function trageSatzNach(uebung, datum) {
  offen = { uebungId: uebung.id, datum };
  fuelleBlatt(uebung.name, zustand.daten.saetze.filter((s) => s.uebungId === uebung.id).at(-1) ?? uebung.eingabe);
}

// Bei Langhantel, SZ-Stange und Kurzhantel: welche Scheiben auf jede Seite kommen
function zeigeScheiben() {
  const u = uebungImBlatt();
  const { stange, scheiben } = m.hantel(u, zustand.daten.einstellungen);
  const gewicht = p.leseGewicht($('blatt-gewicht').value);
  const s = stange === undefined || gewicht === null ? null : m.scheibenProSeite(gewicht, stange, scheiben);
  $('blatt-scheiben').textContent = stange === undefined || gewicht === null ? '' : !s ? `${u.geraet === 'kurzhantel' ? 'Die leere Kurzhantel' : 'Die Stange allein'} wiegt ${p.formatiereZahl(stange)} kg.`
    : `Pro Seite: ${s.liste.length ? s.liste.map(p.formatiereZahl).join(' + ') : 'keine Scheiben'}${s.fehlt ? `. Mit deinen Scheiben fehlen ${p.formatiereZahl(s.fehlt)} kg.` : ''}`;
}

export function oeffneSatz(i, j) {
  const t = laufend();
  const e = t.uebungen[i];
  const u = uebungMit(e.uebungId);
  const satz = m.erledigterSatz(zustand.daten.saetze, e.saetze[j]);
  const werte = satz ?? m.vorschlag(e, j, u, zustand.daten.saetze, t.id, m.hantel(u, zustand.daten.einstellungen).stange);
  offen = { i, j, satz };
  fuelleBlatt(`${u.name}, ${satzName(e, j)}`, werte);
}

export const satzName = (e, j) => {
  const gleiche = e.saetze.slice(0, j + 1).filter((s) => s.art === e.saetze[j].art).length;
  return e.saetze[j].art === 'aufwaermen' ? `Aufwärmsatz ${gleiche}` : `Satz ${gleiche}`;
};

function oeffneNotiz(uebungId) {
  $('notiz-titel').textContent = `Notiz zu ${uebungMit(uebungId).name}`;
  $('notiz-text').value = laufend().notizen[uebungId] ?? '';
  $('notiz-blatt').dataset.uebung = uebungId;
  $('notiz-blatt').showModal();
}

export function richteTrainingEin() {
  richteZaehlerEin($('satz-blatt'), uebungImBlatt);
  $('blatt-gewicht').addEventListener('input', zeigeScheiben);
  for (const k of document.querySelectorAll('[data-feld="blatt-gewicht"]')) k.addEventListener('click', zeigeScheiben);
  $('blatt-formular').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const werte = liesFelder('blatt-', uebungImBlatt());
    if (!werte) return;
    const notiz = $('blatt-notiz').value.trim();
    const { i, j, satz } = offen;
    const frei = i === undefined && { datum: $('blatt-datum').value, art: $('blatt-aufwaermen').checked ? 'aufwaermen' : 'normal' };
    if (frei && (!frei.datum || frei.datum > heute())) { zeigeFehler('blatt-fehler', 'Wähle ein Datum bis heute.', ['blatt-datum']); return; }
    const u = uebungImBlatt();
    $('satz-blatt').close();
    if (satz) {
      if (aendere((d) => m.aendereSatz(d, satz.id, { ...werte, notiz, ...frei }))) melde('Änderung gespeichert');
    } else if (frei) {
      const neuer = { id: p.neueId(), datum: frei.datum, uebungId: u.id, uebungName: u.nameImProtokoll, messung: u.messung, ...werte, ...(frei.art === 'aufwaermen' && { art: frei.art }), ...(notiz && { notiz }), gesendet: false };
      if (aendere((d) => m.trageNach(d, neuer))) melde('Satz nachgetragen');
    } else speichereSatz(i, j, { ...werte, notiz });
  });
  $('blatt-loeschen').addEventListener('click', () => {
    const { i, j, satz } = offen;
    if (satz && !confirm(`${p.satzText(satz)} löschen?`)) return;
    $('satz-blatt').close();
    aendere((d) => {
      if (satz) {
        d.saetze = d.saetze.filter((s) => s.id !== satz.id);
        if (i !== undefined) delete d.training.uebungen[i].saetze[j].satzId;
      } else d.training.uebungen[i].saetze.splice(j, 1);
    });
  });
  $('notiz-formular').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const text = $('notiz-text').value.trim();
    const id = $('notiz-blatt').dataset.uebung;
    $('notiz-blatt').close();
    aendere((d) => { if (text) d.training.notizen[id] = text; else delete d.training.notizen[id]; });
  });
  for (const k of document.querySelectorAll('[data-schliesst]')) k.addEventListener('click', () => $(k.dataset.schliesst).close());
  $('training-beenden').addEventListener('click', beendeTraining);
  $('training-muskeln').addEventListener('toggle', zeigeTrainingsMuskeln);
  $('bericht-formular').addEventListener('submit', speichereBericht);
  $('bericht-loeschen').addEventListener('click', loescheBericht);
  $('training-uebung').addEventListener('click', () => waehleUebung((u) => aendere((d) => { d.training.uebungen.push(m.neuerEintrag(u.id)); })));
}

export function beendeTraining() {
  const { erledigt, gesamt } = m.stand(laufend(), zustand.daten.saetze);
  if (erledigt < gesamt) {
    const offene = gesamt - erledigt;
    const frage = erledigt ? `${offene === 1 ? 'Ein Satz ist' : `${offene} Sätze sind`} noch offen. Training trotzdem beenden?` : 'Noch kein Satz eingetragen. Training verwerfen?';
    if (!confirm(frage)) return;
  }
  let id;
  if (!aendere((d) => { id = m.schliesseAb(d, new Date().toISOString()); })) return;
  stoppeUhr();
  gehe(id ? `bericht/${id}` : 'start');
}

// Tauscht im laufenden Training und auf Wunsch gleich in allen Workouts
async function tauscheHeute(i, alt) {
  const { oeffneTausch } = await import('./workouts.js');
  oeffneTausch(alt, laufend().uebungen.map((e) => e.uebungId), (neue) => {
    const betroffen = zustand.daten.workouts.filter((w) => w.uebungen.some((e) => e.uebungId === alt.id));
    const immer = betroffen.length > 0 && confirm(`Ab jetzt immer «${neue.name}» statt «${alt.name}»? Abbrechen heisst: nur heute.`);
    const passt = alt.messung === neue.messung;
    if (aendere((d) => {
      // Aufwärmsätze mit Anteil gehören zum Aufwärmteil und bleiben
      const e = d.training.uebungen[i];
      d.training.uebungen[i] = { ...m.tauscheUebung([e], alt.id, neue.id, passt)[0], saetze: e.saetze.map(({ gewicht, ...s }) => (s.anteil ? s : { art: s.art })) };
      if (immer) for (const w of d.workouts) w.uebungen = m.tauscheUebung(w.uebungen, alt.id, neue.id, passt);
    })) melde(`Getauscht gegen ${neue.name}`);
  });
}

// ---------- Trainingsseite

// Erst beim Aufklappen laden, damit das Training sofort da ist
function zeigeTrainingsMuskeln() {
  if (!$('training-muskeln').open) return;
  const t = laufend();
  const zaehle = (nur) => t.uebungen.map((e) => ({ uebungId: e.uebungId, saetze: e.saetze.filter((s) => s.art !== 'aufwaermen' && nur(s)).length })).filter((e) => e.saetze);
  zeigeMuskelbild($('training-muskelbild'), { Geplant: zaehle(() => true), Gemacht: zaehle((s) => m.erledigterSatz(zustand.daten.saetze, s)) }, { leer: 'Noch keinen Satz gemacht.' });
}

function satzZeile(t, i, j, dran) {
  const e = t.uebungen[i];
  const u = uebungMit(e.uebungId);
  const satz = m.erledigterSatz(zustand.daten.saetze, e.saetze[j]);
  const werte = satz ?? m.vorschlag(e, j, u, zustand.daten.saetze, t.id, m.hantel(u, zustand.daten.einstellungen).stange);
  const text = p.satzText({ ...werte, messung: u.messung });
  const name = satzName(e, j);
  const zusatz = satz?.notiz ?? (werte.zuletzt ? `Letztes Mal ${p.satzText(werte.zuletzt)}` : '');
  return neu('li', { class: `satz-zeile${satz ? ' erledigt' : ''}${dran ? ' dran' : ''}` },
    neu('button', { class: 'satz-werte', 'aria-label': `${name}, ${text}, ändern`, onclick: () => oeffneSatz(i, j) },
      neu('span', { class: 'nr' }, e.saetze[j].art === 'aufwaermen' ? 'Aufw.' : name.replace('Satz ', '')),
      neu('span', {}, neu('strong', {}, text), zusatz && neu('small', {}, zusatz))),
    neu('button', { class: 'haken', 'aria-label': satz ? `${name} erledigt, ändern` : `${name} mit ${text} eintragen`, onclick: () => (satz ? oeffneSatz(i, j) : speichereSatz(i, j, werte)) },
      satz || !dran ? '✓' : 'Fertig'));
}

// Hinweis zum Steigern, solange heute noch kein Satz dieser Übung gemacht ist
function steigerungsHinweis(t, i, u) {
  const e = t.uebungen[i];
  const { saetze, einstellungen } = zustand.daten;
  if (e.saetze.some((s) => s.art !== 'aufwaermen' && m.erledigterSatz(saetze, s))) return null;
  const s = m.steigerung(e, u, saetze, t.id, einstellungen);
  if (!s) return null;
  const geschafft = `Letztes Mal ${s.anzahl} × ${s.geschafft}${u.messung === 'zeit' ? ' Sekunden' : ''}${s.gewicht ? ` mit ${p.formatiereZahl(s.gewicht)} kg` : ''} geschafft.`;
  if (s.neu === null) return u.schwerer ? neu('p', { class: 'steigern' }, neu('span', {}, `${geschafft} Schwerer geht es so: ${u.schwerer}`)) : null;
  return neu('div', { class: 'steigern' }, neu('span', {}, `${geschafft} Zeit für etwas mehr.`), neu('button', { onclick: () => {
    if (aendere((d) => {
      const x = d.training.uebungen[i];
      x.gesteigert = true;
      for (const satz of x.saetze) if (satz.art !== 'aufwaermen') Object.assign(satz, { gewicht: s.neu, wiederholungen: s.wiederholungen });
    })) melde(`Heute ${p.formatiereZahl(s.neu)} kg, Ziel ab ${s.wiederholungen} Wiederholungen`);
  } }, `${p.formatiereZahl(s.neu)} kg nehmen`));
}

export function zeigeTraining() {
  const t = laufend();
  if (!t) return false;
  zeigeTrainingsMuskeln();
  const { erledigt, gesamt } = m.stand(t, zustand.daten.saetze);
  $('training-name').textContent = t.name;
  $('training-stand').textContent = `${erledigt} von ${gesamt} Sätzen`;
  $('training-balken').max = gesamt || 1;
  $('training-balken').value = erledigt;
  let dranVergeben = !erledigt && aufwaermenOffen(t);
  const warm = aufwaermBlock(t);
  $('training-liste').replaceChildren(...(warm ? [warm] : []), ...t.uebungen.map((e, i) => {
    const u = uebungMit(e.uebungId);
    if (!u) return neu('article', {}, neu('p', {}, 'Diese Übung gibt es nicht mehr.'));
    const naechster = dranVergeben ? -1 : e.saetze.findIndex((s) => !m.erledigterSatz(zustand.daten.saetze, s));
    if (naechster >= 0) dranVergeben = true;
    const alteNotiz = zustand.daten.trainings.filter((x) => x.notizen?.[u.id]).at(-1)?.notizen[u.id];
    const notiz = t.notizen[u.id];
    return neu('article', { class: `uebungs-block${e.mitVoriger && i ? ' verbunden' : ''}` },
      e.mitVoriger && i ? neu('p', { class: 'supersatz' }, 'Supersatz, ohne Pause weiter') : null,
      neu('a', { class: 'zeile', href: `#/uebung/${u.id}` }, uebungsZeile(u)),
      e.bereich && neu('p', { class: 'bereich' }, `Ziel: ${m.bereichText(e.bereich, u.messung)} pro Satz`),
      steigerungsHinweis(t, i, u),
      neu('ol', { class: 'satz-liste' }, e.saetze.map((_, j) => satzZeile(t, i, j, j === naechster))),
      notiz ? neu('p', { class: 'notiz' }, notiz) : alteNotiz ? neu('p', { class: 'notiz' }, `Notiz vom letzten Mal: ${alteNotiz}`) : null,
      neu('div', { class: 'reihe still' },
        neu('button', { onclick: () => aendere((d) => { d.training.uebungen[i].saetze.push({ art: 'normal' }); }) }, 'Satz dazu'),
        neu('button', { onclick: () => oeffneNotiz(u.id) }, notiz ? 'Notiz ändern' : 'Notiz'),
        !e.saetze.some((s) => m.erledigterSatz(zustand.daten.saetze, s)) && neu('button', { onclick: () => tauscheHeute(i, u) }, 'Tauschen')));
  }));
  return true;
}

// ---------- Zusammenfassung

const VERGLEICH = { mehr: '▲ stärker', gleich: '= gleich', weniger: '▼ weniger', neu: 'zum ersten Mal' };
const zahl = (n) => p.formatiereZahl(n);

let berichtId = null;
function speichereBericht(ev) {
  ev.preventDefault();
  const name = $('bericht-feld-name').value.trim();
  const datum = $('bericht-feld-datum').value;
  const minuten = p.leseWiederholungen($('bericht-feld-dauer').value);
  if (!name) { zeigeFehler('bericht-fehler', 'Gib einen Namen ein.', ['bericht-feld-name']); return; }
  if (!datum || datum > heute()) { zeigeFehler('bericht-fehler', 'Wähle ein Datum bis heute.', ['bericht-feld-datum']); return; }
  if (!minuten) { zeigeFehler('bericht-fehler', 'Gib die Dauer in Minuten ein.', ['bericht-feld-dauer']); return; }
  zeigeFehler('bericht-fehler');
  document.activeElement?.blur();
  if (aendere((d) => m.aendereTraining(d, berichtId, { name, datum, minuten }))) melde('Training geändert');
}
function loescheBericht() {
  const eigene = zustand.daten.saetze.filter((s) => s.trainingId === berichtId).length;
  if (!confirm(`Training mit ${eigene === 1 ? 'einem Satz' : `${eigene} Sätzen`} ganz löschen? Das lässt sich nicht rückgängig machen.`)) return;
  const id = berichtId;
  gehe('verlauf');
  aendere((d) => { d.trainings = d.trainings.filter((t) => t.id !== id); d.saetze = d.saetze.filter((s) => s.trainingId !== id); });
}

export function zeigeBericht(id) {
  const b = m.bericht(zustand.daten, id);
  if (!b) return false;
  $('bericht-name').textContent = b.name;
  $('bericht-datum').textContent = p.formatiereDatum(b.datum);
  berichtId = id;
  const gemacht = alsListe(zustand.daten.saetze.filter((s) => s.trainingId === id));
  zeigeMuskelbild($('bericht-muskeln'), { ...(b.geplant && { Geplant: b.geplant }), Gemacht: gemacht });
  $('bericht-feld-name').value = b.name;
  $('bericht-feld-datum').value = b.datum;
  $('bericht-feld-datum').max = heute();
  $('bericht-feld-dauer').value = b.minuten;
  const kasten = (titel, wert, alt) => neu('div', {}, neu('dt', {}, titel), neu('dd', {}, wert), alt === undefined ? null : neu('small', {}, `vorher ${alt}`));
  const v = b.vorher;
  $('bericht-inhalt').replaceChildren(
    neu('dl', { class: 'kennzahlen' },
      kasten('Dauer', `${b.minuten} min`, v ? `${v.minuten} min` : undefined),
      kasten('Sätze', String(b.saetze), v?.saetze),
      kasten('Volumen', `${zahl(b.volumen)} kg`, v ? `${zahl(v.volumen)} kg` : undefined)),
    neu('p', { class: 'hinweis' }, `Volumen ist Gewicht mal Wiederholungen. ${v ? `Verglichen mit «${b.name}» vom ${p.formatiereDatum(v.datum)}.` : 'Beim nächsten Mal siehst du hier den Vergleich.'}`),
    neu('ul', { class: 'liste bericht-liste' }, b.uebungen.map((x) => neu('li', {},
      uebungMit(x.uebungId) ? vorschaubild(uebungMit(x.uebungId)) : null,
      neu('div', { class: 'text' }, neu('strong', {}, x.uebungName), neu('span', {}, p.saetzeZeile(x.saetze)), x.vorher && neu('small', {}, `Bester Satz vorher ${p.satzText(x.vorher)}`), x.notiz && neu('small', {}, x.notiz)),
      neu('span', { class: `vergleich ${x.vergleich}` }, VERGLEICH[x.vergleich])))));
  return true;
}
