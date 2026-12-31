// Regeln und Rechnungen fürs Essen. Ohne Bildschirm, wird in tests/ geprüft.
//
// pro:          { kcal, eiweiss, kh, fett } für 100 g, 100 ml oder eine Portion
// eintrag:      { id, datum, mahlzeit, name, marke?, menge, einheit, pro, ref? }
//               Die Werte stehen im Eintrag selbst. Wer später ein Lebensmittel ändert, ändert nicht die Vergangenheit.
// lebensmittel: eigene und gescannte, { id, name, marke?, barcode?, einheit, pro, portion?, quelle? }
// mahlzeit:     gespeicherte Mahlzeit, { id, name, pro } mit den Werten einer Portion

// essensplan:   { datum, mahlzeit, ref }, ref ist die Kennung einer gespeicherten Mahlzeit. Zählt erst, wenn es gegessen und eingetragen ist.
// aktiv:        { datum, kcal }, aktive Kalorien von der Uhr, höchstens ein Wert pro Tag

export const MAHLZEITEN = { morgen: 'Frühstück', mittag: 'Mittag', abend: 'Abend', snack: 'Snacks' };
export const STOFFE = { eiweiss: 'Eiweiss', kh: 'Kohlenhydrate', fett: 'Fett' };
export const WERTE = ['kcal', ...Object.keys(STOFFE)];
const BASIS = { g: 100, ml: 100, Portion: 1 };

const rund = (x, stellen = 1) => Math.round(x * 10 ** stellen) / 10 ** stellen;
const NICHTS = { kcal: 0, eiweiss: 0, kh: 0, fett: 0 };

export const werteVon = ({ pro, menge, einheit }) => Object.fromEntries(WERTE.map((w) => [w, (pro[w] * menge) / BASIS[einheit]]));
export const summe = (eintraege) => eintraege.map(werteVon).reduce((s, x) => Object.fromEntries(WERTE.map((w) => [w, s[w] + x[w]])), NICHTS);

// ---------- Eingaben prüfen

export function leseZahl(text, max, stellen = 1) {
  const t = String(text).trim().replace(',', '.');
  if (!/^\d{1,5}(\.\d+)?$/.test(t)) return null;
  const zahl = rund(Number(t), stellen);
  return zahl <= max ? zahl : null;
}
export function leseMenge(text, einheit) {
  const zahl = leseZahl(text, einheit === 'Portion' ? 20 : 5000, 2);
  return zahl > 0 ? zahl : null;
}

// Ergibt, was an Werten pro 100 g nicht stimmen kann, oder null
export function pruefeWerte({ kcal, eiweiss, kh, fett }) {
  if (eiweiss + kh + fett > 101) return 'Eiweiss, Kohlenhydrate und Fett ergeben zusammen mehr als 100 g. Prüfe die Werte.';
  if (kcal > 910) return 'Mehr als 900 kcal pro 100 g gibt es nicht. Hast du kJ statt kcal eingetragen?';
  return null;
}
export const kcalAus = ({ eiweiss, kh, fett }) => Math.round(4 * eiweiss + 4 * kh + 9 * fett);

// ---------- Suchen

const falte = (text) => text.toLowerCase().replace(/\u00df/g, 'ss').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const worte = (text) => falte(text).split(/[^a-z0-9%]+/).filter(Boolean);

// Alle Wörter müssen vorkommen. Zuerst steht, was so beginnt, dann kurze Namen. «muesli» findet auch «Müesli».
export function suche(liste, text, max = 40) {
  const finde = (gesucht) => {
    if (!gesucht.length) return [];
    const treffer = [];
    for (const x of liste) {
      const name = falte(x.name);
      const alles = `${name} ${falte(x.marke ?? '')} ${falte(x.auch ?? '')}`;
      if (!gesucht.every((w) => alles.includes(w))) continue;
      const teile = worte(alles);
      const rang = teile[0] === gesucht[0] ? 0 : name.startsWith(gesucht[0]) ? 1 : teile.includes(gesucht[0]) ? 2 : teile.some((t) => t.startsWith(gesucht[0])) ? 3 : 4;
      treffer.push({ x, rang: rang * 1000 + Math.min(name.length, 999) - (x.eigenes ? 500 : 0) });
    }
    return treffer.sort((a, b) => a.rang - b.rang).slice(0, max).map((t) => t.x);
  };
  const gesucht = worte(text);
  const treffer = finde(gesucht);
  return treffer.length ? treffer : finde(gesucht.map((w) => w.replace(/([aou])e/g, '$1')));
}

