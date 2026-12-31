// Schreibt data/ablaeufe.json: die 3D-Abläufe zu Übungen aus dem Katalog und dem Aufwärmteil, nach Kennung.
// Aufruf im Projektordner: node werkzeuge/ablaeufe.mjs
// Neue Übung mit 3D ergänzen: unten einen Eintrag a('kennung', { … }) schreiben, dann auf werkzeuge/pruefen.html ansehen.
//
// Lagen in Metern. becken: [Höhe, vor/zurück] der Hüftgelenke, neigung: Oberkörper nach vorne in Grad (-90 = Rückenlage).
// arm: stange [Höhe, vor] + breite (halber Griffabstand) + griff 'ober'/'unter', oder griffort/hand/ober+unter als [aussen, oben, vorne].
import { MUSKELN } from '../js/muskeln.js';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { ergaenze, mische, posenVon } from '../js/bewegung.js';

const alle = {};
const a = (id, plan) => { if (alle[id]) throw new Error(`doppelt: ${id}`); alle[id] = plan; };
const ph = (text, sekunden, ziel = {}, takt) => ({ text, sekunden, ziel, ...(takt && { takt }) });
// Hin und zurück über einen Zwischenpunkt, damit die Stange nicht durch Knie oder Kopf geht
const ueber = (hin, her, mitte, ende, { t = [0.8, 0.8, 0.4, 1, 1, 0.5], halt = 'Kurz halten', ruhe = 'Kurz halten' } = {}) => [
  ph(hin, t[0], mitte, 'an'), ph(hin, t[1], ende, 'aus'), ph(halt, t[2], ende), ph(her, t[3], mitte, 'an'), ph(her, t[4], {}, 'aus'), ph(ruhe, t[5])];
// Eine Phase unterwegs über eine Zwischenhaltung führen, damit Arm oder Bein nicht durch den Körper oder ein Gerät geht.
// Alles, was «halt» nicht nennt, steht genau in der Mitte der beiden Haltungen.
const runde = (w) => (typeof w === 'number' ? Math.round(w * 1000) / 1000 : Array.isArray(w) ? w.map(runde) : w && typeof w === 'object' ? Object.fromEntries(Object.entries(w).map(([k, x]) => [k, runde(x)])) : w);
const umweg = (id, nummern, halt, anteil = 0.5, dauer) => {
  const plan = alle[id];
  const posen = posenVon(plan);
  plan.phasen = plan.phasen.flatMap((f, i) => {
    if (![nummern].flat().includes(i)) return [f];
    const mitte = { ...mische(posen[i], posen[i + 1], anteil) };
    for (const k of Object.keys(mitte)) if (mitte[k]?.von) mitte[k] = mitte[k].von;
    const s = dauer ?? f.sekunden;
    return [ph(f.text, runde(s * anteil), runde({ ...mitte, ...(typeof halt === 'function' ? halt(i) : halt) }), f.takt === 'gleich' || f.takt === 'aus' ? 'gleich' : 'an'), ph(f.text, runde(s * (1 - anteil)), f.ziel, f.takt === 'gleich' || f.takt === 'an' ? 'gleich' : 'aus')];
  });
};
const einfach = (hin, her, ende, { t = [1.9, 0.4, 1.5, 0.5], halt = 'Kurz halten', ruhe = 'Kurz halten' } = {}) => [ph(hin, t[0], ende), ph(halt, t[1], ende), ph(her, t[2]), ph(ruhe, t[3])];
const HOCH = ['Hoch, ausatmen', 'Runter, einatmen'];
const RUNTER = ['Runter, einatmen', 'Hoch, ausatmen'];

const LANGHANTEL = { typ: 'langhantel' };
const bein = (x, zehen = 8, z = 0.12) => ({ fuss: [x, 0, z], zehen, knie: [Math.tan((zehen * Math.PI) / 180), 0, 1] });
const stehend = (arm, o = {}) => ({ becken: [0.93, 0], neigung: 0, ruecken: 0, kopf: 0, bein: bein(0.13, 10), arm, ...o });
const RUECKENLAGE = { neigung: -90, ruecken: 0, kopf: 8 };

