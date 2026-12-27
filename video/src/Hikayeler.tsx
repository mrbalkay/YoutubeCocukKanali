import {useMemo} from 'react';
import * as THREE from 'three';
import {DAY, DATA, Dunya, Ep, GY, Gir, Kapi, NIGHT, Pal, Sahne, kapiBase, useEp} from './Kapi';
import {Bidi, Cherry, Cilek, Cookie, Gumbur, Hapsu, Horul, P, Vidi} from './NewChars';
import {Cepi} from './Cepi';
import {Rain} from './CepiShort';
import {Banana, Duck, Sparkle} from './Props';
import {track} from './scene';
import {V3, blinkAt, clamp, during, mix, mix3, pop, ramp, rng} from './lib';

const SKY = 'linear-gradient(#58b2f2 0%,#bfe8ff 55%,#fff4d8 72%)', DARK = 'linear-gradient(#171a55 0%,#34408f 50%,#6f6fc4 72%)';
const decay = (t: number, a: number, k = 5) => (t > a ? Math.exp(-(t - a) * k) : 0);
const pose = (e: Ep, k: string, x: Partial<P> = {}): P => ({t: e.t, open: e.talk(k), blink: blinkAt(e.t), look: [0, 0], ...x});
const Burst: React.FC<{t: number; a: number; from: V3; colors: string[]; n?: number}> = ({t, a, from, colors, n = 46}) => {
  const bits = useMemo(() => { const r = rng(17); return Array.from({length: n}, () => ({v: [(r() - 0.4) * 9, 3 + r() * 7, 1 + r() * 4] as V3, s: 0.07 + r() * 0.12, w: r() * 9})); }, []);
  const q = t - a; if (q < 0 || q > 2.4) return null; const d = (1 - Math.exp(-q * 2)) / 2;
  return <>{bits.map((b, i) => <mesh key={i} position={[from[0] + b.v[0] * d, from[1] + b.v[1] * d - q * q * 1.3, from[2] + b.v[2] * d]} rotation={[q * b.w, q * 5, b.w]} scale={[1, 1, 0.3]}><sphereGeometry args={[b.s * clamp((2.4 - q) * 2), 12, 10]} /><meshStandardMaterial color={colors[i % colors.length]} roughness={0.5} /></mesh>)}</>;
};
const Zzz: React.FC<{t: number; a: number; b: number; p: V3; s?: number}> = ({t, a, b, p, s = 1}) => {
  const geo = useMemo(() => { const z = new THREE.Shape(); z.moveTo(-1, 1); z.lineTo(1, 1); z.lineTo(1, 0.6); z.lineTo(-0.35, -0.6); z.lineTo(1, -0.6); z.lineTo(1, -1); z.lineTo(-1, -1); z.lineTo(-1, -0.6); z.lineTo(0.35, 0.6); z.lineTo(-1, 0.6); z.lineTo(-1, 1); return new THREE.ExtrudeGeometry(z, {depth: 0.3, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 3}); }, []);
  const v = during(t, a, b, 0.25); if (v <= 0.01) return null;
  return <>{[0, 1, 2].map((i) => { const k = (t * 0.55 + i / 3) % 1; return <mesh key={i} geometry={geo} position={[p[0] + k * 0.9 + Math.sin(k * 7) * 0.15, p[1] + k * 1.7, p[2]]} rotation={[0, 0, Math.sin(k * 6) * 0.25]} scale={(0.08 + k * 0.14) * Math.sin(Math.min(1, (1 - k) * 4) * Math.PI / 2) * v * s}><meshStandardMaterial color="#6f8dff" roughness={0.4} /></mesh>; })}</>;
};

