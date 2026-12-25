# LAM Wan Fung (Eric): portfolio site

Source of [hyfff1.github.io](https://hyfff1.github.io), my personal site in English and Chinese. It tells one story in four scroll chapters (money, people, data, decision), then lists my experience and projects in plain text.

| Page | What it does |
| --- | --- |
| [`/`](https://hyfff1.github.io/) | 3D scroll story, then experience, projects, education and résumé downloads |
| [`/desk/`](https://hyfff1.github.io/desk/) | A 3D desk; the monitor on it runs the page below |
| [`/os/`](https://hyfff1.github.io/os/) | A small desktop in the browser: draggable windows, a terminal, a factor report |

## Built with

Vite, vanilla JavaScript, Three.js, GSAP and Lenis. No UI framework.

- **One content file:** every word on the three pages comes from [`src/content/content.json`](src/content/content.json), in both languages.
- **3D is optional:** phones, reduced-motion settings and browsers without WebGL2 get the full content without downloading Three.js.
- **Tested:** Node unit tests for logic and content, Playwright tests for behaviour in Chromium.
- **Deployed by GitHub Actions:** each push to `main` runs the unit tests, builds, and publishes to GitHub Pages.

## Run it locally

Node.js 22 or later.

```bash
npm install
npm run dev
```

```bash
npm test                          # unit tests
npx playwright install chromium   # first time only
npx playwright test               # browser tests
npm run build                     # production build in dist/
```

## Where things are

| Folder | Contents |
| --- | --- |
| `src/content` | Site text and its JSON schema |
| `src/hero`, `src/home` | Scroll story and home page |
| `src/desk`, `src/os` | 3D desk and in-browser desktop |
| `src/config/motion.js` | Animation settings in one place |
| `scripts` | Generators for the desk model and images |
| `docs` | Design notes and test records (in Chinese) |

The data in the scroll story's chart is sample data and is labelled as such on the page. The factor report comes from [quant-factor-weekly](https://github.com/hyfff1/quant-factor-weekly).
