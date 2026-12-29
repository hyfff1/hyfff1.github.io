// Animation settings in one place. Numbered ids belong to the desk and the in-browser desktop; see docs/motion-spec.md.
export const motion = {
  global: {
    smoothScroll: { lerp: 0.1 }, // G1
    cursor: { ringLag: 0.15, hoverScale: 2.2 }, // G3
    spotlight: { radiusPx: 600, alpha: 0.06, color: '#e5484d' }, // G4
    reducedMotion: { query: '(prefers-reduced-motion: reduce)' }, // G5
  },
  hero: {
    static: { mobileMaxPx: 767 }, // phones: the 3D desk falls back to its plain view
  },
  // The network on the home page. See src/scene.
  scene: {
    nodes: { full: 540, lite: 190 },
    dpr: { full: 2, lite: 1.5 },
    fov: 35, distance: 9, fog: [7.6, 12.6],
    introSec: 1.6, // nodes gather when the page opens
    stagger: 0.34, arc: 1.1, // how loosely nodes leave and arrive
    follow: 7, // how fast the picture catches up with the scroll position
    pointer: { tilt: [0.22, 0.14], radius: 0.09, push: 0.035 },
    pulse: { reach: 160, hopSec: 0.075, lifeSec: 2.4 },
    slowFrameMs: 30,
  },
  desk: {
    loading: { minMs: 800, timeoutMs: 20000 }, // D1
    camera: { idleMs: 2500, deskMs: 1200, monitorMs: 1500, idleTimeoutMs: 30000, exitDelayMs: 1000 }, // D2
    idle: { orbitSpeed: 0.03, float: 0.05 }, // D3
    orbit: { azimuthDeg: 35, polarMinDeg: 55, polarMaxDeg: 80, minDistance: 2.5, maxDistance: 6, damping: 0.08 }, // D4
    hover: { emissive: 0.15, labelMs: 120 }, // D5
    monitor: { width: 1280, height: 1024, viewportRatio: 0.8 }, // D6
    coin: { flipMs: 800 }, // D7
    notebook: { app: 'education' }, // D8
    mug: { steamMultiplier: 2, hoverEaseSec: 0.15, hoverOpacity: 0.55, baseOpacity: 0.3 }, // D9
    lamp: { transitionMs: 400 }, // D10
    filter: { opacity: 0.12 }, // D11
    sound: { enabled: false, volume: 0.2 }, // D12
  },
  os: {
    boot: { durationMs: 1200 }, // O1
    desktop: { width: 1280, height: 1024 }, // O2
    open: { durationMs: 160, scale: 0.96 }, // O3
    close: { durationMs: 120, minimizeMs: 200, scale: 0.96 }, // O4
    drag: { titlebarPx: 44 }, // O5
    taskbar: { clockZone: 'Asia/Hong_Kong', updateMs: 1000 }, // O6
    terminal: { cursorMs: 1000, typeMs: 8 }, // O7
    apps: { reportPath: '/quant-factor-weekly/', runsimPath: '/runsim/' }, // O8
  },
  registry: Object.fromEntries([
    ...Array.from({ length: 5 }, (_, i) => `G${i + 1}`),
    ...Array.from({ length: 12 }, (_, i) => `D${i + 1}`),
    ...Array.from({ length: 8 }, (_, i) => `O${i + 1}`),
  ].map((id) => [id, { enabled: id !== 'G3' }])),
};
