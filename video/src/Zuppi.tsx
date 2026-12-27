import * as THREE from 'three';
import {Eye, Face, Mouth, V3, lathe, limbTransform, rng} from './lib';

const PROFILE: [number, number][] = [[0, -1.3], [0.5, -1.25], [0.74, -0.85], [0.66, -0.45], [0.78, -0.1], [1.26, 0.32], [1.42, 0.92], [1.16, 1.5], [0.6, 1.8], [0, 1.86]];
const body = lathe(PROFILE, 72);
const curve = new THREE.SplineCurve(PROFILE.map(([r, y]) => new THREE.Vector2(r, y))).getPoints(200);
const R = (y: number) => { let b = curve[0]; for (const p of curve) if (Math.abs(p.y - y) < Math.abs(b.y - y)) b = p; return b.x; };
const SKIN = '#25d9b8', DARK = '#7a3ff0';
const saucer = lathe([[0.7, 0.2], [1.2, 0.17], [1.72, 0.02], [1.84, -0.1], [1.7, -0.2], [1.15, -0.36], [0.6, -0.46], [0, -0.48]], 72);
const armGeo = lathe([[0, 0], [0.15, 0.02], [0.13, 0.5], [0.12, 0.97], [0, 1]], 20);
const spots = (() => { const r = rng(5); return Array.from({length: 15}, () => { const y = 0.9 + r() * 0.7; const a = Math.PI * 0.36 + r() * Math.PI * 1.28; return {y, a, s: 0.08 + r() * 0.13}; }); })();
const antGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.06, 0.2, 0), new THREE.Vector3(-0.06, 0.4, 0), new THREE.Vector3(0.04, 0.58, 0)]), 24, 0.055, 10);

const Skin: React.FC<{color?: string}> = ({color = SKIN}) => <meshPhysicalMaterial color={color} roughness={0.32} clearcoat={0.7} clearcoatRoughness={0.25} sheen={0.6} sheenColor="#d8fff6" />;
export type ZuppiPose = {face: Face; l: V3; r: V3; stretch: number; antenna: number; glow: string; t: number; foam?: number};

const Arm: React.FC<{from: V3; to: V3; side: number}> = ({from, to, side}) => {
  const {q, L} = limbTransform(from, to);
  return (
    <>
      <mesh geometry={armGeo} position={from} quaternion={q} scale={[1, L, 1]} castShadow><Skin /></mesh>
      <group position={to} quaternion={q}>
        <mesh castShadow><sphereGeometry args={[0.2, 24, 18]} /><Skin /></mesh>
        {[-0.14, 0, 0.14].map((x) => (
          <group key={x} position={[x, 0.16, 0]} rotation={[0, 0, -x * 2.6]}>
            <mesh castShadow><capsuleGeometry args={[0.055, 0.14, 8, 12]} /><Skin /></mesh>
            <mesh position={[0, 0.12, 0]}><sphereGeometry args={[0.085, 16, 12]} /><Skin color={DARK} /></mesh>
          </group>
        ))}
        <group position={[-side * 0.17, 0.02, 0.04]} rotation={[0, 0, side * 1.0]}><mesh><capsuleGeometry args={[0.055, 0.1, 8, 12]} /><Skin /></mesh></group>
      </group>
    </>
  );
};

