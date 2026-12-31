// Kraftübungen mit Kurzhantel, Langhantel, Kettlebell und Körpergewicht
export default ({ a, ph, ueber, einfach, HOCH, RUNTER, ZUG, LANGHANTEL, SZ, bein, stehend, RUECKENLAGE, TIEF, RACK, BANK, AUF_BANK, AUF_SCHRAEG, SCHRAEGBANK, AUF_NEGATIV, NEGATIVBANK, HANTELN, HAENGT, STANGE, HUEFTE, VIER, MATTE, LOCKER, griffTief, variante, folge, abwechselnd }) => {
  const HL = { typ: 'kurzhantel', seite: 'R' };
  const KB = { typ: 'kettlebells' };
  const KBR = { typ: 'kettlebells', seite: 'R' };
  const FBANK = { typ: 'bank', mitte: [0, 0] };
  const QBANK = { typ: 'bank', mitte: [0, 0], quer: true }; // quer, damit die Unterschenkel frei sind
  const SITZBEIN = { fuss: [0.15, 0, 0.5], zehen: 8, knie: [0.1, 1, 0.6] };
  const sitzend = (arm, o = {}) => ({ becken: [0.545, 0], neigung: 0, ruecken: 0, kopf: 0, bein: SITZBEIN, arm, ...o });
  const T = { t: [1.4, 0.4, 1.9, 0.3], halt: 'Oben halten', ruhe: 'Unten hängen' };
  const D = { t: [1.5, 0.4, 1.9, 0.3], halt: 'Oben halten' };
  const p = (start, phasen, geraete, blickwinkel = 50, griff = 'faust') => ({ griff, geraete, blickwinkel, start, phasen });
  const BEUGE = ['Beugen, ausatmen', 'Strecken, einatmen'];
  const STRECKE = ['Strecken, ausatmen', 'Beugen, einatmen'];
  const SENKE = ['Senken, einatmen', 'Strecken, ausatmen'];

  // ---------- Curls
  const CU = { ober: [0.1, -1, 0], unter: [0.12, -1, 0.14], flaeche: [0, 0, 1] };
  const CO = { ober: [0.1, -1, 0.12], unter: [0.05, 0.9, 0.6], flaeche: [0, 0.55, -0.85] };
  const HU = { ober: [0.1, -1, -0.02], unter: [0.05, -1, 0.1], flaeche: [-1, 0, 0] };
  const HO = { ober: [0.1, -1, 0.12], unter: [0, 0.9, 0.6] };
  const imWechsel = (start, oben, g, w = 50) => p(start, abwechselnd(...BEUGE, (s) => ({ [`arm${s}`]: oben }), [1.2, 0.3, 1.5, 0.2]), g, w);
  a('bizepscurl-im-wechsel', imWechsel(stehend(CU), CO, [HANTELN]));
  a('hammercurl-im-wechsel', imWechsel(stehend(HU), HO, [HANTELN]));
  a('hammercurl-quer-vor-dem-koerper', imWechsel(stehend({ ...HU, ober: [0.16, -1, 0.06], unter: [0.12, -1, 0.26] }), { ober: [0.08, -1, 0.22], unter: [-0.62, 0.72, 0.6], flaeche: [-0.5, -0.5, -0.8] }, [HANTELN]));
  a('curl-im-sitzen-mit-kurzhanteln', p(sitzend({ ...CU, ober: [0.24, -1, -0.1], unter: [0.2, -1, 0.05] }), einfach(...BEUGE, { arm: { ...CO, ober: [0.2, -1, 0.1] } }, T), [HANTELN, FBANK]));
  a('curl-im-obergriff-mit-kurzhanteln', p(stehend({ ...CU, ober: [0.1, -1, 0.1], unter: [0.1, -1, 0.34], flaeche: [0, 0, -1] }), einfach(...BEUGE, { arm: { ...CO, flaeche: [0, -0.55, 0.85] } }, T), [HANTELN]));
  a('zottman-curl', p(stehend(CU), [ph('Beugen, Handfläche oben', 1.4, { arm: CO }), ph('Hände drehen', 0.45, { arm: { ...CO, flaeche: [-1, 0, 0] } }), ph('Hände drehen', 0.45, { arm: { ...CO, flaeche: [0, -0.55, 0.85] } }), ph('Strecken, Handrücken oben', 1.8, { arm: { ...CU, ober: [0.1, -1, 0.1], unter: [0.1, -1, 0.34], flaeche: [0, 0, -1] } }), ph('Hände drehen', 0.4, { arm: { ...CU, ober: [0.18, -1, 0.05], unter: [0.16, -1, 0.3], flaeche: [-1, 0, 0] } }), ph('Hände drehen', 0.4)], [HANTELN]));
  const LB = { ober: [0.08, -1, 0.02], unter: [0, -1, 0.2], griff: 'unter', ellbogen: [0.2, 0, -1] };
  const LBO = { ober: [0.08, -1, 0.12], unter: [0, 0.9, 0.62] };
  a('enger-curl-mit-sz-stange', p(stehend({ ...LB, breite: 0.09 }), einfach(...BEUGE, { arm: LBO }, T), [SZ]));
  a('enger-curl-mit-langhantel', p(stehend({ ...LB, breite: 0.12 }), einfach(...BEUGE, { arm: LBO }, T), [LANGHANTEL]));
  a('drag-curl-mit-langhantel', p(stehend({ ...LB, breite: 0.25 }), einfach(...BEUGE, { arm: { ober: [0.12, -0.72, -0.72], unter: [0, 0.42, 0.9] } }, T), [LANGHANTEL], 65));
  // Schrägbank mit 50 Grad
  const STEIL = { typ: 'bank', mitte: [0, 0.024], winkel: 50 };
  const AUF_STEIL = (arm) => ({ becken: [0.55, 0.1], neigung: -40, ruecken: 0, kopf: 6, bein: { fuss: [0.2, 0, 0.56], zehen: 10, knie: [0.2, 1, 0.5] }, arm });
  const SCU = { ober: [0.22, -1, -0.12], unter: [0.12, -1, 0.05], flaeche: [0, 0, 1] };
  const SCO = { ober: [0.22, -1, 0], unter: [0.05, 0.8, 0.75], flaeche: [0, 0.65, -0.75] };
  a('curl-auf-der-schraegbank', p(AUF_STEIL(SCU), einfach(...BEUGE, { arm: SCO }, T), [HANTELN, STEIL], 60));
  a('schraegbank-curl-im-wechsel', imWechsel(AUF_STEIL(SCU), SCO, [HANTELN, STEIL], 60));
  a('hammercurl-auf-der-schraegbank', p(AUF_STEIL({ ...SCU, flaeche: [-1, 0, 0] }), einfach(...BEUGE, { arm: { ...SCO, flaeche: [-1, 0, 0] } }, T), [HANTELN, STEIL], 60));
  // Curlpult
  const PULT = { typ: 'pult', mitte: [0.86, 0.24] };
  const AM_PULT = (arm) => sitzend(arm, { becken: [0.545, -0.06], neigung: 10, bein: { fuss: [0.26, 0, 0.4], zehen: 14, knie: [0.4, 1, 0.5] } });
  const PSITZ = { typ: 'sitz', mitte: [0, -0.14], hoehe: 0.445 };
  const PU = { ober: [0.02, -0.72, 0.7], unter: [0, -0.6, 0.8] };
  const PO = { ober: [0.02, -0.72, 0.7], unter: [0, 1, 0.12] };
  const pult = (breite, geraet, griff) => p(AM_PULT({ ...PU, breite, griff, ellbogen: [0.2, -1, -0.3] }), einfach(...BEUGE, { arm: PO }, T), [geraet, PULT, PSITZ], 62);
  a('curl-am-pult-mit-langhantel', pult(0.2, LANGHANTEL, 'unter'));
  a('curl-im-obergriff-am-pult', pult(0.135, SZ, 'ober'));
  const pultHantel = (flU, flO, g = HANTELN, o = {}) => p({ ...AM_PULT({ ...PU, flaeche: flU }), ...o }, einfach(...BEUGE, o.armL ? { armR: { ...PO, flaeche: flO } } : { arm: { ...PO, flaeche: flO } }, T), [g, PULT, PSITZ], 62);
  a('curl-am-pult-mit-kurzhanteln', pultHantel([0, 0.8, 0.6], [0, 0, -1]));
  a('hammercurl-am-pult', pultHantel([-1, 0, 0], [-1, 0, 0]));
  a('curl-am-pult-einarmig', pultHantel([0, 0.8, 0.6], [0, 0, -1], HL, { armL: { ober: [0.02, -0.72, 0.7], unter: [-0.8, 0.1, 0.35], flaeche: [0, -1, 0] } }));
  // Bäuchlings auf der Schrägbank
  const BSB = { typ: 'bank', mitte: [0, -0.3], winkel: 40, richtung: -1 };
  const BAUCH = (arm, o = {}) => ({ becken: [0.61, -0.32], neigung: 50, ruecken: 0, kopf: -6, bein: { fuss: [0.34, 0, -0.8], zehen: 14, kippe: 48, knie: [0.9, -0.2, 1] }, arm, ...o });
  a('curl-baeuchlings-auf-der-schraegbank', p(BAUCH({ ober: [0.1, -1, 0.05], unter: [0.05, -1, 0.12], flaeche: [0, 0, 1] }), einfach(...BEUGE, { arm: { ober: [0.1, -1, 0.1], unter: [0, 0.35, 1], flaeche: [0, 1, -0.35] } }, T), [HANTELN, BSB], 62));
  a('spider-curl-mit-sz-stange', p(BAUCH({ ober: [0.05, -1, 0.05], unter: [0, -1, 0.12], breite: 0.135, griff: 'unter', kante: 18, ellbogen: [0.2, 0, -1] }), einfach(...BEUGE, { arm: { ober: [0.05, -1, 0.12], unter: [0, 0.35, 1] } }, T), [SZ, BSB], 62));
  a('schulterblaetter-zusammenziehen-baeuchlings', p(BAUCH({ ober: [0.1, -1, 0.12], unter: [0.02, -1, 0.06], flaeche: [-1, 0, 0] }), einfach('Schulterblätter zusammen, ausatmen', 'Lösen, einatmen', { ruecken: -6, arm: { ober: [0.2, -1, -0.12], unter: [0.05, -1, 0] } }, { t: [1.2, 0.8, 1.4, 0.4] }), [HANTELN, BSB], 62));
  a('rudern-auf-der-schraegbank', p(BAUCH({ ober: [0.1, -1, 0.1], unter: [0.02, -1, 0.06], flaeche: [-1, 0, 0] }), einfach(...ZUG, { arm: { ober: [0.4, 0.05, -1], unter: [0.02, -1, 0.1] } }, T), [HANTELN, BSB], 62));
  a('bankziehen-auf-der-schraegbank', p(BAUCH({ ober: [0.12, -1, 0.1], unter: [0, -1, 0.06], breite: 0.33, griff: 'ober', ellbogen: [0.5, 0.4, -1] }), einfach(...ZUG, { arm: { ober: [0.75, -0.25, -0.75], unter: [0, -1, 0.15], breite: 0.4 } }, T), [LANGHANTEL, BSB], 62));
  // Konzentrationscurl: Ellbogen innen am Oberschenkel
  a('konzentrationscurl', p({ becken: [0.545, -0.06], neigung: 38, ruecken: 14, kopf: 4, bein: { fuss: [0.36, 0, 0.42], zehen: 24, knie: [0.6, 1, 0.5] }, armR: { ober: [-0.12, -1, 0.02], unter: [-0.1, -1, 0.1], flaeche: [-0.7, 0, 0.7] }, armL: { hand: [0.34, 0.6, 0.3], ellbogen: [1, 0.2, -0.4], finger: [0.2, -0.4, 1], flaeche: [0, -1, -0.2] } },
    einfach(...BEUGE, { armR: { ober: [-0.12, -1, 0.05], unter: [-0.15, 0.62, 0.55], flaeche: [0, 0.6, -0.7] } }, T), [HL, QBANK], -30));
  a('konzentrationscurl-im-stehen', p({ becken: [0.84, -0.2], neigung: 62, ruecken: 0, kopf: -6, bein: bein(0.2), armR: { ober: [0, -1, 0.03], unter: [0, -1, 0.08], flaeche: [0, 0, 1] }, armL: { hand: [0.2, 0.62, 0.12], ellbogen: [1, 0.2, -0.3], finger: [0, -0.6, 1], flaeche: [0, -0.8, -0.6] } },
    einfach(...BEUGE, { armR: { ober: [0, -1, 0.05], unter: [-0.15, 0.5, 0.8], flaeche: [0, 0.8, -0.5] } }, T), [HL], -50));

  // ---------- Unterarme: sitzend, Unterarme auf den Oberschenkeln
  const UA = (flaeche, hoch) => [{ becken: [0.545, -0.05], neigung: 34, ruecken: 12, kopf: 4, bein: { ...SITZBEIN, fuss: [0.13, 0, 0.44] }, arm: { ober: [0.0, -0.95, 0.3], unter: [-0.02, -0.1, 1], finger: [0, -0.75, 1], flaeche: [flaeche[0], flaeche[1], flaeche[2] * -0.75] } }, einfach(...HOCH, { arm: { finger: [0, hoch, 1], flaeche: [flaeche[0], flaeche[1], flaeche[2] * hoch] } }, { t: [1, 0.4, 1.4, 0.3], halt: 'Oben halten' })];
  a('handgelenk-beugen-mit-kurzhanteln', p(...UA([0, 1, -1], 0.6), [HANTELN, QBANK], 55));
  a('handgelenk-strecken-mit-kurzhanteln', p(...UA([0, -1, 1], 0.45), [HANTELN, QBANK], 55));
  a('handgelenk-beugen-mit-langhantel', p(...UA([0, 1, -1], 0.6), [LANGHANTEL, QBANK], 55));
  a('handgelenk-strecken-mit-langhantel', p(...UA([0, -1, 1], 0.45), [LANGHANTEL, QBANK], 55));
  a('fingerrollen-mit-langhantel', p(...UA([0, 1, -1], 0.3), [LANGHANTEL, QBANK], 55));
  a('handgelenk-beugen-hinter-dem-ruecken', p(stehend({ ober: [0.12, -1, -0.32], unter: [0, -1, -0.12], finger: [0, -1, 0.1], flaeche: [0, 0, -1] }), einfach(...HOCH, { arm: { finger: [0, -0.8, -0.7], flaeche: [0, 0.7, -0.8] } }, { t: [1, 0.4, 1.4, 0.3] }), [LANGHANTEL], 120));
  a('hantelscheiben-mit-den-fingern-halten', p(stehend({ ober: [0.16, -1, 0], unter: [0.1, -1, 0.06], flaeche: [-1, 0, 0] }), [ph('Halten, einatmen', 2), ph('Halten, ausatmen', 2.4)], [{ typ: 'scheiben' }], 40, 'locker'));

  // ---------- Schulterdrücken
  const SU = { ober: [0.85, -0.62, 0.32], unter: [0.08, 1, 0.04], flaeche: [0, 0, 1] };
  const SO = { ober: [0.22, 1, 0.08], unter: [-0.12, 1, 0] };
  a('schulterdruecken-im-sitzen-mit-kurzhanteln', p(sitzend(SU), einfach(...HOCH, { arm: SO }, D), [HANTELN, FBANK], 35));
  a('schulterdruecken-im-wechsel-im-stehen', p(stehend(SU), abwechselnd(...HOCH, (s) => ({ [`arm${s}`]: SO })), [HANTELN], 30));
  a('schulterdruecken-einarmig-mit-kurzhantel', p({ ...stehend(SU), armL: HUEFTE }, einfach(...HOCH, { armR: SO }, D), [HL], -30));
  const AR = { ober: [0.15, -0.75, 0.75], unter: [-0.05, 1, 0.05], flaeche: [0, 0, -1] };
  const arnold = (mitte, oben) => ueber('Drehen und drücken, ausatmen', 'Zurückdrehen, einatmen', mitte, oben, { t: [0.8, 0.8, 0.4, 0.9, 0.9, 0.3], halt: 'Oben halten' });
  const AM = { ober: [1, 0, 0.3], unter: [-0.05, 1, 0.05], flaeche: [-1, 0, 0.35] };
  a('arnold-druecken', p(sitzend(AR), arnold({ arm: AM }, { arm: { ...SO, flaeche: [0, 0, 1] } }), [HANTELN, FBANK], 35));
  a('schulterdruecken-im-sitzen-mit-langhantel', p(sitzend({ stange: [1.085, 0.15], breite: 0.3, griff: 'ober', knick: 15, ellbogen: [0.4, -1, 0.35] }, { neigung: -3, kopf: -6 }), ueber(...HOCH, { kopf: -8, arm: { stange: [1.36, 0.17] } }, { neigung: 0, kopf: 0, arm: { stange: [1.675, 0.02] } }, { t: [0.7, 0.8, 0.4, 0.9, 0.9, 0.4], halt: 'Oben halten' }), [LANGHANTEL, FBANK], 40));
  // Kettlebell in der Ruhelage vor der Schulter und über dem Kopf
  const KR = { ober: [0.22, -1, 0.3], unter: [-0.32, 1, 0.3], flaeche: [-0.9, 0, -0.45] };
  const KO = { ober: [0.16, 1, 0.03], unter: [0, 1, 0], flaeche: [-0.45, 0, 0.9] };
  const NEBEN = { ober: [0.75, -0.7, 0], unter: [0.7, -0.7, 0.15], flaeche: [0, -1, 0] };
  const kb = (start, phasen, g = [KB], w = 35) => p({ kugel: 105, ...start }, phasen, g, w);
  a('schulterdruecken-mit-zwei-kettlebells', kb(stehend(KR), einfach(...HOCH, { arm: KO }, D)));
  a('schulterdruecken-im-sitzen-mit-kettlebell', kb({ ...sitzend(KR), armL: NEBEN }, einfach(...HOCH, { armR: KO }, D), [KBR, FBANK], -35));
  a('schulterdruecken-einarmig-mit-kettlebell', kb({ ...stehend(KR), armL: NEBEN }, einfach(...HOCH, { armR: KO }, D), [KBR], -35));
  a('schulterdruecken-mit-kettlebells-im-wechsel', kb(stehend(KR), abwechselnd(...HOCH, (s) => ({ [`arm${s}`]: KO }))));
  a('arnold-druecken-mit-kettlebell', kb({ ...stehend({ ...KR, ober: [0.15, -1, 0.45], unter: [-0.2, 1, 0.1], flaeche: [-0.5, 0, -1] }), armL: NEBEN }, einfach('Drehen und drücken, ausatmen', 'Zurückdrehen, einatmen', { armR: KO }, D), [KBR], -35));
  a('seesaw-druecken-mit-kettlebells', kb({ ...stehend(KR), armL: KO, beuge: -8 }, [ph('Wechseln, ausatmen', 1.6, { beuge: 8, armL: KR, armR: KO }), ph('Kurz halten', 0.3, { beuge: 8, armL: KR, armR: KO }), ph('Wechseln, einatmen', 1.6), ph('Kurz halten', 0.3)]));
  // Schwung aus den Beinen
  const DIP = { becken: [0.8, -0.03], neigung: 4, bein: { knie: [0.25, 0, 1] } };
  const ZEHEN = { becken: [0.985, 0.05], bein: { kippe: 32 } };
  const stoss = (start, oben, halb, g, w = 35, seite = 'arm') => p(start, [ph('Kurz in die Knie', 0.5, DIP), ph('Hochdrücken, ausatmen', 0.35, { ...ZEHEN, [seite]: halb }, 'an'), ph('Hochdrücken, ausatmen', 0.45, { ...(oben.becken ? FANG : {}), [seite]: oben.arm ?? oben }, 'aus'), ph('Aufrecht stehen', 0.7, { [seite]: oben.arm ?? oben }), ph('Runter, einatmen', 1.5), ph('Kurz halten', 0.4)], g, w);
  const KH = { ober: [1, 0.05, 0.3], unter: [-0.12, 1, 0.05], flaeche: [-0.7, 0, 0.7] };
  const FANG = { becken: [0.84, -0.04], neigung: 3 };
  a('schwungdruecken-mit-zwei-kettlebells', { ...stoss({ kugel: 105, ...stehend(KR) }, KO, KH, [KB]) });
  a('schwungdruecken-einarmig-mit-kettlebell', stoss({ kugel: 105, ...stehend(KR), armL: NEBEN }, KO, KH, [KBR], -35, 'armR'));
  a('stossen-mit-zwei-kettlebells', stoss({ kugel: 105, ...stehend(KR) }, { ...FANG, arm: KO }, KH, [KB]));
  a('stossen-einarmig-mit-kettlebell', stoss({ kugel: 105, ...stehend(KR), armL: NEBEN }, { ...FANG, arm: KO }, KH, [KBR], -35, 'armR'));
  a('thruster-mit-kettlebells', p({ kugel: 105, ...stehend(KR, { bein: TIEF }) }, [ph('Runter, einatmen', 1.7, { becken: [0.47, -0.21], neigung: 22, kopf: -14 }), ph('Hoch, ausatmen', 1, { arm: KR }, 'an'), ph('Hochdrücken, ausatmen', 0.8, { arm: KO }, 'aus'), ph('Oben halten', 0.4, { arm: KO }), ph('Arme senken, einatmen', 1.1)], [KB], 45));
  const VORN = { stange: [1.495, 0.11], breite: 0.29, griff: 'ober', knick: 25, ellbogen: [0.4, -1, 0.5] };
  const UEBER = { stange: [2.05, 0.01], ellbogen: [0.6, -0.5, 0.5], knick: 10 };
  const lstoss = (oben, nach) => [ph('Kurz in die Knie', 0.5, { ...DIP, arm: { stange: [1.365, 0.12] } }), ph('Hochdrücken, ausatmen', 0.35, { ...ZEHEN, kopf: -8, arm: { stange: [1.72, 0.17] } }, 'an'), ...oben, ph('Aufrecht stehen', 0.8, { arm: UEBER }), ...nach, ph('Runter, einatmen', 0.9, { kopf: -8, arm: { stange: [1.74, 0.17] } }, 'an'), ph('Runter, einatmen', 0.7, {}, 'aus'), ph('Kurz halten', 0.4)];
  a('schwungdruecken-mit-langhantel', p(stehend(VORN), lstoss([ph('Hochdrücken, ausatmen', 0.45, { arm: UEBER }, 'aus')], []), [LANGHANTEL], 40));
  a('standstossen', p(stehend(VORN), lstoss([ph('Abtauchen und strecken', 0.45, { becken: [0.8, -0.05], neigung: 3, arm: { ...UEBER, stange: [1.915, 0] } }, 'aus')], []), [LANGHANTEL], 40));
  const SPLIT = { becken: [0.74, 0.0], neigung: 0, beinL: { fuss: [0.13, 0, 0.5], zehen: 2 }, beinR: { fuss: [0.13, 0, -0.42], zehen: 0, kippe: 50 }, arm: { ...UEBER, stange: [1.86, 0.01] } };
  a('ausfallschritt-stossen', p(stehend(VORN), lstoss([ph('In den Ausfallschritt', 0.45, SPLIT, 'aus'), ph('Stabil halten', 0.5, SPLIT)], []), [LANGHANTEL], 60));

  // ---------- Umsetzen und Reissen
  const BODEN = { becken: [0.55, -0.33], neigung: 58, ruecken: 0, kopf: -28, bein: bein(0.13, 8), arm: { stange: [0.226, 0.115], breite: 0.29, griff: 'ober', knick: 0, ellbogen: [0.4, 0, -1] } };
  const KNIE = { becken: [0.76, -0.27], neigung: 50, kopf: -20, arm: { stange: [0.5, 0.165] } };
  const HUEFTHOCH = { becken: [0.86, -0.08], neigung: 14, kopf: -4, arm: { stange: [0.8, 0.155] } };
  const STRECK = { becken: [1.0, 0.05], neigung: -4, kopf: 0, bein: { kippe: 36 }, arm: { stange: [1.16, 0.18], ellbogen: [1, 0.4, -0.1] } };
  const RACKHOCH = { stange: [1.495, 0.11], knick: 40, ellbogen: [0.3, -0.85, 0.85] };
  const FANGHOCH = { becken: [0.78, -0.1], neigung: 8, kopf: -4, arm: { ...RACKHOCH, stange: [1.33, 0.09] } };
  const FANGTIEF = { becken: [0.45, -0.21], neigung: 21, kopf: -14, bein: { fuss: [0.2, 0, 0.12], zehen: 20 }, arm: { ...RACKHOCH, stange: [1.01, 0.09] } };
  const STEHT = { becken: [0.93, 0], neigung: 0, kopf: 0, arm: RACKHOCH };
  // Beim Umgreifen kreisen die Ellbogen aussen herum: erst hinter, dann unter die Stange
  const UMTIEF = { becken: [0.78, -0.08], neigung: 6, kopf: -4, arm: { stange: [1.19, 0.2], knick: 10, ellbogen: [0.7, -1, -0.5] } };
  const UMHOCH = { ...UMTIEF, becken: [0.9, -0.03], neigung: 2, arm: { ...UMTIEF.arm, stange: [1.25, 0.2] } };
  const FTIEF = [ph('In die Hocke unter die Stange', 0.28, UMTIEF, 'an'), ph('In die Hocke unter die Stange', 0.32, FANGTIEF, 'aus')];
  const FHOCH = [ph('Unter die Stange', 0.22, UMHOCH, 'an'), ph('Unter die Stange', 0.25, FANGHOCH, 'aus')];
  const ZURUECK = [ph('Zur Hüfte senken', 0.5, { becken: [0.93, 0], neigung: 0, kopf: 0, arm: { stange: [1.2, 0.21], knick: 10, ellbogen: [0.7, -1, -0.5] } }, 'an'), ph('Zur Hüfte senken', 0.5, { ...HUEFTHOCH, arm: { ...HUEFTHOCH.arm, ellbogen: [0.8, 0, -0.6] } }, 'aus')];
  const ABSETZEN = [ph('Absetzen, einatmen', 0.8, KNIE, 'an'), ph('Absetzen, einatmen', 0.7, {}, 'aus'), ph('Rücken gerade, bereit', 0.6)];
  const ZIEHEN = [ph('Ruhig anheben', 0.9, KNIE, 'an'), ph('Beschleunigen', 0.45, HUEFTHOCH, 'gleich'), ph('Ganz strecken, ausatmen', 0.3, STRECK, 'aus')];
  const lh = (start, schritte, w = 60) => p(start, schritte, [LANGHANTEL], w);
  a('power-clean', lh(BODEN, [...ZIEHEN, ...FHOCH, ph('Aufstehen', 0.8, STEHT), ph('Kurz stehen', 0.5, STEHT), ...ZURUECK, ...ABSETZEN]));
  a('umsetzen', lh(BODEN, [...ZIEHEN, ...FTIEF, ph('Aufstehen, ausatmen', 1.3, STEHT), ph('Kurz stehen', 0.5, STEHT), ...ZURUECK, ...ABSETZEN]));
  const HANGSTART = { ...BODEN, ...KNIE, arm: { ...BODEN.arm, stange: [0.56, 0.13] }, becken: [0.8, -0.24], neigung: 44 };
  a('umsetzen-aus-dem-hang', lh(HANGSTART, [ph('Beschleunigen', 0.5, HUEFTHOCH, 'an'), ph('Ganz strecken, ausatmen', 0.3, STRECK, 'aus'), ...FTIEF, ph('Aufstehen, ausatmen', 1.3, STEHT), ph('Kurz stehen', 0.5, STEHT), ...ZURUECK, ph('Vor die Knie senken', 0.8), ph('Kurz halten', 0.4)]));
  const NACHOBEN = [ph('Kurz in die Knie', 0.5, { ...DIP, arm: { ...RACKHOCH, stange: [1.365, 0.12] } }), ph('Hochstossen, ausatmen', 0.35, { ...ZEHEN, neigung: 0, kopf: -8, arm: { stange: [1.72, 0.17], knick: 15, ellbogen: [0.4, -1, 0.5] } }, 'an')];
  const OBEN = { becken: [0.93, 0], neigung: 0, kopf: 0, arm: UEBER };
  const RUNTERRACK = [ph('Zur Schulter senken', 0.7, { ...STEHT, kopf: -8, arm: { stange: [1.74, 0.19], knick: 15, ellbogen: [0.4, -1, 0.5] } }, 'an'), ph('Zur Schulter senken', 0.6, { ...STEHT, kopf: -6 }, 'aus')];
  a('umsetzen-und-stossen', lh(BODEN, [...ZIEHEN, ...FTIEF, ph('Aufstehen', 1.2, STEHT), ...NACHOBEN, ph('In den Ausfallschritt', 0.45, SPLIT, 'aus'), ph('Aufrichten', 0.8, OBEN), ph('Oben halten', 0.6, OBEN), ...RUNTERRACK, ...ZURUECK, ...ABSETZEN]));
  a('umsetzen-und-druecken', lh(BODEN, [...ZIEHEN, ...FHOCH, ph('Aufstehen', 0.8, STEHT), ph('Drücken, ausatmen', 0.7, { ...STEHT, kopf: -8, neigung: -3, arm: { stange: [1.74, 0.17], knick: 15, ellbogen: [0.4, -1, 0.5] } }, 'an'), ph('Drücken, ausatmen', 0.7, OBEN, 'aus'), ph('Oben halten', 0.6, OBEN), ...RUNTERRACK, ...ZURUECK, ...ABSETZEN]));
  const breit = (o, y) => ({ ...o, arm: { ...o.arm, stange: y } });
  const RB = { ...BODEN, becken: [0.5, -0.34], neigung: 62, arm: { ...BODEN.arm, breite: 0.46 } };
  const RZ = [ph('Ruhig anheben', 0.9, breit({ ...KNIE, becken: [0.7, -0.28], neigung: 56 }, [0.5, 0.18]), 'an'), ph('Beschleunigen', 0.45, breit(HUEFTHOCH, [0.9, 0.13]), 'gleich'), ph('Ganz strecken, ausatmen', 0.3, breit(STRECK, [1.3, 0.18]), 'aus')];
  const RO = { becken: [0.93, 0], neigung: 0, kopf: 0, arm: { stange: [2.02, 0], knick: 10, ellbogen: [1, -0.5, 0] } };
  const RHOCH = { becken: [0.76, -0.12], neigung: 12, kopf: -6, arm: { ...RO.arm, stange: [1.84, -0.01] } };
  const RTIEF = { becken: [0.45, -0.18], neigung: 26, kopf: -16, bein: { fuss: [0.22, 0, 0.12], zehen: 22 }, arm: { ...RO.arm, stange: [1.485, 0.03] } };
  // Beim Reissen wandert die Stange dicht vor dem Gesicht hoch, nie durch den Kopf
  const RUM = { becken: [0.8, -0.1], neigung: 6, kopf: 0, arm: { stange: [1.56, 0.26], knick: 5, ellbogen: [1, -0.2, -0.3] } };
  const RAUF = (text, s, ziel) => [ph(text, s * 0.5, RUM, 'an'), ph(text, s * 0.5, ziel, 'aus')];
  const RAB = [ph('Zur Hüfte senken', 0.8, breit({ ...STRECK, becken: [0.93, 0], bein: {} }, [1.3, 0.2]), 'an'), ph('Zur Hüfte senken', 0.7, breit(HUEFTHOCH, [0.9, 0.13]), 'aus')];
  a('power-snatch', lh(RB, [...RZ, ...RAUF('Unter die Stange', 0.5, RHOCH), ph('Aufstehen', 0.8, RO), ph('Oben halten', 0.6, RO), ...RAB, ...ABSETZEN]));
  a('reissen', lh(RB, [...RZ, ...RAUF('In die Hocke unter die Stange', 0.6, RTIEF), ph('Aufstehen, ausatmen', 1.3, RO), ph('Oben halten', 0.6, RO), ...RAB, ...ABSETZEN]));
  a('reissen-aus-dem-hang', lh({ ...HANGSTART, arm: { ...HANGSTART.arm, breite: 0.46, stange: [0.64, 0.13] } }, [...RZ.slice(1), ...RAUF('In die Hocke unter die Stange', 0.6, RTIEF), ph('Aufstehen, ausatmen', 1.3, RO), ph('Oben halten', 0.6, RO), ...RAB, ph('Vor die Knie senken', 0.7), ph('Kurz halten', 0.4)]));
  a('umsetzzug', lh(BODEN, [...ZIEHEN, ...ABSETZEN]));
  a('reisszug', lh(RB, [...RZ, ...ABSETZEN]));
  // Mit Kurzhanteln und Kettlebells
  const EB = { ober: [0.12, -1, 0.02], unter: [0, -1, 0.05], flaeche: [0, 0, -1] };
  const AMB = { becken: [0.55, -0.3], neigung: 52, ruecken: 0, kopf: -22, bein: bein(0.17, 12) };
  const KSTRECK = { becken: [0.99, 0.04], neigung: -3, kopf: 0, bein: { kippe: 32 }, kugel: 40, arm: { ober: [0.4, -0.95, -0.05], unter: [-0.12, -0.45, 0.9], flaeche: [-0.9, -0.3, -0.1] } };
  const KSTEHT = { becken: [0.93, 0], neigung: 0, kopf: 0, kugel: 105, arm: KR };
  const einS = (o) => { const { arm, ...r } = o; return { ...r, armR: arm }; };
  const clean = (start, ks = (o) => o) => [ph('Aufrichten und ziehen', 0.7, ks(KSTRECK), 'an'), ph('Zur Schulter, ausatmen', 0.5, ks(KSTEHT), 'aus'), ph('Kurz stehen', 0.6, ks(KSTEHT)), ph('Senken, einatmen', 0.6, ks({ ...KSTRECK, becken: [0.9, -0.04], bein: {}, neigung: 10 }), 'an'), ph('Senken, einatmen', 0.8, {}, 'aus'), ph('Rücken gerade, bereit', 0.5)];
  const TIEFGRIFF = (y, z) => ({ ...AMB, bein: bein(0.25, 18), arm: { ober: [-0.16, -1, 0.02], unter: [-0.06, -1, 0.05], flaeche: [0, 0, -1] } });
  const HANGK = { ...AMB, becken: [0.8, -0.22], neigung: 52 };
  const KBB = { becken: [0.58, -0.32], neigung: 56 };
  a('umsetzen-mit-kurzhanteln', p({ ...AMB, bein: bein(0.13, 6), arm: { ...EB, ober: [0.4, -1, 0.04], unter: [0.12, -1, 0.1] } }, clean().map((x) => x), [HANTELN], 45));
  a('umsetzen-mit-zwei-kettlebells', p({ ...TIEFGRIFF(), ...KBB, kugel: 0 }, clean(), [KB], 45));
  const FREI = { ober: [0.5, -0.9, -0.2], unter: [0.4, -0.9, 0.1], flaeche: [-0.7, -0.5, 0] };
  a('umsetzen-vom-boden-mit-kettlebell', p({ ...TIEFGRIFF(), ...KBB, kugel: 0, armL: FREI }, clean(0, einS), [KBR], -45));
  a('umsetzen-aus-dem-hang-mit-kettlebell', p({ ...HANGK, kugel: 0, arm: EB, armL: FREI }, clean(0, einS), [KBR], -45));
  a('umsetzen-einarmig-mit-kettlebell', p({ ...HANGK, bein: bein(0.25, 20), kugel: 0, arm: { ober: [-0.2, -1, -0.35], unter: [-0.1, -1, -0.4], flaeche: [0, 0.3, -1] }, armL: FREI }, clean(0, einS), [KBR], -45));
  a('umsetzen-aus-dem-hang-im-wechsel', p({ ...HANGK, bein: bein(0.25, 20), kugel: 0, arm: { ...EB, ober: [-0.06, -1, 0.04], unter: [-0.02, -1, 0.1] } }, ['L', 'R'].flatMap((s) => { const e = (o) => { const { arm, kugel, ...r } = o; return { ...r, [`arm${s}`]: arm, [`arm${s === 'L' ? 'R' : 'L'}`]: { ober: [0, -1, 0.3], unter: [-0.05, -1, 0.45], flaeche: [0, 0, -1] }, [`kugel${s}`]: kugel }; }; return [ph('Aufrichten und ziehen', 0.7, e(KSTRECK), 'an'), ph('Zur Schulter, ausatmen', 0.5, e(KSTEHT), 'aus'), ph('Kurz stehen', 0.5, e(KSTEHT)), ph('Senken und wechseln', 1.3)]; }), [KB], 45));
  // Kugel oben: Kettlebell am Griff, die Kugel zeigt nach oben
  a('umsetzen-mit-umgedrehter-kettlebell', p({ ...HANGK, kugel: 0, arm: EB, armL: FREI }, [ph('Aufrichten und ziehen', 0.7, { ...einS(KSTRECK), kugel: 0 }, 'an'), ph('Kugel nach oben', 0.5, { becken: [0.93, 0], neigung: 0, kopf: 0, armR: { ober: [0.2, -1, 0.35], unter: [0, 1, 0.2], flaeche: [-1, 0, -0.2] } }, 'aus'), ph('Ruhig halten', 1, { becken: [0.93, 0], neigung: 0, kopf: 0, armR: { ober: [0.2, -1, 0.35], unter: [0, 1, 0.2], flaeche: [-1, 0, -0.2] } }), ph('Senken, einatmen', 1.5), ph('Kurz halten', 0.4)], [KBR], -45));
  const SCHWINGT = { ober: [-0.15, -1, -0.5], unter: [-0.08, -1, -0.6], flaeche: [0, 0.6, -1] };
  const HINTEN = { becken: [0.79, -0.24], neigung: 60, ruecken: 0, kopf: -24, bein: bein(0.24, 14) };
  const VORNARM = { ober: [0, -0.1, 1], unter: [-0.05, -0.08, 1], flaeche: [0, -1, -0.1] };
  const snatch = (ks) => [ph('Hüfte strecken', 0.6, ks({ becken: [0.92, 0], neigung: 0, kopf: 0, kugel: 25, arm: { ober: [0.3, -0.35, 1], unter: [-0.1, 0.35, 0.8], flaeche: [-0.3, -0.7, 0.5] } }), 'an'), ph('Nach oben ziehen, ausatmen', 0.5, ks({ becken: [0.93, 0], neigung: 0, kopf: 0, kugel: 105, arm: KO }), 'aus'), ph('Oben halten', 0.7, ks({ becken: [0.93, 0], neigung: 0, kopf: 0, kugel: 105, arm: KO })), ph('Zurückschwingen, einatmen', 0.6, ks({ becken: [0.92, 0], neigung: 4, kopf: 0, kugel: 25, arm: { ober: [0.2, -0.3, 1], unter: [-0.05, 0.1, 1], flaeche: [-0.3, -1, 0.1] } }), 'an'), ph('Zurückschwingen, einatmen', 0.6, {}, 'aus')];
  a('reissen-einarmig-mit-kettlebell', p({ ...HINTEN, kugel: 0, arm: SCHWINGT, armL: FREI }, snatch(einS), [KBR], -55));
  a('reissen-mit-zwei-kettlebells', p({ ...HINTEN, bein: bein(0.3, 16), kugel: 0, arm: { ...SCHWINGT, ober: [-0.08, -1, -0.45] } }, snatch((o) => o), [KB], 50));
  a('kettlebell-schwung-einarmig', p({ ...HINTEN, kugel: 0, arm: SCHWINGT, armL: FREI }, [ph('Hüfte strecken, ausatmen', 0.75, { becken: [0.92, 0.01], neigung: -2, kopf: 0, armR: VORNARM }), ph('Zurückschwingen, einatmen', 0.95)], [KBR], -65));
  a('schwung-mit-kurzhantel', p({ ...HINTEN, arm: { ober: [-0.3, -1, -0.5], unter: [-0.1, -1, -0.62], breite: 0.04, griff: 'ober', ellbogen: [0.4, 0, 1] } }, [ph('Hüfte strecken, ausatmen', 0.75, { becken: [0.92, 0.01], neigung: -2, kopf: 0, arm: { ober: [-0.3, -0.12, 1], unter: [-0.1, -0.1, 1] } }), ph('Zurückschwingen, einatmen', 0.95)], [{ typ: 'hantel-quer' }], 68));
  a('umsetzen-und-stossen-einarmig-mit-kettlebell', p({ ...HANGK, kugel: 0, arm: EB, armL: FREI }, [ph('Aufrichten und ziehen', 0.7, einS(KSTRECK), 'an'), ph('Zur Schulter, ausatmen', 0.5, einS(KSTEHT), 'aus'), ph('Kurz in die Knie', 0.5, { ...einS(KSTEHT), ...DIP, bein: {} }), ph('Hochstossen, ausatmen', 0.7, { ...einS(KSTEHT), armR: KO }), ph('Oben halten', 0.6, { ...einS(KSTEHT), armR: KO }), ph('Zur Schulter senken', 1, einS(KSTEHT)), ph('Senken, einatmen', 1.4), ph('Kurz halten', 0.3)], [KBR], -45));

  // ---------- Brust
  const BU = { ober: [0.12, 1, 0.08], unter: [-0.06, 1, 0.02], flaeche: [0, 0, 1] };
  const BN = { ober: [0.5, -0.55, 0.95], unter: [-0.02, 1, 0.02], flaeche: [-1, 0, 0] };
  const BT = { t: [2, 0.3, 1.4, 0.4], ruhe: 'Oben halten' };
  a('bankdruecken-mit-kurzhanteln-neutraler-griff', p({ ...AUF_BANK, arm: { ...BU, flaeche: [-1, 0, 0] } }, einfach(...RUNTER, { arm: BN }, BT), [HANTELN, BANK], 60));
  a('enges-bankdruecken-mit-kurzhanteln', p({ ...AUF_BANK, arm: { ober: [-0.06, 1, 0.08], unter: [-0.28, 1, 0.02], flaeche: [-1, 0, 0] } }, einfach(...RUNTER, { arm: { ober: [0.28, -0.5, 1], unter: [-0.36, 1, -0.05] } }, BT), [HANTELN, BANK], 60));
  a('bankdruecken-einarmig-mit-kurzhantel', p({ ...AUF_BANK, arm: BU, armL: { ober: [0.7, -0.6, 0.5], unter: [-0.75, 0.3, 0.6], flaeche: [-0.4, -1, 0] } }, einfach(...RUNTER, { armR: { ober: [1, -0.28, 0.55], unter: [-0.12, 1, 0.02] } }, BT), [HL, BANK], -60));
  a('fliegende-einarmig', p({ ...AUF_BANK, arm: { ober: [0.2, 1, 0.06], unter: [-0.16, 1, 0.02], flaeche: [-1, 0, 0] }, armL: { ober: [0.7, -0.6, 0.5], unter: [-0.75, 0.3, 0.6], flaeche: [-0.4, -1, 0] } }, einfach('Öffnen, einatmen', 'Schliessen, ausatmen', { armR: { ober: [1, -0.1, 0.12], unter: [0.85, 0.55, 0.05], flaeche: [-0.5, 0.85, 0] } }, BT), [HL, BANK], -45));
  const flieg = (lage, bank, w = 45) => p({ ...lage, arm: { ober: [0.2, 1, 0.1], unter: [-0.16, 1, 0.04], flaeche: [-1, 0, 0] } }, einfach('Öffnen, einatmen', 'Schliessen, ausatmen', { arm: { ober: [1, -0.05, 0.05], unter: [0.85, 0.55, 0.05], flaeche: [-0.5, 0.85, 0] } }, BT), [HANTELN, bank], w);
  a('fliegende-auf-der-schraegbank', flieg(AUF_SCHRAEG, SCHRAEGBANK));
  a('fliegende-auf-der-negativbank', flieg(AUF_NEGATIV, NEGATIVBANK));
  a('jm-druecken', p({ ...AUF_BANK, arm: { ober: [0, 1, 0.02], unter: [0, 1, -0.02], breite: 0.2, griff: 'ober', ellbogen: [0.3, 0, 1] } }, einfach(...RUNTER, { arm: { ober: [0.12, 0.35, 1], unter: [0, 0.75, -0.75] } }, BT), [LANGHANTEL, BANK, { typ: 'staender', z: -0.6, hoehe: 1.1, richtung: 1 }], 62));
  const AM_BODEN = { ...RUECKENLAGE, becken: [0.13, 0], kopf: 4, bein: { fuss: [0.16, 0, 0.5], zehen: 6, knie: [0.05, 1, 0.3] } };
  const LM = { typ: 'matte', mitte: [0, -0.2] };
  const FU = { ober: [0.75, -0.12, 0.6], unter: [-0.05, 1, 0] };
  a('bodendruecken-mit-kurzhanteln', p({ ...AM_BODEN, arm: BU }, einfach(...RUNTER, { arm: FU }, BT), [HANTELN, LM], 60));
  a('bodendruecken-mit-langhantel', p({ ...AM_BODEN, arm: { ober: [0.12, 1, 0.08], unter: [0, 1, 0.02], breite: 0.33, griff: 'ober', ellbogen: [1, -0.5, 0.45] } }, einfach(...RUNTER, { arm: { ober: [0.75, -0.12, 0.6], unter: [0, 1, 0], breite: 0.36 } }, BT), [LANGHANTEL, LM], 60));
  const KBU = { ober: [0.1, 1, 0.05], unter: [0, 1, 0.02], flaeche: [-0.4, 0, 0.9] };
  a('bodendruecken-einarmig-mit-kettlebell', p({ kugel: 105, ...AM_BODEN, arm: KBU, armL: { hand: [0.55, 0.05, -0.25], ellbogen: [0.4, 0.15, 0], finger: [1, 0, 0.3], flaeche: [0, -1, 0] } }, einfach(...RUNTER, { armR: FU }, BT), [KBR, LM], -60));
  a('bodendruecken-mit-kettlebell-bein-ueberkreuzt', p({ kugel: 105, ...AM_BODEN, beinR: { fuss: [-0.2, 0, 0.42], zehen: -10, knie: [-0.4, 1, 0.3] }, beinL: { ober: [0.1, -0.05, 1], unter: [0, -0.04, 1], kippe: -80 }, arm: KBU, armL: { hand: [0.55, 0.05, -0.25], ellbogen: [0.4, 0.15, 0], finger: [1, 0, 0.3], flaeche: [0, -1, 0] } }, einfach(...RUNTER, { armR: FU }, BT), [KBR, LM], -60));
  a('bodendruecken-im-wechsel', p({ kugel: 105, ...AM_BODEN, arm: KBU }, abwechselnd(...RUNTER, (s) => ({ [`arm${s}`]: FU })), [KB, LM], 60));
  a('hantelscheibe-vor-der-brust-wegdruecken', p(stehend({ griffort: [0.185, 1.33, 0.22], finger: [0, 0.35, 1], flaeche: [-1, 0, 0], ellbogen: [0.8, -0.7, -0.5] }), einfach('Wegdrücken, ausatmen', 'Zur Brust, einatmen', { arm: { griffort: [0.185, 1.36, 0.6], finger: [0, 0.05, 1] } }, { t: [1.3, 0.4, 1.5, 0.3] }), [{ typ: 'scheibe' }], 55));

  // ---------- Schulterheben und seitlich heben
  const NEB = { ober: [0.16, -1, 0], unter: [0.1, -1, 0.06], flaeche: [-1, 0, 0] };
  const ZUCK = { t: [0.9, 0.6, 1.3, 0.4], halt: 'Oben halten' };
  a('schulterheben-mit-kurzhanteln', p(stehend(NEB), einfach(...HOCH, { schultern: 0.03, kopf: -2 }, ZUCK), [HANTELN], 25));
  const SHU = { ober: [0.16, -1, 0.02], unter: [0.08, -1, 0.16], flaeche: [-1, 0, 0] };
  const SHO = { ober: [1, -0.06, 0.16], unter: [1, -0.1, 0.42], flaeche: [0, -1, 0] };
  const VHO = { ober: [0.03, -0.02, 1], unter: [0, -0.02, 1], flaeche: [0, -1, 0] };
  const VHU = { ober: [0.08, -1, 0.17], unter: [0, -1, 0.33], flaeche: [0, 0, -1] };
  a('seitheben-im-sitzen', p(sitzend(SHU), einfach(...HOCH, { arm: SHO }, T), [HANTELN, FBANK], 25));
  a('seitheben-einarmig', p({ ...stehend(SHU), armL: HUEFTE }, einfach(...HOCH, { armR: SHO }, T), [HL], -25));
  a('heben-schraeg-nach-vorne', p(stehend(SHU), einfach(...HOCH, { arm: { ober: [0.62, 0.05, 0.8], unter: [0.55, 0.05, 0.85], flaeche: [-0.8, 0, 0.6] } }, T), [HANTELN], 30));
  a('seit-und-frontheben-im-wechsel', p(stehend(SHU), [ph('Seitlich heben, ausatmen', 1.4, { arm: SHO }), ph('Kurz halten', 0.3, { arm: SHO }), ph('Senken, einatmen', 1.6), ph('Nach vorne heben, ausatmen', 1.4, { arm: VHO }), ph('Kurz halten', 0.3, { arm: VHO }), ph('Senken, einatmen', 1.6)], [HANTELN], 35));
  a('seitheben-mit-uebergang-nach-vorne', p(stehend(SHU), [ph('Seitlich heben, ausatmen', 1.4, { arm: SHO }), ph('Nach vorne führen', 1.1, { arm: { ...VHO, ober: [0.12, -0.02, 1] } }), ph('Kurz halten', 0.3, { arm: { ...VHO, ober: [0.12, -0.02, 1] } }), ph('Senken, einatmen', 1.7), ph('Unten hängen', 0.3)], [HANTELN], 35));
  a('frontheben-mit-beiden-kurzhanteln', p(stehend(VHU), einfach(...HOCH, { arm: VHO }, T), [HANTELN], 55));
  a('frontheben-mit-kurzhanteln-im-wechsel', p(stehend(VHU), abwechselnd(...HOCH, (s) => ({ [`arm${s}`]: VHO })), [HANTELN], 55));
  a('frontheben-auf-der-schraegbank', p(AUF_STEIL({ ober: [0.36, -1, -0.12], unter: [0.24, -1, 0.02], flaeche: [-0.6, 0, -0.8] }), einfach(...HOCH, { arm: { ober: [0.05, 0.2, 1], unter: [0, 0.2, 1], flaeche: [0, -1, 0.2] } }, T), [HANTELN, STEIL], 62));
  a('aufrechtes-rudern-mit-kurzhanteln', p(stehend(VHU), einfach(...HOCH, { arm: { ober: [1, 0.05, 0.2], unter: [-0.35, -0.9, 0.3], flaeche: [0, 0, -1] } }, T), [HANTELN], 35));
  a('aufrechtes-rudern-einarmig', p({ ...stehend(VHU), armL: HUEFTE }, einfach(...HOCH, { armR: { ober: [1, 0.05, 0.2], unter: [-0.35, -0.9, 0.3], flaeche: [0, 0, -1] } }, T), [HL], -35));
  a('sumo-hochziehen-mit-kettlebell', p({ becken: [0.55, -0.2], neigung: 40, ruecken: 0, kopf: -18, bein: bein(0.36, 34), arm: { ober: [-0.22, -1, 0.05], unter: [-0.1, -1, 0.02], breite: 0.045, griff: 'ober', ellbogen: [1, 0, -0.3] } }, [ph('Aufrichten, ausatmen', 0.9, { becken: [0.87, 0], neigung: 0, kopf: 0, arm: { ober: [0.06, -1, 0.14], unter: [-0.42, -1, 0.24] } }, 'an'), ph('Hochziehen, ausatmen', 0.6, { becken: [0.87, 0], neigung: 0, kopf: 0, arm: { ober: [0.34, 0.05, 0.94], unter: [-0.6, -1, 0.05] } }, 'aus'), ph('Kurz halten', 0.3, { becken: [0.87, 0], neigung: 0, kopf: 0, arm: { ober: [0.34, 0.05, 0.94], unter: [-0.6, -1, 0.05] } }), ph('Senken, einatmen', 0.8, { becken: [0.87, 0], neigung: 0, kopf: 0, arm: { ober: [0.06, -1, 0.14], unter: [-0.42, -1, 0.24] } }, 'an'), ph('Senken, einatmen', 0.9, {}, 'aus')], [{ typ: 'kettlebell' }], 45));
  a('kubanisches-druecken', p(stehend(VHU), [ph('Ellbogen hoch', 1.1, { arm: { ober: [1, 0, 0.1], unter: [0, -1, 0.1], flaeche: [0, 0, -1] } }), ph('Unterarme hochdrehen', 1.1, { arm: { ober: [1, 0, 0.1], unter: [0, 1, 0.1], flaeche: [0, 0, 1] } }), ph('Hochdrücken, ausatmen', 1.1, { arm: { ...SO, flaeche: [0, 0, 1] } }), ph('Oben halten', 0.3, { arm: { ...SO, flaeche: [0, 0, 1] } }), ph('Zurück, einatmen', 1, { arm: { ober: [1, 0, 0.1], unter: [0, 1, 0.1], flaeche: [0, 0, 1] } }), ph('Unterarme senken', 1, { arm: { ober: [1, 0, 0.1], unter: [0, -1, 0.1], flaeche: [0, 0, -1] } }), ph('Ganz senken', 1)], [HANTELN], 30));
  // Seitenlage auf der linken Seite. rolle dreht die Figur, der Bauch zeigt danach zur Seite.
  const SEITE = { becken: [0.16, 0], neigung: -90, rolle: 90, ruecken: 0, kopf: 0, kopfseite: 8 };
  a('hintere-schulter-baeuchlings-auf-der-bank', p({ becken: [0.565, 0.3], neigung: 90, ruecken: 0, kopf: -6, bein: { ober: [0.05, -0.05, -1], unter: [0, -0.03, -1], kippe: 155 }, arm: { ober: [0.12, -1, 0.05], unter: [0, -0.3, 0.9], flaeche: [-1, 0, 0] } }, einfach(...HOCH, { arm: { ober: [1, 0.12, 0.1], unter: [1, -0.1, 0.3] } }, T), [HANTELN, { typ: 'bank', mitte: [0, 0.3] }], 40));

  // ---------- Rudern
  const VG = { becken: [0.84, -0.2], neigung: 66, ruecken: 0, kopf: -6, bein: bein(0.13) };
  const RU = { ober: [0.18, -1, 0.04], unter: [0, -1, 0.05], flaeche: [-1, 0, 0] };
  const ROB = { ober: [0.3, 0.35, -1], unter: [0, -1, 0.1] };
  a('rudern-vorgebeugt-handflaechen-zueinander', p({ ...VG, arm: RU }, einfach(...ZUG, { arm: ROB }, T), [HANTELN], 62));
  a('rudern-mit-zwei-kettlebells', p({ ...VG, kugel: 0, arm: RU }, einfach(...ZUG, { arm: ROB }, T), [KB], 62));
  a('rudern-mit-kettlebells-im-wechsel', p({ ...VG, kugel: 0, arm: RU }, abwechselnd(...ZUG, (s) => ({ [`arm${s}`]: ROB })), [KB], 62));
  a('rudern-einarmig-mit-kettlebell', { ...variante('rudern-einarmig'), geraete: [KBR, { typ: 'bank', mitte: [0.13, 0.12] }] });
  const LS = variante('liegestuetz');
  a('rudern-im-liegestuetz', p({ ...LS.start, becken: [0.46, -0.1], neigung: 68, bein: { ...LS.start.bein, fuss: [0.22, 0, -0.9] }, arm: { griffort: [0.2, 0.26, 0.38], finger: [0, -1, 0], flaeche: [-1, 0, 0], ellbogen: [0.6, 0.2, -1] } }, abwechselnd(...ZUG, (s) => ({ [`arm${s}`]: { griffort: [0.22, 0.52, 0.1], ellbogen: [0.4, 1, -1] } })), [KB], 60));
  a('rudern-baeuchlings-auf-der-bank-mit-langhantel', p({ becken: [0.845, -0.1], neigung: 90, ruecken: 0, kopf: -6, bein: { ober: [0.05, -0.05, -1], unter: [0, -0.03, -1], kippe: 155 }, arm: { ober: [0.12, -1, 0.05], unter: [0, -1, 0.02], breite: 0.33, griff: 'ober', ellbogen: [0.5, 0.4, -1] } }, einfach(...ZUG, { arm: { ober: [0.85, -0.05, -0.6], unter: [0, -1, 0.1], breite: 0.4 } }, T), [LANGHANTEL, { typ: 'bank', mitte: [0, 0], erhoeht: 0.28 }], 60));
  a('rudern-zur-brust-fuer-die-hintere-schulter', p({ ...VG, arm: { stange: [0.5, 0.28], breite: 0.4, griff: 'ober', ellbogen: [1, 0.4, -0.2] } }, einfach(...ZUG, { arm: { stange: [0.9, 0.28] } }, T), [LANGHANTEL], 62));
  // Stange im Winkel: Ein Ende steht am Boden
  const EINARM = { ober: [0.1, -1, 0.02], unter: [0, -1, 0.05], flaeche: [-1, 0, 0] };
  a('t-bar-rudern', p({ ...VG, bein: bein(0.24, 10), arm: { ober: [-0.2, -1, 0.08], unter: [0, -1, 0.06], breite: 0.07, griff: 'ober', ellbogen: [0.5, 0.4, -1] } }, einfach(...ZUG, { arm: { ober: [0.28, -0.28, -1], unter: [0, -0.7, 0.75] } }, T), [{ typ: 'stange-im-winkel', fuss: [0, 0.03, -1.35], scheibe: 1.88 }], 62));
  a('rudern-mit-stange-im-winkel-beide-arme', variante('t-bar-rudern', { start: { arm: { breite: 0.04 } } }));
  a('einarmiges-rudern-mit-stange-im-winkel', p({ ...VG, armR: { ober: [-0.3, -1, 0.05], unter: [-0.1, -1, 0.05], flaeche: [-1, 0, 0] }, armL: { hand: [0.2, 0.62, 0.12], ellbogen: [1, 0.2, -0.3], finger: [0, -0.6, 1], flaeche: [0, -0.8, -0.6] }, beinR: { fuss: [0.13, 0, -0.35], zehen: 5, kippe: 20 }, beinL: { fuss: [0.13, 0, 0.18] } }, einfach(...ZUG, { armR: { ober: [0.05, 0, -1], unter: [-0.12, -0.85, 0.45] } }, T), [{ typ: 'stange-im-winkel', fuss: [-0.12, 0.03, -1.4], ort: 'handR', scheibe: 1.88 }], -62));
  a('stange-im-winkel-ausstossen', p(stehend({ ober: [-0.05, -0.75, 0.6], unter: [-0.35, 0.9, 0.5], flaeche: [-1, 0, 0.1] }, { neigung: 8, bein: bein(0.18, 10) }), [ph('Kurz in die Knie', 0.5, { becken: [0.82, -0.04], neigung: 8 }), ph('Hochdrücken, ausatmen', 0.7, { arm: { ober: [-0.2, 0.75, 0.72], unter: [-0.12, 0.75, 0.72], flaeche: [-1, 0, 0] }, neigung: 10 }), ph('Oben halten', 0.4, { arm: { ober: [-0.2, 0.75, 0.72], unter: [-0.12, 0.75, 0.72], flaeche: [-1, 0, 0] }, neigung: 10 }), ph('Runter, einatmen', 1.5), ph('Kurz halten', 0.3)], [{ typ: 'stange-im-winkel', fuss: [0, 0.03, 1.85] }], 62));
  a('stange-im-winkel-drehen', p(stehend({ ober: [-0.22, 0.05, 1], unter: [-0.18, 0.2, 1], flaeche: [-1, 0, 0] }, { bein: bein(0.2, 10) }), ['L', 'R'].flatMap((s) => { const v = s === 'L' ? 1 : -1; const nach = (k) => ({ ober: [-0.2 + k * 0.75, -0.6, 0.8], unter: [-0.12 + k * 0.5, -0.55, 0.8] }); const z = { wende: v * 24, armL: nach(v), armR: nach(-v) }; return [ph('Zur Seite, einatmen', 1.3, z), ph('Zurück zur Mitte, ausatmen', 1.2)]; }), [{ typ: 'stange-im-winkel', fuss: [0, 0.03, 1.95] }], 30));

  // ---------- Trizeps
  const TK = { t: [1.8, 0.3, 1.4, 0.4], ruhe: 'Oben halten' };
  const TLU = { ober: [0.02, 1, -0.1], unter: [0, 1, -0.06], flaeche: [-1, 0, 0] };
  const TLT = { ober: [0.02, 1, -0.2], unter: [0, -0.3, -1] };
  a('trizepsstrecken-im-liegen-mit-kurzhanteln', p({ ...AUF_BANK, arm: TLU }, einfach(...SENKE, { arm: TLT }, TK), [HANTELN, BANK], 65));
  a('trizepsstrecken-im-liegen-handruecken-zum-kopf', p({ ...AUF_BANK, arm: { ...TLU, flaeche: [0, 0, 1] } }, einfach(...SENKE, { arm: { ...TLT, flaeche: [0, 1, -0.3] } }, TK), [HANTELN, BANK], 65));
  a('tate-press', p({ ...AUF_BANK, arm: { ober: [0.25, 1, 0.1], unter: [-0.1, 1, 0], flaeche: [0, 0, 1] } }, einfach(...SENKE, { arm: { ober: [0.75, 0.75, 0.2], unter: [-0.97, 0.05, 0] } }, TK), [HANTELN, BANK], 45));
  a('trizepsdruecken-im-liegen-mit-sz-stange', p({ ...AUF_BANK, arm: { stange: [1.16, -0.33], breite: 0.135, griff: 'ober', kante: 18, ellbogen: [0.35, -0.6, 1] } }, einfach(...RUNTER, { arm: { stange: [0.72, -0.2] } }, TK), [SZ, BANK], 62));
  a('trizepsstrecken-hinter-den-kopf-mit-langhantel', p({ ...AUF_BANK, arm: { ober: [0, 1, -0.35], unter: [0, 1, -0.3], breite: 0.2, griff: 'ober', ellbogen: [0.2, 0, 1] } }, einfach(...SENKE, { arm: { ober: [0, 0.7, -0.75], unter: [0, -0.75, -0.75] } }, TK), [LANGHANTEL, BANK], 65));
  a('trizepsstrecken-auf-der-negativbank-mit-kurzhanteln', p({ ...AUF_NEGATIV, arm: TLU }, einfach(...SENKE, { arm: TLT }, TK), [HANTELN, NEGATIVBANK], 65));
  a('trizepsstrecken-auf-der-negativbank-mit-sz-stange', p({ ...AUF_NEGATIV, arm: { ober: [0, 1, -0.12], unter: [0, 1, -0.06], breite: 0.135, griff: 'ober', kante: 18, ellbogen: [0.2, 0, 1] } }, einfach(...SENKE, { arm: { ober: [0, 1, -0.24], unter: [0, -0.25, -1] } }, TK), [SZ, NEGATIVBANK], 65));
  const UK = { ober: [0.05, 1, 0.05], unter: [0, 1, -0.02], breite: 0.2, griff: 'ober', ellbogen: [0.2, 0, 1] };
  a('trizepsstrecken-auf-der-schraegbank-mit-langhantel', p({ ...AUF_SCHRAEG, arm: { ...UK, ober: [0, 1, -0.2] } }, einfach(...SENKE, { arm: { ober: [0, 0.95, -0.3], unter: [0, -0.45, -0.9] } }, TK), [LANGHANTEL, SCHRAEGBANK], 65));
  const KOPFU = { unter: [-0.3, -0.4, -0.85], finger: [-0.4, -0.5, -0.85], flaeche: [-0.5, -0.5, -0.5] };
  a('trizepsstrecken-im-sitzen-ueber-kopf', { ...variante('trizepsstrecken', { start: { becken: [0.545, 0], bein: SITZBEIN } }), geraete: [{ typ: 'hantel-in-beiden-haenden' }, FBANK] });
  a('trizepsstrecken-ueber-kopf-einarmig', p({ ...stehend({ ober: [0.08, 1, 0.06], unter: [0.02, 1, 0], flaeche: [0, 0, 1] }), armL: HUEFTE }, einfach(...SENKE, { armR: { ober: [0.12, 1, 0.12], unter: [-0.35, -0.65, -0.7], flaeche: [-0.7, 0.2, 0.3] } }, TK), [HL], -60));
  a('trizepsstrecken-ueber-kopf-mit-kettlebell', p(stehend({ ober: [-0.12, 1, 0.08], unter: [-0.15, 1, 0], breite: 0.05, griff: 'unter', ellbogen: [0.2, 0, 1] }), einfach(...SENKE, { kopf: 6, arm: { ober: [0.02, 1, 0.14], unter: [0, -0.35, -1] } }, TK), [{ typ: 'kettlebell' }], 62));
  a('trizeps-kickback', p({ ...VG, arm: { ober: [0.12, 0.32, -1], unter: [0, -1, 0.05], flaeche: [-1, 0, 0] } }, einfach(...STRECKE, { arm: { ober: [0.12, 0.32, -1], unter: [0.03, 0.2, -1] } }, { t: [1.1, 0.5, 1.4, 0.3] }), [HANTELN], 65));

  // ---------- Kniebeugen
  const kn = { t: [2.2, 0.4, 1.6, 0.6], ruhe: 'Aufrecht stehen' };
  const NACK = { bezug: 'rumpf', stange: [0.565, -0.125], breite: 0.38, griff: 'ober', knick: 15, ellbogen: [0.35, -1, -0.45] };
  const HST = stehend(NACK, { becken: [0.927, 0.02], neigung: 5, bein: TIEF });
  const aufBank = (start, unten, g, w = 72) => p(start, einfach(...RUNTER, unten, kn), g, w);
  const BHOCH = { typ: 'bank', mitte: [0, -0.3], quer: true };
  const AUFSITZ = { becken: [0.54, -0.28], neigung: 36, kopf: -24 };
  a('kniebeuge-auf-die-bank-mit-langhantel', aufBank(HST, AUFSITZ, [LANGHANTEL, BHOCH, RACK]));
  a('kniebeuge-auf-die-box', aufBank({ ...HST, bein: bein(0.3, 28) }, AUFSITZ, [LANGHANTEL, { typ: 'box', mitte: [0, -0.34], hoehe: 0.44, tiefe: 0.38, breite: 0.5 }, RACK]));
  a('kniebeuge-kurzhanteln-seitlich', aufBank(stehend(NEB, { bein: bein(0.17, 12) }), { becken: [0.5, -0.24], neigung: 36, kopf: -24, arm: { ober: [0.22, -1, 0.02], unter: [0.12, -1, 0.05] } }, [HANTELN], 62));
  a('kniebeuge-auf-die-bank-mit-kurzhanteln', aufBank(stehend(NEB, { bein: bein(0.17, 12) }), { ...AUFSITZ, arm: { ober: [0.22, -1, 0.02], unter: [0.12, -1, 0.05] } }, [HANTELN, BHOCH], 62));
  a('breite-kniebeuge-mit-kurzhantel', aufBank({ becken: [0.87, 0], neigung: 0, ruecken: 0, kopf: 0, bein: bein(0.4, 38), arm: { ober: [-0.2, -1, 0.12], unter: [-0.2, -1, 0.1], finger: [-0.45, -1, 0], flaeche: [-0.5, 0.85, 0] } }, { becken: [0.53, -0.12], neigung: 14, kopf: -8 }, [{ typ: 'hantel-in-beiden-haenden', haengt: true }], 35));
  a('ueberkopf-kniebeuge', aufBank({ becken: [0.927, 0], neigung: 2, ruecken: 0, kopf: 0, bein: TIEF, arm: { stange: [2.02, 0], breite: 0.46, griff: 'ober', knick: 10, ellbogen: [1, -0.5, 0] } }, { becken: [0.45, -0.18], neigung: 26, kopf: -16, arm: { stange: [1.485, 0.03] } }, [LANGHANTEL, RACK]));
  a('ueberkopf-kniebeuge-mit-kettlebell', aufBank({ kugel: 105, ...stehend(KO, { bein: TIEF }), armL: { ober: [0.9, -0.3, 0.3], unter: [0.9, -0.1, 0.4], flaeche: [0, -1, 0] } }, { becken: [0.47, -0.19], neigung: 24, kopf: -14, armR: { ober: [0.16, 1, -0.04], unter: [0, 1, -0.02] } }, [KBR], -50));
  a('kniebeuge-mit-stange-hinter-den-beinen', p({ becken: [0.52, -0.1], neigung: 34, ruecken: 0, kopf: -20, bein: bein(0.15, 10), arm: { ober: [0.1, -1, -0.36], unter: [0, -1, -0.24], breite: 0.28, griff: 'unter', ellbogen: [0.4, 0, -1] } }, einfach('Hoch, ausatmen', 'Runter, einatmen', { becken: [0.93, 0], neigung: 2, kopf: 0, arm: { ober: [0.1, -1, -0.34], unter: [0, -1, -0.26] } }, { t: [1.6, 0.5, 2, 0.4], halt: 'Aufrecht stehen' }), [LANGHANTEL], 75));
  const FR = { bezug: 'rumpf', stange: [0.565, 0.1], breite: 0.27, griff: 'ober', knick: 40, ellbogen: [0.3, -0.55, 1] };
  a('frontkniebeuge-auf-die-bank', { ...aufBank(stehend(FR, { bein: TIEF }), { becken: [0.54, -0.27], neigung: 22, kopf: -14 }, [LANGHANTEL, BHOCH, RACK]), griff: 'locker' });
  const KRR = { bezug: 'rumpf', ...KR };
  a('frontkniebeuge-mit-zwei-kettlebells', aufBank({ kugel: 105, ...stehend(KRR, { bein: TIEF }) }, { becken: [0.46, -0.21], neigung: 22, kopf: -14 }, [KB], 50));
  a('zercher-kniebeuge', aufBank(stehend({ bezug: 'rumpf', ober: [0.12, -1, 0.3], unter: [-0.35, 0.55, 0.75], flaeche: [-0.8, 0.3, -0.5] }, { bein: TIEF }), { becken: [0.47, -0.21], neigung: 26, kopf: -16 }, [{ typ: 'stange-in-den-ellbogen' }], 62));
  a('einbeinige-kniebeuge-mit-kettlebell', aufBank({ kugel: 105, ...stehend(KRR), beinR: { fuss: [0.08, 0, 0.12] }, beinL: { ober: [0.02, -0.72, 0.7], unter: [0, -0.6, 0.8], kippe: -15 }, armL: { ober: [0.3, -0.3, 1], unter: [0.1, 0, 1], flaeche: [0, -1, 0] } }, { becken: [0.4, -0.18], neigung: 32, kopf: -18, beinL: { ober: [0.02, 0.08, 1], unter: [0, 0.02, 1], kippe: -15 } }, [KBR], -60));
  a('einbeinige-kniebeuge-auf-die-box', aufBank({ ...stehend({ ober: [0.1, -0.3, 1], unter: [0, -0.2, 1], flaeche: [0, -1, 0] }), beinR: { fuss: [0.06, 0, 0.12] }, beinL: { ober: [0.02, -0.8, 0.6], unter: [0, -0.7, 0.7], kippe: -15 } }, { becken: [0.54, -0.25], neigung: 36, kopf: -20, arm: { ober: [0.1, 0.1, 1], unter: [0, 0.1, 1] }, beinL: { ober: [0.02, -0.15, 1], unter: [0, -0.15, 1], kippe: -15 } }, [{ typ: 'box', mitte: [0, -0.32], hoehe: 0.44, tiefe: 0.4 }], 62));

  // ---------- Heben und Ausfallschritt
  a('kreuzheben-von-einer-erhoehung', (() => { const x = variante('kreuzheben'); const hoch = 0.08; const auf = (z) => { const n = structuredClone(z); if (n.becken) n.becken[0] += hoch; if (n.arm?.stange && n.arm.stange[0] > 0.3) n.arm.stange[0] += hoch; return n; }; x.start = { ...auf(x.start), becken: [0.57, -0.35], neigung: 66, bein: { ...x.start.bein, fuss: [0.11, hoch, 0.12] } }; x.phasen = x.phasen.map((q) => ({ ...q, ziel: auf(q.ziel) })); return { ...x, geraete: [LANGHANTEL, { typ: 'box', mitte: [0, 0.03], hoehe: hoch, tiefe: 0.36, breite: 0.6 }] }; })());
  a('kreuzheben-aus-dem-staender', p({ becken: [0.8, -0.25], neigung: 44, ruecken: 0, kopf: -18, bein: bein(0.12, 6), arm: griffTief(0.27, 0.52, 0.13) }, einfach(...HOCH, { becken: [0.93, 0], neigung: 0, kopf: 0, arm: { stange: [0.83, 0.135] } }, { t: [1.4, 0.6, 1.8, 0.5], halt: 'Aufrecht stehen' }), [LANGHANTEL, { typ: 'staender', z: 0.3, hoehe: 0.5 }], 62));
  a('einarmiges-kreuzheben-seitlich', p({ becken: [0.47, -0.24], neigung: 48, ruecken: 0, kopf: -18, bein: bein(0.12, 6), armR: { griffort: [0.33, 0.24, 0.1], finger: [0, -1, 0.05], flaeche: [-1, 0, 0], ellbogen: [0.3, 0, -1] }, armL: { ober: [0.6, -0.9, 0], unter: [0.5, -0.9, 0.2], flaeche: [-0.8, -0.5, 0] } }, einfach(...HOCH, { becken: [0.93, 0], neigung: 0, kopf: 0, armR: { griffort: [0.27, 0.83, 0.03] } }, { t: [1.5, 0.6, 1.8, 0.5], halt: 'Aufrecht stehen' }), [{ typ: 'langhantel-laengs' }], -50));
  const RKB = { becken: [0.9, -0.12], neigung: 80, kopf: -12, beinL: { ober: [0, 0.06, -1], unter: [0, 0.02, -1], kippe: 80 }, arm: { ober: [0.03, -1, 0.02], unter: [0, -1, 0.02] } };
  a('einbeiniges-kreuzheben-mit-kettlebell', p({ kugel: 0, ...stehend({ ober: [0.05, -1, 0.1], unter: [-0.02, -1, 0.15], flaeche: [0, 0, -1] }), beinR: { fuss: [0.06, 0, 0.12], zehen: 2 }, beinL: { ober: [0, -1, -0.05], unter: [0, -1, -0.12], kippe: 10 }, armL: { ober: [0.7, -0.7, 0], unter: [0.7, -0.6, 0.15], flaeche: [0, -1, 0] } }, einfach('Vorbeugen, einatmen', 'Aufrichten, ausatmen', { ...RKB, arm: {}, armR: RKB.arm }, { t: [2.1, 0.4, 1.6, 0.5], ruhe: 'Aufrecht stehen' }), [KBR], -70));
  a('vorbeugen-im-sitzen-mit-langhantel', p(sitzend(NACK, { bein: { fuss: [0.34, 0, 0.42], zehen: 24, knie: [0.6, 1, 0.5] } }), einfach('Vorbeugen, einatmen', 'Aufrichten, ausatmen', { neigung: 50, kopf: -16 }, { t: [2, 0.4, 1.6, 0.5] }), [LANGHANTEL, FBANK], 68));
  const LG = stehend(NEB, { bein: bein(0.1, 4) });
  const schritt = (v, h) => ({ becken: [0.5, 0.02], neigung: 6, [`bein${v}`]: { fuss: [0.1, 0, 0.5] }, [`bein${h}`]: { fuss: [0.1, 0, -0.4], zehen: 0, kippe: 62 } });
  const vorw = (start, g, w = 62) => p(start, abwechselnd('Schritt vor und runter, einatmen', 'Zurückdrücken, ausatmen', (s, o) => schritt(s, o), [1.6, 0.3, 1.4, 0.4]), g, w);
  a('ausfallschritt-mit-kurzhanteln', vorw(LG, [HANTELN]));
  // Gehen auf der Stelle: Der Boden zieht unter der Figur durch
  const gehen = (start, g) => { const S = (v, h) => ({ becken: [0.5, 0], neigung: 5, [`bein${v}`]: { fuss: [0.1, 0, 0.48] }, [`bein${h}`]: { fuss: [0.1, 0, -0.42], zehen: 0, kippe: 62 } }); const M = (h) => ({ becken: [0.91, 0.02], neigung: 3, [`bein${h === 'L' ? 'R' : 'L'}`]: { fuss: [0.1, 0, 0.12], kippe: 0 }, [`bein${h}`]: { fuss: [0.1, 0.22, 0.2], kippe: 15 } }); return p({ ...start, ...S('R', 'L'), arm: start.arm, bein: start.bein }, [ph('Aufstehen und durchgehen', 1, M('L'), 'an'), ph('Schritt vor und runter', 1.2, { ...S('L', 'R') }, 'aus'), ph('Aufstehen und durchgehen', 1, M('R'), 'an'), ph('Schritt vor und runter', 1.2, {}, 'aus')], g, 62); };
  a('ausfallschritte-im-gehen', { ...gehen(stehend(HUEFTE, { bein: bein(0.1, 4) }), []), griff: 'locker' });
  a('ausfallschritte-im-gehen-mit-langhantel', gehen(stehend(NACK, { bein: bein(0.1, 4), neigung: 5 }), [LANGHANTEL]));
  a('geteilte-kniebeuge-mit-kurzhanteln', p({ ...stehend(NEB), becken: [0.84, 0], neigung: 3, beinL: { fuss: [0.1, 0, 0.45], zehen: 4 }, beinR: { fuss: [0.1, 0, -0.42], zehen: 0, kippe: 42 } }, einfach(...RUNTER, { becken: [0.48, 0.0], neigung: 6, beinR: { kippe: 62 } }, { t: [1.9, 0.3, 1.5, 0.4], ruhe: 'Oben ruhig stehen' }), [HANTELN], 62));
  a('ausfallschritt-mit-kettlebell-durchgabe', p({ kugel: 0, ...stehend(LOCKER, { bein: bein(0.1, 4) }), armR: NEB, becken: [0.93, 0] }, [ph('Schritt vor und runter, einatmen', 1.6, { ...schritt('L', 'R'), neigung: 22, armR: { ober: [-0.3, -1, 0.35], unter: [-0.3, -1, 0.05], flaeche: [0, 0, -1] }, armL: { ober: [0.2, -1, 0.3], unter: [-0.5, -1, 0.1], flaeche: [0, 0, 1] } }), ph('Unter dem Knie durchgeben', 0.6, { ...schritt('L', 'R'), neigung: 22, armR: { ober: [-0.3, -1, 0.35], unter: [-0.3, -1, 0.05], flaeche: [0, 0, -1] }, armL: { ober: [0.2, -1, 0.3], unter: [-0.5, -1, 0.1], flaeche: [0, 0, 1] } }), ph('Zurückdrücken, ausatmen', 1.4), ph('Kurz stehen', 0.4)], [KBR], 50));
  const BOX = { typ: 'box', mitte: [0, 0.42], hoehe: 0.4, tiefe: 0.4, breite: 0.6 };
  const steig = (start, oben, g, t = 'Hochsteigen, ausatmen') => p(start, ['L', 'R'].flatMap((s) => { const o = s === 'L' ? 'R' : 'L'; const F = { fuss: [0.1, 0.4, 0.46], zehen: 4 }; return [ph('Fuss auf die Box', 0.8, { becken: [0.92, 0.02], [`bein${s}`]: F }), ph(t, 1.3, { becken: [1.33, 0.36], neigung: 2, [`bein${s}`]: F, [`bein${o}`]: oben }), ph('Oben halten', 0.4, { becken: [1.33, 0.36], neigung: 2, [`bein${s}`]: F, [`bein${o}`]: oben }), ph('Kontrolliert runter, einatmen', 1.4, { becken: [0.9, 0.03], neigung: 12, [`bein${s}`]: F }), ph('Seite wechseln', 0.6)]; }), g, 65);
  const NACHZIEHEN = { fuss: [0.1, 0.4, 0.46], zehen: 4 };
  a('aufsteigen-mit-kurzhanteln', steig(LG, NACHZIEHEN, [HANTELN, BOX]));
  a('aufsteigen-mit-langhantel', steig(stehend(NACK, { neigung: 4, bein: bein(0.1, 4) }), NACHZIEHEN, [LANGHANTEL, BOX]));
  a('aufsteigen-mit-knieheben', { ...steig(stehend(LOCKER, { bein: bein(0.1, 4) }), { fuss: [0.1, 0.9, 0.85], kippe: 5, zehen: 0 }, [BOX], 'Hoch und Knie heben, ausatmen'), griff: 'locker' });

  // ---------- Waden
  const SITZWADE = (arm, o = {}) => sitzend(arm, { bein: { fuss: [0.12, 0.05, 0.5], zehen: 4, knie: [0.02, 1, 0.5], kippe: -12 }, ...o });
  const WB = { typ: 'box', mitte: [0, 0.52], hoehe: 0.05, tiefe: 0.18, breite: 0.5 };
  const WT = { t: [1, 0.7, 1.6, 0.4], halt: 'Oben halten' };
  a('wadenheben-im-sitzen-mit-langhantel', p(SITZWADE({ griffort: [0.27, 0.66, 0.33], finger: [0, -0.75, 0.6], flaeche: [0, -0.6, -0.75], ellbogen: [0.6, 0, -1] }), einfach('Fersen hoch, ausatmen', 'Langsam runter, einatmen', { bein: { kippe: 32 }, arm: { griffort: [0.27, 0.74, 0.33] } }, WT), [LANGHANTEL, QBANK, WB], 62));
  a('wadenheben-im-sitzen-einbeinig', p({ ...SITZWADE({ ober: [0.35, -1, 0.1], unter: [0.1, -0.8, 0.4], flaeche: [0, -1, -0.3] }), beinL: { fuss: [0.2, 0, 0.42], kippe: 0 }, armR: { griffort: [0.12, 0.7, 0.34], finger: [-0.2, -0.3, 1], flaeche: [-1, 0, -0.2], ellbogen: [0.6, 0, -1] } }, einfach('Ferse hoch, ausatmen', 'Langsam runter, einatmen', { beinR: { kippe: 32 }, armR: { griffort: [0.12, 0.77, 0.34] } }, WT), [HL, QBANK, WB], -60));
  a('wadenheben-vorgebeugt', p({ becken: [0.92, -0.1], neigung: 80, ruecken: 0, kopf: -10, bein: { fuss: [0.1, 0.05, 0.12], zehen: 4, kippe: -10 }, arm: { hand: [0.2, 0.83, 0.62], ellbogen: [0.6, -0.6, -0.4], finger: [0, 0, 1], flaeche: [0, -1, 0] } }, einfach('Fersen hoch, ausatmen', 'Langsam runter, einatmen', { becken: [1.0, -0.04], neigung: 86, bein: { kippe: 34 } }, WT), [{ typ: 'box', mitte: [0, 0.1], hoehe: 0.05, tiefe: 0.18, breite: 0.5 }, { typ: 'box', mitte: [0, 0.78], hoehe: 0.78, tiefe: 0.4, breite: 0.6 }], 65, 'flach'));

  // ---------- Seitlich beugen, Tragen, Kreisen
  const SEITL = (v, o = {}) => ({ beuge: v * 24, kopfseite: v * 6, ...o });
  a('seitbeugen-mit-kurzhantel', p({ ...stehend(NEB), armL: { bezug: 'kopf', hand: [0.13, 0.78, -0.02], ellbogen: [1, 0, -0.1], finger: [-0.8, 0.3, -0.5], flaeche: [-0.8, 0, 0.4] } }, [ph('Zur Hantel neigen, einatmen', 1.6, { beuge: -22, kopfseite: -6, armR: { ober: [0.06, -1, 0], unter: [0.05, -1, 0.06] } }), ph('Aufrichten, ausatmen', 1.4), ph('Leicht zur anderen Seite', 0.8, { beuge: 8 }), ph('Zurück', 0.7)], [HL], 5));
  a('seitbeugen-mit-langhantel', p(stehend({ ...NACK, bezug: 'brust' }, { bein: bein(0.18, 10) }), ['L', 'R'].flatMap((s) => { const v = s === 'L' ? 1 : -1; return [ph('Zur Seite, einatmen', 1.4, SEITL(v)), ph('Aufrichten, ausatmen', 1.3)]; }), [LANGHANTEL], 15));
  a('farmer-s-walk', p({ ...stehend(NEB), becken: [0.9, 0], beinL: { fuss: [0.09, 0, 0.32], kippe: -10, zehen: 4 }, beinR: { fuss: [0.09, 0, -0.12], kippe: 35, zehen: 4 } }, [ph('Aufrecht gehen', 0.35, { becken: [0.915, 0], beinL: { fuss: [0.09, 0, 0.1], kippe: 0 }, beinR: { fuss: [0.09, 0.08, 0.12], kippe: 20 } }, 'gleich'), ph('Aufrecht gehen', 0.35, { becken: [0.9, 0], beinL: { fuss: [0.09, 0, -0.12], kippe: 35 }, beinR: { fuss: [0.09, 0, 0.32], kippe: -10 } }, 'gleich'), ph('Aufrecht gehen', 0.35, { becken: [0.915, 0], beinL: { fuss: [0.09, 0.08, 0.12], kippe: 20 }, beinR: { fuss: [0.09, 0, 0.1], kippe: 0 } }, 'gleich'), ph('Aufrecht gehen', 0.35, {}, 'gleich')], [HANTELN], 50));
  a('lenkraddrehen-mit-hantelscheibe', p(stehend({ griffort: [0.185, 1.36, 0.58], finger: [0, 0, 1], flaeche: [-1, 0, 0], ellbogen: [0.8, -0.8, 0] }), ['L', 'R'].flatMap((s) => { const v = s === 'L' ? 1 : -1; const c = 0.185 * Math.cos(0.9); const d = 0.185 * Math.sin(0.9); return [ph('Drehen, weiteratmen', 0.9, { armL: { griffort: [c, 1.36 - v * d, 0.56], flaeche: [-c, v * d, 0] }, armR: { griffort: [c, 1.36 + v * d, 0.56], flaeche: [-c, -v * d, 0] } }), ph('Zurück zur Mitte', 0.8)]; }), [{ typ: 'scheibe', dreht: true }], 25));
  a('nacken-strecken-mit-scheibe', p({ becken: [0.565, 0.3], neigung: 90, ruecken: 0, kopf: 30, bein: { ober: [0.05, -0.05, -1], unter: [0, -0.03, -1], kippe: 155 }, arm: { bezug: 'kopf', hand: [0.15, 0.8, -0.15], ellbogen: [1, 0, 0.6], finger: [-0.7, 0.3, 0.2], flaeche: [-0.3, 0, 1] } }, einfach(...HOCH, { kopf: -18 }, { t: [1.5, 0.5, 1.8, 0.3] }), [{ typ: 'bank', mitte: [0, 0.18] }, { typ: 'scheibe-am-kopf', position: [0, 0.76, -0.13], radius: 0.11 }], 60, 'locker'));
  a('nacken-beugen-mit-scheibe', p({ ...RUECKENLAGE, becken: [0.565, -0.02], kopf: -16, bein: { fuss: [0.24, 0, 0.32], zehen: 12, knie: [0.3, 1, 0.4] }, arm: { bezug: 'kopf', hand: [0.14, 0.82, 0.1], ellbogen: [1, 0, 0.4], finger: [-0.7, 0.3, 0.1], flaeche: [-0.3, 0, -1] } }, einfach(...HOCH, { kopf: 30 }, { t: [1.5, 0.5, 1.8, 0.3] }), [{ typ: 'bank', mitte: [0, -0.24] }, { typ: 'scheibe-am-kopf', position: [0, 0.81, 0.13], radius: 0.11 }], 60, 'locker'));

  // ---------- Klimmzugstange
  const zug = (o, oben, breite = 0.3, griff = 'ober', g = []) => p({ ...HAENGT, arm: { stange: [2.32, 0], breite, griff, ellbogen: griff === 'ober' ? [1, -0.6, 0.15] : [0.3, -0.6, 1] }, ...o }, einfach('Hochziehen, ausatmen', 'Ablassen, einatmen', oben, { t: [1.6, 0.4, 2.1, 0.5], halt: 'Oben halten', ruhe: 'Ausgestreckt hängen' }), [STANGE, ...g], 40);
  const OB = { becken: [1.665, -0.07], neigung: -15, kopf: -4 };
  a('klimmzug-mit-zusatzgewicht', zug({}, OB, 0.3, 'ober', [{ typ: 'scheibe-haengt' }]));
  a('klimmzug-zum-brustbein', zug({}, { becken: [1.68, 0.14], neigung: -42, kopf: -10 }));
  a('klimmzug-mit-crunch', zug({}, { ...OB, neigung: -20, bein: { ober: [0.03, 0.25, 1], unter: [0, -1, -0.1], kippe: 10 } }));
  a('schulterblatt-klimmzug', { ...zug({}, { becken: [1.18, 0], neigung: -7, kopf: -4 }), phasen: einfach('Schultern nach unten ziehen', 'Lösen', { becken: [1.18, 0], neigung: -7, kopf: -4 }, { t: [1, 0.8, 1.2, 0.5] }) });
  const Bkn = { ober: [0.03, 0.12, 1], unter: [0, -1, -0.05], kippe: 10 };
  a('knie-heben-im-hang-im-wechsel', { ...zug({ bein: { ober: [0.03, -1, 0.05], unter: [0, -1, -0.05], zehen: 0, kippe: 35 } }, {}, 0.26), phasen: abwechselnd('Knie heben, ausatmen', 'Senken, einatmen', (s) => ({ neigung: -6, [`bein${s}`]: Bkn })), blickwinkel: 60 });
  a('beinheben-bis-zur-stange', { ...zug({ bein: { ober: [0.03, -1, 0.05], unter: [0, -1, -0.05], zehen: 0, kippe: 35 } }, {}, 0.3), blickwinkel: 65, phasen: einfach('Beine zur Stange, ausatmen', 'Senken, einatmen', { becken: [1.46, 0.33], neigung: -64, kopf: 20, bein: { ober: [0.03, 1, 0], unter: [0, 1, -0.3], kippe: -110 } }, { t: [1.8, 0.4, 2.2, 0.5], halt: 'Oben halten', ruhe: 'Ruhig hängen' }) });
  a('knie-heben-am-dipstaender', p({ becken: [1.27, 0], neigung: 0, ruecken: 0, kopf: 0, bein: { ober: [0.03, -1, 0.05], unter: [0, -1, -0.02], zehen: 0, kippe: 30 }, arm: { griffort: [0.27, 1.2, 0], finger: [0.75, -0.65, 0], flaeche: [-0.65, -0.75, 0], ellbogen: [0.35, 0, -1] } }, einfach('Knie heben, ausatmen', 'Senken, einatmen', { neigung: -4, bein: Bkn }, { t: [1.3, 0.4, 1.7, 0.4] }), [{ typ: 'dipstaender' }], 55));
  a('einarmig-haengen', p({ ...HAENGT, becken: [1.13, 0], seite: 0, armR: { griffort: [0.1, 2.32, 0], finger: [0, 1, 0], flaeche: [0, 0, 1], ellbogen: [1, -0.6, 0.15] }, armL: { ober: [0.25, -1, 0], unter: [0.12, -1, 0.1], flaeche: [-1, 0, 0] } }, [ph('Ruhig hängen, einatmen', 2.2), ph('Ruhig hängen, ausatmen', 2.6)], [STANGE], 30));

  // ---------- Liegestütz
  const L = (o = {}) => variante('liegestuetz', o);
  a('breiter-liegestuetz', L({ start: { becken: [0.39, -0.094], neigung: 73.5, arm: { hand: [0.4, 0.05, 0.36], ellbogen: [1, 0.2, -0.4], finger: [0.25, 0, 1] } }, ziel: { arm: { ellbogen: [1, 0.5, -0.4] } } }));
  a('enger-liegestuetz', L({ start: { arm: { hand: [0.09, 0.05, 0.36], ellbogen: [0.6, 0.2, -1], finger: [-0.25, 0, 1] } }, ziel: { arm: { ellbogen: [0.6, 0.5, -1] } } }));
  a('liegestuetz-mit-seitstuetz', (() => { const x = L(); const T_ = (s) => { const v = s === 'L' ? 1 : -1; return { becken: [0.425, -0.12], rolle: v * 78, neigung: 71, [`arm${s}`]: { hand: [-0.02, 1.32, 0.44], ellbogen: [0.5, 0, -1], finger: [0, 1, 0], flaeche: [-1, 0, 0] }, bein: { knie: [0, 0, 1] } }; }; x.phasen = ['L', 'R'].flatMap((s) => [...L().phasen.slice(0, 1), ph('Hoch, ausatmen', 1.2), ph('Arm zur Decke drehen', 1.1, T_(s)), ph('Kurz halten', 0.4, T_(s)), ph('Zurückdrehen', 1)]); return x; })());
  { const e = { becken: [0.218, -0.059], neigung: 85.5, armR: { ellbogen: [0.8, 0.5, -0.8] } }; const x = L({ start: { bein: { fuss: [0.3, 0, -0.9] }, armR: { hand: [0.06, 0.05, 0.36], ellbogen: [0.8, 0.2, -0.8] }, armL: { bezug: 'rumpf', hand: [0.06, 0.08, -0.17], ellbogen: [1, 0, -0.4], finger: [-1, 0.2, 0], flaeche: [0, 0, 1] } } }); x.phasen = einfach(...RUNTER, e, { t: [1.8, 0.3, 1.4, 0.4] }); Object.assign(x, { blickwinkel: -60 }); a('einarmiger-liegestuetz', x); }
  a('liegestuetz-mit-abdruck', (() => { const x = L(); x.phasen = [x.phasen[0], ph('Kräftig abdrücken, ausatmen', 0.35, {}, 'an'), ph('Kurz fliegen', 0.25, { becken: [0.5, -0.12], neigung: 66, arm: { hand: [0.24, 0.17, 0.4] } }, 'aus'), ph('Weich landen', 0.25, {}, 'an'), ph('Kurz halten', 0.4)]; return x; })());
  const hoch = (hand, o = {}) => variante('liegestuetz-erhoeht', { start: { arm: { hand, ...o } } });
  a('enger-liegestuetz-erhoeht', hoch([0.09, 0.49, 0.233], { ellbogen: [0.6, 0.2, -1] }));
  a('breiter-liegestuetz-erhoeht', hoch([0.38, 0.49, 0.233], { ellbogen: [1, 0.2, -0.4] }));
  a('liegestuetz-mit-erhoehten-fuessen', p({ becken: [0.6, -0.1], neigung: 92, ruecken: 0, kopf: -10, bein: { fuss: [0.07, 0.45, -0.96], zehen: 0, kippe: 88, knie: [0, -1, 0.1] }, arm: { hand: [0.26, 0.05, 0.43], ellbogen: [0.8, 0.2, -0.8], finger: [0.05, 0, 1], flaeche: [0, -1, 0] } }, einfach(...RUNTER, { becken: [0.4, -0.08], neigung: 104, arm: { ellbogen: [0.8, 0.5, -0.8] } }, { t: [1.8, 0.3, 1.3, 0.4] }), [{ typ: 'bank', mitte: [0, -1.03], quer: true }], 68, 'flach'));
  a('handstand-liegestuetz', p({ becken: [1.15, 0], neigung: 180, ruecken: 0, kopf: 8, bein: { bezug: 'rumpf', ober: [0.02, -1, -0.02], unter: [0, -1, -0.1], kippe: 40, zehen: 0 }, arm: { hand: [0.27, 0.05, -0.06], ellbogen: [1, 0, -0.5], finger: [0.1, 0, 1], flaeche: [0, -1, 0] } }, einfach(...RUNTER, { becken: [0.93, 0.02] }, { t: [1.9, 0.3, 1.5, 0.5] }), [{ typ: 'wand', z: 0.17 }], -120, 'flach'));

  // ---------- Bauch
  const OHR = { bezug: 'kopf', hand: [0.13, 0.76, -0.06], ellbogen: [1, 0.1, -0.1], finger: [-0.75, 0.5, -0.4], flaeche: [-0.6, 0, 0.8] };
  const ANG = { fuss: [0.13, 0, 0.5], zehen: 4, knie: [0.02, 1, 0.3] };
  const LIEGT = { ...RUECKENLAGE, becken: [0.13, 0], kopf: 5, bein: ANG, arm: OHR };
  const cr = (o, ziel, t = {}, g = [LM], w = 72, griff = 'locker') => p({ ...LIEGT, ...o }, einfach(...HOCH, ziel, { t: [1.4, 0.5, 1.8, 0.3], halt: 'Oben halten', ...t }), g, w, griff);
  const TISCH = { ober: [0.05, 1, 0.02], unter: [0, 0, 1], zehen: 0, kippe: -80 };
  const AUFR = { ruecken: 38, kopf: 18 };
  a('crunch-arme-ueber-dem-kopf', cr({ arm: { bezug: 'brust', ober: [0.02, 1, -0.05], unter: [-0.1, 1, 0], flaeche: [-1, 0, 0.2] } }, AUFR));
  a('frosch-sit-up', cr({ bein: { fuss: [0.1, 0, 0.38], zehen: 60, knie: [1, 0.45, 0.2] } }, AUFR));
  a('schraeger-crunch', p(LIEGT, abwechselnd('Schräg hoch, ausatmen', 'Runter, einatmen', (s) => ({ ...AUFR, wende: s === 'L' ? 30 : -30 })), [LM], 72, 'locker'));
  a('crunch-ueber-kreuz', { ...p({ ...LIEGT, beinL: { ober: [0.1, 0.72, 0.7], unter: [-0.95, 0.1, 0.25], zehen: -50, kippe: -40 } }, einfach('Schräg hoch, ausatmen', 'Runter, einatmen', { ...AUFR, wende: 32 }, { t: [1.4, 0.5, 1.7, 0.3] }), [LM], -70, 'locker') });
  a('ellbogen-zum-knie', p(LIEGT, abwechselnd('Ellbogen zum Knie, ausatmen', 'Zurück, einatmen', (s, o) => ({ ...AUFR, wende: s === 'L' ? 34 : -34, [`bein${s}`]: { fuss: [0.06, 0.5, 0.2], knie: [-0.05, 1, 0], kippe: -20 } })), [LM], 72, 'locker'));
  a('fahrrad-crunch', p({ ...LIEGT, ruecken: 30, kopf: 16, bein: { ober: [0.05, 0.3, 1], unter: [0, 0.05, 1], kippe: -80, zehen: 0 } }, ['L', 'R'].map((s) => ph('Wechseln, ruhig atmen', 1.1, { ruecken: 34, wende: s === 'L' ? 32 : -32, [`bein${s}`]: { ober: [-0.02, 1, -0.3], unter: [0, 0, 1] } })), [LM], 72, 'locker'));
  a('fersen-antippen-im-wechsel', p({ ...LIEGT, ruecken: 24, kopf: 16, bein: { fuss: [0.18, 0, 0.36], zehen: 6, knie: [0.1, 1, 0.2] }, arm: { bezug: 'rumpf', ober: [0.2, -1, 0.05], unter: [0.1, -1, 0.05], flaeche: [-1, 0, 0] } }, ['L', 'R'].flatMap((s) => [ph('Zur Ferse, ausatmen', 0.8, { beuge: s === 'L' ? 20 : -20 }), ph('Zurück, einatmen', 0.7)]), [LM], 60, 'locker'));
  a('paeckchen-crunch', cr({ bein: { ober: [0.05, 0.3, 1], unter: [0, 0.1, 1], kippe: -80, zehen: 0 }, arm: { ober: [0.6, 0.3, -0.7], unter: [0.2, 0.4, -0.9], flaeche: [0, 1, 0] } }, { ...AUFR, bein: { ober: [0.05, 1, -0.2], unter: [0, -0.1, 1] }, arm: { ober: [0.3, 0.2, 1], unter: [0, 0.3, 1], flaeche: [-0.8, -0.5, 0] } }));
  a('crunch-auf-der-negativbank', cr({ ...AUF_NEGATIV, arm: OHR }, AUFR, {}, [NEGATIVBANK]));
  a('schraeger-crunch-auf-der-negativbank', p({ ...LIEGT, ...AUF_NEGATIV, arm: OHR }, abwechselnd('Schräg hoch, ausatmen', 'Runter, einatmen', (s) => ({ ...AUFR, wende: s === 'L' ? 30 : -30 })), [NEGATIVBANK], 72, 'locker'));
  const SITUP = { becken: [0.13, 0.02], neigung: -8, ruecken: 26, kopf: 8 };
  a('sit-up', p(LIEGT, einfach(...HOCH, SITUP, { t: [1.8, 0.4, 2.1, 0.3], halt: 'Oben halten' }), [LM], 72, 'locker'));
  a('dreiviertel-sit-up', p(LIEGT, einfach(...HOCH, { ...SITUP, neigung: -30, ruecken: 30 }, { t: [1.6, 0.4, 1.9, 0.3] }), [LM], 72, 'locker'));
  a('paeckchen-sit-up', p({ ...LIEGT, bein: { ober: [0.05, -0.02, 1], unter: [0, -0.04, 1], zehen: 0, kippe: -80 }, arm: { ober: [0.12, 0.06, -1], unter: [0, 0.03, -1], flaeche: [0, 1, 0] } }, einfach('Zusammen, ausatmen', 'Strecken, einatmen', { neigung: -28, ruecken: 24, kopf: 6, bein: { ober: [0.05, 0.85, 0.6], unter: [0, -0.35, 1], kippe: -40 }, arm: { ober: [0.3, -0.35, 1], unter: [-0.1, -0.1, 1], flaeche: [-1, 0, 0] } }, { t: [1.4, 0.4, 1.8, 0.3] }), [MATTE], 72, 'locker'));
  a('klappmesser', p({ ...LIEGT, bein: { ober: [0.05, -0.02, 1], unter: [0, -0.04, 1], zehen: 0, kippe: -80 }, arm: { ober: [0.12, 0.06, -1], unter: [0, 0.03, -1], flaeche: [0, 1, 0] } }, einfach('Zusammen, ausatmen', 'Strecken, einatmen', { neigung: -46, ruecken: 22, kopf: 6, bein: { ober: [0.05, 0.85, 0.65], unter: [0, 0.85, 0.65], kippe: -120 }, arm: { ober: [0.1, 0.35, 1], unter: [0, 0.35, 1], flaeche: [0, -1, 0] } }, { t: [1.4, 0.4, 1.8, 0.3] }), [MATTE], 72, 'locker'));
  // Beine heben im Liegen
  const NEBENARM = { hand: [0.32, 0.05, -0.08], ellbogen: [0.4, 0.15, 0], finger: [0.05, -0.05, 1], flaeche: [0, -1, 0] };
  const BL = { ...LIEGT, arm: NEBENARM };
  const HAUT = { becken: [0.2, -0.08], neigung: -112, kopf: 24 };
  const bl = (bein0, ziel, w = 72, o = {}, g = [LM]) => p({ ...BL, bein: bein0, ...o }, einfach('Hoch, ausatmen', 'Senken, einatmen', ziel, { t: [1.4, 0.4, 1.8, 0.3], halt: 'Oben halten' }), g, w, 'flach');
  a('umgekehrter-crunch', bl(TISCH, { ...HAUT, bein: { ober: [0.05, 0.75, -0.7], unter: [0, 0.25, 1] } }));
  a('beckenheben-mit-gebeugten-knien', bl({ ober: [0.05, 1, 0.3], unter: [0, -0.6, 0.8], zehen: 0, kippe: -40 }, { ...HAUT, bein: { ober: [0.05, 0.75, -0.7], unter: [0, 0.3, 1], kippe: -80 } }));
  a('beine-senkrecht-hochdruecken', bl({ ober: [0.04, 1, 0.05], unter: [0, 1, 0.03], zehen: 0, kippe: -90 }, { ...HAUT, becken: [0.26, -0.06], bein: { ober: [0.04, 1, 0], unter: [0, 1, 0] } }));
  a('flutter-kicks', p({ ...BL, kopf: 14, bein: { ober: [0.05, 0.2, 1], unter: [0, 0.18, 1], zehen: 0, kippe: 20 } }, ['L', 'R'].map((s) => ph('Kleine Schläge, weiteratmen', 0.4, { [`bein${s}`]: { ober: [0.05, 0.4, 1], unter: [0, 0.36, 1] } })), [LM], 72, 'flach'));
  const BANKKOPF = { becken: [0.565, 0.32], arm: { griffort: [0.15, 0.4, -0.62], finger: [-0.2, -0.3, -1], flaeche: [-1, 0, 0.2], ellbogen: [1, 0.3, 0] } };
  a('beinheben-auf-der-flachbank', { ...bl({ ober: [0.04, -0.02, 1], unter: [0, -0.03, 1], zehen: 0, kippe: -80 }, { bein: { ober: [0.04, 1, 0.15], unter: [0, 1, 0.1], kippe: -160 } }, 70, { becken: [0.565, 0.32], arm: { bezug: 'rumpf', griffort: [0.16, 0.76, -0.12], finger: [-0.3, 0.3, -0.7], flaeche: [-1, 0, 0.3], ellbogen: [1, 0.6, 0.4] } }, [{ typ: 'bank', mitte: [0, -0.18] }]), griff: 'faust' });
  a('umgekehrter-crunch-auf-der-negativbank', { ...bl({ ober: [0.05, 0.9, 0.5], unter: [0, -0.2, 1], zehen: 0, kippe: -60 }, { becken: [0.72, 0.03], neigung: -85, ruecken: 30, kopf: 10, bein: { ober: [0.05, 0.9, -0.5], unter: [0, 0.4, 1], kippe: -80 } }, 70, { ...AUF_SCHRAEG, bein: { ober: [0.05, 0.9, 0.5], unter: [0, -0.2, 1], zehen: 0, kippe: -60 }, becken: [0.62, 0.0], arm: { bezug: 'rumpf', griffort: [0.15, 0.8, -0.1], finger: [-0.3, 0.3, -0.7], flaeche: [-1, 0, 0.3], ellbogen: [1, 0.6, 0.4] } }, [SCHRAEGBANK]), griff: 'faust' });
  a('beine-anziehen-auf-der-flachbank', p({ becken: [0.55, 0.2], neigung: -34, ruecken: 8, kopf: 6, bein: { ober: [0.04, -0.12, 1], unter: [0, -0.12, 1], zehen: 0, kippe: -40 }, arm: { hand: [0.2, 0.49, -0.12], ellbogen: [0.3, 0.1, -1], finger: [0.3, -0.2, 1], flaeche: [0, -1, 0] } }, einfach('Anziehen, ausatmen', 'Strecken, einatmen', { neigung: -24, ruecken: 18, bein: { ober: [0.04, 0.75, 0.75], unter: [0, -0.6, 0.8] } }, { t: [1.3, 0.4, 1.6, 0.3] }), [{ typ: 'bank', mitte: [0, -0.1] }], 68, 'flach'));
  a('beine-anziehen-im-sitzen', p({ becken: [0.11, 0], neigung: -36, ruecken: 8, kopf: 6, bein: { ober: [0.04, 0.12, 1], unter: [0, 0.1, 1], zehen: 0, kippe: -50 }, arm: { hand: [0.24, 0.05, -0.36], ellbogen: [0.4, 0.1, -1], finger: [0.2, 0, 1], flaeche: [0, -1, 0] } }, einfach('Anziehen, ausatmen', 'Strecken, einatmen', { neigung: -22, ruecken: 18, bein: { ober: [0.04, 0.9, 0.7], unter: [0, -0.5, 0.9] } }, { t: [1.3, 0.4, 1.6, 0.3] }), [LM], 68, 'flach'));
  a('gesaess-heben-aus-dem-unterarmstuetz', (() => { const x = variante('unterarmstuetz', { start: { bein: { fuss: [0.07, 0, -0.93] } } }); x.phasen = einfach('Gesäss hoch, ausatmen', 'Senken, einatmen', { becken: [0.42, -0.14], neigung: 95, kopf: 4, bein: { kippe: 58 } }, { t: [1.3, 0.4, 1.6, 0.4] }); return x; })());
  // Halten
  const SST = { becken: [0.36, -0.06], neigung: 76, rolle: 90, ruecken: 0, kopf: 0 };
  const BS = (s, o) => ({ becken: [0.47, -0.11], neigung: 78, [`bein${s}`]: { zehen: 0, ...o } });
  a('bergsteiger', p({ ...LS.start }, ['L', 'R'].flatMap((s) => { const M = BS(s, { ober: [0.5, -0.45, 0.35], unter: [-0.25, 0, -1], kippe: 90 }); return [ph('Knie nach vorne', 0.25, M, 'an'), ph('Knie nach vorne', 0.25, BS(s, { ober: [0.1, -0.3, 1], unter: [0, -0.2, -1], kippe: 100 }), 'aus'), ph('Wechseln', 0.22, M, 'an'), ph('Wechseln', 0.22, {}, 'aus')]; }), [MATTE], 68, 'flach'));
  a('bein-nach-hinten-heben-im-vierfuessler', p(VIER, abwechselnd('Bein hoch, ausatmen', 'Senken, einatmen', (s) => ({ [`bein${s}`]: { ober: [0.03, -0.05, -1], unter: [0, 1, -0.05], kippe: 178 } })), [{ typ: 'matte', mitte: [0, -0.1] }], 65, 'flach'));
  a('russian-twist', p({ becken: [0.11, -0.05], neigung: -38, ruecken: 8, kopf: 10, bein: { ober: [0.05, 0.75, 0.7], unter: [0, -0.25, 1], zehen: 0, kippe: -30 }, arm: { bezug: 'brust', hand: [0.02, 0.26, 0.32], ellbogen: [1, -0.5, 0], finger: [-0.3, 0, 1], flaeche: [-1, 0, 0] } }, ['L', 'R'].flatMap((s) => [ph('Drehen, ausatmen', 0.9, { wende: s === 'L' ? 42 : -42 }), ph('Zurück, einatmen', 0.7)]), [MATTE], 40, 'locker'));
  a('rumpfdrehen-mit-hantelscheibe-im-sitzen', p({ becken: [0.11, -0.05], neigung: -38, ruecken: 8, kopf: 10, bein: { fuss: [0.13, 0, 0.5], zehen: 4, knie: [0.02, 1, 0.3] }, arm: { bezug: 'brust', griffort: [0.13, 0.24, 0.36], ellbogen: [1, -0.5, 0], finger: [0, 0, 1], flaeche: [-1, 0, 0] } }, ['L', 'R'].flatMap((s) => [ph('Drehen, ausatmen', 1, { wende: s === 'L' ? 42 : -42 }), ph('Zurück, einatmen', 0.8)]), [{ typ: 'scheibe', radius: 0.13 }, MATTE], 40));
  a('ausrollen-mit-langhantel-auf-den-knien', p({ becken: [0.518, -0.42], neigung: 56, ruecken: 14, kopf: -6, bein: { knoechel: [0.09, 0.09, -0.878], zehen: 0, kippe: 155, knie: [0, -1, 0.5] }, arm: { stange: [0.226, 0.22], breite: 0.24, griff: 'ober', ellbogen: [0.4, 0, -1] } }, ueber('Ausrollen, einatmen', 'Zurückziehen, ausatmen', { becken: [0.452, -0.225], neigung: 66, ruecken: 7, arm: { stange: [0.226, 0.56] } }, { becken: [0.31, -0.085], neigung: 78, ruecken: 0, arm: { stange: [0.226, 0.93] } }, { t: [1, 1, 0.4, 0.9, 0.9, 0.4] }), [LANGHANTEL, { typ: 'matte', mitte: [0, -0.5] }], 65));
  a('nordischer-beinbeuger-am-boden', p({ becken: [0.519, -0.1], neigung: 0, ruecken: 0, kopf: 0, bein: { knoechel: [0.09, 0.09, -0.518], zehen: 0, kippe: 155, knie: [0, -1, 0.5] }, arm: { ober: [0.3, -0.6, 0.6], unter: [-0.05, 0.6, 0.8], flaeche: [0, -0.6, 0.8] } }, ueber('Langsam vorlehnen, einatmen', 'Zurückziehen, ausatmen', { becken: [0.492, 0.052], neigung: 22 }, { becken: [0.415, 0.185], neigung: 44, kopf: -6 }, { t: [1.3, 1.3, 0.3, 0.9, 0.9, 0.5] }), [{ typ: 'matte', mitte: [0, -0.1] }, { typ: 'walze', an: 'knoechel', versatz: [0.09, -0.02], breite: 0.4 }], 68, 'locker'));
  a('beinbeuger-mit-fixierten-fuessen', variante('nordischer-beinbeuger-am-boden'));
  a('beckenheben-einbeinig', variante('beckenheben', { start: { beinL: { ober: [0.05, 0.62, 0.8], unter: [0, 0.62, 0.8], fuss: null, zehen: 0, kippe: -100 } } }));
  a('rueckenstrecken-ueber-der-bankkante', p({ becken: [0.58, 0.06], neigung: 140, ruecken: 12, kopf: 0, bein: { ober: [0.06, -0.03, -1], unter: [0, -0.02, -1], zehen: 0, kippe: 155 }, arm: { bezug: 'brust', hand: [-0.05, 0.42, 0.17], ellbogen: [1, -0.4, 0.4], finger: [-0.8, 0.5, 0], flaeche: [0, 0, -1] } }, einfach(...HOCH, { neigung: 90, ruecken: 0 }, { t: [1.6, 0.5, 1.9, 0.4] }), [{ typ: 'bank', mitte: [0, -0.47] }, { typ: 'walze', an: 'knoechel', versatz: [0.08, 0] }], 68, 'locker'));

  // ---------- Kettlebell: Windmühle und Kreisen
  const WM0 = { becken: [0.91, 0], neigung: 0, ruecken: 0, kopf: 0, bein: bein(0.26, 20) };
  const WMU = { becken: [0.87, -0.12], neigung: 62, wende: -38, ruecken: 0, kopfwende: -40, armR: { ober: [0.1, 1, -0.02], unter: [0.05, 1, 0], flaeche: [-0.3, 0, 1] } };
  const windm = (g, armL, unten) => p({ ...WM0, kugelR: 105, kugelL: 0, armR: KO, armL }, einfach('Seitlich senken, einatmen', 'Aufrichten, ausatmen', { ...WMU, armL: unten }, { t: [2.3, 0.4, 2, 0.5], ruhe: 'Aufrecht stehen' }), g, 25);
  const HAENGL = { ober: [0.1, -1, 0.14], unter: [0.02, -1, 0.26], flaeche: [0, 0, -1] };
  a('windmuehle-mit-kettlebell', windm([KBR], HAENGL, { ober: [0.02, -1, 0.02], unter: [0, -1, 0.02] }));
  a('windmuehle-kugel-oben-und-unten', windm([KB], HAENGL, { ober: [0.02, -1, 0.02], unter: [0, -1, 0.02] }));
  a('schiffschaukel-mit-kettlebell', p({ becken: [0.9, 0], neigung: 10, ruecken: 0, kopf: -4, bein: bein(0.24, 14), arm: { ober: [-0.22, -1, 0.1], unter: [-0.1, -1, 0.1], breite: 0.045, griff: 'ober', ellbogen: [0.6, 0, -1] } }, einfach('Schwungvoll hochziehen, ausatmen', 'Zurück, einatmen', { neigung: 0, arm: { ober: [0.8, -0.35, 0.5], unter: [-0.55, 0.2, 0.7] } }, { t: [0.9, 0.2, 1, 0.2] }), [{ typ: 'kettlebell' }], 45));
};
