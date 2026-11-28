import test from 'node:test';
import assert from 'node:assert/strict';
import { createNetworkShape } from '../src/hero/shapes/network.js';
import { createBarsShape } from '../src/hero/shapes/bars.js';
import { createSurfaceShape } from '../src/hero/shapes/surface.js';

const scores = Array.from({ length: 48 }, (_, index) => ({ ticker: `T${index}`, score: index / 47 }));

test('all chapter shapes preserve the shared particle buffer', () => {
  for (const points of [
    createNetworkShape(4000, { nodes: 40, k: 4, rewire: 0.1, seed: 42 }),
    createBarsShape(4000, { cols: 8, rows: 6 }, scores),
    createSurfaceShape(4000, { grid: 60 }),
  ]) {
    assert.equal(points.length, 12000);
    assert.ok(points.every(Number.isFinite));
  }
});
