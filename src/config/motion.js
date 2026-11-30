// Central motion registry. IDs match docs/motion-spec.md.
export const motion = {
  global: {
    smoothScroll: { lerp: 0.1 }, // G1
    pageFade: { durationMs: 300 }, // G2
    cursor: { ringLag: 0.15, hoverScale: 2.2 }, // G3
    spotlight: { radiusPx: 600, alpha: 0.06, color: '#e5484d' }, // G4
    reducedMotion: { query: '(prefers-reduced-motion: reduce)' }, // G5
  },
  hero: {
    theme: 'dark',
    heightVh: 500, // H1
    chapters: { coin: [0, 0.2], network: [0.2, 0.45], bars: [0.45, 0.7], surface: [0.7, 0.9], exit: [0.9, 1] }, // H1
    particles: { desktop: 4000, low: 1500, sizePx: 2, lowFps: 45, lowCores: 4 }, // H2
    coin: {
      tiltDamping: 0.075, tiltMax: [0.2, 0.26], idleSpin: 0.055, roughness: 0.24,
      metalness: 0.96, color: '#d9b46a', paper: '#f3efe4', bg: '#101310', accent: '#e5484d',
      radius: 1.48, thickness: 0.14, rimRadius: 1.47, rimTube: 0.022, worldX: 1.05,
      float: 0.025, breakStart: 0.12,
      cameraZ: [7.6, 8.4, 9.2, 8.2, 8.8],
    }, // H3/H4 Mint 金屬鑄造
    parallax: { max: 0.15, damping: 0.05 }, // H4
    scrubSec: 1, // H5
    morph: { stagger: 0.3, ease: 'power2.inOut' }, // H6
    network: { nodes: 40, k: 4, rewire: 0.1, hopDelayMs: 120, infected: '#e5484d', autoplayAt: 0.3, seed: 42 }, // H7
    bars: { cols: 8, rows: 6, hoverLift: 0.15, curveStart: 0.62 }, // H8
    surface: { grid: 60, ballRollMs: 2000, ripple: 0.05, pointerBoost: 1.9, pointerRadius: 0.9, pointerFollow: 0.12 }, // H9（鼠標附近起伏 = ripple × (1 + pointerBoost)，上限仍 < 0.15）
    exit: { distance: 3 }, // H10
    static: { mobileMaxPx: 767 }, // H11
    navigation: { jumpSec: 1.2, hintPeriodSec: 1.6, captionMs: 400 }, // H12
  },
  body: {
    layout: { breakpointPx: 1024, columns: '5fr 7fr', gapPx: 64 }, // M1
    navigation: { durationMs: 200, linePx: 32, activeLinePx: 64, rootMargin: '-45% 0px -50% 0px' }, // M2
    hover: { durationMs: 200, arrowMs: 150, opacity: 0.5, arrowOffsetPx: 2 }, // M3
    reveal: { durationMs: 500, staggerMs: 60, offsetPx: 12, threshold: 0.15, ease: 'cubic-bezier(.2,.7,.2,1)' }, // M4
    count: { durationMs: 800 }, // M5
    underline: { durationMs: 250 }, // M6
    language: { fadeMs: 150 }, // M7
    thumbnail: { scale: 1.03, durationMs: 300, opacity: 0.92 }, // M8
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
    ...Array.from({ length: 12 }, (_, i) => `H${i + 1}`),
    ...Array.from({ length: 8 }, (_, i) => `M${i + 1}`),
    ...Array.from({ length: 12 }, (_, i) => `D${i + 1}`),
    ...Array.from({ length: 8 }, (_, i) => `O${i + 1}`),
  ].map((id) => [id, { enabled: id !== 'G3' }])),
};
