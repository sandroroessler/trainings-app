// Vergangene Trainings und Übergabe an Obsidian
import * as p from './protokoll.js';
import * as m from './modell.js';
import { zeigeAnalyse } from './analyse.js';
import { $, neu, aendere, melde, zustand, heute, imBeispiel } from './basis.js';
import { waehleUebung } from './uebungsliste.js';
import { trageSatzNach } from './training.js';
import { satzListe } from './uebungen.js';

let monat = null; // [Jahr, Monat ab 0]
let tag = null;
const MONATE = (j, m) => new Date(j, m, 1).toLocaleDateString('de-CH', { month: 'long', year: 'numeric' });
const anzahlText = (n, eins, viele) => (n === 1 ? `1 ${eins}` : `${n} ${viele}`);

function zeigeKalender() {
  const { saetze } = zustand.daten;
  const proTag = Map.groupBy ? Map.groupBy(saetze, (s) => s.datum) : saetze.reduce((k, s) => k.set(s.datum, [...(k.get(s.datum) ?? []), s]), new Map());
  tag ??= saetze.reduce((n, s) => (s.datum > n ? s.datum : n), '') || heute();
  monat ??= [Number(tag.slice(0, 4)), Number(tag.slice(5, 7)) - 1];
  const [j, mo] = monat;
  const blaettere = (n) => { const d = new Date(j, mo + n, 1); monat = [d.getFullYear(), d.getMonth()]; zeigeKalender(); };
  $('kalender-titel').textContent = MONATE(j, mo);
  $('kalender-zurueck').onclick = () => blaettere(-1);
  $('kalender-vor').onclick = () => blaettere(1);
  $('kalender-vor').disabled = p.lokalesDatum(new Date(j, mo + 1, 1)) > heute();
  const erster = (new Date(j, mo, 1).getDay() + 6) % 7;
  const tage = new Date(j, mo + 1, 0).getDate();
  $('kalender').replaceChildren(...['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map((t) => neu('span', { class: 'wochentag', 'aria-hidden': 'true' }, t)),
    ...Array.from({ length: erster }, () => neu('span')),
    ...Array.from({ length: tage }, (_, i) => {
      const d = p.lokalesDatum(new Date(j, mo, i + 1));
      const n = proTag.get(d)?.length ?? 0;
      return neu('button', { class: n ? 'trainiert' : '', disabled: d > heute(), 'aria-pressed': String(d === tag), 'aria-current': d === heute() && 'date', 'aria-label': `${p.formatiereDatum(d)}${n ? `, ${anzahlText(n, 'Satz', 'Sätze')}` : ''}`, onclick: () => { tag = d; zeigeKalender(); } }, neu('span', {}, String(i + 1)));
    }));
  zeigeTag(proTag.get(tag) ?? []);
}

let offen = false; // Sätze des Tages aufgeklappt
function zeigeTag(saetze) {
  const { daten } = zustand;
  const [t] = p.gruppiereNachTag(saetze);
  const name = p.tagText(tag, heute());
  const berichte = daten.trainings.filter((x) => x.datum === tag).map((x) => m.bericht(daten, x.id));
  const nachtragen = neu('button', { class: 'textknopf', onclick: () => waehleUebung((u) => trageSatzNach(u, tag)) }, 'Satz nachtragen');
  const alle = t && neu('details', { open: offen }, neu('summary', {}, neu('span', {}, berichte.length ? 'Alle Sätze' : name), neu('small', {}, anzahlText(saetze.length, 'Satz', 'Sätze'))),
    t.uebungen.flatMap((u) => [neu('h3', {}, u.uebungName), satzListe(u.saetze)]), nachtragen);
  alle?.addEventListener('toggle', () => { offen = alle.open; });
  $('tag').replaceChildren(
    ...berichte.map((b) => neu('a', { class: 'zeile', href: `#/bericht/${b.id}` }, neu('span', { class: 'text' }, neu('strong', {}, b.name), neu('small', {}, `${name}, ${b.minuten} Min., ${anzahlText(b.saetze, 'Satz', 'Sätze')}`)), neu('span', { class: 'pfeil', 'aria-hidden': 'true' }))),
    alle ?? neu('div', { class: 'zeile' }, neu('span', { class: 'text' }, neu('strong', {}, name), neu('small', {}, 'Nichts eingetragen')), nachtragen));
}

// ---------- Obsidian

const ungesendet = () => zustand.daten.saetze.filter((s) => !s.gesendet);

function zeigeObsidian() {
  const { daten } = zustand;
  const offen = ungesendet();
  const { vault, notiz } = daten.einstellungen;
  const bereit = Boolean(vault && notiz) && !imBeispiel;
  const wartet = daten.wartetAufBestaetigung.length > 0;
  const knopf = $('obsidian');
  const aktiv = offen.length > 0 && bereit && !wartet;
  knopf.setAttribute('aria-disabled', String(!aktiv));
  if (aktiv) knopf.href = p.obsidianAdresse(daten.einstellungen, p.obsidianText(offen));
  else knopf.removeAttribute('href');
  $('rueckfrage').hidden = !wartet;
  $('obsidian-hinweis').textContent = wartet ? ''
    : imBeispiel ? 'Im Beispiel wird nichts gesendet.'
    : !bereit ? 'Trage zuerst in den Einstellungen das Obsidian-Ziel ein.'
    : offen.length ? `${offen.length === 1 ? '1 Satz wird' : `${offen.length} Sätze werden`} an «${notiz}» angehängt.`
    : daten.saetze.length ? 'Alles ist bereits gesendet.' : 'Speichere zuerst einen Satz.';
}

export function zeigeVerlauf() {
  zeigeKalender();
  zeigeAnalyse();
  zeigeObsidian();
}

export function richteVerlaufEin() {
  $('obsidian').addEventListener('click', (e) => {
    if ($('obsidian').getAttribute('aria-disabled') === 'true') {
      e.preventDefault();
      return;
    }
    // Der Link öffnet Obsidian selbst. Die Rückfrage erscheint erst danach, damit er noch gültig ist.
    const ids = ungesendet().map((s) => s.id);
    setTimeout(() => aendere((d) => { d.wartetAufBestaetigung = ids; }), 0);
  });
  $('angekommen').addEventListener('click', () => aendere((d) => {
    const ids = new Set(d.wartetAufBestaetigung);
    for (const s of d.saetze) if (ids.has(s.id)) s.gesendet = true;
    d.wartetAufBestaetigung = [];
  }));
  $('nicht-angekommen').addEventListener('click', () => {
    if (aendere((d) => { d.wartetAufBestaetigung = []; })) melde('Prüfe das Obsidian-Ziel und sende nochmals.');
  });
  $('kopieren').addEventListener('click', async () => {
    const ids = new Set(zustand.daten.wartetAufBestaetigung);
    try {
      await navigator.clipboard.writeText(p.obsidianText(zustand.daten.saetze.filter((s) => ids.has(s.id))));
      melde('Kopiert. Füge den Text in deine Notiz ein.');
    } catch {
      melde('Kopieren hat nicht geklappt.');
    }
  });
}