/* 1 */
export const H1: React.FC = () => {
  const e = useEp(1), {t, c} = e; const K = kapiBase(e);
  const ah = Math.max(ramp(t, c.ah, c.s1) * (t < c.s1 ? 1 : 0), ramp(t, c.ah2, c.s2) * (t > c.ah2 && t < c.s2 ? 1 : 0)), k1 = decay(t, c.s1), k2 = decay(t, c.s2), k3 = decay(t, c.s3), kick = k1 + (t > c.s2 ? k2 : 0);
  const itch = during(t, c.itch, c.ah + 0.3); const kah = t > c.ah3 && t < c.s3 ? ramp(t, c.ah3, c.s3) : 0; const joy = Math.max(during(t, c.h5, c.h5e + 0.3), during(t, c.h7, c.h7e), t > c.s3 + 0.5 ? 1 : 0);
  const pink: Pal = {ground: '#ff8fc4', hill1: '#ff78b4', hill2: '#f566a8', cloud: '#ffe0f0', f: ['#ffffff', '#ff4f9c', '#ffd0e8']}, rb: Pal = {ground: '#a6e05a', hill1: '#ffb14a', hill2: '#a77bff', cloud: '#ffffff', f: ['#ff5a5f', '#4fb6ff', '#ffe04a']};
  const pal = t < c.s1 + 0.1 ? DAY : t < c.s3 + 0.1 ? pink : rb;
  const sky = t < c.s1 + 0.1 ? SKY : t < c.s3 + 0.1 ? 'linear-gradient(#ff8ac6,#ffd3ea 60%)' : 'linear-gradient(#ff7b7b 0%,#ffb35c 14%,#ffe873 28%,#8fe58a 42%,#7cc8ff 56%,#b79bff 72%)';
  const tint: [string, string, string] | undefined = t < c.s2 + 0.1 ? undefined : t < c.s3 + 0.1 ? ['#ffd43a', '#f2b51e', '#fff6cf'] : ['#a98bff', '#8a68ec', '#ffe9fb'];
  const p = pose(e, 'h', {open: Math.max(e.talk('h'), ah * 0.5, joy * 0.3), blink: Math.max(blinkAt(t), kick > 0.35 ? 1 : 0), look: [joy * 0.4 * Math.sin(t * 5) - itch * 0.2, joy * 0.7 + ah * 0.7 - itch * 0.5], brow: itch * 0.9 + ah + joy * 0.5, wide: joy * 0.7, smile: 1 - itch * 0.6});
  const L = track<V3>(t, [[0, [-1.35, 0.35, 0.6]], [c.itch, [-0.5, 0.1, 1.35]], [c.ah, [-1.2, -0.4, 0.8]], [c.h5, [-1.35, 0.4, 0.7]], [c.ah2, [-1.2, -0.4, 0.8]], [c.h7, [-0.6, -0.1, 1.2]], [c.ah3, [-1.3, 0.3, 0.6]]]), Rr = track<V3>(t, [[0, [1.2, -0.6, 0.7]], [c.h5, [1.35, 0.4, 0.7]], [c.ah2, [1.2, -0.4, 0.8]], [c.h7, [0.6, -0.1, 1.2]], [c.ah3, [1.3, 0.3, 0.6]]]);
  const wave = during(t, c.open + 0.9, c.h1e) * Math.sin(t * 15) * 0.18; const dir = t > c.s3 ? k3 : 0;
  return <Sahne n={1} e={e} sky={sky} push={ah * 0.3 + during(t, c.h7, c.h7e + 0.1) * 0.2} aim={-ah * 0.2} quake={(k1 + k2 + k3) * 0.08}>
    <Dunya t={t} pal={pal} wind={k1 + k2 + k3} />
    <Kapi k={{...K, color: t < c.s1 + 0.1 ? undefined : t < c.s3 + 0.1 ? '#ff5fae' : '#ff5a5f', stripes: t > c.s3 + 0.1, talk: Math.max(K.talk, kah * 0.55), blink: k3 > 0.35 ? 1 : K.blink, puff: kah * 2 - dir * 2, shake: Math.max(K.shake!, kah * 0.4), brow: K.brow! + kah + k1, wide: Math.max(K.wide!, k1, k2), look: kah ? [0, 0.8] : K.look}}
      clue={<group rotation={[0, 0, Math.sin(t * 7) * 0.25]} position={[0, -0.05, 0.3]}><mesh rotation={[Math.PI / 2 - 0.2, 0, 0]} castShadow><cylinderGeometry args={[0.25, 0.3, 1.3, 28]} /><meshStandardMaterial color="#7cc4f5" roughness={0.6} /></mesh><group position={[0, 0.13, 0.66]} rotation={[-0.2, 0, 0]}><mesh><circleGeometry args={[0.24, 28]} /><meshStandardMaterial color="#ff9fc0" /></mesh>{[-1, 1].map((s) => <mesh key={s} position={[s * 0.09, 0, 0.01]}><circleGeometry args={[0.06, 16]} /><meshBasicMaterial color="#7a2f56" /></mesh>)}</group></group>} />
    <Gir e={e} base={1.66} s={0.95} p={[0, kick * 0.2, 1.1 - kick * 0.8 + dir * 0.9]} rot={[-ah * 0.16 + kick * 0.2 - dir * 0.15, 0, Math.sin(t * 34) * ah * 0.012 + Math.sin(t * 9) * 0.04 * joy]}>
      <Hapsu p={p} tint={tint} puff={ah * (0.75 + 0.25 * Math.sin(t * 9))} flap={Math.sin(t * 4) * 0.12 - ah * 0.3 + (kick + dir) * 1.1} hands={[[L[0], L[1] + wave, L[2]], Rr]} trunk={track(t, [[0, 0.35], [c.itch, 0, 0.3], [c.ah, 0.55, 0.6], [c.s1 - 0.05, 1, 0.1], [c.h5 + 0.3, 0.4, 0.4], [c.ah2, 0.55, 0.4], [c.s2 - 0.05, 1, 0.1], [c.h7 + 0.2, 0.15, 0.4], [c.h8, 0.7]])} />
    </Gir>
    <Burst t={t} a={c.s1} from={[0.8, 1.3, 3]} colors={['#ff5fae', '#ff9ccf', '#fff', '#ff3d94']} /><Burst t={t} a={c.s2} from={[0.8, 1.3, 3]} colors={['#ffd43a', '#fff0a0', '#ffb300']} /><Burst t={t} a={c.s3} from={[0, 2.5, -0.5]} n={80} colors={['#ff5a5f', '#ff9d3b', '#ffe04a', '#5fd67a', '#4fb6ff', '#a77bff']} />
  </Sahne>;
};

