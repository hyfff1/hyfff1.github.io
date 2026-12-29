import test from 'node:test';
import assert from 'node:assert/strict';
import curve from '../src/content/backtest.json' with { type: 'json' };
import { buildFormations, curvePoint, hopsFrom, LAYERS } from '../src/scene/formations.js';
import { wide, narrow } from '../src/scene/layouts.js';

for (const n of [540, 190]) {
  test(`every formation places all ${n} nodes and links only real ones`, () => {
    for (const [name, f] of Object.entries(buildFormations(n, curve))) {
      assert.equal(f.pos.length, n * 3, name);
      assert.ok(f.pos.every(Number.isFinite) && f.size.every((s) => s > 0), name);
      assert.ok(f.edges.every((i) => i < n), name);
      if (name !== 'scatter') assert.ok(wide[name] && narrow[name], `${name} needs a layout`);
    }
  });
}

test('the finance shape is the published backtest, start to end', () => {
  const f = buildFormations(540, curve).finance;
  const per = Math.floor(540 * 0.36);
  const end = curvePoint(1.68, 1);
  assert.ok(Math.abs(f.pos[(per - 1) * 3] - end[0]) < 1e-4 && Math.abs(f.pos[(per - 1) * 3 + 1] - end[1]) < 1e-2);
  assert.equal(curve.portfolio.at(-1), 1.68);
  assert.ok(Math.abs(curve.voo.at(-1) - 1.9) < 0.005);
});

test('the AI shape has one layer for each quality gate', () => {
  const f = buildFormations(540, curve).neural;
  const xs = new Set();
  for (let i = 0; i < 540; i += 1) if (f.flow.a[i] < 0) xs.add(f.pos[i * 3].toFixed(3));
  assert.equal(xs.size, LAYERS);
});

test('a pulse reaches the whole final sphere', () => {
  const f = buildFormations(190, curve).whole;
  const reached = hopsFrom(f, 0).filter((h) => h >= 0).length;
  assert.ok(reached > 150);
});
