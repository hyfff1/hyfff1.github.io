// Reads the public repositories of the site's owner and writes src/content/repos.json.
// Runs before every deploy (see .github/workflows/deploy.yml) and once a day. Usage: npm run sync
// If GitHub cannot be reached, the last saved list stays in place and the build goes on.
import { readFileSync, writeFileSync } from 'node:fs';
import { fetchRepos, readReadme, GITHUB_USER } from '../src/shared/github.js';

const file = new URL('../src/content/repos.json', import.meta.url);
const token = process.env.GITHUB_TOKEN;
const headers = token ? { authorization: `Bearer ${token}` } : {};
try {
  const old = new Map(JSON.parse(readFileSync(file, 'utf8')).map((r) => [r.name, r]));
  const repos = await fetchRepos(headers);
  const full = await Promise.all(repos.map(async (repo) => {
    const response = await fetch(`https://api.github.com/repos/${GITHUB_USER}/${repo.name}/readme`, { headers: { ...headers, accept: 'application/vnd.github.raw+json' } });
    if (response.status === 404) return { ...repo, title: '', summary: '' };
    if (!response.ok) return { title: '', summary: '', ...old.get(repo.name), ...repo };
    return { ...repo, ...readReadme(await response.text()) };
  }));
  writeFileSync(file, `${JSON.stringify(full, null, 2)}\n`);
  console.log(`Synced ${full.length} public repositories: ${full.map((r) => r.name).join(', ')}`);
} catch (error) {
  console.warn(`Kept the saved repository list. ${error.message}`);
}
