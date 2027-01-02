// Der Abschnitt «Online-Sicherung» in den Einstellungen
import * as p from './protokoll.js';
import { onlineStand, verbinde, trenne, holeNeuste, ladeHoch, fehlerText } from './online.js';
import { $, melde, zustand, heute, zeigeFehler } from './basis.js';

const wann = (zeit) => { const d = new Date(zeit); return `${p.tagText(p.lokalesDatum(d), heute())}, ${p.uhrzeit(d)}`; };

export function zeigeOnline() {
  const o = onlineStand();
  $('online-formular').hidden = Boolean(o);
  $('online-an').hidden = !o;
  if (!o) return;
  $('online-stand').textContent = [o.zuletzt ? `Zuletzt gesichert: ${wann(o.zuletzt)}.` : 'Noch nichts hochgeladen.', o.fehler ? fehlerText(o.fehler) : o.offen ? 'Neues wird gleich hochgeladen.' : 'Alles ist gesichert.'].join(' ');
  $('online-stand').classList.toggle('fehler', Boolean(o.fehler) && o.fehler !== 'netz');
}

// uebernimm: liest den Text einer Sicherung ein und fragt vorher nach
export function richteOnlineBlattEin(uebernimm) {
  const hole = async () => {
    const text = await holeNeuste();
    if (text) await uebernimm(text);
    else melde('Online liegt noch keine Sicherung.');
  };
  $('online-formular').addEventListener('submit', async (e) => {
    e.preventDefault();
    const schluessel = $('online-schluessel').value.trim();
    if (!/^[\w-]{20,255}$/.test(schluessel)) { zeigeFehler('online-fehler', 'Füge den ganzen Schlüssel von GitHub ein. Er beginnt mit «github_pat_».', ['online-schluessel']); return; }
    zeigeFehler('online-fehler');
    $('online-verbinden').disabled = true;
    try {
      await verbinde(schluessel);
      $('online-schluessel').value = '';
      melde('Verbunden. Die erste Sicherung läuft.');
      const { saetze, essen, koerper } = zustand.daten;
      // Neues Gerät: zuerst die Einträge zurückholen
      if (!saetze.length && !essen.length && !koerper.length) await hole();
      await ladeHoch();
    } catch (fehler) {
      zeigeFehler('online-fehler', fehler.art === 'netz' || !fehler.art ? 'Keine Verbindung zu GitHub. Prüfe das Internet.' : fehlerText(fehler.art), ['online-schluessel']);
    } finally { $('online-verbinden').disabled = false; }
  });
  $('online-jetzt').addEventListener('click', async () => {
    if (!onlineStand()?.offen) { melde('Alles ist schon online gesichert.'); return; }
    await ladeHoch();
    const { fehler } = onlineStand() ?? {};
    melde(fehler ? fehlerText(fehler) : 'Online gesichert');
  });
  $('online-holen').addEventListener('click', () => hole().catch((fehler) => melde(fehlerText(fehler.art))));
  $('online-trennen').addEventListener('click', () => {
    if (!confirm('Verbindung trennen? Der Schlüssel wird von diesem Gerät gelöscht. Deine Einträge und die Sicherungen bei GitHub bleiben.')) return;
    trenne();
    melde('Verbindung getrennt');
  });
  document.addEventListener('online-geaendert', () => { if (!document.querySelector('[data-ansicht="mehr"]').hidden) zeigeOnline(); });
}