// ---------- Kniebeugen mit der Langhantel
const TIEF = bein(0.23, 20);
const nacken = { bezug: 'rumpf', stange: [0.565, -0.125], breite: 0.38, griff: 'ober', knick: 15, ellbogen: [0.35, -1, -0.45] };
const HOCKE = { becken: [0.47, -0.21], neigung: 42, kopf: -28 };
const RACK = { typ: 'staender', z: 0.62, hoehe: 1.45 };
const beuge = (start, unten, geraete = [LANGHANTEL, RACK]) => ({ griff: 'faust', geraete, blickwinkel: 72, start, phasen: einfach(...RUNTER, unten, { t: [2.2, 0.4, 1.6, 0.6], ruhe: 'Aufrecht stehen' }) });
const RUECKENSTAND = stehend(nacken, { becken: [0.927, 0.02], neigung: 5, bein: TIEF });
a('kniebeuge-mit-langhantel', beuge(RUECKENSTAND, HOCKE));
a('tiefe-kniebeuge-mit-langhantel', beuge(RUECKENSTAND, { becken: [0.38, -0.17], neigung: 38, kopf: -26 }));
a('breite-kniebeuge-mit-langhantel', beuge({ ...RUECKENSTAND, becken: [0.89, 0.0], bein: bein(0.36, 32) }, { becken: [0.5, -0.2], neigung: 42, kopf: -28 }));
a('frontkniebeuge', beuge(stehend({ bezug: 'rumpf', stange: [0.565, 0.1], breite: 0.27, griff: 'ober', knick: 40, ellbogen: [0.3, -0.55, 1] }, { bein: TIEF }), { becken: [0.45, -0.21], neigung: 21, kopf: -14 }));
alle.frontkniebeuge.griff = 'locker';
a('vorbeugen-mit-langhantel', { ...beuge({ ...RUECKENSTAND, bein: bein(0.14) }, { becken: [0.86, -0.22], neigung: 72, kopf: -20 }, [LANGHANTEL]), blickwinkel: 70 });
const schritt = (v, h) => ({ becken: [0.5, -0.22], neigung: 8, [`bein${v}`]: {}, [`bein${h}`]: { fuss: [0.1, 0, -0.55], zehen: 0, kippe: 62 } });
a('ausfallschritt-mit-langhantel', { griff: 'faust', geraete: [LANGHANTEL], blickwinkel: 60, start: { ...RUECKENSTAND, bein: bein(0.1, 4) },
  phasen: ['LR', 'RL'].flatMap(([v, h]) => [ph('Runter, einatmen', 2, schritt(v, h)), ph('Kurz halten', 0.3, schritt(v, h)), ph('Hoch, ausatmen', 1.5), ph('Seite wechseln', 0.5)]) });
a('wadenheben-mit-langhantel', { griff: 'faust', geraete: [LANGHANTEL], blickwinkel: 65, start: { ...RUECKENSTAND, becken: [0.932, 0], neigung: 3, bein: bein(0.1, 4) },
  phasen: einfach('Fersen hoch, ausatmen', 'Langsam runter, einatmen', { becken: [1.0, 0.055], bein: { kippe: 38 } }, { t: [1, 0.7, 1.6, 0.4], halt: 'Oben halten' }) });

// ---------- Heben
const griffTief = (breite, y, z) => ({ stange: [y, z], breite, griff: 'ober', ellbogen: [0.4, 0, -1] });
const STEHT = { becken: [0.93, 0], neigung: 0, kopf: 0, arm: { stange: [0.83, 0.135] } };
const heben = (start, mitte, ende = STEHT) => ({ griff: 'faust', geraete: [LANGHANTEL], blickwinkel: 62, start, phasen: ueber(...HOCH, mitte, ende, { t: [0.9, 0.8, 0.6, 0.9, 1.1, 0.5], halt: 'Aufrecht stehen' }) });
a('kreuzheben', heben({ becken: [0.55, -0.33], neigung: 58, ruecken: 0, kopf: -28, bein: bein(0.11, 6), arm: griffTief(0.27, 0.226, 0.115) }, { becken: [0.74, -0.27], neigung: 50, kopf: -20, arm: { stange: [0.5, 0.165] } }));
a('sumo-kreuzheben', heben({ becken: [0.5, -0.2], neigung: 46, ruecken: 0, kopf: -22, bein: bein(0.42, 38), arm: griffTief(0.17, 0.226, 0.13) }, { becken: [0.68, -0.17], neigung: 38, kopf: -16, arm: { stange: [0.5, 0.2] } }, { becken: [0.85, 0], neigung: 0, kopf: 0, arm: { stange: [0.76, 0.155] } }));
const strecke = (tief) => ({ griff: 'faust', geraete: [LANGHANTEL], blickwinkel: 75, start: stehend(griffTief(0.25, 0.83, 0.135), { bein: bein(0.11, 4) }), phasen: einfach('Hüfte zurück, einatmen', 'Aufrichten, ausatmen', tief, { t: [2.2, 0.3, 1.6, 0.6], ruhe: 'Aufrecht stehen' }) });
a('rumaenisches-kreuzheben-mit-langhantel', strecke({ becken: [0.87, -0.2], neigung: 74, kopf: -14, arm: { stange: [0.43, 0.12] } }));
a('gestrecktes-kreuzheben-mit-langhantel', strecke({ becken: [0.905, -0.15], neigung: 88, kopf: -14, arm: { stange: [0.36, 0.2] } }));

// ---------- Rudern
const VORGEBEUGT = { becken: [0.84, -0.2], neigung: 66, ruecken: 0, kopf: -10, bein: bein(0.13) };
const rudern = (breite, griff) => ({ griff: 'faust', geraete: [LANGHANTEL], blickwinkel: 62, start: { ...VORGEBEUGT, arm: { stange: [0.45, 0.26], breite, griff, ellbogen: [griff === 'ober' ? 0.5 : 0.15, 0.4, -1] } },
  phasen: einfach('Ziehen, ausatmen', 'Ablassen, einatmen', { arm: { stange: [0.79, 0.12] } }, { t: [1.3, 0.5, 1.8, 0.3], halt: 'Oben halten' }) });
