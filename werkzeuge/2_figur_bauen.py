"""Schritt 2: macht aus dem Zwischenstand von Schritt 1 die bewegliche Muskelfigur.
Aufruf: python -I 2_figur_bauen.py zwischenstand ziel-ordner   (braucht numpy)"""
import json, re, sys
from pathlib import Path
import numpy as np

quelle, ziel = sys.argv[1], Path(sys.argv[2])
MASSSTAB = 1.06
teile = json.load(open(quelle + '.json', encoding='utf-8'))
P = np.fromfile(quelle + '.p.bin', 'f4').reshape(-1, 3).astype('f8') * MASSSTAB
F = np.fromfile(quelle + '.f.bin', 'u1').reshape(-1, 3).astype('f8')
I = np.fromfile(quelle + '.i.bin', 'u4').astype('i8')
for t in teile:
    a, n = t['punkte']; t['p'] = P[a:a + n]; t['f'] = F[a:a + n]
    s, m = t['index']; t['i'] = (I[s:s + m] - a).reshape(-1, 3)
    t['s'] = {'left': 'L', 'right': 'R'}.get(t['seite'])
    if not t['s']:
        g = re.search(r'\b(left|right)\b', t['name'], re.I)
        t['s'] = {'left': 'L', 'right': 'R'}[g[1].lower()] if g else None
    t['k'] = re.sub(r'\s+', ' ', re.sub(r'\b(left|right)\b', '', t['name'], flags=re.I)).strip().lower()

# --- Muskelgruppen: Name -> Farbe (sRGB). Die erste passende Regel gilt.
FARBEN = {
    'knochen': '#e9dfc6', 'auge': '#f3f1ec', 'iris': '#33241b', 'natur': '#a08a80', 'sehne': '#eadfd0',
    'brust': '#f08c1e', 'schultern': '#dc2f27', 'bizeps': '#8e55c7', 'trizeps': '#63a92b', 'unterarme': '#2c9fe0',
    'trapez': '#f08c1e', 'latissimus': '#8e55c7', 'bauch': '#dc2f27', 'schraege': '#2b5bd7', 'ruecken_unten': '#dc2f27',
    'gesaess': '#63a92b', 'quadrizeps': '#8e55c7', 'adduktoren': '#f08c1e', 'beinbeuger': '#2c8fe0',
    'waden': '#63a92b', 'schienbein': '#dc2f27',
}
GRUPPEN = list(FARBEN)
REGELN = [(re.compile(r), g, z) for r, g, z in [
    (r'hallucis brevis|abductor hallucis|adductor hallucis|foot|flexor digitorum brevis', 'natur', 'fuss'),
    (r'hand|abductor pollicis brevis|flexor pollicis brevis|opponens|adductor pollicis|retinaculum', 'natur', 'hand'),
    (r'pectoralis', 'brust', 'schulter'),
    (r'deltoid|infraspinatus|supraspinatus|teres minor|subscapularis', 'schultern', 'schulter'),
    (r'latissimus|teres major', 'latissimus', 'schulter'),
    (r'trapezius|rhomboid|levator scapulae', 'trapez', 'hals'),
    (r'biceps brachii|brachialis|coracobrachialis', 'bizeps', 'arm'),
    (r'triceps brachii|anconeus', 'trizeps', 'arm'),
    (r'carpi|pollicis longus|pollicis brevis|palmaris|pronator|supinator|brachioradialis|digitorum (superficialis|profundus)|^extensor digitorum$|digiti minimi|indicis', 'unterarme', 'arm'),
    (r'rectus abdominis', 'bauch', 'rumpf'), (r'linea alba', 'sehne', 'rumpf'),
    (r'external oblique|serratus anterior', 'schraege', 'rumpf'), (r'thoracolumbar', 'ruecken_unten', 'rumpf'),
    (r'intercostal', 'natur', 'rumpf'),
    (r'gluteus|piriformis|quadratus femoris|obturator|gemellus', 'gesaess', 'bein'),
    (r'rectus femoris|vastus|sartorius', 'quadrizeps', 'bein'),
    (r'adductor|gracilis|pectineus|tensor fasciae', 'adduktoren', 'bein'), (r'iliotibial', 'sehne', 'bein'),
    (r'biceps femoris|semimem|semitend', 'beinbeuger', 'bein'),
    (r'tibialis anterior|extensor (digitorum|hallucis) longus|fibularis tertius', 'schienbein', 'unterbein'),
    (r'gastrocnemius|soleus|calcaneal|plantaris|popliteus|tibialis posterior|fibularis|flexor (digitorum|hallucis) longus', 'waden', 'unterbein'),
    (r'.', 'natur', 'hals'),
]]

