import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// 純代碼層的精修：倒角幾何、PBR 材質、環境反射、柔和陰影與小擺件。
// 不改動 GLB 節點名稱與位置，因此交互、相機標記與測試保持不變。

const DESK_TOP = 0.09;

function canvasTexture(size, draw, { repeat = null, srgb = true } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  draw(canvas.getContext('2d'), size);
  const texture = new THREE.CanvasTexture(canvas);
  if (srgb) texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  if (repeat) { texture.wrapS = texture.wrapT = THREE.RepeatWrapping; texture.repeat.set(...repeat); }
  return texture;
}

function woodTexture() {
  return canvasTexture(512, (g, s) => {
    g.fillStyle = '#b7794a'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 90; i += 1) {
      const y = Math.random() * s;
      const alpha = 0.04 + Math.random() * 0.09;
      g.strokeStyle = `rgba(${90 + Math.random() * 40},${52 + Math.random() * 25},${30},${alpha})`;
      g.lineWidth = 0.6 + Math.random() * 2.2;
      g.beginPath(); g.moveTo(0, y);
      for (let x = 0; x <= s; x += 32) g.lineTo(x, y + Math.sin(x * 0.02 + i) * (2 + Math.random() * 3));
      g.stroke();
    }
    for (let i = 0; i < 3; i += 1) {
      const gr = g.createLinearGradient(0, 0, s, 0);
      gr.addColorStop(0, 'rgba(255,225,185,0)'); gr.addColorStop(0.5, 'rgba(255,225,185,0.08)'); gr.addColorStop(1, 'rgba(255,225,185,0)');
      g.fillStyle = gr; g.fillRect(0, Math.random() * s, s, 40 + Math.random() * 60);
    }
  }, { repeat: [1.6, 0.9] });
}

function wallTexture() {
  return canvasTexture(512, (g, s) => {
    const base = g.createLinearGradient(0, 0, 0, s);
    base.addColorStop(0, '#34382f'); base.addColorStop(0.55, '#4a4c3e'); base.addColorStop(1, '#5a5543');
    g.fillStyle = base; g.fillRect(0, 0, s, s);
    const glow = g.createRadialGradient(s * 0.82, s * 0.42, 10, s * 0.82, s * 0.42, s * 0.62);
    glow.addColorStop(0, 'rgba(255,196,120,0.55)'); glow.addColorStop(1, 'rgba(255,196,120,0)');
    g.fillStyle = glow; g.fillRect(0, 0, s, s);
  });
}

function blobTexture() {
  return canvasTexture(128, (g, s) => {
    const gr = g.createRadialGradient(s / 2, s / 2, 4, s / 2, s / 2, s / 2);
    gr.addColorStop(0, 'rgba(0,0,0,0.55)'); gr.addColorStop(0.6, 'rgba(0,0,0,0.18)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, s, s);
  }, { srgb: false });
}

export function setupRenderer(renderer, scene) {
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.86;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = env;
  scene.environmentIntensity = 0.22;
  pmrem.dispose();
}

function bevelBoxes(root) {
  const cache = new Map();
  const radii = { desk: 0.035, monitor: 0.06, monitor_stand: 0.02, monitor_foot: 0.03, keyboard: 0.035, hit_notebook: 0.012, notebook_band: 0.006 };
  root.traverse((object) => {
    if (!object.isMesh) return;
    const name = object.name;
    const radius = name.startsWith('key_') ? 0.014 : name.startsWith('desk_leg') ? 0.02 : radii[name];
    if (!radius) return;
    const box = new THREE.Box3().setFromBufferAttribute(object.geometry.attributes.position);
    const size = box.getSize(new THREE.Vector3());
    const key = `${size.x.toFixed(4)}|${size.y.toFixed(4)}|${size.z.toFixed(4)}|${radius}`;
    if (!cache.has(key)) {
      const r = Math.min(radius, Math.min(size.x, size.y, size.z) / 2 - 0.001);
      cache.set(key, new RoundedBoxGeometry(size.x, size.y, size.z, 4, r));
    }
    object.geometry = cache.get(key);
  });
}

function tuneMaterials(root) {
  const woodMap = woodTexture();
  const wall = wallTexture();
  const seen = new Set();
  root.traverse((object) => {
    if (!object.isMesh) return;
    const materials = Array.isArray(object.material) ? object.material : [object.material];
    materials.forEach((material) => {
      if (seen.has(material)) return;
      seen.add(material);
      const name = material.name;
      if (name === 'wood') { material.map = woodMap; material.color.set('#ffffff'); material.roughness = 0.5; material.metalness = 0; }
      else if (name === 'wall') { material.map = wall; material.color.set('#ffffff'); material.roughness = 1; }
      else if (name === 'floor') { material.color.set('#1b1d19'); material.roughness = 0.9; }
      else if (name === 'dark_monitor') { material.color.set('#1b1d1c'); material.roughness = 0.38; material.metalness = 0.15; }
      else if (name === 'dark') { material.color.set('#2a2d2a'); material.roughness = 0.55; }
      else if (name === 'metal' || name === 'metal_lamp') { material.roughness = 0.28; material.metalness = 0.85; material.envMapIntensity = 1.4; }
      else if (name === 'gold_coin') { material.roughness = 0.22; material.envMapIntensity = 1.6; }
      else if (name === 'paper_notebook') { material.roughness = 0.9; material.color.set('#e8e1cf'); }
      else if (name === 'red_band') { material.roughness = 0.7; }
      else if (name === 'dark_lamp') { material.color.set('#2f332f'); material.roughness = 0.45; }
      material.needsUpdate = true;
    });
    // 鍵帽用稍淺的獨立材質，與機身分層。
    if (object.name.startsWith('key_') && !object.userData.keyTuned) {
      object.userData.keyTuned = true;
      if (!tuneMaterials.keyMat) {
        tuneMaterials.keyMat = object.material.clone();
        tuneMaterials.keyMat.color.set('#444843'); tuneMaterials.keyMat.roughness = 0.62; tuneMaterials.keyMat.envMapIntensity = 0.4;
      }
      object.material = tuneMaterials.keyMat;
    }
    if (object.name === 'mug_handle' || object.name === 'hit_mug') {
      const glossy = new THREE.MeshPhysicalMaterial({ color: object.material.color.clone().lerp(new THREE.Color('#ffffff'), 0.25), roughness: 0.22, clearcoat: 0.7, clearcoatRoughness: 0.2 });
      object.material = glossy;
    }
  });
}

function addContactShadows(parent, texture) {
  const spots = [
    [0, 0.5, -0.44, 1.2, 0.8], [0, 0.55, 0.55, 2.0, 0.9], [-1.55, -0.6, 0, 0.9, 0.9], [1.65, 0.38, 0, 1.4, 1.5],
    [-1.75, 0.45, 0, 0.7, 0.7], [2.05, -0.75, 0, 0.9, 0.9], [-2.15, -0.8, 0, 0.9, 0.9],
  ];
  const mat = new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false, opacity: 0.85 });
  const group = new THREE.Group(); group.name = 'contact_shadows';
  const place = (x, z, w, d) => {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
    mesh.rotation.x = -Math.PI / 2; mesh.position.set(x, DESK_TOP + 0.003, z); mesh.renderOrder = 1;
    group.add(mesh);
  };
  place(0, -0.44, 1.3, 0.8); place(0, 0.55, 2.1, 0.95); place(-1.55, -0.6, 0.95, 0.95); place(1.65, 0.38, 1.35, 1.5);
  place(-1.75, 0.45, 0.7, 0.7); place(2.05, -0.75, 0.9, 0.9); place(-2.15, -0.8, 0.8, 0.8);
  void spots;
  parent.add(group);
}