a('langhantelrudern-vorgebeugt', rudern(0.33, 'ober'));
a('langhantelrudern-im-untergriff', rudern(0.24, 'unter'));
a('aufrechtes-rudern-mit-langhantel', { griff: 'faust', geraete: [LANGHANTEL], blickwinkel: 40, start: stehend(griffTief(0.22, 0.83, 0.14)), phasen: einfach(...HOCH, { arm: { stange: [1.27, 0.16], ellbogen: [1, 0.55, 0.1] } }, { t: [1.4, 0.4, 1.8, 0.4], halt: 'Oben halten' }) });
alle['aufrechtes-rudern-mit-langhantel'].start.arm.ellbogen = [1, 0.1, -0.3];

// ---------- Drücken auf der Bank
const BANK = { typ: 'bank', mitte: [0, -0.22] };
const AUF_BANK = { ...RUECKENLAGE, becken: [0.565, 0.18], bein: { fuss: [0.24, 0, 0.5], zehen: 12, knie: [0.3, 1, 0.4] } };
const druecken = (lage, geraete, oben, unten, breite, griff = 'ober', ellbogen = [1, -0.5, 0.45]) => ({ griff: 'faust', geraete, blickwinkel: 58, start: { ...lage, arm: { stange: oben, breite, griff, ellbogen } },
  phasen: einfach(...RUNTER, { arm: { stange: unten } }, { t: [2, 0.3, 1.4, 0.5], ruhe: 'Oben halten' }) });
const FLACH = [LANGHANTEL, BANK, { typ: 'staender', z: -0.6, hoehe: 1.1, richtung: 1 }];
a('bankdruecken-mit-langhantel', druecken(AUF_BANK, FLACH, [1.15, -0.34], [0.715, -0.22], 0.36));
a('enges-bankdruecken', druecken(AUF_BANK, FLACH, [1.17, -0.34], [0.715, -0.18], 0.2, 'ober', [0.45, -0.6, 1]));
a('breites-bankdruecken', druecken(AUF_BANK, FLACH, [1.11, -0.34], [0.715, -0.25], 0.45));
a('bankdruecken-im-untergriff', druecken(AUF_BANK, FLACH, [1.17, -0.33], [0.71, -0.14], 0.23, 'unter', [0.35, -0.6, 1]));
const SCHRAEGBANK = { typ: 'bank', mitte: [0, 0.066], winkel: 30 };
const AUF_SCHRAEG = { neigung: -60, ruecken: 0, kopf: 6, becken: [0.565, 0.1], bein: { fuss: [0.24, 0, 0.46], zehen: 12, knie: [0.3, 1, 0.4] } };
a('schraegbankdruecken-mit-langhantel', druecken(AUF_SCHRAEG, [LANGHANTEL, SCHRAEGBANK, { typ: 'staender', z: -0.66, hoehe: 1.37, richtung: 1 }], [1.42, -0.33], [0.985, -0.2], 0.36, 'ober', [1, -0.8, 0.2]));
const NEGATIVBANK = { typ: 'bank', mitte: [0, -0.15], winkel: -15 };
const AUF_NEGATIV = { neigung: -105, ruecken: 0, kopf: 8, becken: [0.655, 0.156], bein: { knoechel: [0.13, 0.33, 0.6], kippe: 25, zehen: 4, knie: [0, 1, 0.6] } };
a('negativbankdruecken-mit-langhantel', druecken(AUF_NEGATIV, [LANGHANTEL, NEGATIVBANK, { typ: 'staender', z: -0.62, hoehe: 1.05, richtung: 1 }], [1.09, -0.35], [0.7, -0.22], 0.36));

// Mit Kurzhanteln auf der schrägen Bank
const HANTELN = { typ: 'kurzhanteln' };
const hanteln = (lage, bank, oben, unten, flaeche) => ({ griff: 'faust', geraete: [HANTELN, bank], blickwinkel: 55, start: { ...lage, arm: { griffort: [0.2, ...oben], finger: [0, 1, 0], flaeche, ellbogen: [1, -0.7, 0.3] } },
  phasen: einfach(...RUNTER, { arm: { griffort: [0.38, ...unten] } }, { t: [2, 0.3, 1.4, 0.5], ruhe: 'Oben halten' }) });
a('schraegbankdruecken-mit-kurzhanteln', hanteln(AUF_SCHRAEG, SCHRAEGBANK, [1.455, -0.34], [1.02, -0.26], [0, 0, 1]));
a('schraegbankdruecken-neutraler-griff', hanteln(AUF_SCHRAEG, SCHRAEGBANK, [1.455, -0.34], [1.0, -0.22], [-1, 0, 0]));
alle['schraegbankdruecken-neutraler-griff'].phasen.slice(0, 2).forEach((p) => { p.ziel = { arm: { griffort: [0.31, 1.0, -0.22], ellbogen: [0.4, -1, 0.5] } }; });
a('negativbankdruecken-mit-kurzhanteln', hanteln(AUF_NEGATIV, NEGATIVBANK, [1.13, -0.36], [0.74, -0.27], [0, 0, 1]));

// ---------- Drücken im Stehen, Arme
const KOPFFREI = { kopf: -8, neigung: -3, arm: { stange: [1.74, 0.17] } };
a('schulterdruecken-im-stehen-mit-langhantel', { griff: 'faust', geraete: [LANGHANTEL], blickwinkel: 35, start: stehend({ stange: [1.47, 0.15], breite: 0.29, griff: 'ober', knick: 15, ellbogen: [0.4, -1, 0.35] }, { neigung: -3, kopf: -6 }),
  phasen: ueber(...HOCH, KOPFFREI, { neigung: 0, kopf: 0, arm: { stange: [2.06, 0.02] } }, { t: [0.7, 0.8, 0.4, 0.9, 0.9, 0.4], halt: 'Oben halten' }) });