weich = lambda t: (lambda x: x * x * (3 - 2 * x))(np.clip(t, 0, 1))
def glaetten(w, i, runden):
    k = np.vstack([i[:, [0, 1]], i[:, [1, 2]], i[:, [2, 0]]]); k = np.vstack([k, k[:, ::-1]])
    n = np.bincount(k[:, 0], minlength=len(w)).clip(1)[:, None]
    for _ in range(runden):
        s = np.zeros_like(w); np.add.at(s, k[:, 0], w[k[:, 1]]); w = .4 * w + .6 * s / n
    return w

# --- Knochen den Gelenken zuordnen
ZAHL = {'index': 2, 'middle': 3, 'ring': 4, 'little': 5}
def gelenk(t):
    k, s = t['k'], t['s']
    if m := re.match(r'(proximal|middle|distal) phalanx of (index|middle|ring|little) finger', k):
        return f"finger{ZAHL[m[2]]}-{['proximal', 'middle', 'distal'].index(m[1]) + 1}.{s}"
    if 'thumb' in k: return f"finger1-{2 if 'proximal' in k else 3}.{s}"
    if k == 'first metacarpal bone': return f'finger1-1.{s}'
    if re.search(r'metacarpal|capitate|hamate|lunate|pisiform|scaphoid|trapez|triquetr', k): return f'wrist.{s}'
    if re.search(r'phalanx.*toe', k): return f'toe.{s}'
    if re.search(r'toe|metatars|calcaneus|cuboid|cuneiform|talus|navicular', k): return f'foot.{s}'
    if k in ('radius', 'ulna'): return f'lowerarm01.{s}'
    if k == 'humerus': return f'upperarm01.{s}'
    if k == 'femur': return f'upperleg01.{s}'
    if k == 'patella': return f'halbKnie.{s}'
    if k in ('tibia', 'fibula'): return f'lowerleg01.{s}'
    if re.search(r'(seventh|sixth) cervical', k): return 'neck01'
    if re.search(r'(fifth|fourth) cervical', k): return 'neck02'
    if re.search(r'third cervical|^axis|^atlas|disk of axis', k): return 'neck03'
    return 'head' if t['p'][:, 1].mean() > 1.5 * MASSSTAB else 'root'

je = {}
for t in teile:
    if t['schicht'] == 'skeleton':
        t['g'] = gelenk(t); je[t['name'].lower()] = t['p']
b = lambda n: je[n.lower()]
def oben(p, h): return p[p[:, 1] > p[:, 1].max() - h]
def unten(p, h): return p[p[:, 1] < p[:, 1].min() + h]
mitte = lambda p: (p.min(0) + p.max(0)) / 2

# --- Gelenkpunkte an der linken Seite messen und spiegeln
M = MASSSTAB
fem, hum = b('Left femur'), b('Left humerus')
kopf = oben(fem, .06 * M); kopf = kopf[kopf[:, 0] < kopf[:, 0].min() + .042 * M]
okopf = oben(hum, .045 * M)
L = {'halbHuefte': mitte(kopf), 'upperleg01': mitte(kopf)}
L['halbKnie'] = L['lowerleg01'] = mitte(unten(fem, .035 * M))
L['foot'] = mitte(oben(b('Left talus'), .018 * M))
mfk = b('Left second metatarsal bone'); L['toe'] = mfk[mfk[:, 2] > mfk[:, 2].max() - .01].mean(0)
L['halbSchulter'] = L['upperarm01'] = mitte(okopf)
ell = mitte(unten(hum, .022 * M))
L['halbEllbogen'] = L['lowerarm01'] = ell
L['wrist'] = mitte(np.vstack([oben(b('Left capitate'), .008), b('Left lunate')]))
L['lowerarm02'] = (ell + L['wrist']) / 2
for f, n in ZAHL.items():
    for g, w in enumerate(('Proximal', 'Middle', 'Distal'), 1):
        L[f'finger{n}-{g}'] = oben(b(f'{w} phalanx of left {f} finger'), .008).mean(0)
