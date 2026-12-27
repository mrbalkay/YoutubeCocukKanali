import {AbsoluteFill, Html5Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {ThreeCanvas} from '@remotion/three';
import data from './tanitim.json';
import {Captions} from './Caption';
import {CepiWorld} from './CepiShort';
import {Bathroom} from './ZuppiShort';
import {Sparkle} from './Props';
import {track} from './scene';
import {Studio, V3, blinkAt, clamp, during, mix, mix3, pop, ramp, rng} from './lib';
import {Bidi, Butterfly, Cookie, Gumbur, Hapsu, P, Cilek, Vidi} from './NewChars';

const c = data.cues as Record<string, number>; const amp = data.amp as Record<string, number[]>;
const at = (k: string, f: number) => { const a = (i: number) => amp[k]?.[clamp(i, 0, data.frames - 1)] ?? 0; return clamp(((a(f - 1) + 2 * a(f) + a(f + 1)) / 4) * 1.25); };
const NAMES: [string, string, string][] = [['s1', '1 · Hapşu', '#2f7fd0'], ['s2', '2 · Çilekli Squishi', '#e0336f'], ['s3', '3 · Gümbür', '#6a35cf'], ['s4', '4 · Vıdı ile Bıdı', '#1f9a5a']];
const SKY = ['linear-gradient(#5fb4f0 0%,#c9ecff 60%,#fff4d8 75%)', '#ffb3d1', 'linear-gradient(#ff9d6e 0%,#ffd3a0 55%,#fff1cf 75%)', 'linear-gradient(#8fd3ff 0%,#dff4ff 60%,#fff 75%)'];

const S1: React.FC<{t: number; f: number}> = ({t, f}) => {
  const ah = ramp(t, c.ah, c.sneeze - 0.1), sn = clamp((t - c.sneeze) / 0.12), kick = t > c.sneeze ? Math.exp(-(t - c.sneeze) * 5) : 0;
  const puff = ah * (1 - sn) * (0.75 + 0.25 * Math.sin(t * 9)); const happy = ramp(t, c.h4 - 0.1, c.h4 + 0.2);
  const itch = during(t, c.itch, c.ah + 0.3, 0.2);
  const p: P = {t, open: Math.max(at('h', f), puff * 0.5, happy * 0.35), blink: Math.max(blinkAt(t), during(t, c.sneeze - 0.15, c.sneeze + 0.35, 0.08), puff * 0.35), look: [itch * -0.2 + happy * 0.6, itch * -0.5 + puff * 0.8 + happy * 0.8], brow: itch * 0.9 + puff, wide: happy * 0.6, smile: 1 - itch * 0.7};
  const bub = Array.from({length: 26}, (_, i) => { const r = rng(i + 3); return {d: r() * 1.7, x: (r() - 0.35) * 4, y: 1.5 + r() * 3.2, z: r() * 1.5, s: 0.14 + r() * 0.3, c: ['#ff9ccf', '#9fe0ff', '#ffe58a', '#b7ffc9'][i % 4]}; });
  return <><CepiWorld t={t} />
    <group position={[-0.2, -0.25 + pop(t, 0) * 0.0 + Math.max(0, kick) * 0.25, -kick * 0.9]} rotation={[-puff * 0.16 + kick * 0.22, 0.05, Math.sin(t * 34) * puff * 0.012]}>
      <Hapsu p={p} trunk={track(t, [[0, 0.35], [c.itch, 0, 0.3], [c.ah, 0.55, 0.6], [c.sneeze - 0.05, 1, 0.1], [c.h4 + 0.6, 0.75, 0.5]]) + Math.sin(t * 20) * itch * 0.05} puff={puff} flap={Math.sin(t * 4) * 0.12 + puff * -0.3 + kick * 1.1}
        hands={[track<V3>(t, [[0, [-1.35, 0.35 + Math.sin(t * 14) * 0.15, 0.6]], [1.3, [-1.15, -0.6, 0.7]], [c.itch, [-0.5, 0.1, 1.35]], [c.ah, [-1.2, -0.4, 0.8]], [c.h4, [-1.3, 0.25, 0.7]]]), track<V3>(t, [[0, [1.2, -0.6, 0.7]], [c.ah, [1.2, -0.4, 0.8]], [c.h4, [1.35, 0.1, 0.7]]])]} />
    </group>
    {bub.map((b, i) => { const q = t - c.sneeze - 0.02 - b.d * 0.45; if (q < 0) return null; const k = 1 - Math.exp(-q * 1.6); return <mesh key={i} position={mix3([0.8, 1.5, 2.1], [b.x + Math.sin(t * 2 + i) * 0.15, b.y + q * 0.25, 2.1 + b.z], k)}><sphereGeometry args={[b.s * pop(q, 0, 0.4), 24, 18]} /><meshPhysicalMaterial color={b.c} transparent opacity={0.55} roughness={0.03} clearcoat={1} /></mesh>; })}</>;
};
const S2: React.FC<{t: number; f: number}> = ({t, f}) => {
  const star = clamp(pop(t, c.star, 0.6), -0.1, 1.15) * (1 - ramp(t, c.heart, c.heart + 0.12)), heart = clamp(pop(t, c.heart, 0.6), 0, 1.12); const wob = Math.max(...[c.s2 + 0.1, c.star, c.heart].map((a) => (t > a ? Math.exp(-(t - a) * 2.6) : 0)));
  const q = during(t, c.star - 1.3, c.star, 0.2); const y = Math.abs(Math.sin(t * 5)) * 0.12 + (t > c.star ? Math.exp(-(t - c.star) * 4) * 0.7 : 0) + (t > c.heart ? Math.exp(-(t - c.heart) * 4) * 0.7 : 0);
  const up: V3 = [1.6, 0.6 + Math.sin(t * 14) * 0.12, 0.3];
  return <><Bathroom t={t} /><group position={[0, y - 0.55, 0.4]} scale={1.2} rotation={[0, Math.sin(t * 2) * 0.12, Math.sin(t * 5) * 0.03]}>
    <Cilek star={star} heart={heart} wob={wob + 0.15} hands={[[-up[0], q > 0.5 ? -0.25 : up[1], q > 0.5 ? 0.9 : 0.3], up]} p={{t, open: at('c', f), blink: blinkAt(t), look: [q * 0.5, q * 0.7], wide: wob * 0.6}} />
    {[c.star, c.heart].map((a) => t > a && t < a + 1.2 && Array.from({length: 9}, (_, i) => { const k = (t - a) / 1.2, g = i * 0.7; return <Sparkle key={a + i} position={[Math.cos(g) * (1.2 + k * 1.3), Math.sin(g) * (1.2 + k * 1.3), 0.6]} s={(1 - k) * 0.9} />; }))}</group></>;
};
const S3: React.FC<{t: number; f: number}> = ({t, f}) => {
  const sc = ramp(t, c.scare, c.scare + 0.12), hide = during(t, c.hide + 0.05, c.g3e + 5, 0.25), peek = ramp(t, c.hide + 0.55, c.hide + 0.9); const beat = during(t, c.s3 + 0.1, c.fly + 0.3, 0.15) ;
  const sh = Math.sin(t * 46) * 0.03 * sc * (1 - hide * 0.5); const drum = Math.sin(t * 17);
  const strong = 1 - sc; const bz = mix3([3.2, 2.6, 2.4], [1.0 + Math.sin(t * 4) * 0.12, 1.75 + Math.sin(t * 6) * 0.1, 1.75], ramp(t, c.fly, c.scare)); const away = ramp(t, c.hide + 0.1, c.hide + 1.2);
  const bf: V3 = [bz[0] + away * -2.4, bz[1] + away * 2.4, bz[2]];
  const H = (s: number): V3 => { const flex: V3 = [s * (0.55 + 0.25 * beat), 0.2 + drum * s * 0.22 * beat, 1.65]; const air: V3 = [s * 1.75, 2.0 + Math.sin(t * 30 + s) * 0.1, 0.4]; const cover: V3 = [s * (0.3 + peek * 0.42), 1.28 - peek * 0.3, 1.75]; return mix3(mix3(flex, air, sc), cover, hide); };
  return <><CepiWorld t={t} /><group position={[sh, -0.15 + (t > c.scare ? Math.exp(-(t - c.scare) * 5) * 0.8 : 0), 0]} rotation={[0, 0, Math.sin(t * 8) * 0.03 * strong]}>
    <Gumbur squash={1 + beat * Math.abs(drum) * 0.03 + sc * 0.06 - hide * 0.17} hands={[H(-1), H(1)]} p={{t, open: Math.max(at('g', f), sc * (1 - hide) * 0.7), smile: strong - sc * 0.4 * (1 - peek), blink: Math.max(blinkAt(t) * strong, hide * (1 - peek)), look: [sc * 0.8 - peek * 1.4, sc * 0.4 + peek * 0.6], brow: mix(-0.8, 1.1, sc), wide: sc * 0.7}} /></group>
    {t > c.fly && <Butterfly position={bf} t={t} s={1.1} />}</>;
};
const S4: React.FC<{t: number; f: number}> = ({t, f}) => {
  const tug = during(t, c.tug, c.snap, 0.12), sn = ramp(t, c.snap, c.snap + 0.15), hug = ramp(t, c.hug, c.hug + 0.3); const pull = Math.sin(t * 13) * 0.16 * tug; const ck = pop(t, c.cookie, 0.5); const jo = Math.abs(Math.sin(t * 7)) * 0.2 * hug;
  const v = at('v', f), b = at('b', f); const back = sn * (1 - hug) * 0.35;
  return <><CepiWorld t={t} />
    <group position={[-1.35 - back + pull + hug * 0.42, -0.45 + jo + v * 0.1, 0]} rotation={[0, 0.35, -tug * 0.13 + pull * 0.3 - hug * 0.16]} scale={1.15}><Vidi wing={[hug ? 1.2 : 0.4 + v * 0.8, 1.35 + tug * 0.2]} p={{t, open: v, blink: Math.max(blinkAt(t), hug * 0.9), look: [0.7 * (1 - hug), sn * -0.3], wide: v * 0.5}} /></group>
    <group position={[1.25 + back + pull - hug * 0.3, -0.98 + Math.abs(Math.sin(t * 7 + 1)) * 0.2 * hug + b * 0.08, 0.35]} rotation={[0, -0.35, tug * 0.13 + pull * 0.3 + hug * 0.12]} scale={1.15}><Bidi wing={[1.35 + tug * 0.2, hug ? 1.2 : 0.4 + b * 0.8]} p={{t: t + 0.9, open: b, blink: Math.max(blinkAt(t + 1.1), hug * 0.9), look: [-0.7 * (1 - hug), sn * -0.3], wide: b * 0.5}} /></group>
    <group scale={ck} position={[pull, 0.35 - hug * 0.2, 1.55]} rotation={[0, Math.sin(t * 2.5) * 0.25 * (1 - tug), pull * 0.6]}>{([-1, 1] as const).map((h) => <group key={h} position={[h * sn * (0.3 + hug * 0.05), 0, 0]} rotation={[0, 0, -h * sn * 0.25]} scale={1.15}><Cookie half={h} /></group>)}</group>
    {sn > 0 && t < c.snap + 0.9 && Array.from({length: 8}, (_, i) => { const k = (t - c.snap) / 0.9; return <Sparkle key={i} position={[Math.cos(i * 0.785) * k * 1.8, 0.35 + Math.sin(i * 0.785) * k * 1.8, 1.7]} s={(1 - k) * 0.8} />; })}
    {hug > 0 && Array.from({length: 6}, (_, i) => { const k = ((t - c.hug) * 0.8 + i / 6) % 1; return <Sparkle key={i} position={[Math.sin(i * 2.3) * 1.5, 0.8 + k * 1.9, 1]} s={(1 - k) * 0.7} c="#ff9ccf" />; })}</>;
};

export const Tanitim: React.FC = () => {
  const f = useCurrentFrame(), t = f / 30; const {width, height} = useVideoConfig();
  let i = 0; NAMES.forEach(([k], j) => { if (t >= c[k] - 0.25) i = j; if (j === 0) i = Math.max(i, 0); });
  const start = i ? c[NAMES[i][0]] - 0.25 : 0; const S = [S1, S2, S3, S4][i];
  const push = [during(t, c.ah, c.sneeze, 0.4) * 0.45, 0.1, during(t, c.hide + 0.4, c.g3e + 3, 0.5) * 0.45, 0.15][i];
  return (
    <AbsoluteFill style={{background: SKY[i]}}>
      <ThreeCanvas key={i} width={width} height={height} camera={{fov: 30, position: [0, 0.9, 18.5 - push * 6], near: 1, far: 120}} shadows="soft" gl={{antialias: true, toneMapping: THREE.NeutralToneMapping}} onCreated={({camera}) => camera.lookAt(0, 0.7, 0)}>
        <Cam z={18.5 - push * 6} /><Studio intensity={0.5} /><ambientLight intensity={0.55} />
        <directionalLight position={[4, 8, 8]} intensity={1.9} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0006} shadow-normalBias={0.03}><orthographicCamera attach="shadow-camera" args={[-7, 7, 7, -7, 1, 40]} /></directionalLight>
        <directionalLight position={[-6, 4, -5]} intensity={1.5} color="#a9cdff" />
        <S t={t} f={f} />
      </ThreeCanvas>
      <div style={{position: 'absolute', bottom: 190, left: 0, right: 0, textAlign: 'center'}}><span style={{display: 'inline-block', background: NAMES[i][2], color: '#fff', fontFamily: '"Baloo 2"', fontWeight: 800, fontSize: 84, lineHeight: 1, padding: '26px 54px 18px', borderRadius: 60, scale: String(pop(t, start + 0.05, 0.4))}}>{NAMES[i][1]}</span></div>
      <Captions lines={data.lines} t={t} hi="#ffd83d" ink="#3b1a5f" />
      <Html5Audio src={staticFile('tanitim.wav')} />
    </AbsoluteFill>
  );
};
import {useThree} from '@react-three/fiber';
const Cam: React.FC<{z: number}> = ({z}) => { const cam = useThree((s) => s.camera); cam.position.set(0, 0.9, z); cam.lookAt(0, 0.7, 0); cam.updateMatrixWorld(); return null; };