export const Zuppi: React.FC<{pose: ZuppiPose; children?: React.ReactNode}> = ({pose, children}) => {
  const {face, l, r, stretch, antenna, glow, t, foam = 0} = pose;
  const sx = 1 / Math.sqrt(stretch);
  const EY = 0.98, EX = 0.52;
  return (
    <group>
      <group scale={[sx, stretch, sx]}>
        <mesh geometry={body} castShadow receiveShadow><Skin /></mesh>
        {spots.map((s, i) => { const rr = R(s.y); return <mesh key={i} position={[Math.sin(s.a) * rr, s.y, Math.cos(s.a) * rr]} rotation={[0, s.a, 0]} scale={[1, 1, 0.25]}><sphereGeometry args={[s.s, 18, 14]} /><Skin color={DARK} /></mesh>; })}
        {[-1, 0, 1].map((s) => <mesh key={s} position={[s * 0.27, 1.6 - Math.abs(s) * 0.03, R(1.6) * (s ? 0.96 : 1)]} rotation={[-0.75, s * 0.3, 0]} scale={[1, 1, 0.3]}><sphereGeometry args={[s === 0 ? 0.13 : 0.085, 18, 14]} /><Skin color={DARK} /></mesh>)}
        {[-1, 1].map((s) => (
          <group key={s}>
            <group position={[s * 1.36, 0.85, -0.05]} rotation={[0, 0, -s * (1.15 + Math.sin(t * 5) * 0.07)]}>
              <mesh castShadow scale={[0.72, 1.25, 0.4]}><sphereGeometry args={[0.33, 24, 18]} /><Skin /></mesh>
              <mesh position={[0, 0.03, 0.09]} scale={[0.6, 1.1, 0.25]}><sphereGeometry args={[0.24, 20, 16]} /><Skin color="#ff8fc7" /></mesh>
            </group>
            <Eye position={[s * EX, EY, R(EY) * 0.82]} r={0.44} iris="#8b3ff2" lid={SKIN} face={face} rot={[0, s * 0.28, 0]} />
            <mesh position={[s * (EX + 0.05), EY + 0.6 + face.brow * 0.1 + face.wide * 0.05, R(EY + 0.6) + 0.02]} rotation={[-0.6, 0, Math.PI / 2 - s * (0.25 - face.brow * 0.25)]}><capsuleGeometry args={[0.045, 0.2, 8, 12]} /><Skin color="#0f8f7a" /></mesh>
            <mesh position={[s * 0.86, 0.5, R(0.5) * 0.76]} rotation={[0, s * 0.65, 0]} scale={[1, 0.7, 0.3]}><sphereGeometry args={[0.16, 18, 14]} /><Skin color="#ff8fc7" /></mesh>
          </group>
        ))}
        <Mouth position={[0, 0.5, R(0.42) + 0.05]} w={0.36} face={face} teeth="row" rot={[0.38, 0, 0]} foam={foam} />
        <group position={[0, 1.8, 0]} rotation={[0, 0, antenna]}>
          <mesh geometry={antGeo} castShadow><Skin /></mesh>
          <mesh position={[0.04, 0.72, 0]}><sphereGeometry args={[0.2, 24, 18]} /><meshStandardMaterial color={glow} emissive={glow} emissiveIntensity={0.9} roughness={0.2} /></mesh>
          <mesh position={[0.04, 0.72, 0]}><sphereGeometry args={[0.32 + Math.sin(t * 6) * 0.03, 24, 18]} /><meshBasicMaterial color={glow} transparent opacity={0.22} depthWrite={false} /></mesh>
        </group>
        <Arm from={[-0.62, -0.28, 0.12]} to={l} side={-1} />
        <Arm from={[0.62, -0.28, 0.12]} to={r} side={1} />
        {children}
      </group>
      <group position={[0, -0.98, 0]} rotation={[0, 0, Math.sin(t * 2.2) * 0.03]}>
        <mesh geometry={saucer} castShadow receiveShadow><meshPhysicalMaterial color={DARK} roughness={0.22} metalness={0.25} clearcoat={1} side={THREE.DoubleSide} /></mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.19, 0]}><torusGeometry args={[0.86, 0.1, 16, 60]} /><meshPhysicalMaterial color="#ffd23f" roughness={0.25} clearcoat={1} /></mesh>
        {Array.from({length: 14}, (_, i) => { const a = (i / 14) * Math.PI * 2 + t * 0.8; const on = (i + Math.floor(t * 5)) % 2; const c = on ? '#fff27a' : '#ff8fc7';
          return <mesh key={i} position={[Math.sin(a) * 1.79, -0.09, Math.cos(a) * 1.79]}><sphereGeometry args={[0.1, 16, 12]} /><meshStandardMaterial color={c} emissive={c} emissiveIntensity={on ? 0.8 : 0.25} /></mesh>; })}
      </group>
    </group>
  );
};
