// Draws the network's main shapes as still SVGs for browsers without WebGL and for reduced motion.
// Usage: npm run posters
import { readFileSync, writeFileSync } from 'node:fs';
import { buildFormations } from '../src/scene/formations.js';
import { wide } from '../src/scene/layouts.js';

const root = new URL('../', import.meta.url);
const curve = JSON.parse(readFileSync(new URL('src/content/backtest.json', root), 'utf8'));
const shapes = buildFormations(260, curve);
const TONES = [[167, 184, 208], [37, 99, 235], [23, 58, 148]];
const W = 900, H = 720;
for (const [name, zoom] of [['venn', 175], ['trio', 108], ['finance', 172], ['neural', 172], ['skyline', 185], ['whole', 190]]) {
  const f = shapes[name], n = f.size.length, l = wide[name];
  const ry = (l.ry[0] + l.ry[1]) / 2, rx = l.rx;
  const points = Array.from({ length: n }, (_, i) => {
    let a = i; // travelling nodes rest halfway between their two ends
    const at = (k) => (f.flow && f.flow.a[a] >= 0 ? (f.pos[f.flow.a[a] * 3 + k] + f.pos[f.flow.b[a] * 3 + k]) / 2 + (k === 1 ? f.flow.lift : 0) : f.pos[a * 3 + k]);
    const [x, y, z] = [at(0), at(1), at(2)];
    const x1 = x * Math.cos(ry) + z * Math.sin(ry), z1 = -x * Math.sin(ry) + z * Math.cos(ry);
    const y1 = y * Math.cos(rx) - z1 * Math.sin(rx), z2 = y * Math.sin(rx) + z1 * Math.cos(rx);
    const p = 9 / (9 - z2);
    return { x: W / 2 + x1 * zoom * p, y: H / 2 - y1 * zoom * p, r: f.size[i] * zoom * p, z: z2, tone: f.tone[i] };
  });
  let d = '';
  for (let e = 0; e < f.edges.length; e += 2) { const a = points[f.edges[e]], b = points[f.edges[e + 1]]; d += `M${a.x.toFixed(0)} ${a.y.toFixed(0)}L${b.x.toFixed(0)} ${b.y.toFixed(0)}`; }
  const dots = points.sort((a, b) => a.z - b.z).map((p) => {
    const k = Math.min(1.999, p.tone), [a, b] = [TONES[Math.floor(k)], TONES[Math.floor(k) + 1]], m = k % 1;
    const fog = Math.min(0.55, Math.max(0, (0.6 - p.z) * 0.22));
    const c = [0, 1, 2].map((i) => Math.round((a[i] + (b[i] - a[i]) * m) * (1 - fog) + [247, 248, 250][i] * fog).toString(16).padStart(2, '0')).join('');
    return `<circle cx="${p.x.toFixed(0)}" cy="${p.y.toFixed(0)}" r="${p.r.toFixed(1)}" fill="#${c}"/>`;
  }).join('');
  writeFileSync(new URL(`public/img/network-${name}.svg`, root), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}"><path d="${d}" fill="none" stroke="#8ea6c9" stroke-opacity=".42"/>${dots}</svg>\n`);
}
console.log('Saved six stills to public/img');
