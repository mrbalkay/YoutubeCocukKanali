import {createContext, useContext, useMemo} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';

export type V3 = [number, number, number];
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const smooth = (x: number) => { const t = clamp(x); return t * t * (3 - 2 * t); };
/** 0→1 between a and b (seconds) */
export const ramp = (t: number, a: number, b: number) => smooth((t - a) / (b - a));
/** Overshooting 0→1 pop starting at a */
export const pop = (t: number, a: number, d = 0.45) => {
  const x = (t - a) / d;
  if (x <= 0) return 0;
  return 1 - Math.exp(-5.5 * x) * Math.cos(8 * x);
};
/** on during [a,b] with soft edges */
export const during = (t: number, a: number, b: number, e = 0.2) => ramp(t, a, a + e) * (1 - ramp(t, b - e, b));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const mix3 = (a: V3, b: V3, k: number): V3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
export const rng = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/** Soft studio reflections, generated locally */
export const Studio: React.FC<{intensity?: number}> = ({intensity = 0.5}) => {
  const {gl, scene} = useThree();
  useMemo(() => {
    const p = new THREE.PMREMGenerator(gl);
    scene.environment = p.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = intensity;
  }, [gl, scene, intensity]);
  return null;
};

/** Radius profile of a body: list of [radius, y] smoothed by a spline */
export const lathe = (pts: [number, number][], seg = 64) => {
  const curve = new THREE.SplineCurve(pts.map(([r, y]) => new THREE.Vector2(r, y)));
  const g = new THREE.LatheGeometry(curve.getPoints(60).map((p) => new THREE.Vector2(Math.max(0.0001, p.x), p.y)), seg);
  g.computeVertexNormals();
  // average first/last column so no seam shows at the front
  const n = g.attributes.normal, rows = 61;
  for (let j = 0; j < rows; j++) {
    const a = j, b = seg * rows + j; const v = new THREE.Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize();
    n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z);
  }
  return g;
};

const hairGeo = (() => {
  const g = new THREE.ConeGeometry(1, 1, 4, 3, true);
  g.translate(0, 0.5, 0);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i); const k = 1.35 - 0.35 * y; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); }
  return g;
})();

/** Uzak planlarda kıl sayısını azaltır (1 = tam) */
export const FurLod = createContext(1);
/** Thousands of small instanced hairs grown from a surface */
export const Fur: React.FC<{
  geo: THREE.BufferGeometry; count: number; len: number; thick: number; colors: string[]; seed?: number;
  gravity?: number; skip?: (p: THREE.Vector3) => boolean; colorAt?: (p: THREE.Vector3) => string | null; lenAt?: (p: THREE.Vector3) => number;
}> = ({geo, count: n0, len, thick: t0, colors, seed = 1, gravity = 0.55, skip, colorAt, lenAt}) => {
  const lod = useContext(FurLod), count = Math.round(n0 * lod), thick = t0 / Math.sqrt(lod);
  const mesh = useMemo(() => {
    const r = rng(seed);
    const g = geo.index ? geo.toNonIndexed() : geo;
    const pos = g.attributes.position, nor = g.attributes.normal;
    const tri = pos.count / 3;
    const areas = new Float32Array(tri);
    const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3(), q = new THREE.Vector3();
    let tot = 0;
    for (let i = 0; i < tri; i++) {
      a.fromBufferAttribute(pos, i * 3); b.fromBufferAttribute(pos, i * 3 + 1); c.fromBufferAttribute(pos, i * 3 + 2);
      tot += b.sub(a).cross(c.sub(a)).length() / 2; areas[i] = tot;
    }
    const m = new THREE.InstancedMesh(hairGeo, new THREE.MeshStandardMaterial({roughness: 0.85, side: THREE.DoubleSide}), count);
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), col = new THREE.Color();
    let k = 0;
    for (let i = 0; i < count; i++) {
      const x = r() * tot;
      let lo = 0, hi = tri - 1;
      while (lo < hi) { const mid = (lo + hi) >> 1; if (areas[mid] < x) lo = mid + 1; else hi = mid; }
      let u = r(), v = r(); if (u + v > 1) { u = 1 - u; v = 1 - v; }
      const w = 1 - u - v;
      const at = (attr: THREE.BufferAttribute | THREE.InterleavedBufferAttribute, out: THREE.Vector3) => out
        .fromBufferAttribute(attr, lo * 3).multiplyScalar(w)
        .addScaledVector(a.fromBufferAttribute(attr, lo * 3 + 1), u)
        .addScaledVector(b.fromBufferAttribute(attr, lo * 3 + 2), v);
      at(pos, q); at(nor, n); n.normalize();
      if (skip?.(q)) continue;
      const s = len * (0.65 + r() * 0.7) * (lenAt?.(q) ?? 1);
      n.x += (r() - 0.5) * 0.7; n.y += (r() - 0.5) * 0.7 - gravity; n.z += (r() - 0.5) * 0.7; n.normalize();
      Q.setFromUnitVectors(up, n);
      M.compose(q, Q, new THREE.Vector3(thick, s, thick));
      m.setMatrixAt(k, M);
      col.set(colorAt?.(q) ?? colors[Math.floor(r() * colors.length)]).offsetHSL((r() - 0.5) * 0.015, 0, (r() - 0.5) * 0.07);
      m.setColorAt(k, col); k++;
    }
    m.count = k; m.castShadow = false; m.receiveShadow = true; m.frustumCulled = false;
    return m;
  }, []);
  return <primitive object={mesh} />;
};

