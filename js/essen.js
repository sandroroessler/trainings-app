// Essen: Tagesbilanz, Mahlzeiten eintragen, eigene Lebensmittel und Tagesziel. Gerechnet wird in ernaehrung.js.
import * as e from './ernaehrung.js';
import * as p from './protokoll.js';
import { neueId } from './modell.js';
import { $, neu, aendere, melde, zustand, heute, zeigeFehler } from './basis.js';
import { scanne, frageProdukt, richteScannerEin } from './scanner.js';

let tag = null; // null: heute
const datum = () => tag ?? heute();
const kcal = (n) => `${p.formatiereZahl(Math.round(n))} kcal`;
const gramm = (n) => `${Math.round(n)} g`;
const mengeText = ({ menge, einheit }) => (einheit === 'Portion' ? `${p.formatiereZahl(menge)} ${menge === 1 ? 'Portion' : 'Portionen'}` : `${p.formatiereZahl(menge)} ${einheit}`);
const mitMarke = ({ name, marke }) => (marke ? `${name}, ${marke}` : name);
const ziel = () => zustand.daten.einstellungen.ernaehrung.ziel;

function verschiebe(tage) {
  const d = new Date(`${datum()}T12:00`);
  d.setDate(d.getDate() + tage);
  const neuer = p.lokalesDatum(d);
  tag = neuer === heute() ? null : neuer;
  zeigeEssen();
}

// ---------- Seite

function zeigeBilanz(eintraege) {
  const s = e.summe(eintraege);
  const z = ziel();
  const rest = z && Math.round(z.kcal - s.kcal);
  $('essen-bilanz').replaceChildren(...[
    neu('div', { class: 'bilanz-kopf' },
      neu('p', {}, neu('strong', {}, p.formatiereZahl(Math.abs(z ? rest : Math.round(s.kcal)))), neu('span', {}, z ? (rest >= 0 ? 'kcal übrig' : 'kcal über dem Limit') : 'kcal gegessen')),
      neu('button', { class: 'textknopf', onclick: oeffneZiel }, z ? `Limit ${p.formatiereZahl(z.kcal)}` : 'Limit festlegen')),
    z && neu('div', { class: 'stand', 'aria-hidden': 'true' }, balken(s.kcal, z.kcal)),
    neu('dl', { class: 'stoffe' }, Object.entries(e.STOFFE).map(([k, name]) => neu('div', {}, neu('dt', {}, name), neu('dd', {}, neu('strong', {}, String(Math.round(s[k]))), z ? ` / ${z[k]} g` : ' g'), z && balken(s[k], z[k])))),
    neu('button', { class: 'uhr', onclick: oeffneAktiv }, neu('span', { class: 'text' }, neu('strong', {}, 'Apple Watch'), neu('small', {}, 'Aktive Kalorien')), neu('span', { class: 'wert' }, aktivAm(datum()) ? kcal(aktivAm(datum())) : 'Eintragen'))].filter(Boolean));
}
function balken(wert, voll) {
  const b = neu('span', { class: 'balken', 'aria-hidden': 'true' }, neu('i'));
  b.firstChild.style.width = `${Math.min(100, voll ? (wert / voll) * 100 : 0)}%`;
  return b;
}

const aktivAm = (d) => zustand.daten.aktiv.find((x) => x.datum === d)?.kcal;
function oeffneAktiv() {
  $('aktiv-titel').textContent = `Apple Watch, ${p.tagText(datum(), heute())}`;
  $('aktiv-kcal').value = aktivAm(datum()) ?? '';
  $('aktiv-loeschen').hidden = !aktivAm(datum());
  zeigeFehler('aktiv-fehler');
  $('aktiv-blatt').showModal();
}
function speichereAktiv(wert) {
  const d0 = datum();
  $('aktiv-blatt').close();
  if (aendere((d) => { d.aktiv = [...d.aktiv.filter((x) => x.datum !== d0), ...(wert ? [{ datum: d0, kcal: wert }] : [])].sort((a, b) => a.datum.localeCompare(b.datum)); })) melde(wert ? 'Aktive Kalorien gespeichert' : 'Wert gelöscht');
}

