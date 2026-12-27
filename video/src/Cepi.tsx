import {useMemo} from 'react';
import * as THREE from 'three';
import {Bead} from './NewChars';
import {Eye, Face, Fur, Mouth, V3, lathe, limbTransform, mix} from './lib';

const PROFILE: [number, number][] = [[0, -1.5], [0.75, -1.46], [1.26, -1.05], [1.42, -0.4], [1.34, 0.3], [1.12, 0.95], [0.72, 1.45], [0.3, 1.66], [0, 1.7]];
const OR = ['#ff8a1f', '#ff7a12', '#ff9a35', '#ffa648', '#f96c0c'];
const body = lathe(PROFILE);
const curve = new THREE.SplineCurve(PROFILE.map(([r, y]) => new THREE.Vector2(r, y))).getPoints(200);
const R = (y: number) => { let best = curve[0]; for (const p of curve) if (Math.abs(p.y - y) < Math.abs(best.y - y)) best = p; return best.x; };

const P_TOP = -0.42, P_H = 0.86, P_W = 0.52;
const pw = (v: number) => P_W * Math.pow(1 - Math.pow(v, 3.2), 0.5);
const onPocket = (u: number, v: number, extra = 0): V3 => {
  const y = P_TOP - v * P_H; const a = u * pw(Math.min(v, 0.9995));
  const bulge = 0.24 * Math.pow(Math.max(0, 1 - u * u), 0.6) * (1 - v * v * 0.7);
  const r = R(y) + 0.07 + bulge + extra;
  return [Math.sin(a) * r, y - Math.max(0, 1 - u * u) * 0.05 * (1 - v), Math.cos(a) * r];
};
const pocketGeo = (() => {
  const U = 40, V = 30, pos: number[] = [], idx: number[] = [];
  for (let j = 0; j <= V; j++) for (let i = 0; i <= U; i++) pos.push(...onPocket(-1 + (2 * i) / U, Math.sin((j / V) * Math.PI / 2)));
  for (let j = 0; j < V; j++) for (let i = 0; i < U; i++) { const a = j * (U + 1) + i, b = a + 1, c = a + U + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
})();
const rimGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({length: 21}, (_, i) => new THREE.Vector3(...onPocket(-1 + i / 10, 0, 0.01)))), 40, 0.06, 10);
const stitches: {p: V3; q: THREE.Quaternion}[] = (() => {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 80; i++) { const t = i / 80; const a = Math.PI * t; const u = -Math.cos(a) * 0.86; const v = 0.12 + 0.76 * Math.pow(Math.sin(a), 0.6); pts.push(new THREE.Vector3(...onPocket(u, v, 0.012))); }
  const c = new THREE.CatmullRomCurve3(pts); const n = 23;
  return Array.from({length: n}, (_, i) => { const u = (i + 0.5) / n; const p = c.getPointAt(u); return {p: p.toArray() as V3, q: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), c.getTangentAt(u))}; });
})();

const armGeo = lathe([[0, 0], [0.24, 0.03], [0.25, 0.3], [0.21, 0.7], [0.19, 0.97], [0, 1]], 24);
const earGeo = new THREE.SphereGeometry(0.36, 28, 20);
const tuftGeo = new THREE.SphereGeometry(0.17, 12, 10);
const inPocket = (p: THREE.Vector3) => p.z > 0 && p.y < P_TOP + 0.02 && p.y > P_TOP - P_H && Math.abs(Math.atan2(p.x, p.z)) < pw((P_TOP - p.y) / P_H) * 0.94;
const EY = 0.72, EX = 0.42;
const inFace = (p: THREE.Vector3) => p.z > 0 && (Math.hypot(p.x - EX, p.y - EY) < 0.34 || Math.hypot(p.x + EX, p.y - EY) < 0.34);

