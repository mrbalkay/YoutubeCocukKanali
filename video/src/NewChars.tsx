import {useMemo} from 'react';
import * as THREE from 'three';
import {Fur, Mouth, Face, V3, clamp, lathe, limbTransform, mix, rng} from './lib';

export type P = {t: number; open: number; blink: number; look: [number, number]; smile?: number; brow?: number; wide?: number};
const Skin: React.FC<{c: string; r?: number}> = ({c, r = 0.55}) => <meshPhysicalMaterial color={c} roughness={r} sheen={0.8} sheenRoughness={0.5} sheenColor="#ffffff" clearcoat={0.12} />;
/** Gövde + yumuşak kenarlı göbek rengi (tek parça) */
const Belly: React.FC<{c: string; belly: string; y: number; rx: number; ry: number; r?: number}> = ({c, belly, y, rx, ry, r = 0.55}) => {
  const m = useMemo(() => {
    const m = new THREE.MeshPhysicalMaterial({color: c, roughness: r, sheen: 0.8, sheenRoughness: 0.5, sheenColor: new THREE.Color('#fff'), clearcoat: 0.12});
    const b = new THREE.Color(belly);
    m.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vObj;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvObj = position;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vObj;').replace('#include <color_fragment>', `#include <color_fragment>
        float bd = length(vec2(vObj.x / ${rx.toFixed(3)}, (vObj.y - (${y.toFixed(3)})) / ${ry.toFixed(3)}));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(${b.r.toFixed(4)}, ${b.g.toFixed(4)}, ${b.b.toFixed(4)}), (1.0 - smoothstep(0.96, 1.02, bd)) * step(0.0, vObj.z));`);
    };
    m.customProgramCacheKey = () => [belly, y, rx, ry].join(); return m;
  }, [c, belly]);
  return <primitive object={m} attach="material" />;
};
const face = (p: P): Face => ({open: p.open, smile: p.smile ?? 1, blink: 0, look: [0, 0], brow: 0, wide: 0});

/** Boncuk göz: beyazsız, parlak, tatlı */
export const Bead: React.FC<{position: V3; r: number; p: P; rot?: V3; c?: string}> = ({position, r, p, rot = [0, 0, 0], c = '#1d1226'}) => {
  const k = 1 - clamp(p.blink) * 0.92, w = 1 + (p.wide ?? 0) * 0.18; const dx = p.look[0] * r * 0.22, dy = p.look[1] * r * 0.22;
  if (k < 0.3) return <mesh position={[position[0], position[1] - r * 0.1, position[2] + r * 0.32]} rotation={[rot[0], rot[1], Math.PI]}><torusGeometry args={[r * 0.75, r * 0.13, 10, 28, Math.PI]} /><meshStandardMaterial color={c} roughness={0.5} /></mesh>;
  return (
    <group position={[position[0] + dx, position[1] + dy, position[2]]} rotation={rot} scale={[w, w * k, w]}>
      <mesh scale={[0.86, 1.08, 0.5]}><sphereGeometry args={[r, 36, 28]} /><meshPhysicalMaterial color={c} roughness={0.08} clearcoat={1} envMapIntensity={0.7} /></mesh>
      {k > 0.4 && <><mesh position={[r * 0.26, r * 0.42, r * 0.42]} scale={[1, 1, 0.4]}><sphereGeometry args={[r * 0.27, 20, 16]} /><meshBasicMaterial color="#fff" /></mesh>
        <mesh position={[-r * 0.28, -r * 0.4, r * 0.42]} scale={[1, 1, 0.4]}><sphereGeometry args={[r * 0.13, 14, 12]} /><meshBasicMaterial color="#fff" /></mesh></>}
    </group>
  );
};
const Cheek: React.FC<{p: V3; r?: number; c?: string; ry?: number}> = ({p, r = 0.16, c = '#ff8fa8', ry = 0}) => <mesh position={p} rotation={[0, ry, 0]} scale={[1.15, 0.75, 0.3]}><sphereGeometry args={[r, 20, 16]} /><meshStandardMaterial color={c} roughness={0.9} /></mesh>;
const Limb: React.FC<{a: V3; b: V3; r: number; c: string; hand?: string; hr?: number}> = ({a, b, r, c, hand, hr = 1.25}) => {
  const {q, L} = limbTransform(a, b);
  return <><group position={a} quaternion={q}><mesh castShadow position={[0, L / 2, 0]}><capsuleGeometry args={[r, L, 10, 20]} /><Skin c={c} /></mesh></group><mesh castShadow position={b}><sphereGeometry args={[r * hr, 24, 18]} /><Skin c={hand ?? c} /></mesh></>;
};

export const Cherry = () => <><mesh castShadow><sphereGeometry args={[0.18, 24, 18]} /><meshPhysicalMaterial color="#d3122e" roughness={0.08} clearcoat={1} /></mesh>
  <mesh position={[0.05, 0.24, 0]} rotation={[0, 0, -0.3]}><cylinderGeometry args={[0.018, 0.018, 0.3, 8]} /><meshStandardMaterial color="#3e8f35" /></mesh></>;

/* ---------- ÇİLEK: şekil değiştiren çilekli jöle ---------- */
const shapeR = {
  cube: (d: THREE.Vector3) => 1.12 / Math.pow(Math.abs(d.x) ** 5 + Math.abs(d.y) ** 5 + Math.abs(d.z) ** 5, 0.2),
  star: (d: THREE.Vector3) => { const a = Math.atan2(d.x, d.y); const flat = Math.hypot(d.x, d.y); const lobe = 1.2 + 0.42 * Math.cos(5 * a) + 0.08 * Math.cos(10 * a); return mix(0.62, lobe, Math.pow(flat, 1.6)); },
  heart: (d: THREE.Vector3) => { const a = Math.atan2(d.x, d.y), k = Math.abs(a) / Math.PI; const r = 0.86 + 0.62 * Math.sin(Math.min(1, k * 1.9) * Math.PI * 0.5) * (1 - k) * 1.15 + 0.62 * Math.pow(k, 5); return mix(0.66, r, Math.pow(Math.hypot(d.x, d.y), 1.6)); },
};
export const Cilek: React.FC<{p: P; star: number; heart: number; wob: number; hands: [V3, V3]; top?: number; cherry?: boolean}> = ({p, star, heart, wob, hands, top = 1, cherry = true}) => {
  const {geo, dirs} = useMemo(() => { const geo = new THREE.IcosahedronGeometry(1, 32); const a = geo.attributes.position; return {geo, dirs: Array.from({length: a.count}, (_, i) => new THREE.Vector3().fromBufferAttribute(a, i).normalize())}; }, []);
  const at = (d: THREE.Vector3) => { const c = Math.max(0, 1 - star - heart); let r = shapeR.cube(d) * c + shapeR.star(d) * star + shapeR.heart(d) * heart; r *= 1 + wob * 0.05 * Math.sin(d.y * 5 - p.t * 17) + 0.012 * Math.sin(d.x * 4 + p.t * 5); return r; };
  const pos = geo.attributes.position; const nor = geo.attributes.normal; const T1 = new THREE.Vector3(), T2 = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3();
  dirs.forEach((d, i) => { const r = at(d); C.copy(d).multiplyScalar(r); pos.setXYZ(i, C.x, C.y, C.z);
    T1.set(-d.y, d.x, 0); if (T1.lengthSq() < 1e-4) T1.set(1, 0, 0); T1.normalize(); T2.crossVectors(d, T1); const e = 0.02;
    A.copy(d).addScaledVector(T1, e).normalize(); A.multiplyScalar(at(A)).sub(C); B.copy(d).addScaledVector(T2, e).normalize(); B.multiplyScalar(at(B)).sub(C); A.cross(B).normalize(); nor.setXYZ(i, A.x, A.y, A.z); });
  pos.needsUpdate = nor.needsUpdate = true;
  const z = at(new THREE.Vector3(0, 0, 1)) + 0.02, topY = at(new THREE.Vector3(0, 1, 0));
  const bits = useMemo(() => { const r = rng(5); return Array.from({length: 14}, () => ({p: [(r() - .5) * 1.5, (r() - .5) * 1.5, (r() - .5) * 0.7] as V3, s: .05 + r() * .08})); }, []);
  return (
    <group>
      {bits.map((b, i) => <mesh key={i} position={b.p}><sphereGeometry args={[b.s, 12, 10]} /><meshBasicMaterial color={i % 3 ? '#ffe3ee' : '#ffffff'} /></mesh>)}
      <mesh geometry={geo} castShadow><meshPhysicalMaterial color="#ff4f86" transparent opacity={0.86} roughness={0.08} clearcoat={1} emissive="#ff2f70" emissiveIntensity={0.22} /></mesh>
      {[-1, 1].map((s) => <group key={s}><Bead position={[s * (0.4 - star * 0.14), 0.2, z + star * 0.07]} r={0.2 - star * 0.02} p={p} /><Cheek p={[s * (0.68 - star * 0.24), -0.08, z - 0.06 + star * 0.07]} c="#ffb3cb" r={0.14} /></group>)}
      <Mouth position={[0, -0.06, z + 0.05 + star * 0.04]} w={0.24} face={face(p)} teeth="two" />
      {[-1, 1].map((s, i) => <Limb key={s} a={[s * 0.95, -0.2, 0.15]} b={hands[i]} r={0.12} c="#ff6d9b" hr={1.45} />)}
      {[-1, 1].map((s) => <mesh key={s} castShadow position={[s * 0.45, -1.3, 0.15]} scale={[1, 0.7, 1.25]}><sphereGeometry args={[0.27, 24, 18]} /><Skin c="#ff6d9b" r={0.25} /></mesh>)}
      <group position={[0, topY - 0.04 + star * 0.0, 0]} rotation={[0, 0, Math.sin(p.t * 6) * 0.06 * (1 + wob * 3)]} scale={0.9 * Math.max(top, 0.001)}>
        {[[0.42, 0.06, 0.2], [0.3, 0.25, 0.17], [0.17, 0.42, 0.13]].map(([R, y, r]) => <mesh key={y} castShadow position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[R * 0.7, r, 16, 32]} /><Skin c="#fffaf2" r={0.5} /></mesh>)}
        <mesh position={[0, 0.2, 0]}><sphereGeometry args={[0.25, 20, 16]} /><Skin c="#fffaf2" /></mesh>
        {cherry && <group position={[0, 0.72, 0]}><Cherry /></group>}
      </group>
    </group>
  );
};

/* ---------- HAPŞU: hortumundan sürpriz fırlatan yavru fil ---------- */
const hBody = lathe([[0, -1.45], [0.62, -1.42], [1.0, -1.05], [1.02, -0.55], [0.8, -0.1], [0.5, 0.15], [0, 0.25]]);
export const Hapsu: React.FC<{p: P; trunk: number; puff: number; hands: [V3, V3]; flap: number; tint?: [string, string, string]}> = ({p, trunk, puff, hands, flap, tint = ['#7cc4f5', '#5aa9e2', '#e6f6ff']}) => {
  const [B, D, W] = tint;
  // trunk: 0 hangs, 1 points at camera/up
  const tr = useMemo(() => new THREE.CatmullRomCurve3([new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()]), []);
  const sw = Math.sin(p.t * 3) * 0.08 * (1 - trunk);
  const dn: V3[] = [[0, 0.78, 0.95], [0, 0.55, 1.42], [sw, 0.12, 1.55], [sw * 2, -0.25, 1.62], [sw * 3 + 0.12, -0.4, 1.95]];
  const up: V3[] = [[0, 0.78, 0.95], [0.1, 0.75, 1.5], [0.3, 0.95, 1.95], [0.6, 1.3, 2.2], [0.9, 1.7, 2.35]];
  tr.points.forEach((v, i) => v.set(mix(dn[i][0], up[i][0], trunk), mix(dn[i][1], up[i][1], trunk), mix(dn[i][2], up[i][2], trunk)));
  const N = 40, M = 18; const g = new THREE.TubeGeometry(tr, N, 1, M); const a = g.attributes.position;
  for (let i = 0; i <= N; i++) { const u = i / N, c = tr.getPointAt(u); const R = mix(0.34, 0.2, u) * (1 + 0.035 * Math.sin(u * 46)) * (1 + puff * 0.55 * Math.exp(-(((u - 0.55) / 0.25) ** 2))) + (u > 0.93 ? 0.05 : 0); for (let j = 0; j <= M; j++) { const q = i * (M + 1) + j; a.setXYZ(q, c.x + (a.getX(q) - c.x) * R, c.y + (a.getY(q) - c.y) * R, c.z + (a.getZ(q) - c.z) * R); } }
  g.computeVertexNormals(); const tip = tr.getPointAt(1), tan = tr.getTangentAt(1); const tq = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), tan);
  return (
    <group>
      <mesh geometry={hBody} castShadow receiveShadow><Belly c={B} belly={W} y={-0.72} rx={0.62} ry={0.58} /></mesh>
      {[-1, 1].map((s) => <group key={s} position={[s * 0.55, -1.45, 0.25]}><mesh castShadow><cylinderGeometry args={[0.36, 0.42, 0.42, 32]} /><Skin c={B} /></mesh>{[-0.6, 0, 0.6].map((x) => <mesh key={x} position={[Math.sin(x) * 0.4, -0.11, Math.cos(x) * 0.4]} rotation={[0, x, 0]} scale={[1, 1, 0.5]}><sphereGeometry args={[0.095, 14, 12]} /><Skin c="#fff" /></mesh>)}</group>)}
      {[-1, 1].map((s, i) => <Limb key={s} a={[s * 0.78, -0.35, 0.25]} b={hands[i]} r={0.2} c={B} hr={1.15} />)}
      <group scale={[1 + puff * 0.09, 1 + puff * 0.06, 1 + puff * 0.09]}>
        {/* head */}
        <mesh castShadow receiveShadow position={[0, 0.95, 0.12]} scale={[1.18, 1.02, 1.02]}><sphereGeometry args={[1, 56, 40]} /><Skin c={B} /></mesh>
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 1.0, 1.12, -0.12]} rotation={[0, -s * (0.35 + flap * 0.7), -s * 0.12]}>
            <mesh castShadow position={[s * 0.62, 0, 0]} scale={[0.82, 1, 0.16]}><sphereGeometry args={[0.95, 40, 28]} /><Skin c={B} /></mesh>
            <mesh position={[s * 0.62, -0.03, 0.09]} scale={[0.62, 0.77, 0.12]}><sphereGeometry args={[0.95, 36, 24]} /><Skin c="#ffb3cf" /></mesh>
          </group>))}
        {[-1, 1].map((s) => <group key={s}><Bead position={[s * 0.5, 1.08, 1.02]} r={0.2} p={p} rot={[0, s * 0.35, 0]} /><Cheek p={[s * 0.76, 0.72, 0.86]} ry={s * 0.6} r={0.17} />
          <mesh position={[s * 0.5, 1.45 + (p.brow ?? 0) * 0.08, 0.98]} rotation={[-0.4, 0, Math.PI / 2 - s * (0.2 - (p.brow ?? 0) * 0.35)]}><capsuleGeometry args={[0.035, 0.16, 6, 12]} /><Skin c="#2f6fa8" /></mesh></group>)}
        <Mouth position={[0.0, 0.42, 1.05]} w={0.3} face={{...face(p), open: Math.max(p.open, 0.12)}} teeth="two" rot={[0.45, 0, 0]} />
        <mesh geometry={g} castShadow><Skin c={B} /></mesh>
        <group position={tip} quaternion={tq}><mesh position={[0, 0, 0.012]}><circleGeometry args={[0.24, 28]} /><Skin c="#ff9fc0" /></mesh>{[-1, 1].map((s) => <mesh key={s} position={[s * 0.085, 0, 0.02]} scale={[0.7, 1, 1]}><circleGeometry args={[0.06, 16]} /><meshBasicMaterial color="#7a2f56" /></mesh>)}</group>
        {[-0.35, 0, 0.35].map((r, i) => <mesh key={i} castShadow position={[r * 0.45, 2.05 - Math.abs(r) * 0.15, 0.1]} rotation={[0, 0, -r * 1.4]}><capsuleGeometry args={[0.05, 0.36, 6, 12]} /><Skin c={D} /></mesh>)}
      </group>
    </group>
  );
};

/* ---------- GÜMBÜR: koca, korkak canavar ---------- */
const gBody = lathe([[0, -1.7], [1.0, -1.66], [1.5, -1.2], [1.52, -0.4], [1.3, 0.4], [1.05, 1.2], [0.86, 1.8], [0.5, 2.2], [0, 2.32]]);
const gArm = lathe([[0, 0], [0.27, 0.03], [0.28, 0.4], [0.32, 0.85], [0.26, 0.98], [0, 1]], 24);
const PU = ['#8a55e8', '#7b45dd', '#9a68f0', '#6f3bd0'];
export const Gumbur: React.FC<{p: P; hands: [V3, V3]; squash: number}> = ({p, hands, squash}) => (
  <group position={[0, -1.7, 0]} scale={[1 / Math.sqrt(squash), squash, 1 / Math.sqrt(squash)]}><group position={[0, 1.7, 0]}>
    <mesh geometry={gBody} castShadow receiveShadow><meshStandardMaterial color="#7a47d8" roughness={1} /></mesh>
    <Fur geo={gBody} count={26000} len={0.3} thick={0.034} colors={PU} seed={4} gravity={1.0} skip={(q) => q.z > 0 && Math.hypot(q.x / 0.74, (q.y - 1.02) / 0.8) < 1} colorAt={(q) => (q.z > 0 && Math.hypot(q.x, (q.y + 0.6) * 0.95) < 0.85 ? ['#c9a8ff', '#d5b9ff', '#bd98fb'][Math.floor(Math.abs(Math.sin(q.x * 71 + q.y * 43)) * 3) % 3] : null)} />
    {/* bare face */}
    <mesh position={[0, 1.0, 0.36]} scale={[0.86, 0.94, 1.0]}><sphereGeometry args={[0.98, 48, 36]} /><Skin c="#ffd9b8" /></mesh>
    {[-1, 1].map((s, i) => <group key={s}>
      <mesh castShadow position={[s * 0.82, 2.25, 0]} rotation={[0, 0, -s * 0.5]}><coneGeometry args={[0.24, 1.0, 28]} /><Skin c="#ffe9a8" r={0.35} /></mesh>
      <Bead position={[s * 0.29, 1.28, 1.25]} r={0.16} p={p} />
      <mesh position={[s * 0.33, 1.6 + Math.abs(p.brow ?? 0) * 0.05, 1.14]} rotation={[-0.4, 0, Math.PI / 2 - s * (p.brow ?? 0) * 0.5]}><capsuleGeometry args={[0.06, 0.22, 8, 12]} /><Skin c="#5a2cb0" /></mesh>
      <Cheek p={[s * 0.57, 0.95, 1.12]} r={0.15} ry={s * 0.5} />
      <mesh castShadow position={[s * 0.68, -1.72, 1.05]} scale={[1.05, 0.62, 1.4]}><sphereGeometry args={[0.44, 28, 20]} /><Skin c="#ffd9b8" /></mesh>
      {(() => { const {q, L} = limbTransform([s * 1.12, 0.55, 0.15], hands[i]); return <><group position={[s * 1.12, 0.55, 0.15]} quaternion={q} scale={[1, L, 1]}><mesh geometry={gArm} castShadow><meshStandardMaterial color="#7a47d8" /></mesh><Fur geo={gArm} count={2600} len={0.2} thick={0.03} colors={PU} seed={11 + s} gravity={-0.6} skip={(q) => q.y > 0.86} /></group>
        <group position={hands[i]} quaternion={q}><mesh castShadow><sphereGeometry args={[0.29, 24, 18]} /><Skin c="#ffd9b8" /></mesh>{[-0.17, 0, 0.17].map((x) => <mesh key={x} castShadow position={[x, 0.24, 0]}><capsuleGeometry args={[0.095, 0.13, 8, 12]} /><Skin c="#ffd9b8" /></mesh>)}</group></>; })()}
    </group>)}
    <mesh castShadow position={[0, 1.05, 1.42]} scale={[1.25, 0.95, 0.9]}><sphereGeometry args={[0.2, 28, 20]} /><meshPhysicalMaterial color="#ff7f6b" roughness={0.35} clearcoat={0.6} /></mesh>
    <Mouth position={[0, 0.78, 1.36]} w={0.38} face={face(p)} teeth="two" rot={[0.2, 0, 0]} />
  </group></group>
);

/* ---------- HORUL: her yerde uyuyakalan ayı ---------- */
const oBody = lathe([[0, -1.6], [0.75, -1.56], [1.2, -1.15], [1.24, -0.5], [1.02, 0.1], [0.7, 0.5], [0, 0.65]]);
export const Horul: React.FC<{p: P; hands: [V3, V3]; breath: number; nod?: number}> = ({p, hands, breath, nod = 0}) => {
  const B = '#b9855a', M = '#f6e2c4';
  return (
    <group>
      <group scale={[1 + breath * 0.05, 1 + breath * 0.02, 1 + breath * 0.07]}><mesh geometry={oBody} castShadow receiveShadow><Belly c={B} belly={M} y={-0.65} rx={0.74} ry={0.72} r={0.75} /></mesh></group>
      {[-1, 1].map((s, i) => <group key={s}><Limb a={[s * 0.92, -0.05, 0.2]} b={hands[i]} r={0.23} c={B} hr={1.15} />
        <mesh castShadow position={[s * 0.6, -1.5, 0.55]} scale={[1, 0.8, 1.3]}><sphereGeometry args={[0.38, 28, 20]} /><Skin c={B} r={0.75} /></mesh>
        <mesh position={[s * 0.6, -1.46, 1.0]} scale={[1, 1, 0.3]}><sphereGeometry args={[0.2, 20, 14]} /><Skin c={M} r={0.8} /></mesh></group>)}
      <group position={[0, 0.5, 0]} rotation={[nod * 0.4, 0, nod * 0.2]}><group position={[0, 0.65, 0.1]}>
        <mesh castShadow receiveShadow scale={[1.18, 1, 1]}><sphereGeometry args={[0.98, 56, 40]} /><Skin c={B} r={0.75} /></mesh>
        {[-1, 1].map((s) => <group key={s} position={[s * 0.92, 0.66, 0]}><mesh castShadow scale={[1, 1, 0.55]}><sphereGeometry args={[0.32, 28, 20]} /><Skin c={B} r={0.75} /></mesh><mesh position={[0, 0, 0.13]} scale={[1, 1, 0.4]}><sphereGeometry args={[0.2, 20, 16]} /><Skin c="#f2b8a0" r={0.8} /></mesh>
          <Bead position={[s * -0.5, -0.52, 0.93]} r={0.16} p={p} rot={[0, s * 0.3, 0]} /><Cheek p={[s * -0.18, -0.9, 0.8]} ry={s * 0.6} r={0.15} /></group>)}
        <mesh castShadow position={[0, -0.28, 0.82]} scale={[1.15, 0.85, 0.7]}><sphereGeometry args={[0.42, 32, 24]} /><Skin c={M} r={0.75} /></mesh>
        <mesh position={[0, -0.1, 1.14]} scale={[1.3, 0.9, 0.8]}><sphereGeometry args={[0.12, 20, 16]} /><meshPhysicalMaterial color="#3b2230" roughness={0.2} clearcoat={1} /></mesh>
        <Mouth position={[0, -0.33, 1.15]} w={0.24} face={face(p)} teeth="two" rot={[0.25, 0, 0]} />
        {/* gece başlığı */}
        <group position={[0.05, 0.72, 0]} rotation={[-0.1, 0, -0.12]}>
          <mesh castShadow rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.62, 0.14, 16, 40]} /><Skin c="#fffaf0" r={0.9} /></mesh>
          {[0, 1, 2, 3, 4, 5].map((i) => <mesh key={i} castShadow position={[i * i * 0.045, 0.1 + i * 0.2 - i * i * 0.018, 0]} rotation={[0, 0, -i * 0.2]}><cylinderGeometry args={[0.6 - (i + 1) * 0.09, 0.62 - i * 0.09, 0.27, 32]} /><Skin c={i % 2 ? '#ffd86b' : '#4c7be0'} r={0.85} /></mesh>)}
          <mesh castShadow position={[1.32, 0.72 + breath * 0.05, 0]}><sphereGeometry args={[0.2, 20, 16]} /><Skin c="#fffaf0" r={0.95} /></mesh>
        </group>
      </group></group>
    </group>
  );
};

/* ---------- VIDI ile BIDI: kendi dilini konuşan ikili ---------- */
const vBody = lathe([[0, -1.3], [0.5, -1.27], [0.74, -0.8], [0.72, 0], [0.62, 0.8], [0.4, 1.25], [0, 1.4]]);
const bBody = lathe([[0, -0.85], [0.6, -0.82], [1.0, -0.4], [1.04, 0.1], [0.82, 0.62], [0.42, 0.9], [0, 0.97]]);
const Chick: React.FC<{p: P; geo: THREE.BufferGeometry; c: string; belly: string; h: number; eye: number; ez: number; er: number; bot: number; wing: [number, number]; ww: number; tuft: string; feetX: number}> = ({p, geo, c, belly, h, eye, ez, er, bot, wing, ww, tuft, feetX}) => (
  <group>
    <mesh geometry={geo} castShadow receiveShadow><Belly c={c} belly={belly} y={bot * 0.5} rx={ww * 0.66} ry={Math.abs(bot) * 0.46} r={0.7} /></mesh>
    {[-1, 1].map((s, i) => <group key={s}>
      <Bead position={[s * er * 1.75, eye, ez]} r={er} p={p} rot={[0, s * 0.25, 0]} />
      <Cheek p={[s * er * 2.7, eye - er * 1.5, ez - 0.12]} ry={s * 0.5} r={0.12} />
      <group position={[s * ww * 0.95, eye - 0.45, 0]} rotation={[0, 0, s * wing[i]]}><mesh castShadow position={[s * 0.08, -0.28, 0.05]} scale={[0.35, 1, 0.7]}><sphereGeometry args={[0.36, 24, 18]} /><Skin c={tuft} r={0.7} /></mesh></group>
      <group position={[s * feetX, bot - 0.08, 0.25]}>{[-0.13, 0, 0.13].map((x) => <mesh key={x} castShadow position={[x, 0, 0.12]} rotation={[Math.PI / 2, 0, -x * 2.5]}><capsuleGeometry args={[0.06, 0.2, 6, 10]} /><Skin c="#ff9a2e" /></mesh>)}</group>
    </group>)}
    <group position={[0, eye - er * 1.15, ez + 0.06]}>
      <mesh castShadow rotation={[-p.open * 0.5, 0, 0]} scale={[1.15, 0.5, 1]} position={[0, 0.03, 0.06]}><sphereGeometry args={[0.19, 24, 16]} /><Skin c="#ff9a2e" r={0.3} /></mesh>
      <mesh castShadow rotation={[p.open * 0.9, 0, 0]} scale={[1, 0.36, 0.9]} position={[0, -0.05 - p.open * 0.14, 0.02]}><sphereGeometry args={[0.18, 24, 16]} /><Skin c="#ef7f16" r={0.3} /></mesh>
      {p.open > 0.15 && <mesh position={[0, -0.03 - p.open * 0.05, 0.02]} scale={[1, p.open * 0.7, 0.8]}><sphereGeometry args={[0.14, 18, 14]} /><meshStandardMaterial color="#7a1530" /></mesh>}
    </group>
    {[-0.4, 0, 0.4].map((r) => <mesh key={r} castShadow position={[Math.sin(r) * 0.18, h + 0.14 - Math.abs(r) * 0.08, 0]} rotation={[0, 0, -r * 1.5 + Math.sin(p.t * 5) * 0.08]} scale={[0.55, 1.3, 0.5]}><sphereGeometry args={[0.18, 18, 14]} /><Skin c={tuft} r={0.7} /></mesh>)}
  </group>
);
export const Vidi: React.FC<{p: P; wing: [number, number]}> = ({p, wing}) => <Chick p={p} wing={wing} geo={vBody} c="#ffd23a" belly="#fff3c0" h={1.35} eye={0.72} ez={0.62} er={0.15} bot={-1.3} ww={0.72} tuft="#ff8a3d" feetX={0.28} />;
export const Bidi: React.FC<{p: P; wing: [number, number]}> = ({p, wing}) => <Chick p={p} wing={wing} geo={bBody} c="#5fd08a" belly="#e0ffe6" h={0.92} eye={0.3} ez={0.93} er={0.17} bot={-0.85} ww={1.0} tuft="#2fa568" feetX={0.4} />;

export const Butterfly: React.FC<{position: V3; t: number; s?: number}> = ({position, t, s = 1}) => (
  <group position={position} scale={s} rotation={[0.3, 0.3, 0.2]}>
    {[-1, 1].map((k) => <group key={k} rotation={[0, k * (0.4 + Math.abs(Math.sin(t * 16)) * 0.9), 0]}>
      <mesh position={[k * 0.2, 0.1, 0]} scale={[1, 1, 0.1]}><sphereGeometry args={[0.2, 20, 14]} /><Skin c="#ff7ac0" /></mesh><mesh position={[k * 0.15, -0.13, 0]} scale={[1, 1, 0.1]}><sphereGeometry args={[0.14, 18, 12]} /><Skin c="#ffd23f" /></mesh></group>)}
    <mesh><capsuleGeometry args={[0.035, 0.26, 6, 10]} /><Skin c="#3a2350" /></mesh>
  </group>
);
export const Cookie: React.FC<{half?: -1 | 1}> = ({half}) => (
  <group>{(half ? [half] : [-1, 1]).map((h) => <group key={h}>
    <mesh castShadow rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.46, 0.46, 0.16, 40, 1, false, h > 0 ? 0 : Math.PI, Math.PI]} /><meshStandardMaterial color="#d9984f" roughness={0.9} side={THREE.DoubleSide} /></mesh>
    {[[0.2, 0.18], [0.14, -0.2], [0.33, -0.04], [0.08, 0.02]].map(([x, y], i) => <mesh key={i} position={[h * x, y, 0.09]} scale={[1, 1, 0.5]}><sphereGeometry args={[0.065, 14, 10]} /><Skin c="#5a2f18" r={0.4} /></mesh>)}
  </group>)}</group>
);
