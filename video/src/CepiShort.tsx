import {useMemo} from 'react';
import * as THREE from 'three';
import {useCurrentFrame} from 'remotion';
import data from './cepi.json';
import {Cepi} from './Cepi';
import {Banana, Duck, Pizza, Sparkle} from './Props';
import {Stage, Timeline, mouthAt, track} from './scene';
import {V3, blinkAt, clamp, during, mix, mix3, pop, ramp, rng} from './lib';
const tl = data as unknown as Timeline;
const PK: V3 = [0, -0.38, 1.55];

export const Rain: React.FC<{t: number; cover: number}> = ({t, cover}) => {
  const n = 170;
  const drops = useMemo(() => { const r = rng(8); return Array.from({length: n}, () => ({x: (r() - 0.5) * 11, z: -5 + r() * 9, o: r(), s: 0.8 + r() * 0.5})); }, []);
  const mesh = useMemo(() => new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.022, 0.42, 4, 6), new THREE.MeshBasicMaterial({color: '#e9f7ff', transparent: true, opacity: 0.75}), n), []);
  const M = new THREE.Matrix4();
  drops.forEach((d, i) => {
    const k = (t * 1.35 * d.s + d.o) % 1; let y = 7.5 - k * 9.3; let s = 1;
    if (cover > 0.5 && Math.hypot(d.x, d.z - 0.3) < 2.15 && y < 2.5) s = 0;
    M.makeScale(s, s, s).setPosition(d.x - k * 0.5, y, d.z); mesh.setMatrixAt(i, M);
  });
  mesh.instanceMatrix.needsUpdate = true; mesh.frustumCulled = false;
  return <primitive object={mesh} />;
};
export const Flower: React.FC<{p: V3; c: string; t: number}> = ({p, c, t}) => (
  <group position={p} rotation={[0.2, 0, Math.sin(t * 2.5 + p[0]) * 0.1]}>
    <mesh position={[0, 0.3, 0]}><cylinderGeometry args={[0.035, 0.045, 0.6, 8]} /><meshStandardMaterial color="#2f9a45" /></mesh>
    {Array.from({length: 6}, (_, i) => <mesh key={i} position={[Math.cos(i * 1.047) * 0.17, 0.65 + Math.sin(i * 1.047) * 0.17, 0]} scale={[1, 1, 0.5]}><sphereGeometry args={[0.12, 14, 10]} /><meshStandardMaterial color={c} roughness={0.6} /></mesh>)}
    <mesh position={[0, 0.65, 0.05]}><sphereGeometry args={[0.1, 14, 10]} /><meshStandardMaterial color="#ffd23f" roughness={0.6} /></mesh>
  </group>
);
export const Cloud: React.FC<{p: V3; s: number; c: string}> = ({p, s, c}) => (
  <group position={p} scale={s}>{([[0, 0, 1], [1.1, -0.1, 0.8], [-1.1, -0.12, 0.78], [0.45, 0.45, 0.75], [-0.5, 0.4, 0.7]] as const).map(([x, y, r]) => <mesh key={x} position={[x, y, 0]}><sphereGeometry args={[r, 24, 18]} /><meshStandardMaterial color={c} roughness={1} /></mesh>)}</group>
);

export const CepiWorld: React.FC<{t: number; rain?: number}> = ({t, rain}) => (
  <>
    <mesh position={[0, -21.8, -1]} receiveShadow><sphereGeometry args={[20, 96, 64]} /><meshStandardMaterial color="#62c94e" roughness={1} /></mesh>
    <mesh position={[-9, -11.5, -14]}><sphereGeometry args={[11, 48, 32]} /><meshStandardMaterial color="#4db766" roughness={1} /></mesh>
    <mesh position={[9, -11, -17]}><sphereGeometry args={[11.5, 48, 32]} /><meshStandardMaterial color="#3fa86a" roughness={1} /></mesh>
    <Flower p={[-2.35, -1.95, 1.2]} c="#ff7fb0" t={t} /><Flower p={[2.5, -2.1, -0.6]} c="#ffffff" t={t} /><Flower p={[-2.7, -2.0, -1]} c="#c58cff" t={t} /><Flower p={[-1.5, -2.35, 3.2]} c="#ffffff" t={t} />
    {rain !== undefined && <><mesh position={[0.9, -2.13, 3.3]} rotation={[-1.4, 0, 0]} scale={[1.5, 0.55, 1]}><circleGeometry args={[1, 40]} /><meshPhysicalMaterial color="#7cc7ef" roughness={0.05} clearcoat={1} /></mesh><Rain t={t} cover={rain} /></>}
    <Cloud p={[-3.4 + t * 0.05, 7.2, -9]} s={1.3} c={rain !== undefined ? '#d3deee' : '#ffffff'} /><Cloud p={[3.4 + t * 0.04, 8.4, -11]} s={1.6} c={rain !== undefined ? '#c3d2e8' : '#ffffff'} />
  </>
);

