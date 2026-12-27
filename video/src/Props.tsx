import * as THREE from 'three';
import {rng, V3} from './lib';
const Gloss: React.FC<{c: string; r?: number}> = ({c, r = 0.35}) => <meshPhysicalMaterial color={c} roughness={r} clearcoat={r < 0.3 ? 0.6 : 0.15} />;

const bananaGeo = (() => {
  const c = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-0.75, 0.35, 0), new THREE.Vector3(0, -0.62, 0), new THREE.Vector3(0.8, 0.3, 0));
  const g = new THREE.TubeGeometry(c, 48, 0.24, 6); const p = g.attributes.position; const n = 7;
  for (let i = 0; i <= 48; i++) { const u = i / 48; const ctr = c.getPointAt(u); const k = Math.pow(Math.sin(Math.PI * (0.06 + 0.88 * u)), 0.55);
    for (let j = 0; j < n; j++) { const q = i * n + j; p.setXYZ(q, ctr.x + (p.getX(q) - ctr.x) * k, ctr.y + (p.getY(q) - ctr.y) * k, p.getZ(q) * k); } }
  g.computeVertexNormals(); return g;
})();
export const Banana = () => (
  <group>
    <mesh geometry={bananaGeo} castShadow><Gloss c="#ffdc2e" /></mesh>
    <mesh position={[0.84, 0.36, 0]} rotation={[0, 0, -0.8]} castShadow><cylinderGeometry args={[0.055, 0.09, 0.22, 10]} /><Gloss c="#8a6a1c" /></mesh>
    <mesh position={[-0.77, 0.38, 0]}><sphereGeometry args={[0.085, 12, 10]} /><Gloss c="#6b4d12" /></mesh>
  </group>
);

export const Duck: React.FC<{beak?: number}> = ({beak = 0}) => (
  <group>
    <mesh castShadow scale={[1, 0.8, 1.2]}><sphereGeometry args={[0.5, 32, 24]} /><Gloss c="#ffd91f" r={0.2} /></mesh>
    <mesh castShadow position={[0, 0.18, -0.6]} rotation={[-0.7, 0, 0]} scale={[1, 1, 0.6]}><coneGeometry args={[0.2, 0.42, 16]} /><Gloss c="#ffd91f" r={0.2} /></mesh>
    <mesh castShadow position={[0, 0.6, 0.25]}><sphereGeometry args={[0.36, 32, 24]} /><Gloss c="#ffd91f" r={0.2} /></mesh>
    {[-1, 1].map((s) => <group key={s}>
      <mesh position={[s * 0.15, 0.7, 0.53]}><sphereGeometry args={[0.075, 16, 12]} /><Gloss c="#1a1220" r={0.1} /></mesh>
      <mesh position={[s * 0.15 + 0.02, 0.73, 0.6]}><sphereGeometry args={[0.024, 8, 8]} /><meshBasicMaterial color="#fff" /></mesh>
      <mesh castShadow position={[s * 0.48, 0.05, -0.05]} rotation={[0, 0, -s * beak * 0.7]} scale={[0.25, 0.55, 0.9]}><sphereGeometry args={[0.36, 20, 16]} /><Gloss c="#ffc400" r={0.2} /></mesh>
    </group>)}
    <mesh position={[0, 0.58 + beak * 0.03, 0.64]} rotation={[-beak * 0.35, 0, 0]} scale={[1.2, 0.35, 1.1]}><sphereGeometry args={[0.15, 18, 14]} /><Gloss c="#ff7a1a" /></mesh>
    <mesh position={[0, 0.53 - beak * 0.05, 0.62]} rotation={[beak * 0.45, 0, 0]} scale={[1.05, 0.28, 1]}><sphereGeometry args={[0.14, 18, 14]} /><Gloss c="#f06010" /></mesh>
  </group>
);

