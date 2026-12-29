import test from 'node:test';
import assert from 'node:assert/strict';
import { selectRepos, mergeRepos, readReadme } from '../src/shared/github.js';

const repo = (name, extra = {}) => ({ name, html_url: `https://github.com/hyfff1/${name}`, description: null, language: 'Python', homepage: null, pushed_at: '2026-12-25T04:44:07Z', fork: false, archived: false, private: false, ...extra });

test('only the owner’s own public work is listed, newest first', () => {
  const list = selectRepos([repo('old'), repo('new', { pushed_at: '2027-01-02T00:00:00Z' }), repo('forked', { fork: true }), repo('secret', { private: true }), repo('done', { archived: true }), repo('hyfff1'), repo('hyfff1.github.io')]);
  assert.deepEqual(list.map((r) => r.name), ['new', 'old']);
});

test('a homepage that is not https is dropped', () => {
  assert.equal(selectRepos([repo('a', { homepage: 'javascript:alert(1)' })])[0].homepage, '');
});

test('live facts win and saved README text stays', () => {
  const merged = mergeRepos([{ name: 'a', title: 'A project', summary: 'Kept.', pushed: '2026-01-01' }], [{ name: 'a', pushed: '2026-02-02' }, { name: 'b', pushed: '2026-02-01' }]);
  assert.deepEqual(merged, [{ name: 'a', title: 'A project', summary: 'Kept.', pushed: '2026-02-02' }, { name: 'b', title: '', summary: '', pushed: '2026-02-01' }]);
});

test('README title and first paragraph are read without images, code or lists', () => {
  const { title, summary } = readReadme('# My **tool**\n\n![shot](a.png)\n\n```\n# not this\n```\n\n- list\n\nIt finds [things](http://x) for `you` quickly.\n\nMore.');
  assert.equal(title, 'My tool');
  assert.equal(summary, 'It finds things for you quickly.');
});
