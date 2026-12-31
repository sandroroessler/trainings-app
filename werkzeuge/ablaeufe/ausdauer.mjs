// Ausdauer, Sprünge und Medizinball
export default ({ a, ph, alle, einfach, HOCH, bein, stehend, RUECKENLAGE, HUEFTE, LOCKER, NEUTRAL, abwechselnd }) => {
  const p = (start, phasen, geraete, blickwinkel = 60, griff = 'locker') => ({ griff, blickwinkel, ...(geraete && { geraete }), start, phasen });
  const NEB = { ober: [0.16, -1, 0], unter: [0.1, -1, 0.06], flaeche: [-1, 0, 0] };
  const andere = (s) => (s === 'L' ? 'R' : 'L');
  const vz = (s) => (s === 'L' ? 1 : -1);

  // ---------- Gehen und Laufen: Jedes Bein läuft durch dieselben Lagen, das andere um einen halben Schritt versetzt
  const GEHEN = [[0.06, 0.36, -18], [0, 0.08, 0], [0, -0.24, 42], [0.1, 0.0, 30]];
  const LAUFEN = [[0, 0.28, 0], [0, 0.04, 0], [0, -0.28, 46], [0.4, -0.42, 95], [0.4, 0.06, 55], [0.26, 0.42, 6]];
  const lauf = ({ lagen, becken, takt, text, neigung = 3, hoch = 0, arme, geraete, weit = 1, blick = 65 }) => {
    const n = lagen.length;
    const pose = (i) => {
      const lage = (k) => { const [y, z, kippe] = lagen[k % n]; return { fuss: [0.09, y + hoch, z * weit], zehen: 3, kippe, knie: [0, 0.1, 1] }; };
      // Der Arm schwingt mit dem Bein der anderen Seite
      const arm = (z) => (arme === 'lauf' ? { ober: [0.18, -1, z * 1.5], unter: [-0.12, z > 0 ? 0.75 : -0.1, 1], flaeche: [-1, 0, 0] } : { ober: [0.14, -1, z * 0.8], unter: [0.04, -1, z * 0.8 + 0.3], flaeche: [-1, 0, 0] });
      const l = lagen[i % n][1]; const r = lagen[(i + n / 2) % n][1];
      return { becken: [becken[i % becken.length] + hoch, 0], neigung, ruecken: 0, kopf: -neigung / 2, wende: (r - l) * -12, beinL: lage(i), beinR: lage(i + n / 2), armL: arm(r), armR: arm(l) };
    };
    return p(pose(0), Array.from({ length: n }, (_, i) => ph(text, takt, pose(i + 1), 'gleich')), geraete, blick, arme === 'lauf' ? 'faust' : 'locker');
  };
  const BAND = [{ typ: 'laufband' }];
  const gehen = (o = {}) => lauf({ lagen: GEHEN, becken: [0.885, 0.925], takt: 0.27, text: 'Aufrecht gehen, ruhig atmen', ...o });
  const laufen = (o = {}) => lauf({ lagen: LAUFEN, becken: [0.87, 0.86, 0.915], takt: 0.115, text: 'Locker laufen, gleichmässig atmen', neigung: 6, arme: 'lauf', ...o });
  a('spazieren-und-zuegig-gehen', gehen());
  a('wandern', gehen({ takt: 0.32, neigung: 6, text: 'Ruhig gehen, gleichmässig atmen' }));
  a('gehen-auf-dem-laufband', gehen({ hoch: 0.11, geraete: BAND }));
  a('laufen-draussen', laufen());
  a('laufen-oder-gehen-im-gelaende', laufen({ takt: 0.125, text: 'Kurze Schritte, auf den Boden achten' }));
  a('laufband-laufen', laufen({ hoch: 0.11, geraete: BAND }));
  a('laufband-locker', laufen({ hoch: 0.11, geraete: BAND, takt: 0.14, weit: 0.8, text: 'Locker laufen, reden soll möglich sein' }));
  a('laufband-ohne-motor', laufen({ hoch: 0.11, geraete: BAND, text: 'Das Band mit den Füssen antreiben' }));
  a('sprints', laufen({ takt: 0.085, weit: 1.15, neigung: 12, text: 'Schnell laufen' }));
  const KF = (x, z, y = 0, k = 0) => ({ fuss: [x, y, z], kippe: k });
  a('ueberkreuzschritte-seitlich', p({ ...stehend({ ober: [1, -0.15, 0.1], unter: [1, -0.05, 0.2], flaeche: [0, -1, 0] }, { becken: [0.8, 0], neigung: 14 }), beinL: { ...bein(0.24, 0, 0.1) }, beinR: { ...bein(0.24, 0, 0.1) } }, [
    ph('Vorne überkreuzen', 0.35, { drehung: 24, beinR: KF(-0.05, 0.3, 0.1, 15) }, 'an'), ph('Vorne überkreuzen', 0.3, { drehung: 24, beinR: KF(-0.22, 0.3), beinL: KF(0.12, 0.05) }, 'aus'),
    ph('Seitlich öffnen', 0.35, { beinL: KF(0.24, 0.1), beinR: KF(0.0, 0.2, 0.05) }), ph('Seitlich öffnen', 0.25),
    ph('Hinten überkreuzen', 0.35, { drehung: -24, beinR: KF(-0.05, -0.14, 0.08, 25) }, 'an'), ph('Hinten überkreuzen', 0.3, { drehung: -24, beinR: KF(-0.22, -0.14, 0, 14), beinL: KF(0.12, 0.12) }, 'aus'),
    ph('Seitlich öffnen', 0.35, { beinL: KF(0.24, 0.1), beinR: KF(0.0, 0.0, 0.05) }), ph('Seitlich öffnen', 0.25)], undefined, 20));

  // ---------- Velo: Pedale kreisen um das Tretlager
  const tritt = ({ lager, sitz, neigung, arm, geraete, r = 0.165, ruecken = 6, text = 'Gleichmässig treten, ruhig atmen', takt = 0.11, blick = 65, liegt = 0 }) => {
    const ort = (w) => [lager[0] + r * Math.cos(w), lager[1] + r * Math.sin(w)];
    const pose = (i) => {
      const w = (i * Math.PI) / 4;
      const [ly, lz] = ort(w); const [ry, rz] = ort(w + Math.PI);
      const fuss = (y, z, v) => ({ fuss: [0.12, y + 0.02, z], zehen: 2, kippe: 14 + 10 * Math.sin(v) - liegt, knie: [0.05, 1, 0.8] });
      return { becken: sitz, neigung, ruecken, kopf: -neigung * 0.6, arm, beinL: fuss(ly, lz, w), beinR: fuss(ry, rz, w + Math.PI), orte: { pl: [0.13, ly, lz], pr: [-0.13, ry, rz], kl: [0.07, ly, lz], kr: [-0.07, ry, rz] } };
    };
    const L = [lager[0], lager[1]];
    return p(pose(0), Array.from({ length: 8 }, (_, i) => ph(text, takt, pose(i + 1), 'gleich')), [...geraete, { typ: 'band', art: 'stange', stuecke: [[[0.07, ...L], 'kl'], ['kl', 'pl'], [[-0.07, ...L], 'kr'], ['kr', 'pr'], [[-0.07, ...L], [0.07, ...L]]] }], blick, 'faust');
  };
  const LENKER = { griffort: [0.24, 1.1, 0.6], finger: [-0.4, -0.1, 1], flaeche: [0, -1, -0.1], ellbogen: [0.5, -1, -0.2] };
  const VELO = { lager: [0.32, 0.14], sattel: [0.93, -0.12], lenker: [1.09, 0.5] };
  const velo = (o = {}, g = {}) => tritt({ lager: VELO.lager, sitz: [1.0, -0.1], neigung: 32, arm: LENKER, geraete: [{ typ: 'velo', ...VELO, ...g }], ...o });
  a('hometrainer', velo());
  a('luftwiderstands-velo', velo({ text: 'Kräftig treten, ruhig atmen' }));
  a('velofahren', velo({}, { raeder: true }));
  a('velo-rolle', velo({ text: 'Locker treten, warm werden', takt: 0.13 }, { raeder: true }));
  a('liegevelo', tritt({ lager: [0.42, 0.72], sitz: [0.545, 0], neigung: -14, ruecken: 0, liegt: 55, r: 0.14, arm: { griffort: [0.28, 0.56, 0.08], finger: [0, -0.2, 1], flaeche: [-1, 0, 0], ellbogen: [0.5, 0, -1] }, geraete: [{ typ: 'sitz', mitte: [0, 0], hoehe: 0.445, lehne: 76 }, { typ: 'griffe' }, { typ: 'saeule', von: [0, 0.03, 0.72], bis: [0, 0.42, 0.72], radius: 0.03 }, { typ: 'saeule', von: [0, 0.03, -0.1], bis: [0, 0.03, 1.1], radius: 0.03 }, ...[-0.28, 0.28].map((x) => ({ typ: 'saeule', von: [x * 0.7, 0.42, 0.02], bis: [x, 0.52, 0.06], radius: 0.015 }))] }));

  // ---------- Geräte mit Trittflächen
  const EL = (w) => ({ y: 0.24 + 0.09 * Math.sin(w), z: 0.05 + 0.24 * Math.cos(w) });
  const cross = (i) => { const w = -(i * Math.PI) / 4; const l = EL(w); const r = EL(w + Math.PI); const f = (e, v) => ({ fuss: [0.13, e.y, e.z], zehen: 0, kippe: 12 - 14 * Math.cos(v), knie: [0, 0, 1] }); const h = (e) => ({ griffort: [0.27, 1.32, 0.34 - (e.z - 0.05) * 0.5], finger: [-0.2, 0.9, 0.5], flaeche: [-1, 0, 0], ellbogen: [0.6, -1, -0.3] });
    return { becken: [1.08, 0], neigung: 5, ruecken: 0, kopf: 0, beinL: f(l, w), beinR: f(r, w + Math.PI), armL: h(l), armR: h(r) }; };
  a('crosstrainer', p(cross(0), Array.from({ length: 8 }, (_, i) => ph('Gleichmässig gleiten, ruhig atmen', 0.14, cross(i + 1), 'gleich')), [{ typ: 'griffe' }, { typ: 'band', art: 'stange', stuecke: [['zehenL', [0.13, 0.32, -0.85]], ['zehenR', [-0.13, 0.32, -0.85]], ['zehenL', [0.27, 0.3, 0.62]], ['zehenR', [-0.27, 0.3, 0.62]], ['handL', [0.27, 0.3, 0.62]], ['handR', [-0.27, 0.3, 0.62]]] }, { typ: 'saeule', von: [0, 0.03, -0.95], bis: [0, 0.03, 0.7], radius: 0.035 }, ...[-0.85, 0.62].flatMap((z) => [{ typ: 'saeule', von: [-0.3, 0.03, z], bis: [0.3, 0.03, z], radius: 0.03 }, { typ: 'saeule', von: [0, 0.03, z], bis: [0, 0.32, z], radius: 0.03 }, { typ: 'saeule', von: [-0.27, 0.32, z], bis: [0.27, 0.32, z], radius: 0.022 }])], 60, 'faust'));
  const STEP = (o, u) => ({ [`bein${o}`]: { fuss: [0.12, 0.34, 0.14], kippe: 4 }, [`bein${u}`]: { fuss: [0.12, 0.13, 0.12], kippe: 0 } });
  const GELAENDER = { griffort: [0.3, 1.18, 0.34], finger: [0, -0.2, 1], flaeche: [-0.3, -1, 0], ellbogen: [0.6, -0.4, -1] };
  a('stepper', p({ becken: [1.03, 0], neigung: 12, ruecken: 0, kopf: -6, bein: { zehen: 2, knie: [0, 0, 1] }, arm: GELAENDER, ...STEP('L', 'R') }, [ph('Links drücken, ruhig atmen', 0.6, STEP('R', 'L')), ph('Rechts drücken, ruhig atmen', 0.6)], [{ typ: 'band', art: 'stange', stuecke: [['zehenL', [0.12, 0.22, 0.75]], ['zehenR', [-0.12, 0.22, 0.75]]] }, { typ: 'saeule', von: [0, 0.03, -0.35], bis: [0, 0.03, 0.8], radius: 0.035 }, { typ: 'saeule', von: [-0.3, 0.03, 0.75], bis: [0.3, 0.03, 0.75], radius: 0.03 }, { typ: 'saeule', von: [-0.25, 0.03, -0.35], bis: [0.25, 0.03, -0.35], radius: 0.03 }, ...[-0.3, 0.3].flatMap((x) => [{ typ: 'saeule', von: [x, 0.03, 0.75], bis: [x, 1.2, 0.6], radius: 0.022 }, { typ: 'saeule', von: [x, 1.18, 0.6], bis: [x, 1.18, 0.1], radius: 0.018 }]), { typ: 'saeule', von: [-0.13, 0.22, 0.75], bis: [0.13, 0.22, 0.75], radius: 0.025 }, { typ: 'saeule', von: [0, 0.03, 0.75], bis: [0, 0.22, 0.75], radius: 0.03 }], 55, 'faust'));
  // Rudergerät: Der Sitz fährt auf der Schiene, der Griff hängt am Seil
  const FEST = { knoechel: [0.1, 0.3, 0.5], zehen: 4, kippe: -40, knie: [0.12, 1, 0.2] };
  const RUD = (z, neigung, y, gz) => ({ becken: [0.42, z], neigung, orte: { sitz: [0, 0.315, z] }, arm: { stange: [y, gz], breite: 0.2, griff: 'ober', ellbogen: [0.35, -0.5, -1] } });
  const R0 = { ...RUD(0.16, 24, 0.72, 0.68), ruecken: 6, kopf: -8, bein: FEST };
  const R1 = RUD(-0.27, 14, 0.72, 0.36);
  const R2 = RUD(-0.29, -16, 0.7, -0.17);
  a('rudergeraet', p(R0, [ph('Mit den Beinen drücken', 0.75, R1, 'an'), ph('Griff zum Bauch ziehen, ausatmen', 0.45, R2, 'aus'), ph('Kurz halten', 0.15, R2), ph('Arme strecken, nach vorne neigen', 0.7, R1, 'an'), ph('Nach vorne rollen, einatmen', 0.95, {}, 'aus')], [{ typ: 'stab', laenge: 0.5, holzig: false }, { typ: 'band', art: 'kabel', stuecke: [['haende', [0, 0.55, 0.85]]] }, { typ: 'walze', an: 'huefte', breite: 0.26, radius: 0.04, versatz: [-0.135, 0] }, { typ: 'saeule', von: [0, 0.24, -0.75], bis: [0, 0.24, 0.85], radius: 0.035 }, { typ: 'saeule', von: [0, 0.03, -0.72], bis: [0, 0.24, -0.72], radius: 0.03 }, { typ: 'saeule', von: [-0.25, 0.03, -0.72], bis: [0.25, 0.03, -0.72], radius: 0.025 }, { typ: 'saeule', von: [0, 0.03, 0.85], bis: [0, 0.75, 0.85], radius: 0.05 }, { typ: 'saeule', von: [-0.25, 0.03, 0.85], bis: [0.25, 0.03, 0.85], radius: 0.025 }, { typ: 'polster', mitte: [0, 0.3, 0.6], winkel: 130, laenge: 0.28, breite: 0.34 }], 70, 'faust'));

  // ---------- Sprünge
  const HINTENARM = { ober: [0.2, -0.8, -1], unter: [0, -1, -0.4], flaeche: [-1, 0, 0] };
  const VORARM = { ober: [0.15, 0.3, 1], unter: [0, 0.6, 1], flaeche: [-1, 0, 0] };
  const HOCHARM = { ober: [0.3, 1, 0.1], unter: [0.05, 1, 0.1], flaeche: [-1, 0, 0] };
  // Der Armschwung verteilt sich auf Absprung und Flug, sonst reisst er die Arme herum
  const HALBARM = { ober: [0.15, -0.6, 0.6], unter: [0, -0.1, 1], flaeche: [-1, 0, 0] };
  const SENKARM = { ober: [0.2, -1, -0.2], unter: [0, -0.8, 0.5], flaeche: [-1, 0, 0] };
  const TIEF = { becken: [0.68, -0.14], neigung: 28, kopf: -14, arm: HINTENARM };
  const BEREIT = stehend(NEB, { bein: bein(0.14, 6) });
  const F = (x, y, z, kippe = 0) => ({ fuss: [x, y, z], kippe });
  // Sprung an Ort: tief, abdrücken, Flughaltung, landen
  const hoch = (flug, { arm = HOCHARM, tief = TIEF, hoehe = 1.2, start = BEREIT, blick = 55, text = 'In der Luft', geraete } = {}) => p(start, [ph('In die Knie, einatmen', 0.7, tief), ph('Abspringen, ausatmen', 0.28, { becken: [1.0, 0.03], bein: { kippe: 42 }, arm: HALBARM }, 'an'), ph(text, 0.22, { becken: [hoehe, 0], arm, ...flug }, 'aus'), ph('Landen', 0.24, { becken: [0.96, 0.02], bein: { kippe: 32 }, arm: VORARM }, 'an'), ph('Weich abfedern', 0.35, { ...tief, arm: SENKARM }, 'aus'), ph('Aufrichten', 0.8)], geraete, blick);
  a('raketensprung', hoch({ bein: F(0.12, 0.26, 0.02, 55) }));
  a('hocksprung', hoch({ bein: F(0.13, 0.62, 0.32, 10), neigung: 14 }, { arm: VORARM, hoehe: 1.2 }));
  a('fersen-zum-gesaess-sprung', hoch({ bein: F(0.1, 0.72, -0.34, 105) }, { arm: { ober: [0.2, -1, 0.2], unter: [0, -0.2, 1], flaeche: [-1, 0, 0] } }));
  a('sternsprung', hoch({ bein: { ober: [0.75, -1, 0.05], unter: [0.7, -1, 0], zehen: 20, kippe: 45 }, arm: { ober: [1, 0.75, 0.05], unter: [0.9, 0.9, 0.05], flaeche: [0, 0, 1] } }, { arm: { ober: [1, 0.2, 0.1], unter: [0.9, 0.3, 0.2], flaeche: [0, 0, 1] }, blick: 20, hoehe: 1.25 }));
  // Sprung nach vorne; der Film beginnt danach wieder am Anfang
  const LANDET = (z) => ({ becken: [0.66, z - 0.16], neigung: 30, kopf: -14, bein: { ...F(0.16, 0, z + 0.06), zehen: 6 }, arm: VORARM });
  const weitsprung = (z, h = 0.24) => p({ ...stehend(NEB, { becken: [0.93, -z], bein: { ...bein(0.15, 6, 0.12 - z) } }) }, [ph('In die Knie, Arme zurück', 0.7, { ...TIEF, becken: [0.66, -z - 0.14] }), ph('Abspringen, ausatmen', 0.32, { becken: [0.95, -z + 0.3], neigung: 24, bein: { kippe: 58 }, arm: HALBARM }, 'an'), ph('Fliegen', 0.22, { becken: [0.98 + h / 2, -z * 0.1 + 0.1], neigung: 18, bein: F(0.15, h + 0.12, -z * 0.1 + 0.12, 25), arm: VORARM }, 'gleich'), ph('Weich landen', 0.24, LANDET(z), 'aus'), ph('Kurz halten', 0.35, LANDET(z)), ph('Aufrichten', 0.8, { becken: [0.93, z], bein: { ...bein(0.15, 6, z + 0.06) } }), ph('Kurz stehen', 0.4, { becken: [0.93, z], bein: { ...bein(0.15, 6, z + 0.06) } })], undefined, 75);
  a('standweitsprung', weitsprung(0.6));
  a('froschspruenge', weitsprung(0.42, 0.34));
  // Seitlich hin und her, x = Mitte des Körpers
  const SF = (x, y, k = 0) => ({ beinL: { ...F(0.1 + x, y, 0.12, k), zehen: 4 }, beinR: { ...F(0.1 - x, y, 0.12, k), zehen: 4 } });
  const SEIT = (x) => ({ becken: [x, 0.76, -0.08], neigung: 22, ruecken: 0, kopf: -10, arm: { ober: [0.3, -1, 0.2], unter: [-0.1, 0, 1], flaeche: [-1, 0, 0] }, bein: { knie: [0, 0, 1] }, ...SF(x, 0) });
  const seitlich = (b, h, geraete) => p(SEIT(-b), [1, -1].flatMap((v) => [ph('Zur Seite springen, ausatmen', 0.24, { ...SEIT(0), becken: [0, 0.9 + h, 0], ...SF(0, h, 25) }, 'an'), ph('Weich landen', 0.24, SEIT(v * b), 'aus'), ph('Kurz stabil bleiben', 0.35, SEIT(v * b))]), geraete, 15);
  a('seitliche-spruenge', seitlich(0.32, 0.12));
  a('sprung-ueber-die-bank', seitlich(0.52, 0.62, [{ typ: 'bank', mitte: [0, 0.05] }]));
  for (const f of alle['sprung-ueber-die-bank'].phasen) if (f.text.startsWith('Zur')) f.sekunden = 0.32;
  const EB = (s) => { const v = vz(s); return { becken: [v * 0.3, 0.8, -0.06], neigung: 24, wende: v * 10, [`bein${s}`]: { fuss: [0.34, 0, 0.12], zehen: 4, kippe: 0, knie: [0, 0, 1] }, [`bein${andere(s)}`]: { fuss: [-0.12, 0.2, -0.32], zehen: 0, kippe: 70, knie: [0.1, 0, 1] }, [`arm${andere(s)}`]: { ober: [0.15, -1, 0.7], unter: [-0.4, 0.1, 1], flaeche: [-1, 0, 0] }, [`arm${s}`]: { ober: [0.3, -1, -0.6], unter: [0, -0.5, 1], flaeche: [-1, 0, 0] } }; };
  const EM = { becken: [0, 0.98, 0], neigung: 14, bein: { fuss: [0.1, 0.18, 0.0], zehen: 0, kippe: 40, knie: [0, 0, 1] } };
  a('einbeinige-seitspruenge', p({ ruecken: 0, kopf: -10, ...EB('R') }, ['L', 'R'].flatMap((s) => [ph('Zur Seite abspringen, ausatmen', 0.3, { ...EM }, 'an'), ph('Auf einem Bein landen', 0.3, EB(s), 'aus'), ph('Stabil bleiben', 0.5, EB(s))]), undefined, 20));
  const DZ = (s, z) => { const e = EB(s); return { ...e, becken: [e.becken[0], 0.8, z - 0.06], [`bein${s}`]: { ...e[`bein${s}`], fuss: [0.34, 0, z + 0.12] }, [`bein${andere(s)}`]: { ...e[`bein${andere(s)}`], fuss: [-0.12, 0.2, z - 0.32] } }; };
  const DM = (z) => ({ becken: [0, 0.98, z], neigung: 18, bein: { fuss: [0.1, 0.18, z], zehen: 0, kippe: 40, knie: [0, 0, 1] } });
  a('diagonale-spruenge', p({ ruecken: 0, kopf: -10, ...DZ('R', -0.6) }, [['L', -0.2], ['R', 0.2], ['L', 0.6]].flatMap(([s, z]) => [ph('Schräg nach vorne springen', 0.3, DM(z - 0.2), 'an'), ph('Auf einem Bein landen', 0.3, DZ(s, z), 'aus'), ph('Stabil bleiben', 0.4, DZ(s, z))]), undefined, 35));
  // Ausfallschritt-Sprünge
  const AF = (s, t = 0.56) => ({ becken: [t, 0], neigung: 8, [`bein${s}`]: { fuss: [0.11, 0, 0.44], zehen: 4, kippe: 0, knie: [0, 0, 1] }, [`bein${andere(s)}`]: { fuss: [0.11, 0, -0.44], zehen: 0, kippe: 55, knie: [0, 0, 1] }, [`arm${andere(s)}`]: { ober: [0.15, -1, 0.7], unter: [-0.1, 0.4, 1], flaeche: [-1, 0, 0] }, [`arm${s}`]: { ober: [0.2, -1, -0.8], unter: [0, -0.5, 1], flaeche: [-1, 0, 0] } });
  const AL = (s, d) => ({ ...AF(s), becken: [1.12, 0], [`bein${s}`]: { fuss: [0.11, 0.22, d], zehen: 2, kippe: 25, knie: [0, 0, 1] }, [`bein${andere(s)}`]: { fuss: [0.11, 0.22, -d], zehen: 0, kippe: 50, knie: [0, 0, 1] } });
  const wechselsprung = (d) => p({ ruecken: 0, kopf: 0, ...AF('L') }, ['L', 'R'].flatMap((s) => { const o = andere(s); return [ph('Abspringen, ausatmen', 0.26, AL(s, d), 'an'), ph('Beine wechseln', 0.24, AL(o, d), 'gleich'), ph('Weich landen', 0.26, AF(o), 'aus'), ph('Kurz stabil bleiben', 0.4, AF(o))]; }), undefined, 65);
  a('ausfallschritt-sprung-im-wechsel', wechselsprung(0.14));
  a('scherensprung', wechselsprung(0.4));
  for (const f of alle.scherensprung.phasen) if (f.text === 'Beine wechseln') f.text = 'Beine wie eine Schere wechseln';
  a('ausfallschritt-sprung', p({ ruecken: 0, kopf: 0, ...AF('L') }, [ph('Hoch springen, ausatmen', 0.3, { ...AL('L', 0.34), becken: [1.14, 0] }, 'an'), ph('Weich landen', 0.3, {}, 'aus'), ph('Kurz stabil bleiben', 0.6)], undefined, 65));
  // Kiste: Oberkante in 45 cm, abwechselnd hochspringen und heruntersteigen
  const KISTE = (o = {}) => ({ typ: 'box', mitte: [0, 0.45], hoehe: 0.45, breite: 0.6, tiefe: 0.5, ...o });
  const OBEN = (z = 0.42, h = 0.45) => ({ becken: [0.93 + h, z - 0.12], neigung: 0, kopf: 0, bein: { ...F(0.14, h, z), zehen: 6 } });
  const HINUNTER = (h, z, vor = -0.32) => [ph('Heruntersteigen', 0.6, { becken: [h + 0.62, z - 0.24], neigung: 14, bein: { ...F(0.14, h, z), zehen: 6 }, beinL: { ...F(0.14, h * 0.5, vor + 0.12, 30) } }), ph('Heruntersteigen', 0.5, { becken: [0.84, vor + 0.08], neigung: 14, bein: { zehen: 6 }, beinL: F(0.14, 0, vor, 12), beinR: F(0.14, h, z - 0.02, 10) }), ph('Bereit machen', 0.6)];
  const kiste = (start, tief, erst = []) => p(start, [...erst, ph('In die Knie, Arme zurück', 0.6, tief), ph('Abspringen, ausatmen', 0.34, { becken: [1.0, -0.24], neigung: 16, bein: { kippe: 48 }, arm: HALBARM }, 'an'), ph('Auf die Kiste', 0.22, { becken: [1.22, 0.08], neigung: 22, bein: F(0.14, 0.58, 0.2, 15), arm: VORARM }, 'gleich'), ph('Weich landen', 0.24, { becken: [1.12, 0.22], neigung: 30, kopf: -14, bein: F(0.14, 0.45, 0.42), arm: VORARM }, 'aus'), ph('Aufrichten', 0.6, OBEN()), ...HINUNTER(0.45, 0.42)], [KISTE()], 65);
  const VORKISTE = stehend(NEB, { becken: [0.93, -0.44], bein: bein(0.14, 6, -0.32) });
  a('einzelner-sprung-auf-die-box', kiste(VORKISTE, { ...TIEF, becken: [0.68, -0.58] }));
  a('spruenge-auf-die-box', kiste(VORKISTE, { ...TIEF, becken: [0.72, -0.56] }));
  for (const f of alle['spruenge-auf-die-box'].phasen) f.sekunden *= 0.8;
  a('seitlicher-sprung-auf-die-box', p(stehend(NEB, { becken: [-0.45, 0.93, 0], beinL: { ...bein(-0.33, 4) }, beinR: { ...bein(0.57, 4) } }), [ph('In die Knie, Arme zurück', 0.6, { ...TIEF, becken: [-0.45, 0.7, -0.14] }), ph('Seitlich abspringen, ausatmen', 0.26, { becken: [-0.2, 1.08, 0], neigung: 12, arm: HALBARM, bein: { kippe: 40 }, beinL: F(-0.2, 0.42, 0.12), beinR: F(0.42, 0.22, 0.12) }, 'an'), ph('Auf die Kiste', 0.22, { becken: [0.12, 1.2, 0], neigung: 18, arm: VORARM, beinL: F(0.24, 0.52, 0.12), beinR: F(0.0, 0.55, 0.12) }, 'gleich'), ph('Weich landen', 0.24, { becken: [0.2, 1.08, -0.1], neigung: 28, kopf: -12, arm: VORARM, beinL: F(0.32, 0.4, 0.12), beinR: F(-0.08, 0.4, 0.12) }, 'aus'), ph('Aufrichten', 0.6, { becken: [0.2, 1.33, 0], beinL: F(0.32, 0.4, 0.12), beinR: F(-0.08, 0.4, 0.12) }), ph('Seitlich heruntersteigen', 0.7, { becken: [-0.12, 0.92, -0.08], neigung: 18, beinL: F(0.14, 0.4, 0.12), beinR: F(0.42, 0.02, 0.12, 20) }), ph('Bereit machen', 0.7)], [KISTE({ mitte: [0.2, 0.1], hoehe: 0.4, breite: 0.5, tiefe: 0.55 })], 20));
  a('sprung-auf-die-box-aus-dem-sitzen', p({ becken: [0.545, -0.62], neigung: 4, ruecken: 0, kopf: 0, bein: { ...F(0.16, 0, -0.2), zehen: 8, knie: [0.1, 0.4, 1] }, arm: NEB }, [ph('Vorlehnen, Arme zurück', 0.5, { becken: [0.56, -0.6], neigung: 36, kopf: -14, arm: HINTENARM }), ph('Abspringen, ausatmen', 0.34, { becken: [0.98, -0.18], neigung: 20, bein: { kippe: 46 }, arm: HALBARM }, 'an'), ph('Auf die Kiste', 0.24, { becken: [1.2, 0.2], neigung: 24, bein: F(0.15, 0.56, 0.3, 15), arm: VORARM }, 'gleich'), ph('Weich landen', 0.24, { becken: [1.05, 0.34], neigung: 32, kopf: -14, bein: F(0.15, 0.4, 0.54), arm: VORARM }, 'aus'), ph('Aufrichten', 0.6, OBEN(0.54, 0.4)), ph('Kurz stehen', 0.6, OBEN(0.54, 0.4))], [{ typ: 'bank', mitte: [0, -0.68], quer: true }, KISTE({ mitte: [0, 0.57], hoehe: 0.4 })], 68));
  // Abwechselnd ein Fuss auf der Erhöhung
  const HB = 0.3;
  const WE = (s) => ({ becken: [0.92, 0.02], neigung: 12, [`bein${s}`]: { ...F(0.12, HB, 0.34), zehen: 4 }, [`bein${andere(s)}`]: { ...F(0.12, 0, -0.08, 8), zehen: 4 }, [`arm${andere(s)}`]: { ober: [0.15, -1, 0.7], unter: [-0.1, 0.5, 1], flaeche: [-1, 0, 0] }, [`arm${s}`]: { ober: [0.2, -1, -0.8], unter: [0, -0.5, 1], flaeche: [-1, 0, 0] } });
  const WL = { becken: [1.26, 0.06], neigung: 6, beinL: F(0.12, 0.36, 0.13, 35), beinR: F(0.12, 0.36, 0.13, 35), arm: { ober: [0.15, -1, 0.2], unter: [0, 0.3, 1], flaeche: [-1, 0, 0] } };
  a('wechselspruenge-auf-der-erhoehung', p({ ruecken: 0, kopf: -4, bein: { zehen: 4, knie: [0, 0, 1] }, ...WE('L') }, ['R', 'L'].flatMap((s) => [ph('Kräftig hochspringen, ausatmen', 0.3, WL, 'an'), ph('Füsse wechseln und landen', 0.3, WE(s), 'aus'), ph('Kurz abfedern', 0.25, { ...WE(s), becken: [0.86, 0.0] })]), [KISTE({ mitte: [0, 0.42], hoehe: HB, breite: 0.6, tiefe: 0.36 })], 60));
  const SB = 0.2;
  const BX = (x, l, r) => ({ becken: [x, 0.8 + (l[1] + r[1]) / 2, -0.06], neigung: 16, beinL: { ...F(l[0], l[1], 0.12), zehen: 4 }, beinR: { ...F(-r[0], r[1], 0.12), zehen: 4 } });
  // l und r: Ort des Fusses quer im Raum und Höhe
  const UE = [BX(-0.12, [0, SB], [-0.42, 0]), BX(0, [0.12, SB], [-0.08, SB]), BX(0.12, [0.42, 0], [0, SB])];
  a('seitliche-schritte-ueber-die-box', p({ ruecken: 0, kopf: -6, arm: { ober: [0.3, -1, 0.2], unter: [-0.1, 0.1, 1], flaeche: [-1, 0, 0] }, bein: { knie: [0, 0, 1] }, ...UE[0] }, [ph('Seitlich auf die Kiste', 0.35, UE[1]), ph('Auf der anderen Seite herunter', 0.35, UE[2]), ph('Seitlich auf die Kiste', 0.35, UE[1]), ph('Auf der anderen Seite herunter', 0.35, {})], [KISTE({ mitte: [0, 0.1], hoehe: SB, breite: 0.44, tiefe: 0.5 })], 20));
  // Burpee
  const HAND = { hand: [0.2, 0.05, 0.42], ellbogen: [0.8, 0, -0.6], finger: [0, 0, 1], flaeche: [0, -1, 0] };
  const HOCKE = { becken: [0.36, -0.12], neigung: 66, kopf: -10, bein: { ...F(0.16, 0, 0.12, 30), zehen: 8, knie: [0.4, 0.2, 1] }, arm: HAND };
  const STUETZ = { becken: [0.42, -0.08], neigung: 76, kopf: -6, bein: { ...F(0.1, 0, -0.84, 52), zehen: 0, knie: [0, 0, 1] }, arm: HAND };
  const HUPF = { becken: [0.56, -0.12], neigung: 72, kopf: -8, bein: { ...F(0.13, 0.12, -0.34, 50), zehen: 4, knie: [0.1, 0.1, 1] }, arm: HAND };
  a('burpees', p(BEREIT, [ph('Hände auf den Boden', 0.55, HOCKE), ph('Füsse nach hinten springen', 0.18, HUPF, 'gleich'), ph('Füsse nach hinten springen', 0.18, STUETZ, 'aus'), ph('Kurz stabil bleiben', 0.2, STUETZ), ph('Füsse nach vorne springen', 0.18, HUPF, 'gleich'), ph('Füsse nach vorne springen', 0.18, HOCKE, 'aus'), ph('Abspringen, ausatmen', 0.4, { becken: [1.0, 0.03], bein: { kippe: 42 }, arm: VORARM }, 'an'), ph('In der Luft', 0.18, { becken: [1.14, 0], bein: F(0.13, 0.18, 0.1, 50), arm: HOCHARM }, 'aus'), ph('Weich landen', 0.24, { becken: [0.86, -0.05], neigung: 12, arm: VORARM }, 'an'), ph('Aufrichten', 0.35, {}, 'aus')], undefined, 65));

  // ---------- Medizinball: Der Ball fliegt nach dem Wurf weiter und kommt zurück
  const MB = (y, z, griff = {}) => ({ arm: { hand: [0.13, y, z - 0.03], ellbogen: [0.8, -1, -0.2], finger: [-0.15, 0.3, 1], flaeche: [-1, 0, 0], ...griff }, orte: { ball: [0, y + 0.02, z + 0.05] } });
  const BALL = { typ: 'ball', radius: 0.12, ort: 'ball' };
  const leer = (m, ball) => ({ ...m, orte: { ball } });
  const V1 = MB(1.3, 0.24); const V2 = MB(1.34, 0.5);
  a('brustpass-mit-medizinball', p(stehend({}, { becken: [0.9, 0], neigung: 4, bein: bein(0.16, 6, 0.1), ...V1 }), [ph('Ball wegstossen, ausatmen', 0.3, V2, 'an'), ph('Ball fliegt zur Wand', 0.35, leer(V2, [0, 1.3, 1.42]), 'gleich'), ph('Ball kommt zurück', 0.4, V2, 'gleich'), ph('Auffangen, einatmen', 0.45, {}, 'aus'), ph('Bereit machen', 0.5)], [BALL, { typ: 'wand', z: 1.55 }], 55));
  const UK = { finger: [-0.1, 1, -0.1], flaeche: [-1, 0, 0], ellbogen: [1, 0, 0.4] };
  const O1 = MB(1.88, -0.12, UK); const O2 = MB(1.72, 0.38, { finger: [-0.1, 0.6, 1], ellbogen: [1, -0.3, 0], flaeche: [-1, 0, 0] });
  a('medizinball-ueber-kopf-werfen', p(stehend({}, { becken: [0.9, 0], bein: bein(0.16, 6, 0.1), ...O1, neigung: -4, ruecken: -6 }), [ph('Ball nach vorne werfen, ausatmen', 0.35, { neigung: 10, ruecken: 8, ...O2 }, 'an'), ph('Ball fliegt zur Wand', 0.35, { neigung: 12, ruecken: 8, ...leer(O2, [0, 1.6, 1.42]) }, 'gleich'), ph('Ball kommt zurück', 0.4, { neigung: 10, ruecken: 6, ...O2 }, 'gleich'), ph('Über den Kopf, einatmen', 0.7), ph('Bereit machen', 0.3)], [BALL, { typ: 'wand', z: 1.55 }], 55));
  const W0 = MB(1.86, 0.02, UK); const W1 = { becken: [0.78, -0.16], neigung: 40, ruecken: 14, ...MB(0.76, 0.42, { finger: [-0.1, -0.7, 0.7], ellbogen: [1, 0.2, -0.4] }) };
  a('medizinball-auf-den-boden-werfen', p(stehend({}, { bein: bein(0.18, 8), ...W0 }), [ph('Kräftig nach unten werfen, ausatmen', 0.32, W1, 'an'), ph('Ball springt hoch', 0.14, { ...W1, orte: { ball: [0, 0.12, 0.5] } }, 'gleich'), ph('Ball springt hoch', 0.24, W1, 'aus'), ph('Auffangen', 0.2, W1), ph('Über den Kopf, einatmen', 0.9), ph('Kurz halten', 0.3)], [BALL], 60));
  const H1 = { becken: [0.56, -0.2], neigung: 30, kopf: -14, ...MB(0.92, 0.24) };
  const H2 = { becken: [0.99, 0.03], bein: { kippe: 36 }, ...MB(1.92, 0.12, UK) };
  a('medizinball-aus-der-hocke-hochwerfen', p(stehend({}, { bein: bein(0.2, 12), ...MB(1.26, 0.24) }), [ph('In die Hocke, einatmen', 1, H1), ph('Hochwerfen, ausatmen', 0.42, H2, 'an'), ph('Ball fliegt hoch', 0.36, { ...leer(H2, [0, 2.5, 0.17]) }, 'aus'), ph('Ball kommt zurück', 0.36, { ...H2, becken: [0.93, 0], bein: { kippe: 0 } }, 'an'), ph('Auffangen', 0.6), ph('Bereit machen', 0.3)], [BALL], 50));
  const LB = (y, z = -0.36) => ({ arm: { hand: [0.12, y, z], ellbogen: [1, -0.3, 0.4], finger: [-0.2, 1, 0.1], flaeche: [-0.8, 0.5, 0] }, orte: { ball: [0, y + 0.15, z] } });
  a('medizinball-im-liegen-hochstossen', p({ ...RUECKENLAGE, becken: [0.13, 0], kopf: 5, bein: { fuss: [0.13, 0, 0.5], zehen: 4, knie: [0.02, 1, 0.3] }, ...LB(0.36) }, [ph('Ball hochstossen, ausatmen', 0.35, LB(0.6), 'an'), ph('Ball fliegt hoch', 0.32, leer(LB(0.6), [0, 1.25, -0.36]), 'aus'), ph('Ball kommt zurück', 0.32, LB(0.6), 'an'), ph('Auffangen, einatmen', 0.5, {}, 'aus'), ph('Bereit machen', 0.4)], [BALL, { typ: 'matte', mitte: [0, -0.1] }], 65));
  const MD = { bezug: 'brust', hand: [0.13, 0.4, 0.38], ellbogen: [0.8, -1, -0.2], finger: [-0.15, 0.2, 1], flaeche: [-1, 0, 0] };
  a('medizinball-seitlich-drehen', p({ ...stehend(MD, { bein: bein(0.2, 8), becken: [0.89, 0], neigung: 6 }) }, abwechselnd('Oberkörper drehen, ausatmen', 'Zur Mitte, einatmen', (s) => ({ drehung: vz(s) * 14, wende: vz(s) * 44, [`bein${andere(s)}`]: { kippe: 18 } }), [0.7, 0.15, 0.7, 0.1]), [{ ...BALL, ort: { brust: [0, 0.42, 0.45] } }], 30));
  const RW = { becken: [0.72, -0.2], neigung: 48, kopf: -16, bein: { kippe: 0 }, ...MB(0.55, 0.28, { finger: [-0.1, -0.8, 0.6], ellbogen: [1, 0.2, -0.4] }) };
  const RO = { becken: [0.98, 0.04], neigung: -10, ruecken: -10, bein: { kippe: 34 }, ...MB(1.86, -0.06, UK) };
  a('medizinball-rueckwaerts-werfen', p(stehend({}, { bein: bein(0.2, 8), ...MB(1.0, 0.3, { finger: [-0.1, -0.4, 0.9] }) }), [ph('Hüfte zurück, einatmen', 0.9, RW), ph('Hüfte strecken und hochziehen', 0.26, { becken: [0.95, 0.02], neigung: 2, bein: { kippe: 20 }, ...MB(1.4, 0.46, { finger: [-0.1, 0.4, 1] }) }, 'an'), ph('Nach hinten werfen, ausatmen', 0.22, RO, 'gleich'), ph('Ball fliegt nach hinten', 0.3, leer(RO, [0, 2.15, -0.9]), 'gleich'), ph('Ball fliegt nach hinten', 0.3, { ...leer(RO, [0, 1.75, -1.9]), becken: [0.93, 0], bein: { kippe: 0 } }, 'gleich'), ph('Aufrecht stehen', 0.5, leer(MB(1.0, 0.3), [0, 0.12, -2.8]))], [BALL], 65));

  // Hindernisse und Last
  const HUERDE = [-0.4, 0.4].flatMap((x) => [{ typ: 'saeule', von: [x, 0.02, 0], bis: [x, 0.32, 0], radius: 0.016 }, { typ: 'saeule', von: [x, 0.02, -0.18], bis: [x, 0.02, 0.18], radius: 0.016 }]).concat({ typ: 'saeule', von: [-0.4, 0.32, 0], bis: [0.4, 0.32, 0], radius: 0.018 });
  const ueberHindernis = (h, geraete) => { const w = weitsprung(0.55, h); w.geraete = geraete; const f = w.phasen[2]; f.ziel = { ...f.ziel, becken: [1.02 + h * 0.9, 0], neigung: 14, bein: F(0.15, h + 0.22, 0.12, 15) }; return w; };
  a('huerdenspruenge', ueberHindernis(0.32, HUERDE));
  a('spruenge-ueber-huetchen', ueberHindernis(0.14, [{ typ: 'huetchen' }]));
  a('marschieren-mit-rucksack', gehen({ takt: 0.3, neigung: 7, geraete: [{ typ: 'rucksack' }], text: 'Aufrecht gehen, gleichmässig atmen' }));
  // Schlitten: Der Körper liegt schräg gegen die Stangen, die Beine drücken nach hinten weg
  const s = lauf({ lagen: [[0, 0.02, 24], [0, -0.26, 38], [0, -0.52, 58], [0.12, -0.2, 45]], becken: [0.74, 0.76], takt: 0.3, neigung: 52, text: 'Mit kurzen Schritten drücken, weiteratmen', blick: 65 });
  const GREIFT = { arm: { griffort: [0.22, 0.86, 0.86], finger: [0, -0.1, 1], flaeche: [-1, 0, 0], ellbogen: [0.6, -1, -0.3] } };
  for (const x of [s.start, ...s.phasen.map((q) => q.ziel)]) { delete x.armL; delete x.armR; x.kopf = -20; x.wende = 0; x.arm = GREIFT.arm; }
  a('schlitten-schieben', { ...s, griff: 'faust', geraete: [...[-0.22, 0.22].flatMap((x) => [{ typ: 'saeule', von: [x, 0.05, 0.9], bis: [x, 1.05, 0.9], radius: 0.022 }, { typ: 'saeule', von: [x, 0.03, 0.75], bis: [x, 0.03, 1.55], radius: 0.03 }]), ...[0.9, 1.45].map((z) => ({ typ: 'saeule', von: [-0.22, 0.06, z], bis: [0.22, 0.06, z], radius: 0.03 })), { typ: 'box', mitte: [0, 1.2], hoehe: 0.2, breite: 0.36, tiefe: 0.36, boden: 0.08 }] });
};
