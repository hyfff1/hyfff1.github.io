import { seededRandom } from '../random.js';

export function createExitShape(count, distance = 3) {
  const random = seededRandom(912);
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    const z = random() * 2 - 1;
    const angle = random() * Math.PI * 2;
    const radial = Math.sqrt(1 - z * z);
    const length = distance * (0.75 + random() * 0.25);
    positions[i * 3] = Math.cos(angle) * radial * length;
    positions[i * 3 + 1] = Math.sin(angle) * radial * length;
    positions[i * 3 + 2] = z * length;
  }
  return positions;
}
