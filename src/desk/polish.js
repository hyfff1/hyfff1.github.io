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
    [0, 0.5, -0.44, 1.2, 0.8], [0, 0.55, 0.55, 2.0, 0.9], [-1.95, -0.22, 0, 0.9, 0.9], [1.65, 0.38, 0, 1.4, 1.5],
    [-1.75, 0.45, 0, 0.7, 0.7], [2.05, -0.75, 0, 0.9, 0.9], [-2.15, -0.8, 0, 0.9, 0.9],
  ];
  const mat = new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false, opacity: 0.85 });
  const group = new THREE.Group(); group.name = 'contact_shadows';
  const place = (x, z, w, d) => {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
    mesh.rotation.x = -Math.PI / 2; mesh.position.set(x, DESK_TOP + 0.003, z); mesh.renderOrder = 1;
    group.add(mesh);
  };
  place(0, -0.44, 1.3, 0.8); place(0, 0.55, 2.1, 0.95); place(-1.95, -0.22, 0.95, 0.95); place(1.65, 0.38, 1.35, 1.5);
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
  // 花盆開口（不加頂蓋），泥土低於盆沿：避免兩個面同高造成閃爍
  const potMat = std('#b9775c', 0.8); potMat.side = THREE.DoubleSide;
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.26, 32, 1, true), potMat);
  const potBottom = new THREE.Mesh(new THREE.CircleGeometry(0.15, 32), potMat);
  potBottom.rotation.x = -Math.PI / 2; potBottom.position.set(-2.15, DESK_TOP + 0.002, -0.8); props.add(potBottom);
  pot.position.set(-2.15, DESK_TOP + 0.13, -0.8); pot.castShadow = true; props.add(pot);
  const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.186, 0.18, 0.03, 32), std('#2b2119', 1));
  soil.position.set(-2.15, DESK_TOP + 0.215, -0.8); props.add(soil);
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


// ---- 修正三個物件：馬克杯（原為無底無口的開口圓管）、硬幣（半截埋進桌面）、台燈底座 ----
function fixMug(root) {
  const mug = root.getObjectByName('hit_mug');
  if (!mug?.isMesh) return;
  const profile = [
    [0, -0.29], [0.2, -0.29], [0.245, -0.275], [0.262, -0.24], [0.275, 0.1], [0.29, 0.28],
    [0.292, 0.295], [0.28, 0.305], [0.262, 0.298], [0.255, 0.28], [0.238, -0.2], [0.22, -0.24], [0, -0.24],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  // 馬克杯原位置與顯示器厚度重疊：整體移到屏幕左前方，離開機身。
  const target = new THREE.Vector3(-1.95, mug.position.y, -0.22);
  const delta = target.clone().sub(mug.position);
  ['hit_mug', 'mug_coffee', 'mug_handle', 'steam_anchor'].forEach((name) => root.getObjectByName(name)?.position.add(delta));
  mug.geometry = new THREE.LatheGeometry(profile, 64);
  mug.material.side = THREE.DoubleSide;
  const coffee = root.getObjectByName('mug_coffee');
  if (coffee) { coffee.position.y = 0.55; coffee.scale.set(0.86, 1, 0.86); }
  const handle = root.getObjectByName('mug_handle');
  if (handle) {
    const torus = new THREE.TorusGeometry(0.15, 0.036, 16, 40, Math.PI);
    torus.rotateZ(-Math.PI / 2);
    handle.geometry = torus;
    handle.position.set(mug.position.x + 0.27, mug.position.y + 0.02, mug.position.z);
    handle.rotation.set(0, 0, 0);
  }
}

function fixNotebook(root) {
  // 綁帶與書本等長，前後端面重合會閃爍：綁帶略長、略高，包住書本
  const band = root.getObjectByName('notebook_band');
  if (band) band.scale.set(1.04, 1.06, 1.012);
}

function fixMonitor(root) {
  // 支架原來探出屏幕平面（z -0.54 ± 0.07 > 機身前面 -0.5）：移到機身背後，底座相應後移。
  const stand = root.getObjectByName('monitor_stand');
  const foot = root.getObjectByName('monitor_foot');
  if (stand) stand.position.z = -0.7;
  if (foot) foot.position.z = -0.62;
}

function fixCoin(root) {
  const coin = root.getObjectByName('hit_coin');
  if (!coin) return;
  const radius = new THREE.Box3().setFromBufferAttribute(coin.geometry.attributes.position).getSize(new THREE.Vector3()).x / 2;
  const standH = 0.05;
  coin.position.y = DESK_TOP + standH + radius - 0.02;
  const stand = new THREE.Mesh(
    new RoundedBoxGeometry(0.36, standH, 0.16, 3, 0.015),
    new THREE.MeshStandardMaterial({ color: '#2b2f2b', roughness: 0.5, metalness: 0.3 }),
  );
  stand.position.set(coin.position.x, DESK_TOP + standH / 2, coin.position.z);
  stand.castShadow = stand.receiveShadow = true;
  root.add(stand);
  // 硬幣正反面：金色壓印圖案（圓環 + LWF），以貼圖圓片疊在兩面
  const size = new THREE.Box3().setFromBufferAttribute(coin.geometry.attributes.position).getSize(new THREE.Vector3());
  const halfThick = size.y / 2;
  const face = new THREE.MeshStandardMaterial({
    map: canvasTexture(256, (g, n) => {
      const gr = g.createRadialGradient(n * 0.4, n * 0.38, 10, n / 2, n / 2, n / 2);
      gr.addColorStop(0, '#f1d58f'); gr.addColorStop(0.7, '#d2a850'); gr.addColorStop(1, '#a8802f');
      g.fillStyle = gr; g.fillRect(0, 0, n, n);
      g.strokeStyle = 'rgba(110,78,20,0.85)'; g.lineWidth = 7;
      g.beginPath(); g.arc(n / 2, n / 2, n * 0.4, 0, Math.PI * 2); g.stroke();
      g.lineWidth = 2; g.beginPath(); g.arc(n / 2, n / 2, n * 0.34, 0, Math.PI * 2); g.stroke();
      g.fillStyle = 'rgba(100,70,18,0.9)'; g.font = `700 ${n * 0.26}px Georgia, serif`;
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('LWF', n / 2, n / 2 + n * 0.01);
    }),
    roughness: 0.3, metalness: 0.85, envMapIntensity: 1.5,
  });
  const disc = new THREE.CircleGeometry(radius * 0.97, 64);
  [1, -1].forEach((side) => {
    const m = new THREE.Mesh(disc, face);
    m.rotation.x = -side * Math.PI / 2; m.position.y = side * (halfThick + 0.001);
    coin.add(m);
  });
}

function fixLamp(root) {
  const base = root.getObjectByName('lamp_base');
  if (!base?.isMesh) return;
  const profile = [
    [0, -0.04], [0.375, -0.04], [0.39, -0.03], [0.395, 0.0], [0.37, 0.02], [0.3, 0.036], [0.12, 0.046], [0, 0.045],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  base.geometry = new THREE.LatheGeometry(profile, 64);
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.095, 0.09, 32), base.material);
  collar.position.set(0, 0.075, 0); collar.castShadow = true;
  base.parent?.add(collar);
}

export function polishScene({ scene, key, root }) {
  bevelBoxes(root);
  fixMug(root); fixNotebook(root); fixMonitor(root); fixCoin(root); fixLamp(root);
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
