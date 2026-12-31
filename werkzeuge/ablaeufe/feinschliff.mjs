// Zwischenhaltungen: Hier führen Arme und Beine unterwegs aussen herum statt durch Körper oder Gerät.
// Läuft nach allen anderen Dateien. umweg(Übung, Phasen ab 0, Haltung in der Mitte)
export default ({ umweg }) => {
  const beide = (arm) => ({ armL: arm, armR: arm });
  // Hand an den Kopf oder über den Kopf: zuerst zur Seite hoch
  const HOCHSEITE = { ober: [1, 0.35, 0.1], unter: [0.35, 1, 0.15], flaeche: [-1, 0, 0.2] };
  umweg('nacken-seitlich-dehnen', [0, 2], { armR: HOCHSEITE });
  umweg('seite-dehnen-im-stehen', [0, 2], { armR: HOCHSEITE });
  umweg('trizeps-dehnen-ueber-kopf', [0, 2], { armR: HOCHSEITE, armL: { ober: [0.6, 0.5, 0.7], unter: [0, 1, 0.1], flaeche: [-1, 0, 0] } });
  umweg('ausfallschritt-mit-seitneigung', [1, 3], { armR: HOCHSEITE });
  umweg('ausfallschritt-mit-seitneigung', [9, 11], { armL: HOCHSEITE });
  // Arm vom Boden zur Decke: im Bogen neben dem Körper
  const BOGEN = { ober: [1, -0.05, 0.35], unter: [0.9, 0.1, 0.5], flaeche: [0.2, -0.8, 0.6] };
  umweg('ausfallschritt-aufdrehen', [0, 2], { armL: BOGEN });
  umweg('hocke-mit-armheben', [0, 2], { armL: BOGEN });
  umweg('hocke-mit-armheben', [6, 8], { armR: BOGEN });
  const SEITSTUETZ = { ober: [1, 0.1, 0.25], unter: [0.9, 0.15, 0.3], flaeche: [0, -1, 0.1] };
  umweg('liegestuetz-mit-seitstuetz', [2, 4], { armL: SEITSTUETZ });
  umweg('liegestuetz-mit-seitstuetz', [9, 11], { armR: SEITSTUETZ });
  // Hand zum Fuss hinter dem Rücken: aussen am Becken vorbei
  const NEBENHUEFTE = { bezug: 'rumpf', ober: [0.9, -0.8, 0.15], unter: [0.3, -1, 0.1], flaeche: [-1, 0, 0] };
  for (const id of ['oberschenkel-vorne-dehnen-im-vierfuessler', 'oberschenkel-vorne-dehnen-in-seitenlage', 'oberschenkel-vorne-dehnen-in-bauchlage']) umweg(id, [0, 2], { armR: NEBENHUEFTE });
  // Der Ball geht vor dem Gesicht durch, nicht durch den Kopf
  umweg('medizinball-auf-den-boden-werfen', [0, 4], { ...beide({ hand: [0.13, 1.42, 0.45], ellbogen: [0.8, -0.6, -0.1], finger: [-0.15, 0.35, 1], flaeche: [-1, 0, 0] }), orte: { ball: [0, 1.46, 0.53] } });
  // Hand unter dem Körper durch: Handfläche dreht unterwegs nach oben
  umweg('arm-unter-dem-koerper-durchfuehren', [0, 2], { armR: { hand: [-0.06, 0.12, 0.24], ellbogen: [0.6, 0.6, 0.1], finger: [-0.8, 0, 0.6], flaeche: [-0.5, 0, -0.85] } });
  // Seitneigung im Sitzen: Arm seitlich hoch statt vor dem Gesicht durch
  const AUSSEN = { hand: [0.5, 0.24, 0.16], ellbogen: [0.6, 0, -1], finger: [0.5, -0.3, 1], flaeche: [0, -1, 0] };
  umweg('seite-dehnen-im-sitzen', [0, 2], { armR: HOCHSEITE, armL: AUSSEN });
  umweg('seitbeugen-im-sitzen-am-boden', [0, 2, 4, 6], (i) => (i < 4 ? { armR: HOCHSEITE, armL: AUSSEN } : { armL: HOCHSEITE, armR: AUSSEN }));
  umweg('krebsstellung-mit-armgriff', [0, 2, 4, 6], (i) => ({ [i < 4 ? 'armL' : 'armR']: { ober: [0.3, 0.1, 1], unter: [0.1, 0.6, 1], flaeche: [0, -1, 0.5] } }));
  // Beide Arme zuerst nach vorne heben, dann anlegen
  umweg('trizeps-zur-seite-dehnen', [0, 2], { armL: { ober: [0, -0.1, 1], unter: [-0.35, 0.3, 1], flaeche: [-1, 0, 0] }, armR: { ober: [0.5, -0.8, 0.6], unter: [0, 0.5, 1], flaeche: [-1, 0, 0] } });
  // Hände vor den Knien zwischen die Beine führen
  umweg('unteren-ruecken-dehnen-auf-dem-stuhl', [0, 2], beide({ hand: [0.09, 0.6, 0.62], ellbogen: [1, 0, 0], finger: [0, -0.6, 1], flaeche: [-1, 0, 0] }));
  umweg('medizinball-aus-der-hocke-hochwerfen', [1], { ...beide({ hand: [0.13, 1.42, 0.4], ellbogen: [0.8, -0.8, 0], finger: [-0.15, 0.6, 1], flaeche: [-1, 0, 0] }), orte: { ball: [0, 1.46, 0.48] } });

  // Füsse über die Kante heben statt durch die Kiste
  const FUSS = (s, y, z, x = 0.1) => ({ [`bein${s}`]: { fuss: [x, y, z], zehen: 4, kippe: 8 } });
  for (const id of ['aufsteigen-mit-kurzhanteln', 'aufsteigen-mit-langhantel', 'aufsteigen-mit-knieheben']) umweg(id, [0, 1, 3, 4, 5, 6, 8, 9], (i) => FUSS([0, 4, 6, 8].includes(i) ? 'L' : 'R', 0.47, 0.1));
  umweg('treppensteigen', [0, 1, 2, 3, 4, 5, 6, 7], (i) => FUSS([0, 3, 5, 6].includes(i) ? 'L' : 'R', 0.25, 0.17));
  umweg('seitliche-schritte-ueber-die-box', [0, 1, 2, 3], (i) => FUSS([1, 2].includes(i) ? 'L' : 'R', 0.29, 0.12, 0.33));
  umweg('sprung-ueber-die-bank', [0, 1, 3, 4], (i) => { const v = i < 2 ? -1 : 1; const w = [0, 3].includes(i) ? v : -v; return { becken: [w * 0.27, 1.32, -0.03], beinL: { fuss: [0.1 + w * 0.3, 0.56, 0.12], kippe: 20, zehen: 4 }, beinR: { fuss: [0.1 - w * 0.3, 0.56, 0.12], kippe: 20, zehen: 4 } }; }, 0.5, 0.5);
  umweg('ausfallschritt-mit-kettlebell-durchgabe', [0, 2], { armR: { ober: [0.1, -1, 0.7], unter: [-0.1, -1, 0.8], flaeche: [-0.5, 0, -1] } });
  umweg('seitlicher-sprung-auf-die-box', [5, 6], (i) => (i === 5 ? FUSS('R', 0.47, 0.12, 0.15) : FUSS('L', 0.47, 0.12, -0.14)));
  for (const id of ['einzelner-sprung-auf-die-box', 'spruenge-auf-die-box']) umweg(id, [5, 7], (i) => FUSS(i === 5 ? 'L' : 'R', 0.5, 0.08, 0.14));
};
