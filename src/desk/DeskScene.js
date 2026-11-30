import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS3DRenderer, CSS3DObject } from 'three/addons/renderers/CSS3DRenderer.js';
import gsap from 'gsap';
import { motion } from '../config/motion.js';
import { createPlaceholderDesk } from './placeholder.js';
import { loadOptionalDeskModel } from './model-loader.js';
import { polishScene, setupRenderer } from './polish.js';

export class DeskScene {
  constructor(canvas, cssRoot, { onAction = () => {}, onHover = () => {} } = {}) {
    this.canvas = canvas;
    this.onAction = onAction;
    this.onHover = onHover;
    this.state = 'LOADING';
    this.scene = new THREE.Scene();
    // Keep the WebGL clear transparent so the CSS3D monitor remains visible through its cutout.
    this.camera = new THREE.PerspectiveCamera(38, innerWidth / innerHeight, 0.1, 80);
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    this.renderer.setSize(innerWidth, innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    setupRenderer(this.renderer, this.scene);
    this.cssRenderer = new CSS3DRenderer();
    this.cssRenderer.setSize(innerWidth, innerHeight);
    this.cssRenderer.domElement.className = 'desk-css-renderer';
    cssRoot.append(this.cssRenderer.domElement);

    const model = createPlaceholderDesk();
    this.model = model;
    this.scene.add(model.root);
    this.camera.position.copy(model.root.getObjectByName('cam_idle').position);
    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.target.set(0, 0.5, 0);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = motion.desk.orbit.damping;
    this.controls.minDistance = motion.desk.orbit.minDistance;
    this.controls.maxDistance = motion.desk.orbit.maxDistance;
    this.controls.minPolarAngle = THREE.MathUtils.degToRad(motion.desk.orbit.polarMinDeg);
    this.controls.maxPolarAngle = THREE.MathUtils.degToRad(motion.desk.orbit.polarMaxDeg);
    this.controls.minAzimuthAngle = THREE.MathUtils.degToRad(-motion.desk.orbit.azimuthDeg);
    this.controls.maxAzimuthAngle = THREE.MathUtils.degToRad(motion.desk.orbit.azimuthDeg);
    this.controls.autoRotateSpeed = motion.desk.idle.orbitSpeed;
    this.controls.enabled = false;

    this.scene.add(new THREE.HemisphereLight('#efe6d2', '#2a2b25', 1.0));
    const key = new THREE.DirectionalLight('#ffe0ae', 2.6);
    key.position.set(-3, 6, 5); key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024); this.scene.add(key); this.key = key;
    this.lampLight = new THREE.PointLight('#ffd092', 18, 7, 2);
    this.lampLight.position.set(2.1, 1.6, -0.45); this.scene.add(this.lampLight);
    this.createMonitor();
    this.createSteam();
    this.raycaster = new THREE.Raycaster();
    this.hits = ['monitor', 'hit_coin', 'hit_notebook', 'hit_mug', 'hit_lamp'].map((name) => model.root.getObjectByName(name));
    this.bindPointer();
    this.onResize = () => {
      this.camera.aspect = innerWidth / innerHeight; this.camera.updateProjectionMatrix();
      this.renderer.setSize(innerWidth, innerHeight); this.cssRenderer.setSize(innerWidth, innerHeight);
    };
    addEventListener('resize', this.onResize);
    this.clock = new THREE.Clock();
    this.tick = this.tick.bind(this);
    this.tick();
  }

  async loadAvailableModel() {
    const { model, source } = await loadOptionalDeskModel(this.model);
    if (model !== this.model) {
      const previous = this.model.root;
      this.scene.remove(previous);
      previous.traverse((object) => { object.geometry?.dispose(); object.material?.dispose?.(); });
      this.model = model;
      this.scene.add(model.root);
      if (source === 'glb') polishScene({ scene: this.scene, key: this.key, root: model.root });
      for (const object of [this.scene.getObjectByName('monitor_screen_cutout'), this.screen]) {
        object.position.copy(model.screenAnchor.position);
        object.position.z += object === this.screen ? 0.025 : 0.01;
      }
      this.steam.position.copy(model.steamAnchor.position);
      this.hits = ['monitor', 'hit_coin', 'hit_notebook', 'hit_mug', 'hit_lamp'].map((name) => model.root.getObjectByName(name));
      this.setState(this.state);
    }
    window.__DESK_MODEL_SOURCE__ = source;
  }

  createMonitor() {
    const hole = new THREE.Mesh(new THREE.PlaneGeometry(2.304, 1.8432), new THREE.MeshBasicMaterial({ blending: THREE.NoBlending, colorWrite: false, depthWrite: true }));
    hole.name = 'monitor_screen_cutout'; hole.renderOrder = -1000;
    hole.position.copy(this.model.screenAnchor.position); hole.position.z += 0.01; this.scene.add(hole);
    const iframe = document.createElement('iframe');
    iframe.src = '/os/?embed=1'; iframe.title = 'LWF-OS'; iframe.className = 'desk-monitor-frame';
    iframe.width = motion.desk.monitor.width; iframe.height = motion.desk.monitor.height;
    iframe.style.pointerEvents = 'none';
    this.iframe = iframe;
    this.screen = new CSS3DObject(iframe);
    this.screen.name = 'css3d_monitor'; this.screen.position.copy(this.model.screenAnchor.position); this.screen.position.z += 0.025;
    this.screen.scale.setScalar(0.0018);
    this.scene.add(this.screen);
  }

