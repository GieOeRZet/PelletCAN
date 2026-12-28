import { WALLS, DOORWAYS, WINDOWS, OUTSIDE, SIZE, GROUND_Z, DOOR_H } from './plan.js';
import { buildMesh } from './walls.js';

const box = ([x0, y0, x1, y1], z0, z1, tag) => ({ x0, y0, x1, y1, z0, z1, tag });

export function houseFaces(wallH) {
  // cokół pod całym domem (z uwzględnieniem uskoku przy wejściu)
  const plinth = [[0, 0, 1316, 862], [0, 862, 383.5, SIZE.d], [383.5, 862, 932.5, 894], [932.5, 862, 1316, SIZE.d]];
  const solids = [
    ...OUTSIDE.map(([x0, y0, x1, y1, z]) => box([x0, y0, x1, y1], GROUND_Z, z, 'deck')),
    ...plinth.map(r => box(r, GROUND_Z, 0, 'wall')),
    ...WALLS.map(r => box(r, 0, wallH, 'wall')),
  ];
  const voids = [
    ...DOORWAYS.map(r => box(r, 0, DOOR_H, null)),
    ...WINDOWS.map(w => box(w.rect, w.z0, w.z1, null)),
  ];
  return buildMesh(solids, voids);
}
