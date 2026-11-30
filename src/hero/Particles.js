import * as THREE from 'three';
import { motion } from '../config/motion.js';
import { seededRandom } from './random.js';

export class Particles {
  constructor(initialPositions, color = '#f3eee3') {
    this.count = initialPositions.length / 3;
    this.morph = 0;
    const random = seededRandom(51);
    const delays = new Float32Array(this.count);
    const groups = new Float32Array(this.count);
    const infected = new Float32Array(this.count);
    for (let i = 0; i < this.count; i += 1) delays[i] = random();
    this.geometry = new THREE.BufferGeometry();
    this.geometry.setAttribute('position', new THREE.BufferAttribute(initialPositions.slice(), 3));
    this.geometry.setAttribute('aTarget', new THREE.BufferAttribute(initialPositions.slice(), 3));
    this.geometry.setAttribute('aDelay', new THREE.BufferAttribute(delays, 1));
    this.geometry.setAttribute('aGroup', new THREE.BufferAttribute(groups, 1));
    this.geometry.setAttribute('aInfected', new THREE.BufferAttribute(infected, 1));
    this.material = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.NormalBlending,
      uniforms: {
        uMorph: { value: 0 }, uOpacity: { value: 0 }, uSize: { value: motion.hero.particles.sizePx },
        uStagger: { value: motion.hero.morph.stagger }, uColor: { value: new THREE.Color(color) },
        uInfectedColor: { value: new THREE.Color(motion.hero.network.infected) },
        uHoverGroup: { value: -1 }, uHoverLift: { value: 0 }, uRipple: { value: 0 }, uTime: { value: 0 },
        uPointer: { value: new THREE.Vector2(0, 0) }, uPointerBoost: { value: 0 }, uPointerRadius: { value: motion.hero.surface.pointerRadius },
      },
      vertexShader: `
        attribute vec3 aTarget;
        attribute float aDelay;
        attribute float aGroup;
        attribute float aInfected;
        uniform float uMorph, uSize, uStagger, uHoverGroup, uHoverLift, uRipple, uTime, uPointerBoost, uPointerRadius;
        uniform vec2 uPointer;
        varying float vAlpha, vInfected;
        void main() {
          float delay = aDelay * uStagger;
          float local = clamp((uMorph - delay) / max(0.001, 1.0 - uStagger), 0.0, 1.0);
          local = local * local * (3.0 - 2.0 * local);
          vec3 transformed = mix(position, aTarget, local);
          if (abs(aGroup - uHoverGroup) < 0.5) transformed.y += uHoverLift;
          vec2 toPointer = transformed.xz - uPointer;
          float near = exp(-dot(toPointer, toPointer) / max(0.01, uPointerRadius));
          transformed.y += sin(transformed.x * 4.0 + uTime * 2.0) * cos(transformed.z * 3.0 + uTime) * uRipple * (1.0 + uPointerBoost * near);
          vec4 mvPosition = modelViewMatrix * vec4(transformed, 1.0);
          gl_Position = projectionMatrix * mvPosition;
          gl_PointSize = uSize * (10.0 / max(1.0, -mvPosition.z));
          vAlpha = 0.45 + aDelay * 0.55;
          vInfected = aInfected;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor, uInfectedColor;
        uniform float uOpacity;
        varying float vAlpha, vInfected;
        void main() {
          float distanceToCenter = distance(gl_PointCoord, vec2(0.5));
          if (distanceToCenter > 0.5) discard;
          float soft = smoothstep(0.5, 0.08, distanceToCenter);
          vec3 color = mix(uColor, uInfectedColor, vInfected);
          gl_FragColor = vec4(color, soft * vAlpha * uOpacity);
        }
      `,
    });
    this.points = new THREE.Points(this.geometry, this.material);
    this.points.frustumCulled = false;
  }

  setPair(from, to) {
    this.geometry.attributes.position.array.set(from);
    this.geometry.attributes.aTarget.array.set(to);
    this.geometry.attributes.position.needsUpdate = true;
    this.geometry.attributes.aTarget.needsUpdate = true;
    this.setMorph(0);
  }

  setTargets(positions) {
    const target = this.geometry.attributes.aTarget;
    target.array.set(positions); target.needsUpdate = true;
    this.setMorph(0);
  }

  setGroups(groups) {
    this.geometry.attributes.aGroup.array.set(groups);
    this.geometry.attributes.aGroup.needsUpdate = true;
  }

  setInfectedNodes(nodes) {
    const infected = this.geometry.attributes.aGroup.array.map((_, index) => nodes[index % nodes.length] ? 1 : 0);
    this.geometry.attributes.aInfected.array.set(infected);
    this.geometry.attributes.aInfected.needsUpdate = true;
  }

  setMorph(value) { this.morph = Math.max(0, Math.min(1, value)); this.material.uniforms.uMorph.value = this.morph; }
  setOpacity(value) { this.material.uniforms.uOpacity.value = Math.max(0, Math.min(1, value)); }
  setColor(value) { this.material.uniforms.uColor.value.set(value); }
  setHoverGroup(index, lift = motion.hero.bars.hoverLift) {
    this.material.uniforms.uHoverGroup.value = index;
    this.material.uniforms.uHoverLift.value = index >= 0 ? lift : 0;
  }
  setPointerRipple(x, z, boost) { this.material.uniforms.uPointer.value.set(x, z); this.material.uniforms.uPointerBoost.value = boost; }
  setRipple(value, time = 0) { this.material.uniforms.uRipple.value = value; this.material.uniforms.uTime.value = time; }
  dispose() { this.geometry.dispose(); this.material.dispose(); }
}
