# LAM Wan Fung (Eric): portfolio site

Source of [hyfff1.github.io](https://hyfff1.github.io), my personal site in English and Chinese. One 3D network runs through the home page and changes shape as you scroll: three overlapping fields, my real backtest curve, a layered network, a skyline, and one sphere at the end.

| Page | What it does |
| --- | --- |
| `/` | The scroll story, projects, journey and contact |
| `/work/<project>/` | One page per project: problem, approach, result, limits |
| `/desk/`, `/os/` | A 3D desk, and the small desktop that runs on its monitor |

## Built with

Vite, plain JavaScript, Three.js and Lenis (GSAP for the desk). No UI framework.

- **Text first.** Every page is written into its HTML at build time, so it reads without JavaScript.
- **Scroll drives the picture.** The same scroll position always gives the same frame, forwards or back.
- **Projects update themselves.** The site reads my public GitHub repositories at every build, once a day, and again in the visitor's browser. A new public repository is listed without editing anything.
- **It steps down.** Phones get fewer nodes and a lower resolution. Reduced motion, data saving or no WebGL2 gets still pictures, with no 3D download.

## Run it locally

Node.js 22 or later.

```bash
npm install
npm run dev
npm test                          # unit tests
npx playwright install chromium   # first time only
npm run test:e2e                  # browser tests
npm run build                     # production build in dist/
```

Pushing to `main` tests, builds and publishes to GitHub Pages.

## Where to change things

| To change | Edit |
| --- | --- |
| Home page text | `src/content/home.js` (both languages) |
| Project pages | `src/content/cases.js`; a new one also needs `work/<name>/index.html` and a line in `CASE_ORDER` |
| Name, email, links, desk and desktop text | `src/content/content.json` |
| Résumés | replace the two PDFs in `public/resume` |
| Repositories to leave out of the list | `HIDDEN` in `src/shared/github.js`; forks, archived and private ones are left out already |
| Colours and type | the top of `src/shared/base.css` |
| Network shapes, position, speed | `src/scene/formations.js`, `src/scene/layouts.js`, `src/config/motion.js` (then `npm run posters`) |

Every fact on the site comes from the résumés or a public repository. The finance shape uses the published curve of [quant-factor-weekly](https://github.com/hyfff1/quant-factor-weekly); when that study is rerun, update `src/content/backtest.json`.

Fonts: Space Grotesk, Inter and IBM Plex Mono, under the SIL Open Font License.
