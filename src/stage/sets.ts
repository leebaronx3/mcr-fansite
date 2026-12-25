import { BoxGeometry, CylinderGeometry, Group, Mesh, PlaneGeometry, Shape, SphereGeometry, type Object3D, type ShaderMaterial } from 'three';
import type { EraId } from '../content';
import { clamp, lerp, seeded, smoothstep } from './math';
import { arch, Paper, place, polygon, type Colors, type Time } from './paper';

/** A paper theatre set. The camera ends each era by flying into its `portal`. */
export interface Set3D {
  group: Group;
  paper: Paper;
  portal: { x: number; y: number };
  /** The strip nearest the camera. The era's text sits on it. */
  foreground: Object3D;
  update?: (time: number, progress: number, dive: number) => void;
}

const ridge = (width: number, step: number, height: (x: number, i: number) => number) => {
  const points: [number, number][] = [[-width, -30]];
  let i = 0;
  for (let x = -width; x <= width; x += step) points.push([x, height(x, (i += 1))]);
  points.push([width, -30]);
  return points;
};

type Builder = (paper: Paper) => Omit<Set3D, 'group' | 'paper'> & { parts: Object3D[] };

const attic: Builder = (paper) => {
  const random = seeded(7);
  const house = (x: number, z: number, half: number, eaves: number, peak: number) =>
    paper.cut([[-half, -9], [-half, eaves], [-half - 0.35, eaves], [0, peak], [half + 0.35, eaves], [half, eaves], [half, -9]], 'deep', z, x);
  const pane = paper.cut(arch(1.3, 1.6), 'accent', 0.1, 0, 1.25, { haze: false });
  const foreground = paper.cut(ridge(40, 0.42, (_, i) => (i % 2 ? 0.34 : 0.02)), 'deep', 5, 0, 0, { haze: false });

  const neighbours: Object3D[] = [];
  for (let row = 1; row <= 4; row += 1) {
    for (let i = -7; i <= 7; i += 1) {
      const x = i * 4.4 + random(-1, 1) + (row % 2) * 2;
      const height = random(0.6, 1.5) + row * 0.35;
      neighbours.push(house(x, -row * 3.2, random(1.4, 2.1), height, height + random(1, 1.9)));
    }
  }
  neighbours.push(house(-7.4, 1.4, 2.1, 1, 2.7), house(7.8, 1.8, 2.3, 0.8, 2.5));

  const rain = paper.scatter(new BoxGeometry(0.016, 0.5, 0.016), 'ink', 420, { fall: 11, haze: false }, (item) => {
    item.position.set(random(-16, 16), random(0, 14), random(-6, 4.5));
    item.rotation.z = -0.16;
  });
  rain.position.y = -5;

  return {
    portal: { x: 0.34, y: 1.75 },
    foreground,
    parts: [
      ...neighbours, house(0, 0, 3.1, 1.35, 3.7), pane,
      paper.bar(0.09, 1.7, 'deep', 0, 2.05, 0.24), paper.bar(1.4, 0.09, 'deep', 0, 2.2, 0.24),
      paper.bar(1.6, 0.12, 'deep', 0, 1.22, 0.24), paper.cut([[-0.3, 0], [-0.3, 1.3], [0.3, 1.3], [0.3, 0]], 'deep', 0.1, 1.9, 2.2),
      rain, foreground,
    ],
    update: (time) => {
      // The light stutters on when the site opens.
      const on = time > 1.3 || (time > 0.5 && Math.sin(time * 47) > 0.2);
      pane.material.uniforms.uColor = on ? paper.colors.accent : paper.colors.deep;
    },
  };
};

