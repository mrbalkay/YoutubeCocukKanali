import * as THREE from 'three';
import {useMemo} from 'react';
import {AbsoluteFill, Html5Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import all from './hikayeler.json';
import ornek from './ornek.json';
import {Captions} from './Caption';
import {Cloud, Flower} from './CepiShort';
import {Bead, P} from './NewChars';
import {Mouth, Studio, V3, blinkAt, clamp, during, mix, pop, ramp, rng} from './lib';

export const GY = -1.9;                       // zemin yüksekliği
type Data = {frames: number; lines: {id: string; start: number; end: number; text: string}[]; cues: Record<string, number>; amp: Record<string, number[]>};
export const DATA = {...all, 7: ornek} as unknown as Record<string, Data>;
/** Bölümün zamanı, ipuçları ve karakter başına ağız açıklığı */
export const useEp = (n: number) => {
  const f = useCurrentFrame(), d = DATA[n]; const a = (k: string, i: number) => d.amp[k]?.[clamp(i, 0, d.frames - 1)] ?? 0;
  return {t: f / 30, c: d.cues, talk: (k: string) => clamp(((a(k, f - 1) + 2 * a(k, f) + a(k, f + 1)) / 4) * 1.25), d};
};
export type Ep = ReturnType<typeof useEp>;

const archShape = (w: number, h: number) => { const s = new THREE.Shape(); s.moveTo(-w, 0); s.lineTo(-w, h - w); s.absarc(0, h - w, w, Math.PI, 0, true); s.lineTo(w, 0); s.lineTo(-w, 0); return s; };
const W = 1.45, H = 6.0;
const bev = {bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 4, curveSegments: 40};
const slabGeo = (() => { const s = archShape(W - 0.06, H - 0.06); const h = new THREE.Path(); h.moveTo(-0.56, 0.12); h.lineTo(-0.56, 0.72); h.absarc(0, 0.72, 0.56, Math.PI, 0, true); h.lineTo(0.56, 0.12); h.lineTo(-0.56, 0.12); s.holes.push(h); return new THREE.ExtrudeGeometry(s, {depth: 0.18, ...bev}); })();
const flapGeo = new THREE.ExtrudeGeometry(archShape(0.5, 1.06), {depth: 0.06, ...bev, bevelSize: 0.02, bevelThickness: 0.02});
const frameGeo = (() => { const s = archShape(W + 0.42, H + 0.42); s.holes.push(archShape(W + 0.02, H + 0.02)); return new THREE.ExtrudeGeometry(s, {depth: 0.5, ...bev, bevelSize: 0.09, bevelThickness: 0.09}); })();
const glowGeo = new THREE.ShapeGeometry(archShape(W + 0.1, H + 0.1), 40);
export type KapiPose = {t: number; open: number; talk: number; hatch: number; shake?: number; blink?: number; look?: [number, number]; brow?: number; smile?: number; wide?: number; color?: string; frame?: string; glow?: [string, string]; stripes?: boolean; puff?: number};
/** Kanalın sunucusu: konuşan kapı */
export const Kapi: React.FC<{k: KapiPose; clue?: React.ReactNode}> = ({k, clue}) => {
  const {t, open, talk, hatch, shake = 0, look = [0, 0], brow = 0.3, smile = 1, wide = 0, color = '#ff5a5f', frame = '#ffd23f', glow = ['#ffc93d', '#fff3b8'], stripes, puff = 0} = k;
  const p: P = {t, open: talk, blink: k.blink ?? blinkAt(t + 1.3), look, wide}; const sq = 1 + talk * 0.018 + Math.sin(t * 3) * 0.004 + puff * 0.03;
  const slab = (<>
    <mesh geometry={slabGeo} castShadow receiveShadow><meshPhysicalMaterial color={color} roughness={0.45} clearcoat={0.35} /></mesh>
    {stripes && ['#ff9d3b', '#ffe04a', '#5fd67a', '#4fb6ff', '#a77bff'].map((c, i) => <mesh key={c} position={[0, 1.65 + i * 0.5, 0.245]}><planeGeometry args={[2.74, 0.5]} /><meshStandardMaterial color={c} roughness={0.5} /></mesh>)}
    {!stripes && [-1, 1].map((s) => <mesh key={s} position={[s * 0.62, 2.35, 0.245]}><planeGeometry args={[0.85, 1.35]} /><meshStandardMaterial color="#000" transparent opacity={0.09} /></mesh>)}
    {[-1, 1].map((s) => <group key={s}><Bead position={[s * 0.52, 4.95, 0.3]} r={0.29} p={p} />
      <mesh position={[s * 0.54, 5.42 + brow * 0.08, 0.3]} rotation={[0, 0, Math.PI / 2 - s * (0.2 - brow * 0.3)]}><capsuleGeometry args={[0.05, 0.3, 8, 12]} /><meshStandardMaterial color={frame} roughness={0.4} /></mesh>
      <mesh position={[s * 0.98, 4.5, 0.24]} scale={[1.2, 0.8, 0.25]}><sphereGeometry args={[0.2, 20, 16]} /><meshStandardMaterial color="#ffb0b8" roughness={0.9} /></mesh></group>)}
    <mesh castShadow position={[0, 4.58, 0.42]}><sphereGeometry args={[0.2, 28, 20]} /><meshPhysicalMaterial color="#ffd23f" metalness={0.3} roughness={0.2} clearcoat={1} /></mesh>
    <Mouth position={[0, 4.25, 0.26]} w={0.5} teeth="row" face={{open: talk, smile, blink: 0, look: [0, 0], brow: 0, wide: 0}} />
  </>);
  return (
    <group position={[Math.sin(t * 60) * 0.05 * shake, GY, -1.7]} scale={[1 / Math.sqrt(sq), sq, 1]}>
      <mesh geometry={frameGeo} castShadow receiveShadow position={[0, 0, -0.25]}><meshPhysicalMaterial color={frame} roughness={0.4} clearcoat={0.4} /></mesh>
      <mesh geometry={glowGeo} position={[0, 0, -0.2]}><meshBasicMaterial color={glow[0]} /></mesh>
      <mesh geometry={glowGeo} position={[0, 0, -0.19]} scale={[0.62, 0.72, 1]}><meshBasicMaterial color={glow[1]} /></mesh>
      <mesh position={[0, 0.06, 0.5]} receiveShadow castShadow><boxGeometry args={[3.6, 0.14, 1.1]} /><meshStandardMaterial color="#c98a4b" roughness={0.9} /></mesh>
      <mesh position={[0, 0.62, -0.15]} visible={open < 0.05}><planeGeometry args={[1.2, 1.3]} /><meshBasicMaterial color="#2a1440" /></mesh>
      <group position={[-W, 0, 0]} rotation={[0, -open * 1.95, 0]}><group position={[W, 0, 0]}>{slab}
        <group position={[0, 1.2, 0.1]} rotation={[-hatch * 1.25, 0, 0]}><mesh geometry={flapGeo} position={[0, -1.08, 0]} castShadow><meshStandardMaterial color={frame} roughness={0.5} /></mesh></group></group></group>
      {clue && open < 0.02 && hatch > 0.02 && <group position={[0, 0.5, 0.15]} scale={1.3}>{clue}</group>}
    </group>
  );
};

export type Pal = {ground: string; hill1: string; hill2: string; cloud: string; f: [string, string, string]};
export const DAY: Pal = {ground: '#7bd45c', hill1: '#57c271', hill2: '#45b076', cloud: '#ffffff', f: ['#ff7fb0', '#ffffff', '#c58cff']};
export const NIGHT: Pal = {ground: '#3a5fa8', hill1: '#33529a', hill2: '#2c4488', cloud: '#7f8fd0', f: ['#9d8cff', '#b9c6ff', '#c58cff']};
export const Dunya: React.FC<{t: number; pal: Pal; night?: boolean; wind?: number; acik?: boolean}> = ({t, pal, night, wind = 0, acik}) => {
  const stars = useMemo(() => { const r = rng(12); return Array.from({length: 46}, () => ({p: [(r() - 0.5) * 17, 1 + r() * 11, -15] as V3, s: 0.04 + r() * 0.07, o: r() * 6})); }, []);
  return <>
    <mesh position={[0, GY - 60, -1]} receiveShadow><sphereGeometry args={[60, 160, 120]} /><meshStandardMaterial color={pal.ground} roughness={1} /></mesh>
    <mesh position={[-8, -10.6, -13]}><sphereGeometry args={[10.6, 48, 32]} /><meshStandardMaterial color={pal.hill1} roughness={1} /></mesh>
    <mesh position={[8.5, -10.4, -15]}><sphereGeometry args={[11.2, 48, 32]} /><meshStandardMaterial color={pal.hill2} roughness={1} /></mesh>
    {!acik && ([[-2.5, 1.4, 0], [2.6, 0.2, 1], [-2.75, -1, 2], [2.35, 3.0, 0], [-1.9, 3.6, 1]] as const).map(([x, z, c], i) => <group key={i} position={[x, GY - 0.05, z]} rotation={[0, 0, -wind * 0.7]}><Flower p={[0, 0, 0]} c={pal.f[c]} t={t * (1 + wind)} /></group>)}
    <Cloud p={[-3.6 + t * 0.05, 7.6, -9]} s={1.1} c={pal.cloud} /><Cloud p={[3.9 + t * 0.04, 8.6, -11]} s={1.4} c={pal.cloud} />
    {night && <>{stars.map((s, i) => <mesh key={i} position={s.p}><sphereGeometry args={[s.s * (0.75 + 0.35 * Math.sin(t * 3 + s.o)), 10, 8]} /><meshBasicMaterial color="#fff6c9" /></mesh>)}
      <group position={[4.0, 5.4, -14]}><mesh><sphereGeometry args={[1.25, 40, 30]} /><meshBasicMaterial color="#fff0b8" /></mesh>{([[-0.4, 0.3, 0.22], [0.35, -0.35, 0.3], [0.3, 0.5, 0.14]] as const).map(([x, y, r]) => <mesh key={x} position={[x, y, 1.15]} scale={[1, 1, 0.2]}><sphereGeometry args={[r, 20, 14]} /><meshBasicMaterial color="#f3dc93" /></mesh>)}</group></>}
  </>;
};
/** Ayak tabanından yere basan taşıyıcı; kapıdan zıplayarak giriş */
export const Gir: React.FC<{e: Ep; base: number; s: number; p?: V3; rot?: V3; from?: V3; children: React.ReactNode}> = ({e, base, s, p = [0, 0, 1], rot, from = [0, 0, -2.7], children}) => {
  const a = e.c.open + 0.25, k = ramp(e.t, a, a + 0.75); if (e.t < a - 0.1) return null; const S = s * mix(0.4, 1, k); const hop = Math.sin(clamp((e.t - a) / 0.75) * Math.PI) * 0.9;
  const land = e.t > a + 0.75 ? Math.exp(-(e.t - a - 0.75) * 7) * Math.sin((e.t - a - 0.75) * 24) * 0.1 : 0;
  return <group position={[mix(from[0], p[0], k), GY + mix(from[1], p[1], k) + hop, mix(from[2], p[2], k)]} scale={[S * (1 + land * 0.6), S * (1 - land), S]} rotation={rot}><group position={[0, base, 0]}>{children}</group></group>;
};
const Cam: React.FC<{pos: V3; at: V3}> = ({pos, at}) => { const cam = useThree((s) => s.camera); cam.position.set(...pos); cam.lookAt(...at); cam.updateMatrixWorld(); return null; };

export const Sahne: React.FC<{n: number; e: Ep; sky: string; push?: number; aim?: number; quake?: number; night?: boolean; ink?: string; children: React.ReactNode}> = ({n, e, sky, push = 0, aim = 0, quake = 0, night, ink = '#3b1a5f', children}) => {
  const {width, height} = useVideoConfig(); const {t, c} = e; const q = Math.sin(t * 55) * quake;
  const intro = 1 - ramp(t, c.open - 0.1, c.open + 0.5);
  return (
    <AbsoluteFill style={{background: sky}}>
      <ThreeCanvas width={width} height={height} camera={{fov: 30, position: [0, 1.4, 20], near: 1, far: 140}} shadows="soft" gl={{antialias: true, toneMapping: THREE.NeutralToneMapping}}>
        <Cam pos={[q, 1.5, 20 - push * 6 - intro * 1.6]} at={[q, 1.35 + aim, 0]} />
        <Studio intensity={night ? 0.38 : 0.5} /><ambientLight intensity={night ? 0.5 : 0.55} color={night ? '#c3ccff' : '#fff'} />
        <directionalLight position={[4, 9, 9]} intensity={night ? 1.35 : 1.9} color={night ? '#dfe4ff' : '#fff'} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0006} shadow-normalBias={0.03}><orthographicCamera attach="shadow-camera" args={[-7, 7, 8, -7, 1, 40]} /></directionalLight>
        <directionalLight position={[-6, 4, -5]} intensity={1.4} color="#a9cdff" />
        {children}
      </ThreeCanvas>
      {t > c.end && <div style={{position: 'absolute', bottom: 330, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}><div style={{background: '#fff', border: '14px solid #ff5a5f', color: '#ff5a5f', fontFamily: '"Baloo 2"', fontWeight: 800, fontSize: 88, lineHeight: 0.95, textAlign: 'center', padding: '34px 56px 20px', borderRadius: 70, rotate: '-3deg', scale: String(pop(t, c.end + 0.1, 0.5))}}>Tık Tık<br /><span style={{color: '#3b1a5f'}}>Kim Geldi?</span></div></div>}
      <Captions lines={e.d.lines} t={t} hi="#ffd83d" ink={ink} />
      <Html5Audio src={staticFile(`h${n}.wav`)} />
    </AbsoluteFill>
  );
};
/** Her bölümde aynı: tıklama, ipucu, açılma, kapanma, konuşma */
export const kapiBase = (e: Ep): KapiPose => {
  const {t, c} = e; const knock = Math.max(during(t, 0.1, 0.7, 0.05), t > c.end + 0.1 ? during(t, c.end + 0.1, c.end + 0.7, 0.05) : 0);
  const cl = clamp((t - c.shut) / 0.3); const open = pop(t, c.open, 0.6) * (1 - cl * cl);
  return {t, open, talk: e.talk('k'), hatch: during(t, 0.35, c.open, 0.2) * (0.8 + 0.2 * Math.sin(t * 9)), shake: knock, look: [Math.sin(t * 1.1) * 0.3, t > c.shut ? -0.7 : -0.5], brow: 0.3 + knock * 0.8, wide: knock * 0.8, smile: 1 - knock * 0.6};
};
