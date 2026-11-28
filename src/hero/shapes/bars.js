import { seededRandom } from '../random.js';

export function getBarLayout(config, scores) {
  const count = config.cols * config.rows;
  const values = scores.map((item) => Number(item.score) || 0);
  const min = Math.min(...values, 0), max = Math.max(...values, 1);
  return Array.from({ length: count }, (_, index) => {
    const item = scores[index % Math.max(1, scores.length)] || { ticker: '—', score: 0 };
    const normalized = (values[index % Math.max(1, values.length)] - min) / Math.max(0.001, max - min);
    return {
      ticker: item.ticker,
      score: Number(item.score) || 0,
      x: (index % config.cols - (config.cols - 1) / 2) * 0.52,
      z: (Math.floor(index / config.cols) - (config.rows - 1) / 2) * 0.48,
      height: 0.3 + normalized * 2.1,
    };
  });
}

export function createBarsShape(count, config, scores) {
  const bars = getBarLayout(config, scores);
  const random = seededRandom(308);
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    const bar = bars[i % bars.length];
    positions[i * 3] = bar.x + (random() - 0.5) * 0.34;
    positions[i * 3 + 1] = -1.35 + random() * bar.height;
    positions[i * 3 + 2] = bar.z + (random() - 0.5) * 0.3;
  }
  return positions;
}

export function createNavShape(count, nav) {
  const positions = new Float32Array(count * 3);
  const random = seededRandom(409);
  const series = nav.length ? nav : [{ portfolio: 1, voo: 1 }];
  const all = series.flatMap((item) => [Number(item.portfolio) || 1, Number(item.voo) || 1]);
  const min = Math.min(...all), max = Math.max(...all);
  for (let i = 0; i < count; i += 1) {
    const line = i % 2;
    const index = Math.floor(i / 2) % series.length;
    const progress = index / Math.max(1, series.length - 1);
    const value = Number(series[index][line === 0 ? 'portfolio' : 'voo']) || 1;
    positions[i * 3] = -2.4 + progress * 4.8 + (random() - 0.5) * 0.015;
    positions[i * 3 + 1] = -0.8 + (value - min) / Math.max(0.001, max - min) * 1.8 + line * 0.05;
    positions[i * 3 + 2] = line === 0 ? -0.12 : 0.12;
  }
  return positions;
}
