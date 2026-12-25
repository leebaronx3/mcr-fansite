import {
  BoxGeometry, CircleGeometry, Color, DoubleSide, ExtrudeGeometry, InstancedMesh, Mesh, Object3D,
  PlaneGeometry, ShaderMaterial, Shape, type BufferGeometry, type IUniform,
} from 'three';
import type { Palette } from './palettes';

export type ColorKey = 'bg' | 'ink' | 'accent' | 'deep';
export type Colors = Record<ColorKey, IUniform<Color>>;
export type Time = IUniform<number>;

export const createColors = (palette: Palette): Colors => ({
  bg: { value: new Color(palette.bg) },
  ink: { value: new Color(palette.ink) },
  accent: { value: new Color(palette.accent) },
  deep: { value: new Color(palette.deep) },
});

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uWave;
  uniform float uFall;
  uniform float uSpin;
  varying vec3 vLocal;
  varying vec3 vNormalV;
  varying float vDepth;
  varying float vFold;

  mat3 spin(float a, float b) {
    float ca = cos(a), sa = sin(a), cb = cos(b), sb = sin(b);
    return mat3(ca, sa * cb, sa * sb, -sa, ca * cb, ca * sb, 0.0, -sb, cb);
  }

  void main() {
    vec3 p = position;
    vLocal = position;
    vFold = 0.0;
    if (uWave > 0.0) {
      float phase = p.x * 2.6 - uTime * 4.2 + modelMatrix[3].x * 1.7 + modelMatrix[3].z;
      float reach = clamp(p.x / 1.4, 0.0, 1.0);
      p.z += sin(phase) * uWave * reach;
      p.y += sin(phase * 0.6) * uWave * 0.4 * reach;
      vFold = cos(phase) * reach;
    }
    #ifdef USE_INSTANCING
      vec3 origin = instanceMatrix[3].xyz;
      if (uSpin > 0.0) p = spin(uTime * uSpin + origin.x * 3.0, uTime * uSpin * 0.7 + origin.z * 5.0) * p;
      p = mat3(instanceMatrix) * p;
      if (uFall > 0.0) {
        origin.y = mod(origin.y - uTime * uFall * (0.8 + 0.4 * fract(origin.x * 7.3)), 14.0);
        origin.x += sin(uTime + origin.z * 4.0) * uSpin * 0.12;
      }
      p += origin;
    #endif
    vec4 view = modelViewMatrix * vec4(p, 1.0);
    vNormalV = normalize(normalMatrix * normal);
    vDepth = -view.z;
    gl_Position = projectionMatrix * view;
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uBg;
  uniform vec3 uSecond;
  uniform float uHaze;
  uniform float uFar;
  uniform float uKind;
  uniform float uMix;
  uniform float uEdge;
  uniform float uTime;
  varying vec3 vLocal;
  varying vec3 vNormalV;
  varying float vDepth;
  varying float vFold;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }

  void main() {
    vec3 color = uColor;
    float close = smoothstep(1.0, 6.0, vDepth);

    // The cut edge of the paper catches light.
    float edge = 1.0 - smoothstep(0.2, 0.7, abs(vNormalV.z));
    if (uKind < 1.5) color = mix(color, uBg, edge * uEdge * close);

    if (uKind > 0.5 && uKind < 1.5) color += vFold * 0.09 * close;           // cloth
    if (uKind > 1.5 && uKind < 2.5) {                                        // striped sun
      float y = vLocal.y;
      float gap = mix(0.03, 0.3, clamp((0.2 - y) / 2.6, 0.0, 1.0));
      if (y < 0.2 && fract(y * 2.4 - uTime * 0.12) < gap * 1.6) discard;
    }
    if (uKind > 2.5 && uKind < 3.5) {                                        // moon
      float spots = smoothstep(0.56, 0.62, noise(vLocal.xy * 1.15 + 4.0));
      color = mix(color, uBg, spots * 0.16 * close);
    }
    if (uKind > 3.5) {                                                       // tree rings that turn into a record
      float r = length(vLocal.xy);
      float angle = atan(vLocal.y, vLocal.x);
      float wobble = (noise(vec2(cos(angle), sin(angle)) * 1.6 + r) - 0.5) * 0.34 * (1.0 - uMix);
      float ring = abs(fract((r + wobble) * mix(4.5, 15.0, uMix)) - 0.5);
      float line = 1.0 - smoothstep(0.08, 0.2, ring);
      float shine = pow(abs(cos(angle - 0.6)), 18.0) * uMix * 0.3;
      vec3 wood = mix(uBg, uSecond, line * 0.9);
      vec3 vinyl = mix(uSecond, uBg, line * 0.16 + shine);
      color = mix(wood, vinyl, uMix);
      color = mix(color, uColor, (1.0 - smoothstep(0.70, 0.71, r)) * uMix);
    }

    if (uKind < 3.5) color = mix(color, uBg, clamp((vDepth - uHaze) / uFar, 0.0, 1.0) * 0.92);
    color += (hash(gl_FragCoord.xy) - 0.5) * 0.035 * close;
    gl_FragColor = vec4(color, 1.0);
  }