/* 2 */
export const H2: React.FC = () => {
  const e = useEp(2), {t, c} = e; const K = kapiBase(e); const g = Math.max(during(t, c.r1, c.r1 + 1.1), during(t, c.r2, c.r2 + 1.3), during(t, c.r3, c.r3 + 1));
  const fear = during(t, c.r1 + 0.1, c.g8 + 0.1), hide = during(t, c.g7 + 0.15, c.g8 + 0.05), show = 1 - ramp(t, c.r1, c.r1 + 0.2); const eat = during(t, c.eat, c.ate, 0.1), chew = Math.abs(Math.sin(t * 13)); const full = during(t, c.ate, c.end + 5);
  const boast = during(t, c.g5 - 0.1, c.g5e + 0.1); const rub = during(t, c.g8, c.cookie) + full * during(t, c.ate, c.g9e + 0.3);
  const H = (s: number): V3 => { let h: V3 = [s * 1.5, -0.3 + Math.sin(t * 3 + s) * 0.05, 0.7]; h = mix3(h, [s * 0.62, 0.35 + Math.sin(t * 16) * s * 0.18, 1.65], boast); h = mix3(h, [s * 0.85, 0.75, 1.5], fear); h = mix3(h, [s * 0.28, 1.28, 1.78], hide); h = mix3(h, [s * 0.5, -0.55 + Math.sin(t * 10) * 0.12 * s, 1.85], clamp(rub)); if (s > 0) h = mix3(h, [0.62, 0.45 + chew * eat * 0.1, 1.95], during(t, c.cookie, c.ate, 0.2)); return h; };
  const bite = clamp((t - c.eat) / (c.ate - c.eat)); const trem = Math.sin(t * 50) * 0.025 * fear;
  return <Sahne n={2} e={e} sky={DARK} night push={hide * 0.15 + g * 0.12} quake={g * 0.05} ink="#1b1450">
    <Dunya t={t} pal={NIGHT} night />
    <Kapi k={{...K, talk: Math.max(K.talk), look: g ? [Math.sin(t * 6) * 0.8, -0.3] : K.look, brow: Math.max(K.brow!, g), wide: Math.max(K.wide!, g * 0.6)}}
      clue={<group position={[0, -0.25, 0.35 + Math.sin(t * 6) * 0.06]}><mesh castShadow scale={[1.1, 0.65, 1.4]}><sphereGeometry args={[0.36, 24, 18]} /><meshStandardMaterial color="#ffd9b8" roughness={0.7} /></mesh>{[-0.25, -0.08, 0.09, 0.26].map((x) => <mesh key={x} position={[x, 0.05, 0.47 - Math.abs(x) * 0.3]}><sphereGeometry args={[0.1, 14, 12]} /><meshStandardMaterial color="#ffd9b8" roughness={0.7} /></mesh>)}</group>} />
    <Gir e={e} base={1.98} s={0.82} p={[trem, decay(t, c.r1 + 0.1, 6) * 0.5 + decay(t, c.r2, 6) * 0.4 + decay(t, c.cookie, 6) * 0.4, 0.9]} rot={[0, 0, Math.sin(t * 7) * 0.03 * (boast + full)]}>
      <Gumbur squash={1 + Math.sin(t * 40) * 0.012 * g + g * 0.03 - hide * 0.13 + Math.sin(t * 4) * 0.008} hands={[H(-1), H(1)]} p={pose(e, 'g', {open: Math.max(e.talk('g'), eat * chew * 0.55, fear * (1 - hide) * 0.35, during(t, c.g7, c.g7e, 0.1) * 0.5), blink: Math.max(blinkAt(t) * (1 - fear), hide, eat, during(t, c.g9, c.g9e)), look: [fear * Math.sin(t * 7) * 0.9 - rub * 0, during(t, c.g8, c.cookie) * -0.9], brow: mix(-0.8 * show, 1.1, fear) * (1 - full * 0.6), wide: fear * 0.7, smile: 1 - fear * 1.3})} />
      {t > c.cookie && t < c.ate && <group position={[0.35, 0.62 + eat * 0.08, 2.15]} scale={pop(t, c.cookie, 0.4) * (1.1 - bite * 0.85)} rotation={[0, 0, bite * 1.5]}><Cookie /></group>}
    </Gir>
    {eat > 0 && Array.from({length: 10}, (_, i) => { const k = ((t - c.eat) * 2.6 + i * 0.27) % 1; return <mesh key={i} position={[Math.sin(i * 2.1) * k * 1.3, 0.15 + k * 0.5 - k * k * 2.2, 2.9]}><sphereGeometry args={[0.06, 8, 8]} /><meshStandardMaterial color="#c98540" /></mesh>; })}
    {[c.r1, c.r2, c.r3].map((a, j) => t > a && t < a + 1.1 && Array.from({length: 3}, (_, i) => { const k = ((t - a) * 1.4 + i / 3) % 1; return <mesh key={`${j}${i}`} position={[0, -0.75, 2.6]} scale={0.5 + k * 1.7}><torusGeometry args={[0.6, 0.035 * (1 - k), 8, 48]} /><meshBasicMaterial color="#ffe27a" transparent opacity={(1 - k) * 0.9} /></mesh>; }))}
  </Sahne>;
};