// Verschiedene Lebensmittel, die zuletzt gegessen wurden, mit der letzten Menge. Das Neueste zuerst.
export function zuletzt(essen, max = 25) {
  const gesehen = new Set();
  const liste = [];
  for (let i = essen.length - 1; i >= 0 && liste.length < max; i--) {
    const e = essen[i];
    const kennung = e.ref ?? `${e.name}|${e.marke ?? ''}|${e.einheit}`;
    if (!gesehen.has(kennung)) { gesehen.add(kennung); liste.push(e); }
  }
  return liste;
}

// Was für den Tag geplant und noch nicht eingetragen ist, je Mahlzeit. Wer etwas zu einer anderen Zeit isst, hat es auch gegessen.
export function offenGeplant({ essensplan, essen, mahlzeiten }, datum) {
  const offen = essensplan.filter((x) => x.datum === datum && mahlzeiten.some((m) => m.id === x.ref));
  for (const e of essen.filter((x) => x.datum === datum && x.ref)) {
    const i = offen.findIndex((x) => x.ref === e.ref && x.mahlzeit === e.mahlzeit);
    const j = i >= 0 ? i : offen.findIndex((x) => x.ref === e.ref);
    if (j >= 0) offen.splice(j, 1);
  }
  return offen.map((x) => ({ ...mahlzeiten.find((m) => m.id === x.ref), mahlzeit: x.mahlzeit }));
}

// ---------- Barcode

export function pruefeBarcode(text) {
  const code = String(text).replace(/\D/g, '');
  if (![8, 12, 13].includes(code.length)) return null;
  const ziffern = [...code].map(Number);
  const pruef = ziffern.pop();
  const s = ziffern.reverse().reduce((n, z, i) => n + z * (i % 2 ? 1 : 3), 0);
  if ((10 - (s % 10)) % 10 !== pruef) return null;
  return code.length === 12 ? `0${code}` : code;
}

// Antwort von Open Food Facts lesen. Fehlende Werte sind null, «ganz» heisst: alle Werte da und glaubhaft.
export function leseProdukt(antwort, barcode) {
  const x = antwort?.product;
  if (!x) return null;
  const n = x.nutriments ?? {};
  const wert = (k, max) => { const z = Number(n[`${k}_100g`]); return n[`${k}_100g`] !== undefined && n[`${k}_100g`] !== '' && z >= 0 && z <= max ? rund(z) : null; };
  const kj = wert('energy-kj', 4000) ?? wert('energy', 4000);
  const pro = { kcal: wert('energy-kcal', 910) ?? (kj === null ? null : Math.round(kj / 4.184)), eiweiss: wert('proteins', 100), kh: wert('carbohydrates', 100), fett: wert('fat', 100) };
  const portion = Number(x.serving_quantity);
  const text = (t) => (typeof t === 'string' ? t.trim().slice(0, 80) : '');
  const name = text(x.product_name_de) || text(x.product_name);
  return {
    name, marke: text(x.brands).split(',')[0].trim(), barcode, einheit: x.product_quantity_unit === 'ml' || /\d\s*(ml|cl|dl|l)\b/i.test(text(x.quantity)) ? 'ml' : 'g', pro,
    ...(portion > 0 && portion <= 2000 && { portion: rund(portion) }), quelle: 'off',
    ganz: Boolean(name) && WERTE.every((w) => pro[w] !== null) && !pruefeWerte(pro),
  };
}

// ---------- Tagesziel

export const AKTIVITAET = { wenig: ['Meist sitzend', 1.4], leicht: ['Teils auf den Beinen', 1.6], viel: ['Meist auf den Beinen', 1.8] };
export const RICHTUNG = { abnehmen: ['Abnehmen', 0.85], halten: ['Gewicht halten', 1], aufbauen: ['Muskeln aufbauen', 1.08] };

// Grobe Schätzung nach Mifflin und St Jeor. Unter 18 gibt es keinen Vorschlag, da gelten andere Regeln.
export function schlageZielVor({ geschlecht, alter, groesse, gewicht, aktivitaet, richtung }) {
  if (!(alter >= 18 && alter <= 100 && groesse >= 120 && groesse <= 230 && gewicht >= 35 && gewicht <= 300)) return null;
  const grund = 10 * gewicht + 6.25 * groesse - 5 * alter + { m: 5, w: -161 }[geschlecht];
  const bedarf = grund * AKTIVITAET[aktivitaet][1];
  // Wer schon leicht ist, bekommt keinen Vorschlag zum Abnehmen
  const zuLeicht = gewicht / (groesse / 100) ** 2 < 20;
  const kcal = Math.max(bedarf * (richtung === 'abnehmen' && zuLeicht ? 1 : RICHTUNG[richtung][1]), grund, geschlecht === 'm' ? 1500 : 1200);
  // Bei hohem Gewicht zählt für das Eiweiss nicht jedes Kilo
  const eiweiss = Math.round((1.8 * Math.min(gewicht, 27 * (groesse / 100) ** 2)) / 5) * 5;
  const gerundet = Math.round(kcal / 50) * 50;
  const fett = Math.round((gerundet * 0.3) / 9 / 5) * 5;
  return { kcal: gerundet, eiweiss, fett, kh: Math.max(0, Math.round((gerundet - 4 * eiweiss - 9 * fett) / 4 / 5) * 5), ...(richtung === 'abnehmen' && zuLeicht && { zuLeicht: true }) };
}