// Geplantes ist blass und zählt nicht. Ein Tipp trägt es als gegessen ein.
function tragePlanEin(m, liste) {
  mahlzeit = m;
  if (aendere((d) => { for (const x of liste) d.essen.push({ id: neueId(), datum: datum(), mahlzeit: m, name: x.name, menge: 1, einheit: 'Portion', pro: x.pro, ref: x.id }); })) melde(liste.length === 1 ? `${liste[0].name} eingetragen` : `${liste.length} Einträge gemacht`);
}

function mahlzeitBlock(m, name, eintraege, geplant) {
  const s = e.summe(eintraege);
  return neu('article', { class: 'mahlzeit' },
    neu('header', {}, neu('h2', {}, name), eintraege.length > 0 && neu('span', {}, kcal(s.kcal)),
      neu('button', { class: 'rund dazu', 'aria-label': `Zu ${name} hinzufügen`, onclick: () => oeffneAuswahl(m) }, '+')),
    eintraege.length > 0 && neu('ul', {}, eintraege.map((x) => neu('li', {}, neu('button', { onclick: () => oeffneMenge(x, { eintrag: x }) },
      neu('span', { class: 'text' }, neu('strong', {}, mitMarke(x)), neu('small', {}, mengeText(x))), neu('span', { class: 'wert' }, p.formatiereZahl(Math.round(e.werteVon(x).kcal))))))),
    geplant.length > 0 && neu('ul', { class: 'geplant', 'aria-label': `Geplant für ${name}` }, geplant.map((x) => neu('li', {}, neu('button', { 'aria-label': `${x.name}, ${kcal(x.pro.kcal)}, geplant, als gegessen eintragen`, onclick: () => tragePlanEin(m, [x]) },
      neu('span', { class: 'text' }, neu('strong', {}, x.name), neu('small', {}, `Geplant, ${kcal(x.pro.kcal)}, ${gramm(x.pro.eiweiss)} Eiweiss`)), neu('span', { class: 'kreis', 'aria-hidden': 'true' }))))),
    geplant.length > 1 && neu('button', { class: 'textknopf merken', onclick: () => tragePlanEin(m, geplant) }, `Alle ${geplant.length} eintragen`),
    eintraege.length > 1 && !geplant.length && neu('button', { class: 'textknopf merken', onclick: () => oeffneMerken(name, eintraege) }, 'Als Mahlzeit speichern'));
}

