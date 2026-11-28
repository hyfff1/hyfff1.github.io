export function surfaceHeight(x, z) {
  const gaussian = (cx, cz, height, spread) => height * Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / spread);
  return gaussian(-0.8, -0.5, 1.5, 0.8) + gaussian(0.9, 0.7, 1.1, 0.5) + gaussian(0.2, -1.1, 0.55, 0.3) - 0.7;
}

export function createSurfaceShape(count, config) {
  const grid = Math.min(config.grid, Math.floor(Math.sqrt(count)));
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    const index = i % (grid * grid);
    const xIndex = index % grid, zIndex = Math.floor(index / grid);
    const x = (xIndex / (grid - 1) - 0.5) * 4.6;
    const z = (zIndex / (grid - 1) - 0.5) * 3.8;
    positions.set([x, surfaceHeight(x, z), z], i * 3);
  }
  return positions;
}
