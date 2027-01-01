import { leseEssen, leseErnaehrung } from './ernaehrung.js';
import { migriere, neueId, istBereich, leer } from './modell.js';
import { MUSKELN } from './muskeln.js';
import { GERAETE, SCHEIBEN } from './geraeteliste.js';
import { ARTEN as UEBUNGSARTEN } from './katalog.js';
export { neueId };

// Reine Protokoll-Logik ohne Bildschirm und ohne Speicher. Wird in tests/ geprüft.

export function leseGewicht(text) {
  const t = String(text).trim().replace(',', '.');
  if (!/^\d{1,3}(\.\d{1,2})?$/.test(t)) return null;
  const zahl = Number(t);
  return zahl <= 500 ? zahl : null;
}

export function leseWiederholungen(text) {
  const t = String(text).trim();
  if (!/^\d{1,3}$/.test(t)) return null;
  const zahl = Number(t);
  return zahl >= 1 ? zahl : null;
}

export function formatiereZahl(zahl) {
  return String(zahl).replace('.', ',');
}

// «zeit»: gehaltene Sekunden. «koerper»: eigenes Körpergewicht, Zusatzgewicht nur wenn vorhanden.
export function satzText({ gewicht, wiederholungen, messung = 'gewicht', band }) {
  if (messung === 'minuten') return `${wiederholungen} Min.`;
  if (band) return `${wiederholungen} ${messung === 'zeit' ? 's' : 'Wdh.'}, Band ${band}`;
  const last = gewicht > 0 || messung === 'gewicht' ? `${formatiereZahl(gewicht)} kg` : '';
  if (messung === 'zeit') return last ? `${wiederholungen} s mit ${last}` : `${wiederholungen} s`;
  return last ? `${last} × ${wiederholungen}` : `${wiederholungen} Wdh.`;
}

// Mehrere Sätze in einer Zeile. Gleiche werden zusammengefasst, und kein Satz wird am Zeilenende zerrissen.
export function saetzeZeile(saetze) {
  const texte = saetze.map((s) => satzText(s).replaceAll(' ', '\u00a0'));
  return texte.length > 1 && new Set(texte).size === 1 ? `${texte[0]} (${texte.length}\u00a0Sätze)` : texte.join(', ');
}

// Datum in der Zeitzone des Geräts, z. B. 2026-12-30
export function lokalesDatum(zeit = new Date()) {
  const zwei = (n) => String(n).padStart(2, '0');
  return `${zeit.getFullYear()}-${zwei(zeit.getMonth() + 1)}-${zwei(zeit.getDate())}`;
}

export function formatiereDatum(datum) {
  const [jahr, monat, tag] = datum.split('-');
  return `${tag}.${monat}.${jahr}`;
}

// Heute, Gestern, Morgen oder zum Beispiel «Mo 4. Januar»
export function tagText(datum, heute) {
  const mittag = (d) => new Date(`${d}T12:00`);
  const abstand = Math.round((mittag(heute) - mittag(datum)) / 86400e3);
  if (abstand === 0 || abstand === 1) return abstand ? 'Gestern' : 'Heute';
  if (abstand === -1) return 'Morgen';
  const d = mittag(datum);
  const monat = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'][d.getMonth()];
  return `${['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'][d.getDay()]} ${d.getDate()}. ${monat}${datum.slice(0, 4) === heute.slice(0, 4) ? '' : ` ${datum.slice(0, 4)}`}`;
}

// Ergibt [{ datum, uebungen: [{ uebungId, uebungName, saetze }] }], ältestes Datum zuerst
export function gruppiereNachTag(saetze) {
  const tage = new Map();
  for (const satz of saetze) {
    if (!tage.has(satz.datum)) tage.set(satz.datum, new Map());
    const uebungen = tage.get(satz.datum);
    if (!uebungen.has(satz.uebungId)) {
      uebungen.set(satz.uebungId, { uebungId: satz.uebungId, uebungName: satz.uebungName, saetze: [] });
    }
    uebungen.get(satz.uebungId).saetze.push(satz);
  }
  return [...tage.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([datum, uebungen]) => ({ datum, uebungen: [...uebungen.values()] }));
}

