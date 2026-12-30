import * as p from './protokoll.js';
import { laden, speichern } from './speicher.js';

const $ = (id) => document.getElementById(id);
const neu = (tag, text, klasse) => {
  const e = document.createElement(tag);
  if (text !== undefined) e.textContent = text;
  if (klasse) e.className = klasse;
  return e;
};

let daten = laden();
let uebung;

let meldungsUhr;
function melde(text) {
  $('meldung').textContent = text;
  clearTimeout(meldungsUhr);
  meldungsUhr = setTimeout(() => { $('meldung').textContent = ''; }, 3500);
}

// Erst speichern, dann übernehmen. So zeigt die App nie etwas an, das nicht gespeichert ist.
function aendere(aenderung) {
  const kopie = structuredClone(daten);
  aenderung(kopie);
  try {
    speichern(kopie);
  } catch {
    melde('Speichern hat nicht geklappt. Ist der Gerätespeicher voll?');
    return false;
  }
  daten = kopie;
  zeige();
  return true;
}

const heute = () => p.lokalesDatum();
const ungesendet = () => daten.saetze.filter((s) => !s.gesendet);

function zeigeUebung() {
  $('uebung-name').textContent = uebung.name;
  $('uebung-zusatz').textContent = uebung.zusatz;
  for (const { titel, text } of uebung.technik) $('technik').append(neu('dt', titel), neu('dd', text));
  for (const [liste, muskeln] of [['muskeln-haupt', uebung.muskeln.haupt], ['muskeln-neben', uebung.muskeln.unterstuetzend]]) {
    for (const { name, figurTeile } of muskeln) {
      const zeile = neu('li');
      const punkte = neu('span', undefined, 'punkte');
      for (const teil of figurTeile) {
        const punkt = neu('i');
        punkt.dataset.teil = teil;
        punkte.append(punkt);
      }
      zeile.append(punkte, neu('span', name));
      $(liste).append(zeile);
    }
  }

  const letzter = daten.saetze.filter((s) => s.uebungId === uebung.id).at(-1) ?? uebung.eingabe;
  $('gewicht').value = p.formatiereZahl(letzter.gewicht);
  $('wiederholungen').value = letzter.wiederholungen;
  $('vault').value = daten.einstellungen.vault;
  $('notiz').value = daten.einstellungen.notiz;
}

function satzListe(saetze) {
  const liste = neu('ol');
  saetze.forEach((satz, i) => {
    const zeile = neu('li');
    const wert = `${p.formatiereZahl(satz.gewicht)} kg × ${satz.wiederholungen}`;
    const loeschen = neu('button', 'Löschen');
    loeschen.type = 'button';
    loeschen.setAttribute('aria-label', `Satz ${i + 1}, ${wert}, löschen`);
    loeschen.addEventListener('click', () => {
      if (!confirm(`${wert} löschen?`)) return;
      aendere((d) => { d.saetze = d.saetze.filter((s) => s.id !== satz.id); });
    });
    zeile.append(neu('span', `Satz ${i + 1}`, 'nr'), neu('span', wert, 'wert'), loeschen);
    liste.append(zeile);
  });
  return liste;
}

function zeige() {
  const tage = p.gruppiereNachTag(daten.saetze);
  const saetzeHeute = daten.saetze.filter((s) => s.datum === heute() && s.uebungId === uebung.id);
  $('satz-titel').textContent = `Satz ${saetzeHeute.length + 1}`;

  const verlauf = $('verlauf');
  const warOffen = verlauf.querySelector('details')?.open ?? false;
  verlauf.replaceChildren();
  if (saetzeHeute.length) verlauf.append(neu('h3', 'Heute'), satzListe(saetzeHeute));
  const frueher = tage.filter((t) => t.datum !== heute()).reverse();
  if (frueher.length) {
    const block = neu('details');
    block.open = warOffen;
    block.append(neu('summary', 'Frühere Trainings'));
    for (const tag of frueher) {
      for (const u of tag.uebungen) block.append(neu('h3', `${p.formatiereDatum(tag.datum)}, ${u.uebungName}`), satzListe(u.saetze));
    }
    verlauf.append(block);
  }

  // Obsidian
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
    : !bereit ? 'Trage zuerst ganz unten das Obsidian-Ziel ein.'
    : offen.length ? `${offen.length === 1 ? '1 Satz wird' : `${offen.length} Sätze werden`} an «${notiz}» angehängt.`
    : daten.saetze.length ? 'Alles ist bereits gesendet.' : 'Speichere zuerst einen Satz.';
}

