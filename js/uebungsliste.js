// Übungsliste mit Suche und Filtern. Wird auf der Seite «Übungen» und beim Auswählen gebraucht.
import { $, neu, zustand, alleUebungen, uebungsZeile } from './basis.js';
import { ARTEN, filtere, geraetName } from './katalog.js';
import { MUSKELN } from './muskeln.js';
import { GERAETE } from './geraeteliste.js';

const PORTION = 40; // So viele Zeilen aufs Mal zeichnen. Damit bleibt auch eine sehr lange Liste schnell.
let nummer = 0;

export function erstelleListe(ort, zeile) {
  const f = {};
  let sichtbar = PORTION;
  let treffer = [];
  const id = `suche-${++nummer}`;
  const neuSuchen = () => { sichtbar = PORTION; zeichne(); };

  const suche = neu('input', { type: 'search', id, placeholder: 'Übung suchen', autocomplete: 'off', enterkeyhint: 'search', 'aria-label': 'Übung suchen', oninput: () => { f.text = suche.value; neuSuchen(); } });
  const auswahl = (name, feld, werte) => neu('select', { 'aria-label': name, onchange: (e) => { f[feld] = e.target.value; neuSuchen(); } }, neu('option', { value: '' }, name), Object.entries(werte).map(([w, t]) => neu('option', { value: w }, t)));
  const muskel = auswahl('Alle Muskeln', 'muskel', Object.fromEntries(Object.entries(MUSKELN).map(([g, m]) => [g, m.name])));
  const geraet = auswahl('Alle Geräte', 'geraet', { ohne: geraetName('ohne'), ...GERAETE });
  const knopf = (text, an, wirkung) => { const k = neu('button', { onclick: () => { wirkung(); neuSuchen(); } }, text); return { k, an }; };
  const knoepfe = [
    knopf('Favoriten', () => f.nurFavoriten, () => { f.nurFavoriten = !f.nurFavoriten; }),
    knopf('Meine Geräte', () => f.nurMeine, () => { f.nurMeine = !f.nurMeine; }),
    ...Object.entries(ARTEN).map(([a, t]) => knopf(t, () => f.art === a, () => { f.art = f.art === a ? '' : a; })),
  ];
  const anzahl = neu('p', { class: 'hinweis', role: 'status' });
  const liste = neu('ul', { class: 'liste' });
  const ende = neu('div', { class: 'listen-ende' });
  const zurueck = neu('button', { class: 'zweit', onclick: leere }, 'Suche und Filter löschen');

  function leere() {
    for (const k of Object.keys(f)) delete f[k];
    suche.value = muskel.value = geraet.value = '';
    neuSuchen();
  }
  const mehr = () => {
    const da = liste.children.length;
    liste.append(...treffer.slice(da, sichtbar).map((u) => neu('li', {}, zeile(u))));
    ende.hidden = sichtbar >= treffer.length;
  };
  function zeichne() {
    const { favoriten, einstellungen } = zustand.daten;
    for (const { k, an } of knoepfe) k.setAttribute('aria-pressed', String(Boolean(an())));
    treffer = filtere(alleUebungen(), f, { favoriten, geraete: einstellungen.geraete });
    anzahl.textContent = treffer.length === 1 ? '1 Übung' : treffer.length ? `${treffer.length} Übungen` : f.nurFavoriten && !favoriten.length ? 'Du hast noch keine Favoriten. Tippe bei einer Übung auf «Favorit».' : 'Keine Übung gefunden.';
    zurueck.hidden = treffer.length > 0;
    liste.replaceChildren();
    mehr();
  }
  new IntersectionObserver((e) => { if (e[0].isIntersecting && sichtbar < treffer.length) { sichtbar += PORTION; mehr(); } }, { rootMargin: '600px' }).observe(ende);
  ort.replaceChildren(
    neu('div', { class: 'suchfeld' }, suche, neu('div', { class: 'zwei' }, muskel, geraet)),
    neu('div', { class: 'filter', role: 'group', 'aria-label': 'Filter' }, knoepfe.map((x) => x.k)),
    neu('div', { class: 'treffer' }, anzahl, zurueck), liste, ende);
  return { zeichne, leere };
}

// ---------- Übung aus einer Liste auswählen

let wahl;
let danach;
export function waehleUebung(dann) {
  danach = dann;
  wahl ??= erstelleListe($('auswahl-liste'), (u) => neu('button', { class: 'zeile', onclick: () => { $('auswahl').close(); danach(u); } },
    uebungsZeile(u, undefined, neu('span', { class: 'plus', 'aria-hidden': 'true' }, '+'))));
  $('auswahl').showModal();
  wahl.leere();
  $('auswahl').scrollTop = 0;
}
