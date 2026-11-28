import test from 'node:test';
import assert from 'node:assert/strict';
import content from '../src/content/content.json' with { type: 'json' };

const keys = (value, prefix = '') => Object.entries(value).flatMap(([key, item]) =>
  item && typeof item === 'object' && !Array.isArray(item)
    ? keys(item, `${prefix}${key}.`)
    : `${prefix}${key}`
).sort();

test('languages have matching key shapes and required identity', () => {
  assert.deepEqual(keys(content.zh), keys(content.en));
  assert.equal(content.en.identity.name, 'LAM Wan Fung (Eric)');
  assert.match(content.en.hero.role, /Decision Analytics/);
});

test('content keeps unknown real metrics explicit', () => {
  const serialized = JSON.stringify(content);
  assert.ok(serialized.includes('[待填]'));
  assert.ok(!serialized.includes('projects.p2'));
});
