import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { homePage, casePage } from './src/render/pages.js';
import { context, esc, casePath } from './src/render/parts.js';
import { CASE_ORDER } from './src/content/cases.js';

const SITE = 'https://hyfff1.github.io/';

/** Writes each page's full English text and its search and share tags into the HTML file. */
function prerender() {
  return {
    name: 'prerender',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        if (!html.includes('<!--page-->')) return html;
        const slug = html.match(/data-slug="([^"]+)"/)?.[1];
        const x = context('en');
        const page = slug ? casePage(x, slug) : homePage(x);
        const url = SITE + (slug ? casePath(slug) : '');
        const person = { '@context': 'https://schema.org', '@type': 'Person', name: 'LAM Wan Fung', alternateName: ['Eric Lam', '林雲烽'], url: SITE, email: `mailto:${x.id.email}`, sameAs: [x.id.github, x.id.linkedin], affiliation: { '@type': 'CollegeOrUniversity', name: 'The Hong Kong University of Science and Technology' } };
        const head = `<title>${esc(page.title)}</title>
  <meta name="description" content="${esc(page.description)}">
  <link rel="canonical" href="${url}">
  <meta name="theme-color" content="#f7f8fa">
  <meta property="og:type" content="website"><meta property="og:title" content="${esc(page.title)}"><meta property="og:description" content="${esc(page.description)}">
  <meta property="og:url" content="${url}"><meta property="og:image" content="${SITE}img/og.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  ${slug ? '' : `<script type="application/ld+json">${JSON.stringify(person)}</script>`}
  <script>${readFileSync(resolve(__dirname, 'src/shared/head.js'), 'utf8').replace(/^\/\/.*$/gm, '').trim()}</script>`;
        return html.replace('<!--head-->', () => head).replace('<!--page-->', () => page.html);
      },
    },
    generateBundle() {
      const urls = ['', ...CASE_ORDER.map(casePath)];
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map((u) => `<url><loc>${SITE}${u}</loc></url>`).join('')}</urlset>\n` });
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `User-agent: *\nAllow: /\nSitemap: ${SITE}sitemap.xml\n` });
    },
  };
}

export default defineConfig({
  plugins: [prerender()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        ...Object.fromEntries(CASE_ORDER.map((slug) => [`work-${slug}`, resolve(__dirname, `work/${slug}/index.html`)])),
        desk: resolve(__dirname, 'desk/index.html'),
        os: resolve(__dirname, 'os/index.html'),
      },
    },
  },
});
