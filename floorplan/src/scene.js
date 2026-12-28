import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { furnishWc } from './wc.js';
import { houseFaces } from './house.js';
import { SIZE, ROOMS, DOORS, DOORWAYS, WINDOWS, SLIDING_PANTRY, DOOR_H, WALL_TILES, CISTERN } from './plan.js';

const V = THREE.Vector3;

export function createScene(container, opts) {
  const { wallHeight, elevation, azimuth, labels, names = {}, mirror, interactive, onTap } = opts;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  container.appendChild(renderer.domElement);
  renderer.domElement.style.display = 'block';

  const scene = new THREE.Scene();
  const root = new THREE.Group();           // układ planu: (x, z, y)
  root.position.set(-SIZE.w / 2, 0, -SIZE.d / 2);
  const world = new THREE.Group();
  world.add(root);
  if (mirror) world.scale.x = -1;           // dom w odbiciu lustrzanym
  scene.add(world);

  const cache = new Map();
  const mat = (color, extra = {}) => {
    const key = color + JSON.stringify(extra);
    if (!cache.has(key)) cache.set(key, new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...extra }));
    return cache.get(key);
  };
  const mesh = (geo, material, shadow = true) => {
    const m = new THREE.Mesh(geo, material);
    m.castShadow = m.receiveShadow = shadow;
    root.add(m);
    return m;
  };

  // --- ściany: jedna siatka, kolor w wierzchołkach ---
  {
    const pos = [], nor = [], col = [], c = new THREE.Color();
    for (const { tag, dir, pts } of houseFaces(wallHeight)) {
      const zMax = Math.max(...pts.map(p => p[2]));
      if (tag === 'deck') c.set(dir[2] > 0 ? 0xa9a49b : 0x8c877f);
      else if (dir[2] > 0 && zMax === wallHeight) c.set(0x3d434c);
      else if (zMax === 0 && dir[2] > 0) c.set(0x8f7a63);                  // progi
      else if (zMax <= 0) c.set(0x9a948a);
      else c.set(0xf1eee8);
      const q = [pts[0], pts[3], pts[2], pts[1]];          // odwrócenie nawinięcia do układu three
      for (const i of [0, 1, 2, 0, 2, 3]) {
        pos.push(q[i][0], q[i][2], q[i][1]);
        nor.push(dir[0], dir[2], dir[1]);
        col.push(c.r, c.g, c.b);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }));
  }

  // --- okładziny ścian z płytek ---
  // Wzór 150 x 250 cm: 2 płytki x 10 rzędów; rzędy na wysokości 100-175 cm mają relief "fala".
  const wallTileTexture = o => {
    const k = 7, W = 75 * k, H = 25 * k, cv = document.createElement('canvas'); cv.width = 2 * W; cv.height = 10 * H;
    const g = cv.getContext('2d');
    let seed = 31; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let row = 0; row < 10; row++) for (let c = 0; c < 2; c++) {
      const X = c * W, Y = (9 - row) * H;
      g.save(); g.beginPath(); g.rect(X, Y, W, H); g.clip();
      g.fillStyle = o.base; g.fillRect(X, Y, W, H);
      for (let i = 0; i < 16; i++) {                // chmurki jak na betonie
        g.save(); g.translate(X + rnd() * W, Y + rnd() * H); g.scale(W * (0.08 + rnd() * 0.2), H * (0.15 + rnd() * 0.35));
        const q = g.createRadialGradient(0, 0, 0, 0, 0, 1), rgb = rnd() < 0.5 ? '120,114,108' : '230,227,222';
        q.addColorStop(0, `rgba(${rgb},.16)`); q.addColorStop(1, `rgba(${rgb},0)`);
        g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore();
      }
      if (o.waves === 'all' || (row >= 4 && row < 7)) for (let i = 0; i < 9; i++) {
        const y = Y + (i + 0.5) * H / 9, a = 3 + rnd() * 4, f = rnd() * 6;
        for (const [d, style] of [[0, 'rgba(95,89,83,.28)'], [4, 'rgba(255,253,248,.3)']]) {
          g.beginPath();
          for (let x = 0; x <= W; x += 15) g.lineTo(X + x, y + d + Math.sin(x / 60 + f) * a + Math.sin(x / 23 + f * 2) * 1.5);
          g.strokeStyle = style; g.lineWidth = 3; g.stroke();
        }
      }
      g.restore();
    }
    g.fillStyle = o.joint;
    for (let i = 0; i <= 10; i++) g.fillRect(0, i * H - 2, 2 * W, 4);
    for (let i = 0; i <= 2; i++) g.fillRect(i * W - 2, 0, 4, 10 * H);
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
    return t;
  };
  const wallTileMat = o => new THREE.MeshStandardMaterial({ map: wallTileTexture(o), roughness: 0.45, side: THREE.DoubleSide });
  const lightTiles = wallTileMat({ base: '#dedbd6', joint: '#6f6962' });
  const darkTiles = wallTileMat({ base: '#aba7a2', joint: '#7c7771', waves: 'all' });
  // płaska okładzina na licu ściany; n = strona świata, w którą patrzy lico
  const tiledFace = ({ room, n, at, span: [a, b], joint, door, z: [z0, z1] = [0, wallHeight - 0.2], zJoint = 0 }, material) => {
    const alongX = n === 'n' || n === 's', dir = n === 's' || n === 'e' ? 1 : -1;
    const pts = door
      ? [[door[1], z0], [b, z0], [b, z1], [a, z1], [a, DOOR_H], [door[1], DOOR_H]]
      : [[a, z0], [b, z0], [b, z1], [a, z1]];
    const geo = new THREE.ShapeGeometry(new THREE.Shape(pts.map(([t, z]) => new THREE.Vector2(t, z))));
    const { position: p, uv, normal } = geo.attributes, f = at + dir * 0.4;
    for (let i = 0; i < p.count; i++) {
      const t = p.getX(i), z = p.getY(i);
      uv.setXY(i, (t - joint) / 150, (z - zJoint) / 250);
      if (alongX) { p.setXYZ(i, t, z, f); normal.setXYZ(i, 0, 0, dir); } else { p.setXYZ(i, f, z, t); normal.setXYZ(i, dir, 0, 0); }
    }
    const m = mesh(geo, material, false);
    m.receiveShadow = true;
    m.userData.tap = ['room', room];
  };
  for (const w of WALL_TILES) tiledFace(w, lightTiles);
  {
    const { room, rect: [x0, y0, x1, y1], h } = CISTERN;
    const core = mesh(new THREE.BoxGeometry(x1 - x0, h, y1 - y0), mat(0x9a9691));
    core.position.set((x0 + x1) / 2, h / 2, (y0 + y1) / 2);
    core.userData.tap = ['room', room];
    tiledFace({ room, n: 'w', at: x0, span: [y0, y1], joint: y1 - 75, z: [0, h], zJoint: h }, darkTiles);
    tiledFace({ room, n: 's', at: y1, span: [x0, x1], joint: x0, z: [0, h], zJoint: h }, darkTiles);
    // wierzch: ta sama płytka co front; ściemniona, bo pozioma płaszczyzna łapie więcej światła
    const topMat = darkTiles.clone(); topMat.color.setScalar(0.8);
    const top = new THREE.PlaneGeometry(x1 - x0, y1 - y0).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, h + 0.1, (y0 + y1) / 2);
    for (let i = 0, p = top.attributes.position; i < p.count; i++)
      top.attributes.uv.setXY(i, (p.getZ(i) - (y1 - 75)) / 150, (p.getX(i) - x0 + 3) / 250);
    const shelf = mesh(top, topMat, false);
    shelf.receiveShadow = true;
    shelf.userData.tap = ['room', room];
    const trim = mesh(new THREE.BoxGeometry(1.2, 1.2, y1 - y0), new THREE.MeshStandardMaterial({ color: 0xd8d4cc, roughness: 0.35, metalness: 0.3 }));
    trim.position.set(x0, h, (y0 + y1) / 2);        // listwa narożna na krawędzi półki
  }

  const wc = furnishWc({ root, mat, wallHeight });

  // --- podłogi ---
  // Deski 20 x 120 cm wzdłuż osi północ-południe (taras -> kuchnia). Rzędy przesunięte o 1/3
  // na przemian (0, 1/3, 0, 1/3...), jak na zdjęciach. Panele: wymiar deski przyjęty jak dla gresu.
  const PLANKS = {
    gres:  { seed: 41, tones: ['#a8a29e', '#a19b97', '#aea9a5', '#9b9591', '#a6a19e'], dark: '98,90,85', light: '205,201,197',
             grain: ['#776d66', '#dbd6d0'], knots: 0.25, joint: '#2c2322', jointPx: 6 },
    panel: { seed: 97, tones: ['#c3bbb0', '#bdb5aa', '#c9c1b6', '#b8b0a5', '#c1b9ae'], dark: '118,107,95', light: '226,220,211',
             grain: ['#8b7f72', '#e6e0d6'], knots: 0.55, joint: '#4a4139', jointPx: 4 },
  };
  const PATTERN = 240;                               // bok powtarzalnego wzoru w cm (12 x 2 deski albo 4 x 4 płytki)
  const plankCanvas = o => {
    const N = 2048, k = N / PATTERN, cv = document.createElement('canvas'); cv.width = cv.height = N;
    const g = cv.getContext('2d');
    let seed = o.seed; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const W = 20 * k, L = 120 * k, tones = o.tones;
    const plank = document.createElement('canvas'); plank.width = Math.ceil(W); plank.height = Math.ceil(L);
    const t = plank.getContext('2d');
    for (let c = 0; c < 12; c++) for (let n = 0; n < 2; n++) {
      t.globalAlpha = 1; t.fillStyle = tones[Math.floor(rnd() * tones.length)]; t.fillRect(0, 0, W, L);
      for (let i = 0; i < 9; i++) {               // miękkie, ciemniejsze i jaśniejsze smugi
        const x = rnd() * W, y = rnd() * L, rx = W * (0.08 + rnd() * 0.2), ry = L * (0.12 + rnd() * 0.3);
        t.save(); t.translate(x, y); t.scale(rx, ry);
        const q = t.createRadialGradient(0, 0, 0, 0, 0, 1), dark = rnd() < 0.62;
        q.addColorStop(0, `rgba(${dark ? o.dark : o.light},.22)`); q.addColorStop(1, `rgba(${dark ? o.dark : o.light},0)`);
        t.fillStyle = q; t.fillRect(-1, -1, 2, 2); t.restore();
      }
      for (let i = 0; i < 170; i++) {             // drobne słoje wzdłuż płytki
        const x = rnd() * W, y = rnd() * L, l = L * (0.05 + rnd() * 0.3), w = rnd() * 6 - 3;
        t.globalAlpha = 0.08 + rnd() * 0.18; t.strokeStyle = o.grain[rnd() < 0.7 ? 0 : 1]; t.lineWidth = 0.6 + rnd() * 1.1;
        t.beginPath(); t.moveTo(x, y); t.quadraticCurveTo(x + w, y + l / 2, x, y + l); t.stroke();
      }
      if (rnd() < o.knots) {                         // sęk
        const x = W * (0.25 + rnd() * 0.5), y = L * (0.1 + rnd() * 0.8);
        for (let i = 4; i > 0; i--) { t.globalAlpha = 0.08; t.fillStyle = '#5d524b'; t.beginPath(); t.ellipse(x, y, i * 2.2, i * 5, 0, 0, 7); t.fill(); }
      }
      const y0 = ((c % 2) * 40 + n * 120) * k;
      for (const y of [y0, y0 - N]) {
        g.drawImage(plank, c * W, y);
        g.fillStyle = o.joint;                      // fuga lekko pogrubiona, żeby była czytelna z góry
        g.fillRect(c * W, y - o.jointPx / 2, W, o.jointPx);
      }
    }
    g.fillStyle = o.joint;
    for (let c = 0; c <= 12; c++) g.fillRect(c * W - o.jointPx / 2, 0, o.jointPx, N);
    return cv;
  };
  // Płytki 60 x 60 cm, fuga na fugę. origin = punkt siatki fug [x, y]; odczytany ze zdjęć.
  const SLABS = {
    marmur: { seed: 23, origin: [804, 852], base: ['#e9e5e0', '#e6e2dd', '#ebe8e3'], joint: '#6b645c', jointPx: 5 },
    beton:  { seed: 61, origin: [600, 804], base: ['#b4afa9', '#b1aca6', '#b7b2ac'], joint: '#4d4843', jointPx: 5 },
    bialy:  { seed: 7,  origin: [872, 675.5], base: ['#e8e5e0'], joint: '#4a3a30', jointPx: 5 },
  };
  const slabCanvas = (kind, o) => {
    const N = 2048, W = N / 4, cv = document.createElement('canvas'); cv.width = cv.height = N;
    const g = cv.getContext('2d');
    let seed = o.seed; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const blob = (x, y, rx, ry, rgb, a) => {
      g.save(); g.translate(x, y); g.scale(rx, ry);
      const q = g.createRadialGradient(0, 0, 0, 0, 0, 1);
      q.addColorStop(0, `rgba(${rgb},${a})`); q.addColorStop(1, `rgba(${rgb},0)`);
      g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore();
    };
    // żyła: łamana wstęga o zmiennej szerokości, jaśniejsza w środku, ciemniejsza na brzegu
    const vein = (x, y, a, len, width) => {
      const a0 = a, up = [], down = [], steps = Math.ceil(len / 9);
      for (let i = 0; i <= steps; i++) {
        const f = Math.sin(Math.PI * i / steps), w = width * f * (0.35 + rnd() * 0.65) + 0.6;
        a += (rnd() - 0.5) * 0.7 + (a0 - a) * 0.25; x += Math.cos(a) * 9; y += Math.sin(a) * 9;
        const nx = -Math.sin(a), ny = Math.cos(a);
        up.push([x + nx * w, y + ny * w]); down.unshift([x - nx * w * 0.6, y - ny * w * 0.6]);
      }
      g.beginPath(); [...up, ...down].forEach(([u, v], i) => (i ? g.lineTo(u, v) : g.moveTo(u, v))); g.closePath();
      g.fillStyle = 'rgba(168,154,142,.55)'; g.fill();
      g.beginPath(); up.forEach(([u, v], i) => (i ? g.lineTo(u, v) : g.moveTo(u, v)));
      g.strokeStyle = 'rgba(128,108,94,.6)'; g.lineWidth = 1.8; g.stroke();
    };
    for (let c = 0; c < 4; c++) for (let n = 0; n < 4; n++) {
      const X = c * W, Y = n * W;
      g.save(); g.beginPath(); g.rect(X, Y, W, W); g.clip();
      g.fillStyle = o.base[Math.floor(rnd() * o.base.length)]; g.fillRect(X, Y, W, W);
      if (kind === 'marmur') {
        const a = (rnd() < 0.7 ? 0.95 : 2.2) + (rnd() - 0.5) * 0.4;   // zwykle po skosie, czasem w drugą stronę
        vein(X + rnd() * W * 0.45, Y - 10, a, W * (0.8 + rnd() * 0.6), 13);
        if (rnd() < 0.75) vein(X + rnd() * W, Y + rnd() * W * 0.4, a + 0.3, W * (0.4 + rnd() * 0.5), 7);
        for (let i = 0; i < 2; i++) vein(X + rnd() * W, Y + rnd() * W, a - 0.8 + rnd(), W * (0.2 + rnd() * 0.4), 1.5);
      } else if (kind === 'beton') {
        for (let i = 0; i < 26; i++) blob(X + rnd() * W, Y + rnd() * W, W * (0.08 + rnd() * 0.25), W * (0.06 + rnd() * 0.18),
          rnd() < 0.5 ? '128,119,110' : '214,208,199', 0.09);
        g.fillStyle = 'rgba(96,88,80,.22)';
        for (let i = 0; i < 160; i++) g.fillRect(X + rnd() * W, Y + rnd() * W, 1.5, 1.5);
      }
      g.restore();
    }
    g.fillStyle = o.joint;
    for (let i = 0; i <= 4; i++) { g.fillRect(i * W - o.jointPx / 2, 0, o.jointPx, N); g.fillRect(0, i * W - o.jointPx / 2, N, o.jointPx); }
    return cv;
  };
  const floorTexture = kind => {
    const t = new THREE.CanvasTexture(PLANKS[kind] ? plankCanvas(PLANKS[kind]) : slabCanvas(kind, SLABS[kind]));
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 8;
    return t;
  };
  const textures = Object.fromEntries([...Object.keys(PLANKS), ...Object.keys(SLABS)].map(k => [k, floorTexture(k)]));
  const rooms = new Map();
  for (const r of ROOMS) {
    const [x0, y0, x1, y1] = r.rect;
    const outline = r.poly || [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
    const parts = [outline, ...(r.progi || []).map(([a, b, c, d]) => [[a, b], [c, b], [c, d], [a, d]])];
    const geo = new THREE.ShapeGeometry(parts.map(o => new THREE.Shape(o.map(([x, y]) => new THREE.Vector2(x, -y))))).rotateX(-Math.PI / 2);
    // UV z globalnych współrzędnych domu: wzór przechodzi między strefami bez przerwy
    const uv = geo.attributes.uv, p = geo.attributes.position, step = PATTERN;
    const [ox, oy] = SLABS[r.floor]?.origin || [0, 0];
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (p.getX(i) - ox) / step, (p.getZ(i) - oy) / step);
    const material = new THREE.MeshStandardMaterial({ map: textures[r.floor], roughness: 0.85 });
    const m = mesh(geo, material, false);
    m.receiveShadow = true;
    m.position.y = 0.3;
    m.userData.tap = ['room', r.id];
    rooms.set(r.id, m);
    if (labels) root.add(label(names[r.id] || r.name, ...(r.label || [(x0 + x1) / 2, (y0 + y1) / 2])));
  }

  function label(text, x, y) {
    const cv = document.createElement('canvas'), g = cv.getContext('2d');
    const font = '600 40px system-ui, sans-serif';
    g.font = font;
    cv.width = Math.ceil(g.measureText(text).width) + 36; cv.height = 60;
    g.font = font;
    g.fillStyle = 'rgba(25,30,38,.72)'; g.beginPath(); g.roundRect(0, 0, cv.width, 60, 30); g.fill();
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, cv.width / 2, 32);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false }));
    s.position.set(x, wallHeight, y);   // na koronie ścian: etykieta zostaje nad swoim pokojem przy obrocie
    s.scale.set(cv.width * 0.42, cv.height * 0.42, 1);
    s.renderOrder = 10;
    return s;
  }

  // --- dekory ---
  const grain = (base, lines) => {
    const cv = document.createElement('canvas'); cv.width = cv.height = 256;
    const g = cv.getContext('2d');
    g.fillStyle = base; g.fillRect(0, 0, 256, 256);
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 90; i++) {
      const x = rnd() * 256, w = 0.6 + rnd() * 2.2, wob = rnd() * 6 - 3;
      g.strokeStyle = lines[i % lines.length]; g.lineWidth = w; g.globalAlpha = 0.25 + rnd() * 0.5;
      g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + wob, 80, x - wob, 170, x, 256); g.stroke();
    }
    return cv;
  };
  const decor = (canvas, repeat) => {
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(...repeat);
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 });
  };
  const goldenOak = grain('#b57d35', ['#8a5418', '#d29c4e', '#70420f']);
  const arcticOak = grain('#f3f0ec', ['#dfdad4', '#fcfbf9', '#cdc7c0']);
  // Extrude ma UV w cm, Box w zakresie 0..1
  const oakWin = decor(goldenOak, [1 / 90, 1 / 90]), oakWinBox = decor(goldenOak, [1, 1]);
  const frameMat = decor(arcticOak, [1 / 100, 1 / 100]);

  // --- ościeżnice: jeden profil "U", bez łączeń w narożnikach ---
  const steel = mat(0xb4b3b0, { metalness: 0.15, roughness: 0.4 });
  const frame = (alongX, a0, a1, b0, b1, t0, t1, material) => {
    const s = new THREE.Shape();
    s.moveTo(a0, 0); s.lineTo(a0, DOOR_H); s.lineTo(a1, DOOR_H); s.lineTo(a1, 0);
    s.lineTo(b1, 0); s.lineTo(b1, DOOR_H - 5); s.lineTo(b0, DOOR_H - 5); s.lineTo(b0, 0); s.closePath();
    const geo = new THREE.ExtrudeGeometry(s, { depth: t1 - t0, bevelEnabled: false });
    const m = mesh(geo, material);
    if (alongX) m.position.z = t0;
    else { m.rotation.y = -Math.PI / 2; m.position.x = t1; }
  };
  // opaska maskująca wokół otworu: jeden profil "U" na licu ściany
  const casing = (alongX, a0, a1, b0, b1, face, dir) => {
    const s = new THREE.Shape(), o = 5, top = DOOR_H + o;
    s.moveTo(a0 - o, 0); s.lineTo(a0 - o, top); s.lineTo(a1 + o, top); s.lineTo(a1 + o, 0);
    s.lineTo(b1, 0); s.lineTo(b1, DOOR_H - 5); s.lineTo(b0, DOOR_H - 5); s.lineTo(b0, 0); s.closePath();
    const m = mesh(new THREE.ExtrudeGeometry(s, { depth: 1.2, bevelEnabled: false }), frameMat);
    const t0 = dir > 0 ? face : face - 1.2;
    if (alongX) m.position.z = t0;
    else { m.rotation.y = -Math.PI / 2; m.position.x = t0 + 1.2; }
  };

  // --- skrzydło wewnętrzne wg zdjęcia: 2 ramiaki, 5 wąskich pasków (szyba mleczna lub listwa) ---
  const LEAF_H = DOOR_H - 6, STILE = 0.155;      // ramiak jako ułamek szerokości
  const STRIPS = [[0.179, 0.206], [0.327, 0.353], [0.472, 0.501], [0.619, 0.649], [0.766, 0.797]]; // od góry
  const milk = new THREE.MeshStandardMaterial({ color: 0xf2f8fa, emissive: 0xdfeef2, emissiveIntensity: 0.32, transparent: true, opacity: 0.9, roughness: 0.3 });
  const leafCanvas = glassCount => {
    const W = 512, H = 1280, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const g = cv.getContext('2d'), sx = STILE * W;
    // panele: słoje poziome
    for (let y = 0; y < H; y += 160) {
      g.save(); g.translate(0, y + 160); g.rotate(-Math.PI / 2); g.drawImage(arcticOak, 0, 0, 160, W); g.restore();
    }
    // ramiaki: słoje pionowe
    for (const x of [0, W - sx]) g.drawImage(arcticOak, 0, 0, 80, 256, x, 0, sx, H);
    const line = (y, a = 0.45, h = 2) => { g.fillStyle = `rgba(70,64,58,${a})`; g.fillRect(sx, y, W - 2 * sx, h); };
    line(0.061 * H); line(0.916 * H);
    g.fillStyle = 'rgba(60,55,50,.7)'; g.fillRect(sx - 1, 0, 3, H); g.fillRect(W - sx - 2, 0, 3, H);
    STRIPS.slice(glassCount).forEach(([a, b]) => {      // listwa w kolorze drzwi
      g.fillStyle = 'rgba(95,86,78,.10)'; g.fillRect(sx, a * H, W - 2 * sx, (b - a) * H);
      line(a * H, 0.65, 3); line(b * H, 0.65, 3);
    });
    return cv;
  };
  const leafCanvases = new Map();
  /** x: 0 = zawias, w = strona klamki; grubość wyśrodkowana na z = 0 */
  const interiorLeaf = (w, glassCount) => {
    const g = new THREE.Group(), s = new THREE.Shape(), sx = STILE * w;
    s.moveTo(0, 0); s.lineTo(w, 0); s.lineTo(w, LEAF_H); s.lineTo(0, LEAF_H); s.closePath();
    for (const [a, b] of STRIPS.slice(0, glassCount)) {
      const y1 = LEAF_H * (1 - a), y0 = LEAF_H * (1 - b), hole = new THREE.Path();
      hole.moveTo(sx, y0); hole.lineTo(sx, y1); hole.lineTo(w - sx, y1); hole.lineTo(w - sx, y0); hole.closePath();
      s.holes.push(hole);
      const pane = new THREE.Mesh(new THREE.BoxGeometry(w - 2 * sx, y1 - y0, 1.2), milk);
      pane.position.set(w / 2, (y0 + y1) / 2, 0);
      g.add(pane);
    }
    if (!leafCanvases.has(glassCount)) leafCanvases.set(glassCount, leafCanvas(glassCount));
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 4, bevelEnabled: false }).translate(0, 0, -2),
      decor(leafCanvases.get(glassCount), [1 / w, 1 / LEAF_H]));
    m.material.map.anisotropy = 8;
    m.castShadow = m.receiveShadow = true;
    g.add(m);
    return g;
  };
  const tappable = (obj, kind, id) => { obj.userData.tap = [kind, id]; return obj; };

  // --- skrzydła drzwi ---
  const movers = new Map();                 // id -> (wartość) => void
  for (const d of DOORS) {
    const alongX = d.closed[0] !== 0;
    const [hx, hy] = d.hinge;
    const o = DOORWAYS.find(([x0, y0, x1, y1]) => hx >= x0 && hx <= x1 && hy >= y0 && hy <= y1);
    const a = alongX ? hx : hy, b = a + (alongX ? d.closed[0] : d.closed[1]) * d.w;
    const face = alongX ? hy : hx, inward = -(alongX ? d.swing[1] : d.swing[0]);
    const thick = alongX ? o[3] - o[1] : o[2] - o[0];
    const depth = d.exterior ? 12 : thick;            // ościeżnica wewnętrzna obejmuje cały mur
    const [t0, t1] = [face, face + inward * depth].sort((p, q) => p - q);
    const [a0, a1] = alongX ? [o[0], o[2]] : [o[1], o[3]];
    frame(alongX, a0, a1, Math.min(a, b), Math.max(a, b), t0, t1, d.exterior ? mat(0x2f3437) : frameMat);

    if (!d.exterior) for (const [f, dir] of [[t0, -1], [t1, 1]])
      casing(alongX, a0, a1, Math.min(a, b), Math.max(a, b), f, dir);

    const pivot = tappable(new THREE.Group(), 'door', d.id);
    pivot.position.set(hx, 0, hy);
    root.add(pivot);
    const closedRot = Math.atan2(-d.closed[1], d.closed[0]);
    // grubość skrzydła po stronie ościeża (przeciwnie do kierunku otwierania)
    const side = -Math.sign(Math.sin(closedRot) * d.swing[0] + Math.cos(closedRot) * d.swing[1]);
    const part = (geo, material, x, y, z) => {
      const m = new THREE.Mesh(geo, material); m.position.set(x, y, z);
      m.castShadow = m.receiveShadow = true; pivot.add(m);
    };
    if (d.exterior) part(new THREE.BoxGeometry(d.w, LEAF_H, 4), mat(0x383e42), d.w / 2, LEAF_H / 2 + 0.8, side * 2);
    else {
      const leaf = interiorLeaf(d.w, d.glass);
      leaf.position.set(0, 0.8, side * 2);
      pivot.add(leaf);
    }
    for (const k of [-1, 1]) {                         // klamka i zamek na kwadratowych rozetach
      const z = side * 2 + k * 2.4;
      part(new THREE.BoxGeometry(5, 5, 0.8), steel, d.w - 6, 105, z);
      part(new THREE.BoxGeometry(5, 5, 0.8), steel, d.w - 6, 98, z);
      part(new THREE.BoxGeometry(1.6, 1.6, 4), steel, d.w - 6, 105, z + k * 2);
      part(new THREE.BoxGeometry(13, 1.6, 1.4), steel, d.w - 11.7, 105, z + k * 4);
    }
    movers.set(d.id, deg => {
      const r = THREE.MathUtils.degToRad(deg);
      const x = d.closed[0] * Math.cos(r) + d.swing[0] * Math.sin(r);
      const y = d.closed[1] * Math.cos(r) + d.swing[1] * Math.sin(r);
      pivot.rotation.y = Math.atan2(-y, x);
    });
  }

  // drzwi przesuwne spiżarni
  {
    const p = SLIDING_PANTRY;
    const panel = interiorLeaf(p.y1 - p.y0, p.glass), half = (p.y1 - p.y0) / 2;
    panel.rotation.y = -Math.PI / 2;                   // lokalne x -> południe
    root.add(panel);
    const handle = mesh(new THREE.BoxGeometry(2, 30, 3), steel);
    mesh(new THREE.BoxGeometry(4, 4, p.y1 - p.y0 + p.travel), steel).position.set(p.x + 2, DOOR_H + 4, (p.y0 + p.y1 - p.travel) / 2);
    tappable(panel, 'door', p.id);
    // wózki, na których skrzydło wisi na szynie
    const hangers = [-1, 1].map(k => [k, mesh(new THREE.BoxGeometry(1.5, 16, 4), steel)]);
    movers.set(p.id, open => {
      const c = (p.y0 + p.y1) / 2 - open * p.travel;
      panel.position.set(p.x + 1.8, 4, c - half);
      for (const [k, h] of hangers) h.position.set(p.x - 0.7, DOOR_H - 1, c + k * 28);
      handle.position.set(p.x - 1, 103, c + half - 6);
    });
  }

  // --- okna i rolety ---
  const glass = new THREE.MeshStandardMaterial({ color: 0x9fd4f5, transparent: true, opacity: 0.32, roughness: 0.1, depthWrite: false });
  const sillMat = mat(0xf2f0ec, { roughness: 0.4 });
  // profil ramy z otworami (jedna bryła, bez łączeń w narożnikach)
  const profile = (w, h, rim, depth, holes = [[rim, w - rim]]) => {
    const s = new THREE.Shape();
    s.moveTo(0, 0); s.lineTo(w, 0); s.lineTo(w, h); s.lineTo(0, h); s.closePath();
    for (const [u0, u1] of holes) {
      const hole = new THREE.Path();
      hole.moveTo(u0, rim); hole.lineTo(u0, h - rim); hole.lineTo(u1, h - rim); hole.lineTo(u1, rim); hole.closePath();
      s.holes.push(hole);
    }
    const f = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false }).translate(0, 0, -depth / 2), oakWin);
    f.castShadow = f.receiveShadow = true;
    return f;
  };
  const glazing = (w, h) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glass);
    m.position.set(w / 2, h / 2, 0);
    return m;
  };
  const boxIn = (parent, w, h, d, x, y, z, material) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    m.position.set(x, y, z); m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  const slats = (() => {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 32;
    const g = cv.getContext('2d');
    g.drawImage(goldenOak, 0, 0, 256, 256, 0, 0, 256, 32);
    g.fillStyle = 'rgba(255,230,180,.35)'; g.fillRect(0, 2, 256, 5);
    g.fillStyle = 'rgba(50,25,0,.55)'; g.fillRect(0, 26, 256, 6);
    return cv;
  })();

  for (const w of WINDOWS) {
    const [x0, y0, x1, y1] = w.rect;
    const alongX = w.outer === 'n' || w.outer === 's';
    const len = alongX ? x1 - x0 : y1 - y0, h = w.z1 - w.z0;
    // układ lokalny okna: x wzdłuż ściany, y w górę, z od elewacji do wnętrza
    const g = new THREE.Group();
    const [px, pz, rot] = { n: [x0, y0, 0], s: [x1, y1, Math.PI], e: [x1, y0, -Math.PI / 2], w: [x0, y1, Math.PI / 2] }[w.outer];
    g.position.set(px, w.z0, pz);
    g.rotation.y = rot;
    root.add(g);
    const flip = w.outer === 's' || w.outer === 'w';   // lokalne x biegnie przeciwnie do rzutu

    const n = w.sashes.length, cellW = len / n;
    const cells = w.sashes.map((_, i) => [i * cellW, (i + 1) * cellW]);
    const fr = profile(len, h, 6, 7, cells.map(([a, b], i) => [a + (i ? 3 : 6), b - (i < n - 1 ? 3 : 6)]));
    fr.position.z = w.depth;
    g.add(fr);

    w.sashes.forEach((id, i) => {
      const [a, b] = cells[flip ? n - 1 - i : i];
      const u0 = a + (a === 0 ? 4 : 1), u1 = b - (b === len ? 4 : 1), sw = u1 - u0, sh = h - 8;
      if (!id) {                                  // pole stałe: sama szyba w ramie
        const gl = glazing(sw, sh);
        gl.position.set((u0 + u1) / 2, h / 2, w.depth);
        g.add(gl);
        return;
      }
      const sash = tappable(new THREE.Group(), 'window', id);
      sash.position.set(u0, 4, w.depth + (w.psk ? 7.5 : 4.5));   // zawias na dolnej krawędzi
      const sf = profile(sw, sh, w.psk ? 8 : 7, 5);
      sash.add(sf, glazing(sw, sh));
      // klamka od strony wnętrza
      const hx = a === 0 && n > 1 ? sw - 3.5 : 3.5;   // przy słupku środkowym
      boxIn(sash, 2, 12, 2.5, hx, Math.min(sh * 0.45, 100), 4, steel);
      g.add(sash);
      movers.set(id, deg => { sash.rotation.x = THREE.MathUtils.degToRad(deg); });
    });

    // roleta zewnętrzna: skrzynka, prowadnice, pancerz
    const boxH = Math.min(17, h * 0.22), boxD = w.depth - 4.5;
    const shutter = tappable(new THREE.Group(), 'shutter', w.id);
    boxIn(shutter, len, boxH, boxD, len / 2, h - boxH / 2, boxD / 2, oakWinBox);
    for (const x of [2, len - 2]) boxIn(shutter, 4, h - boxH, 5, x, (h - boxH) / 2, 6, oakWinBox);
    const tex = new THREE.CanvasTexture(slats);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    const curtain = boxIn(shutter, len - 6, 1, 2, len / 2, 0, 6, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 }));
    g.add(shutter);
    movers.set(`roleta:${w.id}`, closed => {      // 0 = zwinięta, 1 = opuszczona
      const drop = Math.max(0, Math.min(1, closed)) * (h - boxH);
      curtain.visible = drop > 0.5;
      curtain.scale.y = Math.max(drop, 0.5);
      curtain.position.y = h - boxH - drop / 2;
      tex.repeat.set(1, drop / 5.5);
    });

    if (w.z0 > 0) {                               // parapet wewnętrzny
      const thick = alongX ? y1 - y0 : x1 - x0;
      boxIn(g, len + 8, 3, 14, len / 2, 1.5, thick + 2, sillMat);
    }
  }

  // --- światło ---
  scene.add(new THREE.HemisphereLight(0xffffff, 0x9a968f, 1.9));
  const sun = new THREE.DirectionalLight(0xfff4e6, 1.15);
  sun.position.set(-600, 1400, 700);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -950, right: 950, top: 950, bottom: -950, near: 200, far: 3200 });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 1.2;
  scene.add(sun);
  // Światło rozproszone wnętrz: równe w całym domu, bez cieni; lekki skos różnicuje ściany
  const fill = new THREE.DirectionalLight(0xffffff, 0.75);
  fill.position.set(-350, 1400, 500);
  scene.add(fill);
  // Sufit: niewidoczny, ale zatrzymuje słońce - do środka wpada ono tylko przez okna.
  // Leży tuż pod koroną ścian (korona zostaje w słońcu); poza `root`, więc nie przechwytuje dotknięć.
  {
    const e = 2, outline = [[e, e], [SIZE.w - e, e], [SIZE.w - e, SIZE.d - e], [932.5, SIZE.d - e], [932.5, 892], [383.5, 892], [383.5, SIZE.d - e], [e, SIZE.d - e]];
    const ceiling = new THREE.Mesh(
      new THREE.ShapeGeometry(new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x, -y)))).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide }));
    ceiling.position.set(-SIZE.w / 2, wallHeight - 0.8, -SIZE.d / 2);
    if (mirror) { ceiling.scale.x = -1; ceiling.position.x *= -1; }
    ceiling.castShadow = true;
    scene.add(ceiling);
  }

  // --- kamera: widok 2,5D z góry ---
  const camera = new THREE.PerspectiveCamera(24, 1, 100, 20000);
  const bounds = [];
  for (const x of [-SIZE.w / 2, SIZE.w / 2]) for (const z of [-SIZE.d / 2 - 260, SIZE.d / 2 + 120])
    for (const y of [-47, wallHeight]) bounds.push(new V(x, y, z));
  const target = new V(0, 0, -50);
  let dist = 3000;
  const place = (el, az) => {
    const e = THREE.MathUtils.degToRad(el), a = THREE.MathUtils.degToRad(az);
    camera.position.set(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(dist).add(target);
    camera.lookAt(target);
    camera.updateMatrixWorld();
  };
  const fit = () => {
    const el = elevation, az = azimuth;
    target.set(0, 0, -50);
    for (let i = 0; i < 8; i++) {
      place(el, az);
      const p = bounds.map(b => b.clone().project(camera));
      const xs = p.map(q => q.x), ys = p.map(q => q.y);
      const cx = (Math.max(...xs) + Math.min(...xs)) / 2, cy = (Math.max(...ys) + Math.min(...ys)) / 2;
      const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * dist;
      target.addScaledVector(new V().setFromMatrixColumn(camera.matrixWorld, 0), cx * half * camera.aspect);
      target.addScaledVector(new V().setFromMatrixColumn(camera.matrixWorld, 1), cy * half);
      dist *= Math.max((Math.max(...xs) - Math.min(...xs)) / 2, (Math.max(...ys) - Math.min(...ys)) / 2) / 0.96;
    }
    place(el, az);
  };

  // Rysujemy tylko przy zmianie - tablet ścienny nie grzeje się w bezczynności
  let pending = 0;
  const render = () => { if (!pending) pending = requestAnimationFrame(() => { pending = 0; renderer.render(scene, camera); }); };

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enabled = interactive;
  controls.enablePan = false;
  controls.minPolarAngle = 0.02;
  controls.maxPolarAngle = Math.PI / 2.6;
  controls.addEventListener('change', render);

  let moved = false;                          // po obrocie przez użytkownika zmiana rozmiaru nie resetuje widoku
  controls.addEventListener('start', () => { moved = true; });
  const resize = () => {
    const w = container.clientWidth, h = container.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (!moved) { fit(); controls.target.copy(target); controls.update(); }
    render();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(container);

  // dotknięcie pomieszczenia (bez przeciągania)
  const ray = new THREE.Raycaster();
  let down = null;
  renderer.domElement.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
  renderer.domElement.addEventListener('pointerup', e => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
    const r = renderer.domElement.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), camera);
    const hit = ray.intersectObjects(root.children, true).find(x => !x.object.isSprite && x.object.visible);
    for (let o = hit?.object; o; o = o.parent) {
      if (o.userData.tap) { onTap?.(...o.userData.tap); break; }
    }
  });
  renderer.domElement.addEventListener('dblclick', () => { moved = false; resize(); });

  return {
    set(id, value) { movers.get(id)?.(value); render(); },
    setRoomLight(id, on, rgb = [255, 196, 110], brightness = 1) {
      const m = rooms.get(id)?.material;
      if (!m) return;
      m.emissive.setRGB(rgb[0] / 255, rgb[1] / 255, rgb[2] / 255, THREE.SRGBColorSpace);
      m.emissiveMap = m.map;
      m.emissiveIntensity = on ? 0.25 + 0.55 * brightness : 0;
      if (id === 'wc') wc.setPlafon(on, rgb, brightness);
      render();
    },
    // rgb = null: tryb wielobarwny
    setLamp(id, on, rgb, brightness) { if (id === 'lustro_wc') { wc.setLamp(on, rgb, brightness); render(); } },
    dispose() { observer.disconnect(); cancelAnimationFrame(pending); controls.dispose(); renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove(); },
  };
}