// Aufwärmsätze und Notizen kommen in Klammern dahinter
function satzMitZusatz(s) {
  const zusatz = [s.art === 'aufwaermen' && 'Aufwärmen', s.notiz?.replace(/\s+/g, ' ')].filter(Boolean).join(', ');
  return satzText(s) + (zusatz ? ` (${zusatz})` : '');
}

export function obsidianText(saetze) {
  return gruppiereNachTag(saetze)
    .map(({ datum, uebungen }) => {
      const zeilen = uebungen.map(({ uebungName, saetze: liste }) =>
        `- ${uebungName}: ${liste.map(satzMitZusatz).join(', ')}`);
      return `## ${formatiereDatum(datum)}\n${zeilen.join('\n')}`;
    })
    .join('\n\n');
}

export function bereinigeNotizpfad(pfad) {
  return String(pfad).trim().replace(/\\/g, '/').replace(/\/{2,}/g, '/').replace(/^\/|\/$/g, '').replace(/\.md$/i, '');
}

// ---------- Sicherung in Obsidian

const zweistellig = (n) => String(n).padStart(2, '0');
export const uhrzeit = (d) => `${zweistellig(d.getHours())}:${zweistellig(d.getMinutes())}`;
export const SICHERUNGSORDNER = 'Stemmo Sicherungen';

export function sicherungsText({ saetze, trainings, essen, koerper }, link, jetzt) {
  const n = (zahl, eins, viele) => `- ${zahl === 1 ? `1 ${eins}` : `${zahl} ${viele}`}`;
  return ['---', 'tags:', '  - stemmo-sicherung', '---', '', `Sicherung von Stemmo, ${formatiereDatum(lokalesDatum(jetzt))} um ${uhrzeit(jetzt)} Uhr.`, '',
    n(trainings.length, 'Training', 'Trainings'), n(saetze.length, 'Satz', 'Sätze'), n(essen.length, 'Eintrag beim Essen', 'Einträge beim Essen'), n(koerper.length, 'Körperwert', 'Körperwerte'), '',
    'Zurückholen: Den ganzen Text im Kasten kopieren und in Stemmo unter Einstellungen → Sicherung → «Link einfügen» einsetzen.', '', '```text', link, '```', ''].join('\n');
}
// Ohne Text holt Obsidian den Inhalt aus der Zwischenablage
export function sicherungsAdresse({ vault, sicherungsOrdner }, text, jetzt) {
  const datei = `${bereinigeNotizpfad(sicherungsOrdner || SICHERUNGSORDNER)}/Stemmo Sicherung ${lokalesDatum(jetzt)} ${uhrzeit(jetzt).replace(':', '-')}`;
  const felder = { vault, file: datei, ...(text === null ? { clipboard: 'true' } : { content: text }) };
  return 'obsidian://new?' + Object.entries(felder).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&');
}
// Fällig, wenn seit der letzten eingestellten Uhrzeit nichts gesichert wurde. Ohne Uhrzeit wird nie erinnert.
export function sicherungFaellig({ sicherungsZeit, letzteSicherung }, jetzt = new Date()) {
  if (!Number.isInteger(sicherungsZeit)) return false;
  const grenze = new Date(jetzt.getFullYear(), jetzt.getMonth(), jetzt.getDate(), sicherungsZeit);
  if (grenze > jetzt) grenze.setDate(grenze.getDate() - 1);
  return !letzteSicherung || new Date(letzteSicherung) < grenze;
}

// Öffnet nur den Vault, zum Testen. Der Name muss genau stimmen, auch ein Leerzeichen am Ende zählt.
export const vaultAdresse = (vault) => `obsidian://open?vault=${encodeURIComponent(vault)}`;

// Immer append, nie overwrite: Bestehende Notizen werden nur ergänzt.
// encodeURIComponent statt URLSearchParams, weil Obsidian Leerzeichen als %20 erwartet.
export function obsidianAdresse({ vault, notiz }, text) {
  const felder = { vault, file: bereinigeNotizpfad(notiz), append: 'true', content: text };
  return 'obsidian://new?' + Object.entries(felder).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&');
}