const curl = (breite, geraet, griff = 'unter', kante) => ({ griff: 'faust', geraete: [geraet], blickwinkel: 50, start: stehend({ ober: [0.08, -1, 0.02], unter: [0, -1, 0.2], breite, griff, ...(kante && { kante }), ellbogen: [0.2, 0, -1] }),
  phasen: einfach('Beugen, ausatmen', 'Strecken, einatmen', { arm: { ober: [0.08, -1, 0.12], unter: [0, 0.9, 0.62] } }, { t: [1.4, 0.4, 1.9, 0.3], halt: 'Oben halten', ruhe: 'Unten halten' }) });
const SZ = { typ: 'sz' };
a('bizepscurl-mit-langhantel', curl(0.25, LANGHANTEL));
a('breiter-curl-mit-langhantel', curl(0.36, LANGHANTEL));
a('curl-im-obergriff-mit-langhantel', curl(0.25, LANGHANTEL, 'ober'));
alle['curl-im-obergriff-mit-langhantel'].start.arm = { ...alle['curl-im-obergriff-mit-langhantel'].start.arm, ober: [0.08, -1, 0.1], unter: [0, -1, 0.3] }; // Stange vor den Oberschenkeln
a('curl-mit-sz-stange', curl(0.135, SZ, 'unter', 18));
a('stirndruecken-mit-sz-stange', { griff: 'faust', geraete: [SZ, BANK], blickwinkel: 65, start: { ...AUF_BANK, arm: { ober: [0, 1, -0.1], unter: [0, 1, -0.06], breite: 0.135, griff: 'ober', kante: 18, ellbogen: [0.2, 0, 1] } },
  phasen: einfach('Senken, einatmen', 'Strecken, ausatmen', { arm: { ober: [0, 1, -0.22], unter: [0, -0.25, -1] } }, { t: [1.8, 0.3, 1.4, 0.4], ruhe: 'Oben halten' }) });
a('trizepsstrecken-ueber-kopf-mit-langhantel', { griff: 'faust', geraete: [LANGHANTEL], blickwinkel: 60, start: stehend({ ober: [0.05, 1, 0.05], unter: [0, 1, -0.02], breite: 0.2, griff: 'ober', ellbogen: [0.2, 0, 1] }),
  phasen: einfach('Runter, einatmen', 'Strecken, ausatmen', { kopf: 6, arm: { ober: [0.12, 1, 0.12], unter: [0, -0.35, -1] } }, { t: [1.8, 0.3, 1.4, 0.4], ruhe: 'Oben halten' }) });

// ---------- Hüfte heben
a('hueftheben-mit-langhantel-an-der-bank', { griff: 'faust', geraete: [LANGHANTEL, { typ: 'bank', mitte: [0, -0.46], quer: true }], blickwinkel: 68,
  start: { becken: [0.24, 0.02], neigung: -52, ruecken: 0, kopf: 22, bein: { fuss: [0.15, 0, 0.55], zehen: 8, knie: [0.1, 1, 0.3] }, arm: { bezug: 'rumpf', stange: [0.03, 0.135], breite: 0.33, griff: 'ober', ellbogen: [1, 0, -0.5] } },
  phasen: einfach(...HOCH, { becken: [0.5, 0], neigung: -90, kopf: 32 }, { t: [1.4, 0.8, 1.8, 0.4], halt: 'Oben halten', ruhe: 'Unten bleiben' }) });
a('beckenheben-mit-langhantel', { griff: 'faust', geraete: [LANGHANTEL, { typ: 'matte', mitte: [0, -0.2] }], blickwinkel: 68,
  start: { ...RUECKENLAGE, becken: [0.13, 0], kopf: 5, bein: { fuss: [0.13, 0, 0.5], zehen: 4, knie: [0.02, 1, 0.3] }, arm: { bezug: 'rumpf', stange: [0.03, 0.135], breite: 0.33, griff: 'ober', ellbogen: [1, 0, -0.3] } },
  phasen: einfach(...HOCH, { becken: [0.37, 0.09], neigung: -117, kopf: 22 }, { t: [1.4, 0.8, 1.8, 0.4], halt: 'Oben halten', ruhe: 'Kurz ablegen' }) });

// ---------- Kettlebell
const GOBLET = { bezug: 'rumpf', griffort: [0.078, 0.4, 0.2], finger: [-0.25, 0.35, 1], flaeche: [-1, 0, -0.2], ellbogen: [0.3, -1, -0.1] };
a('goblet-kniebeuge-mit-kettlebell', { ...beuge(stehend(GOBLET, { bein: TIEF }), { becken: [0.47, -0.21], neigung: 25, kopf: -18 }, [{ typ: 'kettlebell-am-becken', position: [0, 0.44, 0.2] }]) });
const schwung = (o) => ({ griff: 'faust', blickwinkel: 68, ...o });
const HINTEN = { becken: [0.79, -0.24], neigung: 62, ruecken: 0, kopf: -26, bein: bein(0.24, 14) };
a('kettlebell-schwung', schwung({ geraete: [{ typ: 'kettlebell' }], start: { ...HINTEN, arm: { ober: [-0.3, -1, -0.5], unter: [-0.1, -1, -0.62], breite: 0.045, griff: 'ober', ellbogen: [0.4, 0, 1] } },
  phasen: [ph('Hüfte strecken, ausatmen', 0.75, { becken: [0.92, 0.01], neigung: -2, kopf: 0, arm: { ober: [-0.3, -0.12, 1], unter: [-0.1, -0.1, 1] } }), ph('Zurückschwingen, einatmen', 0.95)] }));

