// Übungen mit dem Trainingsband
export default ({ a, ph, alle, einfach, HOCH, RUNTER, ZUG, bein, stehend, HUEFTE, VIER, BODEN, KNIET, NEUTRAL, RUDERN, UNTERM_FUSS, vomPfosten, variante, abwechselnd }) => {
  const p = (start, phasen, geraete, blickwinkel = 50, griff = 'faust') => ({ griff, geraete, blickwinkel, start, phasen });
  const T = { t: [1.4, 0.4, 1.9, 0.3], halt: 'Kurz halten' };
  const band = (...stuecke) => ({ typ: 'band', stuecke });
  const pf = (x, y, z) => ({ typ: 'pfosten', ort: [x, y, z] });
  // Dieselbe Bewegung wie am Kabel, das Band hängt an einem Pfosten
  const wie = (id, ort, haende = ['handR'], o = {}) => { const v = variante(id, o); return { ...v, geraete: [pf(...ort), band(...haende.map((h) => [h, ort])), ...(o.dazu ?? [])] }; };
  const BEIDE = ['handL', 'handR'];
  const NEB = { ober: [0.16, -1, 0], unter: [0.1, -1, 0.06], flaeche: [-1, 0, 0] };
  const FUSSHAND = band(['handL', 'fussL'], ['handR', 'fussR']);
  const MATTE = (z) => ({ typ: 'matte', mitte: [0, z] });
  const STUHL = { typ: 'stuhl', mitte: [0, 0] };
  const zugBand = (id, g, o = {}) => ({ ...variante(id, o), geraete: g });

  // ---------- Ziehen
  a('rudern-mit-band-einarmig', p(stehend(NEB, { armL: HUEFTE, armR: { ober: [0.02, -0.5, 1], unter: [-0.12, -0.2, 1], ...NEUTRAL }, beinL: { fuss: [0.12, 0, 0.36], zehen: 4 }, beinR: { fuss: [0.12, 0, -0.2], zehen: 8, kippe: 12 }, becken: [0.88, 0.02] }), einfach(...ZUG, { armR: { ober: [0.18, -0.75, -1], unter: [-0.06, 0, 1] } }, RUDERN), [pf(-0.15, 1.1, 1.3), band(['handR', [-0.15, 1.1, 1.26]])], -60));
  a('rudern-mit-band-vorgebeugt', { ...variante('rudern-vorgebeugt'), geraete: UNTERM_FUSS });
  const LANG = { becken: [0.115, 0], neigung: -2, ruecken: 0, kopf: 0, bein: { ober: [0.06, 0.02, 1], unter: [0, -0.06, 1], zehen: 4, kippe: -88 } };
  a('rudern-mit-band-im-sitzen', p({ ...LANG, arm: { griffort: [0.12, 0.42, 0.56], finger: [0, -0.2, 1], flaeche: [-1, 0, 0], ellbogen: [0.4, 0, -1] } }, einfach(...ZUG, { arm: { griffort: [0.21, 0.34, 0.14] } }, RUDERN), [FUSSHAND, MATTE(0.35)], 65));
  a('latzug-mit-band-einarmig', wie('hohes-rudern-kniend-einarmig', [-0.2, 1.86, 0.85]));
  a('ueberzug-mit-band-im-stehen', wie('ueberzug-im-stehen-mit-seil', [0, 1.86, 1.05], BEIDE));
  const AUSEIN = alle['band-auseinander'];
  a('band-auseinanderziehen-handflaechen-oben', { ...variante(AUSEIN, { start: { arm: { flaeche: [0, 1, 0] } } }) });
  const DIA = (o, u) => ({ [`arm${o}`]: { ober: [0.75, 0.75, 0.25], unter: [0.75, 0.75, 0.3], flaeche: [0.6, -0.7, 0] }, [`arm${u}`]: { ober: [0.75, -0.75, 0.25], unter: [0.75, -0.75, 0.3], flaeche: [-0.6, -0.7, 0] } });
  a('band-diagonal-auseinanderziehen', p(AUSEIN.start, [['L', 'R'], ['R', 'L']].flatMap(([o, u]) => [ph('Schräg auseinanderziehen, ausatmen', 1.4, DIA(o, u)), ph('Kurz halten', 0.4, DIA(o, u)), ph('Zurück, einatmen', 1.6), ph('Richtung wechseln', 0.3)]), [band(BEIDE)], 25));
  a('hintere-schulter-mit-band-vorgebeugt', { ...variante('seitheben-vorgebeugt'), geraete: [band(['handL', 'fussR'], ['handR', 'fussL'])] });
  const SH = { t: [0.9, 0.6, 1.3, 0.4], halt: 'Oben halten' };
  a('schulterheben-mit-band', p(stehend({ ober: [0.16, -1, 0], unter: [0.08, -1, 0.1], ...NEUTRAL }, { schultern: 0 }), einfach('Schultern hoch, ausatmen', 'Senken, einatmen', { schultern: 0.03 }, SH), UNTERM_FUSS, 40));
  a('aufrechtes-rudern-mit-band', { ...variante('aufrechtes-rudern-am-kabel'), geraete: UNTERM_FUSS });

  // ---------- Drücken: Das Band läuft unter den Achseln durch nach hinten
  const hinten = (y, z = -1.0) => [pf(0, y, z), band(...[1, -1].flatMap((s) => [[s > 0 ? 'handL' : 'handR', { brust: [s * 0.25, 0.4, -0.12] }], [{ brust: [s * 0.25, 0.4, -0.12] }, [0, y, z]]]))];
  const BRUST = alle['brustdruecken-am-kabel-im-stehen'];
  a('brustdruecken-mit-band-im-stehen', { ...variante(BRUST), geraete: hinten(1.25) });
  a('fliegende-mit-band-im-stehen', p({ ...BRUST.start, arm: { ober: [1, -0.05, 0.05], unter: [0.7, 0, 0.7], flaeche: [-0.7, 0, 0.7] } }, einfach('Zusammenführen, ausatmen', 'Öffnen, einatmen', { arm: { ober: [0.25, -0.05, 1], unter: [-0.35, 0, 1], flaeche: [-1, 0, -0.2] } }, T), hinten(1.3), 40));
  const DR = (y) => variante(BRUST, { ziel: { arm: { ober: [0.15, y, 1], unter: [-0.12, y + 0.05, 1] } } });
  a('schraeg-nach-oben-druecken-mit-band', { ...DR(0.6), geraete: hinten(0.35) });
  a('schraeg-nach-unten-druecken-mit-band', { ...DR(-0.6), geraete: hinten(1.8) });
  a('brustdruecken-mit-band-einarmig', { ...p({ ...BRUST.start, armL: HUEFTE }, einfach('Drücken, ausatmen', 'Zurück, einatmen', { armR: BRUST.phasen[0].ziel.arm }, T)), geraete: [pf(-0.2, 1.25, -1), band(['handR', { brust: [-0.27, 0.4, -0.12] }], [{ brust: [-0.27, 0.4, -0.12] }, [-0.2, 1.25, -1]])], blickwinkel: -40 });
  a('brustdruecken-mit-band-im-liegen', { ...variante('bodendruecken-mit-kurzhanteln'), geraete: [band(['handL', [0.21, 0.02, -0.36]], ['handR', [-0.21, 0.02, -0.36]]), MATTE(-0.2)] });
  a('liegestuetz-mit-band', { ...variante('liegestuetz'), griff: 'flach', geraete: [band(['handL', { brust: [0.2, 0.46, -0.13] }], [{ brust: [0.2, 0.46, -0.13] }, { brust: [-0.2, 0.46, -0.13] }], [{ brust: [-0.2, 0.46, -0.13] }, 'handR']), MATTE(-0.2)] });
  const PU = { ober: [0.5, -0.85, 0.6], unter: [0.1, 1, 0.12], flaeche: [0, 0, 1] };
  const PO = { ober: [0.25, 1, 0.3], unter: [-0.05, 1, 0.12] };
  a('schulterdruecken-mit-band', p(stehend(PU, { neigung: -2, bein: bein(0.13, 6, 0.1) }), einfach('Hochdrücken, ausatmen', 'Runter, einatmen', { arm: PO }, T), UNTERM_FUSS, 40));
  const HALBKNIE = { becken: [0.5, 0], neigung: 0, ruecken: 0, kopf: 0, beinL: { fuss: [0.1, 0, 0.42], zehen: 4, knie: [0, 0, 1] }, beinR: { ober: [0.03, -1, -0.02], unter: [0, 0.03, -1], zehen: 0, kippe: 155 } };
  a('schulterdruecken-mit-band-im-halbkniestand', p({ ...HALBKNIE, armL: HUEFTE, armR: PU }, einfach('Hochdrücken, ausatmen', 'Runter, einatmen', { armR: PO }, T), [band(['handR', [-0.12, 0.02, 0.08]]), MATTE(-0.1)], -45));

  // ---------- Schultern
  a('y-heben-mit-band', p(stehend({ ober: [0.06, -1, 0.3], unter: [0, -1, 0.4], ...NEUTRAL }), einfach(...HOCH, { arm: { ober: [0.5, 1, 0.45], unter: [0.4, 1, 0.45], flaeche: [-0.8, 0.3, 0] } }, T), vomPfosten(0.2, 1.0), 45));
  a('schulter-nach-innen-drehen-mit-band', wie('innendrehen-am-kabel', [-1.1, 1.13, 0.3]));
  a('schulter-drehen-mit-angehobenem-arm', p(stehend(NEB, { armL: HUEFTE, armR: { ober: [1, 0, 0.12], unter: [0, -0.1, 1], flaeche: [0, -1, 0] } }), einfach('Nach oben drehen, ausatmen', 'Zurück, einatmen', { armR: { unter: [0, 1, 0.1], flaeche: [0, -0.1, 1] } }, T), [pf(-0.48, 1.35, 1.2), band(['handR', [-0.48, 1.35, 1.16]])], -40));

  // ---------- Arme
  const BC = alle['bizepscurl-mit-band'];
  a('curl-mit-band-im-obergriff', variante(BC, { start: { arm: { flaeche: [0, 0, -1] } }, ziel: { arm: { flaeche: [0, -0.55, 0.85] } } }));
  a('konzentrationscurl-mit-band', { ...variante('konzentrationscurl'), geraete: [...variante('konzentrationscurl').geraete.filter((g) => g.typ === 'bank'), band(['handR', 'fussR'])] });
  a('curl-mit-band-von-vorne', p(stehend({ ober: [0.05, 0.02, 1], unter: [0, 0.05, 1], flaeche: [0, 1, 0] }), einfach('Beugen, ausatmen', 'Strecken, einatmen', { arm: { ober: [0.05, 0.05, 1], unter: [0, 1, -0.25], flaeche: [0, -0.25, -1] } }, T), vomPfosten(1.5, 1.35), -55));
  a('trizepsstrecken-ueber-kopf-mit-band', p(stehend({ ober: [0.08, 1, 0.02], unter: [-0.35, -0.35, -1], ...NEUTRAL }, { becken: [0.87, 0.02], neigung: 2, beinL: { fuss: [0.12, 0, 0.3], zehen: 4 }, beinR: { fuss: [0.12, 0, -0.26], zehen: 6, kippe: 12 } }), einfach('Strecken, ausatmen', 'Beugen, einatmen', { arm: { ober: [0.05, 1, -0.05], unter: [-0.2, 1, -0.22] } }, T), [band(['handL', 'fussR'], ['handR', 'fussR'])], 95));
  a('trizeps-kickback-mit-band', { ...variante('trizeps-kickback'), geraete: UNTERM_FUSS });
  a('trizepsstrecken-mit-band-im-liegen', { ...variante('trizepsstrecken-im-liegen-mit-kurzhanteln'), geraete: [{ typ: 'bank', mitte: [0, -0.22] }, pf(0, 0.35, -1.4), band(['handL', [0, 0.35, -1.36]], ['handR', [0, 0.35, -1.36]])] });
  for (const art of ['beugen', 'strecken']) { const v = variante(`handgelenk-${art}-mit-kurzhanteln`); a(`handgelenk-${art}-mit-band`, { ...v, geraete: [...v.geraete.filter((g) => g.typ !== 'kurzhanteln'), FUSSHAND] }); }

  // ---------- Beine
  const RACK = { bezug: 'rumpf', griffort: [0.36, 0.57, 0.12], finger: [-0.1, 1, 0.1], flaeche: [-0.5, 0, 0.9], ellbogen: [0.6, -1, 0.3] };
  const KN = { t: [2.2, 0.4, 1.6, 0.6], ruhe: 'Aufrecht stehen' };
  a('kniebeuge-mit-band', p(stehend(RACK, { bein: bein(0.2, 14) }), einfach(...RUNTER, { becken: [0.5, -0.24], neigung: 28, kopf: -20 }, KN), [band(['handL', [0.27, 0.01, 0.06]], ['handR', [-0.27, 0.01, 0.06]], [[0.27, 0.01, 0.06], [-0.27, 0.01, 0.06]])], 45));
  a('kniebeuge-mit-kurzem-band-ueber-den-knien', { ...variante('kniebeuge-tempo'), phasen: einfach(...RUNTER, variante('kniebeuge-tempo').phasen[0].ziel, KN), geraete: [{ typ: 'schlaufe', an: 'knie' }] });
  const SPLIT = variante('geteilte-kniebeuge-mit-kurzhanteln');
  a('geteilte-kniebeuge-mit-band', { ...SPLIT, start: { ...SPLIT.start, arm: RACK }, geraete: [band(['handL', 'fussL'], ['handR', 'fussL'])] });
  a('kreuzheben-mit-band', { ...variante('kreuzheben-an-der-hebelmaschine'), geraete: UNTERM_FUSS });
  a('einbeiniges-kreuzheben-mit-band', { ...variante('einbeiniges-kreuzheben-mit-kettlebell'), geraete: [band(['handR', 'fussR'])] });
  // Band von den Füssen vorne hoch und über den Nacken
  const NACKEN = [band(...[['L', 1], ['R', -1]].flatMap(([s, v]) => [[`fuss${s}`, { brust: [v * 0.12, 0.4, 0.17] }], [{ brust: [v * 0.12, 0.4, 0.17] }, { brust: [v * 0.09, 0.62, 0.03] }], [{ brust: [v * 0.09, 0.62, 0.03] }, { brust: [0, 0.585, -0.11] }]]))];
  const HAELT = { bezug: 'brust', griffort: [0.12, 0.4, 0.17], finger: [-0.4, 0.4, 0.3], flaeche: [-0.5, 0, -1], ellbogen: [1, -0.8, 0] };
  const VB = (tief, neig) => p(stehend(HAELT, { bein: bein(0.13, 6) }), einfach('Hüfte zurück, einatmen', 'Aufrichten, ausatmen', { becken: [tief, -0.2], neigung: neig, kopf: -14 }, { t: [2.1, 0.3, 1.5, 0.5] }), NACKEN, 70);
  a('vorbeugen-mit-band-ueber-den-schultern', VB(0.87, 70));
  a('band-hueftbeuge', VB(0.87, 62));
  a('durchziehen-mit-band', wie('durchziehen-am-kabel', [0, 0.2, -1.15], BEIDE));
  a('beckenheben-mit-kurzem-band', { ...variante('beckenheben'), geraete: [{ typ: 'schlaufe', an: 'knie' }, MATTE(-0.2)] });
  a('hueftheben-mit-band-ueber-der-huefte', { ...variante('hueftheben-bank'), geraete: [{ typ: 'bank', mitte: [0, -0.46], quer: true }, band(['fussL', { rumpf: [0.17, 0.02, 0.12] }], [{ rumpf: [0.17, 0.02, 0.12] }, { rumpf: [-0.17, 0.02, 0.12] }], [{ rumpf: [-0.17, 0.02, 0.12] }, 'fussR'])] });
  const WAND = { typ: 'wand', z: 0.62 };
  const ANWAND = { hand: [0.2, 1.3, 0.57], ellbogen: [0.7, -1, 0], finger: [0, 1, 0.1], flaeche: [0, 0, 1] };
  const KNOE = { typ: 'schlaufe', an: 'knoechel' };
  const wechsel = (hin, her, z) => abwechselnd(hin, her, z, [1.2, 0.4, 1.5, 0.3]);
  a('bein-nach-hinten-mit-band', p(stehend(ANWAND, { becken: [0.92, 0], neigung: 6 }), wechsel('Bein nach hinten, ausatmen', 'Zurück, einatmen', (s) => ({ neigung: 14, [`bein${s}`]: { fuss: [0.1, 0.12, -0.36], kippe: 35 } })), [KNOE, WAND], -115, 'flach'));
  a('bein-zur-seite-mit-band', p(stehend(ANWAND, { becken: [0.92, 0], neigung: 4, bein: bein(0.1, 4) }), wechsel('Bein zur Seite, ausatmen', 'Zurück, einatmen', (s) => ({ [`bein${s}`]: { fuss: [0.5, 0.12, 0.08], knie: [0.3, 0, 1] } })), [KNOE, WAND], 155, 'flach'));
  const SEITE = { becken: [0.19, 0], neigung: -90, rolle: 90, ruecken: 0, kopf: 0 };
  const UNTENARM = { bezug: 'rumpf', hand: [0.1, 0.8, 0.22], ellbogen: [-0.6, 0, 1], finger: [-0.2, 0.7, -0.6], flaeche: [-1, 0, 0] };
  const VORN = { bezug: 'rumpf', hand: [-0.1, 0.36, 0.3], ellbogen: [0.6, 0, 1], finger: [-0.5, 0.5, 0.3], flaeche: [-1, 0, 0] };
  const ANGEW = { bezug: 'rumpf', knoechel: [0.05, -0.52, -0.02], knie: [0, -0.3, 1], kippe: 20 };
  a('muschel-mit-band', p({ ...SEITE, armL: UNTENARM, armR: VORN, bein: ANGEW }, einfach('Knie öffnen, ausatmen', 'Schliessen, einatmen', { beinR: { knie: [1, -0.3, 0.45] } }, T), [{ typ: 'schlaufe', an: 'knie' }, MATTE(-0.1)], 60, 'locker'));
  a('bein-heranziehen-mit-band', { ...variante('bein-heranziehen-am-kabel'), geraete: [pf(1.15, 0.15, 0.15), band(['knoechelL', [1.15, 0.15, 0.15]])] });
  a('beinbeugen-mit-band-in-bauchlage', p({ becken: [0.125, 0], neigung: 90, ruecken: 0, kopf: -8, bein: { ober: [0.05, -0.05, -1], unter: [0, -0.02, -1], zehen: 0, kippe: 150 }, arm: { hand: [0.06, 0.06, 0.78], ellbogen: [1, 0, 0.3], finger: [-0.8, 0, 0.4], flaeche: [0, -1, 0] } }, einfach('Beugen, ausatmen', 'Strecken, einatmen', { bein: { ober: [0.05, -0.05, -1], unter: [0, 1, -0.05], kippe: 185 } }, T), [pf(0, 0.12, -1.5), band(['knoechelL', [0, 0.12, -1.46]], ['knoechelR', [0, 0.12, -1.46]]), MATTE(0)], 68, 'flach'));
  const SITZT = { becken: [0.555, 0], neigung: 0, ruecken: 0, kopf: 0, bein: { fuss: [0.12, 0, 0.44], zehen: 4, knie: [0, 1, 0.6] }, arm: { hand: [0.2, 0.7, 0.2], ellbogen: [0.7, 0, -1], finger: [-0.1, -0.2, 1], flaeche: [0, -1, 0] } };
  a('beinstrecken-mit-band-im-sitzen', p({ ...SITZT, beinL: { ober: [0.03, -0.05, 1], unter: [0, -1, -0.05], zehen: 4, kippe: 0 } }, einfach('Strecken, ausatmen', 'Senken, einatmen', { beinL: { ober: [0.03, 0.03, 1], unter: [0, 0, 1], kippe: -80 } }, T), [STUHL, band(['knoechelL', [0.18, 0.12, -0.18]])], 60, 'locker'));
  a('knie-anheben-mit-band', p(stehend(HUEFTE, { bein: bein(0.09, 4) }), wechsel('Knie heben, ausatmen', 'Senken, einatmen', (s) => ({ [`bein${s}`]: { fuss: [0.09, 0.45, 0.42], kippe: 0, zehen: 2 } })), [{ typ: 'schlaufe', an: 'zehen' }], 55, 'locker'));
  const LEICHT = { becken: [0.8, -0.1], neigung: 18, kopf: -8, ruecken: 0, arm: { ober: [0.2, -1, 0.35], unter: [-0.3, 0.1, 1], flaeche: [-1, 0, 0] } };
  const F = (x, z, y = 0) => ({ fuss: [x, y, z], zehen: 6, kippe: 0, knie: [0.25, 0, 1] });
  // Schritte an Ort: Der Standfuss gleitet zurück, während der andere nach vorne geht
  const GANG = (s, o) => [ph('Schräg nach vorne steigen', 0.55, { [`bein${s}`]: F(0.2, 0.12, 0.08), [`bein${o}`]: F(0.24, 0.0) }, 'an'), ph('Schräg nach vorne steigen', 0.55, { [`bein${s}`]: F(0.28, 0.26), [`bein${o}`]: F(0.24, -0.08) }, 'aus')];
  a('monstergang-mit-band', p({ ...LEICHT, beinL: F(0.24, -0.08), beinR: F(0.28, 0.26) }, [...GANG('L', 'R'), ...GANG('R', 'L')], [KNOE], 40, 'locker'));
  a('band-seitgehen', p({ ...LEICHT, becken: [0, 0.8, -0.1], bein: F(0.15, 0.12) }, [ph('Schritt zur Seite', 0.5, { becken: [0.05, 0.8, -0.1], beinL: F(0.38, 0.12, 0.05) }, 'an'), ph('Schritt zur Seite', 0.35, { becken: [0.1, 0.78, -0.1], beinL: F(0.4, 0.12) }, 'aus'), ph('Langsam nachziehen', 0.8, { becken: [0.2, 0.8, -0.1], beinL: F(0.4, 0.12), beinR: F(-0.1, 0.12) }), ph('Schritt zurück', 0.5, { becken: [0.12, 0.8, -0.1], beinL: F(0.4, 0.12), beinR: F(0.13, 0.12, 0.05) }, 'an'), ph('Schritt zurück', 0.35, { becken: [0.1, 0.78, -0.1], beinL: F(0.4, 0.12), beinR: F(0.15, 0.12) }, 'aus'), ph('Langsam nachziehen', 0.8)], [{ typ: 'schlaufe', an: 'knie' }], 15, 'locker'));
  a('feuerhydrant-mit-band', { ...p(VIER, wechsel('Knie zur Seite, ausatmen', 'Senken, einatmen', (s) => ({ [`bein${s}`]: { ober: [1, -0.45, 0.05], unter: [0, 0, -1], kippe: 110 } })), [{ typ: 'schlaufe', an: 'knie' }, ...BODEN], 130), griff: 'flach' });
  const FL = (kippe) => ({ ober: [0.06, 0.02, 1], unter: [0, -0.02, 1], zehen: 4, kippe });
  a('wadendruecken-mit-band-im-sitzen', p({ ...LANG, bein: FL(-95), arm: { griffort: [0.13, 0.34, 0.4], finger: [0, -0.2, 1], flaeche: [-1, 0, 0], ellbogen: [0.5, 0, -1] } }, einfach('Fuss strecken, ausatmen', 'Zurück, einatmen', { bein: FL(-45) }, T), [band(['handL', 'zehenL'], ['handR', 'zehenR']), MATTE(0.35)], 62));
  a('fuss-heranziehen-mit-band', p({ ...LANG, neigung: -14, bein: FL(-55), arm: { hand: [0.24, 0.06, -0.3], ellbogen: [0.4, 0, -1], finger: [0.3, -0.1, -1], flaeche: [0, -1, 0] } }, einfach('Zehen heranziehen, ausatmen', 'Zurück, einatmen', { bein: FL(-105) }, T), [pf(0, 0.15, 1.6), band(['zehenL', [0, 0.15, 1.56]], ['zehenR', [0, 0.15, 1.56]]), MATTE(0.35)], 62, 'flach'));

  // ---------- Rumpf
  const SX = 1.15;
  a('pallof-press-mit-band', wie('pallof-press', [SX, 1.26, 0.25], ['haende']));
  a('holzhacker-mit-band', wie('holzhacker-am-kabel', [SX, 1.86, 0.6], ['haende']));
  const GERADE = { ...alle['pallof-press'].phasen[0].ziel };
  a('rumpfdrehen-mit-band', { ...p({ ...alle['pallof-press'].start, ...GERADE, wende: 25 }, einfach('Vom Band wegdrehen, ausatmen', 'Zurück, einatmen', { wende: -40 }, T), [pf(SX, 1.26, 0.35), band(['haende', [SX, 1.26, 0.35]])], 25) });
  a('crunch-mit-band-kniend', wie('crunch-am-kabel-kniend', [0, 1.86, 0.85], BEIDE));
  a('dead-bug-mit-band', p({ ...variante('dead-bug').start, arm: { ober: [0.1, 1, 0.12], unter: [0, 1, 0.12], ...NEUTRAL } }, abwechselnd('Bein strecken, ausatmen', 'Zurück, einatmen', (s) => ({ [`bein${s}`]: { ober: [0.05, 0.16, 1], unter: [0, 0.05, 1] } })), [pf(0, 0.3, -1.5), band(['handL', [0, 0.3, -1.46]], ['handR', [0, 0.3, -1.46]]), MATTE(0)], 70));
  a('seitbeugen-mit-band', { ...variante('seitbeugen-mit-kurzhantel'), geraete: [band(['handR', 'fussR'])] });
  a('klimmzug-mit-bandhilfe', { ...variante('klimmzug-im-obergriff', { start: { bein: { ober: [0.03, -1, 0.3], unter: [0, -0.6, -1], kippe: 70 } } }), geraete: [{ typ: 'klimmzugstange', hoehe: 2.32 }, band(['knieL', [0.04, 2.32, 0]], ['knieR', [-0.04, 2.32, 0]], ['knieL', 'knieR'])] });

  // ---------- Aufwärmen
  a('band-durchgang', p(stehend({ ober: [0.5, -1, 0.3], unter: [0.35, -1, 0.35], flaeche: [0, 0, -1], pol: [0, -0.1, -1] }), [ph('Über den Kopf führen, einatmen', 1.6, { arm: { ober: [0.65, 1, 0.1], unter: [0.6, 1, 0.1], flaeche: [0, 0, 1], pol: [0, -0.1, 1] } }, 'an'), ph('Nach hinten senken', 1.3, { arm: { ober: [1, 0.1, -0.75], unter: [0.8, 0, -0.8], flaeche: [0, 1, 0.1], pol: [0, 1, 0.3] } }, 'aus'), ph('Zurück über den Kopf', 1.3, { arm: { ober: [0.65, 1, 0.1], unter: [0.6, 1, 0.1], flaeche: [0, 0, 1], pol: [0, -0.1, 1] } }, 'an'), ph('Nach vorne senken, ausatmen', 1.6, {}, 'aus')], [band(BEIDE)], 40));
  const DREH = (u, f) => ({ ober: [0.1, -1, 0.02], unter: [u, 0.02, 0.9], flaeche: [0, 1, 0] });
  a('band-aussendrehen', p(stehend(DREH(-0.05)), einfach('Nach aussen ziehen, ausatmen', 'Zurück, einatmen', { arm: DREH(0.85) }, T), [band(BEIDE)], 30));
  a('band-druecken-leicht', p(stehend(BRUST.start.arm), einfach('Nach vorne drücken, ausatmen', 'Zurück, einatmen', { arm: BRUST.phasen[0].ziel.arm }, T), [band(...[['L', 1], ['R', -1]].map(([s, v]) => [`hand${s}`, { brust: [v * 0.25, 0.42, -0.1] }]), ...[1, -1].map((v) => [{ brust: [v * 0.25, 0.42, -0.1] }, { brust: [v * 0.12, 0.42, -0.16] }]), [{ brust: [0.12, 0.42, -0.16] }, { brust: [-0.12, 0.42, -0.16] }])], 45));
};