function zeigeWoche() {
  const tage = Array.from({ length: 7 }, (_, i) => { const d = new Date(`${heute()}T12:00`); d.setDate(d.getDate() - 6 + i); return p.lokalesDatum(d); });
  const w = e.woche(zustand.daten.essen, tage);
  $('essen-woche-bereich').hidden = !w.anzahl;
  if (!w.anzahl) return;
  // Der heutige Tag ist noch nicht fertig und zählt erst mit, wenn es keinen anderen gibt
  const fertige = e.woche(zustand.daten.essen, tage.slice(0, -1));
  const { anzahl, schnitt } = fertige.anzahl ? fertige : w;
  const z = ziel();
  const hoch = Math.max(z?.kcal ?? 0, ...w.tage.map((t) => t.kcal)) * 1.05;
  const saeulen = neu('ol', { class: 'saeulen' }, w.tage.map((t) => {
    const s = neu('i');
    s.style.height = `${(t.kcal / hoch) * 100}%`;
    const name = new Date(`${t.datum}T12:00`).toLocaleDateString('de-CH', { weekday: 'short' }).replace('.', '');
    return neu('li', {}, neu('button', { 'aria-label': `${p.tagText(t.datum, heute())}: ${t.leer ? 'nichts eingetragen' : kcal(t.kcal)}`, 'aria-pressed': String(t.datum === datum()), onclick: () => { tag = t.datum === heute() ? null : t.datum; zeigeEssen(); scrollTo(0, 0); } }, neu('span', {}, s), name));
  }));
  if (z) { const l = neu('b', { 'aria-hidden': 'true' }); l.style.bottom = `${(z.kcal / hoch) * 100}%`; saeulen.prepend(neu('li', { class: 'ziellinie', role: 'presentation' }, l)); }
  // Körpergewicht: wie es sich in vier Wochen verändert hat
  const gewichte = zustand.daten.koerper.filter((x) => x.art === 'gewicht').sort((a, b) => a.datum.localeCompare(b.datum));
  const grenze = new Date(`${heute()}T12:00`);
  grenze.setDate(grenze.getDate() - 28);
  const [jetzt, damals] = [gewichte.at(-1), gewichte.find((x) => x.datum >= p.lokalesDatum(grenze))];
  const anders = jetzt && damals && damals !== jetzt ? Math.round((jetzt.wert - damals.wert) * 10) / 10 : null;
  const uhr = zustand.daten.aktiv.filter((x) => tage.slice(0, -1).includes(x.datum));
  const uhrSchnitt = uhr.length && Math.round(uhr.reduce((n, x) => n + x.kcal, 0) / uhr.length);
  $('essen-woche').replaceChildren(saeulen,
    neu('dl', { class: 'kennzahlen' },
      neu('div', {}, neu('dt', {}, 'Im Schnitt'), neu('dd', {}, kcal(schnitt.kcal))),
      neu('div', {}, neu('dt', {}, 'Eiweiss'), neu('dd', {}, gramm(schnitt.eiweiss))),
      jetzt && neu('div', {}, neu('dt', {}, 'Gewicht'), neu('dd', {}, `${p.formatiereZahl(jetzt.wert)} kg`))),
    neu('p', { class: 'hinweis' }, `Durchschnitt aus ${anzahl === 1 ? 'einem Tag' : `${anzahl} Tagen`} mit Einträgen${fertige.anzahl ? ', ohne heute' : ''}.${anders === null ? '' : ` Gewicht in vier Wochen: ${anders > 0 ? '+' : anders < 0 ? '−' : ''}${p.formatiereZahl(Math.abs(anders))} kg.`}${uhrSchnitt ? ` Apple Watch im Schnitt: ${kcal(uhrSchnitt)} aktiv.` : ''}`));
}

export function zeigeEssen() {
  const eintraege = zustand.daten.essen.filter((x) => x.datum === datum());
  $('essen-tag').textContent = p.tagText(datum(), heute());
  $('essen-vor').disabled = datum() >= heute();
  zeigeBilanz(eintraege);
  const geplant = e.offenGeplant(zustand.daten, datum());
  $('essen-mahlzeiten').replaceChildren(...Object.entries(e.MAHLZEITEN).map(([m, name]) => mahlzeitBlock(m, name, eintraege.filter((x) => x.mahlzeit === m), geplant.filter((x) => x.mahlzeit === m))));
  zeigeWoche();
  return true;
}

// ---------- Lebensmittel suchen und auswählen

let mahlzeit = 'morgen'; // wohin der nächste Eintrag kommt
let liste = null; // die mitgelieferten Lebensmittel, erst beim ersten Mal geladen

async function ladeListe() {
  if (liste) return;
  const antwort = await fetch('data/naehrwerte.json');
  if (!antwort.ok) throw new Error(String(antwort.status));
  liste = (await antwort.json()).lebensmittel.map(([id, name, auch, kc, eiweiss, kh, fett]) => ({ id, name, auch, einheit: 'g', pro: { kcal: kc, eiweiss, kh, fett } }));
}
const eigene = () => [
  ...zustand.daten.mahlzeiten.map((x) => ({ ...x, einheit: 'Portion', menge: 1, eigenes: true, gespeichert: true })),
  ...zustand.daten.lebensmittel.map((x) => ({ ...x, eigenes: true })),
];