// ---------- Klimmzugstange und Dipständer
const STANGE = { typ: 'klimmzugstange', hoehe: 2.32 };
const HAENGT = { becken: [1.135, 0], neigung: 0, ruecken: 0, kopf: 0, bein: { ober: [0.03, -1, 0.05], unter: [0, -1, -0.35], zehen: 0, kippe: 45 } };
const zug = (breite, griff, oben = { becken: [1.665, -0.07], neigung: -15, kopf: -4 }) => ({ griff: 'faust', geraete: [STANGE], blickwinkel: 35, start: { ...HAENGT, arm: { stange: [2.32, 0], breite, griff, ellbogen: griff === 'ober' ? [1, -0.6, 0.15] : [0.3, -0.6, 1] } },
  phasen: einfach('Hochziehen, ausatmen', 'Ablassen, einatmen', oben, { t: [1.6, 0.4, 2.1, 0.5], halt: 'Oben halten', ruhe: 'Ausgestreckt hängen' }) });
a('klimmzug-im-obergriff', zug(0.3, 'ober'));
a('klimmzug-im-untergriff', zug(0.19, 'unter'));
a('beinheben-im-hang', { ...zug(0.26, 'ober'), blickwinkel: 65, start: { ...HAENGT, bein: { ober: [0.03, -1, 0.05], unter: [0, -1, -0.05], zehen: 0, kippe: 35 }, arm: { stange: [2.32, 0], breite: 0.26, griff: 'ober', ellbogen: [1, -0.6, 0.15] } },
  phasen: einfach('Beine heben, ausatmen', 'Senken, einatmen', { becken: [1.15, 0.1], neigung: -14, kopf: 8, bein: { ober: [0.03, 0.06, 1], unter: [0, -0.08, 1], kippe: -15 } }, { t: [1.5, 0.4, 2, 0.5], halt: 'Oben halten', ruhe: 'Ruhig hängen' }) });
const dips = (unten) => ({ griff: 'faust', geraete: [{ typ: 'dipstaender' }], blickwinkel: 48, start: { becken: [1.27, 0], neigung: 3, ruecken: 0, kopf: 0, bein: { ober: [0.03, -1, 0.1], unter: [0, -0.8, -0.8], zehen: 0, kippe: 60 }, arm: { griffort: [0.27, 1.2, 0], finger: [0.75, -0.65, 0], flaeche: [-0.65, -0.75, 0], ellbogen: [0.35, 0, -1] } },
  phasen: einfach(...RUNTER, unten, { t: [1.9, 0.3, 1.4, 0.5], ruhe: 'Oben halten' }) });
a('dips-am-dipstaender', dips({ becken: [1.03, -0.09], neigung: 16, kopf: -6 }));
a('dips-mit-brustbetonung', dips({ becken: [1.05, -0.2], neigung: 34, kopf: -14, arm: { ellbogen: [0.8, 0, -1] } }));

// ---------- Hantelscheibe
const PLATTE = { finger: [0, -0.5, 0.85], flaeche: [-1, 0, 0], ellbogen: [0.5, 0, -1] };
a('frontheben-mit-hantelscheibe', { griff: 'faust', geraete: [{ typ: 'scheibe' }], blickwinkel: 50, start: stehend({ griffort: [0.185, 0.9, 0.25], ...PLATTE }),
  phasen: ueber(...HOCH, { arm: { griffort: [0.185, 1.03, 0.45], finger: [0, -0.4, 1] } }, { arm: { griffort: [0.185, 1.47, 0.61], finger: [0, 0.05, 1] } }, { t: [0.7, 0.8, 0.4, 0.9, 0.9, 0.3], halt: 'Oben halten' }) });

