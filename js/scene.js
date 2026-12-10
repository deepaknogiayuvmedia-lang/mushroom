import {
  ACESFilmicToneMapping, DirectionalLight, HemisphereLight,
  PerspectiveCamera, Scene, WebGLRenderer
} from 'three';
import { loadAssets } from './model-loader.js';
import { arrangeMushrooms } from './mushroom-arrangement.js';
import { sampleScene } from './scroll-animation.js';

export async function createWebGLStage(mount, paths, onUnavailable) {
  const canvas = mount.querySelector('#mushroom-canvas');
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  const scene = new Scene();
  const camera = new PerspectiveCamera(44, 1, .1, 45);
  let disposed = false;
  let width;
  let height;

  function dispose() {
    if (disposed) return;
    disposed = true;
    renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
    canvas.hidden = true;
    const resources = new Set();
    scene.traverse(object => {
      if (object.geometry) resources.add(object.geometry);
      if (!object.material) return;
      for (const material of [object.material].flat()) {
        resources.add(material);
        Object.values(material).filter(value => value?.isTexture).forEach(texture => resources.add(texture));
      }
    });
    if (scene.environment) resources.add(scene.environment);
    resources.forEach(resource => resource.dispose());
    renderer.dispose();
    renderer.forceContextLoss();
  }

  function onContextLost() {
    onUnavailable();
  }

  function size() {
    const { clientWidth, clientHeight } = mount;
    if (!clientWidth || !clientHeight || (width === clientWidth && height === clientHeight)) return;
    width = clientWidth;
    height = clientHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  try {
    const { basket, models, environment } = await loadAssets(paths);
    const { group, mushrooms } = arrangeMushrooms(models);
    scene.add(basket, group);
    if (environment) scene.environment = environment;
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.14;
    scene.add(new HemisphereLight(0xfff8ec, 0xb39775, 1.75));
    const key = new DirectionalLight(0xffedce, 2.35);
    key.position.set(-4, 6, 5);
    scene.add(key);
    const fill = new DirectionalLight(0xf8f2df, .75);
    fill.position.set(5, 2, -3);
    scene.add(fill);

    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    canvas.hidden = false;
    const homes = mushrooms.map(({ home }) => home);
    for (const { mesh, home } of mushrooms) {
      mesh.position.set(...home.position);
      mesh.rotation.set(...home.rotation);
      mesh.scale.setScalar(home.scale);
    }
    const initialTransforms = mushrooms.map(({ mesh }) => ({
      position: mesh.position.clone(), quaternion: mesh.quaternion.clone(), scale: mesh.scale.clone()
    }));
    function draw(progress) {
      size();
      const compact = width <= 680;
      const halfWidth = camera.aspect * 4;
      const crateScale = Math.min(1, halfWidth / 2);
      const baseY = compact ? -.65 : -.25;
      const { phase, poses } = sampleScene(progress, homes, (pose, keyframe) => {
        const [x, y, z] = pose.position;
        if (keyframe.packed) {
          const floor = keyframe.basket[1];
          return { ...pose, position: [x * crateScale, floor + (y - floor) * crateScale + baseY, z * crateScale], scale: pose.scale * crateScale };
        }
        const scale = pose.scale * (compact ? .66 : 1);
        return { ...pose, position: [x * Math.max(0, halfWidth - scale * .75) * (1 - z / 12), compact ? -.95 + y * .58 : y, z], scale };
      });
      basket.position.set(phase.basket[0], phase.basket[1] + baseY, phase.basket[2]);
      basket.scale.setScalar(crateScale);
      camera.position.set(...phase.camera);
      camera.lookAt(...phase.target);
      poses.forEach((pose, i) => {
        const { mesh } = mushrooms[i];
        if (progress <= .10 || progress >= .95) {
          const initial = initialTransforms[i];
          mesh.position.copy(initial.position).multiplyScalar(crateScale);
          mesh.position.y += phase.basket[1] * (1 - crateScale) + baseY;
          mesh.quaternion.copy(initial.quaternion);
          mesh.scale.copy(initial.scale).multiplyScalar(crateScale);
        } else {
          mesh.position.set(...pose.position);
          mesh.rotation.set(...pose.rotation);
          mesh.scale.setScalar(pose.scale);
        }
      });
      renderer.render(scene, camera);
      return phase.id;
    }
    return { mode: 'WebGL', count: mushrooms.length, draw, dispose };
  } catch (error) {
    dispose();
    throw error;
  }
}
