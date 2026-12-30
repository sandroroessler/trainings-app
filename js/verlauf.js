// Vergangene Trainings und Übergabe an Obsidian
import * as p from './protokoll.js';
import { $, neu, aendere, melde, zustand, heute } from './basis.js';
import { satzListe } from './uebungen.js';

const offeneTage = new Set();
function zeigeTage() {
  const tage = p.gruppiereNachTag(zustand.daten.saetze).reverse();
  $('tage').replaceChildren(...(tage.length ? tage.map((t, i) => {
    const anzahl = t.uebungen.reduce((n, u) => n + u.saetze.length, 0);
    const block = neu('details', { open: offeneTage.has(t.datum) || (i === 0 && !offeneTage.size) },
      neu('summary', {}, neu('strong', {}, t.datum === heute() ? 'Heute' : p.formatiereDatum(t.datum)), neu('small', {}, `${t.uebungen.length === 1 ? '1 Übung' : `${t.uebungen.length} Übungen`}, ${anzahl === 1 ? '1 Satz' : `${anzahl} Sätze`}`)),
      neu('div', { class: 'reihe still' }, zustand.daten.trainings.filter((x) => x.datum === t.datum).map((x) => neu('a', { class: 'knopf', href: `#/bericht/${x.id}` }, `Zusammenfassung ${x.name}`))),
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
