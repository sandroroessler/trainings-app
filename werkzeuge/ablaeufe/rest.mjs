// Schlingentrainer, Klimmzugstange, Gymnastikball und weitere Kraftübungen
export default ({ a, ph, ueber, einfach, HOCH, RUNTER, ZUG, LANGHANTEL, bein, stehend, RUECKENLAGE, BANK, AUF_BANK, HAENGT, STANGE, HUEFTE, KNIET, griffTief, variante, abwechselnd }) => {
  const p = (start, phasen, geraete, blickwinkel = 50, griff = 'faust') => ({ griff, geraete, blickwinkel, start, phasen });
  const NEB = { ober: [0.16, -1, 0], unter: [0.1, -1, 0.06], flaeche: [-1, 0, 0] };
  const T = { t: [1.4, 0.4, 1.9, 0.3], halt: 'Kurz halten' };
  const RT = { t: [1.4, 0.6, 1.8, 0.4], halt: 'Schulterblätter zusammen' };
  const MATTE = (z) => ({ typ: 'matte', mitte: [0, z] });
  // Schlingen an der Stange oben, z = Ort der Stange
  const schlingen = (z, an = 'hand', x = 0.12) => [{ typ: 'klimmzugstange', hoehe: 2.3, z }, { typ: 'band', art: 'gurt', stuecke: [[`${an}L`, [x, 2.3, z]], [`${an}R`, [-x, 2.3, z]]] }, ...(an === 'hand' ? [{ typ: 'griffe' }] : [])];
  // Gerader Körper, Fersen am Boden, g = Neigung nach hinten in Grad
  const gerade = (g, fz) => { const w = (g * Math.PI) / 180; return { becken: [0.075 + 0.858 * Math.cos(w), fz - 0.858 * Math.sin(w)], neigung: -g, ruecken: 0, kopf: 6, bein: { knoechel: [0.1, 0.075, fz], zehen: 4, kippe: -Math.min(40, g), knie: [0, 1, 1] } }; };

  // ---------- Rudern mit dem eigenen Körper
  const RN = { finger: [0, 0.8, 0.6], flaeche: [-1, 0, 0], ellbogen: [0.4, -0.6, -0.8] };
  a('rudern-am-schlingentrainer', p({ ...gerade(42, 0.75), arm: { ober: [0, 0.55, 1], unter: [0, 0.6, 1], flaeche: [-1, 0, 0] } }, einfach(...ZUG, { ...gerade(22, 0.75), arm: { ober: [0.35, -0.75, -0.7], unter: [-0.05, 0.75, 0.75] } }, RT), schlingen(0.62), 65));
  const UNTER = (g, y, breite, griff) => ({ ...gerade(g, 0.9), arm: { stange: [y, -0.36], breite, griff, ellbogen: [0.7, -1, 0.3] } });
  const unterStange = (breite, griff, y = 1.0) => p(UNTER(77, y, breite, griff), einfach('Hochziehen, ausatmen', 'Ablassen, einatmen', gerade(57, 0.9), RT), [{ typ: 'klimmzugstange', hoehe: y, z: -0.36 }], 65);
  a('rudern-unter-der-stange', unterStange(0.38, 'ober', 0.97));
  a('rudern-haengend-griff-mittel', unterStange(0.26, 'ober'));
  a('rudern-am-schlingentrainer-fuesse-vorne', p({ ...gerade(77, 0.9), arm: { griffort: [0.2, 1.0, -0.42], finger: [0, 1, 0], flaeche: [-1, 0, 0], ellbogen: [0.5, -1, 0.3] } }, einfach('Hochziehen, ausatmen', 'Ablassen, einatmen', gerade(57, 0.9), RT), schlingen(-0.42, 'hand', 0.2), 65));

  // ---------- Schlingentrainer
  const GR = { finger: [0.1, -0.5, 1], flaeche: [0, -1, -0.5], ellbogen: [0.8, 0.2, -0.8] };
  a('liegestuetz-am-schlingentrainer', { ...variante('liegestuetz-erhoeht', { start: { arm: { griffort: [0.25, 0.5, 0.3], ...GR } }, geraete: schlingen(0.32, 'hand', 0.25) }), griff: 'faust' });
  a('ausrollen-am-schlingentrainer', p({ ...KNIET, becken: [0.505, 0.0], neigung: 20, bein: { knoechel: [0.09, 0.09, -0.518], zehen: 0, kippe: 155, knie: [0, -1, 0.5] }, arm: { griffort: [0.18, 0.62, 0.5], ...GR } }, einfach('Vorlehnen, einatmen', 'Zurückziehen, ausatmen', { becken: [0.415, 0.185], neigung: 52, arm: { griffort: [0.18, 0.78, 1.14], finger: [0.1, 0.1, 1], flaeche: [0, -1, 0.1] } }, { t: [2, 0.4, 1.8, 0.4] }), [...schlingen(0.55, 'hand', 0.18), MATTE(0.1)], 68));
  a('beine-anziehen-am-schlingentrainer', p({ ...variante('liegestuetz').start, becken: [0.5, -0.12], neigung: 82, bein: { knoechel: [0.09, 0.42, -0.97], zehen: 0, kippe: 95, knie: [0, -1, 0.1] } }, einfach('Knie anziehen, ausatmen', 'Strecken, einatmen', { becken: [0.6, -0.14], neigung: 90, ruecken: 14, bein: { knoechel: [0.09, 0.46, -0.42], kippe: 100, knie: [0.1, -1, 1] } }, T), schlingen(-0.75, 'knoechel', 0.1), 68, 'flach'));
  a('geteilte-kniebeuge-am-schlingentrainer', { ...variante('bulgarische-kniebeuge', { start: { armL: HUEFTE, armR: HUEFTE } }), griff: 'locker', geraete: [{ typ: 'klimmzugstange', hoehe: 2.3, z: -0.62 }, { typ: 'band', art: 'gurt', stuecke: [['knoechelR', [-0.1, 2.3, -0.62]]] }] });
  const RING = { griffort: [0.27, 1.2, 0], finger: [0, -0.3, 1], flaeche: [0, -1, -0.3], ellbogen: [0.35, 0, -1] };
  const DIP0 = { becken: [1.255, 0], neigung: 3, ruecken: 0, kopf: 0, bein: { ober: [0.03, -1, 0.1], unter: [0, -0.8, -0.8], zehen: 0, kippe: 60 }, arm: RING };
  a('dips-an-ringen', p(DIP0, einfach(...RUNTER, { becken: [1.03, -0.09], neigung: 16, kopf: -6 }, { t: [1.9, 0.3, 1.4, 0.5], ruhe: 'Oben halten' }), [{ typ: 'klimmzugstange', hoehe: 2.5, z: 0 }, { typ: 'band', art: 'gurt', stuecke: [['handL', [0.27, 2.5, 0]], ['handR', [-0.27, 2.5, 0]]] }, { typ: 'griffe' }], 48));

  // ---------- Klimmzüge
  const zug = (arme, oben, g = [STANGE]) => p({ ...HAENGT, ...arme }, einfach('Hochziehen, ausatmen', 'Ablassen, einatmen', oben, { t: [1.6, 0.4, 2.1, 0.5], halt: 'Oben halten', ruhe: 'Ausgestreckt hängen' }), g, 40);
  const OB = { becken: [1.665, -0.07], neigung: -15, kopf: -4 };
  a('klimmzug-im-kreuzgriff', zug({ armL: { stange: [2.32, 0], breite: 0.22, griff: 'ober', ellbogen: [0.7, -0.6, 0.6] }, armR: { stange: [2.32, 0], breite: 0.22, griff: 'unter', ellbogen: [0.4, -0.6, 1] } }, OB));
  a('klimmzug-mit-v-griff', zug({ becken: [1.09, 0], arm: { griffort: [0.06, 2.24, 0], finger: [0, 1, 0], flaeche: [-1, 0, 0], ellbogen: [0.5, -0.6, 1] } }, { becken: [1.58, -0.13], neigung: -24, kopf: -6 }, [STANGE, { typ: 'griffe' }, { typ: 'band', art: 'stange', stuecke: [['handL', [0, 2.33, 0]], ['handR', [0, 2.33, 0]]] }]));
  a('einarmiger-klimmzug', zug({ armL: { bezug: 'rumpf', ...NEB }, armR: { stange: [2.32, 0], breite: 0.08, griff: 'unter', ellbogen: [0.4, -0.6, 1] } }, { ...OB, becken: [1.64, -0.08] }));

  // ---------- Langhantel
  const SH = { t: [0.9, 0.6, 1.3, 0.4], halt: 'Oben halten' };
  a('schulterheben-mit-langhantel', p(stehend(griffTief(0.27, 0.83, 0.135), { schultern: 0 }), einfach('Schultern hoch, ausatmen', 'Senken, einatmen', { schultern: 0.03, arm: { stange: [0.862, 0.135] } }, SH), [LANGHANTEL], 45));
  a('schulterheben-stange-hinter-dem-koerper', p(stehend({ stange: [0.83, -0.16], breite: 0.27, griff: 'unter', ellbogen: [0.6, 0, -1] }, { schultern: 0 }), einfach('Schultern hoch, ausatmen', 'Senken, einatmen', { schultern: 0.03, arm: { stange: [0.862, -0.16] } }, SH), [LANGHANTEL], 130));
  a('ueberzug-mit-langhantel', p({ ...AUF_BANK, arm: { ober: [0.05, 1, 0.05], unter: [0, 1, -0.1], breite: 0.2, griff: 'ober', ellbogen: [0.4, 0, 1] } }, einfach('Hinter den Kopf senken, einatmen', 'Zurückziehen, ausatmen', { arm: { ober: [0.08, 0.35, -1], unter: [0, -0.1, -1] } }, { t: [2.1, 0.3, 1.6, 0.4] }), [LANGHANTEL, BANK], 65));
  const DIP = { becken: [0.68, -0.14], neigung: 26, kopf: -14 };
  const sprung = (start, unten, oben, g, w = 60, griff = 'locker') => p(start, [ph('In die Knie, einatmen', 0.8, unten), ph('Abspringen, ausatmen', 0.28, { bein: { kippe: 40 }, becken: [1.0, 0.03], ...oben, ...(oben.arm && { arm: { ober: [0.15, -0.6, 0.6], unter: [0, -0.1, 1], flaeche: [-1, 0, 0] } }) }, 'an'), ph('In der Luft', 0.22, { becken: [1.2, 0.03], bein: { fuss: [0.18, 0.2, 0.1], kippe: 45 }, ...oben }, 'aus'), ph('Landen', 0.26, { becken: [0.98, 0.03], bein: { kippe: 35 }, ...oben }, 'an'), ph('Weich abfedern', 0.4, { ...unten, ...(unten.arm && { arm: { ober: [0.2, -1, -0.2], unter: [0, -0.8, 0.5], flaeche: [-1, 0, 0] } }) }, 'aus'), ph('Aufrichten', 0.8)], g, w, griff);
  a('sprungkniebeuge', sprung(stehend(NEB, { bein: bein(0.18, 12) }), { ...DIP, arm: { ober: [0.2, -0.8, -1], unter: [0, -1, -0.4], flaeche: [-1, 0, 0] } }, { arm: { ober: [0.2, 0.6, 1], unter: [0, 0.8, 0.8], flaeche: [-1, 0, 0] } }));
  const NACKEN = { bezug: 'rumpf', stange: [0.565, -0.125], breite: 0.38, griff: 'ober', knick: 15, ellbogen: [0.35, -1, -0.45] };
  a('sprungkniebeuge-mit-langhantel', sprung(stehend(NACKEN, { becken: [0.927, 0.02], neigung: 5, bein: bein(0.18, 12) }), DIP, {}, [LANGHANTEL], 65, 'faust'));

  // ---------- Kurzhantel im Liegen auf der Seite: Kopf zeigt nach hinten, die rechte Seite ist oben
  const SEITE = { becken: [0.19, 0], neigung: -90, rolle: 90, ruecken: 0, kopf: 0, kopfseite: 0 };
  const LINKS_UNTEN = { bezug: 'rumpf', hand: [0.1, 0.8, 0.22], ellbogen: [-0.6, 0, 1], finger: [-0.2, 0.7, -0.6], flaeche: [-1, 0, 0] };
  const SB = { beinL: { bezug: 'rumpf', ober: [0, -1, 0.45], unter: [0, -1, -0.5], kippe: 20 }, beinR: { bezug: 'rumpf', ober: [0, -1, 0.35], unter: [0, -1, -0.4], kippe: 20 } };
  const seitlage = (armR, ziel, hin, her, g = { typ: 'kurzhantel', seite: 'R', laenge: 0.2, radius: 0.045 }) => p({ ...SEITE, ...SB, armL: LINKS_UNTEN, armR }, einfach(hin, her, ziel, T), [g, MATTE(-0.1)], 70);
  a('aussendrehen-im-liegen-mit-kurzhantel', seitlage({ bezug: 'rumpf', ober: [0.12, -1, 0.05], unter: [-0.75, 0, 0.75], flaeche: [-0.7, 0, -0.7] }, { armR: { unter: [0.65, 0, 0.8], flaeche: [-0.8, 0, 0.65] } }, 'Nach oben drehen, ausatmen', 'Senken, einatmen'));
  a('seitheben-im-liegen', seitlage({ bezug: 'rumpf', ober: [0.12, -1, 0.1], unter: [0.05, -1, 0.15], flaeche: [-1, 0, 0] }, { armR: { ober: [1, -0.35, 0.1], unter: [1, -0.3, 0.15], flaeche: [-0.3, -1, 0] } }, 'Heben, ausatmen', 'Senken, einatmen'));
  a('hintere-schulter-einarmig-im-liegen', seitlage({ bezug: 'rumpf', ober: [-0.3, 0, 1], unter: [-0.42, 0, 1], flaeche: [-1, 0, -0.4] }, { armR: { ober: [1, 0, 0.35], unter: [1, 0, 0.42], flaeche: [-0.4, 0, 1] } }, 'Heben, ausatmen', 'Senken, einatmen'));

  // ---------- Stütz
  a('seitstuetz', p({ becken: [0.385, -0.06], neigung: 76, rolle: -90, ruecken: 0, kopf: 0, beinL: { bezug: 'rumpf', ober: [0.0, -1, 0.02], unter: [0, -1, 0], kippe: 0 }, beinR: { bezug: 'rumpf', ober: [-0.12, -1, 0.02], unter: [-0.08, -1, 0], kippe: 0 }, armR: { ober: [1, 0, 0], unter: [1, 0, 0], flaeche: [0, 0, 1], bezug: 'rumpf' }, armL: { ober: [0, -1, 0], unter: [0.1, 0.02, 1], flaeche: [0, -1, 0] } }, [ph('Halten, einatmen', 2, { becken: [0.39, -0.06] }), ph('Halten, ausatmen', 2)], [MATTE(-0.1)], 55, 'locker'));
  const SENK = { t: [2, 0.3, 1.5, 0.4] };
  a('trizepsstrecken-mit-koerpergewicht', p({ ...variante('liegestuetz-erhoeht').start, arm: { stange: [0.86, 0.36], breite: 0.18, griff: 'ober', ellbogen: [0.3, -1, 0.3] }, becken: [0.77, -0.38], neigung: 38, bein: { fuss: [0.07, 0, -0.92], zehen: 0, kippe: 42, knie: [0, -1, 0.3] } }, einfach('Ellbogen beugen, einatmen', 'Strecken, ausatmen', { becken: [0.63, -0.27], neigung: 54 }, SENK), [{ typ: 'klimmzugstange', hoehe: 0.86, z: 0.36 }], 65));

  // ---------- Gymnastikball
  const BALL = (ort, radius = 0.3) => ({ typ: 'ball', radius, ort });
  const FLACHARM = { hand: [0.32, 0.05, -0.08], ellbogen: [0.4, 0.15, 0], finger: [0.05, -0.05, 1], flaeche: [0, -1, 0] };
  const OHR = { bezug: 'kopf', hand: [0.13, 0.76, -0.06], ellbogen: [1, 0.1, -0.1], finger: [-0.75, 0.5, -0.4], flaeche: [-0.6, 0, 0.8] };
  const liegt = (o) => ({ ...RUECKENLAGE, becken: [0.13, 0], kopf: 5, arm: FLACHARM, ...o });
  a('beinbeugen-auf-dem-gymnastikball', p(liegt({ becken: [0.32, 0.03], neigung: -112, kopf: 20, bein: { knoechel: [0.09, 0.62, 0.83], zehen: 0, kippe: -80, knie: [0, 1, 0.3] }, orte: { ball: [0, 0.27, 0.83] } }), einfach('Fersen heranziehen, ausatmen', 'Strecken, einatmen', { becken: [0.42, 0.07], neigung: -122, bein: { knoechel: [0.09, 0.62, 0.45], kippe: -50 }, orte: { ball: [0, 0.27, 0.56] } }, T), [BALL('ball', 0.27), MATTE(-0.1)], 72, 'flach'));
  a('hueftheben-auf-dem-gymnastikball', p(liegt({ bein: { knoechel: [0.09, 0.62, 0.62], zehen: 0, kippe: -60, knie: [0, 1, 0.3] } }), einfach(...HOCH, { becken: [0.36, 0.07], neigung: -116, kopf: 22, bein: { knoechel: [0.09, 0.62, 0.62] } }, { t: [1.4, 0.8, 1.8, 0.4], halt: 'Oben halten' }), [BALL([0, 0.27, 0.68], 0.27), MATTE(-0.1)], 72, 'flach'));
  a('crunch-beine-auf-dem-gymnastikball', p(liegt({ arm: OHR, bein: { ober: [0.05, 1, 0.25], unter: [0, 0.03, 1], zehen: 0, kippe: -60 } }), einfach(...HOCH, { ruecken: 38, kopf: 18 }, T), [BALL([0, 0.25, 0.42], 0.25), MATTE(-0.1)], 72, 'locker'));
  const AUFBALL = { becken: [0.56, 0.16], neigung: -78, ruecken: -14, kopf: 4, bein: { fuss: [0.18, 0, 0.6], zehen: 8, knie: [0.1, 1, 0.4] }, arm: OHR };
  const RUNDB = BALL([0, 0.25, 0.0], 0.25);
  a('crunch-auf-dem-gymnastikball', p(AUFBALL, einfach(...HOCH, { ruecken: 34, kopf: 16 }, T), [RUNDB], 68, 'locker'));
  a('crunch-mit-gewicht', p({ ...liegt({ bein: { fuss: [0.13, 0, 0.5], zehen: 4, knie: [0.02, 1, 0.3] } }), arm: { bezug: 'brust', griffort: [0.15, 0.36, 0.24], finger: [-0.2, 1, 0.1], flaeche: [-1, 0, 0], ellbogen: [1, -0.6, 0] } }, einfach(...HOCH, { ruecken: 38, kopf: 18 }, T), [{ typ: 'scheibe', radius: 0.14 }, MATTE(-0.1)], 72));
  const STUETZ = (o) => ({ ...variante('liegestuetz').start, ...o });
  const FUSSBALL = { knoechel: [0.08, 0.56, -0.95], zehen: 0, kippe: 105, knie: [0, -1, 0.1] };
  a('liegestuetz-fuesse-auf-dem-gymnastikball', p(STUETZ({ becken: [0.54, -0.115], neigung: 88, bein: FUSSBALL }), einfach('Brust senken, einatmen', 'Hochdrücken, ausatmen', { becken: [0.36, -0.13], neigung: 102 }, { t: [1.9, 0.3, 1.4, 0.4] }), [BALL([0, 0.24, -0.86], 0.24)], 68, 'flach'));
  a('beine-anziehen-auf-dem-gymnastikball', p(STUETZ({ becken: [0.54, -0.115], neigung: 88, bein: FUSSBALL, orte: { ball: [0, 0.24, -0.86] } }), einfach('Knie anziehen, ausatmen', 'Strecken, einatmen', { becken: [0.68, -0.12], neigung: 96, ruecken: 8, bein: { knoechel: [0.08, 0.57, -0.5], kippe: 100, knie: [0.05, -1, 1] }, orte: { ball: [0, 0.24, -0.47] } }, T), [BALL('ball', 0.24)], 68, 'flach'));
  a('beinbeuger-mit-rutschenden-fuessen', p(liegt({ becken: [0.17, 0], neigung: -95, bein: { knoechel: [0.1, 0.07, 0.84], zehen: 0, kippe: -50, knie: [0, 1, 0.3] } }), einfach('Fersen heranziehen, ausatmen', 'Strecken, einatmen', { becken: [0.37, 0.09], neigung: -117, kopf: 22, bein: { knoechel: [0.1, 0.07, 0.42], kippe: 0 } }, T), [MATTE(-0.1)], 72, 'flach'));

  // ---------- Weitere
  a('nacken-seitlich-anspannen', p(stehend(NEB, { armR: { bezug: 'kopf', hand: [0.115, 0.7, 0.03], ellbogen: [1, -0.6, 0.3], finger: [-0.15, 1, 0], flaeche: [-1, 0, 0] } }), [ph('Sanft gegen die Hand drücken', 1.2, { kopfseite: -3 }), ph('Halten, weiteratmen', 2.5, { kopfseite: -3 }), ph('Lösen', 1)], undefined, 15, 'locker'));
  a('nacken-vorne-und-hinten-anspannen', p(stehend({ bezug: 'kopf', hand: [0.06, 0.74, 0.17], ellbogen: [0.7, -1, 0.5], finger: [-0.3, 1, -0.1], flaeche: [0, 0, -1] }), [ph('Stirn sanft gegen die Hände drücken', 1.2, { kopf: 3 }), ph('Halten, weiteratmen', 2.5, { kopf: 3 }), ph('Lösen', 1)], undefined, 55, 'locker'));
  // Auf den Knien: Räder und Griff wandern mit den Händen
  a('bauchroller', p({ becken: [0.518, -0.42], neigung: 56, ruecken: 14, kopf: -6, bein: { knoechel: [0.09, 0.09, -0.878], zehen: 0, kippe: 155, knie: [0, -1, 0.5] }, arm: { stange: [0.11, 0.2], breite: 0.12, griff: 'ober', ellbogen: [0.4, 0, -1] } }, ueber('Ausrollen, einatmen', 'Zurückziehen, ausatmen', { becken: [0.452, -0.225], neigung: 70, ruecken: 7, arm: { stange: [0.11, 0.52] } }, { becken: [0.31, -0.085], neigung: 82, ruecken: 0, arm: { stange: [0.11, 0.9] } }, { t: [1, 1, 0.4, 0.9, 0.9, 0.4] }), [{ typ: 'langhantel', kurz: true }, MATTE(-0.3)], 65));
  // Seitlich auf der schrägen Bank: die linke Seite liegt auf, der rechte Arm hebt
  a('seitheben-einarmig-auf-der-schraegbank', p({ becken: [0.64, 0.06], neigung: -58, rolle: 90, ruecken: 0, kopf: 0, beinL: { fuss: [0.04, 0, 0.62], zehen: 0, kippe: 0, knie: [0, 1, 0.5] }, beinR: { fuss: [0.14, 0, 0.5], zehen: 0, kippe: 0, knie: [0, 1, 0.5] }, armL: { bezug: 'rumpf', hand: [-0.02, 0.62, 0.32], ellbogen: [0, -1, 0.6], finger: [-0.2, 0.7, 0.4], flaeche: [-1, 0, 0] }, armR: { bezug: 'rumpf', ober: [0.12, -1, 0.1], unter: [0.05, -1, 0.15], flaeche: [-1, 0, 0] } }, einfach('Heben, ausatmen', 'Senken, einatmen', { armR: { ober: [1, -0.35, 0.1], unter: [1, -0.3, 0.15], flaeche: [-0.3, -1, 0] } }, T), [{ typ: 'kurzhantel', seite: 'R', laenge: 0.2, radius: 0.045 }, { typ: 'bank', mitte: [0, 0.066], winkel: 30 }], 60));
  // Kettlebell kreist um den Kopf, die Hände bleiben zusammen
  const KREIS = (w) => { const x = 0.2 * Math.sin(w); const z = 0.02 + 0.24 * Math.cos(w); const y = 0.6 + 0.02 * (1 - Math.cos(w)); const c = Math.cos(w); const arm = (v) => ({ bezug: 'brust', griffort: [0.055 + v * x, y, z], finger: [-0.25, 0.55 + 0.35 * c, -0.4 + 0.6 * c], flaeche: [-1, 0, 0], ellbogen: [1, 0.2 - 0.6 * c, 0.5] }); return { armL: arm(1), armR: arm(-1) }; };
  a('kettlebell-um-den-kopf-kreisen', p(stehend({}, KREIS(0)), Array.from({ length: 8 }, (_, i) => ph(i < 4 ? 'Um den Kopf kreisen, einatmen' : 'Zurück nach vorne, ausatmen', 0.45, KREIS(((i + 1) * Math.PI) / 4), 'gleich')), [{ typ: 'kettlebell' }], 35));
};
