// Project figures. Every number is real; anything schematic says so in its caption.
// --p runs from 0 to 1 as a figure scrolls through view (see src/shared/page.js) and stays at 1 without motion.
import curve from '../content/backtest.json';
import { esc, file } from './parts.js';

const words = {
  en: {
    before: 'Before', after: 'Now', long: '5 to 6 hours', short: 'about 10 minutes', timeNote: 'Time to prepare one student’s report, drawn to scale.',
    portfolio: 'Factor portfolio $1.68', voo: 'VOO $1.90', holdout: 'Last 40% of dates', curveNote: 'Growth of $1 after costs, December 2022 to December 2026.',
    curveAlt: 'Line chart. One dollar grew to 1.68 in the factor portfolio and 1.90 in VOO between December 2022 and December 2026.',
    gap: 'Overnight gap', day: 'Open to close', d20: 'Next 20 days', d60: 'Next 60 days', finNote: 'Average monthly rank correlation between tone change and return.',
    q: 'Adviser asks in Chinese', m: 'Model writes SQL', g: 'Read-only check', a: 'Answer, with sample size', pass: 'One SELECT or WITH: runs', stop: 'Anything else: refused', guardNote: 'How a question reaches the data. A diagram, not a screenshot.',
    planAlt: ['Heat map of free hours for four people over three days', 'Votes for three restaurants', 'Ranking of the best times and places'],
  },
  zh: {
    before: '以前', after: '现在', long: '五六个小时', short: '约 10 分钟', timeNote: '准备一份学生报告的时间，按比例画。',
    portfolio: '因子组合 $1.68', voo: 'VOO $1.90', holdout: '后 40% 时间', curveNote: '1 美元扣成本后的增长，2022 年 12 月到 2026 年 12 月。',
    curveAlt: '折线图。2022 年 12 月到 2026 年 12 月，1 美元在因子组合里变成 1.68，在 VOO 里变成 1.90。',
    gap: '隔夜跳空', day: '开盘到收盘', d20: '之后 20 天', d60: '之后 60 天', finNote: '语气变化与回报的月度平均秩相关。',
    q: '顾问用中文提问', m: '模型写 SQL', g: '只读检查', a: '返回答案和样本量', pass: '单条 SELECT 或 WITH：执行', stop: '其他任何语句：拒绝', guardNote: '一个问题怎样查到数据。这是示意图，不是截图。',
    planAlt: ['四个人三天空闲时间的热力图', '三家餐厅的投票', '最佳时间和选择的排行'],
  },
};

function time(w) {
  return `<div class="fig fig-time" role="img" aria-label="${esc(`${w.before}: ${w.long}. ${w.after}: ${w.short}.`)}">
    <div class="t-row"><span>${esc(w.before)}</span><b>${esc(w.long)}</b><i class="t-bar"></i></div>
    <div class="t-row t-now"><span>${esc(w.after)}</span><b>${esc(w.short)}</b><i class="t-bar"><i></i></i></div>
  </div>`;
}

function finbert(w) {
  const rows = [[w.gap, 0.104], [w.day, -0.007], [w.d20, -0.005], [w.d60, -0.004]];
  return `<div class="fig fig-fin" role="img" aria-label="${esc(rows.map(([l, v]) => `${l}: ${v}`).join('. '))}">
    ${rows.map(([label, v], i) => `<div class="f-col${i ? '' : ' f-lead'}"><div class="f-track"><i style="--h:${(Math.abs(v) / 0.104 * 100).toFixed(1)}%" class="${v < 0 ? 'neg' : ''}"></i><b>${v < 0 ? `−${Math.abs(v).toFixed(3)}` : v.toFixed(3)}</b></div><span>${esc(label)}</span></div>`).join('')}
  </div>`;
}

const W = 1000, H = 520, LOW = 0.8, HIGH = 2.2;
const X = (t) => 10 + t * (W - 20);
const Y = (v) => H - 40 - (v - LOW) / (HIGH - LOW) * (H - 60);
const path = (series) => series.map((v, i) => `${i ? 'L' : 'M'}${X(curve.t[i]).toFixed(1)} ${Y(v).toFixed(1)}`).join('');
function equity(w) {
  const grid = [1, 1.4, 1.8, 2.2];
  return `<div class="fig fig-curve"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(w.curveAlt)}" preserveAspectRatio="none">
      <rect class="hold" x="${X(curve.holdoutFrom).toFixed(1)}" y="0" width="${(X(1) - X(curve.holdoutFrom)).toFixed(1)}" height="${H - 40}"/>
      ${grid.map((g) => `<line class="grid" x1="0" x2="${W}" y1="${Y(g).toFixed(1)}" y2="${Y(g).toFixed(1)}"/>`).join('')}
      <path class="voo" pathLength="1" d="${path(curve.voo)}"/><path class="port" pathLength="1" d="${path(curve.portfolio)}"/>
    </svg>
    ${grid.map((g) => `<span class="c-tick" style="top:${(Y(g) / H * 100).toFixed(1)}%">$${g.toFixed(1)}</span>`).join('')}
    <span class="c-hold" style="left:${(X(curve.holdoutFrom) / W * 100).toFixed(1)}%">${esc(w.holdout)}</span>
    <div class="c-key"><span class="k-voo">${esc(w.voo)}</span><span class="k-port">${esc(w.portfolio)}</span></div>
    <div class="c-axis"><span>2023</span><span>2024</span><span>2025</span><span>2026</span></div>
  </div>`;
}

const shot = (x, name, alt, lazy = true) => `<img src="${file(x, `img/suibianba-${name}.webp`)}" alt="${esc(alt)}" width="780" height="1688" ${lazy ? 'loading="lazy"' : ''} decoding="async">`;
const planner = (w, x) => `<div class="fig fig-plan">${['time', 'vote', 'result'].map((n, i) => shot(x, n, w.planAlt[i])).join('')}</div>`;

function guardrail(w) {
  return `<ol class="fig-guard"><li>${esc(w.q)}</li><li>${esc(w.m)}</li><li class="g-gate"><b>${esc(w.g)}</b><span class="g-pass">${esc(w.pass)}</span><span class="g-stop">${esc(w.stop)}</span></li><li>${esc(w.a)}</li></ol>`;
}

const all = { time: [time, 'timeNote'], finbert: [finbert, 'finNote'], curve: [equity, 'curveNote'], planner: [planner, null], guardrail: [guardrail, 'guardNote'] };
export function figure(name, x, { caption = true } = {}) {
  const [draw, note] = all[name];
  const w = words[x.lang];
  return `<figure class="figure figure-${name}" data-scrub>${draw(w, x)}${caption && note ? `<figcaption>${esc(w[note])}</figcaption>` : ''}</figure>`;
}
export const plannerImages = (names, caption, x) => `<figure class="shots"><div>${names.map((n, i) => shot(x, n, words[x.lang].planAlt[i])).join('')}</div><figcaption>${esc(caption)}</figcaption></figure>`;