/* 3 */
export const H3: React.FC<{n?: number}> = ({n = 3}) => {
  const e = useEp(n), {t, c} = e; const K = kapiBase(e);
  const h1 = during(t, c.hide1, c.c6 + 0.1, 0.35), h2 = during(t, c.hide2, c.back + 0.25, 0.35), h3 = during(t, c.hide3, c.reveal + 0.15, 0.25);
  const shut = Math.max(during(t, c.k6, c.k6e, 0.12), during(t, c.k6b, c.k6be, 0.12), during(t, c.k6c, c.k6ce, 0.12)); const no = t > c.gulp;
  const wob = Math.max(...[c.hide1, c.c6, c.hide2, c.back, c.gulp, c.hide3, c.reveal].map((a) => decay(t, a, 3))); const joy = t > c.reveal ? 1 : 0;
  const found = Math.max(during(t, c.k7, c.c6), during(t, c.k8, c.back)); const hid = Math.max(h1, h2);
  const pos: V3 = mix3(mix3([0, Math.abs(Math.sin(t * 5)) * (0.12 + joy * 0.4) * (1 - h3), 1.1], [2.45, 5.0 + Math.sin(t * 2) * 0.1, -4], h1), [-1.95, 2.5 + Math.sin(t * 2.4) * 0.18, 0.2], h2);
  const cher = during(t, c.c7, c.gulp, 0.15); const sus = c.sus ? during(t, c.sus - 0.1, c.S4e, 0.2) : 0, gul = c.gul ? during(t, c.gul, c.g5e, 0.2) : 0; const up = 0.6 + Math.sin(t * 14) * 0.12;
  return <Sahne n={n} e={e} sky={'linear-gradient(#3c3f9e 0%,#8a6fd0 38%,#ffb3c8 66%,#ffe3c2 76%)'} push={cher * 0.3 + h3 * 0.12 + sus * 0.35} aim={-(cher + sus) * 0.5}>
    <Dunya t={t} pal={{...DAY, ground: '#7ccf8a', hill1: '#5cb58a', hill2: '#4ea08c', cloud: '#ffd9e6'}} />
    {Array.from({length: 9}, (_, i) => { const r = rng(i + 60); return <group key={i} position={[(r() - 0.5) * 8, 4.4 + r() * 3, -8]} scale={0.5 + r() * 0.5}><Sparkle position={[0, 0, 0]} s={0.7 + 0.25 * Math.sin(t * 3 + i)} /></group>; })}
    {([[-2.55, 3.3, '#ffd23f'], [-1.5, 3.75, '#5fc8ff'], [-2.35, 1.65, '#b58cff']] as const).map(([x, y, col], i) => <group key={i} position={[x, y + Math.sin(t * 2 + i) * 0.12, -0.6]}><mesh castShadow scale={[1, 1.15, 1]}><sphereGeometry args={[0.42, 28, 20]} /><meshPhysicalMaterial color={col} roughness={0.15} clearcoat={1} /></mesh><mesh position={[0, -1.7, 0]}><cylinderGeometry args={[0.012, 0.012, 2.4, 6]} /><meshBasicMaterial color="#fff" /></mesh></group>)}
    <Kapi k={{...K, blink: shut > 0.5 ? 1 : K.blink, look: found ? [h1 > 0.5 ? 0.9 : -0.9, h1 > 0.5 ? 0.9 : -0.1] : t > c.k9 - 0.4 && t < c.reveal ? [Math.sin(t * 6), 0.3] : K.look, brow: Math.max(K.brow!, during(t, c.k9 - 0.3, c.reveal)), wide: Math.max(K.wide!, during(t, c.k9 - 0.3, c.reveal))}}
      clue={<group position={[0, -0.12, 0.35 + Math.sin(t * 6) * 0.05]}>{[[0.28, 0, 0.17], [0.18, 0.18, 0.14]].map(([R, y, r]) => <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow><torusGeometry args={[R * 0.7, r, 14, 28]} /><meshStandardMaterial color="#fffaf2" /></mesh>)}<group position={[0, 0.42, 0]} scale={1.05}><Cherry /></group></group>} />
    <Gir e={e} base={1.49} s={mix(1.0, 0.68, hid)} p={pos} rot={[0, Math.sin(t * 2) * 0.1, Math.sin(t * 5) * 0.03]}>
      <Cilek star={clamp(pop(t, c.hide1, 0.5), 0, 1.12) * (1 - ramp(t, c.c6, c.c6 + 0.3))} heart={clamp(pop(t, c.hide2, 0.5), 0, 1.1) * (1 - ramp(t, c.back, c.back + 0.3))} wob={wob + 0.12 + gul * (0.4 + 0.3 * Math.sin(t * 20))} top={1 - ramp(t, c.gulp + 0.1, c.gulp + 0.3)} cherry={t < c.c7e}
        hands={[mix3([-1.55, up, 0.3], [-1.25, -0.5, 0.9], h3), mix3(mix3(mix3([1.55, up, 0.3], [0.12, -0.12, 1.75], sus), [0.25, 0.1, 1.7], cher), [1.25, -0.5, 0.9], h3)]}
        p={pose(e, 'c', {blink: Math.max(blinkAt(t), h3, gul, during(t, c.gulp, c.gulp + 0.3, 0.05)), look: [during(t, c.c7, c.hide3) * Math.sin(t * 5) * 0.7, hid * -0.4 + 0.1], wide: found * 0.8 + joy * 0.4, smile: 1 - during(t, c.c6, c.c6e + 0.1) * 1.6, open: Math.max(e.talk('c'), joy * 0.35, during(t, c.c7e - 0.1, c.gulp + 0.1, 0.05) * 0.9)})} />
      {t > c.c7e && t < c.gulp + 0.12 && <group position={mix3([0, 1.7, 0.4], [0, -0.15, 1.5], ramp(t, c.c7e, c.gulp + 0.05))}><Cherry /></group>}
    </Gir>
    {joy > 0 && Array.from({length: 9}, (_, i) => { const k = clamp((t - c.reveal) / 1.1); return <Sparkle key={i} position={[Math.cos(i * 0.7) * (1.2 + k * 1.6), -0.3 + Math.sin(i * 0.7) * (1.2 + k * 1.6), 2]} s={(1 - k) * 0.9} />; })}
  </Sahne>;
};