function oeffneAuswahl(m) {
  mahlzeit = m;
  $('essen-titel').textContent = e.MAHLZEITEN[m];
  $('essen-suche').value = '';
  zeigeTreffer();
  $('essen-blatt').showModal();
  $('essen-blatt').scrollTop = 0;
  ladeListe().then(zeigeTreffer, () => { $('essen-treffer').replaceChildren(neu('p', { class: 'hinweis' }, 'Die Liste der Lebensmittel lässt sich gerade nicht laden. Prüfe die Internetverbindung.')); });
}

function zeile(x, menge) {
  const info = x.einheit === 'Portion' ? `${kcal(x.pro.kcal)} pro Portion` : menge ? `${mengeText({ menge, einheit: x.einheit })}, ${kcal(e.werteVon({ ...x, menge }).kcal)}` : `${kcal(x.pro.kcal)} pro 100 ${x.einheit}`;
  const schnell = menge && neu('button', { class: 'rund dazu', 'aria-label': `${mitMarke(x)}, ${mengeText({ menge, einheit: x.einheit })} direkt eintragen`, onclick: (ev) => {
    if (!trageEin(x, menge)) return;
    ev.currentTarget.textContent = '✓';
    ev.currentTarget.setAttribute('aria-label', `${mitMarke(x)} eingetragen, nochmals eintragen`);
  } }, '+');
  return neu('li', {}, neu('button', { class: 'zeile', onclick: () => oeffneMenge(x, { menge }) }, neu('span', { class: 'text' }, neu('strong', {}, mitMarke(x)), neu('small', {}, info))), schnell);
}

function zeigeTreffer() {
  const text = $('essen-suche').value;
  const teil = (titel, zeilen) => zeilen.length > 0 && neu('section', {}, neu('h3', {}, titel), neu('ul', { class: 'liste' }, zeilen));
  if (!text.trim()) {
    const { essen, mahlzeiten } = zustand.daten;
    const letzte = e.zuletzt(essen).filter((x) => !mahlzeiten.some((m) => m.id === x.ref));
    $('essen-treffer').replaceChildren(...[
      teil('Meine Mahlzeiten', eigene().filter((x) => x.gespeichert).map((x) => zeile(x, 1))),
      teil('Zuletzt', letzte.map((x) => zeile({ ...x, id: x.ref, datum: undefined }, x.menge))),
      !mahlzeiten.length && !letzte.length && neu('p', { class: 'hinweis' }, 'Suche ein Lebensmittel oder scanne den Strichcode auf der Packung. Was du einträgst, steht danach hier zum schnellen Antippen.'),
    ].filter(Boolean));
    return;
  }
  const treffer = e.suche([...eigene(), ...(liste ?? [])], text);
  $('essen-treffer').replaceChildren(...(treffer.length ? [neu('ul', { class: 'liste' }, treffer.map((x) => zeile(x, x.gespeichert ? 1 : null)))]
    : [neu('p', { class: 'hinweis' }, liste ? 'Nichts gefunden. Versuch ein kürzeres Wort oder trage es selbst ein.' : 'Wird geladen …'), liste && neu('button', { class: 'zweit', onclick: () => oeffneLebensmittel({ name: text.trim() }) }, `«${text.trim().slice(0, 40)}» selbst eintragen`)].filter(Boolean)));
}

function trageEin(x, menge, neuesLebensmittel = null) {
  return aendere((d) => {
    if (neuesLebensmittel) d.lebensmittel.push(neuesLebensmittel);
    d.essen.push({ id: neueId(), datum: datum(), mahlzeit, name: x.name, ...(x.marke && { marke: x.marke }), menge, einheit: x.einheit, pro: x.pro, ...(x.id && { ref: x.id }) });
  });
}

// ---------- Menge

let offen = null; // { x, eintrag?, neues? }