const graveyard: Builder = (paper) => {
  const random = seeded(23);
  const parts: Object3D[] = [
    paper.disc(2.75, 'accent', 1.5, 3.3, 0, { kind: 'moon', haze: false }),
    paper.cut(ridge(40, 0.8, (x) => 0.35 + Math.sin(x * 0.42) * 0.45), 'deep', 0.8),
    paper.cut(ridge(40, 0.8, (x) => -0.1 + Math.sin(x * 0.3 + 2) * 0.5), 'deep', 3),
  ];

  const cross = polygon([[-0.11, 0], [-0.11, 1.05], [-0.46, 1.05], [-0.46, 1.27], [-0.11, 1.27], [-0.11, 1.7], [0.11, 1.7], [0.11, 1.27], [0.46, 1.27], [0.46, 1.05], [0.11, 1.05], [0.11, 0]]);
  for (let i = 0; i < 38; i += 1) {
    const z = random(0.9, 6);
    const x = random(-11, 11);
    if (Math.abs(x - 1.5) < 1.2 && z > 2.5) continue;
    const stone = paper.cut(i % 3 ? arch(random(0.6, 1), random(0.9, 1.5)) : cross, 'deep', z, x, -0.35 - z * 0.12);
    stone.rotation.z = random(-0.12, 0.12);
    parts.push(stone);
  }

  // A bare tree, grown branch by branch.
  const tree = new Group();
  const grow = (x: number, y: number, angle: number, length: number, width: number, depth: number) => {
    const limb = paper.cut([[-width / 2, 0], [-width * 0.32, length], [width * 0.32, length], [width / 2, 0]], 'deep');
    limb.position.set(x, y, 0);
    limb.rotation.z = angle;
    tree.add(limb);
    if (depth === 0) return;
    const endX = x - Math.sin(angle) * length * 0.97;
    const endY = y + Math.cos(angle) * length * 0.97;
    grow(endX, endY, angle + random(0.25, 0.65), length * random(0.62, 0.8), width * 0.64, depth - 1);
    grow(endX, endY, angle - random(0.25, 0.65), length * random(0.62, 0.8), width * 0.64, depth - 1);
  };
  grow(0, 0, 0.08, 1.7, 0.42, 5);
  tree.position.set(4.2, -0.2, 1.6);
  parts.push(tree);

  const bats = Array.from({ length: 7 }, () => {
    const bat = new Group();
    const wing: [number, number][] = [[0, 0.05], [0.22, 0.2], [0.55, 0.13], [0.44, -0.02], [0.3, 0.03], [0.17, -0.09], [0, -0.06]];
    const right = paper.cut(wing, 'deep', 0, 0, 0, { haze: false });
    const left = paper.cut(wing.map(([x, y]) => [-x, y] as const), 'deep', 0, 0, 0, { haze: false });
    bat.add(right, left);
    parts.push(bat);
    return { bat, right, left, phase: random(0, 9), radius: random(1.2, 3.6), height: random(2.6, 4.8), speed: random(0.25, 0.5) };
  });

  const foreground = paper.cut(ridge(40, 0.5, (x) => Math.sin(x * 0.55) * 0.14), 'deep', 5, 0, 0, { haze: false });
  return {
    portal: { x: 1.5, y: 3.6 },
    foreground,
    parts: [...parts, foreground],
    update: (time) => {
      for (const { bat, right, left, phase, radius, height, speed } of bats) {
        const t = time * speed + phase;
        bat.position.set(1 + Math.cos(t) * radius * 1.7, height + Math.sin(t * 1.7) * 0.5, 0.7 + Math.sin(t) * 0.4);
        right.rotation.y = Math.sin(time * 11 + phase) * 0.9;
        left.rotation.y = -right.rotation.y;
      }
    },
  };
};

const parade: Builder = (paper) => {
  const random = seeded(41);
  const marchers: { pole: Group; phase: number; base: number }[] = [];
  const raise = (x: number, y: number, z: number, scale: number, color: 'ink' | 'accent') => {
    const pole = new Group();
    pole.add(paper.bar(0.07, 9, 'deep', 0, -3.55, 0));
    const cloth = paper.flag(1.75, 1.15, color, 0.16);
    cloth.position.set(0.03, 0.3, 0);
    pole.add(cloth);
    pole.position.set(x, y, z);
    pole.scale.setScalar(scale);
    pole.rotation.z = random(-0.09, 0.09);
    marchers.push({ pole, phase: random(0, 1.2), base: y });
  };

  for (let i = 0; i < 58; i += 1) {
    const z = random(-13, 5.5);
    const x = random(-15, 14);
    const inTheWay = z > -1 && x > -3.4 && x < 1.9;
    if (!inTheWay) raise(x, random(0.7, 1.75), z, random(0.85, 1.15), 'ink');
  }
  raise(-1.15, 2, 0, 1.45, 'accent');

  const heads = (z: number, y: number) =>
    paper.scatter(new SphereGeometry(0.34, 20, 14), 'deep', 110, { edge: false }, (item, i) => {
      item.position.set(-19 + i * 0.35, y + random(-0.16, 0.16), z + random(-0.6, 0.6));
      item.scale.set(1, 1.2, 0.4);
    });

  const confetti = (color: 'ink' | 'accent', count: number) => {
    const mesh = paper.scatter(new PlaneGeometry(0.13, 0.085), color, count, { fall: 0.9, spin: 1.8, haze: false }, (item) => {
      item.position.set(random(-14, 14), random(0, 14), random(-5, 4.5));
    });
    mesh.position.y = -5;
    return mesh;
  };

  const foreground = new Group();
  const crowd = paper.cut(ridge(40, 0.13, (x) => Math.abs(Math.sin(x * 1.9)) ** 0.6 * 0.42 - 0.12), 'deep', 0, 0, 0, { haze: false });
  foreground.add(crowd);
  foreground.position.z = 5;

  return {
    portal: { x: 0, y: 2.43 },
    foreground,
    parts: [...marchers.map(({ pole }) => pole), heads(-2, 0.1), heads(1, -0.05), heads(3, -0.4), confetti('ink', 340), confetti('accent', 150), foreground],
    update: (time) => {
      for (const { pole, phase, base } of marchers) pole.position.y = base + Math.abs(Math.sin(time * 2.6 + phase)) * 0.12;
    },
  };
};