/* 4 */
const Semsiye: React.FC = () => <group>
  {Array.from({length: 8}, (_, i) => <mesh key={i} castShadow><sphereGeometry args={[1.45, 8, 16, (i * Math.PI) / 4, Math.PI / 4, 0, 1.15]} /><meshStandardMaterial color={i % 2 ? '#fff' : '#ff5a8a'} roughness={0.6} side={THREE.DoubleSide} /></mesh>)}
  <mesh position={[0, 0.1, 0]}><cylinderGeometry args={[0.04, 0.04, 2.9, 12]} /><meshStandardMaterial color="#8a5a35" /></mesh>
  <mesh position={[0.17, -1.35, 0]} rotation={[0, 0, Math.PI]}><torusGeometry args={[0.17, 0.05, 10, 24, Math.PI]} /><meshStandardMaterial color="#8a5a35" /></mesh></group>;
export const H4: React.FC = () => {
  const e = useEp(4), {t, c} = e; const K = kapiBase(e); const v = e.talk('v'), b = e.talk('b');
  const rain = t > c.rain && t < c.sun + 0.5, tug = during(t, c.tug, c.fly, 0.15), pull = Math.sin(t * 9) * 0.55 * tug, fl = Math.max(0, t - c.fly), dance = during(t, c.dance, c.end + 9, 0.2), wet = during(t, c.fly + 0.2, c.sun + 0.6), sad = during(t, c.fly + 0.2, c.dance), sun = ramp(t, c.sun, c.sun + 0.7);
  const umb = pop(t, c.umb, 0.5); const up: V3 = [pull * 1.1 + fl * fl * 2.2, 1.55 + fl * fl * 2.6, 1.0 - fl * 1.5]; const grey = during(t, c.rain, c.sun + 0.6, 0.6);
  const hopV = Math.abs(Math.sin(t * 10.5)) * 0.45 * dance, hopB = Math.abs(Math.cos(t * 10.5)) * 0.4 * dance;
  const shiver = Math.sin(t * 48) * 0.02 * sad;
  return <Sahne n={4} e={e} sky={grey > 0.5 ? 'linear-gradient(#6f8fb8 0%,#a9c1d9 55%,#dfe8ee 75%)' : SKY} push={sad * 0.15}>
    <Dunya t={t} pal={{...DAY, cloud: grey > 0.5 ? '#c5d0e2' : '#ffffff', ground: grey > 0.5 ? '#63bf58' : DAY.ground}} wind={during(t, c.fly - 0.2, c.fly + 0.8)} />
    {rain && <Rain t={t} cover={t < c.fly && umb > 0.5 ? 0.6 : 0} />}
    {sun > 0 && ['#ff5a5f', '#ff9d3b', '#ffe04a', '#5fd67a', '#4fb6ff', '#a77bff'].map((col, i) => <mesh key={col} position={[0, -1.5, -8]} rotation={[0, 0, Math.PI * (1 - sun)]}><torusGeometry args={[7.4 - i * 0.32, 0.17, 10, 80, Math.PI]} /><meshBasicMaterial color={col} transparent opacity={0.85 * sun} /></mesh>)}
    {wet > 0 && <mesh position={[0, GY + 0.03, 2.0]} rotation={[-Math.PI / 2, 0, 0]} scale={[2.3 * Math.max(wet, dance), 1.1 * Math.max(wet, dance), 1]}><circleGeometry args={[1, 48]} /><meshPhysicalMaterial color="#79c6f2" roughness={0.05} clearcoat={1} /></mesh>}
    <Kapi k={{...K, look: rain && t < c.umb ? [0, 0.9] : fl > 0 && fl < 1 ? [0.9, 0.9] : t > c.dance ? [Math.sin(t * 10) * 0.4, -0.7] : K.look, wide: Math.max(K.wide!, sad * 0.6)}}
      clue={<group position={[0, 0, 0.3 + Math.sin(t * 6) * 0.05]}>{[['#ffd23a', -0.22], ['#5fd08a', 0.24]].map(([col, x], i) => <group key={i} position={[Number(x), i ? -0.12 : 0.05, 0]} rotation={[0, 0, Math.sin(t * 9 + i * 2) * 0.15]}><mesh><sphereGeometry args={[0.25, 24, 18]} /><meshStandardMaterial color={String(col)} /></mesh><mesh position={[0, 0, 0.3]} scale={[1, 0.5, 1.2]}><sphereGeometry args={[0.15, 18, 14]} /><meshStandardMaterial color="#ff9a2e" /></mesh></group>)}</group>} />
    <Gir e={e} base={1.44} s={0.98} p={[-0.92 + pull * 0.5 + shiver, hopV + v * 0.08, 1.2]} rot={[0, 0.3, -tug * 0.1 + pull * 0.2 + Math.sin(t * 10) * 0.12 * dance]}>
      <Vidi wing={[0.4 + v * 0.9 + dance * (0.8 + Math.sin(t * 21) * 0.4), mix(mix(0.4, 1.7, ramp(t, c.umb, c.umb + 0.3) * (fl > 0 ? 0 : 1)), 1.5 + Math.sin(t * 21) * 0.4, dance)]} p={pose(e, 'v', {open: Math.max(v, dance * 0.4 * Math.abs(Math.sin(t * 6))), blink: Math.max(blinkAt(t), dance * (Math.sin(t * 2.6) > 0.2 ? 1 : 0)), look: fl > 0 && fl < 1.2 ? [0.6, 1] : [0.6 * (1 - dance), t > c.rain && t < c.umb ? 0.9 : 0], wide: v * 0.4 + sad * 0.5})} /></Gir>
    <Gir e={e} base={1.0} s={0.98} from={[0.2, 0, -2.7]} p={[0.98 + pull * 0.5 - shiver, hopB + b * 0.08, 1.5]} rot={[0, -0.3, tug * 0.1 + pull * 0.2 - Math.sin(t * 10) * 0.12 * dance]}>
      <Bidi wing={[mix(mix(0.4, 2.1, ramp(t, c.umb, c.umb + 0.3) * (fl > 0 ? 0 : 1)), 1.5 + Math.sin(t * 21) * 0.4, dance), 0.4 + b * 0.9 + dance]} p={{...pose(e, 'b', {open: Math.max(b, dance * 0.4 * Math.abs(Math.cos(t * 6))), blink: Math.max(blinkAt(t + 1.1), dance * (Math.sin(t * 2.6) > 0.2 ? 1 : 0)), look: fl > 0 && fl < 1.2 ? [0.6, 1] : [-0.6 * (1 - dance), t > c.rain && t < c.umb ? 0.9 : 0], wide: b * 0.4 + sad * 0.5}), t: t + 0.9}} /></Gir>
    {t > c.umb && fl < 2.2 && <group position={up} scale={umb * 1.05} rotation={[0, t * 0.4 + fl * 5, -pull * 0.35 - fl * 0.5]}><Semsiye /></group>}
    {dance > 0 && Array.from({length: 16}, (_, i) => { const k = (t * 3.33 + (i % 2) * 0.5) % 1, a = i * 0.39 + 0.2, sx = i % 2 ? 0.95 : -0.95; return <mesh key={i} position={[sx + Math.cos(a * 2) * k * 1.1, GY + 0.1 + Math.sin(k * Math.PI) * 0.75, 2.4 + Math.sin(a * 2) * k * 0.6]}><sphereGeometry args={[0.085 * (1 - k * 0.6) * (sun > 0.95 ? 0.7 : 1), 10, 8]} /><meshPhysicalMaterial color="#a6e0ff" roughness={0.05} clearcoat={1} /></mesh>; })}
  </Sahne>;
};