`;

const kinds = { flat: 0, cloth: 1, sun: 2, moon: 3, rings: 4 } as const;

interface PaperOptions {
  kind?: keyof typeof kinds;
  wave?: number;
  fall?: number;
  spin?: number;
  haze?: boolean;
  /** Off for shapes that should stay a flat silhouette from every angle. */
  edge?: boolean;
}

/** `haze` is shared by a whole era, because it depends on the camera distance. */
export class Paper {
  readonly haze: IUniform<number> = { value: 14 };

  constructor(readonly colors: Colors, readonly time: Time) {}

  material(color: ColorKey, { kind = 'flat', wave = 0, fall = 0, spin = 0, haze = true, edge = true }: PaperOptions = {}) {
    return new ShaderMaterial({
      vertexShader,
      fragmentShader,
      side: DoubleSide,
      uniforms: {
        uColor: this.colors[color],
        uBg: kind === 'rings' ? this.colors.ink : this.colors.bg,
        uSecond: this.colors.deep,
        uHaze: this.haze,
        uFar: { value: haze ? 16 : 1e6 },
        uTime: this.time,
        uKind: { value: kinds[kind] },
        uWave: { value: wave },
        uFall: { value: fall },
        uSpin: { value: spin },
        uMix: { value: 0 },
        uEdge: { value: edge ? 0.45 : 0 },
      },
    });
  }

  cut(points: readonly (readonly [number, number])[] | Shape, color: ColorKey, z = 0, x = 0, y = 0, options?: PaperOptions) {
    const shape = points instanceof Shape ? points : polygon(points);
    const geometry = new ExtrudeGeometry(shape, { depth: 0.12, bevelEnabled: false, curveSegments: 28 });
    return place(new Mesh(geometry, this.material(color, options)), x, y, z);
  }

  disc(radius: number, color: ColorKey, x: number, y: number, z: number, options?: PaperOptions) {
    return place(new Mesh(new CircleGeometry(radius, 96), this.material(color, options)), x, y, z);
  }

  bar(width: number, height: number, color: ColorKey, x: number, y: number, z: number) {
    return place(new Mesh(new BoxGeometry(width, height, 0.1), this.material(color)), x, y, z);
  }

  flag(width: number, height: number, color: ColorKey, wave: number) {
    const geometry = new PlaneGeometry(width, height, 40, 8).translate(width / 2, 0, 0);
    // Swallowtail end.
    const position = geometry.getAttribute('position');
    for (let i = 0; i < position.count; i += 1) {
      const along = position.getX(i) / width;
      const notch = (1 - Math.abs(position.getY(i)) / (height / 2)) * width * 0.24;
      position.setX(i, position.getX(i) - notch * along ** 4);
    }
    return new Mesh(geometry, this.material(color, { kind: 'cloth', wave }));
  }

  scatter(geometry: BufferGeometry, color: ColorKey, count: number, options: PaperOptions, put: (item: Object3D, index: number) => void) {
    const mesh = new InstancedMesh(geometry, this.material(color, options), count);
    const item = new Object3D();
    for (let i = 0; i < count; i += 1) {
      put(item, i);
      item.updateMatrix();
      mesh.setMatrixAt(i, item.matrix);
    }
    mesh.frustumCulled = false;
    return mesh;
  }
}

export function place<T extends Object3D>(object: T, x: number, y: number, z: number): T {
  object.position.set(x, y, z);
  return object;
}

export function polygon(points: readonly (readonly [number, number])[]) {
  const shape = new Shape();
  points.forEach(([x, y], index) => (index ? shape.lineTo(x, y) : shape.moveTo(x, y)));
  shape.closePath();
  return shape;
}

export function arch(width: number, height: number) {
  const r = width / 2;
  const shape = new Shape();
  shape.moveTo(-r, 0);
  shape.lineTo(-r, height - r);
  shape.absarc(0, height - r, r, Math.PI, 0, true);
  shape.lineTo(r, 0);
  shape.closePath();
  return shape;
}
