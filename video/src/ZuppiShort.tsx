import {useMemo} from 'react';
import * as THREE from 'three';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import data from './zuppi.json';
import {Zuppi} from './Zuppi';
import {Brush, Duck, PaperRoll, Sparkle} from './Props';
import {Stage, Timeline, mouthAt, track} from './scene';
import {V3, blinkAt, clamp, during, pop, ramp, rng} from './lib';
const tl = data as unknown as Timeline;

export const Bathroom: React.FC<{t: number}> = ({t}) => {
  const tex = useMemo(() => {
    const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d')!; g.fillStyle = '#ffe9f3'; g.fillRect(0, 0, 512, 512); const r = rng(3);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = ['#ffb3d1', '#ffbdd8', '#ffa9ca'][Math.floor(r() * 3)]; g.beginPath(); g.roundRect(i * 128 + 5, j * 128 + 5, 118, 118, 16); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.roundRect(i * 128 + 16, j * 128 + 16, 40, 12, 6); g.fill(); }
    const x = new THREE.CanvasTexture(c); x.wrapS = x.wrapT = THREE.RepeatWrapping; x.repeat.set(5, 5); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 8; return x;
  }, []);
  const bub = useMemo(() => { const r = rng(6); return Array.from({length: 16}, () => ({x: (r() - 0.5) * 7, z: -2 + r() * 4, o: r(), s: 0.1 + r() * 0.18})); }, []);
  return (
    <>
      <mesh position={[0, 2, -4]} receiveShadow><planeGeometry args={[24, 24]} /><meshStandardMaterial map={tex} roughness={0.35} /></mesh>
      <group position={[0, 2.3, -3.8]}>
        <mesh><circleGeometry args={[2.75, 64]} /><meshBasicMaterial color="#2a1f6b" /></mesh>
        <mesh castShadow><torusGeometry args={[2.75, 0.2, 20, 80]} /><meshPhysicalMaterial color="#fff" roughness={0.25} clearcoat={1} /></mesh>
        {Array.from({length: 22}, (_, i) => { const r = rng(i + 9); const a = r() * 6.28, d = Math.sqrt(r()) * 2.4; return <mesh key={i} position={[Math.cos(a) * d, Math.sin(a) * d, 0.03]}><circleGeometry args={[(0.03 + r() * 0.05) * (0.7 + 0.4 * Math.sin(t * 4 + i)), 12]} /><meshBasicMaterial color="#fff7c9" /></mesh>; })}
        <mesh position={[1.75, 1.25, 0.05]}><sphereGeometry args={[0.42, 32, 24]} /><meshStandardMaterial color="#ffb03a" roughness={0.8} /></mesh>
        <mesh position={[1.75, 1.25, 0.1]} rotation={[1.25, 0.35, 0]}><torusGeometry args={[0.65, 0.06, 10, 48]} /><meshStandardMaterial color="#fff0b8" /></mesh>
      </group>
      <mesh position={[0, -3.75, 0.2]} receiveShadow castShadow><boxGeometry args={[16, 2, 6.5]} /><meshPhysicalMaterial color="#ffffff" roughness={0.3} clearcoat={0.6} /></mesh>
      <mesh position={[0, -4.05, 3.5]}><boxGeometry args={[16, 1.9, 0.2]} /><meshStandardMaterial color="#8fd8f5" roughness={0.6} /></mesh>
      <group position={[-2.2, -2.2, 1.6]}><mesh castShadow><cylinderGeometry args={[0.42, 0.36, 0.95, 36]} /><meshPhysicalMaterial color="#ffd23f" roughness={0.25} clearcoat={1} /></mesh><mesh position={[0, 0.1, 0]}><cylinderGeometry args={[0.41, 0.4, 0.16, 36]} /><meshStandardMaterial color="#ff7a3d" /></mesh></group>
      <group position={[2.25, -2.42, 1.7]} rotation={[0, -0.6, 0]} scale={0.8}><Duck /></group>
      {bub.map((b, i) => { const k = (t * 0.12 + b.o) % 1; return <mesh key={i} position={[b.x + Math.sin(t + i) * 0.2, -2.6 + k * 9, b.z]}><sphereGeometry args={[b.s, 20, 16]} /><meshPhysicalMaterial color="#dff6ff" transparent opacity={0.4} roughness={0.02} clearcoat={1} /></mesh>; })}
    </>
  );
};

