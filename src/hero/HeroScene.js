import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from '../config/motion.js';
import { getContent } from '../shared/i18n.js';
import { Particles } from './Particles.js';
import { createCoinShape } from './shapes/coin.js';
import { createNetworkShape } from './shapes/network.js';
import { createBarsShape, createNavShape, getBarLayout } from './shapes/bars.js';
import { createSurfaceShape, surfaceHeight } from './shapes/surface.js';
import { createExitShape } from './shapes/exit.js';
import { createSmallWorld, layoutNetwork, graphEdges, breadthFirstOrder } from './network-model.js';
import { loadFactorData } from './factor-data.js';

gsap.registerPlugin(ScrollTrigger);

const clamp01 = (value) => Math.max(0, Math.min(1, value));
const range = (value, start, end) => clamp01((value - start) / (end - start));

function makeCoinTexture(back = false) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1024;
  const context = canvas.getContext('2d');
  const gradient = context.createRadialGradient(390, 310, 40, 512, 512, 570);
  gradient.addColorStop(0, '#f6dc94');
  gradient.addColorStop(0.45, '#d9b46a');
  gradient.addColorStop(1, '#806029');
  context.fillStyle = gradient;
  context.fillRect(0, 0, 1024, 1024);
  context.translate(512, 512);
  context.strokeStyle = '#624719aa';
  for (let radius = 428; radius <= 476; radius += 12) {
    context.lineWidth = radius === 476 ? 8 : 2;
    context.beginPath(); context.arc(0, 0, radius, 0, Math.PI * 2); context.stroke();
  }
  for (let index = 0; index < 120; index += 1) {
    const angle = index / 120 * Math.PI * 2;
    context.beginPath();
    context.moveTo(Math.cos(angle) * 452, Math.sin(angle) * 452);
    context.lineTo(Math.cos(angle) * 468, Math.sin(angle) * 468);
    context.lineWidth = 2; context.stroke();
  }
  context.fillStyle = '#513a18';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  if (back) {
    context.lineWidth = 12; context.strokeStyle = '#513a18';
    context.beginPath();
    for (let index = 0; index < 11; index += 1) {
      const x = -330 + index * 66;
      const y = 80 - Math.sin(index * 0.8) * 110 - index * 8;
      if (index === 0) context.moveTo(x, y); else context.lineTo(x, y);
    }
    context.stroke();
    context.font = '26px monospace'; context.fillText('RISK / RETURN / DECISION', 0, 280);
  } else {
    context.font = 'bold 178px Georgia'; context.fillText('LWF', 0, -15);
    context.font = '25px monospace'; context.fillText('DECISION  ·  ANALYTICS', 0, 210);
    context.font = '18px monospace'; context.fillText('HONG KONG  ·  2026', 0, -220);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.center.set(0.5, 0.5);
  texture.rotation = Math.PI / 2;
  return texture;
}

const PAIRS = [
  { key: 'coin', start: 0, end: 0.2, from: 'coin', to: 'coin', local: () => 0 },
  { key: 'coin-network', start: 0.2, end: 0.28, from: 'coin', to: 'network', local: (p) => range(p, 0.2, 0.28) },
  { key: 'network', start: 0.28, end: 0.45, from: 'network', to: 'network', local: () => 0 },
  { key: 'network-bars', start: 0.45, end: 0.53, from: 'network', to: 'bars', local: (p) => range(p, 0.45, 0.53) },
  { key: 'bars', start: 0.53, end: 0.62, from: 'bars', to: 'bars', local: () => 0 },
  { key: 'bars-nav', start: 0.62, end: 0.7, from: 'bars', to: 'nav', local: (p) => range(p, 0.62, 0.7) },
  { key: 'nav-surface', start: 0.7, end: 0.78, from: 'nav', to: 'surface', local: (p) => range(p, 0.7, 0.78) },
  { key: 'surface', start: 0.78, end: 0.9, from: 'surface', to: 'surface', local: () => 0 },
  { key: 'surface-exit', start: 0.9, end: 1.001, from: 'surface', to: 'exit', local: (p) => range(p, 0.9, 1) },
];

const CAMERA_STOPS = [0, 0.2, 0.45, 0.7, 0.9, 1];

