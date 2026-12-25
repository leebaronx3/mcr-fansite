import { Color, ColorManagement, PerspectiveCamera, Scene, WebGLRenderer } from 'three';
import { eraIds, type EraId } from '../content';
import { clamp, lerp, smoothstep } from './math';
import { createColors } from './paper';
import { palettes } from './palettes';
import { buildSet } from './sets';

// Palette colors go to the screen untouched, so the canvas matches the CSS exactly.
ColorManagement.enabled = false;

const FOV = 40;
const VIEW = 2 * Math.tan((FOV * Math.PI) / 360);
const FOREGROUND_Z = 5;

export interface Frame {
  era: number;
  progress: number;
  time: number;
  pointer: { x: number; y: number };
  still: boolean;
}

export interface Stage {
  resize: (width: number, height: number) => void;
  render: (frame: Frame) => void;
  dispose: () => void;
}

/** 0 while an era's text is being read, then 1 once the camera is inside its portal. */
export const diveAt = (progress: number) => smoothstep(0.46, 0.98, progress);
/** 0 at the flat color of the previous portal, 1 when the new era has its own colors. */
export const arriveAt = (era: number, progress: number) => (era === 0 ? 1 : smoothstep(0.01, 0.13, progress));

export function createStage(canvas: HTMLCanvasElement): Stage {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.05, 80);
  const time = { value: 0 };
  const sets = eraIds.map((id: EraId) => {
    const colors = createColors(palettes[id]);
    const set = buildSet(id, colors, time);
    set.group.visible = false;
    scene.add(set.group);
    return { id, colors, set };
  });

  const target = new Color();
  let distance = 14;
  let startY = 1;

  return {
    resize(width, height) {
      const aspect = width / height;
      const isPortrait = aspect < 0.85;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, isPortrait ? 2 : 1.75));
      renderer.setSize(width, height, false);
      camera.aspect = aspect;
      camera.updateProjectionMatrix();

      distance = clamp(8.4 / (VIEW * aspect), 14, 25);
      const groundShare = isPortrait ? 0.5 : 0.41;
      startY = distance * VIEW * (0.5 - groundShare);
      const nearHeight = (distance - FOREGROUND_Z) * VIEW;
      for (const { set } of sets) {
        set.paper.haze.value = distance + 1;
        set.foreground.position.y = startY - nearHeight * (0.5 - groundShare) - 0.1;
      }
    },

    render({ era, progress, time: now, pointer, still }) {
      time.value = still ? 3 : now;
      const p = still ? 0.42 : progress;
      sets.forEach(({ set }, index) => (set.group.visible = index === era));
      const current = sets[era];
      if (!current) return;
      const { id, colors, set } = current;

      const arrive = still ? 1 : arriveAt(era, p);
      const from = palettes[eraIds[Math.max(0, era - 1)] ?? id].accent;
      for (const key of ['bg', 'ink', 'accent', 'deep'] as const) {
        colors[key].value.set(from).lerp(target.set(palettes[id][key]), arrive);
      }

      const dive = still ? 0 : diveAt(p);
      set.update?.(time.value, p, dive);

      const sway = (1 - dive) * (still ? 0 : 1);
      const { x, y } = set.portal;
      if (id === 'decay') {
        // Rise over the stump, tip forward, and drop onto the record.
        const over = smoothstep(0, 0.62, dive);
        const drop = smoothstep(0.5, 1, dive);
        const height = lerp(lerp(startY, 1.3 + distance * 0.62, over), 1.42, drop);
        camera.position.set(pointer.x * 0.5 * sway + drop * 0.3, height, lerp(distance, 0.001, over));
        camera.rotation.set((-Math.PI / 2) * over, 0, 0);
      } else {
        // Exponential, so the portal grows at a steady rate.
        const z = (distance - Math.min(p, 0.46) * 1.6) * Math.pow(0.5 / distance, dive);
        const drift = (z / distance) * (1 - dive);
        camera.position.set(x - x * drift + pointer.x * 0.5 * sway, lerp(y, startY, drift) + pointer.y * 0.22 * sway, z);
        camera.rotation.set(0, -pointer.x * 0.018 * sway, 0);
      }
      renderer.render(scene, camera);
    },

    dispose() {
      renderer.dispose();
    },
  };
}
