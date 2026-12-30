// 3D-Figur. Die Bewegung steht in data/uebungen.json, das Aussehen in data/figur/.
// Hier steht nur, wie das Skelett bewegt und alles gezeichnet wird.
import * as T from '../lib/three.min.js';

const ORDNER = 'data/figur/';
const FARBE = { studio: 0x23272d, boden: 0x3a4048, eisen: 0x15181b, griff: 0xc4c8c9 };
const ZAHLEN = { i1: Int8Array, i2: Int16Array, u1: Uint8Array, u2: Uint16Array };

const weich = (t) => t * t * (3 - 2 * t);
const mische = (a, b, t) => a + (b - a) * t;
const vek = (a) => new T.Vector3(...a);

async function hole(datei, art) {
  const antwort = await fetch(ORDNER + datei);
  if (!antwort.ok) throw new Error(`${datei}: ${antwort.status}`);
  return antwort[art]();
}

export async function erstelleFigur(buehne, uebung, beiPhase) {
  const plan = uebung.animation;
  const renderer = new T.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const [bau, daten] = await Promise.all([hole('figur.json', 'json'), hole('figur.bin', 'arrayBuffer')]);

  const szene = new T.Scene();
  szene.background = new T.Color(FARBE.studio);
  szene.fog = new T.Fog(FARBE.studio, 5, 11);
  const umgebung = new T.PMREMGenerator(renderer);
  szene.environment = umgebung.fromScene(new T.RoomEnvironment(), 0.04).texture;
  szene.environmentIntensity = 0.55;
  umgebung.dispose();
  const kamera = new T.PerspectiveCamera(30, 1, 0.1, 40);
  const sonne = new T.DirectionalLight(0xfff1de, 2.6);
  sonne.position.set(2, 4.2, 2.8);
  sonne.castShadow = true;
  sonne.shadow.mapSize.set(2048, 2048);
  Object.assign(sonne.shadow.camera, { left: -1.3, right: 1.3, top: 1.7, bottom: -1.3, near: 1, far: 9 });
  sonne.shadow.radius = 3;
  sonne.shadow.bias = -0.0004;
  sonne.shadow.normalBias = 0.012;
  szene.add(sonne);
  const gegenlicht = new T.DirectionalLight(0xcfeaf0, 1.1);
  gegenlicht.position.set(-2.5, 2.6, -3);
  szene.add(gegenlicht);
  baueStudio(szene);

  // Skelett
  const knochen = {};
  const ruhe = {};
  const liste = bau.knochen.map((b) => {
    const k = new T.Bone();
    k.name = b.name;
    knochen[b.name] = k;
    ruhe[b.name] = vek(b.kopf);
    const eltern = bau.knochen[b.eltern];
    k.position.copy(ruhe[b.name]);
    if (eltern) {
      k.position.sub(ruhe[eltern.name]);
      knochen[eltern.name].add(k);
    }
    return k;
  });
  const wurzel = knochen.root;
  szene.add(wurzel);
  wurzel.updateMatrixWorld(true);
  const skelett = new T.Skeleton(liste);

  // Netze. Jeder Punkt kennt seine Muskelgruppe, die Farben stehen in figur.json.
  const trainiert = uebung.muskeln.haupt.flatMap((m) => m.figurTeile);
  const uniforms = {
    farben: { value: bau.gruppen.map((g) => new T.Color(g.farbe)) },
    betont: { value: bau.gruppen.map((g) => Number(trainiert.includes(g.name))) },
    nurTrainierte: { value: 0 },
  };
  const material = new T.MeshStandardMaterial({ roughness: 0.5 });
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms);
    const n = bau.gruppen.length;
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
        attribute vec4 info;
        attribute vec4 faser;
        uniform vec3 farben[${n}];
        uniform float betont[${n}];
        varying vec3 vFarbe;
        varying vec4 vInfo;
        varying vec3 vRuhe;
        flat varying vec4 vFaser;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        int gruppe = int(info.x * 255.0 + 0.5);
        vFarbe = farben[gruppe];
        vInfo = vec4(betont[gruppe], info.yzw);
        vRuhe = position * 2.0;
        vFaser = vec4(normalize(faser.xyz), faser.w);`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        uniform float nurTrainierte;
        varying vec3 vFarbe;
        varying vec4 vInfo;
        varying vec3 vRuhe;
        flat varying vec4 vFaser;
        float zufall(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
        float rauschen(vec3 x) {
          vec3 i = floor(x), f = fract(x);
          f = f * f * (3.0 - 2.0 * f);
          return mix(mix(mix(zufall(i), zufall(i + vec3(1, 0, 0)), f.x), mix(zufall(i + vec3(0, 1, 0)), zufall(i + vec3(1, 1, 0)), f.x), f.y),
            mix(mix(zufall(i + vec3(0, 0, 1)), zufall(i + vec3(1, 0, 1)), f.x), mix(zufall(i + vec3(0, 1, 1)), zufall(i + vec3(1, 1, 1)), f.x), f.y), f.z);
        }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        // Muskelfasern: feine Streifen entlang der Zugrichtung. Weit weg blenden sie aus, damit nichts flimmert.
        // Bei flachen Muskeln (w = 1) zählt die Tiefe nicht, sonst wirkt die Fläche körnig.
        float laengs = dot(vRuhe, vFaser.xyz);
        vec3 faserOrt = (vRuhe - vFaser.xyz * laengs) * 260.0;
        faserOrt.z *= 1.0 - 0.95 * vFaser.w;
        faserOrt += vFaser.xyz * laengs * 9.0;
        float breite = length(fwidth(faserOrt));
        float faserung = (rauschen(faserOrt) - 0.5) * vInfo.w * smoothstep(1.6, 0.3, breite);
        vec3 ton = mix(vFarbe, vec3(0.80, 0.72, 0.62), vInfo.y * 0.85);
        float ruhig = nurTrainierte * (1.0 - vInfo.x) * vInfo.w;
        ton = mix(ton, vec3(0.30, 0.29, 0.29) + 0.25 * vInfo.y, ruhig * 0.93);
        diffuseColor.rgb = ton * mix(0.3, 1.0, vInfo.z) * (1.0 + faserung * 0.55);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        vec3 dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition);
        vec3 quer1 = cross(dy, normal), quer2 = cross(normal, dx);
        float det = dot(dx, quer1);
        vec3 gefaelle = sign(det) * (dFdx(faserung) * quer1 + dFdy(faserung) * quer2) * 0.0016;
        normal = normalize(abs(det) * normal - gefaelle);`);
  };
  const gross = new T.Matrix4().makeScale(2, 2, 2); // Punkte sind als Anteil von 2 Metern gespeichert
  for (const { teile } of bau.netze) {
    const g = new T.BufferGeometry();
    const feld = (n) => new ZAHLEN[teile[n].typ](daten, teile[n].start, teile[n].laenge);
    for (const n of ['position', 'normal', 'faser', 'info', 'skinWeight']) g.setAttribute(n, new T.BufferAttribute(feld(n), 4, true));
    g.setAttribute('skinIndex', new T.BufferAttribute(feld('skinIndex'), 4));
    g.setIndex(new T.BufferAttribute(feld('index'), 1));
    const m = new T.SkinnedMesh(g, material);
    m.bind(skelett, gross);
    m.frustumCulled = false;
    m.castShadow = true;
    m.receiveShadow = true;
    szene.add(m);
  }

  // Ruhelage der Glieder ausmessen
  const HUEFTE = new T.Vector3(0, ruhe['upperleg01.L'].y, ruhe['upperleg01.L'].z);
  const basis = (y, z) => {
    const b = y.clone().normalize();
    const c = z.clone().addScaledVector(b, -z.dot(b)).normalize();
    return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(b.clone().cross(c), b, c));
  };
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
    return {
      s, r, oberarm, unterarm, handRichtung, flaeche, quer,
      laengen: {
        oberarm: oberarm.length(), unterarm: unterarm.length(),
        oberschenkel: zwischen(r('upperleg01'), r('lowerleg01')).length(),
        unterschenkel: zwischen(r('lowerleg01'), r('foot')).length(),
      },
      basisOberarm: basis(oberarm, ellbogenPol).invert(),
      basisUnterarm: basis(unterarm, ellbogenPol).invert(),
      basisHand: basis(handRichtung, flaeche).invert(),
      basisOberschenkel: basis(zwischen(r('upperleg01'), r('lowerleg01')), VORNE).invert(),
      basisUnterschenkel: basis(zwischen(r('lowerleg01'), r('foot')), VORNE).invert(),
      fussWinkel: s * bau.fussWinkel,
      fingerAchse: handRichtung.clone().cross(flaeche).normalize(),
    };
  });

  const rumpf = new T.Group(); // bewegt sich starr mit Becken und Brustkorb
  szene.add(rumpf);
  if (plan.geraet?.typ === 'kurzhantel-senkrecht') rumpf.add(baueKurzhantel(plan.geraet));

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
    const d = Math.min(achse.length(), l1 + l2 - 1e-4);
    achse.normalize();
    const quer = pol.clone().addScaledVector(achse, -pol.dot(achse)).normalize();
    const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
    return a.clone().addScaledVector(achse, x).addScaledVector(quer, Math.sqrt(Math.max(0, l1 * l1 - x * x)));
  };
  const X = new T.Vector3(1, 0, 0);
  const Y = new T.Vector3(0, 1, 0);

  for (const t of seiten) {
    const beuge = new T.Quaternion().setFromAxisAngle(t.fingerAchse, (plan.haende.griffGrad * Math.PI) / 180);
    // Daumen neben die Handfläche stellen, damit er den Hantelkopf umfasst
    const seitlich = t.fingerAchse.clone().multiplyScalar(Math.sign(t.fingerAchse.dot(t.quer)));
    const drehsinn = Math.sign(t.flaeche.clone().cross(seitlich).dot(t.handRichtung));
    knochen[t.r('finger1-1')].quaternion.setFromAxisAngle(t.handRichtung, (drehsinn * plan.haende.daumenGrad * Math.PI) / 180);
    for (const f of [2, 3, 4, 5]) for (const g of [1, 2, 3]) knochen[t.r(`finger${f}-${g}`)].quaternion.copy(beuge);
  }

  const setzePose = (pose) => {
    const neigung = (pose.neigungGrad * Math.PI) / 180;
    const lage = new T.Quaternion().setFromAxisAngle(X, neigung);
    rumpf.position.set(0, pose.huefteHoehe, pose.huefteTiefe);
    rumpf.quaternion.copy(lage);
    rumpf.updateMatrixWorld(true);
    wurzel.quaternion.copy(lage);
    wurzel.position.copy(ruhe.root).sub(HUEFTE).applyQuaternion(lage).add(rumpf.position);
    // Der Blick bleibt nach vorne gerichtet
    for (const [name, anteil] of [['neck01', 0.2], ['neck02', 0.2], ['neck03', 0.15], ['head', 0.2]]) {
      knochen[name].quaternion.setFromAxisAngle(X, -neigung * anteil);
    }
    wurzel.updateMatrixWorld(true);
    const imRumpf = (a, s) => new T.Vector3(a[0] * s, a[1], a[2]).applyQuaternion(lage);

    for (const t of seiten) {
      const { s, r, laengen } = t;
      const winkel = (s * plan.fuesse.drehungGrad * Math.PI) / 180;
      const zehen = new T.Vector3(Math.sin(winkel), 0, Math.cos(winkel));
      const knoechel = new T.Vector3((s * plan.fuesse.abstand) / 2, ruhe[r('foot')].y, ruhe[r('foot')].z);
      const huefte = ort(r('upperleg01'));
      const knie = gelenk(huefte, knoechel, laengen.oberschenkel, laengen.unterschenkel, zehen);
      const vorne = zehen.clone().add(new T.Vector3(0, 0.9 * (1 - (pose.huefteHoehe - 0.45) * 2), 0));
      const ober = basis(knie.clone().sub(huefte), vorne).multiply(t.basisOberschenkel);
      drehe(r('halbHuefte'), lage.clone().slerp(ober, 0.5));
      drehe(r('upperleg01'), ober);
      const unter = basis(knoechel.clone().sub(knie), zehen).multiply(t.basisUnterschenkel);
      drehe(r('halbKnie'), ober.clone().slerp(unter, 0.5));
      drehe(r('lowerleg01'), unter);
      drehe(r('foot'), new T.Quaternion().setFromAxisAngle(Y, winkel - t.fussWinkel));

      const schulter = ort(r('upperarm01'));
      const hand = imRumpf(plan.haende.position, s).add(rumpf.position);
      const pol = imRumpf(plan.haende.ellbogenRichtung, s);
      const ellbogen = gelenk(schulter, hand, laengen.oberarm, laengen.unterarm, pol);
      const armPol = ellbogen.clone().sub(schulter).normalize().sub(hand.clone().sub(ellbogen).normalize());
      const oberarm = basis(ellbogen.clone().sub(schulter), armPol).multiply(t.basisOberarm);
      drehe(r('halbSchulter'), lage.clone().slerp(oberarm, 0.5));
      drehe(r('upperarm01'), oberarm);
      const unterRichtung = hand.clone().sub(ellbogen).normalize();
      const unterarm = basis(unterRichtung, armPol).multiply(t.basisUnterarm);
      const handLage = basis(imRumpf(plan.haende.richtung, s), imRumpf(plan.haende.handflaeche, s)).multiply(t.basisHand);
      // Verdrehung der Hand zur Hälfte auf den Unterarm verteilen, wie bei Elle und Speiche
      const rest = handLage.clone().multiply(unterarm.clone().invert());
      const laengs = rest.x * unterRichtung.x + rest.y * unterRichtung.y + rest.z * unterRichtung.z;
      let dreh = 2 * Math.atan2(laengs, rest.w);
      if (dreh > Math.PI) dreh -= 2 * Math.PI;
      if (dreh < -Math.PI) dreh += 2 * Math.PI;
      const verdreht = (anteil) => new T.Quaternion().setFromAxisAngle(unterRichtung, dreh * anteil).multiply(unterarm);
      drehe(r('halbEllbogen'), oberarm.clone().slerp(verdreht(0.15), 0.5));
      drehe(r('lowerarm01'), verdreht(0.15));
      drehe(r('lowerarm02'), verdreht(0.75));
      drehe(r('wrist'), handLage);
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
  const leinwand = renderer.domElement;
  buehne.prepend(leinwand);
  let neuZeichnen = true;
  let drehung = 0.8;
  let kipp = 0.1;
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
    // Die Figur füllt den Platz unter dem Titel, der Titel bleibt frei.
    const titel = buehne.querySelector('header').getBoundingClientRect().bottom - buehne.getBoundingClientRect().top;
    const frei = Math.max(h * 0.5, h - titel);
    const meterHoch = Math.max((2.0 * h) / frei, 1.15 / kamera.aspect);
    abstand = meterHoch / 2 / halb;
    mitte = 0.86 + ((h - frei) / 2) * (meterHoch / h);
    neuZeichnen = true;
  };
  new ResizeObserver(passeGroesseAn).observe(buehne);

  // Nur zeichnen, wenn sichtbar und nötig. Das schont den Akku.
  let laeuft = true;
  let tempo = 1;
  let sichtbar = true;
  let letzte = 0;
  new IntersectionObserver((e) => { sichtbar = e.at(-1).isIntersecting; }).observe(buehne);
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
    farbe: (name) => bau.gruppen.find((g) => g.name === name).farbe,
    setzeNurTrainierte(wert) { uniforms.nurTrainierte.value = wert ? 1 : 0; neuZeichnen = true; },
  };
}

