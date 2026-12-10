import { Box3, Group, Vector3, EquirectangularReflectionMapping } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

async function loadEnvironment(url) {
  if (!url) return undefined;
  try {
    const { RGBELoader } = await import('https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/RGBELoader.js');
    const environment = await new RGBELoader().loadAsync(url);
    environment.mapping = EquirectangularReflectionMapping;
    return environment;
  } catch {
    return undefined;
  }
}

function normalize(model, width, bottomOrigin) {
  const bounds = new Box3().setFromObject(model);
  const size = bounds.getSize(new Vector3());
  if (size.x <= 0 || size.y <= 0 || size.z <= 0) throw new Error('Model has empty bounds.');
  const origin = bounds.getCenter(new Vector3());
  if (bottomOrigin) origin.y = bounds.min.y;
  const scale = width / (bottomOrigin ? size.x : Math.max(size.x, size.y, size.z));
  const offset = new Group();
  offset.position.copy(origin).multiplyScalar(-1);
  offset.add(model);
  const normalized = new Group();
  normalized.scale.setScalar(scale);
  normalized.add(offset);
  return normalized;
}

export async function loadAssets({ basket, mushroom, variants, hdr }) {
  const loader = new GLTFLoader();
  const optional = url => loader.loadAsync(url).catch(() => undefined);
  const [crate, primary, extras, environment] = await Promise.all([
    loader.loadAsync(basket),
    loader.loadAsync(mushroom),
    Promise.all(variants.map(optional)),
    loadEnvironment(hdr)
  ]);
  return {
    basket: normalize(crate.scene, 3.2, true),
    models: [primary, ...extras.filter(Boolean)].map(model => normalize(model.scene, 1.13, false)),
    environment
  };
}