// ---------- Band
const pfosten = (y, z) => ({ typ: 'pfosten', ort: [0, y, z] });
const vomPfosten = (y, z) => [pfosten(y, z), { typ: 'band', stuecke: [['handL', [0, y, z - 0.04]], ['handR', [0, y, z - 0.04]]] }];
const UNTERM_FUSS = [{ typ: 'band', stuecke: [['handL', 'fussL'], ['fussL', 'fussR'], ['fussR', 'handR']] }];
const mitBand = (geraete, start, phasen, blickwinkel = 50) => ({ griff: 'faust', geraete, blickwinkel, start, phasen });
const ZUG = ['Ziehen, ausatmen', 'Zurück, einatmen'];
const RUDERN = { t: [1.3, 0.6, 1.7, 0.4], halt: 'Schulterblätter zusammen' };
const NEUTRAL = { flaeche: [-1, 0, 0] };
const bandrudern = mitBand(vomPfosten(1.12, 1.3), stehend({ ober: [0.02, -0.5, 1], unter: [-0.12, -0.2, 1], ...NEUTRAL }), einfach(...ZUG, { arm: { ober: [0.18, -0.75, -1], unter: [-0.06, 0, 1] } }, RUDERN), -60);
a('rudern-mit-band-im-stehen', bandrudern);
a('band-rudern-leicht', bandrudern);
a('face-pull-mit-band', mitBand(vomPfosten(1.55, 1.35), stehend({ ober: [0, 0, 1], unter: [-0.15, 0.02, 1], flaeche: [0, -1, 0] }), einfach(...ZUG, { arm: { ober: [1, 0.08, 0.1], unter: [-0.35, 0.85, 0.35], flaeche: [-0.5, -0.4, 0.75] } }, RUDERN), -50));
a('trizepsdruecken-mit-band', mitBand(vomPfosten(1.86, 0.55), stehend({ ober: [0.08, -1, 0.06], unter: [-0.12, 0.35, 1], ...NEUTRAL }, { neigung: 4 }), einfach('Strecken, ausatmen', 'Zurück, einatmen', { arm: { ober: [0.08, -1, 0], unter: [0, -1, 0.14] } }, { t: [1.2, 0.5, 1.6, 0.3] }), -65));
a('band-trizeps-leicht', alle['trizepsdruecken-mit-band']);
const bandcurl = mitBand(UNTERM_FUSS, stehend({ ober: [0.1, -1, 0], unter: [0.12, -1, 0.18], flaeche: [0, 0, 1] }), einfach('Beugen, ausatmen', 'Strecken, einatmen', { arm: { ober: [0.1, -1, 0.1], unter: [0.05, 0.9, 0.62], flaeche: [0, 0.55, -0.85] } }, { t: [1.4, 0.4, 1.9, 0.3] }));
a('bizepscurl-mit-band', bandcurl);
a('band-curl-leicht', bandcurl);
a('hammercurl-mit-band', { ...bandcurl, start: stehend({ ober: [0.1, -1, 0], unter: [0.05, -1, 0.18], ...NEUTRAL }), phasen: einfach('Beugen, ausatmen', 'Strecken, einatmen', { arm: { ober: [0.1, -1, 0.1], unter: [0.02, 0.9, 0.62] } }, { t: [1.4, 0.4, 1.9, 0.3] }) });
a('seitheben-mit-band', mitBand(UNTERM_FUSS, stehend({ ober: [0.2, -1, 0.02], unter: [0.12, -1, 0.16], ...NEUTRAL }), einfach(...HOCH, { arm: { ober: [1, -0.08, 0.16], unter: [1, -0.1, 0.36], flaeche: [0, -1, 0] } }, { t: [1.4, 0.4, 1.9, 0.3] }), 25));
a('frontheben-mit-band', mitBand(UNTERM_FUSS, stehend({ ober: [0.08, -1, 0.12], unter: [0, -1, 0.2], flaeche: [0, 0, -1] }), einfach(...HOCH, { arm: { ober: [0.03, -0.02, 1], unter: [0, -0.02, 1], flaeche: [0, -1, 0] } }, { t: [1.4, 0.4, 1.9, 0.3] }), 55));
a('band-auseinander', mitBand([{ typ: 'band', stuecke: [['handL', 'handR']] }], stehend({ ober: [0.06, -0.06, 1], unter: [-0.04, -0.04, 1], flaeche: [0, -1, 0] }), einfach('Auseinanderziehen, ausatmen', 'Zurück, einatmen', { arm: { ober: [1, -0.05, 0.22], unter: [1, -0.03, 0.35] } }, RUDERN), 40));
a('rumaenisches-kreuzheben-mit-band', mitBand(UNTERM_FUSS, stehend({ ober: [0.04, -1, 0.16], unter: [0, -1, 0.2], flaeche: [0, 0, -1] }, { bein: bein(0.12, 4) }), einfach('Hüfte zurück, einatmen', 'Aufrichten, ausatmen', { becken: [0.87, -0.2], neigung: 70, kopf: -14, arm: { ober: [0.03, -1, -0.16], unter: [0, -1, -0.12] } }, { t: [2.1, 0.3, 1.5, 0.5] }), 70));
// Kniend: Die Unterschenkel liegen am Boden
const KNIET = { becken: [0.5, 0], neigung: 0, ruecken: 0, kopf: 0, bein: { ober: [0.05, -1, 0], unter: [0, 0.03, -1], zehen: 0, kippe: 155 } };
a('latzug-mit-band-kniend', mitBand(vomPfosten(1.86, 0.5), { ...KNIET, arm: { ober: [0.22, 1, 0.45], unter: [-0.1, 1, 0.35], flaeche: [0, -0.35, 1] } }, einfach(...ZUG, { neigung: -4, arm: { ober: [0.6, -1, -0.12], unter: [0.05, 1, 0.38] } }, RUDERN), -45));

// ---------- Aufwärmen
const LOCKER = { ober: [0.14, -1, 0], unter: [0.06, -1, 0.14], flaeche: [-1, 0, 0] };
const ohne = (start, phasen, blickwinkel = 50, geraete) => ({ griff: 'locker', blickwinkel, ...(geraete && { geraete }), start, phasen });
const lauf = (hoch, t) => ohne(stehend({ ober: [0.12, -1, -0.02], unter: [-0.05, -0.15, 1], flaeche: [-1, 0, 0] }, { bein: bein(0.09, 4) }),
  ['LR', 'RL'].flatMap(([p, q]) => [ph('Knie hoch', t, { [`bein${p}`]: hoch, [`arm${q}`]: { ober: [0.1, -1, 0.75], unter: [-0.05, 0.6, 1] }, [`arm${p}`]: { ober: [0.14, -1, -0.8], unter: [-0.05, -0.5, 1] } }), ph('Fuss absetzen', t)]), 60);
