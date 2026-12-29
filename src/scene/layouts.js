// Where each formation sits on screen, and how far it turns while its section is held.
// x, y: centre, as a fraction of half the viewport (-1..1). s: scale. ry: [start, end] turn in radians. opacity: one value, or [start, end].
export const wide = {
  venn: { x: 0.53, y: -0.02, s: 0.98, rx: 0.1, ry: [0, 0.35], sway: 0.32, opacity: 1 },
  drift: { x: 0.35, y: 0, s: 1.05, rx: 0.1, ry: [0.5, 0.9], sway: 0.15, opacity: 0.2 },
  trio: { x: 0, y: 0.3, s: 1, rx: 0.12, ry: [-0.35, 0.3], sway: 0.1, opacity: 1 },
  finance: { x: 0.35, y: 0, s: 0.96, rx: 0.2, ry: [-0.62, -0.2], sway: 0.05, opacity: 1 },
  neural: { x: -0.38, y: 0, s: 1, rx: 0.14, ry: [0.75, 0.3], sway: 0.05, opacity: 1 },
  skyline: { x: 0.38, y: -0.04, s: 1.05, rx: 0.2, ry: [-0.7, 0], sway: 0.05, opacity: 1 },
  plane: { x: 0, y: -0.52, s: 1.1, rx: 0.3, ry: [-0.2, 0.1], sway: 0.03, opacity: 0.9 },
  braid: { x: 0, y: 0.16, s: 1, rx: 0, ry: [-0.12, 0.12], sway: 0, spin: 2.2, opacity: 0.85 },
  whole: { x: 0.52, y: 0.02, s: 1, rx: 0.1, ry: [-0.3, 0.2], sway: 0.35, opacity: 1 },
};

export const narrow = {
  venn: { x: 0, y: -0.52, s: 0.62, rx: 0.1, ry: [0, 0.35], sway: 0.32, opacity: 1 },
  drift: { x: 0, y: 0, s: 0.75, rx: 0.1, ry: [0.5, 0.9], sway: 0.15, opacity: 0.16 },
  trio: { x: 0, y: 0.34, s: 0.72, rx: 0.1, ry: [-0.3, 0.3], sway: 0.1, opacity: 1 },
  finance: { x: 0, y: 0.4, s: 0.5, rx: 0.16, ry: [-0.5, -0.12], sway: 0.05, opacity: 1 },
  neural: { x: 0, y: 0.4, s: 0.5, rx: 0.12, ry: [0.7, 0.3], sway: 0.05, opacity: 1 },
  skyline: { x: 0, y: 0.4, s: 0.54, rx: 0.18, ry: [-0.6, 0], sway: 0.05, opacity: 1 },
  plane: { x: 0, y: -0.45, s: 0.6, rx: 0.4, ry: [-0.2, 0.1], sway: 0.03, opacity: 0.8 },
  braid: { x: 0, y: 0, s: 0.6, rx: 0, ry: [0, 0], sway: 0, spin: 1, opacity: 0 },
  whole: { x: 0, y: 0.62, s: 0.42, rx: 0.1, ry: [-0.3, 0.2], sway: 0.35, opacity: [1, 0.16] },
};
