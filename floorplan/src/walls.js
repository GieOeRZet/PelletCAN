// Jedna szczelna siatka z prostopadłościennych stref.
// Wszystkie współrzędne tworzą globalną siatkę; emitowane są wyłącznie ściany na granicy
// pełne/puste. Brak ścian wewnętrznych i T-złączy = brak widocznych łączeń pod oknami i w nadprożach.

/** solids/voids: {x0,y0,z0,x1,y1,z1, tag}. Późniejszy solid nadpisuje tag, void wycina. */
export function buildMesh(solids, voids) {
  const all = [...solids, ...voids];
  const axis = (a, b) => [...new Set(all.flatMap(s => [s[a], s[b]]))].sort((p, q) => p - q);
  const xs = axis('x0', 'x1'), ys = axis('y0', 'y1'), zs = axis('z0', 'z1');
  const nx = xs.length - 1, ny = ys.length - 1, nz = zs.length - 1;
  const cell = new Array(nx * ny * nz).fill(null);
  const at = (i, j, k) => (i < 0 || j < 0 || k < 0 || i >= nx || j >= ny || k >= nz)
    ? null : cell[i + nx * (j + ny * k)];
  const fill = (s, v) => {
    const i0 = xs.indexOf(s.x0), i1 = xs.indexOf(s.x1), j0 = ys.indexOf(s.y0), j1 = ys.indexOf(s.y1);
    const k0 = zs.indexOf(s.z0), k1 = zs.indexOf(s.z1);
    for (let k = k0; k < k1; k++) for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++)
      cell[i + nx * (j + ny * k)] = v;
  };
  solids.forEach(s => fill(s, s.tag));
  voids.forEach(s => fill(s, null));

  const faces = [];   // {tag, dir:[dx,dy,dz], pts:[[x,y,z]x4]}  CCW patrząc od zewnątrz (układ planu)
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const tag = at(i, j, k);
    if (tag === null) continue;
    const [a, b, c, d, e, f] = [xs[i], xs[i + 1], ys[j], ys[j + 1], zs[k], zs[k + 1]];
    const add = (dir, pts) => {
      if (at(i + dir[0], j + dir[1], k + dir[2]) === null) faces.push({ tag, dir, pts });
    };
    add([1, 0, 0],  [[b, c, e], [b, d, e], [b, d, f], [b, c, f]]);
    add([-1, 0, 0], [[a, d, e], [a, c, e], [a, c, f], [a, d, f]]);
    add([0, 1, 0],  [[b, d, e], [a, d, e], [a, d, f], [b, d, f]]);
    add([0, -1, 0], [[a, c, e], [b, c, e], [b, c, f], [a, c, f]]);
    add([0, 0, 1],  [[a, c, f], [b, c, f], [b, d, f], [a, d, f]]);
    add([0, 0, -1], [[a, d, e], [b, d, e], [b, c, e], [a, c, e]]);
  }
  return faces;
}
