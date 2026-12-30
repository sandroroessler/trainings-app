// 3D-Figur. Die Bewegung selbst steht in data/uebungen.json, hier steht nur, wie sie gezeichnet wird.
import * as T from '../lib/three.min.js';

// Körpermasse in Metern
const MASS = {
  oberschenkel: 0.43, unterschenkel: 0.43, knoechelHoehe: 0.08, hueftBreite: 0.1,
  oberarm: 0.28, unterarm: 0.25, schulter: [0.185, 0.44, 0],
};

const FARBE = { halle: 0x3f7f82, koerper: 0xe9e2d3, muskel: 0xe4572e, schuh: 0x17282b, eisen: 0x20292b, griff: 0xb9c0bf };

const weich = (t) => t * t * (3 - 2 * t);
const mische = (a, b, t) => a + (b - a) * t;

export function erstelleFigur(buehne, uebung, beiPhase) {
  const plan = uebung.animation;
  const renderer = new T.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  const leinwand = renderer.domElement;
  buehne.prepend(leinwand);

  const szene = new T.Scene();
  szene.background = new T.Color(FARBE.halle);
  szene.fog = new T.Fog(FARBE.halle, 7, 13);
  const kamera = new T.PerspectiveCamera(30, 1, 0.1, 40);

  szene.add(new T.HemisphereLight(0xffffff, 0x4d6f70, 1.9));
  const sonne = new T.DirectionalLight(0xfff3df, 2.4);
  sonne.position.set(2, 4.2, 2.6);
  sonne.castShadow = true;
  sonne.shadow.mapSize.set(1024, 1024);
  Object.assign(sonne.shadow.camera, { left: -1.4, right: 1.4, top: 1.8, bottom: -1.4, near: 1, far: 9 });
  sonne.shadow.radius = 4;
  sonne.shadow.normalBias = 0.02;
  szene.add(sonne);

  baueHalle(szene);

  const stoff = (farbe, rau = 0.75, metall = 0) =>
    new T.MeshStandardMaterial({ color: farbe, roughness: rau, metalness: metall });
  const koerper = stoff(FARBE.koerper);
  koerper.side = T.DoubleSide;
  const muskel = stoff(FARBE.muskel, 0.65);
  const aktiv = new Set(uebung.muskeln.haupt.map((m) => m.figurTeil));

  const form = (geometrie, material, eltern, position = [0, 0, 0], skala = [1, 1, 1]) => {
    const m = new T.Mesh(geometrie, material);
    m.position.set(...position);
    m.scale.set(...skala);
    m.castShadow = true;
    m.receiveShadow = true;
    eltern.add(m);
    return m;
  };
  const kugel = new T.SphereGeometry(1, 28, 20);
  const drehform = (punkte) => new T.LatheGeometry(punkte.map(([r, y]) => new T.Vector2(r, y)), 28);

  // Glied: beginnt im Ursprung und läuft entlang +y, vorne ist +z
  const glied = (laenge, radien) => {
    const g = new T.Group();
    form(drehform(radien.map(([anteil, r]) => [r, anteil * laenge])), koerper, g);
    form(kugel, koerper, g, [0, 0, 0], Array(3).fill(radien[0][1]));
    form(kugel, koerper, g, [0, laenge, 0], Array(3).fill(radien.at(-1)[1]));
    szene.add(g);
    return g;
  };

  // Rumpf, Kopf, Gesäss
  const rumpf = new T.Group();
  szene.add(rumpf);
  form(drehform([[0.001, -0.09], [0.09, -0.075], [0.145, -0.03], [0.158, 0.03], [0.14, 0.12], [0.13, 0.19],
    [0.15, 0.29], [0.172, 0.38], [0.155, 0.45], [0.095, 0.49], [0.052, 0.515], [0.048, 0.58]]), koerper, rumpf, [0, 0, 0], [1, 1, 0.68]);
  const kopf = new T.Group();
  kopf.position.set(0, 0.56, 0);
  rumpf.add(kopf);
  form(kugel, koerper, kopf, [0, 0.12, 0.015], [0.082, 0.115, 0.098]);
  form(kugel, koerper, kopf, [0, 0.105, 0.112], [0.012, 0.022, 0.016]);
  for (const s of [-1, 1]) {
    form(kugel, koerper, rumpf, [s * 0.172, 0.432, 0], [0.068, 0.066, 0.066]);
    form(kugel, aktiv.has('gesaess') ? muskel : koerper, rumpf, [s * 0.074, -0.03, -0.05], [0.084, 0.1, 0.078]);
  }

  // Beine und Arme
  const seiten = [-1, 1].map((s) => {
    const oberschenkel = glied(MASS.oberschenkel, [[0, 0.082], [0.2, 0.086], [0.55, 0.073], [0.85, 0.057], [1, 0.054]]);
    if (aktiv.has('quadrizeps')) form(kugel, muskel, oberschenkel, [0, 0.21, 0.017], [0.076, 0.18, 0.073]);
    const unterschenkel = glied(MASS.unterschenkel, [[0, 0.053], [0.25, 0.06], [0.45, 0.054], [0.8, 0.036], [1, 0.036]]);
    const oberarm = glied(MASS.oberarm, [[0, 0.05], [0.4, 0.049], [1, 0.037]]);
    const unterarm = glied(MASS.unterarm, [[0, 0.037], [0.3, 0.041], [1, 0.026]]);
    const hand = form(kugel, koerper, szene, [0, 0, 0], [0.036, 0.046, 0.036]);

    const winkel = (s * plan.fuesse.drehungGrad * Math.PI) / 180;
    const richtung = new T.Vector3(Math.sin(winkel), 0, Math.cos(winkel));
    const knoechel = new T.Vector3((s * plan.fuesse.abstand) / 2, MASS.knoechelHoehe, 0);
    const fuss = new T.Group();
    fuss.position.set(knoechel.x, 0, 0);
    fuss.rotation.y = winkel;
    szene.add(fuss);
    const sohle = form(new T.CapsuleGeometry(0.045, 0.16, 8, 20), stoff(FARBE.schuh), fuss, [0, 0.036, 0.05], [1, 1, 0.8]);
    sohle.rotation.x = Math.PI / 2;
    form(kugel, stoff(FARBE.schuh), fuss, [0, 0.062, -0.002], [0.043, 0.045, 0.055]);
    return { s, oberschenkel, unterschenkel, oberarm, unterarm, hand, knoechel, richtung };
  });

  if (plan.geraet?.typ === 'kurzhantel-senkrecht') {
    const hantel = new T.Group();
    hantel.position.set(...plan.geraet.position);
    rumpf.add(hantel);
    form(new T.CylinderGeometry(0.016, 0.016, 0.14, 16), stoff(FARBE.griff, 0.35, 0.6), hantel);
    for (const y of [-0.095, 0.095]) {
      const kopfTeil = new T.CylinderGeometry(0.066, 0.066, 0.065, 6);
      const material = stoff(FARBE.eisen, 0.6);
      material.flatShading = true;
      form(kopfTeil, material, hantel, [0, y, 0]);
    }
  }

  // Zwei Glieder zwischen fest a und b: berechnet Knie oder Ellbogen
  const gelenk = (a, b, l1, l2, pol) => {
    const achse = b.clone().sub(a);
    const d = Math.min(achse.length(), l1 + l2 - 1e-4);
    achse.normalize();
    const quer = pol.clone().addScaledVector(achse, -pol.dot(achse)).normalize();
    const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
    return a.clone().addScaledVector(achse, x).addScaledVector(quer, Math.sqrt(Math.max(0, l1 * l1 - x * x)));
  };
  const matrix = new T.Matrix4();
  const richteAus = (g, von, nach, vorne) => {
    const y = nach.clone().sub(von).normalize();
    const z = vorne.clone().addScaledVector(y, -vorne.dot(y)).normalize();
    matrix.makeBasis(y.clone().cross(z), y, z);
    g.position.copy(von);
    g.quaternion.setFromRotationMatrix(matrix);
  };

  const setzePose = (pose) => {
    const neigung = (pose.neigungGrad * Math.PI) / 180;
    rumpf.position.set(0, pose.huefteHoehe, pose.huefteTiefe);
    rumpf.rotation.x = neigung;
    kopf.rotation.x = -neigung * 0.6;
    rumpf.updateMatrixWorld(true);
    for (const t of seiten) {
      const huefte = new T.Vector3(t.s * MASS.hueftBreite, pose.huefteHoehe, pose.huefteTiefe);
      const knie = gelenk(huefte, t.knoechel, MASS.oberschenkel, MASS.unterschenkel, t.richtung);
      // Vorderseite von Schenkel und Schienbein: in Zehenrichtung, beim waagrechten Schenkel nach oben
      const vorne = t.richtung.clone().add(new T.Vector3(0, 0.9, 0));
      richteAus(t.oberschenkel, huefte, knie, vorne);
      richteAus(t.unterschenkel, knie, t.knoechel, t.richtung);

      const lokal = ([x, y, z]) => rumpf.localToWorld(new T.Vector3(t.s * x, y, z));
      const schulter = lokal(MASS.schulter);
      const hand = lokal(plan.haende.position);
      const pol = lokal(plan.haende.ellbogenRichtung).sub(rumpf.position);
      const ellbogen = gelenk(schulter, hand, MASS.oberarm, MASS.unterarm, pol);
      richteAus(t.oberarm, schulter, ellbogen, t.richtung);
      richteAus(t.unterarm, ellbogen, hand, t.richtung);
      t.hand.position.copy(hand);
    }
  };

  // Ablauf
  const dauer = plan.phasen.reduce((summe, p) => summe + p.sekunden, 0);
  let zeit = 0;
  let phasenIndex = -1;
  const poseBei = (sekunden) => {
    let rest = sekunden % dauer;
    let i = 0;
    while (rest >= plan.phasen[i].sekunden && i < plan.phasen.length - 1) rest -= plan.phasen[i++].sekunden;
    const von = i === 0 ? plan.start : plan.phasen[i - 1].ziel;
    const nach = plan.phasen[i].ziel;
    const anteil = weich(Math.min(1, rest / plan.phasen[i].sekunden));
    if (i !== phasenIndex) {
      phasenIndex = i;
      beiPhase(plan.phasen[i].text);
    }
    return Object.fromEntries(Object.keys(nach).map((k) => [k, mische(von[k], nach[k], anteil)]));
  };

  // Drehen mit dem Finger, der Maus oder den Pfeiltasten
  let drehung = 0.95;
  let kipp = 0.12;
  let schwung = 0;
  let finger = null;
  const begrenze = (w) => Math.max(-0.02, Math.min(1.1, w));
  leinwand.addEventListener('pointerdown', (e) => {
    if (finger) return;
    finger = { id: e.pointerId, x: e.clientX, y: e.clientY };
    leinwand.setPointerCapture(e.pointerId);
    schwung = 0;
  });
  leinwand.addEventListener('pointermove', (e) => {
    if (finger?.id !== e.pointerId) return;
    schwung = -(e.clientX - finger.x) * 0.01;
    drehung += schwung;
    kipp = begrenze(kipp + (e.clientY - finger.y) * 0.006);
    finger.x = e.clientX;
    finger.y = e.clientY;
    neuZeichnen = true;
  });
  const loslassen = (e) => { if (finger?.id === e.pointerId) finger = null; };
  leinwand.addEventListener('pointerup', loslassen);
  leinwand.addEventListener('pointercancel', loslassen);
  leinwand.tabIndex = 0;
  leinwand.setAttribute('role', 'img');
  leinwand.setAttribute('aria-label', `3D-Figur zeigt: ${uebung.nameImProtokoll}. Mit Finger oder Pfeiltasten drehen.`);
  leinwand.addEventListener('keydown', (e) => {
    const schritt = { ArrowLeft: [-0.15, 0], ArrowRight: [0.15, 0], ArrowUp: [0, 0.1], ArrowDown: [0, -0.1] }[e.key];
    if (!schritt) return;
    e.preventDefault();
    drehung += schritt[0];
    kipp = begrenze(kipp + schritt[1]);
    neuZeichnen = true;
  });

  let abstand = 5;
  let mitte = 0.86;
  const passeGroesseAn = () => {
    const { clientWidth: b, clientHeight: h } = buehne;
    if (!b || !h) return;
    renderer.setSize(b, h);
    kamera.aspect = b / h;
    kamera.updateProjectionMatrix();
    const halb = Math.tan((kamera.fov * Math.PI) / 360);
    // Die Figur (rund 1,75 m) füllt den Platz unter dem Titel, der Titel bleibt frei.
    const titel = buehne.querySelector('header').getBoundingClientRect().bottom - buehne.getBoundingClientRect().top;
    const frei = Math.max(h * 0.5, h - titel - 8);
    const meterHoch = Math.max((2.0 * h) / frei, 1.3 / kamera.aspect);
    abstand = meterHoch / 2 / halb;
    mitte = 0.84 + ((h - frei) / 2) * (meterHoch / h);
    neuZeichnen = true;
  };
  new ResizeObserver(passeGroesseAn).observe(buehne);

  // Nur zeichnen, wenn sichtbar und nötig. Das schont den Akku.
  let laeuft = true;
  let tempo = 1;
  let sichtbar = true;
  let neuZeichnen = true;
  let letzte = 0;
  new IntersectionObserver(([e]) => { sichtbar = e.isIntersecting; }).observe(buehne);
  passeGroesseAn();

  renderer.setAnimationLoop((jetzt) => {
    const schritt = Math.min(0.1, (jetzt - letzte) / 1000);
    letzte = jetzt;
    if (!sichtbar) return;
    if (!finger && Math.abs(schwung) > 0.0005) {
      drehung += schwung;
      schwung *= 0.92;
      neuZeichnen = true;
    }
    if (laeuft) zeit += schritt * tempo;
    if (!laeuft && !neuZeichnen) return;
    neuZeichnen = false;
    setzePose(poseBei(zeit));
    kamera.position.set(
      Math.sin(drehung) * Math.cos(kipp) * abstand,
      mitte + Math.sin(kipp) * abstand,
      Math.cos(drehung) * Math.cos(kipp) * abstand,
    );
    kamera.lookAt(0, mitte, 0);
    renderer.render(szene, kamera);
  });

  return {
    setzeLaeuft(wert) { laeuft = wert; neuZeichnen = true; },
    setzeTempo(wert) { tempo = wert; },
  };
}

// Hallenboden mit Spielfeldlinien wie in der Turnhalle
function baueHalle(szene) {
  const boden = new T.Mesh(new T.CircleGeometry(14, 48), new T.MeshStandardMaterial({ color: 0x4b9194, roughness: 0.9 }));
  boden.rotation.x = -Math.PI / 2;
  boden.receiveShadow = true;
  szene.add(boden);
  const linie = (geometrie, farbe, x, z, hoehe) => {
    const m = new T.Mesh(geometrie, new T.MeshStandardMaterial({ color: farbe, roughness: 0.9 }));
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, hoehe, z);
    m.receiveShadow = true;
    szene.add(m);
  };
  linie(new T.RingGeometry(0.92, 0.97, 72), 0xf2f0e6, 0, 0, 0.004);
  linie(new T.PlaneGeometry(0.05, 26), 0xf2c14e, -1.35, 0, 0.003);
  linie(new T.PlaneGeometry(26, 0.05), 0xf2f0e6, 0, -1.7, 0.002);
}
