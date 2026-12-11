import { sampleScene } from './scroll-animation.js';

const root = 'assets/images/story/';
const sprites = [4, 1, 5, 2, 3, 6, 2, 5, 6, 1, 3, 5, 2, 1, 5, 6];
const homes = sprites.map((_, i) => {
  const col = i % 4;
  const row = Math.floor(i / 4);
  return {
    position: [(col - 1.5) * .193 + Math.sin(i * 2.7) * .031 - .027, -.23 + row * .073 + Math.cos(i * 4) * .018, row],
    rotation: [0, 0, Math.sin(i * 1.88) * .39],
    scale: .87 + (i * 13 % 9) * .035
  };
});

function photograph(file, role) {
  const img = new Image();
  img.src = root + file;
  img.alt = '';
  img.className = role;
  img.draggable = false;
  return img;
}

export async function createPhotoStage(stage) {
  const layer = document.createElement('div');
  layer.className = 'photo-stage';
  const shadow = document.createElement('div');
  shadow.className = 'basket-shadow';
  const basketBack = photograph('crate-back.webp', 'crate-back');
  const basketFront = photograph('crate-front.webp', 'crate-front');
  const mushrooms = sprites.map(sprite => photograph('mushroom-' + sprite + '.webp', 'story-mushroom'));
  const detailsReady = document.body.classList.contains('forest-experience')
    ? import('./forest-details.js').then(({ createForestDetails }) => createForestDetails()).catch(error => {
      console.warn('Forest Fungi environment details could not load.', error);
    })
    : null;
  const photosReady = Promise.all([basketBack, basketFront, ...mushrooms].map(img => img.decode()));
  const [details] = await Promise.all([detailsReady, photosReady]);
  layer.append(shadow, basketBack, ...mushrooms, basketFront);
  if (details) layer.append(details.bed, details.scatter);
  stage.append(layer);

  function draw(progress) {
    const { clientWidth: w, clientHeight: h } = stage;
    const compact = w <= 680;
    const unit = Math.min(h / 8, w / 5.6);
    const crateWidth = Math.min(w * (compact ? .91 : .64), h * .61, 650);
    const crateHeight = crateWidth * basketBack.naturalHeight / basketBack.naturalWidth;
    const bottom = compact ? h * .955 : h - Math.max(62, h * .06);
    const crateTop = bottom - crateHeight;
    const rimY = crateTop + crateHeight * .23;
    layer.style.setProperty('--crate-width', crateWidth + 'px');
    layer.style.setProperty('--crate-bottom', h - bottom + 'px');
    const floatingSize = Math.min(h * .175, w * (compact ? .16 : .108), 132);
    const { poses, phase } = sampleScene(progress, homes, (pose, keyframe, i) => {
      const [x, y, depth] = pose.position;
      if (keyframe.packed) {
        return { ...pose, position: [w / 2 + x * crateWidth, -rimY - y * crateWidth, depth],
          scale: pose.scale * crateWidth * .26 / 100 };
      }
      const size = pose.scale * floatingSize * (compact ? .76 : 1) / 100;
      const cap = Math.min(.23 * w, size * 59 + 7);
      const edge = Math.max(0, w / 2 - cap);
      const shapedX = Math.max(-1, Math.min(1, x));
      return {
        position: [w / 2 + shapedX * edge, -h * (compact ? .64 : .49) + y * unit * (compact ? .74 : 1), depth],
        rotation: [pose.rotation[0] * .13, Math.sin(pose.rotation[1]) * .20, pose.rotation[2] * .57],
        scale: size * (i === 0 && keyframe.id === 'anatomy' && compact ? .78 : 1)
      };
    });
    poses.forEach(({ position: [x, y, z], rotation: [rx, ry, rz], scale }, i) => {
      mushrooms[i].style.transform = 'translate3d(' + x + 'px,' + -y + 'px,0) translate(-50%,-50%) rotateZ(' + rz + 'rad) rotateX(' + rx + 'rad) rotateY(' + ry + 'rad) scale(' + scale + ')';
      mushrooms[i].style.zIndex = 10 + Math.round(z * 3) + Math.floor(i / 4);
    });
    details?.draw(progress, w, h, crateWidth, rimY, compact);
    return phase.id;
  }

  return { mode: 'photographic layers', count: mushrooms.length, draw, dispose: () => layer.remove() };
}