function cameraDistance(progress) {
  const distances = motion.hero.coin.cameraZ;
  for (let index = 0; index < CAMERA_STOPS.length - 1; index += 1) {
    const start = CAMERA_STOPS[index];
    const end = CAMERA_STOPS[index + 1];
    if (progress <= end || index === CAMERA_STOPS.length - 2) {
      const local = range(progress, start, end);
      const eased = local * local * (3 - 2 * local);
      return distances[index] + (distances[index + 1] - distances[index]) * eased;
    }
  }
  return distances.at(-1);
}

export class HeroScene {
  constructor(canvas, hero, onChapter = () => {}) {
    this.canvas = canvas;
    this.hero = hero;
    this.onChapter = onChapter;
    this.progress = 0;
    this.active = true;
    this.visible = true;
    this.chapter = -1;
    this.pairKey = '';
    this.infectionTimer = null;
    this.infected = new Set();
    this.autoplayed = false;
    this.captureMode = new URLSearchParams(location.search).get('capture') === '1';
    this.pointer = { x: 0, y: 0 };
    this.pointerMoved = false;
    this.surfacePointer = { x: 0, z: 0 };
    this.parallax = { x: 0, y: 0 };
    this.lowQuality = (navigator.hardwareConcurrency || 8) <= motion.hero.particles.lowCores;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: !this.lowQuality, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(this.lowQuality ? 1 : Math.min(devicePixelRatio, 2));
    this.renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(35, canvas.clientWidth / canvas.clientHeight, 0.1, 100);
    this.camera.position.set(0, 0, 7);
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const room = new RoomEnvironment();
    this.environment = pmrem.fromScene(room, 0.04).texture;
    this.scene.environment = this.environment;
    room.dispose(); pmrem.dispose();
    this.world = new THREE.Group();
    this.scene.add(this.world);
    this.layoutWorld();
    this.createCoin();
    const count = this.lowQuality ? motion.hero.particles.low : motion.hero.particles.desktop;
    this.graph = createSmallWorld(motion.hero.network.nodes, motion.hero.network.k, motion.hero.network.rewire, motion.hero.network.seed);
    this.networkLayout = layoutNetwork(this.graph, motion.hero.network.seed);
    this.factorData = { updated: '', scores: [{ ticker: '—', score: 0 }], nav: [{ portfolio: 1, voo: 1 }] };
    this.shapes = {
      coin: createCoinShape(count, motion.hero.coin.radius, motion.hero.coin.thickness),
      network: createNetworkShape(count, motion.hero.network),
      bars: createBarsShape(count, motion.hero.bars, this.factorData.scores),
      nav: createNavShape(count, this.factorData.nav),
      surface: createSurfaceShape(count, motion.hero.surface),
      exit: createExitShape(count, motion.hero.exit.distance),
    };
    this.particles = new Particles(this.shapes.coin, '#f2e8ce');
    this.particles.setGroups(new Float32Array(count).map((_, index) => index % (motion.hero.bars.cols * motion.hero.bars.rows)));
    this.world.add(this.particles.points);
    this.createNetwork();
    this.createBarHitboxes();
    this.createDecisionBall();
    this.raycaster = new THREE.Raycaster();
    this.scrollState = { value: 0 };
    // H5：scrub 的跟隨補間在停止滾動後仍會繼續走完；onUpdate 必須掛在時間軸（每個補間幀觸發），
    // 掛在 scrollTrigger 上只會在滾動位置改變時觸發，導致點擊章節圓點後進度停在目標前一點點。
    this.timeline = gsap.timeline({
      onUpdate: () => this.setProgress(this.scrollState.value),
      scrollTrigger: {
        trigger: hero, start: 'top top', end: 'bottom bottom', scrub: motion.hero.scrubSec,
      },
    }).to(this.scrollState, { value: 1, ease: 'none' });
    this.bindEvents();
    this.clock = new THREE.Clock();
    this.frames = 0;
    this.lowFpsIntervals = 0;
    this.lastFpsAt = performance.now();
    this.tick = this.tick.bind(this);
    window.__CAPTURE_MODE__ = this.captureMode;
    window.__NETWORK_INFECTED__ = 0;
    window.__HERO_SCENE__ = this;
    window.__seek = (time) => { this.setProgress(Number(time)); this.render(0); };
    window.__capture = async (time) => { window.__seek(time); };
    window.__restore = async () => {};
    this.loadData();
    this.setProgress(0);
    this.tick();
  }