/* 5 */
export const H5: React.FC = () => {
  const e = useEp(5), {t, c} = e; const K = kapiBase(e); const PK: V3 = [0, -0.38, 1.55]; const dig = Math.max(during(t, c.dig1, c.pop1, 0.12), during(t, c.dig2, c.pop2, 0.12)), sh = Math.sin(t * 38);
  const sn = Math.max(during(t, c.sn1, c.sn1 + 1.6), during(t, c.sn2, c.sn2 + 1.6), during(t, c.sn3, c.end + 9)); const puff = Math.max(0, Math.sin((t - c.sn1) * 3.7)) * sn;
  const wow = Math.max(during(t, c.pop1, c.pop1 + 0.7), during(t, c.pop2, c.pop2 + 0.7), during(t, c.sn1 + 0.1, c.e5e), during(t, c.head, c.head + 0.7)); const hush = during(t, c.e6 - 0.1, c.end + 9);
  const y = [c.pop1, c.pop2, c.head].reduce((a, q) => a + (t > q && t < q + 0.4 ? Math.sin(((t - q) / 0.4) * Math.PI) * 0.35 : 0), 0);
  const IN: V3 = [0.22 + sh * 0.07, -0.3 + Math.sin(t * 17) * 0.1, 1.5], REST: V3 = [1.55, -0.55 + Math.sin(t * 3) * 0.05, 0.6], HOLD: V3 = [1.55, 0.6, 1.0], WAVE: V3 = [1.55, 1.15 + Math.sin(t * 18) * 0.13, 0.5];
  const r = track<V3>(t, [[0, WAVE], [c.e2, REST], [c.dig1, IN, 0.2], [c.pop1, HOLD, 0.22], [c.dig2, IN, 0.25], [c.pop2, HOLD, 0.22], [c.quack + 0.6, REST], [c.head, [1.5, 0.9, 0.7]], [c.e6 - 0.1, [0.95, 0.42, 1.55]]]);
  const l = track<V3>(t, [[0, [-1.55, -0.55, 0.6]], [c.pop1, [-1.5, 0.6, 0.8]], [c.dig2, [-1.55, -0.55, 0.6]], [c.head, [-1.5, 0.9, 0.7]], [c.e6, [-1.45, -0.2, 0.9]]]);
  const bk = ramp(t, c.pop1 - 0.05, c.pop1 + 0.25), bth = clamp((t - c.dig2 + 0.1) / 0.7), dk = ramp(t, c.pop2 - 0.05, c.pop2 + 0.25), dh = clamp((t - c.quack - 0.6) / 0.5);
  const bp = mix3(PK, [1.65, 1.12, 1.2], bk), dA = mix3(PK, [1.65, 0.95, 1.2], dk); const hd = clamp(pop(t, c.head, 0.6), 0, 1.1);
  return <Sahne n={5} e={e} sky={SKY} push={dig * 0.12 + during(t, c.sn1, c.end) * 0.3} aim={-during(t, c.sn1, c.end) * 1.1}>
    <Dunya t={t} pal={DAY} /><Kapi k={{...K, wide: Math.max(K.wide!, sn * 0.4)}} clue={<group position={[0, -0.02, 0.3]} rotation={[0, 0, Math.sin(t * 9) * 0.3]} scale={0.62}><Banana /></group>} />
    <Gir e={e} base={1.74} s={0.86} p={[0, y, 1]} rot={[0, 0, sh * dig * 0.02]}>
      <Cepi pose={{bead: true, l, r, stretch: 1 + Math.sin(t * 4.2) * 0.015 - dig * 0.04 + y * 0.12, pocket: Math.max(dig, during(t, c.pop1, c.pop1 + 0.4), during(t, c.pop2, c.pop2 + 0.4), puff * 0.7, ramp(t, c.head, c.head + 0.2)),
        face: {open: Math.max(e.talk('e'), wow * 0.35 * (1 - hush)), smile: 1 - during(t, c.sn1, c.head) * 0.9, blink: blinkAt(t), look: [track(t, [[0, 0], [c.pop1, 0.9, 0.15], [c.dig2, 0], [c.pop2, 0.9, 0.15], [c.sn1, 0]]), track(t, [[0, 0.1], [c.dig1, -0.8], [c.pop1, 0.1], [c.dig2, -0.8], [c.pop2, 0.1], [c.sn1, -1], [c.e6, 0]])], brow: wow * 0.8 + 0.2, wide: wow}}}>
        {bk > 0 && bth < 1 && <group position={[bp[0] + bth * 5, bp[1] + bth * 5 - bth * bth * 4, bp[2] - bth * 3]} scale={pop(t, c.pop1 - 0.05) * 0.95} rotation={[0, 0.2, 0.25 + bth * 9]}><Banana /></group>}
        {dk > 0 && <group position={[mix(dA[0], 1.95, dh), mix(dA[1], -1.45, dh) + Math.sin(dh * Math.PI), mix(dA[2], 2.0, dh)]} scale={pop(t, c.pop2 - 0.05) * 0.95} rotation={[0, -0.3, 0]}><Duck beak={Math.max(during(t, c.quack, c.quack + 0.24, 0.06), during(t, c.quack + 0.28, c.quack + 0.58, 0.06))} /></group>}
        {t > c.head && <group position={[0, -1.22 + hd * 0.72, 1.36]} scale={0.42} rotation={[0.1, 0, Math.sin(t * 1.8) * 0.12]}><Horul p={{t, open: Math.max(puff * 0.35, e.talk('o')), blink: 1, look: [0, 0]}} hands={[[-0.75, 0.05, 0.95], [0.75, 0.05, 0.95]]} breath={puff} nod={0.2} /></group>}
      </Cepi>
    </Gir>
    <Zzz t={t} a={c.sn1 + 0.2} b={c.end + 9} p={[0.5, -0.55, 3.1]} />
  </Sahne>;
};