function addProps(parent) {
  const props = new THREE.Group(); props.name = 'polish_props';
  const std = (color, rough = 0.7, metal = 0) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
  // 桌墊
  const mat = new THREE.Mesh(new RoundedBoxGeometry(2.3, 0.014, 1.0, 3, 0.006), std('#2c302b', 0.95));
  mat.position.set(0, DESK_TOP + 0.007, 0.56); mat.receiveShadow = true; props.add(mat);
  // 盆栽
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.26, 32), std('#b9775c', 0.8));
  pot.position.set(-2.15, DESK_TOP + 0.13, -0.8); pot.castShadow = true; props.add(pot);
  const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.185, 0.02, 32), std('#2b2119', 1));
  soil.position.set(-2.15, DESK_TOP + 0.25, -0.8); props.add(soil);
  const leafGeo = new THREE.SphereGeometry(0.11, 16, 12); leafGeo.scale(0.45, 1.6, 0.12);
  const greens = ['#5f8a5c', '#6f9b66', '#4f7a50', '#7aa56f'];
  for (let i = 0; i < 9; i += 1) {
    const leaf = new THREE.Mesh(leafGeo, std(greens[i % greens.length], 0.6));
    const angle = (i / 9) * Math.PI * 2;
    leaf.position.set(-2.15 + Math.cos(angle) * 0.06, DESK_TOP + 0.45 + (i % 3) * 0.05, -0.8 + Math.sin(angle) * 0.06);
    leaf.rotation.set(Math.sin(angle) * 0.5, -angle, Math.cos(angle) * 0.45);
    leaf.castShadow = true; props.add(leaf);
  }
  // 線纜：顯示器後方垂到桌沿
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.1, DESK_TOP + 0.02, -0.5), new THREE.Vector3(0.35, DESK_TOP + 0.012, -0.95),
    new THREE.Vector3(0.9, DESK_TOP + 0.012, -1.2), new THREE.Vector3(1.1, DESK_TOP + 0.01, -1.36),
  ]);
  const cable = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.014, 8), std('#1d1f1d', 0.6));
  props.add(cable);
  // 筆
  const pen = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.5, 12), std('#2f4a3f', 0.4));
  pen.rotation.set(Math.PI / 2, 0, -0.35); pen.position.set(-1.0, DESK_TOP + 0.03, 0.98); pen.castShadow = true; props.add(pen);
  const clip = new THREE.Mesh(new THREE.CylinderGeometry(0.0145, 0.0145, 0.07, 12), std('#c8a24a', 0.25, 0.9));
  clip.rotation.copy(pen.rotation); clip.position.copy(pen.position).add(new THREE.Vector3(0.06, 0, -0.2));
  props.add(clip);
  props.traverse((object) => { if (object.isMesh) object.receiveShadow = true; });
  parent.add(props);
  return props;
}

export function polishScene({ scene, key, root }) {
  bevelBoxes(root);
  tuneMaterials(root);
  addContactShadows(root, blobTexture());
  const props = addProps(root);
  // 補光與陰影質量
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.radius = 5; key.shadow.bias = -0.0004; key.shadow.normalBias = 0.03;
  Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 22 });
  key.shadow.camera.updateProjectionMatrix();
  const rim = new THREE.DirectionalLight('#a9c1ff', 0.9);
  rim.position.set(-5, 3, -4); scene.add(rim);
  return { props };
}