export const CepiShort: React.FC = () => {
  const f = useCurrentFrame(); const t = f / 30; const c = tl.cues;
  const dig = (['1', '2', '3'] as const).reduce((a, n) => Math.max(a, during(t, c['dig' + n], c['pop' + n], 0.15)), 0);
  const deep = during(t, c.dig3, c.pop3, 0.15);
  const dance = during(t, c.dance, c.ask, 0.25);
  const sh = Math.sin(t * 38);
  const b = (t - c.dance) * 2 * Math.PI; // 120 bpm → 1 bounce/beat = 2 Hz
  const bounce = Math.abs(Math.sin(b)) * dance;
  // surprise hops
  const hopAt = (a: number, h: number, d = 0.4) => { const k = (t - a) / d; return k > 0 && k < 1 ? Math.sin(k * Math.PI) * h : 0; };
  const y = hopAt(0.05, 0.35) + hopAt(c.pop1, 0.3) + hopAt(c.pop2, 0.3) + hopAt(c.pop3, 0.65, 0.5) + bounce * 0.4;
  const stretch = 1 + Math.sin(t * 4.2) * 0.015 - dig * 0.05 + sh * dig * 0.018 + y * 0.14 - during(t, c.pop3 - 0.12, c.pop3, 0.05) * 0.12 - dance * 0.06 * (1 - Math.abs(Math.sin(b)));

  const RI: V3 = [1.6, -0.55 + Math.sin(t * 3) * 0.05, 0.5], LI: V3 = [-1.6, -0.55 + Math.sin(t * 3 + 1) * 0.05, 0.5];
  const IN: V3 = [0.22 + sh * 0.07, -0.3 + Math.sin(t * 17) * 0.1, 1.5], INL: V3 = [-0.26 - sh * 0.07, -0.3 - Math.sin(t * 17) * 0.1, 1.5];
  const HOLD: V3 = [1.62, 0.55 + Math.sin(t * 5) * 0.04, 0.95];
  const EDGE_R: V3 = [1.72, 1.78 + bounce * 0.1, 0.55], EDGE_L: V3 = [-1.72, 1.78 + bounce * 0.1, 0.55];
  const UPR: V3 = [1.7, 1.2 + Math.sin(t * 20) * 0.12, 0.4], UPL: V3 = [-1.7, 1.2 + Math.sin(t * 20 + 1) * 0.12, 0.4];
  const r = track<V3>(t, [[0, UPR], [1.5, RI], [c.dig1, IN, 0.2], [c.pop1, HOLD, 0.22], [c.throw1, [1.9, 1.5, 0.3], 0.15], [c.dig2, IN, 0.2], [c.pop2, HOLD, 0.22], [c.hop, RI], [c.dig3, IN, 0.2], [c.pop3, EDGE_R, 0.35], [c.ask + 0.2, [0.95, -0.55, 1.75], 0.35], [c.wob + 0.5, UPR, 0.2]]);
  const l = track<V3>(t, [[0, UPL], [1.5, LI], [c.pop1 + 0.4, [-1.25, 0.1, 1.2]], [c.throw1, LI], [c.pop2 + 0.6, [-1.5, 0.55, 1.0]], [c.hop, LI], [c.dig3, INL, 0.2], [c.pop3, EDGE_L, 0.35]]);

  const banana = {s: pop(t, c.pop1 - 0.05), k: ramp(t, c.pop1 - 0.05, c.pop1 + 0.25), th: clamp((t - c.throw1) / 0.75)};
  const bp0 = mix3(PK, [1.72, 1.08, 1.15], banana.k); const bananaP: V3 = [bp0[0] + banana.th * 5, bp0[1] + banana.th * 5.5 - banana.th ** 2 * 4, bp0[2] - banana.th * 4];
  const duckK = ramp(t, c.pop2 - 0.05, c.pop2 + 0.25), hop = clamp((t - c.hop) / 0.5);
  const quack = Math.max(during(t, c.quack, c.quack + 0.24, 0.06), during(t, c.quack + 0.28, c.quack + 0.58, 0.06), during(t, c.hop + 0.5, c.hop + 0.74, 0.06), dance * Math.max(0, Math.sin(b)));
  const dA = mix3(PK, [1.72, 0.85, 1.15], duckK); const dB: V3 = [2.0, -1.62, 2.0];
  const duckP: V3 = [mix(dA[0], dB[0], hop), mix(dA[1], dB[1], hop) + Math.sin(hop * Math.PI) * 1.0 + (hop >= 1 ? bounce * 0.3 : 0), mix(dA[2], dB[2], hop)];
  const pk = ramp(t, c.pop3 - 0.05, c.pop3 + 0.4), ps = 0.08 + 0.92 * clamp(pop(t, c.pop3 + 0.08, 0.75), 0, 1.12);
  const pizzaM = mix3(PK, [0, 2.32 + bounce * 0.12, 0.35], pk); const pizzaP: V3 = [pizzaM[0], pizzaM[1] + Math.sin(pk * Math.PI) * 0.9, pizzaM[2] + Math.sin(pk * Math.PI) * 2.4];
  const inPocket = dig + 0.001;
  const talk = mouthAt(tl, f);
  const surprise = Math.max(during(t, c.pop1, c.pop1 + 0.7), during(t, c.pop2, c.pop2 + 0.7), during(t, c.pop3, c.pop3 + 1.2), during(t, 0, 0.9, 0.05));
  const look = track<[number, number, number]>(t, [[0, [0, 0.8, 0]], [0.9, [0, 0.1, 0]], [c.dig1, [0, -0.8, 0]], [c.pop1, [0.9, 0.1, 0], 0.15], [c.throw1 - 0.8, [0, 0, 0]], [c.dig2, [0, -0.8, 0]], [c.pop2, [0.9, 0, 0], 0.15], [c.hop - 1.2, [0, 0, 0]], [c.hop, [0.9, -0.7, 0]], [c.dig3, [0, -0.8, 0]], [c.pop3, [0, 0.95, 0], 0.15], [c.dance, [0, 0, 0]], [c.wob, [0, -0.9, 0], 0.15]]);
  const push = track<number>(t, [[0, 1], [1.4, 0, 0.8], [c.dig1, 0.35, 0.8], [c.pop1, 0, 0.3], [c.dig2, 0.3, 0.6], [c.pop2, 0, 0.3], [c.dig3, 0.45, 1], [c.pop3, -0.12, 0.25], [c.ask, 0.06, 0.5], [c.wob, 0.6, 0.7]]);
  const wob = ramp(t, c.wob, c.wob + 0.15);
  const quake = deep * 0.05;
  return (
    <Stage tl={tl} audio="cepi.wav" sky="linear-gradient(#5fa9e6 0%, #a9d8f5 45%, #e9f8ff 70%)" hi="#ffd83d" ink="#4a1d86"
      cam={{pos: [sh * quake, 0.9 + push * 0.2, 19 - push * 7], at: [sh * quake, 0.75 - push * 0.25 + (push > 0.7 && t < 3 ? 0.35 : 0), 0]}}>
      <CepiWorld t={t} rain={pk} />
      <group position={[0, y - 0.15, 0]} rotation={[0, Math.sin(b / 2) * 0.28 * dance, Math.sin(b / 2) * 0.09 * dance + sh * dig * 0.02]}>
        <Cepi pose={{
          face: {open: Math.max(talk, surprise * 0.35, dance * 0.45), smile: track(t, [[0, 0.3], [2, 0.9], [c.dig1, 0.5], [c.pop1, 0.1, 0.15], [c.throw1, 0.7], [c.pop2, 0.9, 0.15], [c.dig3, 0.2], [c.pop3 + 0.3, 1.1]]), blink: Math.max(blinkAt(t) * (1 - surprise), deep * 0.75, dance * 0.3), look: [look[0], look[1]], brow: track(t, [[0, 1], [1.5, 0.3], [c.dig1, -0.4], [c.pop1, 1, 0.12], [c.pop1 + 1, -0.6], [c.throw1 + .2, -0.4], [c.pop2, 1, 0.12], [c.dig3, -0.9], [c.pop3, 1.1, 0.12]]), wide: surprise},
          l, r, stretch, pocket: Math.max(inPocket, during(t, c.pop1, c.pop1 + 0.4), during(t, c.pop3, c.pop3 + 0.5), wob * (0.6 + 0.5 * Math.sin(t * 22))) , foot: [Math.max(0, Math.sin(b)) * 0.25 * dance, Math.max(0, -Math.sin(b)) * 0.25 * dance],
        }}>
          {banana.s > 0 && banana.th < 1 && <group position={bananaP} scale={banana.s * 0.95} rotation={[0, 0.2, 0.25 + banana.th * 9]}><Banana /></group>}
          {pk > 0 && <group position={pizzaP} scale={ps} rotation={[mix(1.4, 0.42, ramp(t, c.pop3 + 0.3, c.pop3 + 0.9)), (t - c.pop3) * (dance * 0.9 + 0.1), 0]}><Pizza /></group>}
        </Cepi>
      </group>
      {duckK > 0 && <group position={duckP} scale={pop(t, c.pop2 - 0.05) * 0.95} rotation={[0, -0.25 + Math.sin(b / 2) * 0.4 * dance, Math.sin(b / 2) * 0.2 * dance]}><Duck beak={quack} /></group>}
      {dance > 0 && Array.from({length: 8}, (_, i) => { const a = i * 0.785 + t; return <Sparkle key={i} position={[Math.cos(a) * 2.6, 1.0 + Math.sin(a * 1.3) * 2.3, 1]} s={dance * (0.4 + 0.3 * Math.sin(t * 9 + i * 2))} />; })}
      {wob > 0 && Array.from({length: 7}, (_, i) => { const k = ((t - c.wob) * 1.3 + i / 7) % 1; return <Sparkle key={i} position={[Math.sin(i * 2.4) * 0.6 * (0.5 + k), -0.45 + k * 1.3, 2.0]} s={(1 - k) * 0.45 * wob} c={i % 2 ? '#ffe14d' : '#9ff3ff'} />; })}
    </Stage>
  );
};
