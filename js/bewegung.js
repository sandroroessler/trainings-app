// Bewegt das Skelett. Eine Pose beschreibt Becken, Rumpf, Arme und Beine, die Gelenke werden daraus berechnet.
// Richtungen und Orte stehen als [aussen, oben, vorne]. «aussen» gilt für beide Seiten gespiegelt.
import * as T from '../lib/three.min.js';

const RICHTUNGEN = new Set(['ober', 'unter', 'finger', 'flaeche', 'ellbogen', 'knie', 'pol']);
const X = new T.Vector3(1, 0, 0);
const Y = new T.Vector3(0, 1, 0);
const weich = (t) => t * t * (3 - 2 * t);
const grad = (g) => ((g ?? 0) * Math.PI) / 180;
const Z = new T.Vector3(0, 0, 1);
const um = (achse, g) => new T.Quaternion().setFromAxisAngle(achse, grad(g));
const umX = (g) => um(X, g);
// Lage des Beckens: drehung um die Hochachse (positiv nach links), seite = zur linken Seite kippen,
// neigung nach vorne, rolle = Drehung um die eigene Längsachse (für die Seitenlage)
const beckenLage = (p) => um(Y, p.drehung).multiply(um(Z, -(p.seite ?? 0))).multiply(umX(p.neigung)).multiply(um(Y, p.rolle));
const vek = (a) => new T.Vector3(...a);
const istObjekt = (w) => w && typeof w === 'object' && !Array.isArray(w);

// Eine Phase nennt nur, was sich gegenüber der Ausgangslage ändert.
// Arm und Bein haben je eine Art, ihren Ort zu nennen. Nennt der Teil eine andere, fällt die alte weg.
const ORTE = ['hand', 'griffort', 'stange', 'fuss', 'knoechel', 'ober'];
const ortsart = (x) => ORTE.find((o) => x?.[o]);
export function ergaenze(basis, teil) {
  const aus = { ...basis };
  const neu = ortsart(teil);
  if (neu && ortsart(basis) && neu !== ortsart(basis)) for (const o of [...ORTE, 'unter', 'breite', 'griff', 'knick', 'kante', 'finger']) delete aus[o];
  for (const [k, w] of Object.entries(teil)) aus[k] = istObjekt(w) && istObjekt(basis[k]) ? ergaenze(basis[k], w) : w;
  return aus;
}

// Jede Seite bekommt ihre eigene Arm- und Beinlage
function trenneSeiten({ arm = {}, bein = {}, armL = {}, armR = {}, beinL = {}, beinR = {}, ...rest }) {
  return { ...rest, armL: ergaenze(arm, armL), armR: ergaenze(arm, armR), beinL: ergaenze(bein, beinL), beinR: ergaenze(bein, beinR) };
}

function dreheRichtung(a, b, t) {
  const u = vek(a).normalize();
  const v = vek(b).normalize();
  const w = Math.acos(Math.max(-1, Math.min(1, u.dot(v))));
  if (w < 1e-4) return b;
  return u.multiplyScalar(Math.sin((1 - t) * w)).addScaledVector(v, Math.sin(t * w)).multiplyScalar(1 / Math.sin(w)).toArray();
}

// Lage mit y in Richtung des ersten und z möglichst in Richtung des zweiten Vektors
const basis = (y, z) => {
  const b = y.clone().normalize();
  const c = z.clone().addScaledVector(b, -z.dot(b));
  if (c.lengthSq() < 1e-6) c.set(0.01, 0.02, 1).addScaledVector(b, -b.z);
  c.normalize();
  return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(b.clone().cross(c), b, c));
};

