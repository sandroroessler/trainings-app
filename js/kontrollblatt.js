// Seite «Kontrolle» und die Erinnerung daran auf der Startseite. Gerechnet wird in kontrolle.js.
import * as p from './protokoll.js';
import { naechsteKontrolle, danach, pruefe, TAGE } from './kontrolle.js';
import { $, neu, aendere, melde, zustand, heute, gehe } from './basis.js';

let schlapp = false;
const zahl = (n) => p.formatiereZahl(n);
const mitZeichen = (n) => `${n > 0 ? '+' : n < 0 ? '−' : '±'}${zahl(Math.abs(n))}`;

export function zeigeKontrollHinweis() {
  const tag = naechsteKontrolle(zustand.daten);
  const faellig = Boolean(tag) && tag <= heute() && !zustand.daten.training;
  $('start-kontrolle').hidden = !faellig;
  if (faellig) $('start-kontrolle').replaceChildren(neu('p', {}, neu('strong', {}, 'Zeit für die Kontrolle'), neu('small', {}, 'Gewicht, Bauch und Kraft')), neu('a', { class: 'zweit', href: '#/kontrolle' }, 'Ansehen'));
}

export function zeigeKontrolle() {
  const r = pruefe(zustand.daten, heute(), { schlapp });
  const { gewicht: g, bauch: b, kraft: k } = r;
  const zeile = (titel, wert, zusatz, ziel) => neu('li', {}, neu('a', { class: 'zeile', href: ziel }, neu('span', { class: 'text' }, neu('strong', {}, titel), neu('small', {}, zusatz)), neu('span', { class: 'wert' }, wert)));
  $('kontrolle-rat').replaceChildren(...[
    neu('h2', {}, r.titel), neu('p', {}, r.text),
    r.limit && neu('button', { class: 'haupt', onclick: () => setzeLimit(r.limit) }, `Limit auf ${zahl(r.limit)} kcal setzen`),
  ].filter(Boolean));
  $('kontrolle-werte').replaceChildren(
    zeile('Gewicht', g.jetzt === null ? 'fehlt' : `${zahl(g.jetzt)} kg`, g.proWoche === null ? 'Schnitt der letzten 7 Tage' : `${mitZeichen(Math.round(g.proWoche * 10) / 10)} kg pro Woche${g.wenige ? ', ungenau, weil wenig gemessen' : ''}`, '#/koerper/gewicht'),
    zeile('Bauchumfang', b.jetzt === null ? 'fehlt' : `${zahl(b.jetzt)} cm`, b.anders === null ? 'Auf Höhe des Nabels messen' : `${mitZeichen(b.anders)} cm in etwa zwei Wochen`, '#/koerper/bauch'),
    zeile('Kraft', k.gesamt ? { mehr: 'stärker', gleich: 'gleich', weniger: 'schwächer' }[k.trend] : 'noch offen', k.gesamt ? `${k.staerker} stärker, ${k.gleich} gleich, ${k.schwaecher} schwächer` : 'Braucht jede Übung zweimal', '#/verlauf'));
  $('kontrolle-schlapp').checked = schlapp;
  const tag = naechsteKontrolle(zustand.daten);
  $('kontrolle-datum').value = tag ?? '';
  $('kontrolle-fertig').hidden = Boolean(tag) && tag > heute();
}

function setzeLimit(limit) {
  const alt = zustand.daten.einstellungen.ernaehrung.ziel.kcal;
  if (!confirm(`Limit von ${zahl(alt)} auf ${zahl(limit)} kcal pro Tag ändern?`)) return;
  // Eiweiss und Fett bleiben, den Unterschied machen die Kohlenhydrate
  if (!aendere((d) => { const z = d.einstellungen.ernaehrung.ziel; z.kh = Math.max(0, Math.round(z.kh + (limit - alt) / 4)); z.kcal = limit; d.einstellungen.kontrolle = danach(naechsteKontrolle(d), heute()); })) return;
  schlapp = false;
  melde(`Neues Limit: ${zahl(limit)} kcal`);
  gehe('essen');
}

export function richteKontrolleEin() {
  $('kontrolle-schlapp').addEventListener('change', (e) => { schlapp = e.target.checked; zeigeKontrolle(); });
  $('kontrolle-datum').addEventListener('change', (e) => { if (e.target.value && aendere((d) => { d.einstellungen.kontrolle = e.target.value; })) melde('Datum gespeichert'); });
  $('kontrolle-fertig').addEventListener('click', () => {
    if (!aendere((d) => { d.einstellungen.kontrolle = danach(naechsteKontrolle(d), heute()); })) return;
    schlapp = false;
    melde(`Nächste Kontrolle in ${Math.round(TAGE / 7)} Wochen`);
    gehe('start');
  });
}
