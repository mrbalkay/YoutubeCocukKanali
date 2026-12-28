import * as THREE from 'three';
import {useMemo} from 'react';
import {AbsoluteFill, Html5Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import json from './dogum.json';
import {Captions} from './Caption';
import {Cloud, Flower} from './CepiShort';
import {DAY, Dunya, GY, Kapi, Pal} from './Kapi';
import {Bidi, Cherry, Cilek, Cookie, Gumbur, Hapsu, Horul, P, Vidi} from './NewChars';
import {Cepi} from './Cepi';
import {Duck, Banana, Sparkle} from './Props';
import {track} from './scene';
import {FurLod, Studio, V3, blinkAt, clamp, during, mix, mix3, pop, ramp, rng, smooth} from './lib';

export const DOGUM = json as unknown as {frames: number; lines: {id: string; start: number; end: number; text: string}[]; cues: Record<string, number>; amp: Record<string, number[]>};
const c = DOGUM.cues;
const talkAt = (k: string, f: number) => { const a = (i: number) => DOGUM.amp[k]?.[clamp(i, 0, DOGUM.frames - 1)] ?? 0; return clamp(((a(f - 1) + 2 * a(f) + a(f + 1)) / 4) * 1.25); };
const decay = (t: number, a: number, k = 5) => (t > a ? Math.exp(-(t - a) * k) : 0);
/** Zıplayarak yer değiştirme: [an, hedef, süre, zıplama sayısı] */
const yol = (t: number, keys: [number, V3, number?, number?][]): V3 => {
  let p = keys[0][1], h = 0;
  for (const [a, q, d = 1, n = 2] of keys.slice(1)) { if (t <= a) break; const k = clamp((t - a) / d); p = mix3(p, q, smooth(k)); h = k < 1 ? Math.abs(Math.sin(k * Math.PI * n)) * 0.55 : 0; }
  return [p[0], p[1] + h, p[2]];
};
const SLOT = {c: [-3.2, 0, 0.7], h: [-5.9, 0, 0.1], e: [-8.6, 0, 1.0], v: [3.0, 0, 0.7], b: [4.5, 0, 1.2], g: [6.9, 0, 0.0], o: [9.1, 0, 1.6]} as unknown as Record<string, V3>;
const MID: V3 = [0, 0, 1];

/* ---------- parti eşyaları ---------- */
const COL = ['#ff5a5f', '#ffd23f', '#4fb6ff', '#5fd67a', '#c58cff'];
const Sus: React.FC<{t: number}> = ({t}) => {
  const tri = useMemo(() => { const s = new THREE.Shape(); s.moveTo(-0.32, 0); s.lineTo(0.32, 0); s.lineTo(0, -0.7); return new THREE.ExtrudeGeometry(s, {depth: 0.04, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2}); }, []);
  const span = (x0: number, x1: number, n: number, off: number) => Array.from({length: n}, (_, i) => { const k = (i + 0.5) / n; return <mesh key={off + i} geometry={tri} position={[mix(x0, x1, k), 5.6 - Math.sin(k * Math.PI) * 1.0, -2.6]} rotation={[Math.sin(t * 2 + i) * 0.12, 0, (k - 0.5) * 0.5]}><meshStandardMaterial color={COL[(i + off) % 5]} roughness={0.7} side={THREE.DoubleSide} /></mesh>; });
  return <>{span(-11, -2.1, 11, 0)}{span(2.1, 11, 11, 20)}{[-11, 11].map((x) => <mesh key={x} position={[x, 1.8, -2.6]}><cylinderGeometry args={[0.1, 0.12, 7.6, 12]} /><meshStandardMaterial color="#fff" /></mesh>)}
    {([[-13.5, -4, 1.5], [13, -5, 1.7], [-17, -9, 2.2], [17.5, -10, 2.2]] as const).map(([x, z, s]) => <group key={x} position={[x, GY - 0.6, z]} scale={s}><mesh position={[0, 0.8, 0]}><cylinderGeometry args={[0.18, 0.25, 1.8, 12]} /><meshStandardMaterial color="#9a6a42" /></mesh><mesh position={[0, 2.3, 0]} scale={[1, 1.15, 1]}><sphereGeometry args={[1.1, 28, 20]} /><meshStandardMaterial color="#3fae5e" roughness={0.9} /></mesh></group>)}
    {([[-7.4, -2.2, 1], [-9.8, -1.6, 0], [5.6, -2.4, 2], [8.2, -1.8, 0], [-4.4, -2.0, 2], [10.6, 2.7, 1], [-11.0, 2.2, 1], [11.6, 0.6, 2], [-2.6, -1.4, 0], [2.7, -1.6, 1]] as const).map(([x, z, k]) => <group key={x} position={[x, GY - 0.12, z]}><Flower p={[0, 0, 0]} c={['#ff7fb0', '#fff', '#c58cff'][k]} t={t} /></group>)}</>;
};
const Balon: React.FC<{p: V3; col: string; s?: number; t: number; rope?: V3}> = ({p, col, s = 1, t, rope}) => {
  const a = new THREE.Vector3(...p).add(new THREE.Vector3(0, -0.62 * s, 0)), b = rope ? new THREE.Vector3(...rope) : a.clone().add(new THREE.Vector3(0, -1.6, 0)); const m = a.clone().add(b).multiplyScalar(0.5), L = a.distanceTo(b), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), a.clone().sub(b).normalize());
  return <><mesh castShadow position={p} scale={[s, s * 1.18, s]} rotation={[0, 0, Math.sin(t * 2 + p[0]) * 0.08]}><sphereGeometry args={[0.55, 32, 24]} /><meshPhysicalMaterial color={col} roughness={0.12} clearcoat={1} /></mesh>
    <mesh position={[p[0], p[1] - 0.68 * s, p[2]]}><coneGeometry args={[0.09 * s, 0.12 * s, 12]} /><meshStandardMaterial color={col} /></mesh><mesh position={m} quaternion={q}><cylinderGeometry args={[0.014, 0.014, L, 6]} /><meshBasicMaterial color="#fff" /></mesh></>;
};
const Pasta: React.FC<{t: number; mum: number[]; lit: number; wob: number; bitik: boolean}> = ({t, mum, lit, wob, bitik}) => {
  const cream = bitik ? '#a4693d' : '#fff6ec', pink = bitik ? '#8f5831' : '#ff9cc4';
  return <group>
    <mesh castShadow receiveShadow position={[0, 0.03, 0]}><cylinderGeometry args={[1.0, 1.05, 0.07, 48]} /><meshPhysicalMaterial color="#8fd6ff" roughness={0.2} clearcoat={1} /></mesh>
    <mesh castShadow receiveShadow position={[0, 0.34, 0]}><cylinderGeometry args={[0.84, 0.84, 0.56, 48]} /><meshStandardMaterial color={cream} roughness={0.7} /></mesh>
    <mesh castShadow receiveShadow position={[0, 0.84, 0]}><cylinderGeometry args={[0.56, 0.56, 0.46, 48]} /><meshStandardMaterial color={pink} roughness={0.7} /></mesh>
    {!bitik && <>{Array.from({length: 14}, (_, i) => { const a = (i / 14) * Math.PI * 2; return <mesh key={i} castShadow position={[Math.sin(a) * 0.8, 0.62, Math.cos(a) * 0.8]}><sphereGeometry args={[0.12, 14, 12]} /><meshStandardMaterial color="#ff9cc4" roughness={0.6} /></mesh>; })}
      {Array.from({length: 10}, (_, i) => { const a = (i / 10) * Math.PI * 2; return <mesh key={i} castShadow position={[Math.sin(a) * 0.52, 1.07, Math.cos(a) * 0.52]}><sphereGeometry args={[0.09, 14, 12]} /><meshStandardMaterial color="#fff6ec" roughness={0.6} /></mesh>; })}
      {Array.from({length: 7}, (_, i) => { const a = (i / 7) * Math.PI * 2 + 0.3; return <group key={i} position={[Math.sin(a) * 0.7, 0.75, Math.cos(a) * 0.7]} scale={0.55}><Cherry /></group>; })}</>}
    {mum.map((k, i) => { if (k <= 0) return null; const x = (i - 2) * 0.19, z = 0.1 - Math.abs(i - 2) * 0.05, h = (1 - k) * 0; const fl = lit * (0.85 + 0.15 * Math.sin(t * 17 + i * 2));
      return <group key={i} position={[x, 1.06 + h, z]} scale={[k, k, k]} rotation={[0, 0, wob * 0.05]}><mesh castShadow position={[0, 0.2, 0]}><cylinderGeometry args={[0.045, 0.045, 0.42, 14]} /><meshStandardMaterial color={COL[i]} roughness={0.5} /></mesh>
        {fl > 0.02 && <group position={[wob * 0.06, 0.52, 0]} rotation={[0, 0, -wob * 0.9 + Math.sin(t * 13 + i) * 0.08]} scale={[fl, fl, fl]}><mesh scale={[0.75, 1.5, 0.75]}><sphereGeometry args={[0.075, 16, 12]} /><meshBasicMaterial color="#ffb52e" /></mesh><mesh position={[0, -0.02, 0.04]} scale={[0.5, 1, 0.5]}><sphereGeometry args={[0.06, 12, 10]} /><meshBasicMaterial color="#fff6c4" /></mesh><mesh><sphereGeometry args={[0.2, 16, 12]} /><meshBasicMaterial color="#ffd76a" transparent opacity={0.25} depthWrite={false} /></mesh></group>}
        {t > c.bum && t < c.bum + 3 && [0, 1, 2].map((j) => { const u = ((t - c.bum) * 0.7 + j / 3) % 1; return <mesh key={j} position={[Math.sin(u * 6 + i) * 0.06, 0.5 + u * 0.8, 0]}><sphereGeometry args={[0.05 + u * 0.07, 10, 8]} /><meshBasicMaterial color="#e9eef5" transparent opacity={(1 - u) * 0.5} depthWrite={false} /></mesh>; })}</group>; })}
  </group>;
};
const Masa = () => <group><mesh castShadow receiveShadow position={[0, 1.0, 0]}><cylinderGeometry args={[1.35, 1.35, 0.1, 48]} /><meshStandardMaterial color="#fff" roughness={0.7} /></mesh>
  <mesh castShadow receiveShadow position={[0, 0.5, 0]}><cylinderGeometry args={[1.36, 1.5, 1.0, 40, 1, true]} /><meshStandardMaterial color="#ff8fb7" roughness={0.8} side={THREE.DoubleSide} /></mesh>
  {Array.from({length: 18}, (_, i) => { const a = (i / 18) * Math.PI * 2; return <mesh key={i} position={[Math.sin(a) * 1.43, 0.35 + (i % 2) * 0.35, Math.cos(a) * 1.43]} rotation={[0, a, 0]}><circleGeometry args={[0.13, 20]} /><meshStandardMaterial color="#fff" /></mesh>; })}</group>;
