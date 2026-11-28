import test from 'node:test';
import assert from 'node:assert/strict';
import { createWindowStore } from '../src/os/windows.js';

test('one app has one window and focus raises z-index', () => {
  const store = createWindowStore();
  store.open('about'); store.open('projects'); store.open('about');
  assert.equal(store.windows.length, 2);
  assert.equal(store.focused, 'about');
  assert.ok(store.get('about').z > store.get('projects').z);
});

test('close, minimize and focus never create unknown windows', () => {
  const store = createWindowStore();
  store.open('about'); store.open('projects');
  store.minimize('projects');
  assert.equal(store.get('projects').minimized, true);
  assert.equal(store.focused, 'about');
  store.focus('projects');
  assert.equal(store.get('projects').minimized, false);
  assert.equal(store.focused, 'projects');
  store.close('projects');
  assert.equal(store.windows.length, 1);
  store.close('missing'); store.minimize('missing'); store.focus('missing');
  assert.equal(store.windows.length, 1);
});

test('window positions stay within the fixed desktop bounds', () => {
  const store = createWindowStore();
  for (const app of ['about', 'experience', 'projects', 'report', 'runsim', 'resume', 'terminal', 'contact']) store.open(app);
  for (const window of store.windows) {
    assert.ok(window.x >= 0 && window.x + window.width <= 1280);
    assert.ok(window.y >= 0 && window.y + window.height <= 960);
  }
});
