import test from 'node:test';
import assert from 'node:assert/strict';
import { breadthFirstOrder, createSmallWorld, layoutNetwork } from '../src/hero/network-model.js';

test('BFS visits every reachable node once from a clicked source', () => {
  assert.deepEqual(breadthFirstOrder([[1, 2], [0, 2], [0, 1]], 0), [0, 1, 2]);
});

test('small-world graph is deterministic and preserves node degree', () => {
  const graph = createSmallWorld(40, 4, 0.1, 42);
  assert.equal(graph.length, 40);
  assert.deepEqual(graph, createSmallWorld(40, 4, 0.1, 42));
  graph.forEach((neighbors) => assert.equal(neighbors.length, 4));
  const layout = layoutNetwork(graph, 42);
  assert.equal(layout.length, 120);
  assert.ok(layout.every(Number.isFinite));
  for (let index = 0; index < layout.length; index += 3) {
    assert.ok(Math.abs(layout[index]) <= 2.3, `node ${index / 3} x is inside the camera composition`);
    assert.ok(Math.abs(layout[index + 1]) <= 1.6, `node ${index / 3} y is inside the camera composition`);
    assert.ok(Math.abs(layout[index + 2]) <= 0.7, `node ${index / 3} z has bounded depth`);
  }
});
