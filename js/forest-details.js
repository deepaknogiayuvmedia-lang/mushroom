const atlasPath = 'assets/images/environment/forest-details.webp';
const groups = [
  { row: 0, count: [20, 10], size: [.018, .047] },
  { row: 0, count: [50, 23], size: [.006, .018] },
  { row: 0, count: [80, 34], size: [.002, .005] },
  { row: 1, count: [13, 7], size: [.067, .135] }
];

const mix = (a, b, t) => a + (b - a) * t;
function smooth(start, end, value) {
  const t = Math.max(0, Math.min(1, (value - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

function makeParticles() {
  let seed = 1947;
  const random = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  return groups.flatMap(({ row, count, size }) => Array.from({ length: count[0] }, (_, i) => {
    const side = i % 2 ? 1 : -1;
    const spread = random();
    return {
      mobile: i < count[1],
      tile: row * 4 + i % 4,
      side,
      homeX: side * (.045 + .38 * random()),
      homeY: -.045 + .064 * random(),
      edgeX: .30 + .17 * spread,
      edgeY: .26 + .53 * random(),
      size: mix(...size, random()),
      turn: (random() - .5) * 3,
      spin: (random() - .5) * 6,
      delay: random() * .028,
      arc: .03 + .13 * random(),
      leaf: row === 1,
      foreground: i % 5 < (row === 1 ? 3 : 2)
    };
  }));
}

// Keep the atlas alpha and trim each cell so size is expressed in visible pixels.
function readTiles(image) {
  const buffer = document.createElement('canvas');
  const w = buffer.width = image.naturalWidth;
  const h = buffer.height = image.naturalHeight;
  const context = buffer.getContext('2d', { willReadFrequently: true });
  context.drawImage(image, 0, 0);
  const { data } = context.getImageData(0, 0, w, h);
  return Array.from({ length: 12 }, (_, i) => {
    const x0 = Math.floor(i % 4 * w / 4);
    const x1 = Math.floor((i % 4 + 1) * w / 4);
    const y0 = Math.floor(Math.floor(i / 4) * h / 3);
    const y1 = Math.floor((Math.floor(i / 4) + 1) * h / 3);
    let left = x1, right = x0, top = y1, bottom = y0;
    for (let y = y0; y < y1; y++) {
      for (let x = x0; x < x1; x++) {
        if (data[(y * w + x) * 4 + 3] <= 24) continue;
        left = Math.min(left, x);
        right = Math.max(right, x);
        top = Math.min(top, y);
        bottom = Math.max(bottom, y);
      }
    }
    return [left, top, right - left + 1, bottom - top + 1];
  });
}

export async function createForestDetails() {
  const atlas = new Image();
  atlas.src = atlasPath;
  await atlas.decode();
  const tiles = readTiles(atlas);
  const particles = makeParticles();
  const bed = document.createElement('canvas');
  bed.className = 'basket-soil';
  const scatter = document.createElement('canvas');
  scatter.className = 'forest-scatter';
  const ground = bed.getContext('2d');
  const air = scatter.getContext('2d');
  let layout;
  let lastProgress;

  function paint(context, tile, x, y, width, rotation = 0, flatten = 1) {
    const [sx, sy, sw, sh] = tiles[tile];
    if (sw <= 0 || sh <= 0) return;
    const height = width * sh / sw * flatten;
    context.save();
    context.translate(x, y);
    context.rotate(rotation);
    context.drawImage(atlas, sx, sy, sw, sh, -width / 2, -height / 2, width, height);
    context.restore();
  }

  function draw(progress, w, h, crateWidth, rimY, compact) {
    const dpr = Math.min(devicePixelRatio || 1, compact ? 1.25 : 1.5);
    const layoutKey = [w, h, crateWidth, rimY, dpr].join('/');
    if (layoutKey !== layout) {
      layout = layoutKey;
      for (const context of [ground, air]) {
        context.canvas.width = Math.round(w * dpr);
        context.canvas.height = Math.round(h * dpr);
        context.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      lastProgress = undefined;
    }
    if (progress === lastProgress) return;
    lastProgress = progress;
    ground.clearRect(0, 0, w, h);
    air.clearRect(0, 0, w, h);
    paint(ground, 8, w / 2 - .22 * crateWidth, rimY - .023 * crateWidth, .45 * crateWidth, -.03, .54);
    paint(ground, 10, w / 2 + .19 * crateWidth, rimY - .022 * crateWidth, .50 * crateWidth, .03, .49);
    paint(ground, 9, w / 2 - .28 * crateWidth, rimY - .030 * crateWidth, .19 * crateWidth, -.06, .56);
    paint(ground, 11, w / 2 + .29 * crateWidth, rimY - .027 * crateWidth, .16 * crateWidth, .09, .62);
    const exploration = smooth(.25, .53, progress) - smooth(.55, .75, progress);
    for (const particle of particles) {
      if (compact && !particle.mobile) continue;
      const { tile, side, homeX, homeY, edgeX, edgeY, size, turn, spin, delay, arc, leaf } = particle;
      const rise = smooth(.10 + delay, .25, progress);
      const fall = smooth(.75 + delay, .95, progress);
      const spread = rise - fall;
      const bend = 4 * (rise * (1 - rise) - .65 * fall * (1 - fall));
      const x = w / 2 + mix(homeX * crateWidth, side * (edgeX + .015 * exploration) * w, spread)
        + side * bend * w * arc * .16;
      const y = mix(rimY + homeY * crateWidth, h * (edgeY + .052 * exploration), spread)
        - bend * h * arc;
      const width = Math.max(.65, size * crateWidth * (1 + spread * (leaf ? .26 : .50)));
      paint(particle.foreground ? air : ground, tile, x, y, width,
        turn + spin * spread, leaf ? 1 - .26 * Math.abs(Math.sin(spin * spread)) : 1);
    }
  }

  return { bed, scatter, draw };
}