// ---------- Verlauf: Werte je Tag und Durchschnitt der Tage, an denen etwas eingetragen ist

export function woche(essen, tage) {
  const proTag = tage.map((datum) => { const e = essen.filter((x) => x.datum === datum); return { datum, leer: !e.length, ...summe(e) }; });
  const voll = proTag.filter((t) => !t.leer);
  return { tage: proTag, anzahl: voll.length, schnitt: Object.fromEntries(WERTE.map((w) => [w, voll.length ? voll.reduce((n, t) => n + t[w], 0) / voll.length : 0])) };
}

// ---------- Sicherung einlesen: nur Einträge übernehmen, die ganz und glaubhaft sind

const istText = (x, max = 200) => typeof x === 'string' && x.length > 0 && x.length <= max;
const istZahl = (x, max) => typeof x === 'number' && x >= 0 && x <= max;
const proTeil = (pro, max) => (pro && WERTE.every((w) => istZahl(pro[w], max)) ? Object.fromEntries(WERTE.map((w) => [w, pro[w]])) : null);
const alsListe = (x) => (Array.isArray(x) ? x.filter((e) => e && typeof e === 'object') : []);
const istDatum = (x) => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x) && !Number.isNaN(Date.parse(x));

export function leseEssen(roh) {
  const essen = alsListe(roh.essen).filter((x) => istText(x.id) && istText(x.name) && istDatum(x.datum) && Object.hasOwn(MAHLZEITEN, x.mahlzeit) && Object.hasOwn(BASIS, x.einheit) && x.menge > 0 && istZahl(x.menge, 5000) && proTeil(x.pro, 20000))
    .map(({ id, datum, mahlzeit, name, marke, menge, einheit, pro, ref }) => ({ id, datum, mahlzeit, name, ...(istText(marke) && { marke }), menge, einheit, pro: proTeil(pro, 20000), ...(istText(ref) && { ref }) }));
  const lebensmittel = alsListe(roh.lebensmittel).filter((x) => istText(x.id) && istText(x.name) && ['g', 'ml'].includes(x.einheit) && proTeil(x.pro, 910))
    .map(({ id, name, marke, barcode, einheit, pro, portion, quelle }) => ({ id, name, ...(istText(marke) && { marke }), ...(pruefeBarcode(barcode ?? '') && { barcode: pruefeBarcode(barcode) }), einheit, pro: proTeil(pro, 910), ...(portion > 0 && istZahl(portion, 5000) && { portion }), ...(quelle === 'off' && { quelle }) }));
  const mahlzeiten = alsListe(roh.mahlzeiten).filter((x) => istText(x.id) && istText(x.name) && proTeil(x.pro, 20000)).map(({ id, name, pro }) => ({ id, name, pro: proTeil(pro, 20000) }));
  const essensplan = alsListe(roh.essensplan).filter((x) => istDatum(x.datum) && Object.hasOwn(MAHLZEITEN, x.mahlzeit) && istText(x.ref)).map(({ datum, mahlzeit, ref }) => ({ datum, mahlzeit, ref }));
  const aktiv = alsListe(roh.aktiv).filter((x) => istDatum(x.datum) && Number.isInteger(x.kcal) && istZahl(x.kcal, 9999) && x.kcal > 0).map(({ datum, kcal }) => ({ datum, kcal }));
  return { essen, lebensmittel, mahlzeiten, essensplan, aktiv };
}
export function leseErnaehrung(x) {
  const ziel = x?.ziel && istZahl(x.ziel.kcal, 10000) && x.ziel.kcal > 0 ? proTeil(x.ziel, 10000) : null;
  const a = x?.angaben;
  const angaben = a && ['m', 'w'].includes(a.geschlecht) && istZahl(a.alter, 120) && istZahl(a.groesse, 250) && Object.hasOwn(AKTIVITAET, a.aktivitaet) && Object.hasOwn(RICHTUNG, a.richtung)
    ? { geschlecht: a.geschlecht, alter: a.alter, groesse: a.groesse, aktivitaet: a.aktivitaet, richtung: a.richtung } : null;
  return { ziel, angaben };
}