L['finger1-1'] = oben(b('Left first metacarpal bone'), .01).mean(0)
L['finger1-2'] = oben(b('Proximal phalanx of left thumb'), .008).mean(0)
L['finger1-3'] = oben(b('Distal phalanx of left thumb'), .008).mean(0)
ELTERN = {'halbHuefte': 'root', 'upperleg01': 'root', 'halbKnie': 'upperleg01', 'lowerleg01': 'upperleg01', 'foot': 'lowerleg01', 'toe': 'foot',
          'halbSchulter': 'brust', 'upperarm01': 'brust', 'halbEllbogen': 'upperarm01', 'lowerarm01': 'upperarm01',
          'lowerarm02': 'lowerarm01', 'wrist': 'lowerarm02'}
for n in range(1, 6):
    for g in (1, 2, 3): ELTERN[f'finger{n}-{g}'] = 'wrist' if g == 1 else f'finger{n}-{g - 1}'
O = {'root': np.array([0, L['upperleg01'][1], L['upperleg01'][2]])}
knochen = [('root', None)]
def wirbel(n): p = mitte(b(n)); return np.array([0, p[1], p[2]])
for n, e, w in [('lende', 'root', 'Third lumbar vertebra'), ('brust', 'lende', 'Eleventh thoracic vertebra'), ('neck01', 'brust', 'Seventh cervical vertebra'), ('neck02', 'neck01', 'Fifth cervical vertebra'),
                ('neck03', 'neck02', 'Third cervical vertebra'), ('head', 'neck03', 'Atlas')]:
    O[n] = wirbel(w); knochen.append((n, e))
for s, v in (('L', 1), ('R', -1)):
    for n, e in ELTERN.items():
        O[f'{n}.{s}'] = L[n] * [v, 1, 1]; knochen.append((f'{n}.{s}', e if e in ('root', 'brust') else f'{e}.{s}'))
zehe = L['toe'] - L['foot']; FUSS = round(float(np.arctan2(zehe[0], zehe[2])), 4)
NR = {n: i for i, (n, _) in enumerate(knochen)}
print({k: v.round(3).tolist() for k, v in L.items() if 'finger' not in k})

# --- Gewichte: Ein Muskel folgt den Knochen, an denen er liegt. Halbgelenke halten das Volumen.
wolken = {}
for t in teile:
    if t['schicht'] == 'skeleton': wolken.setdefault(t['g'], []).append(t['p'])
wolken = {k: np.vstack(v) for k, v in wolken.items()}
rng = np.random.default_rng(1)
wolken = {k: v[rng.permutation(len(v))[:3500]] for k, v in wolken.items()}
def abstand(p, q):
    aus = np.empty(len(p))
    for a in range(0, len(p), 800):
        d = ((p[a:a + 800, None] - q[None]) ** 2).sum(-1); aus[a:a + 800] = np.sqrt(d.min(1))
    return aus
KETTE = {
    'rumpf': ['root'], 'hals': ['root', 'neck01', 'neck02', 'neck03', 'head'], 'schulter': ['root', 'upperarm01'],
    'arm': ['root', 'upperarm01', 'lowerarm01', 'wrist'], 'bein': ['root', 'upperleg01', 'lowerleg01'],
    'unterbein': ['upperleg01', 'lowerleg01', 'foot'], 'fuss': ['foot'],
    'hand': ['wrist'] + [f'finger{n}-{g}' for n in range(1, 6) for g in (1, 2)],
}
def unterarm_teilen(p, s, w, G):
    a, e = O[f'lowerarm01.{s}'], O[f'wrist.{s}']; ax = e - a
    t = weich(((p - a) @ ax / (ax @ ax) - .1) / .85)
    G[:, NR[f'lowerarm02.{s}']] += w * t; G[:, NR[f'lowerarm01.{s}']] += w * (1 - t)
