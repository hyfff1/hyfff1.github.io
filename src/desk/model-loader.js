const REQUIRED_NAMES = ['desk', 'monitor', 'screen_anchor', 'hit_coin', 'hit_notebook', 'hit_mug', 'steam_anchor', 'hit_lamp', 'cam_idle', 'cam_desk', 'cam_monitor'];

export async function loadOptionalDeskModel(fallback) {
  try {
    const response = await fetch('/models/desk-manifest.json');
    if (!response.ok) throw new Error(`Model manifest returned ${response.status}`);
    const manifest = await response.json();
    if (typeof manifest.desk !== 'string' || !manifest.desk) return { model: fallback, source: 'placeholder' };
    const [{ GLTFLoader }, { DRACOLoader }] = await Promise.all([
      import('three/addons/loaders/GLTFLoader.js'),
      import('three/addons/loaders/DRACOLoader.js'),
    ]);
    const draco = new DRACOLoader();
    if (typeof manifest.draco === 'string' && manifest.draco) draco.setDecoderPath(manifest.draco);
    const loader = new GLTFLoader();
    if (manifest.draco) loader.setDRACOLoader(draco);
    const gltf = await loader.loadAsync(`/models/${manifest.desk.replace(/^\/+/, '')}`);
    draco.dispose();
    const root = gltf.scene;
    const missing = REQUIRED_NAMES.filter((name) => !root.getObjectByName(name));
    if (missing.length) throw new Error(`GLB is missing required objects: ${missing.join(', ')}`);
    root.traverse((object) => { if (object.isMesh) { object.castShadow = true; object.receiveShadow = true; } });
    const byName = (name) => root.getObjectByName(name);
    return {
      source: 'glb',
      model: {
        root, desk: byName('desk'), monitor: byName('monitor'), screenAnchor: byName('screen_anchor'),
        coin: byName('hit_coin'), notebook: byName('hit_notebook'), mug: byName('hit_mug'),
        steamAnchor: byName('steam_anchor'), lamp: byName('hit_lamp'),
      },
    };
  } catch (error) {
    console.warn('Using the original procedural desk instead of the optional GLB.', error);
    return { model: fallback, source: 'placeholder' };
  }
}
