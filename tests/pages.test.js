import test from 'node:test';
import assert from 'node:assert/strict';
import { home } from '../src/content/home.js';
import { cases, CASE_ORDER } from '../src/content/cases.js';
import { existsSync } from 'node:fs';

const shape = (value) => (Array.isArray(value) ? value.map(shape) : value && typeof value === 'object' ? Object.fromEntries(Object.entries(value).map(([k, v]) => [k, shape(v)])) : typeof value);

test('both languages carry the same home page content', () => {
  const [en, zh] = ['en', 'zh'].map((lang) => { const copy = structuredClone(home[lang]); copy.hero.title = copy.contact.title = 'lines'; return shape(copy); });
  assert.deepEqual(zh, en);
});

test('every project has a page, both languages, and the same blocks in each', () => {
  for (const slug of CASE_ORDER) {
    assert.ok(existsSync(new URL(`../work/${slug}/index.html`, import.meta.url)), slug);
    const { en, zh } = cases[slug];
    assert.deepEqual(zh.blocks.map((b) => [b[0], Array.isArray(b[1]) ? b[1].length : 0]), en.blocks.map((b) => [b[0], Array.isArray(b[1]) ? b[1].length : 0]), slug);
    assert.deepEqual(Object.keys(zh), Object.keys(en), slug);
  }
});

test('nothing still says it is a placeholder', () => {
  assert.ok(!/待填|待补充|TODO|lorem/i.test(JSON.stringify([home, cases])));
});
