// 3D-Figur. Die Bewegung steht in data/uebungen.json, das Aussehen in data/figur/.
// Hier steht nur, wie das Skelett bewegt und alles gezeichnet wird.
import * as T from '../lib/three.min.js';
import { FAUST, baueBewegung, posenVon, mische } from './bewegung.js';
import { baueKurzhantel, baueBank, baueMatte, baueLanghantel, baueSzStange, baueKettlebell, baueScheibe, baueStaender, baueKlimmzugstange, baueDipstaender, bauePfosten, baueBandstueck, baueBall, baueRolle, baueBox, baueStuhl, baueWand, baueStab, baueKabelturm, baueSitz, bauePult, baueStangeImWinkel, baueWalze, bauePlatte, baueSaeule, baueHuetchen, baueRucksack, baueLaufband, baueVelo, bauePolster, baueTrapBar } from './geraete.js';
import { teilFarbe, belastung } from './muskeln.js';

const ORDNER = 'data/figur/';
const ZAHLEN = { i1: Int8Array, i2: Int16Array, u1: Uint8Array, u2: Uint16Array };

const weich = (t) => t * t * (3 - 2 * t);
// Bewegungen über einen Zwischenpunkt laufen ohne Halt durch: erst schneller, dann langsamer werden
const TAKT = { an: (t) => t * t, aus: (t) => t * (2 - t), gleich: (t) => t };
const FOTO_HOEHE = 1.86; // Meter, die auf ein Standbild passen
// Die Figur ist im Hellen wie Porzellan, im Dunkeln wie Grafit. Bunt sind nur die trainierten Muskeln.
const AUSSEHEN = {
  hell: { muskel: '#c6c7c8', sehne: '#dcdcdc', knochen: '#d2d3d3', umgebung: 0.62, sonne: 1.9, gegen: 0.7, rand: '#000000' },
  dunkel: { muskel: '#666669', sehne: '#858588', knochen: '#747477', umgebung: 0.5, sonne: 2.7, gegen: 2.4, rand: '#1a1a1c' },
};
const vek = (a) => new T.Vector3(...a);

async function hole(datei, art) {
  const antwort = await fetch(ORDNER + datei);
  if (!antwort.ok) throw new Error(`${datei}: ${antwort.status}`);
  return antwort[art]();
}

// Ruhiger Stand für die Muskelübersicht
const STAND = { start: { becken: [0.93, 0], neigung: 0, ruecken: 0, kopf: 0, bein: { fuss: [0.15, 0, 0.12], zehen: 12, knie: [0.2, 0, 1] }, arm: { ober: [0.3, -1, 0], unter: [0.22, -1, 0.1], flaeche: [-0.7, 0, 0.7] } }, phasen: [{ text: '', sekunden: 1, ziel: {} }] };