export type CepiPose = {face: Face; l: V3; r: V3; pocket: number; stretch: number; foot?: [number, number]; bead?: boolean};
const Arm: React.FC<{from: V3; to: V3; side: number; seed: number}> = ({from, to, side, seed}) => {
  const {q, L} = limbTransform(from, to);
  return (
    <>
      <group position={from} quaternion={q} scale={[1, L, 1]}>
        <mesh geometry={armGeo} castShadow><meshStandardMaterial color="#f07a14" roughness={0.9} /></mesh>
        <Fur geo={armGeo} count={2200} len={0.13} thick={0.026} colors={OR} seed={seed} gravity={-0.5} />
      </group>
      <group position={to} quaternion={q}>
        <mesh castShadow scale={[1, 1.05, 0.85]}><sphereGeometry args={[0.24, 24, 20]} /><meshPhysicalMaterial color="#ffe2b8" roughness={0.55} sheen={1} sheenColor="#fff" /></mesh>
        <mesh castShadow position={[-side * 0.2, 0.04, 0.05]} rotation={[0, 0, side * 0.7]}><capsuleGeometry args={[0.085, 0.13, 8, 14]} /><meshStandardMaterial color="#ffe2b8" roughness={0.55} /></mesh>
        {[-0.12, 0.02, 0.15].map((x) => <mesh castShadow key={x} position={[x, 0.2, 0]} rotation={[0, 0, -x * 1.6]}><capsuleGeometry args={[0.08, 0.12, 8, 14]} /><meshStandardMaterial color="#ffe2b8" roughness={0.55} /></mesh>)}
      </group>
    </>
  );
};