function oeffneMenge(x, { eintrag = null, menge = null, neues = null } = {}) {
  offen = { x, eintrag, neues };
  $('menge-titel').textContent = mitMarke(x);
  $('menge-einheit').textContent = x.einheit === 'g' ? 'Gramm' : x.einheit === 'ml' ? 'Milliliter' : 'Portionen';
  $('menge').value = p.formatiereZahl(eintrag?.menge ?? menge ?? x.portion ?? (x.einheit === 'Portion' ? 1 : 100));
  $('menge-quelle').hidden = x.quelle !== 'off';
  const vorgaben = x.einheit === 'Portion' ? [0.5, 1, 2] : [...new Set([x.portion, 50, 100, 150, 200, 250].filter(Boolean))].slice(0, 5);
  $('menge-vorgaben').replaceChildren(...vorgaben.map((n) => neu('button', { onclick: () => { $('menge').value = p.formatiereZahl(n); zeigeWerte(); } }, mengeText({ menge: n, einheit: x.einheit }))));
  $('menge-mahlzeit').value = eintrag?.mahlzeit ?? mahlzeit;
  $('menge-speichern').textContent = eintrag ? 'Änderung speichern' : 'Eintragen';
  $('menge-loeschen').hidden = !eintrag;
  const bekannt = neues ?? zustand.daten.lebensmittel.find((l) => l.id === (x.ref ?? x.id));
  $('menge-werte-aendern').hidden = !bekannt || Boolean(eintrag);
  $('menge-werte-aendern').onclick = () => { $('menge-blatt').close(); oeffneLebensmittel(bekannt, { neu: Boolean(neues) }); };
  $('menge-vergessen').hidden = !x.gespeichert;
  zeigeFehler('menge-fehler');
  zeigeWerte();
  if (!$('menge-blatt').open) $('menge-blatt').showModal();
}

function zeigeWerte() {
  const menge = e.leseMenge($('menge').value, offen.x.einheit);
  const w = e.werteVon({ ...offen.x, menge: menge ?? 0 });
  $('menge-werte').replaceChildren(...[['kcal', 'kcal', ''], ...Object.entries(e.STOFFE).map(([k, n]) => [k, n, ' g'])].map(([k, n, einheit]) => neu('div', {}, neu('dt', {}, n), neu('dd', {}, `${k === 'kcal' ? Math.round(w[k]) : p.formatiereZahl(Math.round(w[k] * 10) / 10)}${einheit}`))));
}

function speichereMenge(ev) {
  ev.preventDefault();
  const { x, eintrag, neues } = offen;
  const menge = e.leseMenge($('menge').value, x.einheit);
  if (!menge) { zeigeFehler('menge-fehler', x.einheit === 'Portion' ? 'Gib eine Zahl bis 20 ein, zum Beispiel 0,5.' : 'Gib eine Menge bis 5000 ein, zum Beispiel 150.', ['menge']); return; }
  const wohin = $('menge-mahlzeit').value;
  $('menge-blatt').close();
  if (eintrag) {
    if (aendere((d) => { Object.assign(d.essen.find((y) => y.id === eintrag.id), { menge, mahlzeit: wohin }); })) melde('Geändert');
    return;
  }
  mahlzeit = wohin;
  if (!trageEin(x, menge, neues)) return;
  if ($('essen-blatt').open) $('essen-blatt').close();
  melde(`${x.name} eingetragen`);
}

// ---------- Eigenes Lebensmittel

let bearbeitet = null; // { id?, barcode?, quelle?, neu }

function oeffneLebensmittel(x = {}, { neu: istNeu = !x.id, hinweis = '' } = {}) {
  bearbeitet = { id: x.id, barcode: x.barcode, quelle: x.quelle, istNeu };
  $('lm-titel').textContent = istNeu ? 'Selbst eintragen' : 'Lebensmittel ändern';
  $('lm-hinweis').textContent = hinweis;
  $('lm-name').value = x.name ?? '';
  $('lm-marke').value = x.marke ?? '';
  $('lm-einheit').value = x.einheit ?? 'g';
  for (const w of e.WERTE) $(`lm-${w}`).value = x.pro?.[w] === undefined || x.pro[w] === null ? '' : p.formatiereZahl(x.pro[w]);
  $('lm-portion').value = x.portion ? p.formatiereZahl(x.portion) : '';
  $('lm-loeschen').hidden = istNeu;
  zeigeFehler('lm-fehler');
  $('lm-blatt').showModal();
  $('lm-blatt').scrollTop = 0;
}