def gewichte(t):
    p, s = t['p'], t['s']; G = np.zeros((len(p), len(knochen)))
    if t['schicht'] == 'skeleton':
        if t['g'].startswith('lowerarm01'): unterarm_teilen(p, s, np.ones(len(p)), G)
        else: G[:, NR[t['g']]] = 1
        return G
    kette = KETTE[t['zone']]
    namen = [k if k in NR else f'{k}.{s}' for k in kette]
    if len(namen) == 1: G[:, NR[namen[0]]] = 1; return G
    d = np.stack([abstand(p, wolken[n]) for n in namen], 1)
    w = 1 / (d + .006) ** 3; w /= w.sum(1, keepdims=True)
    w = glaetten(w, t['i'], 25 if len(p) > 250 else 10); w /= w.sum(1, keepdims=True)
    HALB = {('root', 'upperleg01'): 'halbHuefte', ('upperleg01', 'lowerleg01'): 'halbKnie',
            ('root', 'upperarm01'): 'halbSchulter', ('upperarm01', 'lowerarm01'): 'halbEllbogen'}
    for j in range(len(kette) - 1):
        h = HALB.get((kette[j], kette[j + 1]))
        if h:
            m = np.minimum(w[:, j], w[:, j + 1]); G[:, NR[f'{h}.{s}']] += 2 * m
            w[:, j] -= m; w[:, j + 1] -= m
    for j, n in enumerate(namen):
        if n.startswith('lowerarm01'): unterarm_teilen(p, s, w[:, j], G)
        else: G[:, NR[n]] += w[:, j]
    return G

# --- Der gerade Bauchmuskel liegt frei wie auf der Vorlage: Sehnenplatte darüber ausschneiden
def freilegen(t, r):
    x = np.abs(t['p'][:, 0]); y = t['p'][:, 1]; stufen = np.linspace(r[:, 1].min(), r[:, 1].max(), 26)
    rand = np.array([np.abs(r[np.abs(r[:, 1] - h) < .012, 0]).max() for h in stufen])
    drin = (x < np.interp(y, stufen, rand) - .003) & (t['p'][:, 2] > r[:, 2].min() - .01) & (y > stufen[0]) & (y < stufen[-1])
    t['i'] = t['i'][~drin[t['i']].all(1)]
# Delle der Vorlage am vorderen Beckenkamm bis zur Umgebung auffüllen
for t in teile:
    if t['k'] == 'external oblique':
        q = t['p']; nah = np.exp(-(((np.abs(q[:, 0]) - .115) / .028) ** 2 + ((q[:, 1] - 1.05) / .035) ** 2) ** 2) * (q[:, 2] > .02)
        rad = np.hypot(q[:, 0], q[:, 2]); win = np.arctan2(q[:, 0], q[:, 2]); m = np.flatnonzero(nah > .01)
        d = ((win[m, None] - win[None]) * .13) ** 2 + (q[m, 1][:, None] - q[None, :, 1]) ** 2 < .016 ** 2
        huelle = np.where(d, rad[None], 0).max(1); neu = rad.copy(); neu[m] += nah[m] * (huelle - rad[m])
        q[:, [0, 2]] *= (neu / rad)[:, None]; t['f'] = t['f'] * (1 - nah[:, None]) + nah[:, None] * np.array([80, 9, 6])
schraeg = np.vstack([t['p'] for t in teile if t['k'] == 'external oblique'])
for t in teile:
    if t['k'] in ('rectus abdominis', 'linea alba'):
        q = t['p']; d = ((q[:, None, :2] - schraeg[None, :, :2]) ** 2).sum(-1) < .014 ** 2
        davor = np.where(d.any(1), np.where(d, schraeg[None, :, 2], -9).max(1), q[:, 2]) - q[:, 2]
        hub = np.where(davor < .03, np.clip(davor, 0, None), 0)[:, None]
        q[:, 2] += glaetten(np.maximum(hub, glaetten(hub, t['i'], 4)), t['i'], 6)[:, 0] + .003
rectus = np.vstack([t['p'] for t in teile if t['k'] == 'rectus abdominis'])

