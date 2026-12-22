import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { houseFaces } from './house.js';
import { buildFurniture } from './furniture.js';
import { SIZE, ROOMS, DOORS, DOORWAYS, WINDOWS, SLIDING_PANTRY, DOOR_H } from './plan.js';

const V = THREE.Vector3;

export function createScene(container, opts) {
  const { wallHeight, elevation, azimuth, labels, mirror, interactive, onRoomTap } = opts;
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

  // --- podłogi ---
  const floorTexture = kind => {
    const cv = document.createElement('canvas'); cv.width = cv.height = 256;
    const g = cv.getContext('2d');
    if (kind === 'tile') {
      g.fillStyle = '#d5d6d4'; g.fillRect(0, 0, 256, 256);
      g.strokeStyle = '#b4b6b4'; g.lineWidth = 3;
      for (let i = 0; i <= 256; i += 128) { g.strokeRect(i, -2, 0.1, 260); g.strokeRect(-2, i, 260, 0.1); }
    } else {
      const tones = ['#cfa97c', '#c89f71', '#d4b087', '#c59b6c'];
      for (let r = 0; r < 8; r++) {
        for (let k = -1; k < 2; k++) {
          g.fillStyle = tones[(r * 3 + k + 5) % 4];
          g.fillRect(k * 256 + (r * 97) % 256, r * 32, 255, 31);
          g.fillRect(k * 256 + (r * 97) % 256 - 256, r * 32, 255, 31);
        }
      }
    }
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 4;
    return t;
  };
  const textures = { wood: floorTexture('wood'), tile: floorTexture('tile') };
  const rooms = new Map();
  for (const r of ROOMS) {
    const [x0, y0, x1, y1] = r.rect, w = x1 - x0, d = y1 - y0;
    const geo = new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2);
    const uv = geo.attributes.uv, p = geo.attributes.position, step = r.floor === 'tile' ? 120 : 160;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (p.getX(i) + (x0 + x1) / 2) / step, (p.getZ(i) + (y0 + y1) / 2) / step);
    const material = new THREE.MeshStandardMaterial({ map: textures[r.floor], roughness: 0.85 });
    const m = mesh(geo, material, false);
    m.receiveShadow = true;
    m.position.set((x0 + x1) / 2, 0.3, (y0 + y1) / 2);
    m.userData.room = r.id;
    rooms.set(r.id, m);
    if (labels) root.add(label(r.name, (x0 + x1) / 2, (y0 + y1) / 2));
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
    s.position.set(x, 120, y);
    s.scale.set(cv.width * 0.42, cv.height * 0.42, 1);
    s.renderOrder = 10;
    return s;
  }

  // --- ościeżnice: jeden profil "U", bez łączeń w narożnikach ---
  const doorMat = mat(0x9b6b43), frameMat = mat(0xd9d4cb), steel = mat(0x8d949c, { metalness: 0.6, roughness: 0.35 });
  const frame = (alongX, a0, a1, b0, b1, t0, t1) => {
    const s = new THREE.Shape();
    s.moveTo(a0, 0); s.lineTo(a0, DOOR_H); s.lineTo(a1, DOOR_H); s.lineTo(a1, 0);
    s.lineTo(b1, 0); s.lineTo(b1, DOOR_H - 5); s.lineTo(b0, DOOR_H - 5); s.lineTo(b0, 0); s.closePath();
    const geo = new THREE.ExtrudeGeometry(s, { depth: t1 - t0, bevelEnabled: false });
    const m = mesh(geo, frameMat);
    if (alongX) m.position.z = t0;
    else { m.rotation.y = -Math.PI / 2; m.position.x = t1; }
  };

  // --- skrzydła drzwi ---
  const movers = new Map();                 // id -> (wartość) => void
  for (const d of DOORS) {
    const alongX = d.closed[0] !== 0;
    const [hx, hy] = d.hinge;
    const o = DOORWAYS.find(([x0, y0, x1, y1]) => hx >= x0 && hx <= x1 && hy >= y0 && hy <= y1);
    const a = alongX ? hx : hy, b = a + (alongX ? d.closed[0] : d.closed[1]) * d.w;
    const face = alongX ? hy : hx, inward = -(alongX ? d.swing[1] : d.swing[0]);
    const thick = alongX ? o[3] - o[1] : o[2] - o[0];
    const depth = Math.min(thick, 12);
    const [t0, t1] = [face, face + inward * depth].sort((p, q) => p - q);
    const [a0, a1] = alongX ? [o[0], o[2]] : [o[1], o[3]];
    frame(alongX, a0, a1, Math.min(a, b), Math.max(a, b), t0, t1);

    const pivot = new THREE.Group();
    pivot.position.set(hx, 0, hy);
    root.add(pivot);
    const closedRot = Math.atan2(-d.closed[1], d.closed[0]);
    // grubość skrzydła po stronie ościeża (przeciwnie do kierunku otwierania)
    const side = -Math.sign(Math.sin(closedRot) * d.swing[0] + Math.cos(closedRot) * d.swing[1]);
    const part = (geo, material, x, y, z) => {
      const m = new THREE.Mesh(geo, material); m.position.set(x, y, z);
      m.castShadow = m.receiveShadow = true; pivot.add(m);
    };
    part(new THREE.BoxGeometry(d.w, DOOR_H - 6, 4), d.exterior ? mat(0x4a3326) : doorMat, d.w / 2, (DOOR_H - 6) / 2 + 0.8, side * 2);
    for (const z of [side * 2 - 5, side * 2 + 5]) part(new THREE.BoxGeometry(14, 2.5, 2.5), steel, d.w - 12, 103, z);
    part(new THREE.CylinderGeometry(1.5, 1.5, 12, 12).rotateX(Math.PI / 2), steel, d.w - 7, 103, side * 2);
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
    const panel = mesh(new THREE.BoxGeometry(3.5, DOOR_H, p.y1 - p.y0), doorMat);
    const handle = mesh(new THREE.BoxGeometry(2, 30, 3), steel);
    mesh(new THREE.BoxGeometry(4, 4, p.y1 - p.y0 + p.travel), steel).position.set(p.x + 2, DOOR_H + 4, (p.y0 + p.y1 - p.travel) / 2);
    movers.set(p.id, open => {
      const c = (p.y0 + p.y1) / 2 - open * p.travel;
      panel.position.set(p.x + 1.8, DOOR_H / 2 + 1, c);
      handle.position.set(p.x - 1, 103, c + (p.y1 - p.y0) / 2 - 8);
    });
  }

  // --- okna ---
  const glass = new THREE.MeshStandardMaterial({ color: 0x9fd4f5, transparent: true, opacity: 0.32, roughness: 0.1, depthWrite: false });
  const pvc = mat(0xfafafa, { roughness: 0.4 });
  // rama z otworami jako jeden profil
  const pane = (w, h, rim = 6, mullion = false) => {
    const g = new THREE.Group();
    const s = new THREE.Shape();
    s.moveTo(0, 0); s.lineTo(w, 0); s.lineTo(w, h); s.lineTo(0, h); s.closePath();
    const spans = mullion ? [[rim, w / 2 - rim / 2], [w / 2 + rim / 2, w - rim]] : [[rim, w - rim]];
    for (const [u0, u1] of spans) {
      const hole = new THREE.Path();
      hole.moveTo(u0, rim); hole.lineTo(u0, h - rim); hole.lineTo(u1, h - rim); hole.lineTo(u1, rim); hole.closePath();
      s.holes.push(hole);
    }
    const f = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 6, bevelEnabled: false }).translate(0, 0, -3), pvc);
    f.castShadow = f.receiveShadow = true;
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(w - rim, h - rim), glass);
    gl.position.set(w / 2, h / 2, 0);
    g.add(f, gl);
    return g;
  };
  for (const w of WINDOWS) {
    const alongX = w.axis === 'x';
    const [x0, y0, x1, y1] = w.rect;
    const a0 = alongX ? x0 : y0, len = alongX ? x1 - x0 : y1 - y0, h = w.z1 - w.z0;
    const place = (obj, a, off = 0) => {
      if (alongX) obj.position.set(a, w.z0, w.at + off);
      else { obj.rotation.y = -Math.PI / 2; obj.position.set(w.at + off, w.z0, a); }
      root.add(obj);
    };
    if (w.sliding) {
      const half = len / 2;
      const fixed = pane(half + 3, h); place(fixed, a0 + half - 3, -3.5);
      const slide = pane(half + 3, h); place(slide, a0, 3.5);
      movers.set(w.id, open => { slide.position.x = a0 + open * (half - 6); });
    } else {
      place(pane(len, h, 6, len >= 120 && w.z0 > 0 && h > 100), a0);
    }
    if (w.z0 > 0) {                         // parapet wewnętrzny
      const inside = alongX ? (y0 < SIZE.d / 2 ? y1 : y0) : (x0 < SIZE.w / 2 ? x1 : x0);
      const geo = alongX ? new THREE.BoxGeometry(len + 8, 3, 14) : new THREE.BoxGeometry(14, 3, len + 8);
      const dir = inside === (alongX ? y1 : x1) ? 1 : -1;
      const m = mesh(geo, pvc);
      if (alongX) m.position.set((x0 + x1) / 2, w.z0 + 1.5, inside + dir * 2);
      else m.position.set(inside + dir * 2, w.z0 + 1.5, (y0 + y1) / 2);
    }
  }

  root.add(buildFurniture(mat));

  // --- światło ---
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8d8a85, 1.7));
  const sun = new THREE.DirectionalLight(0xfff4e6, 1.5);
  sun.position.set(-600, 1400, 700);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -950, right: 950, top: 950, bottom: -950, near: 200, far: 3200 });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 1.2;
  scene.add(sun);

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

  const resize = () => {
    const w = container.clientWidth, h = container.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    fit();
    controls.target.copy(target);
    controls.update();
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
    const hit = ray.intersectObjects([...rooms.values()])[0];
    if (hit) onRoomTap?.(hit.object.userData.room);
  });
  renderer.domElement.addEventListener('dblclick', resize);

  return {
    setDoor(id, value) { movers.get(id)?.(value); render(); },
    setRoomLight(id, on, rgb = [255, 196, 110], brightness = 1) {
      const m = rooms.get(id)?.material;
      if (!m) return;
      m.emissive.setRGB(rgb[0] / 255, rgb[1] / 255, rgb[2] / 255, THREE.SRGBColorSpace);
      m.emissiveMap = m.map;
      m.emissiveIntensity = on ? 0.25 + 0.55 * brightness : 0;
      render();
    },
    dispose() { observer.disconnect(); cancelAnimationFrame(pending); controls.dispose(); renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove(); },
  };
}