export const Cepi: React.FC<{pose: CepiPose; children?: React.ReactNode}> = ({pose, children}) => {
  const {face, l, r, pocket, stretch, foot = [0, 0], bead} = pose;
  const mouthY = 0.3;
  const hole = useMemo(() => {
    const s = new THREE.Shape(); s.absellipse(0, 0, 0.7, 0.3, 0, Math.PI * 2, false, 0); return new THREE.ShapeGeometry(s, 40);
  }, []);
  const sx = 1 / Math.sqrt(stretch);
  return (
    <group>
      {[-1, 1].map((s, i) => (
        <group key={s} position={[s * 0.58, -1.5 + foot[i], 0.35]} rotation={[-foot[i] * 0.8, s * 0.25, 0]}>
          <mesh castShadow scale={[1, 0.62, 1.35]}><sphereGeometry args={[0.38, 28, 20]} /><meshPhysicalMaterial color="#ffe2b8" roughness={0.55} sheen={1} sheenColor="#fff" /></mesh>
          {[-0.2, 0, 0.2].map((x) => <mesh key={x} position={[x, 0.0, 0.42 - Math.abs(x) * 0.3]}><sphereGeometry args={[0.13, 16, 12]} /><meshStandardMaterial color="#ffd49a" roughness={0.5} /></mesh>)}
        </group>
      ))}
      <group position={[0, -1.5, 0]} scale={[sx, stretch, sx]}>
        <group position={[0, 1.5, 0]}>
          <mesh geometry={body} castShadow receiveShadow><meshStandardMaterial color="#fb8a22" roughness={0.95} /></mesh>
          <Fur geo={body} count={30000} len={0.2} thick={0.03} gravity={0.85} colors={OR} seed={3} lenAt={(p) => (p.z > 0 && Math.hypot(p.x * 0.9, p.y - 0.5) < 0.95 ? 0.5 : 1)} skip={(p) => inPocket(p) || inFace(p)}
            colorAt={(p) => (p.z > 0 && Math.hypot(p.x * 0.88, p.y - 0.46) < 0.84 ? ['#ffb861', '#ffc06f', '#ffb054'][Math.floor(Math.abs(Math.sin(p.x * 91 + p.y * 57)) * 3) % 3] : null)} />
          {[-1, 1].map((s) => (
            <group key={s} position={[s * 0.88, 1.28, -0.05]} rotation={[0, 0, -s * 0.5]} scale={[1, 1.12, 0.62]}>
              <mesh geometry={earGeo} castShadow><meshStandardMaterial color="#f07a14" roughness={0.9} /></mesh>
              <Fur geo={earGeo} count={2200} len={0.13} thick={0.026} colors={OR} seed={9 + s} gravity={-0.2} skip={(p) => p.z > 0.2 && Math.hypot(p.x, p.y) < 0.22} />
              <mesh position={[0, 0, 0.25]} scale={[1, 1, 0.5]}><sphereGeometry args={[0.22, 20, 16]} /><meshStandardMaterial color="#ff9fa8" roughness={0.8} /></mesh>
            </group>
          ))}
          <group position={[0, 1.66, 0]}><Fur geo={tuftGeo} count={260} len={0.46} thick={0.045} colors={['#ffd23f', '#ffc21a', '#ffdf6b']} seed={21} gravity={-1.0} /></group>
          {[-1, 1].map((s) => (
            <group key={s}>
              {bead ? <Bead position={[s * EX, EY - 0.02, R(EY) * 0.98]} r={0.25} rot={[-0.1, s * 0.25, 0]} p={{t: 0, open: 0, blink: face.blink, look: face.look, wide: face.wide}} /> : <Eye position={[s * EX, EY, R(EY) * 0.86]} r={0.36} iris="#3f7ddb" lid="#ff9a35" face={face} rot={[-0.18, s * 0.2, 0]} />}
              <mesh position={[s * (EX + 0.02), EY + 0.5 + face.brow * 0.12 + face.wide * 0.05, R(EY + 0.5) + 0.12]} rotation={[-0.3, 0, Math.PI / 2 - s * (0.22 - face.brow * 0.28)]}><capsuleGeometry args={[0.055, 0.24, 8, 14]} /><meshStandardMaterial color="#a8430a" roughness={0.9} /></mesh>
              <mesh position={[s * 0.76, 0.27, R(0.27) * 0.84 + 0.07]} rotation={[0, s * 0.55, 0]} scale={[1, 0.72, 0.3]}><sphereGeometry args={[0.15, 18, 14]} /><meshStandardMaterial color="#ff7d74" roughness={0.9} /></mesh>
            </group>
          ))}
          <mesh position={[0, 0.46, R(0.46) + 0.12]} scale={[1.25, 0.9, 0.8]}><sphereGeometry args={[0.1, 20, 16]} /><meshPhysicalMaterial color="#c23a2b" roughness={0.25} clearcoat={1} /></mesh>
          <Mouth position={[0, mouthY, R(0.1) + 0.16]} w={0.36} face={face} rot={[0.12, 0, 0]} />
          {/* pocket */}
          <mesh geometry={hole} position={[0, P_TOP + 0.02, R(P_TOP) + 0.13]} scale={[1, 0.25 + pocket * 0.95, 1]}><meshBasicMaterial color="#1b1030" /></mesh>
          <mesh geometry={pocketGeo} castShadow receiveShadow><meshStandardMaterial color="#2f62c9" roughness={0.75} side={THREE.DoubleSide} /></mesh>
          <mesh geometry={rimGeo} castShadow><meshStandardMaterial color="#4b80e6" roughness={0.7} /></mesh>
          {stitches.map((s, i) => <mesh key={i} position={s.p} quaternion={s.q}><capsuleGeometry args={[0.016, 0.05, 4, 8]} /><meshStandardMaterial color="#ffd84d" roughness={0.6} /></mesh>)}
          <group position={onPocket(0, 0.42, 0.045)} rotation={[0.12, 0, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.13, 0.14, 0.06, 28]} /><meshPhysicalMaterial color="#ffd23f" roughness={0.3} clearcoat={1} /></mesh>
            {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, y], i) => <mesh key={i} position={[x * 0.04, y * 0.04, 0.03]}><sphereGeometry args={[0.018, 8, 8]} /><meshBasicMaterial color="#9a6a00" /></mesh>)}
          </group>
          <Arm from={[-1.16, 0.12, 0.2]} to={l} side={-1} seed={31} />
          <Arm from={[1.16, 0.12, 0.2]} to={r} side={1} seed={32} />
          {children}
        </group>
      </group>
    </group>
  );
};
export const cepiIdle = (t: number): Pick<CepiPose, 'l' | 'r' | 'stretch'> => ({
  l: [-1.62, -0.55 + Math.sin(t * 3) * 0.05, 0.5], r: [1.62, -0.55 + Math.sin(t * 3 + 1) * 0.05, 0.5], stretch: 1 + Math.sin(t * 4.2) * 0.018,
});
export const lerpPose = mix;