ACHSEN = {'pectoralis': (1, .25, 0), 'latissimus': (.75, .65, 0), 'gluteus maximus': (.75, -.65, 0), 'transverse part of trapezius': (1, .1, 0),
          'ascending part of trapezius': (.5, .85, 0), 'external oblique': (.6, .75, 0), 'rectus abdominis': (0, 1, 0), 'serratus': (1, .3, 0), 'thoracolumbar': (0, 1, 0)}
# Gewichte am Bein räumlich angleichen, sonst schneiden sich benachbarte Muskeln in der Hocke
def angleichen(gruppe, sigma):
    p = np.vstack([t['p'] for t in gruppe]); G = np.vstack([t['G'] for t in gruppe]); s = G.any(0); H = G[:, s].astype('f4'); neu = np.zeros_like(H); p = p.astype('f4')
    for a in range(0, len(p), 500):
        k = np.exp(-((p[a:a + 500, None] - p[None]) ** 2).sum(-1) / (2 * sigma ** 2)); neu[a:a + 500] = k @ H / k.sum(1, keepdims=True)
    G[:, s] = neu; n = 0
    for t in gruppe: t['G'] = G[n:n + len(t['p'])]; n += len(t['p'])
def nachteilen(t):
    """Rumpf auf Becken, Lende und Brustkorb verteilen, Fuss auf Mittelfuss und Zehen"""
    G, p = t['G'], t['p']; w = G[:, NR['root']].copy(); y = p[:, 1]
    if t.get('zone') not in ('bein', 'unterbein') and w.any():
        a, c = weich((y - 1.0) / .16), weich((y - 1.15) / .18)
        G[:, NR['root']] = w * (1 - a); G[:, NR['lende']] = w * a * (1 - c); G[:, NR['brust']] = w * a * c
    if t.get('zone') == 'arm':  # Sehnen folgen den Fingern
        h = NR[f"wrist.{t['s']}"]; m = np.flatnonzero(G[:, h] > .05); namen = [f"wrist.{t['s']}"] + [f"finger{n}-{g}.{t['s']}" for n in range(1, 6) for g in (1, 2, 3)]
        if len(m):
            d = np.stack([abstand(p[m], wolken[n]) for n in namen], 1); v = 1 / (d + .002) ** 4; v /= v.sum(1, keepdims=True); w = G[m, h].copy(); G[m, h] = 0
            G[np.ix_(m, [NR[n] for n in namen])] += v * w[:, None]
    if t['s'] and t['schicht'] != 'skeleton':
        f = NR[f"foot.{t['s']}"]; w = G[:, f].copy(); m = O[f"toe.{t['s']}"]; ri = m - O[f"foot.{t['s']}"]; ri = ri * [1, 0, 1]; ri /= np.linalg.norm(ri)
        a = weich(((p - m) @ ri + .015) / .03); G[:, f] = w * (1 - a); G[:, NR[f"toe.{t['s']}"]] += w * a
for t in teile:
    if t['schicht'] != 'skeleton': t['gruppe'], t['zone'] = next((gn, z) for m, gn, z in REGELN if m.search(t['k']))
    t['G'] = gewichte(t)
for s in 'LR':
    angleichen([t for t in teile if t.get('zone') in ('bein', 'unterbein') and t['s'] == s], .022)
    
for t in teile: nachteilen(t)

