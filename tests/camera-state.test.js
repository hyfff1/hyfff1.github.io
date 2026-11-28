import test from 'node:test';
import assert from 'node:assert/strict';
import { nextCameraState } from '../src/desk/camera-state.js';

test('camera follows LOADING → IDLE → DESK ⇄ MONITOR', () => {
  assert.equal(nextCameraState('LOADING', { type: 'READY' }), 'IDLE');
  assert.equal(nextCameraState('IDLE', { type: 'START' }), 'DESK');
  assert.equal(nextCameraState('DESK', { type: 'MONITOR' }), 'MONITOR');
  assert.equal(nextCameraState('MONITOR', { type: 'ESCAPE' }), 'DESK');
});

test('desk returns to idle after timeout and ignores unknown events', () => {
  assert.equal(nextCameraState('DESK', { type: 'TIMEOUT' }), 'IDLE');
  assert.equal(nextCameraState('MONITOR', { type: 'START' }), 'MONITOR');
  assert.equal(nextCameraState('LOADING', { type: 'START' }), 'LOADING');
  assert.equal(nextCameraState('DESK', { type: 'OTHER' }), 'DESK');
});
