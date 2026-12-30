// Vergangene Trainings, Fortschritt als Diagramm und Übergabe an Obsidian
import * as p from './protokoll.js';
import { $, neu, aendere, melde, zustand, heute, uebungMit } from './basis.js';
import { satzListe } from './uebungen.js';

let gewaehlt = null;
const offeneTage = new Set();
const SVG = 'http://www.w3.org/2000/svg';
const svg = (tag, a = {}, text) => {
  const e = document.createElementNS(SVG, tag);
  for (const [k, w] of Object.entries(a)) e.setAttribute(k, w);
  if (text !== undefined) e.textContent = text;
  return e;
};
const kurz = (datum) => p.formatiereDatum(datum).slice(0, 6);

function diagramm({ punkte, einheit }) {
  const [B, H, L, R, O, U] = [340, 190, 40, 16, 14, 26];
  const werte = punkte.map((x) => x.wert);
  let [min, max] = [Math.min(...werte), Math.max(...werte)];
  const rand = Math.max((max - min) * 0.25, max * 0.08, 1);
  min = Math.max(0, Math.floor(min - rand));
  max = Math.ceil(max + rand);
  const tag = (d) => new Date(`${d}T12:00`).getTime();
  const [t0, t1] = [tag(punkte[0].datum), tag(punkte.at(-1).datum)];
  const x = (d) => L + ((tag(d) - t0) / (t1 - t0 || 1)) * (B - L - R);
  const y = (w) => O + (1 - (w - min) / (max - min)) * (H - O - U);
  const bild = svg('svg', { viewBox: `0 0 ${B} ${H}`, role: 'img', 'aria-label': `Verlauf von ${kurz(punkte[0].datum)} bis ${kurz(punkte.at(-1).datum)}, zuletzt ${p.formatiereZahl(werte.at(-1))} ${einheit}` });
  for (const w of [min, (min + max) / 2, max]) {
    bild.append(svg('line', { x1: L, x2: B - R, y1: y(w), y2: y(w), class: 'gitter' }), svg('text', { x: L - 8, y: y(w) + 4, 'text-anchor': 'end' }, p.formatiereZahl(Math.round(w * 10) / 10)));
  }
  bild.append(svg('text', { x: L, y: H - 6 }, kurz(punkte[0].datum)), svg('text', { x: B - R, y: H - 6, 'text-anchor': 'end' }, kurz(punkte.at(-1).datum)));
  bild.append(svg('polyline', { points: punkte.map((q) => `${x(q.datum)},${y(q.wert)}`).join(' '), class: 'linie' }));
  const zeiger = svg('line', { y1: O, y2: H - U, class: 'zeiger' });
  const marke = svg('circle', { r: 6, class: 'marke' });
  if (punkte.length <= 20) for (const q of punkte) bild.append(svg('circle', { cx: x(q.datum), cy: y(q.wert), r: 4, class: 'punkt' }));
  bild.append(zeiger, marke);
  const anzeige = neu('p', { class: 'ablesen', 'aria-live': 'polite' });
  const waehle = (q) => {
    zeiger.setAttribute('x1', x(q.datum));
    zeiger.setAttribute('x2', x(q.datum));
    marke.setAttribute('cx', x(q.datum));
    marke.setAttribute('cy', y(q.wert));
    anzeige.replaceChildren(neu('strong', {}, `${p.formatiereZahl(q.wert)} ${einheit}`), ` am ${p.formatiereDatum(q.datum)}`);
  };
  const lies = (e) => {
    const r = bild.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * B;
    waehle(punkte.reduce((a, b) => (Math.abs(x(b.datum) - px) < Math.abs(x(a.datum) - px) ? b : a)));
  };
  bild.addEventListener('pointerdown', lies);
  bild.addEventListener('pointermove', lies);
  waehle(punkte.at(-1));
  return [anzeige, bild];
}