function speichereLebensmittel(ev) {
  ev.preventDefault();
  const name = $('lm-name').value.trim();
  if (!name) { zeigeFehler('lm-fehler', 'Gib einen Namen ein.', ['lm-name']); return; }
  const pro = Object.fromEntries(e.WERTE.map((w) => [w, e.leseZahl($(`lm-${w}`).value, w === 'kcal' ? 4000 : 100)]));
  const fehlt = e.WERTE.filter((w) => pro[w] === null);
  if (fehlt.length) { zeigeFehler('lm-fehler', 'Trage alle vier Werte von der Packung ein. Steht dort nichts, gib 0 ein.', fehlt.map((w) => `lm-${w}`)); return; }
  const falsch = e.pruefeWerte(pro);
  if (falsch) { zeigeFehler('lm-fehler', falsch, pro.kcal > 910 ? ['lm-kcal'] : ['lm-eiweiss', 'lm-kh', 'lm-fett']); return; }
  const portion = $('lm-portion').value.trim() ? e.leseMenge($('lm-portion').value, 'g') : null;
  if ($('lm-portion').value.trim() && !portion) { zeigeFehler('lm-fehler', 'Die Portion ist keine gültige Zahl.', ['lm-portion']); return; }
  const marke = $('lm-marke').value.trim();
  const { id, barcode, istNeu } = bearbeitet;
  const x = { id: id ?? `eigen-${neueId()}`, name, ...(marke && { marke }), ...(barcode && { barcode }), einheit: $('lm-einheit').value, pro, ...(portion && { portion }) };
  $('lm-blatt').close();
  if (istNeu) { oeffneMenge(x, { neues: x }); return; }
  if (aendere((d) => { d.lebensmittel = d.lebensmittel.map((y) => (y.id === x.id ? x : y)); })) { zeigeTreffer(); oeffneMenge(x); }
}

// ---------- Barcode

async function beiBarcode(code) {
  const bekannt = zustand.daten.lebensmittel.find((x) => x.barcode === code);
  if (bekannt) { oeffneMenge(bekannt); return; }
  $('essen-treffer').replaceChildren(neu('p', { class: 'hinweis', role: 'status' }, 'Produkt wird gesucht …'));
  let produkt = null;
  let hinweis = 'Dieses Produkt ist noch nicht bekannt. Trage die Werte von der Packung ein, danach erkennt es der Scanner.';
  try {
    produkt = e.leseProdukt(await frageProdukt(code), code);
    if (produkt && !produkt.ganz) hinweis = 'Zu diesem Produkt fehlen Angaben oder sie stimmen nicht. Ergänze sie von der Packung.';
  } catch {
    hinweis = 'Das Produkt liess sich nicht abfragen, vielleicht fehlt das Internet. Du kannst die Werte von der Packung eintragen.';
  }
  zeigeTreffer();
  if (!$('essen-blatt').open) return; // inzwischen geschlossen
  if (produkt?.ganz) {
    const { ganz, ...x } = produkt;
    x.id = `eigen-${neueId()}`;
    oeffneMenge(x, { neues: x });
  } else oeffneLebensmittel(produkt ? { ...produkt, quelle: undefined } : { barcode: code }, { neu: true, hinweis });
}

// ---------- Mahlzeit merken

