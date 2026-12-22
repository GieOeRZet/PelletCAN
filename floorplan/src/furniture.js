// Meble - obrysy w cm zdjęte z rzutu. y = południe.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const C = {
  wood: 0xb98d5f, woodDark: 0x8a6440, white: 0xf4f4f2, fabric: 0x6f7f91, fabricLight: 0x93a1b0,
  linen: 0xe9e6df, blanket: 0x9fb0bd, steel: 0xb9bec4, black: 0x22262b, ceramic: 0xfbfdff,
  boiler: 0x3a4048, led: 0x35d07f, water: 0xbfe3f2,
};

export function buildFurniture(mat) {
  const g = new THREE.Group();
  const add = (geo, color, x, y, z, extra) => {
    const m = new THREE.Mesh(geo, mat(color, extra));
    m.position.set(x, z, y);
    m.castShadow = m.receiveShadow = true;
    g.add(m);
    return m;
  };
  // box z obrysu [x0,y0,x1,y1] od wysokości z0 do z1
  const box = (x0, y0, x1, y1, z0, z1, color, r = 1.5, extra) =>
    add(new RoundedBoxGeometry(x1 - x0, z1 - z0, y1 - y0, 2, Math.min(r, (z1 - z0) / 2, (x1 - x0) / 2, (y1 - y0) / 2)),
      color, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, extra);
  const cyl = (x, y, z0, z1, r, color, extra) =>
    add(new THREE.CylinderGeometry(r, r, z1 - z0, 32), color, x, y, (z0 + z1) / 2, extra);

  // Garderoba
  box(34, 34, 101, 209, 0, 200, C.wood);
  box(103, 143, 215, 209, 0, 200, C.wood);

  // Sypialnia: łóżko 200 x 180, wezgłowie na wschodzie
  box(355, 116, 547, 296, 0, 30, C.woodDark, 3);
  box(357, 119, 545, 293, 30, 48, C.linen, 7);
  box(357, 118, 484, 294, 46, 53, C.blanket, 3);
  box(547, 112, 556, 300, 0, 90, C.woodDark, 2);
  box(497, 133, 540, 188, 48, 60, C.white, 6);
  box(497, 223, 540, 279, 48, 60, C.white, 6);
  box(501, 58, 555, 111, 0, 45, C.wood);
  box(501, 301, 555, 359, 0, 45, C.wood);

  // Pokój północny
  box(569, 52, 627, 88, 0, 200, C.wood);
  box(569, 89, 627, 171, 72, 76, C.wood);
  [[571, 91], [621, 91], [571, 166], [621, 166]].forEach(([x, y]) => box(x, y, x + 3, y + 3, 0, 72, C.steel, 1));
  box(569, 173, 627, 361, 0, 200, C.wood);
  box(782, 34, 864, 232, 0, 28, C.woodDark, 3);
  box(784, 36, 863, 229, 28, 45, C.linen, 6);
  box(783, 92, 864, 230, 43, 50, C.blanket, 3);
  box(799, 40, 854, 80, 45, 56, C.white, 5);
  box(807, 247, 865, 361, 0, 200, C.wood);

  const chair = (x, y, back) => { // back: kierunek oparcia [dx,dy]
    box(x - 22, y - 22, x + 22, y + 22, 42, 48, C.fabric, 3);
    cyl(x, y, 4, 42, 3, C.steel);
    cyl(x, y, 0, 5, 22, C.black);
    const [dx, dy] = back;
    box(x + dx * 21 - (dx ? 3 : 20), y + dy * 21 - (dy ? 3 : 20), x + dx * 21 + (dx ? 3 : 20), y + dy * 21 + (dy ? 3 : 20), 48, 90, C.fabric, 3);
  };
  chair(657, 128, [1, 0]);

  // Pokój południowy
  box(34, 581, 101, 617, 0, 200, C.wood);
  box(34, 618, 101, 699, 72, 76, C.wood);
  [[36, 621], [96, 621], [36, 694], [96, 694]].forEach(([x, y]) => box(x, y, x + 3, y + 3, 0, 72, C.steel, 1));
  box(34, 700, 101, 910, 0, 200, C.wood);
  chair(125, 655, [1, 0]);
  box(152, 807, 349, 894, 0, 28, C.woodDark, 3);
  box(154, 809, 347, 892, 28, 44, C.linen, 6);
  box(154, 808, 272, 893, 42, 49, C.blanket, 3);
  box(295, 825, 345, 879, 44, 55, C.white, 5);

  // Łazienka: wanna, WC, umywalka, prysznic, pralka
  box(35, 222, 215, 297, 0, 58, C.ceramic, 6);
  box(48, 232, 202, 287, 56, 59, C.water, 1.4);
  const wcBowl = (tx0, ty0, tx1, ty1, bx, by) => {
    box(tx0, ty0, tx1, ty1, 30, 85, C.ceramic, 4);
    const b = cyl(bx, by, 0, 40, 18, C.ceramic);
    b.scale.set(1.3, 1, 1);
    cyl(bx, by, 40, 41, 12, C.water).scale.set(1.3, 1, 1);
  };
  wcBowl(33, 337, 49, 377, 72, 357);
  box(181, 332, 215, 381, 72, 86, C.ceramic, 7);
  cyl(195, 356, 86, 87, 14, C.water);
  // kabina ćwierćokrągła
  const s = new THREE.Shape();
  s.moveTo(0, 0); s.lineTo(90, 0); s.lineTo(90, 40); s.absarc(40, 40, 50, 0, Math.PI / 2, false); s.lineTo(0, 90);
  const tray = new THREE.ExtrudeGeometry(s, { depth: 14, bevelEnabled: false });
  // kształt rysowany w płaszczyźnie planu (x, y) i kładziony na podłodze
  tray.rotateX(Math.PI / 2);
  add(tray, C.ceramic, 32, 462, 14, { side: THREE.DoubleSide });
  const glass = new THREE.CylinderGeometry(50, 50, 185, 32, 1, true, 0, Math.PI / 2);
  add(glass, C.water, 72, 502, 107, { transparent: true, opacity: 0.25, side: THREE.DoubleSide }).castShadow = false;
  box(140, 492, 199, 550, 0, 85, C.white, 3);
  cyl(169, 491.5, 44, 45, 18, C.steel).rotation.x = Math.PI / 2;

  // WC
  wcBowl(938, 604, 954, 644, 915, 624);
  box(818, 680, 953, 714, 70, 74, C.woodDark);
  box(835, 683, 880, 712, 74, 86, C.ceramic, 5);

  // Wiatrołap: szafa
  box(619, 581, 688, 766, 0, 210, C.white);

  // Spiżarnia: regały. Zachodni regał przeniesiony na wschód - na jego miejscu są teraz drzwi.
  for (const z of [20, 65, 110, 155]) {
    box(897, 727, 953, 815, z, z + 3, C.wood);
    box(816, 817, 953, 860, z, z + 3, C.wood);
  }
  [[816, 857], [950, 857], [950, 727], [897, 727], [897, 812], [816, 817]].forEach(([x, y]) => box(x, y, x + 3, y + 3, 0, 180, C.steel, 1));

  // Kotłownia: kocioł pelletowy (obrys 110 x 98 z rzutu)
  box(411.5, 628, 521.5, 726, 0, 125, C.boiler, 5);
  box(425, 725, 508, 728, 50, 110, C.black, 1);
  box(450, 727, 484, 729, 88, 102, C.led, 0.8, { emissive: C.led, emissiveIntensity: 0.7 });
  cyl(540, 606, 122, 140, 8, C.steel);
  box(515, 603, 548, 635, 128, 140, C.steel, 4);

  // Salon
  box(878, 34, 935, 390, 0, 45, C.woodDark);
  box(901, 145, 907, 292, 55, 140, C.black, 1);
  const sofa = (x0, y0, x1, y1) => { box(x0, y0, x1, y1, 8, 30, C.fabric, 5); };
  sofa(1194, 37, 1281, 362);
  for (const [a, b] of [[44, 125], [125, 204], [204, 283], [283, 362]]) {
    box(1195, a + 1, 1262, b - 1, 30, 45, C.fabricLight, 6);
    box(1259, a + 1, 1281, b - 1, 30, 82, C.fabric, 8);
  }
  box(1196, 36, 1281, 56, 30, 70, C.fabric, 7);
  box(1115, 45, 1194, 125, 8, 43, C.fabricLight, 8);
  box(1068, 187, 1148, 307, 36, 42, C.wood, 2);
  [[1072, 191], [1141, 191], [1072, 300], [1141, 300]].forEach(([x, y]) => box(x, y, x + 3, y + 3, 0, 36, C.black, 1));

  // Jadalnia
  box(1127, 464, 1245, 542, 72, 76, C.wood, 2);
  [[1131, 468], [1237, 468], [1131, 534], [1237, 534]].forEach(([x, y]) => box(x, y, x + 4, y + 4, 0, 72, C.woodDark, 1));
  for (const [x, y, d] of [[1154, 434, -1], [1217, 434, -1], [1154, 573, 1], [1217, 573, 1]]) {
    box(x - 22, y - 21, x + 22, y + 21, 42, 47, C.linen, 3);
    box(x - 21, y + d * 18 - 2, x + 21, y + d * 18 + 2, 47, 90, C.linen, 2);
    for (const dx of [-19, 16]) for (const dy of [-18, 15]) box(x + dx, y + dy, x + dx + 3, y + dy + 3, 0, 42, C.woodDark, 1);
  }

  // Kuchnia
  box(1224, 671, 1283, 852, 0, 86, C.white); box(1025, 852, 1283, 911, 0, 86, C.white);
  box(1222, 671, 1283, 852, 86, 90, C.black, 0.5); box(1025, 850, 1283, 911, 86, 90, C.black, 0.5);
  box(966, 848, 1024, 911, 0, 200, C.steel, 3);
  box(968, 846, 972, 848, 90, 160, C.black, 0.5);
  box(1091, 856, 1176, 906, 90, 91, C.steel, 0.4);
  box(1100, 864, 1135, 898, 91, 91.6, C.black, 0.2);
  cyl(1117, 903, 90, 115, 2, C.steel); box(1115, 888, 1119, 904, 113, 116, C.steel, 1);
  box(1228, 736, 1280, 794, 90, 91, C.black, 0.4);
  for (const [x, y] of [[1240, 750], [1265, 750], [1240, 780], [1265, 780]]) cyl(x, y, 91, 91.5, 9, C.steel);

  return g;
}
