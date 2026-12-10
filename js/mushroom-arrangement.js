import { Group } from 'three';

export function arrangeMushrooms(models) {
  const group = new Group();
  const mushrooms = Array.from({ length: 16 }, (_, i) => {
    const column = i % 4;
    const row = Math.floor(i / 4);
    const mesh = models[i % models.length].clone(true);
    group.add(mesh);
    const home = {
      position: [
        (column - 1.5) * .67 + .063 * Math.sin(i * 4),
        -1.68 + .10 * row + .10 * Math.cos(i * 4),
        (row - 1.5) * .46
      ],
      rotation: [.22 * Math.sin(i * 4), i * .82, .29 * Math.cos(i * 3)],
      scale: .50 + (i * 17 % 9) * .023
    };
    return { mesh, home };
  });
  return { group, mushrooms };
}