const KNIE = (y) => ({ fuss: [0.09, y, 0.5], kippe: 12, zehen: 0 });
a('marschieren', lauf(KNIE(0.4), 0.5));
a('knieheben', lauf(KNIE(0.5), 0.27));
a('anfersen', lauf({ fuss: [0.09, 0.48, -0.42], zehen: 0, kippe: 100 }, 0.3));
for (const p of alle.anfersen.phasen) if (p.text === 'Knie hoch') p.text = 'Ferse zum Gesäss';
const FLUG = { becken: [0.985, 0], bein: { fuss: [0.25, 0.05, 0.12], kippe: 25 }, arm: { ober: [1, -0.05, 0.05], unter: [1, 0.05, 0.12], flaeche: [0, -1, 0] } };
const OFFEN = { becken: [0.85, 0], bein: { fuss: [0.42, 0, 0.12], kippe: 0 }, arm: { ober: [0.35, 1, 0.05], unter: [-0.15, 1, 0.05], flaeche: [-0.5, 0, 1] } };
a('hampelmann', ohne(stehend(LOCKER, { bein: bein(0.08, 8) }), [ph('Auseinander springen', 0.32, FLUG, 'an'), ph('Auseinander springen', 0.32, OFFEN, 'aus'), ph('Zurück springen', 0.32, FLUG, 'an'), ph('Zurück springen', 0.32, {}, 'aus')], 20));
const kreis = (w, r = 0.42) => ({ arm: { ober: [1, Math.sin(w) * r, Math.cos(w) * r], unter: [1, Math.sin(w) * r, Math.cos(w) * r + 0.05] } });
a('armkreisen', ohne(stehend({ ...kreis(0).arm, flaeche: [0, -1, 0] }), [1, 2, 3, 4, 5, 6, 7, 8].map((i) => ph('Ruhig kreisen, weiteratmen', 0.35, kreis((i * Math.PI) / 4), 'gleich')), 45));
const HUEFTE = { bezug: 'rumpf', hand: [0.205, 0.1, 0.03], ellbogen: [1, 0.1, -0.5], finger: [-0.45, -0.45, 0.8], flaeche: [-1, 0, -0.35] };
a('hueftbeuge-frei', ohne(stehend(HUEFTE), einfach('Hüfte zurück, einatmen', 'Aufrichten, ausatmen', { becken: [0.87, -0.2], neigung: 66, kopf: -14 }, { t: [2, 0.3, 1.5, 0.5] }), 70));
const VORNE = { ober: [0.08, 0.02, 1], unter: [0, 0.02, 1], flaeche: [0, -1, 0] };
a('kniebeuge-tempo', ohne(stehend({ ...VORNE, ober: [0.08, -0.05, 1] }, { bein: TIEF }), einfach(...RUNTER, { becken: [0.47, -0.22], neigung: 32, kopf: -22, arm: VORNE }, { t: [3, 0.8, 1.8, 0.5] }), 50));
const MATTE = { typ: 'matte', mitte: [0, -0.2] };
a('bruecke-dynamisch', ohne({ ...RUECKENLAGE, becken: [0.13, 0], kopf: 5, bein: { fuss: [0.12, 0, 0.5], zehen: 4, knie: [0.02, 1, 0.3] }, arm: { hand: [0.32, 0.05, -0.08], ellbogen: [0.4, 0.15, 0], finger: [0.05, -0.05, 1], flaeche: [0, -1, 0] } },
  einfach(...HOCH, { becken: [0.37, 0.09], neigung: -117, kopf: 22 }, { t: [1.3, 2, 1.6, 0.4], halt: 'Oben zwei Sekunden halten' }), 78, [MATTE]));
alle['bruecke-dynamisch'].griff = 'flach';
// Vierfüssler: Hände unter den Schultern, Knie unter der Hüfte
const VIER = { becken: [0.5, -0.3], neigung: 82, ruecken: 0, kopf: -4, bein: { ober: [0.03, -1, 0], unter: [0, 0.03, -1], zehen: 0, kippe: 155 }, arm: { hand: [0.19, 0.05, 0.2], ellbogen: [0.3, 0.1, -1], finger: [0.05, 0, 1], flaeche: [0, -1, 0] } };
const BODEN = [{ typ: 'matte', mitte: [0, -0.1] }];
const vierfuss = (phasen) => ({ ...ohne(VIER, phasen, 65, BODEN), griff: 'flach' });
const KATZE = { neigung: 72, ruecken: 28, kopf: 36 };
a('katze-kuh', vierfuss([ph('Rund machen, ausatmen', 1.8, KATZE), ph('Kurz halten', 0.4, KATZE), ph('Brust nach vorne, einatmen', 2.2, { neigung: 97, ruecken: -28, kopf: -26 }), ph('Kurz halten', 0.4, { neigung: 97, ruecken: -28, kopf: -26 }), ph('Zurück zur Mitte', 0.9)]));
const DIAGONAL = (p, q) => ({ [`arm${p}`]: { hand: [0.19, 0.6, 0.775], ellbogen: [0.3, -0.6, 0], finger: [0, 0.05, 1], flaeche: [-0.6, -0.8, 0] }, [`bein${q}`]: { ober: [0.03, 0.06, -1], unter: [0, 0.03, -1], kippe: 95 } });
a('arm-bein-strecken', vierfuss(['LR', 'RL'].flatMap(([p, q]) => [ph('Strecken, ausatmen', 1.3, DIAGONAL(p, q)), ph('Kurz halten', 0.9, DIAGONAL(p, q)), ph('Zurück, einatmen', 1.2), ph('Seite wechseln', 0.3)])));