/** Whole pizza, lying flat (axis = y) */
export const Pizza = () => {
  const r = rng(12);
  const pts = Array.from({length: 13}, (_, i) => { const a = i * 2.4; const d = 1.45 * Math.sqrt((i + 0.6) / 13); return [Math.cos(a) * d, Math.sin(a) * d] as const; });
  return (
    <group>
      <mesh castShadow receiveShadow><cylinderGeometry args={[1.95, 1.85, 0.16, 64]} /><meshStandardMaterial color="#e9a54e" roughness={0.8} /></mesh>
      <mesh castShadow position={[0, 0.06, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[1.9, 0.19, 18, 72]} /><meshStandardMaterial color="#dc8f36" roughness={0.75} /></mesh>
      <mesh position={[0, 0.1, 0]}><cylinderGeometry args={[1.76, 1.76, 0.07, 64]} /><Gloss c="#ffcf4a" r={0.4} /></mesh>
      {pts.map(([x, z], i) => <mesh key={i} castShadow position={[x, 0.15, z]}><cylinderGeometry args={[0.25, 0.25, 0.06, 28]} /><Gloss c="#d8342a" /></mesh>)}
      {Array.from({length: 24}, (_, i) => { const a = r() * 6.28, d = Math.sqrt(r()) * 1.6; return <mesh key={i} position={[Math.cos(a) * d, 0.17, Math.sin(a) * d]} rotation={[0, a * 3, 0]} scale={[1, 0.25, 0.5]}><sphereGeometry args={[0.12, 12, 8]} /><Gloss c={i % 3 ? '#4caf3d' : '#3b2b45'} /></mesh>; })}
      {/* cheese drips */}
      {Array.from({length: 11}, (_, i) => { const a = i * 0.571; const L = 0.22 + r() * 0.35; return <group key={i} position={[Math.cos(a) * 2.02, 0, Math.sin(a) * 2.02]}><mesh castShadow position={[0, -L / 2 + 0.08, 0]}><capsuleGeometry args={[0.085, L, 8, 12]} /><Gloss c="#ffcf4a" r={0.3} /></mesh></group>; })}
    </group>
  );
};

/** Toothbrush; handle along -y, head at +y, bristles toward +z */
export const Brush: React.FC<{paste?: boolean}> = ({paste}) => (
  <group>
    <mesh castShadow position={[0, -0.75, 0]} scale={[1, 1, 0.65]}><capsuleGeometry args={[0.13, 1.35, 10, 20]} /><Gloss c="#ff4f9a" r={0.2} /></mesh>
    <mesh position={[0, -0.8, 0.055]} scale={[1, 1, 0.5]}><capsuleGeometry args={[0.075, 0.8, 8, 16]} /><Gloss c="#ffffff" /></mesh>
    <mesh castShadow position={[0, 0.2, 0]}><cylinderGeometry args={[0.07, 0.1, 0.6, 16]} /><Gloss c="#ff4f9a" r={0.2} /></mesh>
    <mesh castShadow position={[0, 0.74, 0]} scale={[1, 1, 0.5]}><capsuleGeometry args={[0.16, 0.42, 10, 20]} /><Gloss c="#ff4f9a" r={0.2} /></mesh>
    {Array.from({length: 18}, (_, i) => <mesh key={i} castShadow position={[(i % 3 - 1) * 0.09, 0.5 + Math.floor(i / 3) * 0.095, 0.17]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.042, 0.038, 0.24, 8]} /><meshStandardMaterial color={Math.floor(i / 3) % 2 ? '#ffffff' : '#7fd8ff'} roughness={0.7} /></mesh>)}
    {paste && [0.55, 0.68, 0.82, 0.93].map((y, i) => <mesh key={y} position={[0, y, 0.34]}><sphereGeometry args={[0.1 - i * 0.012, 14, 12]} /><Gloss c={i % 2 ? '#ffffff' : '#8ff0ff'} r={0.2} /></mesh>)}
  </group>
);

export const PaperRoll = () => (
  <group>
    <mesh castShadow rotation={[0, 0, 0]}><cylinderGeometry args={[0.46, 0.46, 0.8, 40]} /><meshStandardMaterial color="#ffffff" roughness={0.95} /></mesh>
    <mesh position={[0, 0.402, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.18, 28]} /><meshStandardMaterial color="#8d6846" /></mesh>
    {[0.3, 0.38].map((r) => <mesh key={r} position={[0, 0.403, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[r, r + 0.012, 40]} /><meshBasicMaterial color="#cfd6e4" /></mesh>)}
    <mesh castShadow position={[0.46, -0.55, 0.0]} rotation={[0, Math.PI / 2 - 0.6, 0]}><boxGeometry args={[0.02, 1.0, 0.78]} /><meshStandardMaterial color="#ffffff" roughness={0.95} /></mesh>
  </group>
);

export const Sparkle: React.FC<{position: V3; s: number; c?: string}> = ({position, s, c = '#fff6b0'}) => (
  <group position={position} scale={s}>{[0, Math.PI / 2].map((r) => <mesh key={r} rotation={[0, 0, r]} scale={[0.16, 1, 0.16]}><octahedronGeometry args={[0.4]} /><meshBasicMaterial color={c} /></mesh>)}</group>
);