function verbindeBedienung() {
  for (const knopf of document.querySelectorAll('.zaehler button')) {
    knopf.addEventListener('click', () => {
      const istGewicht = knopf.dataset.feld === 'gewicht';
      const feld = $(knopf.dataset.feld);
      const jetzt = (istGewicht ? p.leseGewicht : p.leseWiederholungen)(feld.value) ?? 0;
      const schritt = Number(knopf.dataset.richtung) * (istGewicht ? uebung.eingabe.gewichtSchritt : 1);
      const wert = Math.min(istGewicht ? 500 : 999, Math.max(istGewicht ? 0 : 1, Math.round((jetzt + schritt) * 100) / 100));
      feld.value = p.formatiereZahl(wert);
    });
  }

  $('satz-formular').addEventListener('submit', (e) => {
    e.preventDefault();
    const gewicht = p.leseGewicht($('gewicht').value);
    const wiederholungen = p.leseWiederholungen($('wiederholungen').value);
    $('satz-fehler').textContent = gewicht === null ? 'Gib das Gewicht als Zahl von 0 bis 500 ein, zum Beispiel 12,5.'
      : wiederholungen === null ? 'Gib die Wiederholungen als ganze Zahl von 1 bis 999 ein.' : '';
    if (gewicht === null || wiederholungen === null) {
      $(gewicht === null ? 'gewicht' : 'wiederholungen').focus();
      return;
    }
    document.activeElement?.blur();
    const jetzt = new Date();
    const gespeichert = aendere((d) => d.saetze.push({
      id: `${jetzt.getTime()}-${Math.random().toString(36).slice(2, 8)}`,
      datum: p.lokalesDatum(jetzt), zeit: jetzt.toISOString(),
      uebungId: uebung.id, uebungName: uebung.nameImProtokoll, gewicht, wiederholungen, gesendet: false,
    }));
    if (gespeichert) melde('Satz gespeichert');
  });

  $('obsidian').addEventListener('click', (e) => {
    if ($('obsidian').getAttribute('aria-disabled') === 'true') {
      e.preventDefault();
      if (!daten.einstellungen.vault || !daten.einstellungen.notiz) $('vault').focus();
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
    const ids = new Set(daten.wartetAufBestaetigung);
    try {
      await navigator.clipboard.writeText(p.obsidianText(daten.saetze.filter((s) => ids.has(s.id))));
      melde('Kopiert. Füge den Text in deine Notiz ein.');
    } catch {
      melde('Kopieren hat nicht geklappt.');
    }
  });

  $('einstellungen').addEventListener('submit', (e) => {
    e.preventDefault();
    const vault = $('vault').value.trim();
    const notiz = p.bereinigeNotizpfad($('notiz').value);
    $('einstellungen-fehler').textContent = vault && notiz ? '' : 'Fülle beide Felder aus.';
    if (!vault || !notiz) return;
    document.activeElement?.blur();
    if (aendere((d) => { d.einstellungen = { vault, notiz }; })) {
      $('notiz').value = notiz;
      melde('Ziel gespeichert');
    }
  });

  $('export').addEventListener('click', exportiere);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) zeige(); });
}

async function exportiere() {
  const name = `training-sicherung-${heute()}.json`;
  const datei = new File([JSON.stringify({ exportiertAm: new Date().toISOString(), ...daten }, null, 2)], name, { type: 'application/json' });
  // Auf dem iPhone öffnet sich das Teilen-Menü mit «In Dateien sichern», sonst ein normaler Download.
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [datei] })) {
    try {
      await navigator.share({ files: [datei] });
      return;
    } catch (fehler) {
      if (fehler.name === 'AbortError') return;
    }
  }
  const link = neu('a');
  link.href = URL.createObjectURL(datei);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60000);
  melde('Sicherung erstellt');
}

async function starteFigur() {
  const { erstelleFigur } = await import('./figur.js');
  const figur = await erstelleFigur($('buehne'), uebung, (text) => { $('phase').textContent = text; });
  let laeuft = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const setze = () => {
    figur.setzeLaeuft(laeuft);
    $('pause').textContent = laeuft ? 'Pause' : 'Weiter';
  };
  setze();
  $('pause').addEventListener('click', () => { laeuft = !laeuft; setze(); });
  $('lade-hinweis').hidden = true;
  for (const punkt of document.querySelectorAll('[data-teil]')) punkt.style.background = figur.farbe(punkt.dataset.teil);
  $('muskeln-zeigen').hidden = false;
  $('muskeln-zeigen').addEventListener('click', () => {
    const an = $('muskeln-zeigen').getAttribute('aria-pressed') !== 'true';
    $('muskeln-zeigen').setAttribute('aria-pressed', String(an));
    figur.setzeNurTrainierte(an);
  });
  $('langsam').addEventListener('click', () => {
    const an = $('langsam').getAttribute('aria-pressed') !== 'true';
    $('langsam').setAttribute('aria-pressed', String(an));
    figur.setzeTempo(an ? 0.4 : 1);
  });
}

async function richteOfflineEin() {
  const status = $('offline-status');
  // Vorschau am PC: nichts zwischenspeichern, damit Änderungen sofort sichtbar sind.
  if (location.hostname === 'localhost') {
    status.textContent = 'Vorschau am PC, ohne Offline-Speicher.';
    return;
  }
  if (!('serviceWorker' in navigator)) {
    status.textContent = 'Offline-Betrieb geht nur über eine https-Adresse.';
    return;
  }
  try {
    await navigator.serviceWorker.register('sw.js');
    await navigator.serviceWorker.ready;
    status.textContent = 'Bereit für den Offline-Betrieb.';
  } catch {
    status.textContent = 'Offline-Betrieb konnte nicht eingerichtet werden. Öffne die App nochmals mit Internet.';
  }
  navigator.storage?.persist?.().catch(() => {});
}

async function start() {
  try {
    const antwort = await fetch('data/uebungen.json');
    if (!antwort.ok) throw new Error(String(antwort.status));
    uebung = (await antwort.json()).uebungen[0];
  } catch {
    melde('Die Übung konnte nicht geladen werden. Öffne die App nochmals mit Internet.');
    return;
  }
  zeigeUebung();
  zeige();
  verbindeBedienung();
  richteOfflineEin();
  try {
    await starteFigur();
  } catch (fehler) {
    console.error(fehler);
    $('buehne-fehler').hidden = false;
    $('lade-hinweis').hidden = true;
    document.querySelector('.steuerung').hidden = true;
  }
}

start();
