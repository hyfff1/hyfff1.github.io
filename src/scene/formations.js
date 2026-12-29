// Every shape the network can take. Pure maths, no Three.js, so it can be unit-tested
// and reused by scripts/generate-posters.mjs for the static fallback.
//
// A formation is { pos, size, tone, edges, flow }:
//   pos   Float32Array n*3   position in world units
//   size  Float32Array n     node radius
//   tone  Float32Array n     0 blue-grey, 1 accent blue, 2 deep blue
//   edges Uint16Array  m*2   node index pairs
//   flow  null, or { a, b, lift } per node: nodes that travel between two others (a = -1: does not travel)
import { seededRandom } from './random.js';

const TAU = Math.PI * 2;
const GOLDEN = Math.PI * (3 - Math.sqrt(5));
export const FIELDS = 3;
const VENN_RADIUS = 1.12;
export const VENN_CENTRES = [90, 210, 330].map((deg, i) => {
  const a = deg / 180 * Math.PI;
  return [Math.cos(a) * 0.72, Math.sin(a) * 0.72 - 0.08, [0.16, -0.12, 0.05][i]];
});

function make(n) {
  return { pos: new Float32Array(n * 3), size: new Float32Array(n), tone: new Float32Array(n), edges: [], flow: null };
}
function put(f, i, x, y, z, size, tone) {
  f.pos[i * 3] = x; f.pos[i * 3 + 1] = y; f.pos[i * 3 + 2] = z;
  f.size[i] = size; f.tone[i] = tone;
}
function fibonacci(i, count) {
  const y = 1 - (i + 0.5) / count * 2;
  const r = Math.sqrt(1 - y * y);
  return [Math.cos(GOLDEN * i) * r, y, Math.sin(GOLDEN * i) * r];
}
const dist2 = (p, a, b) => (p[a * 3] - p[b * 3]) ** 2 + (p[a * 3 + 1] - p[b * 3 + 1]) ** 2 + (p[a * 3 + 2] - p[b * 3 + 2]) ** 2;

function nearest(pos, from, candidates, k, max = Infinity) {
  const best = [];
  for (const c of candidates) {
    if (c === from) continue;
    const d = dist2(pos, from, c);
    if (d > max * max) continue;
    if (best.length < k || d < best[best.length - 1][0]) {
      best.push([d, c]); best.sort((x, y) => x[0] - y[0]);
      if (best.length > k) best.pop();
    }
  }
  return best.map(([, c]) => c);
}
function link(pairs, a, b) { if (a !== b) pairs.add(a < b ? a * 65536 + b : b * 65536 + a); }
const unpack = (pairs) => Uint16Array.from([...pairs].flatMap((key) => [Math.floor(key / 65536), key % 65536]));

/** Local shell coordinates of one field, shared by every formation built from the three spheres. */
function shells(n, random) {
  const counts = [0, 0, 0];
  for (let i = 0; i < n; i += 1) counts[i % FIELDS] += 1;
  const local = new Float32Array(n * 3);
  for (let i = 0; i < n; i += 1) {
    const [x, y, z] = fibonacci(Math.floor(i / FIELDS), counts[i % FIELDS]);
    const wobble = 1 + 0.05 * Math.sin(x * 4 + i % 3) + (random() - 0.5) * 0.05;
    local.set([x * wobble, y * wobble, z * wobble], i * 3);
  }
  const pairs = new Set();
  for (let g = 0; g < FIELDS; g += 1) {
    const members = [];
    for (let i = g; i < n; i += FIELDS) members.push(i);
    for (const i of members) for (const j of nearest(local, i, members, 3)) link(pairs, i, j);
  }
  return { local, pairs };
}

