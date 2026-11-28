import { createSmallWorld, layoutNetwork } from '../network-model.js';
import { seededRandom } from '../random.js';

export function createNetworkShape(count, config) {
  const graph = createSmallWorld(config.nodes, config.k, config.rewire, config.seed);
  const layout = layoutNetwork(graph, config.seed);
  const random = seededRandom(207);
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    const node = i % config.nodes;
    positions[i * 3] = layout[node * 3] + (random() - 0.5) * 0.12;
    positions[i * 3 + 1] = layout[node * 3 + 1] + (random() - 0.5) * 0.12;
    positions[i * 3 + 2] = layout[node * 3 + 2] + (random() - 0.5) * 0.12;
  }
  return positions;
}
