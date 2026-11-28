import test from 'node:test';
import assert from 'node:assert/strict';
import { createCoinShape } from '../src/hero/shapes/coin.js';
import { createExitShape } from '../src/hero/shapes/exit.js';

test('coin shape is finite, deterministic, and keeps particle count', () => {
  const points = createCoinShape(4000);
  assert.equal(points.length, 12000);
  assert.ok(points.every(Number.isFinite));
  assert.deepEqual(points, createCoinShape(4000));
});

test('exit shape uses the configured radial distance', () => {
  const points = createExitShape(100, 3);
  assert.equal(points.length, 300);
  assert.ok(points.every(Number.isFinite));
  const radius = Math.hypot(points[0], points[1], points[2]);
  assert.ok(radius > 2 && radius <= 3.001);
});
