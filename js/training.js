// Das laufende Training auf einer Seite und die Zusammenfassung am Schluss
import * as p from './protokoll.js';
import * as m from './modell.js';
import { $, neu, aendere, melde, zustand, heute, gehe, uebungMit, uebungsZeile, vorschaubild, richteZaehlerEin, setzeFelder, liesFelder, waehleUebung } from './basis.js';
import { startePause, stoppeUhr } from './timer.js';
import { aufwaermBlock, aufwaermenOffen, mitAufwaermen } from './aufwaermblock.js';
import { AUFWAERM_PAUSE } from './aufwaermen.js';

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

function speichereSatz(i, j, werte) {
  const t = laufend();
  const e = t.uebungen[i];
  const u = uebungMit(e.uebungId);
  const jetzt = new Date();
  const id = p.neueId(jetzt.getTime());
  const ok = aendere((d) => {
    d.saetze.push({
      id, datum: p.lokalesDatum(jetzt), zeit: jetzt.toISOString(), trainingId: t.id, uebungId: u.id, uebungName: u.nameImProtokoll, messung: u.messung,
      gewicht: werte.gewicht, wiederholungen: werte.wiederholungen, ...(e.saetze[j].art === 'aufwaermen' && { art: 'aufwaermen' }), ...(werte.notiz && { notiz: werte.notiz }), gesendet: false,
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

let offen = null; // { i, j }
function oeffneSatz(i, j) {
  const t = laufend();
  const e = t.uebungen[i];
  const u = uebungMit(e.uebungId);
  const satz = m.erledigterSatz(zustand.daten.saetze, e.saetze[j]);
  const werte = satz ?? m.vorschlag(e, j, u, zustand.daten.saetze, t.id);
  offen = { i, j, satz };
  $('blatt-titel').textContent = `${u.name}, ${satzName(e, j)}`;
  setzeFelder('blatt-', u, werte);
  $('blatt-notiz').value = satz?.notiz ?? '';
  $('blatt-speichern').textContent = satz ? 'Änderung speichern' : 'Satz speichern';
  $('blatt-loeschen').textContent = satz ? 'Eintrag löschen' : 'Satz aus dem Training entfernen';
  $('satz-blatt').showModal();
}

const satzName = (e, j) => {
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
  const uebungImBlatt = () => uebungMit(laufend().uebungen[offen.i].uebungId);
  richteZaehlerEin($('satz-blatt'), uebungImBlatt);
  $('blatt-formular').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const werte = liesFelder('blatt-', uebungImBlatt());
    if (!werte) return;
    const notiz = $('blatt-notiz').value.trim();
    const { i, j, satz } = offen;
    $('satz-blatt').close();
    if (satz) {
      aendere((d) => {
        const s = d.saetze.find((x) => x.id === satz.id);
        Object.assign(s, werte);
        if (notiz) s.notiz = notiz; else delete s.notiz;
      });
    } else speichereSatz(i, j, { ...werte, notiz });
  });
  $('blatt-loeschen').addEventListener('click', () => {
    const { i, j, satz } = offen;
    if (satz && !confirm(`${p.satzText(satz)} löschen?`)) return;
    $('satz-blatt').close();
    aendere((d) => {
      if (satz) {
        d.saetze = d.saetze.filter((s) => s.id !== satz.id);
        delete d.training.uebungen[i].saetze[j].satzId;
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
  gehe(id ? `bericht/${id}` : 'workouts');
}

// ---------- Trainingsseite

function satzZeile(t, i, j, dran) {
  const e = t.uebungen[i];
  const u = uebungMit(e.uebungId);
  const satz = m.erledigterSatz(zustand.daten.saetze, e.saetze[j]);
  const werte = satz ?? m.vorschlag(e, j, u, zustand.daten.saetze, t.id);
  const text = p.satzText({ ...werte, messung: u.messung });
  const name = satzName(e, j);
  const zusatz = satz?.notiz ?? (werte.zuletzt ? `Letztes Mal ${p.satzText(werte.zuletzt)}` : '');
  return neu('li', { class: `satz-zeile${satz ? ' erledigt' : ''}${dran ? ' dran' : ''}` },
    neu('button', { class: 'satz-werte', 'aria-label': `${name}, ${text}, ändern`, onclick: () => oeffneSatz(i, j) },
      neu('span', { class: 'nr' }, e.saetze[j].art === 'aufwaermen' ? 'Aufw.' : name.replace('Satz ', '')),
      neu('span', {}, neu('strong', {}, text), zusatz && neu('small', {}, zusatz))),
    neu('button', { class: 'haken', 'aria-pressed': String(Boolean(satz)), 'aria-label': satz ? `${name} erledigt, ändern` : `${name} mit ${text} eintragen`, onclick: () => (satz ? oeffneSatz(i, j) : speichereSatz(i, j, werte)) },
      satz ? '✓' : dran ? 'Fertig' : ''));
}

export function zeigeTraining() {
  const t = laufend();
  if (!t) return false;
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
      neu('ol', { class: 'satz-liste' }, e.saetze.map((_, j) => satzZeile(t, i, j, j === naechster))),
      notiz ? neu('p', { class: 'notiz' }, notiz) : alteNotiz ? neu('p', { class: 'notiz' }, `Notiz vom letzten Mal: ${alteNotiz}`) : null,
      neu('div', { class: 'reihe still' },
        neu('button', { onclick: () => aendere((d) => { d.training.uebungen[i].saetze.push({ art: 'normal' }); }) }, 'Satz dazu'),
        neu('button', { onclick: () => oeffneNotiz(u.id) }, notiz ? 'Notiz ändern' : 'Notiz')));
  }));
  return true;
}

// ---------- Zusammenfassung

const VERGLEICH = { mehr: '▲ stärker', gleich: '= gleich', weniger: '▼ weniger', neu: 'zum ersten Mal' };
const zahl = (n) => p.formatiereZahl(n);

export function zeigeBericht(id) {
  const b = m.bericht(zustand.daten, id);
  if (!b) return false;
  $('bericht-name').textContent = b.name;
  $('bericht-datum').textContent = p.formatiereDatum(b.datum);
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
      neu('div', { class: 'text' }, neu('strong', {}, x.uebungName), neu('span', {}, x.saetze.map(p.satzText).join(', ')), x.vorher && neu('small', {}, `Bester Satz vorher ${p.satzText(x.vorher)}`), x.notiz && neu('small', {}, x.notiz)),
      neu('span', { class: `vergleich ${x.vergleich}` }, VERGLEICH[x.vergleich])))));
  return true;
}