export function mische(a, b, t, name) {
  if (typeof b === 'number') return (a ?? 0) + (b - (a ?? 0)) * t;
  if (Array.isArray(b)) {
    if (!a) return b;
    return RICHTUNGEN.has(name) ? dreheRichtung(a, b, t) : b.map((w, i) => a[i] + (w - a[i]) * t);
  }
  if (istObjekt(b)) {
    // Verschiedene Arten oder Bezüge: Die Gelenke werden für beide berechnet und dann gemischt
    if (a && t < 1 && (name?.startsWith('arm') || name?.startsWith('bein')) && (ortsart(a) !== ortsart(b) || a.bezug !== b.bezug || Boolean(a.breite) !== Boolean(b.breite))) return t <= 0 ? a : { von: a, nach: b, t };
    const aus = Object.fromEntries(Object.keys(b).map((k) => [k, mische(a?.[k], b[k], t, k)]));
    // Winkel, die das Ziel nicht nennt, gehen ruhig auf null zurück statt zu springen
    for (const [k, w] of Object.entries(a ?? {})) if (typeof w === 'number' && !(k in b)) aus[k] = w * (1 - t);
    // Finger und Handfläche gehören zusammen. Einzeln gemischt könnten sie sich unterwegs treffen, dann klappt die Hand um.
    // Ohne eigene Fingerrichtung liegt die Hand in der Verlängerung des Unterarms.
    const [von, nach] = a?.finger && b.finger ? [a.finger, b.finger] : [a?.unter, b.unter];
    if (von && nach && a.flaeche && b.flaeche && t > 0 && t < 1) {
      const lage = basis(vek(von), vek(a.flaeche)).slerp(basis(vek(nach), vek(b.flaeche)), t);
      if (aus.finger) aus.finger = Y.clone().applyQuaternion(lage).toArray();
      aus.flaeche = Z.clone().applyQuaternion(lage).toArray();
    }
    return aus;
  }
  return b;
}

// Alle Zwischenziele vollständig ausgeschrieben: [Ausgangslage, Ziel 1, Ziel 2, …]
export function posenVon(plan) {
  const start = trenneSeiten(plan.start);
  return [start, ...plan.phasen.map((p) => {
    const { arm, bein, ...ziel } = p.ziel ?? {};
    for (const [paar, name] of [[arm, 'arm'], [bein, 'bein']]) {
      if (paar) for (const s of ['L', 'R']) ziel[name + s] = ergaenze(paar, ziel[name + s] ?? {});
    }
    return ergaenze(start, ziel);
  })];
}

// Wo ein Griff in der Faust liegt, vom Handgelenk aus: entlang der Finger und in Richtung Handfläche
export const FAUST = { laengs: 0.088, tief: 0.032 };

