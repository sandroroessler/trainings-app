// Eigene Übungen anlegen, ändern und löschen
import { neueId } from './modell.js';
import { $, neu, aendere, melde, zustand, gehe, zeigeFehler } from './basis.js';
import { ARTEN, MESSUNGEN, geraetName } from './katalog.js';
import { MUSKELN } from './muskeln.js';
import { GERAETE } from './geraeteliste.js';

let offen = null;

const kaestchen = (vor) => Object.entries(MUSKELN).map(([g, m]) => neu('label', { class: 'schalter' }, neu('input', { type: 'checkbox', value: g, 'data-gruppe': vor }), neu('span', {}, m.name)));
const gewaehlte = (vor) => [...document.querySelectorAll(`[data-gruppe="${vor}"]:checked`)].map((k) => k.value);

export function oeffneEigene(uebung) {
  offen = uebung ?? null;
  const x = uebung ?? { name: '', art: 'kraft', geraet: 'ohne', messung: 'koerper', haupt: [], neben: [], text: '' };
  $('eigene-titel').textContent = uebung ? 'Eigene Übung ändern' : 'Eigene Übung';
  for (const feld of ['name', 'art', 'geraet', 'messung', 'text']) $(`eigene-${feld}`).value = x[feld];
  for (const k of document.querySelectorAll('[data-gruppe]')) k.checked = x[k.dataset.gruppe].includes(k.value);
  zeigeFehler('eigene-fehler');
  $('eigene-loeschen').hidden = !uebung;
  $('eigene-blatt').showModal();
  $('eigene-blatt').scrollTop = 0;
}

export function richteEigeneEin() {
  const fuelle = (id, werte) => $(id).replaceChildren(...Object.entries(werte).map(([w, t]) => neu('option', { value: w }, t)));
  fuelle('eigene-art', ARTEN);
  fuelle('eigene-geraet', { ohne: geraetName('ohne'), ...GERAETE });
  fuelle('eigene-messung', MESSUNGEN);
  $('eigene-haupt').append(...kaestchen('haupt'));
  $('eigene-neben').append(...kaestchen('neben'));
  $('eigene-neu').addEventListener('click', () => oeffneEigene());
  $('eigene-formular').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('eigene-name').value.trim();
    const haupt = gewaehlte('haupt');
    if (!name || !haupt.length) {
      if (name) zeigeFehler('eigene-fehler', 'Kreuze mindestens einen Hauptmuskel an.');
      else zeigeFehler('eigene-fehler', 'Gib der Übung einen Namen.', ['eigene-name']);
      return;
    }
    const x = { id: offen?.id ?? `eigene-${neueId()}`, name, art: $('eigene-art').value, geraet: $('eigene-geraet').value, messung: $('eigene-messung').value, haupt, neben: gewaehlte('neben').filter((g) => !haupt.includes(g)), text: $('eigene-text').value.trim() };
    $('eigene-blatt').close();
    const neuDa = !offen;
    if (!aendere((d) => { d.eigeneUebungen = neuDa ? [...d.eigeneUebungen, x] : d.eigeneUebungen.map((y) => (y.id === x.id ? x : y)); })) return;
    melde(neuDa ? 'Übung angelegt' : 'Änderung gespeichert');
    if (neuDa) gehe(`uebung/${x.id}`);
  });
  $('eigene-loeschen').addEventListener('click', () => {
    const { id, name } = offen;
    if (zustand.daten.training?.uebungen.some((e) => e.uebungId === id) || zustand.daten.workouts.some((w) => w.uebungen.some((e) => e.uebungId === id))) {
      zeigeFehler('eigene-fehler', 'Diese Übung steckt noch in einem Workout oder im laufenden Training. Entferne sie zuerst dort.');
      return;
    }
    if (!confirm(`«${name}» löschen? Deine eingetragenen Sätze bleiben erhalten.`)) return;
    $('eigene-blatt').close();
    gehe('uebungen');
    if (aendere((d) => { d.eigeneUebungen = d.eigeneUebungen.filter((x) => x.id !== id); d.favoriten = d.favoriten.filter((x) => x !== id); })) melde('Übung gelöscht');
  });
}
