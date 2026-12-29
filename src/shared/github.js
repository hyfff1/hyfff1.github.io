// Which public repositories the site shows, and how one is described.
// Used twice: by scripts/sync-github.mjs at build time, and in the browser to pick up anything newer.
export const GITHUB_USER = 'hyfff1';
const HIDDEN = new Set([GITHUB_USER, `${GITHUB_USER}.github.io`]); // the profile page and this site

/** GitHub API list -> the few fields the site needs. Forks, archived and private repositories are left out. */
export function selectRepos(list) {
  return list
    .filter((r) => !r.fork && !r.archived && !r.private && !HIDDEN.has(r.name))
    .map((r) => ({
      name: r.name, url: r.html_url, description: r.description || '', language: r.language || '',
      homepage: /^https:\/\//.test(r.homepage || '') ? r.homepage : '', pushed: r.pushed_at.slice(0, 10),
    }))
    .sort((a, b) => b.pushed.localeCompare(a.pushed) || a.name.localeCompare(b.name));
}

const plain = (text) => text
  .replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
  .replace(/<[^>]+>/g, '').replace(/[*`]|\b_|_\b/g, '').replace(/\s+/g, ' ').trim();

/** Title and first real paragraph of a README, in the repository's own words. */
export function readReadme(markdown = '') {
  const text = markdown.replace(/```[\s\S]*?```/g, '');
  const title = plain(text.match(/^#\s+(.+)$/m)?.[1] || '');
  const summary = text.split(/\n\s*\n/).map((block) => block.trim())
    .filter((block) => block && !/^(#|!\[|\[!\[|\||>|[-*]\s|\d+\.\s|<)/.test(block)).map(plain)
    .find((block) => block.length > 15) || '';
  return { title, summary: summary.length > 220 ? `${summary.slice(0, 217).replace(/\s+\S*$/, '')}…` : summary };
}

/** Newer facts win; README text found at build time is kept. */
export function mergeRepos(baked, live) {
  const known = new Map(baked.map((r) => [r.name, r]));
  return live.map((r) => ({ title: '', summary: '', ...known.get(r.name), ...r }));
}

export async function fetchRepos(headers = {}) {
  const response = await fetch(`https://api.github.com/users/${GITHUB_USER}/repos?per_page=100&sort=pushed`, { headers: { accept: 'application/vnd.github+json', ...headers } });
  if (!response.ok) throw new Error(`GitHub answered ${response.status}`);
  return selectRepos(await response.json());
}