const desert: Builder = (paper) => {
  const random = seeded(5);
  const sun = paper.disc(2.7, 'accent', 0, 1.75, 0, { kind: 'sun', haze: false });
  const mesa = (x: number, z: number, half: number, height: number) =>
    paper.cut([[-half * 1.5, -9], [-half * 1.35, 0], [-half * 1.1, height * 0.45], [-half, height * 0.5], [-half * 0.9, height], [half * 0.7, height], [half * 0.8, height * 0.62], [half * 1.15, height * 0.55], [half * 1.5, 0], [half * 1.6, -9]], 'deep', z, x);

  const cactus = (x: number, z: number, scale: number) => {
    const group = new Group();
    const limb = (width: number, height: number, lx: number, ly: number) => group.add(paper.cut(arch(width, height), 'deep', 0, lx, ly));
    limb(0.42, 2.6, 0, -0.6);
    limb(0.28, 0.95, -0.66, 0.75);
    limb(0.28, 0.8, 0.66, 1.05);
    group.add(paper.bar(0.66, 0.26, 'deep', -0.34, 0.86, 0.05), paper.bar(0.66, 0.26, 'deep', 0.34, 1.15, 0.05));
    group.scale.setScalar(scale);
    return place(group, x, 0, z);
  };

  // A real floor, so the road runs to the horizon.
  const flat = (width: number, length: number, color: 'deep' | 'accent' | 'bg', x: number, y: number, z: number) => {
    const plane = new Mesh(new PlaneGeometry(width, length), paper.material(color, { haze: false, edge: false }));
    plane.rotation.x = -Math.PI / 2;
    return place(plane, x, y, z);
  };
  const dashes = Array.from({ length: 12 }, (_, i) => flat(0.09, 0.9, 'accent', 0, 0.02, i * 1.8 - 1));
  const poles = Array.from({ length: 4 }, (_, i) => {
    const pole = new Group();
    pole.add(paper.bar(0.09, 3.6, 'deep', 0, 1.4, 0), paper.bar(1.2, 0.08, 'deep', 0, 2.85, 0), paper.bar(0.8, 0.07, 'deep', 0, 2.5, 0));
    return place(pole, 4.1, 0, i * 1.75 - 0.6);
  });
  const dust = paper.scatter(new PlaneGeometry(0.07, 0.07), 'deep', 90, { fall: 0.12, spin: 0.8, haze: false }, (item) => {
    item.position.set(random(-11, 11), random(0, 14), random(-2, 4.5));
  });
  const bolt = paper.cut([[0.3, 2.4], [-0.9, 0.6], [-0.15, 0.6], [-0.75, -1.1], [0.95, 1.05], [0.2, 1.05], [1, 2.4]], 'accent', -1.5, -7.6, 3.4, { haze: false });

  return {
    portal: { x: 0, y: 3.1 },
    foreground: new Group(),
    parts: [
      sun, bolt, mesa(-7.6, -3.5, 3, 2.5), mesa(8, -4.5, 3.6, 3.1), mesa(-12, -7, 4, 3.5), mesa(3.9, 0.6, 1.6, 0.85), mesa(-3.9, 0.7, 2.2, 0.7),
      flat(80, 40, 'deep', 0, -0.02, 18.6), ...dashes, ...poles, cactus(-4.3, 3.2, 0.95), cactus(-6.6, 0.9, 0.8), cactus(6.4, 2, 0.7), dust,
    ],
    update: (time) => {
      dashes.forEach((dash, i) => (dash.position.z = ((i * 1.8 + time * 1.6) % 21.6) - 1));
      bolt.visible = Math.sin(time * 1.1) + Math.sin(time * 13) * 0.22 > -0.72;
    },
  };
};