// ---------- Fortschritt

// Ein Wert pro Trainingstag. Mit Gewicht zählt das schwerste Gewicht, sonst die meisten Wiederholungen oder Sekunden.
export function fortschritt(saetze, uebungId, messung) {
  const eigene = saetze.filter((s) => s.uebungId === uebungId && s.art !== 'aufwaermen');
  const nachGewicht = messung === 'gewicht' || (messung === 'koerper' && eigene.some((s) => s.gewicht > 0));
  const wert = (s) => (nachGewicht ? s.gewicht : s.wiederholungen);
  const punkte = gruppiereNachTag(eigene).map(({ datum, uebungen }) => ({ datum, wert: Math.max(...uebungen[0].saetze.map(wert)) }));
  const besser = (a, b) => wert(b) - wert(a) || b.wiederholungen - a.wiederholungen;
  return { einheit: nachGewicht ? 'kg' : { zeit: 's', minuten: 'Min.' }[messung] ?? 'Wdh.', punkte, bester: [...eigene].sort(besser)[0] ?? null, saetze: eigene.length };
}

// Der neuste Bestwert, der ein früheres Training übertrifft. null, solange es keinen gibt.
export function letzterBestwert(saetze, uebungen) {
  return uebungen.map((uebung) => {
    const { bester, punkte } = fortschritt(saetze, uebung.id, uebung.messung);
    return bester && bester.datum > punkte[0].datum ? { uebung, satz: bester } : null;
  }).filter(Boolean).sort((a, b) => b.satz.datum.localeCompare(a.satz.datum))[0] ?? null;
}

// Montag der Woche, in der das Datum liegt
export function wochenbeginn(datum) {
  const [j, m, t] = datum.split('-').map(Number);
  const tag = new Date(j, m - 1, t);
  tag.setDate(tag.getDate() - ((tag.getDay() + 6) % 7));
  return lokalesDatum(tag);
}

// ---------- Reihenfolge

export function verschiebe(liste, von, nach) {
  if (nach < 0 || nach >= liste.length) return liste;
  const neu = [...liste];
  neu.splice(nach, 0, ...neu.splice(von, 1));
  return neu;
}

// ---------- Sicherung einlesen

const istText = (w, max = 200) => typeof w === 'string' && w.length > 0 && w.length <= max;
const istGanz = (w, von, bis) => Number.isInteger(w) && w >= von && w <= bis;

const istZeit = (w) => istText(w) && !Number.isNaN(Date.parse(w));
const istDatum = (w) => /^\d{4}-\d{2}-\d{2}$/.test(w);
const istGewicht = (w) => typeof w === 'number' && w >= 0 && w <= 500;
const objekt = (w) => (w && typeof w === 'object' && !Array.isArray(w) ? w : {});
const liste = (w) => (Array.isArray(w) ? w.filter((x) => x && typeof x === 'object') : []);
const ARTEN = ['normal', 'aufwaermen'];
const istMessung = (w) => ['gewicht', 'koerper', 'zeit', 'minuten'].includes(w);
const muskelgruppen = (w) => (Array.isArray(w) ? w.filter((g) => Object.hasOwn(MUSKELN, g)) : []);

// Prüft eine Sicherungsdatei und behält nur bekannte, gültige Felder. Wirft einen Fehler, wenn es keine Sicherung ist.
// Sicherungen der ersten Fassung (mit «plaene») werden dabei umgewandelt.
// Stangen, Scheiben und Ähnliches. Was nicht stimmt, fehlt im Ergebnis.
function lesePersoenlich(e) {
  const stangen = Object.fromEntries(Object.keys(leer().einstellungen.stangen).filter((k) => istGewicht(objekt(e.stangen)[k])).map((k) => [k, e.stangen[k]]));
  const scheiben = Object.fromEntries(SCHEIBEN.filter((kg) => istGanz(objekt(e.scheiben)[kg], 0, 10)).map((kg) => [kg, e.scheiben[kg]]));
  return {
    ...(Object.keys(stangen).length && { stangen: { ...leer().einstellungen.stangen, ...stangen } }), ...(Object.keys(scheiben).length && { scheiben }),
    ...(Array.isArray(e.baender) && { baender: e.baender.filter((x) => istText(x, 30)) }), ...(istGanz(e.pauseSekunden, 0, 3600) && { pauseSekunden: e.pauseSekunden }),
    ...(['auto', 'hell', 'dunkel'].includes(e.design) && { design: e.design }), ...(istDatum(e.kontrolle) && { kontrolle: e.kontrolle }), ...((e.sicherungsZeit === null || istGanz(e.sicherungsZeit, 0, 23)) && { sicherungsZeit: e.sicherungsZeit }),
  };
}

