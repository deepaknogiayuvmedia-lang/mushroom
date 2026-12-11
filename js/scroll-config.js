const camera = [0, .5, 10];
const target = [0, 0, 0];
const basket = [0, -2.85, 0];

// Screen x is expressed as a fraction of the half-width. Y is in camera units.
function formation(x, y, width, height) {
  return (i, home) => {
    const column = i % 4;
    const row = Math.floor(i / 4);
    const side = column % 2 ? 1 : -1;
    const lane = column > 1 ? 1 : 0;
    return {
      position: [
        x + side * (width * (.65 + .35 * lane) - .025 * row) + .045 * Math.sin(i * 2.4),
        y + height * (row / 3 - .5) + .30 * Math.sin(i * 2) + .13 * (column - 1.5),
        .15 + .3 * lane + .15 * row
      ],
      rotation: [home.rotation[0] + side * .52, i * .66, side * (.33 + .17 * row)],
      scale: home.scale * (1 + .13 * lane)
    };
  };
}

const same = (_, home) => home;
const anatomy = formation(-.48, .3, .39, 3.1);
const returnStart = document.body.classList.contains('forest-experience') ? .75 : .80;
export const phases = [
  { id: 'filled-basket', start: 0, end: .10, mushrooms: same, packed: true },
  { id: 'rise', start: .10, end: .25, mushrooms: formation(0, .03, .86, 3.35), arc: 1.0, stagger: .23 },
  { id: 'anatomy', start: .25, end: .40, mushrooms: (i, home) => i === 0
    ? { position: [-.52, .40, 1.8], rotation: [1.05, -.38, -.46], scale: home.scale * 2.5 }
    : anatomy(i, home), arc: .26, hold: .35 },
  { id: 'cultivation', start: .40, end: .55, mushrooms: formation(.54, .45, .40, 3.4), arc: .36, hold: .35 },
  { id: 'nutrition', start: .55, end: .70, mushrooms: formation(0, .15, .92, 3.65), arc: .25, hold: .35 },
  { id: 'diaries', start: .70, end: returnStart, mushrooms: formation(0, -.1, .98, 3.8), arc: .21, hold: .25 },
  { id: 'return', start: returnStart, end: .95, mushrooms: same, arc: .70, stagger: .18, packed: true },
  { id: 'final-basket', start: .95, end: 1, mushrooms: same, packed: true }
].map(phase => ({ ...phase, camera, target, basket }));