export async function erstelleFigur(buehne, beiPhase = () => {}) {
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.toneMapping = T.NeutralToneMapping;

  const [bau, daten] = await Promise.all([hole('figur.json', 'json'), hole('figur.bin', 'arrayBuffer')]);

  const szene = new T.Scene();
  const umgebung = new T.PMREMGenerator(renderer);
  szene.environment = umgebung.fromScene(new T.RoomEnvironment(), 0.04).texture;
  umgebung.dispose();
  const kamera = new T.PerspectiveCamera(30, 1, 0.1, 40);
  const sonne = new T.DirectionalLight(0xfff6ec, 1.9);
  sonne.position.set(2, 4.2, 2.8);
  sonne.castShadow = true;
  sonne.shadow.mapSize.set(2048, 2048);
  Object.assign(sonne.shadow.camera, { left: -1.3, right: 1.3, top: 1.7, bottom: -1.3, near: 1, far: 9 });
  sonne.shadow.radius = 3;
  sonne.shadow.bias = -0.0004;
  sonne.shadow.normalBias = 0.012;
  szene.add(sonne);
  const gegenlicht = new T.DirectionalLight(0xf2f5ff, 0.7);
  gegenlicht.position.set(-2.5, 2.6, -3);
  szene.add(gegenlicht);
  const boden = baueStudio(szene);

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

  // Netze. Jeder Punkt kennt seine Muskelgruppe, die Farben stehen in muskeln.js.
  const uniforms = {
    farben: { value: bau.gruppen.map((g) => new T.Color(teilFarbe(g.name) ?? g.farbe)) },
    betont: { value: bau.gruppen.map(() => 0) },
    nurTrainierte: { value: 1 },
    cMuskel: { value: new T.Color() },
    cSehne: { value: new T.Color() },
    cKnochen: { value: new T.Color() },
    cRand: { value: new T.Color() },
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
        uniform vec3 cMuskel, cSehne, cKnochen, cRand;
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
        float bunt = vInfo.w * mix(1.0, vInfo.x, nurTrainierte);
        vec3 ruhe = mix(cKnochen, mix(cMuskel, cSehne, vInfo.y), vInfo.w);
        vec3 ton = mix(ruhe, mix(vFarbe, cSehne, vInfo.y * 0.4), clamp(bunt, 0.0, 1.0));
        diffuseColor.rgb = ton * mix(0.42, 1.0, vInfo.z) * (1.0 + faserung * 0.25);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += cRand * pow(1.0 - abs(dot(normalize(vViewPosition), normal)), 2.5);`)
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

  // Beanspruchte Muskeln in ihrer Farbe, dunkel bis hell. Alle anderen bleiben grau.
  let staerken = {};
  let neuZeichnen = true;
  let alleMuskeln = false;
  let steht = false; // Muskelübersicht statt Übung
  const faerbe = () => {
    bau.gruppen.forEach((g, i) => {
      uniforms.farben.value[i].set(teilFarbe(g.name, alleMuskeln && !steht ? 'mittel' : staerken[g.name]) ?? g.farbe);
      uniforms.betont.value[i] = Number(g.name in staerken);
    });
    uniforms.nurTrainierte.value = alleMuskeln && !steht ? 0 : 1;
    neuZeichnen = true;
  };

  const setzeAussehen = () => {
    const a = AUSSEHEN[document.documentElement.dataset.design] ?? AUSSEHEN.hell;
    uniforms.cMuskel.value.set(a.muskel);
    uniforms.cSehne.value.set(a.sehne);
    uniforms.cKnochen.value.set(a.knochen);
    uniforms.cRand.value.set(a.rand);
    szene.environmentIntensity = a.umgebung;
    sonne.intensity = a.sonne;
    gegenlicht.intensity = a.gegen;
    neuZeichnen = true;
  };
  setzeAussehen();
  document.addEventListener('design-geaendert', setzeAussehen);

  const bewegung = baueBewegung(bau, knochen, ruhe);
  // Mitte des Griffs in der Faust, dazu Richtung der Finger und der Handfläche
  const griffVon = (t) => {
    const k = knochen[t.r('wrist')];
    const lage = k.getWorldQuaternion(new T.Quaternion());
    const finger = t.handRichtung.clone().applyQuaternion(lage);
    const flaeche = t.flaeche.clone().applyQuaternion(lage);
    return { ort: k.getWorldPosition(new T.Vector3()).addScaledVector(finger, FAUST.laengs).addScaledVector(flaeche, FAUST.tief), finger, flaeche };
  };
  const beideHaende = () => {
    const [l, r] = bewegung.seiten.map(griffVon);
    const mittel = (w) => l[w].clone().add(r[w]).setX(0).normalize();
    return { ort: l.ort.clone().add(r.ort).multiplyScalar(0.5), finger: mittel('finger'), flaeche: mittel('flaeche') };
  };
  const RECHTS = new T.Vector3(1, 0, 0);
  let jetzt = {}; // Pose, die gerade gezeigt wird
  // Ort eines Geräts: fester Punkt, Name aus «orte» der Pose, Hände, Füsse oder Gelenk mit Versatz
  const punktVon = (p) => {
    if (Array.isArray(p)) return vek(p);
    // Punkt zwischen den Händen und einem festen Ort, zum Beispiel wo ein Seil am Kabel hängt
    if (p.zu) { const h = beideHaende().ort; return h.add(vek(p.zu).sub(h).setLength(p.abstand)); }
    // Punkt am Brustkorb oder am Becken, gemessen von der Hüfte aus
    const HUEFTE = [0, ruhe['upperleg01.L'].y, ruhe['upperleg01.L'].z];
    if (p.brust) return knochen.brust.localToWorld(vek(p.brust).add(vek(HUEFTE)).sub(ruhe.brust));
    if (p.rumpf) return wurzel.localToWorld(vek(p.rumpf).add(vek(HUEFTE)).sub(ruhe.root));
    if (jetzt.orte?.[p]) return vek(jetzt.orte[p]);
    if (p === 'haende') return beideHaende().ort;
    const [name, seite] = [p.slice(0, -1), p.at(-1)];
    const t = bewegung.seiten.find((x) => x.n === seite);
    if (name === 'hand') return griffVon(t).ort;
    if (name === 'fuss') return bewegung.ort(t.r('toe')).setY(0.012);
    return bewegung.ort(t.r({ zehen: 'toe', knoechel: 'foot', knie: 'lowerleg01', ellbogen: 'lowerarm01', huefte: 'upperleg01' }[name]));
  };
  const zwischenHaenden = (h) => { const [l, r] = bewegung.seiten.map((t) => griffVon(t).ort); h.position.copy(l).add(r).multiplyScalar(0.5); h.quaternion.setFromUnitVectors(RECHTS, l.sub(r).normalize()); };
  // Achse x bleibt waagrecht, «oben» bestimmt die Drehung darum
  const richteAus = (g, oben) => g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(RECHTS, oben, RECHTS.clone().cross(oben)));
  // Fest mit dem Becken verbunden, Ort von der Hüfte aus
  const amBecken = (h, position) => {
    h.position.copy(ruhe.root).add(vek(position)).sub(ruhe.root);
    wurzel.add(h);
    return h;
  };
  const inSzene = (g, fuehre) => { szene.add(g); g.userData.fuehre = fuehre; return g; };

  // Feste Geräte stehen im Raum. Alles, was gehalten wird, folgt bei jedem Bild den Händen.
  const BAU = {
    bank: (g) => inSzene(baueBank(g)),
    matte: (g) => inSzene(baueMatte(g)),
    staender: (g) => inSzene(baueStaender(g)),
    klimmzugstange: (g) => inSzene(baueKlimmzugstange(g)),
    dipstaender: (g) => inSzene(baueDipstaender(g)),
    pfosten: (g) => inSzene(bauePfosten(g)),
    langhantel: (g) => { const h = baueLanghantel(g); return inSzene(h, () => (g.ort ? h.position.copy(punktVon(g.ort)) : zwischenHaenden(h))); },
    sz: (g) => { const h = baueSzStange(g); return inSzene(h, () => { const b = beideHaende(); h.position.copy(b.ort); richteAus(h, b.flaeche); }); },
    kettlebell: (g) => { const h = baueKettlebell(g); return inSzene(h, () => { const b = beideHaende(); h.position.copy(b.ort); richteAus(h, b.finger.negate()); }); },
    scheibe: (g) => {
      const h = baueScheibe(g.radius);
      return inSzene(h, () => {
        const b = beideHaende();
        h.position.copy(b.ort);
        const quer = griffVon(bewegung.seiten[0]).ort.sub(griffVon(bewegung.seiten[1]).ort).normalize();
        const oben = b.finger.clone().addScaledVector(quer, -b.finger.dot(quer)).normalize();
        h.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(quer, oben, quer.clone().cross(oben)));
      });
    },
    // Je eine Scheibe, mit den Fingern am Rand gehalten
    scheiben: () => bewegung.seiten.map((t) => { const h = baueScheibe(0.14); return inSzene(h, () => { const x = griffVon(t); h.position.copy(x.ort).addScaledVector(x.finger, 0.12); h.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), x.flaeche); }); }),
    'scheibe-am-kopf': (g) => { const h = baueScheibe(g.radius); h.position.copy(ruhe.root).add(vek(g.position)).sub(ruhe.head); h.rotation.x = Math.PI / 2; knochen.head.add(h); return h; },
    'scheibe-haengt': () => { const h = baueScheibe(0.15); h.rotation.x = Math.PI / 2; const s = [-1, 1].map((v) => { const b = baueBandstueck('gurt'); b.spanne(vek([v * 0.12, 0.06, 0.05]), vek([0, -0.36, 0.14])); return amBecken(b, b.position.toArray()); }); return [amBecken(h, [0, -0.5, 0.14]), ...s]; },
    'stange-in-den-ellbogen': () => { const h = baueLanghantel(); return inSzene(h, () => { const [l, r] = bewegung.seiten.map((t) => bewegung.ort(t.r('lowerarm01')).lerp(bewegung.ort(t.r('wrist')), 0.18)); h.position.copy(l).add(r).multiplyScalar(0.5); h.position.y += 0.06; h.position.z += 0.02; }); },
    'langhantel-laengs': () => { const h = baueLanghantel(); h.rotation.y = Math.PI / 2; return inSzene(h, () => h.position.copy(griffVon(bewegung.seiten[1]).ort)); },
    'stange-im-winkel': (g) => { const h = baueStangeImWinkel(g); return inSzene(h, () => { h.position.copy(vek(g.fuss)); h.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), punktVon(g.ort ?? 'haende').sub(h.position).normalize()); }); },
    // Eine Kurzhantel in beiden Händen am Griff, quer
    'hantel-quer': () => { const h = baueKurzhantel(0.32); return inSzene(h, () => { h.position.copy(beideHaende().ort); h.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), RECHTS); }); },
    'kettlebell-am-becken': (g) => { const h = amBecken(baueKettlebell(g), g.position); h.rotation.x = ((g.kipp ?? 0) * Math.PI) / 180; return h; },
    'hantel-am-becken': (g) => { const h = amBecken(baueKurzhantel(g.laenge, g.radius), g.position); if (g.quer) h.rotation.z = Math.PI / 2; return h; },
    // Der obere Kopf liegt auf den Handflächen, der Griff hängt zwischen den Händen
    'hantel-in-beiden-haenden': (g) => {
      const h = baueKurzhantel(g.laenge ?? 0.27, g.radius ?? 0.06);
      return inSzene(h, () => {
        const [l, r] = bewegung.seiten.map(griffVon);
        const achse = l.flaeche.clone().add(r.flaeche).setX(0).normalize();
        const ort = (x) => x.ort.addScaledVector(x.finger, -0.003).addScaledVector(x.flaeche, -0.002);
        h.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), achse);
        h.position.copy(ort(l)).add(ort(r)).multiplyScalar(0.5).addScaledVector(achse, -0.055);
      });
    },
    // Trainingsband zwischen Händen, Füssen oder festen Punkten [x, y, z]
    band: (g) => g.stuecke.map(([von, bis]) => {
      const b = baueBandstueck(g.art);
      return inSzene(b, () => b.spanne(punktVon(von), punktVon(bis)));
    }),
    // Kurzes Band um beide Beine: an 'knie', 'knoechel' oder 'zehen'
    schlaufe: (g) => {
      const [vor, anteil, dick] = { knie: ['huefte', 0.2, 0.075], knoechel: ['knie', 0.12, 0.045], zehen: ['knoechel', 0.4, 0.045] }[g.an];
      const punkte = () => {
        const [l, r] = ['L', 'R'].map((s) => { const p = punktVon(g.an + s); const d = punktVon(vor + s).sub(p); return [p.addScaledVector(d, anteil), d.normalize()]; });
        const quer = l[0].clone().sub(r[0]).normalize();
        const e = (o, s, v) => { const n = o[1].clone().cross(quer).normalize(); return o[0].clone().addScaledVector(quer, s * dick * 0.8).addScaledVector(n, v * dick); };
        return [e(l, 1, 1), e(r, -1, 1), e(r, -1, -1), e(l, 1, -1)];
      };
      return [0, 1, 2, 3].map((i) => { const b = baueBandstueck(); return inSzene(b, () => { const p = punkte(); b.spanne(p[i], p[(i + 1) % 4]); }); });
    },
    ball: (g) => { const h = baueBall(g); return inSzene(h, () => h.position.copy(punktVon(g.ort ?? 'haende'))); },
    rolle: (g) => { const h = baueRolle(g); return inSzene(h, () => h.position.copy(punktVon(g.ort))); },
    box: (g) => inSzene(baueBox(g)),
    stuhl: (g) => inSzene(baueStuhl(g)),
    wand: (g) => inSzene(baueWand(g)),
    stab: (g) => { const h = baueStab(g); return inSzene(h, () => zwischenHaenden(h)); },
    kabelturm: (g) => inSzene(baueKabelturm(g)),
    pult: (g) => inSzene(bauePult(g)),
    sitz: (g) => inSzene(baueSitz(g)),
    saeule: (g) => inSzene(baueSaeule(g)),
    huetchen: (g) => inSzene(baueHuetchen(g)),
    // Hängt am Brustkorb
    rucksack: () => { const h = baueRucksack(); h.position.copy(ruhe.root).add(vek([0, 0.32, -0.17])).sub(ruhe.brust); knochen.brust.add(h); return h; },
    laufband: () => inSzene(baueLaufband()),
    velo: (g) => inSzene(baueVelo(g)),
    // Teile einer Maschine, die einem Körperteil auf beiden Seiten folgen
    walze: (g) => {
      const h = baueWalze(g);
      const ort = () => punktVon(`${g.an}${g.seite ?? 'L'}`).add(punktVon(`${g.an}${g.seite ?? 'R'}`)).multiplyScalar(0.5).add(vek([0, ...(jetzt.orte?.versatz ?? g.versatz ?? [0, 0])]));
      const teile = [inSzene(h, () => h.position.copy(ort()))];
      // Hebelarm von der Walze zum Drehpunkt neben dem Knie
      if (g.drehpunkt) { const b = baueBandstueck('stange'); teile.push(inSzene(b, () => { const o = ort(); b.spanne(o.setX(o.x + (g.breite ?? 0.4) / 2 + 0.01), vek(g.drehpunkt)); })); }
      return teile;
    },
    polster: (g) => inSzene(bauePolster(g)),
    // Polster, das mit dem Rücken mitfährt, und Polster auf den Schultern
    'polster-am-ruecken': (g) => amBecken(bauePolster({ laenge: 0.75, winkel: 90 }), g.position ?? [0, 0.28, -0.17]),
    schulterpolster: () => [-1, 1].map((s) => { const h = baueWalze({ breite: 0.12, radius: 0.045 }); h.position.set(s * 0.12, 0.61, -0.02).add(ruhe.root).sub(ruhe.brust); knochen.brust.add(h); return h; }),
    kniepolster: (g) => bewegung.seiten.map((t) => { const h = bauePolster({ laenge: 0.2, breite: 0.1 }); h.rotation.z = Math.PI / 2; return inSzene(h, () => h.position.copy(punktVon(`knie${t.n}`)).add(vek([t.s * (g.innen ? -0.1 : 0.1), 0, 0]))); }),
    trapbar: () => { const h = baueTrapBar(); return inSzene(h, () => zwischenHaenden(h)); },
    platte: (g) => { const h = bauePlatte(g); return inSzene(h, () => h.position.copy(punktVon('zehenL')).add(punktVon('zehenR')).multiplyScalar(0.5).add(vek([0, ...(g.versatz ?? [0, 0])]))); },
    // Kettlebell in einer Hand. «kugel» in der Pose: 0 hängt sie, etwa 105 liegt sie aussen am Unterarm
    kettlebells: (g) => bewegung.seiten.filter((t) => !g.seite || g.seite === t.n).map((t) => {
      const h = baueKettlebell({ radius: 0.09, ...g });
      return inSzene(h, () => {
        const { ort, finger, flaeche } = griffVon(t);
        const w = ((jetzt[`kugel${t.n}`] ?? jetzt.kugel ?? 0) * Math.PI) / 180;
        const zurKugel = finger.clone().multiplyScalar(Math.cos(w)).addScaledVector(flaeche, -Math.sin(w));
        const oben = zurKugel.negate();
        const achse = finger.clone().cross(flaeche).normalize();
        h.position.copy(ort);
        h.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(achse, oben, achse.clone().cross(oben)));
      });
    }),
    // Handgriffe am Kabel oder an Schlingen
    griffe: (g) => bewegung.seiten.filter((t) => !g.seite || g.seite === t.n).map((t) => {
      const h = baueStab({ laenge: 0.13, radius: 0.015, holzig: false });
      h.position.copy(t.handRichtung).multiplyScalar(FAUST.laengs).addScaledVector(t.flaeche, FAUST.tief);
      h.quaternion.setFromUnitVectors(RECHTS, t.fingerAchse);
      knochen[t.r('wrist')].add(h);
      return h;
    }),
    kurzhanteln: (g) => bewegung.seiten.filter((t) => !g.seite || g.seite === t.n).map((t) => {
      const h = baueKurzhantel(g.laenge, g.radius);
      h.position.copy(t.handRichtung).multiplyScalar(FAUST.laengs).addScaledVector(t.flaeche, FAUST.tief);
      h.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), t.fingerAchse);
      knochen[t.r('wrist')].add(h);
      return h;
    }),
  };
  BAU.kurzhantel = BAU.kurzhanteln;
  let geraete = [];
  const stelleBereit = (liste = []) => {
    for (const g of geraete) {
      g.removeFromParent();
      g.traverse((o) => o.geometry?.dispose());
    }
    geraete = liste.flatMap((g) => BAU[g.typ](g));
  };
  const fuehreGeraete = () => { for (const g of geraete) g.userData.fuehre?.(); };

  // Ablauf
  let plan;
  let posen;
  let dauer = 1;
  let zeit = 0;
  let phasenIndex = -1;
  const poseBei = (sekunden) => {
    let rest = sekunden % dauer;
    let i = 0;
    while (rest >= plan.phasen[i].sekunden && i < plan.phasen.length - 1) rest -= plan.phasen[i++].sekunden;
    if (i !== phasenIndex) {
      phasenIndex = i;
      beiPhase(plan.phasen[i].text);
    }
    return mische(posen[i], posen[i + 1], (TAKT[plan.phasen[i].takt] ?? weich)(Math.min(1, rest / plan.phasen[i].sekunden)));
  };

  // Drehen mit dem Finger, der Maus oder den Pfeiltasten
  const leinwand = renderer.domElement;
  buehne.prepend(leinwand);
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
  leinwand.addEventListener('keydown', (e) => {
    const schritt = { ArrowLeft: [-0.15, 0], ArrowRight: [0.15, 0], ArrowUp: [0, 0.1], ArrowDown: [0, -0.1] }[e.key];
    if (!schritt) return;
    e.preventDefault();
    drehung += schritt[0];
    kipp = begrenze(kipp + schritt[1]);
    neuZeichnen = true;
  });

  let abstand = 5;
  const ziel = new T.Vector3(0, 0.86, 0);
  let bildmitte = 0.86;
  let hoehe = 2;
  let breite = 1.15;
  // Bildausschnitt so wählen, dass die ganze Bewegung aus jeder Richtung Platz hat
  const messeAusschnitt = () => {
    const kasten = [Infinity, -Infinity, Infinity, -Infinity, Infinity, -Infinity];
    for (const p of posen) {
      bewegung.setzePose(p);
      for (const o of bewegung.umfang()) {
        [o.x, o.y, o.z].forEach((w, i) => { kasten[2 * i] = Math.min(kasten[2 * i], w); kasten[2 * i + 1] = Math.max(kasten[2 * i + 1], w); });
      }
    }
    for (const g of plan.geraete ?? []) if (g.typ === 'pfosten' || g.typ === 'kabelturm') { kasten[0] = Math.min(kasten[0], g.ort[0]); kasten[1] = Math.max(kasten[1], g.ort[0]); kasten[3] = Math.max(kasten[3], g.ort[1] - 0.12); kasten[4] = Math.min(kasten[4], g.ort[2]); kasten[5] = Math.max(kasten[5], g.ort[2]); }
    const [x0, x1, , y1, z0, z1] = kasten;
    ziel.set((x0 + x1) / 2, 0, (z0 + z1) / 2);
    const scheiben = plan.geraete?.some((g) => (g.typ === 'langhantel' && !g.kurz) || g.typ === 'trapbar');
    hoehe = Math.max(1.15, y1 + (scheiben ? (y1 > 1.8 ? 0.7 : 0.46) : 0.36));
    // Die Langhantel ist breiter als der Mensch
    breite = Math.max(scheiben ? 2.3 : plan.geraete?.some((g) => g.typ === 'sz') ? 1.75 : 1.1, Math.hypot((x1 - x0) / 2, (z1 - z0) / 2) * 2 + (scheiben ? 0.75 : 0.35));
  };
  const passeGroesseAn = () => {
    const { clientWidth: b, clientHeight: h } = buehne;
    if (!b || !h) return;
    renderer.setSize(b, h);
    kamera.aspect = b / h;
    kamera.updateProjectionMatrix();
    const halb = Math.tan((kamera.fov * Math.PI) / 360);
    // Die Figur füllt den Platz unter dem Titel, der Titel bleibt frei.
    const titel = (buehne.querySelector('header')?.getBoundingClientRect().bottom ?? buehne.getBoundingClientRect().top) - buehne.getBoundingClientRect().top;
    const frei = Math.max(h * 0.5, h - titel);
    const meterHoch = Math.max((hoehe * h) / frei, breite / kamera.aspect);
    abstand = meterHoch / 2 / halb;
    // Hohe Übungen füllen den freien Platz, flache liegen in dessen Mitte
    bildmitte = hoehe / 2 - 0.11 + ((h - frei) / 2) * (meterHoch / h);
    neuZeichnen = true;
  };
  const groesse = new ResizeObserver(passeGroesseAn);
  groesse.observe(buehne);

  const zeichneAus = (dreh, neig, licht = 1) => {
    kamera.position.set(Math.sin(dreh) * Math.cos(neig), Math.sin(neig), Math.cos(dreh) * Math.cos(neig)).multiplyScalar(abstand).add(ziel);
    kamera.lookAt(ziel);
    sonne.position.set(ziel.x + 2 * licht, 4.2, ziel.z + 2.8 * licht);
    sonne.target.position.set(ziel.x, 0.3, ziel.z);
    sonne.target.updateMatrixWorld();
    renderer.render(szene, kamera);
  };

  // Nur zeichnen, wenn sichtbar und nötig. Das schont den Akku.
  let laeuft = true;
  let tempo = 1;
  let sichtbar = true;
  let letzte = 0;
  const sicht = new IntersectionObserver((e) => { sichtbar = e.at(-1).isIntersecting; if (sichtbar) neuZeichnen = true; });
  sicht.observe(buehne);
  passeGroesseAn();

  renderer.setAnimationLoop((ms) => {
    const schritt = Math.min(0.1, (ms - letzte) / 1000);
    letzte = ms;
    if (!sichtbar || !plan) return;
    if (!finger && Math.abs(schwung) > 0.0005) {
      drehung += schwung;
      schwung *= 0.92;
      neuZeichnen = true;
    }
    if (laeuft && !steht) zeit += schritt * tempo;
    if ((!laeuft || steht) && !neuZeichnen) return;
    neuZeichnen = false;
    jetzt = poseBei(zeit);
    bewegung.setzePose(jetzt);
    fuehreGeraete();
    ziel.y = bildmitte;
    zeichneAus(drehung, kipp);
  });

  let gezeigt = null; // Übung, die gerade läuft
  const setzePlan = (neu) => {
    plan = neu;
    posen = posenVon(plan);
  };
  const werkzeug = {
    // Die Figur in einen anderen Bereich der App umziehen
    setzeBuehne(neu, phase = () => {}) {
      beiPhase = phase;
      if (neu === buehne) return;
      groesse.unobserve(buehne);
      sicht.unobserve(buehne);
      buehne = neu;
      buehne.prepend(leinwand);
      groesse.observe(buehne);
      sicht.observe(buehne);
    },
    // Ruhig stehend, ohne Gerät. staerken: { brust: 'stark', … }
    zeigeMuskeln(neueStaerken, winkelGrad = 0) {
      const schonDa = steht;
      steht = true;
      staerken = neueStaerken;
      gezeigt = null;
      faerbe();
      if (!schonDa) {
        setzePlan(STAND);
        dauer = 1;
        zeit = 0;
        phasenIndex = -1;
        schwung = 0;
        kipp = 0.05;
        drehung = (winkelGrad * Math.PI) / 180;
        bewegung.setzeGriff('locker');
        stelleBereit();
        messeAusschnitt();
        leinwand.setAttribute('aria-label', '3D-Figur zeigt die beanspruchten Muskeln. Mit Finger oder Pfeiltasten drehen.');
      }
      passeGroesseAn();
    },
    // Standbilder der stehenden Figur für Übersichten. ziele: [{ leinwand, winkel }], alle gleich gross, Seitenverhältnis 2 zu 5
    fotografiere(neueStaerken, ziele) {
      const vorher = { steht, staerken, alleMuskeln };
      const blick = [zeit, drehung, kipp];
      alleMuskeln = false;
      staerken = neueStaerken;
      faerbe();
      if (!steht) {
        bewegung.setzeGriff('locker');
        stelleBereit();
      }
      bewegung.setzePose(posenVon(STAND)[0]);
      const verhaeltnis = renderer.getPixelRatio();
      const [b, h] = [ziele[0].leinwand.width, ziele[0].leinwand.height];
      renderer.setPixelRatio(1);
      renderer.setSize(b, h, false);
      kamera.aspect = b / h;
      kamera.updateProjectionMatrix();
      abstand = FOTO_HOEHE / 2 / Math.tan((kamera.fov * Math.PI) / 360);
      ziel.set(0, FOTO_HOEHE / 2 - 0.03, 0);
      boden.visible = false;
      for (const { leinwand: bild, winkel } of ziele) {
        zeichneAus((winkel * Math.PI) / 180, 0.02, winkel === 180 ? -1 : 1); // Das Licht kommt immer von vorne
        const stift = bild.getContext('2d');
        stift.clearRect(0, 0, b, h);
        stift.drawImage(leinwand, 0, 0);
      }
      boden.visible = true;
      renderer.setPixelRatio(verhaeltnis);
      ({ staerken, alleMuskeln } = vorher);
      if (vorher.steht) {
        faerbe();
        messeAusschnitt();
        passeGroesseAn();
      } else if (gezeigt) {
        werkzeug.zeigeUebung(gezeigt);
        [zeit, drehung, kipp] = blick;
      }
    },
    dreheZu(winkelGrad) { drehung = (winkelGrad * Math.PI) / 180; schwung = 0; neuZeichnen = true; },
    zeigeUebung(uebung) {
      steht = false;
      gezeigt = uebung;
      setzePlan(uebung.animation);
      dauer = plan.phasen.reduce((summe, p) => summe + p.sekunden, 0);
      zeit = 0;
      phasenIndex = -1;
      schwung = 0;
      drehung = ((plan.blickwinkel ?? 45) * Math.PI) / 180;
      kipp = 0.12;
      staerken = belastung(uebung);
      faerbe();
      bewegung.setzeGriff(plan.griff ?? 'locker');
      stelleBereit(plan.geraete);
      messeAusschnitt();
      passeGroesseAn();
      leinwand.setAttribute('aria-label', `3D-Figur zeigt: ${uebung.nameImProtokoll}. Mit Finger oder Pfeiltasten drehen.`);
    },
    // Für Tests und Vorschaubilder: eine bestimmte Stelle der Bewegung zeigen
    zeigeStelle(sekunden, winkelGrad) {
      zeit = sekunden;
      if (winkelGrad !== undefined) drehung = (winkelGrad * Math.PI) / 180;
      neuZeichnen = true;
    },
    setzeLaeuft(wert) { laeuft = wert; neuZeichnen = true; },
    setzeTempo(wert) { tempo = wert; },
    setzeAlleMuskeln(wert) { alleMuskeln = wert; faerbe(); },
  };
  return werkzeug;
}

// Kein eigener Hintergrund: Dahinter scheint die Farbe der Seite durch, hell oder dunkel. Der Boden zeigt nur den Schatten.
function baueStudio(szene) {
  // Die verkleinerte Three.js-Datei gibt das Schattenmaterial nicht direkt heraus, der Zeichner kennt es aber
  const schatten = Object.assign(new T.MeshStandardMaterial({ color: 0x000000, transparent: true, opacity: 0.13 }), { type: 'ShadowMaterial', isShadowMaterial: true, isMeshStandardMaterial: false });
  const boden = new T.Mesh(new T.CircleGeometry(14, 48), schatten);
  boden.rotation.x = -Math.PI / 2;
  boden.receiveShadow = true;
  szene.add(boden);
  return boden;
}