export function leseSicherung(text) {
  const datei = JSON.parse(text);
  if (![1, 2].includes(datei?.version) || !Array.isArray(datei.saetze)) throw new Error('Keine Sicherung dieser App');
  if (datei.version === 1) {
    datei.training = null;
    datei.plaene = liste(datei.plaene).map((x) => ({ ...x, uebungen: liste(x.uebungen).filter((u) => istGanz(u.saetze, 1, 20)) }));
  }
  const roh = migriere(datei);
  const saetze = roh.saetze.filter((s) => s && istText(s.id) && istDatum(s.datum) && istText(s.uebungId) && istText(s.uebungName) && istGewicht(s.gewicht) && istGanz(s.wiederholungen, 1, 999))
    .map(({ id, datum, zeit, uebungId, uebungName, gewicht, wiederholungen, messung, gesendet, art, notiz, trainingId, band }) => ({
      id, datum, ...(istZeit(zeit) && { zeit }), uebungId, uebungName, gewicht, wiederholungen,
      ...(istMessung(messung) && { messung }), ...(istText(band, 40) && { band }), ...(art === 'aufwaermen' && { art }),
      ...(istText(notiz, 1000) && { notiz }), ...(istText(trainingId) && { trainingId }), gesendet: gesendet === true,
    }));
  const workouts = liste(roh.workouts).filter((x) => istText(x.id) && istText(x.name)).map(({ id, name, archiviert, uebungen }) => ({
    id, name, archiviert: archiviert === true,
    uebungen: liste(uebungen).filter((u) => istText(u.uebungId) && liste(u.saetze).length).map((u, i) => ({
      id: istText(u.id) ? u.id : neueId(), uebungId: u.uebungId, ...(istGanz(u.pause, 0, 3600) && { pause: u.pause }), ...(istBereich(u.bereich) && { bereich: u.bereich }), ...(u.mitVoriger === true && i > 0 && { mitVoriger: true }),
      saetze: liste(u.saetze).slice(0, 30).map((s) => ({ art: ARTEN.includes(s.art) ? s.art : 'normal', ...(istGewicht(s.gewicht) && { gewicht: s.gewicht }), ...(istGanz(s.wiederholungen, 1, 999) && { wiederholungen: s.wiederholungen }) })),
    })),
  }));
  const trainings = liste(roh.trainings).filter((x) => istText(x.id) && istText(x.name) && istZeit(x.start) && istZeit(x.ende) && istDatum(x.datum)).map(({ id, workoutId, name, start, ende, datum, notizen, geplant }) => ({
    id, workoutId: istText(workoutId) ? workoutId : null, name, start, ende, datum, notizen: Object.fromEntries(Object.entries(objekt(notizen)).filter(([, w]) => istText(w, 1000))),
    ...(Array.isArray(geplant) && { geplant: liste(geplant).filter((x) => istText(x.uebungId) && istGanz(x.saetze, 1, 99)).map((x) => ({ uebungId: x.uebungId, saetze: x.saetze })) }),
  }));
  const koerper = liste(roh.koerper).filter((x) => istText(x.id) && istText(x.art) && istDatum(x.datum) && istGewicht(x.wert)).map(({ id, art, datum, wert }) => ({ id, art, datum, wert }));
  const termine = liste(roh.termine).filter((x) => istText(x.id) && istText(x.workoutId) && istText(x.name) && istDatum(x.datum) && /^([01]\d|2[0-3]):[0-5]\d$/.test(x.zeit) && istGanz(x.minuten, 1, 600))
    .map(({ id, workoutId, name, datum, zeit, minuten, ausgelassen }) => ({ id, workoutId, name, datum, zeit, minuten, ...(ausgelassen === true && { ausgelassen }) }));
  const favoriten = Array.isArray(roh.favoriten) ? roh.favoriten.filter((x) => istText(x)) : [];
  const eigeneUebungen = liste(roh.eigeneUebungen).filter((x) => istText(x.id) && istText(x.name) && Object.hasOwn(UEBUNGSARTEN, x.art) && (x.geraet === 'ohne' || Object.hasOwn(GERAETE, x.geraet)) && istMessung(x.messung) && muskelgruppen(x.haupt).length)
    .map(({ id, name, art, geraet, messung, haupt, neben, text: beschrieb }) => ({ id, name, art, geraet, messung, haupt: muskelgruppen(haupt), neben: muskelgruppen(neben), text: istText(beschrieb, 5000) ? beschrieb : '' }));
  const e = objekt(roh.einstellungen);
  const einstellungen = { vault: istText(e.vault) ? e.vault : '', notiz: istText(e.notiz, 500) ? e.notiz : '',
    geprueft: Array.isArray(e.geprueft) ? e.geprueft.filter((x) => istText(x)) : [],
    aufwaermTausch: Object.fromEntries(Object.entries(objekt(e.aufwaermTausch)).filter(([, w]) => istText(w))),
    ernaehrung: leseErnaehrung(e.ernaehrung),
    persoenlich: lesePersoenlich(e),
    sicherungsOrdner: istText(e.sicherungsOrdner) ? e.sicherungsOrdner : '',
    geraete: Array.isArray(e.geraete) ? e.geraete.filter((x) => Object.hasOwn(GERAETE, x)) : [] };
  return { ...leseEssen(roh), saetze, workouts, trainings, termine, koerper, favoriten, eigeneUebungen, einstellungen, uebersprungen: roh.saetze.length - saetze.length };
}

