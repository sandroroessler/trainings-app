// Mobilität, Aufwärmen und Faszienrolle
export default ({ a, ph, alle, einfach, HOCH, RUNTER, bein, stehend, RUECKENLAGE, HUEFTE, VIER, BODEN, KNIET, LOCKER, NEUTRAL, variante, abwechselnd }) => {
  const p = (start, phasen, geraete, blickwinkel = 50, griff = 'locker') => ({ griff, blickwinkel, ...(geraete && { geraete }), start, phasen });
  const T = { t: [1.8, 0.8, 1.8, 0.4], halt: 'Kurz bleiben, weiteratmen' };
  const RUHIG = [1.8, 0.7, 1.7, 0.3];
  const MATTE = (z = 0) => ({ typ: 'matte', mitte: [0, z] });
  const STUHL = { typ: 'stuhl', mitte: [0, 0] };
  const andere = (s) => (s === 'L' ? 'R' : 'L');
  const vz = (s) => (s === 'L' ? 1 : -1);
  const kreis = (n, f, text = 'Ruhig kreisen, weiteratmen', t = 0.4) => Array.from({ length: n }, (_, i) => ph(text, t, f(((i + 1) * 2 * Math.PI) / n), 'gleich'));

  // Grundlagen
  const AUFSCHENKEL = { hand: [0.2, 0.7, 0.2], ellbogen: [0.7, 0, -1], finger: [-0.1, -0.2, 1], flaeche: [0, -1, 0] };
  const SITZT = { becken: [0.555, 0], neigung: 0, ruecken: 0, kopf: 0, bein: { fuss: [0.12, 0, 0.44], zehen: 4, knie: [0, 1, 0.6] }, arm: AUFSCHENKEL };
  const FLACHARM = { hand: [0.32, 0.05, -0.08], ellbogen: [0.4, 0.15, 0], finger: [0.05, -0.05, 1], flaeche: [0, -1, 0] };
  const LIEGT = { ...RUECKENLAGE, becken: [0.13, 0], kopf: 5, bein: { fuss: [0.13, 0, 0.5], zehen: 4, knie: [0.02, 1, 0.3] }, arm: FLACHARM };
  const BAUCH = { becken: [0.125, 0], neigung: 90, ruecken: 0, kopf: -4, bein: { ober: [0.05, -0.05, -1], unter: [0, -0.02, -1], zehen: 0, kippe: 150 } };
  const LANG = { becken: [0.115, 0], neigung: -2, ruecken: 0, kopf: 0, bein: { ober: [0.06, 0.02, 1], unter: [0, -0.06, 1], zehen: 4, kippe: -88 } };
  const SCHNEIDER = { becken: [0.125, 0], neigung: 0, ruecken: 4, kopf: 0, beinL: { ober: [0.8, 0.02, 0.6], unter: [-1, -0.06, -0.05], zehen: -60, kippe: -30 }, beinR: { ober: [0.75, 0.05, 0.95], unter: [-1, -0.1, -0.05], zehen: -60, kippe: -30 } };
  const FERSEN = { becken: [0.28, 0], neigung: 0, ruecken: 0, kopf: 0, bein: { ober: [0.12, -0.49, 0.87], unter: [0, 0.03, -1], zehen: 0, kippe: 155 } };
  const SEITE = { becken: [0.19, 0], neigung: -90, rolle: 90, ruecken: 0, kopf: 0, bein: { bezug: 'rumpf', ober: [0, -0.35, 1], unter: [0, -1, -0.3], kippe: 20 } };
  const OHR = { bezug: 'kopf', hand: [0.13, 0.76, -0.06], ellbogen: [1, 0.1, -0.1], finger: [-0.75, 0.5, -0.4], flaeche: [-0.6, 0, 0.8] };
  const GEKREUZT = { bezug: 'brust', hand: [-0.12, 0.42, 0.17], ellbogen: [0.7, -1, 0.3], finger: [-0.8, 0.5, 0], flaeche: [0, 0, -1] };
  const KREUZ = { armL: { ...GEKREUZT, hand: [-0.12, 0.45, 0.2] }, armR: GEKREUZT };
  const VORNE = { ober: [0.08, 0, 1], unter: [0, 0.02, 1], flaeche: [0, -1, 0] };
  const NEB = { ober: [0.16, -1, 0], unter: [0.1, -1, 0.06], flaeche: [-1, 0, 0] };
  const HALBKNIE = (z = 0.42) => ({ becken: [0.5, 0], neigung: 0, ruecken: 0, kopf: 0, beinL: { fuss: [0.1, 0, z], zehen: 4, knie: [0, 0.3, 1] }, beinR: { knoechel: [0.12, 0.09, -0.418], zehen: 0, kippe: 155, knie: [0, -0.5, 1] } });
  const HUND = { becken: [0.82, -0.17], neigung: 135, ruecken: 0, kopf: 10, bein: { fuss: [0.12, 0, -0.52], zehen: 0, kippe: 18, knie: [0, 0, 1] }, arm: { hand: [0.2, 0.05, 0.58], ellbogen: [1, 0.2, 0], finger: [0, 0, 1], flaeche: [0, -1, 0] } };
  // Wand vorne, die Hände liegen daran
  const WAND = { typ: 'wand', z: 0.62 };
  const ANWAND = { hand: [0.2, 1.3, 0.57], ellbogen: [0.7, -1, 0], finger: [0, 1, 0.1], flaeche: [0, 0, 1] };
  // Wand rechts, eine Hand hält sich daran
  const WANDRECHTS = { typ: 'wand', x: -0.62 };
  const HALT = { bezug: 'rumpf', hand: [0.57, 0.32, 0.12], ellbogen: [0.2, -1, -0.3], finger: [0, 1, 0.25], flaeche: [1, 0, 0] };

  // ---------- Nacken
  a('nacken-langsam-drehen', p(SITZT, abwechselnd('Kopf drehen, ausatmen', 'Zurück zur Mitte, einatmen', (s) => ({ kopfwende: vz(andere(s)) * 58 }), RUHIG), [STUHL], 25));
  a('nacken-seitlich-neigen', p(SITZT, abwechselnd('Ohr zur Schulter, ausatmen', 'Zurück zur Mitte, einatmen', (s) => ({ kopfseite: vz(s) * 34 }), RUHIG), [STUHL], 15));
  const KINN = (w) => ({ kopf: 34, kopfwende: w });
  a('halbkreis-mit-dem-kinn', p({ ...SITZT, kopf: 34 }, [ph('Kinn zur rechten Schulter rollen', 1.6, { kopf: 14, kopfwende: -48 }), ph('Über unten zurück', 1.4, KINN(0)), ph('Kinn zur linken Schulter rollen', 1.4, { kopf: 14, kopfwende: 48 }), ph('Über unten zurück', 1.6)], [STUHL], 25));
  a('kopf-heben-in-rueckenlage', p(LIEGT, einfach('Nicken und Kopf leicht heben', 'Langsam ablegen', { kopf: 24 }, { t: [1.4, 3, 1.4, 0.6], halt: 'Halten, weiteratmen' }), [MATTE(-0.1)], 72, 'flach'));

  // ---------- Schultern
  const SEITLICH = (w) => ({ armR: { ober: [0.42, Math.sin(w), Math.cos(w)], unter: [0.42, Math.sin(w), Math.cos(w)], finger: [0, Math.sin(w), Math.cos(w)], flaeche: [1, 0, 0], pol: [1, 0, 0] } });
  const RUND = [-45, 0, 45, 90, 125, 160, 200, 240];
  a('arm-gross-kreisen-an-der-wand', p(stehend(NEB, SEITLICH(-Math.PI / 2 + 0.1)), [...RUND, 269].map((g, i) => ph(i < 5 ? 'Nach oben führen, einatmen' : 'Nach hinten und unten, ausatmen', 0.7, SEITLICH((g * Math.PI) / 180), 'gleich')), [{ typ: 'wand', x: -0.47 }], 50, 'flach'));
  const EIN = (w, f) => ({ armR: { pol: [0, -Math.cos(w), Math.sin(w)], ober: [0.12, Math.sin(w), Math.cos(w)], unter: [0.05, Math.sin(w), Math.cos(w)], flaeche: f } });
  a('kontrollierter-schulterkreis', p(stehend(NEB, { armR: { pol: [0, 0, -1] } }), [ph('Arm nach vorne oben, einatmen', 1.3, EIN(0, [-1, 0, 0])), ph('Arm nach vorne oben, einatmen', 1.3, EIN(1.5, [-1, 0, 0])), ph('Hand drehen, nach hinten kreisen', 1.4, { armR: { ober: [0.8, 0.5, -0.45], unter: [0.7, 0.5, -0.5], flaeche: [0.4, -0.2, -1], pol: [0, 0.9, 0.5] } }), ph('Weiter nach unten, ausatmen', 1.3, { armR: { ober: [0.35, -1, -0.5], unter: [0.3, -1, -0.5], flaeche: [0.6, 0, -1], pol: [1, 0, -0.3] } }), ph('Zurück über hinten', 1.4, { armR: { ober: [0.8, 0.5, -0.45], unter: [0.7, 0.5, -0.5], flaeche: [0.4, -0.2, -1], pol: [0, 0.9, 0.5] } }), ph('Hand zurückdrehen', 1.3, EIN(1.5, [-1, 0, 0])), ph('Nach vorne senken', 1.2, EIN(0, [-1, 0, 0])), ph('Arm ablegen, ausatmen', 1.2)], undefined, -50));
  const VORARM = (x) => ({ bezug: 'rumpf', ober: [x, 0, 1], unter: [x, 0, 1], flaeche: [-1, 0, 0] });
  const SEITBEREIT = { ...SEITE, armL: VORARM(-0.12), armR: VORARM(-0.05) };
  a('schulter-oeffnen-in-seitenlage', p(SEITBEREIT, [ph('Arm im Bogen über den Kopf, einatmen', 1.6, { armR: { ober: [0.25, 1, 0.35], unter: [0.25, 1, 0.3], flaeche: [-0.6, 0, 1] } }, 'an'), ph('Nach hinten öffnen, ausatmen', 1.5, { wende: -30, armR: { ober: [1, 0.25, -0.25], unter: [1, 0.25, -0.3], flaeche: [0, 0.2, 1] } }, 'aus'), ph('Kurz bleiben', 0.8, { wende: -30, armR: { ober: [1, 0.25, -0.25], unter: [1, 0.25, -0.3], flaeche: [0, 0.2, 1] } }), ph('Im Bogen zurück', 1.4, { armR: { ober: [0.25, 1, 0.35], unter: [0.25, 1, 0.3], flaeche: [-0.6, 0, 1] } }, 'an'), ph('Im Bogen zurück', 1.4, {}, 'aus')], [MATTE(-0.1)], 60));
  a('oberkoerper-drehen-in-seitenlage', p(SEITBEREIT, einfach('Arm öffnen und nachschauen, ausatmen', 'Zurück, einatmen', { wende: -55, kopfwende: -30, armR: { bezug: 'brust', ober: [1, 0, -0.05], unter: [1, 0, -0.05], flaeche: [0, 0, 1] } }, { t: [2.2, 1, 2, 0.4], halt: 'Kurz bleiben' }), [MATTE(-0.1)], 60));
  const YTW = [['Y: schräg nach oben heben', { ober: [0.6, 0.16, 1], unter: [0.55, 0.2, 1], flaeche: [-1, 0, 0.5] }], ['T: seitlich heben', { ober: [1, 0.16, 0.05], unter: [1, 0.2, 0.05], flaeche: [0, -1, 0] }], ['W: Ellbogen gebeugt heben', { ober: [1, 0.2, -0.5], unter: [0.35, 0.18, 1], flaeche: [0, -1, 0] }]];
  a('arme-heben-in-bauchlage-y-t-w', p({ ...BAUCH, arm: { ober: [0.6, -0.12, 1], unter: [0.55, -0.02, 1], flaeche: [0, -1, 0] } }, YTW.flatMap(([t, arm]) => [ph(t, 1.2, { arm }), ph('Kurz halten', 0.8, { arm }), ph('Ablegen', 1.1, { arm: { ...arm, ober: [arm.ober[0], -0.12, arm.ober[2]], unter: [arm.unter[0], -0.02, arm.unter[2]] } })]), [MATTE(0.1)], 55, 'flach'));
  const STAB = (g) => { const w = (g * Math.PI) / 180; return { arm: { griffort: [0.52, 1.47 + 0.53 * Math.sin(w), 0.53 * Math.cos(w)], finger: [0.15, Math.sin(w), Math.cos(w)], flaeche: [0, -Math.cos(w), Math.sin(w)], ellbogen: [1, -0.2, 0] } }; };
  a('stab-ueber-den-kopf-fuehren', p(stehend(STAB(-62).arm), [...[-15, 30, 75, 115, 145].map((g, i) => ph(i < 3 ? 'Über den Kopf führen, einatmen' : 'So weit es schmerzfrei geht', 0.75, STAB(g), 'gleich')), ph('Kurz bleiben', 0.6, STAB(145)), ...[115, 75, 30, -15, -62].map((g) => ph('Zurück, ausatmen', 0.75, STAB(g), 'gleich'))], [{ typ: 'stab', laenge: 1.5 }], 45, 'faust'));
  const DREHT = (y, z) => ({ armL: { ober: [1, -0.05, 0], unter: [0, y, z], finger: [0, y, z], flaeche: [0, -z, y] } });
  a('schulter-nach-innen-und-aussen-drehen-im-liegen', p({ ...LIEGT, ...DREHT(1, 0.05) }, [ph('Unterarm nach vorne drehen', 1.6, DREHT(0.35, 0.9)), ph('Kurz bleiben', 0.5, DREHT(0.35, 0.9)), ph('Unterarm nach hinten drehen', 2.6, DREHT(0.12, -1)), ph('Kurz bleiben', 0.5, DREHT(0.12, -1)), ph('Zurück zur Mitte', 1.4)], [MATTE(-0.1)], 40));
  const RUECKENHAND = (y) => ({ bezug: 'rumpf', hand: [0.05, y, -0.18], ellbogen: [1, -0.2, -0.5], finger: [-0.7, 0.7, 0], flaeche: [0, 0, -1] });
  a('hand-am-ruecken-hochfuehren', p(stehend(NEB, { armR: RUECKENHAND(0.12) }), einfach('Hand hochschieben, ausatmen', 'Langsam zurück, einatmen', { armR: RUECKENHAND(0.3) }, T), undefined, -140));
  a('unterarme-an-der-wand-hochschieben', p(stehend({ ober: [0.05, -0.25, 1], unter: [0, 1, 0.04], ...NEUTRAL }), einfach('Unterarme hochschieben, ausatmen', 'Langsam zurück, einatmen', { becken: [0.925, 0.05], neigung: 5, arm: { ober: [0.15, 0.8, 0.75], unter: [0.05, 1, 0.1] } }, T), [{ typ: 'wand', z: 0.42 }], 115));
  a('wandengel', p(stehend({ ober: [1, -0.25, -0.05], unter: [0.12, 1, -0.05], flaeche: [0, 0, 1] }, { becken: [0.89, 0], bein: bein(0.12, 6, 0.3) }), einfach('Arme hochschieben, ausatmen', 'Runter, einatmen', { arm: { ober: [0.55, 1, -0.04], unter: [0.1, 1, -0.03] } }, T), [{ typ: 'wand', z: -0.15 }], 35, 'flach'));

  // ---------- Brustwirbelsäule
  a('arm-unter-dem-koerper-durchfuehren', p(VIER, einfach('Arm durchschieben, ausatmen', 'Zurück, einatmen', { neigung: 94, wende: 42, kopfwende: 20, armR: { hand: [-0.38, 0.07, 0.2], ellbogen: [0.3, 1, 0.3], finger: [-1, 0, 0.1], flaeche: [0, 1, 0] } }, T), BODEN, 40, 'flach'));
  const VIERDREH = { ...VIER, armR: OHR };
  a('brustwirbel-drehen', p({ ...VIERDREH, wende: 28 }, einfach('Ellbogen nach oben, ausatmen', 'Ellbogen zum anderen Arm, einatmen', { wende: -48, kopfwende: -20 }, T), BODEN, -50, 'flach'));
  a('oberkoerper-drehen-im-fersensitz', p({ ...FERSEN, neigung: 76, wende: 12, armL: { ober: [0.05, -1, 0.05], unter: [-0.25, 0.02, 1], flaeche: [0, -1, 0] }, armR: OHR }, einfach('Ellbogen zur Decke, ausatmen', 'Zurück, einatmen', { wende: -42, kopfwende: -20, neigung: 68 }, T), [MATTE(0.2)], -50, 'flach'));
  a('brustwirbelsaeule-strecken-am-stuhl', p({ ...KNIET, becken: [0.5, -0.1], neigung: 74, ruecken: 0, kopf: 0, bein: { knoechel: [0.1, 0.09, -0.52], zehen: 0, kippe: 155, knie: [0, -0.5, 1] }, arm: { ober: [0.02, -0.5, 0.87], unter: [-0.25, 1, 0.15], ...NEUTRAL } }, einfach('Hüfte zurück, Brust sinken lassen', 'Lösen', { becken: [0.47, -0.19], neigung: 97, ruecken: -10, kopf: 6, arm: { ober: [0.02, 0.4, 0.9], unter: [-0.25, 1, -0.1] } }, { t: [2.2, 3, 2, 0.4], halt: 'Zwei Atemzüge bleiben' }), [{ typ: 'stuhl', mitte: [0, 0.72], lehne: false }, MATTE(-0.2)], 70));
  a('oberkoerper-drehen-im-sitzen', p({ ...SITZT, ...KREUZ, arm: undefined }, abwechselnd('Drehen, ausatmen', 'Zurück, einatmen', (s) => ({ wende: vz(andere(s)) * 42 }), RUHIG), [STUHL], 25));
  delete alle['oberkoerper-drehen-im-sitzen'].start.arm;
  a('rumpfdrehen', p({ ...stehend(NEB), ...KREUZ }, abwechselnd('Locker drehen, ausatmen', 'Zur Mitte', (s) => ({ drehung: vz(s) * 14, wende: vz(s) * 38, [`bein${andere(s)}`]: { kippe: 16 } }), [0.9, 0.1, 0.8, 0.05]), undefined, 25));
  const ROLLHOCH = { becken: [0.13, 0], neigung: -74, ruecken: 8, kopf: 12, bein: { fuss: [0.13, 0, 0.5], zehen: 4, knie: [0.02, 1, 0.3] }, arm: OHR };
  a('oberkoerper-strecken-ueber-der-rolle', p(ROLLHOCH, einfach('Über die Rolle strecken, einatmen', 'Zurück, ausatmen', { neigung: -78, ruecken: -20, kopf: 2 }, T), [{ typ: 'rolle', ort: [0, 0.075, -0.4] }, MATTE(-0.1)], 72));
  a('seitbeugen-im-sitzen-am-boden', p({ ...SCHNEIDER, arm: { hand: [0.36, 0.2, 0.22], ellbogen: [0.6, 0, -1], finger: [0.2, -0.3, 1], flaeche: [0, -1, 0] } }, abwechselnd('Zur Seite neigen, ausatmen', 'Zurück, einatmen', (s) => ({ beuge: vz(s) * 26, [`arm${s}`]: { hand: [0.52, 0.05, 0.02], ellbogen: [0.4, 0, -1], finger: [0.6, 0, 0.8], flaeche: [0, -1, 0] }, [`arm${andere(s)}`]: { ober: [-0.05, 1, 0], unter: [-0.6, 1, 0.02], flaeche: [-1, -0.6, 0] } }), RUHIG), [MATTE(0.1)], 15));

  // ---------- Hände und Unterarme
  const AUFLEGEN = (y) => ({ hand: [0.15, 0.7, 0.42], ellbogen: [0.4, -0.2, -1], finger: [0, y, 0.7], flaeche: [0, -0.7, y] });
  a('handgelenk-beugen-und-strecken', p({ ...SITZT, neigung: 14, kopf: 8, armR: AUFLEGEN(0) }, [ph('Hand hochziehen', 1.3, { armR: AUFLEGEN(0.75) }), ph('Kurz bleiben', 0.4, { armR: AUFLEGEN(0.75) }), ph('Hand sinken lassen', 2, { armR: AUFLEGEN(-0.9) }), ph('Kurz bleiben', 0.4, { armR: AUFLEGEN(-0.9) }), ph('Zurück zur Mitte', 1)], [STUHL], -60));
  const WIEGEN = (z, y = 0.5) => ({ becken: [y, z], bein: { knoechel: [0.115, 0.09, -0.715], kippe: 155, knie: [0, -0.5, 1] } });
  const VIERFEST = { ...VIER, bein: { knoechel: [0.115, 0.09, -0.715], zehen: 0, kippe: 155, knie: [0, -0.5, 1] } };
  const wiege = (arm, vor, hin, her) => p({ ...VIERFEST, arm: { ...VIER.arm, ...arm } }, einfach(hin, her, WIEGEN(vor, 0.485), T), BODEN, 65, 'flach');
  a('handgelenke-auf-dem-handruecken', wiege({ finger: [0.1, 0, -1], flaeche: [0, 1, 0] }, -0.36, 'Leicht nach hinten wiegen', 'Zurück'));
  a('finger-zu-dir-wiegen', wiege({ finger: [0.15, 0, -1], flaeche: [0, -1, 0] }, -0.38, 'Nach hinten wiegen, ausatmen', 'Zurück, einatmen'));
  a('handgelenke-stuetz', wiege({}, -0.2, 'Gewicht nach vorne schieben', 'Zurück'));
  const DREHARM = (f) => ({ armR: { ober: [0.08, -1, 0.05], unter: [0, 0.02, 1], flaeche: f } });
  a('unterarm-drehen', p(stehend(NEB, DREHARM([-1, 0, 0])), [ph('Handfläche nach oben drehen', 1.3, DREHARM([-0.1, 1, 0])), ph('Kurz bleiben', 0.4, DREHARM([-0.1, 1, 0])), ph('Nach unten drehen', 1.2, DREHARM([-1, 0, 0]), 'an'), ph('Nach unten drehen', 1.2, DREHARM([-0.1, -1, 0]), 'aus'), ph('Kurz bleiben', 0.4, DREHARM([-0.1, -1, 0])), ph('Zurück zur Mitte', 1.1)], undefined, -35));
  const HAND = (w) => ({ arm: { ober: [0.12, -1, 0.3], unter: [-0.12, 0.25, 1], finger: [0.55 * Math.cos(w), 0.2 + 0.55 * Math.sin(w), 1], flaeche: [0, -1, 0.2] } });
  a('handgelenke-kreisen', p(stehend(HAND(0).arm), kreis(8, HAND, 'Ruhig kreisen, weiteratmen', 0.35), undefined, 35, 'faust'));

  // ---------- Hüfte
  const HINTEN = { hand: [0.26, 0.05, -0.36], ellbogen: [0.4, 0, -1], finger: [0.3, 0, -1], flaeche: [0, -1, 0] };
  const F90 = { fuss: [0.3, 0, 0.42], zehen: 10, knie: [0, 1, 0.1] };
  const KIPP = (s) => ({ [`bein${s}`]: { knie: [1, 0.12, 0.1], zehen: 60 }, [`bein${andere(s)}`]: { knie: [-1, 0.3, 0.1], zehen: -45 } });
  a('huefte-drehen-im-sitzen-90-zu-90', p({ becken: [0.115, 0], neigung: -24, ruecken: 8, kopf: 10, bein: F90, arm: HINTEN }, abwechselnd('Knie zur Seite legen, ausatmen', 'Knie heben, einatmen', KIPP, RUHIG), [MATTE(0.1)], 30, 'flach'));
  const HK = (o, u = [0, -1, 0.05]) => ({ beinL: { ober: o, unter: u, zehen: 4, kippe: 10 } });
  a('kontrollierter-hueftkreis', p(stehend(HUEFTE, { armR: HALT, bein: bein(0.09, 4) }), [ph('Knie nach vorne heben', 1.3, HK([0.08, 0.02, 1])), ph('Nach aussen führen', 1.4, HK([1, -0.1, 0.25])), ph('Nach hinten führen', 1.3, HK([0.55, -0.75, -0.4], [0, -0.7, -0.8])), ph('Zurück nach aussen', 1.3, HK([1, -0.1, 0.25])), ph('Zurück nach vorne', 1.4, HK([0.08, 0.02, 1])), ph('Absetzen', 1.2)], [WANDRECHTS], 35));
  a('hueftkreisen', p(stehend(HUEFTE, { armR: HALT, bein: bein(0.09, 4), ...HK([0.08, -0.05, 1]) }), [ph('Knie nach aussen öffnen', 0.7, HK([1, -0.15, 0.3]), 'gleich'), ph('Nach unten kreisen', 0.7, HK([0.5, -1, -0.05], [0, -0.75, -0.7]), 'gleich'), ph('Nach unten kreisen', 0.5, HK([0.1, -0.9, 0.35], [0, -0.8, -0.6]), 'gleich'), ph('Knie wieder nach vorne', 0.6, {}, 'gleich')], [WANDRECHTS], 35));
  const PENDEL = stehend(HUEFTE, { armR: HALT, beinR: bein(0.09, 4), beinL: { ober: [0.02, -1, -0.45], unter: [0, -1, -0.7], zehen: 0, kippe: 40 } });
  a('beinpendel-vor', p(PENDEL, [ph('Nach vorne schwingen', 0.75, { beinL: { ober: [0.02, -0.75, 0.85], unter: [0, -0.8, 0.75], kippe: -35 } }), ph('Nach hinten schwingen', 0.8)], [WANDRECHTS], 55));
  a('beinpendel-seite', p(stehend(ANWAND, { becken: [0.925, 0], neigung: 5, beinR: bein(0.09, 4), beinL: { ober: [0.6, -1, 0.05], unter: [0.55, -1, 0.05], zehen: 0, kippe: 0 } }), [ph('Vor dem Körper zur Mitte schwingen', 0.8, { beinL: { ober: [-0.4, -1, 0.3], unter: [-0.4, -1, 0.28] } }), ph('Zur Seite schwingen', 0.8)], [WAND], 155, 'flach'));
  a('hocke-mit-armheben', p({ becken: [0.35, -0.15], neigung: 44, ruecken: 4, kopf: -10, bein: bein(0.27, 26), arm: { hand: [0.2, 0.17, 0.3], ellbogen: [1, 0, -0.3], finger: [0, -1, 0.3], flaeche: [0.8, 0, 0] } }, abwechselnd('Arm zur Decke, einatmen', 'Zurück, ausatmen', (s) => ({ wende: vz(s) * 40, kopfwende: vz(s) * 28, [`arm${s}`]: { ober: [0.5, 1, 0], unter: [0.35, 1, 0], flaeche: [0, 0, 1] } }), RUHIG), undefined, 40));
  a('frosch-vor-und-zurueck', p({ ...VIER, becken: [0.41, -0.3], neigung: 74, bein: { knoechel: [0.4, 0.09, -0.7], zehen: 35, kippe: 155, knie: [0.6, -0.6, 1] } }, einfach('Hüfte nach hinten, ausatmen', 'Nach vorne, einatmen', { becken: [0.33, -0.42], neigung: 80 }, T), BODEN, 130, 'flach'));
  a('innenseite-wiegen-mit-gestrecktem-bein', p({ ...VIERFEST, beinL: { fuss: [0.82, 0, -0.26], zehen: 15, kippe: 0, knie: [0.1, 1, 0.6] } }, einfach('Hüfte nach hinten, ausatmen', 'Zurück, einatmen', { becken: [0.49, -0.38], neigung: 84 }, T), BODEN, 40, 'flach'));
  a('hueftbeuger-im-halbkniestand-wiegen', p({ ...HALBKNIE(0.46), arm: HUEFTE }, einfach('Becken nach vorne, ausatmen', 'Zurück, einatmen', { becken: [0.45, 0.14] }, T), [MATTE(-0.1)], 70));
  a('knie-ueber-die-zehen-schieben-im-halbkniestand', p({ ...HALBKNIE(0.32), arm: HUEFTE }, einfach('Knie über die Zehen, ausatmen', 'Zurück, einatmen', { becken: [0.47, 0.13], neigung: 14 }, T), [MATTE(-0.1)], 70));
  a('knie-nach-innen-sinken-lassen', p({ ...LIEGT, bein: { fuss: [0.27, 0, 0.45], zehen: 6, knie: [0, 1, 0.2] } }, abwechselnd('Knie nach innen, ausatmen', 'Zurück, einatmen', (s) => ({ [`bein${s}`]: { knie: [-1, 0.5, 0.2] } }), RUHIG), [MATTE(-0.1)], 35, 'flach'));
  a('beide-knie-zur-seite-legen', p({ ...LIEGT, arm: { ober: [1, -0.12, 0.05], unter: [1, -0.02, 0.05], flaeche: [0, -1, 0] }, bein: { fuss: [0.07, 0, 0.45], zehen: 2, knie: [0, 1, 0.2] } }, abwechselnd('Knie zur Seite, ausatmen', 'Zur Mitte, einatmen', (s) => ({ becken: [0.15, 0], rolle: vz(s) * 32, wende: vz(s) * -30, [`bein${s}`]: { knie: [1, 0.3, 0.2] }, [`bein${andere(s)}`]: { knie: [-1, 0.45, 0.2] } }), RUHIG), [MATTE(-0.1)], 35, 'flach'));
  a('taubenstellung-wiegen', p({ becken: [0.19, 0], neigung: 44, ruecken: 0, kopf: -18, beinL: { ober: [0.5, -0.22, 0.85], unter: [-1, -0.04, 0.12], zehen: -70, kippe: 0 }, beinR: { ober: [0.03, -0.24, -1], unter: [0, -0.02, -1], zehen: 0, kippe: 150 }, arm: { hand: [0.22, 0.05, 0.52], ellbogen: [0.6, 0, -1], finger: [0, 0, 1], flaeche: [0, -1, 0] } }, einfach('Nach vorne wiegen, ausatmen', 'Zurück, einatmen', { neigung: 62, kopf: -10 }, T), [MATTE(-0.1)], 55, 'flach'));
  const BREIT = (tief, o = {}) => p({ becken: [0, 0.8, 0], neigung: 6, ruecken: 0, kopf: 0, bein: { fuss: [0.52, 0, 0.1], zehen: 14, knie: [0.3, 0, 1] }, arm: { ...VORNE, ober: [0.08, -0.25, 1] } }, abwechselnd('Zur Seite senken, einatmen', 'Hoch, ausatmen', (s) => ({ becken: [vz(s) * 0.3, tief, -0.16], neigung: 36, kopf: -20, arm: VORNE, ...o }), [1.7, 0.4, 1.5, 0.3]), undefined, 25);
  a('ausfallschritt-seite', BREIT(0.52));
  a('kosakenkniebeuge-ohne-gewicht', BREIT(0.4));
  const UMFASST = { armL: { hand: [0.17, 0.42, -0.1], ellbogen: [1, 0.3, 0], finger: [-0.6, 0.3, 0.5], flaeche: [-0.5, 0, -1] }, armR: { hand: [-0.02, 0.42, -0.1], ellbogen: [1, 0.3, 0], finger: [-0.6, 0.3, 0.5], flaeche: [-0.5, 0, -1] } };
  a('knie-zur-brust-und-strecken', p({ ...LIEGT, kopf: 12, ...UMFASST, arm: undefined, beinL: { ober: [0.03, 1, -0.15], unter: [0, 0.05, 1], zehen: 0, kippe: -60 } }, einfach('Knie strecken, ausatmen', 'Beugen, einatmen', { beinL: { ober: [0.03, 1, -0.15], unter: [0, 1, 0.28], kippe: -150 } }, T), [MATTE(-0.1)], 72));
  delete alle['knie-zur-brust-und-strecken'].start.arm;
  a('becken-kippen-im-vierfuessler', p(VIER, [ph('Becken nach hinten kippen, ausatmen', 1.5, { neigung: 74, ruecken: 20 }), ph('Kurz halten', 0.4, { neigung: 74, ruecken: 20 }), ph('Leichtes Hohlkreuz, einatmen', 2, { neigung: 92, ruecken: -17, kopf: 0 }), ph('Kurz halten', 0.4, { neigung: 92, ruecken: -17, kopf: 0 }), ph('Zurück zur Mitte', 1)], BODEN, 75, 'flach'));

  // ---------- Knie und Füsse
  const KNIEHAND = (w) => ({ becken: [0.045 * Math.cos(w), 0.79 + 0.02 * Math.sin(w), -0.17 + 0.04 * Math.sin(w)] });
  a('knie-kreisen-im-stehen', p({ ...KNIEHAND(0), neigung: 50, ruecken: 0, kopf: -20, bein: bein(0.06, 2), arm: { hand: [0.12, 0.6, 0.13], ellbogen: [1, 0, -0.4], finger: [0, -0.8, 0.5], flaeche: [0, -0.3, -1] } }, kreis(8, KNIEHAND, 'Kleine Kreise, weiteratmen', 0.45), undefined, 40));
  a('ferse-zum-gesaess-gleiten', p({ ...LIEGT, bein: { knoechel: [0.1, 0.075, 0.86], zehen: 4, kippe: -80, knie: [0, 1, 0.2] } }, abwechselnd('Ferse heranziehen, ausatmen', 'Strecken, einatmen', (s) => ({ [`bein${s}`]: { knoechel: [0.1, 0.085, 0.33], kippe: -5 } }), RUHIG), [MATTE(0)], 72, 'flach'));
  a('knie-ganz-strecken-im-sitzen', p({ ...LANG, neigung: -12, arm: HINTEN, beinR: { fuss: [0.12, 0, 0.45], kippe: 0, knie: [0, 1, 0.3], zehen: 4 }, beinL: { ober: [0.06, 0.13, 1], unter: [0, -0.2, 1] } }, einfach('Kniekehle nach unten drücken', 'Lösen', { beinL: { ober: [0.06, 0.01, 1], unter: [0, 0.07, 1], kippe: -98 } }, { t: [1.2, 5, 1.2, 0.6], halt: 'Halten, weiteratmen' }), [{ typ: 'rolle', ort: [0.1, 0.035, 0.44], radius: 0.035, laenge: 0.2 }, MATTE(0.35)], 62, 'flach'));
  a('unterschenkel-drehen-im-sitzen', p(SITZT, [ph('Zehen nach aussen drehen', 1.4, { beinL: { zehen: 34 } }), ph('Kurz bleiben', 0.4, { beinL: { zehen: 34 } }), ph('Zehen nach innen drehen', 2, { beinL: { zehen: -20 } }), ph('Kurz bleiben', 0.4, { beinL: { zehen: -20 } }), ph('Zurück zur Mitte', 1)], [STUHL], 40));
  a('beinbeugen-im-stehen', p(stehend(ANWAND, { becken: [0.92, 0], neigung: 6, bein: bein(0.09, 4) }), abwechselnd('Ferse zum Gesäss, ausatmen', 'Senken, einatmen', (s) => ({ [`bein${s}`]: { ober: [0.03, -1, 0], unter: [0, 0.12, -1], zehen: 0, kippe: 95 } })), [WAND], 110, 'flach'));
  a('kleine-kniebeuge-an-der-wand', p(stehend(NEB, { becken: [0.87, 0], bein: bein(0.13, 6, 0.38) }), einfach('Runtergleiten, einatmen', 'Hochschieben, ausatmen', { becken: [0.68, 0] }, T), [{ typ: 'wand', z: -0.15 }], 60));
  const FUSS = (z, k) => ({ beinL: { ober: [0.03, 0.06, 1], unter: [0, -0.3, 1], zehen: z, kippe: k } });
  a('fuss-kreisen-im-sitzen', p({ ...SITZT, ...FUSS(28, -45) }, kreis(8, (w) => FUSS(4 + 24 * Math.cos(w), -45 + 26 * Math.sin(w)), 'Grosse Kreise, weiteratmen', 0.45), [STUHL], 40));
  a('alphabet-mit-dem-fuss', p({ ...SITZT, ...FUSS(-14, -22) }, [[0, -68], [22, -22], [12, -46], [-6, -46], [20, -68], [20, -22]].map(([z, k]) => ph('Buchstaben in die Luft schreiben', 0.6, FUSS(z, k))).concat(ph('Nächster Buchstabe', 0.6)), [STUHL], 40));
  a('fersen-zehen', p(stehend(NEB, { armR: { ...HALT, bezug: undefined, hand: [0.57, 1.25, 0.12] }, bein: bein(0.11, 4) }), [ph('Auf die Zehenspitzen', 1, { becken: [1.0, 0.05], bein: { kippe: 38 } }), ph('Kurz halten', 0.4, { becken: [1.0, 0.05], bein: { kippe: 38 } }), ph('Langsam zurück', 1), ph('Zehen anheben', 0.8, { becken: [0.925, -0.03], neigung: 5, bein: { fuss: [0.11, 0.06, 0.11], kippe: -20 } }), ph('Kurz halten', 0.4, { becken: [0.925, -0.03], neigung: 5, bein: { fuss: [0.11, 0.06, 0.11], kippe: -20 } }), ph('Zehen senken', 0.8)], [WANDRECHTS], 55));
  a('knie-zur-wand', p({ becken: [0.84, -0.1], neigung: 6, ruecken: 0, kopf: 0, beinL: { fuss: [0.1, 0, 0.36], zehen: 2, knie: [0, 0, 1] }, beinR: { fuss: [0.1, 0, -0.3], zehen: 4, kippe: 12 }, arm: { ...ANWAND, hand: [0.2, 1.25, 0.47] } }, einfach('Knie zur Wand, ausatmen', 'Zurück, einatmen', { becken: [0.74, 0.03], beinR: { kippe: 32 } }, T), [{ typ: 'wand', z: 0.52 }], 110, 'flach'));

  // ---------- Ganzer Körper
  a('waden-wechseln-im-herabschauenden-hund', p(HUND, abwechselnd('Ferse Richtung Boden, ausatmen', 'Wechseln, einatmen', (s) => ({ becken: [0.81, -0.17], [`bein${s}`]: { kippe: 4 }, [`bein${andere(s)}`]: { kippe: 44 } }), [1.2, 0.5, 0.9, 0.1]), BODEN, 70, 'flach'));
  a('vom-vierfuessler-in-den-hund', p({ ...VIER, arm: { ...VIER.arm, hand: [0.2, 0.05, 0.3] }, becken: [0.5, -0.2], bein: { fuss: [0.12, 0, -0.52], zehen: 0, kippe: 75, knie: [0, -0.6, 1] } }, einfach('Hüfte nach oben schieben, ausatmen', 'Zurück, einatmen', { becken: [0.84, -0.27], neigung: 137, kopf: 10, bein: { kippe: 20 } }, T), BODEN, 70, 'flach'));
  a('fersensitz-mit-aufgestellten-zehen', p({ ...KNIET, becken: [0.53, 0], neigung: 4, kopf: 0, bein: { fuss: [0.1, 0, -0.36], zehen: 0, kippe: 72, knie: [0, -0.4, 1] }, arm: { bezug: 'rumpf', ...NEB, unter: [0.02, -0.7, 0.7] } }, einfach('Auf die Fersen setzen, ausatmen', 'Aufrichten, einatmen', { becken: [0.38, -0.25] }, { t: [2, 3, 1.8, 0.4], halt: 'Ruhig weiteratmen' }), [MATTE(-0.1)], 65));
  const HANG = { ober: [0.03, -1, 0.12], unter: [0, -1, 0.05], flaeche: [-1, 0, 0] };
  a('wirbel-fuer-wirbel-abrollen', p(stehend(NEB, { becken: [0.915, 0] }), [ph('Kinn zur Brust, ausatmen', 1.4, { kopf: 42 }, 'an'), ph('Wirbel für Wirbel abrollen', 1.6, { kopf: 42, ruecken: 42, neigung: 12, becken: [0.91, -0.05], arm: HANG }, 'gleich'), ph('Wirbel für Wirbel abrollen', 1.8, { kopf: 36, ruecken: 58, neigung: 62, becken: [0.89, -0.14], arm: HANG }, 'aus'), ph('Locker hängen lassen', 1.5, { kopf: 36, ruecken: 58, neigung: 62, becken: [0.89, -0.14], arm: HANG }), ph('Wirbel für Wirbel aufrollen, einatmen', 1.8, { kopf: 42, ruecken: 42, neigung: 12, becken: [0.91, -0.05], arm: HANG }, 'an'), ph('Aufrichten', 1.6, {}, 'aus'), ph('Kurz stehen', 0.5)], undefined, 75));
  a('skorpion-in-bauchlage', p({ ...BAUCH, arm: { ober: [1, -0.1, 0], unter: [1, -0.03, 0], flaeche: [0, -1, 0] } }, abwechselnd('Fuss zur anderen Seite führen, ausatmen', 'Zurück, einatmen', (s) => ({ becken: [0.16, 0], rolle: vz(s) * 38, wende: vz(s) * -36, kopfwende: vz(s) * -10, [`bein${s}`]: { ober: [-0.3, 0.35, -1], unter: [-0.85, 0.35, 0.25], kippe: 170, zehen: -40 } }), RUHIG), [MATTE(0.1)], 50, 'flach'));
  const TATZE = (z, y = 0.05) => ({ hand: [0.19, y, z] });
  const FT = (z, y = 0) => ({ fuss: [0.12, y, z] });
  const BAER = { ...VIER, becken: [0.55, -0.3], neigung: 86, bein: { ...FT(-0.55), zehen: 0, kippe: 55, knie: [0, -0.4, 1] } };
  const SCHRITT = (s, o) => [ph('Hand und Fuss gegengleich vor', 0.45, { [`arm${s}`]: TATZE(0.25, 0.14), [`bein${o}`]: FT(-0.5, 0.06), [`arm${o}`]: TATZE(0.2), [`bein${s}`]: FT(-0.55) }, 'an'), ph('Aufsetzen', 0.4, { [`arm${s}`]: TATZE(0.32), [`bein${o}`]: FT(-0.44), [`arm${o}`]: TATZE(0.1), [`bein${s}`]: FT(-0.64) }, 'aus')];
  a('krabbeln-wie-ein-baer', p({ ...BAER, armR: TATZE(0.32), beinL: FT(-0.44), armL: TATZE(0.1), beinR: FT(-0.64) }, [...SCHRITT('L', 'R'), ...SCHRITT('R', 'L')], undefined, 60, 'flach'));
  const KREBS = { becken: [0.17, 0], neigung: -40, ruecken: 0, kopf: 12, bein: { fuss: [0.15, 0, 0.44], zehen: 6, knie: [0, 1, 0.3] }, arm: { hand: [0.24, 0.05, -0.46], ellbogen: [0.5, 0, -1], finger: [0.5, 0, -1], flaeche: [0, -1, 0] } };
  a('krebsstellung-mit-armgriff', p(KREBS, abwechselnd('Hüfte heben, Arm hinüberführen', 'Senken, einatmen', (s) => ({ becken: [0.42, 0], neigung: -70, kopf: 0, wende: vz(andere(s)) * 28, [`arm${s}`]: { ober: [-0.15, 1, -0.4], unter: [-0.6, 0.6, -0.6], flaeche: [-0.5, -1, 0] } }), RUHIG), [MATTE(0)], 60, 'flach'));
  const LUNGE = (v, tief = 0.55) => ({ becken: [tief, 0], [`bein${v}`]: { fuss: [0.12, 0, 0.5], zehen: 4, kippe: 0 }, [`bein${andere(v)}`]: { fuss: [0.12, 0, -0.5], zehen: 0, kippe: 58 } });
  const ausfall = (start, ziel) => p(start, ['L', 'R'].flatMap((s) => [ph('Grosser Schritt nach vorne', 1, LUNGE(s), 'an'), ph('Bewegen, ausatmen', 1.3, { ...LUNGE(s), ...ziel(s) }), ph('Kurz bleiben', 0.7, { ...LUNGE(s), ...ziel(s) }), ph('Zurück zur Mitte, einatmen', 1, LUNGE(s)), ph('Aufstehen', 1), ph('Seite wechseln', 0.3)]), undefined, 40);
  a('ausfallschritt-mit-seitneigung', ausfall(stehend(HUEFTE, { bein: bein(0.12, 4, 0.05) }), (s) => ({ beuge: vz(s) * 22, [`arm${andere(s)}`]: { ober: [0.1, 1, 0], unter: [-0.35, 1, 0], flaeche: [-1, -0.3, 0] } })));
  a('ausfallschritt-drehung', ausfall({ ...stehend(NEB, { bein: bein(0.12, 4, 0.05) }), ...KREUZ }, (s) => ({ wende: vz(s) * 44, kopfwende: vz(s) * 12 })));
  const TIEFER = { becken: [0.42, 0.02], neigung: 72, ruecken: 0, kopf: -8, beinL: { fuss: [0.24, 0, 0.5], zehen: 6, knie: [0.3, 0.6, 1] }, beinR: { fuss: [0.1, 0, -0.78], zehen: 0, kippe: 62, knie: [0, -0.3, 1] }, armL: { hand: [0.02, 0.05, 0.6], ellbogen: [1, 0, -0.5], finger: [0, 0, 1], flaeche: [0, -1, 0] }, armR: { hand: [0.2, 0.05, 0.56], ellbogen: [1, 0, -0.5], finger: [0, 0, 1], flaeche: [0, -1, 0] } };
  a('ausfallschritt-aufdrehen', p(TIEFER, einfach('Arm nach oben drehen, einatmen', 'Hand zurück, ausatmen', { wende: 48, kopfwende: 30, armL: { ober: [0.4, 1, -0.05], unter: [0.3, 1, -0.05], flaeche: [0, 0, 1] } }, T), undefined, 40, 'flach'));
  a('langer-sitz-mit-aufrichten', p({ ...LANG, arm: { ober: [0.12, 1, 0.08], unter: [0.02, 1, 0.05], ...NEUTRAL } }, einfach('Nach vorne neigen, ausatmen', 'Aufrichten, einatmen', { neigung: 38, ruecken: 16, kopf: 6, arm: { ober: [0.06, -0.3, 1], unter: [0, -0.35, 1] } }, T), [MATTE(0.35)], 65));
  const RB = (o) => ({ bein: { fuss: [0.1, 0, -0.75], zehen: 3, knie: [0, 0, 1], ...o } });
  const RH = (z) => ({ arm: { hand: [0.2, 0.05, z], ellbogen: [1, 0, -0.4], finger: [0, 0, 1], flaeche: [0, -1, 0] } });
  const HB = { becken: [0.84, -0.98], neigung: 128, kopf: 14, ...RB(), ...RH(-0.4) };
  const HM = { becken: [0.74, -0.56], neigung: 116, kopf: 8, ...RB({ kippe: 22 }), ...RH(0.1) };
  const HP = { becken: [0.42, -0.0], neigung: 76, kopf: -6, ...RB({ kippe: 52 }), ...RH(0.52) };
  a('raupengang', p({ ...stehend(NEB), becken: [0.93, -0.86], ...RB() }, [ph('Nach vorne beugen, ausatmen', 1.4, HB), ph('Mit den Händen nach vorne laufen', 1, HM, 'gleich'), ph('Mit den Händen nach vorne laufen', 1, HP, 'gleich'), ph('Bauch anspannen', 0.8, HP), ph('Zurücklaufen', 1, HM, 'gleich'), ph('Zurücklaufen', 1, HB, 'gleich'), ph('Aufrichten, einatmen', 1.4)], undefined, 65, 'flach'));
  a('liegestuetz-wand', p({ becken: [0.915, 0.04], neigung: 7, ruecken: 0, kopf: -4, bein: { ...bein(0.11, 3, 0.02), kippe: 4 }, arm: { hand: [0.25, 1.32, 0.6], ellbogen: [0.9, -1, -0.2], finger: [0, 1, 0.1], flaeche: [0, 0, 1] } }, einfach('Brust zur Wand, einatmen', 'Wegdrücken, ausatmen', { becken: [0.915, 0.17], neigung: 15, bein: { kippe: 14 } }, { t: [1.7, 0.3, 1.4, 0.4] }), [{ typ: 'wand', z: 0.65 }], 110, 'flach'));

  // ---------- Kreislauf ohne Geräte
  const HOCHARM = { ober: [0.35, 1, 0.05], unter: [-0.1, 1, 0.05], flaeche: [-0.5, 0, 1] };
  a('hampelmann-schritt', p(stehend(LOCKER, { bein: bein(0.08, 6) }), ['L', 'R'].flatMap((s) => { const W = { becken: [vz(s) * 0.1, 0.9, 0], arm: { ober: [1, 0.1, 0.05], unter: [1, 0.15, 0.1], flaeche: [0, -1, 0] }, [`bein${s}`]: { fuss: [0.25, 0.06, 0.12] } }; return [ph('Fuss zur Seite, Arme hoch', 0.35, W, 'an'), ph('Fuss zur Seite, Arme hoch', 0.35, { ...W, arm: HOCHARM, becken: [vz(s) * 0.15, 0.89, 0], [`bein${s}`]: { fuss: [0.42, 0, 0.12] } }, 'aus'), ph('Zurück zur Mitte', 0.35, W, 'an'), ph('Zurück zur Mitte', 0.35, {}, 'aus')]; }), undefined, 20));
  alle['hampelmann-schritt'].start.becken = [0, 0.93, 0];
  const DECK = { bezug: 'brust', hand: [0.09, 0.62, 0.24], ellbogen: [0.4, -1, 0.1], finger: [-0.1, 1, 0.1], flaeche: [-1, 0, -0.1] };
  const BOX = { becken: [0.87, 0], neigung: 8, ruecken: 4, kopf: 2, drehung: -18, beinL: { fuss: [0.12, 0, 0.3], zehen: 0 }, beinR: { fuss: [0.14, 0, -0.16], zehen: 20, kippe: 16 }, arm: DECK };
  const SCHLAG = (s) => ({ wende: vz(s) * -26, becken: [0.86, 0.04], [`arm${s}`]: { bezug: 'brust', hand: [0.06, 0.55, 0.62], ellbogen: [0.8, -0.6, 0], finger: [-0.05, 0, 1], flaeche: [-0.2, -1, 0] } });
  a('schattenboxen', p(BOX, ['L', 'R'].flatMap((s) => [ph(s === 'L' ? 'Links boxen, ausatmen' : 'Rechts boxen, ausatmen', 0.28, SCHLAG(s)), ph('Hand zurück ans Gesicht', 0.34), ph('Locker bleiben', 0.15)]), undefined, 40, 'faust'));
  const SA = (s) => ({ [`arm${s}`]: { ober: [0.15, -1, -0.5], unter: [0, -0.6, 0.8] }, [`arm${andere(s)}`]: { ober: [0.12, -1, 0.4], unter: [-0.1, 0.1, 1] } });
  // Schritt nach s: Der Fuss dieser Seite setzt aussen auf, der andere tippt daneben
  const NACH = (s) => { const v = vz(s); return [ph('Schritt zur Seite', 0.45, { becken: [0, 0.89, 0], [`bein${s}`]: { fuss: [0.36, 0, 0.12] }, [`bein${andere(s)}`]: { fuss: [0.2, 0, 0.12] } }), ph('Heranziehen und tippen', 0.45, { becken: [v * 0.24, 0.92, 0], ...SA(s), [`bein${s}`]: { fuss: [0.34, 0, 0.12] }, [`bein${andere(s)}`]: { fuss: [-0.16, 0, 0.16], kippe: 30 } })]; };
  a('seitschritt-tippen', p({ ...stehend(LOCKER, { bein: bein(0.2, 6) }), becken: [-0.24, 0.92, 0], ...SA('R'), beinR: { fuss: [0.34, 0, 0.12] }, beinL: { fuss: [-0.16, 0, 0.16], kippe: 30 } }, [...NACH('L'), ...NACH('R')], undefined, 15));
  const STUFE = 0.18;
  const TF = (z, y = 0, k = 0) => ({ fuss: [0.1, y, z], zehen: 4, kippe: k });
  a('treppensteigen', p(stehend(LOCKER, { becken: [0.93, -0.05], bein: TF(0.02) }), ['L', 'R'].flatMap((s) => { const o = andere(s); return [ph('Ganzen Fuss auf die Stufe', 0.6, { becken: [0.92, 0.0], ...SA(o), [`bein${s}`]: TF(0.4, STUFE) }), ph('Hochsteigen, ausatmen', 0.8, { becken: [0.93 + STUFE, 0.3], bein: TF(0.4, STUFE) }), ph('Einen Fuss zurücksetzen', 0.7, { becken: [0.9, 0.06], ...SA(s), [`bein${s}`]: TF(0.4, STUFE), [`bein${o}`]: TF(0.0) }), ph('Runtersteigen, einatmen', 0.6)]; }), [{ typ: 'box', mitte: [0, 0.5], hoehe: STUFE, breite: 0.8, tiefe: 0.4 }], 60));
  // Das Seil läuft von Hand zu Hand über zwei Punkte, die um den Körper kreisen
  const SEIL = (w) => { const y = 0.93 + 0.98 * Math.sin(w); const z = 0.12 + 0.75 * Math.cos(w); return { orte: { sa: [0.34, y, z], sb: [-0.34, y, z] } }; };
  const SPRUNG = (h) => ({ becken: [0.93 + h, 0], bein: { fuss: [0.08, h, 0.12], kippe: h > 0.01 ? 28 : 12 } });
  a('seilspringen', p({ ...stehend({ griffort: [0.36, 0.95, 0.16], finger: [0.8, -0.2, 0.6], flaeche: [0, -1, 0.3], ellbogen: [0.2, 0, -1] }), ...SPRUNG(0), ...SEIL(Math.PI / 2) }, [1, 2, 3, 4, 5, 6, 7, 8].map((i) => ph(i > 2 && i < 6 ? 'Locker hochspringen' : 'Leise landen', 0.075, { ...SPRUNG([0, 0, 0.03, 0.06, 0.03, 0, 0, 0][i - 1]), ...SEIL(Math.PI / 2 - (i * Math.PI) / 4) }, 'gleich')), [{ typ: 'band', art: 'gurt', stuecke: [['handL', 'sa'], ['sa', 'sb'], ['sb', 'handR']] }, { typ: 'griffe' }], 35, 'faust'));

  // ---------- Faszienrolle
  const rollen = (start, ziel, von, bis, geraet = {}, blick = 65, griff = 'flach') => p({ ...start, orte: { rolle: von } }, [ph('Langsam rollen, weiteratmen', 2.6, { ...ziel, orte: { rolle: bis } }), ph('Kurz bleiben', 0.6, { ...ziel, orte: { rolle: bis } }), ph('Langsam zurückrollen', 2.6), ph('Kurz bleiben', 0.4)], [{ typ: 'rolle', ort: 'rolle', ...geraet }], blick, griff);
  const RO = (z, x = 0) => [x, 0.075, z];
  const STUETZT = { hand: [0.24, 0.05, -0.42], ellbogen: [0.3, 0, -1], finger: [0.4, 0, -1], flaeche: [0, -1, 0] };
  const SITZROLLE = (o) => ({ becken: [0.2, -0.06], neigung: -44, ruecken: 6, kopf: 24, arm: STUETZT, ...o });
  const GERADE = { ober: [0.03, 0.01, 1], unter: [0, 0.02, 1], zehen: 6, kippe: -88 };
  a('waden-rollen', rollen(SITZROLLE({ bein: GERADE }), { becken: [0.2, 0.06] }, RO(0.6), RO(0.66)));
  a('beinrueckseite-rollen', rollen(SITZROLLE({ becken: [0.235, -0.06], bein: { ...GERADE, ober: [0.03, -0.04, 1], unter: [0, -0.18, 1] } }), { becken: [0.235, 0.08] }, RO(0.2), RO(0.27)));
  a('gesaess-rollen', rollen({ becken: [0.25, -0.04], neigung: -50, ruecken: 4, kopf: 28, bein: { fuss: [0.14, 0, 0.46], zehen: 6, knie: [0.05, 1, 0.3] }, arm: { ...STUETZT, hand: [0.24, 0.05, -0.48] } }, { becken: [0.25, 0.05] }, RO(-0.02), RO(0.025)));
  a('oberen-ruecken-rollen', rollen({ becken: [0.29, 0], neigung: -91, ruecken: 0, kopf: 24, bein: { fuss: [0.15, 0, 0.44], zehen: 6, knie: [0.05, 1, 0.3] }, arm: OHR }, { becken: [0.29, 0.12] }, RO(-0.44), RO(-0.38), {}, 70, 'locker'));
  const UNTERARM = { ober: [0.05, -1, 0.02], unter: [-0.1, 0.01, 1], flaeche: [0, -1, 0] };
  const VORWAERTS = (k) => ({ ober: [0.06, -0.02, -1], unter: [0, -0.02, -1], zehen: 0, kippe: k });
  a('oberschenkel-vorne-rollen', rollen({ becken: [0.25, 0], neigung: 80, ruecken: 0, kopf: -8, bein: VORWAERTS(135), arm: { ...UNTERARM, ober: [0.05, -1, 0.18] } }, { becken: [0.25, 0.1], arm: { ...UNTERARM, ober: [0.05, -1, -0.17] } }, RO(-0.22), RO(-0.17)));
  a('innenschenkel-rollen', rollen({ becken: [0.23, 0], neigung: 78, ruecken: 0, kopf: -8, beinR: VORWAERTS(135), beinL: { ober: [1, 0, 0.2], unter: [0.25, -0.1, -1], zehen: 40, kippe: 120 }, arm: UNTERARM }, { becken: [0.1, 0.23, 0] }, RO(0.02, 0.28), RO(0.02, 0.33), { laengs: true, laenge: 0.33 }, 120));
  alle['innenschenkel-rollen'].start.becken = [0, 0.23, 0];
  a('schienbein-rollen', rollen({ becken: [0.63, -0.3], neigung: 98, ruecken: 0, kopf: -14, bein: { ober: [0.0, -1, 0.05], unter: [0, -0.02, -1], zehen: 0, kippe: 140 }, arm: { ...VIER.arm, hand: [0.19, 0.05, 0.24] } }, { becken: [0.63, -0.2], bein: { ober: [0.0, -1, 0.02] } }, RO(-0.5), RO(-0.45)));
  // Seitlich: die linke Körperseite ist unten, die Brust zeigt nach rechts
  const QUER = { rolle: -90, ruecken: 0, kopf: 0, armR: { bezug: 'rumpf', hand: [0.205, 0.1, 0.03], ellbogen: [1, 0.1, -0.5], finger: [-0.45, -0.45, 0.8], flaeche: [-1, 0, -0.35] } };
  const SEITARM = { ober: [0, -1, 0.02], unter: [-0.85, 0.02, 0.5], flaeche: [0, -1, 0] };
  const VORGESTELLT = { fuss: [0.34, 0, -0.42], zehen: 75, kippe: 0, knie: [0.4, 1, 0.1] };
  const UNTENBEIN = { bezug: 'rumpf', ober: [-0.34, -1, 0], unter: [-0.36, -1, 0], kippe: 0 };
  a('oberschenkel-aussen-rollen', rollen({ ...QUER, becken: [0.335, -0.02], neigung: 68, armL: SEITARM, beinL: UNTENBEIN, beinR: VORGESTELLT }, { becken: [0.335, 0.1], armL: { ...SEITARM, ober: [0, -1, -0.35] } }, RO(-0.22, 0.02), RO(-0.16, 0.02), {}, -60));
  a('wade-aussen-rollen', rollen({ ...QUER, becken: [0.335, -0.02], neigung: 68, armL: SEITARM, beinL: UNTENBEIN, beinR: VORGESTELLT }, { becken: [0.335, 0.08], armL: { ...SEITARM, ober: [0, -1, -0.3] } }, RO(-0.62, 0.02), RO(-0.57, 0.02), {}, -60));
  a('seitlichen-ruecken-rollen', rollen({ ...QUER, becken: [0.2, 0], neigung: 72, bein: { bezug: 'rumpf', ober: [0, -1, 0.5], unter: [0, -1, -0.5], kippe: 20 }, beinL: { bezug: 'rumpf', ober: [-0.3, -1, 0.5], unter: [-0.36, -1, -0.5] }, armL: { ober: [0, -0.03, 1], unter: [-0.1, -0.05, 1], flaeche: [-1, 0, 0] } }, { becken: [0.2, 0.08] }, RO(0.38), RO(0.42), {}, -60, 'locker'));
  a('fusssohle-rollen', p({ ...stehend(HUEFTE, { armR: HALT, beinR: bein(0.1, 4), beinL: { fuss: [0.1, 0.055, 0.3], zehen: 2, kippe: 0 } }), orte: { kugel: [0.1, 0.03, 0.18] } }, [ph('Langsam nach vorne rollen', 1.8, { beinL: { fuss: [0.1, 0.055, 0.38] }, orte: { kugel: [0.1, 0.03, 0.22] } }), ph('Kurz bleiben', 0.5, { beinL: { fuss: [0.1, 0.055, 0.38] }, orte: { kugel: [0.1, 0.03, 0.22] } }), ph('Langsam zurückrollen', 1.8), ph('Kurz bleiben', 0.4)], [{ typ: 'ball', radius: 0.032, ort: 'kugel' }, WANDRECHTS], 60));
};
