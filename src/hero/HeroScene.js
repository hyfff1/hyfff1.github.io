import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from '../config/motion.js';
import { Particles } from './Particles.js';
import { createCoinShape } from './shapes/coin.js';

gsap.registerPlugin(ScrollTrigger);

const clamp01 = (value) => Math.max(0, Math.min(1, value));
const range = (value, start, end) => clamp01((value - start) / (end - start));

function makeCoinTexture(back = false) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 512;
  const context = canvas.getContext('2d');
  context.fillStyle = '#c8a45c'; context.fillRect(0, 0, 512, 512);
  context.strokeStyle = '#70511f'; context.lineWidth = 10;
  context.beginPath(); context.arc(256, 256, 218, 0, Math.PI * 2); context.stroke();
  context.fillStyle = '#5e451e';
  if (back) {
    context.lineWidth = 14; context.strokeStyle = '#5e451e'; context.beginPath();
    for (let i = 0; i < 8; i += 1) {
      const x = 92 + i * 48;
      const y = 300 - Math.sin(i * 0.85) * 70 - i * 9;
      if (i === 0) context.moveTo(x, y); else context.lineTo(x, y);
    }
    context.stroke();
  } else {
    context.font = 'bold 112px Georgia'; context.textAlign = 'center'; context.textBaseline = 'middle';
    context.fillText('LWF', 256, 260);
    context.font = '28px monospace'; context.fillText('DECISION · ANALYTICS', 256, 370);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.NoColorSpace;
  texture.center.set(0.5, 0.5);
  texture.rotation = Math.PI / 2;
  return texture;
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
    this.captureMode = new URLSearchParams(location.search).get('capture') === '1';
    this.pointer = { x: 0, y: 0 };
    this.parallax = { x: 0, y: 0 };
    this.lowQuality = (navigator.hardwareConcurrency || 8) <= motion.hero.particles.lowCores;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: !this.lowQuality, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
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
    this.world.position.x = 0.8;
    this.scene.add(this.world);
    this.createCoin();
    const count = this.lowQuality ? motion.hero.particles.low : motion.hero.particles.desktop;
    this.particles = new Particles(createCoinShape(count));
    this.world.add(this.particles.points);
    this.scrollState = { value: 0 };
    this.timeline = gsap.timeline({
      scrollTrigger: {
        trigger: hero, start: 'top top', end: 'bottom bottom', scrub: motion.hero.scrubSec,
        onUpdate: () => this.setProgress(this.scrollState.value),
      },
    }).to(this.scrollState, { value: 1, ease: 'none' });
    this.bindEvents();
    this.clock = new THREE.Clock();
    this.frames = 0;
    this.lastFpsAt = performance.now();
    this.tick = this.tick.bind(this);
    window.__CAPTURE_MODE__ = this.captureMode;
    window.__seek = (time) => { this.setProgress(Number(time)); this.render(0); };
    window.__capture = async (time) => { window.__seek(time); };
    window.__restore = async () => {};
    this.tick();
  }

  createCoin() {
    const config = motion.hero.coin;
    const side = new THREE.MeshStandardMaterial({ color: config.color, metalness: 1, roughness: config.roughness, transparent: true });
    const front = side.clone(); front.map = makeCoinTexture(false); front.bumpMap = front.map; front.bumpScale = 0.08;
    const back = side.clone(); back.map = makeCoinTexture(true); back.bumpMap = back.map; back.bumpScale = 0.08;
    this.coinMaterials = [side, front, back];
    this.coin = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.35, 0.12, 128), this.coinMaterials);
    this.coin.rotation.x = Math.PI / 2;
    this.coinGroup = new THREE.Group();
    this.coinGroup.add(this.coin);
    this.world.add(this.coinGroup);
    const key = new THREE.DirectionalLight('#fff1ce', 3);
    key.position.set(3, 4, 5);
    this.scene.add(key);
  }

  bindEvents() {
    this.onPointer = (event) => {
      this.pointer.x = (event.clientY / innerHeight - 0.5) * 2;
      this.pointer.y = (event.clientX / innerWidth - 0.5) * 2;
    };
    addEventListener('pointermove', this.onPointer, { passive: true });
    this.observer = new IntersectionObserver(([entry]) => { this.active = entry.isIntersecting; }, { threshold: 0 });
    this.observer.observe(this.hero);
    this.onVisibility = () => { this.visible = !document.hidden; };
    document.addEventListener('visibilitychange', this.onVisibility);
    this.onResize = () => {
      const width = this.canvas.clientWidth, height = this.canvas.clientHeight;
      this.camera.aspect = width / height; this.camera.updateProjectionMatrix();
      this.renderer.setSize(width, height, false);
    };
    this.resizeObserver = new ResizeObserver(this.onResize);
    this.resizeObserver.observe(this.canvas);
  }

  setProgress(progress) {
    this.progress = clamp01(progress);
    const breakProgress = range(this.progress, motion.hero.coin.breakStart, motion.hero.chapters.coin[1]);
    this.coinMaterials.forEach((material) => { material.opacity = 1 - breakProgress; });
    this.coinGroup.visible = breakProgress < 1;
    this.particles.setOpacity(breakProgress);
    this.particles.setMorph(breakProgress);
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
    this.camera.position.y = this.parallax.y;
    this.camera.position.z = 7 - range(this.progress, 0, 0.2) * 0.8;
    this.camera.lookAt(0.35, 0, 0);
    this.renderer.render(this.scene, this.camera);
    this.frames += 1;
    const now = performance.now();
    if (now - this.lastFpsAt >= 1000) {
      window.__HERO_METRICS__ = {
        particles: this.particles.count,
        drawCalls: this.renderer.info.render.calls,
        triangles: this.renderer.info.render.triangles,
        fps: Math.round(this.frames * 1000 / (now - this.lastFpsAt)),
      };
      this.frames = 0; this.lastFpsAt = now;
    }
  }

  tick() {
    this.frame = requestAnimationFrame(this.tick);
    if (!this.active || !this.visible) { this.clock.getDelta(); return; }
    const elapsed = this.captureMode ? 0 : this.clock.getElapsedTime();
    this.render(elapsed);
    if (!window.__HERO_READY__) {
      window.__HERO_READY__ = true;
      window.__SCENE_READY__ = true;
    }
  }

  dispose() {
    cancelAnimationFrame(this.frame);
    removeEventListener('pointermove', this.onPointer);
    document.removeEventListener('visibilitychange', this.onVisibility);
    this.observer.disconnect(); this.resizeObserver.disconnect();
    this.timeline.scrollTrigger?.kill(); this.timeline.kill();
    this.particles.dispose();
    this.coin.geometry.dispose(); this.coinMaterials.forEach((material) => { material.bumpMap?.dispose(); material.dispose(); });
    this.environment.dispose(); this.renderer.dispose();
  }
}