aus = []
for t in teile:
    p = t['p']; r, g, _ = t['f'].T
    if t['schicht'] == 'skeleton':
        t['gruppe'] = 'iris' if 'cornea' in t['k'] else 'auge' if 'sclera' in t['k'] or t['gewebe'] == 'tooth' else 'knochen'
        sehne = np.zeros(len(p)); licht = r / 195
        gr = np.full(len(p), GRUPPEN.index(t['gruppe']))
    else:
        sehne = np.clip((g / np.maximum(r, 1) - .13) / .62, 0, 1)
        licht = r / (90 + sehne * 90)
        gr = np.full(len(p), GRUPPEN.index(t['gruppe']))
        if t['k'] == 'external oblique': freilegen(t, rectus); sehne *= .2
        if t['k'] == 'rectus abdominis': sehne = np.maximum(sehne * .3, .75 * np.exp(-((p[:, 1:2] - [1.125, 1.2, 1.27]) / .006) ** 2).max(1))
        if 'latissimus' in t['k']:
            u = (sehne > .35) & (np.abs(p[:, 0]) < .12) & (p[:, 1] < 1.35); gr[u] = GRUPPEN.index('ruecken_unten'); sehne[u] *= .2
        if 'thoracolumbar' in t['k']: sehne *= .2
    if not len(t['i']): continue
    n = np.zeros_like(p); e = p[t['i']]; fn = np.cross(e[:, 1] - e[:, 0], e[:, 2] - e[:, 0])
    for c in range(3): np.add.at(n, t['i'][:, c], fn)
    n /= np.linalg.norm(n, axis=1, keepdims=True).clip(1e-12)
    ax = next((np.array(a, 'f8') for k, a in ACHSEN.items() if k in t['k']), None)
    flaechig = ax is not None
    if ax is None: ax = np.linalg.svd(p - p.mean(0), full_matrices=False)[2][0]
    elif t['s'] == 'R': ax = ax * [-1, 1, 1]
    ax = ax / np.linalg.norm(ax)
    G = t['G']; idx = np.argsort(-G, 1)[:, :4]; w = np.take_along_axis(G, idx, 1); w /= w.sum(1, keepdims=True)
    w8 = np.round(w * 255).astype(int); w8[:, 0] += 255 - w8.sum(1)
    benutzt = np.zeros(len(p), bool); benutzt[t['i'].ravel()] = True; neu = np.cumsum(benutzt) - 1
    faser = 0 if t['schicht'] == 'skeleton' else 1
    info = np.stack([gr, sehne * 255, np.clip(licht, 0, 1) * 255, np.full(len(p), faser * 255)], 1).round().astype('u1')
    aus.append((p[benutzt], n[benutzt], np.tile([*ax, flaechig], (len(p), 1))[benutzt], info[benutzt], idx[benutzt], w8[benutzt], neu[t['i']]))

# --- Schreiben: Netze mit höchstens 65535 Punkten, damit die Datei klein bleibt
daten = bytearray(); netze = []
def lege(a, typ):
    while len(daten) % 4: daten.append(0)
    a = np.asarray(a).astype('<' + typ); s = len(daten); daten.extend(a.tobytes()); return {'start': s, 'laenge': int(a.size), 'typ': typ}
def netz(block):
    n = np.cumsum([0] + [len(x[0]) for x in block]); st = lambda j: np.vstack([x[j] for x in block]); v4 = lambda a: np.hstack([a, np.zeros((len(a), 1))])
    netze.append({'punkte': int(n[-1]), 'teile': {
        'position': lege(np.round(v4(st(0)) / 2 * 32767), 'i2'), 'normal': lege(np.round(v4(st(1)) * 127), 'i1'), 'faser': lege(np.round(st(2) * 127), 'i1'),
        'info': lege(st(3), 'u1'), 'skinIndex': lege(st(4), 'u1'), 'skinWeight': lege(st(5), 'u1'),
        'index': lege(np.vstack([x[6] + a for x, a in zip(block, n)]), 'u2')}})
block = []; zahl = 0
for x in aus:
    if zahl + len(x[0]) > 65535: netz(block); block = []; zahl = 0
    block.append(x); zahl += len(x[0])
netz(block)
ziel.mkdir(parents=True, exist_ok=True)
json.dump({'quelle': 'Écorché (github.com/Charleeh/ecorche), CC BY-SA 4.0, verändert. Beruht auf BodyParts3D (DBCLS) und Z-Anatomy.',
           'fussWinkel': FUSS, 'gruppen': [{'name': g, 'farbe': f} for g, f in FARBEN.items()],
           'knochen': [{'name': n, 'eltern': NR[e] if e else -1, 'kopf': O[n].round(5).tolist()} for n, e in knochen], 'netze': netze},
          open(ziel / 'figur.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
(ziel / 'figur.bin').write_bytes(daten)
print(len(knochen), 'Gelenke', [n['punkte'] for n in netze], sum(n['teile']['index']['laenge'] for n in netze) // 3, 'Dreiecke', len(daten) // 1024, 'KB')
if '--liste' in sys.argv:
    for g in GRUPPEN: print(g, sorted({t['k'] for t in teile if t.get('gruppe') == g and t['schicht'] != 'skeleton'}))
