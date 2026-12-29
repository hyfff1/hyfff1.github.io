import {
  BufferAttribute, BufferGeometry, Color, DirectionalLight, DynamicDrawUsage, Fog, HemisphereLight, IcosahedronGeometry,
  InstancedMesh, LineSegments, Matrix4, MeshStandardMaterial, PerspectiveCamera, PMREMGenerator,
  Scene, ShaderMaterial, Group, Vector3, WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildFormations, hopsFrom, curvePoint, VENN_CENTRES } from './formations.js';
import { wide, narrow } from './layouts.js';
import { seededRandom } from './random.js';
import { motion } from '../config/motion.js';

const cfg = motion.scene;
const TONES = [new Color('#a7b8d0'), new Color('#2563eb'), new Color('#173a94')];
const PAPER = '#f7f8fa';
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (v) => v * v * (3 - 2 * v);
const mix = (a, b, k) => a + (b - a) * k;

export class NetworkScene {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {{curve: object, lite: boolean, narrow: boolean, labels: HTMLElement[], sample: () => object}} options
   *   lite: fewer nodes, lower resolution. narrow: the upright layout.
   *   sample() returns the scroll state: { from, to, k, fromHold, toHold, fromOpacity, toOpacity }
   */
  constructor(canvas, { curve, lite, narrow: isNarrow, labels, sample }) {
    this.canvas = canvas; this.lite = lite; this.narrow = isNarrow; this.labels = labels; this.sample = sample;
    this.n = lite ? cfg.nodes.lite : cfg.nodes.full;
    this.formations = buildFormations(this.n, curve, { narrow: isNarrow });
    this.rooms = null;
    this.extents = Object.fromEntries(Object.entries(this.formations).map(([name, f]) => {
      let low = Infinity, high = -Infinity;
      for (let i = 1; i < this.n * 3; i += 3) { low = Math.min(low, f.pos[i]); high = Math.max(high, f.pos[i]); }
      return [name, { low, high }];
    }));
    this.renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    this.pixelRatio = Math.min(devicePixelRatio || 1, lite ? cfg.dpr.lite : cfg.dpr.full);
    this.scene = new Scene();
    this.scene.fog = new Fog(PAPER, cfg.fog[0], cfg.fog[1]);
    this.camera = new PerspectiveCamera(cfg.fov, 1, 0.1, 40);
    this.camera.position.z = cfg.distance;
    const pmrem = new PMREMGenerator(this.renderer);
    this.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
    this.scene.environment = this.environment;
    this.scene.environmentIntensity = 0.75;
    const key = new DirectionalLight('#ffffff', 1.5);
    key.position.set(-3, 5, 6);
    this.scene.add(key, new HemisphereLight('#ffffff', '#c9d8f5', 0.9));
    this.group = new Group();
    this.scene.add(this.group);
    this.buildNodes();
    this.buildLines();

    const random = seededRandom(7);
    this.delay = Float32Array.from({ length: this.n }, () => random());
    this.phase = Float32Array.from({ length: this.n }, () => random() * 6.283);
    this.swirl = Float32Array.from({ length: this.n * 3 }, () => random() - 0.5);
    this.pos = new Float32Array(this.n * 3);
    this.tone = new Float32Array(this.n);
    this.heat = new Float32Array(this.n);
    this.hopCache = new Map();
    this.pulses = [];
    this.pointer = { x: 0, y: 0, tx: 0, ty: 0, active: false };
    this.clock = 0; this.last = 0; this.born = 0;
    this.slowFrames = 0; this.calm = false;
    this.matrix = new Matrix4(); this.color = new Color(); this.v = new Vector3(); this.inverse = new Matrix4();
    this.rayFrom = new Vector3(); this.rayTo = new Vector3();
    this.anchors = this.labelAnchors(curve);
    this.resize();
    this.frame = (time) => { this.request = requestAnimationFrame(this.frame); this.tick(time); };
    this.start();
  }