// Ergänzt nur, was fehlt. Vorhandene Einträge bleiben immer unverändert.
export function fuehreZusammen(daten, sicherung) {
  const fehlend = (alt, neu) => {
    const ids = new Set(alt.map((x) => x.id));
    return neu.filter((x) => !ids.has(x.id) && ids.add(x.id));
  };
  const saetze = fehlend(daten.saetze, sicherung.saetze);
  const workouts = fehlend(daten.workouts, sicherung.workouts);
  const trainings = fehlend(daten.trainings, sicherung.trainings);
  const termine = fehlend(daten.termine, sicherung.termine);
  const messungen = new Set(daten.koerper.map((x) => `${x.art} ${x.datum}`));
  const koerper = fehlend(daten.koerper, sicherung.koerper).filter((x) => !messungen.has(`${x.art} ${x.datum}`));
  const eigeneUebungen = fehlend(daten.eigeneUebungen, sicherung.eigeneUebungen);
  const [essen, lebensmittel, mahlzeiten] = ['essen', 'lebensmittel', 'mahlzeiten'].map((k) => fehlend(daten[k], sicherung[k]));
  const ohne = (alt, neu, kennung) => { const da = new Set(alt.map(kennung)); return neu.filter((x) => !da.has(kennung(x)) && da.add(kennung(x))); };
  const essensplan = ohne(daten.essensplan ?? [], sicherung.essensplan, (x) => `${x.datum} ${x.mahlzeit} ${x.ref}`);
  const aktiv = ohne(daten.aktiv ?? [], sicherung.aktiv, (x) => x.datum);
  const favoriten = sicherung.favoriten.filter((x) => !daten.favoriten.includes(x));
  const { vault, notiz, geprueft = [], aufwaermTausch = {}, ernaehrung } = daten.einstellungen;
  const dazu = sicherung.einstellungen;
  // Vorhandene Workouts bleiben, wie sie sind. Nur ein fehlender Bereich wie 8–12 kommt dazu.
  let neueBereiche = 0;
  const vorhandene = daten.workouts.map((w) => {
    const vorlage = sicherung.workouts.find((x) => x.id === w.id);
    if (!vorlage) return w;
    return { ...w, uebungen: w.uebungen.map((u) => {
      const bereich = !u.bereich && vorlage.uebungen.find((x) => x.id === u.id && x.uebungId === u.uebungId)?.bereich;
      if (!bereich) return u;
      neueBereiche++;
      return { ...u, bereich };
    }) };
  });
  const neuerOrdner = daten.einstellungen.sicherungsOrdner ? '' : dazu.sicherungsOrdner;
  // Auf einem neuen Gerät ohne eigene Einträge kommen auch Stangen, Scheiben, Pause und Design zurück
  const gleich = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const persoenlich = daten.saetze.length || daten.essen.length ? {} : Object.fromEntries(Object.entries(dazu.persoenlich).filter(([k, w]) => gleich(daten.einstellungen[k], leer().einstellungen[k]) && !gleich(daten.einstellungen[k], w)));
  const neueEinstellungen = Object.keys(persoenlich).length;
  // Derselbe Vault, nur mit anderen Leerzeichen geschrieben: Die neue Schreibweise gilt
  const neuerVault = vault && vault !== dazu.vault && vault.trim() === dazu.vault.trim() ? dazu.vault : '';
  const neuesZiel = ernaehrung?.ziel ? null : dazu.ernaehrung.ziel;
  // Angekreuzte Geräte kommen dazu, es fällt keines weg
  const geraete = dazu.geraete.filter((x) => !(daten.einstellungen.geraete ?? []).includes(x));
  return {
    neueSaetze: saetze.length,
    neueWorkouts: workouts.length,
    neueTrainings: trainings.length,
    anderes: neueBereiche + termine.length + geraete.length + koerper.length + eigeneUebungen.length + favoriten.length + essen.length + lebensmittel.length + mahlzeiten.length + essensplan.length + aktiv.length + (neuesZiel ? 1 : 0) + (neuerOrdner ? 1 : 0) + neueEinstellungen + (neuerVault ? 1 : 0),
    neueEinstellungen,
    neuerVault,
    neuerOrdner,
    neuesEssen: essen.length,
    neueTermine: termine.length,
    neueBereiche,
    neueMahlzeiten: mahlzeiten.length,
    neuePlantage: new Set(essensplan.map((x) => x.datum)).size,
    neuesZiel,
    daten: {
      ...daten,
      saetze: [...daten.saetze, ...saetze].sort((a, b) => (a.zeit ?? a.datum).localeCompare(b.zeit ?? b.datum)),
      workouts: [...vorhandene, ...workouts],
      trainings: [...daten.trainings, ...trainings].sort((a, b) => a.start.localeCompare(b.start)),
      termine: [...daten.termine, ...termine],
      koerper: [...daten.koerper, ...koerper],
      eigeneUebungen: [...daten.eigeneUebungen, ...eigeneUebungen],
      favoriten: [...daten.favoriten, ...favoriten],
      essen: [...daten.essen, ...essen].sort((a, b) => a.datum.localeCompare(b.datum)),
      lebensmittel: [...daten.lebensmittel, ...lebensmittel],
      mahlzeiten: [...daten.mahlzeiten, ...mahlzeiten],
      essensplan: [...(daten.essensplan ?? []), ...essensplan],
      aktiv: [...(daten.aktiv ?? []), ...aktiv].sort((a, b) => a.datum.localeCompare(b.datum)),
      einstellungen: { ...daten.einstellungen, ...persoenlich, ...(neuerOrdner && { sicherungsOrdner: neuerOrdner }), ...(geraete.length && { geraete: [...(daten.einstellungen.geraete ?? []), ...geraete] }), vault: neuerVault || vault || dazu.vault, notiz: notiz || dazu.notiz, geprueft: [...new Set([...geprueft, ...dazu.geprueft])], aufwaermTausch: { ...dazu.aufwaermTausch, ...aufwaermTausch },
        ernaehrung: { ziel: ernaehrung?.ziel ?? dazu.ernaehrung.ziel, angaben: ernaehrung?.angaben ?? dazu.ernaehrung.angaben } },
    },
  };
}
