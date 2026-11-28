import test from 'node:test';
import assert from 'node:assert/strict';
import { loadFactorData } from '../src/hero/factor-data.js';

const sample = { updated: '2026-01-01', scores: [{ ticker: 'AAPL', score: 1.2 }], nav: [{ date: '2026-01-01', portfolio: 1, voo: 1 }] };

test('sample fallback is explicit when the live report fails', async () => {
  const result = await loadFactorData(async () => { throw new Error('offline'); }, async () => sample);
  assert.equal(result.isSample, true);
  assert.deepEqual(result.data, sample);
});

test('valid live report is not labelled as sample', async () => {
  const result = await loadFactorData(async () => sample, async () => { throw new Error('unused'); });
  assert.equal(result.isSample, false);
});
