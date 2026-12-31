// Auftakt beim Öffnen der App. Aussehen und Ablauf stehen in css/style.css.
import { $, zustand } from './basis.js';

const HOCH = 850; // Millisekunden, bis die Hantel oben ist
const GELESEN = 1300; // bis auch der Name zu lesen war

// Nur beim ersten Öffnen, nicht nach einem Neuladen und nie mitten im Training. Antippen überspringt ihn.
// «oben» ist erfüllt, wenn die Hantel oben ist. Vorher soll nichts Schweres rechnen, sonst ruckelt sie.
// «beende» blendet ihn aus, frühestens wenn der Name zu lesen war.
export function beginneAuftakt() {
  const bild = $('auftakt');
  let schon = true;
  try {
    schon = sessionStorage.getItem('auftakt') === 'ja';
    sessionStorage.setItem('auftakt', 'ja');
  } catch { /* ohne Speicher lieber gar nicht zeigen */ }
  if (schon || zustand.daten.training || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    bild.remove();
    return { oben: Promise.resolve(), beende() {} };
  }
  let tippe;
  const getippt = new Promise((weiter) => { tippe = weiter; });
  bild.addEventListener('pointerdown', tippe, { once: true });
  const nach = (ms) => Promise.race([new Promise((weiter) => { setTimeout(weiter, ms); }), getippt]);
  const gelesen = nach(GELESEN);
  return {
    oben: nach(HOCH),
    async beende() {
      await gelesen;
      bild.classList.add('fertig');
      setTimeout(() => bild.remove(), 340);
    },
  };
}