/** Hero: three spheres that overlap. Nodes inside the overlap carry the accent. */
function venn(n, base, random) {
  const f = make(n);
  for (let i = 0; i < n; i += 1) {
    const c = VENN_CENTRES[i % 3];
    f.pos.set([0, 1, 2].map((k) => base.local[i * 3 + k] * VENN_RADIUS + c[k]), i * 3);
  }
  const inside = [];
  for (let i = 0; i < n; i += 1) {
    let shared = 0;
    VENN_CENTRES.forEach((c, g) => {
      if (g !== i % 3 && Math.hypot(f.pos[i * 3] - c[0], f.pos[i * 3 + 1] - c[1], f.pos[i * 3 + 2] - c[2]) < VENN_RADIUS) shared += 1;
    });
    if (shared) inside.push(i);
    f.tone[i] = [0.08, 1, 1.7][shared];
    f.size[i] = [0.021, 0.034, 0.05][shared] * (0.75 + random() * 0.6);
  }
  const pairs = new Set(base.pairs);
  for (const i of inside) {
    for (const j of nearest(f.pos, i, inside.filter((c) => c % 3 !== i % 3), 1, 0.55)) link(pairs, i, j);
  }
  f.edges = unpack(pairs);
  return f;
}

function threeSpheres(n, base, random, centres, radius, tones, jitter = 0) {
  const f = make(n);
  for (let i = 0; i < n; i += 1) {
    const c = centres[i % 3];
    const j = () => (random() - 0.5) * jitter;
    put(f, i, base.local[i * 3] * radius + c[0] + j(), base.local[i * 3 + 1] * radius + c[1] + j(), base.local[i * 3 + 2] * radius + c[2] + j(),
      0.02 + random() * 0.02, tones[i % 3] + (random() < 0.12 ? 0.7 : 0));
  }
  f.edges = unpack(base.pairs);
  return f;
}

/** Finance: the real weekly equity curves of the factor portfolio and VOO, standing over a floor grid. */
export const CURVE = { width: 4.6, height: 2.5, min: 0.9, max: 2.2 };
export function curvePoint(value, t) {
  return [(t - 0.5) * CURVE.width, ((value - CURVE.min) / (CURVE.max - CURVE.min) - 0.5) * CURVE.height];
}
function finance(n, curve, random) {
  const f = make(n);
  const pairs = new Set();
  const perLine = Math.floor(n * 0.36);
  const at = (series, u) => {
    const x = u * (curve.t.length - 1), i = Math.min(curve.t.length - 2, Math.floor(x)), k = x - i;
    return curvePoint(series[i] + (series[i + 1] - series[i]) * k, curve.t[i] + (curve.t[i + 1] - curve.t[i]) * k);
  };
  [[curve.portfolio, 0.42, 1, 0.032], [curve.voo, -0.42, 0.25, 0.027]].forEach(([series, z, tone, size], line) => {
    for (let k = 0; k < perLine; k += 1) {
      const i = line * perLine + k;
      const [x, y] = at(series, k / (perLine - 1));
      const last = k === perLine - 1;
      put(f, i, x, y, z, last ? 0.085 : size, last ? (line ? 0.4 : 1.6) : tone);
      if (k) link(pairs, i - 1, i);
    }
  });
  const rest = n - perLine * 2;
  const rows = 5, columns = Math.floor(rest / rows), start = perLine * 2;
  const floorY = -CURVE.height / 2 - 0.12;
  for (let i = start; i < n; i += 1) {
    const k = i - start, row = Math.min(rows - 1, Math.floor(k / columns)), column = k - row * columns;
    const x = column < columns ? (column / (columns - 1) - 0.5) * CURVE.width : (random() - 0.5) * CURVE.width;
    put(f, i, x, floorY, (row / (rows - 1) - 0.5) * 1.7, 0.012, 0);
    if (column > 0 && column < columns) link(pairs, i - 1, i);
    if (row > 0 && column < columns) link(pairs, i, i - columns);
  }
  // Drop lines tie the curves to the floor, so the depth reads.
  for (let k = 0; k < perLine; k += Math.max(4, Math.floor(perLine / 26))) {
    const column = Math.round(k / (perLine - 1) * (columns - 1));
    link(pairs, k, start + columns * 3 + column);
    link(pairs, perLine + k, start + columns + column);
  }
  f.edges = unpack(pairs);
  return f;
}