function zeigeFortschritt() {
  const { saetze } = zustand.daten;
  const bekannte = zustand.uebungen.filter((u) => saetze.some((s) => s.uebungId === u.id));
  $('fortschritt').hidden = !bekannte.length;
  if (!bekannte.length) return;
  if (!bekannte.some((u) => u.id === gewaehlt)) gewaehlt = [...saetze].reverse().find((s) => uebungMit(s.uebungId)).uebungId;
  $('fortschritt-wahl').replaceChildren(...bekannte.map((u) => neu('option', { value: u.id, selected: u.id === gewaehlt }, u.nameImProtokoll)));
  $('fortschritt-wahl').onchange = (e) => { gewaehlt = e.target.value; zeigeFortschritt(); };
  const f = p.fortschritt(saetze, gewaehlt, uebungMit(gewaehlt).messung);
  const was = { kg: 'Schwerstes Gewicht', s: 'Längste Zeit', 'Wdh.': 'Meiste Wiederholungen' }[f.einheit];
  $('fortschritt-inhalt').replaceChildren(
    neu('dl', { class: 'kennzahlen' },
      neu('div', {}, neu('dt', {}, 'Bester Satz'), neu('dd', {}, p.satzText(f.bester))),
      neu('div', {}, neu('dt', {}, 'Trainings'), neu('dd', {}, String(f.punkte.length))),
      neu('div', {}, neu('dt', {}, 'Sätze'), neu('dd', {}, String(f.saetze)))),
    neu('h3', {}, `${was} pro Training`),
    ...(f.punkte.length > 1 ? diagramm(f) : [neu('p', { class: 'hinweis' }, 'Ab dem zweiten Trainingstag mit dieser Übung siehst du hier deine Entwicklung.')]));
}

function zeigeTage() {
  const tage = p.gruppiereNachTag(zustand.daten.saetze).reverse();
  $('tage').replaceChildren(...(tage.length ? tage.map((t, i) => {
    const anzahl = t.uebungen.reduce((n, u) => n + u.saetze.length, 0);
    const block = neu('details', { open: offeneTage.has(t.datum) || (i === 0 && !offeneTage.size) },
      neu('summary', {}, neu('strong', {}, t.datum === heute() ? 'Heute' : p.formatiereDatum(t.datum)), neu('small', {}, `${t.uebungen.length === 1 ? '1 Übung' : `${t.uebungen.length} Übungen`}, ${anzahl === 1 ? '1 Satz' : `${anzahl} Sätze`}`)),
      ...t.uebungen.flatMap((u) => [neu('h3', {}, u.uebungName), satzListe(u.saetze)]));
    block.addEventListener('toggle', () => { if (block.open) offeneTage.add(t.datum); else offeneTage.delete(t.datum); });
    return block;
  }) : [neu('p', { class: 'hinweis' }, 'Noch nichts gespeichert. Wähle eine Übung und trage deinen ersten Satz ein.')]));
}

// ---------- Obsidian

const ungesendet = () => zustand.daten.saetze.filter((s) => !s.gesendet);

function zeigeObsidian() {
  const { daten } = zustand;
  const offen = ungesendet();
  const { vault, notiz } = daten.einstellungen;
  const bereit = Boolean(vault && notiz);
  const wartet = daten.wartetAufBestaetigung.length > 0;
  const knopf = $('obsidian');
  const aktiv = offen.length > 0 && bereit && !wartet;
  knopf.setAttribute('aria-disabled', String(!aktiv));
  if (aktiv) knopf.href = p.obsidianAdresse(daten.einstellungen, p.obsidianText(offen));
  else knopf.removeAttribute('href');
  $('rueckfrage').hidden = !wartet;
  $('obsidian-hinweis').textContent = wartet ? ''
    : !bereit ? 'Trage zuerst unter «Mehr» das Obsidian-Ziel ein.'
    : offen.length ? `${offen.length === 1 ? '1 Satz wird' : `${offen.length} Sätze werden`} an «${notiz}» angehängt.`
    : daten.saetze.length ? 'Alles ist bereits gesendet.' : 'Speichere zuerst einen Satz.';
}

export function zeigeVerlauf() {
  zeigeFortschritt();
  zeigeTage();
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