export function baueBewegung(bau, knochen, ruhe) {
  const wurzel = knochen.root;
  const HUEFTE = new T.Vector3(0, ruhe['upperleg01.L'].y, ruhe['upperleg01.L'].z);
  const zwischen = (a, b) => ruhe[b].clone().sub(ruhe[a]);
  const VORNE = new T.Vector3(0, 0, 1);
  const seiten = ['L', 'R'].map((n) => {
    const s = n === 'L' ? 1 : -1;
    const r = (k) => `${k}.${n}`;
    const oberarm = zwischen(r('upperarm01'), r('lowerarm01'));
    const unterarm = zwischen(r('lowerarm01'), r('wrist'));
    const arm = oberarm.clone().add(unterarm);
    const ellbogenPol = oberarm.clone().addScaledVector(arm, -oberarm.dot(arm) / arm.lengthSq());
    const handRichtung = zwischen(r('wrist'), r('finger3-1')).normalize();
    const quer = zwischen(r('finger5-1'), r('finger2-1'));
    const flaeche = handRichtung.clone().cross(quer).normalize();
    if (flaeche.dot(zwischen(r('finger3-1'), r('finger3-3'))) < 0) flaeche.negate();
    const fussWinkel = s * bau.fussWinkel;
    return {
      n, s, r, handRichtung, flaeche, quer, fussWinkel,
      l: {
        oberarm: oberarm.length(), unterarm: unterarm.length(),
        oberschenkel: zwischen(r('upperleg01'), r('lowerleg01')).length(),
        unterschenkel: zwischen(r('lowerleg01'), r('foot')).length(),
      },
      basisOberarm: basis(oberarm, ellbogenPol).invert(),
      basisUnterarm: basis(unterarm, ellbogenPol).invert(),
      basisHand: basis(handRichtung, flaeche).invert(),
      basisOberschenkel: basis(zwischen(r('upperleg01'), r('lowerleg01')), VORNE).invert(),
      basisUnterschenkel: basis(zwischen(r('lowerleg01'), r('foot')), VORNE).invert(),
      fussRuhe: new T.Quaternion().setFromAxisAngle(Y, -fussWinkel),
      ballen: zwischen(r('foot'), r('toe')).applyAxisAngle(Y, -fussWinkel),
      ballenHoehe: ruhe[r('toe')].y,
      schulter: { arm: knochen[r('upperarm01')].position.clone() },
      fingerAchse: handRichtung.clone().cross(flaeche).normalize(),
    };
  });

  // Dreht einen Knochen auf eine Lage im Raum
  const eltern = new T.Quaternion();
  const drehe = (name, lage) => {
    const k = knochen[name];
    k.parent.getWorldQuaternion(eltern);
    k.quaternion.copy(eltern.invert()).multiply(lage);
    k.updateMatrixWorld(true);
  };
  const ort = (name) => knochen[name].getWorldPosition(new T.Vector3());
  // Knie oder Ellbogen zwischen zwei festen Punkten
  const gelenk = (a, b, l1, l2, pol) => {
    const achse = b.clone().sub(a);
    const d = Math.max(Math.abs(l1 - l2) + 1e-3, Math.min(achse.length(), l1 + l2 - 1e-4));
    achse.normalize();
    const quer = pol.clone().addScaledVector(achse, -pol.dot(achse)).normalize();
    const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
    return a.clone().addScaledVector(achse, x).addScaledVector(quer, Math.sqrt(Math.max(0, l1 * l1 - x * x)));
  };

  // Bei gestrecktem Glied sagt der gemischte Ort von Knie oder Ellbogen nichts über die Beugerichtung aus, dann hilft der Pol
  const ohneAchse = (v, achse, pol) => v.addScaledVector(achse, -v.dot(achse) / achse.lengthSq()).addScaledVector(pol.normalize(), 0.05);

  // Wie die Finger liegen: Faust um einen Griff, flach am Boden oder offen um einen Hantelkopf
  const GRIFFE = { faust: [[62, 78, 45], 55, [30, 45]], flach: [[-14, -8, -4], -12, [0, 0]], kopf: [[14, 14, 14], 40, [0, 0]], locker: [[18, 22, 14], 15, [10, 15]] };
  const setzeGriff = (name) => {
    const [beugung, daumen, daumenBeugung] = GRIFFE[name];
    for (const t of seiten) {
      const seitlich = t.fingerAchse.clone().multiplyScalar(Math.sign(t.fingerAchse.dot(t.quer)));
      const drehsinn = Math.sign(t.flaeche.clone().cross(seitlich).dot(t.handRichtung));
      knochen[t.r('finger1-1')].quaternion.setFromAxisAngle(t.handRichtung, drehsinn * grad(daumen));
      daumenBeugung.forEach((g, i) => knochen[t.r(`finger1-${i + 2}`)].quaternion.setFromAxisAngle(seitlich.clone().cross(t.flaeche).add(t.handRichtung).normalize(), -t.s * grad(g)));
      for (const f of [2, 3, 4, 5]) beugung.forEach((g, i) => knochen[t.r(`finger${f}-${i + 1}`)].quaternion.setFromAxisAngle(t.fingerAchse, grad(g)));
    }
  };

  // Wohin Ellbogen und Knie bei gestrecktem Arm oder Bein natürlich zeigen, gemessen an Brust oder Becken:
  // hängender Arm nach hinten, Arm nach vorne nach unten, Arm über Kopf nach vorne. Beim Bein genau umgekehrt.
  const natuerlich = (richtung, rumpf, s, arm) => {
    const l = richtung.clone().applyQuaternion(rumpf.clone().invert());
    const q = Math.abs(l.x);
    return (arm ? new T.Vector3(s * 0.35 * (1 - q), -l.z - 0.6 * q, l.y - 0.6 * q) : new T.Vector3(s * 0.1 * (1 - q), l.z, -l.y + 0.8 * q)).applyQuaternion(rumpf);
  };

  const setzePose = (pose) => {
    const becken = beckenLage(pose);
    wurzel.quaternion.copy(becken);
    const mitte = pose.becken.length === 3 ? vek(pose.becken) : new T.Vector3(0, ...pose.becken);
    wurzel.position.copy(ruhe.root).sub(HUEFTE).applyQuaternion(becken).add(mitte);
    // ruecken beugt nach vorne, wende dreht den Oberkörper, beuge neigt ihn zur Seite (positiv = links)
    const wirbel = (n, v, w, b) => knochen[n].quaternion.copy(um(Y, w)).multiply(um(Z, -b)).multiply(umX(v));
    const { ruecken = 0, wende = 0, beuge = 0, kopf = 0, kopfwende = 0, kopfseite = 0 } = pose;
    wirbel('lende', ruecken * 0.45, wende * 0.4, beuge * 0.5);
    wirbel('brust', ruecken * 0.55, wende * 0.6, beuge * 0.5);
    for (const [name, anteil] of [['neck01', 0.27], ['neck02', 0.27], ['neck03', 0.2], ['head', 0.26]]) wirbel(name, kopf * anteil, kopfwende * anteil, kopfseite * anteil);
    wurzel.updateMatrixWorld(true);
    const brust = knochen.brust.getWorldQuaternion(new T.Quaternion());
    // Orte und Richtungen können sich auf Becken («rumpf»), «brust» oder «kopf» beziehen. Gemessen wird immer von der Hüfte aus.
    const BEZUG = {
      rumpf: () => [becken, mitte, new T.Vector3()],
      brust: () => [brust, ort('brust'), ruhe.brust.clone().sub(HUEFTE)],
      kopf: () => [knochen.head.getWorldQuaternion(new T.Quaternion()), ort('head'), ruhe.head.clone().sub(HUEFTE)],
    };

    for (const t of seiten) {
      const { s, r, l } = t;
      const raum = (a) => new T.Vector3(a[0] * s, a[1], a[2]);

      // Bein: entweder steht der Fuss fest, oder Ober- und Unterschenkel zeigen in eine Richtung
      const ganzB = pose[`bein${t.n}`];
      const beinLage = (b) => {
      const bR = (v) => (b.bezug ? raum(v).applyQuaternion(becken) : raum(v));
      const gier = um(Y, s * (b.zehen ?? 0));
      if (b.bezug) gier.premultiply(becken);
      const fussLage = gier.clone().multiply(umX(b.kippe));
      const zehen = VORNE.clone().applyQuaternion(gier);
      const huefte = ort(r('upperleg01'));
      let knie;
      let knoechel;
      if (b.ober) {
        knie = huefte.clone().addScaledVector(bR(b.ober).normalize(), l.oberschenkel);
        knoechel = knie.clone().addScaledVector(bR(b.unter).normalize(), l.unterschenkel);
      } else {
        // «fuss» ist der Punkt unter dem Ballen, «knoechel» das Gelenk selbst
        knoechel = b.knoechel ? (b.bezug ? bR(b.knoechel).add(mitte) : raum(b.knoechel)) : raum(b.fuss).setY(b.fuss[1] + t.ballenHoehe).sub(t.ballen.clone().applyQuaternion(fussLage));
        knie = gelenk(huefte, knoechel, l.oberschenkel, l.unterschenkel, b.knie ? bR(b.knie) : zehen);
        knoechel.sub(knie).setLength(l.unterschenkel).add(knie);
      }
      return { b, bR, gier, fussLage, zehen, huefte, knie, knoechel, pol: b.ober ? natuerlich(knie.clone().sub(huefte).normalize(), becken, s, false) : b.knie ? bR(b.knie) : zehen };
      };
      let bl = beinLage(ganzB.von ?? ganzB);
      if (ganzB.von) {
        const z = beinLage(ganzB.nach);
        const m = ganzB.t;
        const { huefte } = bl;
        const knoechel = bl.knoechel.clone().lerp(z.knoechel, m);
        const richtung = bl.knie.clone().sub(huefte).lerp(z.knie.clone().sub(huefte), m);
        const knie = gelenk(huefte, knoechel, l.oberschenkel, l.unterschenkel, ohneAchse(richtung, knoechel.clone().sub(huefte), bl.pol.clone().lerp(z.pol, m)));
        knoechel.sub(knie).setLength(l.unterschenkel).add(knie);
        bl = { b: {}, gier: bl.gier.slerp(z.gier, m), fussLage: bl.fussLage.slerp(z.fussLage, m), huefte, knie, knoechel, pol: bl.pol.clone().lerp(z.pol, m) };
      }
      const { b, gier, fussLage, huefte, knie, knoechel, pol } = bl;
      const oberR = knie.clone().sub(huefte).normalize();
      const unterR = knoechel.clone().sub(knie).normalize();
      // Vorne am Bein ist dort, wohin das Knie beugt. Bei gestrecktem Bein zählt die Richtung der Zehen.
      const beugung = oberR.clone().sub(unterR);
      const stark = weich(Math.min(1, beugung.length() / 0.3));
      const vorne = pol.clone().addScaledVector(oberR, -pol.dot(oberR)).normalize().multiplyScalar(1 - stark).addScaledVector(beugung.normalize(), stark);
      const ober = basis(oberR, vorne).multiply(t.basisOberschenkel);
      drehe(r('halbHuefte'), becken.clone().slerp(ober, 0.5));
      drehe(r('upperleg01'), ober);
      const unter = basis(unterR, vorne).multiply(t.basisUnterschenkel);
      drehe(r('halbKnie'), ober.clone().slerp(unter, 0.5));
      drehe(r('lowerleg01'), unter);
      drehe(r('foot'), fussLage.clone().multiply(t.fussRuhe));
      drehe(r('toe'), (b.fuss && (b.kippe ?? 0) > 0 ? gier : fussLage).clone().multiply(t.fussRuhe));

      // Arm: entweder steht die Hand fest, oder Ober- und Unterarm zeigen in eine Richtung
      const ganzA = pose[`arm${t.n}`];
      const armLage = (a) => {
      const [bezugLage, bezugOrt, bezugRuhe] = BEZUG[a.bezug]?.() ?? [];
      const drehR = (v) => (bezugLage ? raum(v).applyQuaternion(bezugLage) : raum(v));
      const punktR = (v) => (bezugLage ? raum(v).sub(bezugRuhe).applyQuaternion(bezugLage).add(bezugOrt) : raum(v));
      const stangenAchse = bezugLage ? X.clone().applyQuaternion(bezugLage) : X;
      const arm = knochen[r('upperarm01')];
      const halb = knochen[r('halbSchulter')];
      // Beim Heben des Arms wandert die Schulter etwas nach oben, wie das Schulterblatt
      const hebe = (richtung) => {
        const hoch = richtung.clone().applyQuaternion(brust.clone().invert()).y;
        const m = Math.max(0, hoch + 0.1);
        for (const k of [arm, halb]) k.position.copy(t.schulter.arm).add(new T.Vector3(-s * 0.018 * m, 0.036 * m + (pose.schultern ?? 0), 0));
        arm.parent.updateMatrixWorld(true);
      };
      let ellbogen;
      let hand;
      let finger = a.finger && drehR(a.finger).normalize();
      let flaeche = a.flaeche && drehR(a.flaeche).normalize();
      // Beide Hände an einer waagrechten Stange: Die Finger stehen immer rechtwinklig dazu.
      // griff «ober» oder «unter», knick beugt das Handgelenk nach hinten, kante dreht die Hand für die SZ-Stange.
      const greife = (unterarm) => {
        finger = unterarm.clone().addScaledVector(stangenAchse, -unterarm.dot(stangenAchse)).normalize();
        flaeche = stangenAchse.clone().cross(finger).multiplyScalar(a.griff === 'unter' ? -1 : 1);
        finger.applyAxisAngle(stangenAchse, grad(a.knick) * (a.griff === 'unter' ? 1 : -1));
        flaeche.applyAxisAngle(stangenAchse, grad(a.knick) * (a.griff === 'unter' ? 1 : -1));
        if (a.kante) flaeche.applyAxisAngle(finger, s * grad(a.kante));
      };
      const vomGriff = (p) => p.clone().addScaledVector(finger, -FAUST.laengs).addScaledVector(flaeche, -FAUST.tief);
      if (a.stange || a.griffort) {
        // Der Ort des Griffs ist vorgegeben, Ellbogen und Handgelenk richten sich danach
        const griffort = a.stange ? punktR([a.breite, ...a.stange]) : punktR(a.griffort);
        t.griffziel = griffort.clone(); // für tests/
        for (const k of [arm, halb]) k.position.copy(t.schulter.arm);
        arm.parent.updateMatrixWorld(true);
        hebe(griffort.clone().sub(ort(r('upperarm01'))).normalize());
        const schulter = ort(r('upperarm01'));
        if (a.stange) greife(griffort.clone().sub(schulter));
        for (let i = 0; i < (a.stange ? 6 : 1); i++) {
          hand = vomGriff(griffort);
          ellbogen = gelenk(schulter, hand, l.oberarm, l.unterarm, drehR(a.ellbogen));
          if (a.stange) greife(hand.clone().sub(ellbogen));
        }
        hand = vomGriff(griffort);
        ellbogen = gelenk(schulter, hand, l.oberarm, l.unterarm, drehR(a.ellbogen));
        hand.sub(ellbogen).setLength(l.unterarm).add(ellbogen);
      } else if (a.ober) {
        const o = drehR(a.ober).normalize();
        hebe(o);
        ellbogen = ort(r('upperarm01')).addScaledVector(o, l.oberarm);
        const u = drehR(a.unter).normalize();
        if (a.breite !== undefined) {
          // Griffbreite bleibt fest, der Unterarm richtet sich danach
          const x = (a.breite - ellbogen.x * s) / l.unterarm;
          u.setX(0).setLength(Math.sqrt(Math.max(0.02, 1 - x * x))).setX(x * s);
          greife(u);
        }
        hand = ellbogen.clone().addScaledVector(u, l.unterarm);
        if (a.breite !== undefined) {
          // Der Ellbogen weicht nie nach innen aus, sondern nach aussen
          const schulter = ort(r('upperarm01'));
          const achse = hand.clone().sub(schulter);
          const weg = ellbogen.clone().sub(schulter);
          weg.addScaledVector(achse, -weg.dot(achse) / achse.lengthSq());
          weg.x = s * Math.hypot(weg.x, 0.02);
          ellbogen = gelenk(schulter, hand, l.oberarm, l.unterarm, weg);
        }
      } else {
        hand = punktR(a.hand);
        for (const k of [arm, halb]) k.position.copy(t.schulter.arm);
        arm.parent.updateMatrixWorld(true);
        hebe(hand.clone().sub(ort(r('upperarm01'))).normalize());
        ellbogen = gelenk(ort(r('upperarm01')), hand, l.oberarm, l.unterarm, drehR(a.ellbogen));
        hand.sub(ellbogen).setLength(l.unterarm).add(ellbogen);
      }
      return { ellbogen, hand, finger, flaeche, ersatz: a.pol ? drehR(a.pol) : a.ellbogen && !a.ober ? drehR(a.ellbogen) : natuerlich(hand.clone().sub(ort(r('upperarm01'))).normalize(), brust, s, true), hub: arm.position.clone() };
      };
      let al = armLage(ganzA.von ?? ganzA);
      if (ganzA.von) {
        const z = armLage(ganzA.nach);
        const m = ganzA.t;
        for (const k of [knochen[r('upperarm01')], knochen[r('halbSchulter')]]) k.position.copy(al.hub).lerp(z.hub, m);
        knochen[r('upperarm01')].parent.updateMatrixWorld(true);
        const s0 = ort(r('upperarm01'));
        const hand = al.hand.clone().lerp(z.hand, m);
        const ellbogen = gelenk(s0, hand, l.oberarm, l.unterarm, ohneAchse(al.ellbogen.clone().lerp(z.ellbogen, m).sub(s0), hand.clone().sub(s0), al.ersatz.clone().lerp(z.ersatz, m)));
        const uA = al.hand.clone().sub(al.ellbogen).normalize();
        const uZ = z.hand.clone().sub(z.ellbogen).normalize();
        // Handstellung als Drehung mischen, damit nichts umklappt
        const lage = basis(al.finger ?? uA, al.flaeche).slerp(basis(z.finger ?? uZ, z.flaeche), m);
        hand.sub(ellbogen).setLength(l.unterarm).add(ellbogen);
        al = { ellbogen, hand, finger: Y.clone().applyQuaternion(lage), flaeche: Z.clone().applyQuaternion(lage), ersatz: al.ersatz.clone().lerp(z.ersatz, m) };
      }
      const { ellbogen, hand, finger, flaeche, ersatz } = al;
      const schulter = ort(r('upperarm01'));
      const oR = ellbogen.clone().sub(schulter).normalize();
      const uR = hand.clone().sub(ellbogen).normalize();
      const armPol = oR.clone().sub(uR);
      const handLage = basis(finger ?? uR, flaeche).multiply(t.basisHand);
      // Drehung der Hand gegenüber dem Unterarm, gemessen um dessen Längsachse.
      // 0 = Handfläche oben, 90 = Daumen oben, 170 = Handrücken oben. Der Bereich um -105 Grad kommt beim Menschen
      // nicht vor, darum liegt dort der Umschlag. Sonst springt der Unterarm mitten in der Bewegung herum.
      const umschlag = grad(-105);
      const handDrehung = (lage) => {
        const rest = handLage.clone().multiply(lage.clone().invert());
        const w = 2 * Math.atan2(rest.x * uR.x + rest.y * uR.y + rest.z * uR.z, rest.w);
        return ((((s * w - umschlag) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) + umschlag;
      };
      // Bei gestrecktem Arm dreht der ganze Arm in der Schulter mit, bevor sich der Unterarm zu stark verdreht
      if (armPol.length() < 0.4) {
        const pol = ersatz.clone().addScaledVector(uR, -ersatz.dot(uR)).normalize();
        const w = handDrehung(basis(uR, pol).multiply(t.basisUnterarm));
        pol.applyAxisAngle(uR, s * (w - Math.max(grad(10), Math.min(grad(150), w))));
        const m = weich(armPol.length() / 0.4);
        armPol.normalize().multiplyScalar(m).addScaledVector(pol, 1 - m);
      }
      const oberarm = basis(oR, armPol).multiply(t.basisOberarm);
      drehe(r('halbSchulter'), brust.clone().slerp(oberarm, 0.5));
      drehe(r('upperarm01'), oberarm);
      const unterarm = basis(uR, armPol).multiply(t.basisUnterarm);
      // Die Drehung der Hand auf den Unterarm verteilen, wie bei Elle und Speiche
      const dreh = s * handDrehung(unterarm);
      const verdreht = (anteil) => new T.Quaternion().setFromAxisAngle(uR, dreh * anteil).multiply(unterarm);
      drehe(r('halbEllbogen'), oberarm.clone().slerp(verdreht(0.15), 0.5));
      drehe(r('lowerarm01'), verdreht(0.15));
      drehe(r('lowerarm02'), verdreht(0.75));
      drehe(r('wrist'), handLage);
    }
  };

  // Punkte für den Bildausschnitt
  const PUNKTE = ['head', ...['upperarm01', 'lowerarm01', 'wrist', 'lowerleg01', 'foot', 'toe'].flatMap((k) => [`${k}.L`, `${k}.R`])];
  return { setzePose, setzeGriff, seiten, ort, umfang: () => PUNKTE.map(ort) };
}
