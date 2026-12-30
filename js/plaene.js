// Eigene Trainingspläne zusammenstellen, ordnen und starten
import * as p from './protokoll.js';
import { $, neu, aendere, melde, zustand, gehe, uebungMit, uebungsZeile } from './basis.js';
import { starteTraining, uebungsListe } from './uebungen.js';

const saetzeText = (n) => (n === 1 ? '1 Satz' : `${n} Sätze`);
const inhalt = (plan) => plan.uebungen.map((u) => uebungMit(u.uebungId)?.name).filter(Boolean).join(', ') || 'Noch keine Übungen';

function legeAn(name, uebungen = []) {
  const plan = { id: p.neueId(), name, uebungen };
  return aendere((d) => { d.plaene.push(plan); }) ? plan : null;
}

export function zeigePlaene() {
  const { plaene } = zustand.daten;
  $('plaene-liste').replaceChildren(...(plaene.length
    ? plaene.map((plan) => neu('article', { class: 'karte' },
      neu('h3', {}, plan.name), neu('p', { class: 'hinweis' }, inhalt(plan)),
      neu('div', { class: 'reihe' },
        neu('button', { class: 'betont', onclick: () => starteTraining(plan) }, 'Starten'),
        neu('a', { href: `#/plan/${plan.id}`, class: 'knopf' }, 'Bearbeiten'))))
    : [neu('p', { class: 'hinweis' }, 'Du hast noch keinen Plan. Erstelle einen eigenen oder übernimm unten einen Vorschlag.')]));
  $('vorlagen-liste').replaceChildren(...zustand.vorlagen.map((v) => neu('article', { class: 'karte' },
    neu('h3', {}, v.name), neu('p', { class: 'hinweis' }, inhalt(v)),
    neu('div', { class: 'reihe' }, neu('button', {
      onclick: () => { if (legeAn(v.name, structuredClone(v.uebungen))) melde(`«${v.name}» übernommen. Du kannst den Plan frei ändern.`); },
    }, 'Übernehmen')))));
}

export function neuerPlan() {
  const plan = legeAn(`Mein Plan ${zustand.daten.plaene.length + 1}`);
  if (plan) gehe(`plan/${plan.id}`);
}

const aenderePlan = (id, aenderung) => aendere((d) => { aenderung(d.plaene.find((x) => x.id === id)); });

export function zeigePlan(id) {
  const plan = zustand.daten.plaene.find((x) => x.id === id);
  if (!plan) return false;
  if (document.activeElement !== $('plan-name')) $('plan-name').value = plan.name;
  $('plan-name').onchange = (e) => {
    const name = e.target.value.trim();
    if (name) aenderePlan(id, (x) => { x.name = name; });
    else e.target.value = plan.name;
  };
  const summe = plan.uebungen.reduce((n, u) => n + u.saetze, 0);
  $('plan-summe').textContent = plan.uebungen.length ? `${plan.uebungen.length === 1 ? '1 Übung' : `${plan.uebungen.length} Übungen`}, zusammen ${saetzeText(summe)}` : 'Füge unten deine erste Übung hinzu.';
  $('plan-uebungen').replaceChildren(...plan.uebungen.map((eintrag, i) => {
    const u = uebungMit(eintrag.uebungId);
    const name = u?.name ?? 'Unbekannte Übung';
    const setze = (n) => aenderePlan(id, (x) => { x.uebungen[i].saetze = Math.max(1, Math.min(20, n)); });
    const schiebe = (n) => aenderePlan(id, (x) => { x.uebungen = p.verschiebe(x.uebungen, i, n); });
    const weg = neu('button', { class: 'weg', 'aria-label': `${name} aus dem Plan entfernen`, onclick: () => aenderePlan(id, (x) => { x.uebungen.splice(i, 1); }) }, 'Entfernen');
    return neu('li', { class: 'plan-eintrag' },
      neu('div', { class: 'zeile' }, u ? uebungsZeile(u, undefined, weg) : [name, weg]),
      neu('div', { class: 'reihe' },
        neu('button', { 'aria-label': `${name}: ein Satz weniger`, disabled: eintrag.saetze <= 1, onclick: () => setze(eintrag.saetze - 1) }, '−'),
        neu('span', { class: 'anzahl' }, saetzeText(eintrag.saetze)),
        neu('button', { 'aria-label': `${name}: ein Satz mehr`, disabled: eintrag.saetze >= 20, onclick: () => setze(eintrag.saetze + 1) }, '+'),
        neu('button', { 'aria-label': `${name} nach oben`, disabled: i === 0, onclick: () => schiebe(i - 1) }, '↑'),
        neu('button', { 'aria-label': `${name} nach unten`, disabled: i === plan.uebungen.length - 1, onclick: () => schiebe(i + 1) }, '↓')));
  }));
  $('plan-starten').onclick = () => starteTraining(zustand.daten.plaene.find((x) => x.id === id));
  $('plan-starten').disabled = !plan.uebungen.length;
  $('plan-hinzufuegen').onclick = () => {
    $('auswahl-liste').replaceChildren(...uebungsListe((u) => neu('button', {
      class: 'zeile',
      disabled: zustand.daten.plaene.find((x) => x.id === id).uebungen.some((x) => x.uebungId === u.id),
      onclick: () => {
        if (aenderePlan(id, (x) => { x.uebungen.push({ uebungId: u.id, saetze: 3 }); })) melde(`${u.name} hinzugefügt`);
        $('auswahl').close();
      },
    }, uebungsZeile(u, undefined, neu('span', { class: 'plus', 'aria-hidden': 'true' }, '+')))));
    $('auswahl').showModal();
    $('auswahl').scrollTop = 0;
  };
  $('plan-loeschen').onclick = () => {
    if (!confirm(`Plan «${plan.name}» löschen? Deine gespeicherten Sätze bleiben erhalten.`)) return;
    gehe('plaene');
    aendere((d) => { d.plaene = d.plaene.filter((x) => x.id !== id); });
  };
  return true;
}