/** Yüze sıçrayan krema */
const Krema: React.FC<{t: number; p: [number, number, number, number][]}> = ({t, p}) => t < c.bum + 0.15 || t > c.dans - 0.3 ? null : <>{p.map(([x, y, z, r], i) => { const k = pop(t, c.bum + 0.15 + i * 0.07, 0.3), slide = Math.min(0.25, Math.max(0, t - c.bum - 1) * 0.03 * (1 + (i % 3))); return <group key={i} position={[x, y - slide, z]} scale={k}><mesh castShadow scale={[1.25, 1, 0.65]}><sphereGeometry args={[r, 20, 16]} /><meshStandardMaterial color="#fff8ee" roughness={0.5} /></mesh><mesh position={[r * 0.8, -r * 0.45, 0]}><sphereGeometry args={[r * 0.5, 14, 12]} /><meshStandardMaterial color={i % 2 ? '#ffd0e2' : '#fff8ee'} roughness={0.5} /></mesh></group>; })}</>;

/* ---------- kamera ---------- */
type Shot = [number, V3, V3, number?];       // başlangıç, konum, bakış, saniyede yaklaşma
const G = (k: string, slotX: number): Shot[] => [[c[k + 'kn'] - 0.35, [0, 1.6, 17], [0, 1.4, 0], 0.15], [c[k + 'clue'], [0, 0.4, 9.2], [0, -0.45, -1.7], 0.25], [c[k + 'ans'], [0, 1.6, 17], [0, 1.25, 0], 0.1], [c[k + 'git'] - 0.05, [slotX * 0.35, 1.8, 20], [slotX * 0.35, 1.3, 0], 0]];
const SHOTS: Shot[] = ([
  [0, [0, 2.6, 26], [0, 1.4, 0], 1.0], [c.q1 - 0.1, [0, 2.6, 12.5], [0, 2.2, -1.7], 0.15], [c.q3 - 0.1, [0, 1.9, 19], [0, 1.4, 0], 0.2],
  ...G('c', -3), [c.kutu - 0.05, [0, 0.8, 12.5], [0, 0.3, 1], 0.2],
  ...G('h', -6), [c.h10, [0.3, 1.2, 14], [0.3, 1.1, 0], 0.5], [c.s1 - 0.02, [0, 1.9, 17.5], [0, 1.9, 0], 0],
  ...G('v', 4), [c.v1 + 0.6, [0, 1.0, 14], [0, 0.7, 1], 0.2], [c.ucus - 0.03, [2.2, 2.2, 19.5], [2.2, 1.7, 0], 0], [c.kondu + 0.5, [2.6, 1.7, 18], [2.6, 1.0, 0], 0.2],
  ...G('g', 6), [c.kur - 0.05, [0.2, 0.9, 12], [0.2, 0.5, 1], 0.15],
  ...G('e', -3).slice(0, 3), [c.egel - 0.02, [-0.6, 1.3, 15.5], [-0.6, 0.6, 1], 0.1], [c.horul - 0.1, [1.0, 1.6, 17.5], [1.0, 0.9, 1], 0.1], [c.dig3, [-0.3, 1.2, 14.5], [-0.3, 0.5, 1], 0.05], [c.say - 0.02, [0.7, 1.4, 11.5], [0.7, 0.2, 2.5], 0.25],
  [c.uf, [0, 2.4, 24.5], [0, 1.3, 0], 0.3], [c.u1 - 0.1, [-1.6, 1.2, 13.5], [-1.6, 0.6, 1], 0], [c.u2 - 0.1, [1.6, 1.2, 13.5], [1.6, 0.6, 1], 0], [c.u3 - 0.1, [0, 1.6, 12], [0, 0.7, 2], 0.1], [c.q27, [0, 2.0, 18], [0, 1.5, 0], 0.1], [c.g13 - 0.05, [2.4, 1.4, 14.5], [2.4, 0.9, 1], 0.1], [c.h12 - 0.1, [-1.8, 1.4, 14.5], [-1.8, 0.9, 1], 0.1], [c.ah2, [-1.4, 1.5, 13], [-1.4, 1.0, 1], 0.6],
  [c.bum - 0.02, [0, 2.4, 24.5], [0, 1.4, 0], 0], [c.bak, [-5.4, 1.5, 15.5], [-5.4, 0.7, 0], 0.1], [c.uyan - 0.1, [6.9, 1.4, 14], [6.9, 0.6, 0], 0.15], [c.gul4 - 0.05, [0, 2.4, 24], [0, 1.4, 0], 0.25], [c.h13 - 0.05, [-4.6, 1.4, 14], [-4.6, 0.8, 0], 0.1], [c.q28 - 0.05, [0, 2.8, 13], [0, 2.3, -1.7], 0.1],
  [c.q40 - 0.05, [0, 2.2, 19], [0, 1.6, 0], 0.4], [c.x0kn, [2.5, 4.0, 8], [2.5, 4.2, -2.2], 0.15], [c.x0ans, [-5.9, 1.3, 13], [-5.9, 0.6, 0], 0.15], [c.x1kn, [0, 0.7, 11.5], [0, -0.3, 3.2], 0.15], [c.x1ans, [3.7, 1.2, 12.5], [3.7, 0.2, 1], 0.15], [c.x2kn, [0, 1.3, 8.8], [0, 0.55, 3.2], 0.1], [c.x2ans, [-8.4, 1.3, 13], [-8.4, 0.5, 1], 0.15],
  [c.q29 - 0.05, [0, 2.4, 24], [0, 1.4, 0], 0.2], [c.dans + 2, [-5.6, 1.6, 16.5], [-5.6, 0.9, 0], 0.1], [c.zip - 0.3, [0, 2.2, 24], [0, 1.5, 0], 0.2], [c.zip + 3, [5.7, 1.6, 16.5], [5.7, 0.9, 0], 0.1], [c.don - 0.3, [0, 3.6, 24], [0, 1.0, 0], 0.2], [c.alk - 0.3, [-5.2, 1.5, 16], [-5.2, 0.9, 0], 0.1], [c.alk + 3, [5.2, 1.5, 16], [5.2, 0.9, 0], 0.1], [c.dur, [0, 2.3, 24], [0, 1.4, 0], 0.1], [c.dursn - 0.1, [8.2, 1.4, 12], [8.2, 0.6, 1], 0.1], [c.gul7 - 0.05, [0, 2.3, 24], [0, 1.4, 0], 0.15],
  [c.aksam, [0, 2.2, 23], [0, 1.4, 0], 0.4], [c.kn - 0.3, [0, 1.8, 17], [0, 1.6, 0], 0.4], [c.iz - 0.1, [0, 0.4, 9.2], [0, -0.45, -1.7], 0.15],
] as Shot[]).sort((a, b) => a[0] - b[0]);
const Cam: React.FC<{t: number; q: number; kam?: [V3, V3]}> = ({t, q, kam}) => { const cam = useThree((s) => s.camera); if (kam) { cam.position.set(...kam[0]); cam.lookAt(...kam[1]); cam.updateMatrixWorld(); return null; } let s = SHOTS[0]; for (const x of SHOTS) if (t >= x[0]) s = x; const d = (t - s[0]) * (s[3] ?? 0); cam.position.set(s[1][0] + q, s[1][1], s[1][2] - d); cam.lookAt(s[2][0] + q, s[2][1], s[2][2]); cam.updateMatrixWorld(); return null; };