  createSteam() {
    const count = 28;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) positions.set([(Math.random() - 0.5) * 0.15, Math.random() * 0.9, (Math.random() - 0.5) * 0.15], i * 3);
    this.steam = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(positions, 3)), new THREE.PointsMaterial({ color: '#e5e2d8', size: 0.035, transparent: true, opacity: 0.3, depthWrite: false }));
    this.steam.position.copy(this.model.steamAnchor.position); this.scene.add(this.steam);
    this.steamBoost = 1;
    this.steamHover = false;
    this.steamFactor = 1;
  }

  bindPointer() {
    this.pointerMove = (event) => {
      const hit = this.pick(event);
      this.hits.forEach((object) => {
        const active = hit === object;
        object?.traverse((child) => {
          if (!child.material?.emissive) return;
          child.material.emissive.set(active ? '#332c1c' : '#000000');
          child.material.emissiveIntensity = active ? motion.desk.hover.emissive : 0;
        });
      });
      this.steamHover = hit?.name === 'hit_mug';
      this.onHover(hit?.name || '', event.clientX, event.clientY);
      this.canvas.style.cursor = hit ? 'pointer' : (this.state === 'DESK' ? 'grab' : 'default');
    };
    this.canvas.addEventListener('pointermove', this.pointerMove);
    this.canvas.addEventListener('click', (event) => {
      if (this.state !== 'DESK') return;
      const hit = this.pick(event);
      if (hit) this.onAction(hit.name.replace('hit_', ''));
    });
  }

  pick(event) {
    if (this.state !== 'DESK') return null;
    const pointer = new THREE.Vector2(event.clientX / innerWidth * 2 - 1, -event.clientY / innerHeight * 2 + 1);
    this.raycaster.setFromCamera(pointer, this.camera);
    let object = this.raycaster.intersectObjects(this.hits.filter(Boolean), true)[0]?.object || null;
    while (object && !this.hits.includes(object)) object = object.parent;
    return object;
  }

  setState(state) {
    this.state = state;
    const marker = this.model.root.getObjectByName({ IDLE: 'cam_idle', DESK: 'cam_desk', MONITOR: 'cam_monitor' }[state]);
    if (marker) {
      const duration = ({ IDLE: motion.desk.camera.idleMs, DESK: motion.desk.camera.deskMs, MONITOR: motion.desk.camera.monitorMs }[state] || 0) / 1000;
      gsap.to(this.camera.position, { x: marker.position.x, y: marker.position.y, z: marker.position.z, duration, ease: 'power2.inOut' });
      const target = state === 'MONITOR' ? this.model.screenAnchor.position : new THREE.Vector3(0, 0.5, 0);
      gsap.to(this.controls.target, { x: target.x, y: target.y, z: target.z, duration, ease: 'power2.inOut' });
    }
    this.controls.enabled = state === 'DESK';
    this.controls.autoRotate = state === 'IDLE';
    this.iframe.style.pointerEvents = state === 'MONITOR' ? 'auto' : 'none';
    // 畫布 z-index 高於 CSS3D 層：MONITOR 時必須讓出指針事件，否則屏幕內的 LWF-OS 點不到，
    // 也收不到 pointerenter/pointerleave（D2 依賴它）。
    this.canvas.style.pointerEvents = state === 'MONITOR' ? 'none' : '';
  }

  action(action) {
    if (action === 'coin') {
      window.__DESK_COIN_FLIPPED__ = true;
      gsap.to(this.model.coin.rotation, { y: this.model.coin.rotation.y + Math.PI * 2, duration: motion.desk.coin.flipMs / 1000, ease: 'power2.inOut' });
    }
    if (action === 'mug') {
      this.steamBoost = motion.desk.mug.steamMultiplier;
      gsap.delayedCall(2, () => { this.steamBoost = 1; });
    }
    if (action === 'lamp') {
      const on = this.lampLight.intensity > 0;
      gsap.to(this.lampLight, { intensity: on ? 0 : 18, duration: motion.desk.lamp.transitionMs / 1000 });
      return !on;
    }
    return null;
  }

  tick() {
    this.frame = requestAnimationFrame(this.tick);
    const delta = Math.min(this.clock.getDelta(), 0.05);
    this.model.root.position.y = this.state === 'IDLE'
      ? Math.sin(this.clock.elapsedTime) * motion.desk.idle.float
      : 0;
    this.controls.update();
    // D9：懸停或點擊咖啡杯時熱氣強度 ×steamMultiplier，並平滑過渡、同時變濃。
    const mug = motion.desk.mug;
    const steamTarget = Math.max(this.steamBoost, this.steamHover ? mug.steamMultiplier : 1);
    this.steamFactor += (steamTarget - this.steamFactor) * (1 - Math.exp(-delta / mug.hoverEaseSec));
    const steamMix = (this.steamFactor - 1) / Math.max(0.001, mug.steamMultiplier - 1);
    this.steam.material.opacity = mug.baseOpacity + (mug.hoverOpacity - mug.baseOpacity) * Math.min(1, Math.max(0, steamMix));
    const positions = this.steam.geometry.attributes.position;
    for (let i = 0; i < positions.count; i += 1) {
      let y = positions.getY(i) + delta * 0.18 * this.steamFactor;
      if (y > 0.9) y = 0;
      positions.setY(i, y);
    }
    positions.needsUpdate = true;
    this.renderer.render(this.scene, this.camera);
    this.cssRenderer.render(this.scene, this.camera);
  }

  dispose() {
    cancelAnimationFrame(this.frame);
    removeEventListener('resize', this.onResize);
    this.canvas.removeEventListener('pointermove', this.pointerMove);
    this.controls.dispose();
    this.scene.traverse((object) => { object.geometry?.dispose(); object.material?.dispose?.(); });
    this.renderer.dispose();
    this.cssRenderer.domElement.remove();
  }
}