/* 6 */
export const H6: React.FC = () => {
  const e = useEp(6), {t, c} = e; const K = kapiBase(e); const up = ramp(t, c.wake, c.wake + 0.12) * (1 - ramp(t, c.sleep - 0.1, c.sleep + 0.7)), jump = t > c.wake ? decay(t, c.wake, 3) * Math.abs(Math.sin((t - c.wake) * 7)) * 1.3 : 0;
  const br = Math.max(0, Math.sin(t * 3.7)) * (1 - up), yell = during(t, c.k13 - 0.05, c.k13e + 0.1, 0.08); const kyawn = during(t, c.k14, c.k14e, 0.2), ks = ramp(t, c.k14e - 0.1, c.k14e + 0.3), hush = during(t, c.o3 - 0.1, c.o3e + 0.2);
  const nod = (1 - up) * (0.55 + 0.25 * Math.sin(t * 1.85)); const wave = Math.sin(t * 16) * 0.15 * during(t, c.o2, c.o2e);
  return <Sahne n={6} e={e} sky={'linear-gradient(#7aa7f2 0%,#cfd8ff 45%,#ffe2c9 72%)'} push={ks * 0.1} quake={yell * 0.07}>
    <Dunya t={t} pal={DAY} wind={yell * 0.6} />
    <Kapi k={{...K, talk: Math.max(K.talk * (1 + yell * 0.8), kyawn * 0.3, ks * Math.max(0, Math.sin(t * 3.7)) * 0.3), blink: Math.max(ks, kyawn * 0.3, K.blink ?? blinkAt(t + 1.3)), puff: yell * 2 + ks * Math.sin(t * 3.7), shake: Math.max(t > c.end ? 0 : K.shake!, yell * 0.6), brow: yell ? -0.8 : ks ? 0.1 : K.brow, wide: Math.max(t > c.end ? 0 : K.wide!, yell * 0.6), smile: ks ? 0.7 : K.smile}}
      clue={<group position={[0, -0.22, 0.4]} scale={1 + Math.sin(t * 3.7) * 0.04}><mesh castShadow scale={[1, 0.75, 1.3]}><sphereGeometry args={[0.38, 28, 20]} /><meshStandardMaterial color="#b9855a" roughness={0.8} /></mesh><mesh position={[0, 0.02, 0.44]} scale={[1, 0.8, 0.3]}><sphereGeometry args={[0.2, 20, 14]} /><meshStandardMaterial color="#f6e2c4" /></mesh></group>} />
    <Gir e={e} base={1.8} s={0.86} p={[0, jump, 1.1]} rot={[-(1 - up) * 0.02, 0, (1 - up) * Math.sin(t * 1.85) * 0.1]}>
      <Horul breath={br} nod={nod} p={pose(e, 'o', {open: Math.max(e.talk('o'), br * 0.3, decay(t, c.wake, 2) * 0.9), blink: t > c.wake && up > 0.5 ? blinkAt(t) : 1, wide: decay(t, c.wake, 1.5), look: hush ? [0, 0.9] : [0, 0.1], smile: 1})}
        hands={[track<V3>(t, [[0, [-1.1, -0.75, 1.0]], [c.wake, [-1.45, 0.75, 0.5], 0.12], [c.o2, [-1.35, -0.4, 0.7]], [c.sleep, [-1.1, -0.75, 1.0], 0.6]]), track<V3>(t, [[0, [1.1, -0.75, 1.0]], [c.wake, [1.45, 0.75, 0.5], 0.12], [c.o2, [1.5, 0.45 + wave, 0.6]], [c.k14, [1.35, -0.4, 0.7]], [c.o3 - 0.1, [0.25, 0.72, 1.55]], [c.sleep, [1.1, -0.75, 1.0], 0.6]])]} />
    </Gir>
    <Zzz t={t} a={0.1} b={c.open} p={[0.7, -1.2, 0]} s={0.8} /><Zzz t={t} a={c.open + 0.9} b={c.wake} p={[1.1, 1.0, 2]} /><Zzz t={t} a={c.ksn} b={99} p={[0.7, 3.6, 0]} /><Zzz t={t} a={c.sleep + 0.4} b={99} p={[1.1, 1.0, 2]} />
  </Sahne>;
};
export const HIKAYELER = [H1, H2, H3, H4, H5, H6].map((C, i) => ({id: `Hikaye${i + 1}`, C, frames: DATA[i + 1]?.frames ?? 30}));
export const Ornek: React.FC = () => <H3 n={7} />;
