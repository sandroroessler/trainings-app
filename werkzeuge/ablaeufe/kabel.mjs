// Übungen am Kabelzug und an der Multipresse
export default ({ a, ph, ueber, einfach, HOCH, RUNTER, ZUG, LANGHANTEL, bein, stehend, RUECKENLAGE, BANK, AUF_BANK, AUF_SCHRAEG, SCHRAEGBANK, MATTE, KNIET, griffTief, abwechselnd }) => {
  const p = (start, phasen, geraete, blickwinkel = 50, griff = 'faust') => ({ griff, geraete, blickwinkel, start, phasen });
  const T = { t: [1.4, 0.4, 1.9, 0.3], halt: 'Kurz halten' };
  const BEUGE = ['Beugen, ausatmen', 'Strecken, einatmen'];
  const STRECKE = ['Strecken, ausatmen', 'Beugen, einatmen'];
  const DRUECKE = ['Drücken, ausatmen', 'Zurück, einatmen'];
  const NEB = { ober: [0.16, -1, 0], unter: [0.1, -1, 0.06], flaeche: [-1, 0, 0] };
  const AN_HUEFTE = { bezug: 'rumpf', hand: [0.205, 0.1, 0.03], ellbogen: [1, 0.1, -0.5], finger: [-0.45, -0.45, 0.8], flaeche: [-1, 0, -0.35] };
  // Kabelturm vorne (z > 0) oder hinten
  const turm = (y, z, o = {}) => ({ typ: 'kabelturm', ort: [0, y, z], hinten: [0, Math.sign(z)], ...o });
  const seit = (x, y, z = 0) => ({ typ: 'kabelturm', ort: [x, y, z], hinten: [Math.sign(x), 0] });
  const kabel = (...stuecke) => ({ typ: 'band', art: 'kabel', stuecke });
  const zurStange = (t, laenge = 0.5) => [t, { typ: 'stab', laenge, holzig: false }, kabel(['haende', t.ort])];
  const mitSeil = (t, art = 'gurt', d = 0.2) => { const k = { zu: t.ort, abstand: d }; return [t, { typ: 'band', art, stuecke: [['handL', k], ['handR', k]] }, kabel([k, t.ort])]; };
  const vGriff = (t) => [...mitSeil(t, 'stange', 0.14), { typ: 'griffe' }];
  const einer = (t, s = 'R') => [t, { typ: 'griffe', seite: s }, kabel([`hand${s}`, t.ort])];
  // Zwei Türme. kreuz: Jede Hand greift das Kabel der Gegenseite
  const zwei = (x, y, z = 0, kreuz = false) => [seit(x, y, z), seit(-x, y, z), { typ: 'griffe' }, kabel(['handL', [kreuz ? -x : x, y, z]], ['handR', [kreuz ? x : -x, y, z]])];

  // ---------- Trizeps
  const VOR = turm(1.95, 0.55);
  const TU = { ober: [0.08, -1, 0.04], unter: [-0.1, 0.3, 1] };
  const TE = { ober: [0.08, -1, 0], unter: [0, -1, 0.14] };
  const TW = { t: [1.2, 0.5, 1.6, 0.3], halt: 'Kurz halten' };
  const tdruck = (arm, g, ende = TE) => p(stehend({ ...TU, ...arm }, { neigung: 6 }), einfach(...STRECKE, { arm: ende }, TW), g, -60);
  a('trizepsdruecken-am-kabel', tdruck({ breite: 0.2, griff: 'ober' }, zurStange(VOR)));
  a('trizepsdruecken-im-untergriff', tdruck({ breite: 0.2, griff: 'unter' }, zurStange(VOR)));
  a('trizepsdruecken-mit-seil', tdruck({ unter: [-0.35, 0.3, 1], flaeche: [-1, 0, 0] }, mitSeil(VOR), { ...TE, unter: [0.06, -1, 0.14] }));
  a('trizepsdruecken-mit-v-griff', tdruck({ breite: 0.09, griff: 'ober', kante: 25 }, [...mitSeil(VOR, 'stange', 0.13), { typ: 'griffe' }]));
  a('trizepsdruecken-einarmig-am-kabel', p(stehend(NEB, { neigung: 6, armL: AN_HUEFTE, armR: { ...TU, flaeche: [0, -1, 0.3] } }), einfach(...STRECKE, { armR: { ...TE, flaeche: [0, -0.1, -1] } }, TW), einer({ ...VOR, ort: [-0.2, 1.95, 0.55] }), -60));
  const HINTENHOCH = turm(1.98, -1.0);
  const SCHRITT = { beinL: { fuss: [0.12, 0, 0.42], zehen: 4 }, beinR: { fuss: [0.12, 0, -0.28], zehen: 4, kippe: 25 } };
  a('trizepsstrecken-ueber-kopf-am-kabel', p(stehend({ ober: [0.05, 0.75, 0.65], unter: [-0.3, 0.35, -1], flaeche: [-1, 0, 0] }, { becken: [0.86, 0.02], neigung: 18, ...SCHRITT }), einfach(...STRECKE, { arm: { ober: [0.05, 0.75, 0.65], unter: [-0.12, 0.6, 0.8] } }, TW), mitSeil(HINTENHOCH), 60));
  a('trizepsstrecken-kniend-am-kabel', p({ ...KNIET, becken: [0.485, -0.16], neigung: 76, kopf: -10, arm: { ober: [0.1, -0.4, 1], unter: [-0.35, 0.95, -0.2], flaeche: [-1, 0, 0] } }, einfach(...STRECKE, { arm: { ober: [0.1, -0.4, 1], unter: [-0.2, 0.2, 1] } }, TW), [...mitSeil(turm(1.95, -1.05)), { typ: 'bank', mitte: [0, 0.64], quer: true }], 65));
  const TLU = { ober: [0.02, 1, -0.1], unter: [0, 1, -0.06], breite: 0.16, griff: 'ober', ellbogen: [0.2, 0, 1] };
  const TLT = { arm: { ober: [0.02, 1, -0.2], unter: [0, -0.3, -1] } };
  const TS = { t: [1.8, 0.3, 1.4, 0.4], ruhe: 'Oben halten' };
  a('trizepsstrecken-im-liegen-am-kabel', p({ ...AUF_BANK, arm: TLU }, einfach('Senken, einatmen', 'Strecken, ausatmen', TLT, TS), [...zurStange(turm(0.3, -1.5)), BANK], 65));
  a('trizepsstrecken-am-kabel-schraegbank', p({ ...AUF_SCHRAEG, arm: TLU }, einfach('Senken, einatmen', 'Strecken, ausatmen', TLT, TS), [...zurStange(turm(0.3, -1.4)), SCHRAEGBANK], 65));

  // ---------- Bizeps
  const TIEF = turm(0.12, 0.7);
  const LB = { ober: [0.08, -1, 0.02], unter: [0, -1, 0.3], griff: 'unter', ellbogen: [0.2, 0, -1] };
  const LBO = { ober: [0.08, -1, 0.1], unter: [0, 0.9, 0.62] };
  a('bizepscurl-am-kabel', p(stehend({ ...LB, breite: 0.2 }), einfach(...BEUGE, { arm: LBO }, T), zurStange(TIEF, 0.55), -55));
  a('curl-im-obergriff-am-kabel', p(stehend({ ...LB, breite: 0.2, griff: 'ober' }), einfach(...BEUGE, { arm: LBO }, T), zurStange(TIEF, 0.55), -55));
  a('hammercurl-am-kabel-mit-seil', p(stehend({ ober: [0.08, -1, 0.02], unter: [-0.25, -1, 0.3], flaeche: [-1, 0, 0] }), einfach(...BEUGE, { arm: { ober: [0.08, -1, 0.1], unter: [-0.25, 0.9, 0.62] } }, T), mitSeil(TIEF), -55));
  a('curl-einarmig-am-kabel', p(stehend(NEB, { armL: AN_HUEFTE, armR: { ober: [0.1, -1, 0], unter: [0.12, -1, 0.25], flaeche: [0, 0, 1] } }), einfach(...BEUGE, { armR: { ober: [0.1, -1, 0.1], unter: [0.05, 0.9, 0.6], flaeche: [0, 0.55, -0.85] } }, T), einer({ ...TIEF, ort: [-0.22, 0.12, 0.7] }), -55));
  const PULTSITZ = (arm) => ({ becken: [0.545, -0.06], neigung: 10, ruecken: 0, kopf: 0, bein: { fuss: [0.26, 0, 0.4], zehen: 14, knie: [0.4, 1, 0.5] }, arm });
  a('curl-am-pult-mit-kabel', p(PULTSITZ({ ober: [0.02, -0.72, 0.7], unter: [0, -0.45, 0.9], breite: 0.18, griff: 'unter', ellbogen: [0.2, -1, -0.3] }), einfach(...BEUGE, { arm: { ober: [0.02, -0.72, 0.7], unter: [0, 1, 0.12] } }, T), [...zurStange(turm(0.12, 1.2)), { typ: 'pult', mitte: [0.86, 0.24] }, { typ: 'sitz', mitte: [0, -0.14], hoehe: 0.445 }], -62));
  const hochcurl = (y, oben) => p(stehend({ ober: [1, oben, 0.12], unter: [1, oben + 0.05, 0.14], flaeche: [0, 1, 0] }), einfach(...BEUGE, { arm: { ober: [1, oben, 0.12], unter: [-0.77, 0.64, 0.1], flaeche: [-0.64, -0.77, 0] } }, T), zwei(1.3, y), 20);
  a('curl-am-hohen-kabelzug', hochcurl(1.7, 0.05));
  a('curl-ueber-kopf-am-kabel', hochcurl(1.95, 0.25));
  a('curl-im-liegen-am-kabel', p({ ...RUECKENLAGE, becken: [0.125, 0], kopf: 5, bein: { ober: [0.05, -0.04, 1], unter: [0, -0.05, 1], zehen: 6, kippe: -75 }, arm: { ober: [0.12, 0.05, 1], unter: [0, 0.65, 1], breite: 0.2, griff: 'unter', ellbogen: [0.2, -1, 0] } }, einfach(...BEUGE, { arm: { ober: [0.12, 0.05, 1], unter: [0, 1, -0.45] } }, T), [...zurStange(turm(0.45, 1.5)), { typ: 'matte', mitte: [0, 0] }], 65));
  a('handgelenk-beugen-am-kabel', p({ becken: [0.545, -0.05], neigung: 34, ruecken: 12, kopf: 4, bein: { fuss: [0.13, 0, 0.44], zehen: 8, knie: [0.1, 1, 0.6] }, arm: { ober: [0, -0.95, 0.3], unter: [-0.02, -0.1, 1], finger: [0, -0.6, 1], flaeche: [0, 1, 0.6] } },
    einfach(...HOCH, { arm: { finger: [0, 0.6, 1], flaeche: [0, 1, -0.6] } }, { t: [1, 0.4, 1.4, 0.3] }), [...zurStange(turm(0.12, 1.15)), { typ: 'bank', mitte: [0, -0.22] }], -60));

  // ---------- Latzug
  const ZUGTURM = turm(2.12, 0.2, { ausleger: 0.75 });
  const LSITZ = [{ typ: 'sitz', mitte: [0, -0.1], hoehe: 0.445 }, { typ: 'walze', an: 'knie', versatz: [0.11, -0.06], breite: 0.46 }];
  const LAT = (arm) => ({ becken: [0.545, 0], neigung: -6, ruecken: 0, kopf: 0, bein: { fuss: [0.15, 0, 0.42], zehen: 8, knie: [0.1, 1, 0.6] }, arm });
  const LT = { t: [1.4, 0.5, 1.9, 0.4], halt: 'Schulterblätter tief' };
  const latzug = (breite, griff, oben, unten, ellbogen, laenge = 0.6, neig = -14) => p(LAT({ stange: oben, breite, griff, ellbogen }), einfach(...ZUG, { neigung: neig, arm: { stange: unten } }, LT), [...zurStange(ZUGTURM, laenge), ...LSITZ], 140);
  a('latzug-breit', latzug(0.42, 'ober', [1.66, 0.12], [1.2, 0.13], [0.7, -1, -0.2], 1.2));
  a('latzug-im-untergriff', latzug(0.2, 'unter', [1.7, 0.16], [1.18, 0.14], [0.2, -1, -0.1], 0.8));
  a('latzug-eng-vor-dem-koerper', latzug(0.15, 'ober', [1.7, 0.16], [1.18, 0.15], [0.6, -1, 0.1], 0.8));
  const NARROW = { finger: [-0.1, 1, 0.1], flaeche: [-1, 0, 0] };
  a('latzug-mit-v-griff', p(LAT({ griffort: [0.07, 1.68, 0.18], ...NARROW, ellbogen: [0.4, -1, 0.3] }), einfach(...ZUG, { neigung: -18, arm: { griffort: [0.07, 1.16, 0.17], ellbogen: [0.5, -1, -0.2] } }, LT), [...vGriff(ZUGTURM), ...LSITZ], 140));
  a('latzug-einarmig', p({ ...LAT(NEB), armL: { hand: [0.14, 0.62, 0.3], ellbogen: [0.6, 0, -1], finger: [0, -0.2, 1], flaeche: [0, -1, 0] }, armR: { griffort: [0.2, 1.7, 0.14], finger: [0, 1, 0.1], flaeche: [-0.4, 0, 1], ellbogen: [0.6, -1, 0.1] } }, einfach(...ZUG, { armR: { griffort: [0.24, 1.14, 0.14], flaeche: [-1, 0, 0.3] } }, LT), [...einer({ ...ZUGTURM, ort: [-0.15, 2.12, 0.2] }), ...LSITZ], 140));
  const USTART = { ober: [0.05, 0.3, 1], unter: [0, 0.35, 1] };
  const UENDE = { ober: [0.08, -1, 0.02], unter: [0, -1, 0.16] };
  a('ueberzug-im-stehen-am-kabel', p(stehend({ ...USTART, breite: 0.24, griff: 'ober', ellbogen: [0.4, 0, -1] }, { neigung: 16, kopf: -8 }), einfach('Runterziehen, ausatmen', 'Zurück, einatmen', { arm: UENDE }, LT), zurStange(turm(2.0, 1.0), 0.8), -65));
  a('ueberzug-im-stehen-mit-seil', p(stehend({ ...USTART, unter: [-0.2, 0.35, 1], flaeche: [-1, 0, 0] }, { neigung: 16, kopf: -8 }), einfach('Runterziehen, ausatmen', 'Zurück, einatmen', { arm: { ...UENDE, unter: [0.06, -1, 0.1] } }, LT), mitSeil(turm(2.0, 1.0)), -65));
  a('ueberzug-am-kabel-auf-der-schraegbank', p({ ...AUF_SCHRAEG, arm: { bezug: 'rumpf', ober: [0.05, 1, 0.55], unter: [0, 1, 0.5], breite: 0.22, griff: 'ober', ellbogen: [0.4, 0, 1] } }, einfach('Runterdrücken, ausatmen', 'Zurück, einatmen', { arm: { ober: [0.06, -0.75, 0.62], unter: [0, -0.85, 0.5] } }, LT), [...zurStange(turm(1.98, -1.35), 0.8), SCHRAEGBANK], 65));
  const KNIEND = { ...KNIET, neigung: 6 };
  a('hohes-rudern-kniend-am-kabel', p({ ...KNIEND, arm: { ober: [0.12, 0.62, 0.8], unter: [-0.25, 0.62, 0.8], flaeche: [-1, 0, 0] } }, einfach(...ZUG, { neigung: 0, arm: { ober: [0.35, -1, -0.45], unter: [-0.1, 0.62, 0.9] } }, LT), mitSeil(turm(1.95, 1.15)), -55));
  a('hohes-rudern-kniend-einarmig', p({ ...KNIEND, armL: NEB, armR: { ober: [0.05, 0.62, 0.8], unter: [-0.05, 0.62, 0.8], flaeche: [0, -0.6, 0.6] } }, einfach(...ZUG, { neigung: 0, armR: { ober: [0.3, -1, -0.45], unter: [-0.05, 0.62, 0.9], flaeche: [-1, 0, 0] } }, LT), einer({ ...turm(1.95, 1.15), ort: [-0.2, 1.95, 1.15] }), -55));

  // ---------- Rudern
  const RSITZ = (arm, o = {}) => ({ becken: [0.545, 0], neigung: 4, ruecken: 0, kopf: 0, bein: { knoechel: [0.13, 0.42, 0.78], zehen: 5, kippe: -65, knie: [0.1, 1, 0.2] }, arm, ...o });
  const RG = [{ typ: 'bank', mitte: [0, -0.2] }, { typ: 'platte', versatz: [-0.05, 0.05], winkel: -20, hoehe: 0.34 }];
  const RT = turm(0.85, 1.4);
  const VN = { finger: [-0.1, -0.1, 1], flaeche: [-1, 0, 0], ellbogen: [0.4, -0.5, -1] };
  const RENDE = { t: [1.3, 0.6, 1.7, 0.4], halt: 'Schulterblätter zusammen' };
  a('kabelrudern-im-sitzen', p(RSITZ({ griffort: [0.07, 0.92, 0.6], ...VN }, { neigung: 10 }), einfach(...ZUG, { neigung: -2, arm: { griffort: [0.07, 0.8, 0.18] } }, RENDE), [...vGriff(RT), ...RG], -60));
  a('kabelrudern-im-sitzen-einarmig', p(RSITZ(NEB, { neigung: 8, armL: { hand: [0.15, 0.72, 0.28], ellbogen: [0.6, 0, -1], finger: [0, -0.1, 1], flaeche: [0, -1, 0] }, armR: { griffort: [0.12, 0.92, 0.6], ...VN } }), einfach(...ZUG, { neigung: 0, armR: { griffort: [0.2, 0.8, 0.14] } }, RENDE), [...einer({ ...RT, ort: [-0.08, 0.85, 1.4] }), ...RG], -60));
  a('erhoehtes-kabelrudern', p(RSITZ({ griffort: [0.07, 1.0, 0.6], ...VN }, { becken: [0.645, 0], neigung: 10 }), einfach(...ZUG, { neigung: -2, arm: { griffort: [0.07, 0.9, 0.18] } }, RENDE), [...vGriff(RT), ...RG, { typ: 'box', mitte: [0, -0.02], boden: 0.445, hoehe: 0.1, breite: 0.34, tiefe: 0.34 }], -60));
  a('rudern-zur-brust-mit-seil', p(RSITZ({ ober: [0.05, -0.15, 1], unter: [-0.25, -0.1, 1], flaeche: [-0.5, -0.9, 0] }, { neigung: 4 }), einfach(...ZUG, { neigung: -4, arm: { ober: [1, -0.12, -0.1], unter: [-0.6, 0.05, 0.9], flaeche: [-0.7, -0.8, -0.5] } }, RENDE), [...mitSeil(turm(1.05, 1.4)), ...RG], -55));
  a('rudern-einarmig-am-tiefen-kabel', p(stehend(NEB, { becken: [0.78, -0.12], neigung: 22, kopf: -12, beinL: { fuss: [0.13, 0, 0.32], zehen: 4 }, beinR: { fuss: [0.13, 0, -0.42], zehen: 8, kippe: 28 }, armL: AN_HUEFTE, armR: { ober: [-0.05, -0.75, 1], unter: [-0.05, -0.7, 1], flaeche: [0, -1, -0.5] } }), einfach(...ZUG, { armR: { ober: [0.15, -0.6, -1], unter: [-0.05, -0.35, 1], flaeche: [-1, 0, 0] } }, RENDE), einer({ ...turm(0.15, 1.25), ort: [-0.15, 0.15, 1.25] }), -60));
  a('face-pull-am-kabel', p(stehend({ ober: [0, 0, 1], unter: [-0.2, 0.02, 1], flaeche: [-0.4, -1, 0] }), einfach(...ZUG, { arm: { ober: [1, 0.08, 0.05], unter: [-0.45, 0.8, 0.45], flaeche: [-0.5, -0.4, 0.75] } }, RENDE), mitSeil(turm(1.62, 1.3)), -50));
  a('aufrechtes-rudern-am-kabel', p(stehend({ ...griffTief(0.17, 0.83, 0.17) }), einfach(...HOCH, { arm: { stange: [1.27, 0.17], ellbogen: [1, 0.1, -0.3] } }, T), zurStange(turm(0.12, 0.6), 0.55), -45));
  a('schulterheben-am-kabel', p(stehend({ ...griffTief(0.22, 0.83, 0.17) }, { schultern: 0 }), einfach('Schultern hoch, ausatmen', 'Senken, einatmen', { schultern: 0.03, arm: { stange: [0.862, 0.17] } }, { t: [0.9, 0.6, 1.3, 0.4], halt: 'Oben halten' }), zurStange(turm(0.12, 0.6), 0.65), -45));

  // ---------- Schultern
  const SHO = { ober: [1, -0.06, 0.16], unter: [1, -0.1, 0.35], flaeche: [0, -1, 0] };
  a('seitheben-am-tiefen-kabel', p(stehend(NEB, { armL: AN_HUEFTE, armR: { ober: [0.0, -1, 0.2], unter: [-0.3, -1, 0.3], flaeche: [-0.4, 0, -1] } }), einfach(...HOCH, { armR: SHO }, T), einer(seit(1.0, 0.12, 0.25)), 20));
  const KREUZ = { ober: [0.1, -1, 0.14], unter: [-0.1, -1, 0.2], flaeche: [-1, 0, -0.3] };
  a('seitheben-im-sitzen-am-kabel', p({ becken: [0.545, 0], neigung: 0, ruecken: 0, kopf: 0, bein: { fuss: [0.15, 0, 0.5], zehen: 8, knie: [0.1, 1, 0.6] }, arm: { ober: [0.3, -1, -0.12], unter: [0.12, -1, -0.02], flaeche: [-1, 0, 0] } }, einfach(...HOCH, { arm: SHO }, T), [...zwei(1.15, 0.12, -0.16, true), { typ: 'sitz', mitte: [0, -0.06], hoehe: 0.445 }], 25));
  const VG = { becken: [0.84, -0.2], neigung: 66, ruecken: 0, kopf: -6, bein: bein(0.13) };
  a('seitheben-vorgebeugt-am-kabel', p({ ...VG, arm: { ober: [-0.05, -1, 0.04], unter: [-0.25, -1, 0.06], flaeche: [-1, 0, 0] }, armR: { ober: [-0.05, -1, 0.2], unter: [-0.25, -1, 0.24] } }, einfach(...HOCH, { arm: { ober: [1, -0.05, 0.1], unter: [1, -0.15, 0.15], flaeche: [0, -1, 0] } }, T), zwei(1.15, 0.12, 0.3, true), 25));
  a('hintere-schulter-am-kabel-ueber-kreuz', p(stehend({ ober: [-0.12, 0.02, 1], unter: [-0.45, 0.05, 1], flaeche: [-0.3, -1, 0] }, { armR: { ober: [-0.12, 0.2, 1], unter: [-0.45, 0.22, 1] } }), einfach('Öffnen, ausatmen', 'Zurück, einatmen', { arm: { ober: [1, 0.02, 0.05], unter: [1, 0.05, 0.25], flaeche: [0, -1, 0] } }, T), zwei(1.2, 1.75, 0.55, true), 160));
  a('frontheben-am-kabel', p(stehend(NEB, { armL: AN_HUEFTE, armR: { ober: [0.12, -1, 0.1], unter: [0.05, -1, 0.15], flaeche: [0, 0, -1] } }), einfach(...HOCH, { armR: { ober: [0.03, -0.02, 1], unter: [0, -0.02, 1], flaeche: [0, -1, 0] } }, T), einer({ ...turm(0.12, -0.75), ort: [-0.42, 0.12, -0.75] }), -60));
  const SU = { ober: [0.85, -0.62, 0.32], unter: [0.08, 1, 0.04], flaeche: [0, 0, 1] };
  a('schulterdruecken-am-kabel-im-wechsel', p(stehend(SU), abwechselnd('Hochdrücken, ausatmen', 'Runter, einatmen', (s) => ({ [`arm${s}`]: { ober: [0.22, 1, 0.08], unter: [-0.12, 1, 0] } })), zwei(0.75, 0.12, 0.1), 30));
  const DREH = (u) => ({ ober: [0.1, -1, 0.02], unter: [u, 0, 0.75], flaeche: [-0.75, 0, u] });
  const drehen = (von, nach, x) => p(stehend(NEB, { armL: AN_HUEFTE, armR: DREH(von) }), einfach('Drehen, ausatmen', 'Zurück, einatmen', { armR: DREH(nach) }, T), einer(seit(x, 1.13, 0.3)), 10);
  a('innendrehen-am-kabel', drehen(0.9, -0.7, -1.15));
  a('aussendrehen-am-kabel', drehen(-0.7, 0.9, 1.15));

  // ---------- Brust
  const BS = { ober: [1, -0.35, -0.2], unter: [-0.12, 0.05, 1], flaeche: [0, -1, 0] };
  const BE = { ober: [0.15, -0.05, 1], unter: [-0.12, 0, 1], flaeche: [0, -1, 0] };
  const BT = { t: [1.4, 0.4, 1.9, 0.3] };
  a('brustdruecken-am-kabel-im-stehen', p(stehend(BS, { becken: [0.87, 0], neigung: 8, ...SCHRITT }), einfach(...DRUECKE, { arm: BE }, BT), zwei(0.95, 1.25, -0.75), 40));
  a('brustdruecken-am-kabel', p({ becken: [0.545, 0], neigung: 0, ruecken: 0, kopf: 0, bein: { fuss: [0.18, 0, 0.48], zehen: 8, knie: [0.1, 1, 0.6] }, arm: BS }, einfach(...DRUECKE, { arm: BE }, BT), [...zwei(0.95, 0.85, -0.75), { typ: 'sitz', mitte: [0, 0], hoehe: 0.445, lehne: 90 }], 40));
  a('schraegbankdruecken-am-kabel', p({ ...AUF_SCHRAEG, arm: { griffort: [0.38, 1.02, -0.26], finger: [0, 1, 0], flaeche: [0, 0, 1], ellbogen: [1, -0.7, 0.3] } }, einfach(...DRUECKE, { arm: { griffort: [0.16, 1.455, -0.34] } }, BT), [...zwei(1.0, 0.12, -0.35), SCHRAEGBANK], 50));
  const FO = { ober: [1, -0.05, 0.05], unter: [0.9, 0.5, 0.05], flaeche: [-0.5, 0.85, 0] };
  const flieg = (lage, bank, z) => p({ ...lage, arm: FO }, einfach('Schliessen, ausatmen', 'Öffnen, einatmen', { arm: { ober: [0.2, 1, 0.1], unter: [-0.2, 1, 0.04], flaeche: [-1, 0, 0] } }, BT), [...zwei(1.25, 0.12, z), bank], 45);
  a('fliegende-am-kabel-auf-der-flachbank', flieg(AUF_BANK, BANK, -0.32));
  a('schraege-fliegende-am-kabel', flieg(AUF_SCHRAEG, SCHRAEGBANK, -0.35));
  const OFFEN = (y) => ({ ober: [1, y, 0.0], unter: [0.9, y + 0.1, 0.45], flaeche: [-0.4, 0, 0.9] });
  const kreuz = (y0, y1, turmY) => p(stehend(OFFEN(y0), { becken: [0.87, 0], neigung: 12, ...SCHRITT }), einfach('Zusammenführen, ausatmen', 'Öffnen, einatmen', { arm: { ober: [0.2, y1, 1], unter: [-0.32, y1, 1], flaeche: [-1, 0, 0.2] } }, BT), zwei(1.25, turmY, -0.25), 30);
  a('kabelzug-ueber-kreuz', kreuz(0.25, -0.75, 1.98));
  a('kabelzug-von-unten-ueber-kreuz', kreuz(-0.75, 0.05, 0.12));
  a('fliegende-im-stehen-am-kabel-arme-weit', p(stehend({ ober: [1, 0.5, 0.05], unter: [1, 0.55, 0.15], flaeche: [0, -1, 0.2] }), einfach('Runterziehen, ausatmen', 'Zurück, einatmen', { arm: { ober: [0.3, -1, 0.1], unter: [0.05, -1, 0.2], flaeche: [-1, 0, 0] } }, BT), zwei(1.25, 1.98), 20));

  // ---------- Rumpf
  const AMKOPF = { bezug: 'kopf', griffort: [0.1, 0.68, 0.17], finger: [-0.1, 0.9, 0.5], flaeche: [-1, 0, 0], ellbogen: [0.4, -1, 0.5] };
  const CT = { t: [1.4, 0.5, 1.8, 0.3], halt: 'Kurz halten' };
  const CK = { ...KNIET, becken: [0.48, -0.1], neigung: 16, arm: AMKOPF };
  const CR = ['Einrollen, ausatmen', 'Aufrichten, einatmen'];
  a('crunch-am-kabel-kniend', p(CK, einfach(...CR, { neigung: 32, ruecken: 52, kopf: 12 }, CT), mitSeil(turm(1.95, 0.85)), -62));
  a('schraeger-crunch-am-kabel-kniend', p(CK, abwechselnd('Schräg einrollen, ausatmen', 'Aufrichten, einatmen', (s) => ({ neigung: 30, ruecken: 48, kopf: 10, wende: s === 'L' ? 28 : -28 })), mitSeil(turm(1.95, 0.85)), -62));
  a('crunch-am-kabel-im-stehen', p(stehend(AMKOPF, { becken: [0.9, -0.05], neigung: 8 }), einfach(...CR, { becken: [0.89, -0.1], neigung: 16, ruecken: 46, kopf: 12 }, CT), mitSeil(turm(2.05, 0.8)), -62));
  const FLACHARM = { hand: [0.32, 0.05, -0.08], ellbogen: [0.4, 0.15, 0], finger: [0.05, -0.05, 1], flaeche: [0, -1, 0] };
  a('umgekehrter-crunch-am-kabel', { ...p({ ...RUECKENLAGE, becken: [0.13, 0], kopf: 5, bein: { ober: [0.05, 1, 0.25], unter: [0, -0.1, 1], zehen: 0, kippe: -60 }, arm: FLACHARM }, einfach('Knie heranziehen, ausatmen', 'Zurück, einatmen', { becken: [0.2, -0.08], neigung: -112, kopf: 24, bein: { ober: [0.05, 0.8, -0.65], unter: [0, 0.25, 1] } }, CT), [turm(0.2, 1.5), kabel(['knoechelL', [0, 0.2, 1.5]], ['knoechelR', [0, 0.2, 1.5]]), { typ: 'matte', mitte: [0, -0.1] }], 65), griff: 'flach' });
  // Beide Hände übereinander an einem Griff
  const ZUSAMMEN = (y, z, bezug = 'brust', x = 0) => ({ armL: { bezug, griffort: [x + 0.015, y + 0.045, z], finger: [-0.6, 0, 1], flaeche: [-1, 0, -0.6], ellbogen: [1, -0.7, 0] }, armR: { bezug, griffort: [0.015 - x, y - 0.045, z], finger: [-0.6, 0, 1], flaeche: [-1, 0, -0.6], ellbogen: [1, -0.7, 0] } });
  const BREIT = { becken: [0.88, 0], bein: bein(0.2, 8) };
  const einKabel = (t) => [t, kabel(['haende', t.ort])];
  const PA = { ...stehend({}, BREIT), ...ZUSAMMEN(0.36, 0.22) };
  a('pallof-press', p(PA, einfach('Arme strecken, ausatmen', 'Zurück, einatmen', ZUSAMMEN(0.38, 0.52), { t: [1.3, 0.8, 1.5, 0.4], halt: 'Gerade bleiben' }), einKabel(seit(1.2, 1.26, 0.25)), 25));
  a('pallof-press-mit-drehung', p(PA, [ph('Arme strecken, ausatmen', 1.2, ZUSAMMEN(0.38, 0.51)), ph('Wegdrehen', 1.2, { ...ZUSAMMEN(0.38, 0.51), wende: -40 }), ph('Kurz halten', 0.4, { ...ZUSAMMEN(0.38, 0.51), wende: -40 }), ph('Zur Mitte, einatmen', 1.3, ZUSAMMEN(0.38, 0.51)), ph('Zur Brust', 1.2), ph('Kurz halten', 0.3)], einKabel(seit(1.2, 1.26, 0.25)), 25));
  const HOCHL = { ...ZUSAMMEN(0.68, 0.4), wende: 38, becken: [0.89, 0.02] };
  const TIEFR = { ...ZUSAMMEN(0.18, 0.38), wende: -38, neigung: 14, becken: [0.82, -0.06] };
  const TIEFL = { ...ZUSAMMEN(0.18, 0.38), wende: 38, neigung: 14, becken: [0.82, -0.06] };
  const HOCHR = { ...ZUSAMMEN(0.68, 0.4), wende: -38, becken: [0.89, 0.02], neigung: 0 };
  a('holzhacker-am-kabel', p({ ...stehend({}, BREIT), ...HOCHL }, einfach('Schräg nach unten, ausatmen', 'Zurück, einatmen', TIEFR, T), einKabel(seit(1.2, 1.95, 0.6)), 20));
  a('kabelheben-schraeg-nach-oben', p({ ...stehend({}, BREIT), ...TIEFL }, einfach('Schräg nach oben, ausatmen', 'Zurück, einatmen', HOCHR, T), einKabel(seit(1.2, 0.15, 0.6)), 20));
  const OBENARM = { armL: { bezug: 'brust', griffort: [0.02, 0.52, 0.6], finger: [-0.3, 0, 1], flaeche: [-1, 0, -0.3], ellbogen: [1, 0, 0] }, armR: { bezug: 'brust', griffort: [0.02, 0.43, 0.6], finger: [-0.3, 0, 1], flaeche: [-1, 0, -0.3], ellbogen: [1, 0, 0] } };
  a('rumpfdrehen-am-kabel-im-liegen', p({ becken: [0.6, 0.14], neigung: -84, ruecken: 0, kopf: 6, bein: { fuss: [0.2, 0, 0.6], zehen: 8, knie: [0.1, 1, 0.4] }, ...OBENARM, wende: 28 }, einfach('Wegdrehen, ausatmen', 'Zurück, einatmen', { wende: -42 }, T), [...einKabel(seit(1.3, 0.95, -0.3)), { typ: 'ball', radius: 0.27, ort: [0, 0.27, -0.2] }], 35));

  // ---------- Beine
  a('kreuzheben-am-kabel', p({ becken: [0.56, -0.34], neigung: 56, ruecken: 0, kopf: -26, bein: bein(0.16, 8), arm: griffTief(0.25, 0.3, 0.2) }, ueber(...HOCH, { becken: [0.75, -0.26], neigung: 46, kopf: -18, arm: { stange: [0.55, 0.18] } }, { becken: [0.93, 0], neigung: 0, kopf: 0, arm: { stange: [0.83, 0.15] } }, { t: [0.9, 0.8, 0.6, 0.9, 1.1, 0.5] }), zurStange(turm(0.12, 0.7), 0.7), -60));
  a('durchziehen-am-kabel', p({ becken: [0.8, -0.2], neigung: 66, ruecken: 0, kopf: -26, bein: bein(0.26, 14), arm: { ober: [-0.3, -1, -0.35], unter: [-0.2, -1, -0.55], flaeche: [-1, 0, 0] } }, einfach('Hüfte strecken, ausatmen', 'Hüfte zurück, einatmen', { becken: [0.915, 0.02], neigung: 0, kopf: 0, arm: { ober: [-0.12, -1, 0.12], unter: [-0.3, -1, 0.12] } }, { t: [1.2, 0.5, 1.8, 0.3], halt: 'Gesäss anspannen' }), mitSeil(turm(0.2, -1.05)), 65));
  const HALT = { hand: [0.13, 1.22, 0.72], ellbogen: [0.6, -1, 0], finger: [0, 0.4, 1], flaeche: [0, -1, 0.4] };
  a('bein-nach-hinten-am-kabel', p(stehend(HALT, { becken: [0.915, 0], neigung: 14, kopf: -6, beinL: { fuss: [0.1, 0.04, 0.2], kippe: 5 } }), einfach('Bein nach hinten, ausatmen', 'Zurück, einatmen', { neigung: 24, kopf: -12, beinL: { fuss: [0.1, 0.22, -0.55], kippe: 55 } }, T), [turm(0.12, 0.75, { ausleger: 0.06 }), kabel(['knoechelL', [0, 0.12, 0.75]])], -60, 'locker'));
  a('bein-heranziehen-am-kabel', p(stehend(AN_HUEFTE, { becken: [0.915, -0.02], bein: { fuss: [0.09, 0, 0.1], zehen: 4 }, beinL: { fuss: [0.42, 0.08, 0.2], zehen: 4, knie: [0.2, 0, 1] } }), einfach('Bein heranziehen, ausatmen', 'Zurück, einatmen', { beinL: { fuss: [-0.14, 0.08, 0.34], zehen: 4, knie: [0, 0, 1] } }, T), [seit(1.25, 0.12, 0.15), kabel(['knoechelL', [1.25, 0.12, 0.15]])], 15, 'locker'));

  // ---------- Multipresse: Die Stange läuft senkrecht in zwei Schienen
  const schienen = (z) => [LANGHANTEL, ...[-0.6, 0.6].flatMap((x) => [{ typ: 'saeule', von: [x, 0.03, z], bis: [x, 2.15, z], radius: 0.018 }, { typ: 'saeule', von: [x, 0.03, z - 0.4], bis: [x, 0.03, z + 0.4], radius: 0.03 }]), { typ: 'saeule', von: [-0.6, 2.15, z], bis: [0.6, 2.15, z], radius: 0.025 }];
  const NACKEN = { bezug: 'rumpf', stange: [0.565, -0.125], breite: 0.38, griff: 'ober', knick: 15, ellbogen: [0.35, -1, -0.45] };
  const KT = { t: [2.2, 0.4, 1.6, 0.6], ruhe: 'Aufrecht stehen' };
  a('kniebeuge-an-der-multipresse', p(stehend(NACKEN, { becken: [0.915, 0.04], neigung: 3, bein: bein(0.2, 14, 0.3) }), einfach(...RUNTER, { becken: [0.48, -0.23], neigung: 30, kopf: -20 }, KT), schienen(-0.056), 70));
  a('geteilte-kniebeuge-an-der-multipresse', p(stehend(NACKEN, { becken: [0.85, 0.04], neigung: 3, beinL: { fuss: [0.1, 0, 0.42], zehen: 4 }, beinR: { fuss: [0.1, 0, -0.42], zehen: 0, kippe: 45 } }), einfach(...RUNTER, { becken: [0.5, 0.01], neigung: 6, beinR: { kippe: 62 } }, KT), schienen(-0.056), 65));
  a('wadenheben-an-der-multipresse', p(stehend(NACKEN, { becken: [0.965, 0.03], neigung: 3, bein: { fuss: [0.1, 0.05, 0.12], zehen: 4, kippe: -14, knie: [0.05, 0, 1] } }), einfach('Fersen hoch, ausatmen', 'Langsam runter, einatmen', { becken: [1.05, 0.03], bein: { kippe: 36 } }, { t: [1, 0.7, 1.6, 0.4], halt: 'Oben halten' }), [...schienen(-0.066), { typ: 'box', mitte: [0, 0.17], hoehe: 0.05, tiefe: 0.2, breite: 0.5 }], 65));
  const druck = (lage, oben, unten, breite, ellbogen) => ({ ...p({ ...lage, arm: { stange: oben, breite, griff: 'ober', ellbogen } }, einfach(...RUNTER, { arm: { stange: unten } }, { t: [2, 0.3, 1.4, 0.5], ruhe: 'Oben halten' }), [], 58) });
  a('bankdruecken-an-der-multipresse', { ...druck(AUF_BANK, [1.13, -0.26], [0.715, -0.26], 0.36, [1, -0.5, 0.45]), geraete: [...schienen(-0.26), BANK] });
  a('schraegbankdruecken-an-der-multipresse', { ...druck(AUF_SCHRAEG, [1.41, -0.25], [0.99, -0.25], 0.36, [1, -0.8, 0.2]), geraete: [...schienen(-0.25), SCHRAEGBANK] });
  a('schulterdruecken-an-der-multipresse', { ...druck({ becken: [0.545, 0], neigung: -4, ruecken: 0, kopf: 0, bein: { fuss: [0.18, 0, 0.48], zehen: 8, knie: [0.1, 1, 0.6] } }, [1.62, 0.17], [1.14, 0.17], 0.34, [0.6, -1, 0.1]), geraete: [...schienen(0.17), { typ: 'sitz', mitte: [0, 0], hoehe: 0.445, lehne: 94 }] });
  a('rudern-an-der-multipresse', p({ becken: [0.84, -0.2], neigung: 66, ruecken: 0, kopf: -10, bein: bein(0.13), arm: { stange: [0.46, 0.2], breite: 0.33, griff: 'ober', ellbogen: [0.5, 0.4, -1] } }, einfach(...ZUG, { arm: { stange: [0.79, 0.2] } }, RENDE), schienen(0.2), 62));
  a('gestrecktes-kreuzheben-an-der-multipresse', p(stehend(griffTief(0.27, 0.83, 0.15), { bein: bein(0.11, 4) }), einfach('Hüfte zurück, einatmen', 'Aufrichten, ausatmen', { becken: [0.9, -0.17], neigung: 82, kopf: -14, arm: { stange: [0.4, 0.15] } }, { t: [2.2, 0.3, 1.6, 0.6], ruhe: 'Aufrecht stehen' }), schienen(0.15), 75));
};