let zuMerken = [];
function oeffneMerken(name, eintraege) {
  zuMerken = eintraege;
  $('merken-name').value = '';
  $('merken-portionen').value = '1';
  $('merken-inhalt').textContent = eintraege.map((x) => `${x.name} (${mengeText(x)})`).join(', ');
  zeigeFehler('merken-fehler');
  $('merken-blatt').showModal();
}
function speichereMahlzeit(ev) {
  ev.preventDefault();
  const name = $('merken-name').value.trim();
  const portionen = e.leseZahl($('merken-portionen').value, 50);
  if (!name) { zeigeFehler('merken-fehler', 'Gib einen Namen ein.', ['merken-name']); return; }
  if (!portionen) { zeigeFehler('merken-fehler', 'Gib an, für wie viele Portionen das reicht.', ['merken-portionen']); return; }
  const s = e.summe(zuMerken);
  $('merken-blatt').close();
  if (aendere((d) => { d.mahlzeiten.push({ id: `mahl-${neueId()}`, name, pro: Object.fromEntries(e.WERTE.map((w) => [w, Math.round((s[w] / portionen) * 10) / 10])) }); })) melde(`«${name}» gespeichert`);
}

// ---------- Tagesziel

const ZIELFELDER = ['alter', 'groesse', 'gewicht'];
function oeffneZiel() {
  const { ziel: z, angaben: a } = zustand.daten.einstellungen.ernaehrung;
  const gewicht = zustand.daten.koerper.filter((x) => x.art === 'gewicht').sort((x, y) => x.datum.localeCompare(y.datum)).at(-1);
  $('ziel-geschlecht').value = a?.geschlecht ?? 'm';
  $('ziel-alter').value = a?.alter ?? '';
  $('ziel-groesse').value = a?.groesse ?? '';
  $('ziel-gewicht').value = gewicht ? p.formatiereZahl(gewicht.wert) : '';
  $('ziel-aktivitaet').value = a?.aktivitaet ?? 'leicht';
  $('ziel-richtung').value = a?.richtung ?? 'abnehmen';
  for (const w of e.WERTE) $(`ziel-${w}`).value = z ? String(z[w]) : '';
  $('ziel-notiz').textContent = '';
  $('ziel-entfernen').hidden = !z;
  $('ziel-vorschlag').open = !z;
  zeigeFehler('ziel-fehler');
  $('ziel-blatt').showModal();
  $('ziel-blatt').scrollTop = 0;
}
const leseAngaben = () => ({
  geschlecht: $('ziel-geschlecht').value, aktivitaet: $('ziel-aktivitaet').value, richtung: $('ziel-richtung').value,
  ...Object.fromEntries(ZIELFELDER.map((k) => [k, e.leseZahl($(`ziel-${k}`).value, 300)])),
});
function berechneZiel() {
  const a = leseAngaben();
  const fehlt = ZIELFELDER.filter((k) => !a[k]);
  if (fehlt.length) { zeigeFehler('ziel-fehler', 'Fülle Alter, Grösse und Gewicht aus.', fehlt.map((k) => `ziel-${k}`)); return; }
  const v = e.schlageZielVor(a);
  if (!v) { zeigeFehler('ziel-fehler', a.alter < 18 ? 'Unter 18 schlägt die App nichts vor. Sprich dafür mit deinen Eltern oder einer Ärztin.' : 'Mit diesen Angaben geht die Rechnung nicht auf. Prüfe Alter, Grösse und Gewicht.', a.alter < 18 ? ['ziel-alter'] : []); return; }
  zeigeFehler('ziel-fehler');
  for (const w of e.WERTE) $(`ziel-${w}`).value = String(v[w]);
  $('ziel-notiz').textContent = v.zuLeicht ? 'Dein Gewicht ist im Verhältnis zur Grösse schon tief. Darum steht hier der Bedarf, um das Gewicht zu halten.' : 'Vorschlag eingetragen. Du kannst jeden Wert ändern.';
}
function speichereZiel(ev) {
  ev.preventDefault();
  const neues = Object.fromEntries(e.WERTE.map((w) => [w, e.leseZahl($(`ziel-${w}`).value, 9999, 0)]));
  const fehlt = e.WERTE.filter((w) => neues[w] === null || (w === 'kcal' && !neues[w]));
  if (fehlt.length) { zeigeFehler('ziel-fehler', 'Fülle alle vier Ziele aus oder lass dir einen Vorschlag machen.', fehlt.map((w) => `ziel-${w}`)); return; }
  const { gewicht, ...a } = leseAngaben();
  $('ziel-blatt').close();
  if (aendere((d) => { d.einstellungen.ernaehrung = { ziel: neues, angaben: a.alter && a.groesse ? a : d.einstellungen.ernaehrung.angaben }; })) melde('Tagesziel gespeichert');
}

