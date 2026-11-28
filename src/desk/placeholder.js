import * as THREE from 'three';

const material = (color, roughness = 0.72, metalness = 0.02) => new THREE.MeshStandardMaterial({ color, roughness, metalness });

export function createPlaceholderDesk() {
  const root = new THREE.Group();
  root.name = 'desk_scene_placeholder';
  const wood = material('#76533b');
  const dark = material('#242824');
  const metal = material('#777c72', 0.35, 0.65);
  const paper = material('#d8d0bd');
  const ceramic = material('#a7afa0');
  const red = material('#b94b48');

  const addBox = (name, size, position, surface) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), surface);
    mesh.name = name; mesh.position.set(...position); mesh.castShadow = true; mesh.receiveShadow = true;
    root.add(mesh); return mesh;
  };
  const desk = addBox('desk', [5.4, 0.18, 2.7], [0, 0, 0], wood);
  for (const x of [-2.35, 2.35]) for (const z of [-1.05, 1.05]) addBox(`desk_leg_${x}_${z}`, [0.16, 2.5, 0.16], [x, -1.32, z], dark);

  const monitor = addBox('monitor', [2.72, 2.12, 0.14], [0, 1.45, -0.57], dark);
  addBox('monitor_stand', [0.16, 0.7, 0.14], [0, 0.37, -0.54], metal);
  addBox('monitor_foot', [0.9, 0.06, 0.48], [0, 0.12, -0.44], metal);
  const screenAnchor = new THREE.Object3D(); screenAnchor.name = 'screen_anchor'; screenAnchor.position.set(0, 1.47, -0.485); root.add(screenAnchor);
  addBox('keyboard', [1.75, 0.06, 0.58], [0, 0.14, 0.55], dark);
  for (let row = 0; row < 4; row += 1) for (let col = 0; col < 12; col += 1) {
    addBox(`key_${row}_${col}`, [0.105, 0.025, 0.09], [-0.68 + col * 0.125, 0.185, 0.37 + row * 0.115], metal);
  }

  const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.055, 48), material('#d9b46a', 0.3, 0.85));
  coin.name = 'hit_coin'; coin.position.set(-1.75, 0.24, 0.45); coin.rotation.z = Math.PI / 2; root.add(coin);
  const notebook = addBox('hit_notebook', [1.05, 0.09, 1.38], [1.65, 0.16, 0.38], paper);
  addBox('notebook_band', [0.07, 0.105, 1.38], [1.86, 0.17, 0.38], red);

  const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.25, 0.58, 24, 1, true), ceramic);
  mug.name = 'hit_mug'; mug.position.set(-1.55, 0.39, -0.6); root.add(mug);
  const coffee = new THREE.Mesh(new THREE.CircleGeometry(0.25, 24), material('#30231b'));
  coffee.rotation.x = -Math.PI / 2; coffee.position.set(-1.55, 0.68, -0.6); root.add(coffee);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.055, 10, 20, Math.PI * 1.65), ceramic);
  handle.position.set(-1.25, 0.42, -0.6); handle.rotation.y = Math.PI / 2; root.add(handle);
  const steamAnchor = new THREE.Object3D(); steamAnchor.name = 'steam_anchor'; steamAnchor.position.set(-1.55, 0.74, -0.6); root.add(steamAnchor);

  const lamp = new THREE.Group(); lamp.name = 'hit_lamp'; lamp.position.set(2.05, 0.12, -0.75); root.add(lamp);
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.4, 0.08, 24), metal); lamp.add(lampBase);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.65, 12), metal); stem.position.y = 0.83; stem.rotation.z = -0.15; lamp.add(stem);
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.48, 24, 1, true), dark); shade.position.set(0.15, 1.62, 0); shade.rotation.z = -0.65; lamp.add(shade);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), material('#262923'));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -2.58; floor.receiveShadow = true; root.add(floor);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(18, 10), material('#30342d'));
  wall.position.set(0, 1.2, -2.1); root.add(wall);

  for (const [name, position] of Object.entries({ cam_idle: [5.8, 3.4, 7.4], cam_desk: [3.6, 2.5, 5.2], cam_monitor: [0, 1.48, 2.15] })) {
    const camera = new THREE.Object3D(); camera.name = name; camera.position.set(...position); root.add(camera);
  }
  return { root, desk, monitor, screenAnchor, coin, notebook, mug, steamAnchor, lamp };
}