export type Face = {open: number; smile: number; blink: number; look: [number, number]; brow: number; wide: number};
export const blinkAt = (t: number) => {
  const p = (t + 0.7) % 2.9;
  return p < 0.16 ? Math.sin((p / 0.16) * Math.PI) : 0;
};

export const Eye: React.FC<{position: V3; r: number; iris: string; lid: string; face: Face; rot?: V3}> = ({position, r, iris, lid, face, rot = [0, 0, 0]}) => {
  const [lx, ly] = face.look;
  const s = 1 + face.wide * 0.16;
  const close = clamp(face.blink) ;
  return (
    <group position={position} rotation={rot} scale={[s, s, s * 0.8]}>
      <mesh castShadow><sphereGeometry args={[r, 40, 32]} /><meshPhysicalMaterial color="#ffffff" roughness={0.12} clearcoat={1} envMapIntensity={0.6} /></mesh>
      <group rotation={[-ly * 0.45, lx * 0.5, 0]}>
        {([[1.012, 0.72, '#2a1a3a'], [1.02, 0.66, iris], [1.03, 0.43, '#150d18']] as const).map(([k, th, c]) => (
          <mesh key={th} rotation={[Math.PI / 2, 0, 0]}><sphereGeometry args={[r * k, 48, 16, 0, Math.PI * 2, 0, th]} /><meshPhysicalMaterial color={c} roughness={0.12} clearcoat={1} envMapIntensity={0.5} /></mesh>
        ))}
        <mesh position={[r * 0.2, r * 0.24, r * 1.0]}><sphereGeometry args={[r * 0.14, 20, 16]} /><meshBasicMaterial color="#fff" /></mesh>
        <mesh position={[-r * 0.17, -r * 0.18, r * 1.02]}><sphereGeometry args={[r * 0.075, 12, 10]} /><meshBasicMaterial color="#fff" /></mesh>
      </group>
      {/* upper lid */}
      <mesh rotation={[mix(-1.25, 0.55, close), 0, 0]} visible={close > 0.02}>
        <sphereGeometry args={[r * 1.12, 36, 20, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color={lid} roughness={0.7} side={THREE.DoubleSide} />
      </mesh>
      <mesh rotation={[mix(1.25, -0.35, close), 0, 0]} scale={[1, -1, 1]} visible={close > 0.02}>
        <sphereGeometry args={[r * 1.1, 36, 20, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color={lid} roughness={0.7} side={THREE.DoubleSide} />
      </mesh>
      {close > 0.8 && <mesh position={[0, r * 0.12, r * 0.96]} rotation={[0, 0, Math.PI]}><torusGeometry args={[r * 0.58, r * 0.075, 10, 30, Math.PI]} /><meshStandardMaterial color="#3a1d2c" roughness={0.6} /></mesh>}
    </group>
  );
};

/** Mouth that morphs from closed smile to open; built as a flat bulged shape facing +z */
export const Mouth: React.FC<{position: V3; w: number; face: Face; teeth?: 'two' | 'row'; rot?: V3; foam?: number}> = ({position, w, face, teeth = 'two', rot = [0, 0, 0], foam = 0}) => {
  const o = clamp(face.open);
  const sm = face.smile;
  const width = w * (1 - o * 0.18);
  const top = (x: number) => -sm * w * 0.3 * (1 - x * x) + w * 0.08 * o;
  const bot = (x: number) => top(x) - (0.09 + o * 0.95) * w * Math.pow(Math.max(0, 1 - x * x), 0.55);
  const shape = (inset: number, y0: (x: number) => number, y1: (x: number) => number) => {
    const s = new THREE.Shape(); const N = 28;
    for (let i = 0; i <= N; i++) { const x = -1 + (2 * i) / N; const X = x * width * inset; i ? s.lineTo(X, y0(x)) : s.moveTo(X, y0(x)); }
    for (let i = N; i >= 0; i--) { const x = -1 + (2 * i) / N; s.lineTo(x * width * inset, y1(x)); }
    return s;
  };
  const main = shape(1, top, bot);
  const mid = (x: number) => bot(x) + Math.max(0, o - 0.12) * w * 0.42 * Math.max(0, 1 - x * x * 1.6);
  const tongue = shape(0.72, (x) => Math.min(top(x), mid(x)), bot);
  const tt = teeth === 'row' ? 0.24 : 0.22;
  return (
    <group position={position} rotation={rot}>
      <mesh><shapeGeometry args={[main]} /><meshStandardMaterial color="#5a1026" roughness={0.6} side={THREE.DoubleSide} /></mesh>
      {o > 0.14 && <mesh position={[0, 0, 0.004]}><shapeGeometry args={[tongue]} /><meshStandardMaterial color="#ff6f86" roughness={0.45} side={THREE.DoubleSide} /></mesh>}
      {o > 0.1 && (teeth === 'two' ? [-0.17, 0.17].map((x) => (
        <mesh key={x} position={[x * w, top(x) - w * tt * 0.45 * Math.min(1, o * 3), 0.012]} scale={[1, Math.min(1, o * 3), 0.35]}>
          <capsuleGeometry args={[w * 0.13, w * 0.1, 6, 14]} /><meshPhysicalMaterial color="#fffdf5" roughness={0.2} clearcoat={0.8} />
        </mesh>
      )) : <mesh position={[0, 0, 0.012]}><shapeGeometry args={[shape(0.86, top, (x) => top(x) - w * tt * Math.min(1, o * 3) * Math.max(0, 1 - x * x * 0.7))]} /><meshPhysicalMaterial color="#fffdf5" roughness={0.15} clearcoat={1} side={THREE.DoubleSide} /></mesh>)}
      {foam > 0 && Array.from({length: 16}, (_, i) => {
        const r = rng(i + 40); const a = r() * Math.PI * 2;
        return <mesh key={i} position={[Math.cos(a) * w * 0.95, -w * 0.35 + Math.sin(a) * w * 0.55, 0.05 + r() * 0.05]} scale={foam * (0.6 + r() * 0.6)}>
          <sphereGeometry args={[w * 0.2, 14, 12]} /><meshPhysicalMaterial color="#ffffff" roughness={0.3} clearcoat={0.6} /></mesh>;
      })}
    </group>
  );
};

/** Limb between two points, with a hand */
export const limbTransform = (a: V3, b: V3) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
  const d = B.clone().sub(A); const L = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return {q, L, A};
};
