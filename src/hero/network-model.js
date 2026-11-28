import { seededRandom } from './random.js';

export function createSmallWorld(nodes = 40, k = 4, rewire = 0.1, seed = 42) {
  const random = seededRandom(seed);
  const sets = Array.from({ length: nodes }, () => new Set());
  const connect = (a, b) => { sets[a].add(b); sets[b].add(a); };
  const disconnect = (a, b) => { sets[a].delete(b); sets[b].delete(a); };
  for (let i = 0; i < nodes; i += 1) {
    for (let step = 1; step <= k / 2; step += 1) connect(i, (i + step) % nodes);
  }
  const edges = [];
  for (let i = 0; i < nodes; i += 1) for (let step = 1; step <= k / 2; step += 1) edges.push([i, (i + step) % nodes]);
  for (const [a, b] of edges) {
    if (!sets[a].has(b) || random() >= rewire) continue;
    for (let attempt = 0; attempt < nodes * 2; attempt += 1) {
      const c = Math.floor(random() * nodes);
      const candidates = [...sets[c]];
      const d = candidates[Math.floor(random() * candidates.length)];
      if (new Set([a, b, c, d]).size !== 4 || sets[a].has(d) || sets[b].has(c)) continue;
      disconnect(a, b); disconnect(c, d); connect(a, d); connect(b, c);
      break;
    }
  }
  return sets.map((neighbors) => [...neighbors].sort((a, b) => a - b));
}

export function breadthFirstOrder(graph, start = 0) {
  if (!graph[start]) return [];
  const queue = [start], visited = new Set([start]), order = [];
  while (queue.length) {
    const node = queue.shift();
    order.push(node);
    for (const neighbor of graph[node]) {
      if (!visited.has(neighbor)) { visited.add(neighbor); queue.push(neighbor); }
    }
  }
  return order;
}

export function graphEdges(graph) {
  const edges = [];
  graph.forEach((neighbors, node) => neighbors.forEach((neighbor) => { if (node < neighbor) edges.push([node, neighbor]); }));
  return edges;
}

export function layoutNetwork(graph, seed = 42) {
  const random = seededRandom(seed + 100);
  const count = graph.length;
  const points = Array.from({ length: count }, (_, index) => ({
    x: Math.cos(index / count * Math.PI * 2) * (1.8 + random() * 0.3),
    y: Math.sin(index / count * Math.PI * 2) * (1.8 + random() * 0.3),
    z: (random() - 0.5) * 0.8,
  }));
  const edges = graphEdges(graph);
  for (let iteration = 0; iteration < 100; iteration += 1) {
    const forces = points.map(() => ({ x: 0, y: 0, z: 0 }));
    for (let a = 0; a < count; a += 1) for (let b = a + 1; b < count; b += 1) {
      const dx = points[a].x - points[b].x, dy = points[a].y - points[b].y, dz = points[a].z - points[b].z;
      const distance2 = dx * dx + dy * dy + dz * dz + 0.08;
      const force = 0.006 / distance2;
      forces[a].x += dx * force; forces[a].y += dy * force; forces[a].z += dz * force;
      forces[b].x -= dx * force; forces[b].y -= dy * force; forces[b].z -= dz * force;
    }
    for (const [a, b] of edges) {
      const dx = points[b].x - points[a].x, dy = points[b].y - points[a].y, dz = points[b].z - points[a].z;
      forces[a].x += dx * 0.008; forces[a].y += dy * 0.008; forces[a].z += dz * 0.008;
      forces[b].x -= dx * 0.008; forces[b].y -= dy * 0.008; forces[b].z -= dz * 0.008;
    }
    points.forEach((point, index) => {
      point.x += Math.max(-0.08, Math.min(0.08, forces[index].x));
      point.y += Math.max(-0.08, Math.min(0.08, forces[index].y));
      point.z += Math.max(-0.08, Math.min(0.08, forces[index].z));
    });
  }
  // Iterative repulsion can expand the graph beyond the fixed hero camera.
  // Normalize around its centroid so every node remains inspectable.
  const center = points.reduce((sum, point) => ({ x: sum.x + point.x / count, y: sum.y + point.y / count, z: sum.z + point.z / count }), { x: 0, y: 0, z: 0 });
  points.forEach((point) => { point.x -= center.x; point.y -= center.y; point.z -= center.z; });
  const extent = Math.max(...points.flatMap((point) => [Math.abs(point.x) / 2.2, Math.abs(point.y) / 1.5, Math.abs(point.z) / 0.6]), 1);
  const positions = new Float32Array(count * 3);
  points.forEach((point, index) => positions.set([point.x / extent, point.y / extent, point.z / extent], index * 3));
  return positions;
}