const forest: Builder = (paper) => {
  const random = seeded(91);
  const parts: Object3D[] = [];
  for (let i = 0; i < 30; i += 1) {
    const side = i % 2 ? 1 : -1;
    const z = random(-12, 3.5);
    const width = random(0.35, 0.95);
    const lean = random(-0.4, 0.4);
    const x = side * random(4.6 - Math.min(0, z) * 0.12, 13);
    parts.push(paper.cut([[-width * 0.9, -6], [-width / 2, 1], [lean - width * 0.36, 16], [lean + width * 0.36, 16], [width / 2, 1], [width * 0.9, -6]], 'deep', z, x));
  }

  const stump = new Mesh(new CylinderGeometry(2, 2.5, 1.9, 72, 1, true), paper.material('deep', { haze: false }));
  parts.push(place(stump, 0, 0.35, 0));
  const top = paper.disc(2, 'accent', 0, 1.3, 0, { kind: 'rings' });
  top.rotation.x = -Math.PI / 2;
  parts.push(top);

  const leaf = new Shape();
  leaf.moveTo(0, 0);
  leaf.quadraticCurveTo(0.42, 0.18, 0.62, 0.78);
  leaf.quadraticCurveTo(0.02, 0.66, 0, 0);
  const sprout = new Group();
  const stem = paper.cut([[-0.045, 0], [-0.03, 1.5], [0.03, 1.5], [0.045, 0]], 'accent', 0, 0, 0, { haze: false });
  sprout.add(stem);
  const leaves = [[0.55, 1], [0.95, -1], [1.42, 1]].map(([y, side]) => {
    const blade = paper.cut(leaf, 'accent', 0, 0, y, { haze: false });
    blade.scale.x = side ?? 1;
    sprout.add(blade);
    return blade;
  });
  parts.push(place(sprout, -1.25, 1.3, 0.1));

  for (let i = 0; i < 16; i += 1) {
    const cap = new Shape();
    cap.absarc(0, 0, random(0.22, 0.5), 0, Math.PI, false);
    cap.closePath();
    const mushroom = new Group();
    const height = random(0.4, 1);
    mushroom.add(paper.bar(0.09, height, 'ink', 0, height / 2, 0), paper.cut(cap, 'accent', 0, 0, height));
    const side = i % 2 ? 1 : -1;
    parts.push(place(mushroom, side * random(2.7, 7), -0.25, random(-0.5, 3.4)));
  }
  parts.push(paper.cut(ridge(40, 0.6, (x) => -0.1 + Math.sin(x * 0.7) * 0.14), 'deep', -1.5));

  const spores = paper.scatter(new SphereGeometry(0.035, 8, 6), 'ink', 130, { fall: 0.22, spin: 2, haze: false }, (item) => {
    item.position.set(random(-9, 9), random(0, 14), random(-4, 4.5));
  });
  parts.push(spores);

  const foreground = paper.cut(ridge(40, 0.35, (x) => Math.sin(x * 0.8) * 0.12 + Math.sin(x * 3.1) * 0.06), 'deep', 5, 0, 0, { haze: false });
  const rings = top.material as ShaderMaterial;
  return {
    portal: { x: 0, y: 1.3 },
    foreground,
    parts: [...parts, foreground],
    update: (time, progress, dive) => {
      const growth = smoothstep(0.04, 0.4, progress);
      sprout.scale.setScalar(Math.max(0.001, growth * (1 - smoothstep(0.35, 0.6, dive))));
      leaves.forEach((blade, i) => (blade.rotation.z = Math.sin(time * 1.3 + i) * 0.09));
      if (rings.uniforms.uMix) rings.uniforms.uMix.value = smoothstep(0.2, 0.62, dive);
      top.rotation.z = -lerp(0, time * 1.4, clamp(dive * 2));
    },
  };
};

const builders: Record<EraId, Builder> = { bullets: attic, revenge: graveyard, parade, killjoys: desert, decay: forest };

export function buildSet(id: EraId, colors: Colors, time: Time): Set3D {
  const paper = new Paper(colors, time);
  const { parts, ...rest } = builders[id](paper);
  const group = new Group();
  group.add(...parts);
  return { group, paper, ...rest };
}
