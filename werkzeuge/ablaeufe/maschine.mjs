// Übungen an Kraftmaschinen. Hebel laufen von der Hand zu ihrem Drehpunkt, die Drehpunkte liegen so, dass die Länge gleich bleibt.
export default ({ a, einfach, HOCH, ZUG, bein, BANK, NEUTRAL, abwechselnd }) => {
  const p = (start, phasen, geraete, blickwinkel = 50, griff = 'faust') => ({ griff, geraete, blickwinkel, start, phasen });
  const DRUECKE = ['Drücken, ausatmen', 'Zurück, einatmen'];
  const T = { t: [1.4, 0.4, 1.9, 0.3], halt: 'Kurz halten' };
  const SITZ = (o = {}) => ({ typ: 'sitz', mitte: [0, 0], hoehe: 0.445, lehne: 90, ...o });
  const BEINE = { fuss: [0.17, 0, 0.48], zehen: 8, knie: [0.1, 1, 0.6] };
  const sitzt = (arm, o = {}) => ({ becken: [0.545, 0], neigung: 0, ruecken: 0, kopf: 0, bein: BEINE, arm, ...o });
  const GRIFFE = { typ: 'griffe' };
  // Hebel auf beiden Seiten samt Rahmen, der den Drehpunkt trägt
  const hebel = (x, y, z, rahmen = true) => [{ typ: 'band', art: 'stange', stuecke: [['handL', [x, y, z]], ['handR', [-x, y, z]]] }, GRIFFE, ...(rahmen ? [-x, x].map((v) => ({ typ: 'saeule', von: [v, 0.02, z], bis: [v, y, z], radius: 0.022 })) : []), ...(rahmen ? [{ typ: 'saeule', von: [-x, 0.03, z], bis: [x, 0.03, z], radius: 0.022 }] : [])];
  const HALTEN = { hand: [0.23, 0.5, 0.06], ellbogen: [0.6, 0, -1], finger: [0, -0.4, 1], flaeche: [-0.9, -0.4, 0] };

  // ---------- Drücken
  const quer = (y, z) => ({ griffort: [0.3, y, z], finger: [0, 0.15, 1], flaeche: [0, -1, 0.15], ellbogen: [1, -0.5, -0.3] });
  a('brustpresse', p(sitzt(quer(0.98, 0.17)), einfach(...DRUECKE, { arm: { griffort: [0.22, 0.98, 0.55] } }, T), [...hebel(0.42, 0.1, 0.36), SITZ()], 55));
  a('schraege-brustpresse', p(sitzt({ ...quer(1.08, 0.18), finger: [0, 0.5, 1], flaeche: [0, -1, 0.5] }, { neigung: -14 }), einfach(...DRUECKE, { arm: { griffort: [0.22, 1.35, 0.43] } }, T), [...hebel(0.42, 1.88, -0.42), SITZ({ lehne: 76 })], 55));
  a('schulterpresse', p(sitzt({ griffort: [0.33, 1.18, 0.1], finger: [0, 1, 0.1], flaeche: [0, -0.1, 1], ellbogen: [0.8, -1, 0.2] }), einfach('Hochdrücken, ausatmen', 'Runter, einatmen', { arm: { griffort: [0.22, 1.66, 0.08] } }, T), [...hebel(0.42, 1.42, -0.8), SITZ()], 50));
  a('dip-maschine', p(sitzt({ griffort: [0.26, 0.87, 0.1], finger: [0, -0.2, 1], flaeche: [0, -1, -0.2], ellbogen: [0.4, 0.1, -1] }), einfach('Runterdrücken, ausatmen', 'Hoch, einatmen', { arm: { griffort: [0.26, 0.57, 0.1] } }, T), [...hebel(0.42, 0.72, -0.75), SITZ()], 60));
  const FLI = { ober: [1, -0.08, 0.05], unter: [0.55, 0.05, 1], flaeche: [-1, 0, 0.55] };
  const oben = (x) => [{ typ: 'band', art: 'stange', stuecke: [['handL', [x, 2.02, 0.05]], ['handR', [-x, 2.02, 0.05]]] }, GRIFFE, { typ: 'saeule', von: [-0.35, 2.02, 0.05], bis: [0.35, 2.02, 0.05], radius: 0.03 }];
  a('butterfly-maschine', p(sitzt(FLI), einfach('Zusammenführen, ausatmen', 'Öffnen, einatmen', { arm: { ober: [0.32, -0.08, 1], unter: [-0.42, 0.05, 1], flaeche: [-1, 0, -0.3] } }, T), [...oben(0.2), { typ: 'saeule', von: [0, 0.03, -0.3], bis: [0, 2.02, -0.3], radius: 0.03 }, { typ: 'saeule', von: [0, 2.02, -0.3], bis: [0, 2.02, 0.05], radius: 0.03 }, SITZ()], 35));
  a('hintere-schulter-an-der-maschine', p(sitzt({ ober: [0.1, -0.03, 1], unter: [-0.12, 0, 1], ...NEUTRAL }), einfach('Öffnen, ausatmen', 'Zurück, einatmen', { arm: { ober: [1, -0.03, 0.02], unter: [1, 0, 0.3], flaeche: [-0.3, 0, 1] } }, T), [...oben(0.2), { typ: 'saeule', von: [0, 0.03, 0.62], bis: [0, 2.02, 0.62], radius: 0.03 }, { typ: 'saeule', von: [0, 2.02, 0.62], bis: [0, 2.02, 0.05], radius: 0.03 }, { typ: 'polster', mitte: [0, 0.92, 0.2], winkel: 90, laenge: 0.36, breite: 0.22 }, { typ: 'saeule', von: [0, 0.92, 0.22], bis: [0, 0.92, 0.62], radius: 0.022 }, SITZ({ lehne: undefined })], 150));

  // ---------- Rudern
  const BRUST = [{ typ: 'polster', mitte: [0, 0.92, 0.19], winkel: 90, laenge: 0.36, breite: 0.2 }, { typ: 'saeule', von: [0, 0.92, 0.21], bis: [0, 0.03, 0.62], radius: 0.022 }];
  const RT = { t: [1.3, 0.6, 1.7, 0.4], halt: 'Schulterblätter zusammen' };
  const RG = { finger: [0, 0, 1], flaeche: [-1, 0, 0], ellbogen: [0.35, -0.6, -1] };
  a('rudern-an-der-maschine', p(sitzt({ griffort: [0.26, 0.95, 0.58], ...RG }), einfach(...ZUG, { arm: { griffort: [0.27, 0.88, 0.16] } }, RT), [...hebel(0.42, 0.1, 0.42), SITZ({ lehne: undefined }), ...BRUST], -60));
  a('hohes-rudern-an-der-maschine', p(sitzt({ griffort: [0.28, 1.5, 0.42], ...RG, finger: [0, 0.8, 0.6] }), einfach(...ZUG, { arm: { griffort: [0.3, 1.08, 0.14], finger: [0, 0.6, 0.8], ellbogen: [0.5, -1, -0.5] } }, RT), [...hebel(0.42, 1.92, -0.6), SITZ({ lehne: undefined }), ...BRUST], -60));
  const BSB = { typ: 'bank', mitte: [0, -0.3], winkel: 40, richtung: -1 };
  a('t-bar-rudern-mit-brustauflage', p({ becken: [0.6, -0.32], neigung: 50, ruecken: 0, kopf: -6, bein: { fuss: [0.34, 0, -0.8], zehen: 14, kippe: 48, knie: [0.9, -0.2, 1] }, arm: { griffort: [0.24, 0.42, 0.32], finger: [0, -1, 0.1], flaeche: [-1, 0, 0], ellbogen: [0.3, 0.6, -1] } }, einfach(...ZUG, { arm: { griffort: [0.27, 0.72, 0.17] } }, RT), [...hebel(0.42, 0.35, 1.05), BSB], 65));

  // ---------- Arme
  const PULT = { typ: 'pult', mitte: [0.86, 0.24] };
  const AMPULT = (arm) => ({ becken: [0.545, -0.06], neigung: 10, ruecken: 0, kopf: 0, bein: { fuss: [0.26, 0, 0.4], zehen: 14, knie: [0.4, 1, 0.5] }, arm });
  const U = { ober: [0.02, -0.72, 0.7], unter: [0, -0.45, 0.9] };
  const O = { ober: [0.02, -0.72, 0.7], unter: [0, 1, 0.12] };
  const DREHPUNKT = [{ typ: 'band', art: 'stange', stuecke: [['handL', [0.34, 0.87, 0.26]], ['handR', [-0.34, 0.87, 0.26]]] }, { typ: 'saeule', von: [-0.36, 0.87, 0.3], bis: [0.36, 0.87, 0.3], radius: 0.016 }, GRIFFE, PULT, { typ: 'sitz', mitte: [0, -0.14], hoehe: 0.445 }];
  const BEUGE = ['Beugen, ausatmen', 'Strecken, einatmen'];
  a('curl-maschine-mit-pult', p(AMPULT({ ...U, flaeche: [0, 1, 0.45] }), einfach(...BEUGE, { arm: { ...O, flaeche: [0, 0.12, -1] } }, T), DREHPUNKT, 62));
  a('bizepsmaschine', p(AMPULT({ ...U, flaeche: [-0.8, 0.6, 0.3] }), einfach(...BEUGE, { arm: { ...O, flaeche: [-0.8, 0.1, -0.6] } }, T), DREHPUNKT, 62));
  a('trizepsmaschine', p(AMPULT({ ...O, ...NEUTRAL }), einfach('Strecken, ausatmen', 'Beugen, einatmen', { arm: { ...U, ...NEUTRAL } }, T), DREHPUNKT, 62));

  // ---------- Bauch
  a('bauchmaschine', p(sitzt({ bezug: 'kopf', griffort: [0.17, 0.62, 0.12], finger: [-0.1, 1, 0.2], flaeche: [-1, 0, 0], ellbogen: [0.7, -1, 0.3] }), einfach('Einrollen, ausatmen', 'Zurück, einatmen', { neigung: 8, ruecken: 46, kopf: 12 }, T), [...hebel(0.4, 0.75, -0.12), SITZ(), { typ: 'walze', an: 'knoechel', versatz: [0.03, 0.09] }], 65));

  // ---------- Beine
  const LEHNT = (b, o = {}) => ({ becken: [0.545, 0], neigung: -8, ruecken: 0, kopf: 0, bein: b, arm: HALTEN, ...o });
  const HAENGT = { ober: [0.1, 0.02, 1], unter: [0, -1, -0.12], zehen: 4, kippe: 0 };
  const VORNE = { ober: [0.1, 0.02, 1], unter: [0, 0, 1], zehen: 4, kippe: -80 };
  const SK = [SITZ({ lehne: 82, laenge: 0.5 }), { typ: 'saeule', von: [-0.24, 0.5, 0.42], bis: [0.24, 0.5, 0.42], radius: 0.016 }];
  a('beinstrecker', p(LEHNT(HAENGT, { orte: { versatz: [0.02, 0.085] } }), einfach('Strecken, ausatmen', 'Senken, einatmen', { bein: VORNE, orte: { versatz: [0.085, -0.02] } }, T), [...SK, { typ: 'walze', an: 'knoechel', drehpunkt: [0.24, 0.5, 0.42] }], 62));
  a('beinstrecker-einbeinig', p(LEHNT(HAENGT, { orte: { versatz: [0.02, 0.085] } }), einfach('Strecken, ausatmen', 'Senken, einatmen', { beinL: VORNE, orte: { versatz: [0.085, -0.02] } }, T), [...SK, { typ: 'walze', an: 'knoechel', seite: 'L', breite: 0.16, drehpunkt: [0.24, 0.5, 0.42] }], 62));
  a('beinbeuger-im-sitzen', p(LEHNT(VORNE, { orte: { versatz: [-0.085, 0] } }), einfach('Beugen, ausatmen', 'Strecken, einatmen', { bein: HAENGT, orte: { versatz: [0.02, -0.085] } }, T), [...SK, { typ: 'walze', an: 'knoechel', drehpunkt: [0.24, 0.5, 0.42] }, { typ: 'walze', an: 'knie', versatz: [0.1, -0.1] }], 62));
  const BAUCH = { becken: [0.585, -0.12], neigung: 90, ruecken: 0, kopf: -14, arm: { griffort: [0.2, 0.42, 0.66], finger: [-0.3, -1, 0.2], flaeche: [-1, 0.2, 0], ellbogen: [1, 0, -0.6] } };
  a('beinbeuger-im-liegen', p({ ...BAUCH, bein: { ober: [0.05, -0.02, -1], unter: [0, -0.05, -1], zehen: 0, kippe: 110 }, orte: { versatz: [0.085, -0.01] } }, einfach('Beugen, ausatmen', 'Strecken, einatmen', { bein: { ober: [0.05, -0.02, -1], unter: [0, 1, 0.15], kippe: 185 }, orte: { versatz: [0.01, 0.085] } }, T), [{ typ: 'bank', mitte: [0, 0.12] }, { typ: 'walze', an: 'knoechel', drehpunkt: [0.21, 0.52, -0.5] }, { typ: 'saeule', von: [-0.15, 0.5, -0.47], bis: [0.21, 0.5, -0.47], radius: 0.016 }], 68));
  const STUETZE = { hand: [0.2, 1.1, 0.42], ellbogen: [0.8, -0.8, -0.4], finger: [-0.2, 0.3, 1], flaeche: [0, -1, 0.3] };
  a('beinbeuger-im-stehen', p({ becken: [0.92, 0], neigung: 12, ruecken: 0, kopf: -4, bein: bein(0.1, 4), arm: STUETZE, orte: { versatz: [0, -0.08] }, beinL: { ober: [0.03, -1, 0.02], unter: [0, -1, -0.12], zehen: 0, kippe: 5 } }, einfach('Beugen, ausatmen', 'Senken, einatmen', { beinL: { ober: [0.03, -1, 0.0], unter: [0, 0.12, -1], kippe: 95 }, orte: { versatz: [0.08, 0] } }, T), [{ typ: 'walze', an: 'knoechel', seite: 'L', breite: 0.18, drehpunkt: [0.22, 0.5, 0.0] }, { typ: 'saeule', von: [0.22, 0.5, 0], bis: [0.22, 0.5, 0.45], radius: 0.02 }, { typ: 'saeule', von: [0, 0.5, 0.45], bis: [0.22, 0.5, 0.45], radius: 0.02 }, { typ: 'polster', mitte: [0, 0.76, 0.14], winkel: 90, laenge: 0.3, breite: 0.36 }, { typ: 'saeule', von: [0, 0.03, 0.45], bis: [0, 1.06, 0.45], radius: 0.03 }, { typ: 'saeule', von: [0, 0.76, 0.17], bis: [0, 0.76, 0.45], radius: 0.022 }, { typ: 'saeule', von: [-0.32, 1.06, 0.45], bis: [0.32, 1.06, 0.45], radius: 0.02 }, { typ: 'saeule', von: [-0.3, 0.03, 0.45], bis: [0.3, 0.03, 0.45], radius: 0.025 }], 70, 'locker'));
  // Beinpresse: Lehne schräg, die Platte läuft im Winkel von 45 Grad
  const PH = 0.4;
  const presse = (d, x) => ({ knoechel: [x, PH + d * 0.72, 0.05 + d * 0.7], zehen: 6, kippe: -132, knie: [0.35, 1, -0.5] });
  const PRESSE = (x) => ({ becken: [PH, 0], neigung: -48, ruecken: 0, kopf: 14, bein: presse(0.8, x), arm: { hand: [0.26, 0.4, 0.05], ellbogen: [0.6, 0, -1], finger: [0, -0.3, 1], flaeche: [-1, 0, 0] } });
  const PG = [{ typ: 'sitz', mitte: [0, 0], hoehe: 0.3, lehne: 44, lehnenlaenge: 0.85 }, { typ: 'platte', versatz: [0.0, 0.075], winkel: -45, breite: 0.7, hoehe: 0.55 }, ...[-0.4, 0.4].flatMap((x) => [{ typ: 'saeule', von: [x, 0.25, 0.25], bis: [x, 1.35, 1.35], radius: 0.025 }, { typ: 'saeule', von: [x, 0.03, 1.35], bis: [x, 1.35, 1.35], radius: 0.025 }, { typ: 'saeule', von: [x, 0.03, -0.3], bis: [x, 0.03, 1.35], radius: 0.025 }])];
  const beinpresse = (x) => p(PRESSE(x), einfach('Senken, einatmen', 'Drücken, ausatmen', { bein: presse(0.46, x) }, { t: [2, 0.3, 1.5, 0.5], ruhe: 'Knie nicht ganz durchstrecken' }), PG, 78);
  a('beinpresse', beinpresse(0.2));
  a('beinpresse-fuesse-eng', beinpresse(0.09));
  const W = { t: [1, 0.7, 1.6, 0.4], halt: 'Kurz halten' };
  const ballen = (d, kippe) => ({ fuss: [0.12, PH + d * 0.72 + 0.09, 0.05 + d * 0.7 - 0.07], zehen: 6, kippe, knie: [0.35, 1, -0.5] });
  a('wadendruecken-an-der-beinpresse', p({ ...PRESSE(0.12), bein: ballen(0.82, -142) }, einfach('Fussballen wegdrücken, ausatmen', 'Zurück, einatmen', { bein: ballen(0.87, -108) }, W), PG, 78));
  const waag = (z, kippe) => ({ fuss: [0.12, 0.6, z], zehen: 4, kippe, knie: [0.2, 1, 0] });
  a('wadendruecken-an-der-maschine', p(LEHNT(waag(0.88, -98)), einfach('Fussballen wegdrücken, ausatmen', 'Zurück, einatmen', { bein: waag(0.945, -64) }, W), [SITZ({ lehne: 82 }), { typ: 'platte', versatz: [-0.03, 0.045], winkel: 0, breite: 0.5, hoehe: 0.36 }, { typ: 'saeule', von: [0, 0.03, 0.7], bis: [0, 0.4, 0.7], radius: 0.03 }], 72));
  a('hackenschmidt-kniebeuge', p({ becken: [0.86, -0.12], neigung: -20, ruecken: 0, kopf: 10, bein: { fuss: [0.17, 0.05, 0.36], zehen: 12, knie: [0.2, 0.2, 1] }, arm: { bezug: 'rumpf', griffort: [0.2, 0.62, 0.12], finger: [0, 0.6, 1], flaeche: [-1, 0, 0], ellbogen: [0.5, -1, 0.2] } }, einfach('Runter, einatmen', 'Hoch, ausatmen', { becken: [0.47, 0.03] }, { t: [2.2, 0.4, 1.6, 0.6] }), [{ typ: 'polster-am-ruecken' }, { typ: 'schulterpolster' }, GRIFFE, { typ: 'box', mitte: [0, 0.34], hoehe: 0.05, breite: 0.7, tiefe: 0.5 }, ...[-0.3, 0.3].flatMap((x) => [{ typ: 'saeule', von: [x, 0.05, 0.02], bis: [x, 1.75, -0.6], radius: 0.022 }, { typ: 'saeule', von: [x, 0.03, -0.6], bis: [x, 1.75, -0.6], radius: 0.025 }, { typ: 'saeule', von: [x, 0.03, -0.6], bis: [x, 0.03, 0.4], radius: 0.025 }])], 68));
  const SPREIZ = (x) => ({ ober: [x, 0.02, 1], unter: [0.05, -1, 0.05], zehen: 14, kippe: 0 });
  a('abduktorenmaschine', p(LEHNT(SPREIZ(0.05)), einfach('Beine öffnen, ausatmen', 'Schliessen, einatmen', { bein: SPREIZ(0.75) }, T), [SITZ({ lehne: 82 }), { typ: 'kniepolster' }], 30));
  a('adduktorenmaschine', p(LEHNT(SPREIZ(0.8)), einfach('Beine schliessen, ausatmen', 'Öffnen, einatmen', { bein: SPREIZ(0.14) }, T), [SITZ({ lehne: 82 }), { typ: 'kniepolster', innen: true }], 30));
  a('wadenmaschine-im-sitzen', p(sitzt({ hand: [0.13, 0.75, 0.36], ellbogen: [0.8, 0, -0.6], finger: [0, -0.1, 1], flaeche: [0, -1, 0] }, { bein: { fuss: [0.12, 0.05, 0.48], zehen: 4, kippe: -14, knie: [0.02, 1, 0.5] } }), einfach('Fersen hoch, ausatmen', 'Langsam runter, einatmen', { bein: { kippe: 28 } }, { t: [1, 0.7, 1.6, 0.4], halt: 'Oben halten' }), [SITZ({ lehne: undefined }), { typ: 'walze', an: 'knie', versatz: [0.1, -0.05] }, { typ: 'box', mitte: [0, 0.52], hoehe: 0.05, tiefe: 0.18, breite: 0.5 }], 65, 'locker'));
  a('wadenmaschine-im-stehen', p({ becken: [0.965, 0.03], neigung: 2, ruecken: 0, kopf: 0, bein: { fuss: [0.1, 0.05, 0.12], zehen: 4, kippe: -14, knie: [0.05, 0, 1] }, arm: { bezug: 'rumpf', griffort: [0.2, 0.6, 0.2], finger: [0, 0.8, 0.6], flaeche: [-1, 0, 0], ellbogen: [0.6, -1, 0.1] } }, einfach('Fersen hoch, ausatmen', 'Langsam runter, einatmen', { becken: [1.05, 0.03], bein: { kippe: 36 } }, { t: [1, 0.7, 1.6, 0.4], halt: 'Oben halten' }), [{ typ: 'schulterpolster' }, GRIFFE, { typ: 'band', art: 'stange', stuecke: [['handL', [0.24, 1.55, -0.75]], ['handR', [-0.24, 1.55, -0.75]]] }, ...[-0.24, 0.24].map((x) => ({ typ: 'saeule', von: [x, 0.03, -0.75], bis: [x, 1.6, -0.75], radius: 0.03 })), { typ: 'saeule', von: [-0.24, 0.03, -0.75], bis: [0.24, 0.03, -0.75], radius: 0.025 }, { typ: 'box', mitte: [0, 0.17], hoehe: 0.05, tiefe: 0.2, breite: 0.5 }], 60));

  // ---------- Rücken und Rückseite der Beine
  const GEKREUZT = { bezug: 'brust', hand: [-0.12, 0.42, 0.17], ellbogen: [0.7, -1, 0.3], finger: [-0.8, 0.5, 0], flaeche: [0, 0, -1] };
  const SCHRAEG = { knoechel: [0.1, 0.34, -0.6], zehen: 4, kippe: 45, knie: [0.05, 0, 1] };
  const HY = [{ typ: 'polster', mitte: [0, 0.745, -0.05], winkel: -45, laenge: 0.28, breite: 0.34 }, { typ: 'walze', an: 'knoechel', versatz: [0.07, -0.08] }, { typ: 'saeule', von: [0, 0.03, 0.05], bis: [0, 0.7, -0.02], radius: 0.03 }, { typ: 'saeule', von: [0, 0.03, -0.75], bis: [0, 0.03, 0.4], radius: 0.03 }, { typ: 'saeule', von: [0, 0.03, -0.75], bis: [0, 0.4, -0.7], radius: 0.025 }, { typ: 'platte', versatz: [-0.05, 0.0], winkel: -45, breite: 0.42, hoehe: 0.24 }];
  a('rueckenstrecken-am-geraet', p({ becken: [0.95, 0], neigung: 118, ruecken: 0, kopf: 0, bein: SCHRAEG, armL: { ...GEKREUZT, hand: [-0.12, 0.45, 0.2] }, armR: GEKREUZT }, einfach('Aufrichten, ausatmen', 'Senken, einatmen', { neigung: 45 }, { t: [1.7, 0.6, 2.1, 0.4], halt: 'Gerade halten' }), HY, 72, 'locker'));
  const bogen = (g) => ({ becken: [0.78 + 0.444 * Math.cos((g * Math.PI) / 180), 0.444 * Math.sin((g * Math.PI) / 180)], neigung: g });
  a('beinbeuger-am-ghr-geraet', p({ ...bogen(4), ruecken: 0, kopf: 0, bein: { knoechel: [0.1, 0.78, -0.415], zehen: 0, kippe: 92, knie: [0, -1, 0.5] }, armL: { ...GEKREUZT, hand: [-0.12, 0.45, 0.2] }, armR: GEKREUZT },
    [{ text: 'Langsam senken, einatmen', sekunden: 1.3, ziel: bogen(38), takt: 'an' }, { text: 'Langsam senken, einatmen', sekunden: 1.3, ziel: bogen(82), takt: 'aus' }, { text: 'Kurz halten', sekunden: 0.3, ziel: bogen(82) }, { text: 'Hochziehen, ausatmen', sekunden: 1, ziel: bogen(38), takt: 'an' }, { text: 'Hochziehen, ausatmen', sekunden: 1, ziel: {}, takt: 'aus' }, { text: 'Kurz halten', sekunden: 0.4, ziel: {} }],
    [{ typ: 'polster', mitte: [0, 0.68, 0.02], winkel: 0, laenge: 0.3, breite: 0.42, fuss: true }, { typ: 'walze', an: 'knoechel', versatz: [0.08, 0.02] }, { typ: 'walze', an: 'knoechel', versatz: [-0.085, 0.02] }, { typ: 'saeule', von: [0, 0.03, -0.62], bis: [0, 0.78, -0.56], radius: 0.03 }, { typ: 'platte', versatz: [0.06, -0.02], winkel: 0, hoehe: 0.34, breite: 0.42 }, { typ: 'saeule', von: [0, 0.03, -0.62], bis: [0, 0.03, 0.3], radius: 0.03 }], 72, 'locker'));
  a('beine-heben-am-rueckengeraet', p({ becken: [1.0, 0], neigung: 90, ruecken: 0, kopf: -10, bein: { ober: [0.05, -1, 0.1], unter: [0, -1, 0.02], zehen: 0, kippe: 40 }, arm: { griffort: [0.2, 0.84, 0.72], finger: [-0.2, -1, 0.2], flaeche: [-1, 0.2, 0], ellbogen: [1, -0.2, -0.4] } }, einfach('Beine heben, ausatmen', 'Senken, einatmen', { bein: { ober: [0.05, 0.02, -1], unter: [0, 0.02, -1], kippe: 120 } }, T), [{ typ: 'polster', mitte: [0, 0.86, 0.43], winkel: 0, laenge: 0.68, breite: 0.34 }, ...[0.25, 0.68].flatMap((z) => [{ typ: 'saeule', von: [0, 0.03, z], bis: [0, 0.83, z], radius: 0.03 }, { typ: 'saeule', von: [-0.28, 0.03, z], bis: [0.28, 0.03, z], radius: 0.025 }]), { typ: 'saeule', von: [-0.24, 0.84, 0.72], bis: [0.24, 0.84, 0.72], radius: 0.015 }], 72));
  const TIEFGRIFF = { griffort: [0.3, 0.3, 0.02], finger: [0, -1, 0], flaeche: [-1, 0, 0], ellbogen: [0.3, 0, -1] };
  const HEB = [{ becken: [0.54, -0.3], neigung: 46, ruecken: 0, kopf: -22, bein: bein(0.12, 8), arm: TIEFGRIFF }, einfach(...HOCH, { becken: [0.93, 0], neigung: 0, kopf: 0, arm: { griffort: [0.3, 0.78, 0.02] } }, { t: [1.6, 0.6, 2, 0.5], halt: 'Aufrecht stehen' })];
  a('kreuzheben-an-der-hebelmaschine', p(...HEB, hebel(0.36, 0.54, -1.15), 62));
  a('kreuzheben-mit-trap-bar', p(...HEB, [{ typ: 'trapbar' }], 62));
};
