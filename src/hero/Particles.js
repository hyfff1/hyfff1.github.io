import * as THREE from 'three';
import { motion } from '../config/motion.js';
import { seededRandom } from './random.js';

export class Particles {
  constructor(initialPositions, color = '#f3eee3') {
    this.count = initialPositions.length / 3;
    this.morph = 0;
    const random = seededRandom(51);
    const delays = new Float32Array(this.count);
    for (let i = 0; i < this.count; i += 1) delays[i] = random();
    this.geometry = new THREE.BufferGeometry();
    this.geometry.setAttribute('position', new THREE.BufferAttribute(initialPositions.slice(), 3));
    this.geometry.setAttribute('aTarget', new THREE.BufferAttribute(initialPositions.slice(), 3));
    this.geometry.setAttribute('aDelay', new THREE.BufferAttribute(delays, 1));
    this.material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uMorph: { value: 0 },
        uOpacity: { value: 0 },
        uSize: { value: motion.hero.particles.sizePx },
        uStagger: { value: motion.hero.morph.stagger },
        uColor: { value: new THREE.Color(color) },
      },
      vertexShader: `
        attribute vec3 aTarget;
        attribute float aDelay;
        uniform float uMorph;
        uniform float uSize;
        uniform float uStagger;
        varying float vAlpha;
        void main() {
          float delay = aDelay * uStagger;
          float local = clamp((uMorph - delay) / max(0.001, 1.0 - uStagger), 0.0, 1.0);
          local = local * local * (3.0 - 2.0 * local);
          vec3 transformed = mix(position, aTarget, local);
          vec4 mvPosition = modelViewMatrix * vec4(transformed, 1.0);
          gl_Position = projectionMatrix * mvPosition;
          gl_PointSize = uSize * (180.0 / max(1.0, -mvPosition.z));
          vAlpha = 0.45 + aDelay * 0.55;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uOpacity;
        varying float vAlpha;
        void main() {
          float distanceToCenter = distance(gl_PointCoord, vec2(0.5));
          if (distanceToCenter > 0.5) discard;
          float soft = smoothstep(0.5, 0.08, distanceToCenter);
          gl_FragColor = vec4(uColor, soft * vAlpha * uOpacity);
        }
      `,
    });
    this.points = new THREE.Points(this.geometry, this.material);
    this.points.frustumCulled = false;
  }

  setTargets(positions) {
    const current = this.geometry.attributes.position;
    const target = this.geometry.attributes.aTarget;
    const delays = this.geometry.attributes.aDelay;
    const stagger = this.material.uniforms.uStagger.value;
    for (let i = 0; i < this.count; i += 1) {
      const local = Math.max(0, Math.min(1, (this.morph - delays.array[i] * stagger) / Math.max(0.001, 1 - stagger)));
      for (let axis = 0; axis < 3; axis += 1) {
        const index = i * 3 + axis;
        current.array[index] += (target.array[index] - current.array[index]) * local;
        target.array[index] = positions[index];
      }
    }
    current.needsUpdate = true;
    target.needsUpdate = true;
    this.morph = 0;
    this.material.uniforms.uMorph.value = 0;
  }

  setMorph(value) {
    this.morph = Math.max(0, Math.min(1, value));
    this.material.uniforms.uMorph.value = this.morph;
  }

  setOpacity(value) { this.material.uniforms.uOpacity.value = Math.max(0, Math.min(1, value)); }
  setColor(value) { this.material.uniforms.uColor.value.set(value); }
  dispose() { this.geometry.dispose(); this.material.dispose(); }
}
