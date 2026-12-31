// Dehnen: ruhig in die Haltung gehen, halten, lösen
export default ({ a, ph, alle, bein, stehend, RUECKENLAGE, HUEFTE, VIER, BODEN, NEUTRAL, variante }) => {
  const dehn = (start, ziel, geraete, blickwinkel = 50, griff = 'locker', hin = 'Langsam in die Dehnung, ausatmen') => {
    // Halten mit ruhigem Atem: beim Einatmen wird die Dehnung einen Hauch leichter
    return { griff, blickwinkel, ...(geraete && { geraete }), start, phasen: [ph(hin, 2.4, ziel), ph('Halten, ruhig weiteratmen', 5, ziel), ph('Langsam lösen', 2.2), ph('Kurz lockern', 0.8)] };
  };
  const MATTE = (z = 0) => ({ typ: 'matte', mitte: [0, z] });
  const STUHL = { typ: 'stuhl', mitte: [0, 0] };
  const band = (...stuecke) => ({ typ: 'band', art: 'gurt', stuecke });
  const NEB = { ober: [0.16, -1, 0], unter: [0.1, -1, 0.06], flaeche: [-1, 0, 0] };
  const STEHT = stehend(NEB);
  const FLACHARM = { hand: [0.32, 0.05, -0.08], ellbogen: [0.4, 0.15, 0], finger: [0.05, -0.05, 1], flaeche: [0, -1, 0] };
  const GESTRECKT = { ober: [0.05, -0.05, 1], unter: [0, -0.03, 1], zehen: 6, kippe: -80 };
  const AUFGESTELLT = { fuss: [0.13, 0, 0.5], zehen: 4, knie: [0.02, 1, 0.3] };
  const LIEGT = (o = {}) => ({ ...RUECKENLAGE, becken: [0.13, 0], kopf: 5, bein: AUFGESTELLT, arm: FLACHARM, ...o });
  const LANG = { becken: [0.115, 0], neigung: -2, ruecken: 0, kopf: 0, bein: { ober: [0.06, 0.02, 1], unter: [0, -0.06, 1], zehen: 4, kippe: -88 } };
  const AUFBEIN = { hand: [0.17, 0.27, 0.34], ellbogen: [0.7, 0, -1], finger: [-0.1, -0.2, 1], flaeche: [0, -1, 0] };
  const SITZT = { becken: [0.555, 0], neigung: 0, ruecken: 0, kopf: 0, bein: { fuss: [0.12, 0, 0.44], zehen: 4, knie: [0, 1, 0.6] }, arm: { hand: [0.2, 0.7, 0.2], ellbogen: [0.7, 0, -1], finger: [-0.1, -0.2, 1], flaeche: [0, -1, 0] } };
  const SCHNEIDER = { becken: [0.125, 0], neigung: 0, ruecken: 4, kopf: 0, beinL: { ober: [0.8, 0.02, 0.6], unter: [-1, -0.06, -0.05], zehen: -60, kippe: -30 }, beinR: { ober: [0.75, 0.05, 0.95], unter: [-1, -0.1, -0.05], zehen: -60, kippe: -30 } };
  const KNIENEBEN = { hand: [0.36, 0.2, 0.22], ellbogen: [0.6, 0, -1], finger: [0.2, -0.3, 1], flaeche: [0, -1, 0] };
  const SEITE = { becken: [0.19, 0], neigung: -90, rolle: 90, ruecken: 0, kopf: 0 };
  const UNTENARM = { bezug: 'rumpf', hand: [0.1, 0.8, 0.22], ellbogen: [-0.6, 0, 1], finger: [-0.2, 0.7, -0.6], flaeche: [-1, 0, 0] };
  const OHR = { bezug: 'kopf', hand: [0.13, 0.76, -0.06], ellbogen: [1, 0.1, -0.1], finger: [-0.75, 0.5, -0.4], flaeche: [-0.6, 0, 0.8] };
  const HOCHARM = { ober: [0.12, 1, 0.02], unter: [-0.12, 1, 0], ...NEUTRAL };
  const WAND = (z) => ({ typ: 'wand', z });
  const ANWAND = (y, z) => ({ hand: [0.2, y, z], ellbogen: [0.7, -1, 0], finger: [0, 1, 0.1], flaeche: [0, 0, 1] });
  const HALB = { becken: [0.5, 0], neigung: 0, ruecken: 0, kopf: 0, beinL: { fuss: [0.1, 0, 0.46], zehen: 4, knie: [0, 0.3, 1] }, beinR: { knoechel: [0.12, 0.09, -0.418], zehen: 0, kippe: 155, knie: [0, -0.5, 1] }, arm: HUEFTE };
  // Ferse am Gesäss, die Hand derselben Seite hält den Fuss. Gemessen vom Rumpf aus, passt darum im Stehen, Knien und Liegen.
  const ANGEZOGEN = { bezug: 'rumpf', ober: [0, -1, -0.04], unter: [0, 0.86, -0.5], zehen: 0, kippe: 170 };
  const HAELTFUSS = { bezug: 'rumpf', hand: [0.15, 0.03, -0.3], ellbogen: [0.6, 0, -1], finger: [-0.3, -1, -0.2], flaeche: [-0.3, 0, 1] };

  // ---------- Hals, Schultern, Arme
  a('kinn-zur-brust', dehn(stehend(OHR), { kopf: 42 }, undefined, 60));
  a('nacken-seitlich-dehnen', dehn(STEHT, { kopfseite: -32, armR: { bezug: 'kopf', hand: [0.05, 0.86, 0.02], ellbogen: [1, 0.5, 0], finger: [-1, -0.25, 0], flaeche: [-0.25, -1, 0] } }, undefined, 15));
  a('ellbogen-nach-hinten', dehn(stehend({ bezug: 'rumpf', hand: [0.09, 0.12, -0.17], ellbogen: [1, 0, -0.5], finger: [-0.6, -0.8, 0], flaeche: [0, 0, 1] }), { ruecken: -8, arm: { ellbogen: [0.35, 0, -1] } }, undefined, -140));
  a('schulter-dehnen-quer-vor-dem-koerper', dehn(STEHT, { armL: { bezug: 'brust', ober: [-0.55, -0.02, 0.85], unter: [-1, 0, 0.3], flaeche: [0, -0.3, -1] }, armR: { bezug: 'brust', hand: [-0.03, 0.5, 0.36], ellbogen: [0.8, -1, 0.3], finger: [-0.4, 1, 0], flaeche: [-0.2, 0, -1] } }, undefined, 25));
  a('trizeps-dehnen-ueber-kopf', dehn(STEHT, { kopf: 6, armL: { bezug: 'brust', ober: [0.06, 1, -0.02], unter: [-0.45, -1, -0.35], flaeche: [0, 0, 1] }, armR: { bezug: 'brust', hand: [-0.08, 0.89, 0.0], ellbogen: [1, 0.6, 0], finger: [-1, -0.1, -0.1], flaeche: [0, -1, 0] } }, undefined, -150));
  a('trizeps-zur-seite-dehnen', dehn(STEHT, { armL: { bezug: 'brust', ober: [-0.62, 0.12, 0.8], unter: [-0.75, 0.45, -0.55], flaeche: [0, -0.4, -1] }, armR: { bezug: 'brust', hand: [-0.02, 0.56, 0.35], ellbogen: [0.8, -1, 0.3], finger: [-0.5, 1, 0], flaeche: [-0.2, 0, -1] } }, undefined, 25));
  const STAB = (w) => { const g = (w * Math.PI) / 180; return { griffort: [0.42, 1.47 + 0.56 * Math.sin(g), 0.56 * Math.cos(g)], finger: [0.15, Math.sin(g), Math.cos(g)], flaeche: [0, -Math.cos(g), Math.sin(g)], ellbogen: [1, -0.2, 0] }; };
  a('brust-und-vordere-schulter-dehnen', { griff: 'faust', blickwinkel: 45, geraete: [{ typ: 'stab', laenge: 1.3 }], start: stehend(STAB(-60)), phasen: [...[-15, 35, 80].map((w) => ph('Stab über den Kopf führen, einatmen', 0.7, { arm: STAB(w) }, 'gleich')), ph('Langsam hinter den Kopf, ausatmen', 1.3, { arm: STAB(118) }), ph('Halten, ruhig weiteratmen', 5, { arm: STAB(118) }), ...[80, 35, -15, -60].map((w) => ph('Langsam zurück', 0.7, { arm: STAB(w) }, 'gleich'))] });
  a('bizeps-dehnen-im-stehen', dehn(stehend({ ober: [0.1, -1, -0.35], unter: [-0.42, -1, -0.3], flaeche: [-1, 0, 0] }), { ruecken: -5, arm: { ober: [0.1, -0.85, -0.85], unter: [-0.42, -0.75, -0.8] } }, undefined, 125, 'faust', 'Arme hinten anheben, ausatmen'));
  const HINTENSITZ = { becken: [0.115, 0], neigung: -12, ruecken: 0, kopf: 0, bein: { fuss: [0.13, 0, 0.48], zehen: 4, knie: [0, 1, 0.3] }, arm: { hand: [0.2, 0.05, -0.38], ellbogen: [0.4, 0, -1], finger: [0.1, 0, -1], flaeche: [0, -1, 0] } };
  a('bizeps-dehnen-im-sitzen', dehn({ ...HINTENSITZ, arm: { ...HINTENSITZ.arm, hand: [0.2, 0.05, -0.36] } }, { becken: [0.115, 0.16], neigung: -26, kopf: 8 }, [MATTE(0.1)], 62, 'flach', 'Gesäss nach vorne schieben, ausatmen'));
  a('vordere-schulter-dehnen-im-sitzen', dehn({ ...LANG, neigung: 2, arm: { hand: [0.2, 0.05, -0.32], ellbogen: [0.4, 0, -1], finger: [0.1, 0, -1], flaeche: [0, -1, 0] } }, { neigung: -30, kopf: 10, arm: { hand: [0.2, 0.05, -0.6] } }, [MATTE(0.2)], 62, 'flach', 'Nach hinten lehnen, ausatmen'));
  a('oberkoerper-dehnen-auf-dem-stuhl', dehn({ ...SITZT, becken: [0.555, 0.1], bein: { fuss: [0.13, 0, 0.52], zehen: 4, knie: [0, 1, 0.6] }, arm: { hand: [0.2, 0.74, -0.18], ellbogen: [0.6, 0, -1], finger: [0, -1, -0.1], flaeche: [0, 0, 1] } }, { neigung: 17, ruecken: -10, kopf: -6 }, [STUHL], 60, 'locker', 'Brust nach vorne, ausatmen'));
  a('unterarme-dehnen-im-kniestand', dehn({ ...VIER, bein: { knoechel: [0.115, 0.09, -0.715], zehen: 0, kippe: 155, knie: [0, -0.5, 1] }, arm: { ...VIER.arm, finger: [0.1, 0, -1] } }, { becken: [0.485, -0.38] }, BODEN, 65, 'flach', 'Nach hinten lehnen, ausatmen'));
  const KRUG = [{ typ: 'ball', radius: 0.27, ort: [0.52, 0.27, 0.28] }, ...BODEN];
  a('brust-dehnen-auf-dem-gymnastikball', dehn({ ...VIER, armL: { ober: [1, 0.03, 0.12], unter: [0.25, 0.02, 1], flaeche: [0, -1, 0] } }, { neigung: 93, wende: -10, armL: { ober: [1, 0.4, 0.05], unter: [0.25, 0.02, 1] } }, KRUG, 30, 'flach', 'Schulter sinken lassen, ausatmen'));

  // ---------- Rücken und Rumpf
  a('kindshaltung', dehn({ ...VIER, bein: { knoechel: [0.12, 0.09, -0.715], zehen: 0, kippe: 155, knie: [0.1, 0.5, 1] }, arm: { ...VIER.arm, ellbogen: [1, 0.6, 0], hand: [0.19, 0.05, 0.3] } }, { becken: [0.33, -0.64], neigung: 96, ruecken: 14, kopf: 8 }, [MATTE(-0.2)], 65, 'flach', 'Gesäss auf die Fersen, ausatmen'));
  // Das Becken wandert im Bogen um die Knie, damit sie am Boden bleiben
  { const k = alle.kindshaltung; const m = { becken: [0.46, -0.49], neigung: 88, ruecken: 7 }; k.phasen.splice(0, 1, ph('Gesäss auf die Fersen, ausatmen', 1.2, m, 'an'), ph('Gesäss auf die Fersen, ausatmen', 1.2, k.phasen[0].ziel, 'aus')); k.phasen.splice(3, 1, ph('Langsam lösen', 1.1, m, 'an'), ph('Langsam lösen', 1.1, {}, 'aus')); }
  a('oberen-ruecken-dehnen', dehn(stehend({ ober: [0.05, -0.15, 1], unter: [-0.42, 0.05, 1], flaeche: [0.2, 0, 1] }), { ruecken: 26, kopf: 22, neigung: 2, arm: { ober: [-0.05, -0.02, 1], unter: [-0.4, 0.02, 1] } }, undefined, 65, 'locker', 'Hände nach vorne schieben, ausatmen'));
  a('mittleren-ruecken-dehnen', dehn(stehend(HUEFTE), { wende: 42, kopfwende: 14 }, undefined, 25, 'locker', 'Oberkörper drehen, ausatmen'));
  a('unteren-ruecken-dehnen-auf-dem-stuhl', dehn({ ...SITZT, bein: { fuss: [0.24, 0, 0.42], zehen: 14, knie: [0.2, 1, 0.6] } }, { neigung: 62, ruecken: 40, kopf: 20, arm: { ober: [-0.1, -1, 0.05], unter: [-0.05, -1, 0.05], flaeche: [-1, 0, 0] } }, [STUHL], 60, 'locker', 'Nach vorne beugen, ausatmen'));
  a('wirbelsaeule-dehnen', dehn({ ...SITZT, arm: OHR }, { ruecken: -22, kopf: -12 }, [STUHL], 65, 'locker', 'Brust nach oben, einatmen'));
  a('ruecken-dehnen-ein-arm-an-der-wand', dehn(stehend(NEB, { becken: [0.92, -0.12], armL: { hand: [0.18, 1.3, 0.49], ellbogen: [0.5, -1, 0], finger: [0, 1, 0.1], flaeche: [0, 0, 1] } }), { becken: [0.86, -0.3], neigung: 42, ruecken: -4, kopf: 6, bein: { kippe: 0 }, armL: { hand: [0.16, 1.2, 0.49] }, armR: { ober: [0.1, -1, 0.1] } }, [WAND(0.54)], 125, 'flach', 'Brust sinken lassen, ausatmen'));
  const LEHNT = (w) => ({ beuge: w * 24, kopfseite: w * 8 });
  a('seitlichen-ruecken-ueber-kopf-dehnen', dehn(stehend(HOCHARM), { ...LEHNT(1), arm: { ober: [0.12, 1, 0.02], unter: [-0.12, 1, 0] }, armR: { ober: [-0.35, 1, 0.02], unter: [-0.75, 1, 0] }, armL: { ober: [0.6, 1, 0.02], unter: [0.35, 1, 0] } }, undefined, 15));
  a('seite-dehnen-im-stehen', dehn(stehend(HUEFTE), { ...LEHNT(1), armR: { ober: [-0.2, 1, 0], unter: [-0.7, 1, 0.02], flaeche: [-0.6, -1, 0] } }, undefined, 15, 'locker', 'Zur Seite neigen, ausatmen'));
  a('seite-dehnen-im-sitzen', dehn({ ...SCHNEIDER, arm: KNIENEBEN }, { ...LEHNT(1), armL: { hand: [0.52, 0.05, 0.02], ellbogen: [0.4, 0, -1], finger: [0.6, 0, 0.8], flaeche: [0, -1, 0] }, armR: { ober: [-0.05, 1, 0], unter: [-0.6, 1, 0.02], flaeche: [-1, -0.6, 0] } }, [MATTE(0.1)], 15, 'locker', 'Zur Seite neigen, ausatmen'));
  a('ganzen-koerper-nach-oben-strecken', dehn(STEHT, { becken: [1.0, 0.055], bein: { kippe: 38 }, arm: HOCHARM }, undefined, 35, 'locker', 'Arme und Fersen hoch, einatmen'));
  a('drehsitz', dehn({ ...LANG, neigung: 0, beinL: { fuss: [-0.2, 0, 0.36], zehen: -6, kippe: 0, knie: [0.2, 1, 0.1] }, armL: { hand: [0.26, 0.05, -0.3], ellbogen: [0.4, 0, -1], finger: [0.3, 0, -1], flaeche: [0, -1, 0] }, armR: { hand: [-0.0, 0.4, 0.3], ellbogen: [0.8, -0.3, 0], finger: [-0.8, 0.3, 0.3], flaeche: [-0.3, 0, -1] } }, { wende: 40, kopfwende: 26 }, [MATTE(0.35)], 35, 'locker', 'Oberkörper drehen, ausatmen'));
  a('ruecken-dehnen-ueber-dem-gymnastikball', dehn({ becken: [0.52, -0.3], neigung: 74, ruecken: 6, kopf: 4, bein: { knoechel: [0.14, 0.09, -0.72], zehen: 0, kippe: 155, knie: [0, -0.5, 1] }, arm: { ober: [0.55, -1, 0.35], unter: [0.05, -1, 0.3], flaeche: [-1, 0, 0] } }, { becken: [0.5, -0.24], neigung: 82, ruecken: 30, kopf: 24, arm: { ober: [0.6, -0.5, 0.8], unter: [0.05, -0.75, 0.7] } }, [{ typ: 'ball', radius: 0.21, ort: [0, 0.21, 0.05] }, MATTE(-0.2)], 68, 'locker', 'Über den Ball rollen, ausatmen'));
  a('gymnastikball-umarmen', dehn({ becken: [0.115, 0], neigung: 6, ruecken: 6, kopf: 0, bein: { fuss: [0.42, 0, 0.44], zehen: 24, knie: [1, 0.8, 0.3] }, arm: { hand: [0.24, 0.42, 0.42], ellbogen: [1, 0, -0.2], finger: [-0.5, 0, 1], flaeche: [-1, -0.2, -0.4] } }, { neigung: 20, ruecken: 24, kopf: 14, arm: { hand: [0.17, 0.38, 0.54], finger: [-1, -0.1, 0.4], flaeche: [-0.4, 0, -1] } }, [{ typ: 'ball', radius: 0.24, ort: [0, 0.24, 0.4] }, MATTE(0.3)], 50, 'locker', 'Ball umarmen, ausatmen'));
  const HAENDEKNIE = (y, z) => ({ hand: [0.13, y, z], ellbogen: [1, -0.2, 0], finger: [-0.7, 0.2, 0.3], flaeche: [-0.2, -0.6, -0.6] });
  a('knie-zur-brust-ziehen-beide-beine', dehn(LIEGT(), { becken: [0.14, 0], ruecken: 8, kopf: 14, bein: { ober: [0.06, 0.78, -0.55], unter: [0, 0.02, 1], zehen: 0, kippe: -40 }, arm: HAENDEKNIE(0.53, -0.14) }, [MATTE(-0.1)], 72, 'locker', 'Knie zur Brust ziehen, ausatmen'));
  const EINKNIE = { armL: { ...HAENDEKNIE(0.53, -0.14), hand: [0.18, 0.53, -0.14] }, armR: { ...HAENDEKNIE(0.53, -0.14), hand: [-0.02, 0.53, -0.12] } };
  a('ein-knie-zur-brust', dehn(LIEGT({ bein: GESTRECKT }), { kopf: 12, beinL: { ober: [0.03, 0.78, -0.55], unter: [0, 0.02, 1], zehen: 0, kippe: -40 }, ...EINKNIE }, [MATTE(0)], 72, 'locker', 'Knie zur Brust ziehen, ausatmen'));

  // ---------- Hüfte und Gesäss
  a('hueftbeuger-dehnen-im-kniestand', dehn(HALB, { becken: [0.445, 0.15], neigung: -3 }, [MATTE(-0.1)], 70, 'locker', 'Becken nach vorne, ausatmen'));
  a('hueftbeuger-dehnen-im-stehen', dehn(stehend(HUEFTE, { becken: [0.86, 0], beinL: { fuss: [0.12, 0, 0.42], zehen: 4 }, beinR: { fuss: [0.12, 0, -0.36], zehen: 2, kippe: 30, knie: [0, 0, 1] } }), { becken: [0.78, 0.08], neigung: -5, beinR: { kippe: 42 } }, undefined, 65, 'locker', 'Becken nach vorne, ausatmen'));
  a('hueftbeuger-und-oberschenkel-dehnen', dehn(HALB, { becken: [0.49, 0.05], beinR: { ober: [0.03, -1, -0.12], unter: [0, 0.86, -0.52], zehen: 0, kippe: 170 }, armR: HAELTFUSS }, [MATTE(-0.1)], 110, 'locker', 'Fuss zum Gesäss ziehen, ausatmen'));
  a('leiste-dehnen-im-liegen', dehn(LIEGT({ bein: { fuss: [0.05, 0, 0.42], zehen: 0, knie: [0, 1, 0.2] } }), { bein: { knie: [1, 0.22, 0.2], zehen: 0 } }, [MATTE(-0.1)], 35, 'flach', 'Knie nach aussen sinken lassen'));
  a('leiste-dehnen-mit-gebeugten-beinen', dehn({ ...LANG, neigung: 4, bein: { knoechel: [0.05, 0.09, 0.34], zehen: 0, kippe: -30, knie: [1, 0.7, 0] }, arm: { hand: [0.32, 0.36, 0.2], ellbogen: [0.8, 0, -1], finger: [0.3, -0.3, 1], flaeche: [0, -1, 0] } }, { neigung: 14, bein: { knie: [1, 0.22, 0] }, arm: { hand: [0.38, 0.2, 0.2] } }, [MATTE(0.2)], 30, 'locker', 'Knie sanft nach unten, ausatmen'));
  a('leiste-und-ruecken-dehnen', dehn({ ...LANG, neigung: 4, bein: { knoechel: [0.05, 0.09, 0.4], zehen: 0, kippe: -30, knie: [1, 0.3, 0] }, arm: OHR }, { neigung: 26, ruecken: 38, kopf: 22, arm: { ellbogen: [0.7, -0.5, 0.6] } }, [MATTE(0.2)], 45, 'locker', 'Nach vorne einrollen, ausatmen'));
  const UEBER = (unter, k) => dehn(LIEGT({ bein: GESTRECKT, arm: { ober: [1, -0.12, 0.05], unter: [1, -0.02, 0.05], flaeche: [0, -1, 0] } }), { becken: [0.15, 0], rolle: -34, wende: 32, kopfwende: 14, beinL: { ober: [-0.75, 0.28, 0.7], unter, zehen: -50, kippe: k } }, [MATTE(0)], 40, 'flach', 'Bein zur anderen Seite, ausatmen');
  a('knie-ueber-den-koerper-legen', UEBER([-0.1, -0.35, 1], -30));
  a('bein-ueber-kreuz-im-liegen', UEBER([-0.85, -0.12, 0.6], -50));
  const VIERER = { beinL: { ober: [0.72, 0.85, 0.1], unter: [-1, 0.06, 0.3], zehen: -50, kippe: -40 } };
  a('gesaess-dehnen-im-liegen', dehn(LIEGT({ beinR: { fuss: [0.12, 0, 0.42] }, beinL: { ober: [0.75, 0.75, 0.55], unter: [-1, 0.08, 0.45], zehen: -50, kippe: -40 } }), { kopf: 12, ...VIERER, beinR: { ober: [0.03, 0.95, 0.05], unter: [0, 0.0, 1], kippe: -50 }, armL: { hand: [-0.02, 0.4, -0.09], ellbogen: [1, 0.3, 0], finger: [-0.6, 0.3, 0.5], flaeche: [-0.5, 0, -1] }, armR: { hand: [0.17, 0.4, -0.09], ellbogen: [1, 0.3, 0], finger: [-0.6, 0.3, 0.5], flaeche: [-0.5, 0, -1] } }, [MATTE(-0.1)], 50, 'locker', 'Bein heranziehen, ausatmen'));
  a('gesaess-dehnen-im-sitzen', dehn({ ...SITZT, beinL: { ober: [0.62, 0.06, 0.8], unter: [-1, -0.0, 0.22], zehen: -60, kippe: -20 }, armL: { hand: [0.36, 0.68, 0.24], ellbogen: [0.7, 0, -1], finger: [0, -0.3, 1], flaeche: [0, -1, 0] }, armR: { hand: [0.02, 0.7, 0.3], ellbogen: [0.7, 0, -1], finger: [-0.3, -0.2, 1], flaeche: [0, -1, 0] } }, { neigung: 32, kopf: -8 }, [STUHL], 40, 'locker', 'Gerade nach vorne lehnen, ausatmen'));
  const GURT = (s) => band([`hand${s}`, `fuss${s}`]);
  a('oberschenkel-aussen-und-gesaess-dehnen', dehn(LIEGT({ bein: GESTRECKT, beinL: { ober: [0.03, 1, 0.12], unter: [0, 1, 0.08], zehen: 0, kippe: -170 }, armR: { hand: [0.05, 0.5, -0.16], ellbogen: [0.8, -0.5, 0], finger: [0, 0.7, 0.7], flaeche: [-1, 0, 0] }, armL: { ober: [1, -0.12, 0.05], unter: [1, -0.02, 0.05], flaeche: [0, -1, 0] } }), { beinL: { ober: [-0.55, 1, 0.12], unter: [-0.55, 1, 0.08] }, armR: { hand: [0.2, 0.48, -0.2] } }, [band(['handR', 'zehenL']), MATTE(0)], 30, 'faust', 'Bein zur anderen Seite, ausatmen'));

  // ---------- Oberschenkel vorne
  a('oberschenkel-vorne-dehnen-im-vierfuessler', dehn(VIER, { becken: [0.5, -0.26], wende: -12, beinR: ANGEZOGEN, armR: HAELTFUSS }, BODEN, -65, 'flach', 'Fuss zum Gesäss ziehen, ausatmen'));
  a('oberschenkel-vorne-dehnen-in-bauchlage', dehn({ becken: [0.125, 0], neigung: 90, ruecken: 0, kopf: -4, bein: { ober: [0.05, -0.05, -1], unter: [0, -0.02, -1], zehen: 0, kippe: 150 }, beinR: { bezug: 'rumpf', ober: [0.05, -1, -0.03], unter: [0, -1, -0.02], kippe: 60 }, arm: { hand: [0.06, 0.06, 0.78], ellbogen: [1, 0, 0.3], finger: [-0.8, 0, 0.4], flaeche: [0, -1, 0] } }, { beinR: ANGEZOGEN, armR: HAELTFUSS }, [MATTE(0.1)], -65, 'flach', 'Fuss zum Gesäss ziehen, ausatmen'));
  const LEICHT = { bezug: 'rumpf', ober: [0, -1, 0.35], unter: [0, -1, -0.4], kippe: 20 };
  a('oberschenkel-vorne-dehnen-in-seitenlage', dehn({ ...SEITE, bein: LEICHT, armL: UNTENARM, armR: { bezug: 'rumpf', hand: [-0.1, 0.36, 0.3], ellbogen: [0.6, 0, 1], finger: [-0.5, 0.5, 0.3], flaeche: [-1, 0, 0] } }, { beinR: ANGEZOGEN, armR: HAELTFUSS }, [MATTE(-0.1)], 60, 'locker', 'Fuss zum Gesäss ziehen, ausatmen'));
  a('oberschenkel-vorne-dehnen-blick-nach-oben', dehn({ ...RUECKENLAGE, becken: [0.565, 0.0], kopf: 4, bein: { fuss: [0.24, 0, 0.42], zehen: 10, knie: [0.3, 1, 0.4] }, arm: { bezug: 'rumpf', hand: [0.12, 0.2, 0.15], ellbogen: [1, 0, -0.4], finger: [-1, 0.2, 0], flaeche: [0, 0, -1] } }, { beinL: { ober: [0.45, -0.5, 0.75], unter: [0.05, -0.3, -1], zehen: 0, kippe: 130 }, armL: { hand: [0.36, 0.3, -0.1], ellbogen: [1, 0, 0], finger: [0, -0.5, 1], flaeche: [-1, 0, 0] } }, [{ typ: 'bank', mitte: [0, -0.4] }], 60, 'locker', 'Fuss sanft heranziehen, ausatmen'));
  a('oberschenkel-vorne-dehnen-fuss-erhoeht', dehn({ becken: [0.88, 0], neigung: 0, ruecken: 0, kopf: 0, beinL: { fuss: [0.12, 0, 0.22], zehen: 4 }, beinR: { ober: [0.03, -1, -0.32], unter: [0, -0.02, -1], zehen: 0, kippe: 165 }, arm: HUEFTE }, { becken: [0.83, 0.03], neigung: -6 }, [{ typ: 'box', mitte: [0, -0.62], hoehe: 0.36, tiefe: 0.36 }], 70, 'locker', 'Becken nach vorne, ausatmen'));

  // ---------- Oberschenkel hinten
  const HAELT = (y, z) => ({ armL: { hand: [0.17, y, z], ellbogen: [1, 0.3, 0], finger: [-0.6, 0.3, 0.5], flaeche: [-0.5, 0, -1] }, armR: { hand: [-0.02, y, z], ellbogen: [1, 0.3, 0], finger: [-0.6, 0.3, 0.5], flaeche: [-0.5, 0, -1] } });
  const OBENBEIN = { ober: [0.03, 1, -0.08], unter: [0, 0.05, 1], zehen: 0, kippe: -60 };
  const liegtHaelt = (o) => { const x = LIEGT({ kopf: 12, ...HAELT(0.42, -0.1), beinL: OBENBEIN, ...o }); delete x.arm; return x; };
  a('beinrueckseite-dehnen-knie-im-rechten-winkel', dehn(liegtHaelt(), { beinL: { unter: [0, 1, 0.35], kippe: -150 } }, [MATTE(-0.1)], 72, 'locker', 'Knie strecken, ausatmen'));
  a('beinrueckseite-dehnen-im-liegen', dehn(liegtHaelt({ beinR: { ...GESTRECKT, fuss: undefined, knie: undefined }, beinL: { ober: [0.03, 1, 0.45], unter: [0, 1, 0.4], zehen: 0, kippe: -165 } }), { beinL: { ober: [0.03, 1, -0.1], unter: [0, 1, -0.08], kippe: -178 } }, [MATTE(0)], 72, 'locker', 'Gestrecktes Bein heranziehen, ausatmen'));
  a('beinrueckseite-dehnen-an-der-wand', dehn(LIEGT({ bein: { ober: [0.07, 1, 0.5], unter: [0, 0.75, -0.35], zehen: 0, kippe: -130 } }), { bein: { ober: [0.07, 1, 0.14], unter: [0, 1, 0.12], kippe: -178 } }, [WAND(0.3), MATTE(-0.72)], 120, 'flach', 'Beine an der Wand strecken, ausatmen'));
  const NACHVORN = (o = {}) => ({ neigung: 36, ruecken: 24, kopf: 8, arm: { ober: [0.0, -0.45, 1], unter: [0, -0.4, 1], flaeche: [-1, 0, 0] }, ...o });
  a('beinrueckseite-dehnen-am-boden', dehn({ ...LANG, arm: AUFBEIN }, NACHVORN(), [MATTE(0.35)], 65, 'locker', 'Nach vorne neigen, ausatmen'));
  a('beinrueckseite-dehnen-im-sitzen-ein-bein', dehn({ ...LANG, arm: AUFBEIN, beinR: { ober: [0.95, 0.0, 0.6], unter: [-1, -0.04, 0.15], zehen: -60, kippe: -30 } }, NACHVORN({ drehung: 6 }), [MATTE(0.35)], 60, 'locker', 'Nach vorne neigen, ausatmen'));
  a('graetsche', dehn({ ...LANG, neigung: 2, bein: { ober: [0.85, 0.02, 1], unter: [0.85, -0.05, 1], zehen: 40, kippe: -88 }, arm: { hand: [0.14, 0.1, 0.4], ellbogen: [0.7, 0, -1], finger: [0, -0.2, 1], flaeche: [0, -1, 0] } }, { neigung: 34, ruecken: 18, kopf: 2, arm: { hand: [0.14, 0.06, 0.78] } }, [MATTE(0.35)], 35, 'flach', 'Nach vorne neigen, ausatmen'));
  const BOX = { typ: 'box', mitte: [0, 0.78], hoehe: 0.42, tiefe: 0.36 };
  a('beinrueckseite-dehnen-bein-erhoeht', dehn(stehend(HUEFTE, { becken: [0.92, 0], beinR: bein(0.1, 6, 0.08), beinL: { knoechel: [0.1, 0.5, 0.74], zehen: 2, kippe: -65, knie: [0, 1, 0.5] } }), { neigung: 38, ruecken: 4, kopf: -6, becken: [0.91, -0.03] }, [BOX], 70, 'locker', 'Gerade nach vorne neigen, ausatmen'));
  a('beinrueckseite-und-wade-dehnen-im-stehen', dehn(stehend(HUEFTE, { becken: [0.9, 0], beinL: { fuss: [0.1, 0.09, 0.44], zehen: 4, kippe: -28, knie: [0, 0, 1] }, beinR: bein(0.1, 6, 0.08) }), { becken: [0.84, -0.12], neigung: 42, kopf: -10 }, undefined, 70, 'locker', 'Hüfte zurück, ausatmen'));
  a('vorbeuge-im-stehen', dehn(STEHT, { becken: [0.89, -0.14], neigung: 92, ruecken: 40, kopf: 26, arm: { ober: [0.02, -1, 0.15], unter: [-0.05, -1, 0.05], flaeche: [-1, 0, 0] } }, undefined, 72, 'locker', 'Nach vorne beugen, ausatmen'));
  a('laeuferdehnung', dehn({ becken: [0.42, 0.02], neigung: 68, ruecken: 0, kopf: -8, beinL: { fuss: [0.1, 0, 0.5], zehen: 4, knie: [0, 0.6, 1] }, beinR: { fuss: [0.1, 0, -0.76], zehen: 0, kippe: 60, knie: [0, -0.3, 1] }, arm: { hand: [0.27, 0.06, 0.5], ellbogen: [1, 0, -0.5], finger: [0, 0, 1], flaeche: [0, -1, 0] } }, { becken: [0.72, -0.16], neigung: 106, kopf: 10, beinR: { kippe: 50 } }, undefined, 68, 'flach', 'Hüfte hoch, vorderes Bein strecken'));
  a('leiste-dehnen-in-seitenlage', dehn({ ...SEITE, beinL: { bezug: 'rumpf', ober: [0, -0.6, 1], unter: [0, -1, -0.5], kippe: 20 }, beinR: { bezug: 'rumpf', ober: [0, -1, 0.1], unter: [0, -1, 0.05], kippe: 20 }, armL: UNTENARM, armR: { bezug: 'rumpf', hand: [0.26, -0.02, 0.12], ellbogen: [1, 0, -0.5], finger: [0, -1, 0.2], flaeche: [-1, 0, 0] } }, { beinR: { ober: [1, -0.35, 0.3], unter: [1, -0.3, 0.3] }, armR: { hand: [0.42, 0.03, 0.18], finger: [0.3, -1, 0.2], flaeche: [-0.6, -0.6, 0] } }, [MATTE(-0.1)], 60, 'locker', 'Bein sanft heben, ausatmen'));

  // ---------- Waden und Unterschenkel
  const SCHRITT = (o = {}) => ({ becken: [0.87, -0.12], neigung: 10, ruecken: 0, kopf: 0, beinL: { fuss: [0.1, 0, 0.18], zehen: 0, knie: [0, 0, 1] }, beinR: { fuss: [0.1, 0, -0.3], zehen: 0, kippe: 0, knie: [0, 0, 1] }, arm: ANWAND(1.28, 0.49), ...o });
  a('wade-dehnen-haende-an-der-wand', dehn(SCHRITT(), { becken: [0.845, -0.02], neigung: 16 }, [WAND(0.54)], 110, 'flach', 'Hüfte zur Wand, Ferse unten lassen'));
  a('wade-dehnen-unterarme-an-der-wand', dehn(SCHRITT({ becken: [0.86, -0.04], neigung: 18, beinR: { fuss: [0.1, 0, -0.28], zehen: 0, kippe: 0, knie: [0, 0, 1] }, arm: { ober: [0.05, -0.15, 1], unter: [-0.1, 1, 0.1], ...NEUTRAL } }), { becken: [0.84, 0.01], neigung: 15 }, [WAND(0.58)], 110, 'flach', 'Hüfte zur Wand, Ferse unten lassen'));
  a('untere-wade-und-achillessehne-dehnen', dehn(SCHRITT({ beinR: { fuss: [0.1, 0, -0.26], zehen: 0, kippe: 0, knie: [0, 0, 1] } }), { becken: [0.73, -0.1], neigung: 8 }, [WAND(0.54)], 110, 'flach', 'Beide Knie beugen, Fersen unten lassen'));
  a('obere-wade-dehnen-im-stehen', dehn(stehend(HUEFTE, { becken: [0.9, -0.02], beinL: { fuss: [0.1, 0.09, 0.32], zehen: 2, kippe: -28, knie: [0, 0, 1] }, beinR: bein(0.1, 6, 0.0) }), { becken: [0.91, 0.08], neigung: 8, beinR: { kippe: 14 } }, [{ typ: 'box', mitte: [0.1, 0.36], hoehe: 0.07, breite: 0.24, tiefe: 0.12 }], 65, 'locker', 'Gewicht nach vorne, Ferse unten lassen'));
  const ZIEHT = { hand: [0.12, 0.36, 0.42], ellbogen: [0.7, 0, -1], finger: [0, -0.3, 1], flaeche: [-1, 0, 0] };
  const gurtSitz = (zehen) => dehn({ ...LANG, neigung: 6, bein: { ...LANG.bein, kippe: -66 }, beinR: { fuss: [0.14, 0, 0.45], kippe: 0, knie: [0.2, 1, 0.3], zehen: 4 }, beinL: { zehen: 4 }, armL: ZIEHT, armR: { ...ZIEHT, hand: [-0.04, 0.38, 0.4] } }, { neigung: 0, beinL: { kippe: -106, zehen }, armL: { hand: [0.14, 0.36, 0.36] }, armR: { hand: [-0.04, 0.38, 0.34] } }, [band(['handL', 'zehenL'], ['handR', 'zehenL']), MATTE(0.35)], 55, 'faust', 'Fuss sanft heranziehen, ausatmen');
  a('wade-dehnen-im-sitzen', gurtSitz(4));
  a('wade-aussen-dehnen', gurtSitz(-24));
  a('tiefe-wade-dehnen', gurtSitz(28));
};