/** AI: eight layers, one for each quality gate in the admissions-system framework. */
export const LAYERS = 8;
function neural(n, random) {
  const f = make(n);
  const pairs = new Set();
  const fixed = Math.floor(n * 0.62);
  const weights = [0.75, 1.1, 1.35, 1.2, 1.2, 1.35, 1.1, 0.6];
  const total = weights.reduce((a, b) => a + b);
  const layers = [];
  let i = 0;
  weights.forEach((w, layer) => {
    const count = layer === LAYERS - 1 ? fixed - i : Math.round(fixed * w / total);
    const members = [];
    const radius = 0.62 + w * 0.52;
    for (let k = 0; k < count; k += 1, i += 1) {
      const r = Math.sqrt((k + 0.5) / count) * radius, a = GOLDEN * k + layer * 0.4;
      put(f, i, (layer / (LAYERS - 1) - 0.5) * 4.5, Math.sin(a) * r, Math.cos(a) * r * 0.8,
        0.026 + random() * 0.016, layer % 2 ? 0.15 : 0.95);
      members.push(i);
    }
    layers.push(members);
  });
  const wires = [];
  for (let l = 0; l < LAYERS - 1; l += 1) {
    for (const a of layers[l]) for (const b of nearest(f.pos.map((v, k) => (k % 3 ? v : 0)), a, layers[l + 1], 6).filter((_, k) => k % 2 === 0)) {
      link(pairs, a, b); wires.push([a, b]);
    }
  }
  f.flow = { a: new Int16Array(n).fill(-1), b: new Int16Array(n), lift: 0 };
  for (; i < n; i += 1) {
    const [a, b] = wires[Math.floor(random() * wires.length)];
    put(f, i, f.pos[a * 3], f.pos[a * 3 + 1], f.pos[a * 3 + 2], 0.014, 1.2);
    f.flow.a[i] = a; f.flow.b[i] = b;
  }
  f.edges = unpack(pairs);
  return f;
}

/** Investment banking: an abstract skyline, with capital moving between rooftops. */
function skyline(n, random) {
  const f = make(n);
  const pairs = new Set();
  const flowing = Math.floor(n * 0.12);
  let floors = Math.floor((n - flowing) / 4);
  const plan = [[-1.95, 0.35, 0.6], [-1.3, -0.45, 1.0], [-0.72, 0.4, 0.78], [-0.05, -0.2, 1.65], [0.62, 0.45, 1.05], [1.15, -0.5, 1.35], [1.85, 0.2, 0.7]];
  const total = plan.reduce((s, p) => s + p[2], 0);
  const budget = floors;
  const roofs = [];
  let i = 0;
  const base = -1.35, half = 0.2;
  plan.forEach(([x, z, weight], tower) => {
    const count = tower === plan.length - 1 ? floors : Math.max(3, Math.round(budget * weight / total));
    floors -= count;
    const height = weight * 1.62;
    for (let level = 0; level < count; level += 1) {
      const y = base + level / (count - 1) * height;
      const taper = half * (1 - 0.22 * level / count);
      for (let corner = 0; corner < 4; corner += 1, i += 1) {
        const sx = corner === 0 || corner === 3 ? -1 : 1, sz = corner < 2 ? -1 : 1;
        const top = level === count - 1;
        put(f, i, x + sx * taper, y, z + sz * taper, top ? 0.036 : 0.019, top ? 1.5 : (tower === 3 ? 0.9 : 0.2));
        if (corner) link(pairs, i - 1, i); if (corner === 3) link(pairs, i - 3, i);
        if (level) link(pairs, i - 4, i);
        if (top && corner === 0) roofs.push(i);
      }
    }
  });
  f.flow = { a: new Int16Array(n).fill(-1), b: new Int16Array(n), lift: 0.55 };
  for (; i < n; i += 1) {
    const a = Math.floor(random() * roofs.length);
    const b = (a + 1 + Math.floor(random() * 2)) % roofs.length;
    put(f, i, f.pos[roofs[a] * 3], f.pos[roofs[a] * 3 + 1], f.pos[roofs[a] * 3 + 2], 0.02, 1);
    f.flow.a[i] = roofs[a]; f.flow.b[i] = roofs[b];
  }
  f.edges = unpack(pairs);
  return f;
}