export const ZuppiShort: React.FC = () => {
  const f = useCurrentFrame(); const t = f / 30; const c = tl.cues;
  const talk = mouthAt(tl, f);
  const land = pop(t, -0.22, 0.75);
  const sing = during(t, c.mic + 1.0, c.wrong1, 0.2), comb = during(t, c.comb + 0.3, c.wrong2 - 0.1, 0.15), br = during(t, c.brush + 0.1, c.shine, 0.2), joy = during(t, c.shine, c.roll, 0.25);
  const wrong = Math.max(during(t, c.wrong1, c.wrong1 + 0.45, 0.06), during(t, c.wrong2, c.wrong2 + 0.45, 0.06));
  const right = Math.max(during(t, c.ding, c.ding + 0.5, 0.08), joy);
  const sway = Math.sin(t * 2.2 * Math.PI);
  // brush: position + z-angle + flip(y)
  const SHOW: V3 = [1.55, 0.75 + Math.sin(t * 4) * 0.05, 1.3], MIC: V3 = [0.42 + sway * sing * 0.2, -0.72, 1.75], COMB: V3 = [1.35, 1.75 + Math.sin(t * 21) * 0.28, 0.75], TH: V3 = [0.78 + Math.sin(t * 21) * 0.2, 0.36, 1.86];
  const bpos = track<V3>(t, [[0, SHOW], [c.mic, MIC, 0.3], [c.wrong1 + 0.2, SHOW], [c.comb, COMB, 0.3], [c.wrong2, SHOW], [c.brush, TH, 0.3], [c.shine, [1.55, 1.0, 1.2]]]);
  const rz = track<number>(t, [[0, -0.15], [c.mic, 0.22, 0.3], [c.wrong1 + 0.2, -0.15], [c.comb, 1.15, 0.3], [c.wrong2, -0.15], [c.brush, 1.62, 0.3], [c.shine, -0.2]]) + sing * sway * 0.12;
  const ry = track<number>(t, [[0, 0.35], [c.brush, Math.PI, 0.3], [c.shine, 0.35]]);
  const hand: V3 = [bpos[0] + Math.sin(rz) * 0.75, bpos[1] - Math.cos(rz) * 0.75, bpos[2]];
  const rollK = pop(t, c.roll, 0.5);
  const r: V3 = track<V3>(t, [[0, hand], [c.roll, [1.55, 0.2, 1.3], 0.25]]);
  const LI: V3 = [-1.45, -0.55 + Math.sin(t * 3) * 0.08, 0.7];
  const l = track<V3>(t, [[0, [-1.65, 0.8 + Math.sin(t * 16) * 0.2, 0.5]], [1.3, LI], [c.mic, [-1.6, 0.35 + sing * sway * 0.4, 0.8]], [c.wrong1, LI], [c.think, [-0.7, 0.02, 1.35]], [c.ding, [-1.55, 1.0, 0.6], 0.15], [c.brush, LI], [c.shine, [-1.65, 1.1 + Math.sin(t * 18) * 0.15, 0.4], 0.2], [c.roll, LI], [c.roll + 0.3, [-1.35, 0.1, 1.2]]]);
  const glow = wrong > 0.3 ? '#ff4d4d' : right > 0.3 ? '#5dff7a' : '#ffe14d';
  const surprise = Math.max(during(t, c.ding, c.ding + 0.5), during(t, c.roll, c.roll + 0.8), during(t, 0, 0.6, 0.05), wrong * 0.8);
  const look = track<[number, number, number]>(t, [[0, [0, 0, 0]], [1.4, [0.9, 0, 0]], [c.mic, [0.1, -0.3, 0]], [c.mic + 0.9, [0, 0.3, 0]], [c.wrong1, [0, 0.95, 0], 0.12], [c.comb, [0.5, 0.9, 0]], [c.wrong2, [0, 0.95, 0], 0.12], [c.think, [0.8, 0.5, 0]], [c.ding, [0, 0, 0], 0.12], [c.brush, [0, -0.5, 0]], [c.shine, [0, 0, 0]], [c.roll, [0.9, -0.1, 0], 0.15], [c.roll + 0.9, [0, 0, 0]]]);
  const push = track<number>(t, [[0, 0.8], [1.2, 0.05, 0.8], [c.mic, 0.35, 0.6], [c.wrong1, 0, 0.25], [c.comb, 0, 0.3], [c.think, 0.4, 0.7], [c.brush, 0.75, 0.5], [c.shine, 0.1, 0.3], [c.roll, 0.25, 0.4], [c.roll + 0.9, 0.55, 0.9]]);
  const y = (1 - land) * 4.5 + Math.sin(t * 2.6) * 0.1 + joy * Math.abs(Math.sin(t * 2.2 * Math.PI)) * 0.4 - 0.25;
  const shake = Math.sin(t * 40) * wrong * 0.1;
  const flash = wrong > 0 ? `rgba(255,40,60,${wrong * 0.28})` : right > 0 ? `rgba(110,255,140,${right * 0.12})` : 'transparent';
  return (
    <Stage tl={tl} audio="zuppi.wav" sky="#ffb3d1" hi="#7dffd9" ink="#3b1a8f" env={0.45}
      cam={{pos: [0, 1.0, 19 - push * 7], at: [0, 1.0 - push * 0.1, 0]}} over={<AbsoluteFill style={{boxShadow: `inset 0 0 260px 120px ${flash}`}} />}>
      <Bathroom t={t} />
      <group position={[shake, y, 0]} rotation={[0, joy * Math.sin(t * 7) * 0.5, sing * sway * 0.12 + Math.sin(t * 1.7) * 0.03]}>
        <Zuppi pose={{t, l, r, glow, antenna: Math.sin(t * 5) * 0.12 + comb * Math.sin(t * 21) * 0.35 + shake * 3, stretch: 1 + Math.sin(t * 4) * 0.015 + sing * Math.abs(sway) * 0.05 - wrong * 0.06 + (1 - clamp(land)) * 0.1, foam: Math.max(br, during(t, c.shine, c.shine + 0.3, 0.1)) * 0.9,
          face: {open: Math.max(talk, sing * 0.5, br * 0.55, joy * 0.5, surprise * 0.3), smile: track(t, [[0, 1], [c.wrong1, -0.5, 0.12], [c.comb, 0.9], [c.wrong2, -0.5, 0.12], [c.think, 0.1], [c.ding, 1], [c.shine, 1.15]]), blink: Math.max(blinkAt(t + 1) * (1 - surprise), sing * 0.45, br * 0.25, joy * 0.2), look: [look[0], look[1]], brow: track(t, [[0, 0.8], [c.wrong1, -1, 0.12], [c.comb, 0.5], [c.wrong2, -1, 0.12], [c.think, -0.5], [c.ding, 1.1, 0.12]]), wide: surprise}}}>
          {t < c.roll + 0.15 && <group position={bpos} rotation={[0, 0, rz]} scale={1 - ramp(t, c.roll - 0.1, c.roll + 0.1)}><group rotation={[0, ry, 0]}><Brush paste={t > c.ding && t < c.shine} /></group></group>}
          {rollK > 0 && <group position={[1.6, 0.85, 1.4]} scale={rollK * 0.95} rotation={[0.35, Math.sin(t * 3) * 0.3, -0.12]}><PaperRoll /></group>}
        </Zuppi>
        {joy > 0 && [[-0.16, 0.42], [0.2, 0.36]].map(([x, yy], i) => <Sparkle key={i} position={[x, yy, 1.75]} s={joy * (0.55 + 0.35 * Math.sin(t * 11 + i * 2))} c="#ffffff" />)}
        {joy > 0 && Array.from({length: 8}, (_, i) => { const a = i * 0.785 + t * 1.2; return <Sparkle key={i} position={[Math.cos(a) * 2.3, 0.9 + Math.sin(a) * 1.9, 0.8]} s={joy * (0.45 + 0.3 * Math.sin(t * 9 + i * 2))} />; })}
      </group>
    </Stage>
  );
};