function baueKurzhantel({ position, laenge, radius }) {
  const hantel = new T.Group();
  hantel.position.set(...position);
  const eisen = new T.MeshStandardMaterial({ color: FARBE.eisen, roughness: 0.55, metalness: 0.15 });
  const chrom = new T.MeshStandardMaterial({ color: FARBE.griff, roughness: 0.28, metalness: 0.9 });
  const teil = (g, m, y) => {
    const n = new T.Mesh(g, m);
    n.position.y = y;
    n.castShadow = true;
    n.receiveShadow = true;
    hantel.add(n);
  };
  const kopf = laenge * 0.29;
  const griff = laenge / 2 - kopf;
  teil(new T.LatheGeometry([[0.0135, -griff], [0.0135, -griff * 0.75], [0.0165, 0], [0.0135, griff * 0.75], [0.0135, griff]]
    .map(([r, y]) => new T.Vector2(r, y)), 24), chrom, 0);
  // Sechskant-Köpfe mit gebrochenen Kanten
  const k = kopf / 2;
  const f = radius * 0.16;
  const form = new T.LatheGeometry([[0, -k], [radius - f, -k], [radius - f, -k], [radius, -k + f], [radius, -k + f],
    [radius, k - f], [radius, k - f], [radius - f, k], [radius - f, k], [0, k]].map(([r, y]) => new T.Vector2(r, y)), 6);
  eisen.flatShading = true;
  for (const y of [-1, 1]) teil(form, eisen, y * (griff + k));
  return hantel;
}

// Dunkles Studio: Der Boden läuft ohne sichtbare Kante in den Hintergrund aus.
function baueStudio(szene) {
  const boden = new T.Mesh(new T.CircleGeometry(14, 48), new T.MeshStandardMaterial({ color: FARBE.boden, roughness: 0.75 }));
  boden.rotation.x = -Math.PI / 2;
  boden.receiveShadow = true;
  szene.add(boden);
}