/** Building: the nodes settle into one ordered surface. */
function plane(n, random) {
  const f = make(n);
  const pairs = new Set();
  const columns = Math.round(Math.sqrt(n * 2.1)), rows = Math.ceil(n / columns);
  for (let i = 0; i < n; i += 1) {
    const c = i % columns, r = Math.floor(i / columns);
    const x = (c / (columns - 1) - 0.5) * 9, z = (r / (rows - 1) - 0.5) * 4.4;
    put(f, i, x, Math.sin(x * 0.9 + z * 0.7) * 0.2 + Math.cos(z * 1.5) * 0.12, z, 0.02 + (random() < 0.08 ? 0.03 : 0), random() < 0.14 ? 1.1 : 0.15);
    if (c) link(pairs, i - 1, i);
    if (r) link(pairs, i - columns, i);
  }
  f.edges = unpack(pairs);
  return f;
}

/** Journey: three strands, one per field, that braid and then join. */
function braid(n) {
  const f = make(n);
  const pairs = new Set();
  const per = Math.floor(n / 3);
  for (let i = 0; i < n; i += 1) {
    const s = i % 3, k = Math.min(per - 1, Math.floor(i / 3)), t = k / (per - 1);
    const open = (1 - t) ** 0.8, phase = t * TAU * 2.4 + s / 3 * TAU;
    const spread = 0.12 + 0.62 * open;
    put(f, i, (t - 0.5) * 9.4, Math.sin(phase) * spread * open + 0.02 * s, Math.cos(phase) * spread * open, 0.02 + 0.018 * t, [0.1, 0.9, 1.5][s] * (1 - t) + t);
    if (i >= 3) link(pairs, i - 3, i);
    if (k % 7 === 0 && s) link(pairs, i - 1, i);
  }
  f.edges = unpack(pairs);
  return f;
}

/** Contact: one sphere. The three fields are no longer separate. */
function whole(n, random) {
  const f = make(n);
  const pairs = new Set();
  const all = [];
  for (let i = 0; i < n; i += 1) {
    const [x, y, z] = fibonacci(i, n);
    const inner = random() < 0.16 ? 0.55 + random() * 0.25 : 1;
    const r = 1.6 * inner * (1 + 0.03 * Math.sin(x * 5 + y * 3));
    put(f, i, x * r, y * r, z * r, 0.02 + random() * 0.026, random() < 0.62 ? 0.95 : 0.2 + (inner < 1 ? 1.4 : 0));
    all.push(i);
  }
  for (const i of all) for (const j of nearest(f.pos, i, all, 3)) link(pairs, i, j);
  f.edges = unpack(pairs);
  return f;
}

function scatter(n, random) {
  const f = make(n);
  for (let i = 0; i < n; i += 1) put(f, i, (random() - 0.5) * 11, (random() - 0.5) * 7, (random() - 0.5) * 5, 0.018, 0.1);
  f.edges = new Uint16Array();
  return f;
}

export function buildFormations(n, curve, { narrow = false } = {}) {
  const random = seededRandom(42);
  const base = shells(n, random);
  const trio = narrow
    ? [[0, 1.05, 0], [-0.98, -0.62, 0], [0.98, -0.62, 0]]
    : [[-2.75, 0, 0], [0, 0.12, -0.2], [2.75, 0, 0]];
  return {
    scatter: scatter(n, random),
    venn: venn(n, base, random),
    drift: threeSpheres(n, base, random, [[1.9, 2.1, -1.6], [-1.7, -0.6, -2.4], [2.4, -1.7, -0.6]], 1.25, [0.1, 0.1, 0.35], 0.5),
    trio: threeSpheres(n, base, random, trio, narrow ? 0.72 : 0.92, [0.95, 0.3, 1.45]),
    finance: finance(n, curve, random),
    neural: neural(n, random),
    skyline: skyline(n, random),
    plane: plane(n, random),
    braid: braid(n),
    whole: whole(n, random),
  };
}

/** Distance in edges from one node to every other; drives the click pulse. */
export function hopsFrom(formation, start) {
  const n = formation.size.length;
  const near = Array.from({ length: n }, () => []);
  for (let e = 0; e < formation.edges.length; e += 2) {
    const a = formation.edges[e], b = formation.edges[e + 1];
    near[a].push(b); near[b].push(a);
  }
  const hops = new Int16Array(n).fill(-1);
  hops[start] = 0;
  const queue = [start];
  for (let q = 0; q < queue.length; q += 1) for (const next of near[queue[q]]) {
    if (hops[next] < 0) { hops[next] = hops[queue[q]] + 1; queue.push(next); }
  }
  return hops;
}