  buildNodes() {
    const geometry = new IcosahedronGeometry(1, this.lite ? 1 : 2);
    this.nodeMaterial = new MeshStandardMaterial({ roughness: 0.32, metalness: 0.02 });
    this.nodes = new InstancedMesh(geometry, this.nodeMaterial, this.n);
    this.nodes.instanceMatrix.setUsage(DynamicDrawUsage);
    this.nodes.frustumCulled = false;
    this.nodes.setColorAt(0, TONES[0]);
    this.nodes.instanceColor.setUsage(DynamicDrawUsage);
    this.group.add(this.nodes);
  }

  buildLines() {
    const most = Math.max(...Object.values(this.formations).map((f) => f.edges.length));
    this.lineCapacity = most * 2;
    const geometry = new BufferGeometry();
    for (const [name, size] of [['position', 3], ['aAlpha', 1], ['aTone', 1]]) {
      geometry.setAttribute(name, new BufferAttribute(new Float32Array(this.lineCapacity * size), size).setUsage(DynamicDrawUsage));
    }
    this.lineMaterial = new ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: {
        uCool: { value: new Color('#8ea6c9') }, uAccent: { value: new Color('#2563eb') },
        uFog: { value: cfg.fog }, uStrength: { value: this.lite ? 0.75 : 0.62 },
      },
      vertexShader: `
        attribute float aAlpha; attribute float aTone; uniform vec2 uFog; varying float vAlpha; varying float vTone;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vAlpha = aAlpha * (1.0 - smoothstep(uFog.x, uFog.y, -mv.z));
          vTone = aTone;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `
        uniform vec3 uCool, uAccent; uniform float uStrength; varying float vAlpha; varying float vTone;
        void main() {
          gl_FragColor = vec4(mix(uCool, uAccent, clamp(vTone, 0.0, 1.0)), vAlpha * uStrength);
          #include <colorspace_fragment>
        }`,
    });
    this.lines = new LineSegments(geometry, this.lineMaterial);
    this.lines.frustumCulled = false;
    this.lines.renderOrder = -1;
    this.group.add(this.lines);
  }

  labelAnchors(curve) {
    const [px, py] = curvePoint(curve.portfolio.at(-1), 1);
    const [vx, vy] = curvePoint(curve.voo.at(-1), 1);
    return {
      'venn-0': [VENN_CENTRES[0][0], VENN_CENTRES[0][1] + 1.32, 0],
      'venn-1': [VENN_CENTRES[1][0] - (this.narrow ? 1 : 0.5), VENN_CENTRES[1][1] - 1.34, 0],
      'venn-2': [VENN_CENTRES[2][0] + (this.narrow ? 0.9 : 0.5), VENN_CENTRES[2][1] - 1.44, 0],
      'finance-portfolio': [px, py - (this.narrow ? 0.5 : 0.24), 0.42],
      'finance-voo': [vx, vy + 0.24, -0.42],
    };
  }

  resize() {
    const width = this.canvas.clientWidth, height = this.canvas.clientHeight;
    if (!width || !height) return;
    this.width = width; this.height = height;
    this.renderer.setPixelRatio(this.pixelRatio);
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.halfHeight = Math.tan(cfg.fov * Math.PI / 360) * cfg.distance;
    this.halfWidth = this.halfHeight * this.camera.aspect;
    // Shapes are drawn for a 16:10 view and shrink on anything narrower.
    this.fit = this.narrow ? clamp(this.halfWidth / 1.42, 0.7, 1.15) : clamp(this.halfWidth / 4.5, 0.55, 1.12);
    this.layouts = this.narrow ? narrow : wide;
  }

  start() { if (!this.request) { this.last = 0; this.request = requestAnimationFrame(this.frame); } }
  stop() { cancelAnimationFrame(this.request); this.request = 0; }

  setPointer(x, y) { this.pointer.tx = x; this.pointer.ty = y; this.pointer.active = true; }
  clearPointer() { this.pointer.active = false; this.pointer.tx = 0; this.pointer.ty = 0; }

  /** A click sends one pulse outwards along the links from the closest node. */
  pulse(x, y) {
    const { from, to, k } = this.state || {};
    if (!from || this.shown < 0.35) return;
    let best = -1, bestDistance = cfg.pulse.reach ** 2;
    for (let i = 0; i < this.n; i += 1) {
      this.v.fromArray(this.pos, i * 3).applyMatrix4(this.group.matrixWorld).project(this.camera);
      const d = ((this.v.x - x) * this.width / 2) ** 2 + ((this.v.y - y) * this.height / 2) ** 2;
      if (d < bestDistance) { bestDistance = d; best = i; }
    }
    if (best < 0) return;
    this.pulses.push({ hops: hopsFrom(this.formations[k < 0.5 ? from : to], best), at: this.clock });
    if (this.pulses.length > 3) this.pulses.shift();
  }

  /** Centres a shape in its free space, [top, bottom] in pixels, and shrinks it if it would not fit. With no room at all it fades back behind the words. */
  placeIn(room, name, l) {
    const s = l.s * this.fit;
    if (!room) return { y: l.y * this.halfHeight, s };
    if (room[1] - room[0] < 60) return { y: l.y * this.halfHeight, s, dim: 0.18 };
    const unit = 2 * this.halfHeight / this.height;
    const { low, high } = this.extents[name];
    const size = Math.min(s, (room[1] - room[0]) * unit / ((high - low) * 1.06));
    return { s: size, y: this.halfHeight - (room[0] + room[1]) / 2 * unit - size * (high + low) / 2 };
  }

  layoutAt(name, hold) {
    const l = this.layouts[name];
    const { y, s, dim = 1 } = this.placeIn(this.rooms?.[name], name, l);
    return { x: l.x * this.halfWidth, y, s, rx: l.rx, ry: mix(l.ry[0], l.ry[1], hold), sway: l.sway, spin: (l.spin || 0) * hold, opacity: dim * (Array.isArray(l.opacity) ? mix(l.opacity[0], l.opacity[1], hold) : l.opacity) };
  }

  tick(time) {
    const dt = this.last ? Math.min(0.1, (time - this.last) / 1000) : 0.016;
    if (this.last) this.watchSpeed(time - this.last);
    this.last = time;
    this.clock += dt;
    const state = this.sample(dt);
    this.state = state;
    const a = this.layoutAt(state.from, state.fromHold), b = this.layoutAt(state.to, state.toHold);
    const kk = smooth(clamp(state.k));
    const opacity = mix(a.opacity * state.fromOpacity, b.opacity * state.toOpacity, kk);
    this.shown = opacity;
    this.canvas.style.opacity = opacity.toFixed(3);
    if (opacity < 0.01) { this.hideLabels(); this.born += this.born ? dt : 0; return; }
    this.born += dt;
    // On slow machines the shape only moves with the scroll, never on its own.
    const idle = this.calm ? 0 : this.clock;

    const p = this.pointer;
    const ease = 1 - Math.exp(-dt * 5);
    p.x += (p.tx - p.x) * ease; p.y += (p.ty - p.y) * ease;
    const g = this.group;
    g.position.set(mix(a.x, b.x, kk), mix(a.y, b.y, kk), 0);
    g.scale.setScalar(mix(a.s, b.s, kk));
    g.rotation.set(
      mix(a.rx, b.rx, kk) - p.y * cfg.pointer.tilt[1] + mix(a.spin, b.spin, kk),
      mix(a.ry, b.ry, kk) + p.x * cfg.pointer.tilt[0] + Math.sin(idle * 0.22) * mix(a.sway, b.sway, kk),
      0,
    );
    g.updateMatrixWorld();
    this.updateNodes(state, dt, idle);
    this.updateLines(state);
    this.updateLabels(state);
    this.renderer.render(this.scene, this.camera);
    if (!this.ready) { this.ready = true; this.canvas.dispatchEvent(new CustomEvent('scene:ready', { bubbles: true })); }
  }

  updateNodes(state, dt, idle) {
    const A = this.formations[state.from], B = this.formations[state.to], S = this.formations.scatter;
    const intro = clamp(this.born / cfg.introSec);
    const k = clamp(state.k), stagger = cfg.stagger, moving = k > 0 && k < 1;
    const { pos, tone, heat } = this;
    const matrices = this.nodes.instanceMatrix.array, colors = this.nodes.instanceColor.array;
    // The pointer as a line through the shape's own space, so "near" means near on screen.
    const near = this.pointer.active && !this.lite;
    if (near) {
      this.inverse.copy(this.group.matrixWorld).invert();
      this.rayFrom.copy(this.camera.position).applyMatrix4(this.inverse);
      this.rayTo.set(this.pointer.x, this.pointer.y, 0.5).unproject(this.camera).applyMatrix4(this.inverse).sub(this.rayFrom).normalize();
    }
    this.pulses = this.pulses.filter((pulse) => this.clock - pulse.at < cfg.pulse.lifeSec);
    const fade = 1 - Math.exp(-dt * 7);

    for (let i = 0; i < this.n; i += 1) {
      const i3 = i * 3;
      const local = moving ? smooth(clamp((k - this.delay[i] * stagger) / (1 - stagger))) : k;
      let x = mix(this.along(A, i, 0, idle), this.along(B, i, 0, idle), local);
      let y = mix(this.along(A, i, 1, idle), this.along(B, i, 1, idle), local);
      let z = mix(this.along(A, i, 2, idle), this.along(B, i, 2, idle), local);
      if (moving) {
        const arc = Math.sin(local * Math.PI) * cfg.arc;
        x += this.swirl[i3] * arc; y += this.swirl[i3 + 1] * arc; z += this.swirl[i3 + 2] * arc;
      }
      const float = Math.sin(idle * 0.8 + this.phase[i]) * 0.012;
      y += float;
      if (intro < 1) {
        const born = clamp((intro - this.delay[i] * 0.35) / 0.65);
        const e = 1 - (1 - born) ** 3;
        x = mix(S.pos[i3], x, e); y = mix(S.pos[i3 + 1], y, e); z = mix(S.pos[i3 + 2], z, e);
      }
      let target = 0;
      if (near) {
        const dx = x - this.rayFrom.x, dy = y - this.rayFrom.y, dz = z - this.rayFrom.z;
        const along = dx * this.rayTo.x + dy * this.rayTo.y + dz * this.rayTo.z;
        const ox = dx - along * this.rayTo.x, oy = dy - along * this.rayTo.y, oz = dz - along * this.rayTo.z;
        const d2 = ox * ox + oy * oy + oz * oz;
        if (d2 < 0.6) {
          target = Math.exp(-d2 / cfg.pointer.radius);
          const push = target * cfg.pointer.push / Math.max(0.12, Math.sqrt(d2));
          x += ox * push; y += oy * push; z += oz * push;
        }
      }
      for (const pulse of this.pulses) {
        const hop = pulse.hops[i];
        if (hop < 0) continue;
        const age = (this.clock - pulse.at - hop * cfg.pulse.hopSec) / 0.34;
        if (age > 0 && age < 1) target = Math.max(target, Math.sin(age * Math.PI) * Math.exp(-hop * 0.07));
      }
      heat[i] += (target - heat[i]) * (target > heat[i] ? Math.min(1, fade * 3) : fade);
      const size = mix(A.size[i], B.size[i], local) * (1 + heat[i] * 0.9) * (intro < 1 ? 0.35 + 0.65 * intro : 1);
      const t = clamp(mix(A.tone[i], B.tone[i], local) + heat[i] * 0.9, 0, 2);
      pos[i3] = x; pos[i3 + 1] = y; pos[i3 + 2] = z; tone[i] = t;

      const m = i * 16;
      matrices[m] = size; matrices[m + 5] = size; matrices[m + 10] = size; matrices[m + 15] = 1;
      matrices[m + 12] = x; matrices[m + 13] = y; matrices[m + 14] = z;
      if (t < 1) this.color.lerpColors(TONES[0], TONES[1], t); else this.color.lerpColors(TONES[1], TONES[2], t - 1);
      colors[i3] = this.color.r; colors[i3 + 1] = this.color.g; colors[i3 + 2] = this.color.b;
    }
    this.nodes.instanceMatrix.needsUpdate = true;
    this.nodes.instanceColor.needsUpdate = true;
  }

  /** One coordinate of node i, including nodes that travel between two others. */
  along(f, i, axis, idle) {
    const flow = f.flow;
    if (!flow || flow.a[i] < 0) return f.pos[i * 3 + axis];
    const t = (idle * 0.16 + this.phase[i]) % 1;
    const v = mix(f.pos[flow.a[i] * 3 + axis], f.pos[flow.b[i] * 3 + axis], t);
    return axis === 1 ? v + Math.sin(t * Math.PI) * flow.lift : v;
  }

  updateLines(state) {
    const { position, aAlpha, aTone } = this.lines.geometry.attributes;
    const P = position.array, L = aAlpha.array, T = aTone.array;
    const k = clamp(state.k), intro = smooth(clamp((this.born / cfg.introSec - 0.45) / 0.55));
    let v = 0;
    const draw = (edges, strength) => {
      if (strength < 0.01) return;
      for (let e = 0; e < edges.length; e += 2) {
        const a = edges[e], b = edges[e + 1], a3 = a * 3, b3 = b * 3;
        const dx = this.pos[a3] - this.pos[b3], dy = this.pos[a3 + 1] - this.pos[b3 + 1], dz = this.pos[a3 + 2] - this.pos[b3 + 2];
        const length = dx * dx + dy * dy + dz * dz;
        // Links let go once their two ends are pulled apart.
        const hold = length > 1.6 ? 0 : 1 - length / 1.6;
        const warm = Math.max(this.heat[a], this.heat[b]);
        const alpha = strength * hold * (1 + warm * 1.2);
        for (const [n, n3] of [[a, a3], [b, b3]]) {
          P[v * 3] = this.pos[n3]; P[v * 3 + 1] = this.pos[n3 + 1]; P[v * 3 + 2] = this.pos[n3 + 2];
          L[v] = alpha; T[v] = this.tone[n] * 0.8; v += 1;
        }
      }
    };
    if (state.from === state.to) draw(this.formations[state.from].edges, intro);
    else {
      draw(this.formations[state.from].edges, (1 - smooth(clamp(k / 0.7))) * intro);
      draw(this.formations[state.to].edges, smooth(clamp((k - 0.4) / 0.6)) * intro);
    }
    this.lines.geometry.setDrawRange(0, v);
    position.needsUpdate = true; aAlpha.needsUpdate = true; aTone.needsUpdate = true;
  }

  updateLabels(state) {
    for (const label of this.labels) {
      const key = label.dataset.anchor, form = key.split('-')[0];
      let visible = 0;
      if (state.from === form) visible = 1 - clamp(state.k * 5);
      if (state.to === form) visible = Math.max(visible, clamp((state.k - 0.82) / 0.18));
      if (form === 'venn') visible *= clamp((this.born - cfg.introSec) / 0.5);
      label.style.opacity = visible.toFixed(2);
      if (visible < 0.01) continue;
      this.v.fromArray(this.anchors[key]).applyMatrix4(this.group.matrixWorld).project(this.camera);
      const half = label.offsetWidth / 2 + 12;
      const x = clamp((this.v.x + 1) / 2 * this.width, half, this.width - half);
      label.style.transform = `translate(${x.toFixed(1)}px,${((1 - this.v.y) / 2 * this.height).toFixed(1)}px) translate(-50%,-50%)`;
    }
  }
  hideLabels() { for (const label of this.labels) label.style.opacity = 0; }

  /** Steps quality down when frames are slow: resolution first, then idle movement. */
  watchSpeed(ms) {
    if (this.fixedQuality || document.hidden || ms > 400) return;
    this.slowFrames = ms > cfg.slowFrameMs ? this.slowFrames + 1 : Math.max(0, this.slowFrames - 1);
    if (this.slowFrames < 45) return;
    this.slowFrames = 0;
    if (this.pixelRatio > 1) { this.pixelRatio = Math.max(1, this.pixelRatio - 0.5); this.resize(); }
    else this.calm = true;
  }

  dispose() {
    this.stop();
    this.nodes.geometry.dispose(); this.nodeMaterial.dispose();
    this.lines.geometry.dispose(); this.lineMaterial.dispose();
    this.environment.dispose(); this.renderer.dispose();
    this.hideLabels();
  }
}