// ---------- Mobilität
a('tiefe-hocke-halten', ohne({ becken: [0.33, -0.17], neigung: 32, ruecken: 8, kopf: -18, bein: bein(0.25, 26), arm: { hand: [0.03, 0.72, 0.3], ellbogen: [0.8, -1, 0.1], finger: [-0.05, 0.85, 0.5], flaeche: [-1, 0, 0] } },
  [ph('Ruhig einatmen', 2.2, { becken: [0.34, -0.17], neigung: 30 }), ph('Ausatmen und sinken', 2.6)], 45));
a('bein-heben-in-rueckenlage', { ...ohne({ ...RUECKENLAGE, becken: [0.125, 0], kopf: 4, bein: { ober: [0.06, -0.04, 1], unter: [0, -0.05, 1], zehen: 4, kippe: -80 }, arm: { hand: [0.34, 0.05, -0.1], ellbogen: [0.4, 0.15, 0], finger: [0.05, -0.05, 1], flaeche: [0, -1, 0] } },
  ['L', 'R'].flatMap((s) => [ph('Bein heben, ausatmen', 1.8, { [`bein${s}`]: { ober: [0.04, 1, 0.2], unter: [0, 1, 0.12], kippe: -160 } }), ph('Senken, einatmen', 1.8), ph('Seite wechseln', 0.4)]), 72, [{ typ: 'matte', mitte: [0, 0.05] }]), griff: 'flach' });

// ---------- Weitere Gruppen stehen in eigenen Dateien
const grund = Object.fromEntries(JSON.parse(readFileSync('data/uebungen.json', 'utf8')).uebungen.map((u) => [u.id, u.animation]));
// Variante eines vorhandenen Ablaufs: start wird ergänzt, ziel kommt zu jeder Phase mit eigenem Ziel dazu
const variante = (von, { start = {}, ziel = {}, ...rest } = {}) => {
  const p = structuredClone(typeof von === 'string' ? alle[von] ?? grund[von] : von);
  p.start = ergaenze(p.start, start);
  for (const x of p.phasen) if (Object.keys(x.ziel).length) x.ziel = ergaenze(x.ziel, ziel);
  return { ...p, ...rest };
};
// Ablauf aus einzelnen Schritten [Text, Sekunden, Ziel, Takt]
const folge = (start, schritte, rest = {}) => ({ griff: 'faust', blickwinkel: 55, ...rest, start, phasen: schritte.map((s) => ph(...s)) });
const abwechselnd = (hin, her, ziel, t = [1.4, 0.4, 1.7, 0.3], ruhe = 'Seite wechseln') => ['L', 'R'].flatMap((s) => [ph(hin, t[0], ziel(s, s === 'L' ? 'R' : 'L')), ph('Kurz halten', t[1], ziel(s, s === 'L' ? 'R' : 'L')), ph(her, t[2]), ph(ruhe, t[3])]);
const h = { a, ph, alle, umweg, ueber, einfach, HOCH, RUNTER, ZUG, LANGHANTEL, SZ, bein, stehend, RUECKENLAGE, TIEF, RACK, BANK, AUF_BANK, AUF_SCHRAEG, SCHRAEGBANK, AUF_NEGATIV, NEGATIVBANK, HANTELN, HAENGT, STANGE, HUEFTE, VIER, BODEN, MATTE, KNIET, LOCKER, NEUTRAL, RUDERN, UNTERM_FUSS, pfosten, vomPfosten, griffTief, variante, folge, abwechselnd };
for (const datei of ['kraft', 'kabel', 'maschine', 'rest', 'band', 'beweglich', 'dehnen', 'ausdauer', 'feinschliff']) {
  if (existsSync(`werkzeuge/ablaeufe/${datei}.mjs`)) (await import(`./ablaeufe/${datei}.mjs`)).default(h);
}

const zeile = (o) => JSON.stringify(o, (k, w) => (typeof w === 'number' ? Math.round(w * 1000) / 1000 : w));
writeFileSync('data/ablaeufe.json', `{\n${Object.entries(alle).map(([id, plan]) => `${JSON.stringify(id)}: ${zeile(plan)}`).join(',\n')}\n}\n`);
// Liste aller Vorschaubilder für den Offline-Speicher. «muskel-…» gehört zu den Übungen ohne 3D-Ablauf.
const teile = Object.values(MUSKELN).flatMap((m) => m.teile);
writeFileSync('data/vorschau.json', `${JSON.stringify([...new Set([...Object.keys(grund).filter((id) => grund[id]), ...Object.keys(alle), ...teile.map((t) => `muskel-${t}`)])].sort(), null, 0).replaceAll(',', ',\n')}\n`);
console.log(Object.keys(alle).length, 'Abläufe');