  layoutWorld() {
    const width = this.canvas.clientWidth || 1;
    const height = this.canvas.clientHeight || 1;
    const t = clamp01((width / height - 0.72) / 0.72);
    this.world.scale.setScalar(0.55 + 0.45 * t);
    this.world.position.x = motion.hero.coin.worldX * (0.78 + 0.22 * t);
  }

  createCoin() {
    const config = motion.hero.coin;
    const side = new THREE.MeshPhysicalMaterial({
      color: config.color, metalness: config.metalness, roughness: config.roughness,
      clearcoat: 0.25, clearcoatRoughness: 0.2, transparent: true,
    });
    const front = new THREE.MeshPhysicalMaterial({
      map: makeCoinTexture(false), metalness: 0.9, roughness: 0.28,
      clearcoat: 0.18, transparent: true,
    });
    const back = new THREE.MeshPhysicalMaterial({
      map: makeCoinTexture(true), metalness: 0.9, roughness: 0.32, transparent: true,
    });
    this.coinMaterials = [side, front, back];
    this.coin = new THREE.Mesh(new THREE.CylinderGeometry(config.radius, config.radius, config.thickness, 128), this.coinMaterials);
    this.coin.rotation.x = Math.PI / 2;
    this.coinGroup = new THREE.Group();
    this.coinGroup.add(this.coin);
    const rimMaterial = new THREE.MeshPhysicalMaterial({ color: '#f1cc79', metalness: 1, roughness: 0.2, clearcoat: 0.2, transparent: true });
    this.coinMaterials.push(rimMaterial);
    for (const z of [-config.thickness / 2 - 0.004, config.thickness / 2 + 0.004]) {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(config.rimRadius, config.rimTube, 10, 128), rimMaterial);
      rim.position.z = z;
      this.coinGroup.add(rim);
    }
    this.world.add(this.coinGroup);
    this.scene.add(new THREE.HemisphereLight(config.paper, config.bg, 1.35));
    const key = new THREE.DirectionalLight('#fff0cf', 4.2);
    key.position.set(-3, 4, 6);
    this.scene.add(key);
    const rimLight = new THREE.DirectionalLight(config.accent, 1.1);
    rimLight.position.set(4, -1, 2);
    this.scene.add(rimLight);
    const strip = new THREE.RectAreaLight('#fff3d3', 7, 3, 5);
    strip.position.set(1, 3, 4);
    strip.lookAt(0, 0, 0);
    this.scene.add(strip);
  }

  createNetwork() {
    const points = [];
    for (const [a, b] of graphEdges(this.graph)) {
      points.push(...this.networkLayout.slice(a * 3, a * 3 + 3), ...this.networkLayout.slice(b * 3, b * 3 + 3));
    }
    this.networkLines = new THREE.LineSegments(
      new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(points, 3)),
      new THREE.LineBasicMaterial({ color: '#8b9286', transparent: true, opacity: 0 }),
    );
    this.world.add(this.networkLines);
    const geometry = new THREE.SphereGeometry(0.19, 8, 8);
    const material = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
    this.nodeHitboxes = this.graph.map((_, index) => {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.fromArray(this.networkLayout, index * 3);
      mesh.userData.node = index;
      mesh.visible = false;
      this.world.add(mesh);
      return mesh;
    });
  }

  createBarHitboxes() {
    this.barLayout = getBarLayout(motion.hero.bars, this.factorData.scores);
    const geometry = new THREE.BoxGeometry(0.48, 1, 0.44);
    const material = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false });
    this.barEdgeMaterial = new THREE.LineBasicMaterial({ color: motion.hero.coin.color, transparent: true, opacity: 0, depthWrite: false });
    this.barEdges = [];
    this.barHitboxes = this.barLayout.map((bar, index) => {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.userData.bar = index;
      mesh.visible = false;
      this.world.add(mesh);
      const edge = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(0.48, 1, 0.44)),
        this.barEdgeMaterial,
      );
      edge.visible = false;
      this.world.add(edge);
      this.barEdges.push(edge);
      return mesh;
    });
    this.updateBarHitboxes();
  }

  updateBarHitboxes() {
    this.barLayout.forEach((bar, index) => {
      const mesh = this.barHitboxes[index];
      mesh.position.set(bar.x, -1.35 + bar.height / 2, bar.z);
      mesh.scale.y = bar.height;
      mesh.userData.ticker = bar.ticker;
      mesh.userData.score = bar.score;
      const edge = this.barEdges[index];
      edge.position.copy(mesh.position);
      edge.scale.copy(mesh.scale);
    });
  }

  createDecisionBall() {
    this.decisionBall = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 24, 16),
      new THREE.MeshPhysicalMaterial({ color: '#e5484d', roughness: 0.25, metalness: 0.1, clearcoat: 0.5, emissive: '#e5484d', emissiveIntensity: 0.18 }),
    );
    let highest = { x: 0, z: 0, y: -Infinity };
    for (let x = -2.3; x <= 2.3; x += 0.08) for (let z = -1.9; z <= 1.9; z += 0.08) {
      const y = surfaceHeight(x, z);
      if (y > highest.y) highest = { x, z, y };
    }
    this.decisionBall.userData.highest = highest;
    this.decisionBall.position.set(-2.1, surfaceHeight(-2.1, -1.5) + 0.12, -1.5);
    this.decisionBall.visible = false;
    this.world.add(this.decisionBall);
  }

  async loadData() {
    try {
      const { data, isSample } = await loadFactorData();
      if (this.disposed) return;
      this.factorData = data;
      this.factorSample = isSample;
      this.shapes.bars = createBarsShape(this.particles.count, motion.hero.bars, data.scores);
      this.shapes.nav = createNavShape(this.particles.count, data.nav);
      this.barLayout = getBarLayout(motion.hero.bars, data.scores);
      this.updateBarHitboxes();
      const content = getContent();
      const note = this.hero.querySelector('[data-factor-note]');
      if (note) {
        note.hidden = false;
        note.textContent = isSample ? content.hero.sampleData : content.hero.dataUpdated.replace('{date}', data.updated);
      }
      const key = this.pairKey;
      this.pairKey = '';
      this.setProgress(this.progress);
      this.pairKey = key;
    } catch (error) {
      console.warn('Factor sample could not be loaded.', error);
    }
  }

  bindEvents() {
    this.onPointer = (event) => {
      this.pointer.x = (event.clientY / innerHeight - 0.5) * 2;
      this.pointer.y = (event.clientX / innerWidth - 0.5) * 2;
      this.pointerMoved = true;
      this.updateHover(event);
    };
    addEventListener('pointermove', this.onPointer, { passive: true });
    this.onCanvasClick = (event) => {
      if (this.progress < 0.2 || this.progress >= 0.45) return;
      const node = this.pick(event, this.nodeHitboxes);
      if (node) this.infect(node.userData.node);
    };
    this.canvas.addEventListener('click', this.onCanvasClick);
    this.networkAction = this.hero.querySelector('.hero-network-action');
    this.onPlay = () => this.infect(0);
    this.networkAction?.addEventListener('click', this.onPlay);
    this.tooltip = this.hero.querySelector('#hero-tooltip');
    this.observer = new IntersectionObserver(([entry]) => { this.active = entry.isIntersecting; }, { threshold: 0 });
    this.observer.observe(this.hero);
    this.onVisibility = () => { this.visible = !document.hidden; };
    document.addEventListener('visibilitychange', this.onVisibility);
    this.onResize = () => {
      const width = this.canvas.clientWidth, height = this.canvas.clientHeight;
      this.camera.aspect = width / height; this.camera.updateProjectionMatrix();
      this.renderer.setSize(width, height, false);
      this.layoutWorld();
      if (this.captureMode) this.render(0);
    };
    this.resizeObserver = new ResizeObserver(this.onResize);
    this.resizeObserver.observe(this.canvas);
  }

  pick(event, objects) {
    const rect = this.canvas.getBoundingClientRect();
    const pointer = new THREE.Vector2((event.clientX - rect.left) / rect.width * 2 - 1, -(event.clientY - rect.top) / rect.height * 2 + 1);
    this.raycaster.setFromCamera(pointer, this.camera);
    return this.raycaster.intersectObjects(objects.filter((object) => object.visible), false)[0]?.object;
  }

  updateHover(event) {
    const inBars = this.progress >= 0.45 && this.progress < 0.7;
    const bar = inBars ? this.pick(event, this.barHitboxes) : null;
    const index = bar ? bar.userData.bar : -1;
    this.particles.setHoverGroup(index);
    if (!this.tooltip) return;
    this.tooltip.hidden = !bar;
    if (bar) {
      this.tooltip.textContent = `${bar.userData.ticker} · ${Number(bar.userData.score).toFixed(2)}`;
      this.tooltip.style.left = `${Math.min(innerWidth - 150, event.clientX + 14)}px`;
      this.tooltip.style.top = `${event.clientY + 14}px`;
    }
  }

  infect(start = 0) {
    clearInterval(this.infectionTimer);
    const order = breadthFirstOrder(this.graph, start);
    this.infected = new Set();
    const update = () => {
      if (order.length === 0) { clearInterval(this.infectionTimer); return; }
      this.infected.add(order.shift());
      const nodes = this.graph.map((_, index) => this.infected.has(index));
      this.particles.setInfectedNodes(nodes);
      window.__NETWORK_INFECTED__ = this.infected.size;
    };
    update();
    this.infectionTimer = setInterval(update, motion.hero.network.hopDelayMs);
  }

  clearInfection() {
    clearInterval(this.infectionTimer);
    this.infected.clear();
    this.particles.setInfectedNodes(this.graph.map(() => false));
    window.__NETWORK_INFECTED__ = 0;
  }

  setProgress(progress) {
    this.progress = clamp01(progress);
    const scrollHint = this.hero.querySelector('.hero-scroll');
    if (scrollHint) scrollHint.hidden = this.progress > 0.01;
    const pair = PAIRS.find((item) => this.progress >= item.start && this.progress < item.end) || PAIRS.at(-1);
    if (pair.key !== this.pairKey) {
      this.pairKey = pair.key;
      this.particles.setPair(this.shapes[pair.from], this.shapes[pair.to]);
    }
    this.particles.setMorph(pair.local(this.progress));
    const breakProgress = range(this.progress, motion.hero.coin.breakStart, motion.hero.chapters.coin[1]);
    const coinOpacity = 1 - breakProgress;
    this.coinMaterials.forEach((material) => {
      const shouldBlend = coinOpacity < 0.999;
      if (material.transparent !== shouldBlend) {
        material.transparent = shouldBlend;
        material.needsUpdate = true;
      }
      material.opacity = coinOpacity;
    });
    this.coinGroup.visible = breakProgress < 1;
    this.particles.setOpacity(breakProgress * (1 - range(this.progress, 0.92, 1)));
    const networkActive = this.progress >= 0.2 && this.progress < 0.45;
    this.networkLines.visible = networkActive;
    this.networkLines.material.opacity = networkActive ? 0.32 * range(this.progress, 0.2, 0.28) : 0;
    this.nodeHitboxes.forEach((mesh) => { mesh.visible = networkActive; });
    const barsActive = this.progress >= 0.45 && this.progress < 0.7;
    this.barHitboxes.forEach((mesh) => { mesh.visible = barsActive; });
    const barEdgeWeight = range(this.progress, 0.45, 0.53) * (1 - range(this.progress, 0.62, 0.7));
    this.barEdgeMaterial.opacity = barEdgeWeight * 0.16;
    this.barEdges.forEach((edge) => { edge.visible = barsActive && barEdgeWeight > 0.01; });
    if (!barsActive) { this.particles.setHoverGroup(-1); if (this.tooltip) this.tooltip.hidden = true; }
    const surfaceActive = this.progress >= 0.7 && this.progress < 0.9;
    this.decisionBall.visible = surfaceActive;
    if (surfaceActive) {
      const highest = this.decisionBall.userData.highest;
      const roll = range(this.progress, 0.76, 0.86);
      this.decisionBall.position.set(
        -2.1 + (highest.x + 2.1) * roll,
        surfaceHeight(-2.1 + (highest.x + 2.1) * roll, -1.5 + (highest.z + 1.5) * roll) + 0.12,
        -1.5 + (highest.z + 1.5) * roll,
      );
    }
    this.particles.setRipple(surfaceActive ? motion.hero.surface.ripple : 0);
    if (!surfaceActive) this.particles.setPointerRipple(this.surfacePointer.x, this.surfacePointer.z, 0);
    if (!networkActive && this.infected.size) this.clearInfection();
    if (this.progress >= motion.hero.network.autoplayAt && this.progress < 0.45 && !this.autoplayed) {
      this.autoplayed = true;
      this.infect(0);
    }
    if (this.progress < 0.2) this.autoplayed = false;
    const chapters = Object.values(motion.hero.chapters);
    const index = chapters.findIndex(([start, end]) => this.progress >= start && this.progress < end);
    const current = index < 0 ? 4 : index;
    if (current !== this.chapter) { this.chapter = current; this.onChapter(current); }
  }

  render(elapsed) {
    const config = motion.hero.coin;
    const targetX = this.pointer.x * config.tiltMax[0];
    const targetY = this.pointer.y * config.tiltMax[1] + this.progress * Math.PI + elapsed * config.idleSpin;
    this.coinGroup.rotation.x += (targetX - this.coinGroup.rotation.x) * config.tiltDamping;
    this.coinGroup.rotation.y += (targetY - this.coinGroup.rotation.y) * config.tiltDamping;
    this.parallax.x += (this.pointer.y * motion.hero.parallax.max - this.parallax.x) * motion.hero.parallax.damping;
    this.parallax.y += (-this.pointer.x * motion.hero.parallax.max - this.parallax.y) * motion.hero.parallax.damping;
    this.camera.position.x = this.parallax.x;
    this.camera.position.y = this.parallax.y + range(this.progress, 0.45, 0.7) * 0.25;
    this.camera.position.z = cameraDistance(this.progress);
    this.camera.lookAt(0.35, this.progress >= 0.7 && this.progress < 0.9 ? -0.15 : 0, 0);
    this.world.position.y = Math.sin(elapsed * 0.7) * config.float;
    if (this.progress >= 0.7 && this.progress < 0.9) {
      // H9：把鼠標位置映射到曲面坐標（x ±2.3、z ±1.9），附近的粒子起伏加強。
      const follow = motion.hero.surface.pointerFollow;
      this.surfacePointer.x += (this.pointer.y * 2.3 - this.surfacePointer.x) * follow;
      this.surfacePointer.z += (this.pointer.x * 1.9 - this.surfacePointer.z) * follow;
      this.particles.setRipple(motion.hero.surface.ripple, elapsed);
      this.particles.setPointerRipple(this.surfacePointer.x, this.surfacePointer.z, this.pointerMoved ? motion.hero.surface.pointerBoost : 0);
    }
    this.renderer.render(this.scene, this.camera);
    this.frames += 1;
    const now = performance.now();
    if (now - this.lastFpsAt >= 1000) {
      const fps = Math.round(this.frames * 1000 / (now - this.lastFpsAt));
      window.__HERO_METRICS__ = {
        particles: this.geometryDrawCount || this.particles.count,
        drawCalls: this.renderer.info.render.calls,
        triangles: this.renderer.info.render.triangles,
        fps,
      };
      this.lowFpsIntervals = fps < motion.hero.particles.lowFps ? this.lowFpsIntervals + 1 : 0;
      if (!this.captureMode && this.lowFpsIntervals >= 2 && !this.degraded) {
        this.degraded = true;
        this.geometryDrawCount = Math.min(this.particles.count, motion.hero.particles.low);
        this.particles.geometry.setDrawRange(0, this.geometryDrawCount);
        this.renderer.setPixelRatio(1);
        this.onResize();
      }
      this.frames = 0; this.lastFpsAt = now;
    }
  }

  tick() {
    this.frame = requestAnimationFrame(this.tick);
    if (!this.active || !this.visible) { this.clock.getDelta(); return; }
    if (!this.captureMode) {
      const elapsed = this.clock.getElapsedTime();
      this.render(elapsed);
    }
    if (!window.__HERO_READY__) {
      window.__HERO_READY__ = true;
      window.__SCENE_READY__ = true;
      if (this.captureMode) this.render(0);
    }
  }

  dispose() {
    this.disposed = true;
    clearInterval(this.infectionTimer);
    cancelAnimationFrame(this.frame);
    removeEventListener('pointermove', this.onPointer);
    document.removeEventListener('visibilitychange', this.onVisibility);
    this.canvas.removeEventListener('click', this.onCanvasClick);
    this.networkAction?.removeEventListener('click', this.onPlay);
    this.observer.disconnect(); this.resizeObserver.disconnect();
    this.timeline.scrollTrigger?.kill(); this.timeline.kill();
    this.particles.dispose();
    this.coinMaterials.forEach((material) => { material.map?.dispose(); material.dispose(); });
    this.environment.dispose();
    this.scene.traverse((object) => {
      object.geometry?.dispose();
      if (object.material && !this.coinMaterials.includes(object.material)) {
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        materials.forEach((material) => material.dispose());
      }
    });
    this.renderer.dispose();
    if (window.__HERO_SCENE__ === this) window.__HERO_SCENE__ = undefined;
  }
}
