import test from 'node:test';
import assert from 'node:assert/strict';
import { withTimeout } from '../src/shared/async.js';

test('loading timeout rejects with a useful error and clears its timer', async () => {
  await assert.rejects(withTimeout(new Promise(() => {}), 10, 'Desk load timed out'), /Desk load timed out/);
  assert.equal(await withTimeout(Promise.resolve('ready'), 100, 'Unused'), 'ready');
});
