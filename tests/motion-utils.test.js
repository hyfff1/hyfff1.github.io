import test from 'node:test';
import assert from 'node:assert/strict';
import { motion } from '../src/config/motion.js';
import { isMotionEnabled } from '../src/shared/motion-utils.js';

test('motion registry contains every specified numbered effect', () => {
  for (const family of ['global', 'hero', 'body', 'desk', 'os']) assert.ok(motion[family]);
  const expected = [
    ...Array.from({ length: 5 }, (_, i) => `G${i + 1}`),
    ...Array.from({ length: 12 }, (_, i) => `H${i + 1}`),
    ...Array.from({ length: 8 }, (_, i) => `M${i + 1}`),
    ...Array.from({ length: 12 }, (_, i) => `D${i + 1}`),
    ...Array.from({ length: 8 }, (_, i) => `O${i + 1}`),
  ];
  assert.deepEqual(Object.keys(motion.registry).sort(), expected.sort());
});

test('reduced motion overrides configuration and custom cursor is off by default', () => {
  assert.equal(isMotionEnabled('H3', { reducedMotion: true }), false);
  assert.equal(isMotionEnabled('G3'), false);
  assert.equal(isMotionEnabled('H3'), true);
});
