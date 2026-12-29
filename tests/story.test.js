import test from 'node:test';
import assert from 'node:assert/strict';
import { sampleStops } from '../src/home/story.js';

const stops = [
  { form: 'venn', opacity: 1, start: 0, end: 100 },
  { form: 'drift', opacity: 1, start: 500, end: 700 },
  { form: 'trio', opacity: 1, start: 1200, end: 1400 },
];

test('a formation holds, then travels to the next as the page scrolls', () => {
  assert.equal(sampleStops(stops, 50).k, 0);
  const half = sampleStops(stops, 300);
  assert.deepEqual([half.from, half.to, half.k], ['venn', 'drift', 0.5]);
  assert.equal(sampleStops(stops, 600).from, 'drift');
  assert.equal(sampleStops(stops, 600).fromHold, 0.5);
  assert.equal(sampleStops(stops, 9999).to, 'trio');
});

test('the picture depends on position only, so scrolling back replays it in reverse', () => {
  const down = [], up = [];
  for (let y = 0; y <= 1500; y += 50) down.push(JSON.stringify(sampleStops(stops, y)));
  for (let y = 1500; y >= 0; y -= 50) up.unshift(JSON.stringify(sampleStops(stops, y)));
  assert.deepEqual(down, up);
});