/* ---------- sahne ---------- */
const Biri: React.FC<{t: number; open: number; base: number; s: number; pos: V3; rot?: V3; children: React.ReactNode}> = ({t, open, base, s, pos, rot, children}) => {
  const a = open + 0.25, k = ramp(t, a, a + 0.75), S = s * mix(0.4, 1, k), hop = Math.sin(clamp((t - a) / 0.75) * Math.PI) * 0.9, u = t - a - 0.75, land = u > 0 ? Math.exp(-u * 7) * Math.sin(u * 24) * 0.1 : 0; const p = mix3([0, 0, -2.7], pos, k);
  return <group visible={t > a} position={[p[0], GY + p[1] + hop, p[2]]} scale={[S * (1 + land * 0.6), S * (1 - land), S]} rotation={rot}><group position={[0, base, 0]}>{children}</group></group>;
};
export const Dogum: React.FC<{sade?: number; kam?: [V3, V3]}> = ({sade, kam}) => {
  const f0 = useCurrentFrame(), f = sade ?? f0, t = f / 30; const {width, height} = useVideoConfig(); const T = (k: string) => talkAt(k, f);
  const D = c.dans, frz = t > c.dur && t < c.dev, dn = (t > D && t < c.dur) || (t > c.dev && t < c.bit) ? 1 : 0;
  const dt = t < c.dur ? t - D : t < c.dev ? c.dur - D : t - c.dev; const beat = dt * 2; const on = dn || frz ? 1 : 0;
  const zip = during(t, c.zip, c.zip + 5, 0.2) || (t > c.dev ? during(t, c.dev, c.dev + 4, 0.1) : 0), don = during(t, c.don, c.don + 5, 0.2), alk = Math.max(during(t, c.alk, c.dur, 0.2), during(t, c.dev + 4, c.bit, 0.2)); const cl = Math.abs(Math.sin(beat * Math.PI));
  const bildi = [0, 1, 0, 2, 2, 0, 3, 0], sevinc = (i: number) => { const n = bildi[i] - 1; if (n < 0) return 0; const a = c[`x${n}ans`]; return t > a && t < a + 1.8 ? Math.abs(Math.sin((t - a) * 6)) * 0.55 : 0; };
  const B = (i: number): {y: number; r: V3} => ({y: sevinc(i) + on * (Math.abs(Math.sin((beat * Math.PI) / (zip > 0.5 ? 1 : 1) + i * 0.0)) * (0.22 + zip * 0.75)), r: [0, on * don * (t - c.don) * Math.PI * 1.2 + (on ? Math.sin(beat * Math.PI * 0.5 + i) * 0.2 * (1 - don) : 0), on * Math.sin(beat * Math.PI + i * 0.6) * 0.1]});
  const el = (rest: V3, s: number, w: number, fr: number): V3 => { if (!on) return rest; const up: V3 = [s * w, 0.75 + Math.sin(beat * Math.PI + s) * 0.3, 0.5], ck: V3 = [s * mix(0.62, 0.14, 1 - cl), 0.1, fr]; return mix3(up, ck, alk); };
  const gulme = Math.max(...['gul1', 'gul2', 'gul4', 'gul7'].map((k) => during(t, c[k], c[k + 'e'] + 0.4, 0.15))), sok = during(t, c.bum + 0.1, c.uyan + 0.2, 0.1), tel = during(t, c.c14, c.bum, 0.1);
  const lookCake = during(t, c.uf, c.bum), end = t > c.aksam ? 1 : 0, saskin = during(t, c.kn, c.son + 9);
  const P0 = (k: string, i: number, x: Partial<P> = {}): P => ({t: t + i * 0.7, open: Math.max(T(k), gulme * (0.35 + 0.25 * Math.sin(t * 18 + i)), frz ? 0.25 : on * 0.35 * cl, tel * 0.6, sok * 0.35), blink: frz ? 0 : Math.max(blinkAt(t + i * 0.83) * (1 - sok), sok > 0.5 && t > c.bak && Math.sin(t * 9 + i) > 0.75 ? 1 : 0, on && Math.sin(dt * 1.6 + i * 2) > 0.8 ? 1 : 0), look: [0, 0], wide: Math.max(sok, tel * 0.7, saskin * 0.5, frz ? 0.7 : 0), brow: Math.max(sok, tel, saskin * 0.7), smile: 1 - Math.max(sok, tel) * 1.3, ...x});
  const gz = (sx: number): [number, number] => lookCake ? [-sx * 0.8, -0.4] : saskin ? [-sx * 0.8, 0.1] : [0, 0]; // pastaya / kapıya bak
  /* kapı */
  const ipucu = t >= c.eclue && t < c.eans; // muz ipucunun önünü pasta kapatmasın
  const opens = ['c', 'h', 'v', 'g', 'e'].map((k) => c[k + 'open']); const open = Math.max(...opens.map((a) => pop(t, a, 0.6) * (1 - clamp((t - a - 1.3) / 0.3) ** 2)));
  const kns = ['c', 'h', 'v', 'g', 'e'].map((k) => c[k + 'kn']).concat(c.kn); const knock = Math.max(...kns.map((a) => during(t, a - 0.02, a + 0.6, 0.05))) * (t > c.gkn - 0.1 && t < c.gkn + 1 ? 2 : 1);
  const hatch = Math.max(...['c', 'h', 'v', 'g', 'e'].map((k) => during(t, c[k + 'kn'] + 0.3, c[k + 'open'], 0.2)), ramp(t, c.iz - 0.2, c.iz + 0.2)) * (0.85 + 0.15 * Math.sin(t * 9));
  const which = ['c', 'h', 'v', 'g', 'e'].find((k) => t < c[k + 'open'] + 0.1); const q = Math.sin(t * 58) * 0.12 * Math.max(decay(t, c.s1, 4), decay(t, c.bum, 3) * 1.8, t > c.gkn && t < c.gkn + 0.8 ? 0.5 : 0);
  /* konumlar */
  const pc = yol(t, [[0, MID], [c.cgit, SLOT.c, 1.0], [c.u1 - 0.5, [-1.9, 0, 2.2], 0.4, 1], [c.u1 + 0.75, SLOT.c, 0.6]]);
  const ph = yol(t, [[0, MID], [c.hgit, SLOT.h, 1.3, 3], [c.h12, [-2.4, 0, 2.3], 0.8], [c.bum + 0.3, SLOT.h, 0.9, 2]]);
  const cek = during(t, c.cek, c.ucus, 0.15) * Math.sin((t - c.cek) * 5.6) * 0.75;
  const pv = yol(t, [[0, [-1.35, 0, 1.2]], [c.vgit, SLOT.v, 1.2, 3], [c.u2 - 0.5, [1.7, 0, 2.2], 0.4, 1], [c.u2 + 0.75, SLOT.v, 0.6]]), pb = yol(t, [[0, [1.35, 0, 1.4]], [c.vgit + 0.1, SLOT.b, 1.2, 3], [c.u3 - 0.5, [2.2, 0, 2.6], 0.4, 1], [c.u3 + 0.75, SLOT.b, 0.6]]);
  const pg = yol(t, [[0, MID], [c.ggit, SLOT.g, 1.4, 3], [c.g13 - 0.4, [2.6, 0, 1.9], 0.7, 2], [c.h12 - 0.1, SLOT.g, 0.8, 2]]);
  const pe = yol(t, [[0, MID], [c.egel - 0.1, [-1.9, 0, 1.6], 0.6, 1], [c.uf - 0.02, SLOT.e, 0.01, 0]]);
  const po = yol(t, [[0, [3.6, 0, 2.4]], [c.uf - 0.02, SLOT.o, 0.01, 0]]);
  const mz: V3 = t < c.ggit ? [6.0, 0, 1.2] : t < c.uf ? mix3([6.0, 0, 1.2], [1.0, 0, 3.0], ramp(t, c.ggit, c.ggit + 0.9)) : [0, 0, 3.2];
  /* pasta: ikili taşır, uçar, masaya konar */
  const held: V3 = [cek * 0.9, 1.15 + Math.abs(cek) * 0.12, 1.9], fly = clamp((t - c.ucus) / 1.6), land: V3 = [6.0, 1.05, 1.2]; const ck: V3 = fly <= 0 ? held : fly < 1 ? [mix(held[0], land[0], fly), mix(held[1], land[1], fly) + Math.sin(fly * Math.PI) * 4.2, mix(held[2], land[2], fly)] : [mz[0], 1.05, mz[2]];
  const cs = 1.15 * (1 + (t > c.kondu ? Math.exp(-(t - c.kondu) * 5) * Math.sin((t - c.kondu) * 20) * 0.18 : 0)); const bitik = t > c.bum + 0.05;
  const mum = [0, 1, 2, 3, 4].map((i) => clamp((t - c[`m${i}`] - 0.0) / 0.12)); const us = ['u1', 'u2', 'u3', 'u4'].map((k, i) => during(t, c[k], c[k] + (i === 3 ? 1.3 : 0.7), 0.12)); const wob = (us[0] - us[1] - us[2] * 0.9 - us[3] * 1.3); const lit = ramp(t, c.yak, c.yak + 0.3) * (1 - Math.max(us[0], us[1], us[2], us[3]) * 0.75) * (bitik ? 0 : 1);
  /* renk */
  const pal: Pal = end ? {ground: '#7cc06a', hill1: '#c97fa8', hill2: '#a66fb5', cloud: '#ffd9c9', f: DAY.f} : DAY;
  const sky = end ? 'linear-gradient(#5b4bb5 0%,#d77fb8 45%,#ffc08a 75%)' : 'linear-gradient(#58b2f2 0%,#bfe8ff 60%,#fff4d8 80%)';
  const rest = (s: number, w: number, y = -0.5): V3 => [s * w, y + Math.sin(t * 3 + s) * 0.05, 0.7]; const wave = (a: string, w: number): V3 | null => (t > c[a] && t < c[a + 'e'] + 0.1 ? [w, 0.7 + Math.sin(t * 15) * 0.2, 0.5] : null);
  /* Çilek kutu */
  const kutu = clamp(pop(t, c.kutu, 0.5), 0, 1) * (1 - ramp(t, c.gul1, c.gul1 + 0.3));
  /* Hapşu hapşırıkları */
  const ah = Math.max(t < c.s1 ? ramp(t, c.ah, c.s1) : 0, t > c.ah2 && t < c.bum ? ramp(t, c.ah2, c.bum) : 0), kick = Math.max(decay(t, c.s1), decay(t, c.bum)), itch = during(t, c.h10, c.ah + 0.3); const th = t > c.h9 - 0.5;
  const bal = (i: number): {p: V3; col: string; s: number} => { const wh = t < c.s1 + 0.1 + i * 0.08, nm = [0, 1, 2].map((k) => during(t, c[`r${k}`] - 0.05, c[`r${k}`] + 0.55, 0.12)); const tied = ramp(t, c.hgit, c.hgit + 1.2);
    const p: V3 = mix3([ph[0] + 1.35 + (i - 1) * 0.95, 2.15 + (i === 1 ? 0.45 : 0) + Math.sin(t * 2 + i) * 0.08, ph[2] + 0.1], [2.55 + (i - 1) * 0.75, 4.6 + (i === 1 ? 0.5 : 0) + Math.sin(t * 2 + i) * 0.08, -2.2], tied); return {p, col: wh ? '#f7f7fb' : ['#ff4d55', '#ffd02e', '#3fa9ff'][i], s: 1 + nm[i] * 0.4 + decay(t, c.s1 + 0.1 + i * 0.08, 5) * 0.4}; };
  const hor = pop(t, c.horul, 0.5), oup = Math.max(ramp(t, c.uyan, c.uyan + 0.2) * (1 - ramp(t, c.aksam, c.aksam + 0.1)), 0) * (frz ? 0 : 1); const br = Math.max(0, Math.sin(t * 3.7)) * (1 - oup), nod = (1 - oup) * (0.55 + 0.25 * Math.sin(t * 1.85));
  const oj = t > c.horul && t < c.horul + 0.7 ? Math.sin(((t - c.horul) / 0.7) * Math.PI) * 1.8 : 0; const hx = ramp(t, c.horul, c.horul + 0.7);
  const dig = Math.max(...[1, 2, 3].map((n) => during(t, c[`dig${n}`], n === 1 ? c.pop1 : n === 2 ? c.horul : c.e9, 0.12))), sh = Math.sin(t * 38); const say = during(t, c.say, c.yak, 0.15);
  const korku = during(t, c.kork, c.h12, 0.15), gutan = during(t, c.q18, c.gul2, 0.2);
  const near = SHOTS.reduce((a, s) => (t >= s[0] ? s : a), SHOTS[0]); const tight = !kam && near[1][2] < 11 && !(t > c.x0kn && t < c.dans);           // çok yakın planda arkadakileri çizme
  return (
    <AbsoluteFill style={{background: sky}}>
      <ThreeCanvas width={width} height={height} camera={{fov: 30, position: [0, 1.4, 20], near: 1, far: 140}} shadows="soft" gl={{antialias: true, toneMapping: THREE.NeutralToneMapping}}>
        <Cam t={t} q={q} kam={kam} /><Studio intensity={0.5} /><ambientLight intensity={0.55} color={end ? '#ffe0d0' : '#fff'} />
        <directionalLight position={[4, 11, 10]} intensity={end ? 1.6 : 1.9} color={end ? '#ffd9b0' : '#fff'} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0006} shadow-normalBias={0.03}><orthographicCamera attach="shadow-camera" args={[-12, 12, 8, -7, 1, 44]} /></directionalLight>
        <directionalLight position={[-6, 4, -5]} intensity={1.4} color="#a9cdff" />
        <FurLod.Provider value={0.5}>
        <Dunya acik t={t} pal={pal} wind={decay(t, c.bum, 2)} /><Sus t={t} /><Cloud p={[-11 + t * 0.03, 6.4, -14]} s={1.3} c={pal.cloud} /><Cloud p={[11.5 + t * 0.03, 7.2, -14]} s={1.5} c={pal.cloud} />
        <Kapi k={{t, open, talk: Math.max(T('k'), on && !frz ? cl * 0.35 : 0, sok * 0.3), hatch, shake: Math.min(1.4, knock), look: [Math.sin(t * 1.1) * 0.3, t < c.ckn || (t > c.q28 && t < c.q29) ? 0 : -0.6], brow: 0.3 + Math.min(1, knock) * 0.8 + sok * 0.6, wide: Math.min(1, knock) * 0.8 + sok * 0.7, smile: 1 - Math.min(1, knock) * 0.6 - sok * 1.2, blink: frz ? 0 : undefined, puff: on && !frz ? Math.sin(beat * Math.PI) * 1.2 : 0}}
          clue={<group position={[0, -0.08, 0.32 + Math.sin(t * 6) * 0.05]}>
            {which === 'c' && <><mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.2, 0.17, 14, 28]} /><meshStandardMaterial color="#fffaf2" /></mesh><mesh position={[0, 0.17, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.12, 0.13, 14, 28]} /><meshStandardMaterial color="#fffaf2" /></mesh><group position={[0, 0.42, 0]}><Cherry /></group></>}
            {which === 'h' && <group rotation={[0, 0, Math.sin(t * 7) * 0.25]}><mesh rotation={[Math.PI / 2 - 0.2, 0, 0]}><cylinderGeometry args={[0.25, 0.3, 1.3, 28]} /><meshStandardMaterial color="#7cc4f5" roughness={0.6} /></mesh><group position={[0, 0.13, 0.66]} rotation={[-0.2, 0, 0]}><mesh><circleGeometry args={[0.24, 28]} /><meshStandardMaterial color="#ff9fc0" /></mesh>{[-1, 1].map((s) => <mesh key={s} position={[s * 0.09, 0, 0.01]}><circleGeometry args={[0.06, 16]} /><meshBasicMaterial color="#7a2f56" /></mesh>)}</group></group>}
            {which === 'v' && [['#ffd23a', -0.22], ['#5fd08a', 0.24]].map(([col, x], i) => <group key={i} position={[Number(x), i ? -0.1 : 0.06, 0]} rotation={[0, 0, Math.sin(t * 9 + i * 2) * 0.15]}><mesh><sphereGeometry args={[0.25, 24, 18]} /><meshStandardMaterial color={String(col)} /></mesh><mesh position={[0, 0, 0.3]} scale={[1, 0.5, 1.2]}><sphereGeometry args={[0.15, 18, 14]} /><meshStandardMaterial color="#ff9a2e" /></mesh></group>)}
            {which === 'g' && <group position={[0, -0.15, 0]}><mesh scale={[1.1, 0.65, 1.4]}><sphereGeometry args={[0.36, 24, 18]} /><meshStandardMaterial color="#ffd9b8" roughness={0.7} /></mesh>{[-0.25, -0.08, 0.09, 0.26].map((x) => <mesh key={x} position={[x, 0.05, 0.47 - Math.abs(x) * 0.3]}><sphereGeometry args={[0.1, 14, 12]} /><meshStandardMaterial color="#ffd9b8" roughness={0.7} /></mesh>)}</group>}
            {which === 'e' && <group rotation={[0, 0, Math.sin(t * 9) * 0.3]} scale={0.62}><Banana /></group>}
            {!which && <group position={[Math.sin(t * 4) * 0.12, -0.32 + ramp(t, c.iz, c.iz + 0.4) * 0.12, ramp(t, c.iz, c.iz + 0.4) * 0.45]} scale={1.25} rotation={[0.75, 0, Math.sin(t * 6) * 0.3]}><mesh><cylinderGeometry args={[0.05, 0.05, 0.4, 12]} /><meshStandardMaterial color="#25d9b8" /></mesh><mesh position={[0, 0.28, 0]}><sphereGeometry args={[0.17, 24, 18]} /><meshStandardMaterial color="#9dff6a" emissive="#9dff6a" emissiveIntensity={0.9} /></mesh><mesh position={[0, 0.28, 0]}><sphereGeometry args={[0.28 + Math.sin(t * 7) * 0.04, 24, 18]} /><meshBasicMaterial color="#9dff6a" transparent opacity={0.3} depthWrite={false} /></mesh></group>}
          </group>} />
        {/* doğum günü şapkası */}
        {t > c.hat && <group position={[0, 4.42, -1.45]} scale={pop(t, c.hat, 0.5) * 1.15} rotation={[0, 0, -0.12 + Math.sin(t * 3) * 0.03]}><mesh castShadow position={[0, 0.6, 0]}><coneGeometry args={[0.55, 1.3, 36]} /><meshStandardMaterial color="#4fb6ff" roughness={0.5} /></mesh>{[0.15, 0.5, 0.85].map((y, i) => <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.55 * (1 - (y + 0.05) / 1.3), 0.05, 10, 36]} /><meshStandardMaterial color={['#fff', '#ffd23f', '#ff5a5f'][i]} /></mesh>)}<mesh position={[0, 1.3, 0]}><sphereGeometry args={[0.17, 18, 14]} /><meshStandardMaterial color="#ffd23f" /></mesh></group>}
        <Krema t={t} p={[[-0.55, 3.0, -1.2, 0.26], [0.75, 2.0, -1.2, 0.3], [0.2, 3.7, -1.2, 0.2]]} />
        {t > c.h9 - 0.8 && [0, 1, 2].map((i) => { const b = bal(i); return <Balon key={i} t={t} p={b.p} col={b.col} s={b.s * pop(t, c.h9 - 0.8, 0.5)} rope={t < c.hgit + 0.1 ? [ph[0] + 1.25, GY + 1.6 + ph[1], ph[2] + 0.7] : [2.0, 2.6, -1.6]} />; })}
        <group visible={!end && !ipucu} position={[mz[0], GY, mz[2]]}><Masa /></group>
        {t > c.vopen + 0.3 && !end && !ipucu && <group position={[ck[0], GY + ck[1], ck[2]]} scale={cs * ramp(t, c.vopen + 0.5, c.vopen + 1)} rotation={[fly > 0 && fly < 1 ? Math.sin(fly * Math.PI * 2) * 0.5 : 0, 0, fly > 0 && fly < 1 ? Math.sin(fly * Math.PI * 2) * 0.45 : -cek * 0.18]}><Pasta t={t} mum={mum} lit={lit} wob={wob} bitik={bitik} /></group>}
        <group visible={!tight || t > c.say - 0.1}>
        <Biri t={t} open={c.copen} base={1.49} s={0.95} pos={[pc[0], pc[1] + B(0).y, pc[2]]} rot={B(0).r}>
          <Cilek star={0} heart={during(t, c.dev, c.bit, 0.2) * 0.9} wob={0.12 + kutu * 0.05 + decay(t, c.kutu, 3) + on * cl * 0.4} hands={[el(kutu ? mix3(rest(-1, 1.55, 0.4), [-1.2, -0.6, 0.8], kutu) : wave('c9', -1.55) ?? rest(-1, 1.55, tel ? 0.9 : 0.1), -1, 1.5, 1.5), el(kutu ? mix3(rest(1, 1.55, 0.4), [1.2, -0.6, 0.8], kutu) : wave('c9', 1.55) ?? rest(1, 1.55, tel ? 0.9 : 0.1), 1, 1.5, 1.5)]} top={1 - kutu}
            p={P0('c', 1, {look: kutu ? [0, 0.2] : gz(-1), ...(us[0] ? {open: 0.35, smile: 0} : {})})} />
          {kutu > 0.02 && <group scale={[1, kutu, 1]}>{[0, 1].map((i) => <mesh key={i} rotation={[0, (i * Math.PI) / 2, 0]} position={i ? [0, 0.08, 0] : [0, 0, 0]} visible={!i}><boxGeometry args={[0.26, 2.3, 2.2]} /><meshStandardMaterial color="#ffd23f" roughness={0.4} transparent opacity={0} /></mesh>)}
            <group position={[0, 1.2, 0.1]}><mesh castShadow rotation={[Math.PI / 2, 0, 0]} scale={[1.18, 1.18, 1]}><torusGeometry args={[0.1, 0.05, 8, 20]} /><meshStandardMaterial color="#ffd23f" /></mesh>{[-1, 1].map((s) => <group key={s}><mesh castShadow position={[s * 0.42, 0.2, 0]} rotation={[0, 0, s * 0.45]} scale={[1.5, 0.95, 0.5]}><torusGeometry args={[0.23, 0.1, 14, 28]} /><meshStandardMaterial color="#ffd23f" roughness={0.4} /></mesh><mesh castShadow position={[s * 0.3, -0.12, 0.95]} rotation={[0.1, 0, s * 0.45]}><boxGeometry args={[0.17, 0.55, 0.05]} /><meshStandardMaterial color="#ffc21a" /></mesh></group>)}<mesh position={[0, 0.12, 0.08]}><sphereGeometry args={[0.18, 18, 14]} /><meshStandardMaterial color="#ffb700" /></mesh></group>
            {[-1, 1].map((s) => <mesh key={s} position={[s * 1.0, 0, 0.75]} rotation={[0, s * 0.7, 0]}><boxGeometry args={[0.2, 2.02, 0.05]} /><meshStandardMaterial color="#ffd23f" roughness={0.4} /></mesh>)}</group>}
          <Krema t={t} p={[[-0.5, 0.65, 1.1, 0.22], [0.45, -0.35, 1.12, 0.2], [0.1, 0.45, 1.15, 0.13]]} /></Biri>
        <Biri t={t} open={c.hopen} base={1.66} s={0.9} pos={[ph[0], ph[1] + B(1).y + kick * 0.2, ph[2] - kick * 0.4]} rot={[-ah * 0.16 + kick * 0.2, B(1).r[1] + (t > c.h12 && t < c.bum + 0.3 ? 0.55 : 0), B(1).r[2] + Math.sin(t * 34) * ah * 0.012]}>
          <Hapsu p={P0('h', 2, {look: ah ? [0, 0.8] : itch ? [-0.2, -0.5] : gz(-1), ...(ah ? {open: Math.max(T('h'), ah * 0.5), brow: 1} : {}), ...(kick > 0.35 ? {blink: 1} : {}), ...(t > c.bum + 0.6 && t < c.h13 ? {brow: 1, smile: 0.2} : {})})} puff={ah * (0.75 + 0.25 * Math.sin(t * 9))} flap={Math.sin(t * 4) * 0.12 - ah * 0.3 + kick * 1.1 + on * cl * 0.5}
            trunk={track(t, [[0, 0.35], [c.h10, 0, 0.3], [c.ah, 0.55, 0.6], [c.s1 - 0.05, 1, 0.1], [c.h11, 0.4, 0.4], [c.ah2, 0.4, 0.5], [c.bum - 0.05, 0.75, 0.1], [c.bum + 0.6, 0.15, 0.4], [c.dans, 0.8], [c.aksam, 0.35]])}
            hands={[el(itch ? [-0.5, 0.1, 1.35] : wave('h9', -1.35) ?? rest(-1, 1.25), -1, 1.4, 1.4), el(th && t < c.hgit ? [1.35, 0.1, 0.8] : wave('h11', 1.35) ?? rest(1, 1.25), 1, 1.4, 1.4)]} />
          <Krema t={t} p={[[-0.6, 1.55, 0.95, 0.22], [0.75, 0.5, 0.95, 0.2], [0, 1.85, 0.75, 0.2]]} /></Biri>
        {([['v', pv, 3], ['b', pb, 4]] as const).map(([k, p, i]) => { const V = k === 'v', carry = t < c.ucus, s = V ? 1 : -1, C = V ? Vidi : Bidi, a = T(k), bw = V ? us[1] : us[2];
          return <Biri key={k} t={t} open={c.vopen} base={V ? 1.44 : 1.0} s={0.98} pos={[p[0] + cek, p[1] + B(i).y + a * 0.08, p[2]]} rot={[0, B(i).r[1] + (t < c.vgit ? s * 0.35 : 0), B(i).r[2] - cek * 0.12]}>
            <C wing={[on ? 1.2 + Math.sin(beat * Math.PI * 2) * 0.5 : V || !carry ? 0.4 + a * 0.9 + (tel ? 1.6 : 0) : 1.6, on ? 1.2 + Math.sin(beat * Math.PI * 2) * 0.5 : !V || !carry ? 0.4 + a * 0.9 + (tel ? 1.6 : 0) : 1.6]} p={P0(k, i, {open: Math.max(a, gulme * 0.5, on * cl * 0.5, tel * 0.7, bw * 0.4, sok * 0.4), look: carry ? [s * 0.7, 0.2] : fly < 1 ? [0.6, 1] : gz(1)})} />
            <Krema t={t} p={V ? [[0.2, 1.05, 0.5, 0.18], [-0.3, 0.2, 0.68, 0.17]] : [[-0.35, 0.65, 0.75, 0.2], [0.5, -0.05, 0.92, 0.17]]} /></Biri>; })}
        <Biri t={t} open={c.gopen} base={1.98} s={0.82} pos={[pg[0] + Math.sin(t * 50) * 0.02 * korku, pg[1] + B(5).y * 0.8, pg[2]]} rot={[0, B(5).r[1] - (t > c.g13 && t < c.h12 ? 0.45 : 0), B(5).r[2]]}>
          <Gumbur squash={1 + Math.sin(t * 4) * 0.008 + us[3] * 0.05 - korku * 0.1 + on * cl * 0.04} hands={[-1, 1].map((s) => { let h: V3 = rest(s, 1.5, -0.3); if (t > c.g10 && t < c.g10e) h = [s * 0.75, 0.35 + Math.sin(t * 16) * s * 0.2, 1.6]; if (s > 0) h = mix3(h, [0.75, 0.3, 1.9], during(t, c.kur, c.ggit, 0.2)); if (s < 0) h = mix3(h, [-0.35, 1.75, 1.35], gutan); h = mix3(h, [s * 0.75, 0.9, 1.5], Math.max(korku, tel)); return el(h, s, 1.7, 1.75); }) as [V3, V3]}
            p={P0('g', 5, {brow: Math.max(korku, tel, sok, gutan * 0.9) || (t > c.g13 && t < c.kork ? -0.6 : -0.1), look: gutan ? [-0.7, -0.5] : korku ? [Math.sin(t * 8) * 0.8, 0] : gz(1), wide: Math.max(korku * 0.7, sok, tel * 0.6), smile: 1 - Math.max(korku, sok, tel) * 1.3 - gutan * 0.5, ...(us[3] ? {open: 0.45, smile: 0} : {})})} />
          {t > c.kur && t < c.ggit + 0.3 && <group position={[0.75, 0.75, 2.15]} scale={pop(t, c.kur, 0.4) * 1.2} rotation={[0, 0, 0.3]}><Cookie half={1} /></group>}
          <Krema t={t} p={[[-0.4, 1.65, 1.2, 0.2], [0.1, 1.2, 1.6, 0.13], [0.6, 0.0, 1.5, 0.26]]} /></Biri>
        <Biri t={t} open={c.eopen} base={1.74} s={0.84} pos={[pe[0], pe[1] + B(6).y * 0.8 + [c.pop1, c.horul].reduce((a, q) => a + (t > q && t < q + 0.4 ? Math.sin(((t - q) / 0.4) * Math.PI) * 0.35 : 0), 0), pe[2]]} rot={[0, B(6).r[1] + (say ? 0.35 : 0), B(6).r[2] + sh * dig * 0.02]}>
          <Cepi pose={{bead: true, stretch: 1 + Math.sin(t * 4.2) * 0.015 - dig * 0.04 + on * cl * 0.04, pocket: Math.max(dig, during(t, c.pop1, c.pop1 + 0.4), during(t, c.horul, c.horul + 0.6), say, Math.abs(Math.sin(t * 5)) * during(t, c.e7, c.dig1) * 0.5),
            l: el(tel ? [-1.5, 0.8, 0.8] : rest(-1, 1.55), -1, 1.55, 1.75), r: el(dig ? [0.22 + sh * 0.07, -0.3 + Math.sin(t * 17) * 0.1, 1.5] : t > c.pop1 && t < c.quack + 0.7 ? [1.55, 0.6, 1.0] : say ? [1.5, 0.7, 0.9] : t > c.e7 && t < c.dig1 ? [0.75, -0.2, 1.65] : t < c.egel + 0.3 ? [1.55, 1.1 + Math.sin(t * 18) * 0.13, 0.5] : tel ? [1.5, 0.8, 0.8] : rest(1, 1.55), 1, 1.55, 1.75),
            face: (() => { const q = P0('e', 6); return {open: Math.max(q.open, during(t, c.horul, c.e8, 0.1) * 0.5), smile: q.smile ?? 1, blink: q.blink, look: dig ? [0, -0.8] as [number, number] : say ? [0.8, 0] as [number, number] : gz(-1), brow: q.brow ?? 0.2, wide: Math.max(q.wide ?? 0, during(t, c.horul, c.e8e))}; })()}}>
            {t > c.pop1 - 0.05 && t < c.quack + 1.3 && <group position={mix3([0, -0.38, 1.55], [1.65, 0.95, 1.2], ramp(t, c.pop1 - 0.05, c.pop1 + 0.25))} scale={pop(t, c.pop1 - 0.05) * 0.95 * (1 - ramp(t, c.quack + 0.9, c.quack + 1.2))} rotation={[0, -0.3, 0]}><Duck beak={Math.max(during(t, c.quack, c.quack + 0.24, 0.06), during(t, c.quack + 0.28, c.quack + 0.58, 0.06))} /></group>}
          </Cepi><Krema t={t} p={[[-0.45, 1.15, 1.25, 0.2], [0.55, 0.15, 1.6, 0.2], [0, 0.55, 1.62, 0.11]]} /></Biri>
        </group>
        {/* uçan mumlar */}
        {[0, 1, 2, 3, 4].map((i) => { const k = clamp((t - c[`m${i}`] + 0.5) / 0.5); if (k <= 0 || k >= 1) return null; const p = mix3([-1.7, GY + 1.2, 3.1], [mz[0] + (i - 2) * 0.22, GY + 2.5, mz[2] + 0.1], k); return <mesh key={i} position={[p[0], p[1] + Math.sin(k * Math.PI) * 1.4, p[2]]} rotation={[0, 0, k * 12.56]}><cylinderGeometry args={[0.06, 0.06, 0.5, 14]} /><meshStandardMaterial color={COL[i]} /></mesh>; })}
        {/* Horul */}
        {t > c.horul && (!tight || t > c.dursn - 0.2) && <group position={[mix(-1.7, po[0], t < c.uf ? hx : 1), GY + (t < c.uf ? mix(1.0, 0, hx) + oj : 0) + B(7).y * oup, po[2]]} scale={0.84 * (t < c.uf ? mix(0.25, 1, hx) : 1)} rotation={[0, B(7).r[1] * oup, (1 - oup) * Math.sin(t * 1.85) * 0.09 + B(7).r[2] * oup]}><group position={[0, 1.8, 0]}>
          <Horul breath={br} nod={nod} p={{t, open: Math.max(T('o'), br * 0.3, oup * gulme * 0.5, on * oup * cl * 0.4), blink: oup > 0.5 ? blinkAt(t) : 1, look: oup && t < c.dans ? [-0.6, 0.2] : [0, 0], wide: decay(t, c.uyan, 1.5)}} hands={[el(t > c.ye && t < c.o6 ? [-0.3, 0.55, 1.6] : [-1.1, -0.75, 1.0], -1, 1.5, 1.5), el(t > c.ye && t < c.o6 ? [0.3, 0.55, 1.6] : [1.1, -0.75, 1.0], 1, 1.5, 1.5)]} />
          <Krema t={t} p={t < c.ye + 0.4 ? [[0.02, 1.15, 1.35, 0.2], [-0.6, 1.7, 0.8, 0.2]] : [[-0.6, 1.7, 0.8, 0.2]]} /></group></group>}
        {/* hapşırık parçacıkları */}
        <Sac t={t} a={c.s1} from={[0.9, 1.6, 2.6]} cols={['#ff5a5f', '#ffd23f', '#4fb6ff', '#5fd67a']} n={60} /><Sac t={t} a={c.bum} from={[0, 0.6, 3.4]} cols={['#fff8ee', '#ffd0e2', '#fff', '#a4693d']} n={130} big /><Sac t={t} a={c.bit} from={[0, 3, 0]} cols={COL} n={120} />
        {t > c.kondu && t < c.kondu + 1.2 && Array.from({length: 10}, (_, i) => { const k = (t - c.kondu) / 1.2; return <Sparkle key={i} position={[6 + Math.cos(i * 0.63) * k * 2.4, 0.3 + Math.sin(i * 0.63) * k * 2.4, 2.4]} s={(1 - k) * 0.9} />; })}
        {[c.dev, c.dans].map((a) => t > a && t < a + 40 && on > 0 && !frz && Array.from({length: 14}, (_, i) => { const r = rng(i + 5), x = (r() - 0.5) * 20, o = r(), k = (dt * 0.35 + o) % 1; return <mesh key={`${a}${i}`} position={[x + Math.sin(dt * 2 + i) * 0.4, 6.5 - k * 9, 2.5 - r() * 4]} rotation={[dt * 4 + i, dt * 3, i]}><boxGeometry args={[0.16, 0.24, 0.02]} /><meshStandardMaterial color={COL[i % 5]} side={THREE.DoubleSide} /></mesh>; }))}
        </FurLod.Provider>
      </ThreeCanvas>
      {!sade && <><Baslik t={t} /><Soru t={t} />
      <Captions wide lines={DOGUM.lines} t={t} hi="#ffd83d" ink="#3b1a5f" />
      <Html5Audio src={staticFile('dogum.wav')} /></>}
    </AbsoluteFill>
  );
};
const Sac: React.FC<{t: number; a: number; from: V3; cols: string[]; n: number; big?: boolean}> = ({t, a, from, cols, n, big}) => {
  const bits = useMemo(() => { const r = rng(23); return Array.from({length: n}, () => ({v: [(r() - 0.5) * (big ? 24 : 14), 1 + r() * 8, (r() - 0.35) * 5] as V3, s: (big ? 0.1 : 0.07) + r() * (big ? 0.17 : 0.12), w: r() * 9})); }, [n, big]);
  const q = t - a; if (q < 0 || q > 2.2) return null; const d = (1 - Math.exp(-q * 2.4)) / 2;
  return <>{bits.map((b, i) => <mesh key={i} position={[from[0] + b.v[0] * d, Math.max(GY + 0.05, from[1] + b.v[1] * d - q * q * 1.6), from[2] + b.v[2] * d]} rotation={[q * b.w, q * 5, b.w]} scale={big ? 1 : [1, 1, 0.3]}><sphereGeometry args={[b.s * clamp((2.2 - q) * 2), 10, 8]} /><meshStandardMaterial color={cols[i % cols.length]} roughness={0.5} /></mesh>)}</>;
};
const kutuStil: React.CSSProperties = {background: '#fff', border: '14px solid #ff5a5f', fontFamily: '"Baloo 2"', fontWeight: 800, textAlign: 'center', borderRadius: 70};
const Baslik: React.FC<{t: number}> = ({t}) => <>
  {t < c.t1 + 0.3 && <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}><div style={{...kutuStil, padding: '46px 90px 26px', rotate: '-3deg', scale: String(pop(t, 0.35, 0.6) * (1 - ramp(t, c.t1, c.t1 + 0.25)))}}><div style={{color: '#ff5a5f', fontSize: 96, lineHeight: 1}}>Tık Tık Kim Geldi?</div><div style={{color: '#3b1a5f', fontSize: 142, lineHeight: 1.05}}>Kapı’nın Doğum Günü</div></div></AbsoluteFill>}
  {t > c.son && <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', background: `rgba(40,20,80,${0.35 * ramp(t, c.son, c.son + 0.5)})`}}><div style={{...kutuStil, padding: '46px 90px 26px', rotate: '-3deg', scale: String(pop(t, c.son + 0.1, 0.6))}}><div style={{color: '#ff5a5f', fontSize: 130, lineHeight: 1}}>Tık Tık Kim Geldi?</div><div style={{color: '#3b1a5f', fontSize: 84, lineHeight: 1.15}}>Devamı yeni bölümde…</div></div></AbsoluteFill>}</>;
/** Çocukların tahmin süresi: dolan soru işareti */
const Soru: React.FC<{t: number}> = ({t}) => <>{['c', 'h', 'v', 'g', 'e', 'x0', 'x1', 'x2'].map((k) => { const a = c[k + 'wait'], b = c[k + 'ans']; if (t < a - 0.1 || t > b + 0.2) return null; const u = clamp((t - a) / (b - a));
  return <div key={k} style={{position: 'absolute', right: 150, top: 330, width: 300, height: 300, borderRadius: 999, background: `conic-gradient(#ffd23f ${u * 360}deg,#fff 0)`, scale: String(pop(t, a - 0.1, 0.4) * (1 - ramp(t, b, b + 0.18))), display: 'flex', alignItems: 'center', justifyContent: 'center'}}><div style={{width: 236, height: 236, borderRadius: 999, background: '#ff5a5f', color: '#fff', fontFamily: '"Baloo 2"', fontWeight: 800, fontSize: 200, lineHeight: '270px', textAlign: 'center', rotate: `${Math.sin(t * 8) * 9}deg`}}>?</div></div>; })}</>;
/** Video kapağı: hapşırıktan hemen önceki an */
export const Kapak: React.FC = () => <AbsoluteFill><Dogum sade={Math.round((c.bum - 0.12) * 30)} />
  <div style={{position: 'absolute', left: 20, top: 30, width: 600, textAlign: 'center', rotate: '-6deg', fontFamily: '"Baloo 2"', fontWeight: 800, color: '#fff', fontSize: 200, lineHeight: 0.95, WebkitTextStroke: '44px #3b1a5f', paintOrder: 'stroke fill'}}>HAAA…</div></AbsoluteFill>;

/** Kanal görselleri: profil resmi ve YouTube kapağı (güvenli alan: ortadaki 1546x423) */
export const Profil: React.FC = () => <Dogum sade={Math.round((c.q1 + 0.75) * 30)} kam={[[0, 2.45, 9.2], [0, 2.45, 0]]} />;
export const Banner: React.FC = () => <AbsoluteFill><Dogum sade={Math.round((c.dev + 4.3) * 30)} kam={[[0.2, 3.6, 46], [0.2, 1.35, 0]]} />
  <div style={{position: 'absolute', left: 530, top: 528, width: 620, textAlign: 'center', rotate: '-3deg', fontFamily: '"Baloo 2"', fontWeight: 800, lineHeight: 1, color: '#fff', fontSize: 140, WebkitTextStroke: '28px #3b1a5f', paintOrder: 'stroke fill'}}>Kapıgiller</div>
  <div style={{position: 'absolute', left: 1650, top: 520, fontFamily: '"Baloo 2"', fontWeight: 800, lineHeight: 1, rotate: '3deg', textAlign: 'center', background: '#fff', color: '#ff4a50', borderRadius: 40, padding: '18px 30px 6px', fontSize: 54}}>Tık Tık<br />Kim Geldi?</div></AbsoluteFill>;