export function richteEssenEin() {
  const wahl = (id, werte) => $(id).replaceChildren(...Object.entries(werte).map(([w, t]) => neu('option', { value: w }, Array.isArray(t) ? t[0] : t)));
  wahl('menge-mahlzeit', e.MAHLZEITEN);
  wahl('ziel-aktivitaet', e.AKTIVITAET);
  wahl('ziel-richtung', e.RICHTUNG);
  $('essen-zurueck').addEventListener('click', () => verschiebe(-1));
  $('essen-vor').addEventListener('click', () => verschiebe(1));
  $('essen-suche').addEventListener('input', zeigeTreffer);
  $('essen-suche-formular').addEventListener('submit', (ev) => { ev.preventDefault(); $('essen-suche').blur(); });
  $('essen-scannen').addEventListener('click', () => scanne(beiBarcode));
  $('essen-selbst').addEventListener('click', () => oeffneLebensmittel({ name: $('essen-suche').value.trim() }));
  $('menge').addEventListener('input', zeigeWerte);
  $('menge').addEventListener('focus', () => $('menge').select());
  for (const k of document.querySelectorAll('[data-menge]')) {
    k.addEventListener('click', () => {
      const portion = offen.x.einheit === 'Portion';
      const schritt = portion ? 0.5 : 10;
      const jetzt = e.leseMenge($('menge').value, offen.x.einheit) ?? 0;
      $('menge').value = p.formatiereZahl(Math.min(portion ? 20 : 5000, Math.max(schritt, Math.round((jetzt + Number(k.dataset.menge) * schritt) * 100) / 100)));
      $('menge').removeAttribute('aria-invalid');
      zeigeWerte();
    });
  }
  $('menge-formular').addEventListener('submit', speichereMenge);
  $('menge-loeschen').addEventListener('click', () => { const { id } = offen.eintrag; $('menge-blatt').close(); if (aendere((d) => { d.essen = d.essen.filter((x) => x.id !== id); })) melde('Eintrag gelöscht'); });
  $('menge-vergessen').addEventListener('click', () => {
    const { x } = offen;
    if (!confirm(`«${x.name}» aus deinen Mahlzeiten löschen? Was du schon eingetragen hast, bleibt.`)) return;
    $('menge-blatt').close();
    if (aendere((d) => { d.mahlzeiten = d.mahlzeiten.filter((y) => y.id !== x.id); })) zeigeTreffer();
  });
  $('lm-formular').addEventListener('submit', speichereLebensmittel);
  $('lm-loeschen').addEventListener('click', () => {
    if (!confirm('Dieses Lebensmittel löschen? Was du schon eingetragen hast, bleibt.')) return;
    $('lm-blatt').close();
    if (aendere((d) => { d.lebensmittel = d.lebensmittel.filter((y) => y.id !== bearbeitet.id); })) zeigeTreffer();
  });
  $('merken-formular').addEventListener('submit', speichereMahlzeit);
  $('ziel-berechnen').addEventListener('click', berechneZiel);
  $('ziel-formular').addEventListener('submit', speichereZiel);
  $('ziel-entfernen').addEventListener('click', () => { $('ziel-blatt').close(); if (aendere((d) => { d.einstellungen.ernaehrung.ziel = null; })) melde('Ziel entfernt'); });
  $('aktiv-formular').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const wert = e.leseZahl($('aktiv-kcal').value, 9999, 0);
    if (!wert) { zeigeFehler('aktiv-fehler', 'Gib die Kalorien als Zahl ein, zum Beispiel 520.', ['aktiv-kcal']); return; }
    speichereAktiv(wert);
  });
  $('aktiv-loeschen').addEventListener('click', () => speichereAktiv(null));
  richteScannerEin();
}
