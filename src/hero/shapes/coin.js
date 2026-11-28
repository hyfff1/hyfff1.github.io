import { seededRandom } from '../random.js';

export function createCoinShape(count, radius = 1.35, depth = 0.12) {
  const random = seededRandom(118);
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    const angle = random() * Math.PI * 2;
    const edge = random() < 0.12;
    const r = edge ? radius : Math.sqrt(random()) * radius;
    positions[i * 3] = Math.cos(angle) * r;
    positions[i * 3 + 1] = Math.sin(angle) * r;
    positions[i * 3 + 2] = edge ? (random() - 0.5) * depth : (random() > 0.5 ? 1 : -1) * depth * 0.5;
  }
  return positions;
}
